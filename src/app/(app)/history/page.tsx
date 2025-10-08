'use client';

import { useLocalStorage } from '@/hooks/use-local-storage';
import { HistoryList } from '@/components/history/history-list';
import type { Analysis } from '@/lib/types';
import { HistorySummary } from '@/components/history/history-summary';

export default function HistoryPage() {
  const [history] = useLocalStorage<Analysis[]>('face-read-history', []);

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h1 className="font-headline text-4xl">Analysis History</h1>
        <p className="mt-2 text-muted-foreground">
          Review your past emotional analyses and discover trends over time.
        </p>
      </div>

      <HistorySummary history={history} />
      
      <HistoryList history={history} />
    </div>
  );
}
