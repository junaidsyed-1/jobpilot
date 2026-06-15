import { AIProvider, ScoreJobInput, TailorResumeInput, GenerateMaterialsInput, JobScore, ResumeTailoring, ApplicationMaterials } from '@/types/ai';

function randomInRange(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateMockJobScore(input: ScoreJobInput): JobScore {
    const overall = randomInRange(60, 100);
    return {
        overall_score: overall,
        skills_score: randomInRange(50, 100),
        experience_score: randomInRange(50, 100),
        culture_score: randomInRange(50, 100),
        location_score: randomInRange(50, 100),
        summary: `Mock score for ${input.job.job_title} at ${input.job.company_name}. Overall match: ${overall}%`,
    };
}

function generateMockResumeTailoring(input: TailorResumeInput): ResumeTailoring {
    return {
        tailored_resume_text: `TAILORED RESUME FOR ${input.job.job_title}\n\nThis is a mock tailored version of the resume for ${input.job.company_name}. In production, this would contain the resume text customized for this specific job posting.\n\nKey modifications:\n- Highlighted relevant skills from the job description\n- Emphasized matching experience\n- Added keywords from job posting\n- Removed irrelevant information`,
        highlighted_skills: input.resume.skills.slice(0, 5),
        matched_experience: input.resume.experience.slice(0, 2).map(e => `${e.title} at ${e.company}`),
        gaps_identified: ['Missing years of experience', 'Different industry background'],
        honesty_notes: 'Mock output: no unsupported claims should be added to the tailored resume.',
    };
}

function generateMockCoverLetter(input: GenerateMaterialsInput): string {
    return `Dear Hiring Manager,

I am writing to express my strong interest in the ${input.job.job_title} position at ${input.job.company_name}. With my background in ${input.profile.current_title} and experience in the ${input.job.location || 'relevant'} area, I believe I would be a valuable addition to your team.

In my current role at ${input.profile.current_company}, I have developed skills that align well with the requirements of this position. I am particularly excited about the opportunity to contribute to your organization's mission.

Thank you for considering my application. I look forward to the opportunity to discuss how I can contribute to your team.

Best regards,
${input.profile.full_name || 'Applicant'}`;
}

function generateMockApplicationMaterials(input: GenerateMaterialsInput): ApplicationMaterials {
    return {
        cover_letter: generateMockCoverLetter(input),
        resume_version: 'mock-resume-v1',
        portfolio_url: input.profile.portfolio_url,
        linkedin_url: input.profile.linkedin_url,
        github_url: input.profile.github_url,
        other_links: [],
        additional_notes: 'Mock application materials generated for testing purposes.',
    };
}

export function createMockProvider(): AIProvider {
    return {
        scoreJob: async (input: ScoreJobInput) => generateMockJobScore(input),
        tailorResume: async (input: TailorResumeInput) => generateMockResumeTailoring(input),
        generateCoverLetter: async (input: GenerateMaterialsInput) => generateMockCoverLetter(input),
        generateApplicationMaterials: async (input: GenerateMaterialsInput) => generateMockApplicationMaterials(input),
    };
}
