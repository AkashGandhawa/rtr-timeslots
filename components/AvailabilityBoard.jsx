'use client';

import { useEffect, useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { buildDayGrid, rangesOverlap, formatTime12h, toMinutes } from '@/lib/slots';

const PAGE_SIZE_DEFAULT = 8; // 2 rows x 4 columns
const PAGE_SIZE_LARGE = 16; // 4 rows x 4 columns — large screens have the room
const LARGE_BREAKPOINT = '(min-width: 1024px)'; // matches Tailwind's lg:

// Classifies a booked cell relative to the current moment — used to color
// upcoming, ongoing, and already-finished bookings differently on the board.
function getSlotStatus(cellStart, cellEnd, date) {
  const todayStr = new Date().toISOString().slice(0, 10);
  if (date < todayStr) return 'finished';
  if (date > todayStr) return 'upcoming';
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (nowMinutes < toMinutes(cellStart)) return 'upcoming';
  if (nowMinutes >= toMinutes(cellEnd)) return 'finished';
  return 'ongoing';
}

// Deliberately hardcoded hex values here, not the teal/gold/ink theme tokens
// from tailwind.config.js — the slot cards keep their original warm-neutral
// scheme even as the rest of the site's color theme changes.
const STATUS_STYLES = {
  upcoming: 'bg-[#C99A3E]/25 border-[#C99A3E] text-[#0F3D3E]',
  ongoing: 'bg-blue-100 border-blue-500 text-blue-700',
  finished: 'bg-[#12211F]/5 border-[#12211F]/10 text-[#12211F]/40',
};
const AVAILABLE_STYLE = 'bg-green-100 border-green-500 text-green-800';

export default function AvailabilityBoard({ date, bookings }) {
  const grid = useMemo(() => buildDayGrid(), []);
  const dayBookings = bookings.filter((b) => b.date === date);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_DEFAULT);
  const pageCount = Math.ceil(grid.length / pageSize);
  const [page, setPage] = useState(0);

  // Large screens have room for more cells per page (4 rows instead of 2).
  useEffect(() => {
    const mq = window.matchMedia(LARGE_BREAKPOINT);
    const applySize = () => setPageSize(mq.matches ? PAGE_SIZE_LARGE : PAGE_SIZE_DEFAULT);
    applySize();
    mq.addEventListener('change', applySize);
    return () => mq.removeEventListener('change', applySize);
  }, []);

  // Whenever the date (or page size) changes, jump to the page containing
  // "now" if that date is today; otherwise start from the first page.
  useEffect(() => {
    if (!date) return;
    const todayStr = new Date().toISOString().slice(0, 10);
    if (date === todayStr) {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const index = grid.findIndex((cell) => toMinutes(cell.start) <= nowMinutes && nowMinutes < toMinutes(cell.end));
      setPage(index >= 0 ? Math.floor(index / pageSize) : 0);
    } else {
      setPage(0);
    }
  }, [date, grid, pageSize]);

  const pageCells = grid.slice(page * pageSize, page * pageSize + pageSize);

  useEffect(() => {
    setPage((p) => Math.min(p, Math.max(0, pageCount - 1)));
  }, [pageCount]);

  return (
    <div className="bg-white rounded-2xl border border-teal/10 shadow-sm p-6">
      <div className="mb-4">
        <h2 className="font-display text-lg font-semibold text-teal flex items-center gap-2">
          <CalendarDays size={18} />
          Status {date && ('| ' + date + ' | ' + dayBookings.length + ' bookings')}
        </h2>
        <div className="flex items-center gap-3 text-xs text-ink/60 flex-wrap mt-2">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-green-100 border border-green-500 inline-block" /> Available</span>
<span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#C99A3E]/60 border border-[#C99A3E] inline-block" /> Upcoming</span>
<span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-100 border border-blue-500 inline-block" /> Ongoing</span>
<span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#12211F]/10 border border-[#12211F]/20 inline-block" /> Finished</span>
        </div>
      </div>

      {!date ? (
        <p className="text-sm text-ink/50">Pick a date in the form to see the board fill in.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-sm">
            {pageCells.map((cell) => {
              const match = dayBookings.find((b) => rangesOverlap(cell.start, cell.end, b.start_time, b.end_time));
              const status = match ? getSlotStatus(cell.start, cell.end, date) : null;
              return (
                <div
                  key={cell.start}
                  title={match ? `${match.name} · ${match.category} (${status})` : 'Available'}
                  className={`ticket rounded-lg px-2 py-2.5 border text-center leading-tight ${
                    match ? STATUS_STYLES[status] : AVAILABLE_STYLE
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
