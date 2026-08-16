// Boot and wiring.
//
// One delegated click listener on the document handles every button via
// data-action. Adding a control means adding a case here, not another listener.

import * as store from './state.js';
import * as ui from './ui.js';
import { buildRecommendations, totalSaving } from './recommend.js';
import { readAvatar } from './profile.js';
import { getService } from './services.js';
import { buildCalendar, calendarCandidates, calendarFilename } from './ics.js';
import { exportJSON, exportCSV, parseJSON, readFile, download } from './transfer.js';
import { inputToMinor } from './money.js';

const el = {
  banner: document.getElementById('storage-banner'),
  nav: document.getElementById('nav-actions'),
  hero: document.getElementById('hero'),
  breakdown: document.getElementById('breakdown'),
  recos: document.getElementById('recos'),
  renewals: document.getElementById('renewals'),
  library: document.getElementById('library'),
  data: document.getElementById('data'),
  editor: document.getElementById('editor'),
  reco: document.getElementById('reco'),
  profile: document.getElementById('profile'),
  toast: document.getElementById('toast'),
  importInput: document.getElementById('import-file'),
  avatarInput: document.getElementById('avatar-file'),
};

let searchQuery = '';
let libraryTab = 'streaming';   // Entertainment opens by default
let categoryFilter = null;      // set by tapping a row under "Where it goes"
let editingId = null;
let wasEmpty = null;
let cards = [];

// ── Render ─────────────────────────────────────────────────────────────────

function render() {
  const subs = store.sortedSubscriptions();
  const profile = store.getProfile();
  const isEmpty = subs.length === 0;

  ui.renderStorageBanner(el.banner, store.isStorageBlocked());
  ui.renderAvatarButton(el.nav, profile);

  if (isEmpty) {
    ui.renderIntro(el.hero);
    categoryFilter = null;
  } else {
    ui.renderSpend(el.hero, subs);
  }

  ui.renderBreakdown(el.breakdown, subs, categoryFilter);

  cards = buildRecommendations(subs, profile);
  ui.renderRecommendations(el.recos, cards, totalSaving(cards));

  ui.renderRenewals(el.renewals, subs, categoryFilter);
  ui.renderData(el.data, subs);

  // The library only redraws when the heading would actually change, so typing
  // in the search field never costs the caret.
  if (wasEmpty !== isEmpty) {
    ui.renderLibrary(el.library, { query: searchQuery, tab: libraryTab, isEmpty });
    renderGrid();
    wasEmpty = isEmpty;
  }
}

function renderGrid() {
  const grid = document.getElementById('service-grid');
  const note = document.getElementById('grid-note');
  if (grid && note) ui.renderGrid(grid, note, { query: searchQuery, tab: libraryTab });
}

function renderTabs() {
  for (const tab of document.querySelectorAll('#category-tabs .tab')) {
    const on = tab.dataset.category === libraryTab;
    tab.classList.toggle('tab--on', on);
    tab.setAttribute('aria-selected', String(on));
  }
}

function fullReset() {
  ui.resetTotalMemory();
  wasEmpty = null;
  categoryFilter = null;
}

// ── Adding ─────────────────────────────────────────────────────────────────

function addService(serviceId) {
  const sub = store.addFromService(serviceId);
  if (!sub) return;
  render();

  // Everything about the tap is complete already — SPEC.md §F2, one tap, no
  // modal. The editor only opens when the library had no verified price, so the
  // one thing the user must supply is in front of them.
  if (sub.amountMinor === 0) {
    openEditor(sub.id, { focus: 'f-amount' });
    ui.toast(el.toast, `${sub.name} added. Set the price you pay.`);
  } else {
    ui.toast(el.toast, `${sub.name} added — tap it to change the price or date.`);
  }
}

function addCustom(name) {
  const sub = store.addCustom(name);
  if (!sub) return;
  searchQuery = '';
  const search = document.getElementById('service-search');
  if (search) search.value = '';
  render();
  renderGrid();
  openEditor(sub.id, { focus: 'f-amount' });
}

// ── Editor ─────────────────────────────────────────────────────────────────

function openEditor(id, { focus } = {}) {
  const sub = store.getSubscription(id);
  if (!sub) return;
  editingId = id;
  ui.renderEditor(el.editor, sub);
  if (!el.editor.open) el.editor.showModal();
  if (focus) {
    const field = document.getElementById(focus);
    if (field) {
      field.focus();
      field.select?.();
    }
  }
}

function closeEditor() {
  editingId = null;
  if (el.editor.open) el.editor.close();
}

let applyTimer = null;

function applyField(field, input) {
  const sub = store.getSubscription(editingId);
  if (!sub) return;

  const patch = {};

  switch (field) {
    case 'name': {
      const value = input.value.trim();
      if (!value) return; // an empty name would be rejected anyway — keep the old one
      patch.name = value;
      break;
    }
    case 'amountMinor':
      patch.amountMinor = inputToMinor(input.value);
      break;
    case 'customCycleDays':
      patch.customCycleDays = Number(input.value);
      break;
    case 'isTrial':
      patch.isTrial = input.checked;
      if (input.checked && !sub.trialEndsOn) patch.trialEndsOn = sub.nextRenewal;
      break;
    case 'category':
      patch.category = input.value || undefined;
      break;
    case 'note':
      patch.note = input.value.trim() || undefined;
      break;
    case 'nextRenewal':
    case 'trialEndsOn':
      if (!input.value) return; // a half-typed date clears the field; ignore it
      patch[field] = input.value;
      break;
    default:
      patch[field] = input.value;
  }

  const updated = store.updateSubscription(editingId, patch);
  if (!updated) return;

  // Fields that reveal or hide another field are toggled in place rather than
  // by re-rendering the sheet, which would steal focus mid-edit.
  if (field === 'cycle') {
    document.getElementById('custom-days-field').hidden = updated.cycle !== 'custom';
  }
  if (field === 'isTrial') {
    const trialField = document.getElementById('trial-field');
    trialField.hidden = !updated.isTrial;
    const trialInput = trialField.querySelector('[data-field="trialEndsOn"]');
    if (trialInput && !trialInput.value) trialInput.value = updated.trialEndsOn ?? updated.nextRenewal;
  }
  if (field === 'name') {
    const title = el.editor.querySelector('.sheet__title');
    if (title) title.textContent = updated.name;
  }

  render();
}

// ── Recommendations ────────────────────────────────────────────────────────

function openReco(id) {
  const card = cards.find((entry) => entry.id === id);
  if (!card) return;
  const sub = card.subId ? store.getSubscription(card.subId) : null;
  ui.renderRecoSheet(el.reco, card, sub);
  if (!el.reco.open) el.reco.showModal();
}

// ── Profile ────────────────────────────────────────────────────────────────

function openProfile() {
  ui.renderProfile(el.profile, store.getProfile());
  if (!el.profile.open) el.profile.showModal();
}

function refreshProfileSheet() {
  if (el.profile.open) ui.renderProfile(el.profile, store.getProfile());
}

async function handleAvatarFile(file) {
  try {
    const avatar = await readAvatar(file);
    store.updateProfile({ avatar });
    refreshProfileSheet();
    render();
    ui.toast(el.toast, 'Picture saved in this browser. It never leaves your device.');
  } catch (error) {
    ui.toast(el.toast, error.message ?? "That picture couldn't be used.");
  }
}

// ── Calendar ───────────────────────────────────────────────────────────────

function exportCalendar(subs, filename) {
  if (subs.length === 0) {
    ui.toast(el.toast, 'Nothing active to put on a calendar yet.');
    return;
  }
  download(filename, buildCalendar(subs), 'text/calendar');
  ui.toast(el.toast, `Downloaded ${filename}. Open it to add ${subs.length === 1 ? 'the reminder' : `${subs.length} reminders`} to your calendar.`);
}

// ── Import / clear ─────────────────────────────────────────────────────────

async function handleImportFile(file) {
  try {
    const incoming = parseJSON(await readFile(file));
    const currentCount = store.getSubscriptions().length;
    const incomingCount = incoming.subscriptions.length;

    const proceed = currentCount === 0 || confirm(
      `Replace ${currentCount} subscription${currentCount === 1 ? '' : 's'} ` +
      `with ${incomingCount} from this file?\n\nThis cannot be undone.`,
    );
    if (!proceed) return;

    store.replaceState(incoming);
    fullReset();
    render();
    ui.toast(el.toast, `Imported ${incomingCount} subscription${incomingCount === 1 ? '' : 's'}.`);
  } catch (error) {
    ui.toast(el.toast, error.message ?? "That file couldn't be imported.");
  }
}

function clearEverything() {
  const count = store.getSubscriptions().length;
  if (!confirm(`Delete all ${count} subscription${count === 1 ? '' : 's'}?\n\nExport first if you want to keep them. This cannot be undone.`)) return;
  store.clearAll();
  fullReset();
  searchQuery = '';
  render();
  ui.toast(el.toast, 'Cleared. Your profile is kept — clearing data is not signing out.');
}

// ── Events ─────────────────────────────────────────────────────────────────

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]');
  if (!trigger) return;

  const { action, id, service, category, reco } = trigger.dataset;

  switch (action) {
    case 'add-service':
      addService(service);
      break;

    case 'add-custom':
      addCustom(searchQuery);
      break;

    case 'edit':
      openEditor(id);
      break;

    case 'close-editor':
      closeEditor();
      break;

    case 'delete': {
      const sub = store.getSubscription(id);
      if (!sub) return;
      if (!confirm(`Delete ${sub.name}?`)) return;
      store.removeSubscription(id);
      closeEditor();
      render();
      ui.toast(el.toast, `${sub.name} deleted.`);
      break;
    }

    // ── Breakdown ──
    case 'filter-category':
      categoryFilter = categoryFilter === category ? null : category;
      render();
      break;

    // ── Recommendations ──
    case 'open-reco':
      openReco(reco);
      break;

    case 'close-reco':
      el.reco.close();
      break;

    case 'edit-from-reco':
      el.reco.close();
      openEditor(id);
      break;

    case 'browse-category':
      el.reco.close();
      if (category) {
        libraryTab = category;
        searchQuery = '';
        const search = document.getElementById('service-search');
        if (search) search.value = '';
        renderTabs();
        renderGrid();
        el.library.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth', block: 'start' });
      }
      break;

    // ── Library ──
    case 'set-tab':
      libraryTab = category;
      renderTabs();
      renderGrid();
      break;

    // ── Profile ──
    case 'open-profile':
      openProfile();
      break;

    case 'close-profile':
      el.profile.close();
      break;

    case 'pick-avatar':
      el.avatarInput.click();
      break;

    case 'drop-avatar':
      store.updateProfile({ avatar: null });
      refreshProfileSheet();
      render();
      break;

    case 'toggle-like':
      store.toggleLike(category);
      refreshProfileSheet();
      render();
      break;

    // ── Calendar and data ──
    case 'ics-one': {
      const sub = store.getSubscription(id);
      if (sub) exportCalendar([sub], calendarFilename(sub));
      break;
    }

    case 'ics-all':
      exportCalendar(calendarCandidates(store.getSubscriptions()), 'subs-manager-renewals.ics');
      break;

    case 'export-json':
      exportJSON(store.getState());
      ui.toast(el.toast, 'JSON exported. Import it here any time to restore everything.');
      break;

    case 'export-csv':
      exportCSV(store.getSubscriptions());
      ui.toast(el.toast, 'CSV exported. It opens in any spreadsheet.');
      break;

    case 'import-json':
      el.importInput.click();
      break;

    case 'clear':
      clearEverything();
      break;

    case 'sample':
      store.loadSample();
      fullReset();
      render();
      ui.toast(el.toast, 'Sample data loaded. Clear everything when you want the empty screen back.');
      break;
  }
});

const reducedMotionQuery = matchMedia('(prefers-reduced-motion: reduce)');

// Search — the grid redraws, the field does not.
document.addEventListener('input', (event) => {
  if (event.target.id !== 'service-search') return;
  searchQuery = event.target.value;
  renderGrid();
});

// Enter in the search field creates the custom entry, so a name that isn't in
// the library is still one gesture away.
document.addEventListener('keydown', (event) => {
  if (event.target.id !== 'service-search' || event.key !== 'Enter') return;
  event.preventDefault();
  const candidate = ui.customCandidate(searchQuery);
  if (candidate) addCustom(candidate);
});

// Editor fields apply as you type. The sheet never re-renders, so the caret stays put.
el.editor.addEventListener('input', (event) => {
  const field = event.target.dataset?.field;
  if (!field || !editingId) return;
  const input = event.target;
  clearTimeout(applyTimer);
  applyTimer = setTimeout(() => applyField(field, input), 180);
});

el.editor.addEventListener('close', () => { editingId = null; });

// The profile name applies as you type too, but the sheet is not re-rendered —
// re-rendering would take the caret out of the field mid-word.
let profileTimer = null;
el.profile.addEventListener('input', (event) => {
  if (event.target.dataset?.profileField !== 'name') return;
  const value = event.target.value;
  clearTimeout(profileTimer);
  profileTimer = setTimeout(() => {
    store.updateProfile({ name: value });
    ui.renderAvatarButton(el.nav, store.getProfile());
  }, 250);
});

el.importInput.addEventListener('change', (event) => {
  const [file] = event.target.files ?? [];
  if (file) handleImportFile(file);
  event.target.value = ''; // let the same file be picked twice
});

el.avatarInput.addEventListener('change', (event) => {
  const [file] = event.target.files ?? [];
  if (file) handleAvatarFile(file);
  event.target.value = '';
});

// ── Go ─────────────────────────────────────────────────────────────────────

store.init();
render();
