'use client';

import { useLocalStorage } from '@/hooks/use-local-storage';
import { HistoryList } from '@/components/history/history-list';
import type { Analysis } from '@/lib/types';
import { HistorySummary } from '@/components/history/history-summary';
import { DeleteHistoryButton } from '@/components/history/delete-history-button';
import { Card, CardContent } from '@/components/ui/card';

export default function HistoryPage() {
  const [history, setHistory] = useLocalStorage<Analysis[]>('face-read-history', []);

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="container mx-auto space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-headline text-4xl">Analysis History</h1>
          <p className="mt-2 text-muted-foreground">
            Review your past emotional analyses and discover trends over time.
          </p>
        </div>
        {history.length > 0 && (
          <div className="flex-shrink-0">
             <DeleteHistoryButton onClearHistory={handleClearHistory} />
          </div>
        )}
      </div>

      <HistorySummary history={history} />
      
      <HistoryList history={history} />
    </div>
  );
}
