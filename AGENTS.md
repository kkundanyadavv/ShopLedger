# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express point-of-sale and Khata ledger app. `server.js` wires the app and mounts endpoints from `routes/`. Business logic belongs in `lib/` (pricing, tax, inventory, ledger, orders, persistence, invoices, and reports); keep route handlers focused on HTTP input/output. `config.js` holds shop, tax, inventory, coupon, and port settings. `public/` contains the browser UI (`index.html`, `js/app.js`, `css/style.css`). `data/db.json` is the local application store. `docs/` contains project documentation. There is no test directory currently.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and serves the app at `http://localhost:3000` (or `PORT`).
- `npm test` is currently a placeholder that exits with “no test specified”; do not treat it as a passing test suite.
- There is no build, lint, or formatting script configured. Preserve the existing plain JavaScript and static asset workflow.

## Coding Style & Naming Conventions

Follow the existing CommonJS style (`require`, `module.exports`), two-space indentation, semicolons, and single-quoted strings. Use lowercase filenames such as `pricing.js`; use descriptive camelCase for functions and variables. Keep shared business rules in `lib/` rather than duplicating them across routes or the browser. Preserve monetary rounding behavior and add validation at API boundaries when changing request handling.

## Testing Guidelines

No automated tests or coverage requirements are configured. For changes to pricing, GST, coupons, inventory, or Khata behavior, review both the affected route and its library callers. When adding tests, use a dedicated `test/` directory and document a runnable command in `package.json`.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase, descriptive summaries (for example, `support hsn gst slabs and coupon maxDiscount caps`). Follow that style and describe the behavior changed. Pull requests should explain the change and its user-visible impact, list validation performed (or state that no automated tests exist), and include screenshots for browser UI changes. Link related issues when available.

## Security & Data Handling

Do not commit secrets or real customer data. `config.js` contains deployment-sensitive values, and `data/db.json` stores customer and transaction records. Keep changes to the sample data deliberate, and avoid exposing the admin export key in URLs, logs, or screenshots.
