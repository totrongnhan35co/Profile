# Freelancer Portfolio & Project Showcase

A production-ready full-stack portfolio: a public showcase (projects, case studies, experience, demos, about, contact) plus a secure admin CMS — built with **Next.js App Router + TypeScript**, **Tailwind CSS v4**, and **MySQL 8**.

The `AGENTS.md` brief called for Supabase; this implementation deliberately uses **MySQL directly** (`mysql2`) with self-hosted auth, honouring the same design system, routes, data model and security requirements.

---

## Table of contents
1. [Tech stack](#tech-stack)
2. [Prerequisites](#prerequisites)
3. [Quick start](#quick-start)
4. [Environment variables](#environment-variables)
5. [Database & schema](#database--schema)
6. [Admin provisioning](#admin-provisioning)
7. [Sample data](#sample-data)
8. [Roles & access control](#roles--access-control)
9. [Project structure](#project-structure)
10. [Media handling](#media-handling)
11. [Quality checks](#quality-checks)
12. [Production deployment](#production-deployment)
13. [Known limitations](#known-limitations)

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 (`@theme` tokens), Lucide icons |
| Database | MySQL 8 via `mysql2/promise` |
| Validation | zod (server-side) |
| Auth | scrypt password hashes + HMAC-signed session cookie |
| Media | Local filesystem (`storage/uploads`) served via `/media/[...path]` |

No Supabase, no external auth provider, no public signup.

---

## Prerequisites

- **Node.js 20+** (tested on 24)
- **MySQL 8.0+** reachable from the app host
- A writable `storage/uploads` directory (created automatically)

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
#    → edit .env.local with your MySQL credentials and a strong SESSION_SECRET

# 3. Create the database + tables (idempotent)
npm run db:init

# 4. Provision the single admin account (prompts for password if not set)
ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="a-strong-password" npm run provision-admin

# 5. Optional: load clearly-labelled sample content
npm run db:seed

# 6. Run the dev server
npm run dev
```

Open http://localhost:3000 and sign in at http://localhost:3000/admin/login.

---

## Environment variables

Copy `.env.example` → `.env.local`. Placeholders only; never commit real secrets.

| Variable | Required | Purpose |
|---|---|---|
| `MYSQL_HOST` | yes | Database host |
| `MYSQL_PORT` | yes | Default `3306` |
| `MYSQL_USER` | yes | Database user |
| `MYSQL_PASSWORD` | yes | Database password |
| `MYSQL_DATABASE` | yes | Database name (letters, numbers, underscores) |
| `MYSQL_SSL` | cloud DB | `true` to enable TLS 1.2+ (required for TiDB Cloud Starter) |
| `SESSION_SECRET` | yes | ≥16 chars, signs session cookies |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical URL (sitemap, Open Graph) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob | Auto-injected when a Vercel Blob store is connected (uses Blob instead of local disk) |
| `BLOB_ACCESS` | optional | `private` (default, recommended) or `public` |
| `ADMIN_EMAIL` | script only | Read by `provision-admin` |
| `ADMIN_PASSWORD` | script only | Read by `provision-admin` |
| `DEMO_MODE` | optional | `true` = serve in-memory sample data, no MySQL (UI review only) |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> The database user needs `CREATE`, `ALTER`, `SELECT`, `INSERT`, `UPDATE`, `DELETE` on the target schema.

### Demo mode (no database)

Set `DEMO_MODE=true` in `.env.local` to review the UI without MySQL. All reads are served from in-memory fixtures in [`src/lib/demo.ts`](src/lib/demo.ts), writes are no-ops, and the admin login accepts **demo@example.com / demo12345678**. Never enable this in production — it bypasses the database and uses an insecure session secret.

---

## Database & schema

- **Schema file:** [`src/db/schema.sql`](src/db/schema.sql) — 16 tables, InnoDB, `utf8mb4_unicode_ci`, UUID primary keys (`DEFAULT (UUID())`, MySQL 8 only).
- **Init:** `npm run db:init` creates the database (if missing) and applies the schema. Every statement is `CREATE TABLE IF NOT EXISTS`, so it is safe to re-run.
- **Migrations:** this project ships a single baseline schema. For subsequent changes, add ordered `.sql` files and apply them manually or extend `scripts/db-init.mjs`.

Key tables: `admins`, `profiles`, `categories`, `technologies`, `projects`, `project_media`, `project_technologies`, `experiences`, `experience_projects`, `skill_categories`, `skills`, `demos`, `services`, `contact_messages`, `site_settings`, `media`.

Projects separate **lifecycle status** (`in_progress`/`completed`/`maintenance`/`archived`) from **publication status** (`draft`/`published`/`private`), and support soft delete via `deleted_at`.

---

## Admin provisioning

There is **no public signup**. The sole admin is created via a secure CLI:

```bash
ADMIN_EMAIL="owner@example.com" ADMIN_PASSWORD="at-least-12-chars" npm run provision-admin
```

- Re-running with an existing email **updates the password**.
- Run this on the server after `db:init`; rotate the password by re-running.
- Passwords are stored as `scrypt$salt$hash` (scrypt, 16-byte salt, 64-byte key).

Sessions are HMAC-SHA256-signed tokens in an `httpOnly`, `sameSite=lax` cookie, valid for 12 hours. Login attempts are throttled in-memory.

---

## Sample data

`npm run db:seed` inserts clearly-labelled fictional content:

- Every row is prefixed with **`[SAMPLE]`**.
- Replace or delete it from the admin dashboard before going live.
- `npm run db:seed -- --reset` removes the sample rows first.

**No real achievements, clients, metrics or credentials are included.**

---

## Roles & access control

| Capability | Admin | Viewer (anonymous) |
|---|:--:|:--:|
| Browse published projects/experience/demos | ✅ | ✅ |
| Submit contact request | ✅ | ✅ |
| CRUD/publish projects & content | ✅ | ❌ |
| Upload/manage media | ✅ | ❌ |
| View drafts/private content | ✅ | ❌ |
| Access admin dashboard & inbox | ✅ | ❌ |

Enforcement is **server-side**, not UI-only:

- Every mutating Server Action calls `assertAdmin()` (throws `UNAUTHORIZED` without a valid session).
- `src/app/admin/(dashboard)/layout.tsx` calls `requireAdmin()` and redirects unauthenticated users.
- Public queries filter strictly on `publication_status = 'published'` and `deleted_at IS NULL`.
- Media delivery (`/media/[...path]`) serves an asset publicly **only** if it is referenced by published content; otherwise an admin session is required.

> **Note:** with direct MySQL access, row-level security is enforced in application code (`src/lib/queries.ts`, `src/lib/admin-queries.ts`, `src/lib/auth.ts`) rather than database RLS policies. Keep the DB credentials server-only — the `mysql2` pool runs exclusively in server code (`import 'server-only'`).

---

## Project structure

```
src/
  app/
    (site)/            Public pages: /, /projects, /projects/[slug], /experience, /demos, /about, /contact
    admin/
      login/           Unauthenticated login flow
      (dashboard)/     Auth-guarded dashboard: projects (CRUD + media), experience, skills,
                       demos, profile, media, contact, settings
    media/[...path]/   Authorized media delivery
    sitemap.ts         Public routes only
    robots.ts          Disallows /admin, /api, /media
  components/
    site/              Header, footer, theme toggle, floating contact (Zalo/FB/Telegram),
                       project card, home projects filter, gallery lightbox, rich text
    admin/             Grouped sidebar, page header, empty state, MediaField picker/uploader
    ui/                Badge, MediaImage/Thumb
  lib/
    db.ts              mysql2 pool + query helpers
    session.ts         scrypt hashing + HMAC session tokens
    auth.ts            getSession / requireAdmin / assertAdmin
    queries.ts         Public reads (published only) + allowlisted theme settings
    admin-queries.ts   Admin reads (all statuses)
    media.ts           Upload/read/delete + public-asset check
    theme.ts           Dark/Light/System modes + 5 WCAG-checked accent presets
    validation.ts      zod schemas
    site.ts            Nav, labels, status maps, slugify, quick-contact normalizer
  db/schema.sql        Baseline MySQL schema
scripts/               db-init, db-seed, provision-admin, env loader
storage/uploads/       Local media store (git-ignored, outside web root)
```

---

## Media handling

- Files are stored **outside the web root** at `storage/uploads/YYYY/MM/<uuid>.<ext>`.
- Allowed types: PNG, JPEG, WebP, AVIF, SVG, PDF — max **6 MB** each.
- Served through `/media/[...path]` with path-traversal protection and an `isAssetPublic` authorization check.
- Deleting a library file is blocked while it is still referenced by any project, demo or profile.
- On serverless hosts (e.g. Vercel) the local filesystem is ephemeral — migrate `src/lib/media.ts` to object storage (S3/R2) for production.

---

## Quality checks

```bash
npm run typecheck   # tsc --noEmit — passes
npm run lint        # eslint . — passes (0 warnings)
npm run build       # next build — passes, all routes compiled
```

Reported results for this repository: **typecheck ✅, lint ✅, production build ✅** (Next.js 15.5).

---

## Production deployment

### Option A: Vercel (Hobby Free) + TiDB Cloud Starter + Vercel Blob (Free, no credit card)

1. Create a free **TiDB Cloud Starter** cluster (MySQL 8 compatible) and copy Host, Port (`4000`), User, Password, and Database name.
2. Push this repository to GitHub (`.env.local` and `storage/uploads/*` are git-ignored).
3. In Vercel Dashboard, click **Import Project** and select your GitHub repo.
4. Add **Environment Variables** in Vercel:
   - `MYSQL_HOST`, `MYSQL_PORT=4000`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_SSL=true`
   - `SESSION_SECRET` (random 32+ char string)
   - `NEXT_PUBLIC_SITE_URL=https://<your-project>.vercel.app`
5. In Vercel → **Storage** → **Create Database** → **Blob** (choose **Private**), connect it to your project (Vercel auto-injects `BLOB_READ_WRITE_TOKEN`), then redeploy.
6. Run `npm run db:init` and `npm run provision-admin` once from your local terminal pointing to your TiDB credentials (`MYSQL_SSL=true`).
7. Keep individual image/CV uploads under **4 MB** on Vercel.

### Option B: VPS / Node host with persistent disk + MySQL 8

Recommended: any Node host with persistent disk + a managed MySQL instance (e.g. VPS, Railway, Render Starter, DigitalOcean).

1. Provision MySQL 8; create a least-privilege user for the schema.
2. Set all environment variables on the host (never commit them).
3. Build & start:
   ```bash
   npm ci
   npm run db:init
   npm run provision-admin
   npm run build
   npm start
   ```
4. Put the app behind HTTPS (reverse proxy or platform TLS). Session cookies are `httpOnly`; set `secure` cookies by serving over HTTPS.
5. Ensure `storage/uploads` is writable and persisted (or swap to S3/R2).
6. Verify `/sitemap.xml`, `/robots.txt`, and that `/admin` returns `noindex`.

**Do not** store service credentials in the database or expose raw `ADMIN_*` values; keep them in the environment only.

---

## Known limitations & notes

- **No DB-level RLS.** Authorization is application-layer; direct database access must be locked down by network + credentials.
- **Local media only.** Not suitable for ephemeral/serverless filesystems without changes.
- **In-memory rate limiting / login throttle** resets on restart and is per-instance; use a shared store (Redis) for multi-instance deployments.
- **Single baseline migration.** No migration runner/versioning yet — extend `scripts/db-init.mjs` for future schema changes.
- `index.html` + `styles.css` are the original static mockup and are **not** part of the running app; the app lives under `src/app`.
- Sample content is fictional and prefixed `[SAMPLE]`.
