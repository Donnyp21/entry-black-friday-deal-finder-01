// Bargain Verdict — search, filter and sort.
// One job: take the board's deals and the shopper's controls and return the
// deals to show. Pure functions over the deals list; the DOM never lives here.

import { SORTS } from "./verdict.js";

export const DEFAULT_FILTERS = Object.freeze({
  query: "",
  category: "All",
  store: "All",
  minPct: 0,
  newLowsOnly: false,
  sort: "best",
});

export function normalizeQuery(query) {
  return (query || "").trim().toLowerCase();
}

function matchesQuery(deal, q) {
  if (!q) return true;
  const haystack = [deal.product, deal.store, deal.category, deal.note]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

function discountOf(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.floor(((deal.was - deal.price) / deal.was) * 100);
}

export function applyFilters(deals, filters) {
  const f = { ...DEFAULT_FILTERS, ...filters };
  const q = normalizeQuery(f.query);
  const kept = deals.filter((deal) => {
    if (!matchesQuery(deal, q)) return false;
    if (f.category !== "All" && deal.category !== f.category) return false;
    if (f.store !== "All" && deal.store !== f.store) return false;
    if (discountOf(deal) < f.minPct) return false;
    if (f.newLowsOnly && deal.verdict !== "new-low") return false;
    return true;
  });
  const sort = SORTS[f.sort] || SORTS.best;
  return [...kept].sort(sort.fn);
}

export function countByCategory(deals) {
  const counts = {};
  for (const d of deals) counts[d.category] = (counts[d.category] || 0) + 1;
  return counts;
}

export function countByStore(deals) {
  const counts = {};
  for (const d of deals) counts[d.store] = (counts[d.store] || 0) + 1;
  return counts;
}
