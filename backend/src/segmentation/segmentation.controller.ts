import { Controller, Post, Param, ParseUUIDPipe } from '@nestjs/common';
import { SegmentationService } from './segmentation.service';

// controller /api/segmentation
@Controller('segmentation')
export class SegmentationController {
  constructor(
    private readonly segmentationService: SegmentationService,
  ) { }

  // POST /segmentation/:id endpoint to segmentize the file
  @Post(':fileId')
  analyzeFile(@Param('fileId', new ParseUUIDPipe()) fileId: string) {
    return this.segmentationService.segmentFile(fileId);
  }
}