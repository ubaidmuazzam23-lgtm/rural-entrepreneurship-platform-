// server/src/controllers/financeController.js
import financeService from '../services/financeService.js';
import BusinessPlan from '../models/BusinessPlan.js';

class FinanceController {

  /**
   * Find matching schemes for a business
   * POST /api/finance/match-schemes
   */
  async matchSchemes(req, res) {
    try {
    //   const userId = req.auth.userId;
    // Get business plan - don't filter by userId for now
const plan = await BusinessPlan.findOne({ _id: planId });

if (!plan) {
  return res.status(404).json({
    success: false,
    message: 'Business plan not found'
  });
}

      const result = await financeService.findMatchingSchemes(userId, businessData);

      res.status(200).json({
        success: true,
        message: `Found ${result.matchedSchemes.length} matching schemes`,
        data: result
      });

    } catch (error) {
      console.error('Match Schemes Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to find matching schemes',
        error: error.message
      });
    }
  }

  /**
   * Match schemes from existing business plan
   * POST /api/finance/match-from-plan/:planId
   */
  async matchSchemesFromPlan(req, res) {
    console.log('🔍 matchSchemesFromPlan called');
    console.log('📋 Plan ID:', req.params.planId);
    
    try {
      const userId = req.auth?.userId || 'anonymous-user';
      const { planId } = req.params;
      
      console.log('✅ Using userId:', userId);
      console.log('✅ Using planId:', planId);
      
      // FETCH THE BUSINESS PLAN
      const plan = await BusinessPlan.findById(planId);
      
      if (!plan) {
        return res.status(404).json({
          success: false,
          message: 'Business plan not found'
        });
      }
      
      console.log('✅ Plan found:', plan.businessName);
      
      // Prepare business data from plan
      const businessData = {
        businessPlanId: plan._id,
        businessIdea: plan.businessIdea,
        industry: plan.industry,
        investmentRequired: plan.financialProjections?.initialInvestment,
        location: plan.location,
        category: req.body.category || 'General',
        hasGST: req.body.hasGST || false,
        hasUdyam: req.body.hasUdyam || false
      };
      
      // Rest of your code continues...

      const result = await financeService.findMatchingSchemes(userId, businessData);

      res.status(200).json({
        success: true,
        message: `Found ${result.matchedSchemes.length} matching schemes for your business plan`,
        data: result
      });

    } catch (error) {
      console.error('Match Schemes From Plan Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to find matching schemes',
        error: error.message
      });
    }
  }

  /**
   * Get scheme details by ID
   * GET /api/finance/schemes/:schemeId
   */
  async getSchemeDetails(req, res) {
    try {
      const { schemeId } = req.params;

      const scheme = await financeService.getSchemeDetails(schemeId);

      if (!scheme) {
        return res.status(404).json({
          success: false,
          message: 'Scheme not found'
        });
      }

      res.status(200).json({
        success: true,
        data: scheme
      });

    } catch (error) {
      console.error('Get Scheme Details Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch scheme details',
        error: error.message
      });
    }
  }

  /**
   * Apply for a scheme
   * POST /api/finance/apply/:schemeId
   */
  async applyForScheme(req, res) {
    try {
      const userId = req.auth.userId;
      const { schemeId } = req.params;
      const applicationData = req.body;

      const application = await financeService.applyForScheme(
        userId,
        schemeId,
        applicationData
      );

      res.status(201).json({
        success: true,
        message: 'Application submitted successfully',
        data: application
      });

    } catch (error) {
      console.error('Apply Scheme Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit application',
        error: error.message
      });
    }
  }

  /**
   * Calculate Loan EMI
   * POST /api/finance/calculate/emi
   */
  async calculateEMI(req, res) {
    try {
      const userId = req.auth.userId;
      const { principal, annualRate, tenureMonths } = req.body;

      if (!principal || !annualRate || !tenureMonths) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: principal, annualRate, tenureMonths'
        });
      }

      const result = financeService.calculateLoanEMI(
        parseFloat(principal),
        parseFloat(annualRate),
        parseInt(tenureMonths)
      );

      // Save calculation
      await financeService.saveCalculation(userId, 'loan', req.body, result);

      res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Calculate EMI Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to calculate EMI',
        error: error.message
      });
    }
  }

  /**
   * Calculate ROI
   * POST /api/finance/calculate/roi
   */
  async calculateROI(req, res) {
    try {
      const userId = req.auth.userId;
      const { initialInvestment, finalValue, timeInYears } = req.body;

      if (!initialInvestment || !finalValue || !timeInYears) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: initialInvestment, finalValue, timeInYears'
        });
      }

      const result = financeService.calculateROI(
        parseFloat(initialInvestment),
        parseFloat(finalValue),
        parseFloat(timeInYears)
      );

      // Save calculation
      await financeService.saveCalculation(userId, 'roi', req.body, result);

      res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Calculate ROI Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to calculate ROI',
        error: error.message
      });
    }
  }

  /**
   * Calculate Break-Even Point
   * POST /api/finance/calculate/breakeven
   */
  async calculateBreakEven(req, res) {
    try {
      const userId = req.auth.userId;
      const { fixedCosts, variablePerUnit, pricePerUnit } = req.body;

      if (!fixedCosts || !variablePerUnit || !pricePerUnit) {
        return res.status(400).json({
          success: false,
          message: 'Missing required fields: fixedCosts, variablePerUnit, pricePerUnit'
        });
      }

      const result = financeService.calculateBreakEven(
        parseFloat(fixedCosts),
        parseFloat(variablePerUnit),
        parseFloat(pricePerUnit)
      );

      // Save calculation
      await financeService.saveCalculation(userId, 'breakeven', req.body, result);

      res.status(200).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Calculate Break-Even Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to calculate break-even point',
        error: error.message
      });
    }
  }

  /**
   * Get user's finance records
   * GET /api/finance/records
   */
  async getFinanceRecords(req, res) {
    try {
      const userId = req.auth.userId;

      const records = await financeService.getUserFinanceRecords(userId);

      res.status(200).json({
        success: true,
        count: records.length,
        data: records
      });

    } catch (error) {
      console.error('Get Finance Records Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch finance records',
        error: error.message
      });
    }
  }

  /**
   * Get user's applications
   * GET /api/finance/applications
   */
  async getApplications(req, res) {
    try {
      const userId = req.auth.userId;

      const records = await financeService.getUserFinanceRecords(userId);
      
      // Extract all applications
      const allApplications = records.flatMap(record => 
        record.applications.map(app => ({
          ...app.toObject(),
          businessPlan: record.businessPlanId
        }))
      );

      res.status(200).json({
        success: true,
        count: allApplications.length,
        data: allApplications
      });

    } catch (error) {
      console.error('Get Applications Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch applications',
        error: error.message
      });
    }
  }

  /**
   * Get calculation history
   * GET /api/finance/calculations
   */
  async getCalculations(req, res) {
    try {
      const userId = req.auth.userId;
      const { type } = req.query;

      const records = await financeService.getUserFinanceRecords(userId);
      
      // Extract all calculations
      let allCalculations = records.flatMap(record => record.calculations);

      // Filter by type if specified
      if (type) {
        allCalculations = allCalculations.filter(calc => calc.calculationType === type);
      }

      res.status(200).json({
        success: true,
        count: allCalculations.length,
        data: allCalculations
      });

    } catch (error) {
      console.error('Get Calculations Error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch calculations',
        error: error.message
      });
    }
  }
}

export default new FinanceController();