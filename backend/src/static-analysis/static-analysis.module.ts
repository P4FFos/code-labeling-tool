import { Module } from '@nestjs/common';
import { StaticAnalysisService } from './static-analysis.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StaticAnalysisEntity } from '../database/static-analysis.entity';
import { FileEntity } from '../database/file.entity';

// static analysis module
@Module({
  imports: [
    TypeOrmModule.forFeature([StaticAnalysisEntity, FileEntity]),
  ],
  providers: [StaticAnalysisService],
  exports: [StaticAnalysisService],
})

export class StaticAnalysisModule { }
