import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateLabelDto } from './dto/labels-create.dto';
import { UpdateLabelDto } from './dto/labels-update.dto';
import { CreateUserPredefinedLabelDto } from './dto/user-predefined-labels-create.dto';
import { Repository } from 'typeorm';
import { SegmentEntity } from '../database/segment.entity';
import { FileEntity } from '../database/file.entity';
import { LabelEntity } from '../database/label.entity';
import { UserPredefinedLabelEntity } from '../database/user-predefined-label.entity';
import { SystemPredefinedLabelsEnum } from './constants/system-predefined-labels.enum';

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
    @InjectRepository(UserPredefinedLabelEntity)
    private readonly userPredefinedLabelRepository: Repository<UserPredefinedLabelEntity>,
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

  // Handles the creation of a user-defined predefined label
  async createUserPredefinedLabel(dto: CreateUserPredefinedLabelDto): Promise<UserPredefinedLabelEntity> {
    // Create a new user predefined label entity
    const userPredefinedLabel = this.userPredefinedLabelRepository.create({
      label: dto.label,
      user: { id: dto.userId },
    });

    // Save and return the label
    return this.userPredefinedLabelRepository.save(userPredefinedLabel);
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

  // Returns all system predefined labels
  getSystemPredefinedLabels(): string[] {
    return Object.values(SystemPredefinedLabelsEnum);
  }

  // Returns all user-defined predefined labels
  async findAllUserPredefinedLabels(): Promise<UserPredefinedLabelEntity[]> {
  return await this.userPredefinedLabelRepository.find({
      relations: ['user'],
  });
  }

  // Returns all system predefined label suggestions from LLM
  async findAllSystemPredefinedSuggested(): Promise<LabelEntity[]> {
    return await this.labelRepository.find({
      where: { created: 'llm-predefined' },
      relations: ['segment'],
    });
  }

  // Returns all user-defined predefined label suggestions from LLM
  async findAllUserPredefinedSuggested(): Promise<LabelEntity[]> {
    return await this.labelRepository.find({
      where: { created: 'user-predefined' },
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

  // Find a specific system predefined suggested label by ID
  async findOneSystemPredefinedSuggested(id: string): Promise<LabelEntity> {
    const label = await this.labelRepository.findOne({
      where: { id, created: 'llm-predefined' },
      relations: ['segment'],
    });
    if (!label) throw new NotFoundException(`Suggested label ${id} not found!`);
    return label;
  }

  // Find a specific user-defined predefined suggested label by ID
  async findOneUserPredefinedSuggested(id: string): Promise<LabelEntity> {
    const label = await this.labelRepository.findOne({
      where: { id, created: 'user-predefined' },
      relations: ['segment'],
    });
    if (!label) throw new NotFoundException(`Suggested label ${id} not found!`);
    return label;
  }

  // Find a specific user-defined predefined label
  async findOneUserPredefinedLabel(id: string): Promise<UserPredefinedLabelEntity> {
  const label = await this.userPredefinedLabelRepository.findOne({
    where: { id },
    relations: ['user'],
  });
    if (!label) throw new NotFoundException(`User predefined label ${id} not found!`);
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

  // Remove a user-defined predefined label from the database
  async removeUserPredefinedLabel(id: string): Promise<void> {
    const result = await this.userPredefinedLabelRepository.delete(id);
    if (result.affected === 0) throw new NotFoundException(`User predefined label ${id} not found!`);
  }

  // export labels as CSV file
  async export(fileId: string) {
    const file = await this.fileRepository.findOne({ where: { id: fileId }, select: ['filename'] })
    if (!file) { throw new NotFoundException(`File with ID ${fileId} was not found.`); }

    const segments = await this.segmentRepository.find({ where: { fileId }, relations: ['labels'] })

    // structure of the return JSON 
    return {
      file: file.filename,
      segments: segments.map((segment) => ({
        content: segment.content,
        labels: segment.labels.map((label) => ({
          label: label.label,
          description: label.description
        }))
      }))
    }
  }
}
