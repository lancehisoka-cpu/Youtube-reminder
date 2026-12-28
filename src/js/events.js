(function (App) {
  function handleMarkCurrentCyclePaid(toggle = false) {
    const ctx = App.dom.buildViewContext();
    const monthLabel = App.date.formatMonthYear(ctx.due);
    if (toggle) {
      const nowPaid = App.actions.toggleCyclePaid(ctx.cycleKey);
      App.alerts.showToast(
        nowPaid ? 'Marked as Paid' : 'Marked Unpaid',
        `${ctx.sub.name} for ${monthLabel} ${nowPaid ? 'marked paid' : 'reset to upcoming'}.`,
        nowPaid ? 'success' : 'info'
      );
    } else {
      App.actions.markCyclePaid(ctx.cycleKey);
      App.alerts.showToast('Marked as Paid', `${ctx.sub.name} for ${monthLabel} marked paid.`, 'success');
    }
    App.render();
  }

  function handleSimulationMode(mode) {
    const sub = App.getActiveSub();
    const realToday = App.date.toLocalMidnight(new Date());
    const { due, reminder } = App.date.getNextCycleDates(sub, realToday);

    if (mode === 'today') {
      App.state.simulatedDate = null;
      App.render();
    } else if (mode === 'reminder') {
      App.state.simulatedDate = App.date.formatYMD(reminder);
      App.state.dismissedBannerCycle = null;
      App.render();
      App.alerts.triggerAlertExperience(sub, due, sub.leadDays, false);
    } else if (mode === 'due') {
      App.state.simulatedDate = App.date.formatYMD(due);
      App.state.dismissedBannerCycle = null;
      App.render();
      App.alerts.triggerAlertExperience(sub, due, 0, false);
    }
  }

  async function handleNotificationRequest() {
    if (!('Notification' in window)) {
      App.alerts.showToast(
        'Not Supported',
        'Your browser does not support desktop notifications. Use the .ics calendar export instead.',
        'warning'
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      App.render();
      if (perm === 'granted') {
        App.alerts.showToast(
          'Notifications Enabled',
          'You will receive browser alerts when this tab is open during your reminder window.',
          'success'
        );
      } else {
        App.alerts.showToast(
          'Permission Not Granted',
          'Use "Download .ics" or "Google Calendar" for guaranteed alerts.',
          'warning'
        );
      }
    } catch (e) {
      App.alerts.showToast(
        'Notification Blocked',
        'Browser notifications are restricted here. Use the .ics calendar export instead.',
        'warning'
      );
    }
  }

  function handlePlanFormSubmit(e) {
    e.preventDefault();
    const values = App.modal.readForm();
    const { mode, editingId } = App.modal.getState();

    if (mode === 'add') {
      const created = App.actions.addSubscription(values);
      App.modal.close();
      App.render();
      App.alerts.showToast(
        'Subscription Added',
        `${created.name} added with a ${created.leadDays}-day reminder.`,
        'success'
      );
      return;
    }

    const updated = App.actions.updateSubscription(editingId, values);
    App.modal.close();
    App.render();
    if (updated) {
      App.alerts.showToast(
        'Changes Saved',
        `${updated.name} updated with a ${updated.leadDays}-day advance reminder.`,
        'success'
      );
    }
  }

  function bindEvents() {
    const { byId } = App.dom;

    byId('theme-toggle-btn').addEventListener('click', () => {
      App.actions.toggleTheme();
      App.render();
    });

    byId('preview-toggle-btn').addEventListener('click', () => {
      App.state.previewDrawerOpen = !App.state.previewDrawerOpen;
      App.render();
    });

    byId('sim-reset-btn').addEventListener('click', () => {
      App.state.simulatedDate = null;
      App.render();
    });

    byId('sound-toggle-btn').addEventListener('click', () => {
      App.actions.toggleSound();
      App.render();
    });

    byId('banner-mark-paid-btn').addEventListener('click', () => handleMarkCurrentCyclePaid(false));
    byId('hero-mark-paid-btn').addEventListener('click', () => handleMarkCurrentCyclePaid(true));

    byId('banner-dismiss-btn').addEventListener('click', () => {
      const ctx = App.dom.buildViewContext();
      App.state.dismissedBannerCycle = ctx.cycleKey;
      App.render();
    });

    document.querySelectorAll('.sim-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleSimulationMode(btn.getAttribute('data-sim')));
    });

    byId('sim-date-input').addEventListener('change', (e) => {
      App.state.simulatedDate = e.target.value || null;
      App.state.dismissedBannerCycle = null;
      App.render();
    });

    byId('download-ics-btn').addEventListener('click', () => {
      const ctx = App.dom.buildViewContext();
      App.calendar.downloadICS(ctx.sub, ctx.due);
    });

    byId('test-alert-btn').addEventListener('click', () => {
      const ctx = App.dom.buildViewContext();
      App.state.dismissedBannerCycle = null;
      App.render(true);
      App.alerts.triggerAlertExperience(ctx.sub, ctx.due, ctx.daysUntilDue, true);
    });

    byId('enable-notif-btn').addEventListener('click', handleNotificationRequest);

    byId('schedule-expand-btn').addEventListener('click', () => {
      App.state.scheduleExpanded = !App.state.scheduleExpanded;
      App.render();
    });

    byId('sub-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sub-id]');
      if (!btn) return;
      App.actions.selectSubscription(btn.getAttribute('data-sub-id'));
      App.render();
    });

    byId('schedule-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cycle-key]');
      if (!btn) return;
      App.actions.toggleCyclePaid(btn.getAttribute('data-cycle-key'));
      App.render();
    });

    byId('add-sub-btn').addEventListener('click', () => App.modal.openAdd());
    byId('edit-sub-btn').addEventListener('click', () => App.modal.openEdit(App.getActiveSub()));
    byId('close-modal-btn').addEventListener('click', () => App.modal.close());
    byId('cancel-modal-btn').addEventListener('click', () => App.modal.close());

    byId('plan-modal').addEventListener('click', (e) => {
      if (e.target === byId('plan-modal')) App.modal.close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && App.modal.isOpen()) {
        App.modal.close();
      }
    });

    byId('plan-lead').addEventListener('input', (e) => {
      App.modal.syncLeadUI(e.target.value);
    });

    document.querySelectorAll('.lead-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.getAttribute('data-lead'));
        byId('plan-lead').value = val;
        App.modal.syncLeadUI(val);
      });
    });

    byId('plan-form').addEventListener('submit', handlePlanFormSubmit);

    byId('reset-default-btn').addEventListener('click', () => {
      const restored = App.actions.resetActiveSubscription();
      App.modal.close();
      App.render();
      App.alerts.showToast(
        'Defaults Restored',
        `Restored ${restored.name} (${App.format.formatMoney(restored.currency, restored.amount)}/mo on day ${restored.billingDay}).`,
        'info'
      );
    });

    byId('delete-sub-btn').addEventListener('click', () => {
      const removed = App.actions.deleteSubscription(App.getActiveSub().id);
      if (!removed) return;
      App.modal.close();
      App.render();
      App.alerts.showToast('Plan Removed', `${removed.name} was removed.`, 'info');
    });
  }

  App.bindEvents = bindEvents;
})((window.YTReminder = window.YTReminder || {}));
