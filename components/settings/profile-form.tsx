'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { profileSchema, type ProfileInput } from '@/lib/validators/profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface ProfileFormProps { initialData?: Partial<ProfileInput>; }

export function ProfileForm({ initialData }: ProfileFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ProfileInput>(initialData || { target_roles: [], preferred_locations: [] });
  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [preferredLocationInput, setPreferredLocationInput] = useState('');

  const addTargetRole = () => {
    if (targetRoleInput.trim() && !formData.target_roles?.includes(targetRoleInput.trim())) {
      setFormData({ ...formData, target_roles: [...(formData.target_roles || []), targetRoleInput.trim()] });
      setTargetRoleInput('');
    }
  };

  const removeTargetRole = (role: string) => {
    setFormData({ ...formData, target_roles: formData.target_roles?.filter(r => r !== role) || [] });
  };

  const addPreferredLocation = () => {
    if (preferredLocationInput.trim() && !formData.preferred_locations?.includes(preferredLocationInput.trim())) {
      setFormData({ ...formData, preferred_locations: [...(formData.preferred_locations || []), preferredLocationInput.trim()] });
      setPreferredLocationInput('');
    }
  };

  const removePreferredLocation = (location: string) => {
    setFormData({ ...formData, preferred_locations: formData.preferred_locations?.filter(l => l !== location) || [] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const validation = profileSchema.safeParse(formData);
    if (!validation.success) { const errors = validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '); toast({ title: 'Validation Error', description: errors || 'Please check your inputs', variant: 'destructive' }); setIsLoading(false); return; }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }
    const { error } = await supabase.from('profiles').upsert({
      ...formData,
      id: user.id,
      email: formData.email || user.email || '',
    });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    else { toast({ title: 'Success', description: 'Profile updated successfully' }); router.refresh(); }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2"><Label htmlFor="full_name">Full Name</Label><Input id="full_name" value={formData.full_name || ''} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" type="tel" value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" value={formData.location || ''} onChange={(e) => setFormData({ ...formData, location: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="linkedin_url">LinkedIn URL</Label><Input id="linkedin_url" type="url" placeholder="https://linkedin.com/in/your-profile" value={formData.linkedin_url || ''} onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="github_url">GitHub URL</Label><Input id="github_url" type="url" placeholder="https://github.com/your-username" value={formData.github_url || ''} onChange={(e) => setFormData({ ...formData, github_url: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="portfolio_url">Portfolio URL</Label><Input id="portfolio_url" type="url" placeholder="https://your-portfolio.com" value={formData.portfolio_url || ''} onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })} /></div>
        <div className="space-y-2"><Label htmlFor="years_of_experience">Years of Experience</Label><Input id="years_of_experience" type="number" min="0" value={formData.years_of_experience || ''} onChange={(e) => setFormData({ ...formData, years_of_experience: parseInt(e.target.value) || undefined })} /></div>
        <div className="space-y-2"><Label htmlFor="remote_preference">Remote Preference</Label>
          <Select value={formData.remote_preference || ''} onValueChange={(value) => setFormData({ ...formData, remote_preference: value as ProfileInput['remote_preference'] })}>
            <SelectTrigger><SelectValue placeholder="Select preference" /></SelectTrigger>
            <SelectContent><SelectItem value="remote">Remote</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="onsite">On-site</SelectItem><SelectItem value="flexible">Flexible</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Target Roles</Label>
        <div className="flex gap-2"><Input placeholder="Add a target role..." value={targetRoleInput} onChange={(e) => setTargetRoleInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTargetRole(); } }} /><Button type="button" variant="secondary" onClick={addTargetRole}>Add</Button></div>
        <div className="flex flex-wrap gap-2 mt-2">
          {formData.target_roles?.map((role) => (<Badge key={role} variant="outline" className="gap-1 pr-1">{role}<button type="button" onClick={() => removeTargetRole(role)} aria-label={`Remove ${role}`} className="ml-1 hover:text-destructive"><X className="w-3 h-3" /></button></Badge>))}
        </div>
      </div>
      <div className="space-y-2">
        <Label>Preferred Locations</Label>
        <div className="flex gap-2"><Input placeholder="Add a preferred location..." value={preferredLocationInput} onChange={(e) => setPreferredLocationInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addPreferredLocation(); } }} /><Button type="button" variant="secondary" onClick={addPreferredLocation}>Add</Button></div>
        <div className="flex flex-wrap gap-2 mt-2">
          {formData.preferred_locations?.map((location) => (<Badge key={location} variant="outline" className="gap-1 pr-1">{location}<button type="button" onClick={() => removePreferredLocation(location)} aria-label={`Remove ${location}`} className="ml-1 hover:text-destructive"><X className="w-3 h-3" /></button></Badge>))}
        </div>
      </div>
      <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Profile'}</Button>
    </form>
  );
}
