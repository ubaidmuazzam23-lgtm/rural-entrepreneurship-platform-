// scripts/seedFinancingSchemes.js
import chromaService from '../src/services/vector/chromaService.js';
import { indianFinancingSchemes } from './data/financingSchemes.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Seed financing schemes into ChromaDB
 */
async function seedSchemes() {
  try {
    console.log('🌱 Starting to seed financing schemes into ChromaDB...\n');

    // Initialize ChromaDB
    await chromaService.initialize();

    // Get current count
    const stats = await chromaService.getStats();
    console.log(`📊 Current scheme count: ${stats.totalSchemes}`);

    if (stats.totalSchemes > 0) {
      console.log('\n⚠️  Collection already contains schemes.');
      console.log('Do you want to delete and reseed? (This will delete all existing data)');
      console.log('To proceed: set FORCE_RESEED=true in environment or delete collection manually.\n');
      
      if (process.env.FORCE_RESEED !== 'true') {
        console.log('❌ Seeding cancelled. Existing data preserved.');
        process.exit(0);
      }

      console.log('🗑️  Deleting existing collection...');
      await chromaService.deleteCollection();
      await chromaService.initialize();
    }

    // Prepare schemes for ChromaDB
    const schemesToAdd = indianFinancingSchemes.map(scheme => ({
      id: scheme.id,
      document: createSchemeDocument(scheme),
      metadata: {
        scheme_name: scheme.scheme_name,
        provider: scheme.provider,
        sector: scheme.sector.join(', '),
        max_amount: scheme.max_amount,
        min_amount: scheme.min_amount,
        interest_rate: scheme.interest_rate,
        subsidy_percentage: scheme.subsidy_percentage,
        target_beneficiary: scheme.target_beneficiary.join(', '),
        eligibility: scheme.eligibility,
        applicable_states: scheme.applicable_states,
        repayment_period: scheme.repayment_period,
        website: scheme.website
      }
    }));

    console.log(`\n📦 Preparing to add ${schemesToAdd.length} schemes...\n`);

    // Add schemes in bulk
    await chromaService.addSchemesBulk(schemesToAdd);

    // Verify
    const finalStats = await chromaService.getStats();
    console.log(`\n✅ Successfully seeded ${finalStats.totalSchemes} schemes!`);
    console.log(`📍 Collection: ${finalStats.collectionName}`);
    console.log(`🔗 ChromaDB Status: ${finalStats.status}\n`);

    // Display scheme summary
    console.log('📋 Schemes added:\n');
    indianFinancingSchemes.forEach((scheme, index) => {
      console.log(`${index + 1}. ${scheme.scheme_name}`);
      console.log(`   Provider: ${scheme.provider}`);
      console.log(`   Max Amount: ₹${scheme.max_amount.toLocaleString('en-IN')}`);
      console.log(`   Sectors: ${scheme.sector.join(', ')}`);
      console.log('');
    });

    console.log('🎉 Seeding completed successfully!\n');
    console.log('💡 Next steps:');
    console.log('   1. Start your server: npm run dev');
    console.log('   2. Test scheme matching API: POST /api/finance/match-schemes');
    console.log('   3. Check ChromaDB at: http://localhost:8000\n');

    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding schemes:', error);
    console.error(error.stack);
    process.exit(1);
  }
}

/**
 * Create a comprehensive document for embedding
 */
function createSchemeDocument(scheme) {
  return `
${scheme.scheme_name}

Provider: ${scheme.provider}

Description: ${scheme.description}

Sectors: ${scheme.sector.join(', ')}

Target Beneficiaries: ${scheme.target_beneficiary.join(', ')}

Loan Amount: Minimum ₹${scheme.min_amount.toLocaleString('en-IN')} to Maximum ₹${scheme.max_amount.toLocaleString('en-IN')}

Interest Rate: ${scheme.interest_rate}

Subsidy: ${scheme.subsidy_percentage}

Eligibility Criteria: ${scheme.eligibility}

Applicable States: ${scheme.applicable_states}

Repayment Period: ${scheme.repayment_period}

Documents Required: ${scheme.documents_required.join(', ')}

Application Process: ${scheme.application_process}

Website: ${scheme.website}
  `.trim();
}

// Run the seed function
seedSchemes();