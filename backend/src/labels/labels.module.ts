import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabelsService } from './labels.service';
import { LabelsController } from './labels.controller';
import { FinalLabel } from '../common/database/final-label.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([FinalLabel])
  ],
  providers: [LabelsService],
  controllers: [LabelsController],
})
export class LabelsModule {}