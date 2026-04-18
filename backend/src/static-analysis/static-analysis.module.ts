import { Module } from '@nestjs/common';
import { StaticAnalysisService } from './static-analysis.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StaticAnalysisEntity } from '../database/static-analysis.entity';
import { FileEntity } from '../database/file.entity';
import { StaticAnalysisController } from './static-analysis.controller';

// static analysis module
@Module({
  imports: [
    TypeOrmModule.forFeature([StaticAnalysisEntity, FileEntity]),
  ],
  providers: [StaticAnalysisService],
  controllers: [StaticAnalysisController],
  exports: [StaticAnalysisService],
})

export class StaticAnalysisModule { }
