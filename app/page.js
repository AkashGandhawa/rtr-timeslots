'use client';

import { useEffect, useState, useCallback } from 'react';
import BookingForm from '@/components/BookingForm';
import AvailabilityBoard from '@/components/AvailabilityBoard';
import BookingList from '@/components/BookingList';

export default function Home() {
  const [bookings, setBookings] = useState([]);
  const [boardDate, setBoardDate] = useState('');
  const [filters, setFilters] = useState({ date: '', category: '' });
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    const params = new URLSearchParams();
    if (filters.date) params.set('date', filters.date);
    if (filters.category) params.set('category', filters.category);
    const res = await fetch(`/api/bookings?${params.toString()}`);
    const data = await res.json();
    setBookings(data.bookings || []);
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="border-b border-teal/15 pb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-gold">Rotaract Club of University of Moratuwa</p>
        <h1 className="font-display text-3xl font-bold text-teal mt-1">Time Slot Booking Board</h1>
        <p className="text-ink/60 mt-2 max-w-2xl">
          Pick a date and a free window below. Once a slot is booked, it locks — nobody else can take the same time.
        </p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        <BookingForm
          onCreated={(booking) => {
            setBoardDate(booking.date);
            loadBookings();
          }}
        />
        <AvailabilityBoard date={boardDate} bookings={bookings} />
      </div>

      {loading ? (
        <p className="text-sm text-ink/50">Loading bookings…</p>
      ) : (
        <BookingList
          bookings={bookings}
          filters={filters}
          onFiltersChange={setFilters}
          onChanged={loadBookings}
        />
      )}

      <footer className="text-center text-xs text-ink/40 pt-4">
        Built for the RCUOM IT Team Recruitment task · rtr-timeslots
      </footer>
    </main>
  );
}
