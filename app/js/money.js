// Money — integer minor units (paise) everywhere.
//
// SPEC.md §5: "Money must be integer minor units. Floating-point rupees produce
// totals like ₹2,996.9999998. This is the most common bug in this kind of app."
//
// The only place a non-integer is allowed is the annual normalisation of a
// 'custom' cycle, where the multiplier is 365/customCycleDays. That value stays
// unrounded in memory and is rounded exactly once, at display time.

/** Annual multipliers, from SPEC.md §5. */
const FIXED_MULTIPLIER = {
  weekly: 52,
  monthly: 12,
  quarterly: 4,
  annual: 1,
};

/** How many times a cycle occurs per year. */
export function cyclesPerYear(cycle, customCycleDays) {
  if (cycle === 'custom') {
    const days = Number(customCycleDays);
    if (!days || days <= 0) return 0;
    return 365 / days;
  }
  return FIXED_MULTIPLIER[cycle] ?? 0;
}

/** Annual cost of one subscription, in paise. May be fractional for 'custom'. */
export function annualMinor(sub) {
  if (sub.cycle === 'custom') {
    const days = Number(sub.customCycleDays);
    if (!days || days <= 0) return 0;
    // Multiply before dividing. (amount × 365) ÷ days carries less floating-point
    // error than amount × (365 ÷ days), which rounds twice.
    return (sub.amountMinor * 365) / days;
  }
  return sub.amountMinor * cyclesPerYear(sub.cycle);
}

/**
 * Totals across a list. Cancelled is excluded entirely; paused is kept separate
 * from the active total, per SPEC.md §5.
 *
 * Trials are counted in the active total — they are money you have committed to
 * unless you act — but reported separately too, because a trial that has not
 * charged you yet can quietly be a large share of the headline, and a number
 * that overstates what is leaving your account is the wrong kind of alarming.
 */
export function totals(subscriptions) {
  let activeAnnual = 0;
  let pausedAnnual = 0;
  let trialAnnual = 0;
  let activeCount = 0;
  let pausedCount = 0;
  let trialCount = 0;

  for (const sub of subscriptions) {
    if (sub.status === 'cancelled') continue;
    if (sub.status === 'paused') {
      pausedAnnual += annualMinor(sub);
      pausedCount += 1;
    } else {
      activeAnnual += annualMinor(sub);
      activeCount += 1;
      if (sub.isTrial) {
        trialAnnual += annualMinor(sub);
        trialCount += 1;
      }
    }
  }

  return {
    activeAnnual,
    pausedAnnual,
    trialAnnual,
    activeMonthly: activeAnnual / 12,
    activeCount,
    pausedCount,
    trialCount,
  };
}

const WHOLE = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const PAISE = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const PLAIN = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Format paise as rupees. en-IN gives lakh/crore grouping — ₹1,28,644 rather
 * than ₹128,644 — which is the correct grouping for this market.
 * Shows paise only when the amount actually has a paise component.
 */
export function formatINR(minor) {
  const rounded = Math.round(minor);
  if (rounded % 100 === 0) return WHOLE.format(rounded / 100);
  return PAISE.format(rounded / 100);
}

/**
 * Always whole rupees, for aggregates.
 *
 * A single subscription's price is a real figure and shows its paise. A total is
 * arithmetic — and a 45-day billing cycle normalised to a year lands on
 * ₹3,406.67, where the paise are noise pretending to be precision.
 */
export function formatINRWhole(minor) {
  return WHOLE.format(Math.round(minor) / 100);
}

/** Digits only, no currency symbol — for the oversized hero number. */
export function formatRupeesPlain(minor) {
  return PLAIN.format(Math.round(minor) / 100);
}

/** Rupees as a plain editable string for the amount input. */
export function minorToInput(minor) {
  if (!minor) return '';
  return minor % 100 === 0 ? String(minor / 100) : (minor / 100).toFixed(2);
}

/**
 * Parse a typed rupee amount into integer paise.
 * Tolerates "₹1,299", "1299.50", " 1299 ". Returns 0 for anything unparseable.
 *
 * A minus sign is stripped rather than rejected: a negative subscription price
 * is meaningless, and someone who typed "-499" meant 499.
 */
export function inputToMinor(value) {
  const cleaned = String(value).replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const rupees = Number.parseFloat(cleaned);
  if (!Number.isFinite(rupees) || rupees < 0) return 0;
  // Round rather than truncate so 1299.555 → 129956, not 129955.
  return Math.round(rupees * 100);
}

/** Human label for a billing cycle. */
export function cycleLabel(cycle, customCycleDays) {
  switch (cycle) {
    case 'weekly': return 'weekly';
    case 'monthly': return 'monthly';
    case 'quarterly': return 'quarterly';
    case 'annual': return 'yearly';
    case 'custom': return customCycleDays ? `every ${customCycleDays} days` : 'custom';
    default: return cycle;
  }
}
