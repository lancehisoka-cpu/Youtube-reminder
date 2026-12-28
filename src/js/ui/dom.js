(function (App) {
  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, text) {
    const el = byId(id);
    if (el) el.textContent = text;
  }

  function toggleHidden(id, isHidden) {
    const el = byId(id);
    if (el) el.classList.toggle('hidden', Boolean(isHidden));
  }

  function buildViewContext() {
    const { state } = App;
    const { getNextCycleDates, diffDays, getCycleKey, getCycleStatus, buildScheduleRows } = App.date;
    const sub = App.getActiveSub();
    const refDate = App.getReferenceDate();
    const { prevDue, due, reminder } = getNextCycleDates(sub, refDate);
    const daysUntilDue = diffDays(due, refDate);
    const daysUntilReminder = diffDays(reminder, refDate);
    const cycleKey = getCycleKey(sub.id, due);
    const isPaid = Boolean(state.paidCycles[cycleKey]);
    const status = getCycleStatus(daysUntilDue, sub.leadDays, isPaid);

    const totalCycleDays = Math.max(1, diffDays(due, prevDue));
    const elapsedDays = Math.max(0, Math.min(totalCycleDays, diffDays(refDate, prevDue)));
    const progressPct = Math.round((elapsedDays / totalCycleDays) * 100);
    const reminderOffsetDays = Math.max(0, Math.min(totalCycleDays, diffDays(reminder, prevDue)));
    const reminderMarkerPct = Math.round((reminderOffsetDays / totalCycleDays) * 100);

    const allRows = buildScheduleRows(
      sub,
      due,
      refDate,
      state.paidCycles,
      App.LIMITS.expandedScheduleRows
    );

    return {
      sub,
      refDate,
      prevDue,
      due,
      reminder,
      daysUntilDue,
      daysUntilReminder,
      cycleKey,
      isPaid,
      status,
      progressPct,
      reminderMarkerPct,
      allRows
    };
  }

  App.dom = {
    byId,
    setText,
    toggleHidden,
    buildViewContext
  };
})((window.YTReminder = window.YTReminder || {}));
