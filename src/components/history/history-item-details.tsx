'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Analysis } from '@/lib/types';
import Image from 'next/image';
import { format } from 'date-fns';
import { EmotionChart } from '../common/emotion-chart';
import { AiExplanation } from '../common/ai-explanation';

interface HistoryItemDetailsProps {
  analysis: Analysis;
  children: React.ReactNode;
}

export function HistoryItemDetails({ analysis, children }: HistoryItemDetailsProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Analysis Details</DialogTitle>
          <DialogDescription>
            {format(new Date(analysis.timestamp), 'MMMM d, yyyy, h:mm a')}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 grid gap-6">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
            <Image
              src={analysis.imageDataUrl}
              alt="Analyzed image"
              layout="fill"
              objectFit="contain"
            />
          </div>
          <div>
            <h3 className="mb-2 text-lg font-headline">Emotion Breakdown</h3>
            <EmotionChart data={analysis.emotions} />
          </div>
          <div>
            <h3 className="mb-2 text-lg font-headline">AI Explanation</h3>
            <AiExplanation text={analysis.explanation} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
