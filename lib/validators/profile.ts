import { z } from 'zod';
export const profileSchema = z.object({
  full_name: z.string().nullish(), email: z.string().email('Invalid email').nullish().or(z.literal('')),
  phone: z.string().nullish(), location: z.string().nullish(),
  linkedin_url: z.string().url('Invalid URL').nullish().or(z.literal('')),
  github_url: z.string().url('Invalid URL').nullish().or(z.literal('')),
  portfolio_url: z.string().url('Invalid URL').nullish().or(z.literal('')),
  target_roles: z.array(z.string()).nullish(), preferred_locations: z.array(z.string()).nullish(),
  remote_preference: z.enum(['remote', 'hybrid', 'onsite', 'flexible']).nullish(),
  years_of_experience: z.number().int().min(0).nullish()
});
export const resumeProfileSchema = z.object({
  id: z.string().uuid().optional(),
  resume_title: z.string().nullish(),
  resume_text: z.string().nullish(),
  profile_summary: z.string().nullish(), skills: z.array(z.string()).max(50).nullish(),
  experience: z.array(z.object({ company: z.string(), title: z.string(), start_date: z.string().nullish(), end_date: z.string().nullish(), current: z.boolean().nullish(), description: z.string().nullish() })).nullish(),
  projects: z.array(z.object({ name: z.string(), description: z.string(), url: z.string().nullish(), technologies: z.array(z.string()).nullish() })).nullish(),
  education: z.array(z.object({ degree: z.string(), institution: z.string(), school: z.string().optional(), location: z.string().nullish(), graduation_date: z.string().nullish(), gpa: z.string().nullish() })).nullish(),
  certifications: z.array(z.object({ name: z.string(), issuer: z.string(), date: z.string(), url: z.string().nullish() })).nullish(),
  default_resume_text: z.string().nullish(),
  is_primary: z.boolean().nullish()
});
export type ProfileInput = z.infer<typeof profileSchema>;
export type ResumeProfileInput = z.infer<typeof resumeProfileSchema>;
