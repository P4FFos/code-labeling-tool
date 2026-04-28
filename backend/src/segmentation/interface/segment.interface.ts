// segment interface
export interface Segment {
  type: 'import' | 'function' | 'class' | 'constant' | 'data_loading' | 'model_training' | 'model_evaluation';
  startLine: number;
  endLine: number;
  content: string;
}
