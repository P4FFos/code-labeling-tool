import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LlmIntegrationService } from './llm-integration.service';
import { LllmIntegrationController } from './llm-integration.controller';
import { RepositoryFile } from '../database/file.entity';
import { StaticAnalysisModule } from '../static-analysis/static-analysis.module';
import { SegmentationModule } from '../segmentation/segmentation.module';
import { CodeSegment } from '../database/segment.entity';
import { Label } from '../database/label.entity';
import { LabelsModule } from '../labels/labels.module';

// llm-integration module
@Module({
  imports: [
    TypeOrmModule.forFeature([RepositoryFile, CodeSegment, Label]),
    StaticAnalysisModule,
    SegmentationModule,
    LabelsModule,
  ],
  providers: [LlmIntegrationService],
  controllers: [LllmIntegrationController],
})
export class LlmIntegrationModule { }