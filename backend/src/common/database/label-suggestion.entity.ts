import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CodeSegment } from './segment.entity.js';

// An LLM generated label and description
@Entity('label_suggestions')
export class LabelSuggestion {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  segmentId!: string;

  @ManyToOne(() => CodeSegment, (segment) => segment.autoLabelSuggestions, {
    onDelete: 'CASCADE',
  })
  segment!: CodeSegment;

  @Column({ type: 'varchar' })
  label!: string;

  @Column({ type: 'text' })
  explanation!: string;

  @Column({ type: 'varchar' })
  source!: string;
}
