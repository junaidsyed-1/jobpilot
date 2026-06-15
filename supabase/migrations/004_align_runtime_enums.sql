-- Align database enums with the MVP runtime states used by the app.

ALTER TYPE job_source_type ADD VALUE IF NOT EXISTS 'greenhouse';
ALTER TYPE job_source_type ADD VALUE IF NOT EXISTS 'lever';

ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'scored';
ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'resume_tailored';
ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'ready_for_manual_apply';
ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'applied';
ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'rejected';
ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'interviewing';
ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'offer';
ALTER TYPE job_status ADD VALUE IF NOT EXISTS 'declined';

ALTER TABLE jobs ADD COLUMN IF NOT EXISTS source_job_id TEXT;
CREATE INDEX IF NOT EXISTS idx_jobs_source_job_id ON jobs(source_job_id);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'job_scores_job_id_user_id_key'
    ) THEN
        ALTER TABLE job_scores ADD CONSTRAINT job_scores_job_id_user_id_key UNIQUE (job_id, user_id);
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'application_materials_application_id_key'
    ) THEN
        ALTER TABLE application_materials ADD CONSTRAINT application_materials_application_id_key UNIQUE (application_id);
    END IF;
END $$;
