(function (App) {
  let mode = 'edit';
  let editingId = null;

  function syncLeadUI(days) {
    const val = Number(days) || App.DEFAULT_SUB.leadDays;
    App.dom.setText('lead-preview-label', App.format.pluralize(val, 'day'));
    document.querySelectorAll('.lead-preset-btn').forEach((btn) => {
      const preset = Number(btn.getAttribute('data-lead'));
      const active = preset === val;
      btn.className = `lead-preset-btn py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
        active
          ? 'bg-red-50 border-red-300 text-red-700 dark:bg-red-500/15 dark:border-red-500/40 dark:text-red-300'
          : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
      }`;
    });
  }

  function fillForm(values) {
    const { byId } = App.dom;
    byId('plan-name').value = values.name;
    byId('plan-currency').value = values.currency;
    byId('plan-amount').value = values.amount;
    byId('plan-day').value = values.billingDay;
    byId('plan-lead').value = values.leadDays;
    byId('plan-payment').value = values.paymentMethod || '';
    syncLeadUI(values.leadDays);
  }

  function readForm() {
    const { byId } = App.dom;
    return {
      name: byId('plan-name').value,
      currency: byId('plan-currency').value,
      amount: byId('plan-amount').value,
      billingDay: byId('plan-day').value,
      leadDays: byId('plan-lead').value,
      paymentMethod: byId('plan-payment').value
    };
  }

  function showModal() {
    App.dom.toggleHidden('plan-modal', false);
    const nameInput = App.dom.byId('plan-name');
    if (nameInput && typeof nameInput.focus === 'function') {
      nameInput.focus();
    }
  }

  function openAdd() {
    mode = 'add';
    editingId = null;
    App.dom.setText('plan-modal-title', 'Add Subscription');
    App.dom.setText('plan-submit-btn', 'Add Plan');
    App.dom.toggleHidden('edit-mode-actions', true);
    fillForm({
      name: '',
      currency: App.DEFAULT_SUB.currency,
      amount: App.DEFAULT_SUB.amount,
      billingDay: App.DEFAULT_SUB.billingDay,
      leadDays: App.DEFAULT_SUB.leadDays,
      paymentMethod: ''
    });
    showModal();
  }

  function openEdit(sub) {
    mode = 'edit';
    editingId = sub.id;
    App.dom.setText('plan-modal-title', 'Edit Subscription');
    App.dom.setText('plan-submit-btn', 'Save Changes');
    App.dom.toggleHidden('edit-mode-actions', false);
    App.dom.toggleHidden('delete-sub-btn', App.state.subscriptions.length <= 1);
    fillForm(sub);
    showModal();
  }

  function close() {
    App.dom.toggleHidden('plan-modal', true);
  }

  function isOpen() {
    const modal = App.dom.byId('plan-modal');
    return Boolean(modal && !modal.classList.contains('hidden'));
  }

  function getState() {
    return { mode, editingId };
  }

  App.modal = {
    openAdd,
    openEdit,
    close,
    isOpen,
    readForm,
    syncLeadUI,
    getState
  };
})((window.YTReminder = window.YTReminder || {}));
