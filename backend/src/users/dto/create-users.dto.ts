import { IsNotEmpty, IsString } from 'class-validator';

// Create user data transfer object
export class CreateUsersDto {
  @IsString()
  @IsNotEmpty()
  userName!: string;
  
  @IsString()
  @IsNotEmpty()
  password!: string;
}