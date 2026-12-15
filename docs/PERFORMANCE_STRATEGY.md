# Performance Strategy

Status: PLANNED

## Current frontend decisions

- The chart is a small SVG, not an unbounded canvas or WebGL scene.
- The UI uses local fixtures and makes no polling or external market-data requests.
- The app is designed to work as a stateless frontend consuming a future API.
- Responsive layouts and reduced-motion behavior are included.

## Future requirements

- Measure scan latency and data freshness separately; sub-second results are a target to validate, not a guarantee.
- Use a backend fast path with parallel provider requests, caching with explicit TTL, request deduplication, abort handling, and honest partial-result states.
- Paginate or virtualize only when real dataset size requires it.
- Lazy-load noncritical analysis modules and avoid client-side retrieval of entire histories.
- Establish real p50/p95 performance baselines before making capacity claims. The 10,000-concurrent-user target is not currently verified.
