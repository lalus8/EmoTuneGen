import Hero from '../Hero';

export default function HeroExample() {
  return (
    <Hero
      onCameraClick={() => console.log('Camera clicked')}
      onUploadClick={() => console.log('Upload clicked')}
    />
  );
}