export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type RemotePreference = 'onsite' | 'hybrid' | 'remote' | 'flexible';
export type JobSourceType = 'linkedin' | 'indeed' | 'glassdoor' | 'company_website' | 'referral' | 'greenhouse' | 'lever' | 'other';
export type JobStatus = 'active' | 'closed' | 'draft' | 'archived' | 'scored' | 'resume_tailored' | 'ready_for_manual_apply' | 'applied' | 'rejected' | 'interviewing' | 'offer' | 'declined';
export type ApplicationPriority = 'low' | 'medium' | 'high' | 'critical';
export type ApplicationStatus = 'saved' | 'ready_for_manual_apply' | 'applied' | 'interviewing' | 'rejected' | 'offer' | 'archived';
export type EventType = 'status_change' | 'interview_scheduled' | 'interview_completed' | 'note_added' | 'email_sent' | 'document_uploaded' | 'offer_received' | 'rejection_received';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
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
          target_roles: string[];
          preferred_locations: string[];
          years_of_experience: number | null;
          remote_preference: RemotePreference;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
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
          target_roles?: string[];
          preferred_locations?: string[];
          years_of_experience?: number | null;
          remote_preference?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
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
          target_roles?: string[];
          preferred_locations?: string[];
          years_of_experience?: number | null;
          remote_preference?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      resume_profiles: {
        Row: {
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
        };
        Insert: {
          id?: string;
          user_id: string;
          resume_title: string;
          resume_text: string;
          profile_summary?: string | null;
          default_resume_text?: string | null;
          is_primary?: boolean;
          skills?: string[];
          experience?: {
            title: string;
            company: string;
            location?: string;
            start_date?: string;
            end_date?: string;
            current?: boolean;
            description?: string;
          }[];
          projects?: {
            name: string;
            description: string;
            url?: string | null;
            technologies?: string[];
          }[];
          education?: {
            degree: string;
            institution: string;
            school: string;
            location?: string;
            graduation_date?: string;
            gpa?: string;
          }[];
          certifications?: {
            name: string;
            issuer: string;
            date: string;
            url?: string | null;
          }[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          resume_title?: string;
          resume_text?: string;
          profile_summary?: string | null;
          default_resume_text?: string | null;
          is_primary?: boolean;
          skills?: string[];
          experience?: {
            title: string;
            company: string;
            location?: string;
            start_date?: string;
            end_date?: string;
            current?: boolean;
            description?: string;
          }[];
          projects?: {
            name: string;
            description: string;
            url?: string | null;
            technologies?: string[];
          }[];
          education?: {
            degree: string;
            institution: string;
            school: string;
            location?: string;
            graduation_date?: string;
            gpa?: string;
          }[];
          certifications?: {
            name: string;
            issuer: string;
            date: string;
            url?: string | null;
          }[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      job_sources: {
        Row: {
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
        Insert: {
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
        Update: {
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
        Relationships: [];
      };
      jobs: {
        Row: {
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
        Insert: {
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
        Update: {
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
        Relationships: [
          {
            foreignKeyName: 'job_scores_job_id_fkey',
            columns: ['id'],
            referencedRelation: 'job_scores',
            referencedColumns: ['job_id'],
            isOneToMany: true,
          }
        ];
      };
      job_scores: {
        Row: {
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
        Insert: {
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
        Update: {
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
        Relationships: [];
      };
      applications: {
        Row: {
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
        Insert: {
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
        Update: {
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
        };
        Relationships: [
          {
            foreignKeyName: 'applications_job_id_fkey',
            columns: ['job_id'],
            referencedRelation: 'jobs',
            referencedColumns: ['id'],
            isOneToOne: false,
          }
        ];
      };
      application_materials: {
        Row: {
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
        Insert: {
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
        Update: {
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
        Relationships: [];
      };
      application_events: {
        Row: {
          id: string;
          application_id: string;
          event_type: EventType;
          event_data: Record<string, unknown>;
          event_notes: string | null;
          event_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          event_type: EventType;
          event_data?: Record<string, unknown>;
          event_notes?: string | null;
          event_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          application_id?: string;
          event_type?: EventType;
          event_data?: Record<string, unknown>;
          event_notes?: string | null;
          event_date?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      resume_versions: {
        Row: {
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
        Insert: {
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
        Update: {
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
        Relationships: [];
      };
      tailored_resumes: {
        Row: {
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
        Insert: {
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
        Update: {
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
        Relationships: [];
      };
    };
    Views: Record<string, {
      Row: Record<string, unknown>;
      Relationships: [];
    }>;
    Functions: Record<string, {
      Args: Record<string, unknown>;
      Returns: unknown;
    }>;
    Enums: {
      remote_preference: RemotePreference;
      job_source_type: JobSourceType;
      job_status: JobStatus;
      application_priority: ApplicationPriority;
      application_status: ApplicationStatus;
      event_type: EventType;
    };
    CompositeTypes: {};
  };
}
