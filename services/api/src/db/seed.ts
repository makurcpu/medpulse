import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { pool, testConnection } from '../db/connection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Seed Kenya administrative divisions data
 */
async function seedKenyaData() {
  console.log('🇰🇪 Starting Kenya administrative divisions data seeding...\n');

  try {
    // Test connection first
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    // Read and execute seed file
    const seedFilePath = join(__dirname, '../../../data/kenya-admin-divisions/seed_kenya_data.sql');
    const seedSQL = readFileSync(seedFilePath, 'utf-8');

    console.log('📥 Executing seed file...');
    await pool.query(seedSQL);

    // Verify data
    const countyCount = await pool.query('SELECT COUNT(*) FROM counties');
    const constituencyCount = await pool.query('SELECT COUNT(*) FROM constituencies');
    const wardCount = await pool.query('SELECT COUNT(*) FROM wards');
    const hotlineCount = await pool.query('SELECT COUNT(*) FROM emergency_hotlines');

    console.log('\n✅ Seeding completed successfully!');
    console.log('\n📊 Data Summary:');
    console.log(`   Counties: ${countyCount.rows[0].count}`);
    console.log(`   Constituencies: ${constituencyCount.rows[0].count}`);
    console.log(`   Wards: ${wardCount.rows[0].count}`);
    console.log(`   Emergency Hotlines: ${hotlineCount.rows[0].count}`);

    // Show sample data
    console.log('\n🔍 Sample Data:');
    
    const sampleCounties = await pool.query('SELECT name_en, code FROM counties ORDER BY code LIMIT 5');
    console.log('\n   Top 5 Counties:');
    sampleCounties.rows.forEach(c => console.log(`   - ${c.code}: ${c.name_en}`));

    const nairobiConstituencies = await pool.query(
      'SELECT name_en FROM constituencies WHERE county_id = (SELECT id FROM counties WHERE code = \'047\') LIMIT 5'
    );
    console.log('\n   Nairobi Constituencies (sample):');
    nairobiConstituencies.rows.forEach(c => console.log(`   - ${c.name_en}`));

    const emergencyNumbers = await pool.query('SELECT name_en, number FROM emergency_hotlines ORDER BY sort_order');
    console.log('\n   Emergency Hotlines:');
    emergencyNumbers.rows.forEach(h => console.log(`   - ${h.name_en}: ${h.number}`));

    console.log('\n✨ Database is ready for MedPulse!');
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run seeding
seedKenyaData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
