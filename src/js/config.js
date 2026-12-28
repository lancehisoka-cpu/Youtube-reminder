(function (App) {
  App.STORAGE_KEY = 'yt_sub_reminder_v1';

  App.DEFAULT_SUB = {
    id: 'yt-premium',
    name: 'YouTube Premium',
    currency: 'R',
    amount: 81.99,
    billingDay: 14,
    leadDays: 7,
    paymentMethod: 'Visa-3090'
  };

  App.LIMITS = {
    minBillingDay: 1,
    maxBillingDay: 31,
    minLeadDays: 1,
    maxLeadDays: 14,
    defaultScheduleRows: 4,
    expandedScheduleRows: 12
  };

  App.STATUS_STYLES = {
    paid: {
      label: 'Paid',
      pillLabel: 'Cycle Paid',
      cycleLabel: 'Settled',
      pillClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20',
      badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
    },
    due: {
      label: 'Due Today',
      pillLabel: 'Due Today',
      cycleLabel: 'Due Today',
      pillClass: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/15 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/20',
      badgeClass: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
    },
    reminder: {
      label: 'Reminder',
      pillLabel: 'Reminder Active',
      cycleLabel: 'Due Soon',
      pillClass: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/20',
      badgeClass: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
    },
    upcoming: {
      label: 'Upcoming',
      pillLabel: 'On Track',
      cycleLabel: 'Active',
      pillClass: 'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-600/10 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
      badgeClass: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
    }
  };

  App.TOAST_STYLES = {
    info: 'bg-zinc-900 text-white border-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-200',
    warning: 'bg-amber-50 text-amber-950 border-amber-200 dark:bg-amber-950/90 dark:text-amber-100 dark:border-amber-800',
    success: 'bg-emerald-50 text-emerald-950 border-emerald-200 dark:bg-emerald-950/90 dark:text-emerald-100 dark:border-emerald-800'
  };
})((window.YTReminder = window.YTReminder || {}));
