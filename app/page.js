'use client';

import { useEffect, useState, useCallback } from 'react';
import { CalendarClock, Loader2 } from 'lucide-react';
import BookingForm from '@/components/BookingForm';
import AvailabilityBoard from '@/components/AvailabilityBoard';
import BookingList from '@/components/BookingList';

export default function Home() {
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [boardDate, setBoardDate] = useState('');
  const [filters, setFilters] = useState({ date: '', category: '' });
  const [loading, setLoading] = useState(true);
  const [boardLoading, setBoardLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    const params = new URLSearchParams();
    if (filters.date) params.set('date', filters.date);
    if (filters.category) params.set('category', filters.category);
    const res = await fetch(`/api/bookings?${params.toString()}`);
    const data = await res.json();
    setBookings(data.bookings || []);
    setLoading(false);
  }, [filters]);

  // The availability board needs every booking regardless of the list's
  // filters (a category filter shouldn't make booked slots look free).
  const loadAllBookings = useCallback(async () => {
    const res = await fetch('/api/bookings');
    const data = await res.json();
    setAllBookings(data.bookings || []);
    setBoardLoading(false);
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    loadAllBookings();
  }, [loadAllBookings]);

  function refreshAll() {
    loadBookings();
    loadAllBookings();
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="border-b border-teal/15 pb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-gold">Rotaract Mora</p>
        <h1 className="font-display text-3xl font-bold text-teal mt-1 flex items-center gap-2.5">
          <CalendarClock size={28} strokeWidth={2.2} />
          Time Slot Booking Manager
        </h1>
        <p className="text-ink/60 mt-1">Reserve a slot, see the availability, and manage your bookings.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        <BookingForm
          onDateChange={setBoardDate}
          onCreated={(booking) => {
            setBoardDate(booking.date);
            refreshAll();
          }}
        />
        {boardLoading ? (
          <LoadingCard label="Loading the board…" />
        ) : (
          <AvailabilityBoard date={boardDate} bookings={allBookings} />
        )}
      </div>

      {loading ? (
        <LoadingCard label="Loading bookings…" />
      ) : (
        <BookingList
          bookings={bookings}
          filters={filters}
          onFiltersChange={setFilters}
          onChanged={refreshAll}
        />
      )}

      <footer className="text-center text-xs text-ink/40 pt-4">
        © {new Date().getFullYear()} W.A.G.Rodrigo for Rotaract Mora. All rights reserved.
      </footer>
    </main>
  );
}

function LoadingCard({ label }) {
  return (
    <div className="bg-white rounded-2xl border border-teal/10 shadow-sm p-6 flex items-center justify-center gap-2 text-sm text-ink/50 min-h-[120px]">
      <Loader2 size={16} className="animate-spin" />
      {label}
    </div>
  );
}
