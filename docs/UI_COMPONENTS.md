# UI Components

Status: IN PROGRESS

The first interface currently defines reusable pieces in `src/App.tsx`:

- `PageHeader`: shared page title, eyebrow, description, and action.
- `MetricCard`: labeled value, state, and metadata.
- `MarketChart`: lightweight SVG illustration; demo-only.
- `ActivityRow` and `ProviderRow`: status-aware feed and provider presentation.
- `QuickScan`: manual input, format feedback, demo-state handling, and evidence limitations.
- `EvidenceLine`: category-level investigation state.
- `PlannedPage`: explicit non-operational state for unimplemented modules.

The application shell includes responsive sidebar navigation, global search/command palette, status labels, and toast feedback. Additional modules should reuse these patterns and be split into dedicated files as the interface grows.
