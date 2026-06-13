import { createClient } from '@/lib/supabase/server';
import { MetricCard } from '@/components/dashboard/metric-card';
import { redirect } from 'next/navigation';
import { Briefcase, TrendingUp, CheckCircle, Clock } from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }

  const { data: jobs } = await supabase.from('jobs').select('*').eq('user_id', user.id);
  const { data: applications } = await supabase.from('applications').select('*').eq('user_id', user.id);

  const totalJobs = jobs?.length || 0;
  const highMatchJobs = jobs?.filter(j => (j.match_score || 0) >= 80).length || 0;
  const readyToApply = jobs?.filter(j => j.status === 'ready_for_manual_apply').length || 0;
  const appliedThisWeek = applications?.filter(a => {
    if (!a.applied_at) return false;
    const appliedDate = new Date(a.applied_at);
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    return appliedDate >= weekAgo;
  }).length || 0;

  return (
    <div className="p-6">
      <div className="mb-6"><h2 className="text-2xl font-bold text-foreground">Dashboard</h2><p className="text-text-secondary">Overview of your job search</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Jobs Found" value={totalJobs} icon={Briefcase} trend="+12% from last week" />
        <MetricCard title="High Match" value={highMatchJobs} icon={TrendingUp} description="Score 80+" />
        <MetricCard title="Ready to Apply" value={readyToApply} icon={CheckCircle} description="Materials ready" />
        <MetricCard title="Applied This Week" value={appliedThisWeek} icon={Clock} description="Manual applications" />
      </div>
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
        <div className="bg-background-card border border-border rounded-lg p-6">
          <p className="text-text-secondary text-center">No recent activity. Start by adding job sources or importing jobs.</p>
        </div>
      </div>
    </div>
  );
}