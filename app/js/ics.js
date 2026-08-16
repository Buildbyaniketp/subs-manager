// Calendar generation — the product's actual mechanism.
//
// SPEC.md §F1: the reminder is a .ics file, not a push notification. The user's
// own calendar app does the reminding, because Google/Apple Calendar is
// infrastructure that already works on every device they own and survives the
// Android OEM battery optimisation that silently kills app-scheduled
// notifications on the handsets this market uses.
//
// Hand-rolled rather than pulled from a package: RFC 5545 is small, and the
// three things clients actually enforce — folding, escaping, CRLF — are the
// three things a dependency would hide.

import { formatINR, cycleLabel } from './money.js';
import { toICSDate, addDays } from './dates.js';

const PRODID = '-//Subs Manager//Subscription reminders//EN';
const UID_DOMAIN = 'subs-manager.local';

/** RRULE by billing cycle, so one export covers every future renewal. */
function rrule(cycle, customCycleDays) {
  switch (cycle) {
    case 'weekly': return 'FREQ=WEEKLY';
    case 'monthly': return 'FREQ=MONTHLY';
    case 'quarterly': return 'FREQ=MONTHLY;INTERVAL=3';
    case 'annual': return 'FREQ=YEARLY';
    case 'custom': {
      const days = Number(customCycleDays);
      return days > 0 ? `FREQ=DAILY;INTERVAL=${days}` : null;
    }
    default: return null;
  }
}

/** RFC 5545 §3.3.11 — escape backslash, semicolon, comma and newlines in TEXT. */
function escapeText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

const utf8 = new TextEncoder();

/**
 * RFC 5545 §3.1 — fold content lines at 75 octets, continuation lines starting
 * with a single space.
 *
 * The limit is octets, not characters, and ₹ is three of them. Folding by
 * character count would overrun the limit; folding by byte index without
 * checking would split ₹ in half and produce mojibake in the imported event.
 */
function fold(line) {
  if (utf8.encode(line).length <= 75) return line;

  const out = [];
  let current = '';
  let currentBytes = 0;
  let limit = 75;

  for (const char of line) {
    const size = utf8.encode(char).length;
    if (currentBytes + size > limit) {
      out.push(current);
      current = '';
      currentBytes = 0;
      limit = 74; // continuation lines spend one octet on the leading space
    }
    current += char;
    currentBytes += size;
  }
  if (current) out.push(current);

  return out.join('\r\n ');
}

function stamp(date = new Date()) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/**
 * SEQUENCE tells a calendar client that an event supersedes one it already has.
 * Whole seconds between creation and last edit is monotonic per subscription,
 * needs no extra stored field, and only ever increases — so re-importing after
 * an edit updates the event instead of being ignored as a duplicate.
 */
function sequence(sub) {
  const created = Date.parse(sub.createdAt);
  const updated = Date.parse(sub.updatedAt);
  if (!Number.isFinite(created) || !Number.isFinite(updated)) return 0;
  return Math.max(0, Math.min(2147483647, Math.floor((updated - created) / 1000)));
}

function buildEvent({ uid, date, summary, description, rule, alarmTrigger, alarmText, seq, dtstamp }) {
  const lines = [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `SEQUENCE:${seq}`,
    // An all-day event: DTEND is exclusive, so it is the following day.
    `DTSTART;VALUE=DATE:${toICSDate(date)}`,
    `DTEND;VALUE=DATE:${toICSDate(addDays(date, 1))}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'TRANSP:TRANSPARENT',
  ];

  if (rule) lines.push(`RRULE:${rule}`);

  lines.push(
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `TRIGGER;RELATED=START:${alarmTrigger}`,
    `DESCRIPTION:${escapeText(alarmText)}`,
    'END:VALARM',
    'END:VEVENT',
  );

  return lines;
}

/**
 * Every event for one subscription.
 *
 * A trial whose end date IS its renewal date gets a single event carrying both
 * the recurrence and the earlier alarm — two events on the same day would just
 * be a double booking. When the dates differ, they are genuinely two moments and
 * get two events.
 */
export function eventsFor(sub, dtstamp = stamp()) {
  const amount = formatINR(sub.amountMinor);
  const cycle = cycleLabel(sub.cycle, sub.customCycleDays);
  const rule = rrule(sub.cycle, sub.customCycleDays);
  const seq = sequence(sub);
  const provenance = 'Added by Subs Manager. Editing the subscription means exporting again.';

  const hasTrial = sub.isTrial && sub.trialEndsOn;
  const sameDay = hasTrial && sub.trialEndsOn === sub.nextRenewal;
  const events = [];

  if (hasTrial) {
    events.push(...buildEvent({
      uid: `${sub.id}-trial@${UID_DOMAIN}`,
      date: sub.trialEndsOn,
      summary: `${sub.name} trial ends — ${amount} starts`,
      description: `Your ${sub.name} free trial ends today. If you do nothing you will be charged ${amount} ${cycle}.\n\n${provenance}`,
      // Two days, not one: cancelling takes longer than deciding — SPEC.md §F1.
      rule: sameDay ? rule : null,
      alarmTrigger: '-P2D',
      alarmText: `${sub.name} trial ends in 2 days — ${amount} ${cycle} starts unless you cancel`,
      seq,
      dtstamp,
    }));
  }

  if (!sameDay) {
    events.push(...buildEvent({
      uid: `${sub.id}@${UID_DOMAIN}`,
      date: sub.nextRenewal,
      summary: `${sub.name} renews — ${amount}`,
      description: `${sub.name} renews today. ${amount}, billed ${cycle}.\n\n${provenance}`,
      rule,
      alarmTrigger: '-P1D',
      alarmText: `${sub.name} renews tomorrow — ${amount}`,
      seq,
      dtstamp,
    }));
  }

  return events;
}

/** A complete .ics document for the given subscriptions. */
export function buildCalendar(subscriptions) {
  const dtstamp = stamp();

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${PRODID}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Subscription renewals',
  ];

  for (const sub of subscriptions) {
    lines.push(...eventsFor(sub, dtstamp));
  }

  lines.push('END:VCALENDAR');

  // CRLF throughout, and a trailing one — RFC 5545 wants complete lines.
  return lines.map(fold).join('\r\n') + '\r\n';
}

/**
 * Which subscriptions belong in a bulk export.
 * Cancelled ones are not being billed, and neither are paused ones — putting
 * either on a calendar would be a reminder about money that is not moving.
 * The per-subscription export ignores this: pressing the button on a row is
 * explicit intent.
 */
export function calendarCandidates(subscriptions) {
  return subscriptions.filter((sub) => sub.status === 'active');
}

export function calendarFilename(sub) {
  if (!sub) return 'subs-manager-renewals.ics';
  const slug = sub.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `subs-manager-${slug || 'subscription'}.ics`;
}
