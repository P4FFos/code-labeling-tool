import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CodeSegment } from './segment.entity.js';

// Static analysis results
@Entity('static_analysis')
export class StaticAnalysis {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  segmentId!: string;

  @ManyToOne(() => CodeSegment, (segment) => segment.staticAnalysisResults, {
    onDelete: 'CASCADE',
  })
  segment!: CodeSegment;
}
