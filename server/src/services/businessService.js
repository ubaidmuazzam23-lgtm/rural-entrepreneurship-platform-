// server/src/services/businessService.js
import BusinessPlan from '../models/BusinessPlan.js';
import groqService from './llm/groqService.js';
import sarvamService from './voice/sarvamService.js';

class BusinessService {
  
  async createBusinessPlan(userId, businessData) {
    try {
      // Generate business plan using Groq AI
      const generatedPlan = await groqService.generateBusinessPlan(businessData);
      
      // Create new business plan document
      const businessPlan = new BusinessPlan({
        userId,
        ...generatedPlan,
        status: 'generated',
        generatedBy: 'ai'
      });

      await businessPlan.save();
      
      return businessPlan;
    } catch (error) {
      console.error('Business Plan Creation Error:', error);
      throw error;
    }
  }

  async createBusinessPlanFromVoice(userId, audioBuffer, language, metadata) {
    try {
      // Convert voice to text using Sarvam AI
      const sttResult = await sarvamService.speechToText(
        audioBuffer, 
        sarvamService.mapLanguageCode(language)
      );

      // Prepare business data from transcript
      const businessData = {
        businessIdea: sttResult.transcript,
        language: language,
        ...metadata,
        voiceInput: {
          transcript: sttResult.transcript,
          language: language,
          duration: metadata.duration
        }
      };

      // Generate business plan
      const generatedPlan = await groqService.generateBusinessPlan(businessData);
      
      // Create business plan document
      const businessPlan = new BusinessPlan({
        userId,
        ...generatedPlan,
        voiceInput: businessData.voiceInput,
        status: 'generated',
        generatedBy: 'ai'
      });

      await businessPlan.save();
      
      return {
        businessPlan,
        transcript: sttResult.transcript
      };
    } catch (error) {
      console.error('Voice Business Plan Creation Error:', error);
      throw error;
    }
  }

  async getBusinessPlan(planId, userId) {
    try {
      const plan = await BusinessPlan.findOne({ _id: planId, userId });
      
      if (!plan) {
        throw new Error('Business plan not found');
      }
      
      return plan;
    } catch (error) {
      console.error('Get Business Plan Error:', error);
      throw error;
    }
  }

  async getUserBusinessPlans(userId, filters = {}) {
    try {
      const query = { userId };
      
      if (filters.industry) {
        query.industry = filters.industry;
      }
      
      if (filters.status) {
        query.status = filters.status;
      }

      const plans = await BusinessPlan.find(query)
        .sort({ createdAt: -1 })
        .limit(filters.limit || 10);
      
      return plans;
    } catch (error) {
      console.error('Get User Business Plans Error:', error);
      throw error;
    }
  }

  async updateBusinessPlan(planId, userId, updates) {
    try {
      const plan = await BusinessPlan.findOne({ _id: planId, userId });
      
      if (!plan) {
        throw new Error('Business plan not found');
      }

      // Update fields
      Object.keys(updates).forEach(key => {
        if (updates[key] !== undefined) {
          plan[key] = updates[key];
        }
      });

      plan.status = 'edited';
      plan.generatedBy = 'ai-edited';
      plan.lastEditedAt = new Date();
      plan.version += 1;

      await plan.save();
      
      return plan;
    } catch (error) {
      console.error('Update Business Plan Error:', error);
      throw error;
    }
  }

  async deleteBusinessPlan(planId, userId) {
    try {
      const result = await BusinessPlan.deleteOne({ _id: planId, userId });
      
      if (result.deletedCount === 0) {
        throw new Error('Business plan not found');
      }
      
      return { message: 'Business plan deleted successfully' };
    } catch (error) {
      console.error('Delete Business Plan Error:', error);
      throw error;
    }
  }

  async improveBusinessPlan(planId, userId, improvementRequest) {
    try {
      const plan = await BusinessPlan.findOne({ _id: planId, userId });
      
      if (!plan) {
        throw new Error('Business plan not found');
      }

      // Get improved version from Groq
      const improved = await groqService.improveBusinessPlan(
        plan.toObject(),
        improvementRequest
      );

      // Update plan
      Object.keys(improved).forEach(key => {
        if (improved[key] !== undefined && key !== '_id') {
          plan[key] = improved[key];
        }
      });

      plan.status = 'edited';
      plan.generatedBy = 'ai-edited';
      plan.version += 1;
      plan.lastEditedAt = new Date();

      await plan.save();
      
      return plan;
    } catch (error) {
      console.error('Improve Business Plan Error:', error);
      throw error;
    }
  }

  async generateBusinessPlanAudio(planId, userId, language) {
    try {
      const plan = await BusinessPlan.findOne({ _id: planId, userId });
      
      if (!plan) {
        throw new Error('Business plan not found');
      }

      // Create summary text for TTS
      const summaryText = this.createBusinessPlanSummary(plan);

      // Convert to speech
      const audioResult = await sarvamService.textToSpeech(
        summaryText,
        sarvamService.mapLanguageCode(language)
      );

      return audioResult;
    } catch (error) {
      console.error('Generate Audio Error:', error);
      throw error;
    }
  }

  createBusinessPlanSummary(plan) {
    return `
      Business Plan Summary.
      
      Business Name: ${plan.businessName}.
      Industry: ${plan.industry}.
      
      Executive Summary: ${plan.executiveSummary}.
      
      Financial Highlights:
      Initial Investment: ${plan.financialProjections.initialInvestment} rupees.
      Break-even expected in month ${plan.financialProjections.breakEvenMonth}.
      Return on Investment: ${plan.financialProjections.roi} percent.
      
      Key Milestones: ${plan.milestones?.length || 0} milestones planned.
      
      This plan was generated to help you start your entrepreneurship journey.
    `.trim();
  }

  async getBusinessPlanStats(userId) {
    try {
      const stats = await BusinessPlan.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            totalPlans: { $sum: 1 },
            totalInvestment: { $sum: '$financialProjections.initialInvestment' },
            industries: { $addToSet: '$industry' }
          }
        }
      ]);

      return stats[0] || {
        totalPlans: 0,
        totalInvestment: 0,
        industries: []
      };
    } catch (error) {
      console.error('Get Stats Error:', error);
      throw error;
    }
  }
}

export default new BusinessService();