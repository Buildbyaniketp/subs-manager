// Rendering.
//
// Plain string templates into innerHTML. At this scale a framework would be more
// machinery than the whole app. Everything user-typed goes through esc().

import {
  SERVICES, CATEGORIES, searchServices, getService, getCategory,
  servicesInCategory, monogram,
} from './services.js';
import { formatINR, formatINRWhole, formatRupeesPlain, minorToInput, cycleLabel, totals, annualMinor } from './money.js';
import { relative, countdown, formatDate, daysUntil } from './dates.js';
import { initials } from './profile.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Brand marks ────────────────────────────────────────────────────────────

/**
 * A service's block: its real brand mark where one exists, its monogram where
 * one does not.
 *
 * The mark is drawn as a CSS mask rather than an <img>, so the single-path SVG
 * takes the block's own foreground colour. One asset, correct in both themes,
 * and no second file per brand.
 */
function glyph(service, name, extraClass = '') {
  const colour = service?.colour ?? 'var(--paper-deep)';
  const ink = service ? (service.onDark ? 'var(--soft)' : 'var(--hard)') : 'var(--ink)';
  const style = `background:${colour};color:${ink}`;

  // The mask URL is written into the inline style rather than handed to the
  // stylesheet through a custom property. A relative url() inside a var() is
  // resolved against the stylesheet that consumes it, so 'logos/netflix.svg'
  // became '/css/logos/netflix.svg' and 404'd. Inline, it resolves against the
  // document, which is what it means.
  const inner = service?.logo
    ? (() => {
        const src = `url('logos/${esc(service.id)}.svg') center / contain no-repeat`;
        return `<i class="glyph__mark" style="-webkit-mask:${src};mask:${src}"></i>`;
      })()
    : esc(monogram(name));

  return `<span class="glyph ${extraClass}" style="${style}" aria-hidden="true">${inner}</span>`;
}

function glyphFor(sub, extraClass = '') {
  return glyph(getService(sub.serviceId), sub.name, extraClass);
}

// ── Spend strip ────────────────────────────────────────────────────────────
//
// SPEC.md §F2 and acceptance criterion 1 both turn on a real annual number
// appearing the moment a subscription exists. It stays, and it still animates —
// but as a band rather than the full-height block it was, because the space
// below it now carries something the user can act on.

let lastAnnual = null;

export function renderSpend(host, subscriptions) {
  const t = totals(subscriptions);
  const fresh = lastAnnual === null || (lastAnnual === 0 && t.activeAnnual > 0);
  const from = lastAnnual ?? 0;

  const soon = subscriptions.filter(
    (sub) => sub.status === 'active' && daysUntil(sub.nextRenewal) <= 7,
  );
  const nextUp = soon[0];

  host.innerHTML = `
    <div class="spend${fresh ? ' spend--fresh' : ''}">
      <div class="spend__main">
        <span class="spend__rupee">₹</span><span class="spend__figure figure" id="total-figure">${esc(formatRupeesPlain(t.activeAnnual))}</span>
        <span class="spend__unit label">a<br>year</span>
      </div>
      <div class="spend__meta mono">
        ${esc(formatINRWhole(t.activeMonthly))} / month · ${t.activeCount} active${t.pausedCount ? ` · ${t.pausedCount} paused` : ''}
      </div>
      ${t.trialCount ? `
        <div class="spend__note mono">
          Includes ${esc(formatINRWhole(t.trialAnnual))} from ${t.trialCount} trial${t.trialCount === 1 ? '' : 's'} not charging yet
        </div>
      ` : ''}
      <p class="visually-hidden" aria-live="polite">
        ${esc(formatINRWhole(t.activeAnnual))} a year across ${t.activeCount} active subscription${t.activeCount === 1 ? '' : 's'}.
      </p>
    </div>
    ${soon.length ? `
      <button class="alarm" data-action="edit" data-id="${esc(nextUp.id)}">
        <span class="alarm__count mono">${esc(countdown(nextUp.nextRenewal))}</span>
        <span>
          <strong>${esc(nextUp.name)}</strong> renews ${esc(relative(nextUp.nextRenewal))}${soon.length > 1 ? ` · ${soon.length - 1} more within 7 days` : ''}
        </span>
      </button>
    ` : ''}
  `;

  const figure = host.querySelector('#total-figure');
  if (figure && from !== t.activeAnnual) countUp(figure, from, t.activeAnnual);
  lastAnnual = t.activeAnnual;
}

export function resetTotalMemory() {
  lastAnnual = null;
}

function countUp(el, from, to, duration = 620) {
  if (reducedMotion.matches) {
    el.textContent = formatRupeesPlain(to);
    return;
  }
  const start = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = formatRupeesPlain(from + (to - from) * eased);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ── Where it goes ──────────────────────────────────────────────────────────

/** Yearly spend per category, largest first, ignoring cancelled. */
export function categoryTotals(subscriptions) {
  const buckets = new Map();

  for (const sub of subscriptions) {
    if (sub.status !== 'active') continue;
    const id = sub.category ?? getService(sub.serviceId)?.category ?? 'other';
    const bucket = buckets.get(id) ?? { id, yearly: 0, count: 0 };
    bucket.yearly += annualMinor(sub);
    bucket.count += 1;
    buckets.set(id, bucket);
  }

  const rows = [...buckets.values()].sort((a, b) => b.yearly - a.yearly);
  const total = rows.reduce((sum, row) => sum + row.yearly, 0);

  return rows.map((row) => ({
    ...row,
    category: getCategory(row.id),
    share: total > 0 ? row.yearly / total : 0,
  }));
}

export function renderBreakdown(host, subscriptions, activeFilter) {
  const rows = categoryTotals(subscriptions);

  if (rows.length === 0) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }
  host.hidden = false;

  const priced = rows.filter((row) => row.share > 0);

  host.innerHTML = `
    <div class="section__head" style="--i:2">
      <h2 class="label">Where it goes</h2>
      <span class="section__count">${rows.length} ${rows.length === 1 ? 'CATEGORY' : 'CATEGORIES'}</span>
    </div>

    ${priced.length ? `
      <div class="ribbon" role="img"
           aria-label="${esc(priced.map((r) => `${r.category.label} ${Math.round(r.share * 100)}%`).join(', '))}">
        ${priced.map((row) => `<span style="flex:${row.share};background:${row.category.colour}"></span>`).join('')}
      </div>
    ` : ''}

    <ul class="cats">
      ${rows.map((row) => `
        <li>
          <button class="cat${activeFilter === row.id ? ' cat--on' : ''}"
                  data-action="filter-category" data-category="${esc(row.id)}"
                  aria-pressed="${activeFilter === row.id}">
            <span class="cat__swatch" style="background:${row.category.colour}" aria-hidden="true"></span>
            <span class="cat__name">${esc(row.category.label)}</span>
            <span class="cat__count mono">${row.count}</span>
            <span class="cat__share mono">${Math.round(row.share * 100)}%</span>
            <span class="cat__sum figure">${esc(formatINRWhole(row.yearly))}</span>
          </button>
        </li>
      `).join('')}
    </ul>
    ${activeFilter ? `<p class="caveat">Showing only ${esc(getCategory(activeFilter).label)} below. Tap it again to see everything.</p>` : ''}
  `;
}

// ── Recommendations ────────────────────────────────────────────────────────

const KIND_LABEL = {
  'trial-ending': 'Act before it charges',
  'annual-switch': 'Cheaper the other way',
  'category-overlap': 'Paying twice over',
  'cheaper-alternative': 'Costs less elsewhere',
  'preference-gap': 'You said you liked this',
};

function recoCard(card, index) {
  const marks = card.serviceIds
    .map((id) => getService(id))
    .filter(Boolean)
    .slice(0, 3)
    .map((service) => glyph(service, service.name, 'glyph--sm'))
    .join('');

  return `
    <li class="reco" style="--accent:${card.accent};--i:${index}">
      <button class="reco__body" data-action="open-reco" data-reco="${esc(card.id)}">
        <span class="reco__kind label">${esc(KIND_LABEL[card.kind] ?? 'Worth a look')}</span>
        <span class="reco__marks">${marks}</span>
        <span class="reco__title">${esc(card.title)}</span>
        ${card.punch ? `
          <span class="reco__punch figure">${esc(card.punch)}</span>
          <span class="reco__punch-label mono">${esc(card.punchLabel)}</span>
        ` : ''}
        <span class="reco__summary">${esc(card.summary)}</span>
        <span class="reco__more label">Show me →</span>
      </button>
    </li>
  `;
}

export function renderRecommendations(host, cards, saving) {
  if (cards.length === 0) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }
  host.hidden = false;

  host.innerHTML = `
    <div class="section__head" style="--i:3">
      <h2 class="label">Your recommendations</h2>
      <span class="section__count">${saving > 0 ? `${esc(formatINR(saving))} FINDABLE` : `${cards.length} TO REVIEW`}</span>
    </div>
    <ul class="carousel">${cards.map(recoCard).join('')}</ul>
    <p class="caveat">
      Every rupee here is the gap between two verified prices — never an estimate.
      Swipe for more.
    </p>
  `;
}

export function renderRecoSheet(dialog, card, sub) {
  const marks = card.serviceIds
    .map((id) => getService(id))
    .filter(Boolean)
    .map((service) => glyph(service, service.name))
    .join('');

  dialog.innerHTML = `
    <div class="sheet__inner" style="--accent:${card.accent}">
      <div class="sheet__head">
        <span class="reco__marks">${marks}</span>
        <h2 class="sheet__title">${esc(card.title)}</h2>
        <button type="button" class="btn btn--small" data-action="close-reco" aria-label="Close">Done</button>
      </div>

      ${card.punch ? `
        <div class="punchbox">
          <span class="punchbox__figure figure">${esc(card.punch)}</span>
          <span class="punchbox__label label">${esc(card.punchLabel)}</span>
        </div>
      ` : ''}

      <ul class="detail">
        ${card.detail.map((line) => `<li>${esc(line)}</li>`).join('')}
      </ul>

      <div class="btn-row">
        ${sub ? `<button type="button" class="btn btn--primary" data-action="edit-from-reco" data-id="${esc(sub.id)}">Open ${esc(sub.name)}</button>` : ''}
        ${card.kind === 'preference-gap' || card.kind === 'cheaper-alternative'
          ? `<button type="button" class="btn" data-action="browse-category" data-category="${esc(card.serviceIds[0] ? getService(card.serviceIds[0])?.category ?? '' : '')}">Browse these</button>`
          : ''}
      </div>
    </div>
  `;
}

// ── Empty state — the most important screen in the product ────────────────

export function renderIntro(host) {
  host.innerHTML = `
    <div class="intro stagger" style="--i:1">
      <h2 class="intro__head">Know what<br>renews <em>before</em><br>it renews.</h2>
      <p class="intro__line">
        Tap what you pay for. You get a real yearly number, where it goes, and a
        calendar reminder a day before each charge.
      </p>
    </div>
  `;
}

// ── Subscription rows ──────────────────────────────────────────────────────

function renderRow(sub) {
  const days = daysUntil(sub.nextRenewal);
  const soon = sub.status === 'active' && days <= 7;
  const far = sub.status === 'active' && days > 30;
  const dim = sub.status !== 'active';

  const countClass = soon ? ' count--soon' : far ? ' count--far' : '';
  const amount = sub.amountMinor > 0
    ? `<span class="row__amount figure">${esc(formatINR(sub.amountMinor))}</span>`
    : `<span class="row__amount row__amount--unset label">Set price</span>`;

  const flags = [];
  if (sub.isTrial) flags.push('<span class="badge">Trial</span>');
  if (sub.status === 'paused') flags.push('<span class="badge badge--paused">Paused</span>');
  if (sub.status === 'cancelled') flags.push('<span class="badge badge--cancelled">Cancelled</span>');

  const dateLine = sub.isTrial && sub.trialEndsOn
    ? `Trial ends ${formatDate(sub.trialEndsOn)}`
    : `${relative(sub.nextRenewal)} · ${formatDate(sub.nextRenewal)}`;

  return `
    <li>
      <button class="row${soon ? ' row--soon' : ''}${dim ? ' row--dim' : ''}"
              data-action="edit" data-id="${esc(sub.id)}"
              aria-label="Edit ${esc(sub.name)}">
        ${glyphFor(sub)}
        <span>
          <span class="row__name">${esc(sub.name)}</span>
          <span class="row__meta mono">${esc(cycleLabel(sub.cycle, sub.customCycleDays))} · ${esc(dateLine)}</span>
          ${flags.length ? `<span class="row__meta">${flags.join('')}</span>` : ''}
        </span>
        <span class="row__right">
          ${amount}
          <span class="count${countClass}">${esc(countdown(sub.isTrial && sub.trialEndsOn ? sub.trialEndsOn : sub.nextRenewal))}</span>
        </span>
      </button>
    </li>
  `;
}

export function renderRenewals(host, subscriptions, activeFilter) {
  if (subscriptions.length === 0) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }
  host.hidden = false;

  const shown = activeFilter
    ? subscriptions.filter((sub) => (sub.category ?? getService(sub.serviceId)?.category ?? 'other') === activeFilter)
    : subscriptions;

  const soonCount = shown.filter(
    (sub) => sub.status === 'active' && daysUntil(sub.nextRenewal) <= 7,
  ).length;

  host.innerHTML = `
    <div class="section__head" style="--i:4">
      <h2 class="label">Next to renew</h2>
      <span class="section__count">${soonCount ? `${soonCount} WITHIN 7 DAYS` : `${shown.length} TRACKED`}</span>
    </div>
    ${shown.length
      ? `<ul class="rows stagger" style="--i:5">${shown.map(renderRow).join('')}</ul>`
      : '<p class="caveat">Nothing in this category. Tap it again above to see everything.</p>'}
  `;
}

// ── Service library ────────────────────────────────────────────────────────

function renderChip(service, index) {
  const price = service.defaultAmountMinor > 0
    ? `${formatINR(service.defaultAmountMinor)} ${cycleLabel(service.defaultCycle)}`
    : 'set your price';

  return `
    <button class="chip" data-action="add-service" data-service="${esc(service.id)}" style="--i:${index}"
            aria-label="Add ${esc(service.name)}">
      ${glyph(service, service.name, 'glyph--chip')}
      <span class="chip__text">
        <span class="chip__name">${esc(service.name)}</span>
        <span class="chip__price mono">${esc(price)}</span>
      </span>
    </button>
  `;
}

/**
 * The library shell — heading, search, category tabs, and an empty grid.
 *
 * Kept separate from renderGrid so that typing never re-renders the search field
 * and takes the caret with it.
 */
export function renderLibrary(host, { query, tab, isEmpty }) {
  host.innerHTML = `
    <div class="section__head" style="--i:6">
      <h2 class="label">${isEmpty ? 'Tap what you pay for' : 'Add another'}</h2>
      <span class="section__count">${SERVICES.length} SERVICES</span>
    </div>
    <input class="search" type="search" id="service-search" value="${esc(query)}"
           placeholder="Search, or type any name" aria-label="Search services"
           autocomplete="off" enterkeyhint="done">
    <div class="tabs" role="tablist" id="category-tabs">
      ${CATEGORIES.filter((category) => servicesInCategory(category.id).length > 0).map((category) => `
        <button class="tab${tab === category.id ? ' tab--on' : ''}" role="tab"
                aria-selected="${tab === category.id}"
                data-action="set-tab" data-category="${esc(category.id)}">
          <span class="tab__dot" style="background:${category.colour}" aria-hidden="true"></span>
          ${esc(category.label)}
        </button>
      `).join('')}
    </div>
    <div class="grid" id="service-grid"></div>
    <div id="grid-note"></div>
    ${isEmpty ? `
      <div class="btn-row" style="margin-top:var(--sp-4)">
        <button class="btn btn--ghost" data-action="sample">Try with sample data</button>
      </div>
    ` : ''}
  `;
}

/**
 * The name a typed query would create as a custom entry, or null.
 *
 * Only offered when nothing in the library matches. Showing "Add spot" beside
 * the Spotify chip puts a highlighted decoy directly in the path of someone
 * typing toward Spotify.
 */
export function customCandidate(query) {
  const trimmed = query.trim();
  if (!trimmed) return null;
  return searchServices(trimmed).length === 0 ? trimmed : null;
}

export function renderGrid(gridHost, noteHost, { query, tab }) {
  const searching = query.trim().length > 0;

  // Searching looks across the whole library — a tab is a browsing aid, not a
  // filter someone should have to clear to find what they typed.
  const matches = searching ? searchServices(query) : servicesInCategory(tab);
  const custom = customCandidate(query);

  const customChip = custom ? `
    <button class="chip chip--custom" data-action="add-custom" style="--i:0"
            aria-label="Add ${esc(custom)} as a custom subscription">
      <span class="glyph glyph--chip" aria-hidden="true">+</span>
      <span class="chip__text">
        <span class="chip__name">Add “${esc(custom)}”</span>
        <span class="chip__price mono">custom entry</span>
      </span>
    </button>
  ` : '';

  gridHost.innerHTML = customChip + matches.map(renderChip).join('');

  noteHost.innerHTML = searching && matches.length > 0
    ? `<p class="caveat">${matches.length} match${matches.length === 1 ? '' : 'es'} across every category. Clear the search to browse by category again.</p>`
    : (matches.length === 0 && !custom
        ? '<p class="caveat">Nothing matches. Clear the search to see everything.</p>'
        : '');
}

// ── Export / data ──────────────────────────────────────────────────────────

export function renderData(host, subscriptions) {
  if (subscriptions.length === 0) {
    host.innerHTML = '';
    host.hidden = true;
    return;
  }
  host.hidden = false;

  const active = subscriptions.filter((sub) => sub.status === 'active').length;

  host.innerHTML = `
    <div class="section__head" style="--i:7">
      <h2 class="label">Reminders &amp; data</h2>
      <span class="section__count">${active} ACTIVE</span>
    </div>

    <button class="btn btn--primary btn--block" data-action="ics-all" ${active ? '' : 'disabled'}>
      Add all ${active} to calendar
    </button>
    <p class="caveat">
      Downloads a <code>.ics</code> file your calendar app imports. Each renewal gets an alarm
      the day before; trials get two days. A downloaded file is a snapshot — if you edit a
      subscription, export again.
    </p>

    <div class="btn-row" style="margin-top:var(--sp-4)">
      <button class="btn" data-action="export-json">Export JSON</button>
      <button class="btn" data-action="export-csv">Export CSV</button>
    </div>
    <div class="btn-row" style="margin-top:var(--sp-2)">
      <button class="btn btn--ghost" data-action="import-json">Import JSON</button>
      <button class="btn btn--ghost" data-action="clear">Clear everything</button>
    </div>
    <p class="caveat">
      Everything lives in this browser only — no account, no server.
      Clearing your browser data deletes it. Export is how you keep it.
    </p>
  `;
}

export function renderStorageBanner(host, blocked) {
  host.innerHTML = blocked
    ? `<div class="banner" role="alert">
         This browser is blocking local storage, so nothing here will survive a reload.
         Export before you close the tab.
       </div>`
    : '';
}

// ── Profile ────────────────────────────────────────────────────────────────

export function renderAvatarButton(host, profile) {
  const face = profile.avatar
    ? `<img class="avatar__img" src="${esc(profile.avatar)}" alt="">`
    : `<span class="avatar__initials">${esc(initials(profile.name) || '☰')}</span>`;

  host.innerHTML = `
    <button class="avatar" data-action="open-profile"
            aria-label="${profile.name ? `Profile — ${esc(profile.name)}` : 'Profile and preferences'}">
      ${face}
    </button>
  `;
}

export function renderProfile(dialog, profile) {
  const face = profile.avatar
    ? `<img class="avatar__img" src="${esc(profile.avatar)}" alt="">`
    : `<span class="avatar__initials">${esc(initials(profile.name) || '?')}</span>`;

  dialog.innerHTML = `
    <div class="sheet__inner">
      <div class="sheet__head">
        <h2 class="sheet__title">You</h2>
        <button type="button" class="btn btn--small" data-action="close-profile" aria-label="Close">Done</button>
      </div>

      <div class="profile__id">
        <span class="avatar avatar--lg">${face}</span>
        <div class="profile__id-actions">
          <button type="button" class="btn btn--small" data-action="pick-avatar">
            ${profile.avatar ? 'Change picture' : 'Add picture'}
          </button>
          ${profile.avatar ? '<button type="button" class="btn btn--small btn--ghost" data-action="drop-avatar">Remove</button>' : ''}
        </div>
      </div>

      <div class="field">
        <label class="label" for="p-name">Your name</label>
        <input class="field__control" id="p-name" data-profile-field="name" type="text"
               value="${esc(profile.name)}" placeholder="What should we call you?"
               maxlength="60" autocomplete="name">
      </div>

      <div class="field">
        <span class="label" id="likes-label">What you're into</span>
        <p class="caveat" style="margin-bottom:var(--sp-3)">
          Used to spot gaps — a category you care about with nothing tracked in it.
          It changes what appears under Your recommendations, nothing else.
        </p>
        <div class="likes" role="group" aria-labelledby="likes-label">
          ${CATEGORIES.filter((category) => servicesInCategory(category.id).length > 0).map((category) => {
            const on = profile.likes.includes(category.id);
            return `
              <button type="button" class="like${on ? ' like--on' : ''}"
                      data-action="toggle-like" data-category="${esc(category.id)}"
                      aria-pressed="${on}">
                <span class="like__dot" style="background:${category.colour}" aria-hidden="true"></span>
                ${esc(category.label)}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <p class="caveat">
        This is not an account. There is no sign-up, no password and no server — your
        name and picture are stored in this browser alongside your subscriptions, and
        go into the same export. Clearing everything keeps them; clearing your browser
        data removes them.
      </p>
    </div>
  `;
}

// ── Editor sheet ───────────────────────────────────────────────────────────

const CYCLE_OPTIONS = [
  ['monthly', 'Monthly'],
  ['quarterly', 'Quarterly'],
  ['annual', 'Yearly'],
  ['weekly', 'Weekly'],
  ['custom', 'Custom'],
];

const STATUS_OPTIONS = [
  ['active', 'Active'],
  ['paused', 'Paused'],
  ['cancelled', 'Cancelled'],
];

function options(list, selected) {
  return list
    .map(([value, label]) => `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(label)}</option>`)
    .join('');
}

export function renderEditor(dialog, sub) {
  const service = getService(sub.serviceId);
  const isCustomCycle = sub.cycle === 'custom';
  const categoryOptions = [['', '—'], ...CATEGORIES.map((c) => [c.id, c.label])];

  dialog.innerHTML = `
    <form method="dialog" class="sheet__inner" id="editor-form">
      <div class="sheet__head">
        ${glyphFor(sub)}
        <h2 class="sheet__title">${esc(sub.name)}</h2>
        <button type="button" class="btn btn--small" data-action="close-editor" aria-label="Close">Done</button>
      </div>

      <div class="field">
        <label class="label" for="f-name">Name</label>
        <input class="field__control" id="f-name" data-field="name" type="text"
               value="${esc(sub.name)}" autocomplete="off">
      </div>

      <div class="field-pair">
        <div class="field">
          <label class="label" for="f-amount">Amount (₹)</label>
          <input class="field__control" id="f-amount" data-field="amountMinor" type="text"
                 inputmode="decimal" value="${esc(minorToInput(sub.amountMinor))}"
                 placeholder="0" autocomplete="off">
        </div>
        <div class="field">
          <label class="label" for="f-cycle">Billed</label>
          <select class="field__control" id="f-cycle" data-field="cycle">${options(CYCLE_OPTIONS, sub.cycle)}</select>
        </div>
      </div>

      <div class="field" id="custom-days-field"${isCustomCycle ? '' : ' hidden'}>
        <label class="label" for="f-days">Every how many days?</label>
        <input class="field__control" id="f-days" data-field="customCycleDays" type="number"
               min="1" max="3650" value="${esc(sub.customCycleDays ?? 30)}">
      </div>

      <div class="field">
        <label class="label" for="f-next">Next renewal</label>
        <input class="field__control" id="f-next" data-field="nextRenewal" type="date"
               value="${esc(sub.nextRenewal)}" min="1970-01-01" max="2099-12-31">
      </div>

      <div class="field">
        <label class="switch">
          <input type="checkbox" data-field="isTrial"${sub.isTrial ? ' checked' : ''}>
          <span class="label">This is a free trial</span>
        </label>
      </div>

      <div class="field" id="trial-field"${sub.isTrial ? '' : ' hidden'}>
        <label class="label" for="f-trial">Trial ends on</label>
        <input class="field__control" id="f-trial" data-field="trialEndsOn" type="date"
               value="${esc(sub.trialEndsOn ?? sub.nextRenewal)}" min="1970-01-01" max="2099-12-31">
        <p class="caveat">Trials get a two-day warning instead of one — cancelling takes longer than deciding.</p>
      </div>

      <div class="field-pair">
        <div class="field">
          <label class="label" for="f-status">Status</label>
          <select class="field__control" id="f-status" data-field="status">${options(STATUS_OPTIONS, sub.status)}</select>
        </div>
        <div class="field">
          <label class="label" for="f-category">Category</label>
          <select class="field__control" id="f-category" data-field="category">${options(categoryOptions, sub.category ?? '')}</select>
        </div>
      </div>

      <div class="field">
        <label class="label" for="f-note">Note</label>
        <input class="field__control" id="f-note" data-field="note" type="text"
               value="${esc(sub.note ?? '')}" placeholder="Shared with…, cancel after…" autocomplete="off">
      </div>

      ${service?.cancelPath ? `
        <div class="cancel-path">
          <div class="cancel-path__label">How to cancel ${esc(service.name)}</div>
          <div class="cancel-path__steps">${esc(service.cancelPath)}</div>
        </div>
      ` : ''}

      <div class="btn-row">
        <button type="button" class="btn btn--primary" data-action="ics-one" data-id="${esc(sub.id)}">
          Add this to calendar
        </button>
      </div>
      <div class="btn-row" style="margin-top:var(--sp-2)">
        <button type="button" class="btn btn--danger" data-action="delete" data-id="${esc(sub.id)}">Delete</button>
      </div>

      <p class="caveat" style="margin-top:var(--sp-4)">
        Costs ${esc(formatINRWhole(annualMinor(sub)))} a year at this price and cycle.
      </p>
    </form>
  `;
}

// ── Toast ──────────────────────────────────────────────────────────────────

let toastTimer = null;

export function toast(host, message) {
  host.textContent = message;
  host.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { host.hidden = true; }, 4200);
}
