'use client';

import { ApplicationEvent, EventType } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Clock, FileText, Mail, Calendar, CheckCircle, XCircle, AlertCircle, Upload } from 'lucide-react';

interface TimelineProps {
    events: ApplicationEvent[];
}

const EVENT_TYPE_CONFIG: Record<EventType, { label: string; icon: typeof Clock; color: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link' }> = {
    status_change: { label: 'Status Change', icon: Clock, color: 'text-blue-600 dark:text-blue-400', variant: 'default' },
    interview_scheduled: { label: 'Interview Scheduled', icon: Calendar, color: 'text-purple-600 dark:text-purple-400', variant: 'secondary' },
    interview_completed: { label: 'Interview Completed', icon: CheckCircle, color: 'text-green-600 dark:text-green-400', variant: 'default' },
    note_added: { label: 'Note Added', icon: FileText, color: 'text-gray-600 dark:text-gray-400', variant: 'outline' },
    email_sent: { label: 'Email Sent', icon: Mail, color: 'text-cyan-600 dark:text-cyan-400', variant: 'default' },
    document_uploaded: { label: 'Document Uploaded', icon: Upload, color: 'text-orange-600 dark:text-orange-400', variant: 'secondary' },
    offer_received: { label: 'Offer Received', icon: AlertCircle, color: 'text-emerald-600 dark:text-emerald-400', variant: 'default' },
    rejection_received: { label: 'Rejection Received', icon: XCircle, color: 'text-red-600 dark:text-red-400', variant: 'destructive' },
};

function formatEventDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}

export function Timeline({ events }: TimelineProps) {
    if (events.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Application Timeline</CardTitle>
                    <CardDescription>Track your application progress</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                        <div className="bg-muted rounded-full p-4 mb-4">
                            <Clock className="size-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-1">No events yet</h3>
                        <p className="text-sm text-muted-foreground max-w-sm">
                            Application events will appear here as they happen.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const sortedEvents = [...events].sort(
        (a, b) => new Date(b.event_date).getTime() - new Date(a.event_date).getTime()
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Application Timeline</CardTitle>
                <CardDescription>Track your application progress</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
                    <div className="space-y-6">
                        {sortedEvents.map((event, index) => {
                            const config = EVENT_TYPE_CONFIG[event.event_type] || EVENT_TYPE_CONFIG.note_added;
                            const Icon = config.icon;

                            return (
                                <div key={event.id} className="relative pl-10">
                                    <div
                                        className={cn(
                                            'absolute left-0 top-0 size-8 rounded-full flex items-center justify-center border-2 border-background',
                                            config.variant === 'destructive'
                                                ? 'bg-destructive/10'
                                                : config.variant === 'default'
                                                ? 'bg-primary/10'
                                                : 'bg-muted'
                                        )}
                                    >
                                        <Icon className={cn('size-4', config.color)} />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-medium text-foreground">
                                                {config.label}
                                            </span>
                                            <Badge variant={config.variant} className="text-xs">
                                                {event.event_type.replace('_', ' ')}
                                            </Badge>
                                        </div>
                                        {event.event_notes && (
                                            <p className="text-sm text-muted-foreground">
                                                {event.event_notes}
                                            </p>
                                        )}
                                        <time className="text-xs text-muted-foreground">
                                            {formatEventDate(event.event_date)}
                                        </time>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
