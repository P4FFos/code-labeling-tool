import { IsBoolean, IsNotEmpty, IsString, IsUUID, IsInt, Min, IsOptional } from 'class-validator';

export class CreateLabelDto {
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  fileId!: string;

  @IsInt()
  @Min(1)
  startLine!: number;

  @IsInt()
  @Min(2)
  endLine!: number;

  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsString()
  @IsOptional()
  description?: string;
}