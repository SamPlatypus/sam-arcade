// Help sheet: gestures, shortcuts, install-to-home-screen and offline status.

import { openDialog } from './dialogs.js';
import { storageAvailable } from '../storage.js';
import { icon } from './icons.js';

export class HelpDialog {
  constructor(app) {
    this.app = app;
    this.dlg = document.getElementById('dlg-help');
    this.installBox = document.getElementById('install-box');
    this.status = document.getElementById('offline-status');
  }

  open() {
    this.render();
    openDialog(this.dlg);
  }

  render() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    this.installBox.innerHTML = '';
    if (!standalone && this.app.installPrompt) {
      this.installBox.innerHTML =
        '<p class="note">Install Pixel Draw on your home screen to use it like a native app — fully offline.</p>' +
        `<button class="btn btn-primary" id="btn-install">${icon('install')}Install app</button>`;
      this.installBox.querySelector('#btn-install').addEventListener('click', () => this.app.promptInstall());
    } else if (!standalone && ios) {
      this.installBox.innerHTML =
        '<p class="note">To install: tap the Share button in Safari, then <b>Add to Home Screen</b>. It will work offline.</p>';
    }

    const sw = 'serviceWorker' in navigator && navigator.serviceWorker.controller;
    const parts = [];
    parts.push(sw ? 'Ready offline' : 'Offline cache not active yet');
    parts.push(storageAvailable ? 'autosave on' : 'autosave unavailable (private mode?)');
    this.status.textContent = parts.join(' · ');
    this.status.classList.toggle('is-ready', !!sw);
  }
}
