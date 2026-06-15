-- Align resume_profiles with the profile/resume UI and AI actions.

ALTER TABLE resume_profiles ADD COLUMN IF NOT EXISTS profile_summary TEXT;
ALTER TABLE resume_profiles ADD COLUMN IF NOT EXISTS default_resume_text TEXT;
ALTER TABLE resume_profiles ADD COLUMN IF NOT EXISTS is_primary BOOLEAN DEFAULT false;
ALTER TABLE resume_profiles ADD COLUMN IF NOT EXISTS projects JSONB DEFAULT '[]';
ALTER TABLE resume_profiles ADD COLUMN IF NOT EXISTS certifications JSONB DEFAULT '[]';

UPDATE resume_profiles
SET
    default_resume_text = COALESCE(default_resume_text, resume_text),
    is_primary = COALESCE(is_primary, false)
WHERE default_resume_text IS NULL OR is_primary IS NULL;

WITH ranked AS (
    SELECT
        id,
        user_id,
        ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at ASC, id ASC) AS rn
    FROM resume_profiles
)
UPDATE resume_profiles
SET is_primary = ranked.rn = 1
FROM ranked
WHERE resume_profiles.id = ranked.id
  AND NOT EXISTS (
      SELECT 1
      FROM resume_profiles existing
      WHERE existing.user_id = ranked.user_id
        AND existing.is_primary = true
  );

WITH duplicate_primaries AS (
    SELECT
        id,
        ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC, created_at DESC, id ASC) AS rn
    FROM resume_profiles
    WHERE is_primary = true
)
UPDATE resume_profiles
SET is_primary = false
FROM duplicate_primaries
WHERE resume_profiles.id = duplicate_primaries.id
  AND duplicate_primaries.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS idx_resume_profiles_one_primary_per_user
    ON resume_profiles(user_id)
    WHERE is_primary = true;
