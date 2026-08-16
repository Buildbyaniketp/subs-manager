# V1 scope — weekend web PoC

**Date:** 2026-08-16 · Derived from [03-findings.md](03-findings.md) · Decision owner: Aniket

> **What this document cannot tell you.** You placed "whether to build" outside the study's scope at intake, so nothing here is a verdict on that. This ranks what ships *given* that you are building.

---

## The one-sentence answer

**Build the reminder, not the ledger.** The job manual entry genuinely serves is *"I knew about this subscription — I lost track of when it renews or when the trial ends."* That is a date you hold in your hand at the moment you'd enter it. Everything else in the original concept either has no expressed demand (the cost×consumption ledger) or cannot be served by manual entry at all (discovering subscriptions you've forgotten).

**And the bar you must clear is not a competitor app. It is a spreadsheet.** Forty reviewers dismiss this entire category as worse than a spreadsheet. If the PoC doesn't beat one within the first minute, nothing else in this document matters.

---

## Ranked V1

### 1. Renewal and trial-expiry reminders that actually fire
**Why first:** renewal reminders are the largest job in the corpus — bigger than forgotten-subscription discovery in every storefront except the US (7.5%–17.7%). Free-trial expiry is a distinct, uncoded failure moment with 29 reviewers framing it as a remembering problem (*"It's cost me over $300 this year"*). **Both are jobs manual entry serves well**, because at signup you already know the date.

**Why "actually fire" is in the requirement:** 73 reviews report broken, late, or unreliable notifications. Bobby has 21 spanning 2020–2025, never fixed — *"Notifications have been broken for over a year."* This is the single most common product failure in the category, and it is the whole point of the product. On a web PoC, be honest about the delivery channel: browser notifications are unreliable and Android OEM battery optimisation kills them. **Email is the boring, correct choice.**

### 2. One-tap add from a preloaded service library, INR defaults
**Why second:** this is the only feature that beats a spreadsheet. Tapping a service chip auto-fills name *and* default price — collapsing entry from ~4 fields to one tap `[HEUR: miniwebtool]`. Preload JioHotstar, Netflix, Prime, Spotify, YouTube Premium, ZEE5, SonyLIV, Sun NXT with INR defaults.

**Target: first meaningful number on screen in under 60 seconds, with no account.** Best-in-class is one tap to a real number; three steps to a scored verdict; a published "five minutes" contract. Every setup step that delays that is a documented abandonment surface — a credential vault at step 2, a CSV round-trip, a bank-link wall.

### 3. Export, from day one
**Why third:** 119 reviews mention export. The TV Time shutdown produced a wave of users who lost decades of logs — **and who said they would have paid.** Data loss is the specific event that converts tedious setup into permanent abandonment (*"Just lost 5 hours of my day… for it to DISAPPEAR"*). And category trust is already poisoned: reviewers describe being billed by subscription-manager apps they didn't know they had. **Visible export is how a new entrant borrows trust it hasn't earned.** It costs an afternoon.

### 4. Progress as episodes remaining — never hours *(optional, and only beside cost)*
**Downgraded after a post-study check — see the JustWatch finding below.** The corrected form of your headline feature is right: reviewers ask for "episodes left," "how far through the run," "percent complete," and one tracker shipped it on request. **Duration estimates return zero genuine demand across 8,955 reviews.**

It is also the technically safe half: TMDB season structure and episode counts were reliable for **every** Indian title tested, while per-episode *runtime* was missing for ~37%. Counts dodge the data gap entirely. Use numeric IDs, not slugs — `thetvdb.com/series/special-ops` resolves to an unrelated Israeli drama.

**But JustWatch already tracks episode-level progress, free, with better Indian coverage than you can build in a weekend.** The only genuinely unoccupied sliver is *sorting or surfacing by fewest episodes remaining* — one reviewer asked JustWatch for exactly that and it does not appear to exist `[JUSTWATCH-R186]`. That is a thin differentiator on its own. **Build this only if it sits next to cost, which is the one thing JustWatch does not have.**

### ~~5. Utilisation view~~ — **CUT. JustWatch already ships it.**
Post-study verification (2026-08-16) closed the one gap the desk research could not. JustWatch's **"My Services" filter** shows only content from the providers you personally subscribe to — which is precisely the utilisation bridge, the only cost×consumption direction anyone in 8,955 reviews asked for.

It is free, covers JioHotstar/SonyLIV/ZEE5/aha/MX Player/hoichoi and 70+ services, and runs on web, mobile and TV. **You cannot beat it this weekend and should not try.**

**This is the single most useful thing the study produced for scoping**, because it removes the largest and most speculative item from your build.

---

## Not in V1 — and why

| Cut | Reason |
|---|---|
| **The cost×consumption ledger** — "here's what you paid vs what you watched, so cancel this" | **The core of your original idea, and the thing to drop.** Zero requests in both directions across 8,955 reviews, and nobody uses measured consumption to justify a keep/drop decision — including Trakt users debating Netflix's value *with their full viewing history one click away*. The evidence cannot prove there's no need, but it puts the entire burden of proof on you. |
| **Automatic subscription detection** | Not reachable this weekend. Gmail parsing works for **you and a few known testers only**; public launch requires an annual CASA security assessment at unpublished cost. SMS needs an Android app. Account Aggregator requires being an RBI/SEBI-regulated entity. |
| **"Time to finish" duration estimates** | Zero genuine demand, and TMDB runtime is missing for ~37% of Indian titles. Superseded by #4. |
| **Cancel-for-you** | The cancel button always lives at the source. Rocket Money's own help docs concede coverage gaps *after* payment. Ship the exact tap path instead — *"PhonePe: Menu → AutoPay → Select → Revoke"* — which is honest, useful, and costs an afternoon. |
| **UPI / RBI e-mandate features** | **Zero evidence.** UPI, RBI, e-mandate, Paytm, PhonePe, netbanking, rupee all return exactly zero across both corpora. Do not build on this. |
| **Bank linking** | Structurally unavailable to you in India, and it is the top install-time objection where it does exist. |
| **A free tier capped below ~5 subscriptions** | Every India competitor caps at 2–5 — *below the 4+ threshold that defines someone who has the problem* `[HEUR-08]`. No in-scope user ever experiences the free product working. |
| **Charging a subscription for it** | Price-irony is a category-wide reflex (58 strict / 159 loose mentions). One-time pricing is spontaneously praised 69 times. Note this is *category-wide*, **not** India-specific — that claim was retracted. |

---

## How you'd know it worked

Not metrics for a weekend, but the signals worth watching:

1. **Time from landing to first number on screen.** Under 60 seconds, or the spreadsheet wins.
2. **Whether a reminder actually arrives.** Test on a real Xiaomi or OnePlus handset before trusting any channel.
3. **Whether anyone adds a second subscription.** One is curiosity; the second is intent.

---

## Open question that remains

**Is `SUBINCUB`'s account-pooling model the real Indian response to subscription cost?** The screener I recommended excluded shared/family-account members by design. That may have cut the dominant behaviour in your market out of the sample entirely. This needs people, not desk research — it belongs in the post-PoC interviews.

*(The JustWatch question that sat here is now closed — see the cut of item 5.)*

## The competitive position, stated plainly

| Layer | Who owns it |
|---|---|
| Content discovery + availability across Indian services | **JustWatch** — free, comprehensive |
| Episode-level watch progress | **JustWatch**, Trakt, Simkl |
| "What can I watch on services I already pay for" | **JustWatch** ("My Services" filter) |
| Automatic subscription detection from bank data | Rocket Money — **US only, unavailable in India** |
| Manual subscription ledger, India-first | **Essara** — shipped, ₹100/mo · ₹2,000 lifetime |
| **Renewal + trial-expiry reminders that reliably fire** | **Nobody does this well.** 73 reviews report broken notifications; Bobby's have been broken since 2020 |

**Your opening is the last row.** It is narrow, unglamorous, and it is the one thing the evidence supports, that manual entry can serve, and that no incumbent has got right.

## What to do after the weekend

The PoC is the research instrument, not the research output. With something concrete in hand, run what a weekend could not:

- **5–6 behavioural interviews** on the screener, using critical-incident technique — past incidents only, never "would you use." Recruit people who have **never installed a tracker**; the entire corpus excludes them, and they may be your actual user.
- **Instrument logging decay.** F8 was demoted to hypothesis precisely because reviews cannot observe it.
