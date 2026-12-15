/**
 * @typedef {import("./intelligence").WatchlistItem} WatchlistItem
 * @typedef {import("./intelligence").WatchlistView} WatchlistView
 * @typedef {import("./intelligence").WatchlistSort} WatchlistSort
 */

/** @type {WatchlistItem[]} */
export const demoWatchlistItems = [
  { id: "nova", name: "NOVA", symbol: "NOVA", mintDisplay: "8xQ…m2kP", liquidityUsd: 284200, change24hPercent: 8.42, status: "PARTIAL", group: "Core", lastChangedMinutes: 4 },
  { id: "void", name: "VOID", symbol: "VOID", mintDisplay: "4tR…q7dA", liquidityUsd: 91800, change24hPercent: -3.16, status: "STALE", group: "Research", lastChangedMinutes: 22 },
  { id: "xenith", name: "XENITH", symbol: "XEN", mintDisplay: "2bP…s5Lm", liquidityUsd: 1040000, change24hPercent: 1.07, status: "NOT_CONNECTED", group: "Core", lastChangedMinutes: 60 },
  { id: "lucent", name: "LUCENT", symbol: "LUC", mintDisplay: "7mA…n4Qx", liquidityUsd: 152600, change24hPercent: -0.84, status: "INSUFFICIENT_DATA", group: "Research", lastChangedMinutes: 135 },
  { id: "aether", name: "AETHER", symbol: "AETH", mintDisplay: "9pC…v6Rt", liquidityUsd: null, change24hPercent: null, status: "NOT_CONNECTED", group: "New", lastChangedMinutes: 18 },
  { id: "solace", name: "SOLACE", symbol: "SLC", mintDisplay: "3kN…w8Hy", liquidityUsd: 67200, change24hPercent: 4.23, status: "SOURCE_CONFLICT", group: "New", lastChangedMinutes: 48 },
  { id: "nocturne", name: "NOCTURNE", symbol: "NOC", mintDisplay: "5dF…t2Jv", liquidityUsd: 403500, change24hPercent: -7.3, status: "STALE", group: "Research", lastChangedMinutes: 920 },
];

/**
 * @param {WatchlistItem[]} items
 * @param {{ query: string; view: WatchlistView; group: string; status: string; sortBy: WatchlistSort }} options
 * @returns {WatchlistItem[]}
 */
export function filterAndSortWatchlist(items, options) {
  const query = options.query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    const matchesQuery = !query || [item.name, item.symbol, item.mintDisplay].some((value) => value.toLowerCase().includes(query));
    const matchesView =
      options.view === "all" ||
      (options.view === "review" && ["PARTIAL", "STALE", "SOURCE_CONFLICT", "INSUFFICIENT_DATA"].includes(item.status)) ||
      (options.view === "recent" && item.lastChangedMinutes <= 60);
    const matchesGroup = options.group === "all" || item.group === options.group;
    const matchesStatus = options.status === "all" || item.status === options.status;
    return matchesQuery && matchesView && matchesGroup && matchesStatus;
  });

  return filtered.sort((left, right) => {
    if (options.sortBy === "name") return left.name.localeCompare(right.name);
    const leftValue = options.sortBy === "liquidity" ? left.liquidityUsd : left.change24hPercent;
    const rightValue = options.sortBy === "liquidity" ? right.liquidityUsd : right.change24hPercent;
    if (leftValue === null) return rightValue === null ? 0 : 1;
    if (rightValue === null) return -1;
    return rightValue - leftValue;
  });
}
