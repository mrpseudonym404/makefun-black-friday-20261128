// Deal finder wiring: hash routes, search, filters and sorting.
// Routes:
//   #/                          the list (optional ?q=&cat=&store=&min=&sort=)
//   #/deal/<id>                 one deal
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { listPage, dealPage, missingPage, rows, pctOff, saveAmt } from './views.js';

const app = document.getElementById('app');

const state = { q: '', cat: 'All', store: 'All stores', min: 0, sort: 'best' };

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

// Best deals first: new lows, then strong deals, then routine sales, then
// inflated list prices — inside each group, biggest % off wins.
const SIGNAL_RANK = { 'new-low': 0, strong: 1, routine: 2, inflated: 3 };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.cat !== 'All' && d.category !== state.cat) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (pctOff(d) < state.min) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === 'best') {
    shown = [...shown].sort(
      (a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] || pctOff(b) - pctOff(a),
    );
  } else if (state.sort === 'pct') shown = [...shown].sort((a, b) => pctOff(b) - pctOff(a));
  else if (state.sort === 'save') shown = [...shown].sort((a, b) => saveAmt(b) - saveAmt(a));
  else if (state.sort === 'price') shown = [...shown].sort((a, b) => a.price - b.price);
  else shown = [...shown].sort((a, b) => a.title.localeCompare(b.title));
  return shown;
}

function refreshList() {
  const shown = applyFilters();
  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  if (grid) grid.innerHTML = rows(shown);
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  document.querySelectorAll('#chips .chip').forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.dataset.cat === state.cat));
  });
}

function readHashParams() {
  const [path, query] = location.hash.slice(1).split('?');
  const params = new URLSearchParams(query || '');
  state.q = params.get('q') || '';
  state.cat = params.get('cat') || 'All';
  state.store = params.get('store') || 'All stores';
  state.min = Number(params.get('min') || 0);
  state.sort = params.get('sort') || 'best';
  return path || '/';
}

function render() {
  window.__shotReady = false;
  const path = readHashParams();
  const match = path.match(/^\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Deal not found'} | Black Friday Deal Finder`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = 'Black Friday Deal Finder — real deals, checked live';
    app.innerHTML = listPage(deals, state, applyFilters(), categories, stores);
    const search = document.getElementById('q');
    search.addEventListener('input', () => {
      state.q = search.value;
      refreshList();
    });
    document.getElementById('store').addEventListener('change', (e) => {
      state.store = e.target.value;
      refreshList();
    });
    document.getElementById('min').addEventListener('change', (e) => {
      state.min = Number(e.target.value);
      refreshList();
    });
    document.getElementById('sort').addEventListener('change', (e) => {
      state.sort = e.target.value;
      refreshList();
    });
    document.getElementById('chips').addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      state.cat = chip.dataset.cat;
      refreshList();
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
