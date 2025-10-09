import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  clerkId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  firstName: {
    type: String,
    trim: true,
    default: ''
  },
  lastName: {
    type: String,
    trim: true,
    default: ''
  },
  profileImage: {
    type: String,
    default: ''
  },
  
  // Business Information
  businessInfo: {
    businessName: String,
    businessType: String,
    location: {
      state: String,
      district: String,
      village: String
    },
    stage: {
      type: String,
      enum: ['idea', 'planning', 'startup', 'established', 'scaling'],
      default: 'idea'
    },
    description: String
  },

  // App Usage
  stats: {
    businessPlansGenerated: { type: Number, default: 0 },
    fundingMatched: { type: Number, default: 0 },
    marketingContentCreated: { type: Number, default: 0 },
    communityConnections: { type: Number, default: 0 }
  },

  // Preferences
  preferences: {
    language: {
      type: String,
      default: 'en'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    }
  },

  // Subscription
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'trial'],
      default: 'trial'
    },
    startDate: Date,
    endDate: Date
  }

}, {
  timestamps: true
});

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ clerkId: 1 });
userSchema.index({ 'businessInfo.location.state': 1 });

// Methods
userSchema.methods.updateStats = function(field) {
  this.stats[field] = (this.stats[field] || 0) + 1;
  return this.save();
};

// Export the model
export default mongoose.model('User', userSchema);