import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLabelDto } from './dto/labelsCreate.dto';
import { UpdateLabelDto } from './dto/labelsUpdate.dto';

import { FinalLabel } from '../common/database/final-label.entity';

@Injectable()
export class LabelsService {
  constructor(
    @InjectRepository(FinalLabel)
    private readonly labelRepository: Repository<FinalLabel>,
  ) {}

  async create(dto: CreateLabelDto): Promise<FinalLabel> {
    const newLabel = this.labelRepository.create(dto);
    return await this.labelRepository.save(newLabel);
  }

  // Get a list of every label in the database
  async findAll(): Promise<FinalLabel[]> {
    return await this.labelRepository.find({ relations: ['segment', 'user'] });
  }

  // Find label by ID
  async findOne(id: string): Promise<FinalLabel> {
    const label = await this.labelRepository.findOne({ where: { id } });
    if (!label) throw new NotFoundException(`Label ${id} not found!`);
    return label;
  }

  // Update label
  async update(id: string, dto: UpdateLabelDto): Promise<FinalLabel> {
    await this.labelRepository.update(id, dto);
    return this.findOne(id); // Return the fresh version
  }

  // Delete label
  async remove(id: string): Promise<void> {
    const result = await this.labelRepository.delete(id);
    if (result.affected === 0) throw new NotFoundException(`Label ${id} not found!`);
  }
}