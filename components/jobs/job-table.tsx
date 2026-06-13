"use client";

import Link from 'next/link';
import { ExternalLink, ChevronRight } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <div className="bg-muted rounded-full p-4 mb-4">
                    <svg
                        className="size-8 text-muted-foreground"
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
                    Try adjusting your filters or add new jobs to your collection.
                </p>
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
                                    {getSourceLabel(job.job_source_id)}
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
                                    <Button variant="ghost" size="icon" className="size-8" asChild>
                                        <a
                                            href={job.job_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <ExternalLink className="size-4" />
                                        </a>
                                    </Button>
                                    <Button variant="ghost" size="icon" className="size-8" asChild>
                                        <Link href={`/jobs/${job.id}`}>
                                            <ChevronRight className="size-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}