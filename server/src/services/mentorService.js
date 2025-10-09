import Mentor from '../models/Mentor.js';
import chromaService from './vector/chromaService.js';
import Groq from 'groq-sdk';

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Get mentor collection from ChromaDB
 */
async function getMentorCollection() {
  try {
    return await chromaService.getMentorCollection();
  } catch (error) {
    console.error('Error getting mentor collection:', error);
    throw error;
  }
}

class MentorService {
  /**
   * Initialize ChromaDB collection with mentor data
   */
  async initializeMentorVectorDB() {
    try {
      const mentors = await Mentor.find({ isActive: true, verificationStatus: 'verified' });
      const collection = await getMentorCollection();

      // Clear existing data
      try {
        const existingIds = await collection.get();
        if (existingIds.ids && existingIds.ids.length > 0) {
          await collection.delete({ ids: existingIds.ids });
        }
      } catch (e) {
        console.log('No existing data to clear');
      }

      const documents = [];
      const metadatas = [];
      const ids = [];

      for (const mentor of mentors) {
        const mentorText = this.createMentorText(mentor);
        
        documents.push(mentorText);
        ids.push(mentor._id.toString());
        metadatas.push({
          mentorId: mentor._id.toString(),
          name: mentor.name,
          expertise: mentor.expertise.join(', '),
          industry: mentor.industry,
          experienceYears: mentor.experienceYears,
          organization: mentor.organization?.name || '',
          rating: mentor.rating,
          menteeCount: mentor.menteeCount
        });
      }

      if (documents.length > 0) {
        await collection.add({
          ids,
          documents,
          metadatas
        });
      }

      console.log(`✅ Initialized ${mentors.length} mentors in vector database`);
      return { success: true, count: mentors.length };
    } catch (error) {
      console.error('Error initializing mentor vector DB:', error);
      throw error;
    }
  }

  /**
   * Create rich text representation of mentor for embedding
   */
  createMentorText(mentor) {
    return `
Mentor: ${mentor.name}
Industry: ${mentor.industry}
Expertise: ${mentor.expertise.join(', ')}
Focus Areas: ${mentor.focusAreas.join(', ')}
Experience: ${mentor.experienceYears} years
Organization: ${mentor.organization?.name || 'Independent'} (${mentor.organization?.type || ''})
Bio: ${mentor.bio || ''}
Languages: ${mentor.languages.join(', ')}
Location: ${mentor.location?.state || 'Remote'}, ${mentor.location?.district || ''}
Availability: ${mentor.availability}
Success Rate: ${mentor.successRate}%
Mentees Helped: ${mentor.menteeCount}
Rating: ${mentor.rating}/5
    `.trim();
  }

  /**
   * Match mentors based on business plan using RAG - WITH INDUSTRY FILTERING
   */
  async matchMentors(businessPlan, options = {}) {
    try {
      const {
        topK = 5,
        minScore = 0.2,
        filters = {}
      } = options;

      // IMPORTANT: Automatically filter by business plan industry
      if (businessPlan.industry && !filters.industry) {
        filters.industry = businessPlan.industry;
        console.log('🎯 Auto-filtering by industry:', filters.industry);
      }

      const queryText = this.extractBusinessPlanQuery(businessPlan);
      
      console.log('🔍 Searching for mentors with query:', queryText);
      console.log('🎯 Industry filter applied:', filters.industry || 'None');

      const results = await chromaService.searchMentors(queryText, filters, topK * 3);
      
      console.log('📊 ChromaDB returned results:', results.length);

      const matchedMentors = [];
      
      for (const result of results) {
        console.log(`Mentor: ${result.metadata.name} (${result.metadata.industry}), Score: ${result.relevanceScore.toFixed(3)}`);
        
        if (result.relevanceScore >= minScore) {
          console.log(`✓ Score ${result.relevanceScore.toFixed(3)} >= ${minScore}, fetching mentor ID: ${result.metadata.mentorId}`);
          
          try {
            const mentor = await Mentor.findById(result.metadata.mentorId);
            
            if (mentor) {
              console.log(`✓ Found mentor in DB: ${mentor.name} (${mentor.industry})`);
              matchedMentors.push({
                mentor,
                matchScore: Math.round(result.relevanceScore * 100),
                reasoning: await this.generateMatchReasoning(businessPlan, mentor)
              });
            } else {
              console.log(`✗ Mentor ID ${result.metadata.mentorId} not found in database`);
            }
          } catch (dbError) {
            console.error(`✗ Error fetching mentor ${result.metadata.mentorId}:`, dbError.message);
          }
        } else {
          console.log(`✗ Score ${result.relevanceScore.toFixed(3)} < ${minScore}, skipping`);
        }
      }

      console.log('✅ Matched mentors:', matchedMentors.length);

      // FALLBACK: If no mentors found through vector search, try industry match
      if (matchedMentors.length === 0 && businessPlan.industry) {
        console.log('🔄 No vector matches found. Trying industry-based fallback...');
        const industryMentors = await this.fallbackIndustryMatch(businessPlan, topK);
        
        for (const mentor of industryMentors) {
          matchedMentors.push({
            mentor,
            matchScore: 65,
            reasoning: await this.generateMatchReasoning(businessPlan, mentor)
          });
        }
        console.log(`✅ Found ${matchedMentors.length} mentors through industry fallback`);
      }

      const topMentors = matchedMentors
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, topK);

      console.log('🎯 Top mentors after filtering:', topMentors.length);
      
      if (topMentors.length > 0) {
        console.log('🎯 Final matched mentors:', topMentors.map(m => `${m.mentor.name} (${m.mentor.industry})`).join(', '));
      }

      return {
        matches: topMentors,
        query: queryText,
        totalFound: topMentors.length
      };
    } catch (error) {
      console.error('Error matching mentors:', error);
      throw error;
    }
  }

  /**
   * Fallback: Match mentors by industry when vector search fails
   */
  async fallbackIndustryMatch(businessPlan, limit = 5) {
    try {
      console.log(`🔍 Searching for mentors in industry: ${businessPlan.industry}`);
      
      const mentors = await Mentor.find({
        industry: businessPlan.industry,
        isActive: true,
        verificationStatus: 'verified'
      })
      .sort({ rating: -1, experienceYears: -1 })
      .limit(limit);

      console.log(`✅ Found ${mentors.length} mentors in ${businessPlan.industry} industry`);
      
      return mentors;
    } catch (error) {
      console.error('Error in fallback industry match:', error);
      return [];
    }
  }

  /**
   * Extract relevant query from business plan
   */
  extractBusinessPlanQuery(businessPlan) {
    const {
      businessIdea,
      businessName,
      industry,
      category,
      targetMarket,
      challenges,
      goals,
      location
    } = businessPlan;

    return `
Industry: ${industry || category}
Business: ${businessIdea || businessName}
Location: ${location?.state || ''} ${location?.district || ''}
Challenges: ${challenges?.join(', ') || ''}
Goals: ${goals?.join(', ') || ''}
Required Expertise: ${businessPlan.requiredExpertise?.join(', ') || ''}
    `.trim();
  }

  /**
   * Generate AI reasoning for why a mentor matches
   */
  async generateMatchReasoning(businessPlan, mentor) {
    try {
      const prompt = `Explain in 2-3 sentences why this mentor is a good match for the entrepreneur.

Business Plan:
- Business: ${businessPlan.businessIdea || businessPlan.businessName}
- Industry: ${businessPlan.industry || businessPlan.category}
- Challenges: ${businessPlan.challenges?.join(', ') || 'Not specified'}

Mentor:
- Name: ${mentor.name}
- Expertise: ${mentor.expertise.join(', ')}
- Focus Areas: ${mentor.focusAreas.join(', ')}
- Experience: ${mentor.experienceYears} years
- Success Rate: ${mentor.successRate}%

Keep it concise and specific. Focus on relevant expertise overlap.`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.7,
        max_tokens: 150
      });

      return completion.choices[0]?.message?.content?.trim() ||
        `${mentor.name} has ${mentor.experienceYears} years of experience in ${mentor.expertise.join(', ')} and has successfully mentored ${mentor.menteeCount} entrepreneurs.`;
    } catch (error) {
      console.error('Error generating reasoning:', error);
      return `${mentor.name} has ${mentor.experienceYears} years of experience in ${mentor.expertise.join(', ')} and has successfully mentored ${mentor.menteeCount} entrepreneurs.`;
    }
  }

  /**
   * Build ChromaDB where clause for filtering
   */
  buildWhereClause(filters) {
    const where = {};
    
    if (filters.industry) {
      where.industry = filters.industry;
    }
    if (filters.minExperience) {
      where.experienceYears = { $gte: filters.minExperience };
    }
    if (filters.minRating) {
      where.rating = { $gte: filters.minRating };
    }
    
    return Object.keys(where).length > 0 ? where : undefined;
  }

  /**
   * Add new mentor to vector database
   */
  async addMentorToVectorDB(mentor) {
    try {
      const mentorText = this.createMentorText(mentor);
      
      const mentorData = {
        id: mentor._id.toString(),
        document: mentorText,
        metadata: {
          mentorId: mentor._id.toString(),
          name: mentor.name,
          expertise: mentor.expertise.join(', '),
          industry: mentor.industry,
          experienceYears: mentor.experienceYears,
          rating: mentor.rating
        }
      };

      await chromaService.addMentor(mentorData);

      mentor.chromaId = mentor._id.toString();
      await mentor.save();

      return { success: true };
    } catch (error) {
      console.error('Error adding mentor to vector DB:', error);
      throw error;
    }
  }

  /**
   * Update mentor in vector database
   */
  async updateMentorInVectorDB(mentorId) {
    try {
      const mentor = await Mentor.findById(mentorId);
      if (!mentor) throw new Error('Mentor not found');

      const mentorText = this.createMentorText(mentor);
      
      const mentorData = {
        id: mentor._id.toString(),
        document: mentorText,
        metadata: {
          mentorId: mentor._id.toString(),
          name: mentor.name,
          expertise: mentor.expertise.join(', '),
          industry: mentor.industry,
          experienceYears: mentor.experienceYears,
          rating: mentor.rating
        }
      };

      await chromaService.updateMentor(mentorData);

      return { success: true };
    } catch (error) {
      console.error('Error updating mentor in vector DB:', error);
      throw error;
    }
  }

  /**
   * Get mentor recommendations with AI insights
   */
  async getRecommendationsWithInsights(businessPlan, mentorIds) {
    try {
      const mentors = await Mentor.find({ _id: { $in: mentorIds } });
      
      const recommendations = await Promise.all(
        mentors.map(async (mentor) => {
          const insights = await this.generateDetailedInsights(businessPlan, mentor);
          return {
            mentor,
            insights
          };
        })
      );

      return recommendations;
    } catch (error) {
      console.error('Error getting recommendations with insights:', error);
      throw error;
    }
  }

  /**
   * Generate detailed insights about mentor-entrepreneur fit
   */
  async generateDetailedInsights(businessPlan, mentor) {
    try {
      const prompt = `Analyze the fit between this entrepreneur and mentor. Provide:
1. Key strengths of this mentorship match (2-3 points)
2. Specific areas where the mentor can help (2-3 points)
3. Potential challenges the mentor has expertise in (2-3 points)

Business: ${businessPlan.businessIdea}
Industry: ${businessPlan.industry}
Stage: ${businessPlan.stage || 'Planning'}

Mentor: ${mentor.name}
Expertise: ${mentor.expertise.join(', ')}
Focus: ${mentor.focusAreas.join(', ')}

Format as JSON with keys: strengths (array), helpAreas (array), expertiseChallenges (array)`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.7,
        max_tokens: 300
      });

      const response = completion.choices[0]?.message?.content?.trim();
      return JSON.parse(response);
    } catch (error) {
      console.error('Error generating detailed insights:', error);
      return {
        strengths: ['Relevant industry experience', 'Strong track record'],
        helpAreas: ['Business strategy', 'Market development', 'Operations'],
        expertiseChallenges: ['Scaling operations', 'Financial management']
      };
    }
  }
}

export default new MentorService();