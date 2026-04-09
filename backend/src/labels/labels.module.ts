import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabelsService } from './labels.service';
import { LabelsController } from './labels.controller';
import { RepositoryFile } from '../database/file.entity';
import { CodeSegment } from '../database/segment.entity';
import { Label } from '../database/label.entity';

// labels module
@Module({
  imports: [
    TypeOrmModule.forFeature([Label, CodeSegment, RepositoryFile])
  ],
  providers: [LabelsService],
  controllers: [LabelsController],
})
export class LabelsModule { }