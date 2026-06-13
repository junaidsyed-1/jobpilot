import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/dashboard/header';
import { ProfileForm } from '@/components/settings/profile-form';
import { ResumeForm } from '@/components/settings/resume-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }
  const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
  const { data: resumeProfile } = await supabase.from('resume_profiles').select('*').eq('user_id', user.id).single();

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
