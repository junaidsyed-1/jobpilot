import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/dashboard/header';
import { ProfileForm } from '@/components/settings/profile-form';
import { ResumeForm } from '@/components/settings/resume-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default async function ProfilePage() {
  let profile = null;
  let resumeProfile = null;
  let fetchError = null;

  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { redirect('/login'); }
    const profileResult = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
    if (profileResult.error) { throw new Error(profileResult.error.message); }
    profile = profileResult.data;
    const resumeResult = await supabase.from('resume_profiles').select('*').eq('user_id', user.id).single();
    if (resumeResult.error) { throw new Error(resumeResult.error.message); }
    resumeProfile = resumeResult.data;
  } catch (err) {
    fetchError = err instanceof Error ? err.message : 'Failed to load profile data';
  }

  if (fetchError) {
    return (
      <div>
        <Header title="Profile Settings" description="Manage your profile and resume information" />
        <div className="p-6">
          <div className="bg-background-secondary border border-border rounded-lg p-6 text-destructive">{fetchError}</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header title="Profile Settings" description="Manage your profile and resume information" />
      <div className="p-6">
        <Tabs defaultValue="profile" className="w-full">
          <TabsList><TabsTrigger value="profile">Profile</TabsTrigger><TabsTrigger value="resume">Resume</TabsTrigger></TabsList>
          <TabsContent value="profile" className="mt-6"><div className="bg-background-secondary border border-border rounded-lg p-6"><ProfileForm initialData={profile} /></div></TabsContent>
          <TabsContent value="resume" className="mt-6"><div className="bg-background-secondary border border-border rounded-lg p-6"><ResumeForm initialData={resumeProfile} /></div></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
