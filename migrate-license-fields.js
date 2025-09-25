import { pool } from './server/db.ts';

async function addLicenseFields() {
  const client = await pool.connect();
  try {
    // Check if columns already exist
    const checkColumns = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'licenses' 
      AND column_name IN ('rejection_reason', 'submission_count')
    `);
    
    const existingColumns = checkColumns.rows.map(row => row.column_name);
    
    if (!existingColumns.includes('rejection_reason')) {
      await client.query('ALTER TABLE licenses ADD COLUMN rejection_reason TEXT');
      console.log('Added rejection_reason column');
    }
    
    if (!existingColumns.includes('submission_count')) {
      await client.query('ALTER TABLE licenses ADD COLUMN submission_count INTEGER DEFAULT 1 NOT NULL');
      console.log('Added submission_count column');
      
      // Update existing records
      await client.query('UPDATE licenses SET submission_count = 1 WHERE submission_count IS NULL');
      console.log('Updated existing records with submission_count = 1');
    }
    
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    client.release();
    process.exit(0);
  }
}

addLicenseFields();