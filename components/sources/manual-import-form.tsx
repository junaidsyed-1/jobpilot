'use client';
import { useState } from 'react';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';

const manualJobSchema = z.object({
  job_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  title: z.string().min(1, 'Title is required'),
  company: z.string().min(1, 'Company is required'),
  location: z.string().optional(),
  description: z.string().optional(),
});

type ManualJobInput = z.infer<typeof manualJobSchema>;

interface ManualImportFormProps {
  onSuccess?: () => void;
}

export function ManualImportForm({ onSuccess }: ManualImportFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ManualJobInput>({
    job_url: '',
    title: '',
    company: '',
    location: '',
    description: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ManualJobInput, string>>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validation = manualJobSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Partial<Record<keyof ManualJobInput, string>> = {};
      validation.error.errors.forEach((err) => {
        const field = err.path[0] as keyof ManualJobInput;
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
          description: 'You must be logged in to add jobs',
          variant: 'destructive',
        });
        setIsLoading(false);
        return;
      }

      const { error } = await supabase.from('jobs').insert({
        user_id: user.id,
        job_title: formData.title,
        company_name: formData.company,
        location: formData.location || null,
        job_url: formData.job_url || '',
        job_description: formData.description || null,
        job_source_id: null,
        remote_preference: 'flexible',
        job_status: 'active',
        salary_min: null,
        salary_max: null,
        salary_currency: 'USD',
        company_logo: null,
        company_website: null,
        posted_date: null,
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
          description: 'Job added successfully',
        });
        setFormData({
          job_url: '',
          title: '',
          company: '',
          location: '',
          description: '',
        });
        onSuccess?.();
      }
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to add job',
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
          Add Job Manually
        </CardTitle>
        <CardDescription>
          Enter job details to add a position to your tracker
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Job Title *</Label>
            <Input
              id="title"
              placeholder="e.g. Senior Software Engineer"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company *</Label>
            <Input
              id="company"
              placeholder="e.g. Acme Corp"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            />
            {errors.company && (
              <p className="text-sm text-destructive">{errors.company}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="e.g. San Francisco, CA or Remote"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="job_url">Job URL</Label>
            <Input
              id="job_url"
              type="url"
              placeholder="https://example.com/jobs/123"
              value={formData.job_url}
              onChange={(e) => setFormData({ ...formData, job_url: e.target.value })}
            />
            {errors.job_url && (
              <p className="text-sm text-destructive">{errors.job_url}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Paste job description or notes..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
            />
          </div>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Adding...' : 'Add Job'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
