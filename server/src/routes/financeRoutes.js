// server/src/routes/financeRoutes.js
import express from 'express';
import financeController from '../controllers/financeController.js';

const router = express.Router();

// Note: Authentication temporarily disabled for testing
// To enable auth: import { clerkMiddleware, requireAuth } from '@clerk/express';
// Then use: requireAuth() middleware

/**
 * @route   POST /api/finance/match-schemes
 * @desc    Find matching schemes based on business data
 * @access  Public
 */
router.post('/match-schemes', financeController.matchSchemes);

/**
 * @route   POST /api/finance/match-from-plan/:planId
 * @desc    Find matching schemes from existing business plan
 * @access  Public
 */
router.post('/match-from-plan/:planId', financeController.matchSchemesFromPlan);

/**
 * @route   GET /api/finance/schemes/:schemeId
 * @desc    Get detailed information about a specific scheme
 * @access  Public
 */
router.get('/schemes/:schemeId', financeController.getSchemeDetails);

/**
 * @route   POST /api/finance/apply/:schemeId
 * @desc    Apply for a financing scheme
 * @access  Public
 */
router.post('/apply/:schemeId', financeController.applyForScheme);

/**
 * @route   POST /api/finance/calculate/emi
 * @desc    Calculate loan EMI
 * @access  Public
 */
router.post('/calculate/emi', financeController.calculateEMI);

/**
 * @route   POST /api/finance/calculate/roi
 * @desc    Calculate Return on Investment
 * @access  Public
 */
router.post('/calculate/roi', financeController.calculateROI);

/**
 * @route   POST /api/finance/calculate/breakeven
 * @desc    Calculate break-even point
 * @access  Public
 */
router.post('/calculate/breakeven', financeController.calculateBreakEven);

/**
 * @route   GET /api/finance/records
 * @desc    Get user's finance records
 * @access  Public
 */
router.get('/records', financeController.getFinanceRecords);

/**
 * @route   GET /api/finance/applications
 * @desc    Get user's scheme applications
 * @access  Public
 */
router.get('/applications', financeController.getApplications);

/**
 * @route   GET /api/finance/calculations
 * @desc    Get user's calculation history
 * @access  Public
 */
router.get('/calculations', financeController.getCalculations);

export default router;