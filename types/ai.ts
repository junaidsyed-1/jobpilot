import { Job, Profile, ResumeProfile } from './database';

export interface ScoreJobInput {
    job: Job;
    profile: Profile;
    resume: ResumeProfile;
}

export interface TailorResumeInput {
    job: Job;
    profile: Profile;
    resume: ResumeProfile;
}

export interface GenerateMaterialsInput {
    job: Job;
    profile: Profile;
    resume: ResumeProfile;
}

export interface JobScore {
    overall_score: number;
    skills_score: number;
    experience_score: number;
    culture_score: number;
    location_score: number;
    summary: string;
}

export interface ResumeTailoring {
    tailored_resume_text: string;
    highlighted_skills: string[];
    matched_experience: string[];
    gaps_identified: string[];
    honesty_notes: string | null;
}

export interface ApplicationMaterials {
    cover_letter: string;
    resume_version: string;
    portfolio_url: string | null;
    linkedin_url: string | null;
    github_url: string | null;
    other_links: string[];
    additional_notes: string | null;
}

export interface AIProvider {
    scoreJob(input: ScoreJobInput): Promise<JobScore>;
    tailorResume(input: TailorResumeInput): Promise<ResumeTailoring>;
    generateCoverLetter(input: GenerateMaterialsInput): Promise<string>;
    generateApplicationMaterials(input: GenerateMaterialsInput): Promise<ApplicationMaterials>;
}
