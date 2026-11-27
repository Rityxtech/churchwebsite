# Church Website Reusable Template — Customization & Delivery Guide

This repository is a **modular, white-label Church Website & Backend Template** built with **Next.js (App Router) + TypeScript + Tailwind CSS + Vercel Postgres (Neon) + Vercel Blob + Paystack**.

Every church deployment is **100% standalone**—a church can host it on their own Vercel account, connect their own Postgres & Blob storage, use their own Paystack keys, and manage their own custom domain without ever knowing it came from a reusable template.

---

## 1. The 1-Prompt Customization Workflow (For AI or Developers)

When the agency owner provides a prompt with a new church's details (name, denomination, location, colors/vibe, pastor bio, service times, bank accounts, etc.):

1. **Duplicate this template folder** into a clean folder/repo for the new church.
2. **Edit ONE central file:** [`src/config/church.config.ts`](src/config/church.config.ts)
   - Update `identity` (name, shortName, tagline, denomination, description, logoText, address, phone, email, socials, copyrightName).
   - Pick a **unique combination** of `theme` + `layout` + `homeSections` variants (see Section 2 below) so no two churches look alike.
   - Update `navigation` links & CTA labels (`Give Online`, `Watch Live`, etc.).
   - Update `sidebar` quick links, prayer line, and office hours.
   - Update `paystack` currency (`NGN`, `GHS`, `ZAR`, `KES`, `USD`), symbol, categories, and suggested amounts.
   - Rewrite all `homeSections` copy (Hero headline/subheadline, Pastor bio/quote, section titles/subtitles) to match the church's voice and denomination.
   - **Reorder, enable, or disable** `homeSections` to give each church a distinct page flow.
3. **Update Initial Database Seed (Optional):** [`src/db/seed.ts`](src/db/seed.ts)
   - Update fallback/initial services, sermons, and bank accounts if seeding directly for that church.
4. **Configure Environment Variables** (`.env.local` locally or Vercel Environment Variables in production) from `.env.example`.
5. **Push Schema & Seed Admin:**
   ```bash
   npm run db:push
   npm run db:seed
   ```
6. **Verify & Deploy** to the church's Vercel account + connect their custom domain + set their Paystack webhook URL.

---

## 2. Structural & Visual Uniqueness Matrix

Always **mix and match** these options in `src/config/church.config.ts` so every church site has a distinct layout, typography, and rhythm:

### Layout Variants
| Area | Available `variant` Options |
| :--- | :--- |
| **`layout.headerVariant`** | `"classic-split"` · `"centered-logo"` · `"transparent-hero"` · `"minimal-drawer"` · `"topbar-mega"` |
| **`layout.menuStyle`** | `"inline-pills"` · `"underline-minimal"` · `"dropdown-panels"` · `"sidebar-toggle"` |
| **`layout.sidebarVariant`** | `"none"` · `"left-rail"` · `"right-quicklinks"` · `"floating-drawer"` |
| **`layout.footerVariant`** | `"multi-column"` · `"minimal-centered"` · `"split-map-newsletter"` · `"dark-editorial"` |
| **`layout.mobileBottomNav`** | `true` (sticky app-style bottom bar on mobile) · `false` |
| **`hero` section** | `"split-media"` · `"full-bleed-video"` · `"editorial-centered"` · `"sermon-spotlight"` |
| **`quickTiles` section** | `"photo-tiles"` (full-bleed photo overlay tiles) · `"glass-grid"` (elevated icon/glass tiles) |
| **`services` section** | `"cards-grid"` · `"timeline-list"` · `"compact-banner"` |
| **`sermons` section** | `"video-grid"` · `"featured-playlist"` · `"minimal-cards"` |
| **`messages` section** | `"editorial-cards"` · `"announcement-feed"` · `"devotional-split"` |
| **`gallery` section** | `"masonry-grid"` · `"carousel-strip"` · `"album-cards"` |
| **`giving` section** | `"dual-paystack-bank"` · `"cards-tabs"` · `"compact-cta"` |
| **`pastor` section** | `"portrait-bio"` · `"quote-banner"` |
| **`contact` section** | `"split-form-info"` · `"minimal-cards"` |

### Typography & Shape Tokens
* **`theme.fontPairing`**:
  * `"serif-classic"` (Cormorant Garamond + Source Sans — ideal for traditional/cathedral churches)
  * `"editorial-mix"` (Playfair Display + DM Sans — warm, refined contemporary)
  * `"modern-sans"` (Plus Jakarta Sans + Inter — clean modern community church)
  * `"bold-contemporary"` (Outfit + DM Sans — vibrant youth/city church)
  * `"minimal-clean"` (Inter + Inter — ultra-minimalist)
* **`theme.radius`**: `"none"` (sharp) · `"sm"` · `"md"` · `"lg"` · `"full"` (pill-like)
* **`theme.density`**: `"compact"` · `"balanced"` · `"spacious"`

### Suggested Color Palette Recipes
1. **Royal Navy & Gold (Classic):** `primary: "#1e3a5f"`, `accent: "#c88a2e"`, `background: "#fcfbf9"`, `secondary: "#f3f0ea"`
2. **Forest Emerald & Sand (Warm):** `primary: "#14453d"`, `accent: "#d49b38"`, `background: "#faf9f5"`, `secondary: "#eef2ec"`
3. **Deep Burgundy & Cream (Heritage):** `primary: "#581c2e"`, `accent: "#c9963b"`, `background: "#fdfbf7"`, `secondary: "#f5ecee"`
4. **Charcoal & Copper (Modern City):** `primary: "#18181b"`, `accent: "#d97706"`, `background: "#ffffff"`, `secondary: "#f4f4f5"`
5. **Midnight Indigo & Sky (Youth/Contemporary):** `primary: "#1e1b4b"`, `accent: "#0284c7"`, `background: "#f8fafc"`, `secondary: "#eef2ff"`

---

## 3. Pastor & Church Worker Backend (`/admin`)

* **Login URL:** `/admin/login` (white-labeled to the church's name).
* **Roles:**
  * **`CHURCH_WORKER`**: Can post/delete **Sermons & Videos**, **Images & Gallery** (via Vercel Blob), **Services & Events**, **Messages & Devotionals**, and view **Donations / Prayer Requests**.
  * **`PASTOR_ADMIN`**: Everything above **plus** managing **Church Bank Accounts**, **Staff Accounts**, and viewing **Security Audit Logs**.

---

## 4. Vercel + Paystack Deployment Checklist (Per Church)

1. Create a new **Vercel Project** from the church's customized repo.
2. In Vercel **Storage**, create & link:
   * **Vercel Postgres (Neon)** → sets `DATABASE_URL`
   * **Vercel Blob** → sets `BLOB_READ_WRITE_TOKEN`
3. Add remaining Environment Variables in Vercel:
   * `AUTH_SECRET` (32+ random chars: `openssl rand -base64 32`)
   * `PAYSTACK_SECRET_KEY` (`sk_live_...` from the church's Paystack dashboard)
   * `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` (`pk_live_...`)
   * `NEXT_PUBLIC_SITE_URL` (`https://www.thechurchdomain.org`)
4. Run `npm run db:push` and `npm run db:seed` against the church's `DATABASE_URL`.
5. In the church's **Paystack Dashboard → Settings → API Keys & Webhooks**, set the **Webhook URL** to:
   ```
   https://www.thechurchdomain.org/api/paystack/webhook
   ```
6. Attach the church's custom domain in Vercel Domains and verify SSL is active.
