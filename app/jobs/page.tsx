import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { JobTable } from '@/components/jobs/job-table';
import { JobFilters as JobFiltersComponent } from '@/components/jobs/job-filters';
import { AddJobForm } from '@/components/jobs/add-job-form';
import { buttonVariants } from '@/components/ui/button';
import { JobWithScore, type JobFilters } from '@/types/jobs';
import type { JobSourceType, JobStatus } from '@/types/database';
import Link from 'next/link';

const VALID_JOB_STATUSES = new Set(['active', 'closed', 'draft', 'archived', 'scored', 'resume_tailored', 'ready_for_manual_apply', 'applied', 'rejected', 'interviewing', 'offer', 'declined']);
function isJobStatus(s: string): s is JobStatus {
    return VALID_JOB_STATUSES.has(s);
}

const FILTERABLE_SOURCE_TYPES = new Set(['greenhouse', 'lever']);
function isFilterableSourceType(s: string): s is JobSourceType {
    return FILTERABLE_SOURCE_TYPES.has(s);
}

export default async function JobsPage({
    searchParams,
}: {
    searchParams: Promise<{ status?: string; source?: string; minScore?: string; search?: string }>;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { redirect('/login'); }

    const params = await searchParams;
    const status = params.status || 'all';
    const source = params.source || 'all';
    const minScore = params.minScore || 'any';
    const search = params.search || '';

    let sourceIds: string[] | null = null;
    if (source && source !== 'all' && source !== 'manual' && isFilterableSourceType(source)) {
        const { data: matchingSources, error: sourcesError } = await supabase
            .from('job_sources')
            .select('id')
            .eq('user_id', user.id)
            .eq('source_type', source);

        if (sourcesError) {
            console.error('Error fetching job sources:', sourcesError);
        }

        sourceIds = (matchingSources || []).map((matchingSource) => matchingSource.id);
    }

    let query = supabase
        .from('jobs')
        .select(`
            *,
            job_scores (
                overall_score
            )
        `)
        .eq('user_id', user.id);

    if (status && status !== 'all' && isJobStatus(status)) {
        query = query.eq('job_status', status);
    }

    if (source && source !== 'all') {
        if (source === 'manual') {
            query = query.is('source_id', null);
        } else if (sourceIds && sourceIds.length > 0) {
            query = query.in('source_id', sourceIds);
        } else if (isFilterableSourceType(source)) {
            query = query.eq('id', '00000000-0000-0000-0000-000000000000');
        }
    }

    const { data: jobs, error } = await query;

    if (error) {
        console.error('Error fetching jobs:', error);
    }

    let filteredJobs = (jobs || []).map((job: JobWithScore & { job_scores?: { overall_score: number | null } | { overall_score: number | null }[] }) => ({
        ...job,
        job_score: Array.isArray(job.job_scores)
            ? job.job_scores[0]?.overall_score ?? null
            : job.job_scores?.overall_score ?? null,
    }));

    if (minScore && minScore !== 'any' && minScore !== '') {
        const minScoreNum = parseInt(minScore, 10);
        filteredJobs = filteredJobs.filter(
            (job: JobWithScore) => job.job_score != null && job.job_score >= minScoreNum
        );
    }

    if (search && search.trim() !== '') {
        const searchLower = search.toLowerCase();
        filteredJobs = filteredJobs.filter(
            (job: JobWithScore) =>
                job.company_name?.toLowerCase().includes(searchLower) ||
                job.job_title?.toLowerCase().includes(searchLower) ||
                job.location?.toLowerCase().includes(searchLower)
        );
    }

    const initialFilters: JobFilters = {
        search,
        status,
        source,
        minScore,
    };

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Jobs</h1>
                    <p className="text-sm text-muted-foreground">
                        Find, score, tailor, and manually apply to roles.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <AddJobForm />
                    <Link href="/settings/sources" className={buttonVariants({ variant: 'outline' })}>
                        Configure Sources
                    </Link>
                    <Link href="/settings/resume" className={buttonVariants({ variant: 'outline' })}>
                        Add Resume
                    </Link>
                </div>
            </div>

            <JobFiltersComponent initialFilters={initialFilters} />

            <JobTable jobs={filteredJobs} />
        </div>
    );
}
