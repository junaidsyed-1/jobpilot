'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { resumeProfileSchema, type ResumeProfileInput } from '@/lib/validators/profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface ResumeFormProps { initialData?: Partial<ResumeProfileInput>; }

export function ResumeForm({ initialData }: ResumeFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ResumeProfileInput>(initialData || { skills: [], experience: [], projects: [], education: [], certifications: [] });
  const [skillInput, setSkillInput] = useState('');

  const addSkill = () => { if (skillInput.trim() && !formData.skills?.includes(skillInput.trim())) { setFormData({ ...formData, skills: [...(formData.skills || []), skillInput.trim()] }); setSkillInput(''); } };
  const removeSkill = (skill: string) => { setFormData({ ...formData, skills: formData.skills?.filter(s => s !== skill) || [] }); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const validation = resumeProfileSchema.safeParse(formData);
    if (!validation.success) { toast({ title: 'Validation Error', description: 'Please check your inputs', variant: 'destructive' }); setIsLoading(false); return; }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }
    const { error } = await supabase.from('resume_profiles').upsert({ user_id: user.id, ...formData });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    else { toast({ title: 'Success', description: 'Resume profile updated successfully' }); router.refresh(); }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2"><Label htmlFor="profile_summary">Profile Summary</Label><Textarea id="profile_summary" placeholder="A brief summary of your professional background..." value={formData.profile_summary || ''} onChange={(e) => setFormData({ ...formData, profile_summary: e.target.value })} rows={4} /></div>
      <div className="space-y-2">
        <Label>Skills</Label>
        <div className="flex gap-2"><Input placeholder="Add a skill..." value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} /><Button type="button" variant="secondary" onClick={addSkill}>Add</Button></div>
        <div className="flex flex-wrap gap-2 mt-2">
          {formData.skills?.map((skill) => (<Badge key={skill} variant="outline" className="gap-1 pr-1">{skill}<button type="button" onClick={() => removeSkill(skill)} className="ml-1 hover:text-destructive"><X className="w-3 h-3" /></button></Badge>))}
        </div>
      </div>
      <div className="space-y-2"><Label htmlFor="default_resume_text">Base Resume Text</Label><Textarea id="default_resume_text" placeholder="Paste your base resume text here for AI tailoring..." value={formData.default_resume_text || ''} onChange={(e) => setFormData({ ...formData, default_resume_text: e.target.value })} rows={10} /></div>
      <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Resume'}</Button>
    </form>
  );
}
