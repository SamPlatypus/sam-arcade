// Entry point: boot the app and register the offline service worker.
import { App } from './app.js';
import { toast } from './ui/toast.js';

const app = new App();

// iOS Safari ignores user-scalable=no; block its proprietary pinch gestures.
for (const type of ['gesturestart', 'gesturechange']) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}
// Handy for debugging from the console and used by the end-to-end tests.
window.pixelDraw = app;

if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  let reloadRequested = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadRequested) {
      app.flushSave();
      location.reload();
    }
  });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      const offerUpdate = (worker) => {
        toast('A new version is ready', {
          duration: 8000,
          action: {
            label: 'Update',
            run: () => {
              reloadRequested = true;
              worker.postMessage({ type: 'SKIP_WAITING' });
            },
          },
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
        });
      });
    } catch (err) {
      console.warn('Pixel Draw: offline support unavailable', err);
    }
  });
}
