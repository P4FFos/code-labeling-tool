import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabelsService } from './labels.service';
import { LabelsController } from './labels.controller';
import { FileEntity } from '../database/file.entity';
import { SegmentEntity } from '../database/segment.entity';
import { LabelEntity } from '../database/label.entity';

// labels module
@Module({
  imports: [
    TypeOrmModule.forFeature([LabelEntity, SegmentEntity, FileEntity])
  ],
  providers: [LabelsService],
  controllers: [LabelsController],
})
export class LabelsModule { }