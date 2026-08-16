# Subs Manager — proof of concept

A web app that tracks subscriptions you already know about and reminds you before
each one renews or a free trial converts. India-first, INR, mobile-first at 375 px.

Built to [`../SPEC.md`](../SPEC.md). The reasoning behind the scope is in
[`../research/04-v1-scope.md`](../research/04-v1-scope.md).

## Run it locally

ES modules will not load over `file://`, so open it through a server rather than
double-clicking `index.html`:

```sh
python3 -m http.server 8000 --directory app
# then open http://localhost:8000
```

Any static server works — `npx serve app`, `php -S localhost:8000 -t app`, VS Code
Live Server. There is nothing to install and nothing to build.

## Deploy

Push to GitHub, then in Netlify: **Add new site → Import an existing project**,
pick the repo, and accept the settings. [`../netlify.toml`](../netlify.toml)
already sets `publish = "app"` and no build command.

`publish` is `app`, not the repository root, on purpose: the root would also serve
`research/`, including the interview protocol these sessions run from.

## How it works

| File | Job |
|---|---|
| `js/state.js` | The whole app's data. `localStorage`, one key, migration on load |
| `js/money.js` | Integer paise arithmetic and annual normalisation |
| `js/dates.js` | Calendar-date maths, cycle stepping, relative strings |
| `js/services.js` | The seed library — verified price ladders, cancel paths, brand marks |
| `js/recommend.js` | The recommendation engine |
| `js/profile.js` | The local profile, including avatar downscaling |
| `js/ics.js` | Calendar file generation — the actual reminder mechanism |
| `js/transfer.js` | JSON and CSV export, JSON import |
| `js/ui.js` | Render functions |
| `js/main.js` | Boot and event wiring |
| `logos/` | Single-path brand marks, drawn as CSS masks |

Four things are worth knowing before changing anything:

**Money is integer paise, never float rupees.** `amountMinor: 64900` is ₹649.
Floating-point rupees produce totals like ₹2,996.9999998, which is the most common
bug in this kind of app. Rounding happens at display time only.

**Reminders are `.ics` calendar events, not push notifications.** Android OEM
battery optimisation silently kills app-scheduled notifications on the handsets
this market uses. The user's calendar app does not break. A downloaded `.ics` is
a snapshot, so editing a subscription means exporting again — the UI says so.

**Nothing leaves the browser.** No account, no server, no analytics. The profile —
name, picture, interests — is local too, and is not a login. That is only honest
because export exists, which is why it shipped on day one rather than later.

**Recommendations never estimate.** Every rupee figure in a recommendation is the
difference between two prices verified against a provider's own pricing page and
recorded in `js/services.js`. If a price is missing, or the user has edited theirs
so we can no longer tell which plan they hold, the card is simply not generated.
Read the header of `js/recommend.js` before adding a recommendation type.

## Service prices

Checked on **16 August 2026** against provider pricing pages. Each entry in
`js/services.js` carries the figure it was verified at. Where a price could not be
established — it varies by city, it is a rotating promotional rate, or sources
contradicted each other — the default is `0` and the field reads as empty. An
obvious blank is better than a plausible wrong number nobody checks.

Two services from the spec's seed list are deliberately absent: **JioCinema**
(merged into JioHotstar in February 2025) and **MX Player** (now free and
ad-supported under Amazon). Neither is something you can pay for any more.

Prices drift. Re-verify before running sessions with real people.

`plans` on each service holds the full ladder — monthly, quarterly, annual — and is
what the savings recommendations compare. Ten services have both a monthly and an
annual rate on file; the rest generate no savings card, by design.

## Brand marks

`logos/<service-id>.svg` — single-path marks from [Simple Icons](https://simpleicons.org)
(CC0), rendered as CSS masks so they take their block's colour. Twelve of the
twenty-four have one. The rest fall back to a two-letter monogram in the same
block: Simple Icons has dropped Adobe, Microsoft, OpenAI and Amazon over trademark
requests, and most Indian services have no clean vector available anywhere.

To add one: drop an SVG at `logos/<service-id>.svg` and set `logo: true` on that
service. A single-path, single-colour mark works best — the mask discards colour.
