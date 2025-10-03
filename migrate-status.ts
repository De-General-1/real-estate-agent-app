import { db } from "./server/configuration/db";
import { sql } from "drizzle-orm";

async function migratePropertyStatus() {
  console.log("Starting property status migration...");

  try {
    // Create property status enum if it doesn't exist
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE property_status AS ENUM ('draft', 'active', 'pending', 'sold', 'withdrawn');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);
    console.log("✓ Property status enum created/verified");

    // Add status column to properties table
    await db.execute(sql`
      ALTER TABLE properties 
      ADD COLUMN IF NOT EXISTS status property_status DEFAULT 'draft',
      ADD COLUMN IF NOT EXISTS status_changed_at TIMESTAMP DEFAULT NOW(),
      ADD COLUMN IF NOT EXISTS status_changed_by VARCHAR REFERENCES users(id);
    `);
    console.log("✓ Status columns added to properties table");

    // Update existing properties to have 'active' status if they were active
    await db.execute(sql`
      UPDATE properties 
      SET status = 'active' 
      WHERE is_active = true AND status = 'draft';
    `);
    console.log("✓ Updated existing active properties");

    // Create property status history table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS property_status_history (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        property_id VARCHAR NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
        old_status property_status,
        new_status property_status NOT NULL,
        changed_by VARCHAR NOT NULL REFERENCES users(id),
        reason TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
    console.log("✓ Property status history table created");

    // Create property images table if it doesn't exist
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS property_images (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        property_id VARCHAR NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
        image_url TEXT NOT NULL,
        alt_text TEXT,
        display_order INTEGER DEFAULT 0 NOT NULL,
        is_primary BOOLEAN DEFAULT false NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
    console.log("✓ Property images table created");

    console.log("🎉 Migration completed successfully!");
    
  } catch (error) {
    console.error("❌ Migration failed:", error);
    throw error;
  }
}

// Run migration
migratePropertyStatus()
  .then(() => {
    console.log("Migration finished. You can now restart your server.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });