'use server';

import { createClient } from '@/lib/supabase/server';
import type { JobUpdate, ApplicationInsert } from '@/types/payloads';

interface JobActionResult {
    success: boolean;
    error?: string;
}

export async function markJobApplied(jobId: string): Promise<JobActionResult> {
    try {
        const supabase = await createClient();

        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return { success: false, error: 'Unauthorized' };
        }

        const { data: job, error: jobError } = await supabase
            .from('jobs')
            .select('salary_currency')
            .eq('id', jobId)
            .eq('user_id', user.id)
            .single();

        if (jobError || !job) {
            return { success: false, error: 'Job not found' };
        }

        const salaryCurrency = (job as { salary_currency?: string }).salary_currency || 'USD';

        const jobUpdate: JobUpdate = { job_status: 'applied' };
        const { error: updateError } = await supabase
            .from('jobs')
            .update(jobUpdate)
            .eq('id', jobId)
            .eq('user_id', user.id);

        if (updateError) {
            return { success: false, error: 'Failed to mark job as applied' };
        }

        const appInsert: ApplicationInsert = {
            user_id: user.id,
            job_id: jobId,
            status: 'applied',
            applied_date: new Date().toISOString().split('T')[0],
            priority: 'medium',
            salary_currency: salaryCurrency,
        };
        const { error: appError } = await supabase
            .from('applications')
            .upsert(appInsert, {
                onConflict: 'user_id,job_id',
            });

        if (appError) {
            return { success: false, error: 'Failed to create application record' };
        }

        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

export async function skipJob(jobId: string): Promise<JobActionResult> {
    try {
        const supabase = await createClient();

        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return { success: false, error: 'Unauthorized' };
        }

        const jobUpdate: JobUpdate = { job_status: 'archived' };
        const { error: updateError } = await supabase
            .from('jobs')
            .update(jobUpdate)
            .eq('id', jobId)
            .eq('user_id', user.id);

        if (updateError) {
            return { success: false, error: 'Failed to skip job' };
        }

        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

export async function deleteJob(jobId: string): Promise<JobActionResult> {
    try {
        const supabase = await createClient();

        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return { success: false, error: 'Unauthorized' };
        }

        const { error: deleteError } = await supabase
            .from('jobs')
            .delete()
            .eq('id', jobId)
            .eq('user_id', user.id);

        if (deleteError) {
            return { success: false, error: 'Failed to delete job' };
        }

        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}

export async function archiveJob(jobId: string): Promise<JobActionResult> {
    try {
        const supabase = await createClient();

        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return { success: false, error: 'Unauthorized' };
        }

        const jobUpdate: JobUpdate = { job_status: 'archived' };
        const { error: updateError } = await supabase
            .from('jobs')
            .update(jobUpdate)
            .eq('id', jobId)
            .eq('user_id', user.id);

        if (updateError) {
            return { success: false, error: 'Failed to archive job' };
        }

        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}
