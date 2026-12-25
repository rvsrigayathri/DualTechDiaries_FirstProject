-- Ensure legacy columns exist if upgrading an older schema before Flyway baseline
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS user_id BIGINT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS title VARCHAR(255);

-- Safely associate legacy profiles with matching registered users by normalized email
UPDATE profiles p
SET user_id = (
    SELECT u.id
    FROM users u
    WHERE LOWER(TRIM(u.email)) = LOWER(TRIM(p.email))
)
WHERE p.user_id IS NULL
  AND p.email IS NOT NULL
  AND EXISTS (
      SELECT 1
      FROM users u
      WHERE LOWER(TRIM(u.email)) = LOWER(TRIM(p.email))
  );

-- Query performance indexes
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_token);
