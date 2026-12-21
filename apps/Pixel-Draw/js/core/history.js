// Undo/redo.
//
// Edits are recorded as compact diffs ("patches": changed indices with their
// before/after values) so long sessions on large grids stay cheap. Operations
// that change the canvas size are recorded as full before/after snapshots.

/** Dirty rectangle helper: { x0, y0, x1, y1 } inclusive. */
export function emptyBounds() {
  return { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
}

export function boundsIsEmpty(b) {
  return !b || b.x1 < b.x0 || b.y1 < b.y0;
}

function grow(b, x, y) {
  if (x < b.x0) b.x0 = x;
  if (x > b.x1) b.x1 = x;
  if (y < b.y0) b.y0 = y;
  if (y > b.y1) b.y1 = y;
}

/**
 * Collects pixel writes for a single user action (one stroke, one fill...).
 * The first value seen for each index is kept as "before", so writing the
 * same pixel repeatedly — or restoring it — is handled correctly.
 */
export class Transaction {
  constructor(doc, label = 'Edit') {
    this.doc = doc;
    this.label = label;
    this.before = new Map();
    this.bounds = emptyBounds();
    this.dirty = emptyBounds();
  }

  paint(idx, color) {
    const d = this.doc.data;
    const cur = d[idx];
    if (cur === color) return false;
    if (!this.before.has(idx)) this.before.set(idx, cur);
    d[idx] = color;
    const w = this.doc.width;
    const x = idx % w;
    const y = (idx - x) / w;
    grow(this.bounds, x, y);
    grow(this.dirty, x, y);
    return true;
  }

  /** Region written since the last call — lets the renderer upload only what changed. */
  takeDirty() {
    const d = this.dirty;
    this.dirty = emptyBounds();
    return d;
  }

  paintXY(x, y, color) {
    if (!this.doc.inBounds(x, y)) return false;
    return this.paint(y * this.doc.width + x, color);
  }

  get touched() {
    return this.before.size;
  }

  /** Undo every write made in this transaction. Returns dirty bounds. */
  rollback() {
    const d = this.doc.data;
    for (const [idx, val] of this.before) d[idx] = val;
    const b = this.bounds;
    this.before.clear();
    this.bounds = emptyBounds();
    this.dirty = emptyBounds();
    return b;
  }

  /** Finalise into a history entry, or null if nothing actually changed. */
  commit() {
    const d = this.doc.data;
    const idx = [];
    const before = [];
    const after = [];
    for (const [i, v] of this.before) {
      if (d[i] !== v) {
        idx.push(i);
        before.push(v);
        after.push(d[i]);
      }
    }
    if (!idx.length) return null;
    return new PatchEntry(
      this.label,
      this.doc.width,
      Uint32Array.from(idx),
      Uint32Array.from(before),
      Uint32Array.from(after),
      { ...this.bounds },
    );
  }
}

export class PatchEntry {
  constructor(label, width, indices, before, after, bounds) {
    this.type = 'patch';
    this.label = label;
    this.width = width;
    this.indices = indices;
    this.before = before;
    this.after = after;
    this.bounds = bounds;
  }

  get bytes() {
    return this.indices.byteLength * 3 + 64;
  }

  apply(doc, values) {
    const d = doc.data;
    const ix = this.indices;
    for (let i = 0; i < ix.length; i++) d[ix[i]] = values[i];
    return { bounds: this.bounds, resized: false };
  }

  undo(doc) {
    return this.apply(doc, this.before);
  }

  redo(doc) {
    return this.apply(doc, this.after);
  }
}

export class SnapshotEntry {
  constructor(label, before, after) {
    this.type = 'snapshot';
    this.label = label;
    this.beforeSnap = before;
    this.afterSnap = after;
  }

  get bytes() {
    return this.beforeSnap.data.byteLength + this.afterSnap.data.byteLength + 64;
  }

  undo(doc) {
    const resized = doc.width !== this.beforeSnap.width || doc.height !== this.beforeSnap.height;
    doc.restore(this.beforeSnap);
    return { bounds: null, resized };
  }

  redo(doc) {
    const resized = doc.width !== this.afterSnap.width || doc.height !== this.afterSnap.height;
    doc.restore(this.afterSnap);
    return { bounds: null, resized };
  }
}

export class History {
  constructor({ maxEntries = 200, maxBytes = 48 * 1024 * 1024 } = {}) {
    this.maxEntries = maxEntries;
    this.maxBytes = maxBytes;
    this.undoStack = [];
    this.redoStack = [];
    this.listeners = new Set();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this);
  }

  get canUndo() {
    return this.undoStack.length > 0;
  }

  get canRedo() {
    return this.redoStack.length > 0;
  }

  get totalBytes() {
    let n = 0;
    for (const e of this.undoStack) n += e.bytes;
    for (const e of this.redoStack) n += e.bytes;
    return n;
  }

  push(entry) {
    if (!entry) return;
    this.undoStack.push(entry);
    this.redoStack.length = 0;
    this.trim();
    this.emit();
  }

  trim() {
    while (this.undoStack.length > this.maxEntries) this.undoStack.shift();
    let bytes = this.totalBytes;
    while (bytes > this.maxBytes && this.undoStack.length > 1) {
      bytes -= this.undoStack.shift().bytes;
    }
  }

  undo(doc) {
    const e = this.undoStack.pop();
    if (!e) return null;
    const result = e.undo(doc);
    this.redoStack.push(e);
    this.emit();
    return { entry: e, ...result };
  }

  redo(doc) {
    const e = this.redoStack.pop();
    if (!e) return null;
    const result = e.redo(doc);
    this.undoStack.push(e);
    this.emit();
    return { entry: e, ...result };
  }

  clear() {
    this.undoStack.length = 0;
    this.redoStack.length = 0;
    this.emit();
  }
}
