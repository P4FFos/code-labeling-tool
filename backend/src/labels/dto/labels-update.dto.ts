import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

// Update label data transfer object
export class UpdateLabelDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  label?: string;

  @IsBoolean()
  @IsNotEmpty()
  @IsOptional()
  approved?: boolean;

  @IsString()
  @IsOptional()
  description?: string;
}