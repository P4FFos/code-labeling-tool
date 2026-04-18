import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabelsService } from './labels.service';
import { LabelsController } from './labels.controller';
import { FileEntity } from '../database/file.entity';
import { SegmentEntity } from '../database/segment.entity';
import { LabelEntity } from '../database/label.entity';
import { UserPredefinedLabelEntity } from '../database/user-predefined-label.entity';

// labels module
@Module({
  imports: [
    TypeOrmModule.forFeature([LabelEntity, SegmentEntity, FileEntity, UserPredefinedLabelEntity])
  ],
  providers: [LabelsService],
  controllers: [LabelsController],
  exports: [LabelsService],
})
export class LabelsModule { }
