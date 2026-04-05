export class LlmResponseDto {
  segments!: {
    startLine: number;
    endLine: number;
    label: {
      label: string;
      description: string;
    };
  }[];
}