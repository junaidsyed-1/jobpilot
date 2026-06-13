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
    if (!validation.success) { const errors = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '); toast({ title: 'Validation Error', description: errors || 'Please check your inputs', variant: 'destructive' }); setIsLoading(false); return; }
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
          {formData.skills?.map((skill) => (<Badge key={skill} variant="outline" className="gap-1 pr-1">{skill}<button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`} className="ml-1 hover:text-destructive"><X className="w-3 h-3" /></button></Badge>))}
        </div>
      </div>
      <div className="space-y-2"><Label htmlFor="default_resume_text">Base Resume Text</Label><Textarea id="default_resume_text" placeholder="Paste your base resume text here for AI tailoring..." value={formData.default_resume_text || ''} onChange={(e) => setFormData({ ...formData, default_resume_text: e.target.value })} rows={10} /></div>
      <div className="space-y-2"><Label htmlFor="experience">Experience</Label><Textarea id="experience" placeholder="List your work experience (company, title, dates, description)..." value={formData.experience?.map(e => `${e.company} | ${e.title} | ${e.start_date}${e.end_date ? ` - ${e.end_date}` : ''}${e.current ? ' (Current)' : ''}\n${e.description}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n'); setFormData({ ...formData, experience: lines.map(block => { const parts = block.split('\n'); const firstLine = parts[0].split(' | '); return { company: firstLine[0] || '', title: firstLine[1] || '', start_date: firstLine[2] || '', end_date: firstLine[3] || '', description: parts.slice(1).join('\n') }; }) }); }} rows={6} /></div>
      <div className="space-y-2"><Label htmlFor="projects">Projects</Label><Textarea id="projects" placeholder="List your projects (name, description, technologies)..." value={formData.projects?.map(p => `${p.name}\n${p.description}${p.url ? `\n${p.url}` : ''}${p.technologies?.length ? `\nTechnologies: ${p.technologies.join(', ')}` : ''}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n'); setFormData({ ...formData, projects: lines.map(block => { const parts = block.split('\n'); return { name: parts[0] || '', description: parts[1] || '', url: parts.find(l => l.startsWith('http')) || '', technologies: parts.find(l => l.startsWith('Technologies:'))?.replace('Technologies: ', '').split(', ') || [] }; }) }); }} rows={6} /></div>
      <div className="space-y-2"><Label htmlFor="education">Education</Label><Textarea id="education" placeholder="List your education (institution, degree, field, dates)..." value={formData.education?.map(e => `${e.institution} | ${e.degree} in ${e.field} | ${e.start_date}${e.end_date ? ` - ${e.end_date}` : ''}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n'); setFormData({ ...formData, education: lines.map(block => { const parts = block.split(' | '); const firstPart = parts[0].split(' in '); return { institution: firstPart[0] || '', degree: parts[1] || '', field: firstPart[1] || '', start_date: parts[2]?.split(' - ')[0] || '', end_date: parts[2]?.split(' - ')[1] || '' }; }) }); }} rows={4} /></div>
      <div className="space-y-2"><Label htmlFor="certifications">Certifications</Label><Textarea id="certifications" placeholder="List your certifications (name, issuer, date)..." value={formData.certifications?.map(c => `${c.name} | ${c.issuer} | ${c.date}${c.url ? ` | ${c.url}` : ''}`).join('\n\n') || ''} onChange={(e) => { const lines = e.target.value.split('\n\n'); setFormData({ ...formData, certifications: lines.map(block => { const parts = block.split(' | '); return { name: parts[0] || '', issuer: parts[1] || '', date: parts[2] || '', url: parts[3] || '' }; }) }); }} rows={4} /></div>
      <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Resume'}</Button>
    </form>
  );
}
