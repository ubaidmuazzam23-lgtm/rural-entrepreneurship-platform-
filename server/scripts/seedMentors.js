import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Mentor from '../src/models/Mentor.js';

// Load environment variables
dotenv.config();

const sampleMentors = [
  {
    name: "Rajesh Kumar",
    email: "rajesh.kumar@agritech.com",
    phone: "+91-9876543210",
    expertise: ["agriculture", "organic farming", "supply chain", "market linkages"],
    industry: "Agriculture",
    experienceYears: 15,
    organization: {
      name: "AgriTech India Foundation",
      type: "NGO"
    },
    bio: "Helped 50+ farmers transition to organic farming and establish direct market linkages. Expert in sustainable agriculture practices and agri-business development. Specialized in connecting rural producers with urban markets.",
    focusAreas: ["crop diversification", "market linkages", "sustainable practices", "organic certification", "cold chain management"],
    languages: ["Hindi", "English", "Marathi"],
    location: {
      state: "Maharashtra",
      district: "Pune",
      remote: true
    },
    availability: "weekends",
    menteeCount: 45,
    successRate: 85,
    rating: 4.7,
    reviewCount: 38,
    successStories: [
      {
        title: "Organic Farmer Collective",
        description: "Helped establish a 30-member organic farming collective",
        impact: "Annual revenue increased by 200%",
        date: new Date('2023-06-15')
      }
    ],
    preferredCommunication: ["video_call", "phone"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Priya Sharma",
    email: "priya.sharma@retailmentor.in",
    phone: "+91-9876543211",
    expertise: ["retail", "e-commerce", "digital marketing", "inventory management"],
    industry: "Retail",
    experienceYears: 10,
    organization: {
      name: "Retail Mentors Network",
      type: "Corporate"
    },
    bio: "Former retail chain manager now helping rural entrepreneurs set up online stores. Specialized in omnichannel retail strategies and helping traditional businesses go digital.",
    focusAreas: ["online selling", "inventory management", "customer service", "social media marketing", "marketplace integration"],
    languages: ["Hindi", "English"],
    location: {
      state: "Rajasthan",
      district: "Jaipur",
      remote: true
    },
    availability: "flexible",
    menteeCount: 32,
    successRate: 78,
    rating: 4.5,
    reviewCount: 25,
    successStories: [
      {
        title: "Village Handicraft Store Online",
        description: "Transitioned local handicraft store to successful e-commerce business",
        impact: "Reached 15 states with online presence",
        date: new Date('2023-09-20')
      }
    ],
    preferredCommunication: ["video_call", "chat"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Amit Patel",
    email: "amit.patel@foodtech.co.in",
    phone: "+91-9876543212",
    expertise: ["food processing", "quality control", "FSSAI compliance", "product development"],
    industry: "Food Processing",
    experienceYears: 12,
    organization: {
      name: "Independent Food Consultant",
      type: "Independent"
    },
    bio: "Food technologist with experience in setting up micro food processing units. Expert in licensing, quality standards, and product development. Helped 40+ entrepreneurs get FSSAI licenses.",
    focusAreas: ["food safety", "packaging", "licensing", "product development", "quality standards", "shelf life extension"],
    languages: ["Hindi", "Gujarati", "English"],
    location: {
      state: "Gujarat",
      district: "Ahmedabad",
      remote: true
    },
    availability: "weekdays",
    menteeCount: 28,
    successRate: 90,
    rating: 4.8,
    reviewCount: 22,
    successStories: [
      {
        title: "Village Pickle Business",
        description: "Helped scale homemade pickle business to commercial production",
        impact: "FSSAI certified, selling in 50+ stores",
        date: new Date('2023-11-10')
      }
    ],
    preferredCommunication: ["phone", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Sunita Reddy",
    email: "sunita.reddy@craftheritag.org",
    phone: "+91-9876543213",
    expertise: ["handicrafts", "artisan empowerment", "export marketing", "design"],
    industry: "Handicrafts",
    experienceYears: 18,
    organization: {
      name: "Craft Heritage Foundation",
      type: "NGO"
    },
    bio: "Working with artisan communities for 18 years. Helped establish craft clusters and connect with national/international markets. Expert in preserving traditional crafts while making them commercially viable.",
    focusAreas: ["product design", "market access", "fair trade", "skill development", "export documentation", "craft cluster development"],
    languages: ["Telugu", "Hindi", "English"],
    location: {
      state: "Telangana",
      district: "Hyderabad",
      remote: true
    },
    availability: "flexible",
    menteeCount: 67,
    successRate: 82,
    rating: 4.6,
    reviewCount: 54,
    successStories: [
      {
        title: "Artisan Export Collective",
        description: "Established export linkages for 25 artisans",
        impact: "Products now exported to 8 countries",
        date: new Date('2023-07-25')
      }
    ],
    preferredCommunication: ["video_call", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Vikram Singh",
    email: "vikram.singh@ruraltourism.gov.in",
    phone: "+91-9876543214",
    expertise: ["tourism", "homestays", "rural tourism", "hospitality"],
    industry: "Tourism",
    experienceYears: 8,
    organization: {
      name: "Rural Tourism Development Board",
      type: "Government"
    },
    bio: "Specialist in rural and eco-tourism development. Helped establish 30+ successful homestays and village tourism projects. Expert in government schemes for tourism sector.",
    focusAreas: ["homestay setup", "guest management", "tourism marketing", "government schemes", "heritage tourism"],
    languages: ["Hindi", "Punjabi", "English"],
    location: {
      state: "Himachal Pradesh",
      district: "Shimla",
      remote: true
    },
    availability: "weekends",
    menteeCount: 35,
    successRate: 76,
    rating: 4.4,
    reviewCount: 29,
    successStories: [
      {
        title: "Mountain Village Homestay Network",
        description: "Created network of 12 homestays in remote villages",
        impact: "Generated employment for 40+ families",
        date: new Date('2023-08-15')
      }
    ],
    preferredCommunication: ["video_call", "phone"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Meena Krishnan",
    email: "meena.k@manufacturing.in",
    phone: "+91-9876543215",
    expertise: ["manufacturing", "quality management", "lean production", "supply chain"],
    industry: "Manufacturing",
    experienceYears: 14,
    organization: {
      name: "MSME Development Institute",
      type: "Government"
    },
    bio: "Manufacturing specialist helping MSMEs improve production efficiency. Expert in setting up small manufacturing units and implementing quality systems.",
    focusAreas: ["production planning", "quality control", "machinery selection", "worker training", "cost optimization"],
    languages: ["Tamil", "Hindi", "English"],
    location: {
      state: "Tamil Nadu",
      district: "Coimbatore",
      remote: true
    },
    availability: "weekdays",
    menteeCount: 41,
    successRate: 88,
    rating: 4.7,
    reviewCount: 33,
    preferredCommunication: ["video_call", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Arjun Mehta",
    email: "arjun.mehta@techstartup.com",
    phone: "+91-9876543216",
    expertise: ["technology", "digital transformation", "mobile apps", "online business"],
    industry: "Technology",
    experienceYears: 7,
    organization: {
      name: "Digital India Initiative",
      type: "Corporate"
    },
    bio: "Tech entrepreneur helping rural businesses adopt digital tools. Specialized in low-cost technology solutions for small businesses.",
    focusAreas: ["digital payments", "online presence", "social media", "mobile technology", "e-commerce platforms"],
    languages: ["Hindi", "English"],
    location: {
      state: "Karnataka",
      district: "Bangalore",
      remote: true
    },
    availability: "flexible",
    menteeCount: 29,
    successRate: 81,
    rating: 4.6,
    reviewCount: 24,
    preferredCommunication: ["video_call", "chat"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Lakshmi Iyer",
    email: "lakshmi.iyer@womenempowerment.org",
    phone: "+91-9876543217",
    expertise: ["women entrepreneurship", "self help groups", "microfinance", "skill development"],
    industry: "Services",
    experienceYears: 16,
    organization: {
      name: "Women Entrepreneurs Network",
      type: "NGO"
    },
    bio: "Dedicated to empowering women entrepreneurs in rural areas. Expert in SHG formation, microfinance, and women-centric businesses.",
    focusAreas: ["SHG formation", "microfinance", "skill training", "market linkages", "collective enterprises"],
    languages: ["Malayalam", "Tamil", "Hindi", "English"],
    location: {
      state: "Kerala",
      district: "Kochi",
      remote: true
    },
    availability: "flexible",
    menteeCount: 92,
    successRate: 79,
    rating: 4.8,
    reviewCount: 71,
    preferredCommunication: ["video_call", "phone", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  // NEW MENTORS BELOW
  {
    name: "Karan Desai",
    email: "karan.desai@dairyfarm.in",
    phone: "+91-9876543218",
    expertise: ["dairy farming", "cattle management", "milk processing", "animal husbandry"],
    industry: "Agriculture",
    experienceYears: 20,
    organization: {
      name: "National Dairy Development Board",
      type: "Government"
    },
    bio: "Veterinarian and dairy expert with 20 years of experience. Helped establish 100+ dairy cooperatives across India. Expert in cattle breeding, milk quality, and dairy business management.",
    focusAreas: ["dairy cooperative formation", "cattle health", "milk quality standards", "cold chain", "dairy products", "feed management"],
    languages: ["Hindi", "Gujarati", "English"],
    location: {
      state: "Gujarat",
      district: "Anand",
      remote: true
    },
    availability: "flexible",
    menteeCount: 78,
    successRate: 91,
    rating: 4.9,
    reviewCount: 65,
    successStories: [
      {
        title: "Village Milk Cooperative",
        description: "Established profitable milk cooperative with 50 farmers",
        impact: "Monthly income increased by 150% for members",
        date: new Date('2023-05-20')
      }
    ],
    preferredCommunication: ["phone", "video_call", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Deepa Nair",
    email: "deepa.nair@ricemill.co.in",
    phone: "+91-9876543219",
    expertise: ["rice processing", "grain storage", "milling operations", "quality grading"],
    industry: "Agriculture",
    experienceYears: 13,
    organization: {
      name: "Rice Millers Association",
      type: "Corporate"
    },
    bio: "Rice processing expert specializing in small and medium rice mills. Helped 60+ entrepreneurs set up modern rice processing units. Expert in rice quality, storage, and marketing.",
    focusAreas: ["rice milling", "grain storage", "quality control", "machinery selection", "market pricing", "byproduct utilization"],
    languages: ["Malayalam", "Tamil", "Hindi", "English"],
    location: {
      state: "Andhra Pradesh",
      district: "Krishna",
      remote: true
    },
    availability: "weekdays",
    menteeCount: 52,
    successRate: 87,
    rating: 4.7,
    reviewCount: 44,
    successStories: [
      {
        title: "Modern Rice Mill Setup",
        description: "Helped farmer establish 10 TPH modern rice mill",
        impact: "Processing 300 tons monthly, revenue ₹2Cr annually",
        date: new Date('2023-08-10')
      }
    ],
    preferredCommunication: ["video_call", "phone"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Ramesh Yadav",
    email: "ramesh.yadav@poultry.in",
    phone: "+91-9876543220",
    expertise: ["poultry farming", "egg production", "broiler farming", "feed management"],
    industry: "Agriculture",
    experienceYears: 17,
    organization: {
      name: "Poultry Farmers Cooperative",
      type: "Independent"
    },
    bio: "Poultry farming specialist with expertise in both layer and broiler operations. Helped 80+ entrepreneurs start profitable poultry farms. Expert in disease management and feed optimization.",
    focusAreas: ["layer farming", "broiler operations", "disease prevention", "feed formulation", "biosecurity", "hatchery management"],
    languages: ["Hindi", "Haryanvi", "English"],
    location: {
      state: "Haryana",
      district: "Sonipat",
      remote: true
    },
    availability: "flexible",
    menteeCount: 68,
    successRate: 83,
    rating: 4.6,
    reviewCount: 56,
    successStories: [
      {
        title: "Layer Farm Success",
        description: "Helped establish 5000-bird layer farm",
        impact: "Monthly revenue of ₹3 lakh with 85% laying rate",
        date: new Date('2023-07-15')
      }
    ],
    preferredCommunication: ["phone", "video_call"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Anita Verma",
    email: "anita.verma@vegetables.org",
    phone: "+91-9876543221",
    expertise: ["vegetable cultivation", "greenhouse farming", "hydroponics", "organic vegetables"],
    industry: "Agriculture",
    experienceYears: 11,
    organization: {
      name: "Horticulture Department",
      type: "Government"
    },
    bio: "Horticulture expert specializing in commercial vegetable farming. Expert in greenhouse technology, drip irrigation, and high-value crops. Helped farmers adopt modern farming techniques.",
    focusAreas: ["greenhouse farming", "drip irrigation", "organic vegetables", "crop planning", "post-harvest management", "contract farming"],
    languages: ["Hindi", "Punjabi", "English"],
    location: {
      state: "Punjab",
      district: "Ludhiana",
      remote: true
    },
    availability: "weekdays",
    menteeCount: 44,
    successRate: 86,
    rating: 4.7,
    reviewCount: 37,
    successStories: [
      {
        title: "Polyhouse Vegetable Farm",
        description: "Established 2000 sq ft polyhouse for exotic vegetables",
        impact: "Annual revenue ₹8 lakh from 2000 sq ft",
        date: new Date('2023-09-05')
      }
    ],
    preferredCommunication: ["video_call", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Suresh Babu",
    email: "suresh.babu@fishfarm.co.in",
    phone: "+91-9876543222",
    expertise: ["aquaculture", "fish farming", "shrimp farming", "pond management"],
    industry: "Agriculture",
    experienceYears: 14,
    organization: {
      name: "Fisheries Development Corporation",
      type: "Government"
    },
    bio: "Aquaculture specialist with expertise in freshwater and brackish water fish farming. Expert in fish seed production, pond design, and water quality management. Helped 50+ fish farmers.",
    focusAreas: ["pond design", "fish breeding", "water quality", "feed management", "disease control", "harvest techniques"],
    languages: ["Telugu", "Tamil", "English"],
    location: {
      state: "Andhra Pradesh",
      district: "West Godavari",
      remote: true
    },
    availability: "flexible",
    menteeCount: 48,
    successRate: 89,
    rating: 4.8,
    reviewCount: 41,
    preferredCommunication: ["phone", "video_call"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Geeta Joshi",
    email: "geeta.joshi@spices.in",
    phone: "+91-9876543223",
    expertise: ["spice cultivation", "processing", "export marketing", "organic spices"],
    industry: "Agriculture",
    experienceYears: 16,
    organization: {
      name: "Spices Board India",
      type: "Government"
    },
    bio: "Spice expert with 16 years experience in cultivation, processing, and export. Helped farmers transition to organic spice farming. Expert in quality standards and international markets.",
    focusAreas: ["turmeric cultivation", "cardamom farming", "pepper cultivation", "spice processing", "quality grading", "export documentation"],
    languages: ["Hindi", "Kannada", "English"],
    location: {
      state: "Karnataka",
      district: "Kodagu",
      remote: true
    },
    availability: "weekends",
    menteeCount: 39,
    successRate: 84,
    rating: 4.6,
    reviewCount: 32,
    preferredCommunication: ["video_call", "phone"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Harish Chandra",
    email: "harish.chandra@floriculture.com",
    phone: "+91-9876543224",
    expertise: ["floriculture", "cut flowers", "flower export", "greenhouse floriculture"],
    industry: "Agriculture",
    experienceYears: 9,
    organization: {
      name: "Floriculture Association",
      type: "Corporate"
    },
    bio: "Floriculture specialist helping farmers grow high-value flowers for domestic and export markets. Expert in rose, carnation, and gerbera cultivation.",
    focusAreas: ["rose cultivation", "carnation farming", "cold storage", "export markets", "pest management", "quality standards"],
    languages: ["Hindi", "English"],
    location: {
      state: "Maharashtra",
      district: "Pune",
      remote: true
    },
    availability: "flexible",
    menteeCount: 31,
    successRate: 82,
    rating: 4.5,
    reviewCount: 26,
    preferredCommunication: ["video_call", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Mohit Agarwal",
    email: "mohit.agarwal@bakery.in",
    phone: "+91-9876543225",
    expertise: ["bakery", "confectionery", "recipe development", "bakery equipment"],
    industry: "Food Processing",
    experienceYears: 10,
    organization: {
      name: "Bakery Entrepreneurs Network",
      type: "Independent"
    },
    bio: "Master baker helping entrepreneurs start bakeries and confectionery units. Expert in recipe standardization, equipment selection, and bakery operations.",
    focusAreas: ["bread making", "cake decoration", "pastry production", "equipment selection", "costing", "food safety"],
    languages: ["Hindi", "English"],
    location: {
      state: "Delhi",
      district: "New Delhi",
      remote: true
    },
    availability: "weekdays",
    menteeCount: 37,
    successRate: 88,
    rating: 4.7,
    reviewCount: 30,
    preferredCommunication: ["video_call", "in_person"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Kavita Reddy",
    email: "kavita.reddy@textiles.org",
    phone: "+91-9876543226",
    expertise: ["textile production", "handloom", "fabric dyeing", "textile design"],
    industry: "Handicrafts",
    experienceYears: 19,
    organization: {
      name: "Handloom Development Corporation",
      type: "Government"
    },
    bio: "Textile expert working with handloom weavers for 19 years. Expert in natural dyeing, fabric design, and market linkages for handloom products.",
    focusAreas: ["handloom weaving", "natural dyeing", "textile design", "product development", "market access", "GI certification"],
    languages: ["Telugu", "Hindi", "English"],
    location: {
      state: "Telangana",
      district: "Warangal",
      remote: true
    },
    availability: "flexible",
    menteeCount: 73,
    successRate: 81,
    rating: 4.6,
    reviewCount: 59,
    preferredCommunication: ["in_person", "video_call"],
    isActive: true,
    verificationStatus: "verified"
  },
  {
    name: "Prakash Rao",
    email: "prakash.rao@beverages.in",
    phone: "+91-9876543227",
    expertise: ["juice processing", "beverage manufacturing", "fruit processing", "bottling"],
    industry: "Food Processing",
    experienceYears: 13,
    organization: {
      name: "Beverage Consultants India",
      type: "Independent"
    },
    bio: "Beverage industry expert specializing in fruit juice and drink manufacturing. Helped 45+ entrepreneurs set up small-scale beverage units.",
    focusAreas: ["juice extraction", "preservation", "bottling", "packaging", "quality testing", "shelf life"],
    languages: ["Kannada", "Hindi", "English"],
    location: {
      state: "Karnataka",
      district: "Bangalore",
      remote: true
    },
    availability: "weekdays",
    menteeCount: 42,
    successRate: 86,
    rating: 4.7,
    reviewCount: 35,
    preferredCommunication: ["video_call", "phone"],
    isActive: true,
    verificationStatus: "verified"
  }
];

async function seedMentors() {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rural-entrepreneurship';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Clear existing mentors
    const deleteResult = await Mentor.deleteMany({});
    console.log(`🗑️  Cleared ${deleteResult.deletedCount} existing mentors`);

    // Insert sample mentors
    const mentors = await Mentor.insertMany(sampleMentors);
    console.log(`✅ Successfully inserted ${mentors.length} mentors`);

    console.log('\n📊 Mentor Statistics:');
    console.log(`   Total Mentors: ${mentors.length}`);
    
    const industries = [...new Set(mentors.map(m => m.industry))];
    console.log(`   Industries Covered: ${industries.length}`);
    console.log(`   Industries: ${industries.join(', ')}`);
    
    const totalExp = mentors.reduce((sum, m) => sum + m.experienceYears, 0);
    console.log(`   Total Experience: ${totalExp} years`);
    console.log(`   Average Experience: ${(totalExp / mentors.length).toFixed(1)} years`);
    
    const avgRating = mentors.reduce((sum, m) => sum + m.rating, 0) / mentors.length;
    console.log(`   Average Rating: ${avgRating.toFixed(2)}/5.0`);
    
    const totalMentees = mentors.reduce((sum, m) => sum + m.menteeCount, 0);
    console.log(`   Total Mentees Helped: ${totalMentees}`);

    console.log('\n📈 Industry Breakdown:');
    const industryCount = {};
    mentors.forEach(m => {
      industryCount[m.industry] = (industryCount[m.industry] || 0) + 1;
    });
    Object.entries(industryCount).forEach(([industry, count]) => {
      console.log(`   ${industry}: ${count} mentors`);
    });

    console.log('\n✨ Next Steps:');
    console.log('   1. Start your server: npm run dev');
    console.log('   2. Initialize vector DB: POST /api/mentors/admin/initialize-db');
    console.log('   3. Test matching: POST /api/mentors/match');
    console.log('\n💡 Tip: After initializing vector DB, try matching with:');
    console.log('   - Agriculture business (rice, dairy, poultry)');
    console.log('   - Food Processing business');
    console.log('   - Handicrafts business');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding mentors:', error);
    process.exit(1);
  }
}

seedMentors();