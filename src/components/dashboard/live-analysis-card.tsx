'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { analyzeEmotionsFromWebcam } from '@/ai/flows/analyze-emotions-from-webcam';
import { explainEmotionAnalysis } from '@/ai/flows/explain-emotion-analysis';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AnalysisResult } from '@/lib/types';
import { Camera, StopCircle, RefreshCw, ScanFace } from 'lucide-react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';

interface LiveAnalysisCardProps {
  onAnalysisComplete: (result: AnalysisResult) => void;
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
}

export function LiveAnalysisCard({ onAnalysisComplete, isAnalyzing, setIsAnalyzing }: LiveAnalysisCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();
  
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  }, []);
  
  useEffect(() => {
    return () => {
      cleanupStream();
    };
  }, [cleanupStream]);

  const startCamera = async () => {
    if (isCameraOn) return;
    cleanupStream();
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraOn(true);
      }
    } catch (err) {
      console.error('Error accessing webcam:', err);
      toast({
        variant: 'destructive',
        title: 'Webcam Error',
        description: 'Could not access webcam. Please check permissions.',
      });
    }
  };

  const capturePicture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    
    const imageDataUrl = canvas.toDataURL('image/jpeg');
    setCapturedImage(imageDataUrl);
    cleanupStream();
  };

  const retakePicture = () => {
    setCapturedImage(null);
    startCamera();
  };

  const analyzeImage = async () => {
    if (!capturedImage) return;

    setIsAnalyzing(true);
    try {
      const webcamAnalysis = await analyzeEmotionsFromWebcam({ photoDataUri: capturedImage });
      
      if (webcamAnalysis && webcamAnalysis.emotions.length > 0) {
        const emotionsMap = webcamAnalysis.emotions.reduce((acc, e) => {
          acc[e.emotion] = e.confidence;
          return acc;
        }, {} as Record<string, number>);

        const explanationResult = await explainEmotionAnalysis({ analysisResults: emotionsMap });
        
        onAnalysisComplete({
          emotions: webcamAnalysis.emotions.map(e => ({ emotion: e.emotion, score: e.confidence })),
          explanation: explanationResult.explanation,
          imageDataUrl: capturedImage,
        });
      } else {
        toast({ title: 'No emotions detected', description: 'Could not detect any emotions in the image.' });
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not analyze the image. Please try again.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="relative aspect-video w-full overflow-hidden rounded-md bg-muted flex items-center justify-center">
          {capturedImage ? (
             <Image src={capturedImage} alt="Captured" layout="fill" objectFit="contain" />
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className={`h-full w-full object-cover ${!isCameraOn ? 'hidden' : ''}`}
              />
              {!isCameraOn && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <Camera className="h-16 w-16 text-muted-foreground" />
                </div>
              )}
            </>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />
        <div className="flex justify-center gap-4">
          {!isCameraOn && !capturedImage && (
            <Button onClick={startCamera}>
              <Camera className="mr-2 h-4 w-4" />
              Enable Camera
            </Button>
          )}

          {isCameraOn && !capturedImage && (
            <>
              <Button onClick={capturePicture}>
                <Camera className="mr-2 h-4 w-4" />
                Capture Picture
              </Button>
              <Button onClick={cleanupStream} variant="outline">
                <StopCircle className="mr-2 h-4 w-4" />
                Turn Off Camera
              </Button>
            </>
          )}

          {capturedImage && (
             <div className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row">
               <Button onClick={analyzeImage} disabled={isAnalyzing} className="w-full sm:w-auto">
                 {isAnalyzing ? (
                   <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                 ) : (
                   <ScanFace className="mr-2 h-4 w-4" />
                 )}
                 Analyze Picture
               </Button>
               <Button onClick={retakePicture} variant="outline" disabled={isAnalyzing} className="w-full sm:w-auto">
                 <RefreshCw className="mr-2 h-4 w-4" />
                 Retake Picture
               </Button>
             </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
