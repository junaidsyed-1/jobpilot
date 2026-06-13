'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Application, Job, ApplicationEvent } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Timeline } from '@/components/applications/timeline';
import { cn } from '@/lib/utils';
import { Briefcase, Calendar, ExternalLink, MapPin, Clock } from 'lucide-react';

interface ApplicationWithJob extends Application {
    jobs: Job;
}

interface ApplicationsListProps {
    applications: ApplicationWithJob[];
    eventsByApplication: Record<string, ApplicationEvent[]>;
    statusFilter: string;
    statusOptions: { value: string; label: string }[];
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost'> = {
    wishlist: 'secondary',
    applied: 'default',
    screening: 'secondary',
    interview: 'outline',
    offer: 'default',
    rejected: 'destructive',
    withdrawn: 'ghost',
    accepted: 'default',
    declined: 'destructive',
};

function formatDate(dateString: string | null): string {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function ApplicationsList({
    applications,
    eventsByApplication,
    statusFilter,
    statusOptions,
}: ApplicationsListProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const handleStatusChange = (status: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (status === 'all') {
            params.delete('status');
        } else {
            params.set('status', status);
        }
        router.push(`/applications?${params.toString()}`);
    };

    if (applications.length === 0 && statusFilter === 'all') {
        return (
            <Card>
                <CardContent className="flex flex-col items-center justify-center py-12 px-4 text-center">
                    <div className="bg-muted rounded-full p-4 mb-4">
                        <Briefcase className="size-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                        No applications yet
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-sm">
                        Start tracking your job applications by adding your first one using the form on the right.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
                {statusOptions.map((option) => (
                    <Button
                        key={option.value}
                        variant={statusFilter === option.value ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleStatusChange(option.value)}
                    >
                        {option.label}
                    </Button>
                ))}
            </div>

            {applications.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12 px-4 text-center">
                        <div className="bg-muted rounded-full p-4 mb-4">
                            <Clock className="size-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-1">
                            No {statusFilter !== 'all' ? statusFilter : ''} applications
                        </h3>
                        <p className="text-sm text-muted-foreground max-w-sm">
                            No applications match this filter. Try selecting a different status.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {applications.map((application) => {
                        const isExpanded = expandedId === application.id;
                        const events = eventsByApplication[application.id] || [];

                        return (
                            <Card key={application.id}>
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Link
                                                    href={`/jobs/${application.job_id}`}
                                                    className="font-semibold text-foreground hover:text-primary truncate"
                                                >
                                                    {application.jobs?.company_name || 'Unknown Company'}
                                                </Link>
                                                <Badge variant={STATUS_VARIANTS[application.status] || 'outline'}>
                                                    {application.status.replace('_', ' ')}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {application.jobs?.job_title || 'Unknown Position'}
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            asChild
                                        >
                                            <Link href={`/jobs/${application.job_id}`}>
                                                <ExternalLink className="size-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="size-4" />
                                            <span>Applied: {formatDate(application.applied_date)}</span>
                                        </div>
                                        {application.jobs?.location && (
                                            <div className="flex items-center gap-1">
                                                <MapPin className="size-4" />
                                                <span>{application.jobs.location}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setExpandedId(isExpanded ? null : application.id)}
                                        >
                                            {isExpanded ? 'Hide Timeline' : 'Show Timeline'}
                                        </Button>
                                        {events.length > 0 && (
                                            <span className="text-xs text-muted-foreground">
                                                {events.length} event{events.length !== 1 ? 's' : ''}
                                            </span>
                                        )}
                                    </div>

                                    {isExpanded && (
                                        <div className="pt-3 border-t">
                                            <Timeline events={events} />
                                        </div>
                                    )}

                                    {application.notes && !isExpanded && (
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            {application.notes}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}