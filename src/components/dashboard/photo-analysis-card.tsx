'use client';

import { useState, useRef } from 'react';
import { analyzeEmotionsFromPhoto } from '@/ai/flows/analyze-emotions-from-photo';
import { explainEmotionAnalysis } from '@/ai/flows/explain-emotion-analysis';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { AnalysisResult } from '@/lib/types';
import Image from 'next/image';
import { Upload, FileImage, Loader2 } from 'lucide-react';

interface PhotoAnalysisCardProps {
  onAnalysisComplete: (result: AnalysisResult) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
}

export function PhotoAnalysisCard({ onAnalysisComplete, isAnalyzing, setIsAnalyzing }: PhotoAnalysisCardProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeClick = async () => {
    if (!file || !preview) {
      toast({
        variant: 'destructive',
        title: 'No File Selected',
        description: 'Please select a photo to analyze.',
      });
      return;
    }

    setIsAnalyzing(true);
    try {
      const photoAnalysis = await analyzeEmotionsFromPhoto({ photoDataUri: preview });

      if (photoAnalysis && photoAnalysis.emotions.length > 0) {
        const emotionsMap = photoAnalysis.emotions.reduce((acc, e) => {
          acc[e.emotion] = e.score;
          return acc;
        }, {} as Record<string, number>);

        const explanationResult = await explainEmotionAnalysis({ analysisResults: emotionsMap });
        
        onAnalysisComplete({
          emotions: photoAnalysis.emotions,
          explanation: explanationResult.explanation,
          imageDataUrl: preview,
        });
      } else {
        toast({ title: 'No emotions detected', description: 'Could not detect any emotions in the photo.' });
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the photo. Please try again.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div 
          className="relative aspect-video w-full overflow-hidden rounded-md bg-muted flex items-center justify-center border-2 border-dashed border-border cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          {preview ? (
            <Image src={preview} alt="Selected preview" layout="fill" objectFit="contain" />
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <FileImage className="h-16 w-16" />
              <span className="text-sm">Click to upload a photo</span>
            </div>
          )}
        </div>
        <Input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="flex justify-center">
          <Button onClick={handleAnalyzeClick} disabled={!preview || isAnalyzing}>
            {isAnalyzing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Analyze Photo
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
