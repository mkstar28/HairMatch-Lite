# HairMatch Lite — AI Virtual Try-On & Analytics Setup Guide

This beginner-friendly guide walks you through setting up **AI Virtual Hairstyle Try-On**, **Supabase Auth & Private Storage**, **24-hour scheduled image cleanup**, and the **Admin AI Usage & Analytics Dashboards**.

> **Good news:** Before you set up any paid accounts or API keys, the website works safely in **Demo Mode** so you can test the entire UI at zero cost.

---

## 1. Create the Required Accounts (Free Tiers Available)

1. **Supabase** ([supabase.com](https://supabase.com)) — free tier includes Auth, PostgreSQL, and Private Storage.
2. **OpenAI Platform** ([platform.openai.com](https://platform.openai.com)) — used for real AI image editing (`gpt-image-1`). Keep billing capped in OpenAI's dashboard as an extra safety net.
3. **Vercel** ([vercel.com](https://vercel.com)) — for hosting Next.js and optional scheduled cron cleanup.

---

## 2. Obtain Your AI Image-Editing API Key

1. Sign in to [platform.openai.com](https://platform.openai.com).
2. Go to **API Keys → Create new secret key**.
3. Copy the key (`sk-...`) and store it safely. Never commit it to Git or put `NEXT_PUBLIC_` in front of it.
4. Set a hard monthly spend limit in OpenAI's **Settings → Limits** (for example, \$6 USD ≈ ₹500).

---

## 3. Configure Supabase & Create the Private Storage Bucket

1. Create a new project in [supabase.com](https://supabase.com).
2. Open **Project Settings → API** and copy:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon / public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role key** (`SUPABASE_SERVICE_ROLE_KEY` — keep secret, server-only)
3. Enable **Email Auth** with email confirmation:
   - Go to **Authentication → Providers → Email** and ensure **Confirm email** is turned **ON**.
   - Under **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` (and your production URL later) to **Redirect URLs**.

---

## 4. Run Database Migrations

1. Open **SQL Editor** in your Supabase dashboard.
2. Copy the entire contents of `supabase/migrations/20261223_001_ai_tryon_and_analytics.sql`.
3. Paste and click **Run**.
4. Verify in **Storage → Buckets** that `ai-tryon-private` was created with **Public = OFF** (private).

---

## 5. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_EMAILS=your-admin-email@example.com

AI_PROVIDER=openai
AI_API_KEY=sk-your-openai-key
AI_MODEL=gpt-image-1

FREE_PREVIEW_LIMIT=1
DAILY_GLOBAL_GENERATION_LIMIT=20
MONTHLY_AI_BUDGET_INR=500
ESTIMATED_COST_PER_GENERATION_INR=4
MAX_IMAGE_SIZE_MB=5
IMAGE_RETENTION_HOURS=24

CRON_SECRET=replace-with-a-random-long-secret
```

To make yourself an admin, also run this once in Supabase **SQL Editor** after signing up:

```sql
update public.user_profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

---

## 6. Run the Website Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000/virtual-try-on](http://localhost:3000/virtual-try-on).

---

## 7. Test Using Demo Mode Without Spending Money

1. Leave `AI_API_KEY` empty (or set `AI_PROVIDER=mock`).
2. Visit `/virtual-try-on`.
3. You will see a **Demo Mode Active** banner.
4. Select any hairstyle, upload a selfie, check the consent box, and click **Generate Demo Preview**.
5. Test the before-and-after comparison slider, download button, and delete button — zero API credits are spent.

---

## 8. Enable One Real AI Generation

1. Add your `SUPABASE_*` keys and `AI_API_KEY` to `.env.local`.
2. Restart `npm run dev`.
3. Sign up on `/virtual-try-on` with a real email and click the verification link in your inbox.
4. Your account automatically receives **1 free AI preview credit**.
5. Upload a selfie, accept consent, and click **Generate AI Preview**.

---

## 9. Deploy to Vercel

1. Push your code to GitHub.
2. Import the repository in Vercel.
3. Add all variables from `.env.local` in **Project Settings → Environment Variables** (set `NEXT_PUBLIC_SITE_URL` to your Vercel/custom domain).
4. Deploy.

---

## 10. Configure Scheduled 24-Hour Image Cleanup

Images expire automatically after 24 hours (`IMAGE_RETENTION_HOURS=24`). To purge expired files from the private bucket automatically:

- Call `GET https://your-domain.com/api/cron/cleanup` every hour with header:
  `Authorization: Bearer <CRON_SECRET>`
- You can use **Vercel Cron Jobs** (`vercel.json`) or a free external scheduler like [cron-job.org](https://cron-job.org).

---

## 11. Using the Admin Dashboards & Monitoring Spending

### Open the Dashboards (Admin Only)
1. Sign in with your admin email on `/virtual-try-on`.
2. Open:
   - **`/admin/ai-usage`** — AI usage, costs, remaining monthly budget, and the **Emergency AI Generation Switch** (click **Disable AI Generations Now** to stop all new AI calls immediately).
   - **`/admin/analytics`** — Full Phase 1 + Phase 2 analytics dashboard (in `Asia/Kolkata` IST timezone).

### Understanding Key Metrics
- **Unique Visitors vs. Total Sessions:** Estimates unique browsers/visitors vs. total sessions.
- **Quiz Completion Rate:** `unique quiz completers ÷ unique quiz starters × 100`.
- **AI Adoption Rate:** `unique successful AI users ÷ unique website visitors × 100`.
- **AI Generation Success Rate:** `successful real generations ÷ completed real attempts × 100`.
- **Average Cost per Successful Preview:** `total AI provider cost (including failed attempts) ÷ successful real generations`.

### Export Reports
On `/admin/analytics`, choose a date filter (**Today**, **Last 7 Days**, **Last 30 Days**, **This Month**, or **Custom**) and click **Export CSV**. The downloaded CSV contains **only aggregated daily metrics** (zero selfies, emails, or personal data).
