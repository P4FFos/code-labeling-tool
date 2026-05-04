import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { RepositoryEntity } from './repository.entity';
import { UserPredefinedLabelEntity } from './user-predefined-label.entity';

// User entity
@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', unique: true })
  userName!: string;

  @Column({ type: 'varchar', select: false })
  password!: string;

  // 1-to-M relation with repository entity
  @OneToMany(() => RepositoryEntity, (repo) => repo.user)
  repositories!: RepositoryEntity[];

  // 1-to-M relation with user predefined label entity
  @OneToMany(() => UserPredefinedLabelEntity, (label) => label.user)
  predefined_labels!: UserPredefinedLabelEntity[];
}
