// server/src/services/financeService.js
import Finance from '../models/Finance.js';
import BusinessPlan from '../models/BusinessPlan.js';
import chromaService from './vector/chromaService.js';
import groqService from './llm/groqService.js';

class FinanceService {

  /**
   * Find matching schemes using RAG
   */
  async findMatchingSchemes(userId, businessData) {
    try {
      // 1. Create search query from business data
      const searchQuery = this.buildSearchQuery(businessData);

      // 2. Search in ChromaDB for relevant schemes
      const relevantSchemes = await chromaService.searchSchemes(
        searchQuery,
        {
          industry: businessData.industry,
          state: businessData.location?.state,
          category: businessData.category,
          investmentRange: businessData.investmentRequired
        },
        10 // top 10 matches
      );

      // 3. Use LLM to rank and explain matches
      const rankedSchemes = await this.rankSchemesWithLLM(
        businessData,
        relevantSchemes
      );

      // 4. Save to database
      let financeDoc = await Finance.findOne({ userId, businessPlanId: businessData.businessPlanId });
      
      if (!financeDoc) {
        financeDoc = new Finance({
          userId,
          businessPlanId: businessData.businessPlanId,
          businessDetails: businessData,
          matchedSchemes: rankedSchemes,
          lastSearchDate: new Date(),
          searchCount: 1
        });
      } else {
        financeDoc.matchedSchemes = rankedSchemes;
        financeDoc.lastSearchDate = new Date();
        financeDoc.searchCount += 1;
      }

      await financeDoc.save();

      return {
        success: true,
        matchedSchemes: rankedSchemes,
        totalMatches: rankedSchemes.length,
        searchQuery
      };

    } catch (error) {
      console.error('Find Matching Schemes Error:', error);
      throw error;
    }
  }

  /**
   * Build search query from business details
   */
  buildSearchQuery(businessData) {
    const parts = [];
    
    parts.push(businessData.businessIdea || '');
    parts.push(`${businessData.industry} business`);
    
    if (businessData.category) {
      parts.push(`${businessData.category} entrepreneur`);
    }
    
    if (businessData.location?.state) {
      parts.push(`${businessData.location.state} state`);
    }

    parts.push(`investment ${businessData.investmentRequired} rupees`);
    
    if (businessData.location?.isRural) {
      parts.push('rural area');
    }

    return parts.filter(Boolean).join(' ');
  }

  /**
   * Rank schemes using LLM for better matching
   */
  async rankSchemesWithLLM(businessData, schemes) {
    try {
      const prompt = `
You are a financial advisor specializing in Indian government schemes.

Business Details:
- Industry: ${businessData.industry}
- Investment Required: ₹${businessData.investmentRequired}
- Category: ${businessData.category}
- Location: ${businessData.location?.state || 'India'}
- Business Idea: ${businessData.businessIdea}

Available Schemes:
${schemes.map((s, i) => `
${i + 1}. ${s.metadata.scheme_name}
   Provider: ${s.metadata.provider}
   Max Amount: ₹${s.metadata.max_amount}
   Sector: ${s.metadata.sector}
   Eligibility: ${s.metadata.eligibility}
`).join('\n')}

Task: Rank these schemes by relevance (1-10 scale) and explain why each matches.

Return JSON:
{
  "rankedSchemes": [
    {
      "schemeId": "scheme_id",
      "schemeName": "name",
      "provider": "provider",
      "matchScore": 9.5,
      "eligibilityStatus": "Highly Eligible / Eligible / Partially Eligible",
      "recommendationReason": "Detailed reason why this scheme matches"
    }
  ]
}`;

      const result = await groqService.analyzeSchemes(prompt);
      return result.rankedSchemes;

    } catch (error) {
      console.error('LLM Ranking Error:', error);
      // Fallback to simple ranking
      return schemes.map((s, i) => ({
        schemeId: s.id,
        schemeName: s.metadata.scheme_name,
        provider: s.metadata.provider,
        matchScore: 10 - (i * 0.5),
        eligibilityStatus: 'Eligible',
        recommendationReason: 'Matches your business requirements'
      }));
    }
  }

  /**
   * Get scheme details by ID
   */
  async getSchemeDetails(schemeId) {
    try {
      const schemeData = await chromaService.getSchemeById(schemeId);
      
      if (!schemeData) {
        throw new Error('Scheme not found');
      }

      return schemeData;
    } catch (error) {
      console.error('Get Scheme Details Error:', error);
      throw error;
    }
  }

  /**
   * Apply for a scheme
   */
  async applyForScheme(userId, schemeId, applicationData) {
    try {
      const financeDoc = await Finance.findOne({ userId });
      
      if (!financeDoc) {
        throw new Error('No finance record found');
      }

      const scheme = financeDoc.matchedSchemes.find(s => s.schemeId === schemeId);
      
      if (!scheme) {
        throw new Error('Scheme not found in matched schemes');
      }

      financeDoc.applications.push({
        schemeId,
        schemeName: scheme.schemeName,
        provider: scheme.provider,
        status: 'submitted',
        applicationNumber: `APP${Date.now()}`,
        ...applicationData
      });

      await financeDoc.save();

      return financeDoc.applications[financeDoc.applications.length - 1];

    } catch (error) {
      console.error('Apply Scheme Error:', error);
      throw error;
    }
  }

  /**
   * Calculate loan EMI
   */
  calculateLoanEMI(principal, annualRate, tenureMonths) {
    const monthlyRate = annualRate / 12 / 100;
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) / 
                (Math.pow(1 + monthlyRate, tenureMonths) - 1);
    
    const totalPayment = emi * tenureMonths;
    const totalInterest = totalPayment - principal;

    return {
      emi: Math.round(emi),
      totalPayment: Math.round(totalPayment),
      totalInterest: Math.round(totalInterest),
      principal,
      interestRate: annualRate,
      tenure: tenureMonths
    };
  }

  /**
   * Calculate ROI
   */
  calculateROI(initialInvestment, finalValue, timeInYears) {
    const roi = ((finalValue - initialInvestment) / initialInvestment) * 100;
    const annualizedROI = roi / timeInYears;

    return {
      roi: roi.toFixed(2),
      annualizedROI: annualizedROI.toFixed(2),
      profit: finalValue - initialInvestment,
      initialInvestment,
      finalValue,
      timeInYears
    };
  }

  /**
   * Calculate Break-Even Point
   */
  calculateBreakEven(fixedCosts, variablePerUnit, pricePerUnit) {
    const contributionMargin = pricePerUnit - variablePerUnit;
    const breakEvenUnits = Math.ceil(fixedCosts / contributionMargin);
    const breakEvenRevenue = breakEvenUnits * pricePerUnit;

    return {
      breakEvenUnits,
      breakEvenRevenue,
      contributionMargin,
      fixedCosts,
      variablePerUnit,
      pricePerUnit
    };
  }

  /**
   * Get user's finance records
   */
  async getUserFinanceRecords(userId) {
    try {
      const records = await Finance.find({ userId })
        .populate('businessPlanId', 'businessName industry')
        .sort({ createdAt: -1 });

      return records;
    } catch (error) {
      console.error('Get Finance Records Error:', error);
      throw error;
    }
  }

  /**
   * Save calculation
   */
  async saveCalculation(userId, calculationType, inputs, results) {
    try {
      let financeDoc = await Finance.findOne({ userId });

      if (!financeDoc) {
        financeDoc = new Finance({ userId, businessDetails: {} });
      }

      financeDoc.calculations.push({
        calculationType,
        inputs,
        results,
        createdAt: new Date()
      });

      await financeDoc.save();

      return financeDoc.calculations[financeDoc.calculations.length - 1];
    } catch (error) {
      console.error('Save Calculation Error:', error);
      throw error;
    }
  }
}

export default new FinanceService();