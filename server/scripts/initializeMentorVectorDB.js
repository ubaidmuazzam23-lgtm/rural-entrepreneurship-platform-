import mongoose from 'mongoose';
import dotenv from 'dotenv';
import chromaService from '../src/services/vector/chromaService.js';
import mentorService from '../src/services/mentorService.js';

dotenv.config();

async function initializeMentorVectorDB() {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rural-entrepreneurship';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Initialize ChromaDB
    await chromaService.initialize();
    console.log('✅ ChromaDB initialized');

    // Initialize mentor vector database
    console.log('\n🔄 Initializing mentor vector database...');
    const result = await mentorService.initializeMentorVectorDB();
    
    console.log(`\n✅ Successfully initialized ${result.count} mentors in ChromaDB`);
    console.log('\n🎉 Mentor matching system is ready!');
    console.log('   You can now use the "Find Mentor" button in your app');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing mentor vector DB:', error);
    process.exit(1);
  }
}

initializeMentorVectorDB();