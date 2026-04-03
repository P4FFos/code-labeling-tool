import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabelsService } from './labels.service';
import { LabelsController } from './labels.controller';
import { FinalLabel } from '../common/database/final-label.entity';
import { RepositoryFile } from '../common/database/file.entity';
import { CodeSegment } from '../common/database/segment.entity'; // Add this

@Module({
  imports: [
    TypeOrmModule.forFeature([FinalLabel, CodeSegment, RepositoryFile])
  ],
  providers: [LabelsService],
  controllers: [LabelsController],
})
export class LabelsModule {}