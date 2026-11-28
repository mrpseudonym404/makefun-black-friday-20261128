// HTML builders for the deal finder. Every value from the data is escaped
// before it goes into the page. Prices are whole US dollars.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) => `$${Number(n).toLocaleString('en-US')}`;
export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saveAmt = (d) => d.was - d.price;

const wib = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jakarta',
});
const utc = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC',
});

export function checkedLine(d) {
  return `Checked ${wib.format(new Date(d.checked))} WIB (${utc.format(new Date(d.checked))} UTC) · Source: ${escape(d.source)}`;
}

const SIGNAL = {
  'new-low': (d) => ['new-low', `★ NEW LOW — ${d.evidence}`],
  strong: (d) => ['strong', `● STRONG DEAL — ${d.evidence}`],
  routine: (d) => ['routine', `○ ROUTINE SALE — ${d.evidence}`],
  inflated: (d) => ['inflated', `⚠ CHECK THE WAS-PRICE — ${d.evidence}`],
};

export function signalHtml(d) {
  const [cls, text] = (SIGNAL[d.signal] || SIGNAL.routine)(d);
  return `<p class="signal ${cls}">${escape(text)}</p>`;
}

export function card(d) {
  return `<li class="card">
  <div class="meta"><span class="store-badge">${escape(d.store)}</span><span>${escape(d.category)}</span></div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">${pctOff(d)}% off</span></div>
  <div class="save">You save ${usd(saveAmt(d))}</div>
  ${signalHtml(d)}
  <div class="foot"><span class="checked">${checkedLine(d)}</span><a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} →</a></div>
</li>`;
}

export function rows(shown) {
  if (shown.length === 0) {
    return '<li class="empty">No deal matches. Try clearing the search or a filter.</li>';
  }
  return shown.map(card).join('');
}

export function listPage(deals, state, shown, cats, stores) {
  const chips = ['All', ...cats]
    .map(
      (c) =>
        `<button class="chip" data-cat="${escape(c)}" aria-pressed="${state.cat === c}">${escape(c)}</button>`,
    )
    .join('');
  const storeOpts = ['All stores', ...stores]
    .map(
      (s) =>
        `<option value="${escape(s)}" ${state.store === s ? 'selected' : ''}>${escape(s)}</option>`,
    )
    .join('');
  const minOpts = [0, 30, 40, 50, 60]
    .map(
      (m) =>
        `<option value="${m}" ${state.min === m ? 'selected' : ''}>${m === 0 ? 'Any discount' : m + '% off or more'}</option>`,
    )
    .join('');
  const sortOpts = [
    ['best', 'Best deals'],
    ['pct', 'Biggest % off'],
    ['save', 'Biggest $ saved'],
    ['price', 'Lowest price'],
    ['az', 'A to Z'],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}" ${state.sort === v ? 'selected' : ''}>${label}</option>`,
    )
    .join('');
  const totalStores = new Set(deals.map((d) => d.store)).size;
  return `<section>
  <div class="stats">
    <span class="stat"><b>${deals.length}</b> verified deals</span>
    <span class="stat"><b>${totalStores}</b> stores</span>
    <span class="stat">Prices checked <b>28 Nov 2026</b></span>
  </div>
  <div class="controls">
    <input type="search" id="q" placeholder="Search deals, stores, categories…" value="${escape(state.q)}" aria-label="Search deals">
    <select id="store" aria-label="Filter by store">${storeOpts}</select>
    <select id="min" aria-label="Filter by discount">${minOpts}</select>
    <select id="sort" aria-label="Sort deals">${sortOpts}</select>
  </div>
  <div class="chips" id="chips">${chips}</div>
  <p class="count" id="count">Showing ${shown.length} of ${deals.length} deals</p>
  <ul class="deals" id="grid">${rows(shown)}</ul>
</section>`;
}

export function dealPage(d) {
  return `<article class="detail">
  <p><a href="#/">&larr; All deals</a></p>
  <div class="meta"><span class="store-badge">${escape(d.store)}</span><span>${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was"><s>${usd(d.was)}</s></span><span class="off">${pctOff(d)}% off</span></div>
  <div class="save">You save ${usd(saveAmt(d))}</div>
  ${signalHtml(d)}
  <p class="note">${escape(d.note)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pctOff(d)}% off — save ${usd(saveAmt(d))}</dd>
    <dt>Checked</dt><dd>${checkedLine(d)}</dd>
  </dl>
  <p><a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">Find it at ${escape(d.store)} →</a></p>
  <p><a class="back" href="#/">&larr; Back to all deals</a></p>
</article>`;
}

export function missingPage() {
  return `<section><h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p></section>`;
}
