import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { musicSearchSchema, emotionDetectionSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Search for music based on emotion
  app.post("/api/music/search", async (req, res) => {
    try {
      const { emotion } = musicSearchSchema.parse(req.body);
      const videos = await storage.searchYouTubeVideos(emotion);
      
      res.json({ videos, emotion });
    } catch (error) {
      console.error('Error in music search:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid request data', details: error.errors });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Detect emotion from uploaded image
  app.post("/api/emotion/detect", upload.single('image'), async (req, res) => {
    try {
      let imageData: string;
      
      if (req.file) {
        // Handle file upload
        imageData = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      } else if (req.body.imageData) {
        // Handle base64 string from camera
        const { imageData: base64Data } = emotionDetectionSchema.parse(req.body);
        imageData = base64Data;
      } else {
        return res.status(400).json({ error: 'No image data provided' });
      }
      
      const result = await storage.detectEmotion(imageData);
      res.json(result);
    } catch (error) {
      console.error('Error in emotion detection:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid request data', details: error.errors });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);

  return httpServer;
}
