export class CreateLabelDto {
  fileId!: string;
  startLine!: number;
  endLine!: number;
  label!: string;
  description?: string;
}