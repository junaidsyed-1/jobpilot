import { AIProvider, ScoreJobInput, TailorResumeInput, GenerateMaterialsInput, JobScore, ResumeTailoring, ApplicationMaterials } from '@/types/ai';

export interface MinimaxConfig {
    apiKey: string;
    groupId: string;
}

interface MinimaxResponse {
    id: string;
    created: number;
    model: string;
    choices: Array<{
        index: number;
        message: {
            role: string;
            content: string;
        };
        finish_reason: string;
    }>;
    usage: {
        prompt_tokens: number;
        completion_tokens: number;
        total_tokens: number;
    };
}

async function callMinimaxAPI(config: MinimaxConfig, prompt: string): Promise<string> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
        const response = await fetch('https://api.minimax.chat/v1/text/chatcompletion_pro', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.apiKey}`,
            },
            body: JSON.stringify({
                model: 'MiniMax-Text-01',
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                stream: false,
            }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`Minimax API error: ${response.status} ${response.statusText}`);
        }

        const data: MinimaxResponse = await response.json();
        const content = data.choices[0]?.message?.content;
        if (!content) {
            throw new Error('Empty response content from Minimax API');
        }
        return content;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error instanceof Error && error.name === 'AbortError') {
            throw new Error('Minimax API request timed out after 30 seconds');
        }
        throw error;
    }
}

function buildScoreJobPrompt(input: ScoreJobInput): string {
    return `You are a job matching AI. Score this job application fit.

Job Title: ${input.job.job_title}
Company: ${input.job.company_name}
Location: ${input.job.location || 'Not specified'}
Remote: ${input.job.remote_preference}
Description: ${input.job.job_description || 'Not available'}

Profile:
Name: ${input.profile.full_name || 'Not specified'}
Current Title: ${input.profile.current_title || 'Not specified'}
Current Company: ${input.profile.current_company || 'Not specified'}

Resume Skills: ${input.resume.skills.join(', ')}
Experience: ${input.resume.experience.map(e => `${e.title} at ${e.company}`).join('; ')}

Return a JSON object with:
- overall_score (0-100)
- skills_score (0-100)
- experience_score (0-100)
- culture_score (0-100)
- location_score (0-100)
- summary (brief explanation)`;
}

function buildTailorResumePrompt(input: TailorResumeInput): string {
    return `You are a resume tailoring AI. Customize this resume for the job.

Honesty rules:
- Only use facts present in the provided resume/profile.
- Do not invent employers, titles, years, projects, certifications, degrees, metrics, tools, or skills.
- If the job asks for something not supported by the resume, list it in gaps_identified.
- Keep wording truthful and defensible.

Job Title: ${input.job.job_title}
Company: ${input.job.company_name}
Description: ${input.job.job_description || 'Not available'}

Profile:
Name: ${input.profile.full_name || 'Not specified'}
Current Title: ${input.profile.current_title || 'Not specified'}

Resume:
${input.resume.resume_text}

Return a JSON object with:
- tailored_resume_text (modified resume)
- highlighted_skills (array of skills to emphasize)
- matched_experience (array of relevant experience descriptions)
- gaps_identified (array of areas missing or weak based on the resume)
- honesty_notes (brief notes explaining any constraints or avoided claims)`;
}

function buildCoverLetterPrompt(input: GenerateMaterialsInput): string {
    return `You are a professional cover letter writer. Write a compelling cover letter.

Job Title: ${input.job.job_title}
Company: ${input.job.company_name}
Location: ${input.job.location || 'Not specified'}
Description: ${input.job.job_description || 'Not available'}

Applicant:
Name: ${input.profile.full_name || 'Not specified'}
Current Title: ${input.profile.current_title || 'Not specified'}
Current Company: ${input.profile.current_company || 'Not specified'}
Location: ${input.profile.location || 'Not specified'}

Write a professional cover letter (300-500 words) that highlights relevant qualifications and enthusiasm for the role.`;
}

function buildApplicationMaterialsPrompt(input: GenerateMaterialsInput): string {
    return `You are an application materials AI. Generate all materials needed.

Job Title: ${input.job.job_title}
Company: ${input.job.company_name}
Description: ${input.job.job_description || 'Not available'}

Applicant:
Name: ${input.profile.full_name || 'Not specified'}
Current Title: ${input.profile.current_title || 'Not specified'}
Current Company: ${input.profile.current_company || 'Not specified'}
Location: ${input.profile.location || 'Not specified'}
LinkedIn: ${input.profile.linkedin_url || 'Not provided'}
GitHub: ${input.profile.github_url || 'Not provided'}
Portfolio: ${input.profile.portfolio_url || 'Not provided'}

Return a JSON object with:
- cover_letter (professional cover letter text)
- resume_version (suggested resume modifications)
- portfolio_url (from profile or null)
- linkedin_url (from profile or null)
- github_url (from profile or null)
- other_links (array of relevant links)
- additional_notes (any extra suggestions)`;
}

function parseJSONResponse<T>(content: string): T {
    if (!content || typeof content !== 'string' || content.trim() === '') {
        throw new Error('Invalid response: content is empty or not a string');
    }
    const trimmed = content.trim();
    const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
        try {
            return JSON.parse(jsonMatch[0]) as T;
        } catch {
            throw new Error('Failed to parse JSON from response');
        }
    }
    throw new Error('Failed to extract JSON object from response');
}

export function createMinimaxProvider(config: MinimaxConfig): AIProvider {
    return {
        scoreJob: async (input: ScoreJobInput): Promise<JobScore> => {
            const prompt = buildScoreJobPrompt(input);
            const response = await callMinimaxAPI(config, prompt);
            return parseJSONResponse<JobScore>(response);
        },
        tailorResume: async (input: TailorResumeInput): Promise<ResumeTailoring> => {
            const prompt = buildTailorResumePrompt(input);
            const response = await callMinimaxAPI(config, prompt);
            return parseJSONResponse<ResumeTailoring>(response);
        },
        generateCoverLetter: async (input: GenerateMaterialsInput): Promise<string> => {
            const prompt = buildCoverLetterPrompt(input);
            return callMinimaxAPI(config, prompt);
        },
        generateApplicationMaterials: async (input: GenerateMaterialsInput): Promise<ApplicationMaterials> => {
            const prompt = buildApplicationMaterialsPrompt(input);
            const response = await callMinimaxAPI(config, prompt);
            return parseJSONResponse<ApplicationMaterials>(response);
        },
    };
}
