# Frontend Architecture

Status: IN PROGRESS

## Current foundation

- React + TypeScript + Vite.
- `src/App.tsx` contains the first application shell and the initial Overview, Token Intelligence, Quick Scan, and planned-module views.
- `src/mintValidation.js` validates Base58 address shape only. It does not verify a token account or Mint on-chain.
- Data shown in the overview and sample token case is fictional, local demo content. The UI explicitly states that no provider is connected.
- No backend, provider adapter, authentication, browser extension, wallet connection, or live market feed is implemented.

## Direction

Keep UI components dependent on typed domain data and a service boundary. When real providers are selected, add explicit adapters and contracts; keep source, observation time, freshness, coverage, conflicts, and limitations attached to findings. Keep privileged keys server-side.

KALYPS remains read-only. Do not add signing, custody, wallet connections, or trade execution. Axiom integration is a later, separately scoped adapter.

## Current limitations

This is an initial frontend foundation, not a production service. Navigation for several modules currently shows planned-state screens. The command palette performs local navigation and can route a syntactically valid Mint string to the demo scan; it does not fetch external data.
