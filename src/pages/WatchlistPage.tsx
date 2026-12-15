import { useMemo, useState } from "react";
import PageHeader from "../components/PageHeader";
import type { EvidenceStatus, WatchlistSort, WatchlistView } from "../domain/intelligence";
import { demoWatchlistItems, filterAndSortWatchlist } from "../domain/watchlist.js";

const pageSize = 5;

const statusClass: Record<EvidenceStatus, string> = {
  AVAILABLE: "available",
  PARTIAL: "partial",
  STALE: "stale",
  SOURCE_CONFLICT: "conflict",
  INSUFFICIENT_DATA: "insufficient",
  FAILED: "failed",
  NOT_CHECKED: "unknown",
  NOT_CONNECTED: "unknown",
};

function formatLiquidity(value: number | null) {
  if (value === null) return "Unknown";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: value >= 1_000_000 ? "compact" : "standard",
    maximumFractionDigits: value >= 1_000_000 ? 2 : 0,
  }).format(value);
}

function formatChange(value: number | null) {
  if (value === null) return "Unknown";
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export default function WatchlistPage({ onStartScan }: { onStartScan: () => void }) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<WatchlistView>("all");
  const [group, setGroup] = useState("all");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState<WatchlistSort>("liquidity");
  const [page, setPage] = useState(0);
  const [alertPreferences, setAlertPreferences] = useState({ changes: true, staleData: true, risk: false });

  const filteredItems = useMemo(
    () => filterAndSortWatchlist(demoWatchlistItems, { query, view, group, status, sortBy }),
    [query, view, group, status, sortBy],
  );
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const visibleItems = filteredItems.slice(page * pageSize, (page + 1) * pageSize);
  const setFilter = <T,>(setter: (value: T) => void, value: T) => {
    setter(value);
    setPage(0);
  };

  return (
    <>
      <PageHeader
        eyebrow="INTELLIGENCE / TRACKED ASSETS"
        title="Watchlist"
        description="Review saved sample assets, filter evidence states, and sort the demo dataset."
        action={<button className="primary-button" onClick={onStartScan}>⌕ Start a quick scan</button>}
      />
      <div className="demo-banner">
        <span className="banner-symbol">i</span>
        <span><strong>DEMO DATA</strong> — Fictional sample assets only. Changes, preferences, and alerts are not connected or saved.</span>
      </div>

      <section className="watchlist-views" aria-label="Saved demo views">
        {([
          ["all", "All assets"],
          ["review", "Needs review"],
          ["recent", "Recent changes"],
        ] as const).map(([id, label]) => (
          <button
            type="button"
            className={view === id ? "selected" : ""}
            aria-pressed={view === id}
            key={id}
            onClick={() => setFilter(setView, id)}
          >
            {label}<span>{filterAndSortWatchlist(demoWatchlistItems, { query: "", view: id, group: "all", status: "all", sortBy: "name" }).length}</span>
          </button>
        ))}
      </section>

      <section className="watchlist-panel panel">
        <div className="watchlist-toolbar">
          <label className="watchlist-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setFilter(setQuery, event.target.value)}
              placeholder="Search name, symbol, or Mint"
              aria-label="Search watchlist"
            />
          </label>
          <label className="watchlist-filter">
            <span>GROUP</span>
            <select value={group} onChange={(event) => setFilter(setGroup, event.target.value)} aria-label="Filter by group">
              <option value="all">All groups</option>
              <option value="Core">Core</option>
              <option value="Research">Research</option>
              <option value="New">New</option>
            </select>
          </label>
          <label className="watchlist-filter">
            <span>STATUS</span>
            <select value={status} onChange={(event) => setFilter(setStatus, event.target.value)} aria-label="Filter by evidence status">
              <option value="all">All states</option>
              <option value="PARTIAL">Partial</option>
              <option value="STALE">Stale</option>
              <option value="SOURCE_CONFLICT">Source conflict</option>
              <option value="INSUFFICIENT_DATA">Insufficient data</option>
              <option value="NOT_CONNECTED">Not connected</option>
            </select>
          </label>
          <label className="watchlist-filter">
            <span>SORT</span>
            <select value={sortBy} onChange={(event) => setFilter(setSortBy, event.target.value as WatchlistSort)} aria-label="Sort watchlist">
              <option value="liquidity">Liquidity · high to low</option>
              <option value="change">24h change · high to low</option>
              <option value="name">Name · A to Z</option>
            </select>
          </label>
        </div>

        <div className="watchlist-table-wrap">
          <table className="watchlist-table">
            <thead>
              <tr><th>ASSET</th><th>MINT</th><th>GROUP</th><th>LIQUIDITY</th><th>24H CHANGE</th><th>EVIDENCE</th><th>SAMPLE TIMELINE</th></tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => (
                <tr key={item.id}>
                  <td><span className="watchlist-asset"><strong>{item.name}</strong><small>{item.symbol}</small></span></td>
                  <td className="mono">{item.mintDisplay}</td>
                  <td><span className="watchlist-group">{item.group}</span></td>
                  <td className="mono">{formatLiquidity(item.liquidityUsd)}</td>
                  <td className={item.change24hPercent === null ? "" : item.change24hPercent >= 0 ? "positive" : "negative"}>{formatChange(item.change24hPercent)}</td>
                  <td><span className={`table-status ${statusClass[item.status]}`}>{item.status.replaceAll("_", " ")}</span></td>
                  <td className="watchlist-timeline">DEMO · {item.lastChangedMinutes < 60 ? `${item.lastChangedMinutes}m` : `${Math.round(item.lastChangedMinutes / 60)}h`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleItems.length === 0 && (
            <div className="watchlist-empty" role="status">
              <strong>No matching demo assets</strong>
              <span>Change the search or filters to see available fixtures.</span>
            </div>
          )}
        </div>

        <div className="watchlist-footer">
          <span>Static demo fixtures · No live refresh · No alerts sent</span>
          <div className="watchlist-pagination">
            <span>{filteredItems.length === 0 ? "0 assets" : `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, filteredItems.length)} of ${filteredItems.length}`}</span>
            <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>‹</button>
            <span>{page + 1} / {pageCount}</span>
            <button type="button" aria-label="Next page" disabled={page >= pageCount - 1} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}>›</button>
          </div>
        </div>
      </section>

      <section className="watchlist-alerts panel" aria-labelledby="watchlist-alerts-title">
        <div>
          <div className="panel-kicker">LOCAL PREVIEW ONLY</div>
          <h2 id="watchlist-alerts-title">Alert preferences</h2>
          <p>These switches are temporary interface state. No notifications will be delivered or stored.</p>
        </div>
        <div className="watchlist-alert-options">
          {([
            ["changes", "Sample watchlist changes"],
            ["staleData", "Stale data reminders"],
            ["risk", "Critical evidence states"],
          ] as const).map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={alertPreferences[key]}
                onChange={(event) => setAlertPreferences((current) => ({ ...current, [key]: event.target.checked }))}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>
    </>
  );
}
