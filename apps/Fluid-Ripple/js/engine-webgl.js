/*
 * Fluid Ripple — WebGL2 engine.
 *
 * Passes per frame:
 *   1. splat   – deposit touches into the height field (0+ passes, 32 splats each)
 *   2. sim     – N substeps of the wave equation, ping-ponging two float textures
 *   3. field   – derive slope (Sobel) + curvature once at grid resolution
 *   4. render  – full-screen shading with a smooth B-spline upsample of the field
 *
 * State texture: R = height, G = vertical velocity (per second),
 *                B = pending touch deposit not yet released into the height.
 * Field texture: R = height, G = ∂h/∂x, B = ∂h/∂y, A = ∇²h (all per cell).
 */
(function (FR) {
  'use strict';

  const { planWithSplats, DecayAccumulator, splatToGrid } = FR.engineCommon;
  const MAX_SPLATS = 32;

  const VERT = `#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

  const HEADER = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`;

  // ---------------------------------------------------------------- simulation
  const SIM_FS = `
uniform sampler2D uState;
uniform ivec2 uSize;
uniform float uDt;        // substep length (s)
uniform float uC2;        // (c/Δx)²
uniform float uNu;        // ν/Δx²
uniform float uDampV;     // per-frame velocity decay factor (1 on most substeps)
uniform float uDampH;     // per-frame height leak factor
uniform float uAbsorb;    // sponge strength for this frame (0 = reflective walls)
uniform float uBand;      // sponge width in cells
uniform float uRelease;   // fraction of pending deposit released this substep
out vec4 outColor;

vec2 S(ivec2 p) { return texelFetch(uState, clamp(p, ivec2(0), uSize - 1), 0).rg; }

void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 C  = texelFetch(uState, p, 0);
  vec2 c  = C.rg;
  vec2 n  = S(p + ivec2( 0,  1)), s  = S(p + ivec2( 0, -1));
  vec2 e  = S(p + ivec2( 1,  0)), w  = S(p + ivec2(-1,  0));
  vec2 ne = S(p + ivec2( 1,  1)), nw = S(p + ivec2(-1,  1));
  vec2 se = S(p + ivec2( 1, -1)), sw = S(p + ivec2(-1, -1));
  // 9-point isotropic Laplacian of (height, velocity). Clamped reads = reflective walls.
  vec2 lap = (4.0 * (n + s + e + w) + (ne + nw + se + sw) - 20.0 * c) * (1.0 / 6.0);

  float v = c.y + uDt * (uC2 * lap.x + uNu * lap.y);
  // Touches are released into the surface gradually across the substeps, so the
  // forcing is smooth in time instead of pulsing at the display frame rate.
  float rel = C.b * uRelease;
  float h = c.x + uDt * v + rel;

  float dv = uDampV, dh = uDampH;
  if (uAbsorb > 0.0) {
    vec2 fp = vec2(p) + 0.5;
    vec2 sz = vec2(uSize);
    float d = min(min(fp.x, sz.x - fp.x), min(fp.y, sz.y - fp.y));
    float t = clamp(1.0 - d / uBand, 0.0, 1.0);
    float a = exp(-uAbsorb * t * t);
    dv *= a; dh *= a;
  }
  outColor = vec4(h * dh, v * dv, (C.b - rel) * dh, 1.0);
}`;

  // ------------------------------------------------------------------- splats
  // Point splats are Gaussians. Segment splats are the exact line integral of a
  // Gaussian moved along the segment (erf profile), so a drag deposits the same
  // amount per unit of path no matter how the motion is sampled: no beading on
  // fast strokes, no build-up on slow ones.
  const SPLAT_FS = `
#define MAX_SPLATS ${MAX_SPLATS}
uniform sampler2D uState;
uniform int uCount;
uniform vec4 uSeg[MAX_SPLATS];   // a.xy, b.xy in cells
uniform vec4 uPar[MAX_SPLATS];   // amplitude, sigma (cells), type (0 point / 1 segment), -
out vec4 outColor;

float erfApprox(float x) {
  float ax = abs(x);
  float t = 1.0 / (1.0 + 0.3275911 * ax);
  float y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-ax * ax);
  return sign(x) * y;
}

void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy);
  vec4 st = texelFetch(uState, ip, 0);
  vec2 p = vec2(ip) + 0.5;
  float dh = 0.0;
  for (int i = 0; i < MAX_SPLATS; i++) {
    if (i >= uCount) break;
    vec4 seg = uSeg[i];
    vec4 par = uPar[i];
    float sig = par.y;
    float reach = 4.0 * sig;
    if (par.z < 0.5) {
      vec2 d = p - seg.xy;
      float r2 = dot(d, d);
      if (r2 > reach * reach) continue;
      dh += par.x * exp(-r2 / (2.0 * sig * sig));
    } else {
      vec2 ab = seg.zw - seg.xy;
      float len = length(ab);
      if (len < 1e-4) continue;
      vec2 u = ab / len;
      vec2 ap = p - seg.xy;
      float t = dot(ap, u);
      if (t < -reach || t > len + reach) continue;
      float d2 = max(dot(ap, ap) - t * t, 0.0);
      if (d2 > reach * reach) continue;
      float k = 0.70710678 / sig;
      float along = 0.5 * (erfApprox((len - t) * k) + erfApprox(t * k));
      dh += par.x * exp(-d2 / (2.0 * sig * sig)) * along;
    }
  }
  outColor = vec4(st.xy, st.z + dh, st.w);   // into the pending channel
}`;

  // -------------------------------------------------------------------- field
  const FIELD_FS = `
uniform sampler2D uState;
uniform ivec2 uSize;
out vec4 outColor;
float H(ivec2 p) { return texelFetch(uState, clamp(p, ivec2(0), uSize - 1), 0).r; }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  float c  = H(p);
  float n  = H(p + ivec2( 0,  1)), s  = H(p + ivec2( 0, -1));
  float e  = H(p + ivec2( 1,  0)), w  = H(p + ivec2(-1,  0));
  float ne = H(p + ivec2( 1,  1)), nw = H(p + ivec2(-1,  1));
  float se = H(p + ivec2( 1, -1)), sw = H(p + ivec2(-1, -1));
  // Sobel gradient: smoother, more rotation-invariant normals than central differences.
  float gx = ((ne + 2.0 * e + se) - (nw + 2.0 * w + sw)) * 0.125;
  float gy = ((ne + 2.0 * n + nw) - (se + 2.0 * s + sw)) * 0.125;
  float lap = (4.0 * (n + s + e + w) + (ne + nw + se + sw) - 20.0 * c) * (1.0 / 6.0);
  outColor = vec4(c, gx, gy, lap);
}`;

  // ------------------------------------------------------------------- render
  const RENDER_FS = `
uniform sampler2D uField;
uniform sampler2D uPalette;
uniform vec2 uFieldSize;
uniform vec2 uMap;        // canvas uv → field uv scale (grid is top-aligned)
uniform float uCell;      // CSS px per cell
uniform vec2 uCanvas;
uniform float uBicubic;
uniform float uMode;      // 0 signed, 1 energy
uniform float uGain;
uniform float uSlopeGain;
uniform float uNormal;
uniform float uLight;
uniform float uDiffuse;
uniform float uSpec;
uniform float uShine;
uniform float uCaustic;
uniform float uFresnel;
uniform float uVignette;
uniform vec3 uSpecColor;
uniform vec3 uAccent;
uniform vec3 uSky;
uniform float uSeed;
in vec2 vUv;
out vec4 outColor;

vec4 fetchField(vec2 uv) {
#ifdef MANUAL_FILTER
  vec2 st = uv * uFieldSize - 0.5;
  vec2 i = floor(st);
  vec2 f = st - i;
  ivec2 p = ivec2(i);
  ivec2 mx = ivec2(uFieldSize) - 1;
  vec4 a = texelFetch(uField, clamp(p, ivec2(0), mx), 0);
  vec4 b = texelFetch(uField, clamp(p + ivec2(1, 0), ivec2(0), mx), 0);
  vec4 c = texelFetch(uField, clamp(p + ivec2(0, 1), ivec2(0), mx), 0);
  vec4 d = texelFetch(uField, clamp(p + ivec2(1, 1), ivec2(0), mx), 0);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
#else
  return texture(uField, uv);
#endif
}

// Cubic B-spline upsampling from four bilinear taps: C2-continuous normals,
// so highlights glide instead of showing the grid.
vec4 fetchBicubic(vec2 uv) {
  vec2 st = uv * uFieldSize - 0.5;
  vec2 i = floor(st);
  vec2 f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 / 6.0) * (-f3 + 3.0 * f2 - 3.0 * f + 1.0);
  vec2 w1 = (1.0 / 6.0) * (3.0 * f3 - 6.0 * f2 + 4.0);
  vec2 w2 = (1.0 / 6.0) * (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0);
  vec2 w3 = (1.0 / 6.0) * f3;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / g0) / uFieldSize;
  vec2 h1 = (i + 1.5 + w3 / g1) / uFieldSize;
  vec4 t00 = fetchField(vec2(h0.x, h0.y));
  vec4 t10 = fetchField(vec2(h1.x, h0.y));
  vec4 t01 = fetchField(vec2(h0.x, h1.y));
  vec4 t11 = fetchField(vec2(h1.x, h1.y));
  return g0.y * (g0.x * t00 + g1.x * t10) + g1.y * (g0.x * t01 + g1.x * t11);
}

void main() {
  vec2 uv = vec2(vUv.x * uMap.x, 1.0 - (1.0 - vUv.y) * uMap.y);
  vec4 F = uBicubic > 0.5 ? fetchBicubic(uv) : fetchField(uv);
  float h = F.x;
  vec2 g = F.yz / uCell;                 // slope per CSS px
  float lap = F.w / (uCell * uCell);     // curvature per CSS px²

  float t;
  if (uMode < 0.5) {
    t = 0.5 + 0.5 * tanh(h * uGain);
  } else {
    float e = length(g) * uSlopeGain + abs(h) * uGain;
    t = 1.0 - exp(-e * e * 0.6 - e * 0.4);
  }
  vec3 base = texture(uPalette, vec2(t * (255.0 / 256.0) + (0.5 / 256.0), 0.5)).rgb;

  vec3 N = normalize(vec3(-g * uNormal, 1.0));
  vec3 L = vec3(-0.4364, 0.6110, 0.6604);       // normalized light direction
  vec3 Hv = vec3(-0.2296, 0.3214, 0.9187);      // normalize(L + view)
  float diff = dot(N, L) - L.z;                 // relative to the calm surface
  float sp = max(pow(max(dot(N, Hv), 0.0), uShine) - pow(Hv.z, uShine), 0.0);
  float rim = clamp((1.0 - N.z) * 4.0, 0.0, 1.0);
  float caustic = max(-lap, 0.0) * uCaustic;

  vec3 col = base * clamp(1.0 + diff * uDiffuse * uLight, 0.38, 2.0);
  col += uAccent * caustic * uLight;
  col = mix(col, uSky, rim * uFresnel * uLight);
  col += uSpecColor * sp * uSpec * uLight;

  vec2 q = (vUv - 0.5) * 2.0;
  col *= 1.0 - uVignette * dot(q, q) * 0.5;

  // Interleaved-gradient-noise dither: removes banding in dark gradients.
  vec2 fc = gl_FragCoord.xy + uSeed;
  float noise = fract(52.9829189 * fract(dot(fc, vec2(0.06711056, 0.00583715))));
  col += (noise - 0.5) / 255.0;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

  // --------------------------------------------------------------------- copy
  // Resamples the old state into a resized grid, keeping the top-left anchored
  // so a rotation or a browser-bar change does not lose the waves.
  const COPY_FS = `
uniform sampler2D uSrc;
uniform ivec2 uSrcSize;
uniform float uScale;   // new cell / old cell
uniform float uNewH;
uniform float uOldH;
out vec4 outColor;
void main() {
  vec2 g = gl_FragCoord.xy;
  vec2 q = vec2(g.x * uScale, uOldH - (uNewH - g.y) * uScale);
  if (q.x < 0.0 || q.y < 0.0 || q.x >= float(uSrcSize.x) || q.y >= float(uSrcSize.y)) {
    outColor = vec4(0.0);
    return;
  }
  outColor = texelFetch(uSrc, ivec2(q), 0);
}`;

  const CONTEXT_ATTRS = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance'
  };

  class WebGLEngine {
    constructor(canvas, hooks) {
      this.canvas = canvas;
      this.hooks = hooks || {};
      this.kind = 'webgl2';
      this.lost = false;
      this.cell = 2;
      this.gridW = 0;
      this.gridH = 0;
      this.cssW = 0;
      this.cssH = 0;
      this.cur = 0;
      this.state = null;
      this.field = null;
      this._lut = null;
      this._segBuf = new Float32Array(MAX_SPLATS * 4);
      this._parBuf = new Float32Array(MAX_SPLATS * 4);
      this._seed = 0;
      this._dirty = true;

      this._onLost = (e) => {
        e.preventDefault();
        this.lost = true;
        if (this.hooks.onLost) this.hooks.onLost();
      };
      this._onRestored = () => {
        try {
          this._initGL();
          this.state = null;
          this.field = null;
          if (this.cssW) this.resize(this.cssW, this.cssH, this._renderScale || 1, this.cell);
          if (this._lut) this.setPalette(this._lut);
          this.lost = false;
          if (this.hooks.onRestored) this.hooks.onRestored();
        } catch (err) {
          console.error('[fluid-ripple] context restore failed', err);
        }
      };
      canvas.addEventListener('webglcontextlost', this._onLost, false);
      canvas.addEventListener('webglcontextrestored', this._onRestored, false);
      this._initGL();
    }

    // ------------------------------------------------------------- set-up
    _initGL() {
      const gl = this.canvas.getContext('webgl2', CONTEXT_ATTRS);
      if (!gl) throw new Error('WebGL2 is not available');
      this.gl = gl;

      const hasCBF = !!gl.getExtension('EXT_color_buffer_float');
      const hasCBHF = !!gl.getExtension('EXT_color_buffer_half_float');
      const floatLinear = !!gl.getExtension('OES_texture_float_linear');

      const F32 = { internal: gl.RGBA32F, type: gl.FLOAT, name: 'RGBA32F', bits: 32 };
      const F16 = { internal: gl.RGBA16F, type: gl.HALF_FLOAT, name: 'RGBA16F', bits: 16 };
      const candidates = [];
      if (hasCBF && this.hooks.format !== '16f') candidates.push(F32);
      if (hasCBF || hasCBHF) candidates.push(F16);
      this.stateFmt = candidates.find(f => this._isRenderable(f)) || null;
      if (!this.stateFmt) throw new Error('No renderable floating-point texture format');

      // Field texture wants hardware filtering: RGBA16F is filterable in core WebGL2.
      if ((hasCBF || hasCBHF) && this._isRenderable(F16)) {
        this.fieldFmt = F16;
        this.manualFilter = false;
      } else {
        this.fieldFmt = this.stateFmt;
        this.manualFilter = !(this.stateFmt.bits === 16 || floatLinear);
      }

      // Half floats cannot represent tiny per-frame decay factors; batch them.
      this.decay = new DecayAccumulator(this.stateFmt.bits === 16 ? 0.004 : 0);

      this.progs = {
        sim: this._program(SIM_FS),
        splat: this._program(SPLAT_FS),
        field: this._program(FIELD_FS),
        render: this._program(RENDER_FS, this.manualFilter ? '#define MANUAL_FILTER\n' : ''),
        copy: this._program(COPY_FS)
      };

      this.vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      this.paletteTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.paletteTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 100, 120, 255]));

      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DITHER);
    }

    _isRenderable(fmt) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internal, 4, 4, 0, gl.RGBA, fmt.type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      return ok;
    }

    _program(fsBody, defines) {
      const gl = this.gl;
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) {
          const log = gl.getShaderInfoLog(sh);
          gl.deleteShader(sh);
          throw new Error('Shader compile failed: ' + log);
        }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, HEADER + (defines || '') + fsBody);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.bindAttribLocation(prog, 0, 'aPos');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) {
        throw new Error('Program link failed: ' + gl.getProgramInfoLog(prog));
      }
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      const u = {};
      const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(prog, i);
        const name = info.name.replace(/\[0\]$/, '');
        u[name] = gl.getUniformLocation(prog, info.name);
      }
      return { prog, u };
    }

    _target(w, h, fmt, filter) {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internal, w, h, 0, gl.RGBA, fmt.type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fbo, w, h };
    }

    _free(t) {
      if (!t) return;
      this.gl.deleteFramebuffer(t.fbo);
      this.gl.deleteTexture(t.tex);
    }

    // ------------------------------------------------------------- public API
    get info() {
      return {
        backend: 'WebGL2',
        format: this.stateFmt ? this.stateFmt.name : '?',
        grid: `${this.gridW}×${this.gridH}`,
        cells: this.gridW * this.gridH,
        cell: this.cell
      };
    }

    resize(cssW, cssH, renderScale, cell) {
      if (this.lost) return;
      const gl = this.gl;
      this._renderScale = renderScale;
      const cw = Math.max(1, Math.round(cssW * renderScale));
      const ch = Math.max(1, Math.round(cssH * renderScale));
      if (this.canvas.width !== cw) this.canvas.width = cw;
      if (this.canvas.height !== ch) this.canvas.height = ch;

      const gw = Math.max(8, Math.ceil(cssW / cell));
      const gh = Math.max(8, Math.ceil(cssH / cell));
      const same = this.state && gw === this.gridW && gh === this.gridH && cell === this.cell;
      this.cssW = cssW;
      this.cssH = cssH;
      this._dirty = true;
      if (same) return;

      const next = [
        this._target(gw, gh, this.stateFmt, gl.NEAREST),
        this._target(gw, gh, this.stateFmt, gl.NEAREST)
      ];
      if (this.state) {
        const old = this.state[this.cur];
        const P = this.progs.copy;
        gl.useProgram(P.prog);
        gl.bindVertexArray(this.vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, old.tex);
        gl.uniform1i(P.u.uSrc, 0);
        gl.uniform2i(P.u.uSrcSize, old.w, old.h);
        gl.uniform1f(P.u.uScale, cell / this.cell);
        gl.uniform1f(P.u.uNewH, gh);
        gl.uniform1f(P.u.uOldH, old.h);
        gl.bindFramebuffer(gl.FRAMEBUFFER, next[0].fbo);
        gl.viewport(0, 0, gw, gh);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        this.state.forEach(t => this._free(t));
      }
      this._free(this.field);
      this.state = next;
      this.cur = 0;
      this.field = this._target(gw, gh, this.fieldFmt, this.manualFilter ? gl.NEAREST : gl.LINEAR);
      this.gridW = gw;
      this.gridH = gh;
      this.cell = cell;
    }

    setPalette(lut) {
      this._lut = lut;
      if (this.lost) return;
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.paletteTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lut.length / 4, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, lut);
      this._dirty = true;
    }

    clear() {
      if (this.lost || !this.state) return;
      const gl = this.gl;
      for (const t of this.state) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
        gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.decay.reset();
      this._dirty = true;
    }

    /**
     * Advance the simulation by dt seconds.
     * @param {number} dt
     * @param {Array} splats  [{type, x0, y0, x1, y1, amp, sigma}] in CSS px
     * @param {object} P      {speed, nu, decay, leak, calm, absorb, band}
     */
    step(dt, splats, P) {
      if (this.lost || !this.state) return null;
      const gl = this.gl;
      gl.bindVertexArray(this.vao);
      gl.viewport(0, 0, this.gridW, this.gridH);
      gl.activeTexture(gl.TEXTURE0);

      const plan = planWithSplats(dt, P, this.cell, splats);
      const decay = this.decay.take(P.decay + P.calm, P.leak + P.calm, plan.simDt);
      const absorb = P.absorb ? P.absorbRate * plan.simDt : 0;

      // Wave-equation uniforms persist on the program across the splat passes.
      const M = this.progs.sim;
      gl.useProgram(M.prog);
      gl.uniform1i(M.u.uState, 0);
      gl.uniform2i(M.u.uSize, this.gridW, this.gridH);
      gl.uniform1f(M.u.uDt, plan.tau);
      gl.uniform1f(M.u.uC2, plan.c2);
      gl.uniform1f(M.u.uNu, plan.nu);
      gl.uniform1f(M.u.uBand, Math.max(2, P.band / this.cell));
      gl.uniform1f(M.u.uRelease, plan.release);

      for (let g = 0; g < plan.groups; g++) {
        // 1. deposit this group's share of the touches
        const part = plan.parts[g];
        if (part.length) {
          this._splats(part);
          gl.useProgram(M.prog);
        }
        // 2. its share of the substeps
        const from = Math.floor((g * plan.steps) / plan.groups);
        const to = Math.floor(((g + 1) * plan.steps) / plan.groups);
        for (let i = from; i < to; i++) {
          const last = i === plan.steps - 1;
          gl.uniform1f(M.u.uDampV, last ? decay.v : 1);
          gl.uniform1f(M.u.uDampH, last ? decay.h : 1);
          gl.uniform1f(M.u.uAbsorb, last ? absorb : 0);
          this._pass();
        }
      }
      this._dirty = true;
      return plan;
    }

    _splats(list) {
      const gl = this.gl;
      const S = this.progs.splat;
      gl.useProgram(S.prog);
      gl.uniform1i(S.u.uState, 0);
      for (let start = 0; start < list.length; start += MAX_SPLATS) {
        const n = Math.min(MAX_SPLATS, list.length - start);
        for (let i = 0; i < n; i++) {
          const s = list[start + i];
          splatToGrid(s, this.cell, this.gridH, this._segBuf, i * 4);
          this._parBuf[i * 4] = s.amp;
          this._parBuf[i * 4 + 1] = Math.max(0.6, s.sigma / this.cell);
          this._parBuf[i * 4 + 2] = s.type;
          this._parBuf[i * 4 + 3] = 0;
        }
        gl.uniform1i(S.u.uCount, n);
        gl.uniform4fv(S.u.uSeg, this._segBuf);
        gl.uniform4fv(S.u.uPar, this._parBuf);
        this._pass();
      }
    }

    _pass() {
      const gl = this.gl;
      const src = this.state[this.cur];
      const dst = this.state[1 - this.cur];
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.cur = 1 - this.cur;
    }

    render(look) {
      if (this.lost || !this.state) return;
      const gl = this.gl;
      gl.bindVertexArray(this.vao);

      // 3. field (slopes + curvature) at grid resolution
      if (this._dirty) {
        const Fp = this.progs.field;
        gl.useProgram(Fp.prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.state[this.cur].tex);
        gl.uniform1i(Fp.u.uState, 0);
        gl.uniform2i(Fp.u.uSize, this.gridW, this.gridH);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.field.fbo);
        gl.viewport(0, 0, this.gridW, this.gridH);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        this._dirty = false;
      }

      // 4. shade to screen
      const R = this.progs.render;
      const u = R.u;
      gl.useProgram(R.prog);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.field.tex);
      gl.uniform1i(u.uField, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.paletteTex);
      gl.uniform1i(u.uPalette, 1);
      gl.activeTexture(gl.TEXTURE0);

      gl.uniform2f(u.uFieldSize, this.gridW, this.gridH);
      gl.uniform2f(u.uMap, this.cssW / (this.cell * this.gridW), this.cssH / (this.cell * this.gridH));
      gl.uniform1f(u.uCell, this.cell);
      gl.uniform2f(u.uCanvas, this.canvas.width, this.canvas.height);
      gl.uniform1f(u.uBicubic, look.bicubic ? 1 : 0);
      gl.uniform1f(u.uMode, look.mode);
      gl.uniform1f(u.uGain, look.gain);
      gl.uniform1f(u.uSlopeGain, look.slopeGain);
      gl.uniform1f(u.uNormal, look.normal);
      gl.uniform1f(u.uLight, look.light);
      gl.uniform1f(u.uDiffuse, look.diffuse);
      gl.uniform1f(u.uSpec, look.spec);
      gl.uniform1f(u.uShine, look.shine);
      gl.uniform1f(u.uCaustic, look.caustic);
      gl.uniform1f(u.uFresnel, look.fresnel);
      gl.uniform1f(u.uVignette, look.vignette);
      gl.uniform3fv(u.uSpecColor, look.specColor);
      gl.uniform3fv(u.uAccent, look.accent);
      gl.uniform3fv(u.uSky, look.sky);
      this._seed = (this._seed + 7.31) % 1024;
      gl.uniform1f(u.uSeed, this._seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /** Debug/test helper: reads the state back and summarizes it. */
    readStats() {
      if (this.lost || !this.state) return null;
      const gl = this.gl;
      const t = this.state[this.cur];
      const buf = new Float32Array(t.w * t.h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      try {
        gl.readPixels(0, 0, t.w, t.h, gl.RGBA, gl.FLOAT, buf);
      } catch (e) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return null;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      let maxH = 0, maxV = 0, sum = 0, bad = 0;
      for (let i = 0; i < buf.length; i += 4) {
        const h = buf[i], v = buf[i + 1];
        if (!isFinite(h) || !isFinite(v)) { bad++; continue; }
        maxH = Math.max(maxH, Math.abs(h));
        maxV = Math.max(maxV, Math.abs(v));
        sum += h;
      }
      return { maxH, maxV, meanH: sum / (t.w * t.h), nonFinite: bad };
    }

    destroy() {
      this.canvas.removeEventListener('webglcontextlost', this._onLost);
      this.canvas.removeEventListener('webglcontextrestored', this._onRestored);
      const ext = this.gl && this.gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    }
  }

  FR.WebGLEngine = WebGLEngine;
})(window.FR = window.FR || {});
