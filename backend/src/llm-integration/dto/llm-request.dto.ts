export class LlmRequestDto {
  fileName!: string;
  context!: string[];
  segments!: {
    startLine: number;
    endLine: number;
    content: string
  }[];
}