import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { FileEntity } from './file.entity';

// Context entity
@Entity('static_analysis')
export class StaticAnalysisEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  fileId!: string;

  @Column({ type: 'simple-array' })
  context!: string[];

  // M-to-1 relation with repository file entity
  @ManyToOne(() => FileEntity, (file) => file.staticAnalysisResults, {
    onDelete: 'CASCADE',
  })
  file!: FileEntity;
}
