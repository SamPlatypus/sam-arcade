// Export sheet: scale, background, file name, live preview + size, then
// save (download) or share via the system share sheet.

import { EXPORT_SCALES, MAX_EXPORT_PX, exportPng, renderScaled, savePng, sharePng, canShareFiles, sanitizeFilename } from '../export.js';
import { openDialog, closeDialog } from './dialogs.js';
import { toast } from './toast.js';

export class ExportDialog {
  constructor(app) {
    this.app = app;
    this.dlg = document.getElementById('dlg-export');
    this.scalesEl = document.getElementById('ex-scales');
    this.bgSeg = document.getElementById('ex-bg');
    this.nameIn = document.getElementById('ex-name');
    this.info = document.getElementById('ex-info');
    this.preview = document.getElementById('ex-preview');
    this.saveBtn = document.getElementById('ex-save');
    this.shareBtn = document.getElementById('ex-share');
    this.blob = null;
    this.token = 0;

    this.scalesEl.innerHTML = EXPORT_SCALES.map(
      (s) => `<button class="chip" role="radio" data-scale="${s}" aria-checked="false">${s}×</button>`,
    ).join('');
    this.scalesEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-scale]');
      if (!b || b.disabled) return;
      this.app.updateSettings({ exportScale: Number(b.dataset.scale) });
      this.refresh();
    });
    this.bgSeg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-bg]');
      if (!b) return;
      this.app.updateSettings({ exportBg: b.dataset.bg });
      this.refresh();
    });
    this.nameIn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.nameIn.blur();
    });
    this.saveBtn.addEventListener('click', () => this.save());
    this.shareBtn.addEventListener('click', () => this.share());
  }

  get scale() {
    const doc = this.app.doc;
    const max = Math.floor(MAX_EXPORT_PX / Math.max(doc.width, doc.height));
    const wanted = this.app.settings.exportScale;
    return EXPORT_SCALES.filter((s) => s <= max).reduce((best, s) => (s <= wanted ? s : best), 1);
  }

  get background() {
    const bg = this.app.settings.exportBg;
    return bg === 'none' ? null : bg;
  }

  get filename() {
    const { width, height } = this.app.doc;
    return sanitizeFilename(this.nameIn.value, `pixel-art-${width}x${height}`);
  }

  open() {
    const { width, height } = this.app.doc;
    this.nameIn.value = `pixel-art-${width}x${height}`;
    this.shareBtn.hidden = !canShareFiles();
    this.refresh();
    openDialog(this.dlg);
  }

  async refresh() {
    const doc = this.app.doc;
    const scale = this.scale;
    const max = Math.floor(MAX_EXPORT_PX / Math.max(doc.width, doc.height));
    for (const b of this.scalesEl.children) {
      const s = Number(b.dataset.scale);
      b.disabled = s > max;
      b.setAttribute('aria-checked', String(s === scale));
    }
    for (const b of this.bgSeg.children) {
      b.setAttribute('aria-checked', String(b.dataset.bg === this.app.settings.exportBg));
    }
    this.preview.src = renderScaled(doc, 1, this.background).toDataURL('image/png');
    const dims = `${doc.width * scale} × ${doc.height * scale} px`;
    this.info.textContent = dims;
    // Pre-encode so Share can be called synchronously inside the tap (iOS requires it).
    const token = ++this.token;
    this.blob = null;
    const blob = await exportPng(doc, { scale, background: this.background });
    if (token !== this.token) return;
    this.blob = blob;
    this.info.textContent = `${dims} · ${formatBytes(blob.size)}`;
  }

  async getBlob() {
    return this.blob ?? exportPng(this.app.doc, { scale: this.scale, background: this.background });
  }

  async save() {
    try {
      const name = this.filename;
      const blob = await this.getBlob();
      await savePng(blob, name);
      closeDialog(this.dlg, 'saved');
      toast(`Saved ${name}`);
    } catch (err) {
      console.error(err);
      toast('Export failed');
    }
  }

  async share() {
    try {
      const name = this.filename;
      const blob = await this.getBlob();
      const shared = await sharePng(blob, name);
      if (shared) closeDialog(this.dlg, 'shared');
    } catch (err) {
      console.error(err);
      toast('Sharing not available — try Save');
    }
  }
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}
