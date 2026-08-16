# Subs Manager

A web app for tracking subscriptions the user already knows about, and reminding them before each one renews or a free trial converts. India-first, mobile-majority, INR.

**State:** research complete, no code yet. The next milestone is a weekend proof-of-concept.

## Where things are

| Document | Reach for it when |
|---|---|
| [`SPEC.md`](SPEC.md) | Building anything. Self-contained: scope, data model, screens, acceptance criteria, calendar mechanism |
| [`research/04-v1-scope.md`](research/04-v1-scope.md) | Questioning *why* a feature is in or out, or proposing a new one |
| [`research/03-findings.md`](research/03-findings.md) | Needing the evidence behind a product claim, its confidence, or its limits |
| [`research/05-interview-protocol.md`](research/05-interview-protocol.md) | Testing the PoC with real people |
| [`research/README.md`](research/README.md) | Orienting in the research folder |

## The thing a fresh session will get wrong

The name suggests a dashboard that joins **what you pay** to **what you watch**, so you can decide what to cancel. That was the original idea. **It was researched across 8,955 user reviews and cut.** No user of a cost tracker asked for consumption data; no user of a content tracker asked for cost features; nobody used watch history to justify a cancellation. JustWatch already ships free episode-level tracking with full Indian streaming coverage.

**Build the reminder layer.** The product's job is *"I knew about this subscription — I lost track of when it renews."* That is the one thing manual entry can serve and no incumbent does well: 73 reviews report broken or missing renewal notifications.

`SPEC.md` §4 lists every cut feature with its reason. **Read it before adding scope**, and treat a proposal to build content tracking, automatic detection, or UPI integration as a decision that needs new evidence — the existing evidence points the other way.

## Constraints that shape the code

- **Money is integer minor units** (paise). Float rupees produce totals like ₹2,996.9999998.
- **No backend, no accounts, no auth.** `localStorage` only. Every one of those delays the first meaningful number past the 60-second bar.
- **Reminders ship as `.ics` calendar events**, not push notifications. Android OEM battery optimisation silently kills app-scheduled notifications on the handsets this market uses; the user's calendar app does not break.
- **Export exists from day one.** Local-only storage is honest only if the user can get their data out.
- **375 px is the design width.**

## Working notes

- The research was conducted without a single user interview — it is 8,955 reactions to products that already exist. Where a product question needs a user, say so rather than reaching for the corpus.
- When citing a research finding, carry its confidence. Several claims were demoted or retracted during validation, and `research/03-findings.md` marks which.
- Prices in the service library are seed defaults. Verify against the provider's current India pricing page rather than recalling a figure.
