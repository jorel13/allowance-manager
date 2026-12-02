// payouts.js
// Summarises a child's transactions for the "what do I owe them" view.
// Each transaction is { Type, Amount (number), dateObj (Date) }.

function getPayoutSummary(transactions) {
    const balance = transactions.reduce((sum, tx) => sum + tx.Amount, 0);

    let lastPayout = null;
    for (const tx of transactions) {
        if (tx.Type === 'Payout' && (!lastPayout || tx.dateObj > lastPayout.dateObj)) {
            lastPayout = tx;
        }
    }

    // Money that came in (allowance and income) since the last payout.
    const earnedSince = transactions
        .filter(tx => tx.Amount > 0 && (!lastPayout || tx.dateObj > lastPayout.dateObj))
        .reduce((sum, tx) => sum + tx.Amount, 0);

    return {
        balance: Math.round(balance * 100) / 100,
        lastPayoutDate: lastPayout ? lastPayout.dateObj : null,
        lastPayoutAmount: lastPayout ? Math.abs(lastPayout.Amount) : null,
        earnedSince: Math.round(earnedSince * 100) / 100
    };
}

module.exports = { getPayoutSummary };
