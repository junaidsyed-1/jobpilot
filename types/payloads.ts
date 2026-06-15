import type { Database } from './supabase';

export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export type ResumeProfileInsert = Database['public']['Tables']['resume_profiles']['Insert'];
export type ResumeProfileUpdate = Database['public']['Tables']['resume_profiles']['Update'];

export type JobSourceInsert = Database['public']['Tables']['job_sources']['Insert'];
export type JobSourceUpdate = Database['public']['Tables']['job_sources']['Update'];

export type JobInsert = Database['public']['Tables']['jobs']['Insert'];
export type JobUpdate = Database['public']['Tables']['jobs']['Update'];

export type JobScoreInsert = Database['public']['Tables']['job_scores']['Insert'];
export type JobScoreUpdate = Database['public']['Tables']['job_scores']['Update'];

export type ApplicationInsert = Database['public']['Tables']['applications']['Insert'];
export type ApplicationUpdate = Database['public']['Tables']['applications']['Update'];

export type ApplicationMaterialInsert = Database['public']['Tables']['application_materials']['Insert'];
export type ApplicationMaterialUpdate = Database['public']['Tables']['application_materials']['Update'];

export type ApplicationEventInsert = Database['public']['Tables']['application_events']['Insert'];
export type ApplicationEventUpdate = Database['public']['Tables']['application_events']['Update'];

export type ResumeVersionInsert = Database['public']['Tables']['resume_versions']['Insert'];
export type ResumeVersionUpdate = Database['public']['Tables']['resume_versions']['Update'];

export type TailoredResumeInsert = Database['public']['Tables']['tailored_resumes']['Insert'];
export type TailoredResumeUpdate = Database['public']['Tables']['tailored_resumes']['Update'];

export function toArray<T>(value: unknown): T[] {
    if (Array.isArray(value)) return value as T[];
    if (typeof value === 'string') {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed as T[] : [];
        } catch {
            return [];
        }
    }
    return [];
}