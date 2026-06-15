-- Migration: Fix MVP Issues (Safe Enum Update)
-- This migration addresses:
-- 1. Safe enum migration for application_status
-- 2. Add missing profile columns
-- 3. Add tailored_resumes table
-- 4. Strengthen RLS with WITH CHECK

-- 1. Add missing columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS target_roles TEXT[] DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS preferred_locations TEXT[] DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS years_of_experience INTEGER;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS remote_preference TEXT DEFAULT 'flexible';

-- 2. Create function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Create tailored_resumes table for storing AI-tailored resumes
CREATE TABLE IF NOT EXISTS tailored_resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    resume_profile_id UUID REFERENCES resume_profiles(id) ON DELETE SET NULL,
    tailored_resume_text TEXT NOT NULL,
    highlighted_skills JSONB DEFAULT '[]',
    matched_experience JSONB DEFAULT '[]',
    gaps_identified JSONB DEFAULT '[]',
    honesty_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(job_id, user_id)
);

-- Enable RLS on tailored_resumes
ALTER TABLE tailored_resumes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for tailored_resumes
CREATE POLICY "Users can view own tailored resumes"
    ON tailored_resumes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tailored resumes"
    ON tailored_resumes FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tailored resumes"
    ON tailored_resumes FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own tailored resumes"
    ON tailored_resumes FOR DELETE
    USING (auth.uid() = user_id);

-- Index for tailored_resumes
CREATE INDEX IF NOT EXISTS idx_tailored_resumes_user_id ON tailored_resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_tailored_resumes_job_id ON tailored_resumes(job_id);

-- 4. Safe enum migration for application_status
-- Create new enum type
DO $$
BEGIN
    -- Create new enum if it doesn't exist
    CREATE TYPE application_status_new AS ENUM ('saved', 'ready_for_manual_apply', 'applied', 'interviewing', 'rejected', 'offer', 'archived');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Drop default on status column before altering type
ALTER TABLE applications ALTER COLUMN status DROP DEFAULT;

-- Alter the column to use new enum type with data migration
ALTER TABLE applications
ALTER COLUMN status TYPE application_status_new
USING CASE status::text
    WHEN 'wishlist' THEN 'saved'::application_status_new
    WHEN 'screening' THEN 'interviewing'::application_status_new
    WHEN 'interview' THEN 'interviewing'::application_status_new
    WHEN 'withdrawn' THEN 'archived'::application_status_new
    WHEN 'accepted' THEN 'offer'::application_status_new
    WHEN 'declined' THEN 'archived'::application_status_new
    WHEN 'applied' THEN 'applied'::application_status_new
    WHEN 'offer' THEN 'offer'::application_status_new
    WHEN 'rejected' THEN 'rejected'::application_status_new
    ELSE 'saved'::application_status_new
END;

-- Set default value
ALTER TABLE applications ALTER COLUMN status SET DEFAULT 'saved'::application_status_new;

-- Drop old enum (if it exists and is not being used)
DROP TYPE IF EXISTS application_status;

-- Rename new enum to the original name
ALTER TYPE application_status_new RENAME TO application_status;

-- 5. Strengthen RLS - Add WITH CHECK to update policies that only have USING
-- profiles update
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- job_sources update
DROP POLICY IF EXISTS "Users can update own job sources" ON job_sources;
CREATE POLICY "Users can update own job sources"
    ON job_sources FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- jobs update
DROP POLICY IF EXISTS "Users can update own jobs" ON jobs;
CREATE POLICY "Users can update own jobs"
    ON jobs FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- job_scores update
DROP POLICY IF EXISTS "Users can update own job scores" ON job_scores;
CREATE POLICY "Users can update own job scores"
    ON job_scores FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- applications update
DROP POLICY IF EXISTS "Users can update own applications" ON applications;
CREATE POLICY "Users can update own applications"
    ON applications FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- resume_versions update
DROP POLICY IF EXISTS "Users can update own resume versions" ON resume_versions;
CREATE POLICY "Users can update own resume versions"
    ON resume_versions FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- resume_profiles update (missing WITH CHECK)
DROP POLICY IF EXISTS "Users can update own resume profiles" ON resume_profiles;
CREATE POLICY "Users can update own resume profiles"
    ON resume_profiles FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- application_materials update (needs WITH CHECK via parent application)
DROP POLICY IF EXISTS "Users can update own application materials" ON application_materials;
CREATE POLICY "Users can update own application materials"
    ON application_materials FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );

-- application_events update (needs WITH CHECK via parent application)
DROP POLICY IF EXISTS "Users can update own application events" ON application_events;
CREATE POLICY "Users can update own application events"
    ON application_events FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );
