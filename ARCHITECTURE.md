# RCCG Connect (`rccgconnect.org`) — Platform & Backend Architecture

This document is the **single source of truth** for the backend, database, media, and deployment architecture powering:
1. **Next.js 16 Web Application** (`rccgconnect.org`)
2. **Future Flutter Mobile App** (iOS & Android, including **Short Video Reels**)

Keeping both clients on one shared API, database, and media CDN prevents duplicated work, broken links, and costly migrations as the platform scales to 10,000+ members.

---

## 1. High-Level System Diagram

```text
  Next.js Web App (rccgconnect.org)        Flutter Mobile App (iOS & Android)
                 \                                      /
                  \--- Shared REST API (/api/*) -------/
                                   |
     +-----------------------------+-----------------------------+
     |                             |                             |
AWS RDS (PostgreSQL)       Bunny.net (Media CDN)         Third-Party Services
- Users & Auth             - Storage Zone (images/PDF)   - Resend (OTP & Email)
- Parishes & Home Cells    - Bunny Stream (.m3u8 HLS     - Paystack (Giving)
- Sermons & Reels            for Reels & Sermons)
- Forum, Prayer, Feedback
```

---

## 2. Infrastructure & Provider Ownership

| Layer | Provider | Purpose & Rules |
|---|---|---|
| **Domain & DNS** | `rccgconnect.org` | Primary domain. Reserve `media.rccgconnect.org` for CDN media so URLs never break on provider changes. |
| **Web App & REST API** | **Vercel** (Next.js 16 App Router) | Hosts SSR/cached pages and `/api/*` backend routes. Auto-deploys from GitHub `master`. |
| **Database** | **AWS RDS (PostgreSQL)** | Single managed PostgreSQL database (`db.t4g.micro` / `20 GB+` Free Tier + AWS credits). **Always use connection pooling** (PgBouncer / RDS Proxy) for serverless Vercel functions. |
| **Videos, Reels & Files** | **Bunny.net** (Storage + Stream) | Dedicated **Storage Zone** (photos, audio, PDFs) + **Video Library** (HLS `.m3u8` adaptive streaming for mobile reels & sermons). Never store or stream heavy video from Vercel or EC2. |
| **Transactional Email** | **Resend** | Sends OTP codes, password resets, and receipts (`noreply@rccgconnect.org`). |
| **Payments** | **Paystack** | Handles NGN online giving (`/api/paystack/initialize`, `/verify`, `/webhook`). |

### Optional Future Migration: Ubuntu EC2 (AWS)
You do **not** need an Ubuntu EC2 server at launch. Only spin up an **Ubuntu 24.04 LTS EC2** instance (with Docker/Coolify) if you later need long-running background workers, custom WebSockets, or move off Vercel. Even then, keep **AWS RDS** for Postgres and **Bunny.net** for video/media.

---

## 3. Database Schema (`src/db/schema.ts` + Drizzle ORM)

The backend uses **PostgreSQL** via **Drizzle ORM (`drizzle-orm/pg-core`)**.

### Current Production Tables
- **Auth & Roles (`users`)**: Supports `PASTOR_ADMIN`, `CHURCH_WORKER`, `COMMUNITY_ADMIN`, and `MEMBER`.
- **Multi-Parish Hierarchy (`parishes`, `houseFellowships`)**:
  - `parishes`: Province → Zone/Division → Area → Parish metadata, pastor contact, service times, `streamUrl`, `mapUrl`, `latitude`, `longitude`.
  - `houseFellowships`: Street-level Sunday Home Cells linked by `parishSlug`, with `hostName`, `leaderPhone`, `latitude`, `longitude`.
- **Content & Media (`sermons`, `mediaItems`, `churchServices`, `messages`)**: Stores sermon metadata, gallery items, service schedules, and pastoral announcements.
- **Giving (`bankAccounts`, `donations`)**: Tracks Paystack references, amounts in subunits (`kobo`), `parishSlug`, `parishName`, and verification status.
- **Engagement (`contactRequests`, `feedbackSubmissions`)**: Stores Visit RSVPs, Prayer requests, and Platform Feedback (`feedbackType`, `area`, `parishSlug`, `status`).
- **Community Forum (`forumGroups`, `forumTopics`, `forumReplies`)**: Parish/ministry discussion boards.
- **Security (`auditLogs`)**: Tracks admin mutations.

### Planned Extension for Flutter Video Reels
When adding short video reels for the mobile app & web:
- Add a `reels` table (or extend `mediaItems`) with:
  - `id`, `title`, `speaker`, `parishSlug`
  - `bunnyVideoId` (from Bunny Stream)
  - `hlsUrl` (`.m3u8` adaptive playlist for instant playback on 3G/4G)
  - `thumbnailUrl`, `durationSec`, `likesCount`, `viewsCount`, `isPublished`, `createdAt`

---

## 4. Media & Storage Portability Rules (CRITICAL)

To ensure you can **migrate accounts or providers later with zero broken links**:

1. **Always serve media through a custom domain** (`https://media.rccgconnect.org/...`) or store **relative storage keys** (e.g., `sermons/2026/message.mp4`) in PostgreSQL—**never** hardcode raw provider-owned hostnames in database rows if avoidable.
2. **Keep the church's Bunny.net resources isolated** in their own **Storage Zone**, **Pull Zone**, and **Stream Video Library** (never mix files with unrelated projects).
3. **Keep MP4 fallback / source retention enabled** in Bunny Stream so videos can be exported cleanly if transferring to a dedicated church-owned Bunny.net account later.

---

## 5. API & Flutter Compatibility Contract

All backend endpoints live under `src/app/api/*`:

- **Auth**: `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/verify-otp`
  - *Web*: Uses HTTP-only session cookies.
  - *Flutter addition*: Support `Authorization: Bearer <token>` alongside cookies in auth helpers so mobile clients use the exact same endpoints and `users` table.
- **Giving**: `/api/paystack/initialize`, `/api/paystack/verify`, `/api/paystack/webhook`
- **Engagement**: `/api/contact`, `/api/feedback`
- **Forum**: `/api/forum/groups`, `/api/forum/topics`, `/api/forum/replies`
- **Admin**: `/api/admin/content`, `/api/admin/upload`
- **Planned Mobile JSON Endpoints**: `/api/parishes`, `/api/sermons`, `/api/reels`

---

## 6. Performance & Scalability Rules (10,000+ Members)

1. **Next.js `cacheComponents` (`next.config.ts`)**:
   - `cacheComponents: true` is enabled. Never use `export const dynamic = "force-dynamic"` in pages.
   - Wrap client hooks like `useSearchParams()` in `<Suspense>`.
   - Initialize client-only `Date()` calculations (countdowns, timestamps) inside `useEffect` to prevent hydration/prerender mismatches.
2. **Protect Postgres from Read Spikes**:
   - Public read pages (`/parishes`, `/sermons`, `/events`, `/gallery`, `/messages`) rely on Next.js caching so 10k concurrent visitors do not hit AWS RDS on every page view.
   - Heavy binary assets (videos, audio, high-res photos) always stream from **Bunny.net**, never from Next.js or Postgres.

---

## 7. Environment Variables Checklist

Required in `.env.local` (local) and Vercel Project Settings (production) — **never commit `.env` files**:

- `DATABASE_URL` — AWS RDS PostgreSQL connection string (pooled)
- `AUTH_SECRET` — Session/JWT signing secret
- `RESEND_API_KEY` — Resend transactional email key
- `PAYSTACK_SECRET_KEY` / `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` — Paystack keys
- `BUNNY_STORAGE_ZONE` / `BUNNY_STORAGE_API_KEY` / `BUNNY_STREAM_LIBRARY_ID` / `BUNNY_STREAM_API_KEY` — Bunny.net credentials
- `NEXT_PUBLIC_MEDIA_BASE_URL` — e.g., `https://media.rccgconnect.org`
- `NEXT_PUBLIC_SITE_URL` — `https://rccgconnect.org`

---

## 8. Local Development & Verification Commands (Windows PowerShell)

```powershell
# Install dependencies
npm.cmd install

# Run local dev server
npm.cmd run dev

# Push Drizzle schema changes to PostgreSQL
npx.cmd drizzle-kit push

# Always verify production build before committing
npm.cmd run build
```
