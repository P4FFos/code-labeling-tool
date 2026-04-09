import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CodeSegment } from './segment.entity.js';

// Label entity
@Entity('labels')
export class Label {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  label!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar' })
  created!: 'llm' | 'human';

  @Column({ type: 'boolean', default: false })
  approved!: boolean;

  // M-to-1 relation with code segment entity
  @ManyToOne(() => CodeSegment, (segment) => segment.labels, {
    onDelete: 'CASCADE',
  })
  segment!: CodeSegment;
}