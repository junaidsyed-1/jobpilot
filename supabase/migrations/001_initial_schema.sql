-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Custom Enums
CREATE TYPE remote_preference AS ENUM ('onsite', 'hybrid', 'remote', 'flexible');
CREATE TYPE job_source_type AS ENUM ('linkedin', 'indeed', 'glassdoor', 'company_website', 'referral', 'other');
CREATE TYPE job_status AS ENUM ('active', 'closed', 'draft', 'archived');
CREATE TYPE application_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE application_status AS ENUM ('wishlist', 'applied', 'screening', 'interview', 'offer', 'rejected', 'withdrawn', 'accepted', 'declined');
CREATE TYPE event_type AS ENUM ('status_change', 'interview_scheduled', 'interview_completed', 'note_added', 'email_sent', 'document_uploaded', 'offer_received', 'rejection_received');

-- Profiles table
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    current_title TEXT,
    current_company TEXT,
    location TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    portfolio_url TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resume profiles table
CREATE TABLE resume_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    resume_title TEXT NOT NULL,
    resume_text TEXT NOT NULL,
    profile_summary TEXT,
    default_resume_text TEXT,
    is_primary BOOLEAN DEFAULT false,
    skills JSONB DEFAULT '[]',
    experience JSONB DEFAULT '[]',
    projects JSONB DEFAULT '[]',
    education JSONB DEFAULT '[]',
    certifications JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Job sources table
CREATE TABLE job_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    source_type job_source_type NOT NULL,
    source_name TEXT NOT NULL,
    source_url TEXT,
    source_icon TEXT,
    color TEXT,
    is_active BOOLEAN DEFAULT true,
    last_scraped_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jobs table
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    source_id UUID REFERENCES job_sources(id) ON DELETE SET NULL,
    job_title TEXT NOT NULL,
    company_name TEXT NOT NULL,
    company_logo TEXT,
    company_website TEXT,
    location TEXT,
    remote_preference remote_preference DEFAULT 'flexible',
    job_url TEXT NOT NULL,
    job_description TEXT,
    job_source_id TEXT,
    salary_min INTEGER,
    salary_max INTEGER,
    salary_currency TEXT DEFAULT 'USD',
    job_status job_status DEFAULT 'active',
    posted_date DATE,
    scraped_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Job scores table
CREATE TABLE job_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    resume_profile_id UUID REFERENCES resume_profiles(id) ON DELETE SET NULL,
    overall_score DECIMAL(5, 2),
    skills_score DECIMAL(5, 2),
    experience_score DECIMAL(5, 2),
    culture_score DECIMAL(5, 2),
    location_score DECIMAL(5, 2),
    summary TEXT,
    scored_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(job_id, user_id)
);

-- Applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    status application_status DEFAULT 'applied',
    priority application_priority DEFAULT 'medium',
    applied_date DATE DEFAULT CURRENT_DATE,
    last_status_update TIMESTAMPTZ DEFAULT NOW(),
    notes TEXT,
    salary_offered INTEGER,
    salary_currency TEXT DEFAULT 'USD',
    offer_received_date DATE,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, job_id)
);

-- Application events table
CREATE TABLE application_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    event_type event_type NOT NULL,
    event_data JSONB DEFAULT '{}',
    event_notes TEXT,
    event_date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Resume versions table
CREATE TABLE resume_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    resume_profile_id UUID REFERENCES resume_profiles(id) ON DELETE SET NULL,
    version_number INTEGER NOT NULL,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_key TEXT NOT NULL,
    file_size INTEGER,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Application materials table
CREATE TABLE application_materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE UNIQUE,
    cover_letter TEXT,
    resume_version_id UUID REFERENCES resume_versions(id) ON DELETE SET NULL,
    portfolio_url TEXT,
    linkedin_url TEXT,
    github_url TEXT,
    other_links JSONB DEFAULT '[]',
    additional_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE resume_versions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- RLS Policies for resume_profiles
CREATE POLICY "Users can view own resume profiles"
    ON resume_profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resume profiles"
    ON resume_profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resume profiles"
    ON resume_profiles FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own resume profiles"
    ON resume_profiles FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for job_sources
CREATE POLICY "Users can view own job sources"
    ON job_sources FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own job sources"
    ON job_sources FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own job sources"
    ON job_sources FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own job sources"
    ON job_sources FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for jobs
CREATE POLICY "Users can view own jobs"
    ON jobs FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own jobs"
    ON jobs FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own jobs"
    ON jobs FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own jobs"
    ON jobs FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for job_scores
CREATE POLICY "Users can view own job scores"
    ON job_scores FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own job scores"
    ON job_scores FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own job scores"
    ON job_scores FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own job scores"
    ON job_scores FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for application_materials
CREATE POLICY "Users can view own application materials"
    ON application_materials FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert own application materials"
    ON application_materials FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update own application materials"
    ON application_materials FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete own application materials"
    ON application_materials FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_materials.application_id
            AND applications.user_id = auth.uid()
        )
    );

-- RLS Policies for applications
CREATE POLICY "Users can view own applications"
    ON applications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own applications"
    ON applications FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications"
    ON applications FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own applications"
    ON applications FOR DELETE
    USING (auth.uid() = user_id);

-- RLS Policies for application_events
CREATE POLICY "Users can view own application events"
    ON application_events FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert own application events"
    ON application_events FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update own application events"
    ON application_events FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete own application events"
    ON application_events FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM applications
            WHERE applications.id = application_events.application_id
            AND applications.user_id = auth.uid()
        )
    );

-- RLS Policies for resume_versions
CREATE POLICY "Users can view own resume versions"
    ON resume_versions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own resume versions"
    ON resume_versions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resume versions"
    ON resume_versions FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own resume versions"
    ON resume_versions FOR DELETE
    USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_jobs_user_id ON jobs(user_id);
CREATE INDEX idx_jobs_source_id ON jobs(source_id);
CREATE INDEX idx_jobs_job_status ON jobs(job_status);
CREATE INDEX idx_jobs_posted_date ON jobs(posted_date);

CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_job_id ON applications(job_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_applications_applied_date ON applications(applied_date);

CREATE INDEX idx_application_events_application_id ON application_events(application_id);
CREATE INDEX idx_application_events_event_date ON application_events(event_date);

CREATE INDEX idx_job_scores_job_id ON job_scores(job_id);
CREATE INDEX idx_job_scores_user_id ON job_scores(user_id);

CREATE INDEX idx_resume_profiles_user_id ON resume_profiles(user_id);
CREATE UNIQUE INDEX idx_resume_profiles_one_primary_per_user ON resume_profiles(user_id) WHERE is_primary = true;
CREATE INDEX idx_resume_versions_user_id ON resume_versions(user_id);
CREATE INDEX idx_resume_versions_resume_profile_id ON resume_versions(resume_profile_id);

CREATE INDEX idx_job_sources_user_id ON job_sources(user_id);
