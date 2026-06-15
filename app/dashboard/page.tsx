import { createClient } from '@/lib/supabase/server';
import { MetricCard } from '@/components/dashboard/metric-card';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Briefcase, TrendingUp, CheckCircle, Clock, FileText, Link2 } from 'lucide-react';
import { AddJobForm } from '@/components/jobs/add-job-form';
import { buttonVariants } from '@/components/ui/button';
import type { Application, Job, JobScore } from '@/types/database';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }

  const [jobsResult, applicationsResult, scoresResult] = await Promise.all([
    supabase.from('jobs').select('*').eq('user_id', user.id),
    supabase.from('applications').select('*').eq('user_id', user.id),
    supabase.from('job_scores').select('*').eq('user_id', user.id),
  ]);

  const jobs = (jobsResult.data ?? []) as Job[];
  const applications = (applicationsResult.data ?? []) as Application[];
  const scores = (scoresResult.data ?? []) as JobScore[];

  const totalJobs = jobs.length;
  const highMatchJobs = scores.filter((score) => Number(score.overall_score ?? 0) >= 80).length;
  const readyToApply = jobs.filter(j => j.job_status === 'ready_for_manual_apply').length;
  const appliedThisWeek = applications.filter(a => {
    if (!a.applied_date) return false;
    const appliedDate = new Date(a.applied_date);
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    return appliedDate >= weekAgo;
  }).length;

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
          <p className="text-text-secondary">Overview of your job search</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AddJobForm />
          <Link href="/settings/resume" className={buttonVariants({ variant: 'outline' })}>
            <FileText className="h-4 w-4" />
            Add Resume
          </Link>
          <Link href="/settings/sources" className={buttonVariants({ variant: 'outline' })}>
            <Link2 className="h-4 w-4" />
            Sources
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Jobs Found" value={totalJobs} icon={Briefcase} trend="+12% from last week" />
        <MetricCard title="High Match" value={highMatchJobs} icon={TrendingUp} description="Score 80+" />
        <MetricCard title="Ready to Apply" value={readyToApply} icon={CheckCircle} description="Materials ready" />
        <MetricCard title="Applied This Week" value={appliedThisWeek} icon={Clock} description="Manual applications" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
        <div className="rounded-lg border border-border bg-background-card p-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-text-secondary">
              Start by adding your resume, then add a job manually or connect a Greenhouse/Lever source.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href="/settings/resume" className={buttonVariants({ variant: 'outline' })}>
                Add Resume
              </Link>
              <AddJobForm />
              <Link href="/settings/sources" className={buttonVariants({ variant: 'outline' })}>
                Configure Sources
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
