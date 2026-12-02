# Decisions

## 2026-12-01 – Backfill only before the first recorded allowance
When the allowance start date moves earlier, the catch-up adds the Fridays between the start date and the first recorded allowance, plus the usual Fridays after the latest one. It does not fill gaps between recorded allowances.
**Why:** filling every gap would re-add allowances deleted on purpose, on every launch.

## 2026-12-01 – Payouts are their own transaction type, not an expense
Transfers to a child's own account are recorded as `Payout` (negative amount).
**Why:** an expense gets the balance right but can't be told apart from spending, so there'd be no reliable "last paid" date. A separate type gives a last-paid summary and its own filter, and tithing (positive income only) is unaffected.

## 2026-12-01 – Payout available for every child; full balance by default
The Pay Out Balance button pre-fills the full balance and today's date; the amount can be edited for partial payouts. Expense tracking stays available.
**Why:** simplest version that fits both adult children (paid out) and younger ones (unchanged).
