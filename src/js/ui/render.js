(function (App) {
  function renderHeaderControls(ctx) {
    const { state } = App;
    const { byId, setText, toggleHidden } = App.dom;
    const isDark = state.theme === 'dark';

    setText('header-subtitle', `${App.format.pluralize(ctx.sub.leadDays, 'day')} advance alerts`);
    toggleHidden('theme-sun-icon', !isDark);
    toggleHidden('theme-moon-icon', isDark);

    toggleHidden('sound-on-icon', !state.soundEnabled);
    toggleHidden('sound-off-icon', state.soundEnabled);
    setText('sound-label', state.soundEnabled ? 'Sound On' : 'Muted');

    toggleHidden('preview-drawer', !state.previewDrawerOpen);
    const previewBtn = byId('preview-toggle-btn');
    if (previewBtn) {
      previewBtn.setAttribute('aria-expanded', String(state.previewDrawerOpen));
      previewBtn.className = `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
        state.previewDrawerOpen || state.simulatedDate
          ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
          : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80'
      }`;
    }

    const isSimulating = Boolean(state.simulatedDate);
    toggleHidden('sim-active-bar', !isSimulating);
    if (isSimulating) {
      setText('sim-active-date', App.date.formatShortDate(ctx.refDate));
    }

    const simInput = byId('sim-date-input');
    if (simInput) simInput.value = App.date.formatYMD(ctx.refDate);
    setText('sim-reminder-btn', `${ctx.sub.leadDays}d Before`);

    document.querySelectorAll('.sim-btn').forEach((btn) => {
      const mode = btn.getAttribute('data-sim');
      let isActive = false;
      if (mode === 'today' && !state.simulatedDate) isActive = true;
      if (mode === 'reminder' && state.simulatedDate === App.date.formatYMD(ctx.reminder)) isActive = true;
      if (mode === 'due' && state.simulatedDate === App.date.formatYMD(ctx.due)) isActive = true;
      btn.className = `sim-btn px-2.5 py-1 rounded-lg font-medium transition-colors ${
        isActive
          ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-700 dark:text-white'
          : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
      }`;
    });
  }

  function renderPlanSwitcher(ctx) {
    const { subscriptions } = App.state;
    const { byId, setText, toggleHidden } = App.dom;
    const hasMultiple = subscriptions.length > 1;
    toggleHidden('plan-switcher-wrap', !hasMultiple);
    if (!hasMultiple) return;

    const tabsEl = byId('sub-tabs');
    tabsEl.innerHTML = subscriptions
      .map((item) => {
        const active = item.id === ctx.sub.id;
        const cls = active
          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
          : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800';
        return `<button type="button" data-sub-id="${App.format.escapeHtml(item.id)}" class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${cls}">${App.format.escapeHtml(item.name)}</button>`;
      })
      .join('');

    const currencies = new Set(subscriptions.map((s) => s.currency));
    if (currencies.size === 1) {
      const total = subscriptions.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
      setText('total-spend', `Total: ${App.format.formatMoney(ctx.sub.currency, total)} / mo`);
    } else {
      setText('total-spend', `${subscriptions.length} plans`);
    }
  }

  function renderAlertBanner(ctx, forceShowBanner) {
    const { state } = App;
    const { byId, setText, toggleHidden } = App.dom;
    const { formatMoney, pluralize } = App.format;
    const { formatShortDate } = App.date;

    const inWindow = !ctx.isPaid && ctx.daysUntilDue <= ctx.sub.leadDays;
    const shouldShow = forceShowBanner || (inWindow && state.dismissedBannerCycle !== ctx.cycleKey);
    toggleHidden('alert-banner', !shouldShow);
    if (!shouldShow) return;

    const banner = byId('alert-banner');
    const iconWrap = byId('alert-icon-wrap');
    const badge = byId('alert-badge');
    const money = formatMoney(ctx.sub.currency, ctx.sub.amount);
    const paymentNote = ctx.sub.paymentMethod ? ` via ${ctx.sub.paymentMethod}` : '';

    if (ctx.daysUntilDue === 0) {
      banner.className =
        'rounded-2xl border p-4 sm:p-5 bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-500/10 dark:border-rose-500/25 dark:text-rose-100';
      iconWrap.className = 'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-rose-600 text-white';
      badge.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-200/80 text-rose-900 dark:bg-rose-500/25 dark:text-rose-200';
      setText('alert-badge', 'Due Today');
      setText('alert-title', `${ctx.sub.name} renews today`);
      setText('alert-message', `${money} is scheduled for today (${formatShortDate(ctx.due)})${paymentNote}.`);
    } else {
      banner.className =
        'rounded-2xl border p-4 sm:p-5 bg-amber-50 border-amber-200 text-amber-950 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-100';
      iconWrap.className = 'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500 text-white';
      badge.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 dark:bg-amber-500/25 dark:text-amber-200';
      const daysLabel = pluralize(ctx.daysUntilDue, 'day');
      setText('alert-badge', ctx.daysUntilDue <= ctx.sub.leadDays ? `${daysLabel} left` : 'Alert Preview');
      setText('alert-title', `${ctx.sub.name} — due in ${daysLabel}`);
      setText('alert-message', `Heads up: ${money} will be billed on ${formatShortDate(ctx.due)}${paymentNote}.`);
    }
  }

  function renderNotificationStatus() {
    const { byId, setText } = App.dom;
    const dot = byId('notif-dot');

    if (!('Notification' in window)) {
      setText('notif-status-text', 'Alerts Unsupported');
      if (dot) dot.className = 'w-1.5 h-1.5 rounded-full bg-zinc-400';
    } else if (Notification.permission === 'granted') {
      setText('notif-status-text', 'Browser Alerts On');
      if (dot) dot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-500';
    } else if (Notification.permission === 'denied') {
      setText('notif-status-text', 'Alerts Blocked');
      if (dot) dot.className = 'w-1.5 h-1.5 rounded-full bg-rose-500';
    } else {
      setText('notif-status-text', 'Browser Alerts');
      if (dot) dot.className = 'w-1.5 h-1.5 rounded-full bg-zinc-400';
    }
  }

  function renderHeroCard(ctx) {
    const { byId, setText, toggleHidden } = App.dom;
    const { formatMoney, pluralize, formatCountdown } = App.format;
    const { formatShortDate } = App.date;
    const statusStyle = App.STATUS_STYLES[ctx.status];

    const statusPill = byId('status-pill');
    statusPill.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle.pillClass}`;
    setText('status-pill-text', statusStyle.pillLabel);

    const hasPayment = Boolean(ctx.sub.paymentMethod && ctx.sub.paymentMethod.trim());
    toggleHidden('payment-badge', !hasPayment);
    if (hasPayment) setText('payment-badge', ctx.sub.paymentMethod);

    setText('hero-plan-name', ctx.sub.name);
    setText('hero-billing-day', String(ctx.sub.billingDay));
    setText('hero-lead-days', pluralize(ctx.sub.leadDays, 'day'));
    setText('hero-amount', formatMoney(ctx.sub.currency, ctx.sub.amount));
    setText('hero-annual', `${formatMoney(ctx.sub.currency, ctx.sub.amount * 12)} / yr`);

    setText('kpi-reminder-date', formatShortDate(ctx.reminder));
    setText('kpi-reminder-countdown', formatCountdown(ctx.daysUntilReminder));
    setText('kpi-reminder-sub', `${pluralize(ctx.sub.leadDays, 'day')} before due date`);

    setText('kpi-due-date', formatShortDate(ctx.due));
    setText('kpi-due-countdown', formatCountdown(ctx.daysUntilDue));
    setText('kpi-due-sub', ctx.isPaid ? 'Settled for this cycle' : 'Monthly auto-debit');

    const heroPaidBtn = byId('hero-mark-paid-btn');
    if (heroPaidBtn) {
      heroPaidBtn.textContent = ctx.isPaid ? 'Paid ✓' : 'Mark Paid';
      heroPaidBtn.className = ctx.isPaid
        ? 'px-3 py-1.5 rounded-xl text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 transition-colors shrink-0'
        : 'px-3 py-1.5 rounded-xl text-xs font-semibold border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-white dark:hover:text-zinc-900 transition-colors shrink-0';
    }

    setText('kpi-cycle-pct', `${ctx.progressPct}%`);
    setText('kpi-cycle-label', statusStyle.cycleLabel);
    byId('cycle-progress-bar').style.width = `${ctx.progressPct}%`;
    byId('cycle-reminder-marker').style.left = `${ctx.reminderMarkerPct}%`;

    byId('gcal-link').href = App.calendar.buildGoogleCalendarUrl(ctx.sub, ctx.reminder, ctx.due);
    renderNotificationStatus();
  }

  function renderSchedule(ctx) {
    const { state } = App;
    const { byId, setText } = App.dom;
    const { formatMoney, escapeHtml } = App.format;
    const { formatMonthYear, formatCompactDate } = App.date;

    const paidCount = ctx.allRows.filter((r) => r.isPaid).length;
    setText('schedule-summary', `${paidCount} of ${ctx.allRows.length} marked paid`);

    const visibleCount = state.scheduleExpanded
      ? App.LIMITS.expandedScheduleRows
      : App.LIMITS.defaultScheduleRows;
    setText(
      'schedule-expand-btn',
      state.scheduleExpanded ? 'Show fewer' : `Show all ${App.LIMITS.expandedScheduleRows} months`
    );

    const visibleRows = ctx.allRows.slice(0, visibleCount);
    const listEl = byId('schedule-list');
    listEl.innerHTML = visibleRows
      .map((row) => {
        const badgeStyle = App.STATUS_STYLES[row.status];
        const btnClass = row.isPaid
          ? 'border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800'
          : 'border-zinc-200 text-zinc-800 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-white dark:hover:text-zinc-900';

        return `
          <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="text-sm font-semibold">${escapeHtml(formatMonthYear(row.due))}</span>
                ${row.isCurrent ? '<span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">Next</span>' : ''}
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${badgeStyle.badgeClass}">${badgeStyle.label}</span>
              </div>
              <div class="text-xs text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
                Remind ${escapeHtml(formatCompactDate(row.reminder))} &rarr; Due ${escapeHtml(formatCompactDate(row.due))}
              </div>
            </div>

            <div class="flex items-center justify-between sm:justify-end gap-3 shrink-0">
              <span class="text-sm font-semibold tabular-nums">${escapeHtml(formatMoney(ctx.sub.currency, ctx.sub.amount))}</span>
              <button type="button" data-cycle-key="${escapeHtml(row.key)}" class="toggle-paid-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${btnClass}">
                ${row.isPaid ? 'Undo' : 'Mark Paid'}
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function render(forceShowBanner = false) {
    const ctx = App.dom.buildViewContext();
    renderHeaderControls(ctx);
    renderPlanSwitcher(ctx);
    renderAlertBanner(ctx, forceShowBanner);
    renderHeroCard(ctx);
    renderSchedule(ctx);
  }

  App.render = render;
})((window.YTReminder = window.YTReminder || {}));
