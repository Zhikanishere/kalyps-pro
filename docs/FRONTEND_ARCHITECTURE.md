# Frontend Architecture

Status: IN PROGRESS

## Current foundation

- React + TypeScript + Vite.
- `src/App.tsx` currently coordinates the application shell, page selection, Overview, Token Intelligence, Quick Scan, and planned-module views. `src/pages/WatchlistPage.tsx` contains the interactive demo watchlist; PageHeader is shared from `src/components/`.
- `src/mintValidation.js` validates Base58 address shape only. It does not verify a token account or Mint on-chain.
- `src/domain/intelligence.ts` defines typed contracts for evidence, provider observations, freshness, confidence, conflicts, token/market/holder/wallet/developer data, scans, reports, and exitability estimates.
- `src/domain/watchlist.js` contains clearly labeled fictional data and pure filter/sort logic for the demo watchlist.
- `src/services/quickScanService.js` implements the typed scan service boundary and its local demo adapter. The demo adapter makes no network calls and returns explicit `INSUFFICIENT_DATA` / `NOT_CONNECTED` states with no evidence.
- Data shown in the overview and sample token case is fictional, local demo content. The UI explicitly states that no provider is connected.
- No backend, provider adapter, authentication, browser extension, wallet connection, or live market feed is implemented.

## Direction

Keep UI components dependent on typed domain data and a service boundary. Replace the demo adapter only after providers and backend contracts are selected; do not invent endpoints. Keep source, observation time, freshness, coverage, conflicts, and limitations attached to findings. Keep privileged keys server-side.

KALYPS remains read-only. Do not add signing, custody, wallet connections, or trade execution. Axiom integration is a later, separately scoped adapter.

## Current limitations

This is an initial frontend foundation, not a production service. Navigation for several modules currently shows planned-state screens. The command palette performs local navigation and can route a syntactically valid Mint string to the demo scan; it does not fetch external data.
