import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { FileEntity } from './file.entity.js';
import { LabelEntity } from './label.entity.js';

// Segments entity
@Entity('segments')
export class SegmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  fileId!: string;

  @Column({ type: 'varchar' })
  type!: string;

  @Column({ type: 'int' })
  startLine!: number;

  @Column({ type: 'int' })
  endLine!: number;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'bool', default: false, nullable: false })
  humanCreated!: boolean;

  // 1-to-M relation with label entity
  @OneToMany(() => LabelEntity, (label) => label.segment)
  labels!: LabelEntity[];

  // M-to-1 relation with repository file entity
  @ManyToOne(() => FileEntity, (file) => file.segments, {
    onDelete: 'CASCADE',
  })
  file!: FileEntity;
}
