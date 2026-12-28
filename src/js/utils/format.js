(function (App) {
  function clamp(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function formatMoney(currency, amount) {
    const num = Number(amount) || 0;
    return `${currency} ${num.toFixed(2)}`;
  }

  function pluralize(count, singular, plural = `${singular}s`) {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  function formatCountdown(days, pastSuffix = 'ago') {
    if (days === 0) return 'Today';
    if (days < 0) return `${Math.abs(days)}d ${pastSuffix}`;
    return `in ${days}d`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeSubscription(raw, fallbackId) {
    const { minBillingDay, maxBillingDay, minLeadDays, maxLeadDays } = App.LIMITS;
    const defaults = App.DEFAULT_SUB;
    return {
      id: raw.id || fallbackId || `sub-${Date.now()}`,
      name: String(raw.name || '').trim() || defaults.name,
      currency: String(raw.currency || '').trim().slice(0, 4) || defaults.currency,
      amount: Math.max(0, Number.isFinite(Number(raw.amount)) ? Number(raw.amount) : defaults.amount),
      billingDay: Math.round(clamp(raw.billingDay, minBillingDay, maxBillingDay, defaults.billingDay)),
      leadDays: Math.round(clamp(raw.leadDays, minLeadDays, maxLeadDays, defaults.leadDays)),
      paymentMethod: String(raw.paymentMethod || '').trim()
    };
  }

  App.format = {
    clamp,
    formatMoney,
    pluralize,
    formatCountdown,
    escapeHtml,
    normalizeSubscription
  };
})((window.YTReminder = window.YTReminder || {}));
