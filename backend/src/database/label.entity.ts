import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { SegmentEntity } from './segment.entity.js';

// Label entity
@Entity('labels')
export class LabelEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  label!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar' })
  created!: 'llm' | 'llm-predefined' | 'user-predefined' | 'human';

  @Column({ type: 'boolean', default: false })
  approved!: boolean;

  // M-to-1 relation with code segment entity
  @ManyToOne(() => SegmentEntity, (segment) => segment.labels, {
    onDelete: 'CASCADE',
  })
  segment!: SegmentEntity;
}
