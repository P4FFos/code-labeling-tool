import { Column, Entity, PrimaryGeneratedColumn, OneToMany} from 'typeorm';

// User of the app
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  name!: string;

  @Column({ type: 'varchar', unique: true })
  email!: string;
}
