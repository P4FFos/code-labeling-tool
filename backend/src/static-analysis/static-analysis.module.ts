import { Module } from '@nestjs/common';
import { StaticAnalysisService } from './static-analysis.service';

// static analysis module
@Module({
  providers: [StaticAnalysisService],
})

export class StaticAnalysisModule { }
