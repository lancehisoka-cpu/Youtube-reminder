(function (App) {
  const MS_PER_DAY = 86400000;

  function toLocalMidnight(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function parseYMD(str) {
    if (!str) return null;
    const parts = str.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatYMD(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
  }

  function clampedDate(year, monthIndex, day) {
    const maxDay = daysInMonth(year, monthIndex);
    return new Date(year, monthIndex, Math.min(day, maxDay));
  }

  function shiftMonth(year, monthIndex, delta) {
    const total = year * 12 + monthIndex + delta;
    const nextYear = Math.floor(total / 12);
    const nextMonth = ((total % 12) + 12) % 12;
    return { year: nextYear, month: nextMonth };
  }

  function addDays(date, days) {
    const d = toLocalMidnight(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  function diffDays(a, b) {
    return Math.round((toLocalMidnight(a) - toLocalMidnight(b)) / MS_PER_DAY);
  }

  function formatShortDate(d) {
    return d.toLocaleDateString('en-ZA', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function formatCompactDate(d) {
    return d.toLocaleDateString('en-ZA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function formatMonthYear(d) {
    return d.toLocaleDateString('en-ZA', { month: 'short', year: 'numeric' });
  }

  function getCycleKey(subId, dueDate) {
    const y = dueDate.getFullYear();
    const m = String(dueDate.getMonth() + 1).padStart(2, '0');
    return `${subId}-${y}-${m}`;
  }

  function getNextCycleDates(sub, refDate) {
    let year = refDate.getFullYear();
    let month = refDate.getMonth();
    let due = clampedDate(year, month, sub.billingDay);

    if (diffDays(due, refDate) < 0) {
      const next = shiftMonth(year, month, 1);
      due = clampedDate(next.year, next.month, sub.billingDay);
    }

    const prev = shiftMonth(due.getFullYear(), due.getMonth(), -1);
    const prevDue = clampedDate(prev.year, prev.month, sub.billingDay);
    const reminder = addDays(due, -sub.leadDays);

    return { prevDue, due, reminder };
  }

  function getCycleStatus(daysUntilDue, leadDays, isPaid) {
    if (isPaid) return 'paid';
    if (daysUntilDue === 0) return 'due';
    if (daysUntilDue <= leadDays) return 'reminder';
    return 'upcoming';
  }

  function buildScheduleRows(sub, startDue, refDate, paidCycles, count) {
    const rows = [];
    for (let i = 0; i < count; i++) {
      const { year, month } = shiftMonth(startDue.getFullYear(), startDue.getMonth(), i);
      const due = clampedDate(year, month, sub.billingDay);
      const reminder = addDays(due, -sub.leadDays);
      const key = getCycleKey(sub.id, due);
      const isPaid = Boolean(paidCycles[key]);
      const daysUntilDue = diffDays(due, refDate);
      const status = getCycleStatus(daysUntilDue, sub.leadDays, isPaid);
      rows.push({
        index: i,
        key,
        due,
        reminder,
        isPaid,
        isCurrent: i === 0,
        daysUntilDue,
        status
      });
    }
    return rows;
  }

  App.date = {
    toLocalMidnight,
    parseYMD,
    formatYMD,
    daysInMonth,
    clampedDate,
    shiftMonth,
    addDays,
    diffDays,
    formatShortDate,
    formatCompactDate,
    formatMonthYear,
    getCycleKey,
    getNextCycleDates,
    getCycleStatus,
    buildScheduleRows
  };
})((window.YTReminder = window.YTReminder || {}));
