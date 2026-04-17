import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { UserEntity } from './user.entity.js';

// User predefined label entity
@Entity('user_predefined_labels')
export class UserPredefinedLabelEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar' })
  label!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  // M-to-1 relation with user entity
  @ManyToOne(() => UserEntity, (user) => user.predefined_labels, {
    onDelete: 'CASCADE',
  })
  user!: UserEntity;
}
