import { Injectable } from '@nestjs/common';
import { LlmAnalyzeDto } from './dto/llm-analyze.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryFile } from '../common/database/file.entity';
import { LabelsService } from '../labels/labels.service';
import { SegmentationService } from '../segmentation/segmentation.service';
import { StaticAnalysisService } from '../static-analysis/static-analysis.service';
import { CodeSegment } from '../common/database/segment.entity';
import { Label } from '../common/database/label.entity';

// service for LLM integration
@Injectable()
export class LlmIntegrationService {
  constructor(
    @InjectRepository(RepositoryFile)
    private fileRepository: Repository<RepositoryFile>,
    private readonly segmentationService: SegmentationService,
    private readonly staticAnalysisService: StaticAnalysisService,
    @InjectRepository(CodeSegment)
    private codeSegmentRepository: Repository<CodeSegment>,
    @InjectRepository(Label)
    private labelRepository: Repository<Label>,
  ) {}

  // main function which we use to analyze the whole file/segment with LLM
async analyze(dto: LlmAnalyzeDto) {
    // find file by id and run static analysis for llm context
    const file = await this.fileRepository.findOne({ where: { id: dto.fileId } });
    if (!file) { throw new Error('File not found'); }

    // Set status: Processing
    file.status = 'processing';
    await this.fileRepository.save(file);

    try {
      const context = await this.staticAnalysisService.analyzeFile(dto.fileId);

      let segments: CodeSegment[] = [];

    // check if user want to analyze the whole file
      if (dto.analyzeWholeFile) {
      // call segmentatoin
        segments = await this.segmentationService.segmentFile(dto.fileId);
      } else {
      // create a segment based on which lines user selected
        segments = await this.userSelectedSegment(file, dto);
      }

    // send everthing to the llm and get the async/await response
    const llmResponse = await this.send({ fileId: dto.fileId, context, segments: segments, });

      // save the labels into the DB
      const labels = await this.saveLabels(llmResponse, segments);

      // Set status: Processed
      file.status = 'processed';
      await this.fileRepository.save(file);
      
      // return the response
          return { fileId: file.id, analyzeWholeFile: dto.analyzeWholeFile, context, labels: labels };

    } catch (error) {
      // Set status: Failed
      file.status = 'failed';
      await this.fileRepository.save(file);
      throw new Error(`LLM Analysis failed: ${(error as Error).message}`);
    }
  }

  // fucntion to create segment for user selected lines
  private async userSelectedSegment(file: RepositoryFile, dto: LlmAnalyzeDto): Promise<CodeSegment[]> {
    // split the file into lines and get the selected lines
    const lines = file.content.split('\n');
    const selected = lines.slice(dto.startLine! - 1, dto.endLine).join('\n');

    // create an entity for segment
    const segment = this.codeSegmentRepository.create({
      fileId: file.id,
      type: 'userSelected',
      startLine: dto.startLine,
      endLine: dto.endLine,
      content: selected,
      humanCreated: false,
    });

    // save segment in the DB
    const savedSegment = await this.codeSegmentRepository.save(segment);

    // return user segment
    return [savedSegment];
  }

  // send the request to the llm and wait for the response
  private async send(payload: { fileId: string, context: string[], segments: CodeSegment[] }) {
    // form the request body
    const request = {
      fileId: payload.fileId,
      context: payload.context,
      segments: payload.segments.map((segment) => ({
        id: segment.id,
        startLine: segment.startLine,
        endLine: segment.endLine,
        content: segment.content,
      })),
    };

    // send the request, get the response
    const mlServiceUrl = process.env.ML_SERVICE_URL ?? 'http://localhost:8001/'
    const response = await fetch(`${mlServiceUrl}/api/llm/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    // return the response
    return await response.json();
  }

  // funcition to save labels to the DB
  private async saveLabels(llmResponse: any, segments: CodeSegment[]) {
    const savedLabels = [];

    // loop through response and save each label in the DB
    for (const response of llmResponse.labels) {
      // find a specific segment by matching start and end line
      const matching = segments.find((segment) => segment.startLine === response.startLine && segment.endLine === response.endLine);

      // save the label in the DB
      const savedLabel = await this.labelRepository.save({
        segment: matching,
        label: response.label,
        description: response.description,
        created: 'llm',
        approved: false,
      });

      // push label to the return array
      savedLabels.push(savedLabel);
    }

    // return saved labels
    return savedLabels;
  }
}
