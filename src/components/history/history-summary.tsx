'use client';

import { useState } from 'react';
import { summarizeEmotionTrends } from '@/ai/flows/summarize-emotion-trends';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { Analysis } from '@/lib/types';
import { Sparkles, Loader2 } from 'lucide-react';

interface HistorySummaryProps {
  history: Analysis[];
}

export function HistorySummary({ history }: HistorySummaryProps) {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleGenerateSummary = async () => {
    if (history.length < 2) {
      toast({
        title: 'Not Enough Data',
        description: 'You need at least two analyses to generate a trend summary.',
      });
      return;
    }
    
    setIsLoading(true);
    setIsOpen(true);
    try {
      // We only need emotions and timestamps for trend analysis
      const simplifiedHistory = history.map(item => ({
        timestamp: new Date(item.timestamp).toISOString(),
        emotions: item.emotions,
      }));

      const result = await summarizeEmotionTrends({ analysisHistory: JSON.stringify(simplifiedHistory) });
      setSummary(result.summary);
    } catch (error) {
      console.error('Failed to generate summary:', error);
      toast({
        variant: 'destructive',
        title: 'Summary Failed',
        description: 'Could not generate the history summary. Please try again later.',
      });
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <h3 className="font-headline text-xl">AI-Powered History Summary</h3>
            <p className="text-muted-foreground">Discover patterns in your emotional journey.</p>
          </div>
          <DialogTrigger asChild>
            <Button onClick={handleGenerateSummary} disabled={history.length < 2}>
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Summary
            </Button>
          </DialogTrigger>
        </CardContent>
      </Card>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">Your Emotion Trends</DialogTitle>
          <DialogDescription>
            An AI-generated summary of your analysis history.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-24">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-foreground/90">{summary}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
