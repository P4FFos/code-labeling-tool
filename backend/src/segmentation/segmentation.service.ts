import { Injectable, NotFoundException } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { SegmentEntity } from '../database/segment.entity';
import { FileEntity } from '../database/file.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Segment } from './interface/segment.interface.js';

// segmentation service
@Injectable()
export class SegmentationService {
  constructor(
    @InjectRepository(SegmentEntity)
    private readonly segmentRepository: Repository<SegmentEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
  ) { }

  // segment file function which segments the file and saves to DB
  async segmentFile(fileId: string): Promise<SegmentEntity[]> {
    // find the file in the DB
    const file = await this.fileRepository.findOne({ where: { id: fileId } });
    if (!file) { throw new NotFoundException(`File with ID ${fileId} was not found.`); }
    // before new segmentation remove the old whole file analysis segments
    await this.segmentRepository.delete({ fileId, type: In(['import', 'function', 'class', 'constant', 'data_loading', 'model_training', 'model_evaluation']) });
    const segments = this.createSegments(file.content);

    // create code segments
    const segmentEntities = segments.map((segment) => this.segmentRepository.create({
      fileId: file.id,
      type: segment.type,
      startLine: segment.startLine,
      endLine: segment.endLine,
      content: segment.content,
      humanCreated: false,
    }));

    // save new segments to the DB
    return this.segmentRepository.save(segmentEntities);
  }

  // segment function to find import, function, class segments
  private createSegments(fileContent: string): Segment[] {
    // split the content into lines
    const lines = fileContent.split('\n');
    const segments: Segment[] = [];
    let currentType: Segment['type'] | null = null;
    let start: number | null = null;

    // iterate line by line to find segments
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();
      // check if line is top level segment
      const isTop = line.length > 0 && line === line.trimStart();

      // assign a type of the segment 
      let type: Segment['type'] | null = null;
      if (isTop) {
        if (trimmedLine.startsWith('import ') || trimmedLine.startsWith('from ')) {
          type = 'import';
        } else if (trimmedLine.startsWith('def ')) {
          type = 'function';
        } else if (trimmedLine.startsWith('class ')) {
          type = 'class';
        }
        // AI generated regex to detect uppercase constants (OpenAI ChatGPT-5.3)
        // https://chatgpt.com/share/69ef5482-fe38-83eb-b645-b008eeb773fd
        else if (/^\s*([A-Z_][A-Z0-9_]*)\s*=(?!=)\s*(.+)$/gm.test(trimmedLine)) {
          type = 'constant';
        }
      }

      // if its not import, function or class check the other types
      if (isTop && type === null) {
        if (
          trimmedLine.includes('read_csv(') ||
          trimmedLine.includes('load_') ||
          trimmedLine.includes('fetch_')
        ) {
          // assign data loading type
          type = 'data_loading';
        } else if (
          trimmedLine.includes('.fit(') ||
          trimmedLine.includes('.compile(') ||
          trimmedLine.includes('.train(')
        ) {
          // assign model training type
          type = 'model_training';
        } else if (
          trimmedLine.includes('.evaluate(') ||
          trimmedLine.includes('.score(')
        ) {
          // assign model evaluation type
          type = 'model_evaluation';
        }
      }

      // if the new segment is found, push prev segment to the array and start a new segment
      if (type !== null) {
        if (type === 'import' && currentType === 'import') {
          continue;
        }
        if (start !== null && currentType !== null) {
          // call helper method to remove empty lines
          const end = this.removeEmptyLines(lines, start, i);
          segments.push({
            type: currentType,
            startLine: start + 1,
            endLine: end,
            content: lines.slice(start, end).join('\n'),
          });
        }

        // update start index
        start = i;
        // update type
        currentType = type;
      }
    }

    // if there is a segment at the end of the file, push it to the array as well
    if (start !== null && currentType !== null) {
      // call helper method to remove empty lines
      const end = this.removeEmptyLines(lines, start, lines.length);
      segments.push({
        type: currentType,
        startLine: start + 1,
        endLine: end,
        content: lines.slice(start, end).join('\n'),
      });
    }

    // return array of segments
    return segments;
  }

  // helper function which helps to remove empty lines from the segments
  private removeEmptyLines(lines: string[], start: number, end: number,): number {
    let returnEnd = end;

    // remove empty lines from the segment
    while (returnEnd > start && lines[returnEnd - 1].trim() === '') {
      returnEnd--;
    }

    // return the line number of the new end
    return returnEnd;
  }
}
