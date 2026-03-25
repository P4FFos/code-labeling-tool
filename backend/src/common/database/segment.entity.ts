import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { LabelSuggestion } from './label-suggestion.entity.js';
import { FinalLabel } from './final-label.entity.js';
import { RepositoryFile } from './file.entity.js';
import { StaticAnalysis } from './static-analysis.entity.js';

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

  // Static analysis output
  @OneToMany(() => StaticAnalysis, (result) => result.segment)
  staticAnalysisResults!: StaticAnalysis[];

  // An LLM generated label
  @OneToMany(() => LabelSuggestion, (suggestion) => suggestion.segment)
  autoLabelSuggestions!: LabelSuggestion[];

  // Human approved label
  @OneToMany(() => FinalLabel, (label) => label.segment)
  finalLabels!: FinalLabel[];
}
