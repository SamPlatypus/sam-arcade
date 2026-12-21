// Installability, offline caching and storage persistence.

import { toast } from './ui.js';

const listeners = new Set();

export const pwa = {
  canPrompt: false,
  installed: false,
  offlineReady: false,
  persisted: null,
  isIOS: /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  deferredPrompt: null,
  onChange(fn) {
    listeners.add(fn);
  },
  async promptInstall() {
    if (!this.deferredPrompt) return 'unavailable';
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    this.canPrompt = false;
    notify();
    return outcome;
  },
};

function notify() {
  listeners.forEach((fn) => fn(pwa));
}

export function initPWA() {
  pwa.installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pwa.deferredPrompt = e;
    pwa.canPrompt = true;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    pwa.installed = true;
    pwa.canPrompt = false;
    notify();
  });

  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;

  let reloadRequested = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadRequested) window.location.reload();
  });

  navigator.serviceWorker.register('./sw.js').then((reg) => {
    if (reg.active) {
      pwa.offlineReady = true;
      notify();
    }
    navigator.serviceWorker.ready.then(() => {
      if (!pwa.offlineReady) {
        pwa.offlineReady = true;
        notify();
      }
    });
    const offerUpdate = (worker) => {
      toast('A new version is ready.', {
        action: 'Update',
        duration: 12000,
        onAction: () => {
          reloadRequested = true;
          worker.postMessage({ type: 'SKIP_WAITING' });
        },
      });
    };
    if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
      });
    });
    // Look for updates when the app comes back to the foreground.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch((err) => console.warn('Service worker registration failed', err));
}

/** Ask the browser not to evict our data under storage pressure. */
export async function requestPersistence() {
  try {
    if (!navigator.storage || !navigator.storage.persist) return;
    pwa.persisted = await navigator.storage.persisted();
    if (!pwa.persisted) pwa.persisted = await navigator.storage.persist();
    notify();
  } catch { /* not supported */ }
}
