// // server/src/routes/marketingRoutes.js
// import express from 'express';
// import marketingController from '../controllers/marketingController.js';
// import { requireAuth } from '@clerk/express';

// const router = express.Router();

// // Apply authentication middleware to all routes
// router.use(requireAuth());

// /**
//  * Social Media Routes
//  */
// router.post('/social-media', marketingController.generateSocialMediaPosts);

// /**
//  * WhatsApp Routes
//  */
// router.post('/whatsapp', marketingController.generateWhatsAppMessages);

// /**
//  * Flyer/Poster Routes
//  */
// router.post('/flyer', marketingController.generateFlyerContent);

// /**
//  * Branding Routes
//  */
// router.post('/branding', marketingController.generateBrandingSuggestions);

// /**
//  * Packaging Routes
//  */
// router.post('/packaging', marketingController.generatePackagingIdeas);

// /**
//  * SMS Routes
//  */
// router.post('/sms', marketingController.generateSMSContent);

// /**
//  * Email Routes
//  */
// router.post('/email', marketingController.generateEmailContent);

// /**
//  * Marketing Calendar Routes
//  */
// router.post('/calendar', marketingController.generateMarketingCalendar);

// /**
//  * Bulk Generation Routes
//  */
// router.post('/bulk-generate', marketingController.bulkGenerateContent);

// /**
//  * Image Prompt Generation Routes
//  */
// router.post('/image-prompts', marketingController.generateImagePrompts);

// /**
//  * Translation Routes
//  */
// router.post('/translate', marketingController.translateContent);

// /**
//  * Save & Retrieve Content Routes
//  */
// router.post('/save', marketingController.saveMarketingContent);
// router.get('/saved/:userId', marketingController.getSavedContent);

// export default router;


// server/src/routes/marketingRoutes.js
import express from 'express';
import marketingController from '../controllers/marketingController.js';
import { requireAuth } from '../middleware/authMiddleware.js'; // Use YOUR custom middleware

const router = express.Router();

// Apply authentication middleware to all routes
router.use(requireAuth); // Remove the () - it's already a function

/**
 * Social Media Routes
 */
router.post('/social-media', marketingController.generateSocialMediaPosts);

/**
 * WhatsApp Routes
 */
router.post('/whatsapp', marketingController.generateWhatsAppMessages);

/**
 * Flyer/Poster Routes
 */
router.post('/flyer', marketingController.generateFlyerContent);

/**
 * Branding Routes
 */
router.post('/branding', marketingController.generateBrandingSuggestions);

/**
 * Packaging Routes
 */
router.post('/packaging', marketingController.generatePackagingIdeas);

/**
 * SMS Routes
 */
router.post('/sms', marketingController.generateSMSContent);

/**
 * Email Routes
 */
router.post('/email', marketingController.generateEmailContent);

/**
 * Marketing Calendar Routes
 */
router.post('/calendar', marketingController.generateMarketingCalendar);

/**
 * Bulk Generation Routes
 */
router.post('/bulk-generate', marketingController.bulkGenerateContent);

/**
 * Image Prompt Generation Routes
 */
router.post('/image-prompts', marketingController.generateImagePrompts);

/**
 * Translation Routes
 */
router.post('/translate', marketingController.translateContent);

/**
 * Save & Retrieve Content Routes
 */
router.post('/save', marketingController.saveMarketingContent);
router.get('/saved/:userId', marketingController.getSavedContent);

export default router;