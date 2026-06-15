-- Migration: Final MVP Runtime Fixes
-- This migration addresses:
-- 1. Safe trigger with ON CONFLICT DO NOTHING
-- 2. Backfill existing profiles
-- 3. Handle application_status_new if it exists from failed run
-- 4. Ensure RLS policies are idempotent

-- 1. Make trigger safe with ON CONFLICT DO NOTHING
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', '')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Backfill existing profiles for users who signed up before trigger existed
INSERT INTO public.profiles (id, email, full_name)
SELECT id, email, COALESCE(raw_user_meta_data->>'full_name', '')
FROM auth.users
WHERE NOT EXISTS (
    SELECT 1 FROM public.profiles WHERE profiles.id = auth.users.id
);

-- 3. Handle application_status_new if it exists from a failed prior run
DO $$
BEGIN
    -- If application_status_new exists but application_status doesn't, rename it
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'application_status_new')
       AND NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'application_status') THEN
        ALTER TYPE application_status_new RENAME TO application_status;
    END IF;
EXCEPTION WHEN OTHERS THEN
    -- Ignore errors, just continue
    null;
END $$;

-- 4. Ensure all RLS policies exist (idempotent)
-- profiles
DO $$
BEGIN
    CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
EXCEPTION WHEN OTHERS THEN null;
END $$;

-- resume_profiles
DO $$
BEGIN
    CREATE POLICY "Users can insert own resume profiles" ON resume_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN OTHERS THEN null;
END $$;

-- application_materials SELECT
DO $$
BEGIN
    CREATE POLICY "Users can view own application materials" ON application_materials FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );
EXCEPTION WHEN OTHERS THEN null;
END $$;

-- application_materials INSERT
DO $$
BEGIN
    CREATE POLICY "Users can insert own application materials" ON application_materials FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );
EXCEPTION WHEN OTHERS THEN null;
END $$;

-- application_materials DELETE
DO $$
BEGIN
    CREATE POLICY "Users can delete own application materials" ON application_materials FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );
EXCEPTION WHEN OTHERS THEN null;
END $$;

-- application_events SELECT
DO $$
BEGIN
    CREATE POLICY "Users can view own application events" ON application_events FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );
EXCEPTION WHEN OTHERS THEN null;
END $$;

-- application_events INSERT
DO $$
BEGIN
    CREATE POLICY "Users can insert own application events" ON application_events FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );
EXCEPTION WHEN OTHERS THEN null;
END $$;

-- application_events DELETE
DO $$
BEGIN
    CREATE POLICY "Users can delete own application events" ON application_events FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );
EXCEPTION WHEN OTHERS THEN null;
END $$;
