'use client';

import { buildDayGrid, rangesOverlap, formatTime12h } from '@/lib/slots';

export default function AvailabilityBoard({ date, bookings }) {
  const grid = buildDayGrid();
  const dayBookings = bookings.filter((b) => b.date === date);

  return (
    <div className="bg-white rounded-2xl border border-teal/10 shadow-sm p-6">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-teal">Board for {date || '—'}</h2>
        <div className="flex items-center gap-4 text-xs text-ink/60">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-sage border border-teal/30 inline-block" /> Available</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-gold inline-block" /> Booked</span>
        </div>
      </div>

      {!date ? (
        <p className="text-sm text-ink/50">Pick a date in the form to see the board fill in.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          {grid.map((cell) => {
            const match = dayBookings.find((b) => rangesOverlap(cell.start, cell.end, b.start_time, b.end_time));
            return (
              <div
                key={cell.start}
                title={match ? `${match.name} · ${match.category}` : 'Available'}
                className={`ticket rounded-lg px-2 py-2 border text-center leading-tight ${
                  match
                    ? 'bg-gold/25 border-gold text-teal'
                    : 'bg-sage/50 border-teal/15 text-ink/70'
                }`}
              >
                <div className="font-medium">{formatTime12h(cell.start)}</div>
                <div className="opacity-70">{formatTime12h(cell.end)}</div>
                {match && <div className="mt-1 truncate">{match.name}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
