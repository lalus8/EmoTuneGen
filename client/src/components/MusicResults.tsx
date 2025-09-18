import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Play, Music, Heart, Loader2 } from 'lucide-react';

interface MusicVideo {
  id: string;
  title: string;
  thumbnail: string;
  channel: string;
  duration: string;
}

interface MusicResultsProps {
  emotion: string;
  onVideoSelect: (videoId: string) => void;
}

interface MusicSearchResponse {
  videos: MusicVideo[];
  emotion: string;
}

const emotionMessages = {
  happy: "Here are some upbeat tracks to keep the good vibes going!",
  sad: "Some soulful music to help you through this moment",
  angry: "Let's calm those nerves with some relaxing sounds",
  neutral: "Perfect background music for any activity",
  surprise: "Time to celebrate with these energetic hits!"
};

export default function MusicResults({ emotion, onVideoSelect }: MusicResultsProps) {
  const [likedVideos, setLikedVideos] = useState<Set<string>>(new Set());
  const [musicData, setMusicData] = useState<MusicSearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  // Fetch music recommendations from API
  useEffect(() => {
    const fetchMusic = async () => {
      if (!emotion) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch('/api/music/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ emotion })
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch music: ${response.status}`);
        }
        
        const data: MusicSearchResponse = await response.json();
        setMusicData(data);
      } catch (err) {
        setError(err as Error);
        console.error('Error fetching music:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchMusic();
  }, [emotion]);
  
  const videos = musicData?.videos || [];
  const message = emotionMessages[emotion as keyof typeof emotionMessages] || emotionMessages.neutral;
  
  if (isLoading) {
    return (
      <div data-testid="container-music-results" className="max-w-6xl mx-auto p-4 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Music size={24} />
            Music for Your Mood
          </h2>
          <Badge variant="outline" className="text-sm">
            Feeling {emotion}
          </Badge>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
            <p className="text-muted-foreground">Finding the perfect music for your mood...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div data-testid="container-music-results" className="max-w-6xl mx-auto p-4 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Music size={24} />
            Music for Your Mood
          </h2>
          <Badge variant="outline" className="text-sm">
            Feeling {emotion}
          </Badge>
        </div>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Sorry, we couldn't find music recommendations right now. Please try again later.</p>
        </div>
      </div>
    );
  }

  const toggleLike = (videoId: string) => {
    const newLikedVideos = new Set(likedVideos);
    if (likedVideos.has(videoId)) {
      newLikedVideos.delete(videoId);
    } else {
      newLikedVideos.add(videoId);
    }
    setLikedVideos(newLikedVideos);
  };

  return (
    <div data-testid="container-music-results" className="max-w-6xl mx-auto p-4 space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Music size={24} />
          Music for Your Mood
        </h2>
        <Badge variant="outline" className="text-sm">
          Feeling {emotion}
        </Badge>
        <p className="text-muted-foreground">{message}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map((video: MusicVideo) => (
          <Card key={video.id} data-testid={`card-video-${video.id}`} className="group hover-elevate overflow-hidden">
            <div className="relative">
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full aspect-video object-cover"
                onError={(e) => {
                  // Fallback to a placeholder if image fails to load
                  (e.target as HTMLImageElement).src = `data:image/svg+xml;base64,${btoa(`
                    <svg width="320" height="180" viewBox="0 0 320 180" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="320" height="180" fill="#f3f4f6"/>
                      <circle cx="160" cy="90" r="30" fill="#e5e7eb"/>
                      <polygon points="150,75 150,105 175,90" fill="#9ca3af"/>
                      <text x="160" y="130" text-anchor="middle" font-family="Arial" font-size="12" fill="#6b7280">${video.title}</text>
                    </svg>
                  `)}`;
                }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <Button
                  data-testid={`button-play-${video.id}`}
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onVideoSelect(video.id)}
                >
                  <Play size={20} />
                </Button>
              </div>
              <Badge className="absolute top-2 right-2 text-xs bg-background/80 text-foreground">
                {video.duration}
              </Badge>
            </div>
            
            <CardContent className="p-4">
              <div className="space-y-2">
                <h3 className="font-medium line-clamp-2 text-sm">{video.title}</h3>
                <p className="text-xs text-muted-foreground">{video.channel}</p>
                <div className="flex items-center justify-between">
                  <Button
                    data-testid={`button-play-text-${video.id}`}
                    size="sm"
                    variant="outline"
                    onClick={() => onVideoSelect(video.id)}
                    className="text-xs"
                  >
                    <Play size={12} className="mr-1" />
                    Play
                  </Button>
                  <Button
                    data-testid={`button-like-${video.id}`}
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() => toggleLike(video.id)}
                  >
                    <Heart 
                      size={14} 
                      className={likedVideos.has(video.id) ? 'fill-red-500 text-red-500' : ''} 
                    />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center text-xs text-muted-foreground">
        Results powered by YouTube Data API • Personalized for your emotions
      </div>
    </div>
  );
}