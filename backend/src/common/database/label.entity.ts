import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CodeSegment } from './segment.entity.js';

// label for a code segment, can be human or llm created
@Entity('labels')
export class Label {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => CodeSegment, (segment) => segment.labels, {
    onDelete: 'CASCADE',
  })
  segment!: CodeSegment;

  @Column({ type: 'varchar' })
  label!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar' })
  created!: 'llm' | 'human';

  @Column({type: 'boolean', default: false})
  approved!: boolean;
}