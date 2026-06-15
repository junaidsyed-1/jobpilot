"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { JobDetail } from "@/components/jobs/job-detail";
import { Job, JobScore, ApplicationMaterial, TailoredResume } from "@/types/database";

export default function JobDetailPage() {
    const params = useParams();
    const router = useRouter();
    const rawJobId = params?.id;
    const jobId = Array.isArray(rawJobId) ? rawJobId[0] : rawJobId;

    const [job, setJob] = useState<Job | null>(null);
    const [score, setScore] = useState<JobScore | null>(null);
    const [materials, setMaterials] = useState<ApplicationMaterial | null>(null);
    const [tailoredResume, setTailoredResume] = useState<TailoredResume | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchJobData = useCallback(async (showLoading = true) => {
            if (!jobId) {
                setError("Job not found");
                setLoading(false);
                return;
            }
            if (showLoading) setLoading(true);
            setError(null);

            const supabase = createClient();

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login");
                return;
            }

            const { data: jobData, error: jobError } = await supabase
                .from("jobs")
                .select("*")
                .eq("id", jobId)
                .eq("user_id", user.id)
                .single();

            if (jobError || !jobData) {
                setError("Job not found");
                setLoading(false);
                return;
            }

            setJob(jobData);
            setScore(null);
            setMaterials(null);
            setTailoredResume(null);

            try {
                const { data: scoreData } = await supabase
                    .from("job_scores")
                    .select("*")
                    .eq("job_id", jobId)
                    .eq("user_id", user.id)
                    .maybeSingle();

                if (scoreData) {
                    setScore(scoreData);
                }
            } catch (err) {
                console.error("Failed to fetch job score:", err);
            }

            try {
                const { data: applicationData } = await supabase
                    .from("applications")
                    .select("id")
                    .eq("job_id", jobId)
                    .eq("user_id", user.id)
                    .maybeSingle();

                if (applicationData?.id) {
                    const { data: materialsData } = await supabase
                        .from("application_materials")
                        .select("*")
                        .eq("application_id", applicationData.id)
                        .maybeSingle();

                    if (materialsData) {
                        setMaterials(materialsData);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch application materials:", err);
            }

            try {
                const { data: tailoredResumeData } = await supabase
                    .from("tailored_resumes")
                    .select("*")
                    .eq("job_id", jobId)
                    .eq("user_id", user.id)
                    .maybeSingle();

                if (tailoredResumeData) {
                    setTailoredResume(tailoredResumeData);
                }
            } catch (err) {
                console.error("Failed to fetch tailored resume:", err);
            }

            setLoading(false);
    }, [jobId, router]);

    useEffect(() => {
        fetchJobData();
    }, [fetchJobData]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="size-8 animate-spin text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Loading job details...</p>
                </div>
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="p-6 space-y-6">
                <Link href="/jobs">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="size-4 mr-2" />
                        Back to Jobs
                    </Button>
                </Link>
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                    <h3 className="text-lg font-semibold text-foreground mb-1">Job not found</h3>
                    <p className="text-sm text-muted-foreground">
                        The job you&apos;re looking for doesn&apos;t exist or has been removed.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <Link href="/jobs">
                <Button variant="ghost" size="sm">
                    <ArrowLeft className="size-4 mr-2" />
                    Back to Jobs
                </Button>
            </Link>

            <JobDetail
                job={job}
                score={score}
                materials={materials}
                tailoredResume={tailoredResume}
                onRefresh={() => fetchJobData(false)}
            />
        </div>
    );
}
