import mongoose from 'mongoose';

const mentorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  expertise: [{
    type: String,
    required: true
  }],
  industry: {
    type: String,
    required: true,
    enum: ['Agriculture', 'Retail', 'Manufacturing', 'Services', 'Technology', 'Handicrafts', 'Food Processing', 'Tourism', 'Other']
  },
  experienceYears: {
    type: Number,
    required: true,
    min: 0
  },
  organization: {
    name: String,
    type: {
      type: String,
      enum: ['NGO', 'Corporate', 'Government', 'Independent', 'Investor']
    }
  },
  bio: {
    type: String,
    maxlength: 1000
  },
  focusAreas: [{
    type: String
  }],
  languages: [{
    type: String,
    default: ['English', 'Hindi']
  }],
  location: {
    state: String,
    district: String,
    remote: {
      type: Boolean,
      default: true
    }
  },
  availability: {
    type: String,
    enum: ['weekdays', 'weekends', 'flexible'],
    default: 'flexible'
  },
  menteeCount: {
    type: Number,
    default: 0
  },
  successRate: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  successStories: [{
    title: String,
    description: String,
    impact: String,
    date: Date
  }],
  preferredCommunication: [{
    type: String,
    enum: ['video_call', 'phone', 'chat', 'in_person']
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  socialLinks: {
    linkedin: String,
    website: String
  },
  chromaId: {
    type: String,
    unique: true,
    sparse: true
  }
}, {
  timestamps: true
});

// Indexes for better search performance
mentorSchema.index({ expertise: 1 });
mentorSchema.index({ industry: 1 });
mentorSchema.index({ 'location.state': 1 });
mentorSchema.index({ isActive: 1, verificationStatus: 1 });

export default mongoose.model('Mentor', mentorSchema);