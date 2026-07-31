// Business hours the booking board covers, and the grid granularity
// used only for the visual "available / booked" overview (not a hard limit
// on what times someone can book — see the form for that).
export const DAY_START = '08:00';
export const DAY_END = '24:00';
export const GRID_STEP_MINUTES = 30;

// Turn "HH:MM" into minutes-from-midnight, so we can compare times as numbers.
export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function toHHMM(totalMinutes) {
  const h = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
  const m = (totalMinutes % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

// Rounds a "HH:MM" value to the nearest grid step and clamps it inside the
// bookable window — used to correct any off-grid value a time picker lets
// through (some mobile browsers don't fully honor the `step` attribute).
export function snapToStep(hhmm, stepMinutes = GRID_STEP_MINUTES) {
  if (!hhmm) return hhmm;
  const min = toMinutes(DAY_START);
  const max = toMinutes(DAY_END);
  let minutes = Math.round(toMinutes(hhmm) / stepMinutes) * stepMinutes;
  minutes = Math.min(Math.max(minutes, min), max);
  return toHHMM(minutes);
}

// Two ranges overlap if one starts before the other ends, in both directions.
export function rangesOverlap(startA, endA, startB, endB) {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(startB) < toMinutes(endA);
}

// Build the fixed list of half-hour grid cells shown on the availability board.
export function buildDayGrid(stepMinutes = GRID_STEP_MINUTES) {
  const slots = [];
  let cursor = toMinutes(DAY_START);
  const end = toMinutes(DAY_END);
  while (cursor < end) {
    slots.push({ start: toHHMM(cursor), end: toHHMM(cursor + stepMinutes) });
    cursor += stepMinutes;
  }
  return slots;
}

export function formatTime12h(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const h24 = h % 24; // 24:00 (end-of-day midnight) -> 0, i.e. 12 AM
  const period = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}

// Shared server-side check: is this start/end pair inside the bookable
// window and aligned to the grid step? Used by both the POST and PUT
// route handlers so the rule only has to be defined once.
export function validateTimeRange(start_time, end_time) {
  if (toMinutes(start_time) < toMinutes(DAY_START) || toMinutes(end_time) > toMinutes(DAY_END)) {
    return `Bookings must fall between ${DAY_START} and ${DAY_END === '24:00' ? '23:59' : DAY_END}.`;
  }
  if (toMinutes(start_time) % GRID_STEP_MINUTES !== 0 || toMinutes(end_time) % GRID_STEP_MINUTES !== 0) {
    return `Times must fall on ${GRID_STEP_MINUTES}-minute steps (e.g. 9:00, 9:30, 10:00).`;
  }
  return null;
}

// Classifies a booking as 'finished', 'ongoing', or 'upcoming' relative to
// right now. Shared helper — the booking list uses this directly; the
// availability board keeps its own local copy since its display logic
// (grid cells, not individual bookings) is a different shape.
export function getBookingStatus(date, start_time, end_time) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  if (date < todayStr) return 'finished';
  if (date > todayStr) return 'upcoming';
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (nowMinutes < toMinutes(start_time)) return 'upcoming';
  if (nowMinutes >= toMinutes(end_time)) return 'finished';
  return 'ongoing';
}

// Shared server-side check: rejects booking/editing a slot that has
// already started, based on the server's own clock (never trusts a
// client-supplied "now").
export function validateNotInPast(date, start_time) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  if (date < todayStr) {
    return 'That date has already passed.';
  }
  if (date === todayStr) {
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    if (toMinutes(start_time) < nowMinutes) {
      return 'That time has already passed today.';
    }
  }
  return null;
}