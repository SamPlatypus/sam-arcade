// The drawing document: a width x height grid of packed RGBA pixels.

export const MIN_SIZE = 1;
export const MAX_SIZE = 256;

export class PixelDoc {
  constructor(width, height, data) {
    if (!Number.isInteger(width) || !Number.isInteger(height)) throw new Error('Size must be integers');
    if (width < MIN_SIZE || height < MIN_SIZE || width > MAX_SIZE || height > MAX_SIZE) {
      throw new Error(`Size must be between ${MIN_SIZE} and ${MAX_SIZE}`);
    }
    this.width = width;
    this.height = height;
    this.data = data ?? new Uint32Array(width * height);
    if (this.data.length !== width * height) throw new Error('Pixel data does not match size');
  }

  inBounds(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  index(x, y) {
    return y * this.width + x;
  }

  get(x, y) {
    return this.data[y * this.width + x];
  }

  /** Raw write without history. Prefer Transaction.paint for user edits. */
  set(x, y, color) {
    this.data[y * this.width + x] = color;
  }

  snapshot() {
    return { width: this.width, height: this.height, data: this.data.slice() };
  }

  /** Replace contents (and possibly size) with a snapshot. */
  restore(snap) {
    this.width = snap.width;
    this.height = snap.height;
    this.data = snap.data.slice();
  }

  isEmpty() {
    const d = this.data;
    for (let i = 0; i < d.length; i++) if (d[i] !== 0) return false;
    return true;
  }

  countColor(color) {
    let n = 0;
    const d = this.data;
    for (let i = 0; i < d.length; i++) if (d[i] === color) n++;
    return n;
  }

  /** Raw RGBA bytes (always R,G,B,A order since the buffer mirrors ImageData). */
  toBytes() {
    return new Uint8Array(this.data.buffer, this.data.byteOffset, this.data.byteLength).slice();
  }

  static fromBytes(width, height, bytes) {
    if (bytes.length !== width * height * 4) throw new Error('Byte length mismatch');
    const copy = new Uint8Array(bytes);
    return new PixelDoc(width, height, new Uint32Array(copy.buffer));
  }
}

/**
 * Produce resized pixel data.
 *  - mode 'anchor': canvas grows/crops around an anchor (ax, ay each 0=start, 1=center, 2=end).
 *  - mode 'scale' : content is rescaled with nearest-neighbour sampling.
 */
export function resizeData(doc, newW, newH, { mode = 'anchor', ax = 1, ay = 1 } = {}) {
  const out = new Uint32Array(newW * newH);
  const { width: w, height: h, data } = doc;
  if (mode === 'scale') {
    for (let y = 0; y < newH; y++) {
      const sy = Math.min(h - 1, Math.floor(((y + 0.5) * h) / newH));
      for (let x = 0; x < newW; x++) {
        const sx = Math.min(w - 1, Math.floor(((x + 0.5) * w) / newW));
        out[y * newW + x] = data[sy * w + sx];
      }
    }
    return out;
  }
  const offX = Math.floor(((newW - w) * ax) / 2);
  const offY = Math.floor(((newH - h) * ay) / 2);
  for (let y = 0; y < h; y++) {
    const ny = y + offY;
    if (ny < 0 || ny >= newH) continue;
    for (let x = 0; x < w; x++) {
      const nx = x + offX;
      if (nx < 0 || nx >= newW) continue;
      out[ny * newW + nx] = data[y * w + x];
    }
  }
  return out;
}
