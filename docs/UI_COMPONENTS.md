# UI Components

Status: IN PROGRESS

The first interface currently defines reusable pieces in `src/App.tsx`:

- `PageHeader`: shared page title, eyebrow, description, and action.
- `MetricCard`: labeled value, state, and metadata.
- `MarketChart`: lightweight SVG illustration; demo-only.
- `ActivityRow` and `ProviderRow`: status-aware feed and provider presentation.
- `QuickScan`: manual input, format feedback, demo-state handling, and evidence limitations.
- `demoQuickScanService`: typed local adapter; returns no provider observations and can cancel pending demo work.
- `WatchlistPage`: demo-only search, saved views, filters, sorting, pagination, and temporary alert-preference controls.
- `EvidenceLine`: category-level investigation state.
- `PlannedPage`: explicit non-operational state for unimplemented modules.

The application shell includes responsive sidebar navigation, global search/command palette with keyboard focus handling, status labels, and toast feedback. Domain contracts live in `src/domain/intelligence.ts`. Overview and token/scan components remain colocated in `src/App.tsx`; further extraction into page/component modules is an outstanding maintainability task.
