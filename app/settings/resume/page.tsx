import { redirect } from 'next/navigation';
import { Header } from '@/components/dashboard/header';
import { ResumeForm } from '@/components/settings/resume-form';
import { createClient } from '@/lib/supabase/server';

export default async function ResumeSettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }

  const { data: resumeProfile, error } = await supabase
    .from('resume_profiles')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_primary', true)
    .maybeSingle();

  return (
    <div>
      <Header title="Resume" description="Manage the base resume used for scoring and tailoring" />
      <div className="p-6">
        {error ? (
          <div className="rounded-lg border border-border bg-background-secondary p-6 text-destructive">
            {error.message}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-background-secondary p-6">
            <ResumeForm initialData={resumeProfile ?? undefined} />
          </div>
        )}
      </div>
    </div>
  );
}
