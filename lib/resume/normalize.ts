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

export interface NormalizedResume {
    id: string;
    user_id: string;
    resume_title: string;
    resume_text: string;
    profile_summary: string | null;
    default_resume_text: string | null;
    is_primary: boolean;
    skills: string[];
    experience: {
        title: string;
        company: string;
        location?: string;
        start_date?: string;
        end_date?: string;
        current?: boolean;
        description?: string;
    }[];
    projects: {
        name: string;
        description: string;
        url?: string | null;
        technologies?: string[];
    }[];
    education: {
        degree: string;
        institution: string;
        school: string;
        location?: string;
        graduation_date?: string;
        gpa?: string;
    }[];
    certifications: {
        name: string;
        issuer: string;
        date: string;
        url?: string | null;
    }[];
    created_at: string;
    updated_at: string;
}

export function normalizeResume(
    resume: {
        id: string;
        user_id?: string;
        resume_title?: string;
        resume_text?: string;
        profile_summary?: string | null;
        default_resume_text?: string | null;
        is_primary?: boolean;
        skills: unknown;
        experience: unknown;
        projects?: unknown;
        education: unknown;
        certifications?: unknown;
        created_at?: string;
        updated_at?: string;
    },
    userId: string
): NormalizedResume {
    return {
        id: resume.id,
        user_id: resume.user_id || userId,
        resume_title: resume.resume_title || 'Normalized',
        resume_text: resume.resume_text || '',
        profile_summary: resume.profile_summary || null,
        default_resume_text: resume.default_resume_text || null,
        is_primary: resume.is_primary ?? false,
        skills: toArray<string>(resume.skills),
        experience: toArray<{
            title: string;
            company: string;
            location?: string;
            start_date?: string;
            end_date?: string;
            current?: boolean;
            description?: string;
        }>(resume.experience),
        projects: toArray<{
            name: string;
            description: string;
            url?: string | null;
            technologies?: string[];
        }>(resume.projects),
        education: toArray<{
            degree: string;
            institution: string;
            school: string;
            location?: string;
            graduation_date?: string;
            gpa?: string;
        }>(resume.education).map(edu => ({
            degree: edu.degree || '',
            institution: edu.institution || '',
            school: edu.school || edu.institution || '',
            location: edu.location,
            graduation_date: edu.graduation_date,
            gpa: edu.gpa,
        })),
        certifications: toArray<{
            name: string;
            issuer: string;
            date: string;
            url?: string | null;
        }>(resume.certifications),
        created_at: resume.created_at || '',
        updated_at: resume.updated_at || '',
    };
}
