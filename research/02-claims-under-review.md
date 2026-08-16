# Claims under review — Subs Manager

**Status:** Drafted from Phase 3 output. Awaiting red-team and independent validation panel.
**Date:** 2026-08-16

## Corpus

Two independently-coded corpora, one shared 21-code codebook applied verbatim by both analysts.

| Corpus | Reviews | Apps | India-storefront | Raw data |
|---|---|---|---|---|
| Cost-management apps | 3,850 | 43 | 1,418 | `scratchpad/corpus/ALL.json` |
| Content-tracking apps | 5,105 | 12 | 240 (+ Play, region-unattributed) | `scratchpad/corpus.json` |
| **Total** | **8,955** | **55** | — | — |

Sources: Apple iTunes RSS customer-review feeds across 5–20 storefronts; Google Play `batchexecute` reviews RPC; Trakt public Discourse forum. Reddit and Trustpilot were inaccessible (403). Apple reviews carry no date; Play reviews are dated to month.

**This corpus is self-selected and supports no prevalence claims.** All counts are raw. No percentages are reported.

---

## C1 — No expressed demand for the merge, in either direction

`MONEY-TO-CONTENT` = **0 of 3,850**. `CONTENT-TO-MONEY` = **0 of 5,105**.

Both analysts ran multi-pass exhaustive searches, widening to any review containing both a money term and a service name, then hand-reading every hit (64 and 16 respectively), then searching Trakt's own feature-request forum. Every apparent hit resolved to the tracker's own price, per-title rental pricing, Apple Watch requests, or the idiom "watch my spending."

**The two corpora share no vocabulary.** Five cost-side codes (`FORGOT-EXISTS`, `KNEW-NO-ACTION`, `VALUE-UNCLEAR`, `BILL-SHOCK`, `CANCEL-FRICTION`) score exactly **zero** across all 5,105 content reviews.

Corroborating structural evidence: twelve products checked against first-party surfaces, none combines cost and consumption. Trakt staff state they cannot even build a cost filter — *"The cache only has the country + streaming service, but nothing related to cost information."* `[TRAKT-FORUM-52402-P8 · 2025-04]`

> **Disconfirmation applied.** Absence of *requests* is not absence of *need* — users do not request what they cannot picture, and stated preference systematically misses latent demand. C12 below is direct evidence of exactly that failure mode within this same corpus. What this claim can carry: nobody is asking, and nobody has built it. What it cannot carry: that the merge has no value.

## C2 — The dominant failure moment is not knowing a subscription exists

`FORGOT-EXISTS` is the largest code in the money corpus (**≥72 reviewers**). `VALUE-UNCLEAR` is nearly empty (**6 reviewers**).

> "Rocket Money knows more about whats going on than I do. It definitely shows me stuff I didn't realize I was paying for." `[ROCKET-R522 · 5★]`

> **Disconfirmation applied.** `VALUE-UNCLEAR`'s emptiness may reflect what people *write reviews about* rather than what they experience. The heuristic evaluation independently found the "is it still worth it?" decision moment structurally vacated by every incumbent — unoccupied space and absent demand are indistinguishable in this data.

## C3 — Manual entry cannot address the dominant failure moment, and users say so unprompted

Proposed code `DETECT-PROMISE-GAP`, **≥18 reviewers**, disproportionately India-storefront, producing 1★ ratings and refund demands.

> "This app makes you add a list yourself. **if I knew what they were I would have taken care of it myself.**" `[CANCELSUB-R050 · 1★ · India]`

> "app is not automatic — I need to manually enter subscriptions. **by the time I do that I can manage directly**" `[RESUBS-R076 · 1★ · India]`

## C4 — A distinct segment pays *because* it is manual

`MANUAL-PREFER`, **16 reviewers**.

> "I wanted a simple and non-invasive Subscription Tracker… **Did NOT want a tracker accessing my bank statements**" `[BOBBY-R068 · 5★]`

**These are different people with different jobs**: the quitters expected discovery; the stayers wanted a private ledger. **The corpus cannot establish which group is larger.**

## C5 — Manual logging survives for years; abandonment is product-caused, not fatigue-caused

**Convergent across both independently-coded corpora.** Content side: multi-year tenure and sunk-cost lock-in; the expected "used it a month then forgot" pattern did not appear. Money side: proposed codes `DATA-LOSS` (≥12) and `DEV-ABANDONED` (≥9).

> "I'll never leave you. I've put too much time and effort into you." `[GOODREADS-R037 · 4★]`

> "Just lost **5 hours of my day** adding all my subscriptions on this app for it to DISAPPEAR" `[BOBBY-R321 · 1★]`

**This contradicts the Phase 2 plan's own premise** that manual trackers get abandoned through user fatigue. Convergence across two separately-coded corpora is the strongest evidential structure in this study.

> **Disconfirmation applied.** Survivorship bias is severe: people who quietly stop using a tracker do not return to write reviews. The claim is defensible for *reviewers*, and reviewers are survivors by construction.

## C6 — Nobody uses consumption data to make a keep/drop decision

`USAGE-AS-JUSTIFICATION` = **0 of 5,105** on the content side. Tested against a Trakt forum thread titled "Anyone Else Now Tired Of Netflix?" — trackers' own users debating whether Netflix is worth paying for, on a platform holding their complete viewing history. **Nobody consults it.** Cancellation is reasoned from catalogue, price, politics, and bitrate.

On the money side, usage is invoked as a **recalled binary fact** — "I hardly used it" — never a measured one (24 reviewers). The usage fact is already known to the user at the moment of cancellation.

Direct contradiction of the concept: > "I'm not paying for my own account so I'm OK with only occasionally making use of it." `[TRAKT-FORUM-7872-P8]`

## C7 — A different cost-consumption bridge has weak support

Proposed code `SUBSCRIPTION-UTILISATION`: **6 distinct reviewers + 1 forum poster**. The ask is to surface content from subscriptions *already held*, to extract more value from money already spent — never to track, compare, or cancel cost.

> "This app helps me **get the most for my money** from all my subscriptions." `[JUSTWATCH-R325 · 5★]`

**Tier: signal, not finding.** Seven mentions across one product cannot carry more.

## C8 — When people quantify consumption, the unit is time, and it is retrospective

Proposed code `TIME-AS-CURRENCY`: **10 reviews, 7 apps**, all asking for time *spent*.

> "just needs to add a watch time tracker to track how much time i spent watching shows and movies." `[TRAKT-R211 · 4★]`

**No reviewer in either corpus asked for "time to finish" or "how much is left"** — the prospective direction, and the product's headline feature.

## C9 — The accumulated record is itself the valued object

Proposed code `RECORD-AS-ASSET`. Users pay to preserve a record but resent paying for features that were previously free.

> "please come back i cant memorize all those movies and shows by myself." `[TVTIME-R026 · 5★ · 2026-08]`
> "RIP you didn't even try a paid model..." `[TVTIME-R035 · 1★ · 2026-08]`

## C10 — India-specific payment mechanics are absent from both corpora

Across **1,658+ India-storefront reviews**: UPI **0**, RBI **0**, e-mandate **0**, Paytm **0**, PhonePe **0**, netbanking **0**, "rupee" **0**. India-specific asks are **catalogue coverage** (SonyLIV, Sun NXT, aha, MX Player, ZEE5) and **currency display**, not payment rails.

## C11 — "A subscription to track subscriptions" draws disproportionate hostility in India

`PRICE-IRONY` = 33 money-side (10 India-storefront) + 49 content-side. One-time pricing is spontaneously praised.

> "**The life time free version is of 3,600 INR, which is way too high**… or **build a notion database with multiple views**" `[SUBPLIA-R027 · 1★ · India]`

Corroborated structurally: every India competitor's free tier caps at 2–3 subscriptions, below the 4+ threshold that defines the target user `[HEUR-08]`.

## C12 — Automation is adopted but not requested

Content side: `DETECT-AUTO-WANT` = **0**, yet reviewers using Trakt's credential-based scrobbler are enthusiastic. Money side: `DETECT-AUTO-WANT` ≥28 **and** `DETECT-AUTO-DISTRUST` ≥12, with Plaid named repeatedly.

**A stated-preference reading would have missed this entirely** — which is the strongest internal caution against over-reading C1's silence.

---

## Known corpus limitations

1. Self-selected; no prevalence claims possible.
2. Reddit and Trustpilot inaccessible — under-samples reflective long-form discussion, over-samples acute frustration and delight.
3. Apple reviews undated.
4. Store APIs cap at ~500 per app/sort/country — Rocket Money's 700 is ceiling-limited against ~380k ratings.
5. `SUBALERT`'s 4–5★ band shows signs of incentivised reviewing; flagged, not excluded.
6. Excludes everyone who never installed a tracker — plausibly the actual target user.
7. Play region parameter collapsed during dedupe; Play reviews are region-unattributed.
