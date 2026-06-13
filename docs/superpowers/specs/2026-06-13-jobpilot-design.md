# JobPilot - AI-Powered Job Application Command Center

## 1. Concept & Vision

JobPilot is a premium SaaS dashboard that transforms job hunting from chaotic spreadsheet tracking into an intelligent command center. It discovers jobs from automation-friendly platforms (Greenhouse, Lever), scores them against the user's profile using AI, prepares tailored application materials, and tracks the entire application pipeline. The experience feels like a mission control center for career acceleration—serious, focused, and powerful.

**Core Philosophy:** No LinkedIn automation in V1. Safe manual importer only. No risky browser automation, scraping, CAPTCHA bypassing, or hidden auto-submit behavior.

---

## 2. Design Language

### Aesthetic Direction
Premium dark SaaS dashboard inspired by Linear, Vercel, and Raycast. Clean, information-dense, with subtle depth through borders and shadows. Not flashy—command center aesthetic.

### Color Palette
- **Background Primary:** `#09090b` (zinc-950)
- **Background Secondary:** `#18181b` (zinc-900)
- **Background Card:** `#27272a` (zinc-800)
- **Border:** `#3f3f46` (zinc-700)
- **Text Primary:** `#fafafa` (zinc-50)
- **Text Secondary:** `#a1a1aa` (zinc-400)
- **Text Muted:** `#71717a` (zinc-500)
- **Accent Primary:** `#6366f1` (indigo-500)
- **Accent Hover:** `#818cf8` (indigo-400)
- **Success:** `#22c55e` (green-500)
- **Warning:** `#f59e0b` (amber-500)
- **Error:** `#ef4444` (red-500)
- **Info:** `#3b82f6` (blue-500)

### Typography
- **Font Family:** Inter (sans-serif)
- **Headings:** 600-700 weight
- **Body:** 400-500 weight
- **Monospace:** JetBrains Mono (for code/IDs)

### Spatial System
- Base unit: 4px
- Card padding: 24px
- Section gaps: 32px
- Page margins: 32px (desktop), 16px (mobile)

### Motion Philosophy
- Subtle, functional transitions (150-200ms ease-out)
- Loading states with skeleton shimmer
- Toast notifications slide in from top-right
- No decorative animations

### Visual Assets
- Lucide React icons (consistent stroke width)
- No emoji in UI
- Status badges with colored dots
- Progress bars for scores

---

## 3. Layout & Structure

### App Shell
```
┌─────────────────────────────────────────────────────────────┐
│  Sidebar (240px)  │         Main Content Area              │
│  ┌─────────────┐ │  ┌─────────────────────────────────┐   │
│  │ Logo        │ │  │  Page Header + Actions           │   │
│  │ Navigation  │ │  ├─────────────────────────────────┤   │
│  │ - Dashboard │ │  │                                 │   │
│  │ - Jobs      │ │  │  Page Content                    │   │
│  │ - Apps      │ │  │                                 │   │
│  │ - Settings  │ │  │                                 │   │
│  │             │ │  │                                 │   │
│  │ User Menu   │ │  │                                 │   │
│  └─────────────┘ │  └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Page Structure
- **Dashboard:** Grid of metric cards + recent activity
- **Jobs:** Filterable table with inline actions
- **Job Detail:** Split view (JD left, AI analysis right)
- **Settings:** Tabbed form sections
- **Applications:** Timeline + filterable list

### Responsive Strategy
- Desktop-first (command center use case)
- Tablet: Collapsible sidebar
- Mobile: Bottom navigation bar

---

## 4. Features & Interactions

### 4.1 Authentication
- Supabase email/password auth
- Protected dashboard routes via middleware
- User-specific data isolation via RLS
- Session persistence with refresh tokens

### 4.2 User Profile Setup
**Settings Page Fields:**
- Full name (text)
- Email (email)
- Phone (tel)
- Location (text)
- LinkedIn URL (url, placeholder disabled)
- GitHub URL (url)
- Portfolio URL (url)
- Target roles (text array)
- Preferred locations (text array)
- Remote preference (enum: remote/hybrid/onsite/no-preference)
- Years of experience (number)

**Resume Section:**
- Skills (tag input, max 50)
- Base resume text (textarea, rich text)
- Project details (structured entries)
- Work experience (structured entries)
- Education (structured entries)
- Certifications (structured entries)

### 4.3 Job Discovery

**Greenhouse Connector:**
- User adds company board token (e.g., "stripe" for stripe.greenhouse.io)
- Fetch from `https://boards-api.greenhouse.io/v1/boards/{token}/jobs`
- Store jobs with source = 'greenhouse'
- Dedupe by source_job_id

**Lever Connector:**
- User adds company board name (e.g., "vercel" for vercel.com/ Careers → Lever)
- Fetch from `https://api.lever.co/v0/postings/{board}?mode=json`
- Store jobs with source = 'lever'
- Dedupe by source_job_id

**Manual Import:**
- Paste job URL (stored for reference)
- OR enter: title, company, location, job description manually
- Source = 'manual'

### 4.4 AI Scoring Layer

**Provider Interface (app/lib/ai/provider.ts):**
```typescript
interface AIProvider {
  scoreJob(job: Job, profile: Profile): Promise<JobScore>;
  tailorResume(job: Job, profile: Profile, resume: Resume): Promise<TailoredResume>;
  generateCoverLetter(job: Job, profile: Profile, resume: Resume): Promise<string>;
  generateApplicationMaterials(job: Job, profile: Profile): Promise<ApplicationMaterials>;
}
```

**Mock Mode:** When MINIMAX_API_KEY is missing, return realistic mock scores and templates.

**Scoring Output:**
- match_score: 0-100
- role_summary: string
- match_reasons: string[]
- missing_skills: string[]
- risk_flags: string[]
- resume_angle: string
- application_priority: 'high' | 'medium' | 'low'

### 4.5 Resume Tailoring Engine

**Rules:**
- Read job description
- Compare with structured resume data
- Reorder and emphasize existing experience
- Do NOT invent new experience
- Do NOT add fake skills
- Show before/after diff
- User must approve before use

**Output:**
- tailored_summary
- tailored_skills_ordering
- tailored_experience_bullets
- tailored_project_bullets
- ats_keywords_included
- ats_keywords_missing
- honesty_warnings

### 4.6 Application Materials

**Per Job Generate:**
- Short cover letter (3-4 paragraphs)
- Recruiter message template
- Common application answers
- Manual application checklist
- Resume tailoring suggestion

### 4.7 Dashboard Metrics
- Jobs found (total)
- High match jobs (score > 80)
- Ready to apply (status = ready_for_manual_apply)
- Applied this week (count)
- Manual applications pending (count)

---

## 5. Component Inventory

### Navigation
- **Sidebar:** Fixed left, collapsible on mobile
- **NavItem:** Icon + label, active state with accent border
- **UserMenu:** Avatar dropdown with sign out

### Cards
- **MetricCard:** Icon, label, value, trend indicator
- **JobCard:** Company, title, score badge, status badge, actions
- **ApplicationCard:** Timeline view with status steps

### Tables
- **DataTable:** Sortable columns, pagination, row actions
- **JobTable:** Custom columns for job-specific data

### Forms
- **Input:** Label, input, error message, helper text
- **Select:** Single/multi select with search
- **TagInput:** For skills array input
- **Textarea:** Auto-resize, character count
- **Switch:** Toggle for boolean settings

### Feedback
- **Toast:** Success/error/warning/info variants
- **Skeleton:** Loading placeholder
- **EmptyState:** Icon, message, action button
- **Badge:** Status indicators with colored dots

### Buttons
- **Primary:** Solid accent background
- **Secondary:** Border only
- **Ghost:** No background, hover state
- **Destructive:** Red variant for dangerous actions
- **IconButton:** Icon only, tooltip

---

## 6. Technical Approach

### Stack
- **Framework:** Next.js 14+ App Router
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS + shadcn/ui
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **State:** React Query (server state) + Zustand (UI state)
- **Validation:** Zod
- **Icons:** Lucide React

### Database Schema

**profiles:**
```sql
id: uuid primary key
user_id: uuid references auth.users
full_name: text
email: text
phone: text
location: text
linkedin_url: text
github_url: text
portfolio_url: text
target_roles: text[]
preferred_locations: text[]
remote_preference: enum
years_of_experience: integer
created_at, updated_at
```

**resume_profiles:**
```sql
id: uuid primary key
user_id: uuid references auth.users
profile_summary: text
skills: text[]
experience: jsonb (array of experience objects)
projects: jsonb (array of project objects)
education: jsonb (array of education objects)
certifications: jsonb (array of certification objects)
default_resume_text: text
created_at, updated_at
```

**job_sources:**
```sql
id: uuid primary key
user_id: uuid references auth.users
source_type: enum (greenhouse, lever, manual, linkedin_placeholder)
name: text
config: jsonb (token, URL, etc.)
is_active: boolean
last_synced_at: timestamp
created_at, updated_at
```

**jobs:**
```sql
id: uuid primary key
user_id: uuid references auth.users
source: enum
source_job_id: text
company: text
title: text
location: text
remote_type: enum
job_url: text
description: text
department: text
employment_type: text
discovered_at: timestamp
status: enum
match_score: integer
created_at, updated_at
unique constraint on (user_id, source, source_job_id)
```

**job_scores:**
```sql
id: uuid primary key
job_id: uuid references jobs
match_score: integer
role_summary: text
match_reasons: text[]
missing_skills: text[]
risk_flags: text[]
resume_angle: text
application_priority: enum
created_at
```

**application_materials:**
```sql
id: uuid primary key
job_id: uuid references jobs
cover_letter: text
recruiter_message: text
common_answers: jsonb
resume_tailoring: jsonb
checklist: text[]
created_at, updated_at
```

**applications:**
```sql
id: uuid primary key
user_id: uuid references auth.users
job_id: uuid references jobs
status: enum
applied_at: timestamp
notes: text
created_at, updated_at
```

**application_events:**
```sql
id: uuid primary key
application_id: uuid references applications
event_type: enum
event_data: jsonb
created_at
```

**resume_versions:**
```sql
id: uuid primary key
user_id: uuid references auth.users
job_id: uuid references jobs (nullable)
version_number: integer
tailored_content: jsonb
is_approved: boolean
created_at, updated_at
```

### API Design

**Server Actions:**
- `getJobs(filters)` - List jobs with filters
- `getJob(id)` - Get single job with score
- `scoreJob(id)` - Trigger AI scoring
- `tailorResume(jobId)` - Generate tailored resume
- `generateMaterials(jobId)` - Generate application materials
- `updateJobStatus(id, status)` - Update job status
- `createApplication(jobId)` - Create application record

**API Routes:**
- `/api/jobs/sync` - Trigger job sync for sources
- `/api/auth/callback` - Supabase auth callback

### Folder Structure
```
app/
  (auth)/
    login/
    register/
  dashboard/
    page.tsx
    layout.tsx
  jobs/
    page.tsx
    [id]/
      page.tsx
  applications/
    page.tsx
  settings/
    profile/
      page.tsx
    sources/
      page.tsx
  api/
    jobs/
      sync/
        route.ts
    auth/
      callback/
        route.ts
  layout.tsx
  globals.css

components/
  ui/ (shadcn components)
  dashboard/
    sidebar.tsx
    metric-card.tsx
  jobs/
    job-table.tsx
    job-detail.tsx
    score-panel.tsx
  resume/
    tailor-view.tsx
    version-list.tsx
  sources/
    source-card.tsx
    greenouse-form.tsx
    lever-form.tsx
  applications/
    timeline.tsx
    application-form.tsx

lib/
  supabase/
    client.ts
    server.ts
    middleware.ts
  ai/
    provider.ts
    minimax.ts
    mock.ts
  sources/
    greenhouse.ts
    lever.ts
    manual.ts
  scoring/
    engine.ts
  resume/
    tailor.ts
    versions.ts
  utils/
    cn.ts
    format.ts

types/
  database.ts
  jobs.ts
  resume.ts
  ai.ts

supabase/
  migrations/
    001_initial_schema.sql
```

### Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
MINIMAX_API_KEY=
MINIMAX_GROUP_ID=
```

---

## 7. Implementation Order

### Phase 1: Foundation
1. Project setup (Next.js, Tailwind, shadcn/ui)
2. Supabase schema + migrations
3. Auth pages + middleware
4. Dashboard layout + sidebar
5. Profile settings page

### Phase 2: Job Management
6. Job list page + table
7. Job detail page
8. Manual job importer
9. Greenhouse connector
10. Lever connector

### Phase 3: AI Features
11. AI provider interface + mock mode
12. Job scoring
13. Resume tailoring engine
14. Application materials generation

### Phase 4: Polish
15. Real Minimax integration
16. Resume versioning
17. Application tracker
18. Final UI polish + empty states

---

## 8. Constraints & Non-Goals

**In V1:**
- No LinkedIn automation (placeholder only)
- No browser automation
- No scraping beyond public APIs
- No CAPTCHA bypassing
- No auto-submit without review
- No multi-user/team features

**LinkedIn Policy:**
- Disabled placeholder: "LinkedIn safe importer will be added later"
- No scraping or auto-apply
- Manual import always available

---

## 9. Success Criteria

- [ ] User can sign up, log in, and see protected dashboard
- [ ] User can complete profile with resume data
- [ ] User can add Greenhouse board tokens and sync jobs
- [ ] User can add Lever board names and sync jobs
- [ ] User can manually import jobs
- [ ] Jobs display in table with filtering
- [ ] AI scoring returns match score + analysis
- [ ] Resume tailoring shows before/after diff
- [ ] Application materials generate correctly
- [ ] Application tracker shows status timeline
- [ ] All forms validate with Zod
- [ ] Loading and empty states present
- [ ] Toast notifications work
- [ ] RLS prevents cross-user data access
