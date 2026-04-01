import { Module } from '@nestjs/common';
import { SegmentationService } from './segmentation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CodeSegment } from '../common/database/segment.entity.js';
import { RepositoryFile } from '../common/database/file.entity.js';
import { SegmentationController } from "./segmentation.controller.js";

// segmentation module
@Module({
  imports: [
    TypeOrmModule.forFeature([CodeSegment, RepositoryFile])
  ],
  providers: [SegmentationService],
  controllers: [SegmentationController],
  exports: [SegmentationService],
})

export class SegmentationModule { }
