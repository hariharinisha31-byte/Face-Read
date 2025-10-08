'use client';

import { useState } from 'react';
import { summarizeEmotionTrends } from '@/ai/flows/summarize-emotion-trends';
import { generateClinicalSummary } from '@/ai/flows/generate-clinical-summary';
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
import { Sparkles, Loader2, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import { useAuth } from '@/hooks/use-auth';

interface HistorySummaryProps {
  history: Analysis[];
}

export function HistorySummary({ history }: HistorySummaryProps) {
  const { user } = useAuth();
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleGenerateSummary = async (clinical = false) => {
    if (history.length < 2) {
      toast({
        title: 'Not Enough Data',
        description: 'You need at least two analyses to generate a trend summary.',
      });
      return;
    }
    
    setIsLoading(true);
    setSummary(''); // Clear previous summary
    if (!clinical) setIsOpen(true);

    try {
      const simplifiedHistory = history.map(item => ({
        timestamp: new Date(item.timestamp).toISOString(),
        emotions: item.emotions,
      }));

      if (clinical) {
        if (!user) {
          toast({ variant: 'destructive', title: 'User not found' });
          return;
        }
        const result = await generateClinicalSummary({
          analysisHistory: JSON.stringify(simplifiedHistory),
          userName: user.name,
        });
        generatePdf(result.summary);
      } else {
        const result = await summarizeEmotionTrends({ analysisHistory: JSON.stringify(simplifiedHistory) });
        setSummary(result.summary);
      }
    } catch (error) {
      console.error('Failed to generate summary:', error);
      toast({
        variant: 'destructive',
        title: 'Summary Failed',
        description: 'Could not generate the summary. Please try again later.',
      });
      if (!clinical) setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const generatePdf = (content: string) => {
    const doc = new jsPDF();
    doc.setFont('helvetica');
    doc.setFontSize(18);
    doc.text('Emotion Analysis Clinical Summary', 105, 20, { align: 'center' });
    
    if(user) {
      doc.setFontSize(12);
      doc.text(`Patient: ${user.name}`, 14, 30);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 196, 30, {align: 'right'});
    }

    doc.setLineWidth(0.5);
    doc.line(14, 35, 196, 35);
    
    doc.setFontSize(11);
    const splitText = doc.splitTextToSize(content, 182);
    doc.text(splitText, 14, 45);

    doc.save(`emotion-summary-${user?.name.replace(' ', '_')}-${new Date().toISOString().split('T')[0]}.pdf`);
    toast({
        title: "PDF Generated",
        description: "Your clinical summary PDF has been downloaded."
    });
  };

  return (
    <>
      <Card>
        <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-headline text-xl">AI-Powered History Summary</h3>
            <p className="text-muted-foreground">Discover patterns in your emotional journey.</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleGenerateSummary(false)} disabled={history.length < 2 || isLoading}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Summary
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle className="font-headline text-2xl">Your Emotion Trends</DialogTitle>
                  <DialogDescription>
                    An AI-generated summary of your analysis history.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  {isLoading && !summary ? (
                    <div className="flex items-center justify-center h-24">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-foreground/90">{summary}</p>
                  )}
                </div>
              </DialogContent>
            </Dialog>
            <Button 
              onClick={() => handleGenerateSummary(true)} 
              disabled={history.length < 2 || isLoading}
              variant="outline"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="mr-2 h-4 w-4" />
              )}
              Download PDF
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
