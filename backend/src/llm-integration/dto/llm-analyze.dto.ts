// data transfer object for LLM analyze endpoint body
export class LlmAnalyzeDto {
  fileId!: string;
  analyzeWholeFile!: boolean;
  startLine?: number;
  endLine?: number;
  labelType!: 'llm-defined' | 'llm-predefined' | 'user-predefined';
  userId?: string;
}
