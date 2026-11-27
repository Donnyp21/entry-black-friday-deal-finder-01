// Bargain Verdict — the deal signal.
// One job: turn a deal's two prices and its stored verdict into the numbers
// and labels the site shows. Discounts are always computed here from price
// and was, so a card can never show a percentage the prices do not support.

export const VERDICTS = {
  "new-low": { label: "NEW LOW", rank: 0, blurb: "Lowest price on record" },
  strong: { label: "STRONG DEAL", rank: 1, blurb: "A deep cut, among the week's best" },
  routine: { label: "ROUTINE SALE", rank: 2, blurb: "A real discount — but a small one" },
};

// Whole-percent discount, rounded down so the site never overstates a cut.
export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.floor(((deal.was - deal.price) / deal.was) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, +(deal.was - deal.price).toFixed(2));
}

export function verdictInfo(deal) {
  return VERDICTS[deal.verdict] || VERDICTS.routine;
}

// Shopper-first ordering: new lows first, then strongest cuts, then the
// biggest dollar savings. Used as the default sort ("Best deals first").
export function bestFirst(a, b) {
  const va = verdictInfo(a).rank - verdictInfo(b).rank;
  if (va !== 0) return va;
  const pa = discountPct(b) - discountPct(a);
  if (pa !== 0) return pa;
  return savedAmount(b) - savedAmount(a);
}

export function byBiggestPct(a, b) {
  return discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a);
}

export function byBiggestSaving(a, b) {
  return savedAmount(b) - savedAmount(a) || discountPct(b) - discountPct(a);
}

export function byLowestPrice(a, b) {
  return a.price - b.price || discountPct(b) - discountPct(a);
}

export const SORTS = {
  best: { label: "Best deals first", fn: bestFirst },
  pct: { label: "Biggest % off", fn: byBiggestPct },
  saving: { label: "Biggest $ saved", fn: byBiggestSaving },
  price: { label: "Lowest price", fn: byLowestPrice },
};

// Board-wide stats for the header strip.
export function boardStats(deals) {
  const total = deals.length;
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  const avgPct =
    total === 0
      ? 0
      : Math.round(deals.reduce((s, d) => s + discountPct(d), 0) / total);
  const totalSaved = deals.reduce((s, d) => s + savedAmount(d), 0);
  return { total, newLows, avgPct, totalSaved: Math.round(totalSaved) };
}

// Same product at more than one store: the compare strip on a deal page.
export function sameProduct(deal, deals) {
  return deals.filter(
    (d) => d.product === deal.product && d.id !== deal.id,
  );
}

export function cheapestOf(product, deals) {
  const group = deals.filter((d) => d.product === product);
  if (group.length === 0) return null;
  return group.reduce((best, d) => (d.price < best.price ? d : best), group[0]);
}
