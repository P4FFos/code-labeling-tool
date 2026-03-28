import { Module } from '@nestjs/common';
import { StaticAnalysisService } from './static-analysis.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StaticAnalysis } from '../common/database/static-analysis.entity';
import { RepositoryFile } from '../common/database/file.entity';
import { StaticAnalysisController } from './static-analysis.controller';

// static analysis module
@Module({
  imports: [
    TypeOrmModule.forFeature([StaticAnalysis, RepositoryFile]),
  ],
  providers: [StaticAnalysisService],
  controllers: [StaticAnalysisController],
  exports: [StaticAnalysisService],
})

export class StaticAnalysisModule { }
