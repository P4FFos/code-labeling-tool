import { Controller, Post, Param, ParseUUIDPipe } from '@nestjs/common';
import { StaticAnalysisService } from './static-analysis.service';

// controller /api/static-analysis
@Controller('static-analysis')
export class StaticAnalysisController {
  constructor(
    private readonly staticAnalysisService: StaticAnalysisService,
  ) { }

  // POST /static-analysis/:id endpoint to build a context array of the specific file
  @Post(':fileId')
  analyzeFile(@Param('fileId', new ParseUUIDPipe()) fileId: string) {
    return this.staticAnalysisService.analyzeFile(fileId);
  }
}