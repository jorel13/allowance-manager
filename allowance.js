// allowance.js
// Date logic for weekly allowances. Kept free of Electron and file access so it can be tested.

// Computes a child's age on a given reference date.
function getAge(birthDate, referenceDate) {
    let age = referenceDate.getFullYear() - birthDate.getFullYear();
    const m = referenceDate.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && referenceDate.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

// Returns the first Friday (at local midnight) on or after a given date.
function getFirstFriday(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7));
    return d;
}

// Returns the most recent Friday (at local midnight) on or before the reference date.
function getLastFriday(referenceDate) {
    const d = new Date(referenceDate);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    d.setDate(d.getDate() - (day >= 5 ? day - 5 : day + 2)); // e.g. Saturday (6) -> back 1.
    return d;
}

// Local calendar-day key, so recorded dates match regardless of time of day.
function dayKey(date) {
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// Returns the Fridays that still need a Weekly Allowance transaction.
//
// - Before the earliest recorded allowance: every Friday from the start date on.
//   This is what picks up a start date that was moved earlier.
// - After the latest recorded allowance: every Friday up to lastFriday (the normal catch-up).
// - Gaps between recorded allowances are left alone, so an allowance you deleted on
//   purpose isn't added back.
function getMissingAllowanceFridays(allowanceStart, recordedDates, lastFriday) {
    const recorded = recordedDates.filter(d => !isNaN(d.getTime()));
    const earliest = recorded.length ? new Date(Math.min(...recorded)) : null;
    const latest = recorded.length ? new Date(Math.max(...recorded)) : null;
    const recordedKeys = new Set(recorded.map(dayKey));
    const end = getLastFriday(lastFriday);

    const missing = [];
    for (let friday = getFirstFriday(allowanceStart); friday <= end; friday.setDate(friday.getDate() + 7)) {
        const outsideRecorded = !earliest || friday < earliest || friday > latest;
        if (outsideRecorded && !recordedKeys.has(dayKey(friday))) {
            missing.push(new Date(friday));
        }
    }
    return missing;
}

module.exports = { getAge, getFirstFriday, getLastFriday, getMissingAllowanceFridays };
