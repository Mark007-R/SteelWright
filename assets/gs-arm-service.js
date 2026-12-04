/* Gunsmith Bench · service rifles.
   One kit builds three long-stroke piston rifles on a pressed-steel receiver: KR-7 service rifle, KR-7U short rifle
   and KR-7L support rifle. The BR-7 battle rifle further down is its own design.
   The barrel line is y = 0 and x = 0 is the front face of the receiver. */
(function () {
  'use strict';
  const GS = window.GS;
  const k = GS.kit;
  const B = k.B;
  const RB = k.RB;
  const C = k.C;
  const P = k.P;
  const L = k.L;
  const X = k.X;
  const R = k.R;
  const CY = k.CY;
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

  /* ---------- small helpers ---------- */
  /* a domed rivet head on a side face */
  const rivet = (x, y, z, r, m) => {
    const q = r || 0.28;
    return z > 0 ? C(q, 0.14, x, y, z + 0.05, m || 'stamped', 'z', q * 0.6) : C(q * 0.6, 0.14, x, y, z - 0.05, m || 'stamped', 'z', q);
  };
  /* points along a curve that bends forward as it goes down (magazines) */
  const arc = (c, rad, a0, a1, n, soft) => many(n + 1, (i) => {
    const a = (a0 + (a1 - a0) * i / n) * RAD;
    return [c[0] - rad * Math.cos(a), c[1] - rad * Math.sin(a), soft == null ? 3 : soft];
  });
  const band = (c, r0, r1, a0, a1) => arc(c, r0, a0, a1, Math.ceil(Math.abs(a1 - a0) / 9)).concat(arc(c, r1, a1, a0, Math.ceil(Math.abs(a1 - a0) / 9)));
  const corners = (pts, r) => { pts[0][2] = r; pts[pts.length - 1][2] = r; return pts; };
  /* an optic from the shared kit sitting on its own mount (mount shapes hang below the optic's origin) */
  const mounted = (o, mount, extra, name) => opt(o.id, name || o.name, o.note, o.w + extra, o.stats, [mount, o.shapes]);
  /* a fixed front grip hanging from (x, y) */
  const vgrip = (x, y) => [
    RB(4.4, 0.9, 2.6, x, y - 0.45, 0, 'black', 0.25),
    both((s) => screw(x + 1.4, y - 0.45, s * 1.3, 0.22)),
    LF([[y - 9.6, x - 1.75, x + 1.75, 1.55, 3], [y - 8.6, x - 1.55, x + 1.6, 1.45, 2.4], [y - 6.0, x - 1.4, x + 1.35, 1.3, 2.2], [y - 3.0, x - 1.5, x + 1.45, 1.38, 2.2], [y - 1.6, x - 1.9, x + 1.8, 1.5, 2.6], [y - 0.85, x - 1.9, x + 1.8, 1.5, 3]], 'grip', { axis: 'y', cap: [0.5, 0.15] })
  ];

  /* =====================================================================
     the piston-rifle kit
     ===================================================================== */
  /* where things sit along the barrel for each barrel length */
  const layout = (v) => (v.short
    ? { hg: 12.0, g0: 0.3, gb: 12.9, pe: 14.3, xm: 17.4 }
    : { hg: 19.3, g0: 6.5, gb: 20.6, pe: 22.5, xm: v.xm, fs: v.xm - 4.4 });

  const RCV = [[-26, 1.1, 0.15], [0, 1.1, 0.1], [0, -3.2, 0.3], [-0.9, -3.6, 0.3], [-24.3, -3.6, 0.6], [-26, -2.2, 0.3]];
  const DIMPLE = [[-7.5, -0.95], [-3.7, -0.95], [-3.7, -2.55], [-7.5, -2.55]];

  const gripShapes = (m) => {
    const wood = m === 'wood';
    return [
      RB(4.5, 0.26, 2.3, -19.6, -3.72, 0, 'stamped', 0.3, 'xz'),
      wood
        ? LF([[-13.7, -24.7, -21.1, 1.2, 3.8], [-12.6, -24.6, -20.7, 1.4, 3], [-9.6, -23.7, -19.7, 1.45, 2.8], [-6.6, -22.7, -18.7, 1.4, 2.8], [-3.85, -21.7, -17.6, 1.3, 3.6]], m, { axis: 'y', cap: [0.3, 0.1] })
        : LF([[-14.2, -25.2, -21.0, 1.35, 3.6], [-13.0, -25.0, -20.6, 1.5, 3], [-10.0, -23.9, -19.5, 1.5, 2.6], [-6.8, -22.8, -18.6, 1.45, 2.6], [-3.85, -21.8, -17.5, 1.32, 3.6]], m, { axis: 'y', cap: [0.4, 0.1] }),
      C(0.34, 0.2, wood ? -22.9 : -23.1, wood ? -13.78 : -14.28, 0, 'steel', 'y')
    ];
  };

  const receiver = (v) => {
    const g = layout(v);
    const r0 = v.heavy ? 1.0 : 0.87;
    const r1 = v.heavy ? 0.92 : 0.78;
    const std = !v.short;
    return opt('rc', 'Receiver and barrel', 'The pressed-steel body of the rifle, with the barrel fixed in the front. The trigger parts sit inside it and every other part hangs on it.', v.heavy ? 2500 : (v.short ? 1250 : 1500), null, [
      /* pressed-steel shell: a core between two side skins, so the magazine dimple is a real dent */
      P(RCV, 2.62, 'stamped', { r: 0.1, bv: 0.05 }),
      both((s) => P(RCV, 0.3, 'stamped', { z: s * 1.45, r: 0.1, bv: 0.07, holes: [DIMPLE], hr: 0.55 })),
      RB(21.5, 0.08, 2.3, -13.8, 1.1, 0, 'slot', 0.3, 'xz'),
      both((s) => [[-1.0, 0.3], [-3.4, 0.3], [-25.0, 0.2], [-25.0, -1.4]].map((q) => rivet(q[0], q[1], s * 1.6))),
      both((s) => [rivet(-2.2, -2.0, s * 1.6, 0.34), rivet(-12.8, -0.7, s * 1.6, 0.34)]),
      pin(-13.6, -2.2, 3.2, 0.22), pin(-11.4, -1.7, 3.2, 0.22), pin(-15.4, -1.0, 3.2, 0.2),
      /* safety lever: a long pressed arm on the right side */
      C(0.5, 0.24, -17.4, -1.0, 1.72, 'steel', 'z'),
      P([[-18.1, -0.45, 0.4], [-9.6, 0.5, 0.15], [-8.0, 0.5, 0.15], [-8.0, -0.35, 0.15], [-9.6, -0.35, 0.3], [-18.1, -1.6, 0.4]], 0.12, 'stamped', { z: 1.74, r: 0.2, bv: 0.04 }),
      RB(1.3, 0.5, 0.75, -8.7, -0.05, 2.1, 'stamped', 0.15),
      D('A', -9.0, -1.2, 1.6, 0.36), D('1', -9.0, -2.0, 1.6, 0.36),
      [-1.2, -2.0].map((y) => B(0.5, 0.16, 0.06, -8.05, y, 1.6, 'slot')),
      /* trigger, guard and magazine catch */
      k.trig(-13.2, -3.6, 2.6),
      k.guard(-17.2, -9.5, -3.6, -7.3, 0.3, 1.9, 'stamped', 0.9),
      P([[-9.5, -3.6], [-8.9, -3.6], [-8.75, -5.2], [-9.6, -6.9, 0.3], [-10.2, -6.6, 0.3], [-9.6, -5.2]], 1.3, 'steel', { r: 0.12, bv: 0.08 }),
      both((s) => rivet(-9.9, -3.3, s * 1.6, 0.2)),
      /* markings */
      D(v.code, -21.7, -0.25, 1.6, 0.55), D('CAL 7.62', -21.7, -0.98, 1.6, 0.24), D('SN KB 517 204', -21.7, -1.4, 1.6, 0.24),
      D('STEELWRIGHT', -20.6, -0.5, -1.6, 0.26, { side: 'l' }), D(v.code, -20.6, -1.25, -1.6, 0.5, { side: 'l' }),
      /* barrel */
      L([[-3.9, 0.45], [-3.9, 1.3], [-0.1, 1.3], [0.1, 1.18], [std ? 6.6 : 1.0, 1.18], [std ? 6.9 : 1.3, r0], [g.gb + 5.2, r0], [g.gb + 5.5, r1], [g.xm - 1.2, r1 - 0.02], [g.xm - 1.2, 0.98], [g.xm - 0.1, 0.98], [g.xm, 0.9], [g.xm, 0.39], [g.xm - 1.4, 0.39]], 0, 0, 0, 'blued'),
      many(5, (i) => B(0.07, 0.3, 0.06, g.xm - 1.0 + i * 0.2, 0, 0.98, 'slot')),
      /* handguard clip with its lever, and the sling loop on the left */
      RB(1.0, 3.6, 3.3, g.hg + 0.5, -0.75, 0, 'blued', 0.7, 'yz'),
      RB(0.3, 1.5, 0.3, g.hg + 0.5, 0.1, 1.75, 'steel', 0.12),
      TB([[g.hg + 0.5, -0.4, -1.65], [g.hg + 0.5, -0.2, -2.6], [g.hg + 0.5, -2.0, -2.7], [g.hg + 0.5, -2.2, -1.65]], 0.14, 'steel'),
      std ? [
        /* rear sight base with its leaf, slider and notch */
        P([[-0.4, 0.3], [6.4, 0.3], [6.4, 3.0, 0.3], [-0.4, 3.0, 0.3]], 2.4, 'blued', { r: 0.15, bv: 0.12 }),
        both((s) => P([[0.2, 3.0], [6.2, 3.0], [6.2, 3.2, 0.1], [0.2, 3.5, 0.2]], 0.3, 'blued', { z: s * 0.95, r: 0.1, bv: 0.06 })),
        RB(6.8, 0.26, 1.3, 3.6, 3.3, 0, 'steel', 0.1),
        RB(0.8, 0.5, 2.3, 4.4, 3.35, 0, 'steel', 0.12),
        RB(0.22, 0.7, 1.3, 6.95, 3.55, 0, 'steel', 0.08),
        B(0.24, 0.26, 0.24, 6.95, 3.79, 0, 'slot'),
        pin(0.5, 3.3, 2.1, 0.16),
        RB(1.7, 0.4, 0.3, 4.9, 1.7, 1.3, 'steel', 0.15, 'xy', [0, 0, -18]), pin(5.7, 1.45, 2.4, 0.22),
        many(4, (i) => D(String(i * 2 + 2), 1.4 + i * 0.75, 3.43, 0.36, 0.2, { side: 't', a: 0.8 })),
        /* gas block: a ring on the barrel with the gas chamber above it */
        P([[g.gb, -1.05], [g.gb + 5.0, -1.05], [g.gb + 5.0, 1.0, 0.3], [g.gb + 3.4, 1.35, 0.3], [g.gb + 2.3, 3.1, 0.3], [g.gb - 0.2, 3.1, 0.2], [g.gb - 0.2, 1.4, 0.2], [g.gb, 1.0]], 2.0, 'blued', { r: 0.15, bv: 0.14 }),
        C(0.86, 2.6, g.gb + 1.05, 2.25, 0, 'blued', 'x'),
        pin(g.gb + 1.6, -0.72, 2.0, 0.17), pin(g.gb + 3.6, -0.72, 2.0, 0.17),
        RB(1.0, 0.9, 0.9, g.gb + 4.3, -1.45, 0, 'blued', 0.2),
        /* front sight: a post between two guard ears */
        P([[g.fs, -1.05], [g.fs + 3.2, -1.05], [g.fs + 3.2, 1.0], [g.fs + 2.6, 1.3], [g.fs + 2.7, 2.3], [g.fs + 1.1, 2.3], [g.fs + 0.8, 1.3], [g.fs, 1.0]], 1.9, 'blued', { r: 0.2, bv: 0.12 }),
        both((s) => P([[g.fs + 1.0, 2.2], [g.fs + 2.7, 2.2], [g.fs + 2.8, 3.9, 0.5], [g.fs + 1.3, 4.1, 0.5]], 0.3, 'blued', { z: s * 0.8, r: 0.15, bv: 0.08 })),
        C(0.13, 1.6, g.fs + 1.9, 3.05, 0, 'bare', 'y'),
        RB(1.2, 0.9, 0.9, g.fs + 1.6, -1.45, 0, 'blued', 0.2),
        pin(g.fs + 0.8, -0.72, 1.9, 0.15), pin(g.fs + 2.5, -0.72, 1.9, 0.15),
        /* cleaning rod under the barrel */
        C(0.26, g.xm - g.hg - 0.9, (g.xm + g.hg + 0.9) / 2, -1.55, 0, 'steel', 'x'),
        C(0.36, 0.8, g.xm - 0.2, -1.55, 0, 'steel', 'x'),
        B(0.3, 0.1, 0.74, g.xm + 0.08, -1.55, 0, 'slot')
      ] : [
        /* short gas system: the cover hinge sits where the sight base was, and gas block and front sight are one piece */
        RB(1.2, 2.4, 2.6, 0.2, 2.25, 0, 'blued', 0.3),
        pin(0.2, 2.6, 2.6, 0.2),
        P([[g.gb, -1.05], [g.gb + 3.6, -1.05], [g.gb + 3.6, 1.0, 0.3], [g.gb + 3.5, 2.7, 0.3], [g.gb + 2.0, 2.9, 0.3], [g.gb + 1.9, 3.1, 0.2], [g.gb - 0.2, 3.1, 0.2], [g.gb - 0.2, 1.4, 0.2], [g.gb, 1.0]], 2.0, 'blued', { r: 0.15, bv: 0.14 }),
        C(0.86, 1.9, g.gb + 0.75, 2.25, 0, 'blued', 'x'),
        both((s) => P([[g.gb + 1.9, 2.7], [g.gb + 3.5, 2.7], [g.gb + 3.6, 4.5, 0.5], [g.gb + 2.2, 4.7, 0.5]], 0.3, 'blued', { z: s * 0.8, r: 0.15, bv: 0.08 })),
        C(0.13, 1.7, g.gb + 2.8, 3.6, 0, 'bare', 'y'),
        pin(g.gb + 1.0, -0.72, 2.0, 0.17), pin(g.gb + 2.7, -0.72, 2.0, 0.17)
      ],
      v.grip ? gripShapes(v.grip) : null
    ]);
  };

  /* ---------- top cover ---------- */
  const FS = [[-1.6, 1.1, 0.05], [1.6, 1.1, 0.05], [1.6, 2.7, 0.5], [1.05, 3.55, 0.5], [-1.05, 3.55, 0.5], [-1.6, 2.7, 0.5]];
  const FSB = [[-1.67, 1.1, 0.05], [1.67, 1.1, 0.05], [1.67, 2.72, 0.5], [1.09, 3.62, 0.5], [-1.09, 3.62, 0.5], [-1.67, 2.72, 0.5]];
  /* the same arch with the lower right wall cut away for the ejection port (section x runs to the gun's left) */
  const PS = [[1.6, 1.1, 0.05], [1.6, 2.7, 0.5], [1.05, 3.55, 0.5], [-1.05, 3.55, 0.5], [-1.6, 2.7, 0.5], [-1.6, 2.35, 0.05], [-0.9, 2.35, 0.1], [-0.9, 1.1, 0.05]];
  const cover = (v) => opt('cv', 'Top cover', 'A thin pressed-steel lid over the moving parts. It keeps dirt out and lifts off when you press the button at the back.', 150, null, [
    X(FS, -25.4, -13.0, 'stamped', { r: 0.3 }),
    X(PS, -13.0, -4.6, 'stamped', { r: 0.3 }),
    X(FS, -4.6, -0.4, 'stamped', { r: 0.3 }),
    [-23.6, -20.6, -17.6, -14.6, -2.9].map((x) => X(FSB, x, x + 0.5, 'stamped', { r: 0.3 })),
    B(0.06, 0.9, 1.0, -25.4, 2.2, 0, 'slot'),
    v.short ? [
      /* flip-over rear sight on the back of the cover */
      RB(2.4, 0.5, 2.2, -22.4, 3.75, 0, 'blued', 0.15),
      both((s) => P([[-23.4, 3.9], [-21.4, 3.9], [-21.6, 4.9, 0.3], [-23.2, 4.9, 0.3]], 0.3, 'blued', { z: s * 0.85, r: 0.1, bv: 0.08 })),
      RB(0.3, 0.9, 1.3, -22.4, 4.3, 0, 'steel', 0.1),
      B(0.32, 0.3, 0.26, -22.4, 4.62, 0, 'slot'),
      pin(-22.4, 4.05, 2.0, 0.14)
    ] : null
  ]);

  /* ---------- the moving parts ---------- */
  const spring = () => opt('rs', 'Recoil spring', 'A long spring on a steel guide. It pushes the bolt carrier forward again after every shot. Its back end is the button that holds the cover on.', 90, null, [
    RB(1.4, 1.7, 2.2, -24.7, 2.15, 0, 'steel', 0.25),
    RB(0.7, 0.86, 0.96, -25.35, 2.2, 0, 'steel', 0.2),
    C(0.17, 18.4, -15.2, 2.25, 0, 'steel', 'x'),
    SP(-24.0, -6.4, 0.5, 0.07, 2.25, 0, 'bare', 34),
    C(0.34, 0.3, -6.1, 2.25, 0, 'steel', 'x')
  ]);
  const carrier = (v) => {
    const pe = layout(v).pe;
    return opt('bc', 'Bolt carrier and piston', 'The heavy sliding block with a long piston rod fixed to its front. Gas from the barrel pushes the piston back, and the carrier works the bolt.', v.short ? 400 : 480, null, [
      X([[-1.25, 1.0, 0.05], [1.25, 1.0, 0.05], [1.25, 2.55], [0.8, 3.15], [-0.8, 3.15], [-1.25, 2.55]], -16.5, -5.0, 'bare', { r: 0.15 }),
      RB(3.0, 0.3, 0.06, -14.6, 2.0, 1.25, 'slot', 0.12),
      L([[-5.0, 0], [-5.0, 0.6], [pe - 2.4, 0.6], [pe - 2.2, 0.69], [pe - 1.7, 0.69], [pe - 1.6, 0.6], [pe - 1.3, 0.6], [pe - 1.2, 0.69], [pe - 0.7, 0.69], [pe - 0.6, 0.6], [pe - 0.4, 0.6], [pe - 0.3, 0.69], [pe, 0.69], [pe, 0]], 0, 2.25, 0, 'bare'),
      /* charging handle */
      RB(1.7, 0.9, 0.5, -6.7, 1.75, 1.35, 'bare', 0.2),
      CY([-6.7, 1.75, 1.3], [-6.2, 1.75, 4.1], 0.52, 'bare', 0.44),
      C(0.56, 0.3, -6.2, 1.75, 3.95, 'bare', 'z'),
      /* the lug underneath that turns the bolt */
      RB(5.5, 0.6, 1.4, -8.4, 0.85, 0, 'bare', 0.12)
    ]);
  };
  const bolt = () => opt('bt', 'Bolt', 'A small steel piece with two lugs at the front. It turns to lock the round in the barrel, and its claw pulls the empty case out.', 80, null, [
    L([[-10.0, 0], [-10.0, 0.72], [-5.6, 0.72], [-5.4, 0.86], [-3.8, 0.86], [-3.6, 0.7], [-3.6, 0]], 0, 0, 0, 'bare'),
    B(1.4, 0.72, 2.5, -4.6, 0, 0, 'bare'),
    C(0.36, 0.8, -7.2, 0.95, 0, 'bare', 'y'),
    RB(1.5, 0.34, 0.3, -4.3, 0.2, 0.86, 'steel', 0.1),
    C(0.2, 0.9, -10.3, 0, 0, 'steel', 'x'),
    C(0.32, 0.06, -3.6, 0, 0, 'slot', 'x')
  ]);

  /* ---------- gas tube with the upper handguard ---------- */
  const gasTube = (v, id, name, note, m, w, stats) => {
    const g = layout(v);
    const g1 = g.gb - 0.3;
    const u0 = g.g0 + 1.3;
    const u1 = g1 - 1.4;
    const wood = m !== 'poly';
    const xs = [];
    for (let x = u0 + 1.9; x + 1.4 < u1; x += 3.2) xs.push(x);
    return opt(id, name, note, w, stats, [
      L([[g.g0, 0.5], [g.g0, 0.82], [g.g0 + 0.9, 0.82], [g.g0 + 1.1, 0.72], [g1 - 1.1, 0.72], [g1 - 0.9, 0.82], [g1, 0.82], [g1, 0.5], [g.g0 + 0.02, 0.5]], 0, 2.25, 0, 'blued'),
      L([[u0 - 0.35, 0.8], [u0 - 0.35, 1.5], [u0 - 0.1, 1.5], [u0 - 0.1, 0.8]], 0, 2.25, 0, 'blued'),
      L([[u1 + 0.1, 0.8], [u1 + 0.1, 1.5], [u1 + 0.35, 1.5], [u1 + 0.35, 0.8]], 0, 2.25, 0, 'blued'),
      wood
        ? LF([[u0, 0.55, 3.35, 1.7, 3.4], [u0 + 2.2, 0.5, 3.55, 1.9, 3], [u1 - 2.6, 0.5, 3.55, 1.95, 3], [u1, 0.55, 3.35, 1.7, 3.4]], m, { cap: 0.25 })
        : [
          X([[-1.78, 0.6, 0.1], [1.78, 0.6, 0.1], [1.78, 2.3], [1.2, 2.85], [-1.2, 2.85], [-1.78, 2.3]], u0, u1, 'poly', { r: 0.25 }),
          both((s) => k.slots(xs, 1.5, s * 1.78, 2.2)),
          R(u0 + 0.3, u1 - 0.3, 2.85, 'poly')
        ]
    ]);
  };

  /* ---------- lower handguards ---------- */
  const handguard = (v, id, name, note, m, w, stats, extra) => {
    const n = layout(v).hg;
    const xs = [];
    for (let x = 2.6; x + 1.7 < n; x += 3.6) xs.push(x);
    const wood = m !== 'poly';
    return opt(id, name, note, w, stats, [
      wood
        ? LF([[0.3, -2.7, 0.9, 1.9, 3.8], [0.3 + 0.14 * n, -2.9, 0.95, 2.05, 3.2], [0.42 * n, -3.1, 1.0, 2.3, 3], [0.68 * n, -3.05, 1.0, 2.3, 3], [0.88 * n, -2.8, 0.95, 2.05, 3.2], [n, -2.6, 0.9, 1.9, 3.8]], m, { cap: 0.25 })
        : [
          X([[-2.0, 0.95, 0.1], [2.0, 0.95, 0.1], [2.0, -1.7], [1.35, -2.75], [-1.35, -2.75], [-2.0, -1.7]], 0.3, n, 'poly', { r: 0.3 }),
          both((s) => k.slots(xs, -0.4, s * 2.0, 2.6)),
          both((s) => k.slots(xs.map((x) => x + 1.8).filter((x) => x + 1.7 < n), -2.225, s * 1.675, 2.6, 'xy', [s * 58.2, 0, 0])),
          R(1.6, n - 1.2, -2.75, 'poly', { rot: [180, 0, 0] }),
          both((s) => screw(1.0, 0.2, s * 2.0, 0.22))
        ],
      extra || null
    ]);
  };

  /* ---------- stocks ---------- */
  const tang = () => [
    P([[-25.9, 1.1], [-30.4, 0.85, 0.2], [-30.4, 0.55, 0.1], [-25.9, 0.7]], 1.5, 'stamped', { r: 0.05, bv: 0.08 }),
    k.screwTop(-29.2, 0.84, 0, 0.3)
  ];
  const buttPlate = (y0, y1) => [
    RB(0.3, y1 - y0 + 0.2, 3.3, -49.95, (y0 + y1) / 2, 0, 'stamped', 0.5, 'yz'),
    C(0.3, 0.1, -50.12, y1 - 1.6, 0, 'steel', 'x'), C(0.3, 0.1, -50.12, y0 + 1.6, 0, 'steel', 'x'),
    C(0.85, 0.06, -50.11, (y0 + y1) / 2, 0, 'steel', 'x'),
    B(0.06, 0.12, 1.2, -50.15, (y0 + y1) / 2, 0, 'slot')
  ];
  const swivel = (x, y, z) => [
    RB(2.2, 3.0, 0.14, x, y, z, 'stamped', 0.3),
    TB([[x, y + 1.0, z], [x, y + 1.3, z - 0.9], [x, y - 1.3, z - 0.9], [x, y - 1.0, z]], 0.15, 'steel')
  ];
  const ST = {
    st_wood: opt('st_wood', 'Wooden stock', 'The part that rests on your shoulder. Plain hardwood with a steel plate on the end and a small trap for the cleaning kit.', 480, null, [
      tang(),
      LF([[-49.8, -11.6, -0.9, 1.6, 4.5], [-46, -10.6, -0.7, 1.75, 4], [-38, -8.0, -0.1, 1.8, 3.4], [-30, -5.2, 0.6, 1.7, 3.2], [-26.1, -3.5, 1.0, 1.55, 3.8]], 'wood', { cap: [0.25, 0.1] }),
      buttPlate(-11.6, -0.9),
      swivel(-41.5, -6.6, -1.8)
    ]),
    st_club: opt('st_club', 'Club-foot stock', 'A wooden stock with a deep hook under the back. Your free hand holds the hook to pull the gun into your shoulder when you fire from the bipod.', 620, { ctl: 4, mob: -2 }, [
      tang(),
      LF([[-49.8, -12.4, -0.9, 1.7, 4.5], [-47, -12.2, -0.75, 1.8, 4], [-43.5, -8.6, -0.5, 1.8, 3.6], [-39.5, -6.6, -0.2, 1.75, 3.4], [-34, -6.2, 0.3, 1.7, 3.2], [-30, -5.0, 0.6, 1.65, 3.2], [-26.1, -3.5, 1.0, 1.55, 3.8]], 'wood', { cap: [0.25, 0.1] }),
      buttPlate(-12.4, -0.9),
      swivel(-36.5, -3.4, -1.75)
    ]),
    st_fold: opt('st_fold', 'Folding polymer stock', 'A plastic stock on a hinge. Press the button and it swings round to lie along the left side, so the rifle is much shorter to carry.', 420, { mob: 5, ctl: -1 }, [
      RB(1.6, 3.6, 3.0, -26.8, -0.9, 0, 'blued', 0.3),
      C(0.3, 4.0, -27.3, -0.9, -1.3, 'steel', 'y'),
      C(0.42, 0.3, -26.8, -0.3, 1.6, 'steel', 'z'),
      P([[-27.6, 1.0, 0.3], [-47.8, 0.3, 0.8], [-49.2, -0.8, 0.6], [-49.6, -10.6, 0.5], [-47.0, -11.0, 0.6], [-40.5, -4.9, 2.0], [-27.6, -2.9, 0.4]], 2.8, 'poly', { r: 0.3, bv: 0.4, bs: 4, holes: [[[-41.2, -1.5], [-47.0, -1.7], [-47.4, -8.2], [-43.4, -4.5]]], hr: 0.6 }),
      RB(0.9, 10.6, 2.9, -50.0, -5.8, 0, 'rubber', 0.4, 'xy', [0, 0, -2.3]),
      both((s) => k.grooves(-39.5, 6, 1.5, -0.4, 1.3, s * 1.41, 0, 0.2)),
      both((s) => RB(1.6, 0.5, 0.08, -29.4, -0.9, s * 1.4, 'slot', 0.2))
    ]),
    st_under: opt('st_under', 'Under-folding stock', 'Two pressed-steel arms with a shoulder plate. The whole thing swings down and forward to fold flat under the rifle.', 460, { mob: 6, ctl: -4, acc: -2 }, [
      both((s) => [C(0.95, 0.3, -19.7, -2.4, s * 1.75, 'stamped', 'z'), C(0.4, 0.14, -19.7, -2.4, s * 1.93, 'steel', 'z')]),
      both((s) => P([[-19.7, -1.75], [-47.6, -2.5], [-47.6, -3.75], [-19.7, -3.05]], 0.2, 'stamped', { z: s * 1.78, r: 0.4, bv: 0.06, hr: 0.22, holes: [[-26, -31.5], [-33.5, -39], [-41, -46]].map((q) => [[q[0], -1.75 + (q[0] + 19.7) * 0.0269 - 0.36], [q[1], -1.75 + (q[1] + 19.7) * 0.0269 - 0.36], [q[1], -3.05 + (q[1] + 19.7) * 0.0251 + 0.36], [q[0], -3.05 + (q[0] + 19.7) * 0.0251 + 0.36]]) })),
      C(0.45, 4.0, -47.4, -3.1, 0, 'steel', 'z'),
      RB(0.5, 10.4, 3.9, -48.3, -5.4, 0, 'stamped', 0.8, 'yz', [0, 0, -3]),
      many(6, (i) => B(0.06, 0.4, 3.0, -48.56 + (i - 2.5) * 0.068, -8.6 + i * 1.3, 0, 'slot', [0, 0, -3])),
      RB(1.8, 0.9, 3.4, -26.9, -1.4, 0, 'blued', 0.3)
    ])
  };

  /* ---------- magazines ---------- */
  const MC = [13.7, -2.5];
  const magBody = (th, m) => {
    const n = Math.ceil(th / 9);
    const pts = corners(arc(MC, 15.5, 0, th, n), 0.25).concat(corners(arc(MC, 22.5, th, 0, n), 0.25));
    return P(pts, 2.7, m, { r: 0.25, bv: 0.2, cs: 5 });
  };
  const magFloor = (th, m) => {
    const a = th * RAD;
    return RB(7.5, 0.55, 2.95, MC[0] - 19 * Math.cos(a) + 0.2 * Math.sin(a), MC[1] - 19 * Math.sin(a) - 0.2 * Math.cos(a), 0, m, 0.2, 'xy', [0, 0, th]);
  };
  const magTop = () => [
    RB(6.4, 0.5, 1.7, -5.3, -2.3, 0, 'stamped', 0.2),
    RB(0.7, 0.9, 2.2, -1.75, -3.0, 0, 'steel', 0.15),
    RB(0.6, 1.0, 1.6, -9.0, -3.3, 0, 'steel', 0.15),
    k.round('rifle762', -8.5, -1.95, 0)
  ];
  const magRibs = (th, m) => both((s) => [
    P(band(MC, 18.2, 19.0, 13, th - 5), 0.12, m, { r: 0.3, bv: 0.05, z: s * 1.37, cs: 4 }),
    P(band(MC, 20.6, 21.3, 13, th - 5), 0.12, m, { r: 0.3, bv: 0.05, z: s * 1.37, cs: 4 }),
    P(band(MC, 16.2, 16.9, 13, th - 5), 0.12, m, { r: 0.3, bv: 0.05, z: s * 1.37, cs: 4 })
  ]);
  const MG = {
    mg_30: opt('mg_30', '30-round steel magazine', 'The curved box that holds the rounds. It is bent like a banana because the rounds are wider at the back than at the front.', 330, null, [
      magBody(62, 'stamped'), magRibs(62, 'stamped'), magFloor(62, 'stamped'), magTop()
    ]),
    mg_30b: opt('mg_30b', '30-round resin magazine', 'The same curved magazine moulded from red-brown resin. It is lighter than steel and does not rust.', 250, { mob: 1 }, [
      magBody(62, 'bakelite'), magFloor(62, 'bakelite'), magTop(),
      both((s) => P(band(MC, 17.0, 21.0, 16, 54), 0.1, 'bakelite', { r: 0.4, bv: 0.04, z: s * 1.37, cs: 4 }))
    ]),
    mg_40: opt('mg_40', '40-round magazine', 'A longer curved magazine that holds ten more rounds. It hangs low, so it gets in the way when you lie down.', 420, { mob: -4 }, [
      magBody(82, 'stamped'), magRibs(82, 'stamped'), magFloor(82, 'stamped'), magTop()
    ]),
    mg_drum: opt('mg_drum', '75-round drum', 'A big round drum with the rounds wound up inside like a clock spring. Far fewer reloads, but it is heavy and bulky.', 1050, { mob: -10, ctl: 3 }, [
      magBody(15, 'stamped'), magTop(),
      L([[-3.3, 0], [-3.3, 7.0], [-2.9, 7.6], [2.9, 7.6], [3.3, 7.0], [3.3, 0]], -2.6, -13.6, 0, 'stamped', 'z'),
      L([[3.3, 0], [3.3, 2.4], [3.5, 2.4], [3.5, 0]], -2.6, -13.6, 0, 'stamped', 'z'),
      C(0.7, 0.4, -2.6, -13.6, 3.6, 'steel', 'z'),
      many(6, (i) => RB(4.0, 0.5, 0.14, -2.6 + Math.cos(i * 60 * RAD) * 4.6, -13.6 + Math.sin(i * 60 * RAD) * 4.6, 3.32, 'stamped', 0.2, 'xy', [0, 0, i * 60])),
      /* winding key on the back */
      C(1.6, 0.3, -2.6, -13.6, -3.4, 'stamped', 'z'),
      RB(3.4, 0.7, 0.4, -2.6, -13.6, -3.7, 'steel', 0.2),
      many(12, (i) => rivet(-2.6 + Math.cos(i * 30 * RAD) * 6.9, -13.6 + Math.sin(i * 30 * RAD) * 6.9, 3.3, 0.16))
    ])
  };

  /* ---------- muzzle devices of its own ---------- */
  const mzSlant = () => opt('mz_slant', 'Slant brake', 'A short cap cut at an angle. The slope pushes gas up and to one side, which helps hold the muzzle down.', 60, { ctl: 4 }, [
    L([[0, 0.62], [0, 1.02], [0.15, 1.08], [1.2, 1.08], [1.2, 0.5], [0.2, 0.5]], 0, 0, 0, 'blued'),
    P([[1.0, -1.06], [3.0, -1.02, 0.15], [1.0, 0.5]], 1.9, 'blued', { r: 0.1, bv: 0.3, bs: 4 }),
    B(0.5, 0.22, 0.06, 0.6, 0, 1.08, 'slot')
  ]);
  const mzBoost = () => opt('mz_boost', 'Muzzle booster', 'A cone-shaped chamber on the short barrel. It traps gas for a moment so the short gas system still works every time.', 150, { ctl: 3, mob: -1 }, [
    L([[0, 0.62], [0, 1.15], [0.3, 1.3], [3.0, 1.3], [3.3, 1.05], [3.5, 1.05], [5.4, 1.55], [5.4, 1.38], [3.6, 0.62], [3.4, 0.5], [0.3, 0.5]], 0, 0, 0, 'blued'),
    [0, 90].map((a) => B(0.5, 2.66, 0.5, 1.6, 0, 0, 'slot', [a, 0, 0])),
    both((s) => B(0.9, 0.5, 0.06, 0.55, 0, s * 1.2, 'slot'))
  ]);

  /* ---------- sight mounts ---------- */
  /* a rail that clamps over the rear sight base (origin = top of the rail) */
  const saddle = () => [
    RB(7.7, 1.0, 2.7, 0.3, -1.42, 0, 'black', 0.2),
    both((s) => RB(5.2, 1.7, 0.26, 0, -2.5, s * 1.32, 'black', 0.2)),
    both((s) => [screw(-1.6, -2.7, s * 1.45, 0.22), screw(1.6, -2.7, s * 1.45, 0.22)]),
    R(-3.5, 4.1, -0.92, 'black')
  ];
  /* a short rail screwed to the top cover */
  const coverRail = () => [
    R(-5.0, 5.0, -0.92, 'black'),
    [-3.8, 3.8].map((x) => RB(1.6, 0.6, 1.9, x, -1.1, 0, 'black', 0.15)),
    [-3.8, 3.8].map((x) => k.screwTop(x, -0.45, 0, 0.2))
  ];

  /* ---------- bipod that clamps on the barrel (origin = barrel line at the clamp) ---------- */
  const bipod = () => {
    const leg = (s) => [
      CY([0, -0.9, s * 0.9], [1.6, -11.5, s * 4.9], 0.46, 'stamped'),
      CY([1.6, -11.5, s * 4.9], [2.7, -19.6, s * 8.0], 0.36, 'steel'),
      CY([1.55, -11.2, s * 4.8], [1.75, -12.6, s * 5.35], 0.6, 'knurl'),
      RB(1.6, 0.4, 2.2, 2.9, -20.3, s * 8.3, 'stamped', 0.2)
    ];
    return opt('bp_on', 'Bipod', 'Two folding steel legs clamped to the barrel. They hold the front of the gun steady for long bursts.', 480, { acc: 6, ctl: 9, mob: -5 }, [
      L([[-1.0, 0.9], [-1.0, 1.25], [1.0, 1.25], [1.0, 0.9]], 0, 0, 0, 'stamped'),
      RB(1.6, 1.3, 2.6, 0, -1.2, 0, 'stamped', 0.3),
      pin(0, -1.3, 2.6, 0.24),
      leg(1), leg(-1),
      SP(-0.9, 0.9, 0.2, 0.045, -1.95, 0, 'bare', 6)
    ]);
  };

  /* ---------- putting a gun together ---------- */
  const pick = (table, ids) => ids.map((id) => table[id]);
  const kit = (v) => {
    const g = layout(v);
    const HG = {
      hg_wood: handguard(v, 'hg_wood', 'Wooden handguard', 'The wooden shell under the barrel where your front hand holds the rifle. Wood stays cool enough to hold when the barrel is hot.', 'wood', 180, null),
      hg_poly: handguard(v, 'hg_poly', 'Polymer handguard', 'A black plastic shell with slots in the sides and a rail underneath for bolt-on parts.', 'poly', 170, { mob: 1 }),
      hg_grip: handguard(v, 'hg_grip', 'Polymer handguard with grip', 'The plastic shell with a handle fixed to its bottom rail. The handle helps you pull the rifle in and keep it steady.', 'poly', 280, { ctl: 6, mob: -2 }, vgrip(g.hg * 0.6, -3.67)),
      hg_carry: handguard(v, 'hg_carry', 'Wooden handguard and carry handle', 'The wooden shell, plus a folding handle clamped to the barrel. You carry the gun by the handle when the barrel is hot.', 'wood', 380, { mob: 2 }, [
        RB(1.2, 2.3, 2.3, 27.2, 0, 0, 'blued', 0.6, 'yz'),
        TB([[27.2, 0.7, 1.0], [27.2, 1.3, 2.5], [25.8, 0.9, 3.2]], 0.2, 'steel'),
        CY([25.9, 0.9, 3.2], [17.4, 0.9, 3.2], 0.6, 'bakelite'),
        CY([25.9, 0.9, 3.2], [26.3, 0.9, 3.2], 0.66, 'steel'), CY([17.0, 0.9, 3.2], [17.4, 0.9, 3.2], 0.66, 'steel')
      ])
    };
    const GT = {
      gt_wood: gasTube(v, 'gt_wood', 'Gas tube, wooden cover', 'The tube above the barrel that the piston slides in. A wooden cover on top keeps your hand off the hot metal.', 'wood', 150, null),
      gt_poly: gasTube(v, 'gt_poly', 'Gas tube, railed cover', 'The same gas tube with a slotted plastic cover and a short rail on top.', 'poly', 170, null)
    };
    const mount = v.short ? coverRail() : saddle();
    const OP = {
      op_dot: mounted(k.opDot(), mount, 120),
      op_holo: mounted(k.opHolo(), mount, 120),
      op_prism: mounted(k.opPrism(), mount, 120)
    };
    const MZ = {
      mz_slant: mzSlant(), mz_boost: mzBoost(), mz_flash: k.mzFlash(0.95), mz_brake: k.mzBrake(0.82), mz_supp: k.mzSupp(18, 1.95, 'GB QD-762')
    };
    const nodes = [
      { id: 'receiver', name: 'Receiver and barrel', options: [receiver(v)] },
      { id: 'cover', name: 'Top cover', host: 'receiver', out: [[0, 8, 0], [-2, 19, 0]], needs: ['mag'], options: [cover(v)] },
      { id: 'spring', name: 'Recoil spring', host: 'receiver', out: [[1, 0, 0], [-3, 14.5, 0]], needs: ['cover'], options: [spring()] },
      { id: 'carrier', name: 'Bolt carrier and piston', host: 'receiver', out: [[-9, 0, 0], [-9, 9, 0]], needs: ['spring'], options: [carrier(v)] },
      { id: 'bolt', name: 'Bolt', host: 'carrier', out: [[3, 0, 0], [3, -4.4, 0]], needs: ['carrier'], options: [bolt()] },
      { id: 'gastube', name: 'Gas tube', host: 'receiver', out: [[0, 3.5, 0], [13, 6.5, 0]], needs: ['carrier'], dflt: v.dflt.gastube, options: pick(GT, v.gastubes) },
      { id: 'hguard', name: 'Handguard', host: 'receiver', out: [[6, 0, 0], [9, -11, 0]], needs: ['gastube'], dflt: v.dflt.hguard, options: pick(HG, v.hguards) },
      { id: 'stock', name: 'Stock', host: 'receiver', out: [[-14, 0, 0]], dflt: v.dflt.stock, options: pick(ST, v.stocks) }
    ];
    if (!v.grip) {
      nodes.push({ id: 'grip', name: 'Grip', host: 'receiver', out: [[-3, -13, 0]], dflt: v.dflt.grip, options: [
        opt('gr_wood', 'Wooden grip', 'The handle for your shooting hand. One long bolt up through the middle holds it on.', 90, null, gripShapes('wood')),
        opt('gr_poly', 'Polymer grip', 'A fatter plastic handle with a rough surface. It fills the hand better and does not slip when wet.', 85, { ctl: 2 }, gripShapes('grip'))
      ] });
    }
    nodes.push(
      { id: 'mag', name: 'Magazine', host: 'receiver', out: [[2, -6, 0], [6, -23, 0]], dflt: v.dflt.mag, options: pick(MG, v.mags) },
      { id: 'optic', name: 'Optic', host: v.short ? 'cover' : 'receiver', at: v.short ? [-11, 4.95, 0] : [3.1, 4.87, 0], out: [[4, 12, 0]], dflt: v.dflt.optic, options: [none('Iron sights only', 'No extra sight. You aim with the notch at the back and the post at the front.')].concat(pick(OP, v.optics)) },
      { id: 'muzzle', name: 'Muzzle', host: 'receiver', at: [g.xm, 0, 0], out: [[9, 0, 0]], dflt: v.dflt.muzzle, options: [none('Bare muzzle', 'Only the plain thread nut on the end of the barrel.')].concat(pick(MZ, v.muzzles)) }
    );
    const slots = ['optic', 'muzzle', 'gastube', 'hguard', 'mag', 'stock'];
    const strip = ['mag', 'optic', 'cover', 'spring', 'carrier', 'bolt', 'gastube', 'muzzle', 'hguard'];
    if (!v.grip) { slots.push('grip'); strip.push('grip'); }
    strip.push('stock');
    if (v.bipod) {
      nodes.push({ id: 'bipod', name: 'Bipod', host: 'receiver', at: [v.bipod, 0, 0], out: [[0, -8, 0], [6, -10, 0]], dflt: 'bp_on', options: [none('No bipod', 'Nothing clamped to the barrel. The gun is lighter, but harder to hold steady.'), bipod()] });
      slots.push('bipod');
      strip.splice(strip.indexOf('muzzle') + 1, 0, 'bipod');
    }
    return GS.ARMORY.add({ id: v.id, code: v.code, label: v.label, cls: v.cls, sort: v.sort, spec: v.spec, base: v.base, slots: slots, strip: strip, nodes: nodes });
  };

  kit({
    id: 'ak', code: 'KR-7', label: 'Service rifle', cls: 'rifle', sort: 30,
    spec: '7.62 mm · gas piston · 30 rounds',
    base: { dmg: 60, rng: 54, acc: 48, ctl: 44, mob: 56 },
    xm: 37.6,
    hguards: ['hg_wood', 'hg_poly', 'hg_grip'], gastubes: ['gt_wood', 'gt_poly'], stocks: ['st_wood', 'st_fold', 'st_under'],
    mags: ['mg_30', 'mg_30b', 'mg_40', 'mg_drum'], optics: ['op_dot', 'op_prism'], muzzles: ['mz_slant', 'mz_flash', 'mz_supp'],
    dflt: { hguard: 'hg_wood', gastube: 'gt_wood', stock: 'st_wood', grip: 'gr_wood', mag: 'mg_30', optic: 'none', muzzle: 'mz_slant' }
  });
  kit({
    id: 'akshort', code: 'KR-7U', label: 'Short rifle', cls: 'rifle', sort: 35, short: true,
    spec: '7.62 mm · gas piston · short barrel',
    base: { dmg: 55, rng: 40, acc: 42, ctl: 40, mob: 70 },
    hguards: ['hg_wood', 'hg_poly', 'hg_grip'], gastubes: ['gt_wood', 'gt_poly'], stocks: ['st_fold', 'st_under', 'st_wood'],
    mags: ['mg_30', 'mg_30b', 'mg_40', 'mg_drum'], optics: ['op_dot', 'op_holo'], muzzles: ['mz_boost', 'mz_flash', 'mz_supp'],
    dflt: { hguard: 'hg_wood', gastube: 'gt_wood', stock: 'st_fold', grip: 'gr_poly', mag: 'mg_30b', optic: 'none', muzzle: 'mz_boost' }
  });
  kit({
    id: 'support', code: 'KR-7L', label: 'Support rifle', cls: 'mg', sort: 30, heavy: true, grip: 'wood',
    spec: '7.62 mm · gas piston · 75-round drum',
    base: { dmg: 62, rng: 62, acc: 50, ctl: 56, mob: 34 },
    xm: 55.1, bipod: 46.8,
    hguards: ['hg_wood', 'hg_carry'], gastubes: ['gt_wood', 'gt_poly'], stocks: ['st_club', 'st_wood', 'st_fold'],
    mags: ['mg_drum', 'mg_40'], optics: ['op_dot', 'op_prism'], muzzles: ['mz_flash', 'mz_brake', 'mz_supp'],
    dflt: { hguard: 'hg_wood', gastube: 'gt_wood', stock: 'st_club', mag: 'mg_drum', optic: 'none', muzzle: 'mz_flash' }
  });

  /* =====================================================================
     BR-7 battle rifle: a long steel receiver that opens on a hinged trigger frame
     ===================================================================== */
  const UP = [[-29, 1.9, 0.1], [-10.6, 1.9, 0.1], [-9.6, 2.9, 0.3], [0, 2.9, 0.3], [0, -1.9, 0.3], [-1.5, -2.2, 0.2], [-1.7, -4.5, 0.3], [-9.9, -4.5, 0.3], [-9.9, -1.6, 0.05], [-29, -1.6, 0.05]];
  const brUpper = () => opt('rc', 'Upper receiver', 'A long block of steel that holds the barrel and the moving parts. The magazine clicks into the well at the front.', 1050, null, [
    P(UP, 3.1, 'steel', { r: 0.1, bv: 0.05 }),
    /* side skins: the ejection port, the handle slot and the long lightening cuts are real openings */
    P(UP, 0.16, 'steel', { z: 1.63, r: 0.1, bv: 0.06, hr: 0.3, holes: [[[-10.6, 0.1], [-3.2, 0.1], [-3.2, 1.6], [-10.6, 1.6]], [[-27.6, -0.8], [-13.4, -0.8], [-13.4, 1.1], [-27.6, 1.1]]] }),
    P(UP, 0.16, 'steel', { z: -1.63, r: 0.1, bv: 0.06, hr: 0.28, holes: [[[-15.0, 0.85], [-2.4, 0.85], [-2.4, 1.55], [-15.0, 1.55]], [[-27.6, -0.9], [-17.0, -0.9], [-17.0, 0.3], [-27.6, 0.3]]] }),
    RB(7.2, 1.4, 0.04, -6.9, 0.85, 1.56, 'slot', 0.25),
    RB(12.4, 0.6, 0.04, -8.7, 1.2, -1.56, 'slot', 0.25),
    /* case deflector behind the port */
    P([[-12.7, 0.2], [-11.0, 0.2], [-11.0, 1.5], [-11.7, 1.5, 0.3]], 0.34, 'steel', { z: 1.86, r: 0.1, bv: 0.1 }),
    /* charging handle on the left: a knob that runs in its own slot */
    RB(1.8, 0.56, 0.3, -4.4, 1.2, -1.82, 'steel', 0.15),
    C(0.5, 1.3, -4.4, 1.2, -2.5, 'steel', 'z'),
    C(0.6, 0.5, -4.4, 1.2, -3.2, 'knurl', 'z'),
    /* magazine catch, bolt stop and the pins of the front ring */
    P([[-9.95, -4.4], [-9.35, -4.4], [-9.3, -6.0, 0.15], [-10.0, -6.3, 0.2]], 1.3, 'steel', { r: 0.1, bv: 0.08 }),
    RB(1.6, 0.8, 0.24, -11.4, -0.8, -1.8, 'steel', 0.2),
    pin(-1.2, 2.2, 3.44, 0.2), pin(-1.2, -1.3, 3.44, 0.2), pin(-8.6, 2.3, 3.44, 0.16),
    /* a raised band around the mouth of the magazine well */
    both((s) => RB(8.3, 0.7, 0.14, -5.8, -4.12, s * 1.74, 'steel', 0.2)),
    /* the serial number is stamped on the raised band itself */
    D('BR-7', -5.8, -2.7, 1.72, 0.7), D('STEELWRIGHT  CAL 7.62', -5.8, -3.5, 1.72, 0.22), D('SN GB 114 906', -5.8, -4.12, 1.81, 0.22),
    D('STEELWRIGHT', -5.8, -2.75, -1.72, 0.3, { side: 'l' }), D('BR-7', -5.8, -3.42, -1.72, 0.5, { side: 'l' })
  ]);
  const brLower = () => opt('lw', 'Trigger frame', 'The lower half. It carries the trigger, the grip and the back sight, and swings down on a hinge to open the rifle.', 450, null, [
    P([[-31.6, 2.3, 0.3], [-29.1, 2.3, 0.1], [-29.1, -1.6, 0.05], [-10.0, -1.6, 0.05], [-10.0, -3.4, 0.3], [-10.9, -4.6, 0.3], [-24.2, -4.6, 0.4], [-27.2, -4.0, 0.6], [-31.6, -3.6, 0.3]], 3.0, 'black', { r: 0.1, bv: 0.12 }),
    k.trig(-16.2, -4.6, 2.4),
    k.guard(-19.4, -11.4, -4.6, -8.2, 0.3, 1.7, 'black', 1.0),
    LF([[-15.0, -28.6, -24.3, 1.4, 3.4], [-13.8, -28.3, -23.8, 1.55, 3], [-10.5, -27.0, -22.6, 1.6, 2.8], [-7.0, -25.7, -21.2, 1.55, 2.8], [-4.4, -24.8, -19.8, 1.45, 3.4]], 'grip', { axis: 'y', cap: [0.4, 0.12] }),
    C(0.34, 0.2, -26.4, -15.08, 0, 'steel', 'y'),
    /* selector on the right */
    C(0.52, 0.26, -21.0, -2.9, 1.6, 'steel', 'z'),
    RB(2.8, 0.6, 0.22, -19.8, -2.7, 1.72, 'steel', 0.25, 'xy', [0, 0, 10]),
    D('S', -17.9, -2.2, 1.5, 0.3), D('1', -17.7, -3.1, 1.5, 0.3, { c: 0xd0473a, a: 0.9 }), D('A', -18.3, -3.95, 1.5, 0.3, { c: 0xd0473a, a: 0.9 }),
    pin(-10.9, -3.0, 3.0, 0.44), pin(-15.9, -3.1, 3.0, 0.2), pin(-13.7, -2.4, 3.0, 0.2),
    /* takedown lever on the left */
    C(0.42, 0.2, -30.9, 0.2, -1.56, 'steel', 'z'),
    RB(2.6, 0.6, 0.24, -29.9, 0.5, -1.68, 'steel', 0.2, 'xy', [0, 0, 18]),
    /* back sight: a peep hole between two guard ears */
    RB(2.3, 0.7, 2.5, -30.35, 2.6, 0, 'steel', 0.15),
    both((s) => P([[-31.3, 2.9], [-29.4, 2.9], [-29.6, 5.1, 0.45], [-31.1, 5.1, 0.45]], 0.3, 'steel', { z: s * 1.05, r: 0.1, bv: 0.08 })),
    RB(0.3, 1.9, 1.2, -30.35, 3.9, 0, 'steel', 0.3, 'yz'),
    C(0.2, 0.34, -30.35, 4.45, 0, 'slot', 'x'),
    C(0.4, 0.6, -30.35, 3.3, 1.5, 'knurl', 'z'),
    TB([[-30.6, -3.5, 0.5], [-30.9, -4.7, 0.6], [-30.9, -4.7, -0.6], [-30.6, -3.5, -0.5]], 0.14, 'steel')
  ]);
  const CVS = [[-1.71, 1.9, 0.05], [1.71, 1.9, 0.05], [1.71, 2.45, 0.3], [1.25, 2.95, 0.3], [-1.25, 2.95, 0.3], [-1.71, 2.45, 0.3]];
  const brCover = () => opt('cv', 'Top cover', 'A sheet-steel lid that slides off the back. It has a rail along the top for a sight.', 160, null, [
    X(CVS, -28.9, -10.5, 'stamped', { r: 0.25 }),
    both((s) => RB(14.0, 0.22, 0.1, -19.7, 2.2, s * 1.72, 'stamped', 0.1)),
    R(-27.6, -11.6, 2.95, 'steel')
  ]);
  const brCarrier = () => opt('bc', 'Bolt carrier and bolt', 'The heavy steel block that slides back and forth inside the receiver. The bolt hangs under it and tips down to lock behind the round.', 560, null, [
    X([[-1.2, 0.35, 0.05], [1.2, 0.35, 0.05], [1.2, 1.5], [0.8, 1.85], [-0.8, 1.85], [-1.2, 1.5]], -22.5, -4.2, 'bare', { r: 0.15 }),
    RB(5.6, 1.25, 0.1, -7.7, 0.85, 1.57, 'bare', 0.2),
    RB(2.4, 0.26, 0.05, -8.4, 0.85, 1.63, 'slot', 0.1),
    X([[-0.9, -0.8, 0.1], [0.9, -0.8, 0.1], [0.9, 0.3], [-0.9, 0.3]], -17.5, -3.6, 'bare', { r: 0.2 }),
    C(0.62, 0.5, -3.4, 0, 0, 'steel', 'x'),
    RB(1.4, 0.3, 0.3, -4.4, 0.2, 0.95, 'steel', 0.1),
    CY([-22.5, 0.7, 0], [-33.5, -0.5, 0], 0.32, 'bare')
  ]);
  const brBarrel = (id, name, note, xm, w, stats) => opt(id, name, note, w, stats, [
    L([[-2.0, 0.42], [-2.0, 1.25], [0, 1.25], [0, 1.75], [0.9, 1.75], [0.9, 1.3], [6.0, 1.3], [6.8, 1.0], [26.5, 0.96], [31.1, 0.96], [31.2, 0.88], [xm - 2.2, 0.84], [xm - 2.2, 0.78], [xm, 0.78], [xm, 0.4], [xm - 1.5, 0.4]], 0, 0, 0, 'blued'),
    /* gas tube above the barrel, with the regulator ring and the plug */
    C(0.52, 25.4, 13.3, 2.05, 0, 'blued', 'x'),
    C(0.85, 0.8, 26.1, 2.05, 0, 'knurl', 'x'),
    C(0.55, 1.1, 31.5, 2.05, 0, 'knurl', 'x'),
    /* gas block with the front sight on top */
    P([[26.6, -1.15], [31.0, -1.15], [31.0, 2.3, 0.3], [30.2, 2.95, 0.3], [26.6, 2.95, 0.2]], 2.1, 'blued', { r: 0.2, bv: 0.14 }),
    P([[27.3, 2.9], [30.3, 2.9], [29.9, 3.7, 0.3], [27.7, 3.7, 0.3]], 1.9, 'blued', { r: 0.1, bv: 0.1 }),
    both((s) => P([[27.7, 3.6], [29.9, 3.6], [29.7, 5.2, 0.5], [27.9, 5.2, 0.5]], 0.3, 'blued', { z: s * 0.8, r: 0.15, bv: 0.08 })),
    C(0.13, 0.9, 28.8, 4.05, 0, 'bare', 'y'),
    pin(27.6, -0.75, 2.1, 0.17), pin(30.0, -0.75, 2.1, 0.17),
    TB([[28.0, -0.3, -1.05], [28.0, -0.1, -2.0], [29.6, -0.1, -2.0], [29.6, -0.3, -1.05]], 0.14, 'steel'),
    D('CAL 7.62', 35.5, 0.87, 0, 0.3, { side: 't' })
  ], { muzzle: [xm, 0, 0] });

  /* handguards: a tall tube around the barrel and the gas tube */
  const hgs = (d) => [[-1.3 - d * 0.5, -2.2 - d, 0.5], [1.3 + d * 0.5, -2.2 - d, 0.5], [2.15 + d, -1.2, 0.6], [2.15 + d, 2.4, 0.6], [1.3 + d * 0.5, 3.3 + d, 0.5], [-1.3 - d * 0.5, 3.3 + d, 0.5], [-2.15 - d, 2.4, 0.6], [-2.15 - d, -1.2, 0.6]];
  const ferrules = () => [X(hgs(0.08), 0.95, 1.5, 'steel', { r: 0.4 }), X(hgs(0.08), 24.9, 25.55, 'steel', { r: 0.4 })];
  const BRH = {
    hg_poly: opt('hg_poly', 'Vented polymer handguard', 'A black plastic tube around the barrel. Rows of slots let the heat out so your front hand stays cool.', 260, null, [
      X(hgs(0), 1.0, 25.5, 'poly', { r: 0.4 }),
      ferrules(),
      both((s) => k.slots(many(6, (i) => 3.9 + i * 3.6), 1.55, s * 2.15, 2.5)),
      both((s) => k.slots(many(5, (i) => 5.7 + i * 3.6), -0.35, s * 2.15, 2.5)),
      k.slots(many(6, (i) => 3.9 + i * 3.6), 3.3, 0, 2.5, 'xz')
    ], { under: [19.6, -2.2, 0] }),
    hg_wood: opt('hg_wood', 'Wooden handguard', 'Two hardwood shells around the barrel with a row of cooling slots. Heavier than plastic, but it feels solid.', 340, { ctl: 2, mob: -2 }, [
      LF([[1.5, -2.2, 3.3, 2.1, 3.4], [3.5, -2.35, 3.4, 2.3, 3.2], [22.5, -2.35, 3.4, 2.3, 3.2], [24.9, -2.2, 3.3, 2.1, 3.4]], 'wood', { cap: 0.2 }),
      ferrules(),
      both((s) => k.slots(many(5, (i) => 5.6 + i * 3.6), 1.3, s * 2.29, 2.4)),
      both((s) => [screw(3.2, -0.6, s * 2.26, 0.26), screw(22.8, -0.6, s * 2.26, 0.26)])
    ], { under: [19.6, -2.35, 0] }),
    hg_rail: opt('hg_rail', 'Railed handguard', 'An aluminium tube with rails on the top and bottom and slots down the sides. It takes any bolt-on part.', 430, { acc: 2, mob: -3 }, [
      X(hgs(0), 1.0, 25.5, 'alu', { r: 0.25 }),
      R(1.6, 24.9, 3.3, 'alu'),
      R(1.6, 24.9, -2.2, 'alu', { rot: [180, 0, 0] }),
      both((s) => k.slots(many(6, (i) => 3.9 + i * 3.6), 0.6, s * 2.15, 2.5)),
      both((s) => [screw(2.0, -0.7, s * 2.15, 0.22), screw(24.4, -0.7, s * 2.15, 0.22), screw(2.0, 1.9, s * 2.15, 0.22), screw(24.4, 1.9, s * 2.15, 0.22)])
    ], { under: [19.6, -3.12, 0] })
  };
  const brPad = (x, y0, y1) => [
    RB(1.1, y1 - y0, 3.4, x - 0.45, (y0 + y1) / 2, 0, 'rubber', 0.6, 'yz'),
    many(5, (i) => B(0.06, 0.16, 2.6, x - 1.02, y0 + (y1 - y0) * (i + 1) / 6, 0, 'slot'))
  ];
  const BRS = {
    st_poly: opt('st_poly', 'Fixed polymer stock', 'A solid plastic stock in line with the barrel. It cannot fold, so it is always steady on your shoulder.', 520, null, [
      LF([[-55.3, -10.4, 1.2, 1.7, 4.5], [-52, -9.8, 1.5, 1.8, 4], [-44, -7.4, 1.8, 1.8, 3.6], [-37, -5.2, 2.0, 1.75, 3.4], [-31.7, -3.7, 2.25, 1.6, 3.8]], 'poly', { cap: [0.3, 0.12] }),
      brPad(-55.3, -10.5, 1.3),
      both((s) => RB(3.6, 0.8, 0.08, -49.6, -3.2, s * 1.8, 'slot', 0.35))
    ]),
    st_wood: opt('st_wood', 'Wooden stock', 'A hardwood stock with a steel plate on the end. It is heavier, and the extra weight soaks up some of the kick.', 650, { ctl: 3, mob: -3 }, [
      LF([[-55.6, -11.0, 0.7, 1.65, 4.5], [-51, -10.0, 1.0, 1.8, 4], [-43, -7.6, 1.5, 1.8, 3.4], [-36, -5.2, 1.95, 1.7, 3.2], [-31.7, -3.7, 2.25, 1.55, 3.8]], 'wood', { cap: [0.25, 0.1] }),
      RB(0.3, 11.9, 3.3, -55.75, -5.15, 0, 'stamped', 0.5, 'yz'),
      C(0.3, 0.1, -55.92, -0.9, 0, 'steel', 'x'), C(0.3, 0.1, -55.92, -9.4, 0, 'steel', 'x'),
      RB(2.2, 3.0, 0.14, -46, -5.0, -1.8, 'stamped', 0.3),
      TB([[-46, -4.0, -1.8], [-46, -3.7, -2.7], [-46, -6.3, -2.7], [-46, -6.0, -1.8]], 0.15, 'steel')
    ]),
    st_fold: opt('st_fold', 'Folding stock', 'A steel-tube stock on a hinge. It swings round to lie flat against the right side, which makes the long rifle easier to carry.', 580, { mob: 7, ctl: -4 }, [
      RB(2.0, 5.6, 3.0, -32.6, -0.65, 0, 'steel', 0.3),
      C(0.32, 6.0, -33.3, -0.65, 1.35, 'steel', 'y'),
      C(0.45, 0.3, -32.4, 0.9, -1.6, 'steel', 'z'),
      CY([-33.4, 1.0, 0], [-54.4, 1.0, 0], 0.75, 'black'),
      CY([-33.5, -2.7, 0], [-54.0, -8.6, 0], 0.55, 'black'),
      RB(11.0, 1.3, 2.5, -44.5, 1.55, 0, 'poly', 0.55, 'yz'),
      RB(1.2, 12.0, 3.2, -54.9, -4.1, 0, 'black', 0.5, 'yz'),
      brPad(-55.4, -10.1, 1.9)
    ])
  };
  const brMag = (id, name, note, yb, lean, w, stats) => {
    const tilt = Math.atan2(0.4, 7.4) / RAD;
    const rib = (x, s) => P([[x, -5.4], [x + 0.7, -5.4], [x + 0.7 + lean * 0.88, yb + 1.2], [x + lean * 0.88, yb + 1.2]], 0.1, 'stamped', { z: s * 1.33, r: 0.3, bv: 0.04 });
    return opt(id, name, note, w, stats, [
      P([[-9.3, -1.9, 0.15], [-1.9, -1.9, 0.15], [-1.9 + lean, yb + 0.4, 0.35], [-9.3 + lean, yb, 0.35]], 2.6, 'stamped', { r: 0.2, bv: 0.18 }),
      both((s) => [rib(-7.7, s), rib(-4.3, s)]),
      RB(8.0, 0.5, 2.9, -5.6 + lean, yb + 0.1, 0, 'stamped', 0.2, 'xy', [0, 0, tilt]),
      RB(0.5, 0.8, 1.5, -1.75, -3.2, 0, 'steel', 0.12),
      RB(6.6, 0.4, 1.7, -5.6, -1.72, 0, 'stamped', 0.15),
      k.round('full', -9.15, -1.3, 0)
    ]);
  };
  const brHandle = () => opt('ch_on', 'Carry handle', 'A folding handle at the balance point. Swing it up to carry the rifle in one hand, then fold it flat against the side.', 140, { mob: 2 }, [
    RB(1.5, 1.3, 0.5, -1.6, 2.1, 1.9, 'steel', 0.25),
    C(0.3, 0.8, -1.6, 2.1, 2.3, 'steel', 'z'),
    TB([[-1.6, 2.1, 2.5], [-1.9, 0.8, 3.0], [-3.0, -0.75, 3.05]], 0.2, 'steel'),
    CY([-3.0, -0.75, 3.05], [-10.6, -0.75, 3.05], 0.62, 'poly'),
    CY([-3.0, -0.75, 3.05], [-3.4, -0.75, 3.05], 0.68, 'steel'), CY([-10.2, -0.75, 3.05], [-10.6, -0.75, 3.05], 0.68, 'steel'),
    many(5, (i) => CY([-4.6 - i * 1.1, -0.75, 3.05], [-4.75 - i * 1.1, -0.75, 3.05], 0.66, 'slot'))
  ]);
  GS.ARMORY.add({
    id: 'battle', code: 'BR-7', label: 'Battle rifle', cls: 'rifle', sort: 40,
    spec: '7.62 mm full power · gas piston · 20 rounds',
    base: { dmg: 72, rng: 70, acc: 62, ctl: 40, mob: 40 },
    slots: ['optic', 'muzzle', 'barrel', 'hguard', 'under', 'handle', 'mag', 'stock'],
    strip: ['mag', 'optic', 'under', 'handle', 'muzzle', 'cover', 'carrier', 'hguard', 'barrel', 'stock', 'lower'],
    nodes: [
      { id: 'receiver', name: 'Upper receiver', options: [brUpper()] },
      { id: 'lower', name: 'Trigger frame', host: 'receiver', out: [[0, -3, 0], [-5, -13, 0]], needs: ['stock', 'carrier'], options: [brLower()] },
      { id: 'cover', name: 'Top cover', host: 'receiver', out: [[-6, 0, 0], [-8, 13, 0]], needs: ['mag'], options: [brCover()] },
      { id: 'carrier', name: 'Bolt carrier and bolt', host: 'receiver', out: [[-8, 0, 0], [-10, 7, 0]], needs: ['cover'], options: [brCarrier()] },
      { id: 'barrel', name: 'Barrel', host: 'receiver', out: [[16, 0, 0]], needs: ['hguard', 'carrier'], dflt: 'bl_std', options: [
        brBarrel('bl_std', 'Standard barrel', 'The full-length barrel. The long tube gives the heavy round its full speed and reach.', 51, 980, null),
        brBarrel('bl_short', 'Short barrel', 'Ten centimetres shorter. The rifle is handier in tight spaces, but the shot loses some reach.', 41, 820, { rng: -8, acc: -3, mob: 7 })
      ] },
      { id: 'hguard', name: 'Handguard', host: 'receiver', out: [[10, 0, 0], [13, -12, 0]], dflt: 'hg_poly', options: [BRH.hg_poly, BRH.hg_wood, BRH.hg_rail] },
      { id: 'stock', name: 'Stock', host: 'lower', out: [[-16, 0, 0]], dflt: 'st_poly', options: [BRS.st_poly, BRS.st_wood, BRS.st_fold] },
      { id: 'mag', name: 'Magazine', host: 'receiver', out: [[0.6, -19, 0]], dflt: 'mg_20', options: [
        brMag('mg_20', '20-round magazine', 'A straight steel box that holds twenty big rounds. It is short enough to keep out of the way when you lie down.', -17.7, 0.6, 250, null),
        brMag('mg_30', '30-round magazine', 'A longer box with ten more rounds. It hangs low under the rifle and adds weight.', -25.0, 1.0, 340, { mob: -4 })
      ] },
      { id: 'optic', name: 'Optic', host: 'cover', at: [-19.4, 3.87, 0], out: [[0, 9, 0]], dflt: 'none', options: [
        none('Iron sights only', 'No extra sight. You look through the peep hole at the back and line up the post at the front.'),
        k.opDot(),
        k.scope('op_4x', '4x scope', 'Makes far targets look four times closer. Helps with longer shots, but is slower up close.', 16, 1.4, 2.0, 430, { rng: 10, acc: 8, mob: -5 })
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[9, 0, 0]], dflt: 'mz_flash', options: [none('Bare muzzle', 'Nothing on the end of the barrel.'), k.mzFlash(1.0), k.mzBrake(0.9), k.mzSupp(20, 2.0, 'GB QD-762')] },
      { id: 'under', name: 'Underbarrel', host: 'hguard', out: [[0, -9, 0]], dflt: 'none', options: [none('Nothing fitted', 'The space under the handguard is left empty.'), k.ubBipod()] },
      { id: 'handle', name: 'Carry handle', host: 'receiver', out: [[0, 0, 9]], dflt: 'ch_on', options: [none('No handle', 'The carry handle is taken off. The rifle is a little lighter and slimmer.'), brHandle()] }
    ]
  });
})();
