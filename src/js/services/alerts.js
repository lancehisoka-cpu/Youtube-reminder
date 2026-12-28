(function (App) {
  function playChime() {
    if (!App.state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25].forEach((freq, idx) => {
        const start = now + idx * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    } catch (e) {}
  }

  function showToast(title, message, tone = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toneClass = App.TOAST_STYLES[tone] || App.TOAST_STYLES.info;
    const toast = document.createElement('div');
    toast.className = `toast-enter pointer-events-auto rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-sm transition-all duration-200 ${toneClass}`;
    toast.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="text-xs font-semibold">${App.format.escapeHtml(title)}</div>
          <div class="text-xs opacity-85 mt-0.5 leading-relaxed">${App.format.escapeHtml(message)}</div>
        </div>
        <button type="button" class="text-sm leading-none opacity-60 hover:opacity-100 px-1" aria-label="Dismiss notification">&times;</button>
      </div>
    `;
    toast.querySelector('button').addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 4500);
  }

  function triggerAlertExperience(sub, dueDate, daysLeft, isTest = false) {
    playChime();
    const money = App.format.formatMoney(sub.currency, sub.amount);
    const msg =
      daysLeft === 0
        ? `${sub.name} (${money}) is due today.`
        : `${sub.name} (${money}) is due in ${App.format.pluralize(daysLeft, 'day')} on ${App.date.formatShortDate(dueDate)}.`;
    showToast(isTest ? 'Test Reminder Alert' : 'Subscription Reminder', msg, 'warning');

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`${sub.name} Reminder`, { body: msg });
      } catch (e) {}
    }
  }

  App.alerts = {
    playChime,
    showToast,
    triggerAlertExperience
  };
})((window.YTReminder = window.YTReminder || {}));
