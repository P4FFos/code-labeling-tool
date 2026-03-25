import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { CodeSegment } from './segment.entity.js';
import { RepositoryEntity } from './repository.entity.js';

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
  rawContent!: string;

  // Segments of this file after segmentation process
  @OneToMany(() => CodeSegment, (segment) => segment.file)
  segments!: CodeSegment[];
}
