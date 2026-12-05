/* Gunsmith Bench · geometry kernel.
   Turns a part's list of simple shapes (units: cm) into a few merged meshes, one per material.
   Every edge gets a small rounded bevel with smooth shading, because nothing real has a perfectly sharp edge. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const RAD = Math.PI / 180;

  /* closed outline with rounded corners; a point may carry its own radius as a third number */
  function ring(path, pts, r, rmin) {
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const p = pts[i];
      const a = pts[(i + n - 1) % n];
      const b = pts[(i + 1) % n];
      let rr = p[2] != null ? p[2] : r;
      if (rr > 0.02 && rr < rmin) rr = rmin;
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
      const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const t = Math.min(rr, la * 0.45, lb * 0.45);
      if (t < 0.02) {
        if (i) path.lineTo(p[0], p[1]); else path.moveTo(p[0], p[1]);
        continue;
      }
      const ax = p[0] + (a[0] - p[0]) * t / la;
      const ay = p[1] + (a[1] - p[1]) * t / la;
      const bx = p[0] + (b[0] - p[0]) * t / lb;
      const by = p[1] + (b[1] - p[1]) * t / lb;
      if (i) path.lineTo(ax, ay); else path.moveTo(ax, ay);
      path.quadraticCurveTo(p[0], p[1], bx, by);
    }
    path.closePath();
  }

  function extrude(T, sh, depth, bv, segs, curve) {
    const inner = Math.max(0.01, depth - 2 * bv);
    const cfg = bv > 0.005
      ? { depth: inner, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: segs, steps: 1, curveSegments: curve || 8 }
      : { depth: inner, bevelEnabled: false, steps: 1, curveSegments: curve || 8 };
    const geo = new T.ExtrudeGeometry(sh, cfg);
    geo.translate(0, 0, -inner / 2);
    return geo;
  }

  /* weighted smooth normals: neighbours within the crease angle are blended by face area,
     so big flat faces stay flat and only the bevel bands shade round */
  function smoothNormals(T, geo, creaseDeg) {
    const pos = geo.attributes.position.array;
    const nv = pos.length / 3;
    const nt = nv / 3;
    const fn = new Float32Array(nt * 3);
    const fa = new Float32Array(nt);
    for (let t = 0; t < nt; t += 1) {
      const i = t * 9;
      const ux = pos[i + 3] - pos[i];
      const uy = pos[i + 4] - pos[i + 1];
      const uz = pos[i + 5] - pos[i + 2];
      const vx = pos[i + 6] - pos[i];
      const vy = pos[i + 7] - pos[i + 1];
      const vz = pos[i + 8] - pos[i + 2];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz);
      fa[t] = l * 0.5;
      if (l > 1e-12) { nx /= l; ny /= l; nz /= l; }
      fn[t * 3] = nx;
      fn[t * 3 + 1] = ny;
      fn[t * 3 + 2] = nz;
    }
    const map = new Map();
    const keys = new Float64Array(nv);
    const Q = 500;
    for (let v = 0; v < nv; v += 1) {
      const k = (Math.round(pos[v * 3] * Q) + 65536) + (Math.round(pos[v * 3 + 1] * Q) + 65536) * 131072 + (Math.round(pos[v * 3 + 2] * Q) + 65536) * 17179869184;
      keys[v] = k;
      let list = map.get(k);
      if (!list) { list = []; map.set(k, list); }
      list.push(v);
    }
    const out = new Float32Array(nv * 3);
    const cosC = Math.cos(creaseDeg * RAD);
    for (let v = 0; v < nv; v += 1) {
      const t = (v / 3) | 0;
      const nx = fn[t * 3];
      const ny = fn[t * 3 + 1];
      const nz = fn[t * 3 + 2];
      const list = map.get(keys[v]);
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let j = 0; j < list.length; j += 1) {
        const t2 = (list[j] / 3) | 0;
        const mx = fn[t2 * 3];
        const my = fn[t2 * 3 + 1];
        const mz = fn[t2 * 3 + 2];
        if (nx * mx + ny * my + nz * mz >= cosC) {
          const w = fa[t2];
          sx += mx * w;
          sy += my * w;
          sz += mz * w;
        }
      }
      const l = Math.hypot(sx, sy, sz);
      if (l > 1e-12) { out[v * 3] = sx / l; out[v * 3 + 1] = sy / l; out[v * 3 + 2] = sz / l; }
      else { out[v * 3] = nx; out[v * 3 + 1] = ny; out[v * 3 + 2] = nz; }
    }
    geo.setAttribute('normal', new T.BufferAttribute(out, 3));
    return geo;
  }

  /* turned profile around +Y. pts = [[along the axis, radius], ...].
     Gentle bends shade smooth; sharp corners get a tiny rounded chamfer. UVs are in cm. */
  function lathe(T, pts, opt) {
    const o = opt || {};
    const P = [];
    for (let i = 0; i < pts.length; i += 1) {
      const a = pts[i][0];
      const r = Math.max(pts[i][1], 0);
      const q = P[P.length - 1];
      if (q && Math.abs(q[0] - a) < 1e-5 && Math.abs(q[1] - r) < 1e-5) continue;
      P.push([a, r]);
    }
    const n = P.length;
    if (n < 2) return null;
    let rmax = 0;
    for (let i = 0; i < n; i += 1) if (P[i][1] > rmax) rmax = P[i][1];
    const S = [];
    for (let i = 0; i < n - 1; i += 1) {
      const da = P[i + 1][0] - P[i][0];
      const dr = P[i + 1][1] - P[i][1];
      const len = Math.hypot(da, dr);
      S.push({ ta: da / len, tr: dr / len, len: len });
    }
    const chMax = o.chamfer == null ? Math.min(0.05, rmax * 0.25) : o.chamfer;
    const cut = new Float32Array(n);
    const smooth = new Uint8Array(n);
    for (let i = 1; i < n - 1; i += 1) {
      const s0 = S[i - 1];
      const s1 = S[i];
      const ang = Math.acos(Math.max(-1, Math.min(1, s0.ta * s1.ta + s0.tr * s1.tr)));
      if (ang < 0.45) { smooth[i] = 1; continue; }
      if (P[i][1] < 1e-4) continue;
      const c = Math.min(chMax, s0.len * 0.3, s1.len * 0.3);
      if (c > 0.004) cut[i] = c;
    }
    const vnorm = (i) => {
      const s0 = S[i - 1];
      const s1 = S[i];
      const na = -(s0.tr * s0.len + s1.tr * s1.len);
      const nr = s0.ta * s0.len + s1.ta * s1.len;
      const l = Math.hypot(na, nr) || 1;
      return [na / l, nr / l];
    };
    const strips = [];
    for (let i = 0; i < n - 1; i += 1) {
      const s = S[i];
      const na = -s.tr;
      const nr = s.ta;
      let a0 = P[i][0];
      let r0 = P[i][1];
      let n0 = [na, nr];
      let a1 = P[i + 1][0];
      let r1 = P[i + 1][1];
      let n1 = [na, nr];
      if (i > 0) {
        if (smooth[i]) n0 = vnorm(i);
        else if (cut[i]) { a0 += s.ta * cut[i]; r0 += s.tr * cut[i]; }
      }
      if (i < n - 2) {
        if (smooth[i + 1]) n1 = vnorm(i + 1);
        else if (cut[i + 1]) { a1 -= s.ta * cut[i + 1]; r1 -= s.tr * cut[i + 1]; }
      }
      strips.push([a0, r0, n0[0], n0[1], a1, r1, n1[0], n1[1]]);
      if (i < n - 2 && cut[i + 1]) {
        const s2 = S[i + 1];
        const c = cut[i + 1];
        strips.push([a1, r1, na, nr, P[i + 1][0] + s2.ta * c, P[i + 1][1] + s2.tr * c, -s2.tr, s2.ta]);
      }
    }
    const rs = o.seg || (rmax < 0.35 ? 16 : (rmax < 0.9 ? 28 : (rmax < 2.2 ? 40 : (rmax < 4.5 ? 56 : 72))));
    const cs = new Float32Array(rs + 1);
    const sn = new Float32Array(rs + 1);
    for (let j = 0; j <= rs; j += 1) {
      const th = j / rs * Math.PI * 2;
      cs[j] = Math.cos(th);
      sn[j] = Math.sin(th);
    }
    let tri = 0;
    for (let i = 0; i < strips.length; i += 1) {
      if (strips[i][1] > 1e-6) tri += rs;
      if (strips[i][5] > 1e-6) tri += rs;
    }
    const pos = new Float32Array(tri * 9);
    const nor = new Float32Array(tri * 9);
    const uv = new Float32Array(tri * 6);
    let k = 0;
    let ku = 0;
    for (let i = 0; i < strips.length; i += 1) {
      const q = strips[i];
      const cap = Math.abs(q[4] - q[0]) < 0.35 * Math.abs(q[5] - q[1]);
      const rref = Math.max(q[1], q[5]) * Math.PI * 2 / rs;
      const put = (e, j) => {
        const a = q[e];
        const r = q[e + 1];
        pos[k] = r * cs[j];
        pos[k + 1] = a;
        pos[k + 2] = r * sn[j];
        nor[k] = q[e + 3] * cs[j];
        nor[k + 1] = q[e + 2];
        nor[k + 2] = q[e + 3] * sn[j];
        k += 3;
        if (cap) { uv[ku] = r * cs[j]; uv[ku + 1] = r * sn[j]; }
        else { uv[ku] = a; uv[ku + 1] = j * rref; }
        ku += 2;
      };
      for (let j = 0; j < rs; j += 1) {
        if (q[1] > 1e-6) { put(0, j); put(4, j); put(0, j + 1); }
        if (q[5] > 1e-6) { put(0, j + 1); put(4, j); put(4, j + 1); }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    return geo;
  }

  /* polygon bar along +Z (nuts, bolt heads, hex keys) */
  function prism(T, sides, r, len) {
    const sh = new T.Shape();
    const pts = [];
    for (let i = 0; i < sides; i += 1) {
      const a = (i + 0.5) / sides * Math.PI * 2;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    ring(sh, pts, 0, 0);
    const geo = extrude(T, sh, len, Math.min(0.04, r * 0.2, len * 0.2), 2);
    return smoothNormals(T, geo, 35);
  }

  /* a cross-section drawn in (z, y) and pushed along x from 0 to len */
  function along(T, pts, len, r, hole) {
    const sh = new T.Shape();
    const bv = Math.min(0.1, len * 0.12);
    ring(sh, pts, r, bv * 1.3);
    if (hole) {
      const hp = new T.Path();
      hp.absarc(0, 0, hole, 0, Math.PI * 2, true);
      sh.holes.push(hp);
    }
    const geo = extrude(T, sh, len, bv, 2, 12);
    geo.translate(0, 0, len / 2);
    geo.rotateY(Math.PI / 2);
    return smoothNormals(T, geo, 42);
  }

  /* organic solid: oval cross-sections strung along an axis (stocks, grips, fore-ends).
     secs = [[t, lo, hi, halfWidth, squareness, corner], ...]: t runs along the axis, lo..hi is the section's extent
     across it (y for axis 'x', x for axis 'y') and halfWidth is its half-size in z. squareness 2 = oval, 5 = rounded box.
     Sections are joined with a smooth curve unless one is marked as a corner. */
  function loft(T, secs, o) {
    const yAxis = o.axis === 'y';
    const n = o.seg || 28;
    const sub = o.sub || 6;
    const pw = o.p || 2.6;
    const src = secs.map((q) => (yAxis ? [q[0], -q[2], -q[1], q[3], q[4], q[5]] : q));
    const m = src.length;
    if (m < 2) return null;
    const slope = (i, c, side) => {
      const p = src[i];
      let a = src[Math.max(0, i - 1)];
      let b = src[Math.min(m - 1, i + 1)];
      if (p[5] || i === 0 || i === m - 1) { if (side > 0) a = p; else b = p; }
      const dt = b[0] - a[0];
      return Math.abs(dt) < 1e-6 ? 0 : (b[c] - a[c]) / dt;
    };
    const rows = [];
    for (let i = 0; i < m - 1; i += 1) {
      const p1 = src[i];
      const p2 = src[i + 1];
      const h = p2[0] - p1[0];
      const steps = (p1[5] && p2[5]) ? 1 : sub;
      for (let k = 0; k < steps; k += 1) {
        const u = k / steps;
        const u2 = u * u;
        const u3 = u2 * u;
        const h00 = 2 * u3 - 3 * u2 + 1;
        const h10 = u3 - 2 * u2 + u;
        const h01 = -2 * u3 + 3 * u2;
        const h11 = u3 - u2;
        const row = [p1[0] + h * u];
        for (let c = 1; c <= 3; c += 1) row.push(h00 * p1[c] + h10 * h * slope(i, c, 1) + h01 * p2[c] + h11 * h * slope(i + 1, c, -1));
        row.push((p1[4] || pw) * (1 - u) + (p2[4] || pw) * u);
        rows.push(row);
      }
    }
    const last = src[m - 1];
    rows.push([last[0], last[1], last[2], last[3], last[4] || pw]);
    const at = (t) => {
      let i = 0;
      while (i < rows.length - 2 && rows[i + 1][0] < t) i += 1;
      const a = rows[i];
      const b = rows[i + 1];
      const u = Math.max(0, Math.min(1, (t - a[0]) / ((b[0] - a[0]) || 1)));
      return [t, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u, a[4] + (b[4] - a[4]) * u];
    };
    /* round the two ends over so they are not razor-edged */
    const t0 = rows[0][0];
    const t1 = rows[rows.length - 1][0];
    const capOf = (v, row) => Math.max(0, Math.min(v, 0.45 * row[3], 0.225 * (row[2] - row[1]), 0.3 * (t1 - t0)));
    const co = o.cap == null ? 0.2 : o.cap;
    const r0 = capOf(Array.isArray(co) ? co[0] : co, rows[0]);
    const r1 = capOf(Array.isArray(co) ? co[1] : co, rows[rows.length - 1]);
    const out = [];
    const inset = (row, d) => [row[0], row[1] + d, row[2] - d, row[3] - d, row[4]];
    if (r0 > 0.01) [0, 30, 60].forEach((a) => out.push(inset(at(t0 + r0 * (1 - Math.cos(a * RAD))), r0 * (1 - Math.sin(a * RAD)))));
    rows.forEach((row) => { if (row[0] >= t0 + r0 - 1e-6 && row[0] <= t1 - r1 + 1e-6) out.push(row); });
    if (r1 > 0.01) [60, 30, 0].forEach((a) => out.push(inset(at(t1 - r1 * (1 - Math.cos(a * RAD))), r1 * (1 - Math.sin(a * RAD)))));
    const nr = out.length;
    const ring = new Float32Array(nr * n * 3);
    for (let i = 0; i < nr; i += 1) {
      const q = out[i];
      const c = (q[1] + q[2]) / 2;
      const a = Math.max(0.01, (q[2] - q[1]) / 2);
      const b = Math.max(0.01, q[3]);
      const e = 2 / Math.max(1.2, q[4]);
      for (let j = 0; j < n; j += 1) {
        const th = j / n * Math.PI * 2;
        const cz = Math.cos(th);
        const sy = Math.sin(th);
        const k = (i * n + j) * 3;
        ring[k] = q[0];
        ring[k + 1] = c + a * Math.sign(sy) * Math.pow(Math.abs(sy), e);
        ring[k + 2] = b * Math.sign(cz) * Math.pow(Math.abs(cz), e);
      }
    }
    const pos = new Float32Array(((nr - 1) * n * 2 + n * 2) * 9);
    let k = 0;
    const put = (i, j) => { const s = (i * n + (j % n)) * 3; pos[k] = ring[s]; pos[k + 1] = ring[s + 1]; pos[k + 2] = ring[s + 2]; k += 3; };
    const mid = (i) => { const q = out[i]; pos[k] = q[0]; pos[k + 1] = (q[1] + q[2]) / 2; pos[k + 2] = 0; k += 3; };
    for (let i = 0; i < nr - 1; i += 1) {
      for (let j = 0; j < n; j += 1) {
        put(i, j); put(i + 1, j); put(i, j + 1);
        put(i, j + 1); put(i + 1, j); put(i + 1, j + 1);
      }
    }
    for (let j = 0; j < n; j += 1) {
      mid(0); put(0, j); put(0, j + 1);
      mid(nr - 1); put(nr - 1, j + 1); put(nr - 1, j);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    smoothNormals(T, geo, o.crease || 52);
    if (yAxis) geo.rotateZ(Math.PI / 2);
    return geo;
  }

  /* texture coordinates in real centimetres, one flat projection per triangle (no smeared seams).
     Wood is laid out as one block, so the grain runs on from part to part. It runs along +X, or along the
     direction grain (degrees, turned about Z) when a shape names one. */
  function boxUV(T, geo, wood, grain) {
    const pos = geo.attributes.position.array;
    const nv = pos.length / 3;
    const uv = new Float32Array(nv * 2);
    const cg = Math.cos((grain || 0) * RAD);
    const sg = Math.sin((grain || 0) * RAD);
    for (let v = 0; v < nv; v += 3) {
      const i = v * 3;
      const ux = pos[i + 3] - pos[i];
      const uy = pos[i + 4] - pos[i + 1];
      const uz = pos[i + 5] - pos[i + 2];
      const vx = pos[i + 6] - pos[i];
      const vy = pos[i + 7] - pos[i + 1];
      const vz = pos[i + 8] - pos[i + 2];
      const nx = Math.abs(uy * vz - uz * vy);
      const ny = Math.abs(uz * vx - ux * vz);
      const nz = Math.abs(ux * vy - uy * vx);
      const ax = (nx >= ny && nx >= nz) ? 0 : (ny >= nz ? 1 : 2);
      for (let c = 0; c < 3; c += 1) {
        const j = i + c * 3;
        const x = pos[j];
        const y = pos[j + 1];
        const z = pos[j + 2];
        let u;
        let w;
        if (wood) { u = x * cg + y * sg; w = y * cg - x * sg + z * 0.8; }
        else if (ax === 0) { u = z; w = y; }
        else if (ax === 1) { u = x; w = z; }
        else { u = x; w = y; }
        uv[(v + c) * 2] = u;
        uv[(v + c) * 2 + 1] = w;
      }
    }
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  }

  function merge(T, list) {
    let nv = 0;
    for (let i = 0; i < list.length; i += 1) nv += list[i].attributes.position.count;
    const pos = new Float32Array(nv * 3);
    const nor = new Float32Array(nv * 3);
    const uv = new Float32Array(nv * 2);
    let o = 0;
    for (let i = 0; i < list.length; i += 1) {
      const g = list[i];
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      uv.set(g.attributes.uv.array, o * 2);
      o += c;
      g.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }

  /* shapes -> { geos: { material key: merged geometry }, marks: [text decals] } */
  function build(T, shapes, isWood) {
    const bins = {};
    const marks = [];
    const E = new T.Euler();
    const M = new T.Matrix4();
    const Qt = new T.Quaternion();
    const V = new T.Vector3();
    const UP = new T.Vector3(0, 1, 0);
    /* the grain direction of the shape being built, if it names one (see boxUV) */
    let grain = null;

    const push = (geo, m, x, y, z, rot, keepUV) => {
      if (!geo) return;
      if (geo.index) { const g2 = geo.toNonIndexed(); geo.dispose(); geo = g2; }
      if (!geo.attributes.normal) geo.computeVertexNormals();
      if (rot && (rot[0] || rot[1] || rot[2])) {
        E.set(rot[0] * RAD, rot[1] * RAD, rot[2] * RAD);
        M.makeRotationFromEuler(E);
        geo.applyMatrix4(M);
      }
      if (x || y || z) geo.translate(x, y, z);
      const wood = isWood ? isWood(m) : false;
      /* a wooden shape with a named grain is laid out as wood even when it is turned on a lathe */
      if (wood && grain != null) boxUV(T, geo, true, grain);
      else if (!keepUV) boxUV(T, geo, wood);
      (bins[m] || (bins[m] = [])).push(geo);
    };
    const rod = (len, r, r2, seg, ch) => lathe(T, [[-len / 2, 0], [-len / 2, r], [len / 2, r2 == null ? r : r2], [len / 2, 0]], { seg: seg, chamfer: ch });

    shapes.forEach((s) => {
      if (!s) return;
      grain = s.grain == null ? null : s.grain;
      if (s.k === 'b') {
        const bv = Math.min(0.05, Math.min(s.w, s.h, s.d) * 0.22);
        const sh = new T.Shape();
        ring(sh, [[-s.w / 2, -s.h / 2], [s.w / 2, -s.h / 2], [s.w / 2, s.h / 2], [-s.w / 2, s.h / 2]], bv, 0);
        push(smoothNormals(T, extrude(T, sh, s.d, bv, 2), 42), s.m, s.x, s.y, s.z, s.rot);
      } else if (s.k === 'rb') {
        const dims = s.plane === 'xz' ? [s.w, s.d, s.h] : (s.plane === 'yz' ? [s.d, s.h, s.w] : [s.w, s.h, s.d]);
        const bv = Math.min(0.12, dims[2] * 0.2, s.r > 0.02 ? s.r * 0.7 : 0.12);
        const a = dims[0] / 2;
        const b = dims[1] / 2;
        const sh = new T.Shape();
        ring(sh, [[-a, -b], [a, -b], [a, b], [-a, b]], Math.min(s.r, a, b), bv * 1.3);
        const geo = extrude(T, sh, dims[2], bv, 3);
        smoothNormals(T, geo, 42);
        if (s.plane === 'xz') geo.rotateX(Math.PI / 2);
        else if (s.plane === 'yz') geo.rotateY(Math.PI / 2);
        push(geo, s.m, s.x, s.y, s.z, s.rot);
      } else if (s.k === 'c') {
        if (s.seg && s.seg <= 8) {
          const geo = prism(T, s.seg, s.r, s.len);
          if (s.axis === 'x') geo.rotateY(Math.PI / 2);
          else if (s.axis === 'y') geo.rotateX(-Math.PI / 2);
          push(geo, s.m, s.x, s.y, s.z, s.rot);
        } else {
          const geo = rod(s.len, s.r, s.r2, s.seg && s.seg > 32 ? s.seg : 0, s.ch);
          if (s.axis === 'x') geo.rotateZ(-Math.PI / 2);
          else if (s.axis === 'z') geo.rotateX(Math.PI / 2);
          push(geo, s.m, s.x, s.y, s.z, s.rot, true);
        }
      } else if (s.k === 's') {
        const geo = new T.SphereGeometry(s.r, 28, 18);
        if (s.sc) geo.scale(s.sc[0], s.sc[1], s.sc[2]);
        push(geo, s.m, s.x, s.y, s.z, s.rot);
      } else if (s.k === 'p') {
        const bv = s.bv != null ? s.bv : Math.min(0.3, s.depth * 0.12);
        const sh = new T.Shape();
        ring(sh, s.pts, s.r, bv * 1.3);
        if (s.holes) {
          s.holes.forEach((hp) => {
            const h = new T.Path();
            ring(h, hp, s.hr, 0);
            sh.holes.push(h);
          });
        }
        const geo = smoothNormals(T, extrude(T, sh, s.depth, bv, s.bs || 3, s.cs), 42);
        if (s.z) geo.translate(0, 0, s.z);
        const pp = s.pos || [0, 0, 0];
        push(geo, s.m, pp[0], pp[1], pp[2], s.rot);
      } else if (s.k === 'l') {
        const geo = lathe(T, s.pts, { seg: s.seg, chamfer: s.ch });
        if (!geo) return;
        if (s.axis === 'x') geo.rotateZ(-Math.PI / 2);
        else if (s.axis === 'z') geo.rotateX(Math.PI / 2);
        push(geo, s.m, s.x, s.y, s.z, s.rot, true);
      } else if (s.k === 'lf') {
        push(loft(T, s.secs, s), s.m, s.x || 0, s.y || 0, s.z || 0, s.rot);
      } else if (s.k === 'x') {
        push(along(T, s.pts, s.x1 - s.x0, s.r, s.hole), s.m, s.x0, s.y, s.z, s.rot);
      } else if (s.k === 'r') {
        const len = s.x1 - s.x0;
        const z = s.z || 0;
        push(along(T, [[-0.78, 0], [0.78, 0], [0.78, 0.28], [1.06, 0.52], [1.06, 0.62], [-1.06, 0.62], [-1.06, 0.52], [-0.78, 0.28]], len, 0, 0), s.m, s.x0, s.y, z, s.rot);
        const tooth = along(T, [[-1.06, 0.6], [1.06, 0.6], [0.8, 0.92], [-0.8, 0.92]], 0.5, 0, 0);
        const n = Math.max(1, Math.floor(len));
        const pad = (len - (n - 1) - 0.5) / 2;
        for (let i = 0; i < n; i += 1) push(tooth.clone(), s.m, s.x0 + pad + i, s.y, z, s.rot);
        tooth.dispose();
      } else if (s.k === 'cy') {
        const dx = s.b[0] - s.a[0];
        const dy = s.b[1] - s.a[1];
        const dz = s.b[2] - s.a[2];
        const len = Math.hypot(dx, dy, dz);
        if (len < 1e-4) return;
        const geo = rod(len, s.r, s.r2, 0, s.ch);
        Qt.setFromUnitVectors(UP, V.set(dx / len, dy / len, dz / len));
        geo.applyQuaternion(Qt);
        push(geo, s.m, (s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2, (s.a[2] + s.b[2]) / 2, null, true);
      } else if (s.k === 'hx') {
        const geo = prism(T, s.n || 6, s.r, s.len);
        if (s.axis === 'x') geo.rotateY(Math.PI / 2);
        else if (s.axis === 'y') geo.rotateX(-Math.PI / 2);
        push(geo, s.m, s.x, s.y, s.z, s.rot);
      } else if (s.k === 'tb') {
        const curve = new T.CatmullRomCurve3(s.pts.map((p) => new T.Vector3(p[0], p[1], p[2])), !!s.closed, 'catmullrom', s.tension == null ? 0.35 : s.tension);
        push(new T.TubeGeometry(curve, Math.max(8, s.pts.length * 10), s.r, s.r < 0.3 ? 8 : 14, !!s.closed), s.m, 0, 0, 0, null);
        if (!s.closed) {
          const a = s.pts[0];
          const b = s.pts[s.pts.length - 1];
          push(new T.SphereGeometry(s.r, 12, 8), s.m, a[0], a[1], a[2], null);
          push(new T.SphereGeometry(s.r, 12, 8), s.m, b[0], b[1], b[2], null);
        }
      } else if (s.k === 'sp') {
        /* coil spring along +X from x0 to x1 */
        const len = s.x1 - s.x0;
        const turns = s.turns || Math.max(4, Math.round(len / (s.wire * 3.2)));
        const R = s.r;
        const Helix = class extends T.Curve {
          getPoint(t, target) {
            const a = t * turns * Math.PI * 2;
            return (target || new T.Vector3()).set(t * len, R * Math.cos(a), R * Math.sin(a));
          }
        };
        push(new T.TubeGeometry(new Helix(), turns * 16, s.wire, 6, false), s.m, s.x0, s.y, s.z, s.rot);
      } else if (s.k === 'd') {
        marks.push(s);
      }
    });

    const geos = {};
    Object.keys(bins).forEach((m) => { geos[m] = merge(T, bins[m]); });
    return { geos: geos, marks: marks };
  }

  GS.Geo = { build: build, lathe: lathe, loft: loft, ring: ring, smoothNormals: smoothNormals };

  /* short-hand for writing parts. Units are cm; +X is toward the muzzle, +Y is up, +Z is the gun's right side.
     B box · RB rounded box · C cylinder · S ball · P side profile pushed through the gun's width · L turned profile
     X cross-section pushed along the barrel line · R accessory rail · CY rod between two points · HX hex bar
     TB bent tube · SP coil spring · D printed or engraved text · LF oval sections strung along an axis (stocks, grips) */
  GS.shape = {
    B: (w, h, d, x, y, z, m, rot) => ({ k: 'b', w: w, h: h, d: d, x: x, y: y, z: z, m: m, rot: rot || null }),
    RB: (w, h, d, x, y, z, m, r, plane, rot) => ({ k: 'rb', w: w, h: h, d: d, x: x, y: y, z: z, m: m, r: r == null ? 0.2 : r, plane: plane || 'xy', rot: rot || null }),
    C: (r, len, x, y, z, m, axis, r2, seg, rot) => ({ k: 'c', r: r, len: len, x: x, y: y, z: z, m: m, axis: axis || 'x', r2: r2 == null ? r : r2, seg: seg || 0, rot: rot || null }),
    S: (r, x, y, z, m, sc) => ({ k: 's', r: r, x: x, y: y, z: z, m: m, sc: sc || null }),
    P: (pts, depth, m, o) => Object.assign({ k: 'p', pts: pts, depth: depth, m: m, r: 0, hr: 0.3, holes: null, bv: null, z: 0 }, o || {}),
    L: (pts, x, y, z, m, axis, o) => Object.assign({ k: 'l', pts: pts, x: x, y: y, z: z, m: m, axis: axis || 'x' }, o || {}),
    X: (pts, x0, x1, m, o) => Object.assign({ k: 'x', pts: pts, x0: x0, x1: x1, m: m, y: 0, z: 0, r: 0, hole: 0 }, o || {}),
    R: (x0, x1, y, m, o) => Object.assign({ k: 'r', x0: x0, x1: x1, y: y, m: m }, o || {}),
    CY: (a, b, r, m, r2) => ({ k: 'cy', a: a, b: b, r: r, m: m, r2: r2 == null ? r : r2 }),
    HX: (r, len, x, y, z, m, axis, n, rot) => ({ k: 'hx', r: r, len: len, x: x, y: y, z: z, m: m, axis: axis || 'z', n: n || 6, rot: rot || null }),
    TB: (pts, r, m, o) => Object.assign({ k: 'tb', pts: pts, r: r, m: m }, o || {}),
    SP: (x0, x1, r, wire, y, z, m, turns) => ({ k: 'sp', x0: x0, x1: x1, r: r, wire: wire, y: y, z: z, m: m, turns: turns || 0 }),
    D: (text, x, y, z, h, o) => Object.assign({ k: 'd', text: text, x: x, y: y, z: z, h: h, side: 'r' }, o || {}),
    LF: (secs, m, o) => Object.assign({ k: 'lf', secs: secs, m: m, axis: 'x' }, o || {}),
    many: (n, f) => Array.from({ length: n }, (v, i) => f(i))
  };
})();
