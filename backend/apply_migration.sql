-- Manual migration for users table - NextMove Application
-- Run this script to add missing columns

\echo 'Adding missing columns to users table...'

-- Add email verification columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verification_expires_at TIMESTAMP;

-- Add newsletter subscription column
ALTER TABLE users ADD COLUMN IF NOT EXISTS newsletter_subscribed BOOLEAN DEFAULT FALSE;

-- Add password reset columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_reset_expires_at TIMESTAMP;

-- Update existing records to have proper default values
UPDATE users SET email_verified = FALSE WHERE email_verified IS NULL;
UPDATE users SET newsletter_subscribed = FALSE WHERE newsletter_subscribed IS NULL;

-- Make nullable=false columns NOT NULL
ALTER TABLE users ALTER COLUMN email_verified SET NOT NULL;
ALTER TABLE users ALTER COLUMN newsletter_subscribed SET NOT NULL;

\echo 'Migration completed successfully!'

-- Verify the table structure
\d users; 