-- Add Google Sign-In metadata columns while keeping existing local accounts intact
ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(32) DEFAULT 'LOCAL';
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_subject VARCHAR(255);

UPDATE users
SET auth_provider = 'LOCAL'
WHERE auth_provider IS NULL;

CREATE INDEX IF NOT EXISTS idx_users_google_subject ON users(google_subject);
