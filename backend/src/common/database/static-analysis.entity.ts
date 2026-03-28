import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { RepositoryFile } from './file.entity';

// Static analysis results
@Entity('static_analysis')
export class StaticAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  fileId!: string;

  @ManyToOne(() => RepositoryFile, (file) => file.staticAnalysisResults, {
    onDelete: 'CASCADE',
  })
  file!: RepositoryFile;

  @Column({ type: 'simple-array' })
  context!: string[];
}
