import { Injectable, BadGatewayException, InternalServerErrorException, NotFoundException, ServiceUnavailableException, BadRequestException } from '@nestjs/common';
import { LlmAnalyzeDto } from './dto/llm-analyze.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileEntity } from '../database/file.entity';
import { SegmentationService } from '../segmentation/segmentation.service';
import { StaticAnalysisService } from '../static-analysis/static-analysis.service';
import { LabelsService } from '../labels/labels.service';
import { SegmentEntity } from '../database/segment.entity';
import { LabelEntity } from '../database/label.entity';
import { SystemPredefinedLabelsEnum } from '../labels/constants/system-predefined-labels.enum';

// service for LLM integration
@Injectable()
export class LlmIntegrationService {
  constructor(
    @InjectRepository(FileEntity)
    private fileRepository: Repository<FileEntity>,
    @InjectRepository(SegmentEntity)
    private segmentRepository: Repository<SegmentEntity>,
    @InjectRepository(LabelEntity)
    private labelRepository: Repository<LabelEntity>,
    private readonly segmentationService: SegmentationService,
    private readonly staticAnalysisService: StaticAnalysisService,
    private readonly labelsService: LabelsService,
  ) { }

  // main function which we use to analyze the whole file/segment with LLM
  async analyze(dto: LlmAnalyzeDto) {
    // find file by id and run static analysis for llm context
    const file = await this.fileRepository.findOne({ where: { id: dto.fileId } });
    if (!file) { throw new NotFoundException('File not found'); }

    // Set status: Processing
    file.status = 'processing';
    await this.fileRepository.save(file);

    try {
      // call static analysis to gather context for llm
      const context = await this.staticAnalysisService.analyzeFile(dto.fileId);

      let segments: SegmentEntity[] = [];

      // check if user want to analyze the whole file
      if (dto.analyzeWholeFile) {
        // call segmentation
        segments = await this.segmentationService.segmentFile(dto.fileId);
      } else {
        // create a segment based on which lines user selected
        segments = await this.userSelectedSegment(file, dto);
      }

      // send everything to the llm and get the async/await response
      const llmResponse = await this.send({
        fileId: dto.fileId,
        context,
        segments: segments,
        labelType: dto.labelType,
        userId: dto.userId,
      });

      // save the labels into the DB
      const labels = await this.saveLabels(llmResponse, segments, dto.labelType);

      // Set status: Processed
      file.status = 'processed';
      await this.fileRepository.save(file);

      // return the response
      return { fileId: file.id, analyzeWholeFile: dto.analyzeWholeFile, context, labels: labels };

    } catch (error) {
      // Set status: Failed
      file.status = 'failed';
      await this.fileRepository.save(file);
      throw new InternalServerErrorException(`LLM Analysis failed: ${(error as Error).message}`);
    }
  }

  // function to create segment for user selected lines
  private async userSelectedSegment(file: FileEntity, dto: LlmAnalyzeDto): Promise<SegmentEntity[]> {
    // split the file into lines and get the selected lines
    const lines = file.content.split('\n');
    const selectedContent = lines.slice(dto.startLine! - 1, dto.endLine).join('\n');

    // delete the old segment frm the DB not to create duplicates 
    await this.segmentRepository.delete({
      fileId: file.id, 
      type: 'userSelected', 
      startLine: dto.startLine, 
      endLine: dto.endLine
    })

    // create an entity for segment
    const segment = this.segmentRepository.create({
      fileId: file.id,
      type: 'userSelected',
      startLine: dto.startLine,
      endLine: dto.endLine,
      content: selectedContent,
      humanCreated: false,
    });

    // save segment in the DB
    const savedSegment = await this.segmentRepository.save(segment);

    // return user segment
    return [savedSegment];
  }

  // send the request to the llm and wait for the response
  private async send(payload: {
    fileId: string,
    context: string[],
    segments: SegmentEntity[],
    labelType: 'llm-defined' | 'llm-predefined' | 'user-predefined',
    userId?: string,
  }) {
    // form the base request body
    const requestBody: any = {
      fileId: payload.fileId,
      context: payload.context,
      segments: payload.segments.map((segment) => ({
        id: segment.id,
        type: segment.type,
        startLine: segment.startLine,
        endLine: segment.endLine,
        content: segment.content,
      })),
      labelType: payload.labelType,
    };

    // Handle different label types
    if (payload.labelType === 'llm-predefined') {
      // Add system predefined labels to the request
      requestBody.predefinedLabels = Object.values(SystemPredefinedLabelsEnum);
    } else if (payload.labelType === 'user-predefined') {
      // Fetch user predefined labels from database
      const userLabels = await this.labelsService.findAllUserPredefinedLabels(payload.userId!);

      // throw an error
      if (userLabels.length === 0){
        throw new BadRequestException('Cant start analysis without user predefined labels')
      }

      requestBody.predefinedLabels = userLabels.map((label) => label.label);
    }

    // try to send the request and fetch the response, or catch the error
    const mlServiceUrl = process.env.ML_SERVICE_URL ?? 'http://localhost:8000'
    let response: Response;
    try {
      response = await fetch(`${mlServiceUrl}/api/llm/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
    } catch (error) {
      throw new ServiceUnavailableException(`LLM service was not reached: ${(error as Error).message}`);
    }

    // try to get the response data from the response, or catch the error
    let responseData: any;
    try {
      responseData = await response.json();
    } catch {
      throw new BadGatewayException('LLM service sent invalid JSON');
    }

    // return response data
    return responseData;
  }

  // function to save labels to the DB
  private async saveLabels(llmResponse: any, segments: SegmentEntity[], labelType: 'llm-defined' | 'llm-predefined' | 'user-predefined',) {
    const savedLabels = [];

    // Set the 'created' value based on labelType
    let createdValue: 'llm' | 'llm-predefined' | 'user-predefined';
    if (labelType === 'llm-defined') {
      createdValue = 'llm';
    } else if (labelType === 'llm-predefined') {
      createdValue = 'llm-predefined';
    } else {
      createdValue = 'user-predefined';
    }

    // loop through response and save each label in the DB
    for (const response of llmResponse.labels) {
      // find a specific segment by matching start and end line
      const matching = segments.find((segment) => segment.startLine === response.startLine && segment.endLine === response.endLine);

      // check if the segment is matching
      if (!matching) {
        throw new BadGatewayException('LLM service returned not matched segment');
      }

      // save the label in the DB
      const savedLabel = await this.labelRepository.save({
        segment: matching,
        label: response.label,
        description: response.description,
        created: createdValue,
        approved: false,
      });

      // push label to the return array
      savedLabels.push(savedLabel);
    }

    // return saved labels
    return savedLabels;
  }
}
