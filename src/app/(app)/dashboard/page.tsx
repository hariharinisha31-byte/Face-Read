'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Analysis, AnalysisResult } from '@/lib/types';
import { LiveAnalysisCard } from '@/components/dashboard/live-analysis-card';
import { PhotoAnalysisCard } from '@/components/dashboard/photo-analysis-card';
import { AnalysisResults } from '@/components/dashboard/analysis-results';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Video, Upload } from 'lucide-react';

export default function DashboardPage() {
  const [_, setHistory] = useLocalStorage<Analysis[]>('face-read-history', []);
  const [latestAnalysis, setLatestAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setLatestAnalysis(result);
    setHistory((prevHistory) => {
      const newAnalysis: Analysis = {
        id: new Date().toISOString(),
        timestamp: Date.now(),
        ...result,
      };
      return [newAnalysis, ...prevHistory];
    });
  };

  return (
    <div className="container mx-auto grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Emotion Analysis</CardTitle>
            <CardDescription>
              Choose your method to analyze facial emotions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="live">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="live">
                  <Video className="mr-2 h-4 w-4" /> Live
                </TabsTrigger>
                <TabsTrigger value="upload">
                  <Upload className="mr-2 h-4 w-4" /> Upload
                </TabsTrigger>
              </TabsList>
              <TabsContent value="live">
                <LiveAnalysisCard
                  onAnalysisComplete={handleAnalysisComplete}
                  isAnalyzing={isAnalyzing}
                  setIsAnalyzing={setIsAnalyzing}
                />
              </TabsContent>
              <TabsContent value="upload">
                <PhotoAnalysisCard
                  onAnalysisComplete={handleAnalysisComplete}
                  isAnalyzing={isAnalyzing}
                  setIsAnalyzing={setIsAnalyzing}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
      
      <div className="min-h-[400px]">
        <AnalysisResults result={latestAnalysis} isAnalyzing={isAnalyzing} />
      </div>
    </div>
  );
}
