# Research Plan — Subs Manager

> ## ⚠ SUPERSEDED — historical record only
> This plan was executed and several of its premises were falsified by the study it
> produced. **Do not act on this document.** See [03-findings.md](03-findings.md) and
> [04-v1-scope.md](04-v1-scope.md).
>
> Specifically wrong here:
> - **"TMDB exposes series-level `episode_run_time`, not per-episode runtimes"** — false.
>   Per-episode `runtime` is in the TV Season Details response; it is contributor-populated
>   and present for 5 of 8 Indian titles tested.
> - **"Manual trackers get abandoned through user fatigue"** — the study's finding against
>   this was itself demoted to a hypothesis. The design cannot observe it either way.
> - **Rocket Money treated as a competitor** — it is US-only and unavailable in India.
>   Essara is the real comparison point.
> - **The India sampling assumption** — the corpus could not be reliably attributed to
>   Indian users. See F5.
> - **The main execution risk ("review text may not be retrievable")** did not materialise;
>   8,955 reviews were retrieved.

**Status:** Executed · superseded
**Date:** 2026-08-16
**Researcher:** UX research (Claude) · **Decision owner:** Aniket

---

## 1. The decision this research serves

> **What ships in the weekend POC, and what explicitly does not — with the reasoning attached to both.**

Settled during intake and **outside the scope of this research**: whether to build at all.
Aniket is building regardless. This study therefore *cannot* return "don't build," and
that limitation is carried into the deliverable.

## 2. Problem statement

The intake statement was a solution ("an app that tracks and manages subscriptions").
Restated to admit several fundamentally different answers:

> **I keep paying for subscriptions whose value I can't see, because the evidence of
> value — what I've watched, what's left, whether I still care — lives inside each
> service, while the cost lives in my bank.**

This admits: an aggregator app, a bank feature, a browser extension, a cancellation
concierge, a quarterly review ritual, a digest email, or doing nothing.

### The contradiction found at intake

The stated core pain is *forgotten* subscriptions. The chosen data model (Q10/Q11) is
manual entry with automatic detection as an investigated add-on. **You cannot manually
enter a subscription you have forgotten.** Resolving which side of this V1 lands on is
the sharpest single question in the study.

## 3. Research questions

| # | Question | Serves |
|---|---|---|
| RQ1 | Which failure moment do people actually experience — *not knowing a subscription exists*, *knowing but not acting*, or *not knowing whether it is still worth it*? | Ranks the three candidate value propositions |
| RQ2 | Is the content-progress half load-bearing, or decoration? Do people managing subscription **cost** ever reach for **consumption** data, and vice versa? | Decides whether the hardest half enters V1 |
| RQ3 | What makes people abandon manual trackers, and what setup cost do they tolerate? | Sets the POC's onboarding budget |
| RQ4 | Where do incumbents structurally fail — what space is genuinely unoccupied? | Positions V1 against a crowded category |

## 4. Context established at intake

- **Market:** India-first. Viewing across TV app, phone app, and laptop browser.
- **POC platform:** Web.
- **Timeline:** One weekend.
- **Participants:** No recruiting budget; own network only.
- **Existing data:** None held.
- **Prior signal:** Informal conversations with friends. Treated as the hypothesis to be
  tested, not as support — the sample was self-selected by social proximity, and
  *"I have that problem too"* is not *"I would use this."*

### Feasibility facts established during intake

| Fact | Consequence | Source |
|---|---|---|
| Netflix's public API closed Nov 2014; viewing history withdrawn earlier | No legal API route to watch history | [TechCrunch](https://techcrunch.com/2014/06/13/netflix-api-shutdown) |
| Trakt/Simkl achieve tracking via browser extension, media-server integration, or paid credential-based scrobbling — covering Netflix, Hulu, Disney+, Max, Prime, Apple TV+ | **JioHotstar and SonyLIV are not covered.** TV-app viewing is invisible to all three methods | [Trakt](https://forums.trakt.tv/t/automatically-sync-your-streaming-services/34947) · [Simkl vs Trakt](https://www.achriom.com/blog/simkl-vs-trakt/) |
| RBI E-mandate Framework (2026): pre-transaction notification ≥24h before every recurring debit, with opt-out, plus post-transaction notification | "Remind me before I'm charged" is already the payment rail's job. Also a legally guaranteed feed of every recurring charge, including forgotten ones | [ANI](https://www.aninews.in/news/business/rbi-tightens-auto-debit-rules-24-hour-prior-alert-now-mandatory-for-recurring-payments20260421202816/) · [Chargebee](https://www.chargebee.com/docs/payments/2.0/others/rbi-e-mandate) |
| TMDB exposes series-level `episode_run_time`, not per-episode runtimes. Free for non-commercial use with attribution; 40 req/10s | "Time to finish" is computable as an **estimate only** | [TMDB FAQ](https://developer.themoviedb.org/docs/faq) |
| Category is crowded on both halves; the **merge** is unoccupied | Money: Rocket Money, Bobby, Subby, Eyespender, Essara. Content: Trakt, Simkl, TV Time, JustWatch | [Rocket Money](https://www.rocketmoney.com/faq) · [Eyespender](https://www.eyespender.com/) |

⚠ Two open feasibility risks, unresolved and scheduled as spikes:
1. **TMDB coverage of JioHotstar/SonyLIV originals and Indian regional content.** If thin,
   the content half degrades badly for exactly the target services.
2. **Reachability of the RBI-mandated notifications.** Android SMS permissions are heavily
   restricted by Play policy; Gmail parsing is a separate path with its own review burden.
   Not settleable from desk research alone.

## 5. Method selection

### What the timeline disqualifies

The three-dimension framework disqualifies first and chooses second.

| Method | Position | Why it is out **for this round** |
|---|---|---|
| Interviews | Qual · Attitudinal · De-contextualized | Recruit + schedule + run 5–6 + synthesize exceeds a weekend. Would also invite NN/g's *speculation* and *query effect* failure modes — asking "would you like a time-to-finish feature?" reliably produces a yes that predicts nothing |
| Surveys | Quant · Attitudinal · De-contextualized | Needs ~40 responses for any number worth stating; would manufacture false precision at achievable n |
| Usability testing | Qual · Behavioural · Scripted | Requires a product. None exists yet |
| Diary study | Qual · Behavioural · Natural | The *methodologically correct* study for RQ3 — abandonment happens over weeks — and therefore impossible in a weekend |

### What survives — the round-one fleet

| Method | Position | Answers | n / corpus |
|---|---|---|---|
| **Review mining** (customer feedback) | Both · Attitudinal · De-contextualized | RQ1, RQ2, RQ3, RQ4 | ~150–250 reviews across 6–8 apps |
| **Heuristic evaluation** (expert, not user) | — | RQ4 | 3–4 incumbents, Nielsen's 10 + severity |
| **Desk research** | — | RQ4 + the two feasibility spikes | Competitive scan, primary sources |

**Corpus construction.** Per app, sample across rating bands rather than mining 1★ only —
that would be a selection bias nested inside a selection bias. Target ≈30–40 per app:

- **1–2★** — failure modes and abandonment triggers
- **3★** — the most diagnostic band; ambivalence is where the real trade-off surfaces
- **4–5★** — what earns loyalty, i.e. what V1 must not omit

**App selection is itself the test for RQ2.** Two clusters:
- *Money:* Bobby, Rocket Money, Subby/SubsCrab, Eyespender/Essara (India)
- *Content:* Trakt, Simkl, TV Time, JustWatch

RQ2 is answered directly by whether money-app reviewers spontaneously request consumption
features, and whether content-app reviewers spontaneously request cost features. Neither
group being asked is what makes the signal worth something.

**Saturation, not a fixed number.** Code until new reviews stop producing new codes.
Guest et al. (2006) found codes stable after ~12 interviews; a review corpus is lower
information-density per item, hence the larger target.

### Scrappy vs rigorous

| | **Scrappy — this weekend** | **Rigorous — after the POC** |
|---|---|---|
| Work | Desk research + review mining + heuristic pass | Adds 5–6 behavioural interviews on the Q12 screener using critical-incident technique (past incidents only, never speculation); a 2-week diary study of real subscription decisions; usability test of the POC with 5 users |
| Time | Hours | 2–3 weeks |
| Buys | A defensible V1 ranking from real user language | Prevalence, causation, and actual adoption behaviour |
| Costs | No prevalence, no behaviour, no adoption evidence | Time you do not have this weekend |

**Recommendation: run scrappy now, and invert the usual order — the POC becomes the
research instrument, not the research output.** A concrete artifact is a far better
interview stimulus than an abstract feature description, and it removes the speculation
failure mode entirely. Build the cheap thing this weekend; test it with real people next.

## 6. What this research will NOT be able to tell you

The more important half of the answer.

1. **Prevalence — of anything.** Reviews are self-selected by construction. Volume is a
   pointer to investigate, never a measurement. No percentages will be reported.
2. **Whether *you* will win.** Incumbent failure is not your success. Knowing where Bobby
   frustrates people says nothing about whether anyone switches to a new entrant.
3. **Whether people will complete setup.** Behavioural, and only observable against a
   real artifact.
4. **Anything about non-reviewers** — the silent majority, non-English speakers, and
   crucially **everyone who never installed a tracker at all**, who may be the largest and
   most important group.
5. **Indian priority ordering.** Reviews of Rocket Money and Bobby skew US/Western. The
   *set* of problems likely transfers; the *ranking* may not. Convention-dependent findings
   are treated as lower confidence outside the sampled market.
6. **Causation.** Why someone abandoned a tracker, as opposed to what they wrote afterwards.

## 7. Sample honesty

The corpus over-represents: people motivated enough to write a review (angry or
delighted), iOS/US users of Western apps, and people who already believe a tracker is
worth installing. It excludes: the ambivalent middle, non-reviewers, and people managing
subscriptions without any tool. **The exclusion that costs most is the last one** — the
target user in the problem statement may be precisely someone who has never tried a
tracker, and no review corpus contains them.

## 8. Analysis frameworks (Phase 4)

- **Thematic coding** against a single shared codebook, applied verbatim by every analyst.
- **Jobs-to-be-Done** — what is this being hired to do at the moment of failure.
- **Seven-stages diagnostic** to locate each failure: Stage 1 (Goal) for forgotten
  subscriptions — no goal forms because the subscription is not in mind; Stage 7 (Compare)
  for "is this still worth it" — the user cannot tell whether the goal is being met.
- **Severity rating** for heuristic findings.
- **Disconfirmation pass** — mandatory. Every theme must name the evidence against it
  before it is stated.
- Themes ranked by evidence strength × decision impact. Single-mention themes ship as
  **signals**, not findings.

## 9. Evidence discipline

- Shared evidence IDs assigned before any analysis: `BOBBY-R047`, `TRAKT-R112`, `HEUR-03`.
- Every claim carries a quote and an ID. Uncited claims are dropped, not repaired.
- Quotes verbatim from real reviews. Nothing generated.
- No personally identifying information passed to sub-agents or written to files —
  reviewer handles are replaced by IDs at ingestion.
- Tiers marked explicitly: observation → finding → insight → recommendation.

## 10. Risks that could make this research misleading

| Risk | Severity | Mitigation |
|---|---|---|
| **Review text may not be retrievable at scale.** App Store and Play Store do not expose review corpora to straightforward fetching | **High — this is the main execution risk** | Fall back to Reddit threads, comparison roundups, and store-page excerpts. **If retrieval fails, the study degrades to desk research + heuristics and produces labelled hypotheses, not findings.** This will be stated plainly rather than papered over |
| **Confirmation bias.** The build decision is already made, so the study can rationalize rather than inform | High | Red-team inside synthesis; independent validation panel outside it |
| **Researcher-as-user.** Aniket is squarely in the target segment | Moderate | Personal preference is not admitted as evidence; every claim needs a corpus ID |
| **Market mismatch.** Corpus skews Western; decision is for India | Moderate | Findings tagged by corpus origin; ranking claims hedged outside the sampled market |
| **Scope sprawl.** Two products were described in one paragraph at intake | Moderate | The "not in V1, and why" list is a required deliverable, not an appendix |

## 11. Proposed fleet (Phase 3)

| Role | Count | Job |
|---|---|---|
| Desk researcher | 1 | Competitive scan + the two feasibility spikes |
| Data analyst | 2 | Money-app corpus / content-app corpus, both coding to one shared codebook |
| Heuristic evaluator | 1 | Nielsen's 10 + severity across 3–4 incumbents |
| Red-team | 1 | Attacks every theme as it forms, hunts contradicting evidence |
| Validation panel | 3 | Independent, cold, post-synthesis — sets the confidence band |

## 12. Deliverables

1. `02-findings.md` — themes, evidence, confidence bands, minority reports
2. `03-v1-scope.md` — **ranked V1 with reasoning, plus the explicit "not in V1, and why" list**
3. Limitations, human-review flags, and the next study's open questions, in both

---

## Approval gate

**No execution agent spawns before explicit go-ahead.**
