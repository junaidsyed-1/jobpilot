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

    const { data: allEvents } = await supabase
        .from('application_events')
        .select('*')
        .in(
            'application_id',
            (applications || []).map((a: Application) => a.id)
        )
        .order('event_date', { ascending: false });

    const eventsByApplication = (allEvents || []).reduce((acc, event) => {
        if (!acc[event.application_id]) {
            acc[event.application_id] = [];
        }
        acc[event.application_id].push(event as ApplicationEvent);
        return acc;
    }, {} as Record<string, ApplicationEvent[]>);

    const statusOptions = [
        { value: 'all', label: 'All' },
        { value: 'applied', label: 'Applied' },
        { value: 'screening', label: 'Screening' },
        { value: 'interview', label: 'Interview' },
        { value: 'offer', label: 'Offer' },
        { value: 'rejected', label: 'Rejected' },
        { value: 'withdrawn', label: 'Withdrawn' },
        { value: 'accepted', label: 'Accepted' },
        { value: 'declined', label: 'Declined' },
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