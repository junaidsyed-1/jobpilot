'use server';

import { createClient } from '@/lib/supabase/server';
import { scoreJob as aiScoreJob } from '@/lib/ai/provider';
import type { JobScore } from '@/types/database';
import type { JobScore as AIScoreResult } from '@/types/ai';

interface ScoreJobResult {
    success: boolean;
    score?: AIScoreResult;
    error?: string;
}

export async function scoreJob(jobId: string): Promise<ScoreJobResult> {
    try {
        const supabase = await createClient();

        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return { success: false, error: 'Unauthorized' };
        }

        const { data: job, error: jobError } = await supabase
            .from('jobs')
            .select('*')
            .eq('id', jobId)
            .eq('user_id', user.id)
            .single();

        if (jobError || !job) {
            return { success: false, error: 'Job not found' };
        }

        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (profileError || !profile) {
            return { success: false, error: 'Profile not found' };
        }

        const { data: resume, error: resumeError } = await supabase
            .from('resume_profiles')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_primary', true)
            .single();

        if (resumeError || !resume) {
            return { success: false, error: 'Primary resume not found' };
        }

        const aiResult = await aiScoreJob({
            job,
            profile,
            resume,
        });

        const { error: upsertError } = await supabase
            .from('job_scores')
            .upsert({
                job_id: jobId,
                user_id: user.id,
                resume_profile_id: resume.id,
                overall_score: aiResult.overall_score,
                skills_score: aiResult.skills_score,
                experience_score: aiResult.experience_score,
                culture_score: aiResult.culture_score,
                location_score: aiResult.location_score,
                summary: aiResult.summary,
                scored_at: new Date().toISOString(),
            }, {
                onConflict: 'job_id,user_id',
            });

        if (upsertError) {
            return { success: false, error: 'Failed to save score' };
        }

        const { error: updateError } = await supabase
            .from('jobs')
            .update({ job_status: 'scored' })
            .eq('id', jobId)
            .eq('user_id', user.id);

        if (updateError) {
            return { success: false, error: 'Failed to update job status' };
        }

        return { success: true, score: aiResult };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}
