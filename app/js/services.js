// Seed service library — SPEC.md §6, extended with price ladders and brand marks.
//
// PRICES VERIFIED 2026-08-16/17 against provider pricing pages and corroborating
// reporting. SPEC.md §6 is explicit: no figure comes from memory, including one
// the spec itself suggests.
//
// `plans` is the full price ladder for a service, not just its default. It is
// what makes the "switch to annual" recommendation possible: a saving can only
// be claimed when BOTH the monthly and annual rate are verified figures. Where a
// rate is missing here, no recommendation is generated for it — the app never
// estimates a saving.
//
// Where a price could not be established — it varies by city, it is a rotating
// promotional rate, or sources contradicted each other — `plans` is empty and
// `defaultAmountMinor` is 0. The field reads as empty in the UI. An obvious blank
// beats a plausible wrong number nobody checks.
//
// TWO SERVICES FROM SPEC.md §6 ARE DELIBERATELY ABSENT:
//   · JioCinema — merged into JioHotstar in February 2025, app being phased out.
//   · MX Player — acquired by Amazon, now free and ad-supported.
// Neither is something anyone can subscribe to any more.
//
// `logo: true` means app/logos/<id>.svg exists — a single-path brand mark, drawn
// as a CSS mask so it takes the block's own colour. Services without one fall
// back to a monogram. Marks come from Simple Icons (CC0); brands it has dropped
// over trademark requests — Adobe, Microsoft, OpenAI, Amazon — and most Indian
// services have no clean vector available, so those keep their monogram.
//
// `cancelPath` follows SPEC.md §4: the cancel button always lives at the source,
// so we show the tap path rather than pretending to cancel on the user's behalf.
// Present only where the provider documents the route. No path is invented.

export const CATEGORIES = [
  { id: 'streaming', label: 'Entertainment', colour: '#e8451f' },
  { id: 'music', label: 'Music', colour: '#1e2a78' },
  { id: 'cloud', label: 'Storage', colour: '#0a6e56' },
  { id: 'reading', label: 'Reading', colour: '#7a3e9d' },
  { id: 'food', label: 'Food & delivery', colour: '#c47f00' },
  { id: 'fitness', label: 'Fitness', colour: '#0f8a9e' },
  { id: 'ai', label: 'AI & software', colour: '#b0004e' },
  { id: 'other', label: 'Other', colour: '#6b6459' },
];

const CATEGORY_BY_ID = new Map(CATEGORIES.map((category) => [category.id, category]));

export function getCategory(id) {
  return CATEGORY_BY_ID.get(id) ?? CATEGORY_BY_ID.get('other');
}

export const SERVICES = [
  // ── Entertainment ────────────────────────────────────────────────────────
  {
    id: 'jiohotstar',
    name: 'JioHotstar',
    category: 'streaming',
    plan: 'Premium',
    plans: { monthly: 29900, quarterly: 69900, annual: 219900 }, // 2026 revision, effective 28 Jan 2026
    defaultAmountMinor: 29900,
    defaultCycle: 'monthly',
    colour: '#0f1e4d',
    onDark: true,
    logo: true,
    cancelPath: 'App → My Space → Help & Settings → Cancel Subscription → Cancel Auto Renewal',
  },
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'streaming',
    plan: 'Standard',
    plans: { monthly: 49900 }, // no annual plan exists in India — ladder is 149/199/499/649 monthly
    defaultAmountMinor: 49900,
    defaultCycle: 'monthly',
    colour: '#e50914',
    onDark: true,
    logo: true,
    cancelPath: 'netflix.com → Account → Membership & Billing → Cancel Membership',
  },
  {
    id: 'prime-video',
    name: 'Amazon Prime',
    category: 'streaming',
    plan: 'Prime',
    plans: { monthly: 29900, quarterly: 59900, annual: 149900 },
    defaultAmountMinor: 149900,
    defaultCycle: 'annual',
    colour: '#00a8e1',
    onDark: false,
    logo: false,
    cancelPath: 'amazon.in/gp/primecentral → Manage Membership → End Membership',
  },
  {
    id: 'zee5',
    name: 'ZEE5',
    category: 'streaming',
    plans: {}, // sources contradict each other across every tier
    defaultAmountMinor: 0,
    defaultCycle: 'annual',
    colour: '#8230c6',
    onDark: true,
    logo: false,
  },
  {
    id: 'sonyliv',
    name: 'SonyLIV',
    category: 'streaming',
    plan: 'Premium',
    plans: { monthly: 39900, annual: 149900 },
    defaultAmountMinor: 39900,
    defaultCycle: 'monthly',
    colour: '#f26f21',
    onDark: false,
    logo: true,
  },
  {
    id: 'sunnxt',
    name: 'Sun NXT',
    category: 'streaming',
    plan: 'Premium',
    plans: { annual: 89900 }, // Basic is ₹579/yr; no monthly rate confirmed
    defaultAmountMinor: 89900,
    defaultCycle: 'annual',
    colour: '#e4002b',
    onDark: true,
    logo: false,
  },
  {
    id: 'aha',
    name: 'aha',
    category: 'streaming',
    plan: 'Telugu Premium',
    plans: { annual: 129900 },
    defaultAmountMinor: 129900,
    defaultCycle: 'annual',
    colour: '#ff6b00',
    onDark: false,
    logo: false,
  },
  {
    id: 'hoichoi',
    name: 'hoichoi',
    category: 'streaming',
    plan: 'Annual Premium',
    plans: { annual: 149900 },
    defaultAmountMinor: 149900,
    defaultCycle: 'annual',
    colour: '#e01e37',
    onDark: true,
    logo: false,
  },

  // ── Music ────────────────────────────────────────────────────────────────
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'music',
    plan: 'Individual',
    plans: { monthly: 13900, annual: 118900 },
    defaultAmountMinor: 13900,
    defaultCycle: 'monthly',
    colour: '#1db954',
    onDark: false,
    logo: true,
    cancelPath: 'Account page → Your plan → Change Plan → Cancel Premium',
  },
  {
    id: 'youtube-premium',
    name: 'YouTube Premium',
    category: 'music',
    plan: 'Individual',
    plans: { monthly: 14900, annual: 149000 },
    defaultAmountMinor: 14900,
    defaultCycle: 'monthly',
    colour: '#ff0000',
    onDark: true,
    logo: true,
    cancelPath: 'youtube.com/paid_memberships → Deactivate → Continue to cancel',
  },
  {
    id: 'jiosaavn',
    name: 'JioSaavn',
    category: 'music',
    plan: 'Pro',
    plans: { monthly: 8900, annual: 39900 },
    defaultAmountMinor: 39900,
    defaultCycle: 'annual',
    colour: '#2bc5b4',
    onDark: false,
    logo: false,
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    category: 'music',
    plan: 'Individual',
    plans: { monthly: 13900 }, // no annual plan in India; raised from ₹119 in July 2026
    defaultAmountMinor: 13900,
    defaultCycle: 'monthly',
    colour: '#fa243c',
    onDark: true,
    logo: true,
    cancelPath: 'Settings → your name → Subscriptions → Apple Music → Cancel Subscription',
  },
  {
    id: 'gaana',
    name: 'Gaana',
    category: 'music',
    plan: 'Plus',
    plans: { monthly: 9900, annual: 39900 },
    defaultAmountMinor: 39900,
    defaultCycle: 'annual',
    colour: '#e72c30',
    onDark: true,
    logo: false,
  },

  // ── Storage ──────────────────────────────────────────────────────────────
  {
    id: 'google-one',
    name: 'Google One',
    category: 'cloud',
    plan: 'Basic 100 GB',
    plans: { monthly: 13000, annual: 130000 },
    defaultAmountMinor: 13000,
    defaultCycle: 'monthly',
    colour: '#4285f4',
    onDark: true,
    logo: true,
    cancelPath: 'Google One → Settings → Cancel membership',
  },
  {
    id: 'icloud',
    name: 'iCloud+',
    category: 'cloud',
    plan: '50 GB',
    plans: { monthly: 7500 }, // no annual billing; 200 GB ₹219, 2 TB ₹749
    defaultAmountMinor: 7500,
    defaultCycle: 'monthly',
    colour: '#3693f3',
    onDark: true,
    logo: true,
    cancelPath: 'Settings → your name → Subscriptions → iCloud+ → Cancel Subscription',
  },

  // ── Reading ──────────────────────────────────────────────────────────────
  {
    id: 'audible',
    name: 'Audible',
    category: 'reading',
    plans: { monthly: 19900, annual: 233200 },
    defaultAmountMinor: 19900,
    defaultCycle: 'monthly',
    colour: '#f8991c',
    onDark: false,
    logo: true,
  },
  {
    id: 'kindle-unlimited',
    name: 'Kindle Unlimited',
    category: 'reading',
    plans: {}, // sources split between ₹169 and ₹199/mo
    defaultAmountMinor: 0,
    defaultCycle: 'monthly',
    colour: '#ff9900',
    onDark: false,
    logo: false,
  },

  // ── Food & delivery ──────────────────────────────────────────────────────
  {
    id: 'swiggy-one',
    name: 'Swiggy One',
    category: 'food',
    plans: {}, // promotional rates that change constantly
    defaultAmountMinor: 0,
    defaultCycle: 'quarterly',
    colour: '#fc8019',
    onDark: false,
    logo: true,
  },
  {
    id: 'zomato-district',
    name: 'Zomato District',
    category: 'food',
    plans: {}, // introductory Pass pricing, select cities only
    defaultAmountMinor: 0,
    defaultCycle: 'quarterly',
    colour: '#e23744',
    onDark: true,
    logo: true,
  },

  // ── Fitness ──────────────────────────────────────────────────────────────
  {
    id: 'cultfit',
    name: 'Cult.fit',
    category: 'fitness',
    plans: {}, // cultpass Elite runs ₹13,490–₹17,990/yr depending on city
    defaultAmountMinor: 0,
    defaultCycle: 'annual',
    colour: '#12b76a',
    onDark: false,
    logo: false,
  },

  // ── AI & software ────────────────────────────────────────────────────────
  {
    id: 'chatgpt-plus',
    name: 'ChatGPT Plus',
    category: 'ai',
    plan: 'Plus',
    plans: { monthly: 199900 }, // no annual plan; incl. GST
    defaultAmountMinor: 199900,
    defaultCycle: 'monthly',
    colour: '#10a37f',
    onDark: false,
    logo: false,
  },
  {
    id: 'claude-pro',
    name: 'Claude Pro',
    category: 'ai',
    plan: 'Pro',
    plans: { monthly: 239900, annual: 2400000 }, // ₹2,000/mo billed annually
    defaultAmountMinor: 239900,
    defaultCycle: 'monthly',
    colour: '#d97757',
    onDark: false,
    logo: true,
  },
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    category: 'ai',
    plans: {}, // per-month and per-year figures found do not reconcile
    defaultAmountMinor: 0,
    defaultCycle: 'annual',
    colour: '#0078d4',
    onDark: true,
    logo: false,
  },
  {
    id: 'adobe-cc',
    name: 'Adobe CC',
    category: 'ai',
    plans: {}, // no clean India individual All Apps rate could be confirmed
    defaultAmountMinor: 0,
    defaultCycle: 'monthly',
    colour: '#da1f26',
    onDark: true,
    logo: false,
  },
];

const BY_ID = new Map(SERVICES.map((service) => [service.id, service]));

export function getService(id) {
  return id ? BY_ID.get(id) ?? null : null;
}

export function servicesInCategory(categoryId) {
  return SERVICES.filter((service) => service.category === categoryId);
}

/** Case- and space-insensitive substring match over the library. */
export function searchServices(query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return SERVICES;
  return SERVICES.filter((service) => service.name.toLowerCase().includes(needle));
}

/**
 * Two-letter monogram, for services without a brand mark.
 *
 * An internal capital wins over the second word, because these names carry
 * their own abbreviation: JioSaavn → JS, Sun NXT → SN, ChatGPT Plus → CG.
 * Taking the first two characters instead would collide JioHotstar with
 * JioSaavn, and ChatGPT with Claude.
 */
export function monogram(name) {
  const clean = String(name).trim();
  if (!clean) return '?';

  const words = clean.split(/\s+/).filter(Boolean);
  const first = words[0];
  const rest = first.slice(1);

  const innerCap = [...rest].find((char) => char >= 'A' && char <= 'Z');
  if (innerCap) return (first[0] + innerCap).toUpperCase();

  if (words.length > 1) return (first[0] + words[1][0]).toUpperCase();
  return first.slice(0, 2).toUpperCase();
}
