// server/server.js
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables FIRST
dotenv.config();

// Import routes AFTER dotenv
import userRoutes from './src/routes/userRoutes.js';
import businessRoutes from './src/routes/businessRoutes.js';
import voiceRoutes from './src/routes/voiceRoutes.js';
import financeRoutes from './src/routes/financeRoutes.js';
import marketingRoutes from './src/routes/marketingRoutes.js';
import mentorRoutes from './src/routes/mentorRoutes.js'; // NEW: Mentor Routes

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rural-entrepreneurship';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

connectDB();

// Basic Route
app.get('/', (req, res) => {
  res.json({ 
    message: 'RuralPreneur API Server - AI-Powered Rural Entrepreneurship Platform',
    status: 'running',
    version: '1.0.0',
    features: [
      'Business Plan Generator',
      'Voice Input (Multilingual)',
      'Financial Scheme Matching (RAG)',
      'AI Marketing Assistant',
      'AI Mentor Matching (RAG)', // NEW
      'Marketing Content Generation',
      'Financial Projections',
      'Market Analysis'
    ]
  });
});

// Health Check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    services: {
      groq: process.env.GROQ_API_KEY ? '✅ Configured' : '❌ Not configured',
      sarvam: process.env.SARVAM_API_KEY ? '✅ Configured' : '⚠️ Optional',
      clerk: process.env.CLERK_SECRET_KEY ? '✅ Configured' : '❌ Not configured',
      chromadb: process.env.CHROMA_URL ? '✅ Configured' : '⚠️ Not configured'
    }
  });
});

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/mentors', mentorRoutes); // NEW: Mentor Routes

// Test Route
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'API is working!',
    clerk: process.env.CLERK_SECRET_KEY ? '✅ Configured' : '❌ Not configured',
    groq: process.env.GROQ_API_KEY ? '✅ Configured' : '❌ Not configured',
    sarvam: process.env.SARVAM_API_KEY ? '⚠️ Optional' : '⚠️ Optional',
    chromadb: process.env.CHROMA_URL ? '✅ Configured' : '⚠️ Not configured',
    mongodb: mongoose.connection.readyState === 1 ? '✅ Connected' : '❌ Not connected'
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
    availableRoutes: [
      'GET /',
      'GET /health',
      'GET /api/test',
      'POST /api/users/...',
      'POST /api/business/plans',
      'POST /api/business/plans/voice',
      'POST /api/finance/match-schemes',
      'POST /api/finance/calculate/emi',
      'POST /api/marketing/social-media',
      'POST /api/marketing/whatsapp',
      'POST /api/marketing/flyer',
      'POST /api/marketing/branding',
      'GET /api/mentors',
      'POST /api/mentors/match',
      'POST /api/mentors/recommendations',
      'POST /api/voice/speech-to-text'
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(err.status || 500).json({ 
    success: false,
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Start server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(70));
  console.log('🚀 RuralPreneur Server Started Successfully');
  console.log('='.repeat(70));
  
  console.log('\n📍 Server Information:');
  console.log(`   Local:    http://localhost:${PORT}`);
  console.log(`   Health:   http://localhost:${PORT}/health`);
  console.log(`   Test:     http://localhost:${PORT}/api/test`);
  
  console.log('\n📡 API Endpoints:');
  console.log('   👥 Users:');
  console.log(`      http://localhost:${PORT}/api/users`);
  
  console.log('\n   📋 Business Plans:');
  console.log(`      POST   http://localhost:${PORT}/api/business/plans`);
  console.log(`      POST   http://localhost:${PORT}/api/business/plans/voice`);
  console.log(`      GET    http://localhost:${PORT}/api/business/plans/:id`);
  
  console.log('\n   💰 Finance & Schemes:');
  console.log(`      POST   http://localhost:${PORT}/api/finance/match-schemes`);
  console.log(`      POST   http://localhost:${PORT}/api/finance/match-from-plan/:planId`);
  console.log(`      GET    http://localhost:${PORT}/api/finance/schemes/:schemeId`);
  console.log(`      POST   http://localhost:${PORT}/api/finance/calculate/emi`);
  console.log(`      POST   http://localhost:${PORT}/api/finance/calculate/roi`);
  console.log(`      POST   http://localhost:${PORT}/api/finance/calculate/breakeven`);
  
  console.log('\n   🎨 AI Marketing Assistant:');
  console.log(`      POST   http://localhost:${PORT}/api/marketing/social-media`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/whatsapp`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/flyer`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/branding`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/packaging`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/sms`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/email`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/calendar`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/bulk-generate`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/image-prompts`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/translate`);
  console.log(`      POST   http://localhost:${PORT}/api/marketing/save`);
  console.log(`      GET    http://localhost:${PORT}/api/marketing/saved/:userId`);
  
  console.log('\n   🤝 AI Mentor Matching (NEW):');
  console.log(`      GET    http://localhost:${PORT}/api/mentors`);
  console.log(`      GET    http://localhost:${PORT}/api/mentors/search?query=agriculture`);
  console.log(`      GET    http://localhost:${PORT}/api/mentors/:id`);
  console.log(`      POST   http://localhost:${PORT}/api/mentors/match`);
  console.log(`      POST   http://localhost:${PORT}/api/mentors/recommendations`);
  console.log(`      POST   http://localhost:${PORT}/api/mentors/admin/initialize-db`);
  
  console.log('\n   🎤 Voice:');
  console.log(`      POST   http://localhost:${PORT}/api/voice/speech-to-text`);
  console.log(`      POST   http://localhost:${PORT}/api/voice/text-to-speech`);
  
  console.log('\n✨ Features Enabled:');
  console.log('   🤖 AI Business Plan Generation (Groq LLM)');
  console.log('   🎤 Multilingual Voice Input (Sarvam AI)');
  console.log('   💰 RAG-based Financing Scheme Matching (ChromaDB)');
  console.log('   🤝 RAG-based AI Mentor Matching (ChromaDB) - NEW');
  console.log('   🎨 AI Marketing Content Generation');
  console.log('   📱 Social Media Post Creator');
  console.log('   💬 WhatsApp Message Generator');
  console.log('   📄 Flyer/Poster Designer');
  console.log('   🎨 Branding & Packaging Advisor');
  console.log('   📧 Email & SMS Campaign Creator');
  console.log('   📊 Financial Calculators (EMI, ROI, Break-even)');
  console.log('   🌍 Support for 10+ Indian Languages');
  
  console.log('\n🔧 Configuration Status:');
  console.log(`   GROQ_API_KEY:     ${process.env.GROQ_API_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`   CLERK_SECRET:     ${process.env.CLERK_SECRET_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`   MONGODB_URI:      ${process.env.MONGODB_URI ? '✅ Set' : '⚠️  Using default'}`);
  console.log(`   CHROMA_URL:       ${process.env.CHROMA_URL ? '✅ Set' : '⚠️  Using default'}`);
  console.log(`   SARVAM_API_KEY:   ${process.env.SARVAM_API_KEY ? '✅ Set' : '⚠️  Optional'}`);
  
  console.log('\n🔧 Next Steps:');
  console.log('   1. Ensure ChromaDB is running: docker ps');
  console.log('   2. Seed schemes: npm run seed:schemes');
  console.log('   3. Seed mentors: npm run seed:mentors (NEW)');
  console.log('   4. Initialize mentor DB: POST /api/mentors/admin/initialize-db');
  console.log('   5. Test API: curl http://localhost:' + PORT + '/health');
  console.log('   6. Test Mentors: curl http://localhost:' + PORT + '/api/mentors');
  
  console.log('\n📚 Documentation:');
  console.log('   • Business Plans: /docs/business-plans.md');
  console.log('   • Finance Schemes: /docs/finance-schemes.md');
  console.log('   • Marketing API: /docs/marketing-api.md');
  console.log('   • Mentor Matching: /docs/mentor-matching.md (NEW)');
  
  console.log('\n' + '='.repeat(70) + '\n');
  
});