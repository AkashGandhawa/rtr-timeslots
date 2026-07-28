// Business hours the booking board covers, and the grid granularity
// used only for the visual "available / booked" overview (not a hard limit
// on what times someone can book — see the form for that).
export const DAY_START = '09:00';
export const DAY_END = '17:00';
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
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
}
