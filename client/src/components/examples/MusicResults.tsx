import MusicResults from '../MusicResults';

export default function MusicResultsExample() {
  return (
    <MusicResults
      emotion="happy"
      onVideoSelect={(videoId) => console.log('Video selected:', videoId)}
    />
  );
}