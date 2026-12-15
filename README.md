# KALYPS Pro

**See beyond the token.**

KALYPS Pro is an early-stage, read-only frontend for investigating Solana tokens through evidence, source freshness, and explicit limitations. This repository contains a working interface prototype—not a live intelligence service.

> **Current status:** Demo fixtures only. No Solana RPC, market-data provider, backend, authentication, or production hosting is connected. Values shown in the Overview and example token view are fictional and labeled as demo data.

## What works today

- Responsive application shell with keyboard-accessible navigation and command palette.
- Overview with clearly labeled static demo market fixtures.
- Quick Scan input with Base58-format validation and cancellable demo flow. It does not confirm that an address is a token mint or fetch on-chain data; the demo adapter reports insufficient data.
- Watchlist demo with search, filters, sorting, pagination, and temporary, local-only alert preferences.
- Typed frontend contracts for evidence, freshness, confidence, conflicts, and future API results.

Several navigation destinations are planned placeholders. See [implementation status](docs/IMPLEMENTATION_STATUS.md) for what is and is not implemented.

## Product and safety boundaries

KALYPS is intended to be read-only decision support. This frontend does not connect wallets, request signatures or secrets, custody assets, or execute trades. Do not treat demo values or interface estimates as financial advice or verified token intelligence.

## Run locally

Requirements: Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

## Verify changes

```sh
npm test
npm run build
```

GitHub Actions runs these checks for pushes to `main` and pull requests.

## Project map

| Path | Purpose |
| --- | --- |
| `src/App.tsx` | Application shell, Overview, Token Intelligence example, and Quick Scan |
| `src/pages/WatchlistPage.tsx` | Interactive demo Watchlist |
| `src/domain/` | Typed product and demo-domain contracts |
| `src/services/` | Frontend service boundary and local Quick Scan demo adapter |
| `docs/` | Design system, architecture, component inventory, performance strategy, and implementation status |
| `tests/` | Node test-runner coverage for address validation, demo scan behavior, and Watchlist logic |

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change. Keep sample data visibly fictional, avoid inventing provider integrations, and preserve the read-only product boundary.

## Maintainer and license

Maintained by **Zero (MAXTECH)** · [X profile](https://x.com/Zerosol0).

Source code and documentation are licensed under [Apache-2.0](LICENSE). The license allows reuse and modification subject to its terms. The **MAXTECH**, **KALYPS**, and **KALYPS Pro** names and associated branding are not licensed for use as another product's brand; see [TRADEMARKS.md](TRADEMARKS.md). This does not prevent others from building similar software under a different name, and it does not claim that the marks are registered.
