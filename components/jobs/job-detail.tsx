"use client";

import { useState } from "react";
import Link from "next/link";
import {
    Building2,
    MapPin,
    Globe,
    Briefcase,
    Clock,
    ExternalLink,
    FileText,
    Sparkles,
    Mail,
    CheckCircle,
    SkipForward,
    Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScorePanel } from "./score-panel";
import { Job, JobScore, ApplicationMaterial } from "@/types/database";

interface JobDetailProps {
    job: Job;
    score: JobScore | null;
    materials: ApplicationMaterial | null;
}

function formatDate(dateString: string | null): string {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

function capitalizeFirst(str: string | null | undefined): string {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function getRemoteLabel(remote: string | null | undefined): string {
    switch (remote) {
        case "onsite": return "On-site";
        case "hybrid": return "Hybrid";
        case "remote": return "Remote";
        case "flexible": return "Flexible";
        default: return "Not specified";
    }
}

export function JobDetail({ job, score, materials }: JobDetailProps) {
    const [scoring, setScoring] = useState(false);
    const [tailoring, setTailoring] = useState(false);
    const [coverLetter, setCoverLetter] = useState(false);
    const [applied, setApplied] = useState(false);
    const [skipping, setSkipping] = useState(false);

    const handleScoreJob = async () => {
        setScoring(true);
        // TODO: Call server action
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setScoring(false);
    };

    const handleTailorResume = async () => {
        setTailoring(true);
        // TODO: Call server action
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setTailoring(false);
    };

    const handleGenerateCoverLetter = async () => {
        setCoverLetter(true);
        // TODO: Call server action
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setCoverLetter(false);
    };

    const handleMarkApplied = async () => {
        setApplied(true);
        // TODO: Call server action
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setApplied(false);
    };

    const handleSkip = async () => {
        setSkipping(true);
        // TODO: Call server action
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setSkipping(false);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">{job.job_title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2 text-sm">
                                <Building2 className="size-4 text-muted-foreground" />
                                <span>{job.company_name}</span>
                            </div>
                            {job.location && (
                                <div className="flex items-center gap-2 text-sm">
                                    <MapPin className="size-4 text-muted-foreground" />
                                    <span>{job.location}</span>
                                </div>
                            )}
                            <Badge variant="outline">
                                {getRemoteLabel(job.remote_preference)}
                            </Badge>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Department</p>
                                <p className="text-sm font-medium">-</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Employment Type</p>
                                <p className="text-sm font-medium">-</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Posted Date</p>
                                <p className="text-sm font-medium">{formatDate(job.posted_date)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Salary Range</p>
                                <p className="text-sm font-medium">
                                    {job.salary_min && job.salary_max
                                        ? `${job.salary_currency} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`
                                        : job.salary_min
                                            ? `${job.salary_currency} ${job.salary_min.toLocaleString()} min`
                                            : job.salary_max
                                                ? `${job.salary_currency} ${job.salary_max.toLocaleString()} max`
                                                : "Not specified"}
                                </p>
                            </div>
                        </div>

                        {job.job_url && (
                            <div className="pt-4 border-t">
                                <Button variant="outline" size="sm" asChild>
                                    <a
                                        href={job.job_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink className="size-4 mr-2" />
                                        View Original Job Posting
                                    </a>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {job.job_description && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Job Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div
                                className="prose prose-sm max-w-none text-sm"
                                dangerouslySetInnerHTML={{ __html: job.job_description }}
                            />
                        </CardContent>
                    </Card>
                )}

                {materials && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="size-4" />
                                Application Materials
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {materials.cover_letter && (
                                <div>
                                    <h4 className="text-sm font-medium mb-2">Cover Letter</h4>
                                    <div
                                        className="prose prose-sm max-w-none text-sm bg-muted/50 rounded-lg p-3"
                                        dangerouslySetInnerHTML={{ __html: materials.cover_letter }}
                                    />
                                </div>
                            )}
                            {materials.portfolio_url && (
                                <div className="flex items-center gap-2">
                                    <Globe className="size-4 text-muted-foreground" />
                                    <a
                                        href={materials.portfolio_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline"
                                    >
                                        Portfolio
                                    </a>
                                </div>
                            )}
                            {materials.linkedin_url && (
                                <div className="flex items-center gap-2">
                                    <Globe className="size-4 text-muted-foreground" />
                                    <a
                                        href={materials.linkedin_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline"
                                    >
                                        LinkedIn
                                    </a>
                                </div>
                            )}
                            {materials.github_url && (
                                <div className="flex items-center gap-2">
                                    <Globe className="size-4 text-muted-foreground" />
                                    <a
                                        href={materials.github_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline"
                                    >
                                        GitHub
                                    </a>
                                </div>
                            )}
                            {materials.other_links && materials.other_links.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium">Other Links</h4>
                                    {materials.other_links.map((link, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <Globe className="size-4 text-muted-foreground" />
                                            <a
                                                href={link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-sm text-primary hover:underline"
                                            >
                                                {link}
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>

            <div className="space-y-6">
                <ScorePanel
                    score={score}
                    matchReasons={[]}
                    missingSkills={[]}
                    riskFlags={[]}
                    resumeAngle={score?.summary || undefined}
                />

                <Card>
                    <CardHeader>
                        <CardTitle>Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        <Button
                            className="w-full"
                            variant="outline"
                            onClick={handleScoreJob}
                            disabled={scoring}
                        >
                            {scoring ? (
                                <>
                                    <Loader2 className="size-4 mr-2 animate-spin" />
                                    Scoring...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="size-4 mr-2" />
                                    Score Job
                                </>
                            )}
                        </Button>

                        <Button
                            className="w-full"
                            variant="outline"
                            onClick={handleTailorResume}
                            disabled={tailoring}
                        >
                            {tailoring ? (
                                <>
                                    <Loader2 className="size-4 mr-2 animate-spin" />
                                    Tailoring...
                                </>
                            ) : (
                                <>
                                    <FileText className="size-4 mr-2" />
                                    Tailor Resume
                                </>
                            )}
                        </Button>

                        <Button
                            className="w-full"
                            variant="outline"
                            onClick={handleGenerateCoverLetter}
                            disabled={coverLetter}
                        >
                            {coverLetter ? (
                                <>
                                    <Loader2 className="size-4 mr-2 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Mail className="size-4 mr-2" />
                                    Generate Cover Letter
                                </>
                            )}
                        </Button>

                        <div className="pt-3 border-t space-y-3">
                            <Button
                                className="w-full"
                                onClick={handleMarkApplied}
                                disabled={applied}
                            >
                                {applied ? (
                                    <>
                                        <Loader2 className="size-4 mr-2 animate-spin" />
                                        Marking...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="size-4 mr-2" />
                                        Mark as Applied
                                    </>
                                )}
                            </Button>

                            <Button
                                className="w-full"
                                variant="outline"
                                onClick={handleSkip}
                                disabled={skipping}
                            >
                                {skipping ? (
                                    <>
                                        <Loader2 className="size-4 mr-2 animate-spin" />
                                        Skipping...
                                    </>
                                ) : (
                                    <>
                                        <SkipForward className="size-4 mr-2" />
                                        Skip
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}