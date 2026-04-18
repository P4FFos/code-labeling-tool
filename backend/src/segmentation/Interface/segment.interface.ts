// segment interface
export interface Segment {
  type: 'import' | 'function' | 'class';
  startLine: number;
  endLine: number;
  content: string;
}
