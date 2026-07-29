import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { rangesOverlap, validateTimeRange, validateNotInPast } from '@/lib/slots';

// Server-side Supabase client (uses the same anon key; RLS policies in
// supabase/schema.sql are what keep this safe for a public app).
function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

const CATEGORIES = ['Meeting', 'Interview', 'Discussion', 'Important Meeting', 'Consultation'];

// GET /api/bookings?date=2026-08-03&category=Meeting
export async function GET(request) {
  const supabase = getSupabase();
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const category = searchParams.get('category');

  let query = supabase.from('bookings').select('*').order('date', { ascending: true }).order('start_time', { ascending: true });

  if (date) query = query.eq('date', date);
  if (category) query = query.eq('category', category);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ bookings: data });
}

// POST /api/bookings
// body: { name, date, start_time, end_time, category, note }
export async function POST(request) {
  const supabase = getSupabase();
  const body = await request.json();
  const { name, date, start_time, end_time, category, note } = body;

  // --- Basic validation ---
  if (!name || !date || !start_time || !end_time || !category) {
    return NextResponse.json(
      { error: 'Name, date, start time, end time, and category are all required.' },
      { status: 400 }
    );
  }

  if (!CATEGORIES.includes(category)) {
    return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
  }

  if (start_time >= end_time) {
    const rangeError = validateTimeRange(start_time, end_time);
    if (rangeError) {
      return NextResponse.json({ error: rangeError }, { status: 400 });
    }
    const pastError = validateNotInPast(date, start_time);
    if (pastError) {
      return NextResponse.json({ error: pastError }, { status: 400 });
    }
    return NextResponse.json({ error: 'End time must be after start time.' }, { status: 400 });
  }

  // --- Overlap check: pull every booking already on that date, then compare
  // ranges in JS. This is the one rule the whole task hinges on, so it is
  // deliberately explicit rather than clever. ---
  const { data: existing, error: fetchError } = await supabase
    .from('bookings')
    .select('id, start_time, end_time, name')
    .eq('date', date);

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  const conflict = existing.find((b) => rangesOverlap(start_time, end_time, b.start_time, b.end_time));

  if (conflict) {
    return NextResponse.json(
      {
        error: `That slot overlaps an existing booking (${conflict.name}, ${conflict.start_time}–${conflict.end_time}). Pick a different time.`,
      },
      { status: 409 }
    );
  }

  const { data, error } = await supabase
    .from('bookings')
    .insert([{ name, date, start_time, end_time, category, note: note || '' }])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ booking: data }, { status: 201 });
}