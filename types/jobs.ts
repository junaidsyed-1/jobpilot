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
    active: 'Active',
    closed: 'Closed',
    draft: 'Draft',
    archived: 'Archived',
    scored: 'Scored',
    resume_tailored: 'Resume Tailored',
    ready_for_manual_apply: 'Ready to Apply',
    applied: 'Applied',
    rejected: 'Rejected',
    interviewing: 'Interviewing',
    offer: 'Offer',
    declined: 'Declined',
};

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost';

export const JOB_STATUS_COLORS: Record<string, BadgeVariant> = {
    active: 'secondary',
    closed: 'outline',
    draft: 'outline',
    archived: 'outline',
    scored: 'default',
    resume_tailored: 'secondary',
    ready_for_manual_apply: 'default',
    applied: 'secondary',
    rejected: 'destructive',
    interviewing: 'default',
    offer: 'default',
    declined: 'outline',
};
