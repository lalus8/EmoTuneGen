import * as faceapi from 'face-api.js';

let isModelLoaded = false;

// Load face-api.js models
export const loadEmotionModels = async (): Promise<void> => {
  if (isModelLoaded) return;
  
  try {
    // Load models from CDN
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@latest/model';
    
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
    ]);
    
    isModelLoaded = true;
    console.log('Face-api.js models loaded successfully');
  } catch (error) {
    console.error('Error loading face-api.js models:', error);
    throw error;
  }
};

// Detect emotion from image element
export const detectEmotionFromImage = async (imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement): Promise<{ emotion: string; confidence: number }> => {
  try {
    // Ensure models are loaded
    if (!isModelLoaded) {
      await loadEmotionModels();
    }
    
    // Detect faces and expressions
    const detection = await faceapi
      .detectSingleFace(imageElement, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceExpressions();
    
    if (!detection || !detection.expressions) {
      throw new Error('No face detected in image');
    }
    
    // Get the emotion with highest confidence
    const expressions = detection.expressions;
    let maxEmotion = 'neutral';
    let maxConfidence = 0;
    
    // Map face-api.js emotions to our emotion types
    const emotionMap: Record<string, string> = {
      'happy': 'happy',
      'sad': 'sad',
      'angry': 'angry',
      'fearful': 'sad', // Map fear to sad
      'disgusted': 'angry', // Map disgust to angry
      'surprised': 'surprise',
      'neutral': 'neutral'
    };
    
    Object.entries(expressions).forEach(([emotion, confidence]) => {
      if (confidence > maxConfidence) {
        maxConfidence = confidence;
        maxEmotion = emotionMap[emotion] || 'neutral';
      }
    });
    
    return {
      emotion: maxEmotion,
      confidence: maxConfidence
    };
  } catch (error) {
    console.error('Error detecting emotion:', error);
    throw error;
  }
};

// Detect emotion from base64 image data
export const detectEmotionFromBase64 = async (base64Data: string): Promise<{ emotion: string; confidence: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = async () => {
      try {
        const result = await detectEmotionFromImage(img);
        resolve(result);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };
    
    img.src = base64Data;
  });
};

// Check if models are loaded
export const areModelsLoaded = (): boolean => {
  return isModelLoaded;
};