import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateLabelDto } from './dto/labels-create.dto';
import { UpdateLabelDto } from './dto/labels-update.dto';

import { DataSource, Repository } from 'typeorm';
import { CodeSegment } from '../common/database/segment.entity';
import { RepositoryFile } from '../common/database/file.entity';
import { Label } from '../common/database/label.entity';

@Injectable()
export class LabelsService {
  constructor(
    @InjectRepository(Label)
    private readonly labelRepository: Repository<Label>,
    @InjectRepository(RepositoryFile)
    private readonly fileRepository: Repository<RepositoryFile>,
    @InjectRepository(CodeSegment)
    private readonly codeSegmentRepository: Repository<CodeSegment>,
  ) {}

  // Create manual-label
  async create(dto: CreateLabelDto): Promise<Label> {
    const file = await this.fileRepository.findOne({ where: {id: dto.fileId } });
    if (!file) {throw new NotFoundException(`File with ID ${dto.fileId} was not found. Cannot create label.`); }
    const lines = file.content.split('\n');
    const { startLine, endLine, label: labelText, description } = dto;

    const content = lines.slice(startLine - 1, endLine).join('\n');
    
    const segment = await this.codeSegmentRepository.create({
      fileId: file.id,
      type: 'manual',
      startLine,
      endLine,
      content,
      humanCreated: true,
    });

    const savedSegment = await this.codeSegmentRepository.save(segment);

    const label = await this.labelRepository.create({
      segment: savedSegment,
      label: labelText,
      description: description,
      created: 'human',
      approved: false,
    });

    return this.labelRepository.save(label);
  }

  // Get a list of every label in the database
  async findAll(): Promise<Label[]> {
    return await this.labelRepository.find({ relations: ['segment'] });
  }

  // Find label by ID
  async findOne(id: string): Promise<Label> {
    const label = await this.labelRepository.findOne({ where: { id } });
    if (!label) throw new NotFoundException(`Label ${id} not found!`);
    return label;
  }

  // Update label
  async update(id: string, dto: UpdateLabelDto): Promise<Label> {
    await this.labelRepository.update(id, dto);
    return this.findOne(id); // Return the fresh version
  }

  // Delete label
  async remove(id: string): Promise<void> {
    const result = await this.labelRepository.delete(id);
    if (result.affected === 0) throw new NotFoundException(`Label ${id} not found!`);
  }
}