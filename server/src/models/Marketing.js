// server/src/models/Marketing.js
import mongoose from 'mongoose';

const marketingSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  businessPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BusinessPlan',
    required: false
  },
  contentType: {
    type: String,
    required: true,
    enum: [
      'social_media',
      'whatsapp',
      'flyer',
      'branding',
      'packaging',
      'sms',
      'email',
      'calendar',
      'image_prompt',
      'other'
    ],
    index: true
  },
  platform: {
    type: String,
    enum: ['facebook', 'instagram', 'twitter', 'linkedin', 'whatsapp', 'sms', 'email', 'general'],
    default: 'general'
  },
  content: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  language: {
    type: String,
    default: 'hi',
    enum: ['hi', 'en', 'mr', 'gu', 'ta', 'te', 'bn', 'kn', 'ml', 'pa', 'or']
  },
  metadata: {
    businessName: String,
    industry: String,
    targetAudience: String,
    generationParams: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  publishedAt: {
    type: Date
  },
  performance: {
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 }
  },
  tags: [{
    type: String
  }],
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
marketingSchema.index({ userId: 1, contentType: 1 });
marketingSchema.index({ userId: 1, createdAt: -1 });
marketingSchema.index({ businessPlanId: 1 });
marketingSchema.index({ tags: 1 });

// Virtual for formatted date
marketingSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-IN');
});

// Method to mark as published
marketingSchema.methods.publish = function() {
  this.status = 'published';
  this.publishedAt = new Date();
  return this.save();
};

// Method to archive content
marketingSchema.methods.archive = function() {
  this.status = 'archived';
  return this.save();
};

// Static method to get user's content stats
marketingSchema.statics.getUserStats = async function(userId) {
  return this.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: '$contentType',
        count: { $sum: 1 },
        totalViews: { $sum: '$performance.views' },
        totalLikes: { $sum: '$performance.likes' },
        totalShares: { $sum: '$performance.shares' }
      }
    }
  ]);
};

// Static method to get trending content
marketingSchema.statics.getTrendingContent = async function(limit = 10) {
  return this.find({ status: 'published' })
    .sort({ 'performance.views': -1, 'performance.likes': -1 })
    .limit(limit)
    .select('contentType platform content.headline performance createdAt');
};

const Marketing = mongoose.model('Marketing', marketingSchema);

export default Marketing;