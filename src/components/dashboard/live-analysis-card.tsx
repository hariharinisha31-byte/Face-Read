'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { analyzeEmotionsFromWebcam } from '@/ai/flows/analyze-emotions-from-webcam';
import { explainEmotionAnalysis } from '@/ai/flows/explain-emotion-analysis';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AnalysisResult } from '@/lib/types';
import { Camera, StopCircle } from 'lucide-react';

interface LiveAnalysisCardProps {
  onAnalysisComplete: (result: AnalysisResult) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
}

export function LiveAnalysisCard({ onAnalysisComplete, isAnalyzing, setIsAnalyzing }: LiveAnalysisCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (analysisIntervalRef.current) {
      clearInterval(analysisIntervalRef.current);
      analysisIntervalRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsAnalyzing(false);
  }, [setIsAnalyzing]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    
    const imageDataUrl = canvas.toDataURL('image/jpeg');

    try {
      const webcamAnalysis = await analyzeEmotionsFromWebcam({ photoDataUri: imageDataUrl });
      
      if (webcamAnalysis && webcamAnalysis.emotions.length > 0) {
        const emotionsMap = webcamAnalysis.emotions.reduce((acc, e) => {
          acc[e.emotion] = e.confidence;
          return acc;
        }, {} as Record<string, number>);

        const explanationResult = await explainEmotionAnalysis({ analysisResults: emotionsMap });
        
        onAnalysisComplete({
          emotions: webcamAnalysis.emotions.map(e => ({ emotion: e.emotion, score: e.confidence })),
          explanation: explanationResult.explanation,
          imageDataUrl: imageDataUrl,
        });
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the image. Please try again.',
      });
      cleanup();
    }
  }, [onAnalysisComplete, toast, cleanup]);

  const startAnalysis = async () => {
    cleanup();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsAnalyzing(true);
          analysisIntervalRef.current = setInterval(captureAndAnalyze, 3000);
        };
      }
    } catch (err) {
      console.error('Error accessing webcam:', err);
      toast({
        variant: 'destructive',
        title: 'Webcam Error',
        description: 'Could not access the webcam. Please check permissions.',
      });
    }
  };

  const stopAnalysis = () => {
    cleanup();
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-muted">
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-full w-full object-cover"
          />
          {!isAnalyzing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Camera className="h-16 w-16 text-muted-foreground" />
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />
        <div className="flex justify-center">
          {isAnalyzing ? (
            <Button onClick={stopAnalysis} variant="destructive">
              <StopCircle className="mr-2 h-4 w-4" />
              Stop Analysis
            </Button>
          ) : (
            <Button onClick={startAnalysis}>
              <Camera className="mr-2 h-4 w-4" />
              Start Analysis
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
