export interface LeverCategory {
    text: string;
    id: string;
}

export interface LeverPosting {
    id: string;
    text: string;
    categories: {
        role: LeverCategory | null;
        team: LeverCategory | null;
        location: LeverCategory | null;
        department: LeverCategory | null;
        level: LeverCategory | null;
    };
    description: string | null;
    description_plain: string | null;
    lists: { text: string; value: string }[] | null;
    additional: string | null;
    apply_url: string;
    hosted_url: string | null;
    absolute_url: string;
    level: string | null;
    commitment: string | null;
}

export interface LeverConfig {
    board: string;
}

export interface NormalizedJob {
    source_job_id: string;
    company: string;
    title: string;
    location: string | null;
    description: string | null;
    job_url: string;
    department: string | null;
    employment_type: string | null;
}

export async function fetchLeverJobs(config: LeverConfig): Promise<NormalizedJob[]> {
    const { board } = config;
    const url = `https://api.lever.co/v0/postings/${board}?mode=json`;

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        next: { revalidate: 0 },
    });

    if (!response.ok) {
        throw new Error(`Lever API error: ${response.status} ${response.statusText}`);
    }

    const data: LeverPosting[] = await response.json();

    return data.map((job) => ({
        source_job_id: `lever_${job.id}`,
        company: board,
        title: job.text,
        location: job.categories.location?.text ?? job.categories.team?.text ?? null,
        description: job.description ?? job.description_plain ?? null,
        job_url: job.absolute_url || job.hosted_url || job.apply_url,
        department: job.categories.department?.text ?? null,
        employment_type: job.commitment ?? null,
    }));
}