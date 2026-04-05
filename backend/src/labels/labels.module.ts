import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabelsService } from './labels.service';
import { LabelsController } from './labels.controller';
import { RepositoryFile } from '../common/database/file.entity';
import { CodeSegment } from '../common/database/segment.entity';
import { Label } from '../common/database/label.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Label, CodeSegment, RepositoryFile])
  ],
  providers: [LabelsService],
  controllers: [LabelsController],
})
export class LabelsModule {}