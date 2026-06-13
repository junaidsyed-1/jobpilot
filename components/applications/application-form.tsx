'use client';
import { useState, useEffect } from 'react';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';
import { Job } from '@/types/database';

const applicationSchema = z.object({
    job_id: z.string().min(1, 'Please select a job'),
    applied_date: z.string().min(1, 'Applied date is required'),
    notes: z.string().optional(),
});

type ApplicationInput = z.infer<typeof applicationSchema>;

interface ApplicationFormProps {
    onSuccess?: () => void;
}

export function ApplicationForm({ onSuccess }: ApplicationFormProps) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isLoadingJobs, setIsLoadingJobs] = useState(true);
    const [formData, setFormData] = useState<ApplicationInput>({
        job_id: '',
        applied_date: new Date().toISOString().split('T')[0],
        notes: '',
    });
    const [errors, setErrors] = useState<Partial<Record<keyof ApplicationInput, string>>>({});

    useEffect(() => {
        async function loadJobs() {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (!user) {
                    setIsLoadingJobs(false);
                    return;
                }

                const { data, error } = await supabase
                    .from('jobs')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });

                if (error) {
                    console.error('Error loading jobs:', error);
                } else {
                    setJobs(data || []);
                }
            } catch (err) {
                console.error('Error loading jobs:', err);
            } finally {
                setIsLoadingJobs(false);
            }
        }

        loadJobs();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        const validation = applicationSchema.safeParse(formData);
        if (!validation.success) {
            const fieldErrors: Partial<Record<keyof ApplicationInput, string>> = {};
            validation.error.errors.forEach((err) => {
                const field = err.path[0] as keyof ApplicationInput;
                fieldErrors[field] = err.message;
            });
            setErrors(fieldErrors);
            toast({
                title: 'Validation Error',
                description: 'Please check your inputs',
                variant: 'destructive',
            });
            return;
        }

        setIsLoading(true);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                toast({
                    title: 'Error',
                    description: 'You must be logged in to add applications',
                    variant: 'destructive',
                });
                setIsLoading(false);
                return;
            }

            const { error } = await supabase.from('applications').insert({
                user_id: user.id,
                job_id: formData.job_id,
                applied_date: formData.applied_date,
                notes: formData.notes || null,
                status: 'applied',
                priority: 'medium',
                salary_currency: 'USD',
                last_status_update: new Date().toISOString(),
            });

            if (error) {
                toast({
                    title: 'Error',
                    description: error.message,
                    variant: 'destructive',
                });
            } else {
                toast({
                    title: 'Success',
                    description: 'Application added successfully',
                });
                setFormData({
                    job_id: '',
                    applied_date: new Date().toISOString().split('T')[0],
                    notes: '',
                });
                onSuccess?.();
            }
        } catch (err) {
            toast({
                title: 'Error',
                description: 'Failed to add application',
                variant: 'destructive',
            });
        }

        setIsLoading(false);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Application Manually
                </CardTitle>
                <CardDescription>
                    Record an application you have submitted
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="job_id">Job *</Label>
                        <Select
                            value={formData.job_id}
                            onValueChange={(value) => setFormData({ ...formData, job_id: value })}
                        >
                            <SelectTrigger id="job_id">
                                <SelectValue placeholder={isLoadingJobs ? 'Loading jobs...' : 'Select a job'} />
                            </SelectTrigger>
                            <SelectContent>
                                {jobs.length === 0 && !isLoadingJobs ? (
                                    <div className="p-2 text-sm text-muted-foreground">
                                        No jobs available. Add jobs first.
                                    </div>
                                ) : (
                                    jobs.map((job) => (
                                        <SelectItem key={job.id} value={job.id}>
                                            {job.company_name} - {job.job_title}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                        {errors.job_id && (
                            <p className="text-sm text-destructive">{errors.job_id}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="applied_date">Applied Date *</Label>
                        <Input
                            id="applied_date"
                            type="date"
                            value={formData.applied_date}
                            onChange={(e) => setFormData({ ...formData, applied_date: e.target.value })}
                        />
                        {errors.applied_date && (
                            <p className="text-sm text-destructive">{errors.applied_date}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                            id="notes"
                            placeholder="Add any notes about this application..."
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows={4}
                        />
                        {errors.notes && (
                            <p className="text-sm text-destructive">{errors.notes}</p>
                        )}
                    </div>

                    <Button type="submit" disabled={isLoading || isLoadingJobs}>
                        {isLoading ? 'Adding...' : 'Add Application'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
