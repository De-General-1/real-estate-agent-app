-- Add rejection reason and submission count fields to licenses table
ALTER TABLE licenses 
ADD COLUMN rejection_reason TEXT,
ADD COLUMN submission_count INTEGER DEFAULT 1 NOT NULL;

-- Update existing records to have submission_count = 1
UPDATE licenses SET submission_count = 1 WHERE submission_count IS NULL;