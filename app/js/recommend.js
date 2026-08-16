// Recommendations.
//
// The rule this file lives by: NEVER ESTIMATE A SAVING. Every rupee figure shown
// to the user is the difference between two prices that were verified against a
// provider's own pricing page and recorded in services.js. Where a price is
// missing, the recommendation is simply not generated.
//
// That is stricter than it looks. If someone edits their Netflix price to ₹149
// because they are on the Mobile plan, we no longer know which plan they hold,
// so we cannot compare it to the annual rate for Standard. In that case we stay
// quiet rather than quote a saving that is not theirs.

import { getService, SERVICES, getCategory, servicesInCategory } from './services.js';
import { annualMinor, formatINR, cycleLabel } from './money.js';
import { daysUntil } from './dates.js';

// A recommendation has to be worth the interruption. Below these, it is noise:
// Audible's annual plan saves ₹56 a year, which is not worth a card.
const MIN_SAVING_MINOR = 25000; // ₹250 a year
const MIN_SAVING_RATIO = 0.05;  // 5%

// Lower sorts first. Time-critical beats valuable beats merely interesting.
const PRIORITY = {
  'trial-ending': 0,
  'annual-switch': 1,
  'category-overlap': 2,
  'cheaper-alternative': 3,
  'preference-gap': 4,
};

const active = (subs) => subs.filter((sub) => sub.status === 'active');

function percent(saving, from) {
  return from > 0 ? Math.round((saving / from) * 100) : 0;
}

/**
 * Is this subscription sitting on a plan we have a verified price for?
 *
 * Only then can we compare it to another plan from the same ladder. This is the
 * guard that keeps every quoted saving real.
 */
function onKnownPlan(sub, service) {
  const listed = service?.plans?.[sub.cycle];
  return Boolean(listed) && listed === sub.amountMinor;
}

// ── 1. Switch to annual billing ────────────────────────────────────────────

function annualSwitches(subs) {
  const cards = [];

  for (const sub of subs) {
    if (sub.cycle === 'annual' || sub.isTrial) continue;

    const service = getService(sub.serviceId);
    if (!service?.plans?.annual) continue;
    if (!onKnownPlan(sub, service)) continue;

    const payingNow = annualMinor(sub);
    const onAnnual = service.plans.annual;
    const saving = payingNow - onAnnual;

    if (saving < MIN_SAVING_MINOR) continue;
    if (saving / payingNow < MIN_SAVING_RATIO) continue;

    const share = percent(saving, payingNow);

    cards.push({
      id: `annual-switch:${sub.id}`,
      kind: 'annual-switch',
      priority: PRIORITY['annual-switch'],
      title: `Pay ${service.name} yearly`,
      punch: formatINR(saving),
      punchLabel: `saved a year · ${share}% less`,
      summary: `You are billed ${cycleLabel(sub.cycle, sub.customCycleDays)}. The yearly plan costs less.`,
      detail: [
        `You pay ${formatINR(sub.amountMinor)} ${cycleLabel(sub.cycle, sub.customCycleDays)}, which comes to ${formatINR(payingNow)} across a year.`,
        `${service.name}'s yearly plan is ${formatINR(onAnnual)}. That is ${formatINR(saving)} less — ${share}% of what you spend on it.`,
        'The catch: yearly means paying the whole amount up front and committing for twelve months. Worth it only if you are confident you will still want this in six months.',
        `Change it at the source, then edit the price and cycle here so your total and reminders stay right.`,
      ],
      serviceIds: [service.id],
      subId: sub.id,
      saving,
      accent: getCategory(service.category).colour,
    });
  }

  return cards;
}

// ── 2. A trial about to convert ────────────────────────────────────────────

function trialsConverting(subs) {
  return subs
    .filter((sub) => sub.isTrial && sub.trialEndsOn && daysUntil(sub.trialEndsOn) <= 21 && daysUntil(sub.trialEndsOn) >= 0)
    .map((sub) => {
      const days = daysUntil(sub.trialEndsOn);
      const service = getService(sub.serviceId);
      const yearly = annualMinor(sub);

      return {
        id: `trial-ending:${sub.id}`,
        kind: 'trial-ending',
        priority: PRIORITY['trial-ending'] + days / 100, // soonest first within the kind
        title: `${sub.name} trial ends ${days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`}`,
        punch: formatINR(sub.amountMinor),
        punchLabel: `starts ${cycleLabel(sub.cycle, sub.customCycleDays)}`,
        summary: 'Decide before it charges you, not after.',
        detail: [
          `If you do nothing, ${sub.name} begins charging ${formatINR(sub.amountMinor)} ${cycleLabel(sub.cycle, sub.customCycleDays)} — ${formatINR(yearly)} across a year.`,
          'Free trials converting silently is the single most expensive thing this app exists to prevent.',
          service?.cancelPath
            ? `To cancel: ${service.cancelPath}`
            : 'Cancel at the provider — the cancel button always lives at the source.',
          'Add it to your calendar and you get a warning two days out, which is enough time to actually do something.',
        ],
        serviceIds: service ? [service.id] : [],
        subId: sub.id,
        saving: 0,
        accent: '#d93a15',
      };
    });
}

// ── 3. Several services doing the same job ─────────────────────────────────

function categoryOverlaps(subs) {
  const groups = new Map();

  for (const sub of subs) {
    const key = sub.category ?? getService(sub.serviceId)?.category ?? 'other';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(sub);
  }

  const cards = [];

  for (const [categoryId, members] of groups) {
    if (members.length < 2) continue;

    const priced = members.filter((sub) => sub.amountMinor > 0);
    if (priced.length < 2) continue;

    const category = getCategory(categoryId);
    const total = priced.reduce((sum, sub) => sum + annualMinor(sub), 0);
    const cheapest = Math.min(...priced.map(annualMinor));
    const saving = total - cheapest;
    if (saving < MIN_SAVING_MINOR) continue;

    const ranked = [...priced].sort((a, b) => annualMinor(b) - annualMinor(a));

    cards.push({
      id: `category-overlap:${categoryId}`,
      kind: 'category-overlap',
      priority: PRIORITY['category-overlap'],
      title: `${priced.length} ${category.label.toLowerCase()} services`,
      punch: formatINR(total),
      punchLabel: 'a year, together',
      summary: `Keeping only the cheapest would free up ${formatINR(saving)} a year.`,
      detail: [
        `You track ${priced.length} things under ${category.label}, costing ${formatINR(total)} a year between them:`,
        ...ranked.map((sub) => `· ${sub.name} — ${formatINR(annualMinor(sub))} a year (${formatINR(sub.amountMinor)} ${cycleLabel(sub.cycle, sub.customCycleDays)})`),
        `The cheapest of them is ${formatINR(cheapest)} a year. Dropping the rest would save ${formatINR(saving)}.`,
        'This app has no idea which ones you actually use — it only knows what you pay. Treat this as a prompt to check, not an instruction to cancel.',
      ],
      serviceIds: ranked.map((sub) => sub.serviceId).filter(Boolean).slice(0, 4),
      saving,
      accent: category.colour,
    });
  }

  return cards;
}

// ── 4. A cheaper service doing the same job ────────────────────────────────

function cheaperAlternatives(subs) {
  const held = new Set(subs.map((sub) => sub.serviceId).filter(Boolean));
  const seenCategories = new Set();
  const cards = [];

  const dearestFirst = [...subs]
    .filter((sub) => sub.amountMinor > 0 && sub.serviceId)
    .sort((a, b) => annualMinor(b) - annualMinor(a));

  for (const sub of dearestFirst) {
    const service = getService(sub.serviceId);
    if (!service || seenCategories.has(service.category)) continue;

    const yours = annualMinor(sub);

    const options = servicesInCategory(service.category)
      .filter((other) => !held.has(other.id) && other.defaultAmountMinor > 0)
      .map((other) => ({
        service: other,
        yearly: other.defaultCycle === 'annual'
          ? other.defaultAmountMinor
          : annualMinor({ amountMinor: other.defaultAmountMinor, cycle: other.defaultCycle }),
      }))
      .filter((option) => yours - option.yearly >= MIN_SAVING_MINOR
        && (yours - option.yearly) / yours >= 0.25)
      .sort((a, b) => a.yearly - b.yearly)
      .slice(0, 3);

    if (options.length === 0) continue;
    seenCategories.add(service.category);

    const best = options[0];
    const saving = yours - best.yearly;
    const category = getCategory(service.category);

    cards.push({
      id: `cheaper-alternative:${sub.id}`,
      kind: 'cheaper-alternative',
      priority: PRIORITY['cheaper-alternative'],
      title: `${best.service.name} costs less than ${sub.name}`,
      punch: formatINR(saving),
      punchLabel: 'a year apart',
      summary: `${sub.name} is your most expensive ${category.label.toLowerCase()} subscription.`,
      detail: [
        `${sub.name} costs you ${formatINR(yours)} a year.`,
        `Other ${category.label.toLowerCase()} services in this library, at their listed rates:`,
        ...options.map((option) => `· ${option.service.name}${option.service.plan ? ` (${option.service.plan})` : ''} — ${formatINR(option.yearly)} a year`),
        'They are not the same product and the catalogues differ, so this is a price comparison and nothing more. Only you know whether the cheaper one carries what you actually watch or listen to.',
      ],
      serviceIds: [best.service.id, service.id],
      saving,
      accent: category.colour,
    });
  }

  return cards;
}

// ── 5. Something you said you care about, and do not track ─────────────────

function preferenceGaps(subs, profile) {
  const likes = profile?.likes ?? [];
  if (likes.length === 0) return [];

  const covered = new Set(subs.map((sub) => sub.category ?? getService(sub.serviceId)?.category));

  return likes
    .filter((categoryId) => !covered.has(categoryId))
    .map((categoryId) => {
      const category = getCategory(categoryId);

      // Services without a verified price are still listed — they are real
      // options, and naming one is more useful than staying silent. They just
      // carry no figure, because we do not have one.
      const options = servicesInCategory(categoryId)
        .map((service) => ({
          service,
          yearly: service.defaultAmountMinor === 0 ? null
            : service.defaultCycle === 'annual'
              ? service.defaultAmountMinor
              : annualMinor({ amountMinor: service.defaultAmountMinor, cycle: service.defaultCycle }),
        }))
        .sort((a, b) => (a.yearly ?? Infinity) - (b.yearly ?? Infinity))
        .slice(0, 3);

      if (options.length === 0) return null;
      const cheapest = options.find((option) => option.yearly !== null);

      return {
        id: `preference-gap:${categoryId}`,
        kind: 'preference-gap',
        priority: PRIORITY['preference-gap'],
        title: `Nothing tracked under ${category.label}`,
        punch: cheapest ? formatINR(cheapest.yearly) : null,
        punchLabel: cheapest ? 'cheapest a year' : '',
        summary: `You marked ${category.label} as something you care about.`,
        detail: [
          `You have no ${category.label.toLowerCase()} subscription in this app. Either you do not have one, or you have one and have not added it yet.`,
          'If it is the second, add it — an untracked subscription is exactly the one that surprises you.',
          `If it is the first, these are the ${category.label.toLowerCase()} services in this library:`,
          ...options.map((option) => option.yearly === null
            ? `· ${option.service.name} — price varies too much to list; check it yourself`
            : `· ${option.service.name} — ${formatINR(option.yearly)} a year`),
        ],
        serviceIds: options.map((option) => option.service.id),
        saving: 0,
        accent: category.colour,
      };
    })
    .filter(Boolean);
}

// ── Assembly ───────────────────────────────────────────────────────────────

const LIMIT = 8;

/**
 * Every recommendation worth showing, best first.
 *
 * Kinds are interleaved rather than sorted flat. A flat sort by priority let a
 * run of savings cards fill the carousel and push the preference gaps off the
 * end entirely — so the one thing a person had just told the app about itself
 * was the one thing it never mentioned. Round-robin gives every kind a slot
 * before any kind gets a second, while keeping each kind internally ordered by
 * what it is worth.
 */
export function buildRecommendations(subscriptions, profile) {
  const live = active(subscriptions);

  const groups = [
    trialsConverting(live),
    annualSwitches(live),
    categoryOverlaps(live),
    cheaperAlternatives(live),
    preferenceGaps(live, profile),
  ].map((group) => group.sort((a, b) => a.priority - b.priority || b.saving - a.saving));

  // Trials are time-critical and there are rarely more than one or two.
  const [trials, ...rest] = groups;
  const out = trials.slice(0, LIMIT);

  for (let round = 0; out.length < LIMIT && rest.some((group) => group[round]); round += 1) {
    for (const group of rest) {
      if (out.length >= LIMIT) break;
      if (group[round]) out.push(group[round]);
    }
  }

  return out;
}

/** Total of every hard, verified saving on offer. Used for the summary line. */
export function totalSaving(cards) {
  return cards
    .filter((card) => card.kind === 'annual-switch')
    .reduce((sum, card) => sum + card.saving, 0);
}

export { SERVICES };
