# Interview protocol — post-PoC study

**Date:** 2026-08-16 · Run this **after** the PoC exists, using it as the stimulus
**Format:** 60 min, moderated, remote or in person · **Sample:** 6–8, run to saturation

> **Why after, not before.** A concrete artifact removes the failure mode that would wreck this study. Asking someone "would you use a subscription tracker that shows your progress?" reliably produces a yes that predicts nothing — people are not designers, and they will form an opinion about anything you put in front of them. Watching someone try to use a real thing does not have that problem.

---

## 1. What this study answers

Each question traces to something [03-findings.md](03-findings.md) explicitly could not resolve.

| # | Question | Why the review study couldn't answer it |
|---|---|---|
| **RQ-A** | Do people who have **never installed a tracker** experience any of this? | The entire 8,955-review corpus is people who already installed one. This is the study's largest exclusion and plausibly your actual user. |
| **RQ-B** | Does manual logging actually decay, and what stops it? | F8 was **demoted to a hypothesis** — people who quietly stop logging never write a review. Structural non-observability. |
| **RQ-C** | Is account **pooling/sharing** the real Indian response to subscription cost? | The screener I originally recommended excluded shared-account members by design. That may have cut out the dominant behaviour in your market. |
| **RQ-D** | Is renewal/trial-expiry genuinely the primary pain, or an artifact of which apps got scraped? | `FORGOT-EXISTS` proved endogenous to product sampling (F4). The renewal-reminder finding was never coded at all. |
| **RQ-E** | Does the PoC beat a spreadsheet? | 40 reviewers dismiss the category as worse than a spreadsheet. Only observation can settle it. |

---

## 2. Sample and quotas

**6–8 participants**, two groups, analysed as you go. Stop when new sessions stop producing new codes.

| Group | n | Definition |
|---|---|---|
| **A — Never-trackers** | 3–4 | Has 4+ paid subscriptions, has **never** installed a subscription-tracking app |
| **B — Lapsed/current trackers** | 3–4 | Has 4+ paid subscriptions, has installed a tracker at some point |

**Cross-cutting quota: at least 3 participants who share, pool, or split any subscription.** This deliberately reverses my earlier recommendation to exclude them — see RQ-C.

**Why these numbers:** for qualitative work, 5 participants surface ~85% of issues in a single group; with two groups, 3–4 per group is the standard floor because experience overlaps between them. Interviews specifically tend to need more than usability tests — start at 5–6 and run to saturation. **Spend any surplus effort on a second round after you change the PoC, not on more participants in this one.** Three studies of five beat one study of fifteen, because you redesign in between.

**Pilot with 1 person matching the profile before the real sessions.** Wording carries more weight than you expect.

---

## 3. Screener

Ask these as a form or a two-minute call. **Do not reveal what you are building** — participants who can infer the "right" answer will give it to you.

**S1.** Which of these do you personally pay for? *(multi-select, includes decoys: streaming, music, cloud storage, news, gym, food delivery membership, gaming, dating, software, meal kit, none of these)*
→ **Qualify:** 4 or more, across at least 2 categories. **Disqualify:** 3 or fewer.

**S2.** Who pays the bill for most of these? *(I do / someone else in my household does / it varies)*
→ **Qualify:** "I do" or "it varies." **Disqualify:** "someone else."

**S3.** In the last 6 months, have you thought about cancelling one of these and not done it? *(yes / no / can't remember)*
→ **Qualify:** yes. This clause is what makes someone able to describe the actual moment of failure.

**S4.** Have you ever installed an app specifically for keeping track of subscriptions or recurring payments? *(yes, still use it / yes, stopped using it / no, never)*
→ **Routes to Group A or B.** No disqualification.

**S5.** Do you share, split, or use someone else's login for any of these? *(yes / no / prefer not to say)*
→ **No disqualification** — this fills the pooling quota. Word it neutrally and say plainly that there is no wrong answer; account sharing breaches most terms of service and people under-report it.

**Anti-gaming note:** S1 includes decoy categories so the count threshold isn't guessable, and S3/S4/S5 have no scoreable "right" answer. Never mention the product concept before the session.

---

## 4. Consent script *(3 min)*

> Thanks for making time. Before we start — I'm going to ask about how you handle subscriptions you pay for, and then show you something rough and ask you to try it.
>
> **There are no right answers, and I didn't design what I'm going to show you** — so please be as harsh as you like. Unhelpful praise is the one thing that would waste both our time.
>
> I'd like to record so I don't have to take notes. The recording stays with me, nothing identifiable goes into any write-up, and you can ask me to stop or delete it at any point. Is that OK?
>
> You can skip any question, and we can stop whenever you want. Any questions before we start?

**Get an explicit yes before recording.**

> ⚠ **The "I didn't design it" line matters more than any other sentence here.** You are the maker, in your own network, asking friends to judge your work. Social desirability will produce warm, useless feedback unless you actively disown the artifact. If a participant already knows you built it, put someone else in the moderator chair.

---

## 5. Discussion guide *(60 min total)*

### Part 1 — Context, no product talk *(6 min)* · RQ-A, RQ-C

**Q1.** Walk me through what you're currently paying for on a monthly basis. Just from memory — don't look anything up.
- *Probe:* Anything seasonal, or that comes and goes?
- *Probe:* Any of those shared with someone, or on someone else's account?
- 📌 **Silently record the count and compare it later to what they find when they do look.** The gap is data; asking "do you know what you pay?" is not.

### Part 2 — Critical incident: the charge you didn't want *(14 min)* · RQ-D

**Q2.** Tell me about the last time you were charged for something you didn't want to be charged for.
- *Probe:* How did you find out?
- *Probe:* What did you do in the hours after?
- *Probe:* How long had it been going on?
- *Probe:* Had you known about that subscription before the charge, or not at all?
- 📌 **This last probe is the whole study's fork:** *forgot it existed* (which manual entry cannot solve) vs *knew but lost the date* (which it can).

**Q3.** Tell me about the last free trial you meant to cancel.
- *Probe:* What was your plan at the moment you signed up?
- *Probe:* What actually happened?
- *Probe:* Did anything try to warn you?

### Part 3 — Critical incident: keeping track *(10 min)* · RQ-B, RQ-E

**Q4.** Tell me about the last time you tried to get a handle on all of this.
- *Probe:* What did you use — app, spreadsheet, notes, bank statement, nothing?
- *Probe:* Take me to the moment you stopped. What was happening?
- *Probe:* Is it still up to date? *(If not:)* When did it last get updated?

**Q5.** *(Group B only)* You mentioned you'd installed [tracker]. What happened to it?
- *Probe:* What made you stop — did something break, or did you just drift?
- 📌 **F8 lives here.** Distinguish *product-caused* (paywall, data loss, bug, shutdown) from *fatigue-caused* (too much work). Do not offer the two options — let them tell you, then confirm.

### Part 4 — Sharing and pooling *(6 min)* · RQ-C

**Q6.** Earlier you mentioned [shared subscription]. How does that arrangement work?
- *Probe:* Who pays, and how does the money come back?
- *Probe:* How do you decide whether to keep it?
- *Probe:* Has that ever gone wrong?
- 📌 Non-judgmental tone throughout. If they hedge, move on — do not press.

### Part 5 — The PoC *(18 min)* · RQ-E, behavioural

**Do not demo. Hand it over and stay quiet.** Think-aloud: *"Say whatever's going through your head, including when it's unflattering."*

**Task 1.** *(Start a timer. Do not mention it.)* "Here's a tool someone made. Get it to tell you what you spend in a year."
- 📌 **Record: seconds to first meaningful number. Target is under 60.**
- 📌 Record every element they try to touch, and every one they ignore. The mismatch is the finding.
- If they stall for 30s: *"What are you thinking?"* — **never** *"is that confusing?"*

**Task 2.** "One of those renews next week and you'd rather it didn't. Show me what you'd do."

**Task 3.** "You've been using this for six months and want your data somewhere else."

**Q7.** *(After tasks, before opinions)* What do you think would happen if you came back to this in two months?
- 📌 Prediction, not preference. A product can score 100% task success and near-zero understanding.

**Q8.** You told me earlier you'd used [spreadsheet/notes/nothing]. Which would you actually reach for next month?
- *Probe:* What would have to be true for the other one to win?
- 📌 **This is the spreadsheet test.** Expect "the spreadsheet" and design for that answer being real.

### Part 6 — Close *(6 min)*

**Q9.** If this disappeared tomorrow, what — if anything — would you miss?

**Q10.** What haven't I asked about that I should have?

**Q11.** Now — look up what you're actually paying for. *(Bank app, app store subscriptions, email.)*
- 📌 Compare with Q1. **The gap between remembered and actual is the single cleanest measurement in this protocol**, and it is behavioural rather than self-reported.

---

## 6. Facilitation notes

**Leading questions are the moderator's main failure mode.** *"What are you thinking?"* — never *"was that confusing?"*

Three techniques when someone goes quiet:
- **Echo** — repeat their last word back as a question.
- **Boomerang** — return their question. *"What would you expect?"*
- **Columbo** — trail off and let the silence do the work.

**Never call any of this "validation."** It presumes the answer and biases you and the participant alike. Say *test*, *research*, or *watch how people use it*.

**Where social desirability will bite:**
| Risk | Defusal |
|---|---|
| Overstating financial discipline | Ask for the last specific incident, never for general habits |
| Praising the PoC because you made it | Disown it in the consent script; use another moderator if they know |
| Under-reporting account sharing | Neutral framing, explicit "no wrong answer," never press a hedge |
| Claiming they'd pay | Don't ask. Willingness-to-pay from an interview is worth nothing |

---

## 7. Analysis

Code against the existing 21-code codebook plus the four codes the study proposed — `DETECT-PROMISE-GAP`, `DATA-LOSS`, `PLATFORM-CAUSED-ABANDONMENT`, `RECORD-AS-ASSET` — and the two it under-used, `SUBSCRIPTION-UTILISATION` and `TIME-AS-CURRENCY`. **Add `TRIAL-EXPIRY` and `RENEWAL-REMINDER`**, both of which the review study missed entirely.

**Report raw counts only.** "3 of 7 participants" — never "43% of participants." Percentages from a 7-person study fabricate precision.

Run the disconfirmation pass before stating any theme: name the evidence against it first.

---

## 8. What this study still will not tell you

1. **Prevalence.** Seven people is not a population. Nothing here supports a number about Indians, or about anyone.
2. **Whether they'll actually adopt it.** Interviews plus one usability session cannot predict retention. Only instrumentation over weeks answers RQ-B properly — this protocol gets you *reported* decay, not observed decay.
3. **Whether they'd pay.** Do not ask; the answer would be noise.
4. **Anything about people outside your network.** Recruiting from your own contacts means a sample that resembles you — same city, same income band, same digital habits. **State that limit on every finding**, and note it is the same bias that made your original friend conversations weak evidence.
