-- Add response fields to proposals table
ALTER TABLE proposals ADD COLUMN IF NOT EXISTS response_message TEXT;
ALTER TABLE proposals ADD COLUMN IF NOT EXISTS counter_offer INTEGER;
