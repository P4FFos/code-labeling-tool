import { Module } from '@nestjs/common';
import { SegmentationService } from './segmentation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CodeSegment } from '../database/segment.entity.js';
import { RepositoryFile } from '../database/file.entity.js';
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
