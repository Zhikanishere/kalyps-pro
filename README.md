# KALYPS Pro

**SEE BEYOND THE TOKEN.**

KALYPS Pro is an evidence-first Solana Trading Intelligence product by MAXTECH. This repository currently contains the initial frontend foundation; it is not connected to live market data or provider services.

## Run locally

```sh
npm install
npm run dev
```

## Verify

```sh
npm test
npm run build
```

Overview, Token Intelligence, Quick Scan, and Watchlist are frontend demo experiences. All sample market and token details are fictional fixtures. The Watchlist filters, sorting, pagination, and alert-preference switches are local UI state only; no data is saved or refreshed.

Quick Scan validates address format and displays a demo-only response; it does not query Solana or confirm that an address is a Mint. Other navigation destinations remain planned.

KALYPS is read-only. Wallet custody, private keys, signatures, and trade execution are out of scope.

See `docs/` for the design system, frontend architecture, component inventory, performance strategy, and implementation status.
