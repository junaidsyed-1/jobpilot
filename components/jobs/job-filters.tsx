"use client";

import { useState, useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { JobFilters } from '@/types/jobs';

interface JobFiltersProps {
    initialFilters?: JobFilters;
}

const STATUS_OPTIONS = [
    { value: 'all', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'scored', label: 'Scored' },
    { value: 'resume_tailored', label: 'Resume Tailored' },
    { value: 'ready_for_manual_apply', label: 'Ready to Apply' },
    { value: 'applied', label: 'Applied' },
    { value: 'interviewing', label: 'Interviewing' },
    { value: 'offer', label: 'Offer' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'archived', label: 'Archived' },
];

const SOURCE_OPTIONS = [
    { value: 'all', label: 'All Sources' },
    { value: 'greenhouse', label: 'Greenhouse' },
    { value: 'lever', label: 'Lever' },
    { value: 'manual', label: 'Manual' },
];

const SCORE_OPTIONS = [
    { value: 'any', label: 'Any Score' },
    { value: '80', label: '80+' },
    { value: '60', label: '60+' },
    { value: '40', label: '40+' },
];

export function JobFilters({ initialFilters }: JobFiltersProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const currentPath = pathname || '/jobs';
    const [filters, setFilters] = useState<JobFilters>(initialFilters || {
        search: '',
        status: 'all',
        source: 'all',
        minScore: 'any',
    });

    const handleFilterChange = useCallback((key: keyof JobFilters, value: string | null) => {
        const newFilters = { ...filters, [key]: value || 'all' };
        setFilters(newFilters);

        const params = new URLSearchParams(searchParams?.toString() || '');
        Object.entries(newFilters).forEach(([filterKey, filterValue]) => {
            if (!filterValue || filterValue === 'all' || filterValue === 'any') {
                params.delete(filterKey);
            } else {
                params.set(filterKey, filterValue);
            }
        });

        const query = params.toString();
        router.push(query ? `${currentPath}?${query}` : currentPath);
    }, [currentPath, filters, router, searchParams]);

    return (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
            <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Search jobs..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="pl-9"
                />
            </div>

            <Select value={filters.status} onValueChange={(v) => handleFilterChange('status', v)}>
                <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                    {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select value={filters.source} onValueChange={(v) => handleFilterChange('source', v)}>
                <SelectTrigger className="w-36">
                    <SelectValue placeholder="Source" />
                </SelectTrigger>
                <SelectContent>
                    {SOURCE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select value={filters.minScore} onValueChange={(v) => handleFilterChange('minScore', v)}>
                <SelectTrigger className="w-28">
                    <SelectValue placeholder="Min Score" />
                </SelectTrigger>
                <SelectContent>
                    {SCORE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
