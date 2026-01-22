-- Add analysis_reason column to tiktok_trends table
ALTER TABLE tiktok_trends ADD COLUMN IF NOT EXISTS analysis_reason text;
