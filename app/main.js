// Bargain Verdict — entrypoint.
// One job: own the page state (filters, sort, hash route), wire the controls
// to filters.js and the output to render.js. All deal data comes from deals.js.

import { deals, CATEGORIES, STORES, CHECKED_LABEL } from "./deals.js";
import { applyFilters, DEFAULT_FILTERS, countByCategory } from "./filters.js";
import { dealGrid, dealDetail, notFound, statsBar } from "./render.js";

const app = document.getElementById("app");
const state = { ...DEFAULT_FILTERS };

// A filtered view is shareable: ?q=dyson, ?category=Audio, ?store=Amazon,
// ?min=40, ?sort=pct, ?newlows=1 all set the same state the controls set.
(function readUrlFilters() {
  const params = new URLSearchParams(location.search);
  const q = params.get("q");
  if (q) state.query = q;
  const cat = params.get("category");
  if (cat && (cat === "All" || CATEGORIES.includes(cat))) state.category = cat;
  const store = params.get("store");
  if (store && (store === "All" || STORES.includes(store))) state.store = store;
  const min = parseInt(params.get("min") || "", 10);
  if ([20, 40, 50].includes(min)) state.minPct = min;
  const sort = params.get("sort");
  if (sort && ["best", "pct", "saving", "price"].includes(sort)) state.sort = sort;
  if (params.get("newlows") === "1") state.newLowsOnly = true;
})();

function chipRow(label, options, current, key) {
  // options: [{ value, label }] — value is the filter, label is what shows.
  return `<div class="chips" role="group" aria-label="${label}">
    <span class="chips-label">${label}</span>
    ${options
      .map(
        (o) =>
          `<button type="button" data-${key}="${o.value}" class="${o.value === current ? "on" : ""}" aria-pressed="${o.value === current}">${o.label}</button>`,
      )
      .join("")}
  </div>`;
}

function controlsHTML() {
  const counts = countByCategory(deals);
  return `
  <section class="controls" aria-label="Search and filter deals">
    <div class="search-row">
      <label for="q">Search deals</label>
      <input id="q" type="search" placeholder="Try “dyson”, “airpods”, “lego”…" value="${state.query.replace(/"/g, "&quot;")}">
      <label for="sort">Sort</label>
      <select id="sort">
        <option value="best"${state.sort === "best" ? " selected" : ""}>Best deals first</option>
        <option value="pct"${state.sort === "pct" ? " selected" : ""}>Biggest % off</option>
        <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest $ saved</option>
        <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
      </select>
    </div>
    ${chipRow("Category", [{ value: "All", label: "All" }, ...CATEGORIES.map((c) => ({ value: c, label: `${c} (${counts[c] || 0})` }))], state.category, "cat")}
    ${chipRow("Store", [{ value: "All", label: "All" }, ...STORES.map((s) => ({ value: s, label: s }))], state.store, "store")}
    ${chipRow("Min. discount", [{ value: "Any", label: "Any" }, { value: "20", label: "20%+" }, { value: "40", label: "40%+" }, { value: "50", label: "50%+" }], state.minPct === 0 ? "Any" : String(state.minPct), "min")}
    <label class="toggle"><input type="checkbox" id="newlows" ${state.newLowsOnly ? "checked" : ""}> New lows only</label>
  </section>`;
}

function listView() {
  const shown = applyFilters(deals, state);
  app.innerHTML = `
    ${statsBar(deals)}
    ${controlsHTML()}
    <p class="count">Showing <strong>${shown.length}</strong> of ${deals.length} verified deals · all prices checked ${CHECKED_LABEL}</p>
    ${dealGrid(shown, deals)}`;
  bindControls();
}

function detailView(id) {
  const deal = deals.find((d) => d.id === id);
  app.innerHTML = deal ? dealDetail(deal, deals) : notFound(id);
  window.scrollTo(0, 0);
}

function bindControls() {
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.query = q.value;
    refreshListOnly();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    listView();
    document.getElementById("q").focus();
  });
  document.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => {
      state.category = b.dataset.cat;
      listView();
    }),
  );
  document.querySelectorAll("[data-store]").forEach((b) =>
    b.addEventListener("click", () => {
      state.store = b.dataset.store;
      listView();
    }),
  );
  document.querySelectorAll("[data-min]").forEach((b) =>
    b.addEventListener("click", () => {
      state.minPct = b.dataset.min === "Any" ? 0 : parseInt(b.dataset.min, 10);
      listView();
    }),
  );
  document.getElementById("newlows").addEventListener("change", (e) => {
    state.newLowsOnly = e.target.checked;
    listView();
  });
}

// Typing in search re-renders only the grid and count, so the cursor stays put.
function refreshListOnly() {
  const shown = applyFilters(deals, state);
  const grid = app.querySelector(".grid, .empty");
  const count = app.querySelector(".count");
  if (grid) grid.outerHTML = dealGrid(shown, deals);
  if (count)
    count.innerHTML = `Showing <strong>${shown.length}</strong> of ${deals.length} verified deals · all prices checked ${CHECKED_LABEL}`;
}

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) detailView(m[1]);
  else listView();
}

window.addEventListener("hashchange", route);
route();
