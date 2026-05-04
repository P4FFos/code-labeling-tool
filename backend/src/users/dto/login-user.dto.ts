import { IsNotEmpty, IsString } from 'class-validator';

// Login user data transfer object
export class LoginUserDto {
  @IsString()
  @IsNotEmpty()
  userName!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}