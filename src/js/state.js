(function (App) {
  function detectPreferredTheme() {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch (e) {}
    return 'light';
  }

  const state = {
    subscriptions: [{ ...App.DEFAULT_SUB }],
    activeId: App.DEFAULT_SUB.id,
    paidCycles: {},
    soundEnabled: true,
    theme: detectPreferredTheme(),
    simulatedDate: null,
    dismissedBannerCycle: null,
    scheduleExpanded: false,
    previewDrawerOpen: false
  };

  function applyTheme(theme) {
    const root = document.documentElement;
    if (!root || !root.classList) return;
    root.classList.toggle('dark', theme === 'dark');
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(App.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.subscriptions) && parsed.subscriptions.length > 0) {
          state.subscriptions = parsed.subscriptions.map((sub, idx) =>
            App.format.normalizeSubscription(sub, `sub-${idx}`)
          );
        }
        if (parsed.activeId && state.subscriptions.some((s) => s.id === parsed.activeId)) {
          state.activeId = parsed.activeId;
        } else {
          state.activeId = state.subscriptions[0].id;
        }
        if (parsed.paidCycles && typeof parsed.paidCycles === 'object') {
          state.paidCycles = parsed.paidCycles;
        }
        if (typeof parsed.soundEnabled === 'boolean') {
          state.soundEnabled = parsed.soundEnabled;
        }
        if (parsed.theme === 'dark' || parsed.theme === 'light') {
          state.theme = parsed.theme;
        }
      }
    } catch (e) {}
    applyTheme(state.theme);
  }

  function saveState() {
    try {
      localStorage.setItem(
        App.STORAGE_KEY,
        JSON.stringify({
          subscriptions: state.subscriptions,
          activeId: state.activeId,
          paidCycles: state.paidCycles,
          soundEnabled: state.soundEnabled,
          theme: state.theme
        })
      );
    } catch (e) {}
  }

  function getActiveSub() {
    return state.subscriptions.find((s) => s.id === state.activeId) || state.subscriptions[0];
  }

  function getReferenceDate() {
    if (state.simulatedDate) {
      const parsed = App.date.parseYMD(state.simulatedDate);
      if (parsed) return parsed;
    }
    return App.date.toLocalMidnight(new Date());
  }

  function selectSubscription(id) {
    if (!state.subscriptions.some((s) => s.id === id)) return;
    state.activeId = id;
    state.dismissedBannerCycle = null;
    saveState();
  }

  function addSubscription(rawInput) {
    const newSub = App.format.normalizeSubscription(rawInput, `sub-${Date.now()}`);
    state.subscriptions.push(newSub);
    state.activeId = newSub.id;
    state.dismissedBannerCycle = null;
    saveState();
    return newSub;
  }

  function updateSubscription(id, rawInput) {
    const idx = state.subscriptions.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const updated = App.format.normalizeSubscription({ ...rawInput, id }, id);
    state.subscriptions[idx] = updated;
    state.dismissedBannerCycle = null;
    saveState();
    return updated;
  }

  function deleteSubscription(id) {
    if (state.subscriptions.length <= 1) return null;
    const removed = state.subscriptions.find((s) => s.id === id);
    if (!removed) return null;
    state.subscriptions = state.subscriptions.filter((s) => s.id !== id);
    state.activeId = state.subscriptions[0].id;
    state.dismissedBannerCycle = null;
    saveState();
    return removed;
  }

  function resetActiveSubscription() {
    const active = getActiveSub();
    const restored = { ...App.DEFAULT_SUB, id: active.id };
    const idx = state.subscriptions.findIndex((s) => s.id === active.id);
    if (idx !== -1) state.subscriptions[idx] = restored;
    state.simulatedDate = null;
    state.dismissedBannerCycle = null;
    saveState();
    return restored;
  }

  function toggleCyclePaid(cycleKey) {
    if (state.paidCycles[cycleKey]) {
      delete state.paidCycles[cycleKey];
      saveState();
      return false;
    }
    state.paidCycles[cycleKey] = true;
    saveState();
    return true;
  }

  function markCyclePaid(cycleKey) {
    state.paidCycles[cycleKey] = true;
    saveState();
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    return state.soundEnabled;
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(state.theme);
    saveState();
    return state.theme;
  }

  App.state = state;
  App.loadState = loadState;
  App.saveState = saveState;
  App.getActiveSub = getActiveSub;
  App.getReferenceDate = getReferenceDate;
  App.actions = {
    selectSubscription,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    resetActiveSubscription,
    toggleCyclePaid,
    markCyclePaid,
    toggleSound,
    toggleTheme
  };
})((window.YTReminder = window.YTReminder || {}));
