import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { JobTable } from '@/components/jobs/job-table';
import { JobFilters } from '@/components/jobs/job-filters';
import { JobWithScore } from '@/types/jobs';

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

    let query = supabase
        .from('jobs')
        .select(`
            *,
            job_scores (
                overall_score
            )
        `)
        .eq('user_id', user.id);

    if (status && status !== 'all') {
        query = query.eq('job_status', status);
    }

    if (source && source !== 'all') {
        query = query.eq('job_source_id', source);
    }

    const { data: jobs, error } = await query;

    if (error) {
        console.error('Error fetching jobs:', error);
    }

    let filteredJobs = (jobs || []).map((job: JobWithScore) => ({
        ...job,
        job_score: job.job_scores?.overall_score ?? null,
    }));

    if (minScore && minScore !== 'any' && minScore !== '') {
        const minScoreNum = parseInt(minScore, 10);
        filteredJobs = filteredJobs.filter(
            (job: JobWithScore) => job.job_score !== null && job.job_score >= minScoreNum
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
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Jobs</h1>
                <p className="text-sm text-muted-foreground">
                    Manage and track your job applications
                </p>
            </div>

            <JobFilters initialFilters={initialFilters} onFiltersChange={() => {}} />

            <JobTable jobs={filteredJobs} />
        </div>
    );
}