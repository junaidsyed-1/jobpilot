"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScorePanel } from "./score-panel";
import { Job, JobScore, ApplicationMaterial, TailoredResume } from "@/types/database";
import { useToast } from "@/hooks/use-toast";
import { scoreJob } from "@/app/actions/score-job";
import { tailorResume } from "@/app/actions/tailor-resume";
import { generateMaterials } from "@/app/actions/generate-materials";
import { markJobApplied, skipJob } from "@/app/actions/job-actions";

interface JobDetailProps {
    job: Job;
    score: JobScore | null;
    materials: ApplicationMaterial | null;
    tailoredResume: TailoredResume | null;
    onRefresh: () => Promise<void>;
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

export function JobDetail({ job, score, materials, tailoredResume, onRefresh }: JobDetailProps) {
    const router = useRouter();
    const { toast } = useToast();
    const [scoring, setScoring] = useState(false);
    const [tailoring, setTailoring] = useState(false);
    const [coverLetter, setCoverLetter] = useState(false);
    const [applied, setApplied] = useState(false);
    const [skipping, setSkipping] = useState(false);

    const handleScoreJob = async () => {
        setScoring(true);
        try {
            const result = await scoreJob(job.id);
            if (!result.success) throw new Error(result.error || "Failed to score job");
            toast({ title: "Job scored", description: "Match score has been updated." });
            await onRefresh();
            router.refresh();
        } catch (error) {
            toast({
                title: "Scoring failed",
                description: error instanceof Error ? error.message : "Failed to score job",
                variant: "destructive",
            });
        } finally {
            setScoring(false);
        }
    };

    const handleTailorResume = async () => {
        setTailoring(true);
        try {
            const result = await tailorResume(job.id);
            if (!result.success) throw new Error(result.error || "Failed to tailor resume");
            toast({ title: "Resume tailored", description: "An honest job-specific resume preview is ready." });
            await onRefresh();
            router.refresh();
        } catch (error) {
            toast({
                title: "Tailoring failed",
                description: error instanceof Error ? error.message : "Failed to tailor resume",
                variant: "destructive",
            });
        } finally {
            setTailoring(false);
        }
    };

    const handleGenerateCoverLetter = async () => {
        setCoverLetter(true);
        try {
            const result = await generateMaterials(job.id);
            if (!result.success) throw new Error(result.error || "Failed to generate materials");
            toast({ title: "Materials generated", description: "Cover letter and application links are ready." });
            await onRefresh();
            router.refresh();
        } catch (error) {
            toast({
                title: "Generation failed",
                description: error instanceof Error ? error.message : "Failed to generate materials",
                variant: "destructive",
            });
        } finally {
            setCoverLetter(false);
        }
    };

    const handleMarkApplied = async () => {
        setApplied(true);
        try {
            const result = await markJobApplied(job.id);
            if (!result.success) throw new Error(result.error || "Failed to mark applied");
            toast({ title: "Marked as applied", description: "Application tracker has been updated." });
            await onRefresh();
            router.refresh();
        } catch (error) {
            toast({
                title: "Update failed",
                description: error instanceof Error ? error.message : "Failed to mark applied",
                variant: "destructive",
            });
        } finally {
            setApplied(false);
        }
    };

    const handleSkip = async () => {
        setSkipping(true);
        try {
            const result = await skipJob(job.id);
            if (!result.success) throw new Error(result.error || "Failed to archive job");
            toast({ title: "Job archived", description: "This job has been moved out of your active list." });
            await onRefresh();
            router.refresh();
        } catch (error) {
            toast({
                title: "Archive failed",
                description: error instanceof Error ? error.message : "Failed to archive job",
                variant: "destructive",
            });
        } finally {
            setSkipping(false);
        }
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
                                <a
                                    href={job.job_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={buttonVariants({ variant: "outline", size: "sm" })}
                                >
                                    <ExternalLink className="size-4 mr-2" />
                                    View Original Job Posting
                                </a>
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
                            <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm">
                                {job.job_description}
                            </div>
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
                                    <div className="prose prose-sm max-w-none whitespace-pre-wrap text-sm bg-muted/50 rounded-lg p-3">
                                        {materials.cover_letter}
                                    </div>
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

                {tailoredResume && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="size-4" />
                                Tailored Resume Preview
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="rounded-lg border border-border bg-muted/40 p-4 whitespace-pre-wrap text-sm leading-6">
                                {tailoredResume.tailored_resume_text}
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium">Highlighted Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {tailoredResume.highlighted_skills.length > 0 ? (
                                            tailoredResume.highlighted_skills.map((skill) => (
                                                <Badge key={skill} variant="secondary">{skill}</Badge>
                                            ))
                                        ) : (
                                            <p className="text-sm text-muted-foreground">None listed.</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium">Matched Experience</h4>
                                    {tailoredResume.matched_experience.length > 0 ? (
                                        <ul className="space-y-1 text-sm text-muted-foreground">
                                            {tailoredResume.matched_experience.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">None listed.</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium">Gaps</h4>
                                    {tailoredResume.gaps_identified.length > 0 ? (
                                        <ul className="space-y-1 text-sm text-muted-foreground">
                                            {tailoredResume.gaps_identified.map((gap) => (
                                                <li key={gap}>{gap}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No gaps identified.</p>
                                    )}
                                </div>
                            </div>

                            {tailoredResume.honesty_notes && (
                                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-100">
                                    <span className="font-medium">Honesty notes: </span>
                                    {tailoredResume.honesty_notes}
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
