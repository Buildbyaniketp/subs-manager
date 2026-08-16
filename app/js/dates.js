// Dates — plain calendar dates as 'YYYY-MM-DD' strings.
//
// All arithmetic runs through Date.UTC. A renewal date is a calendar date, not
// an instant, and building it with the local constructor makes it drift by a day
// for anyone east or west of UTC.

const MS_PER_DAY = 86400000;

/** Today, in the user's own timezone, as YYYY-MM-DD. */
export function todayISO() {
  const now = new Date();
  return toISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function toISO(year, month, day) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** 'YYYY-MM-DD' → { year, month, day }. Returns null if it isn't a date. */
export function parts(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ''));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

export function isValidISO(iso) {
  const p = parts(iso);
  if (!p) return false;
  // Rejects 2026-02-30 and friends: the UTC date would roll into March.
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day));
  return d.getUTCMonth() === p.month - 1 && d.getUTCDate() === p.day;
}

function toUTC(iso) {
  const p = parts(iso);
  if (!p) return null;
  return Date.UTC(p.year, p.month - 1, p.day);
}

function fromUTC(ms) {
  const d = new Date(ms);
  return toISO(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function addDays(iso, days) {
  const ms = toUTC(iso);
  if (ms === null) return iso;
  return fromUTC(ms + days * MS_PER_DAY);
}

/** Whole days from `from` to `to`. Negative when `to` is in the past. */
export function daysBetween(from, to) {
  const a = toUTC(from);
  const b = toUTC(to);
  if (a === null || b === null) return 0;
  return Math.round((b - a) / MS_PER_DAY);
}

export function daysUntil(iso) {
  return daysBetween(todayISO(), iso);
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Add whole months, clamping the day to the end of the target month. */
function addMonths(iso, months, anchorDay) {
  const p = parts(iso);
  if (!p) return iso;
  const day = anchorDay ?? p.day;
  const totalMonths = (p.year * 12) + (p.month - 1) + months;
  const year = Math.floor(totalMonths / 12);
  const month = (totalMonths % 12) + 1;
  return toISO(year, month, Math.min(day, daysInMonth(year, month)));
}

/**
 * Advance one billing cycle.
 *
 * `anchorDay` is the day-of-month the subscription is really anchored to. It
 * matters: a subscription billed on the 31st clamps to 28 Feb, and without the
 * anchor it would then step to 28 Mar and stay stuck on the 28th for good.
 * Pass the original day-of-month and it returns to 31 Mar correctly.
 */
export function advance(iso, cycle, customCycleDays, anchorDay) {
  switch (cycle) {
    case 'weekly': return addDays(iso, 7);
    case 'monthly': return addMonths(iso, 1, anchorDay);
    case 'quarterly': return addMonths(iso, 3, anchorDay);
    case 'annual': return addMonths(iso, 12, anchorDay);
    case 'custom': {
      const days = Number(customCycleDays);
      return days > 0 ? addDays(iso, days) : iso;
    }
    default: return iso;
  }
}

/**
 * Step a past renewal date forward by whole cycles until it is today or later.
 * Capped so a corrupt date can't spin the loop.
 */
export function rollForward(iso, cycle, customCycleDays, from = todayISO()) {
  if (!isValidISO(iso)) return iso;
  const anchorDay = parts(iso).day;
  let current = iso;
  let guard = 0;
  while (daysBetween(from, current) < 0 && guard < 2000) {
    const next = advance(current, cycle, customCycleDays, anchorDay);
    if (next === current) break; // no-op cycle; stop rather than spin
    current = next;
    guard += 1;
  }
  return current;
}

/** "in 6 days" · "tomorrow" · "today" · "3 days ago" */
export function relative(iso) {
  const days = daysUntil(iso);
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days === -1) return 'yesterday';
  if (days > 0) return `in ${days} days`;
  return `${Math.abs(days)} days ago`;
}

/** Compact countdown for the signage badge: T-6, TODAY, T+3 */
export function countdown(iso) {
  const days = daysUntil(iso);
  if (days === 0) return 'TODAY';
  return days > 0 ? `T-${days}` : `T+${Math.abs(days)}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "14 Aug" — with the year appended only when it isn't the current one. */
export function formatDate(iso) {
  const p = parts(iso);
  if (!p) return '—';
  const thisYear = Number(todayISO().slice(0, 4));
  const base = `${p.day} ${MONTHS[p.month - 1]}`;
  return p.year === thisYear ? base : `${base} ${p.year}`;
}

/** YYYYMMDD, the DATE form an .ics DTSTART needs. */
export function toICSDate(iso) {
  return String(iso).replace(/-/g, '');
}
