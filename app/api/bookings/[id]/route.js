import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { rangesOverlap, validateTimeRange, validateNotInPast } from '@/lib/slots';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// PUT /api/bookings/:id  — edit an existing booking (optional feature)
export async function PUT(request, { params }) {
  const supabase = getSupabase();
  const { id } = await params;
  const body = await request.json();
  const { name, date, start_time, end_time, category, note } = body;

  if (!name || !date || !start_time || !end_time || !category) {
    return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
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

  // Re-run the overlap check against every OTHER booking on that date.
  const { data: existing, error: fetchError } = await supabase
    .from('bookings')
    .select('id, start_time, end_time, name')
    .eq('date', date)
    .neq('id', id);

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  const conflict = existing.find((b) => rangesOverlap(start_time, end_time, b.start_time, b.end_time));
  if (conflict) {
    return NextResponse.json(
      { error: `That slot overlaps an existing booking (${conflict.name}, ${conflict.start_time}–${conflict.end_time}).` },
      { status: 409 }
    );
  }

  const { data, error } = await supabase
    .from('bookings')
    .update({ name, date, start_time, end_time, category, note: note || '' })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ booking: data });
}

// DELETE /api/bookings/:id  — cancel a booking (optional feature)
export async function DELETE(request, { params }) {
  const supabase = getSupabase();
  const { id } = await params;

  const { error } = await supabase.from('bookings').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}