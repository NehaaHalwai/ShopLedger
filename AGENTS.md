# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express point-of-sale, inventory, Khata ledger, and GST invoicing app. `server.js` wires the app and serves the browser UI from `public/` (`index.html`, `js/app.js`, `css/style.css`). HTTP handlers live in `routes/`; shared business logic lives in `lib/` (pricing, tax, coupons, inventory, ledger, orders, reports, invoice rendering, and JSON storage). `config.js` contains shop and business rules. `data/db.json` is the local data store. `docs/architecture.svg` maps the architecture and checkout flow. There is no test directory or test framework currently.

## Build, Test, and Development Commands

- `npm start` — run the Express app locally at the configured port (default `3000`).
- `npm test` — currently a placeholder that exits with “no test specified”; do not treat it as a passing test suite.

There is no build or lint command defined in `package.json`. Dependencies are Express and body-parser.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use lower camel case for functions and variables, descriptive filenames such as `gst-reconciliation` only where route paths require it, and keep request handling in routers while reusable business rules belong in `lib/`. Avoid introducing a formatter or lint configuration without a repository-level need.

## Testing Guidelines

No automated tests or coverage requirements are configured. For behavior changes, manually exercise the affected flow locally and inspect the resulting JSON records carefully. When adding tests, first choose and document a test framework and provide a runnable script in `package.json`.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive summaries (for example, `customer khata credit ledger and order cancellation`); no stricter convention is evident. Keep commits focused. Pull requests should describe the user-visible change, note affected API routes or data behavior, include verification steps, and provide screenshots for UI changes. Call out any change to `data/db.json` structure or billing calculations.

## Security & Data Handling

`data/db.json` is rewritten as a whole by `lib/store.js`; take care with concurrent writes and preserve its existing structure. Do not commit real customer data, credentials, or secrets. Review the hard-coded admin key and ensure protected endpoints are not exposed without appropriate access controls.
