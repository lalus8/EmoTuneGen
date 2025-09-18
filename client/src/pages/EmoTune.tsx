import { useState } from 'react';
import Hero from '@/components/Hero';
import EmotionDetector from '@/components/EmotionDetector';
import MusicResults from '@/components/MusicResults';
import VideoPlayer from '@/components/VideoPlayer';
import ThemeToggle from '@/components/ThemeToggle';

type AppView = 'hero' | 'detector' | 'results';

export default function EmoTune() {
  const [currentView, setCurrentView] = useState<AppView>('hero');
  const [detectedEmotion, setDetectedEmotion] = useState<string>('');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [detectionMode, setDetectionMode] = useState<'camera' | 'upload'>('camera');

  const handleCameraClick = () => {
    setDetectionMode('camera');
    setCurrentView('detector');
  };

  const handleUploadClick = () => {
    setDetectionMode('upload');
    setCurrentView('detector');
  };

  const handleEmotionDetected = (emotion: string) => {
    setDetectedEmotion(emotion);
    setCurrentView('results');
  };

  const handleBackToHome = () => {
    setCurrentView('hero');
    setDetectedEmotion('');
    setPlayingVideoId(null);
  };

  const handleVideoSelect = (videoId: string) => {
    setPlayingVideoId(videoId);
  };

  const handleClosePlayer = () => {
    setPlayingVideoId(null);
  };

  const handleCloseDetector = () => {
    setCurrentView('hero');
  };

  return (
    <div data-testid="container-emotune" className="min-h-screen bg-background text-foreground">
      {/* Header with theme toggle */}
      <div className="fixed top-4 right-4 z-40">
        <ThemeToggle />
      </div>

      {/* Main content */}
      {currentView === 'hero' && (
        <Hero
          onCameraClick={handleCameraClick}
          onUploadClick={handleUploadClick}
        />
      )}

      {currentView === 'detector' && (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-background to-primary/5">
          <EmotionDetector
            onEmotionDetected={handleEmotionDetected}
            onClose={handleCloseDetector}
            mode={detectionMode}
          />
        </div>
      )}

      {currentView === 'results' && (
        <div className="min-h-screen py-16 bg-gradient-to-br from-primary/5 via-background to-primary/5">
          <div className="container mx-auto px-4 space-y-8">
            {/* Back to home button */}
            <div className="flex justify-center">
              <button
                data-testid="button-back-home"
                onClick={handleBackToHome}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors underline"
              >
                ← Back to Home
              </button>
            </div>
            
            <MusicResults
              emotion={detectedEmotion}
              onVideoSelect={handleVideoSelect}
            />
          </div>
        </div>
      )}

      {/* Video player overlay */}
      {playingVideoId && (
        <VideoPlayer
          videoId={playingVideoId}
          onClose={handleClosePlayer}
        />
      )}
    </div>
  );
}