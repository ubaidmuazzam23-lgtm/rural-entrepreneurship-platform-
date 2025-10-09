// server/src/routes/businessRoutes.js
import express from 'express';
import multer from 'multer';
import businessController from '../controllers/businessController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Configure multer for file uploads (voice input)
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

// Apply auth middleware to all routes
router.use(requireAuth);

// Create business plan from text
router.post('/create', businessController.createBusinessPlan);

// Create business plan from voice
router.post('/create-from-voice', upload.single('audio'), businessController.createBusinessPlanFromVoice);

// Get all user business plans
router.get('/plans', businessController.getUserBusinessPlans);

// Get specific business plan
router.get('/plans/:planId', businessController.getBusinessPlan);

// Update business plan
router.put('/plans/:planId', businessController.updateBusinessPlan);

// Delete business plan
router.delete('/plans/:planId', businessController.deleteBusinessPlan);

// Improve business plan with AI
router.post('/plans/:planId/improve', businessController.improveBusinessPlan);

// Generate audio summary
router.get('/plans/:planId/audio', businessController.generateAudio);

// Get user statistics
router.get('/stats', businessController.getUserStats);

export default router;