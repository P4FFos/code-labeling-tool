import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { SegmentEntity } from './segment.entity.js';
import { RepositoryEntity } from './repository.entity.js';
import { StaticAnalysisEntity } from './static-analysis.entity.js';

// File entity
@Entity('files')
export class FileEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  repositoryId!: string;

  @Column({ type: 'varchar' })
  path!: string;

  @Column({ type: 'varchar' })
  filename!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'varchar', default: 'idle' })
  status!: string;

  // 1-to-M realtion with static analysis result entity
  @OneToMany(() => StaticAnalysisEntity, (analysis) => analysis.file)
  staticAnalysisResults!: StaticAnalysisEntity[];

  // 1-to-M realtion with code segment entity
  @OneToMany(() => SegmentEntity, (segment) => segment.file)
  segments!: SegmentEntity[];

  // M-to-1 relation with repository entity
  @ManyToOne(() => RepositoryEntity, (repository) => repository.files, {
    onDelete: 'CASCADE',
  })
  repository!: RepositoryEntity;
}
