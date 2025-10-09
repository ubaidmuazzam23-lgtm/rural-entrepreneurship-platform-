// server/src/routes/voiceRoutes.js
import express from 'express';
import multer from 'multer';
import voiceController from '../controllers/voiceController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Configure multer for audio uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});

// Apply auth middleware to protected routes
router.use(requireAuth);

// Speech to text
router.post('/stt', upload.single('audio'), voiceController.speechToText);

// Text to speech
router.post('/tts', voiceController.textToSpeech);

// Translate text
router.post('/translate', voiceController.translate);

// Get supported languages (public)
router.get('/languages', voiceController.getSupportedLanguages);

// Get available speakers
router.get('/speakers', voiceController.getSpeakers);

export default router;