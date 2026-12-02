const test = require('node:test');
const assert = require('node:assert');
const { getPayoutSummary } = require('../payouts');

const tx = (Type, Amount, date) => ({ Type, Amount, dateObj: new Date(date) });

test('no transactions', () => {
    assert.deepStrictEqual(getPayoutSummary([]),
        { balance: 0, lastPayoutDate: null, lastPayoutAmount: null, earnedSince: 0 });
});

test('never paid out: everything earned is owed', () => {
    const s = getPayoutSummary([tx('Weekly Allowance', 10, '2026-11-06'), tx('Weekly Allowance', 10, '2026-11-13')]);
    assert.strictEqual(s.balance, 20);
    assert.strictEqual(s.lastPayoutDate, null);
    assert.strictEqual(s.earnedSince, 20);
});

test('full payout then more allowance', () => {
    const s = getPayoutSummary([
        tx('Weekly Allowance', 10, '2026-11-06'),
        tx('Weekly Allowance', 10, '2026-11-13'),
        tx('Payout', -20, '2026-11-15'),
        tx('Weekly Allowance', 10, '2026-11-20'),
        tx('Income', 0.1, '2026-11-21')
    ]);
    assert.strictEqual(s.balance, 10.1);
    assert.strictEqual(s.lastPayoutDate.getTime(), new Date('2026-11-15').getTime());
    assert.strictEqual(s.lastPayoutAmount, 20);
    assert.strictEqual(s.earnedSince, 10.1);
});

test('uses the latest payout regardless of order, and partial payouts leave a balance', () => {
    const s = getPayoutSummary([
        tx('Payout', -5, '2026-11-20'),
        tx('Weekly Allowance', 10, '2026-11-06'),
        tx('Payout', -3, '2026-11-08'),
        tx('Expense', -1, '2026-11-21')
    ]);
    assert.strictEqual(s.lastPayoutAmount, 5);
    assert.strictEqual(s.balance, 1);
    assert.strictEqual(s.earnedSince, 0);
});
