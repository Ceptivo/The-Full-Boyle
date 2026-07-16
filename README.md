# The Full Boyle

A private, two-person Progressive Web App for a couple to stay connected —
Phase 1: **Daily Connection**. Gratitude jar, brag board, private
compliments inbox, mood check-ins, a daily "Ask Me Anything" question, and
a Read My Mind mind-meld game.

The app is capped at exactly two accounts, forever: the first person to
sign up creates the couple, the second joins it automatically, and any
third signup is rejected. There's no invite flow to build or manage.

## Stack

- **Next.js 16** (App Router, TypeScript) + Tailwind CSS
- **Supabase** — Postgres, Auth, and Row Level Security
- **Vercel** for hosting

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com), sign in, and click **New
   project**. Pick any name/region and a database password (save it
   somewhere safe — you likely won't need it again).
2. Once the project is ready, open **SQL Editor** in the left sidebar.
3. Open `supabase/migrations/0001_init.sql` from this repo, copy the whole
   file, paste it into a new SQL Editor query, and click **Run**. This
   creates every table, the RLS policies, and the two-person signup trigger.
4. Do the same with `supabase/migrations/0002_seed_questions.sql` — this
   seeds the "Ask Me Anything" and "Read My Mind" question banks.
5. Go to **Project Settings → Data API**. You'll need the **Project URL**
   and the **anon / public** API key in the next step.
6. Go to **Authentication → Sign In / Providers → Email** and decide
   whether to require email confirmation. For a private two-person app,
   turning **Confirm email** off makes signup instant; leaving it on means
   each of you clicks a confirmation link the first time. Either works —
   the signup page already handles both.

## 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the two values from step
1.5 above:

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

## 3. Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up as yourself
first (you'll become partner 1), then sign up again in a private/incognito
window (or after logging out) with your partner's email to fill slot 2. A
third signup attempt will be rejected.

## 4. Deploy to Vercel

1. Push this repo to GitHub (already done if you're reading this from the
   repo).
2. In Vercel, click **Add New → Project** and import the GitHub repo.
3. Vercel auto-detects Next.js — no build settings to change.
4. Under **Environment Variables**, add the same two keys from step 2
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
5. Click **Deploy**.
6. Once it's live, open the URL on both of your phones and use your
   browser's **Add to Home Screen** (iOS Safari) or the install prompt
   (Android Chrome) to install it as an app.

Every push to the branch Vercel is tracking redeploys automatically.

## Project structure

```
app/
  (auth)/login, (auth)/signup       Sign in / sign up
  (app)/                            Authenticated shell (header + bottom nav)
    page.tsx                        Home dashboard / activity feed
    gratitude/                      Gratitude Jar
    brag-board/                     Brag Board
    compliments/                    Private Compliments Inbox
    mood/                           Mood Check-in + trend chart
    ask-me-anything/                Daily question
    read-my-mind/                   Mind-meld game
  actions/                          Server Actions (all writes go through these)
lib/
  supabase/                         Browser, server, and proxy (session-refresh) clients
  couple.ts                         Auth + couple-membership check, used by every page
  types.ts                          Hand-written Supabase Database types
supabase/migrations/                SQL schema, RLS policies, seed data
public/                             manifest.json, icons, service worker (PWA)
```

## What's next

Phases 2–6 (memory keeping, planning & logistics, games, growth &
reflection, and polish extras) aren't built yet — this covers Phase 1 only,
per the original build plan.
