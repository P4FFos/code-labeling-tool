import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LlmIntegrationService } from './llm-integration.service';
import { LllmIntegrationController } from './llm-integration.controller';
import { FileEntity } from '../database/file.entity';
import { StaticAnalysisModule } from '../static-analysis/static-analysis.module';
import { SegmentationModule } from '../segmentation/segmentation.module';
import { SegmentEntity } from '../database/segment.entity';
import { LabelEntity } from '../database/label.entity';
import { LabelsModule } from '../labels/labels.module';

// llm-integration module
@Module({
  imports: [
    TypeOrmModule.forFeature([FileEntity, SegmentEntity, LabelEntity]),
    StaticAnalysisModule,
    SegmentationModule,
    LabelsModule,
  ],
  providers: [LlmIntegrationService],
  controllers: [LllmIntegrationController],
})
export class LlmIntegrationModule { }
