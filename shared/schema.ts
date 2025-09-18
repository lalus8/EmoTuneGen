import { z } from "zod";

// YouTube video data
export const youTubeVideoSchema = z.object({
  id: z.string(),
  title: z.string(),
  thumbnail: z.string(),
  channel: z.string(),
  duration: z.string(),
});

// Emotion detection request
export const emotionDetectionSchema = z.object({
  imageData: z.string(), // Base64 encoded image
});

// Music search request
export const musicSearchSchema = z.object({
  emotion: z.enum(["happy", "sad", "angry", "neutral", "surprise"]),
});

// API response types
export const emotionResultSchema = z.object({
  emotion: z.string(),
  confidence: z.number().min(0).max(1),
});

export const musicSearchResponseSchema = z.object({
  videos: z.array(youTubeVideoSchema),
  emotion: z.string(),
});

export type YouTubeVideo = z.infer<typeof youTubeVideoSchema>;
export type EmotionDetectionRequest = z.infer<typeof emotionDetectionSchema>;
export type MusicSearchRequest = z.infer<typeof musicSearchSchema>;
export type EmotionResult = z.infer<typeof emotionResultSchema>;
export type MusicSearchResponse = z.infer<typeof musicSearchResponseSchema>;
