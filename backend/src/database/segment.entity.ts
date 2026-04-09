import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { RepositoryFile } from './file.entity.js';
import { Label } from './label.entity.js';

// Segments entity
@Entity('segments')
export class CodeSegment {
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
  @OneToMany(() => Label, (label) => label.segment)
  labels!: Label[];

  // M-to-1 relation with repository file entity
  @ManyToOne(() => RepositoryFile, (file) => file.segments, {
    onDelete: 'CASCADE',
  })
  file!: RepositoryFile;
}
