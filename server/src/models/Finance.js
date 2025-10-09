// server/src/models/Finance.js
import mongoose from 'mongoose';

const matchedSchemeSchema = new mongoose.Schema({
  schemeId: String,
  schemeName: String,
  provider: String,
  matchScore: Number,
  eligibilityStatus: String,
  recommendationReason: String
});

const schemeApplicationSchema = new mongoose.Schema({
  schemeId: String,
  schemeName: String,
  provider: String,
  appliedDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under-review', 'approved', 'rejected'],
    default: 'draft'
  },
  documents: [String],
  applicationNumber: String,
  remarks: String,
  updatedAt: Date
});

const financialCalculationSchema = new mongoose.Schema({
  calculationType: {
    type: String,
    enum: ['loan', 'roi', 'breakeven', 'cashflow']
  },
  inputs: mongoose.Schema.Types.Mixed,
  results: mongoose.Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now }
});

const financeSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },

  businessPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BusinessPlan',
    index: true
  },

  // Business Details for Matching
  businessDetails: {
    businessIdea: String,
    industry: {
      type: String,
      enum: ['Agriculture', 'Handicrafts', 'Food & Beverage', 'Retail', 
             'Services', 'Manufacturing', 'Tourism', 'Technology', 'Dairy',
             'Textile', 'MSME', 'Other']
    },
    category: {
      type: String,
      enum: ['SC', 'ST', 'OBC', 'Women', 'Minority', 'PWD', 'General']
    },
    location: {
      village: String,
      district: String,
      state: String,
      pincode: String,
      isRural: { type: Boolean, default: true }
    },
    investmentRequired: Number,
    existingLoan: { type: Boolean, default: false },
    annualIncome: Number,
    employeesCount: Number,
    businessAge: Number, // in months
    hasGST: { type: Boolean, default: false },
    hasUdyam: { type: Boolean, default: false }
  },

  // Matched Schemes (from RAG)
  matchedSchemes: [matchedSchemeSchema],

  // Applied Schemes
  applications: [schemeApplicationSchema],

  // Financial Calculations History
  calculations: [financialCalculationSchema],

  // Preferences
  preferences: {
    preferredLoanAmount: Number,
    maxInterestRate: Number,
    repaymentPeriod: Number,
    preferredSchemeTypes: [String]
  },

  // Metadata
  lastSearchDate: Date,
  searchCount: { type: Number, default: 0 }

}, {
  timestamps: true
});

// Indexes for better query performance
financeSchema.index({ userId: 1, createdAt: -1 });
financeSchema.index({ 'businessDetails.industry': 1 });
financeSchema.index({ 'businessDetails.location.state': 1 });
financeSchema.index({ 'matchedSchemes.matchScore': -1 });

// Method to add matched scheme
financeSchema.methods.addMatchedScheme = function(schemeData) {
  const exists = this.matchedSchemes.find(s => s.schemeId === schemeData.schemeId);
  if (!exists) {
    this.matchedSchemes.push(schemeData);
  }
};

// Method to apply for scheme
financeSchema.methods.applyForScheme = function(schemeId, schemeName, provider) {
  this.applications.push({
    schemeId,
    schemeName,
    provider,
    status: 'draft'
  });
};

export default mongoose.model('Finance', financeSchema);