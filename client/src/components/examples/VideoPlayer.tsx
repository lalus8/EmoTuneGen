import VideoPlayer from '../VideoPlayer';

export default function VideoPlayerExample() {
  return (
    <VideoPlayer
      videoId="dQw4w9WgXcQ"
      onClose={() => console.log('Player closed')}
    />
  );
}