import { type YouTubeVideo, type EmotionResult } from "@shared/schema";

// EmoTune doesn't need persistent storage - everything is handled in real-time
// This interface provides methods for external API calls

export interface IStorage {
  searchYouTubeVideos(emotion: string): Promise<YouTubeVideo[]>;
  detectEmotion(imageData: string): Promise<EmotionResult>;
}

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

// Emotion to search query mapping
const emotionSearchQueries = {
  happy: 'happy songs playlist',
  sad: 'sad songs playlist',
  angry: 'calm relaxing music',
  neutral: 'lofi beats playlist',
  surprise: 'party songs playlist'
};

export class MemStorage implements IStorage {
  async searchYouTubeVideos(emotion: string): Promise<YouTubeVideo[]> {
    const query = emotionSearchQueries[emotion as keyof typeof emotionSearchQueries] || 'music';
    
    if (!YOUTUBE_API_KEY) {
      console.error('YouTube API key not found in environment variables');
      return this.getFallbackVideos(emotion);
    }
    
    try {
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&key=${YOUTUBE_API_KEY}&type=video&maxResults=5&videoCategoryId=10`;
      
      const response = await fetch(searchUrl);
      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        console.error('YouTube API Error:', data.error);
        return this.getFallbackVideos(emotion);
      }
      
      // Get video details for duration
      const videoIds = data.items.map((item: any) => item.id.videoId).join(',');
      const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${videoIds}&key=${YOUTUBE_API_KEY}`;
      
      const detailsResponse = await fetch(detailsUrl);
      const detailsData = await detailsResponse.json();
      
      return data.items.map((item: any, index: number) => {
        const details = detailsData.items?.[index];
        const duration = details?.contentDetails?.duration || 'Unknown';
        
        // Convert ISO 8601 duration to readable format
        const readableDuration = this.convertDuration(duration);
        
        return {
          id: item.id.videoId,
          title: item.snippet.title,
          thumbnail: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default.url,
          channel: item.snippet.channelTitle,
          duration: readableDuration
        };
      });
    } catch (error) {
      console.error('Error fetching YouTube videos:', error);
      return this.getFallbackVideos(emotion);
    }
  }

  async detectEmotion(imageData: string): Promise<EmotionResult> {
    // Mock emotion detection for now - in real implementation would use TensorFlow.js
    // This will be replaced by frontend-based emotion detection using face-api.js
    const emotions = ['happy', 'sad', 'neutral', 'angry', 'surprise'];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const confidence = 0.7 + Math.random() * 0.3; // Random confidence between 70-100%
    
    return {
      emotion: randomEmotion,
      confidence
    };
  }

  private convertDuration(isoDuration: string): string {
    if (isoDuration === 'Unknown') return 'Unknown';
    
    // Parse ISO 8601 duration (e.g., PT4M13S = 4 minutes 13 seconds)
    const match = isoDuration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return 'Unknown';
    
    const hours = match[1] ? parseInt(match[1]) : 0;
    const minutes = match[2] ? parseInt(match[2]) : 0;
    const seconds = match[3] ? parseInt(match[3]) : 0;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  }

  private getFallbackVideos(emotion: string): YouTubeVideo[] {
    // Fallback mock data if YouTube API fails
    const mockResults: Record<string, YouTubeVideo[]> = {
      happy: [
        { id: 'ZbZSe6N_BXs', title: 'Happy - Pharrell Williams', thumbnail: 'https://img.youtube.com/vi/ZbZSe6N_BXs/mqdefault.jpg', channel: 'Pharrell Williams', duration: '4:00' },
        { id: 'fLexgOxsZu0', title: 'Uptown Funk - Bruno Mars', thumbnail: 'https://img.youtube.com/vi/fLexgOxsZu0/mqdefault.jpg', channel: 'Bruno Mars', duration: '4:30' }
      ],
      sad: [
        { id: '4zLfCnGVeL4', title: 'Mad World - Gary Jules', thumbnail: 'https://img.youtube.com/vi/4zLfCnGVeL4/mqdefault.jpg', channel: 'Gary Jules', duration: '3:07' },
        { id: 'hLQl3WQQoQ0', title: 'Someone Like You - Adele', thumbnail: 'https://img.youtube.com/vi/hLQl3WQQoQ0/mqdefault.jpg', channel: 'Adele', duration: '4:45' }
      ],
      angry: [
        { id: 'WChTqYlDjtI', title: 'Relaxing Piano Music', thumbnail: 'https://img.youtube.com/vi/WChTqYlDjtI/mqdefault.jpg', channel: 'Calm Music', duration: '60:00' },
        { id: 'lFcSrYw-ARY', title: 'Ocean Waves - Nature Sounds', thumbnail: 'https://img.youtube.com/vi/lFcSrYw-ARY/mqdefault.jpg', channel: 'Nature Sounds', duration: '30:00' }
      ],
      neutral: [
        { id: '5qap5aO4i9A', title: 'Lofi Hip Hop Radio', thumbnail: 'https://img.youtube.com/vi/5qap5aO4i9A/mqdefault.jpg', channel: 'Lofi Girl', duration: 'LIVE' },
        { id: 'DWcJFNfaw9c', title: 'Chillhop Essentials', thumbnail: 'https://img.youtube.com/vi/DWcJFNfaw9c/mqdefault.jpg', channel: 'Chillhop Music', duration: '2:00:00' }
      ],
      surprise: [
        { id: 'fJ9rUzIMcZQ', title: 'Party Rock Anthem - LMFAO', thumbnail: 'https://img.youtube.com/vi/fJ9rUzIMcZQ/mqdefault.jpg', channel: 'LMFAO', duration: '4:23' },
        { id: 'QcIy9NiNbmo', title: 'Can\'t Stop the Feeling - JT', thumbnail: 'https://img.youtube.com/vi/QcIy9NiNbmo/mqdefault.jpg', channel: 'Justin Timberlake', duration: '3:56' }
      ]
    };
    
    return mockResults[emotion] || mockResults.neutral;
  }
}

export const storage = new MemStorage();
