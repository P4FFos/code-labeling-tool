import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CodeSegment } from './segment.entity.js';
import { RepositoryEntity } from './repository.entity.js';
import { StaticAnalysis } from './static-analysis.entity.js';

// A file in the repository used for segmentation or label
@Entity('files')
export class RepositoryFile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  repositoryId!: string;

  @ManyToOne(() => RepositoryEntity, (repository) => repository.files, {
    onDelete: 'CASCADE',
  })
  repository!: RepositoryEntity;

  @Column({ type: 'varchar' })
  path!: string;

  @Column({ type: 'varchar' })
  filename!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'varchar', default: 'idle' })
  status!: string;

  @OneToMany(() => StaticAnalysis, (analysis) => analysis.file)
  staticAnalysisResults!: StaticAnalysis[];

  // Segments of this file after segmentation process
  @OneToMany(() => CodeSegment, (segment) => segment.file)
  segments!: CodeSegment[];
}
