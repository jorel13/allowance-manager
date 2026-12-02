const test = require('node:test');
const assert = require('node:assert');
const { getFirstFriday, getLastFriday, getMissingAllowanceFridays } = require('../allowance');

// Local-midnight date, the same way catch-up records them.
const d = (s) => { const [y, m, day] = s.split('-').map(Number); return new Date(y, m - 1, day); };
// Round-trip through ISO, as the CSV does.
const recorded = (...days) => days.map(s => new Date(d(s).toISOString()));
const keys = (dates) => dates.map(x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`);

test('first Friday on or after a date', () => {
    assert.deepStrictEqual(keys([getFirstFriday(d('2025-01-03'))]), ['2025-01-03']); // already Friday
    assert.deepStrictEqual(keys([getFirstFriday(d('2025-01-04'))]), ['2025-01-10']);
});

test('last Friday on or before a date', () => {
    assert.deepStrictEqual(keys([getLastFriday(d('2025-01-10'))]), ['2025-01-10']);
    assert.deepStrictEqual(keys([getLastFriday(d('2025-01-09'))]), ['2025-01-03']);
});

test('no history: every Friday from the start date', () => {
    const got = getMissingAllowanceFridays(d('2025-01-01'), [], d('2025-01-20'));
    assert.deepStrictEqual(keys(got), ['2025-01-03', '2025-01-10', '2025-01-17']);
});

test('normal catch-up after the latest recorded allowance', () => {
    const got = getMissingAllowanceFridays(d('2025-01-03'), recorded('2025-01-03', '2025-01-10'), d('2025-01-25'));
    assert.deepStrictEqual(keys(got), ['2025-01-17', '2025-01-24']);
});

test('start date moved earlier backfills the weeks before the first allowance', () => {
    const got = getMissingAllowanceFridays(d('2024-12-15'), recorded('2025-01-03', '2025-01-10'), d('2025-01-11'));
    assert.deepStrictEqual(keys(got), ['2024-12-20', '2024-12-27']);
});

test('nothing to add when up to date', () => {
    const got = getMissingAllowanceFridays(d('2025-01-03'), recorded('2025-01-03', '2025-01-10'), d('2025-01-16'));
    assert.deepStrictEqual(got, []);
});

test('a deliberately deleted week in the middle is not re-added', () => {
    const got = getMissingAllowanceFridays(d('2025-01-03'), recorded('2025-01-03', '2025-01-17'), d('2025-01-17'));
    assert.deepStrictEqual(got, []);
});

test('start date moved later does not remove or add anything', () => {
    const got = getMissingAllowanceFridays(d('2025-01-10'), recorded('2025-01-03', '2025-01-10'), d('2025-01-16'));
    assert.deepStrictEqual(got, []);
});
