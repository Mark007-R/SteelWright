/* Gunsmith Bench · textures.
   Every surface texture is drawn in code (no image files): noise fields, micro normal maps,
   scratches, wood grain, the bench top, the cutting mat and the small text marks. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  /* tileable value noise, several octaves. bx/by = lattice cells across the tile for the first octave */
  function fbm(w, h, bx, by, oct, seed, gain) {
    const out = new Float32Array(w * h);
    const rnd = rng(seed);
    let amp = 1;
    let sum = 0;
    for (let o = 0; o < oct; o += 1) {
      const px = Math.max(1, Math.round(bx * (1 << o)));
      const py = Math.max(1, Math.round(by * (1 << o)));
      const lat = new Float32Array(px * py);
      for (let i = 0; i < lat.length; i += 1) lat[i] = rnd();
      const kx = px / w;
      const ky = py / h;
      for (let y = 0; y < h; y += 1) {
        const fy = y * ky;
        const y0 = Math.floor(fy);
        const ty = fy - y0;
        const wy = ty * ty * (3 - 2 * ty);
        const r0 = (y0 % py) * px;
        const r1 = ((y0 + 1) % py) * px;
        for (let x = 0; x < w; x += 1) {
          const fx = x * kx;
          const x0 = Math.floor(fx);
          const tx = fx - x0;
          const wx = tx * tx * (3 - 2 * tx);
          const c0 = x0 % px;
          const c1 = (x0 + 1) % px;
          const a = lat[r0 + c0];
          const b = lat[r0 + c1];
          const c = lat[r1 + c0];
          const d = lat[r1 + c1];
          const top = a + (b - a) * wx;
          const bot = c + (d - c) * wx;
          out[y * w + x] += (top + (bot - top) * wy) * amp;
        }
      }
      sum += amp;
      amp *= gain;
    }
    for (let i = 0; i < out.length; i += 1) out[i] /= sum;
    return out;
  }

  function stretch(a) {
    let lo = 1e9;
    let hi = -1e9;
    for (let i = 0; i < a.length; i += 1) { if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; }
    const k = 1 / ((hi - lo) || 1);
    for (let i = 0; i < a.length; i += 1) a[i] = (a[i] - lo) * k;
    return a;
  }

  /* height field -> tangent-space normal map (tiles) */
  function normalFrom(hf, w, h, k) {
    const d = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y += 1) {
      const yu = ((y + 1) % h) * w;
      const yd = ((y + h - 1) % h) * w;
      const yy = y * w;
      for (let x = 0; x < w; x += 1) {
        const dx = (hf[yy + (x + 1) % w] - hf[yy + (x + w - 1) % w]) * k;
        const dy = (hf[yu + x] - hf[yd + x]) * k;
        const il = 1 / Math.sqrt(dx * dx + dy * dy + 1);
        const i = (yy + x) * 4;
        d[i] = (-dx * il * 0.5 + 0.5) * 255;
        d[i + 1] = (-dy * il * 0.5 + 0.5) * 255;
        d[i + 2] = (il * 0.5 + 0.5) * 255;
        d[i + 3] = 255;
      }
    }
    return d;
  }

  class TexLib {
    constructor(T) {
      this.T = T;
      this.cache = {};
      this.marks = {};
    }

    /* tile = size of one repeat in centimetres (model UVs are in cm) */
    data(d, w, h, srgb, tile) {
      const T = this.T;
      const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.UnsignedByteType);
      t.wrapS = T.RepeatWrapping;
      t.wrapT = T.RepeatWrapping;
      t.magFilter = T.LinearFilter;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 8;
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      if (tile) t.repeat.set(1 / tile, 1 / (tile * h / w));
      t.needsUpdate = true;
      return t;
    }

    canvas(c, srgb, tile, clamp) {
      const T = this.T;
      const t = new T.CanvasTexture(c);
      t.wrapS = clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping;
      t.wrapT = clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping;
      t.anisotropy = 8;
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      if (tile) t.repeat.set(1 / tile, 1 / tile);
      return t;
    }

    get(name) {
      if (this.cache[name] === undefined) {
        let t = null;
        try { t = this.make(name); } catch (e) { t = null; }
        if (this.cache[name] === undefined) this.cache[name] = t;
      }
      return this.cache[name];
    }

    make(name) {
      if (name === 'noise') return this.noise();
      if (name === 'scratch') return this.scratch();
      if (name === 'nGrain') return this.data(normalFrom(fbm(512, 512, 256, 256, 2, 21, 0.55), 512, 512, 2.2), 512, 512, false, 3.2);
      if (name === 'nPoly') return this.data(normalFrom(fbm(512, 512, 90, 90, 3, 22, 0.6), 512, 512, 4.2), 512, 512, false, 4.4);
      if (name === 'nCast') return this.data(normalFrom(fbm(512, 512, 40, 40, 4, 27, 0.62), 512, 512, 5.5), 512, 512, false, 5);
      if (name === 'nBrush') return this.data(normalFrom(fbm(512, 512, 3, 210, 3, 23, 0.6), 512, 512, 2.4), 512, 512, false, 5);
      if (name === 'nStipple') return this.stipple();
      if (name === 'nKnurl') return this.knurl();
      if (name === 'nRib') return this.rib();
      if (name === 'nCloth') return this.cloth();
      if (name === 'wood' || name === 'nWood' || name === 'ash' || name === 'nAsh') { this.wood(); return this.cache[name]; }
      if (name === 'bench' || name === 'nBench') { this.bench(); return this.cache[name]; }
      if (name === 'mat') return this.mat();
      if (name === 'peg') return this.peg();
      return null;
    }

    /* perforated hardboard for the wall behind the bench: holes every 2.54 cm */
    peg() {
      const n = 512;
      const c = document.createElement('canvas');
      c.width = n;
      c.height = n;
      const x = c.getContext('2d');
      x.fillStyle = '#a07a52';
      x.fillRect(0, 0, n, n);
      const rnd = rng(91);
      for (let i = 0; i < 5200; i += 1) {
        x.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,236,200' : '40,24,10') + ',' + (0.02 + rnd() * 0.05).toFixed(3) + ')';
        x.fillRect(rnd() * n, rnd() * n, 1 + rnd() * 9, 1 + rnd() * 2);
      }
      const step = n / 8;
      for (let j = 0; j < 8; j += 1) {
        for (let i = 0; i < 8; i += 1) {
          const cx = (i + 0.5) * step;
          const cy = (j + 0.5) * step;
          x.fillStyle = 'rgba(255,232,196,0.28)';
          x.beginPath();
          x.arc(cx, cy + 1.6, 8.6, 0, Math.PI * 2);
          x.fill();
          x.fillStyle = '#120d09';
          x.beginPath();
          x.arc(cx, cy, 8, 0, Math.PI * 2);
          x.fill();
        }
      }
      return this.canvas(c, true, 20.32, false);
    }

    /* R fine grain · G medium blotches · B large patches · A handling smudges */
    noise() {
      const n = 512;
      const r = stretch(fbm(n, n, 128, 128, 2, 101, 0.6));
      const g = stretch(fbm(n, n, 10, 10, 4, 102, 0.55));
      const b = stretch(fbm(n, n, 3, 3, 5, 103, 0.55));
      const a = stretch(fbm(n, n, 6, 6, 3, 104, 0.5));
      const d = new Uint8Array(n * n * 4);
      for (let i = 0; i < n * n; i += 1) {
        d[i * 4] = r[i] * 255;
        d[i * 4 + 1] = g[i] * 255;
        d[i * 4 + 2] = b[i] * 255;
        d[i * 4 + 3] = a[i] * 255;
      }
      return this.data(d, n, n, false, 0);
    }

    /* thin random scratches, scuff clusters and pits; mostly along the length of the gun */
    scratch() {
      const n = 1024;
      const c = document.createElement('canvas');
      c.width = n;
      c.height = n;
      const x = c.getContext('2d');
      x.fillStyle = '#000';
      x.fillRect(0, 0, n, n);
      x.lineCap = 'round';
      const rnd = rng(77);
      const line = (x0, y0, x1, y1, w, a, bend) => {
        x.strokeStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
        x.lineWidth = w;
        for (let ox = -n; ox <= n; ox += n) {
          for (let oy = -n; oy <= n; oy += n) {
            x.beginPath();
            x.moveTo(x0 + ox, y0 + oy);
            x.quadraticCurveTo((x0 + x1) / 2 + ox + bend, (y0 + y1) / 2 + oy - bend, x1 + ox, y1 + oy);
            x.stroke();
          }
        }
      };
      for (let i = 0; i < 360; i += 1) {
        const px = rnd() * n;
        const py = rnd() * n;
        const ang = rnd() < 0.62 ? (rnd() - 0.5) * 0.7 : rnd() * Math.PI;
        const len = 10 + Math.pow(rnd(), 2.2) * 300;
        line(px, py, px + Math.cos(ang) * len, py + Math.sin(ang) * len, 0.5 + rnd() * 0.9, 0.1 + rnd() * 0.7, (rnd() - 0.5) * len * 0.12);
      }
      for (let k = 0; k < 18; k += 1) {
        const cx = rnd() * n;
        const cy = rnd() * n;
        const ang = (rnd() - 0.5) * 1.2;
        const m = 6 + Math.floor(rnd() * 14);
        for (let j = 0; j < m; j += 1) {
          const off = (rnd() - 0.5) * 46;
          const len = 8 + rnd() * 44;
          const sx = cx - Math.sin(ang) * off + (rnd() - 0.5) * 20;
          const sy = cy + Math.cos(ang) * off + (rnd() - 0.5) * 20;
          line(sx, sy, sx + Math.cos(ang) * len, sy + Math.sin(ang) * len, 0.6 + rnd() * 0.8, 0.15 + rnd() * 0.5, 0);
        }
      }
      for (let i = 0; i < 460; i += 1) {
        x.fillStyle = 'rgba(255,255,255,' + (0.2 + rnd() * 0.7).toFixed(3) + ')';
        x.beginPath();
        x.arc(rnd() * n, rnd() * n, 0.4 + rnd() * 1.3, 0, Math.PI * 2);
        x.fill();
      }
      const t = this.canvas(c, false, 0, false);
      t.minFilter = this.T.LinearMipmapLinearFilter;
      return t;
    }

    stipple() {
      const n = 512;
      const cells = 26;
      const h = new Float32Array(n * n);
      const rnd = rng(31);
      const cs = n / cells;
      for (let j = 0; j < cells; j += 1) {
        for (let i = 0; i < cells; i += 1) {
          const cx = Math.round((i + 0.5 + (j % 2 ? 0.5 : 0) + (rnd() - 0.5) * 0.3) * cs);
          const cy = Math.round((j + 0.5 + (rnd() - 0.5) * 0.3) * cs);
          const rad = cs * (0.38 + rnd() * 0.1);
          const r0 = Math.ceil(rad);
          for (let dy = -r0; dy <= r0; dy += 1) {
            for (let dx = -r0; dx <= r0; dx += 1) {
              const d = Math.hypot(dx, dy) / rad;
              if (d >= 1) continue;
              const v = Math.cos(d * Math.PI / 2);
              const k = (((cy + dy) % n + n) % n) * n + (((cx + dx) % n + n) % n);
              if (v > h[k]) h[k] = v;
            }
          }
        }
      }
      return this.data(normalFrom(h, n, n, 7), n, n, false, 3.2);
    }

    knurl() {
      const n = 256;
      const h = new Float32Array(n * n);
      const f = 16;
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          const u = x / n * f;
          const v = y / n * f;
          let a = (u + v) % 1;
          let b = ((u - v) % 1 + 1) % 1;
          a = 1 - Math.abs(2 * a - 1);
          b = 1 - Math.abs(2 * b - 1);
          h[y * n + x] = Math.min(a, b);
        }
      }
      return this.data(normalFrom(h, n, n, 5), n, n, false, 1.9);
    }

    rib() {
      const n = 256;
      const h = new Float32Array(n * n);
      for (let y = 0; y < n; y += 1) {
        const v = 0.5 + 0.5 * Math.cos(y / n * Math.PI * 2 * 12);
        const s = v * v * (3 - 2 * v);
        for (let x = 0; x < n; x += 1) h[y * n + x] = s;
      }
      return this.data(normalFrom(h, n, n, 5), n, n, false, 3.6);
    }

    cloth() {
      const n = 256;
      const h = new Float32Array(n * n);
      const f = 40;
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          const u = x / n * f;
          const v = y / n * f;
          const over = (Math.floor(u) + Math.floor(v)) % 2 === 0;
          const a = Math.sin((u % 1) * Math.PI);
          const b = Math.sin((v % 1) * Math.PI);
          h[y * n + x] = over ? a * 0.9 + b * 0.2 : b * 0.9 + a * 0.2;
        }
      }
      return this.data(normalFrom(h, n, n, 3), n, n, false, 4);
    }

    /* walnut: colour map + pore/grain normal map. Grain runs along U.
       'ash' is a second, pale wood for tool handles, bats, sticks and guitar tops. Its grain is straighter and finer:
       thin dark growth lines on a straw ground, with a normal map of its own. */
    wood() {
      const n = 512;
      const warp = stretch(fbm(n, n, 3, 3, 4, 201, 0.5));
      const fib = stretch(fbm(n, n, 6, 220, 3, 202, 0.6));
      const med = stretch(fbm(n, n, 8, 24, 3, 203, 0.5));
      const sway = stretch(fbm(n, n, 2, 3, 3, 204, 0.5));
      const d = new Uint8Array(n * n * 4);
      const pale = new Uint8Array(n * n * 4);
      const h = new Float32Array(n * n);
      const hp = new Float32Array(n * n);
      for (let y = 0; y < n; y += 1) {
        for (let x = 0; x < n; x += 1) {
          const i = y * n + x;
          const t = (y / n) * 9 + warp[i] * 2.6;
          let ringv = 0.5 + 0.5 * Math.cos(6.2832 * t);
          ringv = Math.pow(ringv, 1.8);
          const tone = Math.min(1, Math.max(0, 0.5 * ringv + 0.34 * fib[i] + 0.16 * med[i]));
          h[i] = tone * 0.7 + fib[i] * 0.3;
          d[i * 4] = 58 + tone * 96;
          d[i * 4 + 1] = 33 + tone * 62;
          d[i * 4 + 2] = 18 + tone * 38;
          d[i * 4 + 3] = 255;
          const line = Math.pow(0.5 + 0.5 * Math.cos(6.2832 * ((y / n) * 22 + sway[i] * 0.9)), 5);
          const lit = Math.min(1, Math.max(0, 0.96 - 0.5 * line - 0.3 * (1 - fib[i]) - 0.16 * (1 - med[i])));
          hp[i] = lit * 0.6 + fib[i] * 0.4;
          pale[i * 4] = 166 + lit * 60;
          pale[i * 4 + 1] = 128 + lit * 62;
          pale[i * 4 + 2] = 82 + lit * 58;
          pale[i * 4 + 3] = 255;
        }
      }
      this.cache.nWood = this.data(normalFrom(h, n, n, 2.4), n, n, false, 18);
      this.cache.wood = this.data(d, n, n, true, 18);
      this.cache.nAsh = this.data(normalFrom(hp, n, n, 2.0), n, n, false, 18);
      this.cache.ash = this.data(pale, n, n, true, 18);
    }

    /* butcher-block bench top: glued strips with joints, grain, stains */
    bench() {
      const w = 1024;
      const hh = 512;
      const strips = 14;
      const rnd = rng(301);
      const tone = [];
      const phase = [];
      const freq = [];
      const joint = [];
      for (let s = 0; s < strips; s += 1) {
        tone.push(0.8 + rnd() * 0.28);
        phase.push(rnd() * 50);
        freq.push(2 + rnd() * 4);
        joint.push(Math.floor(rnd() * w));
      }
      const warp = stretch(fbm(w, hh, 4, 2, 4, 302, 0.5));
      const fib = stretch(fbm(w, hh, 8, 200, 3, 303, 0.6));
      const stain = stretch(fbm(w, hh, 5, 3, 4, 304, 0.55));
      const d = new Uint8Array(w * hh * 4);
      const h = new Float32Array(w * hh);
      const sh = hh / strips;
      for (let y = 0; y < hh; y += 1) {
        const s = Math.min(strips - 1, Math.floor(y / sh));
        const fy = y / sh - s;
        for (let x = 0; x < w; x += 1) {
          const i = y * w + x;
          const t = fy * freq[s] + warp[i] * 1.6 + phase[s];
          let ringv = 0.5 + 0.5 * Math.cos(6.2832 * t);
          ringv = Math.pow(ringv, 1.4);
          let v = (0.42 + 0.3 * ringv + 0.28 * fib[i]) * tone[s];
          let groove = 0;
          if (fy < 0.03 || fy > 0.97) groove = 1;
          const jd = Math.abs(((x - joint[s]) % w + w) % w);
          if (jd < 1.5 || jd > w - 1.5) groove = 1;
          const st = stain[i];
          const dark = 1 - 0.3 * Math.min(1, Math.max(0, (st - 0.62) / 0.2));
          v = Math.min(1, v) * dark * (1 - groove * 0.5);
          h[i] = v * 0.5 + fib[i] * 0.25 - groove * 0.9;
          d[i * 4] = 96 + v * 96;
          d[i * 4 + 1] = 64 + v * 74;
          d[i * 4 + 2] = 38 + v * 50;
          d[i * 4 + 3] = 255;
        }
      }
      this.cache.nBench = this.data(normalFrom(h, w, hh, 2.6), w, hh, false, 128);
      this.cache.bench = this.data(d, w, hh, true, 128);
    }

    /* self-healing cutting mat, 140 x 70 cm, printed 1 cm grid */
    mat() {
      const w = 2048;
      const h = 1024;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d');
      x.fillStyle = '#27423d';
      x.fillRect(0, 0, w, h);
      const rnd = rng(55);
      for (let i = 0; i < 2600; i += 1) {
        x.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,255,255' : '0,0,0') + ',' + (0.012 + rnd() * 0.02).toFixed(3) + ')';
        const s = 6 + rnd() * 60;
        x.beginPath();
        x.arc(rnd() * w, rnd() * h, s, 0, Math.PI * 2);
        x.fill();
      }
      const pc = w / 140;
      const m = 2 * pc;
      const cols = 136;
      const rows = 66;
      const ink = (a) => 'rgba(226,236,228,' + a + ')';
      for (let i = 0; i <= cols; i += 1) {
        const big = i % 10 === 0;
        const mid = i % 5 === 0;
        x.strokeStyle = ink(big ? 0.5 : (mid ? 0.28 : 0.11));
        x.lineWidth = big ? 2.2 : (mid ? 1.5 : 1);
        x.beginPath();
        x.moveTo(m + i * pc, m);
        x.lineTo(m + i * pc, m + rows * pc);
        x.stroke();
      }
      for (let j = 0; j <= rows; j += 1) {
        const big = j % 10 === 0;
        const mid = j % 5 === 0;
        x.strokeStyle = ink(big ? 0.5 : (mid ? 0.28 : 0.11));
        x.lineWidth = big ? 2.2 : (mid ? 1.5 : 1);
        x.beginPath();
        x.moveTo(m, m + j * pc);
        x.lineTo(m + cols * pc, m + j * pc);
        x.stroke();
      }
      x.strokeStyle = ink(0.16);
      x.lineWidth = 1.2;
      [30, 45, 60].forEach((deg) => {
        const a = deg * Math.PI / 180;
        const len = Math.min(cols * pc / Math.cos(a), rows * pc / Math.sin(a));
        x.beginPath();
        x.moveTo(m, m + rows * pc);
        x.lineTo(m + Math.cos(a) * len, m + rows * pc - Math.sin(a) * len);
        x.stroke();
      });
      x.fillStyle = ink(0.62);
      x.font = 'bold 15px Arial, Helvetica, sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'top';
      for (let i = 0; i <= cols; i += 10) x.fillText(String(i), m + i * pc, m + rows * pc + 5);
      x.textAlign = 'right';
      x.textBaseline = 'middle';
      for (let j = 10; j <= rows; j += 10) x.fillText(String(j), m - 5, m + (rows - j) * pc);
      x.strokeStyle = ink(0.62);
      x.lineWidth = 3;
      x.strokeRect(m, m, cols * pc, rows * pc);
      x.textAlign = 'right';
      x.textBaseline = 'bottom';
      x.font = 'bold 22px Arial, Helvetica, sans-serif';
      x.fillStyle = ink(0.5);
      x.fillText('STEELWRIGHT MAT  ·  136 × 66 cm  ·  1 cm GRID', m + cols * pc - 12, m + rows * pc - 10);
      x.font = 'bold 13px Arial, Helvetica, sans-serif';
      x.fillStyle = ink(0.4);
      x.textAlign = 'left';
      x.fillText('30°   45°   60°', m + 12, m + rows * pc - 10);
      for (let i = 0; i < 90; i += 1) {
        x.strokeStyle = 'rgba(210,225,215,' + (0.03 + rnd() * 0.07).toFixed(3) + ')';
        x.lineWidth = 0.6 + rnd() * 1.2;
        const px = rnd() * w;
        const py = rnd() * h;
        const a = rnd() * Math.PI;
        const len = 20 + rnd() * 240;
        x.beginPath();
        x.moveTo(px, py);
        x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
        x.stroke();
      }
      const t = this.canvas(c, true, 0, true);
      t.minFilter = this.T.LinearMipmapLinearFilter;
      return t;
    }

    /* small text mark (roll marks, selector letters, labels): white on clear.
       heavy draws thicker letters: dark print on a light ground thins out when it is seen small */
    mark(text, opt) {
      const o = opt || {};
      const key = text + '|' + (o.font || '') + '|' + (o.box ? 1 : 0) + (o.heavy ? '|h' : '');
      if (this.marks[key]) return this.marks[key];
      const px = 64;
      const font = (o.font || 'bold') + ' ' + px + 'px "Arial Narrow", Arial, Helvetica, sans-serif';
      const lines = String(text).split('\n');
      const c = document.createElement('canvas');
      let x = c.getContext('2d');
      x.font = font;
      let wide = 8;
      lines.forEach((ln) => { wide = Math.max(wide, x.measureText(ln).width); });
      const pad = o.box ? 22 : 6;
      c.width = Math.ceil(wide + pad * 2);
      c.height = Math.ceil(lines.length * px * 1.08 + pad * 2);
      x = c.getContext('2d');
      x.font = font;
      x.textBaseline = 'middle';
      x.textAlign = 'center';
      x.fillStyle = '#fff';
      lines.forEach((ln, i) => x.fillText(ln, c.width / 2, pad + px * 0.54 + i * px * 1.08));
      if (o.heavy) {
        x.strokeStyle = '#fff';
        x.lineJoin = 'round';
        x.lineWidth = px * 0.07;
        lines.forEach((ln, i) => x.strokeText(ln, c.width / 2, pad + px * 0.54 + i * px * 1.08));
      }
      if (o.box) {
        x.strokeStyle = '#fff';
        x.lineWidth = 5;
        x.strokeRect(5, 5, c.width - 10, c.height - 10);
      }
      const t = this.canvas(c, false, 0, true);
      t.minFilter = this.T.LinearMipmapLinearFilter;
      const out = { tex: t, aspect: c.width / c.height };
      this.marks[key] = out;
      return out;
    }

    dispose() {
      Object.keys(this.cache).forEach((k) => { if (this.cache[k]) this.cache[k].dispose(); });
      Object.keys(this.marks).forEach((k) => this.marks[k].tex.dispose());
      this.cache = {};
      this.marks = {};
    }
  }

  GS.rng = rng;
  GS.TexLib = TexLib;
})();
