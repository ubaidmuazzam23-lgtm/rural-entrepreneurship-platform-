import mentorService from '../services/mentorService.js';
import Mentor from '../models/Mentor.js';
import BusinessPlan from '../models/BusinessPlan.js';

class MentorController {
  /**
   * Match mentors based on business plan
   * POST /api/mentors/match
   */
  async matchMentors(req, res) {
    try {
      const { businessPlanId, filters, topK } = req.body;
      // const userId = req.user.id; // Uncomment when auth is ready

      // Get business plan
      const businessPlan = await BusinessPlan.findById(businessPlanId);
      // When auth ready: BusinessPlan.findOne({ _id: businessPlanId, userId })

      if (!businessPlan) {
        return res.status(404).json({
          success: false,
          message: 'Business plan not found'
        });
      }

      // Match mentors using RAG
      const results = await mentorService.matchMentors(businessPlan, {
        topK: topK || 5,
        filters: filters || {}
      });

      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      console.error('Error in matchMentors:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to match mentors',
        error: error.message
      });
    }
  }

  /**
   * Get all mentors with optional filters
   * GET /api/mentors
   */
  async getAllMentors(req, res) {
    try {
      const {
        industry,
        expertise,
        minRating,
        minExperience,
        location,
        page = 1,
        limit = 10
      } = req.query;

      const query = {
        isActive: true,
        verificationStatus: 'verified'
      };

      if (industry) query.industry = industry;
      if (expertise) query.expertise = { $in: [expertise] };
      if (minRating) query.rating = { $gte: parseFloat(minRating) };
      if (minExperience) query.experienceYears = { $gte: parseInt(minExperience) };
      if (location) query['location.state'] = location;

      const skip = (page - 1) * limit;
      const mentors = await Mentor.find(query)
        .sort({ rating: -1, menteeCount: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Mentor.countDocuments(query);

      res.json({
        success: true,
        data: {
          mentors,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Error in getAllMentors:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch mentors',
        error: error.message
      });
    }
  }

  /**
   * Get mentor by ID
   * GET /api/mentors/:id
   */
  async getMentorById(req, res) {
    try {
      const { id } = req.params;

      const mentor = await Mentor.findOne({
        _id: id,
        isActive: true,
        verificationStatus: 'verified'
      });

      if (!mentor) {
        return res.status(404).json({
          success: false,
          message: 'Mentor not found'
        });
      }

      res.json({
        success: true,
        data: mentor
      });
    } catch (error) {
      console.error('Error in getMentorById:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch mentor',
        error: error.message
      });
    }
  }

  /**
   * Get detailed mentor recommendations with AI insights
   * POST /api/mentors/recommendations
   */
  async getDetailedRecommendations(req, res) {
    try {
      const { businessPlanId, mentorIds } = req.body;
      // const userId = req.user.id; // Uncomment when auth is ready

      const businessPlan = await BusinessPlan.findById(businessPlanId);
      // When auth ready: BusinessPlan.findOne({ _id: businessPlanId, userId })

      if (!businessPlan) {
        return res.status(404).json({
          success: false,
          message: 'Business plan not found'
        });
      }

      const recommendations = await mentorService.getRecommendationsWithInsights(
        businessPlan,
        mentorIds
      );

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      console.error('Error in getDetailedRecommendations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get recommendations',
        error: error.message
      });
    }
  }

  /**
   * Initialize mentor vector database (Admin only)
   * POST /api/mentors/admin/initialize-db
   */
  async initializeVectorDB(req, res) {
    try {
      const result = await mentorService.initializeMentorVectorDB();

      res.json({
        success: true,
        message: 'Mentor vector database initialized',
        data: result
      });
    } catch (error) {
      console.error('Error in initializeVectorDB:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to initialize vector database',
        error: error.message
      });
    }
  }

  /**
   * Search mentors by keywords
   * GET /api/mentors/search
   */
  async searchMentors(req, res) {
    try {
      const { query, limit = 10 } = req.query;

      if (!query) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required'
        });
      }

      const mentors = await Mentor.find({
        isActive: true,
        verificationStatus: 'verified',
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { expertise: { $regex: query, $options: 'i' } },
          { industry: { $regex: query, $options: 'i' } },
          { focusAreas: { $regex: query, $options: 'i' } }
        ]
      }).limit(parseInt(limit));

      res.json({
        success: true,
        data: mentors
      });
    } catch (error) {
      console.error('Error in searchMentors:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search mentors',
        error: error.message
      });
    }
  }

  /**
   * Create new mentor (Admin only)
   * POST /api/mentors
   */
  async createMentor(req, res) {
    try {
      const mentorData = req.body;

      const mentor = new Mentor(mentorData);
      await mentor.save();

      // Add to vector database if verified
      if (mentor.verificationStatus === 'verified' && mentor.isActive) {
        await mentorService.addMentorToVectorDB(mentor);
      }

      res.status(201).json({
        success: true,
        message: 'Mentor created successfully',
        data: mentor
      });
    } catch (error) {
      console.error('Error in createMentor:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create mentor',
        error: error.message
      });
    }
  }

  /**
   * Update mentor (Admin only)
   * PUT /api/mentors/:id
   */
  async updateMentor(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const mentor = await Mentor.findByIdAndUpdate(
        id,
        updates,
        { new: true, runValidators: true }
      );

      if (!mentor) {
        return res.status(404).json({
          success: false,
          message: 'Mentor not found'
        });
      }

      // Update in vector database
      if (mentor.verificationStatus === 'verified' && mentor.isActive) {
        await mentorService.updateMentorInVectorDB(id);
      }

      res.json({
        success: true,
        message: 'Mentor updated successfully',
        data: mentor
      });
    } catch (error) {
      console.error('Error in updateMentor:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update mentor',
        error: error.message
      });
    }
  }
}

export default new MentorController();