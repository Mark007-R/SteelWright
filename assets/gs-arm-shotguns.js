/* Gunsmith Bench · shotguns: SG-04 pump shotgun, SA-12 auto shotgun, DB-2 double barrel.
   The barrel line is y = 0 on all three. x = 0 is the front face of the receiver (SG-04, SA-12)
   or the flat face the barrels close against (DB-2). All three are made up for this page. */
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
  const RED = 0xd0473a;

  /* ---------- shared bits ---------- */
  /* move a finished list of shapes as one piece */
  const shift = (shapes, dx, dy, dz) => k.flat(shapes).map((s) => {
    const o = Object.assign({}, s);
    if (s.k === 'p') {
      const q = s.pos || [0, 0, 0];
      o.pos = [q[0] + dx, q[1] + dy, q[2] + dz];
    } else if (s.k === 'cy') {
      o.a = [s.a[0] + dx, s.a[1] + dy, s.a[2] + dz];
      o.b = [s.b[0] + dx, s.b[1] + dy, s.b[2] + dz];
    } else if (s.k === 'tb') {
      o.pts = s.pts.map((q) => [q[0] + dx, q[1] + dy, q[2] + dz]);
    } else {
      if (s.k === 'x' || s.k === 'r' || s.k === 'sp') { o.x0 = s.x0 + dx; o.x1 = s.x1 + dx; } else o.x = (s.x || 0) + dx;
      o.y = (s.y || 0) + dy;
      o.z = (s.z || 0) + dz;
    }
    return o;
  });
  /* one 12 gauge shell: brass base at (x, y, z), pointing along +X unless turned */
  const shell = (x, y, z, rot) => k.round('shell', x, y, z, rot);
  const UP = [0, 0, 90];
  /* half-width of an oval stock section, dy above or below its middle */
  const ovalAt = (hw, a, dy, p) => hw * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(dy) / a, p)), 1 / p);
  /* rubber butt pad on the end of a stock whose last section is lo..hi tall and hw half-wide; t = thickness */
  const pad = (x, lo, hi, hw, t, p) => {
    const q = p || 3;
    const a = (hi - lo) / 2;
    const c = (hi + lo) / 2;
    const n = Math.max(2, Math.floor((hi - lo - 3) / 1.5));
    return [
      LF([[x - 0.32, lo - 0.02, hi + 0.02, hw + 0.04, q], [x + 0.06, lo - 0.02, hi + 0.02, hw + 0.04, q]], 'black', { cap: 0.04 }),
      LF([[x - 0.3 - t, lo + 0.25, hi - 0.25, hw - 0.12, q + 0.4], [x - 0.3 - t * 0.5, lo + 0.03, hi - 0.03, hw, q], [x - 0.28, lo, hi, hw, q]], 'rubber', { cap: [0.45, 0.03] }),
      many(n, (i) => { const dy = (i - (n - 1) / 2) * 1.5; return B(t * 0.5, 0.1, 2 * ovalAt(hw, a, dy, q) + 0.04, x - 0.3 - t * 0.45, c + dy, 0, 'slot'); })
    ];
  };
  /* sling stud and loop hanging from the point (x, y) on an underside */
  const swivel = (x, y) => [
    C(0.24, 0.9, x, y - 0.25, 0, 'steel', 'y'),
    TB([[x - 0.55, y - 0.8, 0], [x + 0.55, y - 0.8, 0], [x + 0.75, y - 1.6, 0], [x, y - 2.1, 0], [x - 0.75, y - 1.6, 0]], 0.1, 'steel', { closed: true, tension: 0.5 })
  ];

  /* muzzle devices for a 12 gauge barrel (origin = the end of the barrel) */
  const gzChoke = () => opt('gz_choke', 'Choke', 'A short tube that squeezes the shot closer together, so it reaches further.', 60, { rng: 5, acc: 4 }, [
    L([[0, 0.93], [0, 1.16], [0.25, 1.3], [1.2, 1.3], [1.4, 1.2], [3.5, 1.15], [3.7, 1.03], [3.7, 0.88], [0.2, 0.88]], 0, 0, 0, 'steel'),
    L([[0.3, 1.3], [0.3, 1.34], [1.15, 1.34], [1.15, 1.3]], 0, 0, 0, 'knurl'),
    many(4, (i) => B(0.5, 0.3, 0.3, 3.55, Math.sin(i * Math.PI / 2) * 0.98, Math.cos(i * Math.PI / 2) * 0.98, 'slot', [-i * 90, 0, 0]))
  ]);
  const gzBrake = () => opt('gz_brake', 'Muzzle brake', 'Vents gas out of the sides to make the kick softer. The teeth on the front stop it slipping when you rest it on something.', 150, { ctl: 8, mob: -2 }, [
    L([[0, 0.93], [0, 1.4], [0.3, 1.55], [4.4, 1.55], [4.6, 1.45], [4.6, 1.0], [0.4, 1.0]], 0, 0, 0, 'steel'),
    [1.3, 2.5, 3.7].map((x) => [0, 60, 120].map((a) => B(0.7, 3.16, 0.55, x, 0, 0, 'slot', [a, 0, 0]))),
    many(8, (i) => { const a = i * Math.PI / 4; return B(1.0, 0.5, 0.5, 4.9, Math.sin(a) * 1.27, Math.cos(a) * 1.27, 'steel', [-i * 45, 0, 0]); })
  ]);

  /* ====================================================================================
     SG-04 pump shotgun
     ==================================================================================== */
  const TY = -2.95;      /* the magazine tube runs this far under the barrel line */
  const RING = 30.6;     /* where the barrel's guide ring sits on the tube */
  const SG_SIDE = [[-20.6, -4.2], [-0.4, -4.2], [-0.4, 0.95], [-17.2, 0.95], [-20.6, 0.42]];
  const sgBody = (top) => [[-1.7, -4.6, 0.4], [1.7, -4.6, 0.4], [1.7, top, 0.9], [-1.7, top, 0.9]];

  const sgReceiver = () => opt('rc', 'Receiver', 'The steel middle of the gun. It holds the trigger and the bolt, and shells are loaded in from below.', 1150, null, [
    /* flat-topped body; the last few centimetres of the top slope down to meet the stock */
    X(sgBody(1.85), -17.7, 0, 'blued'),
    X(sgBody(1.35), -21, -17.6, 'blued'),
    X([[-1.7, -1.2], [1.7, -1.2], [1.7, 1.0, 0.9], [-1.7, 1.0, 0.9]], -20.86, -17.455, 'blued', { y: 0.35, rot: [0, 0, 8.13] }),
    P(SG_SIDE, 0.15, 'blued', { z: 1.775, r: 0.3, bv: 0.05, holes: [[[-9.9, -1.0], [-2.4, -1.0], [-2.4, 0.85], [-9.9, 0.85]]], hr: 0.45 }),
    P(SG_SIDE, 0.15, 'blued', { z: -1.775, r: 0.3, bv: 0.05 }),
    RB(7.7, 2.0, 0.06, -6.15, -0.075, 1.7, 'slot', 0.4),
    /* loading port underneath, with the tail of the shell lifter and a shell lying in it */
    RB(10.2, 0.08, 2.5, -6.6, -4.59, 0, 'slot', 0.7, 'xz'),
    RB(2.4, 0.1, 1.9, -10.3, -4.62, 0, 'steel', 0.4, 'xz'),
    shell(-9.0, -3.78, 0),
    /* front face: where the barrel and the magazine tube go in */
    C(1.4, 0.06, 0, 0, 0, 'slot'), C(1.2, 0.06, 0, TY, 0, 'slot'),
    /* trigger group: plate, guard with a thick back end for the cross-bolt safety, trigger, action release */
    RB(8.8, 0.5, 1.7, -16.2, -4.55, 0, 'black', 0.2, 'xz'),
    P([[-20.6, -4.4], [-20.6, -6.5, 0.5], [-19.3, -8.3, 0.9], [-12.2, -8.3, 1.3], [-12.2, -4.4], [-12.62, -4.4], [-12.62, -7.88, 0.9], [-17.7, -7.88, 0.8], [-18.2, -6.9, 0.4], [-18.2, -4.4]], 1.5, 'black', { r: 0.05, bv: 0.12 }),
    k.trig(-15.4, -4.75, 2.3),
    C(0.36, 2.0, -19.4, -5.6, 0, 'steel', 'z'),
    C(0.385, 0.14, -19.4, -5.6, -0.9, 'shellRed', 'z'),
    RB(1.5, 0.45, 0.3, -12.5, -5.0, -0.95, 'steel', 0.15),
    pin(-12.9, -3.1, 3.7, 0.3), pin(-18.6, -2.0, 3.7, 0.3),
    both((s) => [C(0.14, 0.05, -12.9, -3.1, s * 1.9, 'slot', 'z'), C(0.14, 0.05, -18.6, -2.0, s * 1.9, 'slot', 'z')]),
    /* plugged screw holes for a sight rail */
    [-14.6, -12.4, -9.6, -7.4].map((x) => k.screwTop(x, 1.85, 0, 0.17)),
    D('SG-04', -15.4, -0.5, 1.85, 0.8), D('STEELWRIGHT', -15.4, -1.4, 1.85, 0.26), D('12 GA', -15.4, -1.85, 1.85, 0.26),
    D('SN GB 104 882', -5.2, -3.55, 1.85, 0.24),
    D('GB', -10.5, -1.6, -1.85, 1.6, { side: 'l', a: 0.45 })
  ]);

  const sgBolt = () => opt('sb', 'Bolt', 'A steel block that closes the back of the barrel for the shot. The pump handle moves it back and forward.', 300, null, [
    L([[-10.2, 0], [-10.2, 1.15], [-9.9, 1.3], [-2.6, 1.3], [-2.4, 1.15], [-2.4, 0.5], [-2.2, 0.5], [-2.2, 0]], 0, 0, 0, 'bare'),
    RB(8.6, 0.9, 2.3, -6.4, -1.75, 0, 'steel', 0.2),
    /* the flat you can see through the ejection port, with the claw that pulls the shell out */
    RB(7.0, 1.5, 0.3, -6.15, -0.075, 1.6, 'bare', 0.45),
    RB(2.0, 0.42, 0.16, -3.6, 0.25, 1.72, 'steel', 0.12),
    B(0.08, 1.5, 0.05, -7.6, -0.075, 1.755, 'slot'),
    C(0.22, 0.5, -10.3, 0, 0, 'steel')
  ]);

  const sgBarrel = (id, name, note, len, w, stats, rib) => {
    const xm = len;
    return opt(id, name, note, w, stats, [
      L([[-3.4, 1.03], [-3.4, 1.38], [-0.2, 1.38], [-0.2, 1.52], [0.7, 1.52], [0.9, 1.42], [9, 1.3], [14, 1.22], [xm - 0.3, 1.17], [xm, 1.1], [xm, 0.93], [4.4, 0.93], [3.8, 1.03], [-3.4, 1.03]], 0, 0, 0, 'blued'),
      /* the ring that slips over the magazine tube */
      L([[-0.9, 1.27], [-0.9, 1.62], [0.9, 1.62], [0.9, 1.27]], RING, TY, 0, 'blued'),
      RB(1.8, 1.4, 1.2, RING, -1.5, 0, 'blued', 0.2),
      rib ? [
        B(xm - 8.6, 0.16, 0.8, (xm + 7.4) / 2, 1.78, 0, 'blued'),
        many(Math.floor((xm - 10) / 6) + 1, (i) => B(0.7, 0.62, 0.4, 9 + i * 6, 1.46, 0, 'blued')),
        S(0.2, xm - 1.2, 1.98, 0, 'brass'), S(0.13, (xm + 8) / 2, 1.93, 0, 'bare')
      ] : [
        C(0.2, 0.3, xm - 1.3, 1.25, 0, 'blued', 'y'), S(0.23, xm - 1.3, 1.52, 0, 'brass')
      ],
      D('12 GA  CYL', 13, 0, 1.237, 0.3)
    ], { muzzle: [xm, 0, 0] });
  };

  const sgTube = (id, name, note, ext, w, stats) => opt(id, name, note, w, stats, [
    L([[-1.5, 1.08], [-1.5, 1.25], [31.5, 1.25], [31.5, 1.08], [-1.5, 1.08]], 0, TY, 0, 'blued'),
    /* the next shell waiting at the back of the tube (you see it once the tube is out) */
    shell(-1.3, TY, 0),
    C(1.06, 0.3, 30.75, TY, 0, 'steel'),
    ext ? [
      L([[31.2, 1.25], [31.2, 1.5], [33.1, 1.5], [33.3, 1.36], [33.3, 1.25]], 0, TY, 0, 'knurl'),
      L([[33.3, 1.0], [33.3, 1.33], [45.8, 1.33], [45.8, 1.14], [45.2, 1.14]], 0, TY, 0, 'blued'),
      C(1.12, 0.3, 45.05, TY, 0, 'steel'),
      /* clamp that ties the long tube to the barrel */
      both((s) => RB(1.5, 5.3, 0.34, 35.2, -1.42, s * 1.4, 'blued', 0.7)),
      C(0.22, 3.2, 35.2, -1.42, 0, 'steel', 'z'),
      both((s) => screw(35.2, -1.42, s * 1.57, 0.3))
    ] : null
  ], { cap: [ext ? 45.8 : 31.5, TY, 0] });

  const sgCap = () => opt('cp', 'Magazine cap', 'A screw cap on the end of the tube. It holds the barrel in place.', 40, null, [
    L([[0, 0], [0, 1.3], [0.2, 1.42], [1.7, 1.42], [1.9, 1.3], [2.4, 0.8], [2.5, 0]], 0, 0, 0, 'blued'),
    L([[0.5, 1.42], [0.5, 1.47], [1.6, 1.47], [1.6, 1.42]], 0, 0, 0, 'knurl'),
    swivel(1.1, -1.3)
  ]);

  /* pump handles: all ride on the tube and carry the two bars that push the bolt */
  const sgBars = () => [
    both((s) => B(17.6, 0.55, 0.2, -0.2, TY + 0.4, s * 1.36, 'steel')),
    L([[27.4, 1.27], [27.4, 1.5], [27.9, 1.5], [27.9, 1.27]], 0, TY, 0, 'steel'),
    L([[7.1, 1.27], [7.1, 1.6], [7.7, 1.6], [7.7, 1.27]], 0, TY, 0, 'steel')
  ];
  const cob = () => {
    const pts = [[7.6, 1.3], [7.6, 1.95], [8.0, 2.2]];
    for (let i = 0; i < 9; i += 1) {
      const x0 = 9.6 + i * 1.9;
      pts.push([x0, 2.2], [x0 + 0.2, 2.02], [x0 + 0.7, 2.02], [x0 + 0.9, 2.2]);
    }
    pts.push([27.0, 2.2], [27.4, 1.95], [27.4, 1.3]);
    return pts;
  };
  const SG_FORE = [
    opt('gf_wood', 'Wood fore-end', 'The handle you slide back and forward. Pull it back to throw out the empty shell, push it forward to load the next one.', 220, { ctl: 1 }, [
      L(cob(), 0, TY, 0, 'woodR'),
      sgBars()
    ]),
    opt('gf_poly', 'Polymer fore-end', 'The same pump handle made of ribbed plastic. A little lighter, and it does not mind rain.', 180, null, [
      LF([[7.4, TY - 2.5, -0.95, 2.35, 4], [8.6, TY - 2.2, -1.0, 2.1, 4.5], [18, TY - 2.15, -1.0, 2.05, 4.5], [26.4, TY - 2.25, -1.0, 2.12, 4.5], [28.2, TY - 2.5, -0.95, 2.32, 4]], 'poly', { cap: [0.25, 0.25] }),
      both((s) => many(8, (i) => RB(0.5, 1.8, 0.22, 11 + i * 1.9, TY - 0.1, s * 1.98, 'slot', 0.2))),
      sgBars()
    ]),
    opt('gf_light', 'Fore-end with light', 'A plastic pump handle with a torch built into the front. Press the pad on the side to light up what you point at.', 330, { mob: -2 }, [
      LF([[7.4, -5.5, -0.95, 2.35, 4], [8.6, -5.2, -1.0, 2.1, 4.5], [17, -5.3, -1.0, 2.1, 4.5], [22, -6.6, -1.0, 2.15, 4.5], [28.2, -6.9, -0.95, 2.2, 4.5]], 'poly', { cap: [0.25, 0.1] }),
      L([[28.0, 0.95], [28.0, 1.25], [28.55, 1.25], [28.55, 1.05], [28.3, 1.0]], 0, -5.6, 0, 'black'),
      C(1.02, 0.1, 28.3, -5.6, 0, 'lamp'),
      both((s) => RB(3.0, 1.1, 0.24, 17.5, -3.3, s * 2.02, 'rubber', 0.35)),
      both((s) => many(4, (i) => RB(0.5, 1.6, 0.22, 10 + i * 1.5, -3.2, s * 2.0, 'slot', 0.2))),
      sgBars()
    ])
  ];

  /* stocks: oval sections from the butt (rear) to the back of the receiver */
  const SG_STOCK = [[-50.5, -17.3, -4.5, 1.85, 3.0], [-46.0, -15.3, -3.95, 1.95, 2.8], [-40.0, -12.5, -3.1, 1.9, 2.6], [-36.0, -10.5, -2.6, 1.8, 2.6], [-33.0, -9.0, -2.2, 1.7, 2.6], [-31.5, -9.3, -1.95, 1.65, 2.6], [-29.5, -8.3, -2.2, 1.55, 2.5], [-27.0, -6.4, -2.35, 1.42, 2.4], [-24.5, -5.2, -1.3, 1.5, 2.8], [-22.5, -4.6, 0.65, 1.7, 3.4], [-21.0, -4.5, 1.35, 1.8, 4.2]];
  const sgStock = (m) => [
    LF(SG_STOCK, m, { cap: [0.25, 0.15] }),
    pad(-50.5, -17.3, -4.5, 1.85, 1.7, 3.0),
    swivel(-44.8, -14.7)
  ];
  const SG_STOCKS = [
    opt('gs_wood', 'Wood stock', 'The shoulder rest. It soaks up the kick and helps you point the gun.', 620, null, sgStock('wood')),
    opt('gs_poly', 'Polymer stock', 'The same shoulder rest made of lighter plastic.', 540, { mob: 2 }, [
      sgStock('poly'),
      both((s) => RB(2.6, 0.9, 0.3, -46.5, -6.6, s * 1.72, 'slot', 0.4))
    ]),
    opt('gs_shell', 'Stock with shell holder', 'A plastic shoulder rest with four spare shells clipped to its side, ready to grab.', 740, { mob: -2 }, [
      sgStock('poly'),
      RB(10.6, 3.6, 0.6, -42.6, -7.9, 2.0, 'black', 0.4),
      many(4, (i) => shell(-46.2 + i * 2.4, -11.2, 3.05, UP)),
      RB(10.6, 1.3, 0.2, -42.6, -7.9, 4.0, 'black', 0.3),
      [-47.8, -37.4].map((x) => RB(0.2, 1.3, 2.0, x, -7.9, 3.1, 'black', 0.3, 'yz'))
    ]),
    opt('gs_pg', 'Pistol grip', 'Only a hand grip, with no shoulder rest. Very short and easy to carry, but hard to control.', 240, { mob: 12, ctl: -14, acc: -6 }, [
      LF([[-23.8, -4.3, 0.2, 1.45, 3.6], [-22.4, -4.55, 1.0, 1.7, 4], [-21.0, -4.5, 1.35, 1.8, 4.2]], 'poly', { cap: [0.7, 0.15] }),
      LF([[-14.2, -28.2, -24.3, 1.3, 3.4], [-12.4, -28.0, -23.8, 1.5, 3], [-9.0, -26.8, -22.4, 1.55, 2.8], [-6.0, -25.6, -21.2, 1.5, 2.8], [-3.6, -24.6, -20.6, 1.4, 3.2]], 'grip', { axis: 'y', cap: [0.4, 0.3] }),
      TB([[-23.6, -1.2, 0.5], [-24.6, -1.2, 0], [-23.6, -1.2, -0.5]], 0.1, 'steel', { tension: 0.5 })
    ])
  ];

  const sgSide = () => opt('sd_shells', 'Six-shell carrier', 'A rack on the left side of the receiver that holds six spare shells where your hand can reach them.', 420, { mob: -3 }, [
    RB(16.4, 4.2, 0.3, -11.2, -1.6, -2.0, 'black', 0.3),
    RB(15.2, 2.2, 1.5, -10.9, -1.7, -2.85, 'poly', 0.35),
    many(6, (i) => shell(-16.8 + i * 2.36, -5.1, -3.2, UP)),
    screw(-12.9, -3.1, -2.15, 0.28), screw(-18.75, -0.3, -2.15, 0.28), screw(-3.7, -0.3, -2.15, 0.28)
  ]);

  /* a short sight rail that screws to the top of the receiver, with a sight on it */
  const sgRail = () => [
    RB(9.8, 0.5, 2.2, 0, 0.12, 0, 'black', 0.15), R(-4.7, 4.7, 0.3, 'black'),
    both((s) => [screw(-3.4, 0.14, s * 1.1, 0.15), screw(3.4, 0.14, s * 1.1, 0.15)])
  ];
  const onRail = (o) => opt(o.id, o.name, o.note + ' It sits on a short rail screwed to the top of the receiver.', o.w + 90, o.stats, [sgRail(), shift(o.shapes, 0, 1.22, 0)]);

  GS.ARMORY.add({
    id: 'shotgun', code: 'SG-04', label: 'Pump shotgun', cls: 'shotgun', sort: 10,
    spec: '12 gauge · pump action · 4 shells',
    base: { dmg: 88, rng: 18, acc: 36, ctl: 34, mob: 52 },
    slots: ['optic', 'muzzle', 'barrel', 'forend', 'tube', 'stock', 'side'],
    strip: ['optic', 'side', 'muzzle', 'cap', 'barrel', 'forend', 'bolt', 'tube', 'stock'],
    nodes: [
      { id: 'receiver', name: 'Receiver', options: [sgReceiver()] },
      { id: 'stock', name: 'Stock', host: 'receiver', out: [[-14, 0, 0]], dflt: 'gs_wood', options: SG_STOCKS },
      { id: 'tube', name: 'Magazine tube', host: 'receiver', out: [[30, 0, 0], [6, -19, 0]], needs: ['cap', 'barrel', 'forend'], dflt: 'gt_std', options: [
        sgTube('gt_std', '4-shell tube', 'A tube under the barrel that holds four shells in a row. A spring pushes them back toward the receiver.', false, 260, null),
        sgTube('gt_ext', '6-shell tube', 'A longer tube that holds six shells, so you reload less often. It suits the standard and long barrels best.', true, 370, { mob: -4 })
      ] },
      { id: 'cap', name: 'Magazine cap', host: 'tube', out: [[7, 0, 0]], options: [sgCap()] },
      { id: 'barrel', name: 'Barrel', host: 'receiver', out: [[16, 0, 0], [8, 11, 0]], needs: ['cap'], dflt: 'gb_std', options: [
        sgBarrel('gb_std', 'Standard barrel', 'The tube the shot travels down. A middle length for general use.', 47, 1000, null, false),
        sgBarrel('gb_short', 'Short barrel', 'A shorter tube. Faster to point in tight places, but the shot spreads out sooner.', 36, 820, { mob: 7, rng: -5, acc: -2 }, false),
        sgBarrel('gb_long', 'Long barrel with rib', 'A longer tube with a raised strip on top to aim along. It swings smoothly and reaches a little further.', 61, 1250, { rng: 6, acc: 4, mob: -7 }, true)
      ] },
      { id: 'forend', name: 'Fore-end', host: 'receiver', out: [[34, 0, 0], [26, -9, 0]], needs: ['barrel'], dflt: 'gf_wood', options: SG_FORE },
      { id: 'bolt', name: 'Bolt', host: 'receiver', out: [[13, 0, 0]], needs: ['barrel', 'forend'], options: [sgBolt()] },
      { id: 'optic', name: 'Optic', host: 'receiver', at: [-11, 1.85, 0], out: [[0, 9, 0]], dflt: 'none', options: [
        none('No optic', 'No sight fitted. You aim along the barrel using the small bead at the front.'),
        onRail(k.opDot()), onRail(k.opHolo())
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[8, 0, 0]], dflt: 'none', options: [
        none('Plain muzzle', 'Nothing on the end of the barrel.'),
        gzChoke(), gzBrake()
      ] },
      { id: 'side', name: 'Shell carrier', host: 'receiver', out: [[0, 0, -9]], dflt: 'none', options: [
        none('No carrier', 'Nothing on the side of the receiver.'),
        sgSide()
      ] }
    ]
  });

  /* ====================================================================================
     SA-12 auto shotgun
     ==================================================================================== */
  const SA_SKIN = [[-29.5, -1.75], [-0.4, -1.75], [-0.4, 1.25], [-29.5, 1.25]];
  const SA_GAS = 27.6;   /* middle of the gas block */

  const saReceiver = () => opt('rc', 'Receiver', 'The body of the gun. It holds the trigger and the grip, the magazine clicks into it, and the bolt runs back and forward inside.', 1500, null, [
    P([[-30, 1.5], [0, 1.5], [0, -2.4, 0.4], [-3.2, -2.6, 0.3], [-3.2, -5.6, 0.4], [-12.3, -5.2, 0.4], [-12.3, -4.2], [-20.4, -4.2], [-20.8, -4.6, 0.2], [-25.4, -4.6, 0.2], [-26.2, -3.8, 0.5], [-30, -2.6, 0.5]], 3.5, 'alu', { r: 0.12, bv: 0.14 }),
    P(SA_SKIN, 0.15, 'alu', { z: 1.825, r: 0.3, bv: 0.05, holes: [[[-11.8, -1.15], [-3.6, -1.15], [-3.6, 0.95], [-11.8, 0.95]]], hr: 0.4 }),
    P(SA_SKIN, 0.15, 'alu', { z: -1.825, r: 0.3, bv: 0.05 }),
    RB(8.5, 2.3, 0.06, -7.7, -0.1, 1.75, 'slot', 0.4),
    RB(8.3, 0.1, 3.0, -7.75, -5.42, 0, 'slot', 0.3, 'xz', [0, 0, -2.5]),
    C(1.4, 0.06, 0, 0, 0, 'slot'),
    RB(0.7, 5.2, 3.9, -30.25, -0.5, 0, 'steel', 0.5, 'yz'),
    /* the open top the bolt rides in (under the cover), and two rivets at the front */
    RB(27.6, 0.06, 2.7, -14.9, 1.49, 0, 'slot', 0.4, 'xz'),
    both((s) => [C(0.2, 0.08, -1.5, 0.75, s * 1.9, 'steel', 'z'), C(0.2, 0.08, -1.5, -1.25, s * 1.9, 'steel', 'z')]),
    /* trigger, guard, magazine paddle */
    k.guard(-20.4, -13.5, -4.0, -7.7, 0.4, 1.4, 'alu', 1.0),
    k.trig(-17.6, -4.2, 2.3),
    P([[-12.3, -4.3], [-12.95, -4.3], [-13.3, -6.3, 0.2], [-12.55, -6.5, 0.2]], 1.0, 'steel', { r: 0.1, bv: 0.08 }),
    /* grip */
    LF([[-13.4, -28.9, -24.6, 1.3, 3.4], [-11.8, -28.7, -24.2, 1.45, 3], [-8.6, -27.6, -23.0, 1.5, 2.8], [-6.0, -26.6, -21.8, 1.45, 2.8], [-4.5, -26.0, -21.0, 1.36, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    RB(4.4, 0.3, 2.5, -26.8, -13.55, 0, 'poly', 0.5, 'xz'),
    /* safety lever (right), its other end (left), bolt release (left), pins */
    C(0.5, 0.22, -22.2, -2.9, 1.8, 'steel', 'z'),
    RB(2.3, 0.55, 0.3, -21.2, -2.9, 1.95, 'steel', 0.22),
    C(0.45, 0.16, -22.2, -2.9, -1.79, 'steel', 'z'),
    B(0.7, 0.1, 0.05, -22.2, -2.9, -1.875, 'slot'),
    RB(1.0, 1.9, 0.32, -13.4, -2.9, -1.8, 'steel', 0.3),
    many(4, (i) => B(0.8, 0.07, 0.05, -13.4, -2.3 - i * 0.4, -1.97, 'slot')),
    pin(-15.6, -2.7, 3.5, 0.22), pin(-18.4, -2.3, 3.5, 0.22), pin(-27.6, -2.5, 3.5, 0.3),
    D('SAFE', -19.0, -2.9, 1.75, 0.24), D('FIRE', -21.2, -3.75, 1.75, 0.24, { c: RED, a: 0.9 }),
    D('SA-12', -22.5, 0.4, 1.9, 0.8), D('STEELWRIGHT  12 GA', -22.5, -0.5, 1.9, 0.26), D('SN GB 220 613', -22.5, -1.0, 1.9, 0.24),
    D('GB', -18, -0.2, -1.9, 1.7, { side: 'l', a: 0.45 })
  ]);

  const saCover = () => opt('cv', 'Top cover', 'The lid of the receiver. Lift it off to reach the bolt. The rail on top is where sights go.', 300, null, [
    X([[-1.9, 1.5, 0.1], [1.9, 1.5, 0.1], [1.9, 2.2, 0.5], [1.3, 2.7, 0.4], [-1.3, 2.7, 0.4], [-1.9, 2.2, 0.5]], -29.6, -0.5, 'alu'),
    R(-29.2, -0.9, 2.7, 'alu'),
    /* rear sight: a notch between two ears */
    both((s) => P([[-28.9, 3.6], [-27.3, 3.6], [-27.3, 4.3, 0.2], [-28.0, 4.75, 0.2], [-28.9, 4.3, 0.2]], 0.22, 'steel', { z: s * 0.62, r: 0.08, bv: 0.06 })),
    RB(1.6, 0.5, 1.5, -28.1, 3.85, 0, 'steel', 0.12),
    C(0.45, 0.5, -29.8, 2.1, 0, 'steel'),
    both((s) => many(4, (i) => RB(2.6, 0.3, 0.1, -24 + i * 5.6, 1.95, s * 1.9, 'slot', 0.15)))
  ]);

  const saBolt = () => opt('bc', 'Bolt carrier and spring', 'The moving heart of the gun. Gas from each shot pushes it back to throw out the empty shell, and the spring pushes it forward again with a fresh one.', 560, null, [
    RB(15.5, 2.5, 3.0, -9.9, 0.1, 0, 'bare', 0.5),
    RB(15.0, 1.0, 1.6, -9.9, 1.9, 0, 'bare', 0.3),
    L([[-2.4, 0], [-2.4, 1.0], [-1.1, 1.0], [-0.9, 0.85], [-0.9, 0]], 0, 0, 0, 'steel'),
    HX(1.08, 0.7, -1.3, 0, 0, 'steel', 'x', 8),
    /* the flat you can see through the ejection port */
    RB(7.9, 1.75, 0.3, -7.7, -0.1, 1.66, 'bare', 0.4),
    RB(2.2, 0.42, 0.14, -9.9, 0.3, 1.78, 'steel', 0.12),
    B(0.08, 1.75, 0.05, -8.4, -0.1, 1.815, 'slot'),
    /* charging handle */
    C(0.42, 1.7, -4.6, 0.3, 2.55, 'steel', 'z'),
    C(0.52, 0.7, -4.6, 0.3, 3.1, 'knurl', 'z'),
    /* return spring on its rod, lying in the open top of the receiver */
    C(0.2, 12, -23.4, 2.05, 0, 'steel'),
    SP(-29.2, -17.6, 0.5, 0.07, 2.05, 0, 'bare'),
    C(0.6, 0.3, -29.3, 2.05, 0, 'steel')
  ]);

  const saHandguards = () => [
    opt('hg_poly', 'Polymer handguard', 'A plastic cover around the barrel and the gas tube, so your front hand has a safe, cool place to hold.', 300, null, [
      LF([[0.08, -2.5, 2.9, 1.95, 4.5], [8, -2.45, 2.95, 2.0, 4.5], [20, -2.3, 2.9, 1.95, 4.5], [26.4, -2.0, 2.7, 1.8, 4.5]], 'poly', { cap: [0.15, 0.5] }),
      both((s) => many(5, (i) => RB(2.8, 0.5, 0.3, 4.2 + i * 4.4, 1.6, s * (i < 4 ? 1.87 : 1.79), 'slot', 0.25))),
      both((s) => many(5, (i) => RB(2.8, 0.5, 0.3, 4.2 + i * 4.4, -1.1, s * (i < 4 ? 1.87 : 1.79), 'slot', 0.25))),
      R(8.5, 17.5, -2.3, 'poly', { rot: [180, 0, 0] })
    ], { under: [13, -3.22, 0], side: [21.5, 0.3, 1.93] }),
    opt('hg_rail', 'Railed handguard', 'A metal cover with a rail on top and slots all round, so lights and grips can bolt on where you want them.', 460, { acc: 2, mob: -2 }, [
      X([[-1.95, -2.3, 0.4], [1.95, -2.3, 0.4], [1.95, 2.0, 0.3], [1.3, 2.7, 0.3], [-1.3, 2.7, 0.3], [-1.95, 2.0, 0.3]], 0.3, 26.6, 'alu', { hole: 1.45 }),
      R(0.5, 26.4, 2.7, 'alu'),
      both((s) => k.slots([5, 9.5, 14, 18.5, 23], -0.4, s * 1.95, 3.2)),
      k.slots([5, 9.5, 14, 18.5, 23], -2.3, 0, 3.2, 'xz'),
      both((s) => many(9, (i) => C(0.28, 0.1, 3.2 + i * 2.6, 1.3, s * 1.95, 'slot', 'z'))),
      both((s) => [screw(1.3, -1.3, s * 1.95, 0.24), screw(1.3, 0.4, s * 1.95, 0.24)])
    ], { under: [14, -2.3, 0], side: [23, -0.4, 1.95] })
  ];

  const saBarrel = (id, name, note, len, w, stats) => {
    const xm = len;
    const g = SA_GAS;
    return opt(id, name, note, w, stats, [
      L([[-2.6, 1.03], [-2.6, 1.5], [0.3, 1.5], [0.5, 1.32], [10, 1.26], [xm - 0.3, 1.2], [xm, 1.13], [xm, 0.93], [4.6, 0.93], [4.0, 1.03], [-2.6, 1.03]], 0, 0, 0, 'steel'),
      /* gas tube, gas block with its regulator knob, and the front sight on top */
      C(0.55, g + 0.6, (g - 0.6) / 2, 1.9, 0, 'steel'),
      RB(2.4, 3.8, 2.5, g, 0.65, 0, 'steel', 0.45),
      C(0.62, 0.9, g + 1.6, 1.9, 0, 'knurl'),
      pin(g - 0.6, -0.85, 2.5, 0.16), pin(g + 0.6, -0.85, 2.5, 0.16),
      RB(1.6, 0.4, 1.7, g, 2.62, 0, 'steel', 0.1),
      both((s) => P([[g - 0.8, 2.45], [g + 0.8, 2.45], [g + 0.8, 4.1, 0.3], [g + 0.2, 4.55, 0.3], [g - 0.8, 4.1, 0.3]], 0.24, 'steel', { z: s * 0.72, r: 0.08, bv: 0.06 })),
      C(0.11, 1.6, g, 3.4, 0, 'steel', 'y'),
      D('12 GA', (g + 2.6 + xm) / 2, 0, 1.21, 0.3)
    ], { muzzle: [xm, 0, 0] });
  };

  const SA_STOCKS = [
    opt('as_fixed', 'Fixed stock', 'A solid shoulder rest. It keeps the gun steady when it kicks.', 480, null, [
      P([[-30.6, 1.3], [-50.6, 1.3, 0.8], [-52.3, 0.4, 0.6], [-52.3, -10.6, 0.6], [-50.2, -11.2, 0.6], [-44, -6.2, 1.5], [-36.5, -4.4, 1.2], [-30.6, -3.4]], 3.3, 'poly', { r: 0.3, bv: 0.45, bs: 4, holes: [[[-40.5, -2.2], [-49.4, -1.8], [-49.9, -7.2], [-47.0, -6.6]]], hr: 0.7 }),
      RB(1.3, 12.0, 3.4, -52.85, -5.0, 0, 'rubber', 0.5),
      many(7, (i) => B(0.6, 0.1, 3.44, -52.95, -9.5 + i * 1.5, 0, 'slot')),
      both((s) => [C(0.55, 0.16, -34, -0.6, s * 1.66, 'steel', 'z'), C(0.33, 0.06, -34, -0.6, s * 1.72, 'slot', 'z')]),
      both((s) => k.grooves(-47.5, 6, 1.0, 0.5, 0.9, s * 1.66, 0, 0.16))
    ]),
    opt('as_fold', 'Folding stock', 'A light shoulder rest on a hinge. It swings to the side so the gun is shorter to carry.', 450, { mob: 4, ctl: -3 }, [
      RB(2.2, 3.8, 3.9, -31.7, -0.3, 0, 'steel', 0.4),
      C(0.35, 4.4, -32.3, -0.3, 1.75, 'steel', 'y'),
      C(0.95, 18.5, -42.0, 0.6, 0, 'alu'),
      CY([-33.2, -1.6, 0], [-50.4, -7.8, 0], 0.5, 'alu'),
      RB(9.0, 1.4, 2.7, -42.5, 1.6, 0, 'poly', 0.6),
      P([[-50.2, 2.0, 0.5], [-51.8, 2.0, 0.5], [-52.4, -9.8, 0.5], [-50.8, -9.8, 0.5]], 3.4, 'alu', { r: 0.3, bv: 0.3 }),
      RB(0.9, 11.6, 3.5, -52.5, -3.9, 0, 'rubber', 0.4, 'xy', [0, 0, -2.9]),
      many(6, (i) => B(0.5, 0.1, 3.54, -52.55 + (i - 2.5) * 0.076, -3.9 + (i - 2.5) * 1.5, 0, 'slot'))
    ]),
    opt('as_cap', 'End cap only', 'No shoulder rest at all, only a cap on the back with a loop for a sling. Very short, but it kicks hard.', 90, { mob: 10, ctl: -14, acc: -6 }, [
      RB(1.6, 4.8, 3.6, -31.3, -0.4, 0, 'poly', 0.7, 'yz'),
      TB([[-31.9, 0.6, 0.6], [-33.0, 0.6, 0], [-31.9, 0.6, -0.6]], 0.11, 'steel', { tension: 0.5 }),
      both((s) => screw(-31.3, -1.6, s * 1.8, 0.26))
    ])
  ];

  /* box magazines lean forward a little; the top shell shows when the magazine is out */
  const saLips = () => [
    RB(7.4, 0.5, 2.0, -7.75, -1.55, 0, 'poly', 0.2),
    shell(-11.15, -1.3, 0)
  ];
  const saBox = (id, name, note, drop, w, stats) => {
    const yb = -5.8 - drop;
    const dx = drop * 0.075;
    return opt(id, name, note, w, stats, [
      P([[-11.7, -1.8], [-3.8, -1.8], [-3.8, -5.8, 2], [-3.8 + dx, yb + 0.3, 0.4], [-11.7 + dx, yb - 0.3, 0.4], [-11.7, -5.8, 2]], 3.0, 'poly', { r: 0.2, bv: 0.25 }),
      both((s) => many(3, (i) => RB(0.6, drop - 2.2, 0.1, -9.9 + i * 2.15 + dx * 0.5, -5.8 - drop / 2, s * 1.5, 'ribbed', 0.25, 'xy', [0, 0, 4.3]))),
      RB(8.5, 1.0, 3.4, -7.75 + dx + 0.05, yb - 0.45, 0, 'poly', 0.35, 'xy', [0, 0, 4.3]),
      saLips()
    ]);
  };
  const SA_MAGS = [
    saBox('am_8', '8-shell magazine', 'A box that holds eight shells. A spring inside pushes them up into the gun one at a time.', 16, 560, null),
    saBox('am_5', '5-shell magazine', 'A short box that holds five shells. Lighter, and it stays out of the way.', 9.6, 380, { mob: 3 }),
    opt('am_drum', '20-shell drum', 'A big round drum that holds twenty shells. You hardly ever reload, but it is heavy and bulky.', 1500, { mob: -10, ctl: 2 }, [
      P([[-11.7, -1.8], [-3.8, -1.8], [-3.8, -8.6], [-11.7, -8.6]], 3.0, 'poly', { r: 0.2, bv: 0.2 }),
      L([[-4.2, 0], [-4.2, 7.4], [-3.8, 8.0], [3.8, 8.0], [4.2, 7.4], [4.2, 0]], -7.2, -15.2, 0, 'poly', 'z'),
      both((s) => [C(2.4, 0.3, -7.2, -15.2, s * 4.25, 'black', 'z'), C(0.7, 0.3, -7.2, -15.2, s * 4.45, 'steel', 'z')]),
      both((s) => many(6, (i) => RB(4.2, 0.6, 0.14, -7.2 + Math.cos(i * Math.PI / 3) * 4.7, -15.2 + Math.sin(i * Math.PI / 3) * 4.7, s * 4.22, 'black', 0.25, 'xy', [0, 0, i * 60]))),
      saLips()
    ])
  ];

  GS.ARMORY.add({
    id: 'autoshot', code: 'SA-12', label: 'Auto shotgun', cls: 'shotgun', sort: 20,
    spec: '12 gauge · gas operated · 8-shell box',
    base: { dmg: 80, rng: 20, acc: 40, ctl: 42, mob: 46 },
    slots: ['optic', 'muzzle', 'barrel', 'hguard', 'mag', 'stock', 'under', 'side'],
    strip: ['mag', 'optic', 'side', 'under', 'muzzle', 'stock', 'cover', 'bolt', 'hguard', 'barrel'],
    nodes: [
      { id: 'receiver', name: 'Receiver', options: [saReceiver()] },
      { id: 'cover', name: 'Top cover', host: 'receiver', out: [[0, 12, 0]], needs: ['mag'], options: [saCover()] },
      { id: 'bolt', name: 'Bolt carrier', host: 'receiver', out: [[-6, 0, 0], [-10, 8.5, 0]], needs: ['cover'], options: [saBolt()] },
      { id: 'hguard', name: 'Handguard', host: 'receiver', out: [[30, 0, 0], [32, -13, 0]], dflt: 'hg_poly', options: saHandguards() },
      { id: 'barrel', name: 'Barrel', host: 'receiver', out: [[14, 0, 0]], needs: ['hguard', 'bolt'], dflt: 'ab_std', options: [
        saBarrel('ab_std', 'Standard barrel', 'The tube the shot travels down. The block near the front taps off a little gas to work the action.', 47, 1100, null),
        saBarrel('ab_short', 'Short barrel', 'A shorter tube. Faster to point in tight places, but the shot spreads out sooner.', 33, 900, { mob: 7, rng: -5, acc: -2 })
      ] },
      { id: 'stock', name: 'Stock', host: 'receiver', out: [[-15, 0, 0]], dflt: 'as_fixed', options: SA_STOCKS },
      { id: 'mag', name: 'Magazine', host: 'receiver', out: [[0, -24, 0]], dflt: 'am_8', options: SA_MAGS },
      { id: 'optic', name: 'Optic', host: 'cover', at: [-13.5, 3.62, 0], out: [[0, 9, 0]], dflt: 'op_dot', options: [
        none('No optic', 'No extra sight fitted. You aim with the notch at the back and the post at the front.'),
        k.opDot(), k.opHolo()
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[8, 0, 0]], dflt: 'gz_brake', options: [
        none('Plain muzzle', 'Nothing on the end of the barrel.'),
        gzBrake(), gzChoke()
      ] },
      { id: 'under', name: 'Underbarrel', host: 'hguard', out: [[0, -9, 0]], dflt: 'none', options: [
        none('Nothing fitted', 'The space under the handguard is left empty.'),
        k.ubVert(), k.ubAngled()
      ] },
      { id: 'side', name: 'Side', host: 'hguard', out: [[0, 0, 10]], dflt: 'none', options: [
        none('Nothing fitted', 'The side of the handguard is left empty.'),
        k.sdLight()
      ] }
    ]
  });

  /* ====================================================================================
     DB-2 double barrel
     ==================================================================================== */
  const BZ = 1.4;        /* each barrel sits this far from the middle at the back */
  const TANG = 13.4;     /* slope of the top of the grip, in degrees */
  const tangY = (x) => -0.84 + (x + 9.55) * 0.238;   /* middle line of the top strap */

  const dbAction = () => opt('ac', 'Action', 'The steel heart of the gun. The barrels hinge on its front end and lock shut against its flat face, and the triggers and the opening lever live here.', 780, null, [
    P([[0, -1.15, 0.05], [0, 1.25, 0.5], [-1.7, 1.45, 0.8], [-3.3, 1.15, 0.8], [-4.7, 0.2, 0.6], [-5.6, 0.05, 0.2], [-5.6, -3.8, 0.3], [5.4, -3.45, 0.5], [7.3, -3.4, 1.0], [8.05, -2.3, 1.0], [7.3, -1.15, 1.0]], 5.5, 'steel', { r: 0.1, bv: 0.5, bs: 4 }),
    /* the two rounded shoulders behind the barrels, and the firing pin holes */
    both((s) => S(1.42, -1.6, 0, s * BZ, 'steel', [1.05, 1.06, 1.0])),
    both((s) => C(0.14, 0.05, 0, 0, s * BZ, 'slot')),
    /* hinge pin */
    pin(6.9, -2.3, 5.5, 0.5),
    both((s) => B(0.7, 0.1, 0.05, 6.9, -2.3, s * 2.79, 'slot')),
    /* top strap with the opening lever and the safety slide */
    RB(8.2, 0.35, 1.6, -9.55, -0.84, 0, 'steel', 0.7, 'xz', [0, 0, TANG]),
    C(0.62, 0.34, -6.4, tangY(-6.4) + 0.3, 0, 'steel', 'y', null, 0, [0, 0, TANG]),
    RB(4.6, 0.3, 0.8, -8.5, tangY(-8.5) + 0.33, 0, 'steel', 0.4, 'xz', [0, 0, TANG]),
    RB(1.6, 0.42, 1.25, -10.6, tangY(-10.6) + 0.37, 0, 'steel', 0.5, 'xz', [0, 0, TANG]),
    many(3, (i) => B(0.1, 0.06, 1.0, -11.0 + i * 0.4, tangY(-11.0 + i * 0.4) + 0.6, 0, 'slot', [0, 0, TANG])),
    RB(1.3, 0.3, 0.85, -12.6, tangY(-12.6) + 0.3, 0, 'steel', 0.3, 'xz', [0, 0, TANG]),
    many(3, (i) => B(0.08, 0.06, 0.7, -12.9 + i * 0.3, tangY(-12.9 + i * 0.3) + 0.47, 0, 'slot', [0, 0, TANG]))
  ]);

  const dbLock = (s) => opt(s > 0 ? 'lr' : 'll', s > 0 ? 'Right lock' : 'Left lock', s > 0
    ? 'A side plate with the hammer and spring for the right barrel behind it. Pulling the front trigger lets its hammer go.'
    : 'A side plate with the hammer and spring for the left barrel behind it. Pulling the back trigger lets its hammer go.', 120, null, [
    P([[6.2, -1.75, 0.3], [6.2, -2.95, 0.3], [-5.0, -3.25, 0.4], [-5.0, -0.5, 0.5], [-3.6, 0.4, 0.5], [-0.55, 0.7, 0.3], [-0.55, -1.75, 0.3]], 0.14, 'steel', { z: s * 2.82, r: 0.1, bv: 0.05 }),
    screw(-3.9, -0.45, s * 2.89, 0.3), screw(4.9, -2.35, s * 2.89, 0.24), screw(-1.4, -2.75, s * 2.89, 0.24),
    /* the spring and hammer on the inside */
    TB([[-4.5, -1.1, s * 2.55], [-1.3, -1.5, s * 2.55], [-4.3, -2.3, s * 2.55]], 0.11, 'bare', { tension: 0 }),
    C(0.75, 0.3, -1.6, -0.5, s * 2.58, 'bare', 'z'),
    /* engraving: the name between two wavy lines, and the maker's line in slanted letters */
    D('DB-2', 2.6, -2.38, s * 2.89, 0.62, { side: s > 0 ? 'r' : 'l' }),
    D('~~~~~~~~~~~~~~~~~~', 2.6, -1.98, s * 2.89, 0.34, { side: s > 0 ? 'r' : 'l', a: 0.5 }),
    D('~~~~~~~~~~~~~~~~~~', 2.6, -2.8, s * 2.89, 0.34, { side: s > 0 ? 'r' : 'l', a: 0.5 }),
    D('STEELWRIGHT', -2.75, -1.2, s * 2.89, 0.3, { side: s > 0 ? 'r' : 'l', font: 'italic bold' }),
    D(s > 0 ? '12 GA' : 'SN GB 77 041', -2.75, -1.72, s * 2.89, 0.24, { side: s > 0 ? 'r' : 'l' }),
    D('~~~~~~~~~~', -2.75, -2.15, s * 2.89, 0.34, { side: s > 0 ? 'r' : 'l', a: 0.5 })
  ]);

  const dbGuard = () => opt('tg', 'Trigger guard', 'A steel loop that keeps the two triggers from being knocked by accident. The front trigger fires the right barrel, the back one fires the left.', 90, null, [
    RB(5.6, 0.3, 1.5, -2.9, -3.8, 0, 'steel', 0.5, 'xz', [0, 0, 1.8]),
    RB(8.6, 0.3, 1.4, -9.8, -4.76, 0, 'steel', 0.5, 'xz', [0, 0, 14]),
    P([[-4.7, -3.6], [-4.9, -6.6, 1.3], [-12.6, -7.35, 1.3], [-13.5, -5.5], [-13.1, -5.4], [-12.3, -6.95, 1.0], [-5.25, -6.25, 1.0], [-5.1, -3.6]], 1.5, 'steel', { r: 0.05, bv: 0.12 }),
    Object.assign(k.trig(-7.5, -4.25, 1.9), { z: 0.38 }),
    Object.assign(k.trig(-10.2, -4.95, 1.75), { z: -0.38 })
  ]);

  /* wooden stocks: oval sections from the butt (rear) to the back of the action */
  const DB_FRONT = [[-19.5, -8.9, -3.05, 1.62, 2.5], [-17, -7.3, -2.6, 1.6, 2.5], [-14, -5.9, -1.95, 1.65, 2.6], [-11, -5.0, -1.25, 1.9, 3.0], [-8, -4.2, -0.56, 2.3, 3.6], [-5.6, -3.75, 0.0, 2.6, 4.5]];
  const DB_MID = [[-40, -15.2, -4.45, 1.95, 2.8], [-32, -11.9, -3.6, 1.9, 2.6], [-26, -9.55, -2.95, 1.8, 2.6], [-24.5, -9.15, -2.83, 1.76, 2.6], [-23, -9.5, -2.8, 1.72, 2.6], [-21.5, -9.9, -2.88, 1.68, 2.6]];
  const DB_STOCKS = [
    opt('ds_wood', 'Wood stock', 'The shoulder rest, cut from one piece of walnut with a thin plate on the end. It soaks up the kick and helps you point the gun.', 700, null, [
      LF([[-45, -17.6, -5.0, 1.85, 3.0]].concat(DB_MID, DB_FRONT), 'wood', { cap: [0.2, 0.1] }),
      LF([[-45.5, -17.5, -5.1, 1.8, 3.0], [-44.95, -17.6, -5.0, 1.87, 3.0]], 'black', { cap: [0.15, 0.02] }),
      C(0.28, 0.08, -45.52, -7.7, 0, 'steel'), C(0.28, 0.08, -45.52, -14.8, 0, 'steel'),
      swivel(-38, -14.3)
    ]),
    opt('ds_pad', 'Wood stock with recoil pad', 'The same walnut shoulder rest with a thick rubber pad on the end. The pad takes some of the sting out of the kick.', 760, { ctl: 5 }, [
      LF([[-43.6, -16.93, -4.85, 1.88, 3.0]].concat(DB_MID, DB_FRONT), 'wood', { cap: [0.2, 0.1] }),
      pad(-43.6, -16.93, -4.85, 1.88, 1.7, 3.0),
      swivel(-38, -14.3)
    ]),
    opt('ds_grip', 'Cut-down grip', 'The stock sawn off just behind the grip and wrapped in tape. The gun becomes very short and light, but it is hard to aim and it kicks hard.', 270, { mob: 12, ctl: -14, acc: -8 }, [
      LF([[-23.6, -9.7, -4.0, 1.45, 2.6], [-22.6, -9.95, -3.1, 1.66, 2.6], [-21.5, -9.9, -2.88, 1.68, 2.6]].concat(DB_FRONT), 'wood', { cap: [1.0, 0.1] }),
      LF([[-21.5, -9.99, -2.79, 1.77, 2.6], [-19.5, -8.99, -2.96, 1.71, 2.5], [-17, -7.39, -2.51, 1.69, 2.5], [-16, -6.92, -2.29, 1.71, 2.53]], 'tape', { cap: 0.04 })
    ])
  ];

  const dbForend = (id, name, note, wide, w, stats) => {
    const x1 = wide ? 30 : 26.5;
    const hw = wide ? 3.05 : 2.15;
    const hi = wide ? -0.35 : -0.85;
    return opt(id, name, note, w, stats, [
      RB(1.2, 2.3, wide ? 5.2 : 4.4, 8.75, -2.3, 0, 'steel', 0.5),
      LF([[9.2, -3.5, hi, hw, 3.6], [13, -3.55, hi, hw, 3.2], [x1 - 7, -3.4, hi - 0.03, hw * 0.94, 3], [x1, -2.7, hi - 0.1, hw * 0.72, 2.8]], 'wood', { cap: [0.15, 0.9] }),
      C(0.28, 0.5, x1 + 0.05, -1.9, 0, 'steel'),
      C(0.5, 0.12, 16, -3.56, 0, 'steel', 'y'), HX(0.2, 0.06, 16, -3.63, 0, 'slot', 'y')
    ]);
  };

  const dbBarrels = (id, name, note, len, w, stats, cut) => {
    const tan = (BZ - 1.26) / len;
    const yaw = Math.atan(tan) * 180 / Math.PI;
    const ribTop = (x) => 0.98 - 0.12 * (x - 0.4) / (len - 0.9);
    return opt(id, name, note, w, stats, [
      both((s) => L([[0, 1.12], [0, 1.45], [7.5, 1.4], [16, 1.27], [len - 0.3, 1.16], [len, cut ? 1.16 : 1.1], [len, 0.93], [8.2, 0.93], [7.4, 1.06], [0.16, 1.06], [0.16, 1.12], [0, 1.12]], 0, 0, s * BZ, 'blued', 'x', { rot: [0, s * yaw, 0] })),
      /* top rib to aim along, bottom rib, and the bead */
      P([[0.4, 0.25], [0.4, 0.98], [len - 0.5, 0.86], [len - 0.5, 0.25]], 1.0, 'blued', { r: 0.03, bv: 0.08 }),
      P([[10, -0.25], [len - 0.5, -0.25], [len - 0.5, -0.82], [10, -0.95]], 0.9, 'blued', { r: 0.03, bv: 0.08 }),
      cut ? null : [S(0.2, len - 1.0, ribTop(len - 1.0) + 0.12, 0, 'brass'), swivel(len - 22, -0.72)],
      /* hook under the back that swings on the hinge pin, loop for the fore-end, extractor */
      P([[0.3, -1.2], [5.9, -1.2], [5.9, -2.5, 0.3], [5.2, -3.0, 0.4], [3.6, -3.0], [3.3, -2.3, 0.3], [2.0, -2.3, 0.3], [1.7, -3.0], [0.3, -3.0]], 1.3, 'steel', { r: 0.12, bv: 0.1 }),
      RB(1.3, 1.1, 0.8, 18, -1.55, 0, 'blued', 0.25),
      RB(0.24, 1.3, 1.5, 0.16, -0.25, 0, 'bare', 0.3, 'yz'),
      D('12 GA  70 MM', 12, ribTop(12), 0, 0.26, { side: 't' }),
      D('STEELWRIGHT', 12, 0, BZ - 12 * tan + 1.332, 0.24)
    ]);
  };

  const dbShells = () => opt('sh', 'Two shells', 'Two 12 gauge shells, one for each barrel. They slide into the back of the barrels while the gun is open.', 90, null, [
    both((s) => shell(0.02, 0, s * BZ))
  ]);

  GS.ARMORY.add({
    id: 'double', code: 'DB-2', label: 'Double barrel', cls: 'shotgun', sort: 30,
    spec: '12 gauge · break action · 2 shells',
    base: { dmg: 94, rng: 14, acc: 30, ctl: 26, mob: 58 },
    slots: ['barrel', 'stock', 'forend'],
    strip: ['forend', 'barrel', 'shells', 'lockR', 'lockL', 'guard', 'stock'],
    nodes: [
      { id: 'action', name: 'Action', options: [dbAction()] },
      { id: 'stock', name: 'Stock', host: 'action', out: [[-12, 0, 0]], needs: ['guard'], dflt: 'ds_wood', options: DB_STOCKS },
      { id: 'guard', name: 'Trigger guard', host: 'action', out: [[0, -7, 0]], options: [dbGuard()] },
      { id: 'lockR', name: 'Right lock', host: 'action', out: [[0, 0, 7]], options: [dbLock(1)] },
      { id: 'lockL', name: 'Left lock', host: 'action', out: [[0, 0, -7]], options: [dbLock(-1)] },
      { id: 'forend', name: 'Fore-end', host: 'action', out: [[0, -5, 0], [10, -17, 0]], dflt: 'df_splinter', options: [
        dbForend('df_splinter', 'Slim fore-end', 'The wooden piece under the barrels that your front hand holds. It also keeps the barrels hooked on to the action. This slim one is light and quick.', false, 150, null),
        dbForend('df_wide', 'Wide fore-end', 'A wider, longer wooden piece that wraps part of the way up the barrels. It fills your hand and keeps your fingers off hot steel.', true, 250, { ctl: 4, mob: -2 })
      ] },
      { id: 'barrel', name: 'Barrels', host: 'action', out: [[4, -3, 0], [21, -7, 0]], needs: ['forend'], dflt: 'db_field', options: [
        dbBarrels('db_long', 'Long barrels', 'Two long tubes side by side, one for each shot. They swing smoothly and keep the shot together a little further out.', 71, 1400, { rng: 5, acc: 4, mob: -6 }, false),
        dbBarrels('db_field', 'Field barrels', 'Two tubes side by side, one for each shot. A middle length for general use.', 61, 1250, null, false),
        dbBarrels('db_sawn', 'Sawn-off barrels', 'The barrels cut short with a saw. Very easy to carry and swing, but the shot spreads wide and the kick is fierce.', 30, 720, { mob: 14, rng: -8, acc: -8, ctl: -6 }, true)
      ] },
      { id: 'shells', name: 'Shells', host: 'barrel', out: [[-2.7, 0, 0]], needs: ['barrel'], options: [dbShells()] }
    ]
  });
})();
