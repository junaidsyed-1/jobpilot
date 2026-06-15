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
import { Upload, X } from 'lucide-react';

type ResumeFormData = ResumeProfileInput & {
  id?: string;
  resume_title?: string | null;
  resume_text?: string | null;
  is_primary?: boolean | null;
};

interface ResumeFormProps { initialData?: Partial<ResumeFormData>; }

export function ResumeForm({ initialData }: ResumeFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ResumeFormData>({
    resume_title: 'Primary Resume',
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    ...initialData,
  });
  const [skillInput, setSkillInput] = useState('');

  const addSkill = () => { if (skillInput.trim() && !formData.skills?.includes(skillInput.trim())) { setFormData({ ...formData, skills: [...(formData.skills || []), skillInput.trim()] }); setSkillInput(''); } };
  const removeSkill = (skill: string) => { setFormData({ ...formData, skills: formData.skills?.filter(s => s !== skill) || [] }); };

  const handleResumeFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isTextFile =
      file.type.startsWith('text/') ||
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.md');

    if (!isTextFile) {
      toast({
        title: 'Unsupported file',
        description: 'Upload a .txt or .md resume, or paste your resume text below.',
        variant: 'destructive',
      });
      event.target.value = '';
      return;
    }

    const text = await file.text();
    setFormData((current) => ({
      ...current,
      resume_title: current.resume_title || file.name.replace(/\.[^/.]+$/, '') || 'Primary Resume',
      resume_text: text,
      default_resume_text: text,
    }));
    toast({ title: 'Resume loaded', description: 'Review the text before saving.' });
    event.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const validation = resumeProfileSchema.safeParse(formData);
    if (!validation.success) { const errors = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '); toast({ title: 'Validation Error', description: errors || 'Please check your inputs', variant: 'destructive' }); setIsLoading(false); return; }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }
    const resumeText = formData.default_resume_text || formData.resume_text || '';
    if (!resumeText.trim()) {
      toast({ title: 'Validation Error', description: 'Base resume text is required for tailoring', variant: 'destructive' });
      setIsLoading(false);
      return;
    }
    const payload = {
      id: formData.id,
      user_id: user.id,
      resume_title: formData.resume_title || 'Primary Resume',
      resume_text: resumeText,
      profile_summary: formData.profile_summary || null,
      default_resume_text: resumeText,
      is_primary: true,
      skills: formData.skills || [],
      experience: (formData.experience || []).filter((item) => item.company || item.title || item.description),
      projects: formData.projects || [],
      education: (formData.education || []).filter((item) => item.institution || item.degree),
      certifications: formData.certifications || [],
    };
    const { data, error } = await supabase.from('resume_profiles').upsert(payload).select('id').single();
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    else {
      if (data?.id) setFormData((current) => ({ ...current, id: data.id }));
      toast({ title: 'Success', description: 'Resume profile updated successfully' });
      router.refresh();
    }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2"><Label htmlFor="resume_title">Resume Title</Label><Input id="resume_title" placeholder="Primary Resume" value={formData.resume_title || ''} onChange={(e) => setFormData({ ...formData, resume_title: e.target.value })} /></div>
      <div className="rounded-lg border border-dashed border-border bg-background-card p-4">
        <Label htmlFor="resume_file" className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Upload className="h-4 w-4" />
          Upload Resume Text
        </Label>
        <Input
          id="resume_file"
          type="file"
          accept=".txt,.md,text/plain,text/markdown"
          onChange={handleResumeFileUpload}
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Use .txt or .md for now. Paste PDF/DOCX content into Base Resume Text.
        </p>
      </div>
      <div className="space-y-2"><Label htmlFor="profile_summary">Profile Summary</Label><Textarea id="profile_summary" placeholder="A brief summary of your professional background..." value={formData.profile_summary || ''} onChange={(e) => setFormData({ ...formData, profile_summary: e.target.value })} rows={4} /></div>
      <div className="space-y-2">
        <Label>Skills</Label>
        <div className="flex gap-2"><Input placeholder="Add a skill..." value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} /><Button type="button" variant="secondary" onClick={addSkill}>Add</Button></div>
        <div className="flex flex-wrap gap-2 mt-2">
          {formData.skills?.map((skill) => (<Badge key={skill} variant="outline" className="gap-1 pr-1">{skill}<button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`} className="ml-1 hover:text-destructive"><X className="w-3 h-3" /></button></Badge>))}
        </div>
      </div>
      <div className="space-y-2"><Label htmlFor="default_resume_text">Base Resume Text</Label><Textarea id="default_resume_text" placeholder="Paste your base resume text here for AI tailoring..." value={formData.default_resume_text || ''} onChange={(e) => setFormData({ ...formData, default_resume_text: e.target.value })} rows={10} /></div>
      <div className="space-y-2"><Label htmlFor="experience">Experience</Label><Textarea id="experience" placeholder="List your work experience (company, title, dates, description)..." value={formData.experience?.map(e => `${e.company} | ${e.title} | ${e.start_date}${e.end_date ? ` - ${e.end_date}` : ''}${e.current ? ' (Current)' : ''}\n${e.description}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n'); setFormData({ ...formData, experience: lines.map(block => { const parts = block.split('\n'); const firstLine = parts[0].split(' | '); return { company: firstLine[0] || '', title: firstLine[1] || '', start_date: firstLine[2] || '', end_date: firstLine[3] || '', description: parts.slice(1).join('\n') }; }) }); }} rows={6} /></div>
      <div className="space-y-2"><Label htmlFor="projects">Projects</Label><Textarea id="projects" placeholder="List your projects (name, description, technologies)..." value={formData.projects?.map(p => `${p.name}\n${p.description}${p.url ? `\n${p.url}` : ''}${p.technologies?.length ? `\nTechnologies: ${p.technologies.join(', ')}` : ''}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n'); setFormData({ ...formData, projects: lines.map(block => { const parts = block.split('\n'); return { name: parts[0] || '', description: parts[1] || '', url: parts.find(l => l.startsWith('http')) || '', technologies: parts.find(l => l.startsWith('Technologies:'))?.replace('Technologies: ', '').split(', ') || [] }; }) }); }} rows={6} /></div>
      <div className="space-y-2"><Label htmlFor="education">Education</Label><Textarea id="education" placeholder="List your education (institution, degree, graduation date)..." value={formData.education?.map(e => `${e.institution} | ${e.degree}${e.graduation_date ? ` | ${e.graduation_date}` : ''}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n').filter(Boolean); setFormData({ ...formData, education: lines.map(block => { const parts = block.split(' | '); const institution = parts[0] || ''; return { institution, school: institution, degree: parts[1] || '', graduation_date: parts[2] || '' }; }) }); }} rows={4} /></div>
      <div className="space-y-2"><Label htmlFor="certifications">Certifications</Label><Textarea id="certifications" placeholder="List your certifications (name, issuer, date)..." value={formData.certifications?.map(c => `${c.name} | ${c.issuer} | ${c.date}${c.url ? ` | ${c.url}` : ''}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n'); setFormData({ ...formData, certifications: lines.map(block => { const parts = block.split(' | '); return { name: parts[0] || '', issuer: parts[1] || '', date: parts[2] || '', url: parts[3] || '' }; }) }); }} rows={4} /></div>
      <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Resume'}</Button>
    </form>
  );
}
