// State — the whole app's data, in localStorage under one key.
//
// SPEC.md §5: single key `subs-manager-state`, serialised AppState, written on
// every mutation. On load, a missing or lower schemaVersion is MIGRATED, never
// discarded.

import { getService, SERVICES, CATEGORIES } from './services.js';
import { todayISO, advance, rollForward, isValidISO, parts } from './dates.js';
import { emptyProfile } from './profile.js';

const STORAGE_KEY = 'subs-manager-state';
// v2 added `profile`. Anyone who used v1 keeps every subscription — see migrate().
const SCHEMA_VERSION = 2;

const CYCLES = ['monthly', 'quarterly', 'annual', 'weekly', 'custom'];
const STATUSES = ['active', 'paused', 'cancelled'];

let state = emptyState();
let storageBlocked = false;
const listeners = new Set();

function emptyState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    subscriptions: [],
    settings: { currency: 'INR', reminderLeadDays: 1 },
    profile: emptyProfile(),
  };
}

function uuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  // Non-secure contexts (plain http on a LAN IP) have no randomUUID.
  return 'sub-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function now() {
  return new Date().toISOString();
}

// ── Sanitising ─────────────────────────────────────────────────────────────
// Everything that enters state — from storage or from an imported file — passes
// through here. A hand-edited JSON file should never be able to break a render.

function sanitiseSubscription(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const name = String(raw.name ?? '').trim();
  if (!name) return null;

  const cycle = CYCLES.includes(raw.cycle) ? raw.cycle : 'monthly';
  const amountMinor = Number.isFinite(Number(raw.amountMinor))
    ? Math.max(0, Math.round(Number(raw.amountMinor)))
    : 0;

  let customCycleDays;
  if (cycle === 'custom') {
    const days = Math.round(Number(raw.customCycleDays));
    customCycleDays = Number.isFinite(days) && days > 0 ? days : 30;
  }

  const nextRenewal = isValidISO(raw.nextRenewal)
    ? raw.nextRenewal
    : advance(todayISO(), cycle, customCycleDays);

  const isTrial = Boolean(raw.isTrial);
  const trialEndsOn = isTrial && isValidISO(raw.trialEndsOn) ? raw.trialEndsOn : undefined;

  const createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : now();

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uuid(),
    name,
    serviceId: getService(raw.serviceId) ? raw.serviceId : null,
    amountMinor,
    currency: typeof raw.currency === 'string' && raw.currency ? raw.currency : 'INR',
    cycle,
    ...(customCycleDays ? { customCycleDays } : {}),
    nextRenewal,
    isTrial,
    ...(trialEndsOn ? { trialEndsOn } : {}),
    status: STATUSES.includes(raw.status) ? raw.status : 'active',
    ...(raw.category ? { category: String(raw.category) } : {}),
    ...(raw.note ? { note: String(raw.note) } : {}),
    createdAt,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : createdAt,
  };
}

const CATEGORY_IDS = new Set(CATEGORIES.map((category) => category.id));

function sanitiseProfile(raw) {
  if (!raw || typeof raw !== 'object') return emptyProfile();

  // The avatar is trusted only as far as "it is a data: image URI we wrote".
  // Anything else — a remote URL, a javascript: scheme — is dropped, because
  // this string goes straight into an img src.
  const avatar = typeof raw.avatar === 'string' && /^data:image\/(png|jpeg|webp);base64,/.test(raw.avatar)
    ? raw.avatar
    : null;

  return {
    name: typeof raw.name === 'string' ? raw.name.slice(0, 60) : '',
    avatar,
    likes: Array.isArray(raw.likes) ? [...new Set(raw.likes)].filter((id) => CATEGORY_IDS.has(id)) : [],
  };
}

/**
 * Bring any stored shape up to the current schema.
 *
 * One block per version, applied in order. SPEC.md §5: a missing or lower
 * schemaVersion is MIGRATED, never discarded. Someone who used the app before
 * profiles existed keeps every subscription and simply gains an empty one.
 */
function migrate(raw) {
  if (!raw || typeof raw !== 'object') return emptyState();

  let working = { ...raw };
  const version = Number(working.schemaVersion) || 0;

  if (version < 1) {
    // Pre-versioned blobs: nothing structural changed, just stamp them.
    working = { ...working, schemaVersion: 1 };
  }

  if (version < 2) {
    // v2 introduced the local profile. Absent means empty, never means broken.
    working = { ...working, profile: working.profile ?? emptyProfile(), schemaVersion: 2 };
  }

  const subscriptions = Array.isArray(working.subscriptions)
    ? working.subscriptions.map(sanitiseSubscription).filter(Boolean)
    : [];

  const settings = working.settings && typeof working.settings === 'object' ? working.settings : {};

  return {
    schemaVersion: SCHEMA_VERSION,
    subscriptions,
    settings: {
      currency: typeof settings.currency === 'string' ? settings.currency : 'INR',
      reminderLeadDays: Number.isFinite(Number(settings.reminderLeadDays))
        ? Number(settings.reminderLeadDays)
        : 1,
    },
    profile: sanitiseProfile(working.profile),
  };
}

/**
 * Step past renewal dates forward to the next real one.
 *
 * Without this the prototype rots: leave it for three weeks and every date reads
 * "12 days ago". It is also simply true — an active subscription with a renewal
 * date in the past did renew. Paused and cancelled ones are left alone, because
 * they did not.
 */
function rollForwardAll(subs) {
  const today = todayISO();
  let changed = false;

  const rolled = subs.map((sub) => {
    if (sub.status !== 'active') return sub;
    const next = rollForward(sub.nextRenewal, sub.cycle, sub.customCycleDays, today);
    if (next === sub.nextRenewal) return sub;
    changed = true;
    return { ...sub, nextRenewal: next, updatedAt: now() };
  });

  return { subs: rolled, changed };
}

// ── Persistence ────────────────────────────────────────────────────────────

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageBlocked = false;
  } catch {
    // Safari private browsing throws on setItem, and a full quota throws too.
    // Local-only storage is honest only if its failures are visible, so this is
    // surfaced in the UI rather than swallowed.
    storageBlocked = true;
  }
}

export function isStorageBlocked() {
  return storageBlocked;
}

export function init() {
  let raw = null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) raw = JSON.parse(stored);
  } catch {
    storageBlocked = true;
  }

  state = raw ? migrate(raw) : emptyState();

  const { subs, changed } = rollForwardAll(state.subscriptions);
  state.subscriptions = subs;
  if (changed || raw) save();

  return state;
}

function commit() {
  save();
  for (const listener of listeners) listener(state);
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

export function getSubscriptions() {
  return state.subscriptions;
}

export function getSubscription(id) {
  return state.subscriptions.find((sub) => sub.id === id) ?? null;
}

/** Soonest renewal first — SPEC.md §7: "the soonest is the one that matters". */
export function sortedSubscriptions() {
  return [...state.subscriptions].sort((a, b) => {
    if (a.status !== b.status) {
      const rank = { active: 0, paused: 1, cancelled: 2 };
      return rank[a.status] - rank[b.status];
    }
    return a.nextRenewal.localeCompare(b.nextRenewal) || a.name.localeCompare(b.name);
  });
}

// ── Mutations ──────────────────────────────────────────────────────────────

/**
 * One tap, no modal, no save button — SPEC.md §F2.
 * The subscription exists the instant the chip is pressed.
 */
export function addFromService(serviceId) {
  const service = getService(serviceId);
  if (!service) return null;

  const timestamp = now();
  const sub = {
    id: uuid(),
    name: service.name,
    serviceId: service.id,
    amountMinor: service.defaultAmountMinor,
    currency: 'INR',
    cycle: service.defaultCycle,
    nextRenewal: advance(todayISO(), service.defaultCycle),
    isTrial: false,
    status: 'active',
    category: service.category,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  state.subscriptions.push(sub);
  commit();
  return sub;
}

export function addCustom(name) {
  const clean = String(name).trim();
  if (!clean) return null;

  const timestamp = now();
  const sub = {
    id: uuid(),
    name: clean,
    serviceId: null,
    amountMinor: 0,
    currency: 'INR',
    cycle: 'monthly',
    nextRenewal: advance(todayISO(), 'monthly'),
    isTrial: false,
    status: 'active',
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  state.subscriptions.push(sub);
  commit();
  return sub;
}

export function updateSubscription(id, patch) {
  const index = state.subscriptions.findIndex((sub) => sub.id === id);
  if (index === -1) return null;

  const merged = { ...state.subscriptions[index], ...patch };

  // A cycle change can strand customCycleDays; drop it when it no longer applies.
  if (merged.cycle !== 'custom') delete merged.customCycleDays;
  if (!merged.isTrial) delete merged.trialEndsOn;

  const clean = sanitiseSubscription(merged);
  if (!clean) return null;

  clean.updatedAt = now();
  state.subscriptions[index] = clean;
  commit();
  return clean;
}

export function removeSubscription(id) {
  const before = state.subscriptions.length;
  state.subscriptions = state.subscriptions.filter((sub) => sub.id !== id);
  if (state.subscriptions.length !== before) commit();
}

export function getProfile() {
  return state.profile;
}

export function updateProfile(patch) {
  state.profile = sanitiseProfile({ ...state.profile, ...patch });
  commit();
  return state.profile;
}

/** Toggle one category in the profile's interests. */
export function toggleLike(categoryId) {
  const likes = new Set(state.profile.likes);
  if (likes.has(categoryId)) likes.delete(categoryId);
  else likes.add(categoryId);
  return updateProfile({ likes: [...likes] });
}

/** Wipes subscriptions but keeps the profile — clearing data is not signing out. */
export function clearAll() {
  const profile = state.profile;
  state = emptyState();
  state.profile = profile;
  commit();
}

/** Wholesale replacement, used by JSON import. Returns the resulting state. */
export function replaceState(incoming) {
  state = migrate(incoming);
  const { subs } = rollForwardAll(state.subscriptions);
  state.subscriptions = subs;
  commit();
  return state;
}

// ── Sample data ────────────────────────────────────────────────────────────
// SPEC.md §10.2: offered as a secondary action, never the default. Deliberately
// spans every billing cycle including a custom one, plus a trial, so the totals
// can be checked against hand arithmetic (acceptance criterion 8).

// Library entries keep their listed price and cycle, so the savings
// recommendations they trigger are computed from verified figures rather than
// invented ones. The two custom entries exist to cover the quarterly and custom
// cycles, which no library service defaults to.
const SAMPLE = [
  { serviceId: 'netflix', inDays: 3 },
  { serviceId: 'jiohotstar', inDays: 5 },
  { serviceId: 'spotify', inDays: 11 },
  { serviceId: 'google-one', inDays: 22 },
  { serviceId: 'icloud', inDays: 27 },
  { serviceId: 'prime-video', inDays: 74 },
  { serviceId: 'claude-pro', inDays: 9, isTrial: true, trialInDays: 9 },
  { name: 'Society gym', inDays: 40, cycle: 'quarterly', amountMinor: 220000, category: 'fitness' },
  { name: 'Newspaper delivery', inDays: 8, cycle: 'custom', customCycleDays: 45, amountMinor: 42000 },
];

export function loadSample() {
  const timestamp = now();
  const today = todayISO();

  state.subscriptions = SAMPLE.map((entry) => {
    const service = getService(entry.serviceId);
    const cycle = entry.cycle ?? service?.defaultCycle ?? 'monthly';
    const nextRenewal = shiftDays(today, entry.inDays);

    return sanitiseSubscription({
      id: uuid(),
      name: entry.name ?? service?.name ?? 'Subscription',
      serviceId: service?.id ?? null,
      amountMinor: entry.amountMinor ?? service?.defaultAmountMinor ?? 0,
      currency: 'INR',
      cycle,
      customCycleDays: entry.customCycleDays,
      nextRenewal,
      isTrial: Boolean(entry.isTrial),
      trialEndsOn: entry.isTrial ? shiftDays(today, entry.trialInDays ?? entry.inDays) : undefined,
      status: 'active',
      category: entry.category ?? service?.category,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }).filter(Boolean);

  commit();
}

function shiftDays(iso, days) {
  const p = parts(iso);
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + days));
  return d.toISOString().slice(0, 10);
}

export { SERVICES };
