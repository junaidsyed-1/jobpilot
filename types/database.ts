export type RemotePreference = 'onsite' | 'hybrid' | 'remote' | 'flexible';
export type JobSourceType = 'linkedin' | 'indeed' | 'glassdoor' | 'company_website' | 'referral' | 'greenhouse' | 'lever' | 'other';
export type JobStatus = 'active' | 'closed' | 'draft' | 'archived' | 'scored' | 'resume_tailored' | 'ready_for_manual_apply' | 'applied' | 'rejected' | 'interviewing' | 'offer' | 'declined';
export type ApplicationPriority = 'low' | 'medium' | 'high' | 'critical';
export type ApplicationStatus = 'saved' | 'ready_for_manual_apply' | 'applied' | 'interviewing' | 'rejected' | 'offer' | 'archived';
export type EventType = 'status_change' | 'interview_scheduled' | 'interview_completed' | 'note_added' | 'email_sent' | 'document_uploaded' | 'offer_received' | 'rejection_received';

export type ProfileRow = {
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
};

export type ProfileInsert = {
    id?: string;
    email: string;
    full_name?: string | null;
    avatar_url?: string | null;
    current_title?: string | null;
    current_company?: string | null;
    location?: string | null;
    linkedin_url?: string | null;
    github_url?: string | null;
    portfolio_url?: string | null;
    phone?: string | null;
    created_at?: string;
    updated_at?: string;
};

export type ProfileUpdate = {
    id?: string;
    email?: string;
    full_name?: string | null;
    avatar_url?: string | null;
    current_title?: string | null;
    current_company?: string | null;
    location?: string | null;
    linkedin_url?: string | null;
    github_url?: string | null;
    portfolio_url?: string | null;
    phone?: string | null;
    created_at?: string;
    updated_at?: string;
};

export type Experience = {
    title: string;
    company: string;
    location?: string;
    start_date?: string;
    end_date?: string;
    current?: boolean;
    description?: string;
};

export type Education = {
    degree: string;
    institution: string;
    school: string;
    location?: string;
    graduation_date?: string;
    gpa?: string;
};

export type Project = {
    name: string;
    description: string;
    url?: string | null;
    technologies?: string[];
};

export type Certification = {
    name: string;
    issuer: string;
    date: string;
    url?: string | null;
};

export type ResumeProfileRow = {
    id: string;
    user_id: string;
    resume_title: string;
    resume_text: string;
    profile_summary: string | null;
    default_resume_text: string | null;
    is_primary: boolean;
    skills: string[];
    experience: Experience[];
    projects: Project[];
    education: Education[];
    certifications: Certification[];
    created_at: string;
    updated_at: string;
};

export type ResumeProfileInsert = {
    id?: string;
    user_id: string;
    resume_title: string;
    resume_text: string;
    profile_summary?: string | null;
    default_resume_text?: string | null;
    is_primary?: boolean;
    skills?: string[];
    experience?: Experience[];
    projects?: Project[];
    education?: Education[];
    certifications?: Certification[];
    created_at?: string;
    updated_at?: string;
};

export type ResumeProfileUpdate = {
    id?: string;
    user_id?: string;
    resume_title?: string;
    resume_text?: string;
    profile_summary?: string | null;
    default_resume_text?: string | null;
    is_primary?: boolean;
    skills?: string[];
    experience?: Experience[];
    projects?: Project[];
    education?: Education[];
    certifications?: Certification[];
    created_at?: string;
    updated_at?: string;
};

export type JobSourceRow = {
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
};

export type JobSourceInsert = {
    id?: string;
    user_id: string;
    source_type: JobSourceType;
    source_name: string;
    source_url?: string | null;
    source_icon?: string | null;
    color?: string | null;
    is_active?: boolean;
    last_scraped_at?: string | null;
    created_at?: string;
    updated_at?: string;
};

export type JobSourceUpdate = {
    id?: string;
    user_id?: string;
    source_type?: JobSourceType;
    source_name?: string;
    source_url?: string | null;
    source_icon?: string | null;
    color?: string | null;
    is_active?: boolean;
    last_scraped_at?: string | null;
    created_at?: string;
    updated_at?: string;
};

export type JobRow = {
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
    source_job_id: string | null;
    job_source_id: string | null;
    salary_min: number | null;
    salary_max: number | null;
    salary_currency: string;
    job_status: JobStatus;
    posted_date: string | null;
    scraped_at: string;
    created_at: string;
    updated_at: string;
};

export type JobInsert = {
    id?: string;
    user_id: string;
    source_id?: string | null;
    job_title: string;
    company_name: string;
    company_logo?: string | null;
    company_website?: string | null;
    location?: string | null;
    remote_preference?: RemotePreference;
    job_url: string;
    job_description?: string | null;
    source_job_id?: string | null;
    job_source_id?: string | null;
    salary_min?: number | null;
    salary_max?: number | null;
    salary_currency?: string;
    job_status?: JobStatus;
    posted_date?: string | null;
    scraped_at?: string;
    created_at?: string;
    updated_at?: string;
};

export type JobUpdate = {
    id?: string;
    user_id?: string;
    source_id?: string | null;
    job_title?: string;
    company_name?: string;
    company_logo?: string | null;
    company_website?: string | null;
    location?: string | null;
    remote_preference?: RemotePreference;
    job_url?: string;
    job_description?: string | null;
    source_job_id?: string | null;
    job_source_id?: string | null;
    salary_min?: number | null;
    salary_max?: number | null;
    salary_currency?: string;
    job_status?: JobStatus;
    posted_date?: string | null;
    scraped_at?: string;
    created_at?: string;
    updated_at?: string;
};

export type JobScoreRow = {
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
};

export type JobScoreInsert = {
    id?: string;
    job_id: string;
    user_id: string;
    resume_profile_id?: string | null;
    overall_score?: number | null;
    skills_score?: number | null;
    experience_score?: number | null;
    culture_score?: number | null;
    location_score?: number | null;
    summary?: string | null;
    scored_at?: string;
};

export type JobScoreUpdate = {
    id?: string;
    job_id?: string;
    user_id?: string;
    resume_profile_id?: string | null;
    overall_score?: number | null;
    skills_score?: number | null;
    experience_score?: number | null;
    culture_score?: number | null;
    location_score?: number | null;
    summary?: string | null;
    scored_at?: string;
};

export type ApplicationRow = {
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
};

export type ApplicationInsert = {
    id?: string;
    user_id: string;
    job_id: string;
    status?: ApplicationStatus;
    priority?: ApplicationPriority;
    applied_date?: string | null;
    notes?: string | null;
    salary_offered?: number | null;
    salary_currency?: string;
    offer_received_date?: string | null;
    rejection_reason?: string | null;
};

export type ApplicationUpdate = {
    id?: string;
    user_id?: string;
    job_id?: string;
    status?: ApplicationStatus;
    priority?: ApplicationPriority;
    applied_date?: string | null;
    notes?: string | null;
    salary_offered?: number | null;
    salary_currency?: string;
    offer_received_date?: string | null;
    rejection_reason?: string | null;
    created_at?: string;
    updated_at?: string;
};

export type ApplicationMaterialRow = {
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
};

export type ApplicationMaterialInsert = {
    id?: string;
    application_id: string;
    cover_letter?: string | null;
    resume_version_id?: string | null;
    portfolio_url?: string | null;
    linkedin_url?: string | null;
    github_url?: string | null;
    other_links?: string[];
    additional_notes?: string | null;
    created_at?: string;
    updated_at?: string;
};

export type ApplicationMaterialUpdate = {
    id?: string;
    application_id?: string;
    cover_letter?: string | null;
    resume_version_id?: string | null;
    portfolio_url?: string | null;
    linkedin_url?: string | null;
    github_url?: string | null;
    other_links?: string[];
    additional_notes?: string | null;
    created_at?: string;
    updated_at?: string;
};

export type ApplicationEventRow = {
    id: string;
    application_id: string;
    event_type: EventType;
    event_data: Record<string, unknown>;
    event_notes: string | null;
    event_date: string;
    created_at: string;
};

export type ApplicationEventInsert = {
    id?: string;
    application_id: string;
    event_type: EventType;
    event_data?: Record<string, unknown>;
    event_notes?: string | null;
    event_date?: string;
    created_at?: string;
};

export type ApplicationEventUpdate = {
    id?: string;
    application_id?: string;
    event_type?: EventType;
    event_data?: Record<string, unknown>;
    event_notes?: string | null;
    event_date?: string;
    created_at?: string;
};

export type ResumeVersionRow = {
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
};

export type ResumeVersionInsert = {
    id?: string;
    user_id: string;
    resume_profile_id?: string | null;
    version_number: number;
    file_name: string;
    file_url: string;
    file_key: string;
    file_size?: number | null;
    is_primary?: boolean;
    created_at?: string;
};

export type ResumeVersionUpdate = {
    id?: string;
    user_id?: string;
    resume_profile_id?: string | null;
    version_number?: number;
    file_name?: string;
    file_url?: string;
    file_key?: string;
    file_size?: number | null;
    is_primary?: boolean;
    created_at?: string;
};

export type TailoredResumeRow = {
    id: string;
    user_id: string;
    job_id: string;
    resume_profile_id: string | null;
    tailored_resume_text: string;
    highlighted_skills: string[];
    matched_experience: string[];
    gaps_identified: string[];
    honesty_notes: string | null;
    created_at: string;
};

export type TailoredResumeInsert = {
    id?: string;
    user_id: string;
    job_id: string;
    resume_profile_id?: string | null;
    tailored_resume_text: string;
    highlighted_skills?: string[];
    matched_experience?: string[];
    gaps_identified?: string[];
    honesty_notes?: string | null;
    created_at?: string;
};

export type TailoredResumeUpdate = {
    id?: string;
    user_id?: string;
    job_id?: string;
    resume_profile_id?: string | null;
    tailored_resume_text?: string;
    highlighted_skills?: string[];
    matched_experience?: string[];
    gaps_identified?: string[];
    honesty_notes?: string | null;
    created_at?: string;
};

export type Database = {
    public: {
        Tables: {
            profiles: {
                Row: ProfileRow;
                Insert: ProfileInsert;
                Update: ProfileUpdate;
                Relationships: [];
            };
            resume_profiles: {
                Row: ResumeProfileRow;
                Insert: ResumeProfileInsert;
                Update: ResumeProfileUpdate;
                Relationships: [];
            };
            job_sources: {
                Row: JobSourceRow;
                Insert: JobSourceInsert;
                Update: JobSourceUpdate;
                Relationships: [];
            };
            jobs: {
                Row: JobRow;
                Insert: JobInsert;
                Update: JobUpdate;
                Relationships: [];
            };
            job_scores: {
                Row: JobScoreRow;
                Insert: JobScoreInsert;
                Update: JobScoreUpdate;
                Relationships: [];
            };
            applications: {
                Row: ApplicationRow;
                Insert: ApplicationInsert;
                Update: ApplicationUpdate;
                Relationships: [];
            };
            application_materials: {
                Row: ApplicationMaterialRow;
                Insert: ApplicationMaterialInsert;
                Update: ApplicationMaterialUpdate;
                Relationships: [];
            };
            application_events: {
                Row: ApplicationEventRow;
                Insert: ApplicationEventInsert;
                Update: ApplicationEventUpdate;
                Relationships: [];
            };
            resume_versions: {
                Row: ResumeVersionRow;
                Insert: ResumeVersionInsert;
                Update: ResumeVersionUpdate;
                Relationships: [];
            };
            tailored_resumes: {
                Row: TailoredResumeRow;
                Insert: TailoredResumeInsert;
                Update: TailoredResumeUpdate;
                Relationships: [];
            };
        };
        Views: Record<string, never>;
        Functions: Record<string, never>;
        Enums: Record<string, never>;
        CompositeTypes: Record<string, never>;
    };
};

export type ApplicationMaterial = ApplicationMaterialRow;
export type ApplicationEvent = ApplicationEventRow;
export type ResumeVersion = ResumeVersionRow;
export type TailoredResume = TailoredResumeRow;
export type Profile = ProfileRow;
export type ResumeProfile = ResumeProfileRow;
export type JobSource = JobSourceRow;
export type Job = JobRow;
export type JobScore = JobScoreRow;
export type Application = ApplicationRow;
