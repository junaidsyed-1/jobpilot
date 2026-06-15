import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchGreenhouseJobs } from '@/lib/sources/greenhouse';
import { fetchLeverJobs } from '@/lib/sources/lever';
import type { JobSource } from '@/types/database';

export async function POST(request: Request) {
    try {
        const supabase = await createClient();
        let requestedSourceId: string | null = null;
        try {
            const body = await request.json();
            requestedSourceId = typeof body?.source_id === 'string' ? body.source_id : null;
        } catch {
            requestedSourceId = null;
        }

        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        let sourcesQuery = supabase
            .from('job_sources')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true);

        if (requestedSourceId) {
            sourcesQuery = sourcesQuery.eq('id', requestedSourceId);
        }

        const { data: sources, error: sourcesError } = await sourcesQuery;

        if (sourcesError) {
            return NextResponse.json({ error: 'Failed to fetch sources' }, { status: 500 });
        }

        if (!sources || sources.length === 0) {
            return NextResponse.json({ synced: 0, sources: 0, jobs: [] });
        }

        const results: { source_id: string; source_name: string; jobs_synced: number }[] = [];
        const allJobs: { source_job_id: string; company: string }[] = [];

        for (const source of sources as JobSource[]) {
            try {
                let normalizedJobs: { source_job_id: string; company: string; title: string; location: string | null; description: string | null; job_url: string; department: string | null; employment_type: string | null }[] = [];

                if (source.source_type === 'greenhouse' && source.source_url?.includes('greenhouse')) {
                    const token = extractGreenhouseToken(source.source_url);
                    if (token) {
                        normalizedJobs = await fetchGreenhouseJobs({ token });
                    }
                } else if (source.source_type === 'lever' && source.source_url?.includes('lever')) {
                    const board = extractLeverBoard(source.source_url);
                    if (board) {
                        normalizedJobs = await fetchLeverJobs({ board });
                    }
                }

                for (const job of normalizedJobs) {
                    const { data: existingJob } = await supabase
                        .from('jobs')
                        .select('id')
                        .eq('user_id', user.id)
                        .eq('source_job_id', job.source_job_id)
                        .maybeSingle();

                    if (existingJob) {
                        await supabase
                            .from('jobs')
                            .update({
                                job_title: job.title,
                                company_name: job.company,
                                location: job.location,
                                job_description: job.description,
                                job_url: job.job_url,
                                job_status: 'active',
                                scraped_at: new Date().toISOString(),
                            })
                            .eq('id', existingJob.id);
                    } else {
                        await supabase.from('jobs').insert({
                            user_id: user.id,
                            source_id: source.id,
                            source_job_id: job.source_job_id,
                            company_name: job.company,
                            job_title: job.title,
                            location: job.location,
                            job_description: job.description,
                            job_url: job.job_url,
                            job_status: 'active',
                            remote_preference: 'flexible',
                            salary_currency: 'USD',
                            scraped_at: new Date().toISOString(),
                        });
                    }

                    allJobs.push({ source_job_id: job.source_job_id, company: job.company });
                }

                await supabase
                    .from('job_sources')
                    .update({ last_scraped_at: new Date().toISOString() })
                    .eq('id', source.id);

                results.push({
                    source_id: source.id,
                    source_name: source.source_name,
                    jobs_synced: normalizedJobs.length,
                });
            } catch (error) {
                console.error(`Error syncing source ${source.id}:`, error);
                results.push({
                    source_id: source.id,
                    source_name: source.source_name,
                    jobs_synced: 0,
                });
            }
        }

        return NextResponse.json({
            synced: allJobs.length,
            sources: results.length,
            jobs: allJobs,
            details: results,
        });
    } catch (error) {
        console.error('Sync error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

function extractGreenhouseToken(url: string): string | null {
    const match = url.match(/boards\.greenhouse\.io\/([a-zA-Z0-9-]+)/);
    return match ? match[1] : null;
}

function extractLeverBoard(url: string): string | null {
    const match = url.match(/lever\.co\/([a-zA-Z0-9-]+)/);
    return match ? match[1] : null;
}
