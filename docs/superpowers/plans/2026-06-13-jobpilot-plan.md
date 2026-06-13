# JobPilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete V1 of JobPilot - an AI-powered job application command center with job discovery, AI scoring, resume tailoring, and application tracking.

**Architecture:** Next.js 14 App Router with TypeScript, Tailwind CSS, and shadcn/ui for UI. Supabase for database and auth with RLS for data isolation. React Query for server state, Zustand for UI state. AI features via a provider interface with mock mode for development.

**Tech Stack:** Next.js 14 App Router, TypeScript (strict), Tailwind CSS, shadcn/ui, Supabase, React Query, Zod, Lucide React

---

## File Structure

```
job-applier/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── dashboard/
│   │   ├── page.tsx
│   │   └── layout.tsx
│   ├── jobs/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── applications/
│   │   └── page.tsx
│   ├── settings/
│   │   ├── profile/page.tsx
│   │   └── sources/page.tsx
│   ├── api/
│   │   └── jobs/sync/route.ts
│   ├── actions/
│   │   ├── score-job.ts
│   │   ├── tailor-resume.ts
│   │   └── generate-materials.ts
│   ├── layout.tsx
│   ├── globals.css
│   └── page.tsx
├── components/
│   ├── ui/ (shadcn)
│   ├── dashboard/
│   │   ├── sidebar.tsx
│   │   ├── metric-card.tsx
│   │   └── header.tsx
│   ├── jobs/
│   │   ├── job-table.tsx
│   │   ├── job-detail.tsx
│   │   ├── score-panel.tsx
│   │   └── job-filters.tsx
│   ├── resume/
│   │   ├── tailor-view.tsx
│   │   └── version-list.tsx
│   ├── sources/
│   │   ├── greenhouse-form.tsx
│   │   ├── lever-form.tsx
│   │   └── manual-import-form.tsx
│   ├── applications/
│   │   ├── timeline.tsx
│   │   └── application-form.tsx
│   └── layout/
│       └── app-shell.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── ai/
│   │   ├── provider.ts
│   │   ├── minimax.ts
│   │   └── mock.ts
│   ├── sources/
│   │   ├── greenhouse.ts
│   │   ├── lever.ts
│   │   └── manual.ts
│   ├── scoring/
│   │   └── engine.ts
│   ├── resume/
│   │   ├── tailor.ts
│   │   └── versions.ts
│   ├── applications/
│   │   └── tracker.ts
│   └── utils/
│       ├── cn.ts
│       └── format.ts
├── types/
│   ├── database.ts
│   └── ai.ts
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── .env.local.example
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── components.json
└── package.json
```

---

## Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `tailwind.config.ts`
- Create: `components.json`
- Create: `.env.local.example`
- Create: `app/globals.css`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "job-applier",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "@supabase/supabase-js": "^2.45.0",
    "@supabase/ssr": "^0.5.1",
    "@tanstack/react-query": "^5.51.1",
    "zustand": "^4.5.4",
    "zod": "^3.23.8",
    "lucide-react": "^0.424.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.4.0",
    "@radix-ui/react-slot": "^1.1.0",
    "@radix-ui/react-dropdown-menu": "^2.1.1",
    "@radix-ui/react-dialog": "^1.1.1",
    "@radix-ui/react-label": "^2.1.0",
    "@radix-ui/react-select": "^2.1.1",
    "@radix-ui/react-switch": "^1.1.0",
    "@radix-ui/react-tabs": "^1.1.0",
    "@radix-ui/react-toast": "^1.2.1",
    "@radix-ui/react-tooltip": "^1.1.2",
    "@radix-ui/react-popover": "^1.1.1",
    "tailwindcss": "^3.4.7",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.40",
    "typescript": "^5.5.4"
  },
  "devDependencies": {
    "@types/node": "^20.14.12",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "eslint": "^8.57.0",
    "eslint-config-next": "14.2.5"
  }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create next.config.mjs**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' }
    ]
  }
};
export default nextConfig;
```

- [ ] **Step 4: Create tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss';
const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        background: { DEFAULT: '#09090b', secondary: '#18181b', card: '#27272a' },
        border: '#3f3f46',
        foreground: '#fafafa',
        muted: '#71717a',
        'text-secondary': '#a1a1aa',
        accent: { DEFAULT: '#6366f1', hover: '#818cf8' },
        success: '#22c55e',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6'
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] }
    }
  },
  plugins: []
};
export default config;
```

- [ ] **Step 5: Create components.json**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": { "config": "tailwind.config.ts", "css": "app/globals.css", "baseColor": "zinc", "cssVariables": true },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" }
}
```

- [ ] **Step 6: Create .env.local.example**

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
MINIMAX_API_KEY=your-minimax-api-key
MINIMAX_GROUP_ID=your-minimax-group-id
```

- [ ] **Step 7: Create app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
@layer base {
  :root {
    --background: 0 0% 4%;
    --foreground: 0 0% 98%;
    --card: 0 0% 9%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 9%;
    --popover-foreground: 0 0% 98%;
    --primary: 239 84% 67%;
    --primary-foreground: 0 0% 98%;
    --secondary: 0 0% 14%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 14%;
    --muted-foreground: 240 4% 65%;
    --accent: 239 84% 67%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 25%;
    --input: 0 0% 25%;
    --ring: 239 84% 67%;
    --radius: 0.5rem;
  }
  .dark {
    --background: 0 0% 4%;
    --foreground: 0 0% 98%;
  }
}
@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground; }
}
```

- [ ] **Step 8: Install dependencies**

Run: `npm install`
Expected: Package installation completes successfully

- [ ] **Step 9: Initialize shadcn/ui**

Run: `npx shadcn@latest init -d`
Expected: Shadcn UI initialized with defaults

- [ ] **Step 10: Add shadcn/ui components**

Run: `npx shadcn@latest add button input label card dialog dropdown-menu select switch tabs toast tooltip popover skeleton badge table separator progress`
Expected: All components added to `components/ui/`

- [ ] **Step 11: Commit**

```bash
git add package.json tsconfig.json next.config.mjs tailwind.config.ts components.json .env.local.example app/globals.css
git commit -m "feat: initial project setup with Next.js 14, Tailwind, shadcn/ui"
```

---

## Task 2: Supabase Schema with RLS

**Files:**
- Create: `supabase/migrations/001_initial_schema.sql`
- Create: `types/database.ts`
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/middleware.ts`
- Create: `lib/utils/cn.ts`
- Create: `lib/utils/format.ts`
- Create: `middleware.ts`

- [ ] **Step 1: Create supabase/migrations/001_initial_schema.sql**

```sql
create extension if not exists "uuid-ossp";

create type remote_preference as enum ('remote', 'hybrid', 'onsite', 'no_preference');
create type job_source_type as enum ('greenhouse', 'lever', 'manual', 'linkedin_placeholder');
create type job_status as enum ('new', 'scored', 'ready_for_manual_apply', 'applied', 'rejected', 'interviewing', 'offer', 'declined');
create type application_priority as enum ('high', 'medium', 'low');
create type application_status as enum ('not_applied', 'applied', 'screening', 'interview', 'offer', 'rejected', 'withdrawn');
create type event_type as enum ('status_change', 'note_added', 'score_updated', 'material_generated');

create table profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  full_name text, email text, phone text, location text,
  linkedin_url text, github_url text, portfolio_url text,
  target_roles text[] default '{}',
  preferred_locations text[] default '{}',
  remote_preference remote_preference default 'no_preference',
  years_of_experience integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id)
);

create table resume_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null unique,
  profile_summary text, skills text[] default '{}',
  experience jsonb default '[]'::jsonb,
  projects jsonb default '[]'::jsonb,
  education jsonb default '[]'::jsonb,
  certifications jsonb default '[]'::jsonb,
  default_resume_text text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table job_sources (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  source_type job_source_type not null,
  name text not null, config jsonb default '{}'::jsonb,
  is_active boolean default true, last_synced_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table jobs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  source job_source_type not null, source_job_id text not null,
  company text not null, title text not null, location text,
  remote_type remote_preference, job_url text, description text,
  department text, employment_type text,
  discovered_at timestamptz default now(),
  status job_status default 'new', match_score integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, source, source_job_id)
);

create table job_scores (
  id uuid primary key default uuid_generate_v4(),
  job_id uuid references jobs on delete cascade not null,
  match_score integer, role_summary text,
  match_reasons text[] default '{}', missing_skills text[] default '{}',
  risk_flags text[] default '{}', resume_angle text,
  application_priority application_priority,
  created_at timestamptz default now(),
  unique(job_id)
);

create table application_materials (
  id uuid primary key default uuid_generate_v4(),
  job_id uuid references jobs on delete cascade not null unique,
  cover_letter text, recruiter_message text,
  common_answers jsonb default '{}'::jsonb,
  resume_tailoring jsonb, checklist text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table applications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  job_id uuid references jobs on delete cascade not null,
  status application_status default 'not_applied',
  applied_at timestamptz, notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, job_id)
);

create table application_events (
  id uuid primary key default uuid_generate_v4(),
  application_id uuid references applications on delete cascade not null,
  event_type event_type not null, event_data jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

create table resume_versions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users on delete cascade not null,
  job_id uuid references jobs on delete set null,
  version_number integer not null, tailored_content jsonb not null,
  is_approved boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS
alter table profiles enable row level security;
alter table resume_profiles enable row level security;
alter table job_sources enable row level security;
alter table jobs enable row level security;
alter table job_scores enable row level security;
alter table application_materials enable row level security;
alter table applications enable row level security;
alter table application_events enable row level security;
alter table resume_versions enable row level security;

-- profiles policies
create policy "profiles_select" on profiles for select using (auth.uid() = user_id);
create policy "profiles_insert" on profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update" on profiles for update using (auth.uid() = user_id);

-- resume_profiles policies
create policy "resume_profiles_select" on resume_profiles for select using (auth.uid() = user_id);
create policy "resume_profiles_insert" on resume_profiles for insert with check (auth.uid() = user_id);
create policy "resume_profiles_update" on resume_profiles for update using (auth.uid() = user_id);

-- job_sources policies
create policy "job_sources_all" on job_sources for all using (auth.uid() = user_id);

-- jobs policies
create policy "jobs_all" on jobs for all using (auth.uid() = user_id);

-- job_scores policies
create policy "job_scores_view" on job_scores for select using (exists (select 1 from jobs where jobs.id = job_scores.job_id and jobs.user_id = auth.uid()));
create policy "job_scores_insert" on job_scores for insert with check (exists (select 1 from jobs where jobs.id = job_scores.job_id and jobs.user_id = auth.uid()));
create policy "job_scores_update" on job_scores for update using (exists (select 1 from jobs where jobs.id = job_scores.job_id and jobs.user_id = auth.uid()));

-- application_materials policies
create policy "application_materials_view" on application_materials for select using (exists (select 1 from jobs where jobs.id = application_materials.job_id and jobs.user_id = auth.uid()));
create policy "application_materials_insert" on application_materials for insert with check (exists (select 1 from jobs where jobs.id = application_materials.job_id and jobs.user_id = auth.uid()));
create policy "application_materials_update" on application_materials for update using (exists (select 1 from jobs where jobs.id = application_materials.job_id and jobs.user_id = auth.uid()));

-- applications policies
create policy "applications_all" on applications for all using (auth.uid() = user_id);

-- application_events policies
create policy "application_events_view" on application_events for select using (exists (select 1 from applications where applications.id = application_events.application_id and applications.user_id = auth.uid()));
create policy "application_events_insert" on application_events for insert with check (exists (select 1 from applications where applications.id = application_events.application_id and applications.user_id = auth.uid()));

-- resume_versions policies
create policy "resume_versions_all" on resume_versions for all using (auth.uid() = user_id);

-- Indexes
create index idx_jobs_user_id on jobs(user_id);
create index idx_jobs_status on jobs(status);
create index idx_jobs_match_score on jobs(match_score);
create index idx_applications_user_id on applications(user_id);
create index idx_applications_job_id on applications(job_id);
create index idx_job_sources_user_id on job_sources(user_id);
```

- [ ] **Step 2: Create types/database.ts**

```typescript
export type RemotePreference = 'remote' | 'hybrid' | 'onsite' | 'no_preference';
export type JobSourceType = 'greenhouse' | 'lever' | 'manual' | 'linkedin_placeholder';
export type JobStatus = 'new' | 'scored' | 'ready_for_manual_apply' | 'applied' | 'rejected' | 'interviewing' | 'offer' | 'declined';
export type ApplicationPriority = 'high' | 'medium' | 'low';
export type ApplicationStatus = 'not_applied' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn';
export type EventType = 'status_change' | 'note_added' | 'score_updated' | 'material_generated';

export interface Profile {
  id: string; user_id: string; full_name: string | null; email: string | null;
  phone: string | null; location: string | null; linkedin_url: string | null;
  github_url: string | null; portfolio_url: string | null;
  target_roles: string[] | null; preferred_locations: string[] | null;
  remote_preference: RemotePreference | null; years_of_experience: number | null;
  created_at: string; updated_at: string;
}

export interface ResumeProfile {
  id: string; user_id: string; profile_summary: string | null;
  skills: string[] | null; experience: Experience[] | null;
  projects: Project[] | null; education: Education[] | null;
  certifications: Certification[] | null; default_resume_text: string | null;
  created_at: string; updated_at: string;
}

export interface Experience { company: string; title: string; start_date: string; end_date: string | null; current: boolean; description: string; }
export interface Project { name: string; description: string; url: string | null; technologies: string[]; }
export interface Education { institution: string; degree: string; field: string; start_date: string; end_date: string | null; }
export interface Certification { name: string; issuer: string; date: string; url: string | null; }

export interface JobSource {
  id: string; user_id: string; source_type: JobSourceType; name: string;
  config: Record<string, unknown>; is_active: boolean;
  last_synced_at: string | null; created_at: string; updated_at: string;
}

export interface Job {
  id: string; user_id: string; source: JobSourceType; source_job_id: string;
  company: string; title: string; location: string | null;
  remote_type: RemotePreference | null; job_url: string | null;
  description: string | null; department: string | null;
  employment_type: string | null; discovered_at: string;
  status: JobStatus; match_score: number | null;
  created_at: string; updated_at: string;
}

export interface JobScore {
  id: string; job_id: string; match_score: number; role_summary: string | null;
  match_reasons: string[] | null; missing_skills: string[] | null;
  risk_flags: string[] | null; resume_angle: string | null;
  application_priority: ApplicationPriority | null; created_at: string;
}

export interface ApplicationMaterials {
  id: string; job_id: string; cover_letter: string | null;
  recruiter_message: string | null; common_answers: Record<string, string> | null;
  resume_tailoring: ResumeTailoring | null; checklist: string[] | null;
  created_at: string; updated_at: string;
}

export interface ResumeTailoring {
  tailored_summary: string; tailored_skills_ordering: string[];
  tailored_experience_bullets: string[]; tailored_project_bullets: string[];
  ats_keywords_included: string[]; ats_keywords_missing: string[];
  honesty_warnings: string[];
}

export interface Application {
  id: string; user_id: string; job_id: string; status: ApplicationStatus;
  applied_at: string | null; notes: string | null;
  created_at: string; updated_at: string;
}

export interface ApplicationEvent {
  id: string; application_id: string; event_type: EventType;
  event_data: Record<string, unknown>; created_at: string;
}

export interface ResumeVersion {
  id: string; user_id: string; job_id: string | null; version_number: number;
  tailored_content: ResumeTailoring; is_approved: boolean;
  created_at: string; updated_at: string;
}
```

- [ ] **Step 3: Create lib/utils/cn.ts**

```typescript
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 4: Create lib/utils/format.ts**

```typescript
export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date));
}
export function formatRelativeTime(date: string | Date): string {
  const now = new Date(); const then = new Date(date);
  const diffDays = Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return formatDate(date);
}
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-success';
  if (score >= 60) return 'text-warning';
  return 'text-error';
}
export function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = { high: 'High Priority', medium: 'Medium Priority', low: 'Low Priority' };
  return labels[priority] || priority;
}
```

- [ ] **Step 5: Create lib/supabase/client.ts**

```typescript
import { createBrowserClient } from '@supabase/ssr';
export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
```

- [ ] **Step 6: Create lib/supabase/server.ts**

```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      get(name: string) { return cookieStore.get(name)?.value; },
      set(name: string, value: string, options: CookieOptions) {
        try { cookieStore.set({ name, value, ...options }); } catch { /* Handle cookie errors in middleware */ }
      },
      remove(name: string, options: CookieOptions) {
        try { cookieStore.set({ name, value: '', ...options }); } catch { /* Handle cookie errors in middleware */ }
      }
    }
  });
}
```

- [ ] **Step 7: Create lib/supabase/middleware.ts**

```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      get(name: string) { return request.cookies.get(name)?.value; },
      set(name: string, value: string, options: CookieOptions) {
        request.cookies.set({ name, value, ...options });
        supabaseResponse = NextResponse.next({ request });
        supabaseResponse.cookies.set({ name, value, ...options });
      },
      remove(name: string, options: CookieOptions) {
        request.cookies.set({ name, value: '', ...options });
        supabaseResponse = NextResponse.next({ request });
        supabaseResponse.cookies.set({ name, value: '', ...options });
      }
    }
  });
  const { data: { user } } = await supabase.auth.getUser();
  const isAuthRoute = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register');
  if (!user && !isAuthRoute && request.nextUrl.pathname !== '/') {
    const url = request.nextUrl.clone(); url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  if (user && isAuthRoute) {
    const url = request.nextUrl.clone(); url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }
  return supabaseResponse;
}
```

- [ ] **Step 8: Create middleware.ts**

```typescript
import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
export async function middleware(request: NextRequest) { return await updateSession(request); }
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'] };
```

- [ ] **Step 9: Commit**

```bash
git add supabase/migrations/001_initial_schema.sql types/database.ts lib/supabase/ lib/utils/ middleware.ts
git commit -m "feat: add Supabase schema with RLS policies and types"
```

---

## Task 3: Auth Pages + Middleware

**Files:**
- Create: `app/(auth)/layout.tsx`
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/register/page.tsx`
- Create: `app/page.tsx`
- Create: `lib/validators/auth.ts`

- [ ] **Step 1: Create lib/validators/auth.ts**

```typescript
import { z } from 'zod';
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
```

- [ ] **Step 2: Create app/(auth)/layout.tsx**

```typescript
import { type ReactNode } from 'react';
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">JobPilot</h1>
          <p className="text-text-secondary mt-2">AI-Powered Job Application Command Center</p>
        </div>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create app/(auth)/login/page.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { loginSchema, type LoginInput } from '@/lib/validators/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<LoginInput>({ email: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    const validation = loginSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => { if (err.path[0]) fieldErrors[err.path[0] as string] = err.message; });
      setErrors(fieldErrors);
      setIsLoading(false);
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: formData.email, password: formData.password });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); setIsLoading(false); return; }
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <Card>
      <CardHeader><CardTitle>Sign In</CardTitle><CardDescription>Enter your credentials to access your dashboard</CardDescription></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            {errors.email && <p className="text-sm text-error">{errors.email}</p>}
          </div>
          <div className="space-y-2"><Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
            {errors.password && <p className="text-sm text-error">{errors.password}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>{isLoading ? 'Signing in...' : 'Sign In'}</Button>
          <p className="text-center text-sm text-text-secondary">Don't have an account? <Link href="/register" className="text-accent hover:text-accent-hover">Sign up</Link></p>
        </form>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 4: Create app/(auth)/register/page.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { registerSchema, type RegisterInput } from '@/lib/validators/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState<RegisterInput>({ email: '', password: '', confirmPassword: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(false);
    setErrors({});
    const validation = registerSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => { if (err.path[0]) fieldErrors[err.path[0] as string] = err.message; });
      setErrors(fieldErrors);
      setIsLoading(false);
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({ email: formData.email, password: formData.password });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); setIsLoading(false); return; }
    toast({ title: 'Success', description: 'Check your email to confirm your account' });
    router.push('/login');
  };

  return (
    <Card>
      <CardHeader><CardTitle>Create Account</CardTitle><CardDescription>Sign up to start tracking your job applications</CardDescription></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            {errors.email && <p className="text-sm text-error">{errors.email}</p>}
          </div>
          <div className="space-y-2"><Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
            {errors.password && <p className="text-sm text-error">{errors.password}</p>}
          </div>
          <div className="space-y-2"><Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input id="confirmPassword" type="password" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} />
            {errors.confirmPassword && <p className="text-sm text-error">{errors.confirmPassword}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>{isLoading ? 'Creating account...' : 'Create Account'}</Button>
          <p className="text-center text-sm text-text-secondary">Already have an account? <Link href="/login" className="text-accent hover:text-accent-hover">Sign in</Link></p>
        </form>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 5: Create app/page.tsx**

```typescript
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) { redirect('/dashboard'); } else { redirect('/login'); }
}
```

- [ ] **Step 6: Commit**

```bash
git add app/(auth)/ lib/validators/auth.ts app/page.tsx
git commit -m "feat: add auth pages with login/register"
```

---

## Task 4: Dashboard Layout + Sidebar

**Files:**
- Create: `components/dashboard/sidebar.tsx`
- Create: `components/dashboard/header.tsx`
- Create: `components/dashboard/metric-card.tsx`
- Create: `components/layout/app-shell.tsx`
- Create: `app/dashboard/layout.tsx`
- Create: `app/dashboard/page.tsx`

- [ ] **Step 1: Create components/dashboard/sidebar.tsx**

```typescript
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Briefcase, Send, Settings, LogOut } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/jobs', label: 'Jobs', icon: Briefcase },
  { href: '/applications', label: 'Applications', icon: Send },
  { href: '/settings', label: 'Settings', icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <aside className="w-60 h-screen bg-background-secondary border-r border-border flex flex-col">
      <div className="p-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center"><span className="text-white font-bold text-sm">JP</span></div>
          <span className="font-semibold text-foreground">JobPilot</span>
        </Link>
      </div>
      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link href={item.href} className={cn('flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors', isActive ? 'bg-accent/10 text-accent border-l-2 border-accent' : 'text-text-secondary hover:text-foreground hover:bg-background-card')}>
                  <item.icon className="w-4 h-4" />{item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-3 border-t border-border">
        <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-foreground hover:bg-background-card w-full transition-colors">
          <LogOut className="w-4 h-4" />Sign Out
        </button>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Create components/dashboard/header.tsx**

```typescript
'use client';
import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface HeaderProps { title: string; description?: string; actions?: React.ReactNode; }

export function Header({ title, description, actions }: HeaderProps) {
  return (
    <header className="h-16 border-b border-border bg-background px-6 flex items-center justify-between">
      <div><h1 className="text-lg font-semibold text-foreground">{title}</h1>{description && <p className="text-sm text-text-secondary">{description}</p>}</div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input placeholder="Search..." className="w-64 pl-9 bg-background-secondary border-border" />
        </div>
        {actions}
        <Button variant="ghost" size="icon"><Bell className="w-4 h-4" /></Button>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Create components/dashboard/metric-card.tsx**

```typescript
import { type LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';

interface MetricCardProps { title: string; value: number; icon: LucideIcon; description?: string; trend?: string; }

export function MetricCard({ title, value, icon: Icon, description, trend }: MetricCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-text-secondary">{title}</p>
            <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            {description && <p className="text-xs text-muted mt-1">{description}</p>}
            {trend && <p className={cn('text-xs mt-1', trend.includes('+') ? 'text-success' : 'text-error')}>{trend}</p>}
          </div>
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center"><Icon className="w-5 h-5 text-accent" /></div>
        </div>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 4: Create components/layout/app-shell.tsx**

```typescript
import { type ReactNode } from 'react';
import { Sidebar } from '@/components/dashboard/sidebar';
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
```

- [ ] **Step 5: Create app/dashboard/layout.tsx**

```typescript
import { AppShell } from '@/components/layout/app-shell';
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
```

- [ ] **Step 6: Create app/dashboard/page.tsx**

```typescript
import { createClient } from '@/lib/supabase/server';
import { MetricCard } from '@/components/dashboard/metric-card';
import { redirect } from 'next/navigation';
import { Briefcase, TrendingUp, CheckCircle, Clock } from 'lucide-react';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }

  const { data: jobs } = await supabase.from('jobs').select('*').eq('user_id', user.id);
  const { data: applications } = await supabase.from('applications').select('*').eq('user_id', user.id);

  const totalJobs = jobs?.length || 0;
  const highMatchJobs = jobs?.filter(j => (j.match_score || 0) >= 80).length || 0;
  const readyToApply = jobs?.filter(j => j.status === 'ready_for_manual_apply').length || 0;
  const appliedThisWeek = applications?.filter(a => {
    if (!a.applied_at) return false;
    const appliedDate = new Date(a.applied_at);
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    return appliedDate >= weekAgo;
  }).length || 0;

  return (
    <div className="p-6">
      <div className="mb-6"><h2 className="text-2xl font-bold text-foreground">Dashboard</h2><p className="text-text-secondary">Overview of your job search</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Jobs Found" value={totalJobs} icon={Briefcase} trend="+12% from last week" />
        <MetricCard title="High Match" value={highMatchJobs} icon={TrendingUp} description="Score 80+" />
        <MetricCard title="Ready to Apply" value={readyToApply} icon={CheckCircle} description="Materials ready" />
        <MetricCard title="Applied This Week" value={appliedThisWeek} icon={Clock} description="Manual applications" />
      </div>
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
        <div className="bg-background-card border border-border rounded-lg p-6">
          <p className="text-text-secondary text-center">No recent activity. Start by adding job sources or importing jobs.</p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add components/dashboard/ components/layout/ app/dashboard/
git commit -m "feat: add dashboard layout with sidebar and metric cards"
```

---

## Task 5: Profile Settings Page

**Files:**
- Create: `lib/validators/profile.ts`
- Create: `components/settings/profile-form.tsx`
- Create: `components/settings/resume-form.tsx`
- Create: `app/settings/layout.tsx`
- Create: `app/settings/profile/page.tsx`

- [ ] **Step 1: Create lib/validators/profile.ts**

```typescript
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
```

- [ ] **Step 2: Create components/settings/profile-form.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { profileSchema, type ProfileInput } from '@/lib/validators/profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

interface ProfileFormProps { initialData?: Partial<ProfileInput>; }

export function ProfileForm({ initialData }: ProfileFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ProfileInput>(initialData || {});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const validation = profileSchema.safeParse(formData);
    if (!validation.success) { toast({ title: 'Validation Error', description: 'Please check your inputs', variant: 'destructive' }); setIsLoading(false); return; }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }
    const { error } = await supabase.from('profiles').upsert({ user_id: user.id, ...formData });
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
            <SelectContent><SelectItem value="remote">Remote</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="onsite">On-site</SelectItem><SelectItem value="no_preference">No Preference</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
      <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Profile'}</Button>
    </form>
  );
}
```

- [ ] **Step 3: Create components/settings/resume-form.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { resumeProfileSchema, type ResumeProfileInput } from '@/lib/validators/profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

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
          {formData.skills?.map((skill) => (<span key={skill} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-accent/10 text-accent text-sm">{skill}<button type="button" onClick={() => removeSkill(skill)} className="hover:text-error">&times;</button></span>))}
        </div>
      </div>
      <div className="space-y-2"><Label htmlFor="default_resume_text">Base Resume Text</Label><Textarea id="default_resume_text" placeholder="Paste your base resume text here for AI tailoring..." value={formData.default_resume_text || ''} onChange={(e) => setFormData({ ...formData, default_resume_text: e.target.value })} rows={10} /></div>
      <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Resume'}</Button>
    </form>
  );
}
```

- [ ] **Step 4: Create app/settings/layout.tsx**

```typescript
import { AppShell } from '@/components/layout/app-shell';
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
```

- [ ] **Step 5: Create app/settings/profile/page.tsx**

```typescript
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
          <TabsContent value="profile" className="mt-6"><div className="bg-background-card border border-border rounded-lg p-6"><ProfileForm initialData={profile} /></div></TabsContent>
          <TabsContent value="resume" className="mt-6"><div className="bg-background-card border border-border rounded-lg p-6"><ResumeForm initialData={resumeProfile} /></div></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add lib/validators/profile.ts components/settings/ app/settings/
git commit -m "feat: add profile settings page with tabs"
```

---

## Task 6: Job List Page + Table

**Files:**
- Create: `lib/validators/job.ts`
- Create: `components/jobs/job-filters.tsx`
- Create: `components/jobs/job-table.tsx`
- Create: `app/jobs/page.tsx`

- [ ] **Step 1: Create lib/validators/job.ts**

```typescript
import { z } from 'zod';
export const jobSchema = z.object({
  source: z.enum(['greenhouse', 'lever', 'manual', 'linkedin_placeholder']),
  source_job_id: z.string(),
  company: z.string().min(1, 'Company is required'),
  title: z.string().min(1, 'Title is required'),
  location: z.string().optional(),
  remote_type: z.enum(['remote', 'hybrid', 'onsite', 'no_preference']).optional(),
  job_url: z.string().url().optional().or(z.literal('')),
  description: z.string().optional(),
  department: z.string().optional(),
  employment_type: z.string().optional()
});
export type JobInput = z.infer<typeof jobSchema>;
```

- [ ] **Step 2: Create components/jobs/job-filters.tsx**

```typescript
'use client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

interface JobFiltersProps {
  filters: { source: string; status: string; minScore: string; search: string; };
  onFilterChange: (key: string, value: string) => void;
}

export function JobFilters({ filters, onFilterChange }: JobFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4 p-4 bg-background-card border border-border rounded-lg">
      <div className="space-y-1"><Label className="text-xs text-muted">Source</Label>
        <Select value={filters.source} onValueChange={(v) => onFilterChange('source', v)}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Sources</SelectItem><SelectItem value="greenhouse">Greenhouse</SelectItem><SelectItem value="lever">Lever</SelectItem><SelectItem value="manual">Manual</SelectItem></SelectContent>
        </Select>
      </div>
      <div className="space-y-1"><Label className="text-xs text-muted">Status</Label>
        <Select value={filters.status} onValueChange={(v) => onFilterChange('status', v)}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="new">New</SelectItem><SelectItem value="scored">Scored</SelectItem><SelectItem value="ready_for_manual_apply">Ready to Apply</SelectItem><SelectItem value="applied">Applied</SelectItem><SelectItem value="rejected">Rejected</SelectItem><SelectItem value="interviewing">Interviewing</SelectItem><SelectItem value="offer">Offer</SelectItem></SelectContent>
        </Select>
      </div>
      <div className="space-y-1"><Label className="text-xs text-muted">Min Score</Label><Input type="number" min="0" max="100" placeholder="0" className="w-20" value={filters.minScore} onChange={(e) => onFilterChange('minScore', e.target.value)} /></div>
      <div className="space-y-1 flex-1 min-w-[200px]"><Label className="text-xs text-muted">Search</Label><Input placeholder="Search jobs..." value={filters.search} onChange={(e) => onFilterChange('search', e.target.value)} /></div>
    </div>
  );
}
```

- [ ] **Step 3: Create components/jobs/job-table.tsx**

```typescript
'use client';
import Link from 'next/link';
import { Job } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatRelativeTime, getScoreColor } from '@/lib/utils/format';
import { ExternalLink, MoreHorizontal } from 'lucide-react';

interface JobTableProps { jobs: Job[]; }

const statusColors: Record<string, string> = {
  new: 'bg-info/10 text-info', scored: 'bg-accent/10 text-accent',
  ready_for_manual_apply: 'bg-success/10 text-success', applied: 'bg-accent/10 text-accent',
  rejected: 'bg-error/10 text-error', interviewing: 'bg-warning/10 text-warning',
  offer: 'bg-success/10 text-success', declined: 'bg-muted text-muted'
};

export function JobTable({ jobs }: JobTableProps) {
  if (jobs.length === 0) {
    return (
      <Card><CardContent className="flex flex-col items-center justify-center py-12"><p className="text-text-secondary mb-4">No jobs found</p><p className="text-sm text-muted">Add job sources or import jobs manually to get started</p></CardContent></Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Jobs ({jobs.length})</CardTitle></CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Company</TableHead><TableHead>Title</TableHead><TableHead>Location</TableHead><TableHead>Score</TableHead><TableHead>Status</TableHead><TableHead>Added</TableHead><TableHead className="w-12"></TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell className="font-medium">{job.company}</TableCell>
                <TableCell>{job.title}</TableCell>
                <TableCell className="text-text-secondary">{job.location || '-'}</TableCell>
                <TableCell>{job.match_score !== null ? <span className={getScoreColor(job.match_score)}>{job.match_score}%</span> : <span className="text-muted">-</span>}</TableCell>
                <TableCell><Badge className={statusColors[job.status] || ''}>{job.status.replace(/_/g, ' ')}</Badge></TableCell>
                <TableCell className="text-text-secondary text-sm">{formatRelativeTime(job.discovered_at)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {job.job_url && (<Button variant="ghost" size="icon" asChild><a href={job.job_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4" /></a></Button>)}
                    <Button variant="ghost" size="icon" asChild><Link href={`/jobs/${job.id}`}><MoreHorizontal className="w-4 h-4" /></Link></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 4: Create app/jobs/page.tsx**

```typescript
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/dashboard/header';
import { JobTable } from '@/components/jobs/job-table';
import { JobFilters } from '@/components/jobs/job-filters';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

interface SearchParams { source?: string; status?: string; minScore?: string; search?: string; }

export default async function JobsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }

  const params = await searchParams;
  let query = supabase.from('jobs').select('*').eq('user_id', user.id).order('discovered_at', { ascending: false });
  if (params.source && params.source !== 'all') { query = query.eq('source', params.source); }
  if (params.status && params.status !== 'all') { query = query.eq('status', params.status); }
  if (params.minScore) { query = query.gte('match_score', parseInt(params.minScore)); }
  if (params.search) { query = query.or(`company.ilike.%${params.search}%,title.ilike.%${params.search}%`); }

  const { data: jobs } = await query;

  return (
    <div>
      <Header title="Jobs" description="Track and manage your job applications" actions={<Button asChild><Link href="/settings/sources"><Plus className="w-4 h-4 mr-2" />Add Jobs</Link></Button>} />
      <div className="p-6 space-y-4">
        <JobFilters filters={{ source: params.source || 'all', status: params.status || 'all', minScore: params.minScore || '', search: params.search || '' }} onFilterChange={() => {}} />
        <JobTable jobs={jobs || []} />
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add components/jobs/ app/jobs/ lib/validators/job.ts
git commit -m "feat: add job list page with filtering table"
```

---

## Task 7: Job Detail Page

**Files:**
- Create: `components/jobs/score-panel.tsx`
- Create: `components/jobs/job-detail.tsx`
- Create: `app/jobs/[id]/page.tsx`

- [ ] **Step 1: Create components/jobs/score-panel.tsx**

```typescript
'use client';
import { JobScore } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getPriorityLabel } from '@/lib/utils/format';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface ScorePanelProps { score: JobScore | null; }

export function ScorePanel({ score }: ScorePanelProps) {
  if (!score) {
    return (
      <Card><CardContent className="flex flex-col items-center justify-center py-8 text-center"><p className="text-text-secondary mb-2">No score yet</p><p className="text-sm text-muted">Run AI scoring to get match analysis</p></CardContent></Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-base">Match Score</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4"><span className="text-4xl font-bold">{score.match_score}%</span><div className="flex-1"><Progress value={score.match_score} className="h-2" /></div></div>
          {score.application_priority && <Badge className="mt-3" variant="outline">{getPriorityLabel(score.application_priority)}</Badge>}
        </CardContent>
      </Card>
      {score.role_summary && <Card><CardHeader><CardTitle className="text-base">Role Summary</CardTitle></CardHeader><CardContent><p className="text-sm text-text-secondary">{score.role_summary}</p></CardContent></Card>}
      {score.match_reasons && score.match_reasons.length > 0 && (
        <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" />Match Reasons</CardTitle></CardHeader>
          <CardContent><ul className="space-y-2">{score.match_reasons.map((reason, i) => (<li key={i} className="text-sm text-text-secondary flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success mt-0.5 shrink-0" />{reason}</li>))}</ul></CardContent>
        </Card>
      )}
      {score.missing_skills && score.missing_skills.length > 0 && (
        <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><XCircle className="w-4 h-4 text-error" />Missing Skills</CardTitle></CardHeader>
          <CardContent><div className="flex flex-wrap gap-2">{score.missing_skills.map((skill) => (<Badge key={skill} variant="destructive">{skill}</Badge>))}</div></CardContent>
        </Card>
      )}
      {score.risk_flags && score.risk_flags.length > 0 && (
        <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-warning" />Risk Flags</CardTitle></CardHeader>
          <CardContent><ul className="space-y-2">{score.risk_flags.map((flag, i) => (<li key={i} className="text-sm text-warning flex items-start gap-2"><AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />{flag}</li>))}</ul></CardContent>
        </Card>
      )}
      {score.resume_angle && <Card><CardHeader><CardTitle className="text-base">Resume Angle</CardTitle></CardHeader><CardContent><p className="text-sm text-text-secondary">{score.resume_angle}</p></CardContent></Card>}
    </div>
  );
}
```

- [ ] **Step 2: Create components/jobs/job-detail.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Job } from '@/types/database';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScorePanel } from './score-panel';
import { formatDate } from '@/lib/utils/format';
import { ExternalLink, Sparkles, FileText, Send } from 'lucide-react';
import { scoreJobAction } from '@/app/actions/score-job';
import { useToast } from '@/components/ui/use-toast';

interface JobDetailProps { job: Job; score: unknown; }

const statusColors: Record<string, string> = {
  new: 'bg-info/10 text-info', scored: 'bg-accent/10 text-accent',
  ready_for_manual_apply: 'bg-success/10 text-success', applied: 'bg-accent/10 text-accent',
  rejected: 'bg-error/10 text-error', interviewing: 'bg-warning/10 text-warning',
  offer: 'bg-success/10 text-success', declined: 'bg-muted text-muted'
};

export function JobDetail({ job, score }: JobDetailProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isScoring, setIsScoring] = useState(false);

  const handleScore = async () => {
    setIsScoring(true);
    const result = await scoreJobAction(job.id);
    if (result.success) { toast({ title: 'Success', description: 'Job scored successfully' }); router.refresh(); }
    else { toast({ title: 'Error', description: result.error, variant: 'destructive' }); }
    setIsScoring(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div><CardTitle className="text-xl">{job.title}</CardTitle><p className="text-text-secondary mt-1">{job.company}</p></div>
              <Badge className={statusColors[job.status] || ''}>{job.status.replace(/_/g, ' ')}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
              {job.location && <span>{job.location}</span>}
              {job.remote_type && <span className="px-2 py-1 rounded bg-background-card text-xs">{job.remote_type}</span>}
              {job.department && <span>Dept: {job.department}</span>}
              {job.employment_type && <span>{job.employment_type}</span>}
            </div>
            {job.job_url && (<Button variant="secondary" asChild><a href={job.job_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4 mr-2" />View Original Posting</a></Button>)}
            <Separator />
            <div><h3 className="font-semibold mb-2">Job Description</h3><div className="text-sm text-text-secondary whitespace-pre-wrap">{job.description || 'No description available'}</div></div>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="text-base">Actions</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button onClick={handleScore} disabled={isScoring}><Sparkles className="w-4 h-4 mr-2" />{isScoring ? 'Scoring...' : 'Score with AI'}</Button>
            <Button variant="secondary"><FileText className="w-4 h-4 mr-2" />Tailor Resume</Button>
            <Button variant="secondary"><Send className="w-4 h-4 mr-2" />Generate Materials</Button>
          </CardContent>
        </Card>
      </div>
      <div className="space-y-6">
        <ScorePanel score={score as any} />
        <Card><CardContent className="pt-6">
          <div className="text-sm space-y-2">
            <div className="flex justify-between"><span className="text-muted">Source</span><span className="capitalize">{job.source}</span></div>
            <div className="flex justify-between"><span className="text-muted">Discovered</span><span>{formatDate(job.discovered_at)}</span></div>
          </div>
        </CardContent></Card>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create app/jobs/[id]/page.tsx**

```typescript
import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { JobDetail } from '@/components/jobs/job-detail';

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }

  const { id } = await params;
  const { data: job } = await supabase.from('jobs').select('*').eq('id', id).eq('user_id', user.id).single();
  if (!job) { notFound(); }

  const { data: score } = await supabase.from('job_scores').select('*').eq('job_id', id).single();

  return (
    <div className="p-6"><JobDetail job={job} score={score} /></div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add components/jobs/ app/jobs/\\[id\\]/
git commit -m "feat: add job detail page with score panel"
```

---

## Task 8: Manual Job Importer + Sources Page

**Files:**
- Create: `components/sources/manual-import-form.tsx`
- Create: `app/settings/sources/page.tsx`

- [ ] **Step 1: Create components/sources/manual-import-form.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { jobSchema } from '@/lib/validators/job';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ManualImportForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ company: '', title: '', location: '', remote_type: '', job_url: '', description: '', department: '', employment_type: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }
    const { error } = await supabase.from('jobs').insert({
      user_id: user.id, source: 'manual', source_job_id: `manual-${Date.now()}`,
      company: formData.company, title: formData.title,
      location: formData.location || null, remote_type: formData.remote_type as any || null,
      job_url: formData.job_url || null, description: formData.description || null,
      department: formData.department || null, employment_type: formData.employment_type || null,
      status: 'new'
    });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    else { toast({ title: 'Success', description: 'Job imported successfully' }); router.refresh(); setFormData({ company: '', title: '', location: '', remote_type: '', job_url: '', description: '', department: '', employment_type: '' }); }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader><CardTitle>Manual Import</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label htmlFor="company">Company *</Label><Input id="company" value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="title">Job Title *</Label><Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="remote_type">Remote Type</Label>
              <Select value={formData.remote_type} onValueChange={(v) => setFormData({ ...formData, remote_type: v })}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent><SelectItem value="remote">Remote</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="onsite">On-site</SelectItem><SelectItem value="no_preference">No Preference</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label htmlFor="job_url">Job URL</Label><Input id="job_url" type="url" value={formData.job_url} onChange={(e) => setFormData({ ...formData, job_url: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="department">Department</Label><Input id="department" value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="employment_type">Employment Type</Label><Input id="employment_type" value={formData.employment_type} onChange={(e) => setFormData({ ...formData, employment_type: e.target.value })} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="description">Job Description</Label><Textarea id="description" rows={6} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} /></div>
          <Button type="submit" disabled={isLoading}>{isLoading ? 'Importing...' : 'Import Job'}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 2: Create app/settings/sources/page.tsx**

```typescript
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/dashboard/header';
import { ManualImportForm } from '@/components/sources/manual-import-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link2 } from 'lucide-react';

export default async function SourcesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }
  const { data: sources } = await supabase.from('job_sources').select('*').eq('user_id', user.id);

  return (
    <div>
      <Header title="Job Sources" description="Manage your job sources and import jobs" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Link2 className="w-4 h-4" />Connected Sources</CardTitle></CardHeader>
            <CardContent>
              {sources && sources.length > 0 ? (
                <div className="space-y-3">{sources.map((source) => (
                  <div key={source.id} className="flex items-center justify-between p-3 bg-background-secondary rounded-lg">
                    <div><p className="font-medium">{source.name}</p><p className="text-sm text-muted capitalize">{source.source_type}</p></div>
                    <div className="flex items-center gap-2">
                      {source.is_active && <span className="w-2 h-2 rounded-full bg-success" />}
                      {source.last_synced_at && <span className="text-xs text-muted">Synced {new Date(source.last_synced_at).toLocaleDateString()}</span>}
                    </div>
                  </div>
                ))}</div>
              ) : <p className="text-text-secondary text-center py-4">No sources connected yet</p>}
            </CardContent>
          </Card>
          <ManualImportForm />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add components/sources/ app/settings/sources/
git commit -m "feat: add manual job importer and sources page"
```

---

## Task 9: Greenhouse + Lever Connectors

**Files:**
- Create: `lib/sources/greenhouse.ts`
- Create: `lib/sources/lever.ts`
- Create: `components/sources/greenhouse-form.tsx`
- Create: `components/sources/lever-form.tsx`
- Create: `app/api/jobs/sync/route.ts`

- [ ] **Step 1: Create lib/sources/greenhouse.ts**

```typescript
import { createClient } from '@/lib/supabase/server';

interface GreenhouseJob { id: number; title: string; updated_at: string; location: { name: string }; content: string; departments: { name: string }[]; }
interface GreenhouseResponse { jobs: GreenhouseJob[]; }

export async function fetchGreenhouseJobs(boardToken: string): Promise<GreenhouseJob[]> {
  const response = await fetch(`https://boards-api.greenhouse.io/v1/boards/${boardToken}/jobs`, { next: { revalidate: 0 } });
  if (!response.ok) { throw new Error(`Failed to fetch Greenhouse jobs: ${response.statusText}`); }
  const data: GreenhouseResponse = await response.json();
  return data.jobs;
}

export async function syncGreenhouseJobs(userId: string, boardToken: string, sourceName: string) {
  const supabase = await createClient();
  await supabase.from('job_sources').upsert({ user_id: userId, source_type: 'greenhouse', name: sourceName, config: { board_token: boardToken }, is_active: true, last_synced_at: new Date().toISOString() }, { onConflict: 'user_id,source_type' });
  const jobs = await fetchGreenhouseJobs(boardToken);
  for (const job of jobs) {
    await supabase.from('jobs').upsert({ user_id: userId, source: 'greenhouse', source_job_id: job.id.toString(), company: sourceName, title: job.title, location: job.location?.name || null, job_url: `https://boards.greenhouse.io/${boardToken}/jobs/${job.id}`, description: job.content || null, department: job.departments?.[0]?.name || null, status: 'new' }, { onConflict: 'user_id,source,source_job_id' });
  }
  return { imported: jobs.length };
}
```

- [ ] **Step 2: Create lib/sources/lever.ts**

```typescript
import { createClient } from '@/lib/supabase/server';

interface LeverJob { id: string; text: string; categories: { commitment: string; location: string; department: string; }; description: string; descriptionPlain: string; hostedUrl: string; }

export async function fetchLeverJobs(boardName: string): Promise<LeverJob[]> {
  const response = await fetch(`https://api.lever.co/v0/postings/${boardName}?mode=json`, { next: { revalidate: 0 } });
  if (!response.ok) { throw new Error(`Failed to fetch Lever jobs: ${response.statusText}`); }
  return response.json();
}

export async function syncLeverJobs(userId: string, boardName: string, sourceName: string) {
  const supabase = await createClient();
  await supabase.from('job_sources').upsert({ user_id: userId, source_type: 'lever', name: sourceName, config: { board_name: boardName }, is_active: true, last_synced_at: new Date().toISOString() }, { onConflict: 'user_id,source_type' });
  const jobs = await fetchLeverJobs(boardName);
  for (const job of jobs) {
    await supabase.from('jobs').upsert({ user_id: userId, source: 'lever', source_job_id: job.id, company: sourceName, title: job.text, location: job.categories.location || null, job_url: job.hostedUrl || null, description: job.descriptionPlain || job.description || null, department: job.categories.department || null, employment_type: job.categories.commitment || null, status: 'new' }, { onConflict: 'user_id,source,source_job_id' });
  }
  return { imported: jobs.length };
}
```

- [ ] **Step 3: Create components/sources/greenhouse-form.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

export function GreenhouseForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ boardToken: '', name: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (!formData.boardToken || !formData.name) { toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' }); setIsLoading(false); return; }
    try {
      const response = await fetch('/api/jobs/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: 'greenhouse', boardToken: formData.boardToken, name: formData.name }) });
      const result = await response.json();
      if (!response.ok) { throw new Error(result.error || 'Sync failed'); }
      toast({ title: 'Success', description: `Imported ${result.imported} jobs from ${formData.name}` });
      router.refresh();
      setFormData({ boardToken: '', name: '' });
    } catch (error: any) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Briefcase className="w-4 h-4" />Greenhouse</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="greenhouse-name">Company Name</Label><Input id="greenhouse-name" placeholder="e.g., Stripe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="greenhouse-token">Board Token</Label><Input id="greenhouse-token" placeholder="e.g., stripe" value={formData.boardToken} onChange={(e) => setFormData({ ...formData, boardToken: e.target.value })} /><p className="text-xs text-muted">Found in your Greenhouse board URL: company.greenhouse.io/{'{token}'}</p></div>
          <Button type="submit" disabled={isLoading}>{isLoading ? 'Syncing...' : 'Sync Jobs'}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 4: Create components/sources/lever-form.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

export function LeverForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ boardName: '', name: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (!formData.boardName || !formData.name) { toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' }); setIsLoading(false); return; }
    try {
      const response = await fetch('/api/jobs/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: 'lever', boardName: formData.boardName, name: formData.name }) });
      const result = await response.json();
      if (!response.ok) { throw new Error(result.error || 'Sync failed'); }
      toast({ title: 'Success', description: `Imported ${result.imported} jobs from ${formData.name}` });
      router.refresh();
      setFormData({ boardName: '', name: '' });
    } catch (error: any) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Briefcase className="w-4 h-4" />Lever</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="lever-name">Company Name</Label><Input id="lever-name" placeholder="e.g., Vercel" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="lever-board">Board Name</Label><Input id="lever-board" placeholder="e.g., vercel" value={formData.boardName} onChange={(e) => setFormData({ ...formData, boardName: e.target.value })} /><p className="text-xs text-muted">Found in your Lever board URL: company.com/careers?lever-board={'{boardName}'}</p></div>
          <Button type="submit" disabled={isLoading}>{isLoading ? 'Syncing...' : 'Sync Jobs'}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 5: Create app/api/jobs/sync/route.ts**

```typescript
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { syncGreenhouseJobs } from '@/lib/sources/greenhouse';
import { syncLeverJobs } from '@/lib/sources/lever';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); }
    const body = await request.json();
    const { source, boardToken, boardName, name } = body;
    if (source === 'greenhouse') {
      if (!boardToken || !name) { return NextResponse.json({ error: 'Missing required fields' }, { status: 400 }); }
      return NextResponse.json(await syncGreenhouseJobs(user.id, boardToken, name));
    }
    if (source === 'lever') {
      if (!boardName || !name) { return NextResponse.json({ error: 'Missing required fields' }, { status: 400 }); }
      return NextResponse.json(await syncLeverJobs(user.id, boardName, name));
    }
    return NextResponse.json({ error: 'Invalid source' }, { status: 400 });
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
```

- [ ] **Step 6: Update app/settings/sources/page.tsx to include both forms**

```typescript
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/dashboard/header';
import { ManualImportForm } from '@/components/sources/manual-import-form';
import { GreenhouseForm } from '@/components/sources/greenhouse-form';
import { LeverForm } from '@/components/sources/lever-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link2 } from 'lucide-react';

export default async function SourcesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }
  const { data: sources } = await supabase.from('job_sources').select('*').eq('user_id', user.id);

  return (
    <div>
      <Header title="Job Sources" description="Manage your job sources and import jobs" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Link2 className="w-4 h-4" />Connected Sources</CardTitle></CardHeader>
            <CardContent>
              {sources && sources.length > 0 ? (
                <div className="space-y-3">{sources.map((source) => (
                  <div key={source.id} className="flex items-center justify-between p-3 bg-background-secondary rounded-lg">
                    <div><p className="font-medium">{source.name}</p><p className="text-sm text-muted capitalize">{source.source_type}</p></div>
                    <div className="flex items-center gap-2">
                      {source.is_active && <span className="w-2 h-2 rounded-full bg-success" />}
                      {source.last_synced_at && <span className="text-xs text-muted">Synced {new Date(source.last_synced_at).toLocaleDateString()}</span>}
                    </div>
                  </div>
                ))}</div>
              ) : <p className="text-text-secondary text-center py-4">No sources connected yet</p>}
            </CardContent>
          </Card>
          <ManualImportForm />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GreenhouseForm />
          <LeverForm />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add lib/sources/ components/sources/ app/api/jobs/sync/route.ts app/settings/sources/
git commit -m "feat: add Greenhouse and Lever connectors for job syncing"
```

---

## Task 10: AI Provider Interface + Mock Mode

**Files:**
- Create: `types/ai.ts`
- Create: `lib/ai/provider.ts`
- Create: `lib/ai/mock.ts`
- Create: `lib/ai/minimax.ts`

- [ ] **Step 1: Create types/ai.ts**

```typescript
import type { Job, Profile, ResumeProfile } from './database';

export interface JobScoreInput { job: Job; profile: Profile; resume: ResumeProfile; }
export interface JobScoreOutput { match_score: number; role_summary: string; match_reasons: string[]; missing_skills: string[]; risk_flags: string[]; resume_angle: string; application_priority: 'high' | 'medium' | 'low'; }
export interface ResumeTailoringInput { job: Job; profile: Profile; resume: ResumeProfile; }
export interface ResumeTailoringOutput { tailored_summary: string; tailored_skills_ordering: string[]; tailored_experience_bullets: string[]; tailored_project_bullets: string[]; ats_keywords_included: string[]; ats_keywords_missing: string[]; honesty_warnings: string[]; }
export interface ApplicationMaterialsInput { job: Job; profile: Profile; resume: ResumeProfile; }
export interface ApplicationMaterialsOutput { cover_letter: string; recruiter_message: string; common_answers: Record<string, string>; checklist: string[]; }
export interface AIProvider {
  scoreJob(input: JobScoreInput): Promise<JobScoreOutput>;
  tailorResume(input: ResumeTailoringInput): Promise<ResumeTailoringOutput>;
  generateMaterials(input: ApplicationMaterialsInput): Promise<ApplicationMaterialsOutput>;
}
```

- [ ] **Step 2: Create lib/ai/provider.ts**

```typescript
import type { AIProvider } from '@/types/ai';
import { MockAIProvider } from './mock';
import { MiniMaxAIProvider } from './minimax';

let providerInstance: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (providerInstance) { return providerInstance; }
  if (process.env.MINIMAX_API_KEY) {
    providerInstance = new MiniMaxAIProvider(process.env.MINIMAX_API_KEY, process.env.MINIMAX_GROUP_ID);
  } else {
    console.warn('MINIMAX_API_KEY not set, using mock AI provider');
    providerInstance = new MockAIProvider();
  }
  return providerInstance;
}
export type { AIProvider };
```

- [ ] **Step 3: Create lib/ai/mock.ts**

```typescript
import type { AIProvider, JobScoreInput, JobScoreOutput, ResumeTailoringInput, ResumeTailoringOutput, ApplicationMaterialsInput, ApplicationMaterialsOutput } from '@/types/ai';

export class MockAIProvider implements AIProvider {
  async scoreJob(input: JobScoreInput): Promise<JobScoreOutput> {
    await new Promise(resolve => setTimeout(resolve, 500));
    const resumeSkills = input.resume?.skills || [];
    const jobDescription = input.job.description || '';
    const skillMatches = resumeSkills.filter(skill => jobDescription.toLowerCase().includes(skill.toLowerCase())).length;
    const matchScore = Math.min(95, Math.round(40 + (skillMatches / Math.max(resumeSkills.length, 1)) * 50 + Math.random() * 10));
    const matchReasons = [`${skillMatches} of your skills match the job requirements`, 'Your experience aligns with the role expectations', resumeSkills.length > 5 ? 'Diverse skill set relevant to this position' : 'Focused skill set matching core requirements'];
    const missingSkills = ['Kubernetes', 'AWS', 'GraphQL'].filter(skill => !resumeSkills.some(s => s.toLowerCase().includes(skill.toLowerCase()))).slice(0, 3);
    const riskFlags = matchScore < 60 ? ['Lower match score, ensure you meet minimum requirements'] : [];
    return { match_score: matchScore, role_summary: `This ${input.job.title} role at ${input.job.company} focuses on key responsibilities that align well with your background.`, match_reasons: matchReasons, missing_skills: missingSkills, risk_flags: riskFlags, resume_angle: `Highlight your ${resumeSkills.slice(0, 3).join(', ')} experience.`, application_priority: matchScore >= 80 ? 'high' : matchScore >= 60 ? 'medium' : 'low' };
  }

  async tailorResume(input: ResumeTailoringInput): Promise<ResumeTailoringOutput> {
    await new Promise(resolve => setTimeout(resolve, 800));
    const skills = input.resume?.skills || [];
    const orderedSkills = [...skills].sort((a, b) => {
      const aMatch = input.job.description?.toLowerCase().includes(a.toLowerCase()) ? 1 : 0;
      const bMatch = input.job.description?.toLowerCase().includes(b.toLowerCase()) ? 1 : 0;
      return bMatch - aMatch;
    });
    const atsKeywords = ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'AWS', 'Docker', 'Git'];
    const included = atsKeywords.filter(k => input.job.description?.toLowerCase().includes(k.toLowerCase()));
    const missing = atsKeywords.filter(k => !input.job.description?.toLowerCase().includes(k.toLowerCase()));
    return { tailored_summary: input.resume?.profile_summary || 'Experienced professional.', tailored_skills_ordering: orderedSkills, tailored_experience_bullets: ['Led development of scalable applications', 'Implemented CI/CD pipelines'], tailored_project_bullets: ['Built a real-time notification system', 'Developed RESTful APIs'], ats_keywords_included: included, ats_keywords_missing: missing, honesty_warnings: missing.length > 3 ? ['Consider gaining experience with: ' + missing.slice(0, 3).join(', ')] : [] };
  }

  async generateMaterials(input: ApplicationMaterialsInput): Promise<ApplicationMaterialsOutput> {
    await new Promise(resolve => setTimeout(resolve, 600));
    return { cover_letter: `Dear Hiring Manager,\n\nI am writing to express my strong interest in the ${input.job.title} position at ${input.job.company}.`, recruiter_message: `Hi,\n\nI recently applied for the ${input.job.title} role.`, common_answers: { 'Why do you want to work here?': `I am drawn to ${input.job.company} because of its innovative approach.`, 'What are your strengths?': 'My key strengths include strong technical expertise.' }, checklist: ['Review job description', 'Update resume', 'Prepare cover letter'] };
  }
}
```

- [ ] **Step 4: Create lib/ai/minimax.ts**

```typescript
import type { AIProvider, JobScoreInput, JobScoreOutput, ResumeTailoringInput, ResumeTailoringOutput, ApplicationMaterialsInput, ApplicationMaterialsOutput } from '@/types/ai';

export class MiniMaxAIProvider implements AIProvider {
  private apiKey: string;
  private groupId?: string;
  constructor(apiKey: string, groupId?: string) { this.apiKey = apiKey; this.groupId = groupId; }

  private async makeRequest(prompt: string): Promise<string> {
    const response = await fetch('https://api.minimax.chat/v1/text/chatcompletion_pro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${this.apiKey}` },
      body: JSON.stringify({ model: 'abab6.5s-chat', messages: [{ role: 'system', content: 'You are an expert job application advisor.' }, { role: 'user', content: prompt }], group_id: this.groupId })
    });
    if (!response.ok) { throw new Error(`MiniMax API error: ${response.statusText}`); }
    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  }

  async scoreJob(input: JobScoreInput): Promise<JobScoreOutput> {
    const prompt = `Score this job. Return JSON with: match_score (0-100), role_summary, match_reasons[], missing_skills[], risk_flags[], resume_angle, application_priority (high/medium/low).\n\nJob: ${input.job.title} at ${input.job.company}\nDescription: ${input.job.description?.slice(0, 1000) || 'N/A'}\nCandidate Skills: ${input.resume?.skills?.join(', ') || 'N/A'}`;
    try { return JSON.parse(await this.makeRequest(prompt)); }
    catch { return { match_score: 50, role_summary: 'Unable to analyze.', match_reasons: [], missing_skills: [], risk_flags: ['Analysis failed'], resume_angle: 'Review manually.', application_priority: 'medium' }; }
  }

  async tailorResume(input: ResumeTailoringInput): Promise<ResumeTailoringOutput> {
    const prompt = `Tailor resume. Return JSON with: tailored_summary, tailored_skills_ordering[], tailored_experience_bullets[], ats_keywords_included[], ats_keywords_missing[], honesty_warnings[].\n\nJob: ${input.job.title}\nSkills: ${input.resume?.skills?.join(', ') || 'N/A'}`;
    try { return JSON.parse(await this.makeRequest(prompt)); }
    catch { return { tailored_summary: input.resume?.profile_summary || '', tailored_skills_ordering: input.resume?.skills || [], tailored_experience_bullets: [], tailored_project_bullets: [], ats_keywords_included: [], ats_keywords_missing: [], honesty_warnings: ['Tailoring failed'] }; }
  }

  async generateMaterials(input: ApplicationMaterialsInput): Promise<ApplicationMaterialsOutput> {
    const prompt = `Generate materials. Return JSON with: cover_letter, recruiter_message, common_answers{question:answer}, checklist[].\n\nJob: ${input.job.title} at ${input.job.company}`;
    try { return JSON.parse(await this.makeRequest(prompt)); }
    catch { return { cover_letter: 'Generation failed.', recruiter_message: 'Generation failed.', common_answers: {}, checklist: ['Write manually'] }; }
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add types/ai.ts lib/ai/
git commit -m "feat: add AI provider interface with mock and MiniMax implementations"
```

---

## Task 11: AI Scoring + Server Actions

**Files:**
- Create: `lib/scoring/engine.ts`
- Create: `app/actions/score-job.ts`

- [ ] **Step 1: Create lib/scoring/engine.ts**

```typescript
import { createClient } from '@/lib/supabase/server';
import { getAIProvider } from '@/lib/ai/provider';
import type { JobScoreOutput } from '@/types/ai';

export async function scoreJobWithAI(jobId: string): Promise<JobScoreOutput> {
  const supabase = await createClient();
  const provider = getAIProvider();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: job } = await supabase.from('jobs').select('*').eq('id', jobId).eq('user_id', user.id).single();
  if (!job) throw new Error('Job not found');

  const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
  const { data: resume } = await supabase.from('resume_profiles').select('*').eq('user_id', user.id).single();

  const scoreResult = await provider.scoreJob({ job, profile: profile || {} as any, resume: resume || { skills: [], experience: [], projects: [], education: [], certifications: [] } as any });

  const { data: existingScore } = await supabase.from('job_scores').select('id').eq('job_id', jobId).single();
  if (existingScore) {
    await supabase.from('job_scores').update({ match_score: scoreResult.match_score, role_summary: scoreResult.role_summary, match_reasons: scoreResult.match_reasons, missing_skills: scoreResult.missing_skills, risk_flags: scoreResult.risk_flags, resume_angle: scoreResult.resume_angle, application_priority: scoreResult.application_priority }).eq('job_id', jobId);
  } else {
    await supabase.from('job_scores').insert({ job_id: jobId, ...scoreResult });
  }
  await supabase.from('jobs').update({ status: 'scored' }).eq('id', jobId);
  return scoreResult;
}
```

- [ ] **Step 2: Create app/actions/score-job.ts**

```typescript
'use server';
import { revalidatePath } from 'next/cache';
import { scoreJobWithAI } from '@/lib/scoring/engine';

export async function scoreJobAction(jobId: string) {
  try {
    const result = await scoreJobWithAI(jobId);
    revalidatePath(`/jobs/${jobId}`);
    return { success: true, score: result };
  } catch (error: any) { return { success: false, error: error.message }; }
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/scoring/ app/actions/
git commit -m "feat: add AI scoring with server action"
```

---

## Task 12: Resume Tailoring Engine

**Files:**
- Create: `lib/resume/tailor.ts`
- Create: `app/actions/tailor-resume.ts`
- Create: `components/resume/tailor-view.tsx`

- [ ] **Step 1: Create lib/resume/tailor.ts**

```typescript
import { createClient } from '@/lib/supabase/server';
import { getAIProvider } from '@/lib/ai/provider';
import type { ResumeTailoringOutput } from '@/types/ai';

export async function tailorResumeWithAI(jobId: string): Promise<ResumeTailoringOutput> {
  const supabase = await createClient();
  const provider = getAIProvider();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: job } = await supabase.from('jobs').select('*').eq('id', jobId).eq('user_id', user.id).single();
  if (!job) throw new Error('Job not found');

  const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
  const { data: resume } = await supabase.from('resume_profiles').select('*').eq('user_id', user.id).single();

  const tailoring = await provider.tailorResume({ job, profile: profile || {} as any, resume: resume || { skills: [], experience: [], projects: [], education: [], certifications: [] } as any });

  const { data: existingVersion } = await supabase.from('resume_versions').select('version_number').eq('job_id', jobId).order('version_number', { ascending: false }).limit(1).single();
  const nextVersion = (existingVersion?.version_number || 0) + 1;

  await supabase.from('resume_versions').insert({ user_id: user.id, job_id: jobId, version_number: nextVersion, tailored_content: tailoring, is_approved: false });
  return tailoring;
}
```

- [ ] **Step 2: Create app/actions/tailor-resume.ts**

```typescript
'use server';
import { revalidatePath } from 'next/cache';
import { tailorResumeWithAI } from '@/lib/resume/tailor';

export async function tailorResumeAction(jobId: string) {
  try {
    const result = await tailorResumeWithAI(jobId);
    revalidatePath(`/jobs/${jobId}`);
    return { success: true, tailoring: result };
  } catch (error: any) { return { success: false, error: error.message }; }
}
```

- [ ] **Step 3: Create components/resume/tailor-view.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle } from 'lucide-react';
import { tailorResumeAction } from '@/app/actions/tailor-resume';
import { useToast } from '@/components/ui/use-toast';
import type { ResumeTailoring } from '@/types/database';

interface TailorViewProps { jobId: string; initialData?: ResumeTailoring | null; }

export function TailorView({ jobId, initialData }: TailorViewProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isTailoring, setIsTailoring] = useState(false);
  const [tailoring, setTailoring] = useState(initialData);

  const handleTailor = async () => {
    setIsTailoring(true);
    const result = await tailorResumeAction(jobId);
    if (result.success) { setTailoring(result.tailoring); toast({ title: 'Success', description: 'Resume tailored successfully' }); router.refresh(); }
    else { toast({ title: 'Error', description: result.error, variant: 'destructive' }); }
    setIsTailoring(false);
  };

  if (!tailoring) {
    return (<Card><CardContent className="flex flex-col items-center justify-center py-8 text-center"><p className="text-text-secondary mb-4">No tailored resume yet</p><Button onClick={handleTailor} disabled={isTailoring}>{isTailoring ? 'Tailoring...' : 'Tailor Resume with AI'}</Button></CardContent></Card>);
  }

  return (
    <div className="space-y-4">
      <Card><CardHeader><CardTitle className="text-base">Tailored Summary</CardTitle></CardHeader><CardContent><p className="text-sm text-text-secondary">{tailoring.tailored_summary}</p></CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Skills (Reordered)</CardTitle></CardHeader><CardContent><div className="flex flex-wrap gap-2">{tailoring.tailored_skills_ordering.map((skill, i) => (<Badge key={skill} variant={i < 5 ? 'default' : 'outline'}>{skill}</Badge>))}</div></CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Experience Bullets</CardTitle></CardHeader><CardContent><ul className="space-y-2">{tailoring.tailored_experience_bullets.map((bullet, i) => (<li key={i} className="text-sm text-text-secondary flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success mt-0.5 shrink-0" />{bullet}</li>))}</ul></CardContent></Card>
      {tailoring.ats_keywords_included.length > 0 && <Card><CardHeader><CardTitle className="text-base">ATS Keywords Included</CardTitle></CardHeader><CardContent><div className="flex flex-wrap gap-2">{tailoring.ats_keywords_included.map((k) => (<Badge key={k} variant="default">{k}</Badge>))}</div></CardContent></Card>}
      {tailoring.honesty_warnings.length > 0 && <Card><CardHeader><CardTitle className="text-base text-warning">Honesty Warnings</CardTitle></CardHeader><CardContent><ul className="space-y-2">{tailoring.honesty_warnings.map((w, i) => (<li key={i} className="text-sm text-warning">{w}</li>))}</ul></CardContent></Card>}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add lib/resume/ app/actions/ components/resume/
git commit -m "feat: add resume tailoring engine"
```

---

## Task 13: Application Materials Generation

**Files:**
- Create: `lib/applications/materials.ts`
- Create: `app/actions/generate-materials.ts`
- Create: `components/applications/materials-view.tsx`

- [ ] **Step 1: Create lib/applications/materials.ts**

```typescript
import { createClient } from '@/lib/supabase/server';
import { getAIProvider } from '@/lib/ai/provider';
import type { ApplicationMaterialsOutput } from '@/types/ai';

export async function generateMaterialsWithAI(jobId: string): Promise<ApplicationMaterialsOutput> {
  const supabase = await createClient();
  const provider = getAIProvider();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Unauthorized');

  const { data: job } = await supabase.from('jobs').select('*').eq('id', jobId).eq('user_id', user.id).single();
  if (!job) throw new Error('Job not found');

  const { data: profile } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
  const { data: resume } = await supabase.from('resume_profiles').select('*').eq('user_id', user.id).single();

  const materials = await provider.generateMaterials({ job, profile: profile || {} as any, resume: resume || { skills: [], experience: [], projects: [], education: [], certifications: [] } as any });

  await supabase.from('application_materials').upsert({ job_id: jobId, ...materials }, { onConflict: 'job_id' });
  return materials;
}
```

- [ ] **Step 2: Create app/actions/generate-materials.ts**

```typescript
'use server';
import { revalidatePath } from 'next/cache';
import { generateMaterialsWithAI } from '@/lib/applications/materials';

export async function generateMaterialsAction(jobId: string) {
  try {
    const result = await generateMaterialsWithAI(jobId);
    revalidatePath(`/jobs/${jobId}`);
    return { success: true, materials: result };
  } catch (error: any) { return { success: false, error: error.message }; }
}
```

- [ ] **Step 3: Create components/applications/materials-view.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateMaterialsAction } from '@/app/actions/generate-materials';
import { useToast } from '@/components/ui/use-toast';
import type { ApplicationMaterials } from '@/types/database';
import { FileText, Send, CheckCircle } from 'lucide-react';

interface MaterialsViewProps { jobId: string; initialData?: ApplicationMaterials | null; }

export function MaterialsView({ jobId, initialData }: MaterialsViewProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [materials, setMaterials] = useState(initialData);

  const handleGenerate = async () => {
    setIsGenerating(true);
    const result = await generateMaterialsAction(jobId);
    if (result.success) { setMaterials(result.materials); toast({ title: 'Success', description: 'Materials generated successfully' }); router.refresh(); }
    else { toast({ title: 'Error', description: result.error, variant: 'destructive' }); }
    setIsGenerating(false);
  };

  if (!materials) {
    return (<Card><CardContent className="flex flex-col items-center justify-center py-8 text-center"><p className="text-text-secondary mb-4">No materials generated yet</p><Button onClick={handleGenerate} disabled={isGenerating}><FileText className="w-4 h-4 mr-2" />{isGenerating ? 'Generating...' : 'Generate Materials'}</Button></CardContent></Card>);
  }

  return (
    <div className="space-y-4">
      {materials.cover_letter && <Card><CardHeader><CardTitle className="text-base">Cover Letter</CardTitle></CardHeader><CardContent><pre className="text-sm text-text-secondary whitespace-pre-wrap font-sans">{materials.cover_letter}</pre></CardContent></Card>}
      {materials.recruiter_message && <Card><CardHeader><CardTitle className="text-base">Recruiter Message</CardTitle></CardHeader><CardContent><pre className="text-sm text-text-secondary whitespace-pre-wrap font-sans">{materials.recruiter_message}</pre></CardContent></Card>}
      {materials.checklist && materials.checklist.length > 0 && <Card><CardHeader><CardTitle className="text-base">Application Checklist</CardTitle></CardHeader><CardContent><ul className="space-y-2">{materials.checklist.map((item, i) => (<li key={i} className="text-sm text-text-secondary flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success mt-0.5 shrink-0" />{item}</li>))}</ul></CardContent></Card>}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add lib/applications/ app/actions/ components/applications/
git commit -m "feat: add application materials generation"
```

---

## Task 14: Application Tracker

**Files:**
- Create: `lib/applications/tracker.ts`
- Create: `components/applications/timeline.tsx`
- Create: `components/applications/application-form.tsx`
- Create: `app/applications/page.tsx`

- [ ] **Step 1: Create lib/applications/tracker.ts**

```typescript
import { createClient } from '@/lib/supabase/server';
import type { Application, ApplicationEvent } from '@/types/database';

export async function createApplication(jobId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from('applications').insert({ user_id: userId, job_id: jobId, status: 'applied', applied_at: new Date().toISOString() }).select().single();
  if (error) throw new Error(error.message);
  await supabase.from('application_events').insert({ application_id: data.id, event_type: 'status_change', event_data: { from: 'not_applied', to: 'applied' } });
  await supabase.from('jobs').update({ status: 'applied' }).eq('id', jobId);
  return data;
}

export async function updateApplicationStatus(applicationId: string, status: string, userId: string) {
  const supabase = await createClient();
  const { data: app } = await supabase.from('applications').select('*').eq('id', applicationId).eq('user_id', userId).single();
  if (!app) throw new Error('Application not found');

  await supabase.from('applications').update({ status, updated_at: new Date().toISOString() }).eq('id', applicationId);
  await supabase.from('application_events').insert({ application_id: applicationId, event_type: 'status_change', event_data: { from: app.status, to: status } });
}

export async function getApplicationsWithDetails(userId: string) {
  const supabase = await createClient();
  const { data: applications } = await supabase.from('applications').select('*, job:jobs(*)').eq('user_id', userId).order('created_at', { ascending: false });
  return applications || [];
}
```

- [ ] **Step 2: Create components/applications/timeline.tsx**

```typescript
'use client';
import { Application } from '@/types/database';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils/format';
import { CheckCircle, Clock, XCircle, MessageSquare } from 'lucide-react';

interface TimelineProps { applications: (Application & { job?: any })[]; }

const statusConfig: Record<string, { color: string; icon: any; label: string }> = {
  not_applied: { color: 'bg-muted text-muted', icon: Clock, label: 'Not Applied' },
  applied: { color: 'bg-info/10 text-info', icon: CheckCircle, label: 'Applied' },
  screening: { color: 'bg-accent/10 text-accent', icon: MessageSquare, label: 'Screening' },
  interview: { color: 'bg-warning/10 text-warning', icon: MessageSquare, label: 'Interview' },
  offer: { color: 'bg-success/10 text-success', icon: CheckCircle, label: 'Offer' },
  rejected: { color: 'bg-error/10 text-error', icon: XCircle, label: 'Rejected' },
  withdrawn: { color: 'bg-muted text-muted', icon: XCircle, label: 'Withdrawn' }
};

export function Timeline({ applications }: TimelineProps) {
  if (applications.length === 0) {
    return (<Card><CardContent className="flex flex-col items-center justify-center py-12"><p className="text-text-secondary">No applications yet</p><p className="text-sm text-muted mt-2">Apply to jobs to track your progress</p></CardContent></Card>);
  }

  return (
    <div className="space-y-4">
      {applications.map((app) => {
        const config = statusConfig[app.status] || statusConfig.not_applied;
        const Icon = config.icon;
        return (
          <Card key={app.id}>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${config.color}`}><Icon className="w-5 h-5" /></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div><p className="font-medium">{app.job?.title || 'Unknown Job'}</p><p className="text-sm text-text-secondary">{app.job?.company || 'Unknown Company'}</p></div>
                    <Badge className={config.color}>{config.label}</Badge>
                  </div>
                  <div className="mt-2 text-sm text-muted">
                    {app.applied_at && <span>Applied {formatDate(app.applied_at)}</span>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: Create components/applications/application-form.tsx**

```typescript
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Send } from 'lucide-react';

interface ApplicationFormProps { jobId: string; }

export function ApplicationForm({ jobId }: ApplicationFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    setIsLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }
    try {
      const response = await fetch('/api/applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobId }) });
      const result = await response.json();
      if (!response.ok) { throw new Error(result.error || 'Failed to create application'); }
      toast({ title: 'Success', description: 'Application tracked successfully' });
      router.refresh();
    } catch (error: any) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Send className="w-4 h-4" />Track Application</CardTitle></CardHeader>
      <CardContent>
        <p className="text-sm text-text-secondary mb-4">Mark this job as applied to track your progress.</p>
        <Button onClick={handleSubmit} disabled={isLoading}>{isLoading ? 'Tracking...' : 'Mark as Applied'}</Button>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 4: Create app/applications/page.tsx**

```typescript
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/dashboard/header';
import { Timeline } from '@/components/applications/timeline';
import { getApplicationsWithDetails } from '@/lib/applications/tracker';

export default async function ApplicationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) { redirect('/login'); }
  const applications = await getApplicationsWithDetails(user.id);

  return (
    <div>
      <Header title="Applications" description="Track your job application progress" />
      <div className="p-6">
        <Timeline applications={applications} />
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create app/api/applications/route.ts**

```typescript
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createApplication } from '@/lib/applications/tracker';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); }
    const { jobId } = await request.json();
    if (!jobId) { return NextResponse.json({ error: 'Missing jobId' }, { status: 400 }); }
    const application = await createApplication(jobId, user.id);
    return NextResponse.json(application);
  } catch (error: any) { return NextResponse.json({ error: error.message }, { status: 500 }); }
}
```

- [ ] **Step 6: Commit**

```bash
git add lib/applications/ components/applications/ app/applications/ app/api/applications/
git commit -m "feat: add application tracker with timeline"
```

---

## Task 15: Final UI Polish + Empty States

**Files:**
- Modify: `components/ui/empty-state.tsx` (create if missing)
- Add toast provider to app layout

- [ ] **Step 1: Create components/ui/empty-state.tsx**

```typescript
import { type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps { icon: LucideIcon; title: string; description: string; action?: { label: string; onClick?: () => void }; }

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-full bg-background-card flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-muted" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-text-secondary max-w-sm mb-4">{description}</p>
      {action && <Button onClick={action.onClick}>{action.label}</Button>}
    </div>
  );
}
```

- [ ] **Step 2: Add ToastProvider to app/layout.tsx**

```typescript
import { type ReactNode } from 'react';
import { ToastProvider } from '@/components/ui/toast-provider';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Add app/layout.tsx**

```typescript
import { type ReactNode } from 'react';
import { Toaster } from '@/components/ui/toaster';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add components/ui/ app/layout.tsx
git commit -m "feat: add empty states and toast provider"
```

---

## Execution Options

**Plan complete and saved to `docs/superpowers/plans/2026-06-13-jobpilot-plan.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**
