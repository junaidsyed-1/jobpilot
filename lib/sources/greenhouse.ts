export interface GreenhouseJob {
    id: number;
    title: string;
    location: { name: string } | null;
    content: string | null;
    departments: { name: string }[] | null;
    offices: { name: string }[] | null;
    employment_type: string | null;
    absolute_url: string;
    updated_at: string;
}

export interface GreenhouseResponse {
    jobs: GreenhouseJob[];
    meta: { total: number };
}

export interface GreenhouseConfig {
    token: string;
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

export async function fetchGreenhouseJobs(config: GreenhouseConfig): Promise<NormalizedJob[]> {
    const { token } = config;
    const url = `https://boards-api.greenhouse.io/v1/boards/${token}/jobs?content=true`;

    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        next: { revalidate: 0 },
    });

    if (!response.ok) {
        throw new Error(`Greenhouse API error: ${response.status} ${response.statusText}`);
    }

    const data: GreenhouseResponse = await response.json();

    return data.jobs.map((job) => ({
        source_job_id: `greenhouse_${job.id}`,
        company: token,
        title: job.title,
        location: job.location?.name ?? null,
        description: job.content ?? null,
        job_url: job.absolute_url,
        department: job.departments?.[0]?.name ?? null,
        employment_type: job.employment_type ?? null,
    }));
}