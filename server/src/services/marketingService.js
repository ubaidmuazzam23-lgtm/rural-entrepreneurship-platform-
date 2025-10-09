// server/src/services/marketingService.js
import groqService from './llm/groqService.js';
import Groq from 'groq-sdk';
import Marketing from '../models/Marketing.js';

class MarketingService {
  constructor() {
    // Initialize Groq instance lazily (only when needed)
    this._groq = null;
  }

  // Getter to create Groq instance only when needed
  get groq() {
    if (!this._groq) {
      if (!process.env.GROQ_API_KEY) {
        throw new Error('GROQ_API_KEY is not configured in environment variables');
      }
      this._groq = new Groq({
        apiKey: process.env.GROQ_API_KEY
      });
    }
    return this._groq;
  }

  /**
   * Generate social media content
   */
  async generateSocialMediaContent(businessData, platform = 'general', numberOfPosts = 5) {
    try {
      // Enhance business data with platform-specific requirements
      const enhancedData = {
        ...businessData,
        numberOfPosts,
        platform: platform || 'general',
        language: businessData.language || 'hi'
      };

      // Generate content using Groq
      const content = await groqService.generateMarketingContent(
        enhancedData,
        'social_media',
        platform
      );

      // Add platform-specific metadata
      return {
        ...content,
        platform,
        generatedAt: new Date(),
        language: businessData.language || 'hi'
      };

    } catch (error) {
      console.error('Generate Social Media Content Error:', error);
      throw error;
    }
  }

  /**
   * Generate WhatsApp marketing messages
   */
  async generateWhatsAppContent(businessData, messageType = 'all') {
    try {
      const enhancedData = {
        ...businessData,
        messageType,
        language: businessData.language || 'hi'
      };

      const content = await groqService.generateMarketingContent(
        enhancedData,
        'whatsapp'
      );

      return {
        ...content,
        generatedAt: new Date(),
        platform: 'whatsapp',
        language: businessData.language || 'hi'
      };

    } catch (error) {
      console.error('Generate WhatsApp Content Error:', error);
      throw error;
    }
  }

  /**
   * Generate flyer/poster content
   */
  async generateFlyerContent(businessData, flyerType = 'promotional', size = 'A4') {
    try {
      const enhancedData = {
        ...businessData,
        flyerType,
        size,
        language: businessData.language || 'hi'
      };

      const content = await groqService.generateMarketingContent(
        enhancedData,
        'flyer'
      );

      return {
        ...content,
        flyerType,
        size,
        generatedAt: new Date(),
        language: businessData.language || 'hi'
      };

    } catch (error) {
      console.error('Generate Flyer Content Error:', error);
      throw error;
    }
  }

  /**
   * Generate branding suggestions
   */
  async generateBrandingSuggestions(businessData) {
    try {
      const prompt = this.buildBrandingPrompt(businessData);

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are a brand consultant specializing in rural businesses in India.
Generate comprehensive branding strategies in ${businessData.language || 'Hindi'} that are:
- Culturally relevant and authentic
- Easy to implement for rural entrepreneurs
- Cost-effective
- Memorable and distinctive
- Suitable for local market positioning

Return valid JSON format.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 3000,
        response_format: { type: "json_object" }
      });

      return JSON.parse(completion.choices[0].message.content);

    } catch (error) {
      console.error('Generate Branding Suggestions Error:', error);
      throw error;
    }
  }

  /**
   * Build branding prompt
   */
  buildBrandingPrompt(businessData) {
    return `Generate comprehensive branding strategy for:

Business: ${businessData.businessName || businessData.businessIdea}
Industry: ${businessData.industry}
Location: ${businessData.location?.state || 'India'}
Target Audience: ${businessData.targetAudience || 'Rural community'}
Unique Selling Points: ${businessData.uniqueSellingPoints?.join(', ') || 'Quality products'}
Language: ${businessData.language || 'hi'}

Generate branding strategy in JSON format:
{
  "brandName": {
    "suggestions": ["name1", "name2", "name3"],
    "reasoning": "Why these names work",
    "availability": "Tips for checking name availability"
  },
  "tagline": {
    "options": ["tagline1", "tagline2", "tagline3"],
    "explanation": "Tagline rationale"
  },
  "colorPalette": {
    "primary": "#hexcode",
    "secondary": "#hexcode",
    "accent": "#hexcode",
    "reasoning": "Color psychology explanation",
    "culturalSignificance": "Cultural meaning of colors"
  },
  "logo": {
    "concept": "Logo concept description",
    "style": "Modern/Traditional/Minimalist/etc",
    "elements": ["element1", "element2"],
    "symbolism": "What the logo represents"
  },
  "brandVoice": {
    "tone": "Friendly/Professional/Authentic/etc",
    "personality": "Brand personality traits",
    "language": "Communication style guidelines"
  },
  "visualIdentity": {
    "typography": "Font recommendations",
    "imagery": "Image style guidelines",
    "patterns": "Pattern/texture suggestions"
  },
  "brandStory": {
    "origin": "Brand origin story",
    "mission": "Brand mission",
    "values": ["value1", "value2", "value3"],
    "narrative": "Compelling brand narrative"
  },
  "positioning": {
    "statement": "Brand positioning statement",
    "differentiation": "How to stand out",
    "competitiveAdvantage": "Key advantages"
  },
  "implementation": {
    "quickWins": ["action1", "action2", "action3"],
    "budget": "Cost-effective implementation tips",
    "timeline": "Phased implementation plan"
  }
}`;
  }

  /**
   * Generate packaging ideas for artisans/farmers
   */
  async generatePackagingIdeas(businessData, productType) {
    try {
      const prompt = this.buildPackagingPrompt(businessData, productType);

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are a packaging design expert for rural products in India.
Generate sustainable, cost-effective, and attractive packaging ideas in ${businessData.language || 'Hindi'}.
Focus on:
- Eco-friendly materials
- Low-cost solutions
- Local availability of materials
- Cultural aesthetics
- Practical functionality
- Regulatory compliance (FSSAI, etc.)

Return valid JSON format.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 3000,
        response_format: { type: "json_object" }
      });

      return JSON.parse(completion.choices[0].message.content);

    } catch (error) {
      console.error('Generate Packaging Ideas Error:', error);
      throw error;
    }
  }

  /**
   * Build packaging prompt
   */
  buildPackagingPrompt(businessData, productType) {
    return `Generate packaging design ideas for:

Product Type: ${productType}
Business: ${businessData.businessName || businessData.businessIdea}
Industry: ${businessData.industry}
Target Market: ${businessData.targetAudience || 'Local and urban markets'}
Budget: ${businessData.packagingBudget || 'Low-cost'}
Sustainability Focus: ${businessData.sustainabilityGoals || 'Eco-friendly preferred'}
Language: ${businessData.language || 'hi'}

Generate comprehensive packaging strategy in JSON:
{
  "primaryPackaging": {
    "materials": ["material1", "material2", "material3"],
    "dimensions": "Suggested sizes",
    "design": "Design concept",
    "features": ["feature1", "feature2"],
    "estimatedCost": "₹XX per unit"
  },
  "secondaryPackaging": {
    "materials": ["material1", "material2"],
    "purpose": "Bulk/transport packaging",
    "design": "Design concept"
  },
  "labelingRequirements": {
    "mandatoryInfo": ["info1", "info2"],
    "complianceStandards": ["FSSAI", "BIS", "etc"],
    "designElements": ["element1", "element2"]
  },
  "sustainabilityFeatures": {
    "ecoFriendlyMaterials": ["material1", "material2"],
    "biodegradability": "Biodegradable options",
    "recyclability": "Recycling guidelines",
    "localSourcing": "Local material sources"
  },
  "visualDesign": {
    "colorScheme": "Color suggestions",
    "typography": "Font recommendations",
    "imagery": "Visual elements",
    "branding": "Brand integration"
  },
  "functionalFeatures": {
    "resealability": "Resealing options",
    "portability": "Easy carrying features",
    "storage": "Storage-friendly design",
    "protection": "Product protection features"
  },
  "costBreakdown": [
    {"component": "Material", "cost": "₹XX"},
    {"component": "Printing", "cost": "₹XX"},
    {"component": "Labor", "cost": "₹XX"}
  ],
  "suppliers": {
    "localSuppliers": ["supplier1", "supplier2"],
    "onlineSources": ["source1", "source2"],
    "bulkOrdering": "Bulk purchase tips"
  },
  "implementation": {
    "steps": ["step1", "step2", "step3"],
    "timeline": "Implementation timeline",
    "minimumOrderQuantity": "MOQ details"
  }
}`;
  }

  /**
   * Generate SMS marketing content
   */
  async generateSMSContent(businessData) {
    try {
      const content = await groqService.generateMarketingContent(
        businessData,
        'sms'
      );

      return {
        ...content,
        generatedAt: new Date(),
        platform: 'sms',
        language: businessData.language || 'hi'
      };

    } catch (error) {
      console.error('Generate SMS Content Error:', error);
      throw error;
    }
  }

  /**
   * Generate email marketing content
   */
  async generateEmailContent(businessData, campaignType = 'newsletter') {
    try {
      const enhancedData = {
        ...businessData,
        campaignPurpose: campaignType
      };

      const content = await groqService.generateMarketingContent(
        enhancedData,
        'email'
      );

      return {
        ...content,
        campaignType,
        generatedAt: new Date(),
        platform: 'email',
        language: businessData.language || 'hi'
      };

    } catch (error) {
      console.error('Generate Email Content Error:', error);
      throw error;
    }
  }

  /**
   * Generate marketing calendar with festival-based campaigns
   */
  async generateMarketingCalendar(businessData, duration = 30) {
    try {
      const prompt = `Generate a ${duration}-day marketing calendar for:
      
Business: ${businessData.businessName || businessData.businessIdea}
Industry: ${businessData.industry}
Location: ${businessData.location?.state || 'India'}
Language: ${businessData.language || 'hi'}

Include:
- Festival-based campaigns (Diwali, Holi, local festivals)
- Seasonal promotions
- Weekly content themes
- Platform-specific posting schedule
- Budget allocation

Return JSON:
{
  "calendar": [
    {
      "date": "2025-10-15",
      "dayOfWeek": "Wednesday",
      "campaigns": [
        {
          "platform": "WhatsApp",
          "contentType": "Status update",
          "theme": "Festive offer",
          "timing": "9:00 AM"
        }
      ],
      "festivals": ["Festival name"],
      "budget": "₹500"
    }
  ],
  "weeklyThemes": ["Theme1", "Theme2"],
  "totalBudget": "₹15000",
  "keyMilestones": ["Milestone1", "Milestone2"]
}`;

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are a marketing calendar strategist for rural Indian businesses.
Create culturally relevant, festival-aware marketing calendars in ${businessData.language || 'Hindi'}.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 4000,
        response_format: { type: "json_object" }
      });

      return JSON.parse(completion.choices[0].message.content);

    } catch (error) {
      console.error('Generate Marketing Calendar Error:', error);
      throw error;
    }
  }

  /**
   * Bulk generate content for multiple platforms
   */
  async bulkGenerateContent(businessData, platforms) {
    try {
      const results = {};

      for (const platform of platforms) {
        switch (platform) {
          case 'social_media':
            results.socialMedia = await this.generateSocialMediaContent(businessData);
            break;
          case 'whatsapp':
            results.whatsapp = await this.generateWhatsAppContent(businessData);
            break;
          case 'flyer':
            results.flyer = await this.generateFlyerContent(businessData);
            break;
          case 'sms':
            results.sms = await this.generateSMSContent(businessData);
            break;
          case 'email':
            results.email = await this.generateEmailContent(businessData);
            break;
        }
      }

      return {
        businessData,
        content: results,
        generatedAt: new Date()
      };

    } catch (error) {
      console.error('Bulk Generate Content Error:', error);
      throw error;
    }
  }

  /**
   * Generate AI image prompts for DALL-E, Stable Diffusion, etc.
   */
  async generateImagePrompts(businessData, imageType = 'product') {
    try {
      const prompt = `Generate 5 detailed AI image generation prompts for ${imageType} images for:

Business: ${businessData.businessName || businessData.businessIdea}
Industry: ${businessData.industry}
Style Preference: ${businessData.imageStyle || 'Professional, culturally relevant'}

Return JSON:
{
  "prompts": [
    {
      "title": "Prompt title",
      "prompt": "Detailed prompt for AI image generation",
      "styleGuide": "photorealistic/illustration/minimalist/etc",
      "aspectRatio": "16:9",
      "colorScheme": "vibrant/muted/etc",
      "useCases": ["social media", "flyer", "website"]
    }
  ]
}`;

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are an expert at creating prompts for AI image generation tools. Create detailed, culturally relevant prompts."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.8,
        max_tokens: 2000,
        response_format: { type: "json_object" }
      });

      return JSON.parse(completion.choices[0].message.content);

    } catch (error) {
      console.error('Generate Image Prompts Error:', error);
      throw error;
    }
  }

  /**
   * Save marketing content to database
   */
  async saveContent(userId, businessPlanId, contentType, content) {
    try {
      const marketingContent = new Marketing({
        userId,
        businessPlanId,
        contentType,
        content,
        createdAt: new Date()
      });

      await marketingContent.save();
      return marketingContent;

    } catch (error) {
      console.error('Save Marketing Content Error:', error);
      throw error;
    }
  }

  /**
   * Get saved marketing content
   */
  async getSavedContent(userId, contentType = null) {
    try {
      const query = { userId };
      if (contentType) {
        query.contentType = contentType;
      }

      const content = await Marketing.find(query)
        .sort({ createdAt: -1 })
        .limit(50);

      return content;

    } catch (error) {
      console.error('Get Saved Content Error:', error);
      throw error;
    }
  }

  /**
   * Translate marketing content
   */
  async translateContent(content, targetLanguage) {
    try {
      const translated = await groqService.translateText(
        JSON.stringify(content),
        targetLanguage
      );

      return JSON.parse(translated);

    } catch (error) {
      console.error('Translate Content Error:', error);
      // Return original content if translation fails
      return content;
    }
  }
}

export default new MarketingService();