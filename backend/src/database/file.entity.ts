import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CodeSegment } from './segment.entity.js';
import { RepositoryEntity } from './repository.entity.js';
import { StaticAnalysis } from './static-analysis.entity.js';

// File entity
@Entity('files')
export class RepositoryFile {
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
  @OneToMany(() => StaticAnalysis, (analysis) => analysis.file)
  staticAnalysisResults!: StaticAnalysis[];

  // 1-to-M realtion with code segment entity
  @OneToMany(() => CodeSegment, (segment) => segment.file)
  segments!: CodeSegment[];

  // M-to-1 relation with repository entity
  @ManyToOne(() => RepositoryEntity, (repository) => repository.files, {
    onDelete: 'CASCADE',
  })
  repository!: RepositoryEntity;
}
