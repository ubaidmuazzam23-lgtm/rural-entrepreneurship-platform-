import express from 'express';
import mentorController from '../controllers/mentorController.js';
// Import your auth middleware if you have it
// import { authenticate, isAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (no auth required for testing)
router.get('/', mentorController.getAllMentors);
router.get('/search', mentorController.searchMentors);
router.get('/:id', mentorController.getMentorById);

// Protected routes - uncomment when you add auth middleware
// router.post('/match', authenticate, mentorController.matchMentors);
// router.post('/recommendations', authenticate, mentorController.getDetailedRecommendations);

// Temporarily allow without auth for testing
router.post('/match', mentorController.matchMentors);
router.post('/recommendations', mentorController.getDetailedRecommendations);

// Admin routes - uncomment when you add auth
// router.post('/', authenticate, isAdmin, mentorController.createMentor);
// router.put('/:id', authenticate, isAdmin, mentorController.updateMentor);
// router.post('/admin/initialize-db', authenticate, isAdmin, mentorController.initializeVectorDB);

// Temporarily allow without auth for testing
router.post('/', mentorController.createMentor);
router.put('/:id', mentorController.updateMentor);
router.post('/admin/initialize-db', mentorController.initializeVectorDB);

// Make sure to export default
export default router;