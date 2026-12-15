# Contributing

KALYPS Pro is an early-stage frontend prototype. Contributions that improve correctness, accessibility, documentation, tests, and maintainability are welcome.

Contributions incorporated into this repository are distributed under the repository's Apache-2.0 license. Do not submit work you do not have the right to license under those terms.

## Before changing code

- Check the implementation status and existing limitations in `docs/IMPLEMENTATION_STATUS.md`.
- Keep demo data explicitly labeled; never present fixtures as live Solana or provider data.
- Do not add a provider endpoint, credential, wallet connection, signature flow, custody, or trade execution without an agreed product and security design.
- Do not use the project names or branding for another product; see `TRADEMARKS.md`.
- Keep changes focused and explain user-visible behavior in the pull request.

## Local checks

```sh
npm ci
npm test
npm run build
```

## Pull requests

Include a concise description, the reason for the change, and the checks you ran. For UI changes, describe the viewport sizes and keyboard interactions you verified. Add or update focused tests for behavior changes.

Do not include API keys, access tokens, private keys, seed phrases, or other credentials in source files, screenshots, logs, or issue reports.
