# Subs Manager — PoC build specification

**Version:** 1.0 · 2026-08-16 · **Target:** working web prototype in one weekend
**Audience:** a build session with no memory of the research that produced this

This document is self-contained. Everything needed to build the PoC is here. The research behind it is in [`research/`](research/) — read [`research/04-v1-scope.md`](research/04-v1-scope.md) if you want the reasoning, but you do not need it to build.

---

## 1. What this is

A web app that tracks subscriptions the user already knows about, and **reminds them before each one renews or before a free trial converts.**

It is not a discovery tool. It does not find subscriptions the user has forgotten — that is impossible by construction, because the user types in the data.

**The product's whole job:** *"I knew about this subscription. I lost track of when it renews."*

## 2. The bar to clear

**A spreadsheet.** Forty reviewers across the researched corpus dismissed this entire product category as worse than a spreadsheet — *"If I wanted to write a list of my subscriptions I'd open a spreadsheet. Useless."*

Every design decision below exists to beat that. If entering a subscription is slower than typing a row, the product has no reason to exist.

## 3. Scope — three features

### F1. Renewal and trial-expiry reminders that reliably fire

The single most common failure in this category: 73 reviews report broken, late, or missing notifications. One competitor's have been broken since 2020. **Delivery reliability is the product, not a feature of it.**

**Mechanism: generate calendar events (`.ics`).** The user's own calendar app does the reminding.

Why this rather than push notifications or email:
- **It cannot break.** Google/Apple Calendar is infrastructure that already works on every device the user owns.
- **It survives Android OEM battery optimisation**, which silently kills app-scheduled notifications on Xiaomi and OnePlus handsets — the dominant handsets in the target market.
- **Zero backend.** A weekend has no room for a server, a scheduler, and an email provider.
- Browser push is unreliable, requires an installed PWA, and is poor on iOS. Building it would reproduce the exact failure the product exists to fix.

**Requirements:**
- Each subscription generates a calendar event on its next renewal date, with a **1-day-prior alarm** (`VALARM`, `TRIGGER:-P1D`).
- Trials generate an event on the trial end date with a **2-day-prior alarm** — earlier, because cancelling takes longer than deciding.
- Recurring subscriptions use an `RRULE` matching the billing cycle so one export covers future renewals.
- Event title: `<Service> renews — ₹<amount>`. Description carries the amount, cycle, and a note that it came from Subs Manager.
- Each event needs a **stable `UID`** derived from the subscription id, so re-importing updates the existing event rather than duplicating it.
- "Add to calendar" is offered **per subscription** and **for all at once**.

> **Known limitation, state it in the UI:** a downloaded `.ics` is a snapshot. Editing a subscription afterwards requires re-exporting. Say so in one line near the export button rather than letting the user discover it.

### F2. One-tap add from a preloaded service library

The only feature that beats a spreadsheet on entry speed.

**Requirements:**
- The empty state is a grid of service chips (logo or coloured initial + name), not a form.
- **Tapping a chip creates the subscription immediately** with a prefilled default price and monthly cycle. One tap, no modal, no save button.
- Price, cycle and renewal date are editable inline afterwards.
- A search field filters the grid; typing a name not in the library offers "Add <name>" as a custom entry.
- The **annual total appears and animates the moment the first subscription exists.** This is the payoff moment — it must not wait for a second action.
- Adding a subscription must never require an account, an email address, or any permission prompt.

### F3. Export, from day one

**Requirements:**
- **JSON** — complete round-trippable state. Re-importing it restores everything.
- **CSV** — opens in a spreadsheet, one row per subscription.
- **`.ics`** — per F1.
- Export is reachable from the main screen, not buried in a settings page.
- Import accepts the JSON it exports.

Why this is non-negotiable in V1: data loss is the specific event that converts tedious setup into permanent abandonment, and this PoC stores data in `localStorage`, where a cleared browser wipes everything. **Export is what makes local-only storage honest.** It is also how a new entrant borrows trust in a category where users report being billed by tracker apps they did not know they had.

---

## 4. Non-goals — build none of these

Each was considered and cut on evidence. Reasons are given so they are not silently reintroduced.

| Cut | Why |
|---|---|
| **Content tracking — what you watched, progress, time to finish** | **This was the original product idea. It has zero expressed demand.** Across 8,955 reviews, no user of a cost tracker asked for consumption data and no user of a content tracker asked for cost features. Separately, JustWatch already ships episode-level progress tracking free, with full Indian streaming coverage. |
| **"What can I watch on services I already pay for"** | JustWatch's "My Services" filter already does exactly this, free, across 70+ Indian services. |
| **Automatic subscription detection** — bank linking, SMS parsing, email scanning | Unreachable. Rocket Money's approach is US-only. India's Account Aggregator framework requires being an RBI-regulated entity. Gmail parsing works for the developer and a handful of known testers, but public launch requires an annual third-party security assessment. Android SMS permission requires an Android app. |
| **"Time to finish" duration estimates** | Zero genuine demand across both corpora, and the metadata is missing for roughly a third of Indian titles. |
| **Cancel-for-you** | The cancel button always lives at the source. Show the tap path instead — e.g. *"PhonePe: Menu → AutoPay → Select → Revoke"* — which is honest, useful, and cheap. |
| **UPI / RBI e-mandate integration** | `UPI`, `RBI`, `e-mandate`, `Paytm`, `PhonePe`, `netbanking` return **exactly zero** mentions across both corpora. No evidence supports building here. |
| **Accounts, login, sync, cloud storage** | Every one delays the first meaningful number past 60 seconds. |
| **A free tier capped below ~5 subscriptions** | Every competitor caps at 2–5, below the 4+ threshold that defines someone who has the problem. No real user ever experiences the free product working. |
| **Charging a subscription for it** | Price-irony is a category-wide reflex; one-time pricing draws spontaneous praise. Not relevant to a PoC, but do not design toward it. |

---

## 5. Data model

```ts
type BillingCycle = 'monthly' | 'quarterly' | 'annual' | 'weekly' | 'custom';

type Subscription = {
  id: string;                  // uuid — also seeds the calendar event UID
  name: string;                // "Netflix" — from library or user-typed
  serviceId: string | null;    // library key, null for custom entries
  amountMinor: number;         // INTEGER in paise. ₹649 → 64900. Never floats.
  currency: string;            // ISO 4217, default 'INR'
  cycle: BillingCycle;
  customCycleDays?: number;    // required when cycle === 'custom'
  nextRenewal: string;         // ISO date, YYYY-MM-DD
  isTrial: boolean;
  trialEndsOn?: string;        // ISO date — required when isTrial
  status: 'active' | 'paused' | 'cancelled';
  category?: string;
  note?: string;
  createdAt: string;           // ISO datetime
  updatedAt: string;
};

type AppState = {
  schemaVersion: 1;            // bump on any breaking change; migrate on load
  subscriptions: Subscription[];
  settings: { currency: string; reminderLeadDays: number };  // default 'INR', 1
};
```

**Money must be integer minor units.** Floating-point rupees produce totals like ₹2,996.9999998. This is the most common bug in this kind of app.

**Annual normalisation** for the headline total:

| Cycle | Multiplier |
|---|---|
| weekly | × 52 |
| monthly | × 12 |
| quarterly | × 4 |
| annual | × 1 |
| custom | × (365 / customCycleDays) |

Round only at display time, never in storage. Exclude `cancelled`; show `paused` separately from the active total.

**Persistence:** `localStorage`, single key `subs-manager-state`, serialised `AppState`. Write on every mutation. On load, if `schemaVersion` is missing or lower, run a migration rather than discarding.

---

## 6. Service seed library

Structure:

```ts
type Service = {
  id: string;
  name: string;
  category: 'streaming' | 'music' | 'cloud' | 'reading' | 'food' | 'fitness' | 'ai' | 'other';
  defaultAmountMinor: number;
  defaultCycle: BillingCycle;
  colour: string;              // hex, for the chip when no logo is available
};
```

Seed with these, ordered by likely relevance to an Indian user:

**Streaming** — JioHotstar · Netflix · Amazon Prime Video · ZEE5 · SonyLIV · Sun NXT · aha · JioCinema · MX Player · hoichoi
**Music** — Spotify · YouTube Premium · JioSaavn · Apple Music · Gaana
**Cloud & reading** — Google One · iCloud+ · Audible · Kindle Unlimited
**Food & fitness** — Swiggy One · Zomato District · Cult.fit
**AI & software** — ChatGPT Plus · Claude Pro · Microsoft 365 · Adobe Creative Cloud

> ⚠ **Do not trust any price figure from memory, including one this document might suggest.** Populate `defaultAmountMinor` by checking each provider's current India pricing page at build time. Prices are editable in-app, so a wrong default costs one edit — but a plausible-looking wrong number that the user never checks is worse than an obvious blank. When a price cannot be verified, seed `0` and let the field read as empty.

---

## 7. Screens

Three. Resist adding a fourth.

**1 · Empty state — the most important screen in the product**
Headline, one line of explanation, and the service grid immediately below the fold-line. No hero, no onboarding carousel, no sign-up. A visitor who taps one chip must see a real annual number.

**2 · Dashboard**
- Annual total, large, at the top. Monthly equivalent beneath it, smaller.
- List of subscriptions sorted by **next renewal date ascending** — the soonest is the one that matters.
- Each row: service, amount, cycle, next renewal as a relative string ("in 6 days"), and a trial badge where applicable.
- Rows within 7 days of renewal are visually distinct.
- Persistent "Add to calendar" and "Export" actions.
- The service grid stays reachable for adding more.

**3 · Edit panel** (inline expansion or sheet, not a separate route)
All fields editable. Delete. Pause. A "how to cancel this" line showing the provider's cancellation path where known.

---

## 8. Acceptance criteria

The PoC is done when all of these pass:

1. **A first-time visitor sees a real annual total within 60 seconds**, with no account and no permission prompt. Time it with a stopwatch on a real person.
2. Adding a library service takes **one tap**.
3. Adding five subscriptions is **faster than typing five spreadsheet rows.** Test this directly against an actual spreadsheet — it is the product's reason to exist.
4. The exported `.ics` imports into Google Calendar **and** Apple Calendar, produces an alarm one day before renewal, and does not duplicate events when re-imported.
5. Exported JSON re-imports to the identical state.
6. Exported CSV opens correctly in a spreadsheet application.
7. Reloading the browser preserves all data.
8. Totals are correct across mixed billing cycles, verified against manual arithmetic.
9. The app is usable at 375 px width. The target market is mobile-majority.
10. No console errors on the primary flow.

---

## 9. Recommended stack

A suggestion, not a constraint — the choice barely matters at this scale.

- **Vite + React + TypeScript**, Tailwind for styling.
- **`ics` npm package** for calendar generation, or hand-rolled — the format is simple enough to write directly.
- **No backend, no database, no auth.** `localStorage` only.
- Deploy as static files anywhere.

Plain HTML/CSS/JS is equally valid and removes the build step entirely. Pick whichever gets to a working screen faster.

---

## 10. Decisions left to the builder

1. **Currency handling.** Spec assumes INR-only. Multi-currency was the longest-running unaddressed complaint in the researched corpus, but it is not a weekend feature. Single currency, cleanly stated, is the right V1 choice.
2. **Whether to seed demo data.** A populated dashboard demonstrates value instantly but obscures the empty-state experience, which is the screen that decides adoption. Recommendation: offer "try with sample data" as a secondary action, never as the default.
3. **Categories.** In the model, optional in the UI. Add only if it costs nothing.

---

## 11. After the PoC

The PoC is a research instrument, not a finished product. [`research/05-interview-protocol.md`](research/05-interview-protocol.md) is a ready-to-run 60-minute protocol that uses it as a stimulus, with a screener and task scripts.

The three questions the research could not answer, which the PoC exists to help settle:
1. Do people who have **never installed a tracker** experience this problem at all?
2. Does manual logging actually decay over weeks?
3. Is account **pooling** the real Indian response to subscription cost?
