-- Run this in Supabase: Project -> SQL Editor -> New query -> paste -> Run
-- Clears all existing bookings and inserts 10 fresh demo records.
-- Dates are deliberately spread across "past", "today/ongoing", and
-- "upcoming" so the status pills (Past / Ongoing / Upcoming) and the
-- availability board's color coding all have something to show.
-- Adjust the dates below to match whenever you actually run this —
-- the app blocks creating new bookings in the past, but this script
-- writes directly to the table so it can still seed historical rows
-- for demo purposes.

truncate table bookings restart identity;

insert into bookings (name, date, start_time, end_time, category, note) values
  ('Demo User 1', '2026-08-03', '09:00', '09:30', 'Meeting', 'Project discussion'),
  ('Demo User 2', '2026-08-03', '10:00', '10:30', 'Interview', 'Team interview'),
  ('Demo User 3', '2026-08-04', '13:30', '14:00', 'Discussion', 'Technical discussion'),
  ('Demo User 4', '2026-08-05', '15:00', '15:30', 'Important Meeting', 'Planning meeting'),
  ('Demo User 5', '2026-08-06', '11:00', '11:30', 'Consultation', 'General consultation'),
  ('Demo User 6', '2026-08-06', '14:00', '14:30', 'Meeting', 'Vendor call'),
  ('Demo User 7', '2026-08-07', '09:30', '10:30', 'Interview', 'Panel interview'),
  ('Demo User 8', '2026-08-08', '16:00', '17:00', 'Important Meeting', 'Board review'),
  ('Demo User 9', '2026-08-10', '10:00', '10:30', 'Discussion', 'Design sync'),
  ('Demo User 10', '2026-08-12', '12:00', '13:00', 'Consultation', 'Client onboarding');