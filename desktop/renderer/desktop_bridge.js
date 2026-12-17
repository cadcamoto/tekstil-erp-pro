(function () {
  const STORAGE_KEY = 'tekstil_erp_pro_v1';

  // 1. Electron Native IPC Bridge
  if (window.tekstilDesktop && typeof window.tekstilDesktop.readSync === 'function') {
    try {
      const diskData = window.tekstilDesktop.readSync();
      if (diskData && typeof diskData === 'string' && diskData.trim().startsWith('{')) {
        localStorage.setItem(STORAGE_KEY, diskData);
      }
    } catch (e) {}

    const origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      origSetItem.apply(this, arguments);
      if (key === STORAGE_KEY) {
        try { window.tekstilDesktop.save(value); } catch (e) {}
      }
    };
    return;
  }

  // 2. Zero-Install Local Desktop Server Bridge (http://127.0.0.1:4820)
  if (window.location.protocol === 'http:' && (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', '/api/state', false); // Sync on boot before DOMContentLoaded
      xhr.send(null);
      if (xhr.status === 200 && xhr.responseText && xhr.responseText.trim().startsWith('{')) {
        localStorage.setItem(STORAGE_KEY, xhr.responseText);
      }
    } catch (e) {}

    const origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      origSetItem.apply(this, arguments);
      if (key === STORAGE_KEY) {
        try {
          fetch('/api/state', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: value
          }).catch(() => {});
        } catch (e) {}
      }
    };
  }
})();
