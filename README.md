# Rotaract Mora | Time Slot Booking

[![Netlify Status](https://api.netlify.com/api/v1/badges/704e6d0e-a9fd-44a3-864e-6a2336c8a559/deploy-status)](https://app.netlify.com/projects/rtr-timeslots/deploys)

A small time slot booking board built for the Rotaract Club of University of Moratuwa IT Team recruitment task. Anyone can book an open half-hour-or-longer window on a given date; once booked, that window locks so nobody else can double-book it.

## Tech stack

- **Next.js 14** (App Router) — frontend + backend API routes in one project
- **Supabase** (hosted Postgres) — shared database, reachable from wherever the app is deployed
- **Tailwind CSS** — styling
- Deployed on **Netlify**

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

## Project structure

```
app/
  page.js                 -- main page: form, availability board, booking list
  layout.js                -- root layout, global styles
  api/bookings/route.js    -- GET (list/filter), POST (create + overlap check)
  api/bookings/[id]/route.js -- PUT (edit + overlap check), DELETE (cancel)
components/
  BookingForm.jsx          -- booking form
  AvailabilityBoard.jsx    -- visual grid of booked/available half-hour cells
  BookingList.jsx          -- filterable list with edit/delete
lib/
  slots.js                 -- time-range helpers + the overlap-check function
  supabaseClient.js         -- Supabase client for browser-side use
supabase/
  schema.sql                -- table definition, RLS policies, demo data
```

## Features

- Booking form: name, date, start/end time, category, note
- Live availability board for the selected date (booked vs. open half-hour cells)
- Duplicate/overlapping booking prevention, enforced server-side
- Filter bookings by date and/or category
- Edit or delete an existing booking
- Responsive layout (mobile → desktop)
