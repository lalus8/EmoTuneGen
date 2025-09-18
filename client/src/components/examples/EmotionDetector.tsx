import EmotionDetector from '../EmotionDetector';

export default function EmotionDetectorExample() {
  return (
    <div className="p-4">
      <EmotionDetector
        onEmotionDetected={(emotion) => console.log('Detected emotion:', emotion)}
        onClose={() => console.log('Detector closed')}
      />
    </div>
  );
}