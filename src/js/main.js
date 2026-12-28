(function (App) {
  App.loadState();
  App.bindEvents();
  App.render();

  if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})((window.YTReminder = window.YTReminder || {}));
