import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

// Create user predefined label data transfer object
export class CreateUserPredefinedLabelDto {
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  label!: string;
}
