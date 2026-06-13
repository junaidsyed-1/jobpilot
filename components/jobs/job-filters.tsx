"use client";

import { useState, useCallback } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { JobFilters } from '@/types/jobs';

interface JobFiltersProps {
    onFiltersChange: (filters: JobFilters) => void;
    initialFilters?: JobFilters;
}

const STATUS_OPTIONS = [
    { value: 'all', label: 'All Statuses' },
    { value: 'found', label: 'Found' },
    { value: 'scored', label: 'Scored' },
    { value: 'needs_review', label: 'Needs Review' },
    { value: 'ready_to_apply', label: 'Ready to Apply' },
    { value: 'applied', label: 'Applied' },
    { value: 'skipped', label: 'Skipped' },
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

export function JobFilters({ onFiltersChange, initialFilters }: JobFiltersProps) {
    const [filters, setFilters] = useState<JobFilters>(initialFilters || {
        search: '',
        status: 'all',
        source: 'all',
        minScore: 'any',
    });

    const handleFilterChange = useCallback((key: keyof JobFilters, value: string) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        onFiltersChange(newFilters);
    }, [filters, onFiltersChange]);

    return (
        <div className="flex flex-wrap items-center gap-3 p-4 bg-card border border-border rounded-lg">
            <div className="relative flex-1 min-w-48">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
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