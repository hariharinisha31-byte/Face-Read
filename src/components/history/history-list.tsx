'use client';

import type { Analysis } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { format } from 'date-fns';
import { HistoryItemDetails } from './history-item-details';
import { FileClock, SmilePlus } from 'lucide-react';
import Link from 'next/link';
import { Button } from '../ui/button';

interface HistoryListProps {
  history: Analysis[];
}

export function HistoryList({ history }: HistoryListProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <FileClock className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold font-headline">No History Yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your saved analyses will appear here.
        </p>
        <Button asChild className="mt-6">
          <Link href="/dashboard">
            <SmilePlus className="mr-2 h-4 w-4" />
            Start a New Analysis
          </Link>
        </Button>
      </div>
    );
  }

  const getDominantEmotion = (emotions: Analysis['emotions']) => {
    if (!emotions || emotions.length === 0) return 'N/A';
    return emotions.reduce((prev, current) => (prev.score > current.score ? prev : current)).emotion;
  };

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {history.map((analysis) => (
        <HistoryItemDetails key={analysis.id} analysis={analysis}>
          <Card className="cursor-pointer transition-transform duration-300 hover:scale-105 hover:shadow-xl">
            <CardHeader className="p-0">
              <div className="relative aspect-video w-full overflow-hidden rounded-t-lg">
                <Image
                  src={analysis.imageDataUrl}
                  alt={`Analysis from ${new Date(analysis.timestamp).toLocaleString()}`}
                  layout="fill"
                  objectFit="cover"
                />
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-muted-foreground">
                {format(new Date(analysis.timestamp), 'MMM d, yyyy, h:mm a')}
              </p>
              <p className="truncate text-lg font-semibold capitalize">
                {getDominantEmotion(analysis.emotions)}
              </p>
            </CardContent>
          </Card>
        </HistoryItemDetails>
      ))}
    </div>
  );
}
