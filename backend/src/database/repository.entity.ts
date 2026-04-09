import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn, CreateDateColumn, OneToMany, ManyToOne } from 'typeorm';
import { RepositoryFile } from './file.entity.js';
import { User } from './user.entity.js';

// Repository Entity
@Entity('repositories')
export class RepositoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'varchar' })
  url!: string;

  @Column({ type: 'varchar' })
  status!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: 'uuid' })
  userId!: string;

  // M-to-1 relation with user entity
  @ManyToOne(() => User, (user) => user.repositories, {
    onDelete: 'CASCADE',
  })
  user!: User;

  // 1-to-M relation with repository file entity
  @OneToMany(() => RepositoryFile, (file) => file.repository)
  files!: RepositoryFile[];
}
