import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, ExternalLink } from 'lucide-react';

interface VideoPlayerProps {
  videoId: string;
  onClose: () => void;
}

export default function VideoPlayer({ videoId, onClose }: VideoPlayerProps) {
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
  
  return (
    <div data-testid="container-video-player" className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between py-3">
          <CardTitle className="text-lg">Now Playing</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              data-testid="button-open-youtube"
              variant="ghost"
              size="icon"
              onClick={() => window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank')}
              title="Open in YouTube"
            >
              <ExternalLink size={16} />
            </Button>
            <Button
              data-testid="button-close-player"
              variant="ghost"
              size="icon"
              onClick={onClose}
            >
              <X size={16} />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="aspect-video bg-muted">
            <iframe
              data-testid="iframe-youtube"
              src={embedUrl}
              title="YouTube video player"
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}