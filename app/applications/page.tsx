import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ApplicationsList } from '@/components/applications/applications-list';
import { ApplicationForm } from '@/components/applications/application-form';
import { Application, Job, ApplicationEvent } from '@/types/database';

interface ApplicationWithJob extends Application {
    jobs: Job;
}

export default async function ApplicationsPage({
    searchParams,
}: {
    searchParams: Promise<{ status?: string }>;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { redirect('/login'); }

    const params = await searchParams;
    const statusFilter = params.status || 'all';

    const { data: applications, error } = await supabase
        .from('applications')
        .select(`
            *,
            jobs (*)
        `)
        .eq('user_id', user.id)
        .order('applied_date', { ascending: false });

    if (error) {
        console.error('Error fetching applications:', error);
    }

    let filteredApplications = (applications || []) as ApplicationWithJob[];

    if (statusFilter && statusFilter !== 'all') {
        filteredApplications = filteredApplications.filter(
            (app) => app.status === statusFilter
        );
    }

    const applicationIds = filteredApplications.map((application) => application.id);
    const { data: allEvents } = applicationIds.length > 0
        ? await supabase
            .from('application_events')
            .select('*')
            .in('application_id', applicationIds)
            .order('event_date', { ascending: false })
        : { data: [] };

    const eventsByApplication = (allEvents || []).reduce((acc, event) => {
        const appId = (event as ApplicationEvent).application_id;
        if (!acc[appId]) {
            acc[appId] = [];
        }
        acc[appId].push(event as ApplicationEvent);
        return acc;
    }, {} as Record<string, ApplicationEvent[]>);

    const statusOptions = [
        { value: 'all', label: 'All' },
        { value: 'saved', label: 'Saved' },
        { value: 'ready_for_manual_apply', label: 'Ready' },
        { value: 'applied', label: 'Applied' },
        { value: 'interviewing', label: 'Interviewing' },
        { value: 'offer', label: 'Offer' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'archived', label: 'Archived' },
    ];

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Applications</h1>
                <p className="text-sm text-muted-foreground">
                    Track and manage your job applications
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                    <ApplicationsList
                        applications={filteredApplications}
                        eventsByApplication={eventsByApplication}
                        statusFilter={statusFilter}
                        statusOptions={statusOptions}
                    />
                </div>
                <div className="space-y-4">
                    <ApplicationForm />
                </div>
            </div>
        </div>
    );
}
