'use server';

import { createClient } from '@/lib/supabase/server';
import { tailorResume as aiTailorResume } from '@/lib/ai/provider';
import type { ResumeVersion, TailoredResume } from '@/types/database';
import type { ResumeTailoring } from '@/types/ai';
import { normalizeResume } from '@/lib/resume/normalize';

interface TailorResumeResult {
    success: boolean;
    tailoredResume?: ResumeTailoring;
    storedTailoredResume?: TailoredResume;
    resumeVersion?: ResumeVersion;
    error?: string;
}

export async function tailorResume(jobId: string): Promise<TailorResumeResult> {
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

        const aiResult = await aiTailorResume({
            job,
            profile,
            resume: normalizeResume(resume, user.id),
        });

        const { data: existingVersions } = await supabase
            .from('resume_versions')
            .select('version_number')
            .eq('user_id', user.id)
            .eq('resume_profile_id', resume.id)
            .order('version_number', { ascending: false })
            .limit(1);

        const nextVersion = existingVersions && existingVersions.length > 0
            ? (existingVersions[0].version_number || 0) + 1
            : 1;

        const { data: newVersion, error: insertError } = await supabase
            .from('resume_versions')
            .insert({
                user_id: user.id,
                resume_profile_id: resume.id,
                version_number: nextVersion,
                file_name: `Tailored Resume v${nextVersion}`,
                file_url: '',
                file_key: `resume_${user.id}_${Date.now()}`,
                file_size: aiResult.tailored_resume_text.length,
                is_primary: false,
            })
            .select()
            .single();

        if (insertError) {
            return { success: false, error: 'Failed to create resume version' };
        }

        const { data: storedTailoredResume, error: tailoredInsertError } = await supabase
            .from('tailored_resumes')
            .upsert({
                user_id: user.id,
                job_id: jobId,
                resume_profile_id: resume.id,
                tailored_resume_text: aiResult.tailored_resume_text,
                highlighted_skills: aiResult.highlighted_skills,
                matched_experience: aiResult.matched_experience,
                gaps_identified: aiResult.gaps_identified,
                honesty_notes: aiResult.honesty_notes || null,
            }, {
                onConflict: 'job_id,user_id',
            })
            .select()
            .single();

        if (tailoredInsertError) {
            return { success: false, error: 'Failed to save tailored resume' };
        }

        const { error: updateError } = await supabase
            .from('jobs')
            .update({ job_status: 'resume_tailored' })
            .eq('id', jobId)
            .eq('user_id', user.id);

        if (updateError) {
            return { success: false, error: 'Failed to update job status' };
        }

        return {
            success: true,
            tailoredResume: aiResult,
            storedTailoredResume: storedTailoredResume as TailoredResume,
            resumeVersion: newVersion as ResumeVersion,
        };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}
