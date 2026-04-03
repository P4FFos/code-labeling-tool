import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CodeSegment } from './segment.entity.js';

// Final version of the label
@Entity('final_labels')
export class FinalLabel {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  segmentId!: string;

  @ManyToOne(() => CodeSegment, (segment) => segment.finalLabels, {
    onDelete: 'CASCADE',
  })
  segment!: CodeSegment;

  @Column({ type: 'varchar' })
  label!: string;
}