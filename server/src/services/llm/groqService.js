// server/src/services/llm/groqService.js
import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

class GroqService {
  
  // ============================================
  // BUSINESS PLAN GENERATION
  // ============================================
  
  async generateBusinessPlan(businessData) {
    const { businessIdea, industry, location, initialInvestment, language } = businessData;
    
    const prompt = this.buildBusinessPlanPrompt(businessData);
    
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are an expert business consultant specializing in rural entrepreneurship. 
            Generate comprehensive, actionable business plans for rural entrepreneurs in ${language} language.
            Focus on practical, ground-level strategies suitable for rural areas.
            Output must be valid JSON format.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 4096,
        response_format: { type: "json_object" }
      });

      const generatedContent = JSON.parse(completion.choices[0].message.content);
      return this.formatBusinessPlan(generatedContent, businessData);
      
    } catch (error) {
      console.error('Groq API Error:', error);
      throw new Error('Failed to generate business plan');
    }
  }

  buildBusinessPlanPrompt(data) {
    return `Generate a detailed business plan for a rural entrepreneur with the following details:

Business Idea: ${data.businessIdea}
Industry: ${data.industry}
Location: ${data.location?.village || ''}, ${data.location?.district || ''}, ${data.location?.state || ''}
Initial Investment: ₹${data.initialInvestment}
Target Language: ${data.language}

Generate a comprehensive business plan in JSON format with the following structure:
{
  "executiveSummary": "Brief overview of the business (3-4 sentences)",
  "businessDescription": {
    "vision": "Long-term vision",
    "mission": "Mission statement",
    "objectives": ["objective1", "objective2", "objective3"],
    "uniqueSellingPoints": ["USP1", "USP2", "USP3"]
  },
  "marketAnalysis": {
    "targetMarket": "Description of target customers",
    "marketSize": "Estimated market size",
    "competition": "Competitive landscape analysis",
    "marketTrends": ["trend1", "trend2", "trend3"],
    "segments": [
      {"segment": "Segment name", "percentage": 40, "targetAudience": "Description"},
      {"segment": "Segment name", "percentage": 35, "targetAudience": "Description"},
      {"segment": "Segment name", "percentage": 25, "targetAudience": "Description"}
    ]
  },
  "productsServices": [
    {
      "name": "Product/Service name",
      "description": "Detailed description",
      "pricing": 500,
      "features": ["feature1", "feature2"]
    }
  ],
  "marketingStrategy": {
    "channels": ["WhatsApp", "Local markets", "Social media"],
    "strategies": ["strategy1", "strategy2"],
    "budget": 10000,
    "timeline": "6 months"
  },
  "operationsPlan": {
    "location": "Operational location details",
    "facilities": ["facility1", "facility2"],
    "equipment": ["equipment1", "equipment2"],
    "suppliers": ["supplier1", "supplier2"],
    "staffing": "Staffing requirements"
  },
  "financialProjections": {
    "monthlyProjections": [
      {"month": 1, "revenue": 15000, "expenses": 12000, "profit": 3000, "cashFlow": 3000},
      {"month": 2, "revenue": 18000, "expenses": 12500, "profit": 5500, "cashFlow": 8500},
      {"month": 3, "revenue": 22000, "expenses": 13000, "profit": 9000, "cashFlow": 17500},
      {"month": 4, "revenue": 25000, "expenses": 13500, "profit": 11500, "cashFlow": 29000},
      {"month": 5, "revenue": 28000, "expenses": 14000, "profit": 14000, "cashFlow": 43000},
      {"month": 6, "revenue": 30000, "expenses": 14500, "profit": 15500, "cashFlow": 58500},
      {"month": 7, "revenue": 32000, "expenses": 15000, "profit": 17000, "cashFlow": 75500},
      {"month": 8, "revenue": 35000, "expenses": 15500, "profit": 19500, "cashFlow": 95000},
      {"month": 9, "revenue": 37000, "expenses": 16000, "profit": 21000, "cashFlow": 116000},
      {"month": 10, "revenue": 40000, "expenses": 16500, "profit": 23500, "cashFlow": 139500},
      {"month": 11, "revenue": 42000, "expenses": 17000, "profit": 25000, "cashFlow": 164500},
      {"month": 12, "revenue": 45000, "expenses": 17500, "profit": 27500, "cashFlow": 192000}
    ],
    "breakEvenMonth": 4,
    "roi": 25,
    "costBreakdown": [
      {"category": "Raw Materials", "amount": 30000, "percentage": 40},
      {"category": "Labor", "amount": 20000, "percentage": 27},
      {"category": "Marketing", "amount": 10000, "percentage": 13},
      {"category": "Overhead", "amount": 15000, "percentage": 20}
    ]
  },
  "riskAnalysis": {
    "risks": ["risk1", "risk2", "risk3"],
    "mitigationStrategies": ["strategy1", "strategy2", "strategy3"]
  },
  "milestones": [
    {
      "title": "Business Setup",
      "description": "Register business and setup initial infrastructure",
      "targetDate": "2025-11-01"
    },
    {
      "title": "First Sale",
      "description": "Achieve first customer sale",
      "targetDate": "2025-11-15"
    },
    {
      "title": "Break Even",
      "description": "Reach break-even point",
      "targetDate": "2026-01-01"
    }
  ]
}

Make sure all financial projections are realistic for rural ${data.industry} business.
Consider local market conditions, seasonal variations, and rural infrastructure.`;
  }

  formatBusinessPlan(generatedContent, originalData) {
    return {
      ...generatedContent,
      businessName: originalData.businessName || `${originalData.industry} Venture`,
      businessIdea: originalData.businessIdea,
      industry: originalData.industry,
      location: originalData.location || {},
      language: originalData.language || 'en',
      financialProjections: {
        ...generatedContent.financialProjections,
        initialInvestment: originalData.initialInvestment
      }
    };
  }

  async translateText(text, targetLanguage) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are a professional translator. Translate the following text to ${targetLanguage}. 
            Maintain the original meaning and context. For business terminology, use culturally appropriate terms.`
          },
          {
            role: "user",
            content: text
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        max_tokens: 2048
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Translation Error:', error);
      return text;
    }
  }

  async improveBusinessPlan(currentPlan, improvementRequests) {
    const prompt = `Current Business Plan Section:
${JSON.stringify(currentPlan, null, 2)}

Improvement Requests:
${improvementRequests}

Improve the business plan based on the requests. Return updated JSON with improvements.`;

    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are a business consultant. Improve the business plan based on user feedback."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
        max_tokens: 2048,
        response_format: { type: "json_object" }
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error('Improvement Error:', error);
      throw new Error('Failed to improve business plan');
    }
  }

  // ============================================
  // FINANCING SCHEMES - RAG SUPPORT
  // ============================================

  /**
   * Analyze and rank financing schemes based on business requirements
   */
  async analyzeSchemes(prompt) {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are an expert financial advisor specializing in Indian government schemes and rural entrepreneurship. 
Analyze schemes carefully based on business requirements and provide accurate matching scores and recommendations.
Consider factors like:
- Industry match
- Investment amount alignment
- Target beneficiary eligibility
- Geographic coverage
- Ease of application
- Subsidy percentage
- Interest rates

Always return valid JSON format with detailed reasoning.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.3-70b-versatile",
        temperature: 0.5,
        max_tokens: 3000,
        response_format: { type: "json_object" }
      });

      return JSON.parse(completion.choices[0].message.content);

    } catch (error) {
      console.error('Groq Scheme Analysis Error:', error);
      throw new Error('Failed to analyze schemes');
    }
  }

  // ============================================
  // MARKETING CONTENT GENERATION
  // ============================================

  /**
   * Generate marketing content for business
   */
  async generateMarketingContent(businessData, contentType, platform = null) {
    try {
      const prompt = this.buildMarketingPrompt(businessData, contentType, platform);

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: `You are a creative marketing expert specializing in rural business promotion in India.
Generate engaging, culturally relevant marketing content in ${businessData.language || 'Hindi'} language.
Focus on:
- Local appeal and cultural relevance
- Simple, easy-to-understand language
- Actionable messages with clear CTAs
- Appropriate use of emojis for social media
- WhatsApp-friendly formatting
- Mobile-first approach

Keep content authentic, relatable, and suitable for rural audiences.`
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
      console.error('Marketing Content Generation Error:', error);
      throw new Error('Failed to generate marketing content');
    }
  }

  /**
   * Build marketing content prompt based on type
   */
  buildMarketingPrompt(businessData, contentType, platform) {
    const baseInfo = `
Business Name: ${businessData.businessName || businessData.businessIdea}
Industry: ${businessData.industry}
Location: ${businessData.location?.village || ''}, ${businessData.location?.district || ''}, ${businessData.location?.state || ''}
Target Audience: ${businessData.targetAudience || 'Local rural community'}
Language: ${businessData.language || 'hi'}
`;

    const prompts = {
      social_media: `
${baseInfo}
Key Products/Services: ${businessData.products?.join(', ') || businessData.businessIdea}
Unique Selling Points: ${businessData.uniqueSellingPoints?.join(', ') || 'Quality and affordability'}
Current Offer: ${businessData.currentOffer || 'Grand Opening Special'}

Generate 5 engaging ${platform || 'social media'} posts in ${businessData.language || 'Hindi'} language with:
1. Attention-grabbing headline
2. Engaging main content (80-120 words)
3. Clear call to action
4. Relevant hashtags (5-8)
5. Appropriate emoji usage
6. Image description suggestion

Consider:
- Festival seasons and local events
- Rural communication style
- Mobile viewing optimization
- Shareable format

Return JSON:
{
  "posts": [
    {
      "headline": "...",
      "content": "...",
      "cta": "...",
      "hashtags": ["hashtag1", "hashtag2", "..."],
      "emojis": ["emoji1", "emoji2"],
      "imageSuggestion": "Description of ideal image",
      "platform": "${platform || 'Facebook/Instagram'}"
    }
  ]
}`,

      whatsapp: `
${baseInfo}
Product/Service Highlight: ${businessData.productHighlight || businessData.businessIdea}
Special Offer: ${businessData.currentOffer || 'Limited time discount'}
Contact Number: ${businessData.contact || '[Phone Number]'}

Generate 3 WhatsApp marketing messages in ${businessData.language || 'Hindi'} language:
1. Announcement message (for status/broadcast)
2. Personal message (for individual customers)
3. Group message (for community groups)

Each message should:
- Be concise (150-200 words max)
- Use WhatsApp-friendly formatting (*bold*, _italic_, ~strikethrough~)
- Include appropriate emojis
- Have clear contact information
- Be easily forwardable
- Include special offer/discount

Return JSON:
{
  "messages": [
    {
      "type": "status",
      "subject": "...",
      "content": "...",
      "formatting": "whatsapp",
      "characterCount": 180
    },
    {
      "type": "personal",
      "content": "...",
      "cta": "..."
    },
    {
      "type": "group",
      "content": "...",
      "cta": "..."
    }
  ]
}`,

      flyer: `
${baseInfo}
Products/Services: ${businessData.products?.join(', ') || businessData.businessIdea}
Key Features: ${businessData.features?.join(', ') || 'Quality, Affordable, Local'}
Contact Details: ${businessData.contact || '[Contact]'}
Opening Hours: ${businessData.hours || 'Mon-Sat: 9 AM - 7 PM'}

Generate promotional flyer content in ${businessData.language || 'Hindi'} language with:

1. Main Headline (powerful, attention-grabbing)
2. Subheadline (clarifies the offer)
3. Body content with:
   - 5 key features/benefits
   - Product/service highlights
4. Promotional offer (prominent)
5. Contact information section
6. Memorable tagline
7. Design suggestions (colors, layout, images)

Make it print-friendly and visually impactful for A4/A5 size.

Return JSON:
{
  "headline": "...",
  "subheadline": "...",
  "features": ["feature1", "feature2", "feature3", "feature4", "feature5"],
  "productHighlights": "...",
  "promotionalOffer": "...",
  "contactSection": {
    "phone": "[Phone]",
    "address": "[Address]",
    "timings": "[Hours]"
  },
  "tagline": "...",
  "designSuggestions": {
    "colors": ["primary", "secondary", "accent"],
    "layout": "Layout description",
    "imageType": "Image suggestions",
    "fonts": "Font recommendations"
  }
}`,

      email: `
${baseInfo}
Campaign Purpose: ${businessData.campaignPurpose || 'New customer acquisition'}
Offer/Promotion: ${businessData.currentOffer || 'Special discount'}

Generate email marketing content in ${businessData.language === 'en' ? 'English' : 'Bilingual (Hindi + English)'} with:

1. Compelling subject line (3 variations)
2. Preheader text
3. Email body (300-400 words):
   - Personalized greeting
   - Problem-solution approach
   - Product/service benefits
   - Social proof/testimonials
   - Clear offer
4. Strong call to action
5. PS line (creates urgency)
6. Email signature

Return JSON:
{
  "subjectLines": ["subject1", "subject2", "subject3"],
  "preheader": "...",
  "body": {
    "greeting": "...",
    "opening": "...",
    "mainContent": "...",
    "benefits": ["benefit1", "benefit2", "benefit3"],
    "offer": "...",
    "testimonial": "..."
  },
  "cta": {
    "primary": "...",
    "secondary": "..."
  },
  "ps": "...",
  "signature": "..."
}`,

      sms: `
${baseInfo}
Offer: ${businessData.currentOffer || 'Special promotion'}

Generate 3 SMS marketing messages (160 characters each) in ${businessData.language || 'Hindi'} language:

1. Promotional SMS
2. Reminder SMS
3. Thank you SMS

Each SMS must:
- Be exactly 160 characters or less
- Include business name
- Have clear offer
- Include contact method
- Use abbreviated text where appropriate

Return JSON:
{
  "smsMessages": [
    {
      "type": "promotional",
      "message": "...",
      "characterCount": 158
    },
    {
      "type": "reminder",
      "message": "...",
      "characterCount": 155
    },
    {
      "type": "thankyou",
      "message": "...",
      "characterCount": 148
    }
  ]
}`
    };

    return prompts[contentType] || prompts.social_media;
  }
}

export default new GroqService();