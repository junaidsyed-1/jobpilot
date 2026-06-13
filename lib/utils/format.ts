import type { ApplicationPriority, ApplicationStatus } from '@/types/database';

export function formatDate(date: string | Date | null): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export function formatRelativeTime(date: string | Date | null): string {
    if (!date) return '-';
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);

    if (diffSecs < 60) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffWeeks < 4) return `${diffWeeks}w ago`;
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    return formatDate(date);
}

export function getScoreColor(score: number | null): string {
    if (score === null) return 'text-muted-foreground';
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    if (score >= 40) return 'text-orange-600 dark:text-orange-400';
    return 'text-red-600 dark:text-red-400';
}

export function getPriorityLabel(priority: ApplicationPriority): string {
    const labels: Record<ApplicationPriority, string> = {
        low: 'Low',
        medium: 'Medium',
        high: 'High',
        critical: 'Critical',
    };
    return labels[priority];
}

export function getStatusLabel(status: ApplicationStatus): string {
    const labels: Record<ApplicationStatus, string> = {
        wishlist: 'Wishlist',
        applied: 'Applied',
        screening: 'Screening',
        interview: 'Interview',
        offer: 'Offer',
        rejected: 'Rejected',
        withdrawn: 'Withdrawn',
        accepted: 'Accepted',
        declined: 'Declined',
    };
    return labels[status];
}