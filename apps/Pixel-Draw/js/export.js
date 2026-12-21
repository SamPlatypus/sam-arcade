// PNG export: nearest-neighbour upscaling, optional background, and
// save/share that works in mobile browsers, installed PWAs and (when the
// Filesystem + Share plugins are present) Capacitor native builds.

export const EXPORT_SCALES = [1, 2, 4, 8, 16, 32];
export const MAX_EXPORT_PX = 4096;

export function artCanvas(doc) {
  const c = document.createElement('canvas');
  c.width = doc.width;
  c.height = doc.height;
  const bytes = new Uint8ClampedArray(doc.data.buffer.slice(doc.data.byteOffset, doc.data.byteOffset + doc.data.byteLength));
  c.getContext('2d').putImageData(new ImageData(bytes, doc.width, doc.height), 0, 0);
  return c;
}

export function renderScaled(doc, scale, background = null) {
  const src = artCanvas(doc);
  const out = document.createElement('canvas');
  out.width = doc.width * scale;
  out.height = doc.height * scale;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, out.width, out.height);
  }
  ctx.drawImage(src, 0, 0, out.width, out.height);
  return out;
}

export function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png');
  });
}

export async function exportPng(doc, { scale = 1, background = null } = {}) {
  return canvasToBlob(renderScaled(doc, scale, background));
}

export function sanitizeFilename(name, fallback = 'pixel-art') {
  const clean = String(name || '')
    .replace(/\.png$/i, '')
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return (clean || fallback) + '.png';
}

function nativePlugins() {
  const cap = window.Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  const { Filesystem, Share } = cap.Plugins || {};
  return Filesystem && Share ? { Filesystem, Share } : null;
}

async function blobToBase64(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function canShareFiles() {
  if (nativePlugins()) return true;
  try {
    const f = new File([new Uint8Array(1)], 'probe.png', { type: 'image/png' });
    return !!(navigator.canShare && navigator.canShare({ files: [f] }));
  } catch {
    return false;
  }
}

/** Open the system share sheet with the PNG. Resolves false if the user dismissed it. */
export async function sharePng(blob, filename) {
  const native = nativePlugins();
  if (native) {
    const { uri } = await native.Filesystem.writeFile({ path: filename, data: await blobToBase64(blob), directory: 'CACHE' });
    await native.Share.share({ title: filename, files: [uri] });
    return true;
  }
  const file = new File([blob], filename, { type: 'image/png' });
  try {
    await navigator.share({ files: [file], title: filename });
    return true;
  } catch (err) {
    if (err?.name === 'AbortError') return false;
    throw err;
  }
}

/** Save the PNG to the device (download in browsers, share sheet in native builds). */
export async function savePng(blob, filename) {
  if (nativePlugins()) return sharePng(blob, filename);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return true;
}
