# Status

_Last updated: 2026-12-01_

## Current state
- Version 1.1.0 released on GitHub (`v1.1.0`, marked Latest, installer attached) and installed on the home PC.
- Moving `allowanceStartDate` earlier now backfills the missing Fridays.
- New **Payout** transaction type and Payouts panel (last paid, earned since, owed now, Pay Out Balance button).
- Balance no longer changes with the history filter; the form's default date uses the local date instead of UTC.
- 12 unit tests (`npm test`); payout flow checked end to end in the running app.

## Next steps
- Record a first Payout for each adult child so "owed now" reflects what's actually unpaid.
- Releases: `gh release create vX.Y.Z <installer> --verify-tag --notes-file <notes>` (GitHub CLI is installed and signed in).
- Possible later: proper CSV parsing (quoted commas), an option to stop tracking expenses for adult children.
