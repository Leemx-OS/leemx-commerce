# Atelier Supply — LEEMX Commerce

Independent AI-assisted LEEMX Studio engineering project. A working local website and business application for a fictional brand, not paid client work. No real payments, shipping, appointments or personal information.

## Start locally

Node.js 22.13 or later is required for built-in SQLite. No npm packages or external accounts are required.

```sh
npm test
npm start
```

Open http://127.0.0.1:8788. Set the environment variable STAFF_PASSWORD to a unique password of at least 12 characters before starting to enable staff login. On PowerShell: `$env:STAFF_PASSWORD = 'replace-with-your-own-long-password'`. Never commit a real password. PORT and DB_PATH are optional environment variables. SQLite is initialized automatically.

## Features

- Catalog with product search, category filtering, inventory and illustrated product cards.
- Persistent browser cart, server-calculated no-charge checkout, atomic stock reservation, private order lookup.
- Password-gated staff order transitions and product add/update; cancelling restores inventory.
- Eight automated domain tests covering validation, stock, lookup and transitions.

## Architecture

Browser HTML/CSS/JavaScript → Node HTTP routes → domain validation and transactions → SQLite. Source is separated into server and domain modules. Test suite uses in-memory databases and GitHub Actions.

## Scope and limitations

Loopback-only application for local evaluation. Staff access uses a server-side in-memory session and an environment-configured password. Public-facing deployment requires a proper identity provider, rate limiting, TLS, secure cookies, durable database hosting and further integration/security testing. Do not expose the local port to the internet. All data is illustrative and must not contain real customer details. No automated communication or external payments. The current implementation has not been verified in a live public production environment. This standalone implementation is separate from the earlier unfinished Lovable build; no Lovable credentials or environment files are included.

## Hosted portfolio evaluation

The showcase/ directory is a separate interactive cloud evaluation interface using the LEEMX portfolio RPC in Supabase. A browser-generated 256-bit capability identifies an isolated workspace, with hashes and database row policies separating visitors. Sample management is not production staff authentication; it only controls the visitor's own fictional workspace. No customer names or real payments are collected. The browser uses a public publishable API key, not a service-role key. Data is bounded to 20 sample records per workspace; the current database uses a fixed 1,024-slot pool per application, so collisions or capacity exhaustion may require another browser profile and eventual maintenance. Clear browser storage only if you are willing to lose access to the workspace. Public abuse resistance, retention and full production identity require additional work. The local SQLite mode above remains unchanged.

Netlify imports this repo using the root netlify.toml. The build runs the local domain tests and checks the cloud frontend syntax. Public deployment and browser end-to-end testing are separate release checks.

### Storefront release update

The hosted storefront includes an itemized pre-order summary and receipt, quantity normalization, a disabled empty-cart and in-flight checkout button, masked tracking input and a collapsed private-code disclosure. The bag clears only after the order is confirmed. Product photography is illustrative, sourced from the previously selected Unsplash image IDs; unavailable images fall back to local illustrations. The sample catalogue is fictional. New cart tests cover totals, quantity and stock constraints, stale IDs and inherited keys. Browser rendering and remote image availability still require live verification.

### Edition 01 visual refresh

The cloud storefront now uses a dark forest-green editorial hero, category tabs, visible result counts, portrait product cards and an editorial footer. The fictional product photos remain illustrative. Replacement source photographs: [ceramic vase by Sarah C](https://unsplash.com/photos/C41nZ8M4-LI), [workspace by Thuan Tran](https://unsplash.com/photos/Wmo8hpd9XhI), [chair by SCOPIC LTD](https://unsplash.com/photos/gYn12GVuCpA). The source pages identify these photographs as free under the Unsplash License. Live visual verification is still required.
