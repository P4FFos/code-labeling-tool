import { IsBoolean, IsNotEmpty, IsString, IsUUID, IsInt, Min, IsOptional, IsEnum } from 'class-validator';

export enum LabelType {
  LLM_DEFINED = 'llm-defined', 
  LLM_PREDEFINED = 'llm-predefined',
  USER_PREDEFINED = 'user-predefined',
}

// data transfer object for LLM analyze endpoint body
export class LlmAnalyzeDto {
  @IsUUID()
  @IsString()
  @IsNotEmpty()
  fileId!: string;

  @IsBoolean()
  @IsNotEmpty()
  analyzeWholeFile!: boolean;

  @IsInt()
  @Min(1)
  @IsOptional()
  startLine?: number;

  @IsInt()
  @Min(2)
  @IsOptional()
  endLine?: number;

  @IsEnum(LabelType)
  labelType!: LabelType;

  @IsUUID()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  userId?: string;
}
