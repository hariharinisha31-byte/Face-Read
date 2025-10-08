export type Emotion = {
  emotion: string;
  score: number;
};

export type Analysis = {
  id: string;
  timestamp: number;
  emotions: Emotion[];
  explanation: string;
  imageDataUrl: string;
};

export type AnalysisResult = {
  emotions: Emotion[];
  explanation: string;
  imageDataUrl: string;
};
