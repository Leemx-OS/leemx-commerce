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
