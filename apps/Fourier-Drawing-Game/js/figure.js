// A Figure is one shape plus everything derived from it: its Fourier terms in
// chain order, cumulative energy (for the match %), and a cached sampling of
// the reconstruction at the current circle count (for the trail).

import {
  computeTerms, orderTerms, cumulativeEnergy, fitQuality, reconstruct, evalChain,
} from './fourier.js';

export const TRAIL_SAMPLES = 2048;
export const MAX_CIRCLES = 512;

export class Figure {
  /**
   * @param {object} o
   * @param {string} o.id     stable id ('heart', 'd1712…' for drawings)
   * @param {string} o.name   label
   * @param {string} [o.fact] one-line note shown when selected
   * @param {{xs:Float64Array, ys:Float64Array, pen:Uint8Array}} o.samples normalized samples
   */
  constructor({ id, name, fact = '', samples, kind = 'preset' }) {
    this.id = id;
    this.name = name;
    this.fact = fact;
    this.kind = kind;
    this.samples = samples;
    this.n = samples.xs.length;
    const { terms } = computeTerms(samples.xs, samples.ys);
    this.allTerms = terms;
    this.order = null;
    this.count = 0;
    this._recon = null;
    this._reconKey = '';
    this.joints = new Float64Array(2 * (MAX_CIRCLES + 1));
    this.setOrder('size');
  }

  /** Number of circles the slider may ask for. */
  get maxCount() {
    return Math.min(MAX_CIRCLES, this.allTerms.length);
  }

  setOrder(mode) {
    if (mode === this.order) return;
    this.order = mode;
    this.terms = orderTerms(this.allTerms, mode);
    this.cum = cumulativeEnergy(this.terms);
    // Rank of each frequency in the chain, for colouring the spectrum.
    this.rankByFreq = new Map();
    this.terms.forEach((t, i) => this.rankByFreq.set(t.k, i));
    this.maxAmp = this.terms.reduce((m, t) => Math.max(m, t.amp), 0);
    this._reconKey = '';
  }

  setCount(m) {
    this.count = Math.max(1, Math.min(this.maxCount, Math.round(m)));
  }

  /** 0–1: how closely the current circles match the shape. */
  get match() {
    return fitQuality(this.cum, this.count);
  }

  /** Reconstruction at the current count, sampled at TRAIL_SAMPLES times. */
  get recon() {
    const key = `${this.order}:${this.count}`;
    if (key !== this._reconKey) {
      this._recon = reconstruct(this.terms, this.count, TRAIL_SAMPLES);
      this._reconKey = key;
    }
    return this._recon;
  }

  /** Chain joint positions at time t (loops). Joint `count` is the pen tip. */
  chainAt(t) {
    return evalChain(this.terms, this.count, t, this.joints);
  }

  /** Was the pen down at loop time t? (false on pen-up jumps between strokes) */
  penAt(t) {
    const f = t - Math.floor(t);
    return this.samples.pen[Math.min(this.n - 1, Math.floor(f * this.n))] === 1;
  }
}
