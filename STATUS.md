# Status

_Last updated: 2026-12-01_

## Current state
- Version 1.1.0 on branch `feature/payouts` (built on `fix/backdated-allowance`). Not merged to main, not released.
- Moving `allowanceStartDate` earlier now backfills the missing Fridays.
- New **Payout** transaction type and Payouts panel (last paid, earned since, owed now, Pay Out Balance button).
- Balance no longer changes with the history filter; the form's default date uses the local date instead of UTC.
- 12 unit tests (`npm test`); payout flow checked end to end in the running app.

## Next steps
- Try 1.1.0 with real data, then "ship it": merge to main, build the installer, create a GitHub release.
- Possible later: proper CSV parsing (quoted commas), an option to stop tracking expenses for adult children.
