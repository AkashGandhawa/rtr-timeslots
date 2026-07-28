-- Run this in Supabase: Project -> SQL Editor -> New query -> paste -> Run

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date not null,
  start_time time not null,
  end_time time not null,
  category text not null check (
    category in ('Meeting', 'Interview', 'Discussion', 'Important Meeting', 'Consultation')
  ),
  note text default '',
  created_at timestamptz default now(),
  constraint valid_range check (start_time < end_time)
);

create index if not exists bookings_date_idx on bookings (date);

-- Row Level Security: this app has no login, so every visitor uses the
-- public "anon" key. We allow anyone to read and insert bookings (that's
-- the point of the app), but the real duplicate/overlap protection is
-- enforced in the API route (app/api/bookings/route.js), not here.
alter table bookings enable row level security;

create policy "Anyone can read bookings"
  on bookings for select
  using (true);

create policy "Anyone can create a booking"
  on bookings for insert
  with check (true);

create policy "Anyone can update a booking"
  on bookings for update
  using (true);

create policy "Anyone can delete a booking"
  on bookings for delete
  using (true);

-- Demo data required by the task brief (section 5).
insert into bookings (name, date, start_time, end_time, category, note) values
  ('Demo User 1', '2026-08-03', '09:00', '09:30', 'Meeting', 'Project discussion'),
  ('Demo User 2', '2026-08-03', '10:00', '10:30', 'Interview', 'Team interview'),
  ('Demo User 3', '2026-08-04', '13:30', '14:00', 'Discussion', 'Technical discussion'),
  ('Demo User 4', '2026-08-05', '15:00', '15:30', 'Important Meeting', 'Planning meeting'),
  ('Demo User 5', '2026-08-06', '11:00', '11:30', 'Consultation', 'General consultation');
