import { ChromaClient } from 'chromadb';
import embeddingService from './embeddingService.js';

class ChromaService {
  constructor() {
    this.client = null;
    this.financeCollection = null;
    this.mentorCollection = null;
    this.financeCollectionName = 'indian_financing_schemes';
    this.mentorCollectionName = 'mentors';
  }

  /**
   * Initialize ChromaDB connection
   */
  async initialize() {
    try {
      this.client = new ChromaClient({
        path: process.env.CHROMA_URL || 'http://localhost:8000'
      });

      // Get or create finance collection
      this.financeCollection = await this.client.getOrCreateCollection({
        name: this.financeCollectionName,
        metadata: { 
          description: 'Indian Government Financing Schemes for Rural Entrepreneurs'
        },
        embeddingFunction: {
          generate: async (texts) => {
            return texts.map(text => {
              const arr = new Array(384).fill(0);
              for (let i = 0; i < text.length; i++) {
                arr[i % 384] += text.charCodeAt(i);
              }
              const mag = Math.sqrt(arr.reduce((sum, v) => sum + v * v, 0));
              return arr.map(v => v / (mag || 1));
            });
          }
        }
      });

      // Get or create mentor collection
      this.mentorCollection = await this.client.getOrCreateCollection({
        name: this.mentorCollectionName,
        metadata: { 
          description: 'Mentor profiles for AI matching'
        },
        embeddingFunction: {
          generate: async (texts) => {
            return texts.map(text => {
              const arr = new Array(384).fill(0);
              for (let i = 0; i < text.length; i++) {
                arr[i % 384] += text.charCodeAt(i);
              }
              const mag = Math.sqrt(arr.reduce((sum, v) => sum + v * v, 0));
              return arr.map(v => v / (mag || 1));
            });
          }
        }
      });

      console.log('✅ ChromaDB initialized successfully');
      
      const financeCount = await this.financeCollection.count();
      if (financeCount === 0) {
        console.log('⚠️ Finance collection is empty. Run seed script to populate schemes.');
      } else {
        console.log(`📊 Finance collection has ${financeCount} schemes loaded`);
      }

      const mentorCount = await this.mentorCollection.count();
      if (mentorCount === 0) {
        console.log('⚠️ Mentor collection is empty. Run seed script and initialize mentors.');
      } else {
        console.log(`👥 Mentor collection has ${mentorCount} mentors loaded`);
      }
    } catch (error) {
      console.error('❌ ChromaDB initialization error:', error);
      throw error;
    }
  }

  /**
   * Get finance collection (for backward compatibility)
   */
  async getFinanceCollection() {
    if (!this.financeCollection) {
      await this.initialize();
    }
    return this.financeCollection;
  }

  /**
   * Get mentor collection
   */
  async getMentorCollection() {
    if (!this.mentorCollection) {
      await this.initialize();
    }
    return this.mentorCollection;
  }

  /**
   * Search for matching schemes
   */
  async searchSchemes(query, filters = {}, topK = 10) {
    try {
      if (!this.financeCollection) {
        await this.initialize();
      }

      const queryEmbedding = await embeddingService.generateEmbedding(query);
      const whereClause = this.buildWhereClause(filters);

      const results = await this.financeCollection.query({
        queryEmbeddings: [queryEmbedding],
        nResults: topK,
        where: whereClause
      });

      return this.formatSearchResults(results);
    } catch (error) {
      console.error('ChromaDB Search Error:', error);
      throw error;
    }
  }

  /**
   * Search for matching mentors - WITH INDUSTRY FILTERING
   */
  async searchMentors(query, filters = {}, topK = 5) {
    try {
      if (!this.mentorCollection) {
        await this.initialize();
      }

      const queryEmbedding = await embeddingService.generateEmbedding(query);
      const whereClause = this.buildMentorWhereClause(filters);

      console.log('🔍 ChromaDB where clause:', JSON.stringify(whereClause));

      const results = await this.mentorCollection.query({
        queryEmbeddings: [queryEmbedding],
        nResults: topK,
        where: whereClause
      });

      const formatted = this.formatSearchResults(results);
      
      if (filters.industry) {
        console.log(`✓ Filtered results to ${formatted.length} mentors in ${filters.industry} industry`);
      }

      return formatted;
    } catch (error) {
      console.error('ChromaDB Mentor Search Error:', error);
      throw error;
    }
  }

  /**
   * Build where clause for filtering (schemes)
   */
  buildWhereClause(filters) {
    const conditions = [];
    
    if (filters.industry) {
      conditions.push({
        sector: { $eq: filters.industry }
      });
    }
    
    if (filters.state) {
      conditions.push({
        $or: [
          { applicable_states: { $eq: filters.state } },
          { applicable_states: { $eq: 'All India' } }
        ]
      });
    }
    
    if (filters.category) {
      conditions.push({
        target_beneficiary: { $eq: filters.category }
      });
    }
    
    if (filters.investmentRange) {
      conditions.push({
        max_amount: { $gte: filters.investmentRange }
      });
    }

    if (conditions.length === 0) return undefined;
    if (conditions.length === 1) return conditions[0];
    return { $and: conditions };
  }

  /**
   * Build where clause for mentor filtering - SIMPLIFIED FOR CHROMA
   */
  buildMentorWhereClause(filters) {
    // ChromaDB metadata filtering - keep it simple
    const where = {};
    
    if (filters.industry) {
      where.industry = filters.industry;
      console.log('🎯 Applying industry filter:', filters.industry);
    }
    
    // Note: ChromaDB metadata filters work differently than MongoDB
    // We can only do simple equality checks on metadata
    
    return Object.keys(where).length > 0 ? where : undefined;
  }

  /**
   * Format search results - IMPROVED SCORING
   * Converts ChromaDB distance scores to similarity scores (0-1 range)
   */
  formatSearchResults(results) {
    const formatted = [];
    
    if (!results.ids || results.ids[0].length === 0) {
      return formatted;
    }

    const distances = results.distances[0];
    const minDist = Math.min(...distances);
    const maxDist = Math.max(...distances);
    const range = maxDist - minDist || 1;

    for (let i = 0; i < results.ids[0].length; i++) {
      const distance = distances[i];
      
      // Normalize and invert: smaller distance = higher score
      let relevanceScore = 1 - ((distance - minDist) / range);
      
      // Scale scores to be more usable (0.4 to 1.0 range)
      relevanceScore = 0.4 + (relevanceScore * 0.6);
      
      // Clamp between 0 and 1
      relevanceScore = Math.max(0, Math.min(1, relevanceScore));
      
      formatted.push({
        id: results.ids[0][i],
        document: results.documents[0][i],
        metadata: results.metadatas[0][i],
        distance: distance,
        relevanceScore: relevanceScore
      });
    }
    
    return formatted;
  }

  /**
   * Get scheme by ID
   */
  async getSchemeById(schemeId) {
    try {
      if (!this.financeCollection) {
        await this.initialize();
      }

      const result = await this.financeCollection.get({
        ids: [schemeId]
      });

      if (result.ids.length === 0) {
        return null;
      }

      return {
        id: result.ids[0],
        document: result.documents[0],
        metadata: result.metadatas[0]
      };
    } catch (error) {
      console.error('Get Scheme By ID Error:', error);
      throw error;
    }
  }

  /**
   * Get mentor by ID from ChromaDB
   */
  async getMentorById(mentorId) {
    try {
      if (!this.mentorCollection) {
        await this.initialize();
      }

      const result = await this.mentorCollection.get({
        ids: [mentorId]
      });

      if (result.ids.length === 0) {
        return null;
      }

      return {
        id: result.ids[0],
        document: result.documents[0],
        metadata: result.metadatas[0]
      };
    } catch (error) {
      console.error('Get Mentor By ID Error:', error);
      throw error;
    }
  }

  /**
   * Add scheme to collection
   */
  async addScheme(schemeData) {
    try {
      if (!this.financeCollection) {
        await this.initialize();
      }

      const embedding = await embeddingService.generateEmbedding(
        schemeData.document
      );

      await this.financeCollection.add({
        ids: [schemeData.id],
        embeddings: [embedding],
        documents: [schemeData.document],
        metadatas: [schemeData.metadata]
      });

      console.log(`✅ Added scheme: ${schemeData.metadata.scheme_name}`);
    } catch (error) {
      console.error('Add Scheme Error:', error);
      throw error;
    }
  }

  /**
   * Add mentor to collection
   */
  async addMentor(mentorData) {
    try {
      if (!this.mentorCollection) {
        await this.initialize();
      }

      const embedding = await embeddingService.generateEmbedding(
        mentorData.document
      );

      await this.mentorCollection.add({
        ids: [mentorData.id],
        embeddings: [embedding],
        documents: [mentorData.document],
        metadatas: [mentorData.metadata]
      });

      console.log(`✅ Added mentor: ${mentorData.metadata.name}`);
    } catch (error) {
      console.error('Add Mentor Error:', error);
      throw error;
    }
  }

  /**
   * Add multiple schemes (bulk)
   */
  async addSchemesBulk(schemesArray) {
    try {
      if (!this.financeCollection) {
        await this.initialize();
      }

      const ids = [];
      const documents = [];
      const metadatas = [];
      const embeddings = [];

      for (const scheme of schemesArray) {
        const embedding = await embeddingService.generateEmbedding(scheme.document);
        
        ids.push(scheme.id);
        documents.push(scheme.document);
        metadatas.push(scheme.metadata);
        embeddings.push(embedding);
      }

      await this.financeCollection.add({
        ids,
        embeddings,
        documents,
        metadatas
      });

      console.log(`✅ Added ${schemesArray.length} schemes to ChromaDB`);
    } catch (error) {
      console.error('Bulk Add Schemes Error:', error);
      throw error;
    }
  }

  /**
   * Add multiple mentors (bulk)
   */
  async addMentorsBulk(mentorsArray) {
    try {
      if (!this.mentorCollection) {
        await this.initialize();
      }

      const ids = [];
      const documents = [];
      const metadatas = [];
      const embeddings = [];

      for (const mentor of mentorsArray) {
        const embedding = await embeddingService.generateEmbedding(mentor.document);
        
        ids.push(mentor.id);
        documents.push(mentor.document);
        metadatas.push(mentor.metadata);
        embeddings.push(embedding);
      }

      await this.mentorCollection.add({
        ids,
        embeddings,
        documents,
        metadatas
      });

      console.log(`✅ Added ${mentorsArray.length} mentors to ChromaDB`);
    } catch (error) {
      console.error('Bulk Add Mentors Error:', error);
      throw error;
    }
  }

  /**
   * Delete mentor from collection
   */
  async deleteMentor(mentorId) {
    try {
      if (!this.mentorCollection) {
        await this.initialize();
      }

      await this.mentorCollection.delete({
        ids: [mentorId]
      });

      console.log(`✅ Deleted mentor: ${mentorId}`);
    } catch (error) {
      console.error('Delete Mentor Error:', error);
      throw error;
    }
  }

  /**
   * Update mentor in collection
   */
  async updateMentor(mentorData) {
    try {
      await this.deleteMentor(mentorData.id);
      await this.addMentor(mentorData);
      console.log(`✅ Updated mentor: ${mentorData.metadata.name}`);
    } catch (error) {
      console.error('Update Mentor Error:', error);
      throw error;
    }
  }

  /**
   * Delete collection (use with caution!)
   */
  async deleteCollection(collectionType = 'finance') {
    try {
      const collectionName = collectionType === 'mentor'
        ? this.mentorCollectionName
        : this.financeCollectionName;
        
      await this.client.deleteCollection({ name: collectionName });
      
      if (collectionType === 'mentor') {
        this.mentorCollection = null;
      } else {
        this.financeCollection = null;
      }
      
      console.log(`✅ ${collectionType} collection deleted`);
    } catch (error) {
      console.error('Delete Collection Error:', error);
      throw error;
    }
  }

  /**
   * Get collection stats
   */
  async getStats() {
    try {
      if (!this.financeCollection || !this.mentorCollection) {
        await this.initialize();
      }

      const financeCount = await this.financeCollection.count();
      const mentorCount = await this.mentorCollection.count();
      
      return {
        finance: {
          collectionName: this.financeCollectionName,
          totalSchemes: financeCount,
          status: 'active'
        },
        mentors: {
          collectionName: this.mentorCollectionName,
          totalMentors: mentorCount,
          status: 'active'
        },
        overall: {
          totalCollections: 2,
          totalDocuments: financeCount + mentorCount
        }
      };
    } catch (error) {
      console.error('Get Stats Error:', error);
      throw error;
    }
  }
}

export default new ChromaService();