import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateLabelDto } from './dto/labels-create.dto';
import { UpdateLabelDto } from './dto/labels-update.dto';
import { Repository } from 'typeorm';
import { SegmentEntity } from '../database/segment.entity';
import { FileEntity } from '../database/file.entity';
import { LabelEntity } from '../database/label.entity';

// labels service
@Injectable()
export class LabelsService {
  constructor(
    @InjectRepository(LabelEntity)
    private readonly labelRepository: Repository<LabelEntity>,
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    @InjectRepository(SegmentEntity)
    private readonly segmentRepository: Repository<SegmentEntity>,
  ) { }

  // Handles the creation of a human-generated label and its associated code segment
  async create(dto: CreateLabelDto): Promise<LabelEntity> {
    // Check if the target file exists in the database
    const file = await this.fileRepository.findOne({ where: { id: dto.fileId } });
    if (!file) { throw new NotFoundException(`File with ID ${dto.fileId} was not found.`); }

    const lines = file.content.split('\n');
    const { startLine, endLine, label: labelText, description } = dto;
    const content = lines.slice(startLine - 1, endLine).join('\n');

    // Create a new manual code segment for the selected lines
    const segment = await this.segmentRepository.create({
      fileId: file.id,
      type: 'manual',
      startLine,
      endLine,
      content,
      humanCreated: true,
    });

    // Save the segment
    const savedSegment = await this.segmentRepository.save(segment);

    // Create the label linked to the newly saved segment
    const label = await this.labelRepository.create({
      segment: savedSegment,
      label: labelText,
      description: description,
      created: 'human',
      approved: false,
    });

    // Save the label to the database
    return this.labelRepository.save(label);
  }

  // Returns all labels for a specific file
  async findByFile(fileId: string): Promise<LabelEntity[]> {
    return await this.labelRepository.find({
      where: { segment: { fileId } },
      relations: ['segment'],
    });
  }

  // Find label by ID
  async findOne(id: string): Promise<LabelEntity> {
    const label = await this.labelRepository.findOne({ where: { id } });
    if (!label) throw new NotFoundException(`LabelEntity ${id} not found!`);
    return label;
  }

  // Returns all suggested labels including their linked code segments
  async findAllSuggested(): Promise<LabelEntity[]> {
    return await this.labelRepository.find({
      where: { created: 'llm' },
      relations: ['segment'],
    });
  }

  // Find a specific suggested label by ID
  async findOneSuggested(id: string): Promise<LabelEntity> {
    const label = await this.labelRepository.findOne({
      where: { id, created: 'llm' },
      relations: ['segment'],
    });
    if (!label) throw new NotFoundException(`Suggested label ${id} not found!`);
    return label;
  }

  // Update label
  async update(id: string, dto: UpdateLabelDto): Promise<LabelEntity> {
    await this.labelRepository.update(id, dto);
    return this.findOne(id);
  }

  // Remove a label from the database
  async remove(id: string): Promise<void> {
    const result = await this.labelRepository.delete(id);
    if (result.affected === 0) throw new NotFoundException(`LabelEntity ${id} not found!`);
  }
}
