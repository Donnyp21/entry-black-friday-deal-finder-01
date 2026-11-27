// Bargain Verdict — rendering.
// One job: turn deals into HTML. No state lives here; main.js owns the
// filters and calls these with the deals to show.

import { discountPct, savedAmount, verdictInfo, boardStats, sameProduct, cheapestOf } from "./verdict.js";
import { CHECKED_LABEL } from "./deals.js";

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(deal, allDeals) {
  const pct = discountPct(deal);
  const v = verdictInfo(deal);
  const others = sameProduct(deal, allDeals);
  const cheapest = cheapestOf(deal.product, allDeals);
  const isCheapest = cheapest && cheapest.id === deal.id && others.length > 0;
  return `
  <article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="verdict verdict-${esc(deal.verdict)}">${esc(v.label)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.product)}</a></h3>
    <p class="store">${esc(deal.store)} · ${esc(deal.category)}</p>
    <p class="prices"><span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="save">save ${money(savedAmount(deal))}</span></p>
    <p class="signal">${esc(v.blurb)} — ${esc(deal.note)}</p>
    ${isCheapest ? `<p class="cheapest">★ Cheapest of ${others.length + 1} stores listing it</p>` : ""}
    <p class="checked">Checked ${esc(CHECKED_LABEL)} · ${esc(deal.source)}</p>
    <p class="actions"><a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">See it at ${esc(deal.store)} ↗</a>
    <a class="btn ghost" href="#/deal/${esc(deal.id)}">Why it's a deal</a></p>
  </article>`;
}

export function dealGrid(deals, allDeals) {
  if (deals.length === 0) {
    return `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return `<div class="grid">${deals.map((d) => dealCard(d, allDeals)).join("")}</div>`;
}

export function statsBar(deals) {
  const s = boardStats(deals);
  return `
  <div class="stats">
    <div><strong>${s.total}</strong><span>verified deals</span></div>
    <div><strong>${s.newLows}</strong><span>new lows</span></div>
    <div><strong>${s.avgPct}%</strong><span>average discount</span></div>
    <div><strong>$${s.totalSaved.toLocaleString("en-US")}</strong><span>total savings on the board</span></div>
  </div>`;
}

export function dealDetail(deal, allDeals) {
  const pct = discountPct(deal);
  const v = verdictInfo(deal);
  const others = sameProduct(deal, allDeals);
  const compare = others.length
    ? `<section class="compare"><h2>Same product, other stores</h2>
       <table><thead><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr></thead><tbody>
       ${[deal, ...others]
         .sort((a, b) => a.price - b.price)
         .map(
           (d, i) => `<tr${i === 0 ? ' class="best-row"' : ""}><td>${esc(d.store)}${i === 0 ? " ★ cheapest" : ""}</td><td>${money(d.price)}</td><td>−${discountPct(d)}%</td><td><a href="${esc(d.url)}" target="_blank" rel="noopener">See it ↗</a></td></tr>`,
         )
         .join("")}
       </tbody></table></section>`
    : "";
  return `
  <article class="detail">
    <p class="back"><a href="#/">← All deals</a></p>
    <div class="detail-top">
      <span class="verdict verdict-${esc(deal.verdict)}">${esc(v.label)}</span>
      <span class="pct big">−${pct}%</span>
    </div>
    <h2>${esc(deal.product)}</h2>
    <p class="store">${esc(deal.store)} · ${esc(deal.category)}</p>
    <p class="prices big"><span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="save">you save ${money(savedAmount(deal))} (${pct}% off)</span></p>
    <section class="verdict-box">
      <h2>Is it really a deal?</h2>
      <p><strong>${esc(v.label)} — ${esc(v.blurb)}.</strong></p>
      <p>${esc(deal.note)}</p>
      <p>The discount is computed from the two prices above: ${money(deal.was)} − ${money(deal.price)} = ${money(savedAmount(deal))} saved, ${pct}% off.</p>
    </section>
    <section class="proof">
      <h2>How this price was checked</h2>
      <p>Checked <strong>${esc(CHECKED_LABEL)}</strong> in: ${esc(deal.source)}.
      The price was read at the store named above (or in a deals source naming
      that store) on Black Friday, 27 November 2026. Prices can move — open the
      store link to confirm the live price before you buy.</p>
    </section>
    ${compare}
    <p class="actions"><a class="btn big" href="${esc(deal.url)}" target="_blank" rel="noopener">Buy it at ${esc(deal.store)} — ${money(deal.price)} ↗</a></p>
  </article>`;
}

export function notFound(id) {
  return `<p class="empty">No deal with that id (${esc(id)}) on this board. <a href="#/">Back to all deals</a>.</p>`;
}
