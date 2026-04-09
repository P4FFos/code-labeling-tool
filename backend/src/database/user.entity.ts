import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { RepositoryEntity } from './repository.entity';

// User entity
@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', unique: true })
  userName!: string;

  @Column({ type: 'varchar' })
  password!: string;

  // 1-to-M relation with repository entity
  @OneToMany(() => RepositoryEntity, (repo) => repo.user)
  repositories!: RepositoryEntity[];
}
