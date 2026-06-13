export type RemotePreference = 'onsite' | 'hybrid' | 'remote' | 'flexible';
export type JobSourceType = 'linkedin' | 'indeed' | 'glassdoor' | 'company_website' | 'referral' | 'other';
export type JobStatus = 'active' | 'closed' | 'draft' | 'archived' | 'scored' | 'resume_tailored' | 'ready_for_manual_apply' | 'applied' | 'rejected' | 'interviewing' | 'offer' | 'declined';
export type ApplicationPriority = 'low' | 'medium' | 'high' | 'critical';
export type ApplicationStatus = 'wishlist' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn' | 'accepted' | 'declined';
export type EventType = 'status_change' | 'interview_scheduled' | 'interview_completed' | 'note_added' | 'email_sent' | 'document_uploaded' | 'offer_received' | 'rejection_received';

export interface Profile {
    id: string;
    email: string;
    full_name: string | null;
    avatar_url: string | null;
    current_title: string | null;
    current_company: string | null;
    location: string | null;
    linkedin_url: string | null;
    github_url: string | null;
    portfolio_url: string | null;
    phone: string | null;
    created_at: string;
    updated_at: string;
}

export interface ResumeProfile {
    id: string;
    user_id: string;
    resume_title: string;
    resume_text: string;
    skills: string[];
    experience: Experience[];
    education: Education[];
    created_at: string;
    updated_at: string;
}

export interface Experience {
    title: string;
    company: string;
    location?: string;
    start_date?: string;
    end_date?: string;
    current?: boolean;
    description?: string;
}

export interface Education {
    degree: string;
    school: string;
    location?: string;
    graduation_date?: string;
    gpa?: string;
}

export interface JobSource {
    id: string;
    user_id: string;
    source_type: JobSourceType;
    source_name: string;
    source_url: string | null;
    source_icon: string | null;
    color: string | null;
    is_active: boolean;
    last_scraped_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface Job {
    id: string;
    user_id: string;
    source_id: string | null;
    job_title: string;
    company_name: string;
    company_logo: string | null;
    company_website: string | null;
    location: string | null;
    remote_preference: RemotePreference;
    job_url: string;
    job_description: string | null;
    job_source_id: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string;
    job_status: JobStatus;
    posted_date: string | null;
    scraped_at: string;
    created_at: string;
    updated_at: string;
}

export interface JobScore {
    id: string;
    job_id: string;
    user_id: string;
    resume_profile_id: string | null;
    overall_score: number | null;
    skills_score: number | null;
    experience_score: number | null;
    culture_score: number | null;
    location_score: number | null;
    summary: string | null;
    scored_at: string;
}

export interface Application {
    id: string;
    user_id: string;
    job_id: string;
    status: ApplicationStatus;
    priority: ApplicationPriority;
    applied_date: string | null;
    last_status_update: string;
    notes: string | null;
    salary_offered: number | null;
    salary_currency: string;
    offer_received_date: string | null;
    rejection_reason: string | null;
    created_at: string;
    updated_at: string;
}

export interface ApplicationMaterial {
    id: string;
    application_id: string;
    cover_letter: string | null;
    resume_version_id: string | null;
    portfolio_url: string | null;
    linkedin_url: string | null;
    github_url: string | null;
    other_links: string[];
    additional_notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface ApplicationEvent {
    id: string;
    application_id: string;
    event_type: EventType;
    event_data: Record<string, unknown>;
    event_notes: string | null;
    event_date: string;
    created_at: string;
}

export interface ResumeVersion {
    id: string;
    user_id: string;
    resume_profile_id: string | null;
    version_number: number;
    file_name: string;
    file_url: string;
    file_key: string;
    file_size: number | null;
    is_primary: boolean;
    created_at: string;
}

export type Database = {
    public: {
        Tables: {
            profiles: {
                Row: Profile;
                Insert: Omit<Profile, 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Profile, 'id' | 'created_at'>>;
            };
            resume_profiles: {
                Row: ResumeProfile;
                Insert: Omit<ResumeProfile, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<ResumeProfile, 'id' | 'created_at'>>;
            };
            job_sources: {
                Row: JobSource;
                Insert: Omit<JobSource, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<JobSource, 'id' | 'created_at'>>;
            };
            jobs: {
                Row: Job;
                Insert: Omit<Job, 'id' | 'scraped_at' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Job, 'id' | 'scraped_at' | 'created_at'>>;
            };
            job_scores: {
                Row: JobScore;
                Insert: Omit<JobScore, 'id' | 'scored_at'>;
                Update: Partial<Omit<JobScore, 'id' | 'scored_at'>>;
            };
            applications: {
                Row: Application;
                Insert: Omit<Application, 'id' | 'last_status_update' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<Application, 'id' | 'created_at'>>;
            };
            application_materials: {
                Row: ApplicationMaterial;
                Insert: Omit<ApplicationMaterial, 'id' | 'created_at' | 'updated_at'>;
                Update: Partial<Omit<ApplicationMaterial, 'id' | 'created_at'>>;
            };
            application_events: {
                Row: ApplicationEvent;
                Insert: Omit<ApplicationEvent, 'id' | 'created_at'>;
                Update: Partial<Omit<ApplicationEvent, 'id' | 'created_at'>>;
            };
            resume_versions: {
                Row: ResumeVersion;
                Insert: Omit<ResumeVersion, 'id' | 'created_at'>;
                Update: Partial<Omit<ResumeVersion, 'id' | 'created_at'>>;
            };
        };
    };
};