// server/src/services/vector/embeddingService.js
import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

class EmbeddingService {

  /**
   * Generate embedding using Groq (via LLM simulation)
   * Note: For production, use proper embedding models like OpenAI, Cohere, or HuggingFace
   */
  async generateEmbedding(text) {
    try {
      // Option 1: Use a simple hash-based embedding (for development/testing)
      return this.simpleEmbedding(text);

      // Option 2: Uncomment below to use actual embedding API when available
      // return await this.groqEmbedding(text);
      
    } catch (error) {
      console.error('Embedding Generation Error:', error);
      throw error;
    }
  }

  /**
   * Simple embedding using text hashing (for development)
   * This is a placeholder - replace with real embeddings in production
   */
  simpleEmbedding(text) {
    const dimension = 384; // Standard embedding dimension
    const embedding = new Array(dimension).fill(0);

    // Create a simple hash-based embedding
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i);
      const index = charCode % dimension;
      embedding[index] += charCode / 1000;
    }

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / (magnitude || 1));
  }

  /**
   * Generate embedding using Groq LLM (experimental)
   * This uses LLM to create semantic representation
   */
  async groqEmbedding(text) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "Convert the following text into a semantic vector representation. Return 10 key numerical features (0-1 scale) that represent: relevance, specificity, financial_amount, eligibility_ease, government_support, rural_focus, women_focus, minority_focus, loan_type, grant_type."
          },
          {
            role: "user",
            content: text
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        max_tokens: 200,
        response_format: { type: "json_object" }
      });

      const features = JSON.parse(completion.choices[0].message.content);
      
      // Convert to 384-dimensional vector by repeating and padding
      const baseFeatures = Object.values(features);
      const embedding = [];
      
      while (embedding.length < 384) {
        embedding.push(...baseFeatures);
      }

      return embedding.slice(0, 384);

    } catch (error) {
      console.error('Groq Embedding Error:', error);
      // Fallback to simple embedding
      return this.simpleEmbedding(text);
    }
  }

  /**
   * Generate embeddings for multiple texts (batch)
   */
  async generateEmbeddingsBatch(texts) {
    const embeddings = [];
    
    for (const text of texts) {
      const embedding = await this.generateEmbedding(text);
      embeddings.push(embedding);
    }

    return embeddings;
  }

  /**
   * Calculate cosine similarity between two embeddings
   */
  cosineSimilarity(embedding1, embedding2) {
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    for (let i = 0; i < embedding1.length; i++) {
      dotProduct += embedding1[i] * embedding2[i];
      magnitude1 += embedding1[i] * embedding1[i];
      magnitude2 += embedding2[i] * embedding2[i];
    }

    magnitude1 = Math.sqrt(magnitude1);
    magnitude2 = Math.sqrt(magnitude2);

    if (magnitude1 === 0 || magnitude2 === 0) {
      return 0;
    }

    return dotProduct / (magnitude1 * magnitude2);
  }
}

export default new EmbeddingService();

/**
 * PRODUCTION RECOMMENDATION:
 * 
 * For production use, replace simpleEmbedding with a proper embedding service:
 * 
 * 1. OpenAI Embeddings (text-embedding-3-small):
 *    - High quality, 1536 dimensions
 *    - Cost: $0.02 per 1M tokens
 * 
 * 2. Cohere Embeddings:
 *    - Multilingual support
 *    - Good for Indian languages
 * 
 * 3. HuggingFace (sentence-transformers):
 *    - Free, open-source
 *    - Models like 'all-MiniLM-L6-v2'
 *    - Can run locally
 * 
 * Example with HuggingFace:
 * ```javascript
 * import { HfInference } from '@huggingface/inference';
 * 
 * const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);
 * 
 * async huggingFaceEmbedding(text) {
 *   const response = await hf.featureExtraction({
 *     model: 'sentence-transformers/all-MiniLM-L6-v2',
 *     inputs: text
 *   });
 *   return response;
 * }
 * ```
 */4