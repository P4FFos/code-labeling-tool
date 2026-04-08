import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LlmIntegrationService } from './llm-integration.service';
import { LllmIntegrationController } from './llm-integration.controller';
import { RepositoryFile } from '../common/database/file.entity';
import { StaticAnalysisModule } from '../static-analysis/static-analysis.module';
import { SegmentationModule } from '../segmentation/segmentation.module';
import { CodeSegment } from '../common/database/segment.entity';
import { Label } from '../common/database/label.entity';
import { LabelsModule } from '../labels/labels.module';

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
export class LlmIntegrationModule {}