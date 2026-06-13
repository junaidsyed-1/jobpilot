"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { JobDetail } from "@/components/jobs/job-detail";
import { Job, JobScore, ApplicationMaterial } from "@/types/database";

export default function JobDetailPage() {
    const params = useParams();
    const router = useRouter();
    const jobId = params.id as string;

    const [job, setJob] = useState<Job | null>(null);
    const [score, setScore] = useState<JobScore | null>(null);
    const [materials, setMaterials] = useState<ApplicationMaterial | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchJobData() {
            if (!jobId) return;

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

            try {
                const { data: scoreData } = await supabase
                    .from("job_scores")
                    .select("*")
                    .eq("job_id", jobId)
                    .eq("user_id", user.id)
                    .single();

                if (scoreData) {
                    setScore(scoreData);
                }
            } catch (err) {
                console.error("Failed to fetch job score:", err);
                setError("Failed to load job score");
            }

            try {
                const { data: materialsData } = await supabase
                    .from("application_materials")
                    .select("*")
                    .eq("application_id", jobId)
                    .single();

                if (materialsData) {
                    setMaterials(materialsData);
                }
            } catch (err) {
                console.error("Failed to fetch application materials:", err);
                setError("Failed to load application materials");
            }

            setLoading(false);
        }

        fetchJobData();
    }, [jobId, router]);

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
                <Button variant="ghost" size="sm" asChild>
                    <Link href="/jobs">
                        <ArrowLeft className="size-4 mr-2" />
                        Back to Jobs
                    </Link>
                </Button>
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                    <h3 className="text-lg font-semibold text-foreground mb-1">Job not found</h3>
                    <p className="text-sm text-muted-foreground">
                        The job you're looking for doesn't exist or has been removed.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <Button variant="ghost" size="sm" asChild>
                <Link href="/jobs">
                    <ArrowLeft className="size-4 mr-2" />
                    Back to Jobs
                </Link>
            </Button>

            <JobDetail job={job} score={score} materials={materials} />
        </div>
    );
}