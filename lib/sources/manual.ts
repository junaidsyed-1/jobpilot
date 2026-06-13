export interface ManualJobInput {
    user_id: string;
    source_id: string;
    title: string;
    company: string;
    location?: string | null;
    job_url?: string;
    description?: string | null;
    department?: string | null;
    employment_type?: string | null;
    salary_min?: number | null;
    salary_max?: number | null;
    salary_currency?: string;
    posted_date?: string | null;
}

export interface ManualJob {
    user_id: string;
    source_id: string;
    source_job_id: string;
    job_title: string;
    company_name: string;
    location: string | null;
    job_url: string;
    job_description: string | null;
    remote_preference: 'flexible';
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string;
    posted_date: string | null;
    job_status: 'active';
    company_website: null;
    company_logo: null;
    job_source_id: null;
    scraped_at: string;
}

export function createManualJob(input: ManualJobInput): ManualJob {
    const now = new Date().toISOString();

    return {
        user_id: input.user_id,
        source_id: input.source_id,
        source_job_id: `manual_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        job_title: input.title,
        company_name: input.company,
        location: input.location ?? null,
        job_url: input.job_url ?? '',
        job_description: input.description ?? null,
        remote_preference: 'flexible',
        salary_min: input.salary_min ?? null,
        salary_max: input.salary_max ?? null,
        salary_currency: input.salary_currency ?? 'USD',
        posted_date: input.posted_date ?? null,
        job_status: 'active',
        company_website: null,
        company_logo: null,
        job_source_id: null,
        scraped_at: now,
    };
}