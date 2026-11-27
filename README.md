# Bargain Verdict

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Donnyp21/entry-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Donnyp21/entry-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Bargain Verdict is a Black Friday 2026 deal finder: 41 real deals at Amazon, Best Buy, Walmart and Target, each price-checked on Black Friday itself (27 Nov 2026) with the store, sale price, usual price, discount, store link, check time and source — plus an honest verdict on every deal: new low, strong deal, or routine sale.

## What it does

- **Search and filters that work** — full-text search, category and store chips, minimum-discount filter, new-lows-only toggle, and four sorts (best deals first, biggest % off, biggest $ saved, lowest price).
- **An honest signal on every deal** — the verdict follows the evidence: "new low" only where a source calls it the lowest price on record; "routine sale" where the cut is small or the price has been lower before.
- **Same product, compared across stores** — a deal page shows every store listing that product, cheapest first (AirPods Pro 3: Amazon $149 vs Target $149.99).
- **Proof on every card** — when the price was checked and in which publication, so a shopper can judge the price for themselves.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — desktop or phone size. The site is plain static files under `app/` with no build step and no network requests: every script, stylesheet and deal lives in `app/`.

## Layout

- `app/index.html` — page shell, header and the "how a deal gets on this board" footer
- `app/style.css` — the whole look, phone-first responsive
- `app/deals.js` — the 41 verified deals, each with store, prices, link, check time, source and verdict evidence
- `app/verdict.js` — discount math, verdict labels and shopper-first ordering
- `app/filters.js` — search, filter and sort (pure functions)
- `app/render.js` — deal cards, the deal detail page and the stats bar
- `app/main.js` — page state, controls and hash routing
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to `/output` and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=donny-permana&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
