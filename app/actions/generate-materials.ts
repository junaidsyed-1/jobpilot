'use server';

import { createClient } from '@/lib/supabase/server';
import { generateApplicationMaterials as aiGenerateMaterials } from '@/lib/ai/provider';
import type { ApplicationMaterial } from '@/types/database';
import type { ApplicationMaterials as AIMaterialsResult } from '@/types/ai';
import { normalizeResume } from '@/lib/resume/normalize';

interface GenerateMaterialsResult {
    success: boolean;
    materials?: AIMaterialsResult;
    applicationMaterial?: ApplicationMaterial;
    error?: string;
}

export async function generateMaterials(jobId: string): Promise<GenerateMaterialsResult> {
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

        const aiResult = await aiGenerateMaterials({
            job,
            profile,
            resume: normalizeResume(resume, user.id),
        });

        const { data: existingApplication } = await supabase
            .from('applications')
            .select('id')
            .eq('user_id', user.id)
            .eq('job_id', jobId)
            .maybeSingle();

        let applicationId = existingApplication?.id;

        if (!applicationId) {
            const { data: newApplication, error: appInsertError } = await supabase
                .from('applications')
                .insert({
                    user_id: user.id,
                    job_id: jobId,
                    status: 'ready_for_manual_apply',
                    priority: 'medium',
                    salary_currency: job.salary_currency || 'USD',
                })
                .select()
                .single();

            if (appInsertError) {
                return { success: false, error: 'Failed to create application' };
            }
            applicationId = newApplication?.id;
        }

        if (!applicationId) {
            return { success: false, error: 'Application ID not found' };
        }

        const { data: applicationMaterial, error: upsertError } = await supabase
            .from('application_materials')
            .upsert({
                application_id: applicationId,
                cover_letter: aiResult.cover_letter,
                resume_version_id: null,
                portfolio_url: aiResult.portfolio_url,
                linkedin_url: aiResult.linkedin_url,
                github_url: aiResult.github_url,
                other_links: aiResult.other_links,
                additional_notes: aiResult.additional_notes,
            }, {
                onConflict: 'application_id',
            })
            .select()
            .single();

        if (upsertError) {
            return { success: false, error: 'Failed to save materials' };
        }

        const { error: updateError } = await supabase
            .from('jobs')
            .update({ job_status: 'ready_for_manual_apply' })
            .eq('id', jobId)
            .eq('user_id', user.id);

        if (updateError) {
            return { success: false, error: 'Failed to update job status' };
        }

        return { success: true, materials: aiResult, applicationMaterial: applicationMaterial as ApplicationMaterial };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}
