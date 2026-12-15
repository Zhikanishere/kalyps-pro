import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isMintAddressFormat } from "./mintValidation.js";
import type { QuickScanResult } from "./domain/intelligence";
import PageHeader from "./components/PageHeader";
import { demoQuickScanService } from "./services/quickScanService.js";
import WatchlistPage from "./pages/WatchlistPage";

type Page =
  | "Overview"
  | "Token Intelligence"
  | "Quick Scan"
  | "Deep Intelligence"
  | "Watchlist"
  | "Wallet Intelligence"
  | "Developer Intelligence"
  | "Evidence Passport"
  | "Historical Analysis"
  | "Settings";

type ScanState = "idle" | "loading" | "complete" | "invalid" | "failed";
type TimeRange = "1H" | "24H" | "7D";

const chartFixtures: Record<TimeRange, { change: string; axis: string[]; path: string; endY: number }> = {
  "1H": {
    change: "+0.34%",
    axis: ["10:00", "10:15", "10:30", "10:45", "NOW"],
    path: "M0 116 C30 102 45 125 76 108 S120 88 150 100 S198 118 226 91 S268 97 300 82 S344 104 374 76 S420 89 450 63 S493 82 524 69 S565 43 600 57 S640 74 674 48 S720 61 760 34",
    endY: 34,
  },
  "24H": {
    change: "+2.41%",
    axis: ["00:00", "06:00", "12:00", "18:00", "NOW"],
    path: "M0 128 C24 122 32 132 55 119 S90 103 110 112 S145 125 165 102 S196 98 220 107 S250 88 275 95 S310 105 330 78 S360 86 382 70 S416 85 436 68 S465 72 488 58 S524 66 542 46 S574 56 597 43 S625 50 646 30 S680 42 699 24 S735 37 760 15",
    endY: 15,
  },
  "7D": {
    change: "−1.82%",
    axis: ["MON", "TUE", "WED", "THU", "NOW"],
    path: "M0 38 C28 53 45 27 76 46 S118 56 150 40 S190 60 220 67 S260 50 290 76 S330 60 360 83 S405 72 435 96 S475 77 505 106 S548 92 580 120 S620 95 650 113 S710 105 760 134",
    endY: 134,
  },
};

const navItems: { label: Page; icon: string; group: "workspace" | "research" | "system" }[] = [
  { label: "Overview", icon: "◫", group: "workspace" },
  { label: "Token Intelligence", icon: "◇", group: "workspace" },
  { label: "Quick Scan", icon: "⌕", group: "workspace" },
  { label: "Deep Intelligence", icon: "⌘", group: "workspace" },
  { label: "Watchlist", icon: "☆", group: "research" },
  { label: "Wallet Intelligence", icon: "⌁", group: "research" },
  { label: "Developer Intelligence", icon: "⌬", group: "research" },
  { label: "Evidence Passport", icon: "▤", group: "research" },
  { label: "Historical Analysis", icon: "⌁", group: "research" },
  { label: "Settings", icon: "⚙", group: "system" },
];

const demoMint = "So11111111111111111111111111111111111111112";

function App() {
  const [page, setPage] = useState<Page>("Overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mint, setMint] = useState("");
  const [scanResult, setScanResult] = useState<QuickScanResult | null>(null);
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [scanError, setScanError] = useState("");
  const [timeRange, setTimeRange] = useState<TimeRange>("24H");
  const [toast, setToast] = useState("");
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [commandIndex, setCommandIndex] = useState(0);
  const scanController = useRef<AbortController | null>(null);
  const toastTimer = useRef<number | null>(null);
  const commandInput = useRef<HTMLInputElement>(null);
  const mobileNavTrigger = useRef<HTMLButtonElement>(null);
  const mobileNavClose = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const filteredNav = useMemo(
    () =>
      navItems.filter((item) =>
        item.label.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );
  const commandItems = useMemo(
    () =>
      navItems.filter((item) =>
        item.label.toLowerCase().includes(commandQuery.trim().toLowerCase()),
      ),
    [commandQuery],
  );
  const mintCommandAvailable = isMintAddressFormat(commandQuery.trim());

  function runCommand(index: number) {
    if (mintCommandAvailable) {
      if (index === 0) {
        updateMint(commandQuery.trim());
        setCommandOpen(false);
        setCommandQuery("");
        selectPage("Quick Scan");
        return;
      }
      index -= 1;
    }
    const item = commandItems[index];
    if (item) {
      setCommandOpen(false);
      setCommandQuery("");
      selectPage(item.label);
    }
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (commandOpen) setCommandOpen(false);
        else openCommandPalette();
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setMobileNavOpen(false);
      }
      if (mobileNavOpen && event.key === "Tab") {
        const focusable = [
          mobileNavClose.current,
          ...Array.from(document.querySelectorAll<HTMLElement>(
            "#primary-navigation button:not([disabled]), #primary-navigation input:not([disabled])",
          )),
        ].filter((element): element is HTMLElement => Boolean(element?.getClientRects().length));
        const currentIndex = focusable.indexOf(document.activeElement as HTMLElement);
        const nextIndex = event.shiftKey
          ? (currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1)
          : (currentIndex === -1 || currentIndex === focusable.length - 1 ? 0 : currentIndex + 1);
        event.preventDefault();
        focusable[nextIndex]?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, mobileNavOpen]);

  useEffect(() => {
    if (!commandOpen) return;
    const focusTarget = previousFocus.current;
    commandInput.current?.focus();
    return () => {
      if (focusTarget?.isConnected) focusTarget.focus();
    };
  }, [commandOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const focusTarget = mobileNavTrigger.current;
    mobileNavClose.current?.focus();
    return () => {
      if (focusTarget?.isConnected && focusTarget.getClientRects().length) focusTarget.focus();
    };
  }, [mobileNavOpen]);

  useEffect(
    () => () => {
      scanController.current?.abort();
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  function showToast(message: string) {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => {
      setToast("");
      toastTimer.current = null;
    }, 2600);
  }

  function openCommandPalette() {
    setMobileNavOpen(false);
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setCommandQuery("");
    setCommandIndex(0);
    setCommandOpen(true);
  }

  function selectPage(next: Page) {
    setPage(next);
    setMobileNavOpen(false);
  }

  function updateMint(value: string) {
    scanController.current?.abort();
    scanController.current = null;
    setMint(value);
    setScanResult(null);
    setScanError("");
    setScanState("idle");
  }

  function submitScan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    scanController.current?.abort();
    scanController.current = null;
    if (!isMintAddressFormat(mint.trim())) {
      setScanResult(null);
      setScanError("");
      setScanState("invalid");
      return;
    }
    const submittedMint = mint.trim();
    const controller = new AbortController();
    scanController.current = controller;
    setScanResult(null);
    setScanError("");
    setScanState("loading");
    void demoQuickScanService
      .scan(submittedMint, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setScanResult(result);
        setScanState("complete");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setScanError(error instanceof Error ? error.message : "The scan could not be completed.");
        setScanState("failed");
      })
      .finally(() => {
        if (scanController.current === controller) scanController.current = null;
      });
  }

  async function copyMint(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      showToast("Mint address copied");
    } catch {
      showToast("Clipboard is unavailable in this browser");
    }
  }

  return (
    <div className={`app ${collapsed ? "sidebar-collapsed" : ""}`}>
      {mobileNavOpen && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          ref={mobileNavClose}
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <aside id="primary-navigation" className={`sidebar ${mobileNavOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          {!collapsed && (
            <div className="brand-copy">
              <strong>KALYPS<span>®</span></strong>
              <small>INTELLIGENCE SYSTEM</small>
            </div>
          )}
          <button
            className="icon-button sidebar-toggle"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? "›" : "‹"}
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">M</div>
          {!collapsed && (
            <>
              <div className="workspace-copy">
                <small>WORKSPACE</small>
                <strong>MAXTECH / PRIVATE</strong>
              </div>
              <span className="switch-chevron">⌄</span>
            </>
          )}
        </div>

        {!collapsed && (
          <label className="nav-search">
            <span aria-hidden="true">⌕</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a workspace"
              aria-label="Filter navigation"
            />
            <kbd>⌘ K</kbd>
          </label>
        )}

        <nav className="nav-list" aria-label="Main navigation">
          {(["workspace", "research", "system"] as const).map((group) => {
            const groupItems = filteredNav.filter((item) => item.group === group);
            if (!groupItems.length) return null;
            return (
              <div className="nav-group" key={group}>
                {!collapsed && (
                  <div className="nav-heading">
                    {group === "workspace"
                      ? "WORKSPACE"
                      : group === "research"
                        ? "INTELLIGENCE"
                        : "SYSTEM"}
                  </div>
                )}
                {groupItems.map((item) => (
                  <button
                    className={`nav-item ${page === item.label ? "active" : ""}`}
                    key={item.label}
                    onClick={() => selectPage(item.label)}
                    aria-label={item.label}
                    title={collapsed ? item.label : undefined}
                    aria-current={page === item.label ? "page" : undefined}
                  >
                    <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                    {!collapsed && <span>{item.label}</span>}
                    {!collapsed && item.label === "Quick Scan" && <span className="nav-live-dot" />}
                  </button>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-card-top">
              <span className="status-dot demo-dot" />
              {!collapsed && <span>DEMO ENVIRONMENT</span>}
              {!collapsed && <span className="status-label">LOCAL</span>}
            </div>
            {!collapsed && <p>Provider connections are not configured.</p>}
          </div>
          <button className="profile-button" onClick={() => selectPage("Settings")}>
            <span className="profile-avatar">S</span>
            {!collapsed && (
              <span className="profile-copy">
                <strong>Workspace owner</strong>
                <small>Private account</small>
              </span>
            )}
            {!collapsed && <span className="more-icon">···</span>}
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              ref={mobileNavTrigger}
              aria-label="Open navigation"
              aria-controls="primary-navigation"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
            >
              ☰
            </button>
            <div className="breadcrumb"><span>MAXTECH</span><i>/</i><strong>{page.toUpperCase()}</strong></div>
          </div>
          <div className="topbar-right">
            <button className="global-search" onClick={openCommandPalette} aria-label="Open search and command palette">
              <span>⌕</span><span className="global-search-label">Search tokens or navigate</span><kbd>⌘ K</kbd>
            </button>
            <div className="chain-status" aria-label="Solana Mainnet · demo">
              <span className="status-dot demo-dot" aria-hidden="true" />
              <span className="chain-network-name">SOLANA MAINNET</span>
              <b className="chain-divider" aria-hidden="true">·</b>
              <span className="chain-short" aria-hidden="true">SOL</span>
              DEMO
            </div>
            <button className="icon-button top-icon" aria-label="Notifications" onClick={() => showToast("No notifications in this demo")}>♧</button>
            <div className="top-avatar">S</div>
          </div>
        </header>

        <div className="page-content">
          {page === "Overview" ? (
            <Overview
              timeRange={timeRange}
              setTimeRange={setTimeRange}
              onScan={() => selectPage("Quick Scan")}
              onOpenWatchlist={() => selectPage("Watchlist")}
              onOpenHistory={() => selectPage("Historical Analysis")}
            />
          ) : page === "Quick Scan" ? (
            <QuickScan
              mint={mint}
              onMintChange={updateMint}
              onUseSample={() => updateMint(demoMint)}
              scanState={scanState}
              result={scanResult}
              scanError={scanError}
              onSubmit={submitScan}
              onCopy={copyMint}
            />
          ) : page === "Watchlist" ? (
            <WatchlistPage onStartScan={() => selectPage("Quick Scan")} />
          ) : page === "Token Intelligence" ? (
            <TokenIntelligence onScan={() => selectPage("Quick Scan")} onCopy={copyMint} />
          ) : (
            <PlannedPage page={page} />
          )}
        </div>
      </main>
      {commandOpen && (
        <div className="command-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setCommandOpen(false)}>
          <section
            className="command-palette"
            role="dialog"
            aria-modal="true"
            aria-label="Search and navigate"
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                event.preventDefault();
                commandInput.current?.focus();
              }
            }}
          >
            <div className="command-input-row">
              <span aria-hidden="true">⌕</span>
              <input
                ref={commandInput}
                value={commandQuery}
                onChange={(event) => { setCommandQuery(event.target.value); setCommandIndex(0); }}
                onKeyDown={(event) => {
                  const count = commandItems.length + (mintCommandAvailable ? 1 : 0);
                  if (event.key === "ArrowDown" && count) {
                    event.preventDefault();
                    setCommandIndex((index) => (index + 1) % count);
                  } else if (event.key === "ArrowUp" && count) {
                    event.preventDefault();
                    setCommandIndex((index) => (index - 1 + count) % count);
                  } else if (event.key === "Enter" && count) {
                    event.preventDefault();
                    runCommand(commandIndex);
                  }
                }}
                placeholder="Search pages or paste a Mint address…"
                aria-label="Search pages or paste a Mint address"
              />
              <kbd>ESC</kbd>
            </div>
            {mintCommandAvailable && (
              <button className={`command-mint-action ${commandIndex === 0 ? "command-selected" : ""}`} onClick={() => runCommand(0)}>
                <span className="nav-icon">◇</span><span><strong>Scan Mint address</strong><small className="mono">{commandQuery.trim()}</small></span><span className="command-enter">↵</span>
              </button>
            )}
            <div className="command-list-label">NAVIGATION</div>
            <div className="command-results">
              {commandItems.map((item, index) => {
                const commandPosition = index + (mintCommandAvailable ? 1 : 0);
                return (
                <button className={commandIndex === commandPosition ? "command-selected" : ""} key={item.label} onClick={() => runCommand(commandPosition)}>
                  <span className="nav-icon">{item.icon}</span><span>{item.label}</span><span className="command-enter">↵</span>
                </button>
                );
              })}
              {!commandItems.length && <div className="command-empty">No matching page. Paste a valid-format Mint address to start a demo scan.</div>}
            </div>
            <div className="command-footer"><span>↑↓ Navigate</span><span>↵ Open</span><span>ESC Close</span></div>
          </section>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function Overview({
  timeRange,
  setTimeRange,
  onScan,
  onOpenWatchlist,
  onOpenHistory,
}: {
  timeRange: TimeRange;
  setTimeRange: (value: TimeRange) => void;
  onScan: () => void;
  onOpenWatchlist: () => void;
  onOpenHistory: () => void;
}) {
  return (
    <>
      <PageHeader
        eyebrow="INTELLIGENCE / COMMAND CENTER"
        title="Market overview"
        description="A focused view of Solana token activity and your recent intelligence."
        action={<button className="primary-button" onClick={onScan}><span>＋</span> New quick scan</button>}
      />
      <div className="demo-banner">
        <span className="banner-symbol">i</span>
        <span><strong>DEMO DATA</strong> — Sample interface only. No live market providers are connected.</span>
        <span className="banner-end">DATA MODE: FIXTURES</span>
      </div>

      <section className="metric-grid" aria-label="Market summary">
        <MetricCard label="SOL / USD" value="$184.26" change="+2.41%" tone="positive" meta="Sample snapshot · 2 min ago" icon="◈" />
        <MetricCard label="TRACKED TOKENS" value="128" change="12 new" tone="neutral" meta="Across 4 watchlists" icon="◇" />
        <MetricCard label="SCANS TODAY" value="24" change="8 partial" tone="warning" meta="Demo activity only" icon="⌕" />
        <MetricCard label="PROVIDER HEALTH" value="—" change="Not connected" tone="muted" meta="No providers configured" icon="⌁" />
      </section>

      <section className="content-grid overview-grid">
        <div className="panel market-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">MARKET CONTEXT <span className="demo-tag">DEMO</span></div>
              <h2>SOL activity</h2>
            </div>
            <div className="segmented-control" role="group" aria-label="Chart time range">
              {(["1H", "24H", "7D"] as TimeRange[]).map((range) => (
                <button
                  className={timeRange === range ? "selected" : ""}
                  aria-pressed={timeRange === range}
                  key={range}
                  onClick={() => setTimeRange(range)}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-summary">
            <strong>$184.26</strong>
            <span className={chartFixtures[timeRange].change.startsWith("−") ? "negative" : "positive"}>
              {chartFixtures[timeRange].change.startsWith("−") ? "↘" : "↗"} {chartFixtures[timeRange].change}
            </span>
            <small>Illustrative sample values</small>
          </div>
          <MarketChart timeRange={timeRange} />
          <div className="chart-axis">{chartFixtures[timeRange].axis.map((label) => <span key={label}>{label}</span>)}</div>
        </div>

        <div className="panel activity-panel">
          <div className="panel-heading">
            <div><div className="panel-kicker">SIGNAL FEED</div><h2>Recent activity</h2></div>
            <button className="text-button" onClick={onOpenHistory}>View all <span>↗</span></button>
          </div>
          <ActivityRow symbol="◎" title="Token scan completed" subtitle="DEMO · 4 min ago" tag="PARTIAL" tone="warning" />
          <ActivityRow symbol="⌁" title="Provider status unavailable" subtitle="No source configured" tag="OFFLINE" tone="muted" />
          <ActivityRow symbol="◇" title="Watchlist change detected" subtitle="Sample event · 22 min ago" tag="DEMO" tone="cyan" />
          <ActivityRow symbol="▤" title="Evidence report updated" subtitle="Fixture · 1 hour ago" tag="DEMO" tone="violet" />
          <div className="activity-footnote"><span className="status-dot demo-dot" /> Sample events only</div>
        </div>
      </section>

      <section className="content-grid lower-grid">
        <div className="panel watch-panel">
          <div className="panel-heading">
            <div><div className="panel-kicker">YOUR RESEARCH</div><h2>Watchlist snapshot <span className="demo-tag">DEMO</span></h2></div>
            <button className="text-button" onClick={onOpenWatchlist}>Open watchlist <span>↗</span></button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ASSET</th><th>MINT</th><th>LIQUIDITY</th><th>24H</th><th>DATA</th></tr></thead>
              <tbody>
                <tr>
                  <td><span className="coin-icon coin-violet">N</span><span className="asset-name">NOVA <small>NOVA</small></span></td><td className="mono">8xQ…m2kP</td><td className="mono">$284.2K</td><td className="positive">+8.42%</td><td><span className="table-status partial">PARTIAL</span></td>
                </tr>
                <tr>
                  <td><span className="coin-icon coin-cyan">V</span><span className="asset-name">VOID <small>VOID</small></span></td><td className="mono">4tR…q7dA</td><td className="mono">$91.8K</td><td className="negative">−3.16%</td><td><span className="table-status stale">STALE</span></td>
                </tr>
                <tr>
                  <td><span className="coin-icon coin-orange">X</span><span className="asset-name">XENITH <small>XEN</small></span></td><td className="mono">2bP…s5Lm</td><td className="mono">$1.04M</td><td className="positive">+1.07%</td><td><span className="table-status demo">DEMO</span></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="table-note">Fictional sample assets · Not live token data</div>
        </div>
        <div className="panel status-panel">
          <div className="panel-heading"><div><div className="panel-kicker">SYSTEM OBSERVABILITY</div><h2>Data sources</h2></div><span className="table-status offline">0 CONNECTED</span></div>
          <ProviderRow name="Solana RPC" type="Chain data" status="NOT CONFIGURED" />
          <ProviderRow name="Market data" type="Liquidity / price" status="NOT CONFIGURED" />
          <ProviderRow name="Social context" type="Public sources" status="NOT CONFIGURED" />
          <div className="provider-note"><span>ⓘ</span> Provider setup belongs to a later integration phase. Nothing here is currently live.</div>
        </div>
      </section>
    </>
  );
}

function MetricCard({
  label, value, change, tone, meta, icon,
}: {
  label: string; value: string; change: string; tone: string; meta: string; icon: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div>
      <div className="metric-value-row"><strong className="tabular">{value}</strong><span className={`metric-change ${tone}`}>{change}</span></div>
      <div className="metric-meta">{meta}</div>
      <div className="metric-spark"><span className={`spark-line ${tone}`} /></div>
    </article>
  );
}

function MarketChart({ timeRange }: { timeRange: TimeRange }) {
  const path = chartFixtures[timeRange].path;
  return (
    <div className="chart-area" role="img" aria-label={`Illustrative ${timeRange} SOL activity chart using demo data`}>
      <div className="chart-gridline line-one"><span>$186</span></div>
      <div className="chart-gridline line-two"><span>$183</span></div>
      <div className="chart-gridline line-three"><span>$180</span></div>
      <svg viewBox="0 0 760 178" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#48e5ff" stopOpacity=".18" />
            <stop offset="100%" stopColor="#48e5ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="chart-fill" d={`${path} V178 H0Z`} />
        <path className="chart-line" d={path} />
        <circle cx="760" cy={chartFixtures[timeRange].endY} r="4" className="chart-point" />
      </svg>
    </div>
  );
}

function ActivityRow({ symbol, title, subtitle, tag, tone }: { symbol: string; title: string; subtitle: string; tag: string; tone: string }) {
  return (
    <div className="activity-row">
      <span className={`activity-icon ${tone}`}>{symbol}</span>
      <div className="activity-copy"><strong>{title}</strong><small>{subtitle}</small></div>
      <span className={`activity-tag ${tone}`}>{tag}</span>
    </div>
  );
}

function ProviderRow({ name, type, status }: { name: string; type: string; status: string }) {
  return (
    <div className="provider-row">
      <span className="provider-mark">↗</span>
      <span className="provider-copy"><strong>{name}</strong><small>{type}</small></span>
      <span className="provider-status"><i />{status}</span>
    </div>
  );
}

function QuickScan({
  mint, onMintChange, onUseSample, scanState, result, scanError, onSubmit, onCopy,
}: {
  mint: string; onMintChange: (value: string) => void; onUseSample: () => void;
  scanState: ScanState; result: QuickScanResult | null; scanError: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void; onCopy: (value: string) => void;
}) {
  return (
    <>
      <PageHeader
        eyebrow="INTELLIGENCE / FAST PATH"
        title="Quick Scan"
        description="A fast, evidence-led first look. Missing or conflicting data stays visible."
      />
      <div className="demo-banner"><span className="banner-symbol">i</span><span><strong>DEMO MODE</strong> — No live provider is connected. Results below are illustrative fixtures, not a real token scan.</span><span className="banner-end">READ-ONLY</span></div>
      <div className="scan-layout">
        <section className="panel scan-form-panel">
          <div className="panel-kicker">START INVESTIGATION</div>
          <h2>Enter a Solana Mint address</h2>
          <p className="panel-description">Use a public token Mint address. KALYPS never asks for wallet access, signatures, or private credentials.</p>
          <form onSubmit={onSubmit}>
            <label htmlFor="mint-input">MINT ADDRESS</label>
            <div className={`mint-input-wrap ${scanState === "invalid" ? "input-invalid" : ""}`}>
              <span className="input-prefix">SOL</span>
              <input
                id="mint-input"
                className="mono"
                value={mint}
                onChange={(event) => onMintChange(event.target.value.trim())}
                placeholder="Paste public Mint address"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={scanState === "invalid"}
                aria-describedby={scanState === "invalid" ? "mint-error" : "mint-help"}
              />
              {mint && <button type="button" className="clear-input" onClick={() => onMintChange("")} aria-label="Clear Mint address">×</button>}
            </div>
            {scanState === "invalid" ? (
              <div className="input-error" id="mint-error" role="alert">Enter a Base58-formatted address between 32 and 44 characters. This checks format only, not on-chain validity.</div>
            ) : (
              <div className="input-help" id="mint-help">Public address only · Format validation does not confirm the Mint exists</div>
            )}
            <div className="scan-actions">
              <button type="submit" className="primary-button" disabled={scanState === "loading"}>
                {scanState === "loading" ? <><span className="spinner" /> Preparing demo…</> : <><span>⌕</span> Run demo scan</>}
              </button>
              <button type="button" className="secondary-button" onClick={onUseSample}>Use sample address</button>
            </div>
          </form>
          <div className="scan-assurance">
            <span className="assurance-icon">⌑</span>
            <span><strong>Read-only by design</strong><small>No wallet connection · No trading · No signing</small></span>
            <span className="assurance-lock">◈</span>
          </div>
        </section>
        <aside className="panel scan-context-panel">
          <div className="panel-kicker">WHAT THIS SCAN DOES</div>
          <h3>Fast evidence. Honest gaps.</h3>
          <p>When real providers are connected, independent data categories can be fetched in parallel. This prototype does not contact providers.</p>
          <div className="scan-category-list">
            {[
              ["01", "Token identity", "Mint · program · decimals"],
              ["02", "Market context", "Price · liquidity · activity"],
              ["03", "Holder structure", "Distribution · concentration"],
              ["04", "Data quality", "Freshness · coverage · conflict"],
            ].map(([n, title, detail]) => (
              <div className="scan-category" key={n}><span className="category-index">{n}</span><span><strong>{title}</strong><small>{detail}</small></span><span className="category-state">NOT CONNECTED</span></div>
            ))}
          </div>
          <div className="scan-context-foot"><span className="status-dot demo-dot" /> Provider integrations are planned, not implemented.</div>
        </aside>
      </div>
      {scanState === "loading" && (
        <div className="scan-result panel" role="status" aria-live="polite" aria-busy="true">
          <div className="scan-result-title"><span className="spinner" /><div><strong>Preparing illustrative result</strong><small>DEMO ONLY · No network request is being made</small></div></div>
          <div className="progress-track"><span /></div>
        </div>
      )}
      {scanState === "complete" && (
        <div className="scan-result panel" role="status" aria-live="polite" aria-busy="false">
          <div className="result-header">
            <div><div className="panel-kicker">ILLUSTRATIVE RESULT <span className="demo-tag">DEMO</span></div><h2>Sample token case</h2></div>
            <span className="table-status partial">{result?.status ?? "INSUFFICIENT DATA"}</span>
          </div>
          <div className="result-mint mono">{result?.mintAddress}<button className="icon-button" onClick={() => result && onCopy(result.mintAddress)} aria-label="Copy Mint">⧉</button></div>
          <p className="result-disclaimer">This prototype intentionally returns no invented market or safety findings. A syntactically valid address is not proof that the token exists.</p>
          <div className="result-categories">
            {result?.categories.map((category) => (
              <div key={category.id}>
                <span>{category.label}</span>
                <b className={category.status === "INSUFFICIENT_DATA" ? "state-warning" : "state-neutral"}>{category.status}</b>
                <small>{category.message}</small>
              </div>
            ))}
          </div>
          {result?.limitations.map((limitation) => <p className="result-limitation" key={limitation}>{limitation}</p>)}
        </div>
      )}
      {scanState === "failed" && (
        <div className="scan-result panel input-error" role="alert">
          <strong>Scan unavailable</strong>
          <p>{scanError}</p>
        </div>
      )}
    </>
  );
}

function TokenIntelligence({ onScan, onCopy }: { onScan: () => void; onCopy: (value: string) => void }) {
  return (
    <>
      <PageHeader eyebrow="INTELLIGENCE / TOKEN CASE" title="Token Intelligence" description="Inspect a token case with provenance, freshness, and evidence coverage in view." action={<button className="primary-button" onClick={onScan}>⌕ Start scan</button>} />
      <div className="demo-banner"><span className="banner-symbol">i</span><span><strong>DEMO DATA</strong> — The example below is a visual fixture. No live token has been queried.</span><span className="banner-end">CASE: SAMPLE</span></div>
      <section className="panel token-hero">
        <div className="token-identity">
          <div className="token-logo">N</div>
          <div><div className="token-name-row"><h2>NOVA</h2><span className="token-ticker">NOVA</span><span className="table-status demo">DEMO CASE</span></div><div className="token-mint mono">8xQm2kP9vR4nF7dA3sK6pL5xT2cW9zYq<span>…</span><button className="icon-button" onClick={() => onCopy("8xQm2kP9vR4nF7dA3sK6pL5xT2cW9zYq")} aria-label="Copy sample Mint">⧉</button></div></div>
        </div>
        <div className="token-hero-meta"><div><small>NETWORK</small><strong><span className="status-dot demo-dot" /> SOLANA</strong></div><div><small>OBSERVATION</small><strong className="mono">DEMO FIXTURE</strong></div><div><small>EVIDENCE COVERAGE</small><strong className="state-warning">NOT VERIFIED</strong></div></div>
      </section>
      <section className="metric-grid token-metrics">
        <MetricCard label="MARKET CAP" value="—" change="No provider" tone="muted" meta="Unavailable in demo" icon="◈" />
        <MetricCard label="LIQUIDITY" value="—" change="Unknown" tone="muted" meta="No quote or pool data" icon="⌁" />
        <MetricCard label="24H VOLUME" value="—" change="Unknown" tone="muted" meta="No market data source" icon="↗" />
        <MetricCard label="HOLDERS" value="—" change="Unknown" tone="muted" meta="No holder snapshot" icon="◎" />
      </section>
      <section className="content-grid token-panels">
        <div className="panel">
          <div className="panel-heading"><div><div className="panel-kicker">EVIDENCE CATEGORIES</div><h2>Investigation status</h2></div></div>
          <EvidenceLine label="Contract and token controls" status="INSUFFICIENT DATA" detail="Mint state has not been queried." />
          <EvidenceLine label="Liquidity and exitability" status="NOT AVAILABLE" detail="No pool mapping or amount-specific quote." />
          <EvidenceLine label="Holder distribution" status="NOT AVAILABLE" detail="No point-in-time holder snapshot." />
          <EvidenceLine label="Developer lifecycle" status="NOT AVAILABLE" detail="No creator-linked evidence." />
          <EvidenceLine label="Social context" status="NOT CONNECTED" detail="No authorized social source configured." />
        </div>
        <div className="panel">
          <div className="panel-heading"><div><div className="panel-kicker">EVIDENCE PASSPORT</div><h2>Source trace</h2></div><span className="table-status offline">NO SOURCES</span></div>
          <div className="empty-evidence"><div className="empty-evidence-mark">⌑</div><strong>No evidence collected</strong><p>When a real scan is implemented, each finding will include its provider, observation time, calculation version, and limitations.</p></div>
        </div>
      </section>
    </>
  );
}

function EvidenceLine({ label, status, detail }: { label: string; status: string; detail: string }) {
  return <div className="evidence-line"><span className="evidence-bullet" /><div><strong>{label}</strong><small>{detail}</small></div><span className="evidence-state">{status}</span></div>;
}

function PlannedPage({ page }: { page: Page }) {
  return (
    <>
      <PageHeader eyebrow="KALYPS / WORKSPACE" title={page} description="A planned intelligence workspace. This module is not connected or operational yet." />
      <div className="planned-panel panel">
        <div className="planned-orbit"><span /><i /><b>◇</b></div>
        <span className="planned-label">PLANNED MODULE</span>
        <h2>{page}</h2>
        <p>This area is reserved in the product navigation. It will be implemented only after its data requirements, evidence model, and acceptance criteria are defined.</p>
        <div className="planned-boundary"><span className="status-dot demo-dot" /> No live data, analysis, alerts, or wallet operations are available here.</div>
      </div>
    </>
  );
}

export default App;
