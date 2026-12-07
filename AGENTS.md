# AGENTS.md — Freelancer Portfolio & Project Showcase

## 1. Mission
Build a production-ready full-stack personal portfolio for a freelancer. The public website must demonstrate real projects, practical experience, skills and live demos to prospective clients. The owner must manage content without editing source code.

**Core priorities:** functional project CRUD, secure admin access, public project showcase, experience timeline, responsive Dark Modern UI.

## 2. Agent instructions
- Inspect the existing repository before implementation. Preserve compatible existing architecture; if empty, use the default stack below.
- Implement working features, not just static mockups. Do not leave fake buttons or simulated persistence.
- Work through the implementation phases in section 10. Run lint, type checks, tests and production build; fix failures where possible.
- Use reusable typed components, clear naming and modular architecture. Avoid unnecessary dependencies and overengineering.
- Use clearly labeled sample content only; never invent real achievements, clients or experience.
- Document setup, migrations, admin provisioning, environment variables and deployment. Report any unresolved blockers honestly.

## 3. Default technology stack
- Next.js App Router + TypeScript
- Tailwind CSS + shadcn/ui + Lucide icons
- Supabase PostgreSQL, Auth and Storage
- Motion for subtle animations (optional)
- Deployment: Vercel + Supabase (recommended, not mandatory)

Use an existing compatible stack if present. Keep secrets in environment variables; provide `.env.example` with placeholders only.

## 4. Roles and access control (mandatory)
Exactly two roles:

| Capability | Admin | Viewer |
|---|---|---|
| View published public content and demos | Yes | Yes |
| Submit contact request | Yes | Yes |
| Create/edit/delete/publish projects | Yes | No |
| Manage experience, skills, demos, profile | Yes | No |
| Upload/manage media | Yes | No |
| View drafts/private projects | Yes | No |
| Access admin dashboard/contact inbox | Yes | No |

- Viewer is an anonymous visitor; no account or public signup required.
- Admin is the sole site owner; authenticate via Supabase Auth. Provision the admin securely outside public signup.
- Enforce permissions on server actions/API, database RLS and storage policies. UI hiding is not authorization.
- Deny access by default. Public queries expose only published, public, non-deleted records and their associated public media.
- Contact submission is the only anonymous write operation, via validated, rate-limited server endpoint. No public inbox access.
- Never expose service-role keys, private project media, customer data or internal credentials. Use isolated demo credentials/data only.

## 5. Design system
**Style:** Dark Modern Technology; premium, professional, minimal, product-focused.

| Token | Value |
|---|---|
| Background | `#080B12` |
| Surface | `#0F172A` |
| Card | `#111827` |
| Accent | `#22D3EE` |
| Secondary accent | `#8B5CF6` |
| Primary text | `#F8FAFC` |
| Muted text | `#94A3B8` |
| Border | `#1E293B` |

- Inter or Space Grotesk for headings/body; JetBrains Mono for technical labels if needed.
- Bento grid, large project previews, clear visual hierarchy, generous whitespace, subtle glow and hover effects.
- Avoid excessive neon, gradients, animations and glass effects. Respect reduced-motion preferences.
- Mobile-first; support mobile, tablet and desktop. Keyboard navigation, visible focus, accessible contrast and semantic markup.
- Default public UI language: Vietnamese; keep copy centralized for future localization. Technical labels may remain English. No invented personal branding.

## 6. Public website
| Route | Purpose |
|---|---|
| `/` | Hero, featured projects, stats, experience preview, skills, contact CTA |
| `/projects` | Project library, search, filters, sorting |
| `/projects/[slug]` | Detailed case study, media and demo links |
| `/experience` | Professional experience timeline |
| `/demos` | Published demo products |
| `/about` | Profile, skills, services, CV if available |
| `/contact` | Contact channels and inquiry form |

### Home
Sticky navigation: Home, Projects, Experience, Demos, About, Contact. Hero includes name, avatar, role, short bio, availability, Explore Projects and Contact CTA. Show featured projects with thumbnails, technologies, short descriptions, details and demo buttons. Statistics must be derived from real data or explicitly configured by admin; hide missing metrics.

### Projects and case studies
- Search by title/description; filter by category, technology, year, type and project status; sort newest/oldest.
- Project cards: cover, title, summary, category, tech stack, status, View Details, Live Demo (when available).
- Detail: overview, client problem, objectives, solution, personal role, implementation process, features, stack, dates, results, lessons learned, gallery/video, related projects and optional source-code link.
- Omit empty or confidential sections. Only publish material authorized for public sharing.
- Demo: preview, URL, instructions and availability (available/maintenance/offline). Open external URLs safely in a new tab. Embed only when supported; otherwise use a link.

### Experience, skills and contact
- Experience timeline: role, organization/work type, dates, responsibilities, achievements, technologies, related projects.
- Skills grouped by category; no arbitrary proficiency percentages.
- About: profile, professional summary, services, work approach, social links, optional CV.
- Contact form: name, email, optional company, project type, optional budget, message. Validate, prevent spam, store inquiries, show success/error feedback.

## 7. Admin dashboard
Routes: `/admin/login`, `/admin`, `/admin/projects`, `/admin/projects/new`, `/admin/projects/[id]/edit`, `/admin/experience`, `/admin/skills`, `/admin/demos`, `/admin/profile`, `/admin/media`, `/admin/contact`, `/admin/settings`.

Dark dashboard with sidebar navigation and overview counts (published/draft projects, demos, recent updates, inquiries).

### Project management — highest priority
- Full CRUD: create, list, edit, duplicate, delete; search and filter.
- Save draft, preview securely, publish/unpublish, mark featured, reorder.
- Deletion requires confirmation. Prefer soft delete and restore; permanent deletion only with explicit confirmation.
- Separate lifecycle status (`in_progress`, `completed`, `maintenance`, `archived`) from publication status (`draft`, `published`, `private`). New projects default to draft.
- Validate required fields, unique slug, dates and URLs; provide loading/error/success states.
- Upload cover/gallery, reorder media, edit alt text, link videos and multiple demos.
- Editor supports all case-study fields in section 6, plus SEO title/description, featured flag and display order.

### Other content management
- Experience: CRUD, ordering, links to projects.
- Skills/categories/technologies/services: CRUD and ordering.
- Demos: CRUD, availability, URL and associated project.
- Profile/settings: edit hero, avatar, bio, availability, social links, CV, contact details.
- Media: upload, preview, replace/delete with reference checks; validate file type/size.
- Contact inbox: view/filter messages, mark new/read/replied/archived. No public read access.

## 8. Data model
Use UUID primary keys, foreign keys, appropriate indexes, timestamps and validation constraints. Suggested schema (adapt to existing repository):

| Table | Main fields |
|---|---|
| `user_roles` | user_id (auth FK), role |
| `profiles` | name, headline, bio, avatar_path, availability, email, phone, social_links, cv_path |
| `projects` | id, slug (unique), title, summary, description, problem, objectives, solution, role, process, features, results, lessons_learned, category_id, project_type, start_date, end_date, status, publication_status, cover_path, video_url, source_url, featured, sort_order, seo_title, seo_description, deleted_at |
| `project_media` | project_id, storage_path, media_type, alt_text, sort_order |
| `categories` | name, slug, sort_order |
| `technologies` | name, icon, category |
| `project_technologies` | project_id, technology_id (unique pair) |
| `experiences` | role, organization, start_date, end_date, description, responsibilities, achievements, technologies, publication_status, sort_order |
| `experience_projects` | experience_id, project_id |
| `skill_categories` | name, sort_order |
| `skills` | category_id, name, icon, description, sort_order |
| `demos` | project_id, title, description, url, preview_path, instructions, status, publication_status, sort_order |
| `services` | title, description, icon, sort_order |
| `contact_messages` | name, email, company, project_type, budget, message, status, created_at |
| `site_settings` | site title, metadata, configurable public settings |

Add publication/visibility controls to public-facing tables where needed. Demos and related media must not bypass parent project visibility. Use private storage for unpublished assets and authorized delivery (e.g. signed URLs); ensure unpublishing removes public access. Do not expose arbitrary settings or private fields through public endpoints.

## 9. Quality and security requirements
- Real DB persistence; refresh/restart must not lose data.
- RLS policies tested for anonymous vs admin operations, including direct API requests.
- Safe rich-text rendering, server-side validation, URL protocol allowlist, upload limits, secure session handling and anti-spam controls.
- Responsive layouts, accessible controls, empty states, skeletons, error states, toast notifications and confirmation dialogs.
- Optimize images, lazy-load noncritical media, use metadata/Open Graph, sitemap (public routes only), canonical URLs and noindex for admin/private routes.
- Use actual data for all public metrics. Hide demo buttons if no usable URL exists.

## 10. Implementation order
1. Inspect repo; establish stack, routes, design tokens and shared components.
2. Create database migrations, RLS, storage policies and secure admin auth/provisioning.
3. Implement project CRUD, media upload, draft/publish and public project listing/detail using real database data.
4. Build homepage, project filters, case studies and demo experience.
5. Add experience, skills, services, profile and demo management; connect public pages.
6. Implement contact submission and admin inbox.
7. Polish responsive UI, accessibility, SEO, loading/empty/error states.
8. Test security and end-to-end workflows; run lint/typecheck/build; write README and deployment instructions.

## 11. Definition of done
- [ ] Anonymous visitor can browse public projects, experience and demos without logging in.
- [ ] Admin can securely log in and create, edit, delete, restore and publish projects.
- [ ] Published changes appear on public pages; draft/private/deleted content and media remain inaccessible to viewers.
- [ ] Non-admin users cannot mutate content or access admin routes/inbox, even via direct API calls.
- [ ] Admin can update experience, skills, demos, profile and media without source-code changes.
- [ ] Contact form saves valid requests; admin can read them.
- [ ] All core buttons work; data persists; mobile and desktop layouts function.
- [ ] No hard-coded secrets or fabricated achievements; sample data is identified and removable.
- [ ] Migrations, `.env.example`, setup/seed instructions, admin provisioning and deployment documentation provided.
- [ ] Lint, typecheck, tests and production build results reported; unresolved issues explicitly documented.

**Start implementation now. Prioritize a secure, functional portfolio over decorative or out-of-scope features. Do not introduce customer accounts, payments, marketplaces or additional roles.**
