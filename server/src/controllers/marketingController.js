// server/src/controllers/marketingController.js
import marketingService from '../services/marketingService.js';

class MarketingController {
  
  /**
   * Generate social media posts
   * POST /api/marketing/social-media
   */
  async generateSocialMediaPosts(req, res) {
    try {
      const { businessData, platform, numberOfPosts } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const posts = await marketingService.generateSocialMediaContent(
        businessData,
        platform,
        numberOfPosts
      );

      res.status(200).json({
        success: true,
        data: posts
      });

    } catch (error) {
      console.error('Generate Social Media Posts Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate social media posts',
        error: error.message
      });
    }
  }

  /**
   * Generate WhatsApp marketing messages
   * POST /api/marketing/whatsapp
   */
  async generateWhatsAppMessages(req, res) {
    try {
      const { businessData, messageType } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const messages = await marketingService.generateWhatsAppContent(
        businessData,
        messageType
      );

      res.status(200).json({
        success: true,
        data: messages
      });

    } catch (error) {
      console.error('Generate WhatsApp Messages Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate WhatsApp messages',
        error: error.message
      });
    }
  }

  /**
   * Generate flyer/poster content
   * POST /api/marketing/flyer
   */
  async generateFlyerContent(req, res) {
    try {
      const { businessData, flyerType, size } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const flyer = await marketingService.generateFlyerContent(
        businessData,
        flyerType,
        size
      );

      res.status(200).json({
        success: true,
        data: flyer
      });

    } catch (error) {
      console.error('Generate Flyer Content Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate flyer content',
        error: error.message
      });
    }
  }

  /**
   * Generate branding suggestions
   * POST /api/marketing/branding
   */
  async generateBrandingSuggestions(req, res) {
    try {
      const { businessData } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const branding = await marketingService.generateBrandingSuggestions(
        businessData
      );

      res.status(200).json({
        success: true,
        data: branding
      });

    } catch (error) {
      console.error('Generate Branding Suggestions Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate branding suggestions',
        error: error.message
      });
    }
  }

  /**
   * Generate packaging ideas
   * POST /api/marketing/packaging
   */
  async generatePackagingIdeas(req, res) {
    try {
      const { businessData, productType } = req.body;

      if (!businessData || !productType) {
        return res.status(400).json({
          success: false,
          message: 'Business data and product type are required'
        });
      }

      const packaging = await marketingService.generatePackagingIdeas(
        businessData,
        productType
      );

      res.status(200).json({
        success: true,
        data: packaging
      });

    } catch (error) {
      console.error('Generate Packaging Ideas Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate packaging ideas',
        error: error.message
      });
    }
  }

  /**
   * Generate SMS marketing content
   * POST /api/marketing/sms
   */
  async generateSMSContent(req, res) {
    try {
      const { businessData } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const sms = await marketingService.generateSMSContent(businessData);

      res.status(200).json({
        success: true,
        data: sms
      });

    } catch (error) {
      console.error('Generate SMS Content Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate SMS content',
        error: error.message
      });
    }
  }

  /**
   * Generate email marketing content
   * POST /api/marketing/email
   */
  async generateEmailContent(req, res) {
    try {
      const { businessData, campaignType } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const email = await marketingService.generateEmailContent(
        businessData,
        campaignType
      );

      res.status(200).json({
        success: true,
        data: email
      });

    } catch (error) {
      console.error('Generate Email Content Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate email content',
        error: error.message
      });
    }
  }

  /**
   * Generate marketing calendar
   * POST /api/marketing/calendar
   */
  async generateMarketingCalendar(req, res) {
    try {
      const { businessData, duration } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const calendar = await marketingService.generateMarketingCalendar(
        businessData,
        duration || 30
      );

      res.status(200).json({
        success: true,
        data: calendar
      });

    } catch (error) {
      console.error('Generate Marketing Calendar Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate marketing calendar',
        error: error.message
      });
    }
  }

  /**
   * Generate content for multiple platforms at once
   * POST /api/marketing/bulk-generate
   */
  async bulkGenerateContent(req, res) {
    try {
      const { businessData, platforms } = req.body;

      if (!businessData || !platforms || platforms.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Business data and platforms are required'
        });
      }

      const content = await marketingService.bulkGenerateContent(
        businessData,
        platforms
      );

      res.status(200).json({
        success: true,
        data: content
      });

    } catch (error) {
      console.error('Bulk Generate Content Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate bulk content',
        error: error.message
      });
    }
  }

  /**
   * Save marketing content to database
   * POST /api/marketing/save
   */
  async saveMarketingContent(req, res) {
    try {
      const { userId, businessPlanId, contentType, content } = req.body;

      if (!userId || !contentType || !content) {
        return res.status(400).json({
          success: false,
          message: 'User ID, content type, and content are required'
        });
      }

      const saved = await marketingService.saveContent(
        userId,
        businessPlanId,
        contentType,
        content
      );

      res.status(201).json({
        success: true,
        data: saved
      });

    } catch (error) {
      console.error('Save Marketing Content Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to save marketing content',
        error: error.message
      });
    }
  }

  /**
   * Get user's saved marketing content
   * GET /api/marketing/saved/:userId
   */
  async getSavedContent(req, res) {
    try {
      const { userId } = req.params;
      const { contentType } = req.query;

      const content = await marketingService.getSavedContent(
        userId,
        contentType
      );

      res.status(200).json({
        success: true,
        data: content
      });

    } catch (error) {
      console.error('Get Saved Content Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve saved content',
        error: error.message
      });
    }
  }

  /**
   * Generate image prompts for AI image generation
   * POST /api/marketing/image-prompts
   */
  async generateImagePrompts(req, res) {
    try {
      const { businessData, imageType } = req.body;

      if (!businessData) {
        return res.status(400).json({
          success: false,
          message: 'Business data is required'
        });
      }

      const prompts = await marketingService.generateImagePrompts(
        businessData,
        imageType
      );

      res.status(200).json({
        success: true,
        data: prompts
      });

    } catch (error) {
      console.error('Generate Image Prompts Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to generate image prompts',
        error: error.message
      });
    }
  }

  /**
   * Translate marketing content
   * POST /api/marketing/translate
   */
  async translateContent(req, res) {
    try {
      const { content, targetLanguage } = req.body;

      if (!content || !targetLanguage) {
        return res.status(400).json({
          success: false,
          message: 'Content and target language are required'
        });
      }

      const translated = await marketingService.translateContent(
        content,
        targetLanguage
      );

      res.status(200).json({
        success: true,
        data: translated
      });

    } catch (error) {
      console.error('Translate Content Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to translate content',
        error: error.message
      });
    }
  }
}

export default new MarketingController();