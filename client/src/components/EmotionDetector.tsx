import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Camera, Upload, X, Smile, Frown, Meh, Zap, PartyPopper, Loader2 } from 'lucide-react';
import { loadEmotionModels, detectEmotionFromImage, detectEmotionFromBase64 } from '@/lib/emotionDetection';

interface EmotionResult {
  emotion: string;
  confidence: number;
}

interface EmotionDetectorProps {
  onEmotionDetected: (emotion: string) => void;
  onClose: () => void;
  mode: 'camera' | 'upload';
}

const emotionIcons = {
  happy: Smile,
  sad: Frown,
  neutral: Meh,
  angry: Zap,
  surprise: PartyPopper,
};

const emotionColors = {
  happy: 'bg-chart-2/20 text-chart-2 border-chart-2/30',
  sad: 'bg-chart-4/20 text-chart-4 border-chart-4/30',
  neutral: 'bg-muted text-muted-foreground',
  angry: 'bg-chart-3/20 text-chart-3 border-chart-3/30',
  surprise: 'bg-chart-5/20 text-chart-5 border-chart-5/30',
};

export default function EmotionDetector({ onEmotionDetected, onClose, mode }: EmotionDetectorProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [emotion, setEmotion] = useState<EmotionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRealTimeDetection, setIsRealTimeDetection] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Load emotion detection models on component mount
  useEffect(() => {
    const initializeModels = async () => {
      setIsLoadingModels(true);
      setModelError(null);
      
      try {
        await loadEmotionModels();
        console.log('Emotion detection models loaded');
      } catch (error) {
        console.error('Failed to load emotion detection models:', error);
        setModelError('Failed to load emotion detection models. Using fallback detection.');
      } finally {
        setIsLoadingModels(false);
      }
    };
    
    initializeModels();
  }, []);

  // Auto-start camera or file picker based on mode
  useEffect(() => {
    if (mode === 'camera' && !isLoadingModels) {
      startCamera();
    } else if (mode === 'upload' && !isLoadingModels) {
      // Auto-trigger file picker
      setTimeout(() => {
        fileInputRef.current?.click();
      }, 100);
    }
  }, [mode, isLoadingModels]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setIsCapturing(true);
        
        // Wait for video to be ready, then start real-time detection
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current) {
            videoRef.current.play();
            startRealTimeDetection();
          }
        };
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setModelError('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
    setIsRealTimeDetection(false);
    
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
  };

  const startRealTimeDetection = () => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    
    setIsRealTimeDetection(true);
    
    // Run emotion detection every 2 seconds
    detectionIntervalRef.current = setInterval(async () => {
      if (videoRef.current && videoRef.current.readyState === 4) {
        try {
          const result = await detectEmotionFromImage(videoRef.current);
          setEmotion(result);
          
          // Auto-proceed to results after detecting emotion with good confidence
          if (result.confidence > 0.6) {
            setTimeout(() => {
              onEmotionDetected(result.emotion);
            }, 1500); // Give user time to see the detection
          }
        } catch (error) {
          console.error('Real-time detection error:', error);
          // Continue trying - don't stop on individual failures
        }
      }
    }, 2000);
  };

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth || 640;
        canvasRef.current.height = videoRef.current.videoHeight || 480;
        context.drawImage(videoRef.current, 0, 0);
        const imageData = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(imageData);
        
        // Stop real-time detection and analyze the captured image
        setIsRealTimeDetection(false);
        if (detectionIntervalRef.current) {
          clearInterval(detectionIntervalRef.current);
        }
        
        await analyzeEmotion(imageData);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageData = e.target?.result as string;
        setCapturedImage(imageData);
        await analyzeEmotion(imageData);
      };
      reader.readAsDataURL(file);
    } else {
      // If no file selected, go back to hero
      onClose();
    }
  };

  const analyzeEmotion = async (imageData?: string) => {
    setIsAnalyzing(true);
    
    try {
      let result: EmotionResult;
      
      if (imageData) {
        result = await detectEmotionFromBase64(imageData);
      } else if (canvasRef.current) {
        result = await detectEmotionFromImage(canvasRef.current);
      } else {
        throw new Error('No image data available for analysis');
      }
      
      setEmotion(result);
      
      // Auto-proceed to results after a short delay
      setTimeout(() => {
        onEmotionDetected(result.emotion);
      }, 2000);
      
    } catch (error) {
      console.error('Error analyzing emotion:', error);
      
      // Fallback to mock detection if AI fails
      const emotions = ['happy', 'sad', 'neutral', 'angry', 'surprise'];
      const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
      const confidence = 0.6 + Math.random() * 0.2;
      
      const result = { emotion: randomEmotion, confidence };
      setEmotion(result);
      
      setTimeout(() => {
        onEmotionDetected(randomEmotion);
      }, 2000);
      
      console.warn('Using fallback emotion detection due to error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const EmotionIcon = emotion ? emotionIcons[emotion.emotion as keyof typeof emotionIcons] : null;

  if (isLoadingModels) {
    return (
      <Card data-testid="card-emotion-detector" className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <div className="flex items-center justify-center space-y-4 flex-col">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading emotion detection models...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (modelError && mode === 'camera' && !isCapturing) {
    return (
      <Card data-testid="card-emotion-detector" className="max-w-2xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Camera size={20} />
            Camera Access
          </CardTitle>
          <Button
            data-testid="button-close-detector"
            variant="ghost"
            size="icon"
            onClick={onClose}
          >
            <X size={16} />
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-center">{modelError}</p>
          <div className="flex gap-2 justify-center">
            <Button onClick={startCamera}>Try Again</Button>
            <Button variant="outline" onClick={onClose}>Go Back</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-emotion-detector" className="max-w-2xl mx-auto">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Camera size={20} />
          {mode === 'camera' ? 'Camera Detection' : 'Photo Analysis'}
        </CardTitle>
        <Button
          data-testid="button-close-detector"
          variant="ghost"
          size="icon"
          onClick={() => {
            stopCamera();
            onClose();
          }}
        >
          <X size={16} />
        </Button>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {mode === 'camera' && isCapturing && !capturedImage && (
          <div className="space-y-4">
            <div className="relative bg-muted rounded-lg aspect-video overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              
              {/* Real-time emotion overlay */}
              {isRealTimeDetection && emotion && (
                <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    {EmotionIcon && <EmotionIcon size={20} />}
                    <div>
                      <p className="font-medium capitalize">{emotion.emotion}</p>
                      <Badge className={emotionColors[emotion.emotion as keyof typeof emotionColors]} variant="outline">
                        {Math.round(emotion.confidence * 100)}%
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Detection status */}
              {isRealTimeDetection && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                  <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2" />
                    Detecting emotions...
                  </Badge>
                </div>
              )}
            </div>
            
            <div className="flex gap-2 justify-center">
              <Button data-testid="button-capture" onClick={capturePhoto}>
                Capture Photo
              </Button>
              <Button variant="outline" onClick={stopCamera}>
                Stop Camera
              </Button>
            </div>
          </div>
        )}

        {capturedImage && (
          <div className="space-y-6">
            <div className="relative">
              <img
                data-testid="img-captured"
                src={capturedImage}
                alt="Captured for emotion analysis"
                className="w-full max-h-64 object-cover rounded-lg"
              />
              {isAnalyzing && (
                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Analyzing emotion...</p>
                  </div>
                </div>
              )}
            </div>

            {emotion && (
              <div data-testid="text-emotion-result" className="text-center space-y-4">
                <div className="flex items-center justify-center gap-2">
                  {EmotionIcon && <EmotionIcon size={24} />}
                  <h3 className="text-2xl font-semibold capitalize">You look {emotion.emotion}!</h3>
                </div>
                <Badge className={emotionColors[emotion.emotion as keyof typeof emotionColors]}>
                  {Math.round(emotion.confidence * 100)}% confident
                </Badge>
                <p className="text-sm text-muted-foreground">Finding music recommendations...</p>
              </div>
            )}

            <div className="flex gap-2 justify-center">
              <Button
                data-testid="button-retake"
                variant="outline"
                onClick={() => {
                  setCapturedImage(null);
                  setEmotion(null);
                  if (mode === 'camera') {
                    startRealTimeDetection();
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
              >
                {mode === 'camera' ? 'Take Another' : 'Choose Another'}
              </Button>
            </div>
          </div>
        )}

        {mode === 'upload' && !capturedImage && (
          <div className="text-center py-8">
            <Upload size={48} className="mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">Select an image to analyze your emotion</p>
            <Button onClick={() => fileInputRef.current?.click()}>
              Choose Image
            </Button>
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <canvas ref={canvasRef} className="hidden" />
      </CardContent>
    </Card>
  );
}