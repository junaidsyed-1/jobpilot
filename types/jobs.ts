import { Job } from './database';

export interface JobWithScore extends Job {
    job_score?: number | null;
}

export interface JobFilters {
    search: string;
    status: string;
    source: string;
    minScore: string;
}

export const JOB_STATUS_LABELS: Record<string, string> = {
    found: 'Found',
    scored: 'Scored',
    needs_review: 'Needs Review',
    ready_to_apply: 'Ready to Apply',
    applied: 'Applied',
    skipped: 'Skipped',
};

export const JOB_STATUS_COLORS: Record<string, string> = {
    found: 'secondary',
    scored: 'default',
    needs_review: 'destructive',
    ready_to_apply: 'default',
    applied: 'secondary',
    skipped: 'outline',
};