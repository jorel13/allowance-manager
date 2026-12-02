# Status

_Last updated: 2026-12-01_

## Current state
- Version 1.1.0 merged to main and tagged `v1.1.0`. Installer built locally (`dist\Allowance Manager Setup 1.1.0.exe`); GitHub release still to be created.
- Moving `allowanceStartDate` earlier now backfills the missing Fridays.
- New **Payout** transaction type and Payouts panel (last paid, earned since, owed now, Pay Out Balance button).
- Balance no longer changes with the history filter; the form's default date uses the local date instead of UTC.
- 12 unit tests (`npm test`); payout flow checked end to end in the running app.

## Next steps
- Create the v1.1.0 GitHub release and attach the installer.
- Install 1.1.0 over 1.0.0 (back up `%APPDATA%\allowance-manager` first) and check the backfill and payouts on real data.
- Possible later: proper CSV parsing (quoted commas), an option to stop tracking expenses for adult children.
