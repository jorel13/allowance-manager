# Allowance Manager

Electron desktop app (Windows) that tracks children's allowance in a CSV file.

## Layout
- `main.js` – main process: config loading, weekly allowance catch-up on startup and on config change, IPC for add/delete transaction.
- `allowance.js` – pure date logic for weekly allowances (which Fridays are missing). Unit-tested.
- `payouts.js` – pure payout summary (last paid, earned since, balance). Unit-tested.
- `renderer.js` / `index.html` – main window UI (nodeIntegration on, reads the CSV directly).
- `config-editor.*` – File → Edit Config window.
- `transactionmanager.js` – appends rows to `transactions.csv` via csv-writer.

## Data
- Dev (`npm start`): `config.json` and `transactions.csv` in the project folder (gitignored).
- Installed: `%APPDATA%\allowance-manager\`.
- CSV columns: ID, Date (ISO), Child, Type (`Weekly Allowance` | `Income` | `Expense` | `Payout`), Amount (signed), Note.
- The CSV is parsed with a naive `split(',')`; Note is the last column, so commas in notes only affect Note.

## Commands
- `npm test` – node:test unit tests in `test/`.
- `npm start` – run from source.
- `npm run build:win` – NSIS installer into `dist/`. Bump `version` in package.json for every build that gets installed.

## Conventions
- Files use CRLF line endings; edit with the Edit tool rather than scripted replaces.
- Keep date logic in pure modules with tests; dates for allowances are local midnight.
- Update README, STATUS.md and Docs/Decisions.md with each feature.
