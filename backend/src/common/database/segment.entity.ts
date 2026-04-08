import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { RepositoryFile } from './file.entity.js';
import { Label } from './label.entity.js';

// Labeled segment of code 
@Entity('segments')
export class CodeSegment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  fileId!: string;

  @ManyToOne(() => RepositoryFile, (file) => file.segments, {
    onDelete: 'CASCADE',
  })
  file!: RepositoryFile;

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

  // An LLM generated label
  @OneToMany(() => Label, (label) => label.segment)
  labels!: Label[];
}
