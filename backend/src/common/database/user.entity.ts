import { Column, Entity, PrimaryGeneratedColumn, OneToMany} from 'typeorm';
import { RepositoryEntity } from './repository.entity';

// User of the app
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', unique: true })
  userName!: string;

  @Column({ type: 'varchar' })
  password!: string;

  @OneToMany(() => RepositoryEntity, (repo) => repo.user)
  repositories!: RepositoryEntity[];
}
