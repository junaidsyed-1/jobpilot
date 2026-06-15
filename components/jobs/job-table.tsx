"use client";

import Link from 'next/link';
import { ExternalLink, ChevronRight, FileText, Link2 } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { AddJobForm } from '@/components/jobs/add-job-form';
import { JobWithScore, JOB_STATUS_LABELS, JOB_STATUS_COLORS } from '@/types/jobs';

interface JobTableProps {
    jobs: JobWithScore[];
}

function getScoreVariant(score: number | null | undefined): 'default' | 'secondary' | 'outline' {
    if (score === null || score === undefined) return 'outline';
    if (score >= 80) return 'default';
    if (score >= 60) return 'secondary';
    return 'outline';
}

function getScoreColor(score: number | null | undefined): string {
    if (score === null || score === undefined) return 'text-muted-foreground';
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-amber-600 dark:text-amber-400';
    return 'text-muted-foreground';
}

function formatDate(dateString: string | null): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function capitalizeFirst(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function getSourceLabel(source: string | null): string {
    if (!source) return 'Manual';
    return capitalizeFirst(source);
}

export function JobTable({ jobs }: JobTableProps) {
    if (jobs.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/40 px-4 py-16 text-center">
                <div className="mb-4 rounded-full bg-muted p-4">
                    <svg
                        className="h-8 w-8 text-muted-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">No jobs found</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                    Add a role manually, connect a Greenhouse or Lever source, or add your resume so jobs can be scored and tailored.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <AddJobForm />
                    <Link href="/settings/sources" className={buttonVariants({ variant: 'outline' })}>
                        <Link2 className="h-4 w-4" />
                        Configure Sources
                    </Link>
                    <Link href="/settings/resume" className={buttonVariants({ variant: 'outline' })}>
                        <FileText className="h-4 w-4" />
                        Add Resume
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="border border-border rounded-lg overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Company</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Discovered</TableHead>
                        <TableHead className="w-12"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {jobs.map((job) => (
                        <TableRow key={job.id}>
                            <TableCell className="font-medium">{job.company_name}</TableCell>
                            <TableCell>{job.job_title}</TableCell>
                            <TableCell className="text-muted-foreground">
                                {job.location || '-'}
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline">
                                    {getSourceLabel(job.source_id)}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant={getScoreVariant(job.job_score)} className={getScoreColor(job.job_score)}>
                                    {job.job_score !== null && job.job_score !== undefined
                                        ? job.job_score
                                        : '-'}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant={JOB_STATUS_COLORS[job.job_status] || 'outline'}>
                                    {JOB_STATUS_LABELS[job.job_status] || job.job_status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                                {formatDate(job.scraped_at)}
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-1">
                                    <a
                                        href={job.job_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8' })}
                                    >
                                        <ExternalLink className="size-4" />
                                    </a>
                                    <Link
                                        href={`/jobs/${job.id}`}
                                        className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8' })}
                                    >
                                        <ChevronRight className="size-4" />
                                    </Link>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
