// Export and import.
//
// SPEC.md §F3: this ships in V1, not later. Data loss is the specific event that
// converts tedious setup into permanent abandonment, and this app keeps
// everything in localStorage, where a cleared browser wipes it. Export is what
// makes local-only storage honest.

import { annualMinor } from './money.js';

/** Hand the browser a file. */
export function download(filename, content, mimeType) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoke on the next tick — revoking synchronously can beat the download in
  // some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function todayStamp() {
  return new Date().toISOString().slice(0, 10);
}

// ── JSON ───────────────────────────────────────────────────────────────────

/** The complete AppState. Re-importing this restores everything. */
export function toJSON(state) {
  return JSON.stringify(state, null, 2);
}

export function exportJSON(state) {
  download(`subs-manager-${todayStamp()}.json`, toJSON(state), 'application/json');
}

/**
 * Parse an exported JSON file. Throws with a readable message rather than
 * letting a SyntaxError reach the user.
 */
export function parseJSON(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error("That doesn't look like a Subs Manager export.");
  }
  if (!Array.isArray(parsed.subscriptions)) {
    throw new Error('No subscriptions found in that file.');
  }
  return parsed;
}

export function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error("That file couldn't be read."));
    reader.readAsText(file);
  });
}

// ── CSV ────────────────────────────────────────────────────────────────────

const COLUMNS = [
  'name',
  'amount_inr',
  'currency',
  'cycle',
  'custom_cycle_days',
  'next_renewal',
  'is_trial',
  'trial_ends_on',
  'status',
  'category',
  'note',
  'annual_inr',
];

/** RFC 4180 — quote when the value contains a comma, quote, or newline. */
function csvCell(value) {
  const text = value === undefined || value === null ? '' : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function rupees(minor) {
  return (Math.round(minor) / 100).toFixed(2);
}

export function toCSV(subscriptions) {
  const rows = [COLUMNS.join(',')];

  for (const sub of subscriptions) {
    rows.push([
      sub.name,
      rupees(sub.amountMinor),
      sub.currency,
      sub.cycle,
      sub.customCycleDays ?? '',
      sub.nextRenewal,
      sub.isTrial ? 'yes' : 'no',
      sub.trialEndsOn ?? '',
      sub.status,
      sub.category ?? '',
      sub.note ?? '',
      rupees(annualMinor(sub)),
    ].map(csvCell).join(','));
  }

  // CRLF line endings, and a UTF-8 BOM so Excel reads the file as UTF-8 — without
  // it, ₹ and any non-Latin service name arrive as mojibake.
  return '﻿' + rows.join('\r\n') + '\r\n';
}

export function exportCSV(subscriptions) {
  download(`subs-manager-${todayStamp()}.csv`, toCSV(subscriptions), 'text/csv');
}
