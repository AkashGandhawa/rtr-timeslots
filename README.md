# Rotaract Mora | Time Slot Booking

[![Netlify Status](https://api.netlify.com/api/v1/badges/704e6d0e-a9fd-44a3-864e-6a2336c8a559/deploy-status)](https://app.netlify.com/projects/rtr-timeslots/deploys)

A small time slot booking board built for the Rotaract Club of University of Moratuwa IT Team recruitment task. Anyone can book an open half-hour-or-longer window on a given date; once booked, that window locks so nobody else can double-book it.

## Tech stack

- **Next.js 14** (App Router) — frontend + backend API routes in one project
- **Supabase** (hosted Postgres) — shared database, reachable from wherever the app is deployed
- **Tailwind CSS** — styling
- **lucide-react** — icon set used throughout the UI
- Deployable to **Vercel** or **Netlify** (both covered below)

## How overlap prevention works

Every booking has a `date`, `start_time`, and `end_time`. When a new booking comes in, the API (`app/api/bookings/route.js`) fetches every existing booking on that date and checks whether the new range overlaps any of them using standard interval-overlap logic (`lib/slots.js`):

```
overlap = existingStart < newEnd AND newStart < existingEnd
```

If any existing booking overlaps, the request is rejected with a clear error naming the conflicting booking — so partial overlaps are blocked, not just exact duplicates.

## 1. Set up the database (Supabase)

Supabase is a free hosted Postgres database with an auto-generated API — this is the "shared database" the task asks for.

1. Go to [supabase.com](https://supabase.com) and sign up (GitHub login is fastest).
2. Click **New project**. Pick any name (e.g. `rtr-timeslots`), set a database password (save it somewhere), pick the region closest to you, and click **Create new project**. Wait ~1 minute for it to spin up.
3. In the left sidebar, open **SQL Editor** → **New query**.
4. Open `supabase/schema.sql` from this repo, copy all of it, paste it into the editor, and click **Run**. This creates the `bookings` table, sets up security policies, and inserts the 5 demo records the task requires.
5. In the left sidebar, go to **Project Settings** → **API**. Copy:
   - **Project URL**
   - **anon public** key (under Project API keys)

Optional: to reset the table and seed 10 demo records instead of 5, run `supabase/reseed_10_demo.sql` the same way (SQL Editor → paste → Run). It clears the table first, so only run it if you don't need to keep any existing bookings.

## 2. Run it locally

```bash
npm install
cp .env.local.example .env.local
```

Paste your Project URL and anon key into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

Then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: rtr-timeslots"
git branch -M main
git remote add origin https://github.com/<your-username>/rtr-timeslots.git
git push -u origin main
```

Make sure the repo is **public** so it can be reviewed.

## 4. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up/log in with GitHub.
2. Click **Add New… → Project**, pick your `rtr-timeslots` repo.
3. Before deploying, expand **Environment Variables** and add the same two values from `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**. After it finishes, you'll get a live URL like `rtr-timeslots.vercel.app`.

That URL, connected to the Supabase project with the seeded demo data, is your submission link.

## 4b. Deploy on Netlify (alternative to Vercel)

Netlify works just as well for a Next.js App Router project like this one.

1. Go to [netlify.com](https://netlify.com) and sign up/log in with GitHub.
2. Click **Add new site → Import an existing project**, then pick your `rtr-timeslots` repo.
3. Netlify auto-detects Next.js (build command `npm run build`, publish directory `.next`) via its built-in Next.js runtime — no manual plugin setup needed for a standard project like this one. A `netlify.toml` is included in this repo as a safety net in case auto-detection doesn't kick in.
4. Before the first deploy, go to **Site configuration → Environment variables** and add the same two values from `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy site**. You'll get a live URL like `rtr-timeslots.netlify.app`.

**If database operations (booking/edit/delete) return a 500 error on the live Netlify site**, it's almost always one of these:
- The environment variables are missing or misspelled — double check the exact names above under **Site configuration → Environment variables**.
- You added the env vars *after* the first deploy — since `NEXT_PUBLIC_*` values are baked in at build time, trigger a fresh deploy (**Deploys → Trigger deploy → Clear cache and deploy site**) after adding/changing them.
- To see the actual server-side error instead of a generic 500, check **Logs → Functions** in the Netlify dashboard and look at the most recent invocation of the failing API route.

## Project structure

```
app/
  page.js                 -- main page: form, availability board, booking list
  layout.js                -- root layout, global styles
  globals.css               -- Tailwind directives, color/theme CSS, placeholder contrast fix
  icon.svg                  -- favicon (auto-served by Next.js)
  api/bookings/route.js    -- GET (list/filter), POST (create + overlap + past-date check)
  api/bookings/[id]/route.js -- PUT (edit + overlap + past-date check), DELETE (cancel)
components/
  BookingForm.jsx          -- booking form
  AvailabilityBoard.jsx    -- paginated grid of booked/available half-hour cells, color-coded by status
  BookingList.jsx          -- paginated, filterable list with edit/delete and status pills
lib/
  slots.js                 -- time-range helpers, overlap check, past-date check, status classification
  supabaseClient.js         -- Supabase client for browser-side use
supabase/
  schema.sql                -- table definition, RLS policies, 5 demo records
  reseed_10_demo.sql        -- clears the table and reseeds 10 demo records
netlify.toml                -- explicit Next.js runtime plugin declaration for Netlify
.vscode/settings.json        -- silences the harmless "@tailwind unknown at-rule" editor warning
```

## Features

- Booking form: name, date, start/end time (30-minute steps, auto-snapped), category, note
- Live availability board for the selected date, paginated (more slots per page on large screens), color-coded as Available / Upcoming / Ongoing / Finished
- Duplicate/overlapping booking prevention, enforced server-side
- Bookings can't be created or edited into the past — enforced both in the date/time pickers and server-side
- Filter bookings by date and/or category, with a paginated list (5 per page)
- Edit (double-click a row, or the Edit button) or delete (with a confirmation dialog) an existing booking
- Status pills on each booking (Past / Ongoing; Upcoming is unmarked)
- Loading states throughout (initial load, filtering, saving, deleting)
- Custom favicon and icon set (lucide-react) across the UI
- Purple-based color theme with accessible text contrast
- Responsive layout (mobile → desktop)