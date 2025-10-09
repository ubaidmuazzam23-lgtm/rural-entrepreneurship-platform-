// server/src/controllers/businessController.js
import businessService from '../services/businessService.js';

class BusinessController {
  
  // Create business plan from text input
  async createBusinessPlan(req, res) {
    try {
      const userId = req.auth.userId; // From Clerk middleware
      const businessData = req.body;

      // Validation
      if (!businessData.businessIdea || !businessData.industry || !businessData.initialInvestment) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: businessIdea, industry, initialInvestment'
        });
      }

      const businessPlan = await businessService.createBusinessPlan(userId, businessData);

      res.status(201).json({
        success: true,
        message: 'Business plan created successfully',
        data: businessPlan
      });
    } catch (error) {
      console.error('Create Business Plan Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create business plan',
        error: error.message
      });
    }
  }

  // Create business plan from voice input
  async createBusinessPlanFromVoice(req, res) {
    try {
      const userId = req.auth.userId;
      const audioFile = req.file; // Using multer middleware
      const { language, industry, initialInvestment, location } = req.body;

      if (!audioFile) {
        return res.status(400).json({
          success: false,
          message: 'Audio file is required'
        });
      }

      const metadata = {
        industry: industry || 'Other',
        initialInvestment: parseInt(initialInvestment) || 50000,
        location: location ? JSON.parse(location) : {},
        duration: req.body.duration
      };

      const result = await businessService.createBusinessPlanFromVoice(
        userId,
        audioFile.buffer,
        language || 'hi',
        metadata
      );

      res.status(201).json({
        success: true,
        message: 'Business plan created from voice successfully',
        data: result
      });
    } catch (error) {
      console.error('Create Business Plan From Voice Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create business plan from voice',
        error: error.message
      });
    }
  }

  // Get single business plan
  async getBusinessPlan(req, res) {
    try {
      const userId = req.auth.userId;
      const { planId } = req.params;

      const businessPlan = await businessService.getBusinessPlan(planId, userId);

      res.status(200).json({
        success: true,
        data: businessPlan
      });
    } catch (error) {
      console.error('Get Business Plan Error:', error);
      res.status(404).json({
        success: false,
        message: 'Business plan not found',
        error: error.message
      });
    }
  }

  // Get all user business plans
  async getUserBusinessPlans(req, res) {
    try {
      const userId = req.auth.userId;
      const filters = {
        industry: req.query.industry,
        status: req.query.status,
        limit: parseInt(req.query.limit) || 10
      };

      const businessPlans = await businessService.getUserBusinessPlans(userId, filters);

      res.status(200).json({
        success: true,
        count: businessPlans.length,
        data: businessPlans
      });
    } catch (error) {
      console.error('Get User Business Plans Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch business plans',
        error: error.message
      });
    }
  }

  // Update business plan
  async updateBusinessPlan(req, res) {
    try {
      const userId = req.auth.userId;
      const { planId } = req.params;
      const updates = req.body;

      const updatedPlan = await businessService.updateBusinessPlan(planId, userId, updates);

      res.status(200).json({
        success: true,
        message: 'Business plan updated successfully',
        data: updatedPlan
      });
    } catch (error) {
      console.error('Update Business Plan Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update business plan',
        error: error.message
      });
    }
  }

  // Delete business plan
  async deleteBusinessPlan(req, res) {
    try {
      const userId = req.auth.userId;
      const { planId } = req.params;

      await businessService.deleteBusinessPlan(planId, userId);

      res.status(200).json({
        success: true,
        message: 'Business plan deleted successfully'
      });
    } catch (error) {
      console.error('Delete Business Plan Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete business plan',
        error: error.message
      });
    }
  }

  // Improve business plan with AI
  async improveBusinessPlan(req, res) {
    try {
      const userId = req.auth.userId;
      const { planId } = req.params;
      const { improvementRequest } = req.body;

      if (!improvementRequest) {
        return res.status(400).json({
          success: false,
          message: 'Improvement request is required'
        });
      }

      const improvedPlan = await businessService.improveBusinessPlan(
        planId,
        userId,
        improvementRequest
      );

      res.status(200).json({
        success: true,
        message: 'Business plan improved successfully',
        data: improvedPlan
      });
    } catch (error) {
      console.error('Improve Business Plan Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to improve business plan',
        error: error.message
      });
    }
  }

  // Generate audio summary of business plan
  async generateAudio(req, res) {
    try {
      const userId = req.auth.userId;
      const { planId } = req.params;
      const { language } = req.query;

      const audioResult = await businessService.generateBusinessPlanAudio(
        planId,
        userId,
        language || 'hi'
      );

      res.set({
        'Content-Type': audioResult.contentType,
        'Content-Disposition': `attachment; filename="business-plan-${planId}.wav"`
      });

      res.send(audioResult.audioBuffer);
    } catch (error) {
      console.error('Generate Audio Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate audio',
        error: error.message
      });
    }
  }

  // Get user business statistics
  async getUserStats(req, res) {
    try {
      const userId = req.auth.userId;

      const stats = await businessService.getBusinessPlanStats(userId);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Get User Stats Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch statistics',
        error: error.message
      });
    }
  }
}

export default new BusinessController();