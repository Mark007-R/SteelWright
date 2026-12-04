/* Gunsmith Bench · the long-range and belt-fed guns: PR-03 bolt-action rifle, AM-50 heavy rifle,
   LM-46 light machine gun and MG-60 machine gun.
   On every gun the barrel line is y = 0 and x = 0 is the front face of the receiver. */
(function () {
  'use strict';
  const GS = window.GS;
  const k = GS.kit;
  const B = k.B;
  const RB = k.RB;
  const C = k.C;
  const S = k.S;
  const P = k.P;
  const L = k.L;
  const X = k.X;
  const R = k.R;
  const CY = k.CY;
  const HX = k.HX;
  const TB = k.TB;
  const SP = k.SP;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const opt = k.opt;
  const none = k.none;
  const both = k.both;
  const pin = k.pin;
  const screw = k.screw;
  const RAD = Math.PI / 180;

  /* ---------- helpers ---------- */
  /* points on an arc for a cross-section: angle 0 is the right side (+Z), 90 is straight up */
  const arc = (r, a0, a1, n) => many(n + 1, (i) => { const t = (a0 + (a1 - a0) * i / n) * RAD; return [-Math.cos(t) * r, Math.sin(t) * r]; });
  /* part of a tube wall, solid from angle a0 round to a1 (used with X to get a real opening in a round receiver) */
  const shell = (ro, ri, a0, a1) => { const n = Math.max(4, Math.round(Math.abs(a1 - a0) / 10)); return arc(ro, a0, a1, n).concat(arc(ri, a0, a1, n).reverse()); };
  /* a dark groove laid along a round part at angle a */
  const flute = (x0, x1, r, a, wd, m) => RB(x1 - x0, wd, 0.06, (x0 + x1) / 2, Math.sin(a * RAD) * (r + 0.004), Math.cos(a * RAD) * (r + 0.004), m || 'slot', Math.min(0.2, wd * 0.45), 'xy', [-a, 0, 0]);
  /* rivet heads on a side face at z */
  const rivets = (pts, z, r) => pts.map((q) => C(r || 0.2, 0.1, q[0], q[1], z + (z < 0 ? -0.02 : 0.02), 'steel', 'z'));
  /* one oval section of a loft at position t: the same smooth curve the loft shape itself follows */
  const secAt = (secs, t) => {
    const m = secs.length;
    let i = 0;
    while (i < m - 2 && secs[i + 1][0] < t) i += 1;
    const p1 = secs[i];
    const p2 = secs[i + 1];
    const h = p2[0] - p1[0];
    const u = Math.max(0, Math.min(1, (t - p1[0]) / h));
    const slope = (j, c, side) => {
      const p = secs[j];
      let a = secs[Math.max(0, j - 1)];
      let b = secs[Math.min(m - 1, j + 1)];
      if (p[5] || j === 0 || j === m - 1) { if (side > 0) a = p; else b = p; }
      const dt = b[0] - a[0];
      return Math.abs(dt) < 1e-6 ? 0 : (b[c] - a[c]) / dt;
    };
    const u2 = u * u;
    const u3 = u2 * u;
    const out = [t];
    for (let c = 1; c <= 3; c += 1) out.push((2 * u3 - 3 * u2 + 1) * p1[c] + (u3 - 2 * u2 + u) * h * slope(i, c, 1) + (-2 * u3 + 3 * u2) * p2[c] + (u3 - u2) * h * slope(i + 1, c, -1));
    out.push((p1[4] || 2.6) * (1 - u) + (p2[4] || 2.6) * u);
    return out;
  };
  /* a second skin over part of a loft (rubber grip panels, straps): wider by `grow`, shorter top and bottom by `trim` */
  const skin = (secs, t0, t1, grow, trim, m, o) => {
    const n = Math.max(2, Math.round((t1 - t0) / 0.75));
    return LF(many(n + 1, (i) => { const q = secAt(secs, t0 + (t1 - t0) * i / n); return [q[0], q[1] + trim, q[2] - trim, q[3] + grow, q[4]]; }), m, Object.assign({ sub: 2, cap: 0.12 }, o || {}));
  };
  /* two splayed legs with feet, hanging from a mount at the origin */
  const legs = (drop, splay, fwd, r, m) => both((s) => [
    CY([0, -1.2, s * 1.6], [fwd * 0.55, -drop * 0.56, s * (1.6 + (splay - 1.6) * 0.56)], r, m || 'black'),
    CY([fwd * 0.55, -drop * 0.56, s * (1.6 + (splay - 1.6) * 0.56)], [fwd, -drop + 0.5, s * splay], r * 0.72, 'steel'),
    CY([fwd * 0.52, -drop * 0.53, s * (1.6 + (splay - 1.6) * 0.53)], [fwd * 0.6, -drop * 0.61, s * (1.6 + (splay - 1.6) * 0.61)], r * 1.28, 'knurl')
  ]);
  const scope6 = () => k.scope('op_6x', '6x scope', 'Makes far targets look six times closer. Good for medium and long shots.', 26, 1.5, 2.4, 620, { rng: 8, acc: 10, mob: -4 });
  const scope10 = () => k.scope('op_10x', '10x scope', 'Makes far targets look ten times closer. Best for very long shots, but heavy.', 32, 1.7, 2.9, 840, { rng: 14, acc: 13, mob: -8 });
  const scope12 = () => k.scope('op_12x', '12x scope', 'Makes far targets look twelve times closer. Best for the longest shots, but heavy.', 34, 1.7, 2.9, 880, { rng: 16, acc: 14, mob: -9 });

  /* =====================================================================
     PR-03 bolt-action rifle
     ===================================================================== */
  const PR_POLY = [
    [-51.8, -12.6, -0.4, 1.9, 3.5], [-46, -11.5, 0.15, 2.05, 3], [-38, -9.9, 0.55, 2.1, 2.8], [-33, -8.9, 0.5, 2.0, 2.6],
    [-30.5, -8.2, -0.6, 1.85, 2.4], [-27.5, -6.6, -1.5, 1.7, 2.3], [-24, -5.0, -1.2, 1.8, 2.6], [-21, -4.3, -0.5, 2.0, 3.2],
    [-10, -4.3, -0.45, 2.25, 4], [0, -4.2, -0.4, 2.25, 4], [12, -3.9, -0.35, 2.15, 3.6], [28, -3.3, -0.3, 1.95, 3.2], [31.4, -3.1, -0.35, 1.8, 3]
  ];
  const PR_WOOD = [
    [-51.8, -12.6, 0.2, 1.9, 3.5], [-46, -11.5, 0.95, 2.1, 3], [-38, -9.9, 1.3, 2.2, 2.8], [-33.6, -9.0, 1.15, 2.1, 2.6],
    [-30.5, -8.2, -0.5, 1.85, 2.4], [-27.5, -6.6, -1.5, 1.7, 2.3], [-24, -5.0, -1.2, 1.8, 2.6], [-21, -4.3, -0.5, 2.0, 3.2],
    [-10, -4.3, -0.45, 2.25, 4], [0, -4.2, -0.4, 2.25, 4], [12, -3.9, -0.35, 2.15, 3.6], [27.6, -3.3, -0.3, 1.95, 3.2]
  ];
  /* trigger guard, floor plate and magazine catch that every wooden or polymer stock carries */
  const prBottom = (m) => [
    RB(17.6, 0.5, 2.0, -13.2, -4.42, 0, m, 0.6, 'xz'),
    k.guard(-21.2, -14.9, -4.4, -7.7, 0.36, 1.5, m, 1.2),
    RB(0.42, 1.8, 1.1, -14.6, -5.45, 0, 'steel', 0.15),
    k.screwTop(-22.0, -4.22, 0, 0.3), k.screwTop(-4.9, -4.22, 0, 0.3)
  ];
  const prStud = (x, y) => [
    C(0.24, 0.9, x, y - 0.3, 0, 'steel', 'y'),
    TB([[x, y - 0.7, -0.8], [x, y - 0.7, 0.8], [x, y - 2.0, 0.8], [x, y - 2.0, -0.8]], 0.13, 'steel', { closed: true, tension: 0.15 })
  ];
  const prPad = (y0, y1) => [
    RB(1.5, y1 - y0, 3.7, -52.5, (y0 + y1) / 2, 0, 'rubber', 0.6),
    many(5, (i) => B(0.08, 0.34, 3.72, -53.25, y0 + 2.2 + i * (y1 - y0 - 4.4) / 4, 0, 'slot'))
  ];
  const prStocks = [
    opt('ps_poly', 'Polymer stock', 'The body of the rifle. You hold it and rest it on your shoulder. This one is light and does not mind rain.', 1100, null, [
      LF(PR_POLY, 'poly', { cap: [0.25, 0.5] }),
      skin(PR_POLY, -31.6, -24.6, 0.05, 0.75, 'grip'),
      skin(PR_POLY, 5.5, 25, 0.05, 0.55, 'grip'),
      prBottom('alu'), prPad(-12.6, -0.5), prStud(24.5, -3.4), prStud(-45.5, -11.3),
      D('PR-03', -41.5, -4.6, 2.07, 0.9, { a: 0.35 })
    ], { bipod: [27, -3.33, 0] }),
    opt('ps_wood', 'Walnut stock', 'The same body cut from walnut, with a raised rest for your cheek. It is heavier, which helps keep the rifle still.', 1380, { ctl: 3, acc: 1, mob: -3 }, [
      LF(PR_WOOD, 'wood', { cap: [0.25, 0.1] }),
      LF([[27.5, -3.31, -0.3, 1.955, 3.2], [30, -3.2, -0.32, 1.9, 3.1], [31.5, -2.95, -0.42, 1.7, 3]], 'poly', { cap: [0.02, 0.5] }),
      prBottom('blued'),
      RB(0.22, 12.6, 3.66, -51.72, -6.2, 0, 'paper', 0.6),
      prPad(-12.6, 0.1), prStud(24.5, -3.4), prStud(-45.5, -11.3)
    ], { bipod: [27, -3.33, 0] }),
    opt('ps_chassis', 'Metal chassis', 'A stiff metal frame with a hand grip, a butt you can see through and a cheek rest you can move. It keeps everything lined up for the best aim.', 1520, { acc: 5, ctl: 2, mob: -4 }, [
      P([[-24.5, -1.4], [-22.2, -1.4], [-22.2, -0.45], [1.0, -0.45], [1.0, -4.3, 0.3], [-5.8, -4.3], [-5.8, -5.6, 0.3], [-14.6, -5.6, 0.3], [-14.6, -4.3], [-21.0, -4.3], [-22.4, -4.9], [-24.5, -4.9, 0.4]], 3.9, 'alu', { r: 0.15, bv: 0.2 }),
      RB(8.3, 0.1, 2.7, -10.2, -5.61, 0, 'slot', 0.3, 'xz'),
      X([[-1.9, -1.75], [1.9, -1.75], [1.9, -3.3], [1.2, -4.25], [-1.2, -4.25], [-1.9, -3.3]], 0.8, 37, 'alu', { r: 0.2 }),
      both((s) => k.slots([6, 11, 16, 21, 26, 31], -2.5, s * 1.9, 3.2)),
      k.slots([6, 11, 16, 21, 26, 31], -4.25, 0, 3.2, 'xz'),
      LF([[-14.0, -28.6, -24.6, 1.3, 3.4], [-12.5, -28.4, -24.2, 1.45, 3], [-9.5, -27.2, -23.2, 1.5, 2.8], [-6.5, -26.0, -22.0, 1.45, 2.8], [-4.9, -25.4, -21.2, 1.36, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
      k.guard(-21.2, -14.6, -4.3, -7.5, 0.36, 1.5, 'alu', 1.1),
      RB(0.42, 1.9, 1.2, -14.9, -6.3, 0, 'steel', 0.15),
      /* folding hinge, spine, lower strut and butt plate */
      RB(2.8, 2.8, 3.7, -25.6, -2.8, 0, 'alu', 0.4),
      C(0.42, 3.3, -26.4, -2.8, 0, 'steel', 'y'),
      RB(21.5, 2.2, 2.4, -37.6, -2.4, 0, 'alu', 0.7),
      RB(20.9, 1.3, 1.8, -38.55, -6.75, 0, 'alu', 0.4, 'xy', [0, 0, 15.8]),
      P([[-48.2, -0.6, 0.5], [-50.4, -0.6, 0.6], [-50.9, -10.6, 0.6], [-48.6, -10.6, 0.5]], 3.4, 'alu', { r: 0.3, bv: 0.3 }),
      RB(1.3, 10.6, 3.6, -51.35, -5.6, 0, 'rubber', 0.5),
      many(5, (i) => B(0.08, 0.34, 3.62, -52.0, -9.2 + i * 1.8, 0, 'slot')),
      /* cheek rest on two posts, with its lock knobs */
      RB(11.5, 1.3, 3.2, -37.5, 1.15, 0, 'poly', 0.55),
      C(0.32, 2.0, -34, -0.4, 0, 'steel', 'y'), C(0.32, 2.0, -41, -0.4, 0, 'steel', 'y'),
      both((s) => [C(0.75, 0.5, -37.5, -2.4, s * 1.42, 'knurl', 'z'), C(0.75, 0.5, -46.2, -2.4, s * 1.42, 'knurl', 'z')]),
      both((s) => screw(-2.5, -2.4, s * 1.95, 0.3)), both((s) => screw(-19.5, -2.9, s * 1.95, 0.3)),
      D('PR-03', -11.5, -2.2, 1.95, 0.85), D('STEELWRIGHT  CAL .308', -11.5, -3.15, 1.95, 0.24), D('SN PR 20 417', -11.5, -3.6, 1.95, 0.24)
    ], { bipod: [31, -4.25, 0] })
  ];
  const prAction = () => opt('ac', 'Receiver', 'The strong middle piece. The bolt slides inside it, and the barrel and the sight rail are fixed to it.', 1250, null, [
    L([[-5.2, 1.02], [-5.2, 1.7], [-0.2, 1.7], [0, 1.6], [0, 1.0]], 0, 0, 0, 'steel'),
    X(shell(1.7, 1.02, 80, 350), -16.6, -5.1, 'steel'),
    L([[-22.2, 1.02], [-22.2, 1.55], [-21.6, 1.7], [-16.5, 1.7], [-16.5, 1.02]], 0, 0, 0, 'steel'),
    RB(0.6, 2.6, 3.0, 0.3, -1.2, 0, 'steel', 0.3, 'yz'),
    R(-21.8, -0.4, 1.62, 'steel'),
    /* trigger unit, safety lever (right) and bolt stop (left) */
    RB(5.0, 2.6, 1.3, -17.6, -2.7, 0, 'steel', 0.3),
    k.trig(-17.4, -4.4, 2.3),
    RB(0.5, 2.6, 0.4, -23.0, -0.2, 1.35, 'steel', 0.15),
    RB(1.9, 0.45, 0.5, -23.6, 0.9, 1.35, 'steel', 0.2),
    RB(1.4, 0.7, 0.35, -19.6, 0.5, -1.68, 'steel', 0.2),
    C(0.13, 0.06, -3.4, 0.0, 1.7, 'slot', 'z'),
    D('PR-03', -11, 0.2, -1.69, 0.42, { side: 'l' }), D('STEELWRIGHT', -11, -0.27, -1.68, 0.2, { side: 'l' }),
    D('CAL .308', -1.9, 0.0, 1.7, 0.3), D('SN PR 20 417', -19.3, -0.02, 1.7, 0.2)
  ]);
  const prBolt = () => opt('bt', 'Bolt', 'A handle you lift and pull by hand. It throws out the empty case and pushes in a new round for each shot.', 380, null, [
    L([[-22.6, 0], [-22.6, 0.93], [-2.6, 0.93], [-2.6, 0.72], [-1.5, 0.72], [-1.5, 0]], 0, 0, 0, 'bare'),
    both((s) => RB(1.0, 0.9, 0.5, -2.05, 0, s * 0.72, 'bare', 0.12)),
    [15, 45, 75].map((a) => flute(-15.6, -6.2, 0.93, a, 0.22)),
    L([[-26.0, 0], [-26.0, 0.75], [-25.6, 1.0], [-23.4, 1.2], [-22.9, 1.2], [-22.9, 0]], 0, 0, 0, 'steel'),
    C(0.3, 0.5, -26.2, 0, 0, 'bare'),
    C(1.25, 0.5, -22.55, 0, 0, 'bare'),
    CY([-22.55, 0.1, 1.0], [-23.0, -2.6, 3.6], 0.45, 'bare', 0.38),
    CY([-23.0, -2.6, 3.6], [-23.25, -3.75, 4.7], 0.7, 'black', 0.95),
    S(0.95, -23.25, -3.75, 4.7, 'black')
  ]);
  const prBarrel = (id, name, note, len, w, stats, heavy) => opt(id, name, note, w, stats, [
    heavy
      ? L([[-2.4, 0.55], [-2.4, 0.98], [0.6, 0.98], [0.6, 1.52], [4.0, 1.52], [4.6, 1.42], [len - 4.2, 1.42], [len - 3.8, 1.3], [len, 1.3], [len, 0.95], [len - 0.25, 0.75], [len - 0.25, 0.42], [len - 1.5, 0.42]], 0, 0, 0, 'steel')
      : L([[-2.4, 0.55], [-2.4, 0.98], [0.6, 0.98], [0.6, 1.52], [3.2, 1.52], [3.8, 1.42], [9.5, 1.18], [len, 0.95], [len, 0.75], [len - 0.2, 0.6], [len - 0.2, 0.42], [len - 1.5, 0.42]], 0, 0, 0, 'steel'),
    heavy ? many(6, (i) => flute(8, len - 6, 1.42, i * 60 + 30, 0.46)) : null,
    C(0.42, 0.06, len - 1.3, 0, 0, 'slot'),
    D('.308  1:10', 2.0, 1.52, 0, 0.3, { side: 't' })
  ], { muzzle: [len, 0, 0] });
  const prMag = (id, name, note, yb, w, stats) => opt(id, name, note, w, stats, [
    P([[-14.0, -2.2], [-6.2, -2.2], [-6.2, yb, 0.4], [-14.0, yb, 0.4]], 2.5, 'stamped', { r: 0.2, bv: 0.16 }),
    both((s) => many(2, (i) => RB(6.4, 0.34, 0.08, -10.1, yb + 0.9 + i * 0.9, s * 1.25, 'stamped', 0.15))),
    RB(8.4, 0.7, 2.9, -10.1, yb - 0.2, 0, 'poly', 0.3),
    RB(7.2, 0.5, 1.6, -10.1, -2.0, 0, 'stamped', 0.2),
    k.round('full', -13.7, -1.7, 0)
  ]);
  GS.ARMORY.add({
    id: 'precision', code: 'PR-03', label: 'Bolt-action rifle', cls: 'sniper', sort: 10,
    spec: '.308 · bolt action · 5 rounds',
    base: { dmg: 92, rng: 88, acc: 78, ctl: 38, mob: 30 },
    slots: ['optic', 'muzzle', 'barrel', 'bipod', 'mag', 'stock'],
    strip: ['mag', 'optic', 'muzzle', 'bipod', 'bolt', 'action', 'barrel'],
    nodes: [
      { id: 'stock', name: 'Stock', dflt: 'ps_poly', options: prStocks },
      { id: 'mag', name: 'Magazine', host: 'stock', out: [[0, -11, 0]], dflt: 'sm_5', options: [
        prMag('sm_5', '5-round magazine', 'A small box under the rifle that holds five rounds and feeds them up one at a time.', -7.3, 180, null),
        prMag('sm_10', '10-round magazine', 'A taller box that holds ten rounds, so you reload less often.', -11.6, 260, { mob: -3 })
      ] },
      { id: 'action', name: 'Receiver', host: 'stock', out: [[0, 12, 0]], needs: ['mag', 'bolt'], options: [prAction()] },
      { id: 'bolt', name: 'Bolt', host: 'action', out: [[-14, 0, 0], [-17, 7, 0]], options: [prBolt()] },
      { id: 'barrel', name: 'Barrel', host: 'action', out: [[14, 0, 0]], needs: ['action'], dflt: 'sb_std', options: [
        prBarrel('sb_std', 'Standard barrel', 'The long tube the bullet travels down. The longer it is, the further and straighter the shot.', 61, 1500, null, false),
        prBarrel('sb_heavy', 'Heavy fluted barrel', 'A thick, long tube with grooves cut along it. It moves less when you shoot, so far shots land closer together.', 66, 2100, { rng: 6, acc: 5, mob: -7 }, true),
        prBarrel('sb_short', 'Short barrel', 'A shorter tube. Easier to carry, but not as good at long range.', 51, 1250, { mob: 7, rng: -7, acc: -2 }, false)
      ] },
      { id: 'optic', name: 'Optic', host: 'action', at: [-10.5, 2.54, 0], out: [[0, 10, 0]], dflt: 'op_6x', options: [
        none('No optic', 'No sight fitted. The rail on top is left empty.'), scope6(), scope12()
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[9, 0, 0]], dflt: 'none', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'), k.mzBrake(1), k.mzSupp(20, 1.9, 'GB QD-308')
      ] },
      { id: 'bipod', name: 'Bipod', host: 'stock', out: [[0, -8, 0]], dflt: 'ub_bipod', options: [
        none('No bipod', 'Nothing fitted under the front of the stock.'), k.ubBipod()
      ] }
    ]
  });

  /* =====================================================================
     AM-50 heavy rifle
     ===================================================================== */
  const AM_BOX = [[-2.45, -2.6], [2.45, -2.6], [2.45, 2.4], [1.7, 3.2], [-1.7, 3.2], [-2.45, 2.4]];
  /* the same box as a thin wall with a gap on the right side: a real ejection port with the bolt carrier behind it */
  const AM_PORT = [[-2.45, 1.5], [-2.45, 2.4], [-1.7, 3.2], [1.7, 3.2], [2.45, 2.4], [2.45, -2.6], [-2.45, -2.6], [-2.45, -0.9],
    [-2.15, -0.9], [-2.15, -2.3], [2.15, -2.3], [2.15, 2.25], [1.55, 2.9], [-1.55, 2.9], [-2.15, 2.25], [-2.15, 1.5]];
  const AM_SHROUD = [[-2.2, -2.4], [2.2, -2.4], [2.2, 2.4], [1.5, 3.2], [-1.5, 3.2], [-2.2, 2.4]];
  const AM_SKIN = [[-69.4, -2.3], [-23.0, -2.3], [-23.0, 2.2], [-69.4, 2.2]];
  const amLower = () => opt('lw', 'Lower receiver', 'The bottom half of the rifle. It holds the trigger, the grip and the magazine. Two big pins lock the top half down on to it.', 1900, null, [
    P([[-70, -2.6], [-22.6, -2.6], [-22.6, -4.5, 0.4], [-26.3, -5.3, 0.3], [-26.5, -7.4, 0.35], [-43.4, -7.4, 0.35], [-43.4, -6.2], [-70, -6.2, 0.5]], 4.6, 'stamped', { r: 0.12, bv: 0.2 }),
    RB(15.6, 0.1, 3.5, -35.0, -7.41, 0, 'slot', 0.3, 'xz'),
    /* pressed ribs that stiffen the thin steel */
    both((s) => [RB(9.6, 0.5, 0.12, -63.4, -3.5, s * 2.3, 'stamped', 0.25), RB(14.2, 0.5, 0.12, -35.0, -6.55, s * 2.3, 'stamped', 0.25)]),
    /* grip, trigger with its guard, and the magazine catch */
    LF([[-16.6, -60.4, -56.0, 1.35, 3.4], [-15.1, -60.25, -55.6, 1.5, 3], [-12.2, -59.2, -54.6, 1.55, 2.8], [-9.0, -58.0, -53.3, 1.5, 2.8], [-6.0, -56.9, -52.2, 1.4, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    RB(4.6, 0.3, 2.6, -58.2, -16.75, 0, 'poly', 0.5, 'xz'),
    k.trig(-48.6, -6.2, 2.4),
    k.guard(-52.4, -43.6, -6.2, -9.7, 0.36, 1.6, 'stamped', 1.0),
    RB(0.42, 2.0, 1.3, -44.25, -8.1, 0, 'steel', 0.15),
    pin(-49.6, -4.2, 4.6, 0.22), pin(-51.6, -3.5, 4.6, 0.22),
    /* the two lock pins, each with a pull ring */
    [[-24.4, -3.55], [-67.2, -4.45]].map((q) => [
      pin(q[0], q[1], 4.6, 0.42),
      C(0.62, 0.22, q[0], q[1], 2.4, 'steel', 'z'),
      TB([[q[0], q[1] - 0.15, 2.58], [q[0] - 0.9, q[1] - 1.1, 2.62], [q[0], q[1] - 2.05, 2.62], [q[0] + 0.9, q[1] - 1.1, 2.62]], 0.1, 'bare', { closed: true, tension: 0.5 })
    ]),
    /* safety lever (left) and its pointer (right) */
    C(0.55, 0.24, -55.0, -4.5, -2.38, 'steel', 'z'),
    RB(2.3, 0.6, 0.34, -53.95, -4.5, -2.6, 'steel', 0.22),
    C(0.5, 0.18, -55.0, -4.5, 2.36, 'steel', 'z'),
    B(0.8, 0.1, 0.05, -55.0, -4.5, 2.46, 'slot'),
    D('SAFE', -53.3, -4.5, 2.3, 0.26), D('FIRE', -55.0, -3.55, 2.3, 0.26, { c: 0xd0473a, a: 0.9 }),
    D('SAFE', -51.2, -4.5, -2.3, 0.26, { side: 'l' }), D('FIRE', -55.0, -3.5, -2.3, 0.26, { side: 'l', c: 0xd0473a, a: 0.9 })
  ]);
  const amUpper = () => opt('up', 'Upper receiver', 'The long steel box on top. The bolt carrier slides inside it and the barrel is held in its front. Sights go on the rail along the top.', 3200, null, [
    X(AM_BOX, -70, -41, 'stamped', { r: 0.25 }),
    X(AM_PORT, -41, -27.5, 'stamped', { r: 0.25 }),
    X(AM_BOX, -27.5, -21.6, 'stamped', { r: 0.25 }),
    /* the barrel shroud, a steel band where it joins the box, and a ring round the barrel at the front */
    X(AM_SHROUD, -21.6, 0, 'stamped', { r: 0.25, hole: 1.9 }),
    X([[-2.6, -2.6], [2.6, -2.6], [2.6, 2.45], [1.78, 3.2], [-1.78, 3.2], [-2.6, 2.45]], -22.5, -20.9, 'steel', { r: 0.2 }),
    L([[-0.6, 1.8], [-0.6, 2.12], [0.4, 2.12], [0.5, 2.02], [0.5, 1.8]], 0, 0, 0, 'steel'),
    both((s) => [-17.4, -12.8, -8.2, -3.6].map((x) => RB(3.4, 0.9, 0.1, x, 0.2, s * 2.2, 'slot', 0.4))),
    /* side plates: the right one is cut out for the ejection port and the charging-handle slot */
    P(AM_SKIN, 0.14, 'stamped', { z: 2.5, r: 0.3, bv: 0.05, holes: [[[-41, -0.9], [-27.5, -0.9], [-27.5, 1.5], [-41, 1.5]], [[-46, -1.9], [-31, -1.9], [-31, -1.3], [-46, -1.3]]], hr: 0.25 }),
    P(AM_SKIN, 0.14, 'stamped', { z: -2.5, r: 0.3, bv: 0.05 }),
    RB(15, 0.6, 0.06, -38.5, -1.6, 2.46, 'slot', 0.25),
    P([[-44.4, -0.35], [-41.5, -0.75], [-41.5, 1.35], [-44.4, 0.95]], 0.8, 'steel', { z: 2.8, r: 0.2, bv: 0.25 }),
    both((s) => rivets([[-68.2, 1.5], [-68.2, -1.6], [-65.6, 1.5], [-24.6, 1.5], [-24.6, -1.6], [-48.2, 1.5]], s * 2.57, 0.22)),
    /* a pressed rib along each side (on the right it lines up with the charging slot), and a sling bar on the left of the shroud */
    both((s) => RB(18, 0.45, 0.12, -57, -1.6, s * 2.57, 'stamped', 0.22)),
    TB([[-12.4, -1.3, -2.15], [-12.4, -1.3, -3.0], [-9.0, -1.3, -3.0], [-9.0, -1.3, -2.15]], 0.13, 'steel', { tension: 0.15 }),
    R(-62, -1.5, 3.2, 'steel'),
    k.flipSight(-58.5, 4.12, false), k.flipSight(-4.4, 4.12, true),
    D('AM-50', -58, 0.55, 2.57, 1.0), D('STEELWRIGHT  CAL .50', -58, -0.55, 2.57, 0.26), D('SN AM 50 0193', -58, -1.02, 2.57, 0.26),
    D('AM-50', -52, 0.35, -2.57, 0.8, { side: 'l' }), D('STEELWRIGHT', -52, -0.6, -2.57, 0.26, { side: 'l' })
  ]);
  const amBarrel = (id, name, note, xm, w, stats) => opt(id, name, note, w, stats, [
    L([[-24, 0.66], [-24, 1.85], [-20.6, 1.85], [-20.2, 1.75], [1.2, 1.75], [2.0, 1.62], [xm - 6.0, 1.62], [xm - 5.4, 1.4], [xm, 1.4], [xm, 1.0], [xm - 0.25, 0.85], [xm - 0.25, 0.66], [xm - 2, 0.66]], 0, 0, 0, 'steel'),
    C(0.66, 0.06, xm - 1.7, 0, 0, 'slot'),
    many(8, (i) => flute(4.5, xm - 8.5, 1.62, i * 45 + 22.5, 0.5)),
    D('.50  1:15', 2.95, 1.62, 0, 0.3, { side: 't' })
  ], { muzzle: [xm, 0, 0] });
  const amBrake = () => opt('mz_arrow', 'Arrow-head brake', 'A big steel block with two open rooms. It throws the gas out to the sides and a little backwards. This takes away a lot of the kick.', 820, { ctl: 16, mob: -3 }, [
    L([[0, 0.72], [0, 1.62], [1.5, 1.62], [1.9, 1.3], [1.9, 0.72]], 0, 0, 0, 'steel'),
    both((s) => P([[0.9, -1.6], [1.5, -3.45, 0.3], [2.7, -3.45], [3.4, -2.75], [6.0, -2.75], [6.7, -2.15], [9.2, -2.15, 0.3], [9.2, 2.15, 0.3], [6.7, 2.15], [6.0, 2.75], [3.4, 2.75], [2.7, 3.45], [1.5, 3.45, 0.3], [0.9, 1.6]], 0.46, 'steel', { r: 0.1, bv: 0.1, rot: [90, 0, 0], pos: [0, s * 1.42, 0] })),
    X([[-3.45, -1.65], [3.45, -1.65], [3.45, 1.65], [-3.45, 1.65]], 1.9, 2.7, 'steel', { r: 0.2, hole: 0.72 }),
    X([[-2.75, -1.65], [2.75, -1.65], [2.75, 1.65], [-2.75, 1.65]], 5.3, 6.0, 'steel', { r: 0.2, hole: 0.72 }),
    X([[-2.15, -1.65], [2.15, -1.65], [2.15, 1.65], [-2.15, 1.65]], 8.5, 9.2, 'steel', { r: 0.2, hole: 0.72 }),
    D('GB .50', 4.0, 1.65, 0, 0.5, { side: 't' })
  ]);
  const amBolt = () => opt('bc', 'Bolt carrier', 'The heavy sliding block. The shot throws it back to pull out the empty case. Then the spring pushes it forward with a new round.', 1900, null, [
    L([[-46, 0], [-46, 1.45], [-45.6, 1.7], [-30.6, 1.7], [-30.6, 1.36], [-27.7, 1.36], [-27.7, 0]], 0, 0, 0, 'bare'),
    HX(1.16, 1.5, -26.95, 0, 0, 'steel', 'x', 8),
    C(0.6, 0.3, -26.1, 0, 0, 'bare'),
    C(1.2, 0.8, -46.4, 0, 0, 'steel'),
    /* cam track and the pin that turns the bolt: you can see both through the port */
    flute(-40.2, -33.6, 1.7, 30, 0.5),
    CY([-33.0, 0.6, 1.04], [-33.0, 0.99, 1.71], 0.36, 'steel'),
    flute(-30.4, -27.9, 1.36, 20, 0.4),
    /* charging handle: an arm out through the slot, and its knob */
    CY([-32.0, -1.25, 1.1], [-32.0, -1.6, 3.1], 0.34, 'bare'),
    C(0.66, 1.7, -32.0, -1.6, 3.9, 'knurl', 'z'),
    C(0.72, 0.22, -32.0, -1.6, 4.78, 'black', 'z')
  ]);
  const amSpring = () => opt('sp', 'Return spring', 'A long, strong spring behind the bolt carrier. It soaks up the backward push, then shoves the carrier forward again.', 420, null, [
    SP(-67.4, -46.9, 1.05, 0.14, 0, 0, 'bare', 20),
    C(0.5, 21.6, -57.2, 0, 0, 'steel'),
    C(1.45, 0.7, -68.75, 0, 0, 'steel'),
    C(1.3, 0.9, -67.95, 0, 0, 'rubber')
  ]);
  const amMag = (id, name, note, yb, nh, w, stats) => opt(id, name, note, w, stats, [
    P([[-42.6, -3.4], [-27.4, -3.4], [-27.4, yb, 0.5], [-42.6, yb, 0.5]], 3.4, 'stamped', { r: 0.2, bv: 0.18 }),
    both((s) => [-39.2, -35.0, -30.8].map((x) => RB(0.5, -9.2 - yb, 0.1, x, (-7.2 + yb) / 2, s * 1.7, 'stamped', 0.2))),
    RB(15.9, 0.7, 3.8, -35.0, yb - 0.15, 0, 'blued', 0.3),
    many(nh, (i) => C(0.2, 0.06, -41.5, -9.6 - i * 2.4, 1.71, 'slot', 'z')),
    both((s) => RB(13.0, 0.5, 0.5, -35.6, -3.3, s * 1.45, 'stamped', 0.2)),
    k.round('big', -41.7, -2.9, 0)
  ]);
  const amButt = () => opt('bt', 'Butt', 'The back end that rests on your shoulder. It has a thick rubber pad because this rifle kicks hard, and a soft rest for your cheek.', 1100, null, [
    P([[-69.8, 3.2], [-84.4, 3.2, 0.6], [-84.4, -9.3, 0.9], [-75.0, -9.3, 1.2], [-69.8, -6.2]], 4.4, 'stamped', { r: 0.15, bv: 0.25 }),
    both((s) => [RB(9.4, 0.6, 0.12, -77.2, 1.2, s * 2.2, 'stamped', 0.25), RB(9.4, 0.6, 0.12, -77.2, -1.5, s * 2.2, 'stamped', 0.25), RB(7.0, 0.6, 0.12, -78.4, -4.2, s * 2.2, 'stamped', 0.25)]),
    both((s) => [screw(-71.6, 1.7, s * 2.2, 0.34), screw(-71.6, -4.6, s * 2.2, 0.34)]),
    RB(0.3, 12.5, 4.5, -84.45, -3.05, 0, 'steel', 0.7),
    RB(1.9, 12.7, 4.6, -85.4, -3.05, 0, 'rubber', 0.7),
    many(6, (i) => B(0.08, 0.36, 4.62, -86.35, -7.6 + i * 1.82, 0, 'slot')),
    RB(11.6, 1.2, 3.9, -76.6, 3.7, 0, 'poly', 0.5, 'yz'),
    TB([[-81.6, 0.9, -2.15], [-81.6, 0.9, -3.0], [-81.6, -1.9, -3.0], [-81.6, -1.9, -2.15]], 0.13, 'steel', { tension: 0.15 })
  ]);
  const amMono = () => opt('rr_mono', 'Rear monopod', 'A short leg under the butt. Turn the ring to lift or lower the back of the rifle a tiny bit.', 260, { acc: 4, mob: -2 }, [
    RB(3.2, 0.9, 3.0, 0, -0.45, 0, 'black', 0.25),
    C(0.78, 4.4, 0, -3.1, 0, 'black', 'y'),
    C(0.98, 1.1, 0, -5.3, 0, 'knurl', 'y'),
    C(0.46, 4.4, 0, -7.8, 0, 'steel', 'y'),
    many(5, (i) => C(0.52, 0.12, 0, -6.4 - i * 0.6, 0, 'bare', 'y')),
    C(0.7, 0.3, 0, -9.75, 0, 'steel', 'y'),
    C(1.15, 0.5, 0, -10.05, 0, 'rubber', 'y')
  ]);
  const amRearGrip = () => opt('rr_grip', 'Rear hand grip', 'A handle under the butt for your other hand. It helps you pull the rifle firmly into your shoulder.', 180, { ctl: 5, mob: -1 }, [
    RB(4.2, 0.8, 2.8, 0, -0.4, 0, 'black', 0.25),
    LF([[-8.8, -2.3, 1.3, 1.3, 3], [-7.5, -2.2, 1.5, 1.42, 2.6], [-4.5, -1.9, 1.5, 1.4, 2.4], [-1.6, -1.8, 1.7, 1.45, 2.6], [-0.7, -1.9, 1.9, 1.5, 3]], 'grip', { axis: 'y', cap: [0.5, 0.15] })
  ]);
  const amBipod = () => opt('bp_heavy', 'Heavy bipod', 'Two strong legs with flat steel feet. They carry the weight of the rifle and hold it still while you aim.', 1100, { acc: 8, ctl: 9, mob: -6 }, [
    RB(5.4, 1.5, 4.2, 0, -0.75, 0, 'black', 0.35),
    C(0.42, 5.0, 0, -1.0, 0, 'steel', 'z'),
    both((s) => screw(-1.7, -0.6, s * 2.1, 0.26)),
    legs(17.2, 9.6, 2.2, 0.66),
    both((s) => [S(0.55, 2.2, -16.75, s * 9.6, 'steel'), RB(3.6, 0.42, 2.2, 2.4, -17.0, s * 9.75, 'steel', 0.2, 'xz')])
  ]);
  const amHandle = () => opt('ch', 'Carry handle', 'A folding handle on the side. You swing it up and lift the rifle by it when you carry it.', 240, null, [
    [-17.0, -5.6].map((x) => [RB(1.6, 1.2, 0.5, x, 1.7, 2.4, 'steel', 0.2), C(0.26, 0.5, x, 1.7, 2.8, 'bare', 'z')]),
    TB([[-17.0, 1.7, 2.9], [-17.0, 0.6, 3.15], [-17.0, -1.3, 3.2], [-16.2, -1.9, 3.2], [-6.4, -1.9, 3.2], [-5.6, -1.3, 3.2], [-5.6, 0.6, 3.15], [-5.6, 1.7, 2.9]], 0.2, 'steel', { tension: 0.12 }),
    C(0.46, 8.0, -11.3, -1.9, 3.2, 'rubber', 'x')
  ]);
  GS.ARMORY.add({
    id: 'heavy50', code: 'AM-50', label: 'Heavy rifle', cls: 'sniper', sort: 30,
    spec: '.50 · semi-automatic · 10 rounds',
    base: { dmg: 99, rng: 94, acc: 74, ctl: 22, mob: 18 },
    slots: ['optic', 'muzzle', 'barrel', 'mag', 'bipod', 'rear'],
    strip: ['mag', 'optic', 'bipod', 'rear', 'muzzle', 'handle', 'butt', 'upper', 'spring', 'bolt', 'barrel'],
    nodes: [
      { id: 'lower', name: 'Lower receiver', options: [amLower()] },
      { id: 'mag', name: 'Magazine', host: 'lower', out: [[0, -18, 0]], dflt: 'hm_10', options: [
        amMag('hm_10', '10-round magazine', 'A big steel box that holds ten very large rounds. It pushes them up into the rifle one at a time.', -18.4, 4, 800, null),
        amMag('hm_5', '5-round magazine', 'A shorter box that holds five rounds. It is lighter and keeps the rifle lower to the ground.', -12.6, 1, 520, { mob: 3 })
      ] },
      { id: 'butt', name: 'Butt', host: 'lower', out: [[-14, 0, 0]], options: [amButt()] },
      { id: 'rear', name: 'Rear support', host: 'butt', at: [-79.5, -9.3, 0], out: [[0, -9, 0]], dflt: 'rr_mono', options: [
        none('No rear support', 'Nothing fitted under the butt.'), amMono(), amRearGrip()
      ] },
      { id: 'upper', name: 'Upper receiver', host: 'lower', out: [[0, 16, 0]], needs: ['mag', 'butt'], options: [amUpper()] },
      { id: 'spring', name: 'Return spring', host: 'upper', out: [[-22, 0, 0], [-22, 9, 0]], needs: ['upper'], options: [amSpring()] },
      { id: 'bolt', name: 'Bolt carrier', host: 'upper', out: [[-20, 0, 0], [-26, -8, 0]], needs: ['upper', 'spring'], options: [amBolt()] },
      { id: 'barrel', name: 'Barrel', host: 'upper', out: [[16, 0, 0]], needs: ['bolt'], dflt: 'hb_std', options: [
        amBarrel('hb_std', 'Standard barrel', 'A very long, thick tube with grooves cut along it. It sends the heavy bullet a very long way.', 50, 3300, null),
        amBarrel('hb_short', 'Short barrel', 'A shorter tube. The rifle is easier to carry and turn, but it does not reach quite as far.', 32, 2700, { mob: 6, rng: -6, acc: -2, dmg: -2 })
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[12, 0, 0]], dflt: 'mz_arrow', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel. The kick is very hard like this.'), amBrake(), k.mzSupp(28, 2.6, 'GB QD-50')
      ] },
      { id: 'optic', name: 'Optic', host: 'upper', at: [-32, 4.12, 0], out: [[0, 12, 0]], dflt: 'op_10x', options: [
        none('No optic', 'No scope fitted. You aim with the small folding sights on the rail.'), scope6(), scope10()
      ] },
      { id: 'bipod', name: 'Bipod', host: 'upper', at: [-9, -2.4, 0], out: [[0, -12, 0]], dflt: 'bp_heavy', options: [
        none('No bipod', 'Nothing fitted under the front. You have to rest the rifle on something else.'), amBipod()
      ] },
      { id: 'handle', name: 'Carry handle', host: 'upper', out: [[0, 0, 4], [6, 9, 4]], options: [amHandle()] }
    ]
  });

  /* =====================================================================
     LM-46 light machine gun
     ===================================================================== */
  const LM_SKIN = [[-35.4, -4.1], [0.2, -4.1], [0.2, 1.3], [-23.6, 1.3], [-23.6, 2.3], [-35.4, 2.3]];
  const lmReceiver = () => opt('rc', 'Receiver', 'The steel body of the gun. Everything else is fixed to it: the barrel in front, the belt of rounds on top and the grip underneath.', 2650, null, [
    P([[-36, 2.6, 0.6], [-23.2, 2.6, 0.3], [-23.2, 1.6], [0.6, 1.6], [0.6, -4.4, 0.4], [-36, -4.4, 0.6]], 5.2, 'stamped', { r: 0.12, bv: 0.2 }),
    /* side plates: the right one is cut out for the cocking slot and for the port the empty cases leave by */
    P(LM_SKIN, 0.14, 'stamped', { z: 2.67, r: 0.3, bv: 0.05, holes: [[[-30, -1.5], [-8, -1.5], [-8, -0.95], [-30, -0.95]], [[-17, -3.9], [-10, -3.9], [-10, -2.3], [-17, -2.3]]], hr: 0.22 }),
    P(LM_SKIN, 0.14, 'stamped', { z: -2.67, r: 0.3, bv: 0.05 }),
    RB(22, 0.55, 0.06, -19, -1.225, 2.61, 'slot', 0.22),
    RB(7, 1.6, 0.06, -13.5, -3.1, 2.61, 'slot', 0.22),
    both((s) => rivets([[-21, 0.75], [-15.5, 0.75], [-4.5, 0.75], [-2.2, 0.75], [-33.5, -3.6], [-6.5, -3.6], [-2.2, -3.6], [-33.5, 1.7], [-26, 1.7]], s * 2.74, 0.18)),
    RB(20, 0.5, 0.12, -14, -2.4, -2.74, 'stamped', 0.25),
    /* the socket the barrel locks into with its lock lever, and the gas tube under the barrel */
    L([[0.3, 1.3], [0.3, 2.05], [2.0, 2.05], [2.3, 1.8], [2.3, 1.3]], 0, 0, 0, 'steel'),
    RB(2.6, 0.6, 0.45, -1.6, 0.35, 2.9, 'steel', 0.2),
    C(0.3, 0.5, -2.6, 0.35, 2.9, 'steel', 'z'),
    C(0.95, 22.8, 12.0, -2.5, 0, 'steel', 'x'),
    /* feed tray under the top cover: it reaches out to the left to carry the belt, and a chute on the right drops the links */
    RB(20.2, 0.35, 5.0, -12.7, 1.78, 0, 'steel', 0.15, 'xz'),
    RB(6.8, 0.3, 1.0, -12.4, 1.8, -3.0, 'steel', 0.2, 'xz'),
    RB(6.2, 0.1, 1.1, -12.4, 1.96, 0.9, 'slot', 0.3, 'xz'),
    RB(6.0, 0.25, 1.4, -12.5, 1.6, 3.1, 'steel', 0.15, 'xz', [25, 0, 0]),
    both((s) => RB(1.7, 1.5, 0.45, -3.0, 2.25, s * 2.78, 'steel', 0.35)),
    pin(-3.0, 2.5, 6.0, 0.24),
    /* grip, trigger with its guard, and the push-through safety */
    LF([[-13.6, -31.6, -27.4, 1.3, 3.4], [-12.2, -31.45, -27.0, 1.45, 3], [-9.6, -30.5, -26.0, 1.5, 2.8], [-6.8, -29.5, -24.9, 1.45, 2.8], [-4.2, -28.6, -23.9, 1.36, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    RB(4.4, 0.3, 2.5, -29.5, -13.75, 0, 'poly', 0.5, 'xz'),
    k.trig(-20.4, -4.4, 2.2),
    k.guard(-23.8, -16.6, -4.4, -7.6, 0.35, 1.4, 'stamped', 1.0),
    C(0.42, 5.7, -25.6, -3.2, 0, 'steel', 'z'),
    D('S', -25.6, -2.45, 2.74, 0.26), D('F', -25.6, -2.45, -2.74, 0.26, { side: 'l', c: 0xd0473a, a: 0.9 }),
    /* rear sight on the hump, between two guard ears */
    RB(5.2, 0.5, 2.8, -30.4, 2.85, 0, 'steel', 0.2),
    both((s) => P([[-32.6, 3.0], [-28.2, 3.0], [-29.2, 4.7, 0.4], [-31.6, 4.7, 0.4]], 0.3, 'steel', { z: s * 1.25, r: 0.15, bv: 0.08 })),
    RB(0.3, 1.5, 1.4, -30.4, 3.85, 0, 'steel', 0.15, 'yz'),
    C(0.2, 0.34, -30.4, 4.2, 0, 'slot', 'x'),
    both((s) => C(0.5, 0.5, -30.4, 3.5, s * 1.65, 'knurl', 'z')),
    /* the shoe the ammunition box hangs from, and a sling loop */
    RB(11.5, 0.4, 3.2, -7.2, -4.5, 0, 'steel', 0.2, 'xz'),
    TB([[-34.4, 0.6, -2.7], [-34.4, 0.6, -3.5], [-34.4, -1.6, -3.5], [-34.4, -1.6, -2.7]], 0.12, 'steel', { tension: 0.15 }),
    D('LM-46', -30, -2.55, 2.74, 0.75), D('STEELWRIGHT  CAL 5.56', -29.6, -3.3, 2.74, 0.2), D('SN LM 46 0728', -29.6, -3.65, 2.74, 0.2),
    D('LM-46', -29, 0.2, -2.74, 0.8, { side: 'l' }), D('STEELWRIGHT', -29, -0.7, -2.74, 0.22, { side: 'l' })
  ]);
  const lmCover = () => opt('cv', 'Top cover', 'A lid on a hinge. You lift it, lay the belt of rounds on the tray and press it shut. It also carries the rail for a sight.', 620, null, [
    P([[-23.0, 1.95], [-2.4, 1.95], [-2.4, 2.9, 0.4], [-5.2, 3.9, 0.6], [-21.2, 3.9, 0.5], [-23.0, 3.1, 0.4]], 5.0, 'stamped', { r: 0.1, bv: 0.22 }),
    R(-20.5, -5.5, 3.9, 'steel'),
    /* the mouth the belt goes in by (left) and the gap the empty links drop out of (right) */
    RB(6.8, 0.95, 0.06, -12.4, 2.45, -2.5, 'slot', 0.2),
    RB(6.2, 0.6, 0.06, -12.5, 2.28, 2.5, 'slot', 0.2),
    both((s) => [RB(1.5, 0.8, 0.3, -21.8, 2.55, s * 2.55, 'steel', 0.2), k.grooves(-22.2, 3, 0.4, 2.55, 0.6, s * 2.71, 0, 0.12)]),
    both((s) => RB(15.5, 0.35, 0.1, -12.8, 3.35, s * 2.5, 'stamped', 0.17)),
    D('LIFT TO LOAD', -13, 3.0, -2.5, 0.22, { side: 'l' })
  ]);
  const lmBarrel = (id, name, note, xm, w, stats) => opt(id, name, note, w, stats, [
    L([[-2.0, 0.5], [-2.0, 1.22], [0.25, 1.22], [0.25, 1.5], [2.9, 1.5], [3.3, 1.18], [22.6, 1.05], [26.6, 1.05], [27.0, 0.92], [xm - 2.6, 0.84], [xm - 2.4, 0.66], [xm, 0.66], [xm, 0.3], [xm - 1.2, 0.3]], 0, 0, 0, 'steel'),
    C(0.3, 0.06, xm - 1.0, 0, 0, 'slot'),
    /* gas block with the regulator knob in front and the front sight on top */
    C(1.55, 2.8, 24.7, 0, 0, 'steel', 'x'),
    C(1.3, 3.0, 24.7, -2.5, 0, 'steel', 'x'),
    RB(2.6, 2.6, 1.5, 24.7, -1.25, 0, 'steel', 0.3),
    C(1.0, 1.3, 26.85, -2.5, 0, 'knurl', 'x'),
    C(0.45, 0.5, 27.7, -2.5, 0, 'bare', 'x'),
    P([[23.5, 0.7], [25.9, 0.7], [25.3, 3.2, 0.3], [24.1, 3.2, 0.3]], 0.9, 'steel', { r: 0.1, bv: 0.1 }),
    both((s) => P([[23.6, 3.0], [25.8, 3.0], [25.6, 4.7, 0.4], [23.8, 4.7, 0.4]], 0.25, 'steel', { z: s * 0.75, r: 0.12, bv: 0.07 })),
    C(0.13, 1.3, 24.7, 3.8, 0, 'steel', 'y'),
    /* carry handle on one arm: you also hold it to pull a hot barrel off */
    C(1.62, 1.4, 5.2, 0, 0, 'steel', 'x'),
    RB(1.4, 0.9, 1.6, 5.2, 1.75, 0.3, 'steel', 0.2),
    TB([[5.2, 1.9, 0.5], [5.2, 3.4, 2.2], [5.2, 4.5, 3.5], [6.2, 4.6, 3.6]], 0.3, 'steel', { tension: 0.3 }),
    C(0.72, 6.6, 8.9, 4.6, 3.6, 'poly', 'x'),
    many(5, (i) => C(0.75, 0.16, 6.6 + i * 1.15, 4.6, 3.6, 'slot', 'x')),
    /* heat shield over the hot part of the barrel */
    X(shell(1.78, 1.62, 18, 162), 12.2, 22.4, 'stamped'),
    C(1.62, 0.5, 12.6, 0, 0, 'steel', 'x'), C(1.62, 0.5, 22.0, 0, 0, 'steel', 'x'),
    [40, 90, 140].map((a) => many(3, (i) => flute(13.5 + i * 2.9, 15.7 + i * 2.9, 1.78, a, 0.5))),
    D('5.56  1:7', 8.6, 1.14, 0, 0.26, { side: 't' })
  ], { muzzle: [xm, 0, 0] });
  const lmBolt = () => opt('bg', 'Bolt and piston', 'The moving parts. Gas from each shot pushes the long rod back. The rod pulls the bolt open, and a spring sends it all forward again.', 1180, null, [
    C(0.4, 25.0, 10.9, -2.5, 0, 'bare', 'x'),
    C(0.78, 1.8, 22.3, -2.5, 0, 'steel', 'x'),
    RB(22.4, 2.0, 2.4, -12.8, -2.5, 0, 'bare', 0.3),
    RB(5.0, 1.5, 1.3, -8.4, -1.0, 0, 'bare', 0.2),
    L([[-13.5, 0], [-13.5, 0.85], [-3.4, 0.85], [-3.4, 0.62], [-2.3, 0.62], [-2.3, 0]], 0, 0, 0, 'bare'),
    flute(-11.5, -6.0, 0.85, 60, 0.3),
    /* return spring on its rod */
    SP(-35.2, -24.2, 0.62, 0.1, -2.5, 0, 'bare', 15),
    C(0.24, 11.4, -29.7, -2.5, 0, 'steel', 'x'),
    /* cocking handle on the right, and the flat that shows in the case port */
    CY([-9.5, -1.3, 1.0], [-9.5, -1.22, 3.2], 0.3, 'bare'),
    RB(1.5, 1.2, 1.5, -9.5, -1.22, 3.9, 'poly', 0.35),
    RB(6.4, 1.2, 0.3, -13.5, -3.1, 2.52, 'bare', 0.25),
    C(0.16, 0.05, -12.0, -3.1, 2.68, 'slot', 'z'), C(0.16, 0.05, -15.0, -3.1, 2.68, 'slot', 'z')
  ]);
  /* the belt: rounds side by side, each in a dark steel link. It lies across the tray, bends over the edge and drops into the box. */
  const LM_BELT = [[2.42, -0.55], [2.42, -1.7], [2.42, -2.85], [2.05, -3.85], [0.95, -4.1], [-0.2, -4.1], [-1.35, -4.1], [-2.5, -4.1], [-3.65, -4.1]];
  const lmBelt = () => LM_BELT.map((q) => [k.round('rifle', -15.2, q[0], q[1]), C(0.53, 1.5, -12.9, q[0], q[1], 'black', 'x')]);
  const lmNeck = (m) => [
    RB(7.2, 1.5, 1.7, -12.4, -3.95, -4.1, m, 0.3),
    RB(6.2, 0.1, 1.1, -12.4, -3.19, -4.1, 'slot', 0.3, 'xz'),
    RB(11.0, 0.5, 3.0, -7.2, -4.45, 0.2, 'steel', 0.2, 'xz')
  ];
  const lmBox = () => opt('bx_200', '200-round box', 'A hard box that hangs under the gun. A belt of two hundred rounds is folded inside it and feeds up into the left side.', 3100, null, [
    RB(16.5, 12.9, 7.6, -7.25, -11.75, -1.2, 'toolOlive', 0.9),
    RB(16.9, 0.9, 8.0, -7.25, -5.0, -1.2, 'toolOlive', 0.5, 'xz'),
    lmNeck('toolOlive'),
    both((s) => [-8.6, -11.7, -14.8].map((y) => RB(12.5, 0.7, 0.14, -7.25, y, -1.2 + s * 3.8, 'toolOlive', 0.3))),
    RB(0.3, 2.2, 2.0, 1.05, -6.3, -1.2, 'steel', 0.2),
    C(0.2, 2.4, 1.2, -5.2, -1.2, 'steel', 'z'),
    D('200 RDS  5.56 MM  LINKED', -7.25, -10.15, 2.6, 0.55, { c: 0xd9c14a, a: 0.85 }), D('GB LOT 46-07', -7.25, -13.25, 2.6, 0.4, { c: 0xd9c14a, a: 0.85 }),
    lmBelt()
  ]);
  const LM_POUCH = [[-14.9, -13.9, -5.6, 2.7, 3.0], [-13.4, -15.0, -5.0, 3.3, 3.4], [-7.2, -15.3, -4.9, 3.5, 3.6], [-1.2, -15.0, -5.0, 3.3, 3.4], [0.3, -13.9, -5.6, 2.7, 3.0]];
  const lmPouch = () => opt('bx_100', '100-round soft pouch', 'A cloth bag with a belt of one hundred rounds inside. It is lighter than the box and does not rattle.', 1600, { mob: 5 }, [
    LF(LM_POUCH, 'webbing', { cap: 0.9, z: -1.2 }),
    skin(LM_POUCH, -11.6, -10.0, 0.06, 0.15, 'black', { z: -1.2 }), skin(LM_POUCH, -4.4, -2.8, 0.06, 0.15, 'black', { z: -1.2 }),
    RB(15.6, 0.8, 7.4, -7.3, -4.85, -1.2, 'poly', 0.6, 'xz'),
    lmNeck('poly'),
    D('100 RDS', -7.3, -10.2, 2.3, 0.6, { c: 0xcfc9a8, a: 0.7 }),
    lmBelt()
  ]);
  /* the plate that closes the back of the receiver; every stock is built on it */
  const lmBack = () => [
    RB(1.0, 6.9, 5.0, -36.3, -0.9, 0, 'steel', 0.5, 'yz'),
    both((s) => screw(-36.3, -0.9, s * 2.5, 0.3)),
    RB(1.2, 0.5, 1.6, -36.4, 2.75, 0, 'steel', 0.2)
  ];
  const LM_STK = [[-56.4, -8.8, 2.3, 1.9, 3.6], [-52.0, -8.2, 2.45, 2.0, 3.2], [-45.0, -6.0, 2.5, 2.0, 3.0], [-40.0, -4.5, 2.5, 2.2, 3.4], [-36.7, -4.3, 2.5, 2.4, 4]];
  const lmStocks = [
    opt('st_fixed', 'Fixed stock', 'A solid polymer stock that rests on your shoulder. It is simple and strong.', 640, null, [
      lmBack(),
      LF(LM_STK, 'poly', { cap: [0.3, 0.1] }),
      skin(LM_STK, -51.5, -43.5, 0.05, 1.3, 'ribbed'),
      RB(1.3, 11.1, 3.7, -57.0, -3.25, 0, 'rubber', 0.6),
      many(5, (i) => B(0.08, 0.34, 3.72, -57.66, -6.9 + i * 1.8, 0, 'slot')),
      /* shoulder rest folded flat on top */
      RB(5.0, 0.3, 3.0, -54.2, 2.62, 0, 'steel', 0.3, 'xz'),
      C(0.22, 3.4, -56.6, 2.55, 0, 'steel', 'z')
    ]),
    opt('st_tube', 'Tube stock', 'Two steel tubes and a butt plate. It is lighter than the solid stock but just as long.', 520, { mob: 2, ctl: -1 }, [
      lmBack(),
      C(0.62, 19.0, -46.0, 1.5, 0, 'steel', 'x'),
      CY([-36.6, -3.2, 0], [-55.4, -7.6, 0], 0.62, 'steel'),
      CY([-46.5, 1.5, 0], [-48.5, -6.0, 0], 0.4, 'steel'),
      RB(1.1, 11.6, 3.2, -55.8, -3.2, 0, 'steel', 0.5),
      RB(0.9, 11.6, 3.3, -56.75, -3.2, 0, 'rubber', 0.4),
      RB(6.5, 1.0, 2.2, -45.0, 2.2, 0, 'poly', 0.45, 'yz')
    ]),
    opt('st_slide', 'Sliding stock', 'A small butt on two rods. It pushes in to make the gun shorter for carrying.', 480, { mob: 5, ctl: -3 }, [
      lmBack(),
      both((s) => C(0.42, 16.5, -44.5, 0.3, s * 1.7, 'steel', 'x')),
      both((s) => C(0.6, 2.2, -37.6, 0.3, s * 1.7, 'steel', 'x')),
      P([[-51.2, 2.4, 0.5], [-53.4, 2.4, 0.6], [-53.4, -8.2, 0.8], [-51.8, -8.2, 0.6], [-51.2, -3.0, 0.5]], 4.4, 'poly', { r: 0.3, bv: 0.4, bs: 4 }),
      RB(0.9, 10.4, 3.9, -53.8, -2.9, 0, 'rubber', 0.5),
      RB(1.2, 0.7, 0.3, -52.3, -0.8, 2.25, 'steel', 0.2)
    ])
  ];
  const LM_HG = [[1.0, -4.7, -1.35, 2.25, 3.6], [5.0, -5.0, -1.3, 2.4, 3.4], [13.0, -4.9, -1.32, 2.35, 3.4], [17.8, -4.5, -1.4, 2.1, 3.2]];
  const lmGuards = [
    opt('hg_poly', 'Polymer handguard', 'A cover under the barrel, so your front hand does not touch hot metal.', 240, null, [
      LF(LM_HG, 'poly', { cap: [0.1, 0.5] }),
      skin(LM_HG, 3.0, 16.0, 0.05, 0.6, 'ribbed'),
      both((s) => screw(2.2, -2.9, s * 2.28, 0.26))
    ]),
    opt('hg_rail', 'Railed handguard', 'A metal cover with a rail underneath. The rail can take a grip or other extras.', 330, { ctl: 2, mob: -1 }, [
      X([[-2.2, -1.35], [2.2, -1.35], [2.2, -4.2], [1.3, -5.0], [-1.3, -5.0], [-2.2, -4.2]], 1.0, 18.0, 'alu', { r: 0.2 }),
      R(3.0, 17.0, -5.0, 'alu', { rot: [180, 0, 0] }),
      both((s) => k.slots([4.6, 9.2, 13.8], -2.75, s * 2.2, 3.2)),
      both((s) => [screw(2.0, -2.0, s * 2.2, 0.24), screw(16.9, -2.0, s * 2.2, 0.24)])
    ])
  ];
  GS.ARMORY.add({
    id: 'lmg', code: 'LM-46', label: 'Light machine gun', cls: 'mg', sort: 10,
    spec: '5.56 mm · belt fed · 200 rounds',
    base: { dmg: 54, rng: 62, acc: 46, ctl: 60, mob: 30 },
    slots: ['optic', 'muzzle', 'barrel', 'hguard', 'box', 'stock', 'bipod'],
    strip: ['box', 'optic', 'bipod', 'cover', 'muzzle', 'barrel', 'stock', 'bolt'],
    nodes: [
      { id: 'receiver', name: 'Receiver', options: [lmReceiver()] },
      { id: 'cover', name: 'Top cover', host: 'receiver', out: [[0, 13, 0]], options: [lmCover()] },
      { id: 'optic', name: 'Optic', host: 'cover', at: [-12.5, 4.82, 0], out: [[0, 9, 0]], dflt: 'op_prism', options: [
        none('Iron sights', 'No optic fitted. You aim with the metal sights at the back and on the barrel.'), k.opDot(), k.opHolo(), k.opPrism()
      ] },
      { id: 'barrel', name: 'Barrel', host: 'receiver', out: [[16, 0, 0], [20, 10, 0]], dflt: 'lb_std', options: [
        lmBarrel('lb_std', 'Standard barrel', 'The tube the bullet travels down. It lifts out in seconds, so a hot one can be swapped for a cool one.', 44, 1750, null),
        lmBarrel('lb_short', 'Short barrel', 'A shorter tube. The gun is handier in tight places, but the bullet does not reach as far.', 33, 1450, { mob: 5, rng: -6, dmg: -2 })
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[8, 0, 0]], dflt: 'mz_flash', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'), k.mzFlash(), k.mzSupp(17, 1.9, 'GB QD-556')
      ] },
      { id: 'hguard', name: 'Handguard', host: 'receiver', dflt: 'hg_poly', options: lmGuards },
      { id: 'bolt', name: 'Bolt and piston', host: 'receiver', out: [[-26, 0, 0], [-26, 8.5, 0]], needs: ['stock', 'cover'], options: [lmBolt()] },
      { id: 'box', name: 'Ammunition', host: 'receiver', out: [[0, -14, 0]], dflt: 'bx_200', options: [lmBox(), lmPouch()] },
      { id: 'stock', name: 'Stock', host: 'receiver', out: [[-14, 0, 0]], dflt: 'st_fixed', options: lmStocks },
      { id: 'bipod', name: 'Bipod', host: 'receiver', at: [20.6, -3.45, 0], out: [[0, -10, 0]], dflt: 'ub_bipod', options: [
        none('No bipod', 'Nothing fitted under the gas tube.'), k.ubBipod()
      ] }
    ]
  });

  /* =====================================================================
     MG-60 machine gun
     ===================================================================== */
  const MG_SKIN = [[-45.6, 1.95], [0.4, 1.95], [0.4, -4.3], [-17.9, -4.3], [-21.9, -5.7], [-45.6, -5.7]];
  const mgReceiver = () => opt('rc', 'Receiver', 'The long steel body of the gun, held together with rivets. The barrel, the belt of rounds, the grip and the butt all join on to it.', 4200, null, [
    P([[-46, 2.2], [0.8, 2.2], [0.8, -4.6, 0.4], [-18, -4.6, 0.8], [-22, -6.0, 0.8], [-46, -6.0, 0.4]], 5.6, 'steel', { r: 0.12, bv: 0.2 }),
    /* side plates: the right one is cut out for the gap the links leave by and for the cocking slot */
    P(MG_SKIN, 0.14, 'steel', { z: 2.87, r: 0.3, bv: 0.05, holes: [[[-22, 0.1], [-15, 0.1], [-15, 1.3], [-22, 1.3]], [[-36.5, -2.6], [-16, -2.6], [-16, -1.9], [-36.5, -1.9]]], hr: 0.22 }),
    P(MG_SKIN, 0.14, 'steel', { z: -2.87, r: 0.3, bv: 0.05 }),
    RB(7, 1.2, 0.06, -18.5, 0.7, 2.81, 'slot', 0.22),
    RB(20.5, 0.7, 0.06, -26.25, -2.25, 2.81, 'slot', 0.22),
    /* thick plates riveted on at the front and the back, where the load is highest */
    both((s) => [
      P([[-7.0, 1.75], [0.25, 1.75], [0.25, -4.1], [-7.0, -4.1]], 0.12, 'steel', { z: s * 3.0, r: 0.4, bv: 0.04 }),
      P([[-45.4, 1.75], [-37.2, 1.75], [-37.2, -5.5], [-45.4, -5.5]], 0.12, 'steel', { z: s * 3.0, r: 0.4, bv: 0.04 }),
      rivets([[-6.2, 1.1], [-0.6, 1.1], [-6.2, -3.4], [-0.6, -3.4], [-3.4, -1.15], [-44.6, 1.1], [-38.0, 1.1], [-44.6, -4.8], [-38.0, -4.8], [-41.3, -1.85]], s * 3.06, 0.24),
      rivets([[-34.5, 1.6], [-30, 1.6], [-25.5, 1.6], [-12, 1.6], [-34.5, -5.35], [-30, -5.35], [-25.5, -5.35], [-15.5, -3.95], [-11, -3.95]], s * 2.94, 0.2)
    ]),
    /* the socket the barrel locks into with its lock lever, and the gas tube under the barrel */
    L([[0.5, 1.6], [0.5, 2.4], [2.6, 2.4], [3.0, 2.1], [3.0, 1.6]], 0, 0, 0, 'steel'),
    RB(3.0, 0.7, 0.5, -3.6, 0.45, 3.3, 'steel', 0.25),
    C(0.34, 0.6, -4.8, 0.45, 3.3, 'steel', 'z'),
    C(1.15, 27.3, 14.45, -3.3, 0, 'steel', 'x'),
    /* feed tray under the cover: it reaches out to the left to carry the belt. A lip on the right drops the empty links. */
    RB(24.6, 0.3, 5.4, -17.6, 2.35, 0, 'steel', 0.15, 'xz'),
    RB(8.6, 0.3, 2.6, -20.4, 2.35, -3.9, 'steel', 0.25, 'xz'),
    RB(7.6, 0.1, 1.3, -20.4, 2.51, 1.0, 'slot', 0.3, 'xz'),
    RB(7.2, 0.25, 1.0, -18.5, -0.05, 3.3, 'steel', 0.15, 'xz', [20, 0, 0]),
    both((s) => RB(1.8, 1.6, 0.45, -5.9, 2.8, s * 2.98, 'steel', 0.35)),
    pin(-5.9, 3.05, 6.4, 0.26),
    /* rear sight: a ladder leaf folded down flat with its slider, and the notch plate behind it */
    RB(8.6, 0.45, 3.0, -37.0, 2.4, 0, 'steel', 0.2),
    RB(7.2, 0.3, 1.7, -36.6, 2.8, 0, 'steel', 0.15, 'xz'),
    many(6, (i) => B(0.08, 0.05, 1.3, -33.6 - i * 0.9, 2.96, 0, 'slot')),
    RB(0.9, 0.7, 2.7, -35.0, 2.95, 0, 'steel', 0.15),
    both((s) => C(0.42, 0.5, -35.0, 2.95, s * 1.6, 'knurl', 'z')),
    C(0.3, 3.0, -40.4, 2.85, 0, 'steel', 'z'),
    RB(0.3, 1.3, 1.8, -40.75, 3.4, 0, 'steel', 0.15, 'yz'),
    C(0.18, 0.34, -40.75, 3.75, 0, 'slot', 'x'),
    /* trigger housing, grip, trigger with its guard, and the push-through safety */
    P([[-42.5, -5.9], [-29.5, -5.9], [-29.5, -7.2, 0.5], [-31.0, -8.2, 0.5], [-42.5, -8.2, 0.5]], 3.4, 'steel', { r: 0.15, bv: 0.2 }),
    LF([[-17.5, -45.4, -41.2, 1.35, 3.4], [-16.0, -45.25, -40.8, 1.5, 3], [-13.2, -44.3, -39.8, 1.55, 2.8], [-10.2, -43.2, -38.6, 1.5, 2.8], [-8.0, -42.4, -37.7, 1.4, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    RB(4.6, 0.3, 2.6, -43.3, -17.65, 0, 'poly', 0.5, 'xz'),
    k.trig(-34.4, -8.2, 2.2),
    k.guard(-37.4, -30.2, -8.2, -11.4, 0.35, 1.4, 'steel', 1.0),
    pin(-41.2, -7.0, 3.4, 0.22), pin(-31.2, -6.8, 3.4, 0.22),
    C(0.45, 4.1, -39.3, -7.1, 0, 'steel', 'z'),
    D('S', -39.3, -6.35, 1.7, 0.26), D('F', -39.3, -6.35, -1.7, 0.26, { side: 'l', c: 0xd0473a, a: 0.9 }),
    TB([[-42.6, 0.9, -3.02], [-42.6, 0.9, -3.8], [-42.6, -1.5, -3.8], [-42.6, -1.5, -3.02]], 0.13, 'steel', { tension: 0.15 }),
    D('MG-60', -29, -3.65, 2.94, 0.9), D('STEELWRIGHT  CAL 7.62', -29, -4.5, 2.94, 0.24), D('SN MG 60 1145', -29, -4.92, 2.94, 0.24),
    D('MG-60', -31, -1.4, -2.94, 1.0, { side: 'l' }), D('STEELWRIGHT', -31, -2.5, -2.94, 0.26, { side: 'l' })
  ]);
  const mgCover = () => opt('cv', 'Top cover', 'A long lid on a hinge. You lift it, lay the belt on the tray and shut it. Claws inside pull the belt across as the gun fires.', 700, null, [
    P([[-30.0, 2.6], [-5.2, 2.6], [-5.2, 3.5, 0.4], [-8.5, 4.4, 0.5], [-28.4, 4.4, 0.5], [-30.0, 3.6, 0.4]], 5.4, 'steel', { r: 0.1, bv: 0.25 }),
    R(-27, -9.5, 4.4, 'steel'),
    RB(8.4, 1.25, 0.06, -20.4, 3.2, -2.7, 'slot', 0.25),
    both((s) => [RB(1.6, 0.9, 0.35, -28.7, 3.3, s * 2.78, 'steel', 0.2), k.grooves(-29.1, 3, 0.4, 3.3, 0.7, s * 2.96, 0, 0.12)]),
    both((s) => RB(17.5, 0.22, 0.5, -18.4, 4.42, s * 1.85, 'steel', 0.2, 'xz')),
    RB(12, 0.4, 0.1, -17.5, 3.5, 2.7, 'steel', 0.18),
    D('LIFT TO LOAD', -12, 3.4, -2.7, 0.24, { side: 'l' })
  ]);
  const mgBarrel = (id, name, note, xm, w, stats, heavy) => {
    const xs = xm - 6;
    const r1 = heavy ? 1.2 : 1.0;
    const r0 = heavy ? 1.4 : 1.25;
    return opt(id, name, note, w, stats, [
      L([[-6.5, 0.55], [-6.5, 1.5], [0.6, 1.5], [0.6, 1.9], [3.6, 1.9], [4.2, 1.45], [27.5, r0], [32.0, r0], [32.5, r1 + 0.1], [xm - 3.2, r1], [xm - 3.0, 0.82], [xm, 0.82], [xm, 0.38], [xm - 1.4, 0.38]], 0, 0, 0, 'blued'),
      C(0.38, 0.06, xm - 1.2, 0, 0, 'slot'),
      /* gas block, with the regulator collar in front of it */
      C(1.8, 3.2, 29.8, 0, 0, 'steel', 'x'),
      C(1.55, 3.4, 29.8, -3.3, 0, 'steel', 'x'),
      RB(3.0, 3.3, 1.8, 29.8, -1.65, 0, 'steel', 0.3),
      C(1.25, 2.5, 32.75, -3.3, 0, 'knurl', 'x'),
      C(0.62, 0.8, 34.4, -3.3, 0, 'bare', 'x'),
      /* front sight on a band, between two guard ears */
      C(r1 + 0.32, 1.8, xs, 0, 0, 'steel', 'x'),
      P([[xs - 1.1, 0.9], [xs + 1.1, 0.9], [xs + 0.6, 3.0, 0.3], [xs - 0.6, 3.0, 0.3]], 0.9, 'steel', { r: 0.1, bv: 0.1 }),
      both((s) => P([[xs - 1.0, 2.8], [xs + 1.0, 2.8], [xs + 0.8, 4.4, 0.4], [xs - 0.8, 4.4, 0.4]], 0.25, 'steel', { z: s * 0.72, r: 0.12, bv: 0.07 })),
      C(0.13, 1.3, xs, 3.6, 0, 'steel', 'y'),
      /* carry handle with a wooden grip, on two rods */
      C(1.72, 1.5, 6.0, 0, 0, 'steel', 'x'),
      RB(1.5, 1.0, 1.8, 6.0, 1.9, 0.35, 'steel', 0.2),
      TB([[5.6, 2.1, 0.6], [4.6, 4.0, 2.7], [3.6, 5.0, 3.6]], 0.26, 'steel', { tension: 0.3 }),
      TB([[6.4, 2.1, 0.6], [9.2, 4.0, 2.7], [10.6, 5.0, 3.6]], 0.26, 'steel', { tension: 0.3 }),
      C(0.85, 6.4, 7.1, 5.0, 3.6, 'wood', 'x'),
      C(0.92, 0.35, 3.75, 5.0, 3.6, 'steel', 'x'), C(0.92, 0.35, 10.45, 5.0, 3.6, 'steel', 'x'),
      D('7.62  1:12', 15, heavy ? 1.43 : 1.36, 0, 0.3, { side: 't' })
    ], { muzzle: [xm, 0, 0] });
  };
  const mgCone = () => opt('mz_cone', 'Cone flash hider', 'A steel cone with slots. It breaks up the bright flash of each shot, so the gunner can keep seeing the target.', 160, { ctl: 3 }, [
    L([[0, 0.82], [0, 1.2], [1.2, 1.2], [1.6, 1.05], [5.2, 1.75], [5.6, 1.75], [5.6, 1.52], [1.8, 0.7], [1.2, 0.7]], 0, 0, 0, 'blued'),
    RB(2.6, 0.5, 0.08, 3.4, 0, 1.41, 'slot', 0.2, 'xy', [0, -11, 0]),
    RB(2.6, 0.5, 0.08, 3.4, 0, -1.41, 'slot', 0.2, 'xy', [0, 11, 0]),
    RB(2.6, 0.08, 0.5, 3.4, 1.41, 0, 'slot', 0.2, 'xz', [0, 0, 11]),
    RB(2.6, 0.08, 0.5, 3.4, -1.41, 0, 'slot', 0.2, 'xz', [0, 0, -11]),
    C(0.42, 0.06, 1.5, 0, 0, 'slot'),
    both((s) => B(0.9, 0.5, 0.06, 0.6, 0, s * 1.2, 'slot'))
  ]);
  const mgBolt = () => opt('bg', 'Bolt and piston', 'The heavy moving parts. Gas pushes the piston and its long rod back. The rod opens the bolt, and the spring throws it all forward again.', 1900, null, [
    C(0.5, 43.4, 5.5, -3.3, 0, 'bare', 'x'),
    C(0.95, 2.2, 26.4, -3.3, 0, 'steel', 'x'),
    many(2, (i) => C(0.97, 0.14, 25.9 + i * 0.8, -3.3, 0, 'slot', 'x')),
    RB(24.0, 2.6, 2.8, -28.0, -2.9, 0, 'bare', 0.35),
    RB(8.0, 1.6, 1.5, -18.0, -1.2, 0, 'bare', 0.25),
    L([[-22.0, 0], [-22.0, 1.0], [-9.0, 1.0], [-9.0, 0.75], [-7.6, 0.75], [-7.6, 0]], 0, 0, 0, 'bare'),
    flute(-19.5, -12.0, 1.0, 55, 0.34),
    C(0.5, 0.5, -22.2, 0, 0, 'steel', 'x'),
    /* cocking handle on the right */
    CY([-17.5, -2.4, 1.2], [-17.5, -2.25, 3.5], 0.34, 'bare'),
    C(0.7, 1.9, -17.5, -2.25, 4.3, 'knurl', 'z'),
    C(0.76, 0.22, -17.5, -2.25, 5.3, 'steel', 'z')
  ]);
  const mgSpring = () => opt('sp', 'Return spring', 'A long spring on a rod. The moving parts squash it as they fly back, and it pushes them forward again.', 300, null, [
    SP(-45.0, -27.0, 0.55, 0.11, -2.9, 0, 'bare', 22),
    C(0.25, 18.6, -36.1, -2.9, 0, 'steel', 'x'),
    C(1.25, 1.0, -45.4, -2.9, 0, 'steel', 'x'),
    C(1.0, 0.6, -44.6, -2.9, 0, 'rubber', 'x')
  ]);
  /* the belt: big rounds side by side in dark steel links. Three lie on the tray, one bends over the edge, the rest hang down. */
  const MG_TRAY = [[3.1, -0.7], [3.1, -2.2], [3.1, -3.7], [2.9, -5.15]];
  const MG_HANG = [[1.75, -6.05], [0.3, -6.4], [-1.2, -6.5], [-2.7, -6.45], [-4.2, -6.35], [-5.7, -6.2], [-7.2, -6.05], [-8.7, -5.85], [-10.2, -5.65], [-11.7, -5.45], [-13.2, -5.2], [-14.7, -4.9]];
  const mgRounds = (list) => list.map((q) => [k.round('full', -24, q[0], q[1]), C(0.66, 1.9, -21.0, q[0], q[1], 'black', 'x')]);
  const mgBelts = [
    opt('bl_loose', 'Loose belt', 'A belt of rounds joined by steel links, hanging free from the left side. It is quick to load, but it swings about.', 1450, null, [
      mgRounds(MG_TRAY), mgRounds(MG_HANG)
    ]),
    opt('bl_box', '100-round box', 'A box that clips on the left side and holds a belt of one hundred rounds. Nothing swings or drags on the ground.', 3300, { mob: -4, ctl: 2 }, [
      RB(14.5, 9.6, 6.4, -20.4, -3.6, -6.3, 'toolOlive', 0.7),
      RB(14.9, 0.8, 6.8, -20.4, 1.3, -6.3, 'toolOlive', 0.4, 'xz'),
      RB(8.6, 0.1, 1.5, -20.4, 1.71, -5.75, 'slot', 0.3, 'xz'),
      RB(10, 1.2, 0.5, -20.4, -1.5, -3.05, 'steel', 0.2),
      [-1.2, -3.6, -6.0].map((y) => RB(11, 0.6, 0.14, -20.4, y, -9.5, 'toolOlive', 0.3)),
      RB(0.3, 2.0, 1.8, -13.1, -0.2, -6.3, 'steel', 0.2),
      D('100 RDS  7.62 MM  LINKED', -20.4, -2.4, -9.5, 0.5, { side: 'l', c: 0xd9c14a, a: 0.85 }), D('GB LOT 60-11', -20.4, -4.8, -9.5, 0.4, { side: 'l', c: 0xd9c14a, a: 0.85 }),
      mgRounds(MG_TRAY), mgRounds([[2.0, -6.0]])
    ]),
    none('No belt', 'No rounds loaded. The feed tray is empty.')
  ];
  /* the steel socket every butt fits into */
  const mgSocket = () => [
    RB(2.6, 8.4, 5.7, -47.2, -1.9, 0, 'steel', 0.5, 'yz'),
    both((s) => screw(-47.2, -1.9, s * 2.85, 0.3)),
    RB(1.4, 0.5, 1.8, -47.2, 2.5, 0, 'steel', 0.2)
  ];
  const MG_WOOD = [[-70.0, -9.0, 1.6, 2.0, 3.4], [-64.0, -8.2, 2.0, 2.2, 3.0], [-56.0, -6.8, 2.2, 2.3, 2.8], [-50.0, -6.1, 2.2, 2.5, 3.2], [-48.3, -6.0, 2.2, 2.6, 3.6]];
  const MG_POLY = [[-69.4, -8.6, 2.2, 1.9, 3.8], [-63.0, -7.6, 2.3, 2.0, 3.6], [-56.0, -4.6, 2.3, 2.0, 3.2], [-51.0, -4.3, 2.3, 2.2, 3.2], [-48.3, -5.9, 2.2, 2.6, 3.8]];
  const mgStocks = [
    opt('st_wood', 'Wooden butt', 'A solid walnut butt. It is heavy, which helps to hold the gun down while it fires.', 900, null, [
      mgSocket(),
      LF(MG_WOOD, 'wood', { cap: [0.25, 0.1] }),
      RB(0.7, 10.7, 4.1, -70.3, -3.7, 0, 'steel', 0.6),
      /* shoulder rest folded flat on top: it swings up over your shoulder */
      RB(6.0, 0.3, 3.0, -67.3, 1.97, 0, 'steel', 0.3, 'xz', [0, 0, 3.8]),
      C(0.24, 3.4, -70.2, 1.78, 0, 'steel', 'z'),
      prStud(-63, -8.0)
    ]),
    opt('st_poly', 'Polymer butt', 'A lighter butt made of tough plastic. It has a hook underneath for your other hand and a rubber pad.', 760, { mob: 2 }, [
      mgSocket(),
      LF(MG_POLY, 'poly', { cap: [0.3, 0.1] }),
      skin(MG_POLY, -61.5, -52.0, 0.05, 0.9, 'ribbed'),
      RB(1.3, 10.9, 3.7, -70.0, -3.2, 0, 'rubber', 0.6),
      many(5, (i) => B(0.08, 0.34, 3.72, -70.66, -6.8 + i * 1.8, 0, 'slot')),
      prStud(-64, -7.7)
    ]),
    opt('st_cap', 'Short end cap', 'A short steel cap in place of the butt. The gun is much shorter, but you cannot rest it on your shoulder.', 380, { mob: 8, ctl: -10, acc: -4 }, [
      mgSocket(),
      L([[-52.6, 0], [-52.6, 1.9], [-52.1, 2.3], [-48.4, 2.3], [-48.4, 0]], 0, -1.9, 0, 'steel'),
      C(2.0, 0.8, -52.95, -1.9, 0, 'rubber', 'x'),
      many(3, (i) => C(2.34, 0.2, -49.4 - i * 1.0, -1.9, 0, 'slot', 'x'))
    ])
  ];
  const mgBipod = () => opt('bp_steel', 'Steel bipod', 'Two pressed-steel legs clamped round the gas tube. They fold back under the barrel when you carry the gun.', 700, { acc: 7, ctl: 8, mob: -4 }, [
    C(1.36, 2.6, 0, 1.15, 0, 'steel', 'x'),
    RB(3.2, 1.3, 3.4, 0, -0.45, 0, 'steel', 0.3),
    C(0.36, 4.2, 0, -0.7, 0, 'bare', 'z'),
    legs(15.0, 8.6, 1.6, 0.52, 'steel'),
    both((s) => RB(2.6, 0.4, 3.2, 1.8, -14.75, s * 8.7, 'steel', 0.3, 'xz'))
  ]);
  GS.ARMORY.add({
    id: 'gpmg', code: 'MG-60', label: 'Machine gun', cls: 'mg', sort: 20,
    spec: '7.62 mm · belt fed · 100 rounds',
    base: { dmg: 74, rng: 74, acc: 50, ctl: 48, mob: 16 },
    slots: ['optic', 'muzzle', 'barrel', 'belt', 'stock', 'bipod'],
    strip: ['belt', 'optic', 'bipod', 'cover', 'muzzle', 'barrel', 'stock', 'spring', 'bolt'],
    nodes: [
      { id: 'receiver', name: 'Receiver', options: [mgReceiver()] },
      { id: 'cover', name: 'Top cover', host: 'receiver', out: [[0, 13, 0]], options: [mgCover()] },
      { id: 'optic', name: 'Optic', host: 'cover', at: [-17.5, 5.32, 0], out: [[0, 9, 0]], dflt: 'none', options: [
        none('Iron sights', 'No optic fitted. You aim with the ladder sight at the back and the post on the barrel.'), k.opDot(), k.opPrism()
      ] },
      { id: 'barrel', name: 'Barrel', host: 'receiver', out: [[16, 0, 0], [22, 11, 0]], dflt: 'gb_std', options: [
        mgBarrel('gb_std', 'Standard barrel', 'A thick tube that can take long bursts. It twists out in seconds, so a hot barrel can be swapped for a cool one.', 49.5, 2900, null, false),
        mgBarrel('gb_heavy', 'Long heavy barrel', 'A longer, thicker tube. It reaches further and takes longer to get hot, but it is a lot to carry.', 56.5, 3500, { rng: 6, acc: 3, dmg: 3, mob: -6 }, true),
        mgBarrel('gb_short', 'Short barrel', 'A shorter tube. The gun is easier to carry and to swing round, but it does not reach as far.', 41, 2500, { mob: 6, rng: -7, dmg: -3 }, false)
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[9, 0, 0]], dflt: 'mz_cone', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'), mgCone(), k.mzBrake(1.05)
      ] },
      { id: 'spring', name: 'Return spring', host: 'receiver', out: [[-24, 0, 0], [-30, 14, 0]], needs: ['stock'], options: [mgSpring()] },
      { id: 'bolt', name: 'Bolt and piston', host: 'receiver', out: [[-30, 0, 0], [-30, 9, 0]], needs: ['stock', 'cover', 'spring'], options: [mgBolt()] },
      { id: 'belt', name: 'Ammunition', host: 'receiver', out: [[0, 3, -8], [0, -20, -8]], dflt: 'bl_loose', options: mgBelts },
      { id: 'stock', name: 'Butt', host: 'receiver', out: [[-14, 0, 0]], dflt: 'st_wood', options: mgStocks },
      { id: 'bipod', name: 'Bipod', host: 'receiver', at: [24.5, -4.45, 0], out: [[0, -10, 0]], dflt: 'bp_steel', options: [
        none('No bipod', 'Nothing fitted on the gas tube.'), mgBipod()
      ] }
    ]
  });
})();
