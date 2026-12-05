/* Gunsmith Bench · armory core.
   Small helpers for building parts, the attachments every gun shares (sights, muzzle devices, grips, lights)
   and the list the page reads its guns from. The guns themselves live in the gs-arm-*.js files.
   Every gun is a list of parts; every part is a list of simple 3D shapes (units: cm).
   +X points to the muzzle, +Y is up, +Z is the gun's right side. All models are made up for this page.
   The throwables (gs-arm-throwables.js, gs-arm-gadgets.js, gs-arm-blades.js) are built the same way: they are
   game items, so only what you see and hold from the outside is modelled.
   So are the melee weapons (gs-arm-tools.js, gs-arm-knives.js, gs-arm-sports.js, gs-arm-guitar.js): tools,
   sports gear and a guitar, each lying along +X with the end that hits on the right. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const K = GS.shape;
  const B = K.B;
  const RB = K.RB;
  const C = K.C;
  const S = K.S;
  const P = K.P;
  const L = K.L;
  const X = K.X;
  const R = K.R;
  const CY = K.CY;
  const HX = K.HX;
  const TB = K.TB;
  const SP = K.SP;
  const D = K.D;
  const LF = K.LF;
  const many = K.many;

  /* shape lists may be nested and may hold empty entries; this makes one flat list */
  const flat = (a) => {
    const o = [];
    const go = (v) => {
      if (!v) return;
      if (Array.isArray(v)) v.forEach(go); else o.push(v);
    };
    go(a);
    return o;
  };
  const opt = (id, name, note, w, stats, shapes, anchors) => ({ id: id, name: name, note: note, w: w, stats: stats || {}, shapes: flat(shapes), anchors: anchors || null, empty: false });
  const none = (name, note) => ({ id: 'none', name: name, note: note, w: 0, stats: {}, shapes: [], anchors: null, empty: true });

  /* ---------- small features ---------- */
  /* the same thing on the right (+1) and the left (-1) side */
  const both = (f) => [f(1), f(-1)];
  /* a cross pin that shows on both sides of a part w wide */
  const pin = (x, y, w, r, m) => C(r || 0.3, w + 0.08, x, y, 0, m || 'steel', 'z');
  /* a socket-head screw sitting on a side face at z (z < 0 = left side) */
  const screw = (x, y, z, r, m) => {
    const s = z < 0 ? -1 : 1;
    const q = r || 0.3;
    return [C(q, 0.14, x, y, z + s * 0.05, m || 'steel', 'z'), HX(q * 0.55, 0.08, x, y, z + s * 0.1, 'slot', 'z')];
  };
  /* a screw head on a top face */
  const screwTop = (x, y, z, r, m) => {
    const q = r || 0.3;
    return [C(q, 0.14, x, y + 0.05, z, m || 'steel', 'y'), HX(q * 0.55, 0.08, x, y + 0.1, z, 'slot', 'y')];
  };
  /* trigger blade; (x, y) is where it leaves the body */
  const trig = (x, y, len, m) => {
    const k = (len || 2.4) / 2.4;
    return P([[x - 0.3, y + 0.5], [x + 0.5, y + 0.5], [x + 0.5, y], [x + 0.1, y - 1.05 * k, 0.5], [x + 0.32, y - 2.3 * k, 0.1], [x - 0.2, y - 2.4 * k, 0.1], [x - 0.45, y - 1.0 * k, 0.5], [x - 0.3, y]], 0.6, m || 'steel', { r: 0.12, bv: 0.1 });
  };
  /* trigger guard: a U-shaped strap hanging from yt down to yb, t thick and w wide */
  const guard = (x0, x1, yt, yb, t, w, m, rad) => {
    const q = rad == null ? 0.9 : rad;
    return P([[x0, yt], [x0, yb, q], [x1, yb, q], [x1, yt], [x1 - t, yt], [x1 - t, yb + t, Math.max(0.05, q - t)], [x0 + t, yb + t, Math.max(0.05, q - t)], [x0 + t, yt]], w || 1.3, m || 'alu', { r: 0.05, bv: 0.1 });
  };
  /* a row of dark grooves on a side face (slide serrations, grip cuts) */
  const grooves = (x0, n, pitch, y, h, z, lean, wd) => many(n, (i) => RB(wd || 0.22, h, 0.06, x0 + i * pitch, y, z, 'slot', 0.08, 'xy', [0, 0, lean || 0]));
  /* slots for bolt-on accessories along a flat face */
  const slots = (xs, y, z, len, plane, rot) => xs.map((x) => (plane === 'xz' ? RB(len || 3.2, 0.1, 0.7, x, y, z, 'slot', 0.3, 'xz', rot) : RB(len || 3.2, 0.7, 0.1, x, y, z, 'slot', 0.3, 'xy', rot)));

  /* one cartridge lying along +X with its base at (x, y, z) */
  const ROUNDS = {
    rifle: { brass: [[0, 0], [0, 0.47], [0.1, 0.47], [0.14, 0.41], [0.26, 0.41], [0.32, 0.47], [3.6, 0.45], [3.95, 0.32], [4.47, 0.32], [4.47, 0]], copper: [[4.4, 0], [4.4, 0.285], [4.95, 0.285], [5.35, 0.2], [5.62, 0.09], [5.73, 0]] },
    rifle762: { brass: [[0, 0], [0, 0.56], [0.12, 0.56], [0.16, 0.48], [0.3, 0.48], [0.36, 0.56], [3.0, 0.5], [3.3, 0.43], [3.85, 0.43], [3.85, 0]], copper: [[3.8, 0], [3.8, 0.39], [4.4, 0.39], [5.0, 0.27], [5.45, 0.1], [5.6, 0]] },
    full: { brass: [[0, 0], [0, 0.6], [0.14, 0.6], [0.18, 0.52], [0.32, 0.52], [0.38, 0.6], [3.9, 0.57], [4.35, 0.44], [5.1, 0.44], [5.1, 0]], copper: [[5.0, 0], [5.0, 0.39], [5.7, 0.39], [6.5, 0.26], [6.95, 0.1], [7.1, 0]] },
    pistol: { brass: [[0, 0], [0, 0.5], [0.1, 0.5], [0.13, 0.44], [0.22, 0.44], [0.27, 0.5], [1.9, 0.49], [1.9, 0]], copper: [[1.85, 0], [1.85, 0.45], [2.25, 0.44], [2.65, 0.32], [2.88, 0.14], [2.95, 0]] },
    magnum: { brass: [[0, 0], [0, 0.56], [0.15, 0.56], [0.15, 0.49], [3.3, 0.48], [3.3, 0]], copper: [[3.25, 0], [3.25, 0.45], [3.6, 0.44], [3.95, 0.3], [4.05, 0]] },
    big: { brass: [[0, 0], [0, 1.02], [0.2, 1.02], [0.28, 0.88], [0.5, 0.88], [0.6, 1.02], [7.6, 0.93], [8.4, 0.72], [9.9, 0.72], [9.9, 0]], copper: [[9.8, 0], [9.8, 0.65], [11.0, 0.65], [12.6, 0.42], [13.5, 0.14], [13.8, 0]] },
    shell: { brass: [[0, 0], [0, 1.1], [0.12, 1.1], [0.16, 1.03], [1.6, 1.03], [1.6, 0]], shellRed: [[1.55, 0], [1.55, 1.0], [6.6, 1.0], [6.9, 0.8], [6.9, 0]] }
  };
  const round = (type, x, y, z, rot) => {
    const q = ROUNDS[type] || ROUNDS.rifle;
    return Object.keys(q).map((m) => L(q[m], x, y, z, m, 'x', { rot: rot || null }));
  };

  /* ---------- sights (origin = top of the rail, middle of the mount) ---------- */
  const clampBase = (len, w, x) => {
    const q = w || 2.7;
    const cx = x || 0;
    return [
      RB(len, 1.25, q, cx, 0.3, 0, 'black', 0.2),
      C(0.4, 0.5, cx + len * 0.2, 0.2, q / 2 + 0.2, 'steel', 'z'),
      HX(0.36, 0.26, cx + len * 0.2, 0.2, q / 2 + 0.55, 'steel', 'z'),
      B(len * 0.72, 0.1, 0.06, cx, 0.1, -q / 2, 'slot')
    ];
  };
  const opDot = () => {
    const y = 3.05;
    return opt('op_dot', 'Red dot', 'Shows a small red dot where the shot will go. Helps you aim fast at close targets.', 180, { acc: 6 }, [
      clampBase(4.4),
      P([[-2.0, 0.9], [2.0, 0.9], [1.5, 1.85], [-1.5, 1.85]], 2.0, 'black', { r: 0.15, bv: 0.12, holes: [[[-0.9, 1.15], [0.9, 1.15], [0.7, 1.55], [-0.7, 1.55]]], hr: 0.1 }),
      L([[-3.0, 1.02], [-3.3, 1.08], [-3.3, 1.38], [-2.4, 1.38], [-2.2, 1.28], [1.5, 1.28], [1.7, 1.46], [3.3, 1.46], [3.3, 1.16], [2.9, 1.12]], 0, y, 0, 'black'),
      C(1.13, 0.08, 2.9, y, 0, 'glassR'),
      C(1.03, 0.08, -3.0, y, 0, 'glass'),
      C(0.56, 0.7, -0.4, y + 1.5, 0, 'black', 'y'),
      C(0.62, 0.26, -0.4, y + 1.92, 0, 'knurl', 'y'),
      C(0.8, 0.9, -0.4, y, 1.6, 'black', 'z'),
      C(0.86, 0.36, -0.4, y, 2.16, 'knurl', 'z'),
      C(0.5, 0.5, -0.4, y, -1.45, 'black', 'z'),
      D('2 MOA', 0.9, y, 1.3, 0.3)
    ]);
  };
  const opHolo = () => opt('op_holo', 'Holographic sight', 'A wide glass window with an aiming mark. You can still see around the target while you aim.', 310, { acc: 8, mob: -1 }, [
    clampBase(7.2, 3.0),
    RB(7.2, 1.5, 3.1, 0, 1.55, 0, 'black', 0.35),
    P([[0.2, 2.2], [3.5, 2.2], [3.5, 5.3, 0.6], [0.6, 5.3, 0.6]], 0.36, 'black', { r: 0.2, bv: 0.1, z: 1.4 }),
    P([[0.2, 2.2], [3.5, 2.2], [3.5, 5.3, 0.6], [0.6, 5.3, 0.6]], 0.36, 'black', { r: 0.2, bv: 0.1, z: -1.4 }),
    RB(2.9, 0.4, 3.16, 2.05, 5.12, 0, 'black', 0.2, 'xz'),
    B(0.08, 2.9, 2.5, 1.9, 3.75, 0, 'glassR'),
    B(0.08, 2.6, 2.4, 3.1, 3.7, 0, 'glass'),
    C(0.62, 3.3, -2.4, 1.6, 0, 'black', 'z'),
    C(0.66, 0.3, -2.4, 1.6, 1.72, 'knurl', 'z'),
    RB(0.7, 0.5, 0.2, -1.0, 1.9, -1.6, 'rubber', 0.15),
    RB(0.7, 0.5, 0.2, 0.0, 1.9, -1.6, 'rubber', 0.15),
    D('HOLO 1X', 1.4, 1.5, 1.55, 0.32)
  ]);
  const opMicro = () => opt('op_micro', 'Micro red dot', 'A tiny window with a red dot. Helps you aim faster than with the metal sights.', 30, { acc: 7 }, [
    RB(4.6, 0.5, 2.5, 0, 0.25, 0, 'black', 0.15, 'xz'),
    RB(2.4, 1.0, 2.5, -1.1, 0.95, 0, 'black', 0.3),
    P([[0.9, 0.4], [2.3, 0.4], [2.3, 3.0, 0.5], [1.5, 3.0, 0.5]], 0.3, 'black', { r: 0.12, bv: 0.08, z: 1.1 }),
    P([[0.9, 0.4], [2.3, 0.4], [2.3, 3.0, 0.5], [1.5, 3.0, 0.5]], 0.3, 'black', { r: 0.12, bv: 0.08, z: -1.1 }),
    RB(0.8, 0.32, 2.5, 1.9, 2.86, 0, 'black', 0.12, 'xz'),
    B(0.07, 2.2, 1.92, 1.9, 1.62, 0, 'glassR'),
    screwTop(-1.5, 1.45, 0.7, 0.2), screwTop(-1.5, 1.45, -0.7, 0.2),
    RB(0.7, 0.4, 0.14, -1.0, 0.95, 1.27, 'rubber', 0.12)
  ]);
  const opPrism = () => {
    const y = 3.0;
    return opt('op_prism', '3x combat scope', 'A short, tough scope that makes things look three times closer. Good for middle distances.', 400, { rng: 7, acc: 7, mob: -3 }, [
      clampBase(7.4, 2.9),
      RB(5.2, 1.3, 2.3, -0.4, 1.3, 0, 'black', 0.25),
      L([[-5.4, 1.2], [-5.9, 1.26], [-5.9, 1.62], [-4.4, 1.62], [-4.0, 1.36], [-2.6, 1.3], [-2.2, 1.75], [2.2, 1.75], [2.6, 1.5], [3.4, 1.5], [3.9, 1.9], [6.2, 1.9], [6.2, 1.6], [5.6, 1.55]], 0, y, 0, 'black'),
      C(1.56, 0.08, 5.6, y, 0, 'glass'),
      C(1.2, 0.08, -5.4, y, 0, 'glass'),
      RB(4.2, 1.0, 2.6, 0, y + 1.6, 0, 'black', 0.35),
      C(0.7, 0.7, 0, y + 2.35, 0, 'knurl', 'y'),
      C(0.7, 0.7, 0, y, 2.05, 'knurl', 'z'),
      L([[-5.9, 1.62], [-5.9, 1.74], [-4.5, 1.74], [-4.5, 1.62]], 0, y, 0, 'rubber'),
      D('3X30', 0, y, 1.76, 0.36)
    ]);
  };
  const scope = (id, name, note, len, r, obj, w, stats) => {
    const y = Math.max(obj, r * 1.32) + 0.9;
    const h = len / 2;
    const re = r * 1.32;
    const xa = -h + 0.27 * len;
    const xb = h - 0.3 * len;
    const xt = (xa + xb) / 2 - 0.02 * len;
    const rz = Math.sqrt(Math.pow(r + 0.42, 2) - Math.pow(r * 0.62, 2));
    const ring = (x) => [
      L([[-0.75, r], [-0.75, r + 0.42], [0.75, r + 0.42], [0.75, r]], x, y, 0, 'black'),
      RB(1.5, y - r + 0.2, 1.9, x, (y - r) / 2 - 0.1, 0, 'black', 0.2),
      both((s) => screw(x - 0.35, y + r * 0.62, s * (rz - 0.04), 0.17)),
      both((s) => screw(x + 0.35, y - r * 0.62, s * (rz - 0.04), 0.17))
    ];
    return opt(id, name, note, w, stats, [
      L([[-h + 0.5, re * 0.84], [-h, re * 0.88], [-h, re], [-h + 0.15 * len, re], [-h + 0.19 * len, r + 0.3], [xa - 0.3, r + 0.3], [xa, r], [xb, r], [xb + 0.1 * len, obj], [h, obj], [h, obj * 0.92], [h - 0.6, obj * 0.9]], 0, y, 0, 'black'),
      L([[-h, re], [-h, re + 0.12], [-h + 1.3, re + 0.12], [-h + 1.3, re]], 0, y, 0, 'rubber'),
      L([[-h + 0.195 * len, r + 0.3], [-h + 0.195 * len, r + 0.42], [-h + 0.245 * len, r + 0.42], [-h + 0.245 * len, r + 0.3]], 0, y, 0, 'knurl'),
      C(obj * 0.9, 0.1, h - 0.6, y, 0, 'glass'),
      C(re * 0.84, 0.1, -h + 0.5, y, 0, 'glass'),
      RB(2.6, r * 2 + 0.5, r * 2 + 0.5, xt, y, 0, 'black', 0.5, 'yz'),
      C(r * 0.74, 1.2, xt, y + r + 0.75, 0, 'black', 'y'),
      C(r * 0.82, 0.55, xt, y + r + 1.6, 0, 'knurl', 'y'),
      C(r * 0.74, 1.2, xt, y, r + 0.75, 'black', 'z'),
      C(r * 0.82, 0.55, xt, y, r + 1.6, 'knurl', 'z'),
      C(r * 0.8, 0.9, xt, y, -r - 0.6, 'black', 'z'),
      C(r * 0.86, 0.3, xt, y, -r - 1.15, 'knurl', 'z'),
      RB(Math.abs(xb - xa) * 0.8 + 1.5, 1.25, 2.7, xt, 0.3, 0, 'black', 0.2),
      ring(xt - 0.13 * len - 1.2), ring(xt + 0.13 * len + 1.2),
      D(name.toUpperCase(), (xb + 0.1 * len + h) / 2, y, obj, 0.34)
    ]);
  };
  /* folding back-up sights that stay on the rail under a scope or red dot */
  const flipSight = (x, y, front) => [
    RB(3.4, 0.5, 2.5, x, y + 0.25, 0, 'black', 0.2),
    RB(front ? 2.6 : 2.9, 0.34, 1.5, x + (front ? 0.3 : -0.2), y + 0.66, 0, 'black', 0.15),
    C(0.18, 2.56, x + (front ? -1.2 : 1.2), y + 0.36, 0, 'steel', 'z')
  ];

  /* ---------- muzzle devices (origin = the end of the barrel, s scales the size) ---------- */
  const mzFlash = (s) => {
    const k = s || 1;
    return opt('mz_flash', 'Flash hider', 'Hides the bright flash at the end of the barrel, so it is easier to keep seeing your target.', 90, { ctl: 3 }, [
      L([[0, 0.6 * k], [0, 1.06 * k], [0.15, 1.1 * k], [0.95, 1.1 * k], [1.05, 1.0 * k], [1.2, 1.08 * k], [4.2, 1.08 * k], [4.45, 0.94 * k], [4.45, 0.52 * k], [1.4, 0.52 * k]], 0, 0, 0, 'steel'),
      [0, 60, 120].map((a) => B(2.5, 2.2 * k, 0.3 * k, 2.85, 0, 0, 'slot', [a, 0, 0])),
      both((s2) => B(0.9, 0.5 * k, 0.06, 0.55, 0, s2 * 1.08 * k, 'slot'))
    ]);
  };
  const mzComp = (s) => {
    const k = s || 1;
    return opt('mz_comp', 'Compensator', 'Pushes gas upward so the barrel does not jump up. Helps you stay on target.', 120, { ctl: 8, mob: -1 }, [
      L([[0, 0.6 * k], [0, 1.15 * k], [0.9, 1.15 * k], [1.0, 1.05 * k]], 0, 0, 0, 'steel'),
      RB(4.6, 2.4 * k, 2.4 * k, 3.2, 0, 0, 'steel', 0.4 * k, 'yz'),
      [1.9, 3.2, 4.5].map((x) => RB(0.75, 1.2 * k, 2.46 * k, x, 0.05, 0, 'slot', 0.25)),
      [1.9, 3.2].map((x) => RB(0.6, 0.1, 1.1 * k, x, 1.18 * k, 0, 'slot', 0.2, 'xz')),
      C(0.5 * k, 0.06, 5.5, 0, 0, 'slot')
    ]);
  };
  const mzBrake = (s) => {
    const k = s || 1;
    return opt('mz_brake', 'Muzzle brake', 'Throws gas out to the sides. This makes the kick on your shoulder softer.', 160, { ctl: 12, mob: -2 }, [
      L([[0, 0.7 * k], [0, 1.25 * k], [1.0 * k, 1.25 * k], [1.1 * k, 1.1 * k]], 0, 0, 0, 'steel'),
      RB(5.2 * k, 2.9 * k, 3.6 * k, 3.6 * k, 0, 0, 'steel', 0.4 * k, 'yz'),
      [2.1, 3.6, 5.1].map((x) => RB(0.9 * k, 1.7 * k, 3.66 * k, x * k, 0, 0, 'slot', 0.3 * k)),
      [2.1, 3.6].map((x) => RB(0.5 * k, 0.1, 1.4 * k, x * k, 1.42 * k, 0, 'slot', 0.2, 'xz')),
      C(0.55 * k, 0.06, 6.2 * k, 0, 0, 'slot')
    ]);
  };
  const mzSupp = (len, r, tag) => {
    const n = len || 17;
    const q = r || 1.9;
    return opt('mz_supp', 'Suppressor', 'Makes the shot quieter and the kick softer. It adds length and weight at the front.', Math.round(26 * n), { rng: 3, ctl: 4, mob: -6, dmg: -2 }, [
      L([[0, 0.34 * q], [0, 0.8 * q], [0.25, q * 0.94], [0.6, q * 0.94], [0.7, q], [n - 1.4, q], [n - 1.3, q * 0.93], [n - 1.15, q], [n - 0.3, q], [n, q * 0.86], [n, 0.25 * q], [n - 1, 0.25 * q]], 0, 0, 0, 'black'),
      L([[0.7, q], [0.7, q + 0.03], [2.6, q + 0.03], [2.6, q]], 0, 0, 0, 'knurl'),
      many(6, (i) => RB(n * 0.4, 0.34 * q, 0.06, n * 0.56, 0, 0, 'slot', 0.14, 'xy', [0, 0, 0])).map((sh, i) => { const a = i * Math.PI / 3; sh.y = Math.sin(a) * (q + 0.005); sh.z = Math.cos(a) * (q + 0.005); sh.rot = [-i * 60, 0, 0]; return sh; }),
      D(tag || 'GS QD-17', n * 0.23, 0, q, q * 0.2)
    ]);
  };

  /* ---------- under the barrel (origin = the mounting face, hanging down) ---------- */
  const ubVert = () => opt('ub_vert', 'Vertical grip', 'A handle under the barrel for your front hand. Helps you hold the gun steady.', 110, { ctl: 7, mob: -2 }, [
    RB(4.4, 0.9, 2.6, 0, -0.45, 0, 'black', 0.25),
    both((s) => screw(1.4, -0.45, s * 1.3, 0.22)),
    LF([[-9.6, -1.75, 1.75, 1.55, 3], [-8.6, -1.55, 1.6, 1.45, 2.4], [-6.0, -1.4, 1.35, 1.3, 2.2], [-3.0, -1.5, 1.45, 1.38, 2.2], [-1.6, -1.9, 1.8, 1.5, 2.6], [-0.85, -1.9, 1.8, 1.5, 3]], 'grip', { axis: 'y', cap: [0.5, 0.15] }),
    C(1.0, 0.3, 0, -9.7, 0, 'black', 'y')
  ]);
  const ubAngled = () => opt('ub_angled', 'Angled grip', 'A sloped rest for your front hand. Light, comfortable and quick to point.', 90, { ctl: 4, mob: 2 }, [
    P([[-5.4, 0], [5.0, 0], [5.0, -1.2, 0.5], [1.6, -2.2, 1.2], [-4.2, -5.2, 0.9], [-6.2, -4.2, 0.9], [-5.6, -1.0, 0.5]], 2.6, 'grip', { r: 0.4, bv: 0.5, bs: 4 }),
    both((s) => screw(3.2, -0.6, s * 1.3, 0.22)),
    both((s) => grooves(-3.6, 4, 1.3, -2.6, 2.0, s * 1.31, 28, 0.3))
  ]);
  const ubStop = () => opt('ub_stop', 'Hand stop', 'A small bump your front hand pulls against. It is very light and stops your hand slipping forward.', 40, { ctl: 3, mob: 1 }, [
    P([[-2.6, 0], [2.6, 0], [2.6, -0.7, 0.3], [0.6, -2.6, 0.8], [-1.0, -2.6, 0.8], [-2.6, -0.8, 0.5]], 2.3, 'poly', { r: 0.3, bv: 0.35, bs: 4 }),
    both((s) => screw(-1.4, -0.6, s * 1.15, 0.2))
  ]);
  const ubBipod = () => {
    const leg = (s) => [
      CY([0.4, -1.4, s * 1.5], [1.0, -9.2, s * 4.4], 0.52, 'black'),
      CY([1.0, -9.2, s * 4.4], [1.45, -15.6, s * 6.8], 0.38, 'steel'),
      CY([0.98, -8.9, s * 4.3], [1.06, -10.0, s * 4.7], 0.66, 'knurl'),
      S(0.85, 1.5, -16.1, s * 7.0, 'rubber', [1.1, 0.75, 1.1])
    ];
    return opt('ub_bipod', 'Bipod', 'Two legs that rest on the ground or a table. They hold the gun still for careful shots.', 340, { acc: 6, ctl: 6, mob: -5 }, [
      RB(4.4, 1.3, 3.0, 0, -0.65, 0, 'black', 0.3),
      C(0.34, 3.8, 0.4, -1.2, 0, 'steel', 'z'),
      both((s) => screw(-1.4, -0.5, s * 1.5, 0.22)),
      leg(1), leg(-1),
      SP(0.5, 1.2, 0.2, 0.045, -1.9, 0, 'bare', 5)
    ]);
  };

  /* ---------- on the side (origin = the mounting face, sticking out to +Z) ---------- */
  const sdLight = () => opt('sd_light', 'Weapon light', 'A torch on the side of the gun. Helps you see in the dark.', 140, { mob: -1 }, [
    RB(3.0, 1.7, 0.8, 0, 0, 0.4, 'black', 0.25),
    screw(-0.9, 0, 0.8, 0.2), screw(0.9, 0, 0.8, 0.2),
    L([[-3.2, 0], [-3.2, 0.72], [-2.9, 0.9], [-2.2, 0.9], [-2.0, 1.0], [2.2, 1.0], [2.6, 1.12], [3.1, 1.42], [5.0, 1.42], [5.25, 1.3], [5.25, 1.14], [4.8, 1.1]], 0.4, 0, 1.85, 'black'),
    L([[2.0, 1.0], [2.0, 1.06], [0.2, 1.06], [0.2, 1.0]].reverse(), 0.4, 0, 1.85, 'knurl'),
    C(1.12, 0.1, 5.2, 0, 1.85, 'lamp'),
    C(0.6, 0.3, -2.95, 0, 1.85, 'rubber')
  ]);
  const sdLaser = () => opt('sd_laser', 'Laser', 'Shines a red dot on the target. Helps you aim without looking through a sight.', 110, { acc: 4 }, [
    RB(5.0, 2.2, 1.8, 0, 0, 0.9, 'black', 0.35),
    screw(-1.6, -0.6, 1.8, 0.2), screw(1.2, -0.6, 1.8, 0.2),
    C(0.45, 0.2, 2.5, 0.35, 0.9, 'steel'),
    C(0.3, 0.24, 2.5, 0.35, 0.9, 'laser'),
    C(0.5, 0.2, 2.5, -0.5, 0.9, 'glass'),
    C(0.05, 46, 25.6, 0.35, 0.9, 'beam'),
    RB(1.0, 0.6, 0.16, -1.2, 0.6, 1.8, 'rubber', 0.15),
    D('LASER', 0.2, 0.45, 1.8, 0.26)
  ]);

  /* ---------- upright things (throwables stand on the mat; their turned profiles are [height, radius]) ---------- */
  const RAD = Math.PI / 180;
  const TAU = Math.PI * 2;
  /* a turned profile standing upright on the middle line */
  const UP = (pts, m, y, o) => L(pts, 0, y || 0, 0, m, 'y', o);
  /* part of an oval outline as [height, radius] points, from angle a0 to a1 (0 = the widest point) */
  const oval = (cy, ry, rx, a0, a1, n) => many(n + 1, (i) => {
    const a = (a0 + (a1 - a0) * i / n) * RAD;
    return [cy + Math.sin(a) * ry, Math.cos(a) * rx];
  });
  /* the outline of a bent strip of sheet metal or cloth: a path seen from the side, given a thickness */
  const bent = (path, th) => {
    const a = [];
    const b = [];
    const n = path.length;
    for (let i = 0; i < n; i += 1) {
      const p = path[i];
      const q0 = path[Math.max(0, i - 1)];
      const q1 = path[Math.min(n - 1, i + 1)];
      let tx = q1[0] - q0[0];
      let ty = q1[1] - q0[1];
      const len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      a.push([p[0] - ty * th / 2, p[1] + tx * th / 2]);
      b.push([p[0] + ty * th / 2, p[1] - tx * th / 2]);
    }
    return a.concat(b.reverse());
  };
  /* a closed wire ring. plane 'xy' faces the viewer, 'xz' lies flat, 'yz' faces sideways */
  const hoop = (R, wire, x, y, z, m, plane) => TB(many(16, (i) => {
    const a = i / 16 * TAU;
    const c = Math.cos(a) * R;
    const s = Math.sin(a) * R;
    return plane === 'xz' ? [x + c, y, z + s] : (plane === 'yz' ? [x, y + c, z + s] : [x + c, y + s, z]);
  }), wire, m, { closed: true, tension: 0.5 });
  /* the same shape n times around the upright middle line: f(angle in degrees, index) */
  const around = (n, f, start) => many(n, (i) => f((start || 0) + i * 360 / n, i));
  /* a point dist away from the middle line, at an angle (0 = toward +X, 90 = toward the viewer) */
  const polar = (dist, deg) => [Math.cos(deg * RAD) * dist, Math.sin(deg * RAD) * dist];
  /* a round dark opening on the side of an upright tube, facing outward */
  const port = (r, dist, y, deg, m, deep) => C(r, deep || 0.1, Math.cos(deg * RAD) * dist, y, Math.sin(deg * RAD) * dist, m || 'slot', 'x', null, 0, [0, -deg, 0]);
  /* text printed around an upright can of radius r, bending with it. ang = where its middle faces (0 = the viewer, 90 = +X) */
  const wrap = (text, y, r, h, o) => D(text, 0, y, 0, h, Object.assign({ wrap: r, ang: 22 }, o || {}));
  /* a thin coat of marking paint around an upright can, from height y0 to y1 at radius r */
  const coat = (y0, y1, r, m) => UP([[y0, r], [y0, r + 0.016], [y1, r + 0.016], [y1, r]], m);
  /* a ring with a hole through it, standing upright: from height y0 to y1, between the radii r0 and r1 */
  const collar = (y0, y1, r0, r1, m) => UP([[y0, r0], [y0, r1], [y1, r1], [y1, r0], [y0, r0]], m);
  /* the points of a circle, for profiles and for round holes in them */
  const disc = (cx, cy, r, n) => many(n || 24, (i) => [cx + Math.cos(i / (n || 24) * TAU) * r, cy + Math.sin(i / (n || 24) * TAU) * r]);
  /* stencil and print colours for text */
  const INK = { yellow: { c: 0xe2bd45, a: 0.9 }, white: { c: 0xe9e6dc, a: 0.88 }, black: { c: 0x17191c, a: 0.94, heavy: true }, red: { c: 0xb0281c, a: 0.95, heavy: true } };

  /* ---------- things that lie along +X (melee weapons) ---------- */
  /* a collar around the +X line from x0 to x1, between the radii r0 and r1 */
  const sleeve = (x0, x1, r0, r1, m, y, z) => L([[0, r0], [0, r1], [x1 - x0, r1], [x1 - x0, r0], [0, r0]], x0, y || 0, z || 0, m, 'x');
  /* tape or cord wound around a round handle from x0 to x1: a sleeve with a small step at every turn */
  const wound = (x0, x1, r, m, pitch, y, z) => {
    const n = Math.max(2, Math.round((x1 - x0) / (pitch || 0.9)));
    const p = (x1 - x0) / n;
    const pts = [[0, r - 0.06]];
    for (let i = 0; i < n; i += 1) pts.push([i * p, r + 0.05], [(i + 1) * p - 0.03, r]);
    pts.push([x1 - x0, r - 0.06]);
    return L(pts, x0, y || 0, z || 0, m, 'x');
  };
  /* The part of a handle between x0 and x1, grown by d all round: a grip, a wrap or a collar over that handle.
     secs are the handle's own oval sections (see LF in gs-geo.js). */
  const over = (secs, x0, x1, d) => {
    const at = (x) => {
      let i = 0;
      while (i < secs.length - 2 && secs[i + 1][0] < x) i += 1;
      const a = secs[i];
      const b = secs[i + 1];
      const u = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
      return [x, a[1] + (b[1] - a[1]) * u - d, a[2] + (b[2] - a[2]) * u + d, a[3] + (b[3] - a[3]) * u + d, a[4] || 2.4];
    };
    const mid = secs.filter((q) => q[0] > x0 + 0.01 && q[0] < x1 - 0.01).map((q) => [q[0], q[1] - d, q[2] + d, q[3] + d, q[4] || 2.4]);
    return [at(x0)].concat(mid, [at(x1)]);
  };
  /* Turn finished shapes around the line that points at the viewer (the Z axis through the origin). A thing is
     drawn lying straight along +X and then leaned, so that it rests on the mat the way it would in real life.
     Each shape also gets the direction its wood grain runs in (grain, see boxUV in gs-geo.js): along the thing
     as it was drawn, so the grain leans with it. A shape drawn at an angle of its own may name that angle first. */
  const tilt = (shapes, deg) => {
    const list = flat(shapes);
    if (!deg) return list.map((s) => Object.assign({}, s, { grain: s.grain || 0 }));
    const a = deg * RAD;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const T = window.THREE;
    const xy = (x, y) => [x * ca - y * sa, x * sa + y * ca];
    const turn = (rot) => {
      if (!rot || (!rot[0] && !rot[1])) return [0, 0, (rot ? rot[2] : 0) + deg];
      const m = new T.Matrix4().makeRotationZ(a).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rot[0] * RAD, rot[1] * RAD, rot[2] * RAD)));
      const e = new T.Euler().setFromRotationMatrix(m, 'XYZ');
      return [e.x / RAD, e.y / RAD, e.z / RAD];
    };
    return list.map((s) => {
      const o = Object.assign({}, s, { grain: (s.grain || 0) + deg });
      if (s.k === 'cy') {
        const p = xy(s.a[0], s.a[1]);
        const q = xy(s.b[0], s.b[1]);
        o.a = [p[0], p[1], s.a[2]];
        o.b = [q[0], q[1], s.b[2]];
        return o;
      }
      if (s.k === 'tb') {
        o.pts = s.pts.map((p) => { const q = xy(p[0], p[1]); return [q[0], q[1], p[2]]; });
        return o;
      }
      if (s.k === 'p') {
        const pp = s.pos || [0, 0, 0];
        const q = xy(pp[0], pp[1]);
        o.pos = [q[0], q[1], pp[2]];
        o.rot = turn(s.rot);
        return o;
      }
      if (s.k === 'd') {
        const q = xy(s.x, s.y);
        o.x = q[0];
        o.y = q[1];
        o.rot = (s.rot || 0) + (s.side === 'l' ? -deg : deg);
        return o;
      }
      if (s.k === 'x' || s.k === 'sp') {
        const q = xy(s.x0, s.y || 0);
        o.x1 = q[0] + (s.x1 - s.x0);
        o.x0 = q[0];
        o.y = q[1];
        o.rot = turn(s.rot);
        return o;
      }
      const q = xy(s.x || 0, s.y || 0);
      o.x = q[0];
      o.y = q[1];
      o.rot = turn(s.rot);
      return o;
    });
  };
  /* the lean that puts two points of the under side on the mat together */
  const leanOf = (p, q) => -Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  /* the same for a curved under side: a and b are a few points of it near the left end and near the right end */
  const restOf = (a, b) => {
    const low = (pts, t) => Math.min.apply(null, pts.map((p) => p[0] * Math.sin(t) + p[1] * Math.cos(t)));
    let lo = -40 * RAD;
    let hi = 40 * RAD;
    for (let i = 0; i < 40; i += 1) {
      const t = (lo + hi) / 2;
      if (low(a, t) > low(b, t)) lo = t; else hi = t;
    }
    return (lo + hi) / 2 / RAD;
  };
  /* everything one leaned thing needs: its part choices, the ways its parts come off and the places its parts sit,
     all written for the thing lying straight and turned here */
  const pose = (deg) => {
    const a = deg * RAD;
    const v = (p) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a), p[2] || 0];
    const all = (anchors) => {
      if (!anchors) return null;
      const o = {};
      Object.keys(anchors).forEach((key) => { o[key] = v(anchors[key]); });
      return o;
    };
    return {
      deg: deg,
      v: v,
      out: (list) => list.map(v),
      opt: (id, name, note, w, stats, shapes, anchors) => opt(id, name, note, w, stats, tilt(shapes, deg), all(anchors))
    };
  };

  /* ---------- the roster ---------- */
  /* A class may bring its own words for the page: its stat rows (stats), a colour finish to start with (finish),
     a belt with that many places (belt), the smallest box the camera frames (frame) and the name of the
     take-apart mode (strip). A single thing may also bring a short name for its button (tab) and, if it lies
     flat, the view the camera starts from (view).
     The melee class adds three more: kg (weigh the whole thing in kilograms), hits (the stat that says how many
     hits a thing takes before it breaks, ten points for each hit) and carry (the words for its belt, which is a
     pack: the things in it lie flat on the bench, side by side). */
  const CLASSES = [
    { id: 'pistol', label: 'Pistols' },
    { id: 'smg', label: 'SMGs' },
    { id: 'rifle', label: 'Rifles' },
    { id: 'shotgun', label: 'Shotguns' },
    { id: 'sniper', label: 'Precision' },
    { id: 'mg', label: 'Machine guns' },
    {
      id: 'throw', label: 'Throwables', finish: 'olive', belt: 4, frame: [17, 12.5], strip: 'Take apart', base: 'standard parts',
      stats: {
        keys: ['dmg', 'area', 'dur', 'ctl', 'rng'],
        name: { dmg: 'Damage', area: 'Area', dur: 'Lasts', ctl: 'Control', rng: 'Throw' },
        lbl: { dmg: 'DMG', area: 'AREA', dur: 'LASTS', ctl: 'CTL', rng: 'THROW' }
      }
    },
    {
      id: 'melee', label: 'Melee', finish: 'black', belt: 3, kg: true, hits: 'dur', strip: 'Take apart', base: 'standard parts',
      carry: { name: 'pack', on: 'in', off: 'out of', one: 'out', act: 'Take out', lay: 'lying side by side', flat: true, gap: 7, view: [0.3, 0.74] },
      stats: {
        keys: ['dmg', 'rch', 'spd', 'dur', 'qt'],
        name: { dmg: 'Damage', rch: 'Reach', spd: 'Speed', dur: 'Lasts', qt: 'Quiet' },
        lbl: { dmg: 'DMG', rch: 'REACH', spd: 'SPD', dur: 'LASTS', qt: 'QUIET' }
      }
    }
  ];
  const ARM = GS.ARMORY = {
    order: [],
    byId: {},
    classes: CLASSES,
    /* a gun file calls this once for each gun it makes */
    add: function (def) {
      def.byId = {};
      def.nodes.forEach((nd) => { def.byId[nd.id] = nd; });
      const cl = CLASSES.find((c) => c.id === def.cls);
      if (cl && cl.frame && !def.frame) def.frame = cl.frame;
      if (!ARM.byId[def.id]) ARM.order.push(def.id);
      ARM.byId[def.id] = def;
      const rank = (id) => { const i = CLASSES.findIndex((c) => c.id === ARM.byId[id].cls); return i < 0 ? 99 : i; };
      ARM.order = ARM.order.map((id, i) => [id, i]).sort((a, b) => (rank(a[0]) - rank(b[0])) || ((ARM.byId[a[0]].sort || 50) - (ARM.byId[b[0]].sort || 50)) || (a[1] - b[1])).map((q) => q[0]);
      return def;
    }
  };

  GS.kit = {
    B: B, RB: RB, C: C, S: S, P: P, L: L, X: X, R: R, CY: CY, HX: HX, TB: TB, SP: SP, D: D, LF: LF, many: many,
    flat: flat, opt: opt, none: none, both: both, pin: pin, screw: screw, screwTop: screwTop, trig: trig, guard: guard,
    grooves: grooves, slots: slots, round: round, clampBase: clampBase, flipSight: flipSight,
    UP: UP, oval: oval, bent: bent, hoop: hoop, around: around, polar: polar, port: port, wrap: wrap,
    coat: coat, collar: collar, disc: disc, INK: INK,
    sleeve: sleeve, wound: wound, over: over, tilt: tilt, leanOf: leanOf, restOf: restOf, pose: pose,
    opDot: opDot, opHolo: opHolo, opMicro: opMicro, opPrism: opPrism, scope: scope,
    mzFlash: mzFlash, mzComp: mzComp, mzBrake: mzBrake, mzSupp: mzSupp,
    ubVert: ubVert, ubAngled: ubAngled, ubStop: ubStop, ubBipod: ubBipod, sdLight: sdLight, sdLaser: sdLaser
  };
})();
