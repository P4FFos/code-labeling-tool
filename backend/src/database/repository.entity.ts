import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn, CreateDateColumn, OneToMany, ManyToOne, Unique } from 'typeorm';
import { FileEntity } from './file.entity.js';
import { UserEntity } from './user.entity.js';

// unique constrain which makes sure that user cant parse the same repo twice
@Unique('user_url', ['userId', 'url'])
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
  @ManyToOne(() => UserEntity, (user) => user.repositories, {
    onDelete: 'CASCADE',
  })
  user!: UserEntity;

  // 1-to-M relation with repository file entity
  @OneToMany(() => FileEntity, (file) => file.repository)
  files!: FileEntity[];
}
