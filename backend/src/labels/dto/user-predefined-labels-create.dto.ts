import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateUserPredefinedLabelDto {
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  label!: string;
}
