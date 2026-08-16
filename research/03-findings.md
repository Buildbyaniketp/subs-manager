# Findings — Subs Manager

**Date:** 2026-08-16 · **Decision served:** V1 scope for a weekend web PoC
**Corpus:** 8,955 public reviews, 55 apps · **Method:** review mining + heuristic evaluation + desk research
**Validation:** 1 red-team + 3 independent cold validators, each re-querying the raw corpora

> **Read this before any finding.** Agreement below is measured across independent runs of one model. Those runs share pretraining, so their errors are **correlated** — unlike independent human coders. Unanimity can mean the panel shares one blind spot, and the statistic cannot tell that apart from consensus on truth. It measures **stability under resampling, not truth.** Weight the panel's verdicts on *count verification* (a literal task, where it is reliable) well above its verdicts on *interpretation* (where it is not).

---

## The headline

**The product as originally conceived — a ledger joining "what you paid" to "what you watched," to decide what to cancel — has zero expressed demand in either direction, and the panel unanimously holds that this fact cannot bear the weight of a build decision.**

**A different merge does have evidence: "what can I watch on the services I already pay for."** It is articulated ~14 times, appears in a Trakt forum thread three times, and is **already a paid feature** in JustWatch Pro, Letterboxd Pro and Trakt VIP. The study filed it as a footnote. That was the central error, and all three validators independently said so.

---

## F1 — The ledger merge has no expressed demand · **High confidence (3/3)** · and it cannot carry a demand verdict · **High confidence (3/3)**

`MONEY-TO-CONTENT` = 0. `CONTENT-TO-MONEY` = 0. All three validators reproduced both zeros independently, one of them past the original filter. The red-team ran ~40 invented phrasings and could not break either.

**But the denominators were inflated, and all three said so.** The population that *could* express the bridge is **n≈91** (money) and **n≈26** (content) — reviews that describe the reviewer's own subscriptions at all. **42% of the "content corpus" is book trackers** (Goodreads, StoryGraph), where a streaming-cost bridge is structurally impossible.

**Unanimous ruling on the inference:** app-store reviews are a *reaction channel*, not an *elicitation channel*. A reviewer's expressible vocabulary is bounded by what the app in front of them already does. The zeros measure **the absence of a product surface, not the absence of a need** — they cannot separate those hypotheses even in principle.

The study proves this on itself: **C12** documented a capability with zero stated demand and enthusiastic adoption once it existed.

**What F1 legitimately carries:** a *go-to-market* fact. No incumbent has built this, so there is no category vocabulary, no search demand, and no comparison set. **Category creation is a real and large cost for a solo weekend build.** That is a proper reason for caution. *"No latent need exists"* is not.

**Retracted:** "the two corpora share no vocabulary." All three validators falsified it. They share plenty — data loss, dev abandonment, manual burden, one-time-pricing praise. What differs is that the shared vocabulary is aimed at *the tracker's own subscription*, not at media subscriptions.

**Retracted:** the Trakt forum thread cited as corroboration **argues the opposite.** Thread 52402 is titled *"How Do I Apply a Filter To Hide Shows/Movies that have a cost?"* — four posts of user demand for cost-awareness. The staff reply was quoted; the demand that provoked it was dropped.

## F2 — The utilisation bridge is real, articulated, and already monetised · **High confidence (3/3 say it was understated)**

There are **two different merges**, and only one is absent:

| Merge | Framing | Evidence |
|---|---|---|
| **Ledger** (the original idea) | "Here's what you pay vs what you watched — what should you cancel?" | **Zero requests, both directions** |
| **Utilisation** | "Show me what I can watch on what I already pay for" | **~14 reviewers, 4 products, 3 forum posts — and shipped as a paid feature** |

> "I like to rotate through streaming services… The dilemma is that I need to keep track of what I want to watch, what seasons I've watched, where I can watch things, and **also how much a given streaming service might have that I want to watch.**" `[JUSTWATCH-R557 · 5★]`

> "helps me **get the most for my money** from all my subscriptions" `[JUSTWATCH-R325 · 5★]` · "I **save a lot of money** using it" `[JUSTWATCH-R112]` · "if something you're about to purchase you're already paying for" `[JUSTWATCH-R481]`

One reviewer bought **Letterboxd Pro** for it. Trakt staff say it is blocked only by cache architecture, not by lack of demand.

**Users can picture the merge. When they articulate it, they articulate the utilisation direction, not the ledger direction.**

## F3 — Remaining-*count* is wanted; remaining-*duration* is not · **High confidence (3/3 falsified the original claim)**

The claim "no reviewer asked for how much is left" was **false**. Seven-plus reviewers asked, across five apps — and one tracker **shipped it on request**:

> "I emailed trakt… and requested that they show **the number of episodes behind** that I am in the Up Next section… I am impressed as to how quickly it was added" `[TRAKT-R060]`

> "Watch List needs 2 sorting criteria: **Least episodes left and most episodes left**" `[WATCHT-R082 · 3★]`
> "Sorting shows by **how far you are through the entire run**" `[JUSTWATCH-R186 · 3★]`
> "For literal years I would pick what to watch based on **the amount of time left to watch**" `[TRAKT-R024 · 1★ — revealed preference: a multi-year paying VIP who rated 1★ when it was removed]`

**Duration regexes return zero genuine hits across both corpora.** The defensible finding: **build "3 episodes left," never "~4h 20m left."** This also sidesteps the TMDB gap — season structure is reliable for every Indian title tested; per-episode runtime is missing for ~37%.

## F4 — `FORGOT-EXISTS` is endogenous to product sampling · **High confidence (4/4 including red-team)**

The apparent dominant failure moment is substantially an artifact of which apps were scraped. Independent counts: **123/129, 184/200, 203/262, 126/133** of all hits come from bank-linked auto-detection products **whose marketing pitch is literally "we find subscriptions you forgot about."** Reviewers are echoing the ad they responded to.

**Manual-first apps contribute ~6–7 hits.** In the manual-tracker subpopulation — the users a manual PoC would actually serve — `FORGOT-EXISTS` and `VALUE-UNCLEAR` are the same size, and the contrast the original claim rested on disappears.

**Consequence:** the argument that discovery beats value-assessment does not survive. The heuristic evaluation's finding — that every incumbent has vacated the "is it still worth it?" moment `[HEUR-10, -11, -12, -13]` — **stands unrebutted.** The review corpus cannot testify either way: all 21 "worth it" hits refer to the tracker's own price.

**Contamination is wider than flagged.** By the study's own criterion (≥60% 5★ + short median), **SUBPILOT, SUBSTOP, SUBPLI and SUBINCUB** trip the incentivised-review test alongside SUBALERT — and SUBPILOT + SUBSTOP supply **~44% of this code's evidence.**

## F5 — Every India-specific claim fails · **High confidence (4/4)**

**1,334 of the 1,418 "India" money reviews were labelled from a Google Play `&gl=in` harvest parameter, which does not filter by reviewer geography.** Inside that slice: **30 reviews carry `$` amounts, ~9 carry any India marker, and `₹` appears zero times.**

> `PADDYSUBS-R046` "return my money to PayPal" · `PADDYSUBS-R032` "still out fouty dollars" · `RESUBS-R120` "found a lot of **Canadian $** subscriptions"

**Genuine India-attributable evidence is ~324 reviews, not 1,658.** Retracted in full: "manual entry angers Indians disproportionately" (India is *under*-represented at 28.8% against a 36.8% base rate, and **zero** hits come from the Apple India storefront); "price irony hits hardest in India" (India runs *below* US rate); and the UPI/RBI absence as evidence about Indian users.

The sharpest formulation, from the red-team: ***"`rupee` = 0 across 1,418 supposedly-Indian reviews is evidence the reviews aren't Indian, not evidence Indians don't discuss currency."***

## F6 — Nobody uses *measured* consumption to justify keep/drop · **Moderate confidence (2/3 SUPPORTED, 1 PARTIAL = 0.667)**

Zero instances in either corpus of anyone citing a measured usage figure to justify keeping or cancelling. Usage is invoked as a **recalled binary fact** — *"I hardly used it"* — already known to the user at the moment of decision (~20–24 reviewers).

The sharpest test: a Trakt forum thread debating whether Netflix is worth paying for, among users whose complete viewing history sits on the platform. **Nobody consults it.** Reasoning is catalogue, price, politics, bitrate.

*Hedge matching the dissent:* one validator noted this rests on a 13-post 2021 thread carrying a universal negative, and that one of its posts describes exactly the utilisation behaviour of F2.

## F7 — A segment pays *because* it is manual; its size is unknowable · **Moderate confidence (0.667)**

~10–16 reviewers explicitly value the absence of bank linking. > "**Did NOT want a tracker accessing my bank statements**" `[BOBBY-R068 · 5★]`

The original claim's own limit — *"the corpus cannot establish which group is larger"* — was called by one validator "the most honest sentence in the document." It stands.

## F8 — **DEMOTED TO HYPOTHESIS** — "manual logging survives; abandonment is product-caused"

I stated this as the study's strongest finding. **All three validators damaged it**, and one rated it the weakest claim in the set (confidence 2).

- **Structural non-observability, not merely survivorship.** A user who quietly stops logging writes no review. The design has **zero power** to detect the hypothesis it claimed to refute.
- **Fatigue-caused abandonment does appear**, as testimony about prior tools: > "Putting them in manually is **too labour intensive**. Back to my previous app" `[STORYGRAPH-R314]` · > "They've all worked for a little while, but they were time consuming. **Having to manually label everything became more than a chore**" `[ROCKET-R295]` · > "I found tedious to set up, **so deleted my account and uninstalled**" `[MOVIEBASE-R092]`
- **13 of ~20 data-loss hits are one app's iCloud sync bug** (Bobby).
- **My "convergence across two corpora" reasoning was wrong.** Two validators made the same correction: *independent coding is not independent sampling.* Both corpora came off the same two store APIs through the same pipeline with the same selection filter. **Two measurements sharing one bias is the same bias observed twice, not corroboration.**
- The content-side tenure signal is inflated by a **299-review TV Time shutdown cluster** (5.9% of the corpus, all within two months of one event).

**Ships as a hypothesis. The study that would resolve it:** instrument a real cohort and measure logging decay directly. Reviews can never answer it.

---

## Findings the study missed entirely

Each of these has **more evidence behind it than the claims the study led with.** They were surfaced by validators during review, so they have **not been through the panel** — treat them as high-value leads requiring their own verification, not as adjudicated findings.

| Lead | Evidence | Why it matters |
|---|---|---|
| **The real competitor is a spreadsheet** | 96 mentions; **40 explicit dismissals of the whole category**, 11 India-labelled | *"A simple spreadsheet on numbers or excel does the exact same thing and more"* `[BOBBY-R033]` · *"If I wanted to write a list of my subscriptions I'd open a spreadsheet. Useless."* `[RESUBS-R063]` · *"build a notion database with multiple views"* `[SUBPLIA-R027]`. **For a weekend manual-entry web app this is the most decision-relevant signal in either corpus.** |
| **Renewal reminders are the largest job** | 7.5% `in` · 9.6% `us` · 9.4% `ca` · **17.7% `gb`** | Larger than `FORGOT-EXISTS` in every storefront except the US — **and it is the one job manual entry serves well.** Uncoded. |
| **Free-trial expiry is a distinct failure moment** | 61 trial mentions; **29 framed as a remembering failure** across 10 apps | *"It's cost me over $300 this year"* `[ROCKET-R063]`. Structurally different from forgetting a subscription exists: **at signup you knew — you only lost the end date.** A date you hold at the moment you'd enter it. |
| **Notification reliability is make-or-break** | 279 mentions; **73 report broken/late/unreliable**, 30 of them 1★ | *"Notifications have been broken for over a year"* `[BOBBY-R272]`. Bobby has 21 such reviews spanning 2020–2025. Android OEM battery optimisation (Xiaomi, OnePlus) silently kills them. |
| **Export is the trust feature** | 119 mentions (78 content, 41 money) | The TV Time shutdown produced a wave of *"I wasn't able to copy my shows across,"* one citing 20+ years of logs — **and those users said they would have paid.** |
| **Category trust is already poisoned** | A cluster describes being charged by a subscription-manager app they didn't know they had | `MONOBOOST-R082`: *"I didn't know I even had this app until I saw I had been billed for 2 months."* **A new entrant inherits this suspicion at install.** |
| **Account pooling may be the India response** | `SUBINCUB` (37 reviews, India, *"Specially for the Students"*) is a subscription-*sharing* product | The screener I recommended **excluded shared/family-account members** — possibly excluding the dominant Indian behavioural response to subscription cost. |

---

## Minority reports

Carried at full strength, not averaged away.

**1. Is the storefront split geography or app-selection?** One validator computed a 16× `FORGOT-EXISTS` gap (`in` 0.5% vs `us` 8.1%) and read it as a **market** difference — the failure moment is US-specific, and for India the top jobs are renewal reminders and price. Another read the same numbers as **app-selection**: country is nearly collinear with app (every Rocket Money review is `us`; every ReSubs/PaddySubs review is `in`), so the India subsample is *a different, lower-quality set of apps*, not Indian users of the same apps. **Country and app are confounded and this data cannot separate them.** Both readings independently imply that the discovery-first framing does not transfer to your market.

**2. The red-team's defence of F8.** The red-team ran a positive control — six concepts appearing in both corpora — and concluded F8 survived intact and was the one claim it could not damage. Two validators subsequently damaged it. The red-team's control does establish that the method can detect cross-corpus phenomena; that reasoning is sound and is not overturned by the demotion.

**3. How far F2 should drive the build.** One validator holds that the build recommendation should turn *entirely* on the utilisation direction and the F3 correction, with F1's zeros down-weighted to near-zero decision value. The other two agree F2 was understated but stop short of making it the sole basis.

---

## Limitations

1. **Self-selected corpus. No prevalence claims are possible, and none are made.** All counts raw.
2. **The instrument cannot answer the demand question.** App-store reviews are reactions to shipped artifacts.
3. **Excludes everyone who never installed a tracker** — plausibly the actual target user. Not a footnote: it is the reason F1 cannot answer what it was asked.
4. **Reddit and Trustpilot were inaccessible (403)** — removing exactly the reflective long-form register where a cost×content merge would most plausibly be articulated.
5. **India attribution is unreliable** (F5). The India-first premise rests on ~324 attributable reviews.
6. **Store APIs cap at ~500 per app/sort/country** — cross-app frequency comparisons compare sampling depth, not reality.
7. **Content-corpus Apple reviews are undated** (3,386 of 5,105); Play rows are stamped `US`. Money-corpus reviews *are* dated — the original limitations list was wrong about this.
8. **Incentivised reviewing** affects at least five apps, two of which supply ~44% of F4's code.
9. **No primary research with users was conducted.** No interviews, no observation, no behavioural data.

## Human review flags

- **F1 vs F2 is the judgement call this study cannot make for you.** The evidence says the ledger framing is unrequested and the utilisation framing is requested and monetised. Whether that means *pivot*, *sequence*, or *ignore both* is a product decision.
- **The panel's unanimity is on demolition, not construction.** Correlated-error risk is highest exactly where all three agreed. Treat the count verifications as solid and the interpretive rulings as strong-but-not-settled.
- **The "missed findings" table has not been panel-adjudicated.**

## Open questions for the next study

1. Do people who have **never installed a tracker** experience any of this? The entire corpus excludes them.
2. Does logging actually decay? Only instrumentation can answer F8.
3. Is the storefront split geography or app quality? Requires genuinely region-attributable data.
4. Would a utilisation view change behaviour, or just get praised? Requires the PoC as stimulus.
5. Does the shared/pooled-account segment invalidate the single-payer framing?
