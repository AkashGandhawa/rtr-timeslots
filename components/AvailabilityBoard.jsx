'use client';

import { useEffect, useMemo, useState } from 'react';
import { buildDayGrid, rangesOverlap, formatTime12h, toMinutes } from '@/lib/slots';

const PAGE_SIZE = 8; // 2 rows x 4 columns per page

export default function AvailabilityBoard({ date, bookings }) {
  const grid = useMemo(() => buildDayGrid(), []);
  const dayBookings = bookings.filter((b) => b.date === date);
  const pageCount = Math.ceil(grid.length / PAGE_SIZE);
  const [page, setPage] = useState(0);

  // Whenever the date changes, jump to the page containing "now" if that
  // date is today; otherwise start from the first page.
  useEffect(() => {
    if (!date) return;
    const todayStr = new Date().toISOString().slice(0, 10);
    if (date === todayStr) {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const index = grid.findIndex((cell) => toMinutes(cell.start) <= nowMinutes && nowMinutes < toMinutes(cell.end));
      setPage(index >= 0 ? Math.floor(index / PAGE_SIZE) : 0);
    } else {
      setPage(0);
    }
  }, [date, grid]);

  const pageCells = grid.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <div className="bg-white rounded-2xl border border-teal/10 shadow-sm p-6">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-teal">Booking Status {date && ' | ' + date || ''}</h2>
        <div className="flex items-center gap-4 text-xs text-ink/60">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-sage border border-teal/30 inline-block" /> Available</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-gold inline-block" /> Booked</span>
        </div>
      </div>

      {!date ? (
        <p className="text-sm text-ink/50">Pick a date in the form to see the board fill in.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-sm">
            {pageCells.map((cell) => {
              const match = dayBookings.find((b) => rangesOverlap(cell.start, cell.end, b.start_time, b.end_time));
              return (
                <div
                  key={cell.start}
                  title={match ? `${match.name} · ${match.category}` : 'Available'}
                  className={`ticket rounded-lg px-2 py-2.5 border text-center leading-tight ${
                    match
                      ? 'bg-gold/25 border-gold text-teal'
                      : 'bg-sage/50 border-teal/15 text-ink/70'
                  }`}
                >
                  <div className="font-semibold">{formatTime12h(cell.start)}</div>
                  <div className="opacity-70 text-xs">{formatTime12h(cell.end)}</div>
                  {match && <div className="mt-1 truncate text-xs">{match.name}</div>}
                </div>
              );
            })}
          </div>

          {pageCount > 1 && (
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-teal/10 text-sm">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-3 py-1.5 rounded-lg border border-teal/15 text-teal disabled:opacity-30 disabled:cursor-not-allowed hover:bg-sage/40 transition-colors"
              >
                ← Earlier
              </button>
              <span className="text-ink/50 font-mono text-xs">
                {formatTime12h(pageCells[0].start)} – {formatTime12h(pageCells[pageCells.length - 1].end)}
                <span className="mx-1.5">·</span>
                Page {page + 1} of {pageCount}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                disabled={page === pageCount - 1}
                className="px-3 py-1.5 rounded-lg border border-teal/15 text-teal disabled:opacity-30 disabled:cursor-not-allowed hover:bg-sage/40 transition-colors"
              >
                Later →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}