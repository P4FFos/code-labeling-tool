import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

// data transfer object for parsing (describes the request body for the controller)
export class ParseRepositoryDto {
  @IsString()
  @IsNotEmpty()
  url!: string;

  @IsUUID()
  @IsString()
  @IsNotEmpty()
  userId!: string;
}
