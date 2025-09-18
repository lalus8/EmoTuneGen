import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, Upload, Music } from 'lucide-react';

interface HeroProps {
  onCameraClick: () => void;
  onUploadClick: () => void;
}

export default function Hero({ onCameraClick, onUploadClick }: HeroProps) {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-primary/20 via-background to-primary/10 flex items-center justify-center p-4">
      {/* Floating music notes background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 text-primary/20 animate-bounce">
          <Music size={32} />
        </div>
        <div className="absolute top-32 right-20 text-primary/15 animate-pulse">
          <Music size={24} />
        </div>
        <div className="absolute bottom-32 left-1/4 text-primary/10 animate-bounce delay-1000">
          <Music size={28} />
        </div>
        <div className="absolute bottom-20 right-1/3 text-primary/20 animate-pulse delay-500">
          <Music size={20} />
        </div>
      </div>

      <Card className="relative z-10 max-w-2xl mx-auto text-center p-8 bg-card/80 backdrop-blur-sm border border-card-border">
        <div className="space-y-8">
          <div className="space-y-4">
            <h1 data-testid="text-title" className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-primary to-chart-2 bg-clip-text text-transparent">
              🎵 EmoTune
            </h1>
            <p className="text-xl text-muted-foreground max-w-lg mx-auto">
              Emotion-Based Music Recommender
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Discover music that matches your mood. Use your camera or upload a photo to detect emotions and get personalized YouTube recommendations.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <Button
              data-testid="button-camera"
              size="lg"
              onClick={onCameraClick}
              className="flex items-center gap-2 text-base"
            >
              <Camera size={20} />
              Use Camera
            </Button>
            <Button
              data-testid="button-upload"
              variant="outline"
              size="lg"
              onClick={onUploadClick}
              className="flex items-center gap-2 text-base"
            >
              <Upload size={20} />
              Upload Photo
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}