// server/src/models/BusinessPlan.js
import mongoose from 'mongoose';

const financialProjectionSchema = new mongoose.Schema({
  month: { type: Number, required: true },
  revenue: { type: Number, default: 0 },
  expenses: { type: Number, default: 0 },
  profit: { type: Number, default: 0 },
  cashFlow: { type: Number, default: 0 }
});

const marketSegmentSchema = new mongoose.Schema({
  segment: { type: String, required: true },
  percentage: { type: Number, required: true },
  targetAudience: String
});

const costBreakdownSchema = new mongoose.Schema({
  category: { type: String, required: true },
  amount: { type: Number, required: true },
  percentage: { type: Number }
});

const businessPlanSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  
  // Basic Information
  businessName: {
    type: String,
    required: true,
    trim: true
  },
  
  businessIdea: {
    type: String,
    required: true
  },
  
  industry: {
    type: String,
    required: true,
    enum: ['Agriculture', 'Handicrafts', 'Food & Beverage', 'Retail', 
           'Services', 'Manufacturing', 'Tourism', 'Technology', 'Other']
  },
  
  location: {
    village: String,
    district: String,
    state: String,
    pincode: String
  },
  
  language: {
    type: String,
    default: 'en',
    enum: ['en', 'hi', 'ta', 'te', 'mr', 'bn', 'gu', 'kn', 'ml', 'pa']
  },
  
  // Voice Input Data
  voiceInput: {
    audioUrl: String,
    transcript: String,
    language: String,
    duration: Number
  },
  
  // Generated Business Plan Sections
  executiveSummary: {
    type: String
  },
  
  businessDescription: {
    vision: String,
    mission: String,
    objectives: [String],
    uniqueSellingPoints: [String]
  },
  
  marketAnalysis: {
    targetMarket: String,
    marketSize: String,
    competition: String,
    marketTrends: [String],
    segments: [marketSegmentSchema]
  },
  
  productsServices: [{
    name: String,
    description: String,
    pricing: Number,
    features: [String]
  }],
  
  marketingStrategy: {
    channels: [String],
    strategies: [String],
    budget: Number,
    timeline: String
  },
  
  operationsPlan: {
    location: String,
    facilities: [String],
    equipment: [String],
    suppliers: [String],
    staffing: String
  },
  
  financialProjections: {
    initialInvestment: { type: Number, required: true },
    monthlyProjections: [financialProjectionSchema],
    breakEvenMonth: Number,
    roi: Number,
    costBreakdown: [costBreakdownSchema]
  },
  
  riskAnalysis: {
    risks: [String],
    mitigationStrategies: [String]
  },
  
  milestones: [{
    title: String,
    description: String,
    targetDate: Date,
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending'
    }
  }],
  
  // Metadata
  status: {
    type: String,
    enum: ['draft', 'generated', 'edited', 'finalized'],
    default: 'draft'
  },
  
  generatedBy: {
    type: String,
    enum: ['ai', 'user', 'ai-edited'],
    default: 'ai'
  },
  
  version: {
    type: Number,
    default: 1
  },
  
  lastEditedAt: {
    type: Date,
    default: Date.now
  },
  
  tags: [String],
  
  isPublic: {
    type: Boolean,
    default: false
  }
  
}, {
  timestamps: true
});

// Indexes
businessPlanSchema.index({ userId: 1, createdAt: -1 });
businessPlanSchema.index({ industry: 1 });
businessPlanSchema.index({ 'location.state': 1 });
businessPlanSchema.index({ status: 1 });

// Methods
businessPlanSchema.methods.calculateTotalRevenue = function() {
  return this.financialProjections.monthlyProjections.reduce(
    (sum, month) => sum + month.revenue, 0
  );
};

businessPlanSchema.methods.calculateTotalProfit = function() {
  return this.financialProjections.monthlyProjections.reduce(
    (sum, month) => sum + month.profit, 0
  );
};

export default mongoose.model('BusinessPlan', businessPlanSchema);