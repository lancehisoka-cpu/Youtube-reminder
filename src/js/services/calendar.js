(function (App) {
  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function formatCalendarDate(d) {
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  }

  function downloadICS(sub, dueDate) {
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const dtStart = formatCalendarDate(dueDate);
    const dtEnd = formatCalendarDate(App.date.addDays(dueDate, 1));
    const uid = `${sub.id}-${Date.now()}@yt-reminder.local`;
    const money = App.format.formatMoney(sub.currency, sub.amount);
    const summary = `${sub.name} Due (${money})`;
    const desc = `Monthly ${sub.name} renewal (${money}). Payment: ${sub.paymentMethod || 'Default method'}.`;

    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//YouTube Billing Reminder//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `RRULE:FREQ=MONTHLY;BYMONTHDAY=${sub.billingDay}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:Reminder: ${sub.name} is due in ${App.format.pluralize(sub.leadDays, 'day')}!`,
      `TRIGGER:-P${sub.leadDays}D`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sub.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-reminder.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    App.alerts.showToast(
      'Calendar File Downloaded',
      `Import into Google, Apple, or Outlook Calendar for a ${sub.leadDays}-day advance alert every month.`,
      'success'
    );
  }

  function buildGoogleCalendarUrl(sub, reminderDate, dueDate) {
    const start = formatCalendarDate(reminderDate);
    const end = formatCalendarDate(App.date.addDays(reminderDate, 1));
    const money = App.format.formatMoney(sub.currency, sub.amount);
    const leadText = App.format.pluralize(sub.leadDays, 'day');
    const title = encodeURIComponent(`Reminder: ${sub.name} due in ${leadText} (${money})`);
    const details = encodeURIComponent(
      `${sub.name} renews on day ${sub.billingDay} of every month (next due: ${App.date.formatShortDate(dueDate)}). Payment method: ${sub.paymentMethod || 'N/A'}.`
    );
    const recur = encodeURIComponent(`RRULE:FREQ=MONTHLY;BYMONTHDAY=${reminderDate.getDate()}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&recur=${recur}`;
  }

  App.calendar = {
    downloadICS,
    buildGoogleCalendarUrl
  };
})((window.YTReminder = window.YTReminder || {}));
