'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Briefcase, Loader2 } from 'lucide-react';
import type { JobInsert } from '@/types/payloads';

interface AddJobFormProps {
    onSuccess?: () => void;
}

export function AddJobForm({ onSuccess }: AddJobFormProps) {
    const { toast } = useToast();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState({
        job_title: '',
        company_name: '',
        job_url: '',
        location: '',
        description: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.job_title.trim() || !formData.company_name.trim() || !formData.job_url.trim()) {
            toast({
                title: 'Validation Error',
                description: 'Job title, company name, and job URL are required',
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
                    description: 'You must be logged in to add jobs',
                    variant: 'destructive',
                });
                setIsLoading(false);
                return;
            }

            const insertData: JobInsert = {
                user_id: user.id,
                job_title: formData.job_title,
                company_name: formData.company_name,
                job_url: formData.job_url,
                location: formData.location || null,
                job_description: formData.description || null,
                source_id: null,
                remote_preference: 'flexible',
                job_status: 'active',
                salary_min: null,
                salary_max: null,
                salary_currency: 'USD',
                company_logo: null,
                company_website: null,
                posted_date: null,
            };

            const { error } = await supabase.from('jobs').insert(insertData);

            if (error) {
                throw error;
            }

            toast({
                title: 'Success',
                description: 'Job added successfully',
            });

            setFormData({
                job_title: '',
                company_name: '',
                job_url: '',
                location: '',
                description: '',
            });
            setIsOpen(false);
            router.refresh();
            onSuccess?.();
        } catch (err: unknown) {
            toast({
                title: 'Error',
                description: err instanceof Error ? err.message : 'Failed to add job',
                variant: 'destructive',
            });
        }

        setIsLoading(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger
                render={
                    <Button>
                        <Plus className="size-4 mr-2" />
                        Add Job
                    </Button>
                }
            />
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Add New Job</DialogTitle>
                    <DialogDescription>
                        Manually add a job opportunity to your tracking list.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="job_title">Job Title *</Label>
                        <Input
                            id="job_title"
                            placeholder="e.g., Senior Software Engineer"
                            value={formData.job_title}
                            onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="company_name">Company Name *</Label>
                        <Input
                            id="company_name"
                            placeholder="e.g., Acme Corp"
                            value={formData.company_name}
                            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="job_url">Job URL *</Label>
                        <Input
                            id="job_url"
                            type="url"
                            placeholder="https://..."
                            value={formData.job_url}
                            onChange={(e) => setFormData({ ...formData, job_url: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                            id="location"
                            placeholder="e.g., San Francisco, CA or Remote"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Job Description</Label>
                        <Textarea
                            id="description"
                            placeholder="Paste the job description here..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={6}
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="size-4 mr-2 animate-spin" />
                                    Adding...
                                </>
                            ) : (
                                <>
                                    <Briefcase className="size-4 mr-2" />
                                    Add Job
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
