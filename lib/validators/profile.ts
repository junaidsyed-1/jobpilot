import { z } from 'zod';
export const profileSchema = z.object({
  full_name: z.string().optional(), email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(), location: z.string().optional(),
  linkedin_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  github_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  portfolio_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  target_roles: z.array(z.string()).optional(), preferred_locations: z.array(z.string()).optional(),
  remote_preference: z.enum(['remote', 'hybrid', 'onsite', 'no_preference']).optional(),
  years_of_experience: z.number().int().min(0).optional()
});
export const resumeProfileSchema = z.object({
  profile_summary: z.string().optional(), skills: z.array(z.string()).max(50).optional(),
  experience: z.array(z.object({ company: z.string(), title: z.string(), start_date: z.string(), end_date: z.string().optional(), current: z.boolean().optional(), description: z.string() })).optional(),
  projects: z.array(z.object({ name: z.string(), description: z.string(), url: z.string().optional(), technologies: z.array(z.string()).optional() })).optional(),
  education: z.array(z.object({ institution: z.string(), degree: z.string(), field: z.string(), start_date: z.string(), end_date: z.string().optional() })).optional(),
  certifications: z.array(z.object({ name: z.string(), issuer: z.string(), date: z.string(), url: z.string().optional() })).optional(),
  default_resume_text: z.string().optional()
});
export type ProfileInput = z.infer<typeof profileSchema>;
export type ResumeProfileInput = z.infer<typeof resumeProfileSchema>;
