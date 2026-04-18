import { Module } from '@nestjs/common';
import { SegmentationService } from './segmentation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SegmentEntity } from '../database/segment.entity.js';
import { FileEntity } from '../database/file.entity.js';
import { SegmentationController } from "./segmentation.controller.js";

// segmentation module
@Module({
  imports: [
    TypeOrmModule.forFeature([SegmentEntity, FileEntity])
  ],
  providers: [SegmentationService],
  controllers: [SegmentationController],
  exports: [SegmentationService],
})

export class SegmentationModule { }
