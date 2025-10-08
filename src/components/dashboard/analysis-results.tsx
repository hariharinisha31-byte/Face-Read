'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { AnalysisResult } from '@/lib/types';
import { EmotionChart } from '../common/emotion-chart';
import { AiExplanation } from '../common/ai-explanation';
import { BrainCircuit } from 'lucide-react';

interface AnalysisResultsProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
}

export function AnalysisResults({ result, isAnalyzing }: AnalysisResultsProps) {
  if (isAnalyzing) {
    return (
      <Card className="h-full">
        <CardHeader>
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card className="h-full flex flex-col items-center justify-center text-center">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <BrainCircuit className="h-8 w-8" />
          </div>
          <CardTitle className="font-headline text-2xl">Analysis Results</CardTitle>
          <CardDescription>
            Your emotion analysis will appear here once completed.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="h-full animate-fade-in">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Results</CardTitle>
        <CardDescription>A breakdown of the detected emotions.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div>
          <h3 className="mb-4 text-xl font-headline">Emotion Breakdown</h3>
          <EmotionChart data={result.emotions} />
        </div>
        <div>
           <h3 className="mb-4 text-xl font-headline">AI Explanation</h3>
          <AiExplanation text={result.explanation} />
        </div>
      </CardContent>
    </Card>
  );
}
