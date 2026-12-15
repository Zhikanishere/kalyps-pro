import test from "node:test";
import assert from "node:assert/strict";
import { demoWatchlistItems, filterAndSortWatchlist } from "../src/domain/watchlist.js";

const defaultFilters = {
  query: "",
  view: "all",
  group: "all",
  status: "all",
  sortBy: "name",
};

test("watchlist search and group/status filters compose", () => {
  const items = filterAndSortWatchlist(demoWatchlistItems, {
    ...defaultFilters,
    query: "q7da",
    group: "Research",
    status: "STALE",
  });

  assert.deepEqual(items.map((item) => item.id), ["void"]);
});

test("watchlist saved views filter recent and review items", () => {
  const recent = filterAndSortWatchlist(demoWatchlistItems, { ...defaultFilters, view: "recent" });
  const review = filterAndSortWatchlist(demoWatchlistItems, { ...defaultFilters, view: "review" });

  assert.equal(recent.every((item) => item.lastChangedMinutes <= 60), true);
  assert.equal(review.every((item) => ["PARTIAL", "STALE", "SOURCE_CONFLICT", "INSUFFICIENT_DATA"].includes(item.status)), true);
  assert.equal(review.length, 5);
});

test("liquidity sorting keeps unknown values last", () => {
  const items = filterAndSortWatchlist(demoWatchlistItems, { ...defaultFilters, sortBy: "liquidity" });

  assert.equal(items[0].id, "xenith");
  assert.equal(items.at(-1).id, "aether");
});
