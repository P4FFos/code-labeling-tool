import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SegmentEntity } from '../database/segment.entity';
import { FileEntity } from '../database/file.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Segment } from './Interface/segment.interface.js';

// segmentation service
@Injectable()
export class SegmentationService {
  constructor(
    @InjectRepository(SegmentEntity)
    private readonly segmentRepository: Repository<SegmentEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
  ) { }

  // segment file function which segmentizes the file and saves to DB
  async segmentFile(fileId: string): Promise<SegmentEntity[]> {
    // find the file in the DB
    const file = await this.fileRepository.findOne({ where: { id: fileId } });
    if (!file) { throw new NotFoundException(`File with ID ${fileId} was not found.`); }
    const segments = this.segmentize(file.content);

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

  // segmentize function to find import, function, class segments
  private segmentize(fileContent: string): Segment[] {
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
      }

      // if the new segment is found, push prev segment to the array and start a new segment
      if (type !== null) {
        if (start !== null && currentType !== null) {
          segments.push({
            type: currentType,
            startLine: start + 1,
            endLine: i,
            content: lines.slice(start, i).join('\n'),
          });
        }

        start = i;
        currentType = type;
      }
    }

    // if there is a segment at the end of the file, push it to the array as well
    if (start !== null && currentType !== null) {
      segments.push({
        type: currentType,
        startLine: start + 1,
        endLine: lines.length,
        content: lines.slice(start).join('\n'),
      });
    }

    // return array of segments
    return segments;
  }
}
