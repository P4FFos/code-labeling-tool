import { IsNotEmpty, IsString } from 'class-validator';

export class CreateUsersDto {
  @IsString()
  @IsNotEmpty()
  userName!: string;
  
  @IsString()
  @IsNotEmpty()
  password!: string;
}