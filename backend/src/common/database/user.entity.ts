import { Column, Entity, PrimaryGeneratedColumn, OneToMany} from 'typeorm';
import { FinalLabel } from './final-label.entity.js';

// User of the app
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'varchar', unique: true })
  email!: string;

  // Labels user made
  @OneToMany(() => FinalLabel, (label) => label.user)
  finalLabels!: FinalLabel[];
}
