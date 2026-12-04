/* Gunsmith Bench · submachine guns and the bullpup rifle: SM-9, SM-45, MV-9 and BP-21.
   Each gun here has its own set of parts. The barrel line is y = 0; where x = 0 sits is noted at each gun. */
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
  const RED = { c: 0xd0473a, a: 0.9 };
  const REDL = { side: 'l', c: 0xd0473a, a: 0.9 };

  /* ---------- small features shared by the guns in this file ---------- */
  /* safety lever with its pivot, on the side face at z = s * face; the lever points to the muzzle */
  const lever = (x, y, face, s, len) => {
    const n = len || 1.9;
    return [
      C(0.5, 0.22, x, y, s * (face + 0.05), 'steel', 'z'),
      RB(n, 0.5, 0.3, x + n / 2 - 0.1, y, s * (face + 0.23), 'steel', 0.22)
    ];
  };
  /* push-button sling socket on a side face */
  const socket = (x, y, face, s) => [C(0.55, 0.16, x, y, s * face, 'steel', 'z'), C(0.33, 0.06, x, y, s * (face + 0.07), 'slot', 'z')];
  /* loose steel ring for a sling, seen as a circle from the side */
  const ring = (cx, cy, r) => TB(many(8, (i) => [cx + Math.cos(i * Math.PI / 4) * r, cy + Math.sin(i * Math.PI / 4) * r, 0]), 0.14, 'steel', { closed: true });
  /* magazine button inside a raised fence, on the right side face */
  const magButton = (x, y, face, m) => [
    P([[x - 0.9, y + 0.9], [x + 0.9, y + 0.9], [x + 0.9, y - 0.9], [x - 0.9, y - 0.9]], 0.14, m, { z: face + 0.05, r: 0.3, bv: 0.05, holes: [[[x - 0.5, y + 0.6], [x + 0.5, y + 0.6], [x + 0.5, y - 0.6], [x - 0.5, y - 0.6]]], hr: 0.22 }),
    RB(0.9, 1.1, 0.22, x, y, face + 0.05, 'steel', 0.22),
    many(3, (i) => B(0.62, 0.07, 0.05, x, y + 0.3 - i * 0.3, face + 0.17, 'slot'))
  ];
  /* rubber butt pad with grooves. (x, y) is the middle of its back face; lean (degrees) tips the top toward the muzzle */
  const pad = (x, y, t, h, w, lean) => {
    const a = lean || 0;
    const tn = Math.tan(a * Math.PI / 180);
    const n = Math.max(2, Math.floor((h - 2.0) / 1.4) + 1);
    return [
      RB(t, h, w, x + t / 2, y, 0, 'rubber', Math.min(0.45, t * 0.4), 'xy', [0, 0, -a]),
      many(n, (i) => { const yy = y - (n - 1) * 0.7 + i * 1.4; return B(0.08, 0.45, w + 0.02, x + (yy - y) * tn, yy, 0, 'slot', [0, 0, -a]); })
    ];
  };
  /* drum magazine face: hub and six spokes on both sides of a drum centred at (cx, cy) */
  const drumFace = (cx, cy, r, half) => both((s) => [
    C(r * 0.36, 0.3, cx, cy, s * (half + 0.05), 'black', 'z'),
    C(r * 0.11, 0.3, cx, cy, s * (half + 0.25), 'steel', 'z'),
    many(6, (i) => RB(r * 0.5, 0.45, 0.12, cx + Math.cos(i * Math.PI / 3) * r * 0.6, cy + Math.sin(i * Math.PI / 3) * r * 0.6, s * (half + 0.02), 'black', 0.2, 'xy', [0, 0, i * 60]))
  ]);

  /* =====================================================================
     SM-9 submachine gun. x = 0 is the front face of the receiver, where the handguard starts.
     ===================================================================== */
  const SEC9 = [[-1.5, -1.6], [1.5, -1.6], [1.5, 1.45], [1.05, 2.2], [-1.05, 2.2], [-1.5, 1.45]];
  const SKIN9 = [[-21.6, -1.42], [-0.3, -1.42], [-0.3, 1.3], [-21.6, 1.3]];

  const smgLower = () => opt('lw', 'Lower receiver', 'The plastic body under the gun. It holds the trigger and the grip, and the magazine pushes up into the well at the front.', 380, null, [
    P([[-22.2, -1.6], [-5.6, -1.6], [-5.6, -4.75], [-13.3, -4.75], [-13.6, -5.1, 0.2], [-18.3, -5.1, 0.2], [-19.2, -4.4, 0.6], [-21.7, -3.3, 1.0], [-22.2, -2.5, 0.3]], 3.1, 'poly', { r: 0.15, bv: 0.2 }),
    P([[-6.25, -1.6], [-0.75, -1.6], [-0.55, -7.9, 0.5], [-6.5, -7.6, 0.5]], 3.3, 'poly', { r: 0.15, bv: 0.25 }),
    RB(3.5, 0.1, 2.45, -3.5, -7.74, 0, 'slot', 0.3, 'xz', [0, 0, -2.9]),
    /* openings in the top deck, seen when the upper receiver is off */
    RB(3.4, 0.06, 2.4, -3.45, -1.6, 0, 'slot', 0.3, 'xz'),
    RB(8.0, 0.06, 1.5, -12.6, -1.6, 0, 'slot', 0.3, 'xz'),
    both((s) => P([[-5.7, -4.3], [-1.35, -4.3], [-1.2, -7.2, 0.4], [-5.9, -6.95, 0.4]], 0.1, 'grip', { z: s * 1.66, r: 0.3, bv: 0.04 })),
    /* trigger and guard */
    P([[-6.4, -6.85], [-6.4, -7.5], [-15.0, -7.35, 0.25], [-15.0, -6.7, 0.25]], 1.5, 'poly', { r: 0.1, bv: 0.14 }),
    k.trig(-11.2, -4.75, 1.8),
    /* grip */
    LF([[-14.7, -21.2, -17.2, 1.3, 3.4], [-13.2, -21.05, -16.8, 1.48, 3], [-10.2, -20.1, -15.6, 1.52, 2.8], [-7.2, -19.2, -14.5, 1.48, 2.8], [-5.0, -18.5, -13.6, 1.4, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    RB(4.3, 0.3, 2.6, -19.2, -14.85, 0, 'poly', 0.5, 'xz'),
    /* controls: safety on both sides, magazine button on the right, bolt release on the left */
    both((s) => lever(-15.6, -2.9, 1.55, s)),
    magButton(-7.7, -3.4, 1.55, 'poly'),
    RB(2.2, 0.55, 0.22, -7.6, -3.8, -1.6, 'steel', 0.2),
    RB(0.9, 1.35, 0.34, -8.4, -2.45, -1.66, 'steel', 0.25),
    many(3, (i) => B(0.62, 0.07, 0.05, -8.4, -2.1 - i * 0.3, -1.84, 'slot')),
    pin(-1.3, -2.3, 3.3, 0.34), pin(-20.6, -2.5, 3.1, 0.34), pin(-11.4, -3.6, 3.1, 0.18), pin(-13.2, -3.9, 3.1, 0.18),
    C(0.15, 0.05, -1.3, -2.3, 1.7, 'slot', 'z'), C(0.15, 0.05, -20.6, -2.5, 1.6, 'slot', 'z'),
    D('SAFE', -12.6, -2.9, 1.55, 0.26), D('FIRE', -15.6, -3.8, 1.55, 0.26, RED),
    D('SAFE', -12.6, -2.9, -1.55, 0.26, { side: 'l' }), D('FIRE', -15.6, -3.8, -1.55, 0.26, REDL),
    D('SM-9', -3.5, -2.45, 1.65, 0.7), D('STEELWRIGHT  CAL 9 MM', -3.5, -3.2, 1.65, 0.26), D('SN GB 090 312', -3.5, -3.6, 1.65, 0.26)
  ]);

  const smgUpper = () => opt('up', 'Upper receiver', 'The metal top half. The bolt slides back and forward inside it, and the rail on top holds the sights.', 620, null, [
    X(SEC9, -22.0, 0, 'alu', { r: 0.25 }),
    P(SKIN9, 0.14, 'alu', { z: 1.57, r: 0.25, bv: 0.05, holes: [[[-6.4, -0.45], [-1.6, -0.45], [-1.6, 0.95], [-6.4, 0.95]]], hr: 0.25 }),
    P(SKIN9, 0.14, 'alu', { z: -1.57, r: 0.25, bv: 0.05 }),
    RB(4.9, 1.5, 0.06, -4.0, 0.25, 1.5, 'slot', 0.2),
    /* case deflector behind the ejection port */
    P([[-8.7, -0.3], [-6.9, -0.5], [-6.9, 1.0], [-8.7, 0.8]], 0.8, 'alu', { z: 1.78, r: 0.2, bv: 0.28 }),
    R(-21.7, -0.2, 2.2, 'alu'),
    k.flipSight(-19.6, 3.12, false),
    C(1.25, 0.6, 0.25, 0, 0, 'steel'),
    /* open ends of the tube, seen when the barrel or the stock is off */
    C(1.06, 0.05, 0.56, 0, 0, 'slot'),
    C(1.3, 0.06, -22.0, 0, 0, 'slot'),
    both((s) => [B(9.5, 0.1, 0.05, -15.0, 0.85, s * 1.645, 'slot'), B(9.5, 0.1, 0.05, -15.0, -0.75, s * 1.645, 'slot')]),
    both((s) => screw(-20.6, 0.05, s * 1.64, 0.26)),
    D('CAL 9 MM', -12.0, 0.05, 1.64, 0.32),
    D('STEELWRIGHT', -13.0, 0.05, -1.64, 0.4, { side: 'l' })
  ]);

  const smgCharge = () => opt('ch', 'Charging handle', 'A knob on the left side. Pull it back to move the bolt and load the first round. It stays still while the gun fires.', 60, null, [
    C(0.4, 1.3, 9.9, 1.0, -2.1, 'steel', 'z'),
    C(0.62, 1.0, 9.9, 1.0, -3.1, 'knurl', 'z'),
    B(8.6, 0.46, 0.3, 5.9, 1.0, -1.25, 'steel')
  ]);

  const smgBolt = () => opt('bt', 'Bolt and spring', 'A heavy steel block with a long spring behind it. Its weight alone holds the back of the barrel shut for each shot.', 560, null, [
    L([[-11.5, 0], [-11.5, 1.15], [-11.2, 1.25], [-4.0, 1.25], [-4.0, 1.1], [-3.4, 1.1], [-3.4, 1.25], [-1.6, 1.25], [-1.4, 1.0], [-1.1, 1.0], [-1.1, 0]], 0, 0, 0, 'bare'),
    C(0.52, 0.08, -1.08, 0, 0, 'slot'),
    /* the flat you can see through the ejection port, with the claw that pulls the case out */
    RB(4.5, 1.1, 0.34, -4.0, 0.25, 1.4, 'bare', 0.3),
    RB(1.5, 0.3, 0.06, -2.5, 0.25, 1.58, 'steel', 0.1),
    C(0.22, 10.4, -16.5, 0, 0, 'steel'),
    SP(-21.3, -11.6, 0.62, 0.075, 0, 0, 'bare', 17),
    C(1.15, 0.7, -21.45, 0, 0, 'rubber')
  ]);

  const smgGuard = () => opt('hg', 'Handguard', 'A metal cover around the barrel, so your front hand has a safe place to hold. Grips and lights bolt on to its slots.', 240, null, [
    X(SEC9, 0.06, 12.6, 'alu', { r: 0.25, hole: 1.3 }),
    R(0.2, 12.4, 2.2, 'alu'),
    both((s) => RB(9.6, 0.5, 0.08, 6.0, 1.0, s * 1.5, 'slot', 0.22)),
    both((s) => k.slots([3.6, 8.4], -0.55, s * 1.5, 3.2)),
    k.slots([3.6, 8.4], -1.6, 0, 3.2, 'xz'),
    k.flipSight(10.4, 3.12, true),
    both((s) => [screw(1.0, -0.55, s * 1.5, 0.22), screw(11.6, -0.55, s * 1.5, 0.22)])
  ], { under: [6.2, -1.6, 0], side: [8.4, -0.55, 1.5] });

  const smgBarrel = (id, name, note, len, w, stats) => {
    const xm = len - 1.0;
    return opt(id, name, note, w, stats, [
      L([[-1.0, 0.5], [-1.0, 1.05], [0.9, 1.05], [0.9, 1.22], [1.5, 1.22], [1.5, 0.86], [xm - 3.6, 0.82], [xm - 1.5, 0.82], [xm - 1.4, 0.72], [xm, 0.72], [xm, 0.46], [xm - 1.0, 0.46]], 0, 0, 0, 'steel'),
      /* three lugs for a quick-fit muzzle device, and a lock ring on the thread */
      HX(1.14, 0.7, xm - 2.5, 0, 0, 'steel', 'x', 3),
      L([[xm - 1.35, 0.72], [xm - 1.35, 0.92], [xm - 0.5, 0.92], [xm - 0.5, 0.72]], 0, 0, 0, 'knurl'),
      D('9X19', xm - 4.6, 0.83, 0, 0.26, { side: 't' })
    ], { muzzle: [xm, 0, 0] });
  };

  const backPlate9 = () => RB(0.5, 3.9, 3.1, -22.25, 0.3, 0, 'steel', 0.6, 'yz');
  const smgStocks = () => [
    opt('st_tele', 'Telescoping stock', 'A shoulder rest on two steel rods. Pull it out to shoot, push it in to make the gun short.', 380, null, [
      backPlate9(),
      both((s) => [C(0.36, 17.4, -31.2, 0.9, s * 1.12, 'steel'), C(0.52, 0.9, -22.95, 0.9, s * 1.12, 'steel')]),
      P([[-39.4, 2.3, 0.5], [-41.3, 2.3, 0.6], [-41.9, -8.4, 0.6], [-39.9, -8.6, 0.5], [-39.4, -1.6, 0.6]], 3.3, 'poly', { r: 0.3, bv: 0.4, bs: 4 }),
      pad(-42.5, -3.05, 0.9, 10.9, 3.4, 3.2),
      RB(1.5, 0.6, 1.2, -40.3, -0.4, 1.7, 'steel', 0.2)
    ]),
    opt('st_fold', 'Folding stock', 'A light plastic shoulder rest on a hinge. It swings round to lie flat along the left side when you carry the gun.', 330, { mob: 2, ctl: -1 }, [
      backPlate9(),
      RB(1.9, 3.3, 3.1, -23.35, 0.3, 0, 'steel', 0.4),
      C(0.32, 3.7, -23.6, 0.3, -1.25, 'steel', 'y'),
      C(0.5, 0.3, -23.6, 2.2, -1.25, 'steel', 'y'),
      P([[-24.3, 1.9, 0.3], [-40.1, 2.0, 0.8], [-41.3, 1.1, 0.6], [-41.9, -8.6, 0.5], [-39.8, -9.0, 0.6], [-35.9, -3.0, 1.4], [-24.3, -1.3, 0.3]], 2.6, 'poly', { r: 0.3, bv: 0.4, bs: 4, holes: [[[-27.4, 0.9], [-38.3, 0.95], [-38.9, -1.9], [-35.5, -1.9], [-27.4, -0.6]]], hr: 0.45 }),
      pad(-42.5, -3.75, 0.9, 10.6, 2.8, 3.5),
      both((s) => socket(-40.1, 0.4, 1.3, s))
    ]),
    opt('st_cap', 'End cap', 'No shoulder rest at all, just a cap with a ring for a sling. Very small, but hard to hold steady.', 90, { mob: 10, ctl: -14, acc: -8 }, [
      backPlate9(),
      L([[-23.3, 0], [-23.3, 0.9], [-23.0, 1.2], [-22.5, 1.3], [-22.5, 0]], 0, 0.3, 0, 'steel'),
      RB(0.7, 0.5, 0.5, -23.45, 0.3, 0, 'steel', 0.15),
      ring(-24.1, 0.3, 0.8)
    ])
  ];

  const lips9 = () => [RB(3.0, 0.4, 1.4, -3.45, -1.05, 0, 'stamped', 0.15), k.round('pistol', -4.95, -0.95, 0)];
  const stick9 = (id, name, note, bot, marks, w, stats) => opt(id, name, note, w, stats, [
    P([[-5.05, -1.2], [-1.85, -1.2], [-1.85, bot, 0.25], [-5.05, bot, 0.25]], 2.2, 'stamped', { r: 0.12, bv: 0.16 }),
    both((s) => RB(0.5, -bot - 9.4, 0.08, -3.1, (bot - 8.6) / 2, s * 1.1, 'stamped', 0.2)),
    marks.map((n, i) => [C(0.15, 0.05, -4.6, -10.0 - i * 4.5, 1.1, 'slot', 'z'), D(String(n), -4.1, -10.0 - i * 4.5, 1.1, 0.3)]),
    RB(3.8, 0.7, 2.6, -3.45, bot - 0.25, 0, 'poly', 0.25),
    lips9()
  ]);
  const smgMags = () => [
    stick9('mg_30', '30-round magazine', 'A long steel box that holds the rounds. A spring inside pushes them up into the gun one at a time.', -22.2, [10, 20, 30], 240, null),
    stick9('mg_20', '20-round magazine', 'A shorter box. It holds fewer rounds, but it is lighter and does not get in the way.', -15.2, [10], 170, { mob: 3 }),
    opt('mg_drum', '50-round drum', 'A round drum that holds the most rounds. Fewer reloads, but it is heavy and bulky.', 760, { mob: -9, ctl: 2 }, [
      P([[-5.05, -1.2], [-1.85, -1.2], [-1.85, -10.0], [-5.05, -10.0]], 2.2, 'stamped', { r: 0.12, bv: 0.16 }),
      L([[-2.3, 0], [-2.3, 4.6], [-2.0, 5.0], [-1.0, 5.1], [1.0, 5.1], [2.0, 5.0], [2.3, 4.6], [2.3, 0]], -3.45, -13.8, 0, 'poly', 'z'),
      drumFace(-3.45, -13.8, 5.1, 2.3),
      lips9()
    ])
  ];

  GS.ARMORY.add({
    id: 'smg', code: 'SM-9', label: 'Submachine gun', cls: 'smg', sort: 10,
    spec: '9 mm · blowback · 30 rounds',
    base: { dmg: 36, rng: 34, acc: 50, ctl: 66, mob: 82 },
    slots: ['optic', 'muzzle', 'barrel', 'under', 'side', 'mag', 'stock'],
    strip: ['mag', 'optic', 'side', 'under', 'muzzle', 'stock', 'upper', 'charge', 'bolt', 'hguard', 'barrel'],
    nodes: [
      { id: 'lower', name: 'Lower receiver', options: [smgLower()] },
      { id: 'upper', name: 'Upper receiver', host: 'lower', out: [[0, 13, 0]], needs: ['mag'], options: [smgUpper()] },
      { id: 'charge', name: 'Charging handle', host: 'upper', out: [[0, 0, -7]], needs: ['upper'], options: [smgCharge()] },
      { id: 'bolt', name: 'Bolt and spring', host: 'upper', out: [[-25, 0, 0]], needs: ['upper', 'charge', 'stock'], options: [smgBolt()] },
      { id: 'hguard', name: 'Handguard', host: 'upper', out: [[16, 0, 0], [18, -11, 0]], needs: ['charge'], options: [smgGuard()] },
      { id: 'barrel', name: 'Barrel', host: 'upper', out: [[15, 0, 0]], needs: ['hguard', 'bolt'], dflt: 'bl_std', options: [
        smgBarrel('bl_std', 'Standard barrel', 'The tube the bullet travels down. This length gives the best mix of reach and easy handling.', 20, 420, null),
        smgBarrel('bl_short', 'Short barrel', 'A shorter tube that ends level with the handguard. Handy in tight places, but the bullet does not reach as far.', 14, 330, { mob: 5, rng: -6, dmg: -2 })
      ] },
      { id: 'stock', name: 'Stock', host: 'upper', out: [[-14, 0, 0], [-16, -10, 0]], dflt: 'st_tele', options: smgStocks() },
      { id: 'mag', name: 'Magazine', host: 'lower', out: [[0, -17, 0]], dflt: 'mg_30', options: smgMags() },
      { id: 'optic', name: 'Optic', host: 'upper', at: [-11.5, 3.12, 0], out: [[0, 9, 0]], dflt: 'op_holo', options: [
        none('No optic', 'No sight fitted. You aim with the two small fold-down sights on the rail.'),
        k.opDot(), k.opHolo(), k.opPrism()
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[8, 0, 0]], dflt: 'mz_flash', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'),
        k.mzFlash(0.85), k.mzComp(0.8), k.mzSupp(16, 1.75, 'GB QD-9')
      ] },
      { id: 'under', name: 'Underbarrel', host: 'hguard', out: [[0, -8, 0]], dflt: 'ub_stop', options: [
        none('Nothing fitted', 'The space under the handguard is left empty.'),
        k.ubVert(), k.ubAngled(), k.ubStop()
      ] },
      { id: 'side', name: 'Side rail', host: 'hguard', out: [[0, 0, 9]], dflt: 'sd_light', options: [
        none('Nothing fitted', 'The side of the handguard is left empty.'),
        k.sdLight(), k.sdLaser()
      ] }
    ]
  });

  /* =====================================================================
     SM-45 heavy submachine gun. A tall plastic body with a metal cover on top.
     The body's front face is at x = 3.2 and its back end is at x = -24.
     ===================================================================== */
  const SEC45 = [[-1.8, 1.4], [1.8, 1.4], [1.8, 2.55], [1.3, 3.1], [-1.3, 3.1], [-1.8, 2.55]];
  const SEC45S = [[-1.75, -1.9], [1.75, -1.9], [1.75, 0.95], [1.3, 1.4], [-1.3, 1.4], [-1.75, 0.95]];
  const SKIN45 = [[-23.2, -1.2], [2.6, -1.2], [2.6, 1.15], [-23.2, 1.15]];

  const hvBody = () => opt('bd', 'Body', 'One deep plastic shell. It holds the trigger, the grip and the magazine well, and the heavy bolt works inside it.', 820, null, [
    P([[-24.0, 1.4], [3.2, 1.4], [3.2, -2.4, 0.5], [2.6, -3.5, 0.4], [-2.2, -3.5, 0.3], [-2.0, -9.9, 0.6], [-8.6, -9.5, 0.6], [-8.4, -5.3, 0.4], [-14.5, -5.3], [-14.9, -5.7, 0.2], [-19.9, -5.7, 0.2], [-20.9, -4.9, 0.6], [-23.4, -3.4, 1.0], [-24.0, -2.0, 0.4]], 4.0, 'poly', { r: 0.2, bv: 0.3, bs: 4 }),
    P(SKIN45, 0.16, 'poly', { z: 2.07, r: 0.3, bv: 0.05, holes: [[[-8.2, -0.7], [-3.6, -0.7], [-3.6, 0.9], [-8.2, 0.9]]], hr: 0.25 }),
    P(SKIN45, 0.16, 'poly', { z: -2.07, r: 0.3, bv: 0.05 }),
    RB(4.7, 1.7, 0.06, -5.9, 0.1, 2.0, 'slot', 0.2),
    RB(4.0, 0.1, 3.2, -5.45, -9.7, 0, 'slot', 0.3, 'xz', [0, 0, -3.5]),
    /* the channel the bolt runs in, seen when the top cover is off; and the hole for the barrel */
    RB(20.0, 0.06, 2.9, -13.4, 1.4, 0, 'slot', 0.3, 'xz'),
    C(1.45, 0.06, 3.2, 0, 0, 'slot'),
    both((s) => P([[-8.0, -5.9], [-2.75, -5.9], [-2.55, -9.25, 0.4], [-8.1, -8.9, 0.4]], 0.1, 'grip', { z: s * 2.01, r: 0.3, bv: 0.04 })),
    /* short rail under the front block, and one accessory slot on each side of it */
    R(-2.0, 2.4, -3.5, 'poly', { rot: [180, 0, 0] }),
    both((s) => k.slots([0.5], -2.35, s * 2.0, 3.2)),
    /* trigger, guard and the magazine paddle hanging behind the well */
    k.trig(-12.4, -5.3, 2.2),
    P([[-8.5, -8.2], [-8.5, -8.85], [-16.7, -8.65, 0.25], [-16.7, -8.0, 0.25]], 1.7, 'poly', { r: 0.1, bv: 0.14 }),
    P([[-8.75, -8.9], [-8.75, -10.5, 0.3], [-9.6, -10.8, 0.3], [-9.9, -8.9]], 2.4, 'steel', { r: 0.1, bv: 0.12 }),
    LF([[-15.6, -22.9, -18.6, 1.4, 3.6], [-14.0, -22.7, -18.2, 1.55, 3.2], [-11.0, -21.7, -17.1, 1.6, 3], [-8.0, -20.7, -16.0, 1.55, 3], [-5.6, -19.9, -14.9, 1.5, 3.6]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    RB(4.6, 0.3, 2.8, -20.75, -15.75, 0, 'poly', 0.5, 'xz'),
    /* fire selector on both sides: S safe, 1 single shots, A automatic */
    both((s) => lever(-17.2, -3.0, 2.0, s, 1.7)),
    D('S', -15.0, -3.0, 2.0, 0.36), D('1', -17.2, -2.05, 2.0, 0.36), D('A', -18.6, -3.0, 2.0, 0.36, RED),
    D('S', -15.0, -3.0, -2.0, 0.36, { side: 'l' }), D('1', -17.2, -2.05, -2.0, 0.36, { side: 'l' }), D('A', -18.6, -3.0, -2.0, 0.36, REDL),
    both((s) => [screw(-22.4, -2.0, s * 2.0, 0.3), screw(-12.6, -1.9, s * 2.0, 0.3), screw(-1.7, -1.8, s * 2.0, 0.3)]),
    pin(-12.5, -3.7, 4.0, 0.2), pin(-14.3, -3.3, 4.0, 0.2),
    RB(1.0, 2.0, 0.36, -10.2, -2.9, -2.12, 'steel', 0.3),
    both((s) => socket(-21.8, 0, 2.15, s)),
    both((s) => [B(11.0, 0.12, 0.05, -15.2, 0.6, s * 2.155, 'slot'), B(11.0, 0.12, 0.05, -15.2, -0.65, s * 2.155, 'slot')]),
    D('SM-45', -5.3, -2.55, 2.0, 0.84), D('STEELWRIGHT  CAL .45', -5.3, -3.6, 2.0, 0.28), D('SN GB 045 118', -5.3, -4.05, 2.0, 0.28),
    D('SM-45', -5.3, -3.2, -2.0, 0.84, { side: 'l' })
  ]);

  const hvCover = () => opt('cv', 'Top cover', 'The metal lid over the working parts. It carries the sight rail, and it lifts off so you can reach the bolt.', 420, null, [
    X(SEC45, -24.0, 4.6, 'alu', { r: 0.22 }),
    R(-23.6, 4.4, 3.1, 'alu'),
    both((s) => RB(12.5, 0.45, 0.08, -4.0, 2.0, s * 1.8, 'slot', 0.2)),
    k.flipSight(-21.4, 4.02, false), k.flipSight(2.4, 4.02, true),
    both((s) => screw(-22.6, 2.0, s * 1.8, 0.24)),
    RB(0.9, 0.7, 1.8, -24.15, 2.0, 0, 'steel', 0.25),
    D('CAL .45', -16.5, 2.0, 1.8, 0.32)
  ]);

  const hvCharge = () => opt('ch', 'Charging handle', 'A flat handle on the left side of the cover. Pull it back to load the first round, then it folds flat again.', 70, null, [
    C(0.34, 0.9, 1.2, 2.0, -2.2, 'steel', 'z'),
    RB(2.4, 0.85, 0.45, 0.3, 2.0, -2.85, 'black', 0.25),
    k.grooves(-0.4, 4, 0.4, 2.0, 0.6, -3.085, 0, 0.12),
    B(11.5, 0.36, 0.3, -4.5, 2.0, -1.5, 'steel')
  ]);

  const hvBolt = () => opt('bt', 'Bolt group', 'A big steel block and its two springs. A small lever slows the block for a moment on each shot, which makes the kick softer.', 720, null, [
    RB(10.0, 2.5, 2.6, -8.4, 0.25, 0, 'bare', 0.3),
    RB(4.2, 1.25, 0.9, -5.9, 0.1, 1.63, 'bare', 0.3),
    RB(1.5, 0.3, 0.06, -4.6, 0.1, 2.09, 'steel', 0.1),
    C(0.6, 0.08, -3.38, 0, 0, 'slot'),
    P([[-12.4, -1.0], [-10.6, -1.0], [-10.0, -2.3, 0.2], [-11.8, -2.3, 0.2]], 1.2, 'steel', { r: 0.1, bv: 0.1 }),
    both((s) => [C(0.2, 9.4, -17.8, 1.05, s * 0.7, 'steel'), SP(-22.3, -13.5, 0.36, 0.055, 1.05, s * 0.7, 'bare', 20)]),
    RB(1.0, 2.5, 2.8, -22.9, 0.27, 0, 'rubber', 0.4)
  ]);

  const hvBarrel = (id, name, note, len, w, stats) => {
    const xm = len - 3.2;
    return opt(id, name, note, w, stats, [
      L([[-3.2, 0.62], [-3.2, 1.15], [0.2, 1.15], [0.5, 0.98], [3.25, 0.98], [3.25, 1.4], [3.95, 1.4], [4.05, 1.3], [4.05, 0.98], [xm - 1.6, 0.94], [xm - 1.5, 0.8], [xm, 0.8], [xm, 0.58], [xm - 1.0, 0.58]], 0, 0, 0, 'steel'),
      L([[xm - 1.45, 0.8], [xm - 1.45, 1.0], [xm - 0.5, 1.0], [xm - 0.5, 0.8]], 0, 0, 0, 'knurl'),
      many(6, (i) => B(0.5, 0.22, 0.06, 3.6, Math.sin(i * Math.PI / 3) * 1.4, Math.cos(i * Math.PI / 3) * 1.4, 'slot', [-i * 60, 0, 0])),
      D('.45', xm - 3.4, 0.95, 0, 0.28, { side: 't' })
    ], { muzzle: [xm, 0, 0] });
  };

  const hinge45 = () => [
    RB(1.5, 3.0, 3.6, -24.6, -0.1, 0, 'steel', 0.4),
    C(0.3, 3.4, -25.0, -0.1, -1.5, 'steel', 'y'),
    C(0.46, 0.3, -25.0, 1.55, -1.5, 'steel', 'y')
  ];
  const hvStocks = () => [
    opt('st_fold', 'Folding stock', 'A straight plastic bar with a shoulder rest on the end. It folds along the left side to make the gun short.', 420, null, [
      hinge45(),
      P([[-25.3, 1.3, 0.3], [-44.8, 1.3, 0.8], [-45.9, 0.3, 0.6], [-46.4, -8.9, 0.5], [-44.3, -9.3, 0.6], [-43.4, -1.7, 1.0], [-25.3, -1.6, 0.3]], 2.8, 'poly', { r: 0.3, bv: 0.4, bs: 4, holes: [[[-28.0, 0.5], [-32.6, 0.5], [-32.6, -0.8], [-28.0, -0.8]], [[-34.4, 0.5], [-39.0, 0.5], [-39.0, -0.8], [-34.4, -0.8]]], hr: 0.4 }),
      pad(-47.0, -4.0, 0.9, 10.6, 2.9, 2.75)
    ]),
    opt('st_solid', 'Solid stock', 'A full, solid shoulder rest. It is heavier, but it holds the gun steadier when it kicks.', 560, { ctl: 6, acc: 3, mob: -5 }, [
      hinge45(),
      P([[-25.3, 1.3, 0.3], [-45.4, 1.3, 0.9], [-46.5, 0.3, 0.6], [-46.5, -9.0, 0.6], [-44.6, -9.7, 0.9], [-37.5, -6.2, 2.5], [-25.3, -1.6, 0.3]], 3.0, 'poly', { r: 0.3, bv: 0.5, bs: 4 }),
      both((s) => P([[-28.0, 0.5], [-43.4, 0.5, 0.6], [-44.3, -0.4, 0.5], [-44.3, -7.0, 0.8], [-38.4, -4.3, 1.5], [-28.0, -0.7]], 0.16, 'poly', { z: s * 1.52, r: 0.4, bv: 0.05 })),
      pad(-47.5, -4.2, 1.0, 11.4, 3.1, 0),
      both((s) => socket(-41.8, -1.2, 1.6, s))
    ]),
    opt('st_plate', 'Sling plate', 'No shoulder rest, only a steel plate with a ring for a sling. Very short, but the gun is hard to hold steady.', 70, { mob: 9, ctl: -13, acc: -7 }, [
      RB(0.8, 3.0, 3.6, -24.4, -0.1, 0, 'steel', 0.4),
      RB(0.7, 0.5, 0.5, -24.95, -0.1, 0, 'steel', 0.15),
      ring(-25.6, -0.1, 0.8)
    ])
  ];

  const lips45 = () => [RB(3.4, 0.4, 1.9, -5.45, -0.75, 0, 'stamped', 0.15), k.round('pistol', -7.0, -0.6, 0)];
  const mag45 = (id, name, note, bot, w, stats) => opt(id, name, note, w, stats, [
    P([[-7.3, -0.9], [-3.6, -0.9], [-3.6, bot, 0.3], [-7.3, bot, 0.3]], 3.0, 'poly', { r: 0.12, bv: 0.22 }),
    both((s) => P([[-6.9, -10.5], [-4.0, -10.5], [-4.0, bot + 0.6, 0.3], [-6.9, bot + 0.6, 0.3]], 0.1, 'ribbed', { z: s * 1.5, r: 0.3, bv: 0.04 })),
    RB(4.3, 0.8, 3.4, -5.45, bot - 0.25, 0, 'poly', 0.3),
    lips45()
  ]);

  GS.ARMORY.add({
    id: 'smg45', code: 'SM-45', label: 'Heavy SMG', cls: 'smg', sort: 20,
    spec: '.45 · delayed blowback · 25 rounds',
    base: { dmg: 44, rng: 30, acc: 46, ctl: 58, mob: 78 },
    slots: ['optic', 'muzzle', 'barrel', 'shroud', 'under', 'side', 'mag', 'stock'],
    strip: ['mag', 'optic', 'side', 'under', 'muzzle', 'shroud', 'stock', 'cover', 'charge', 'bolt', 'barrel'],
    nodes: [
      { id: 'body', name: 'Body', options: [hvBody()] },
      { id: 'cover', name: 'Top cover', host: 'body', out: [[0, 15, 0]], needs: ['mag'], options: [hvCover()] },
      { id: 'charge', name: 'Charging handle', host: 'cover', out: [[0, 0, -7]], needs: ['cover'], options: [hvCharge()] },
      { id: 'bolt', name: 'Bolt group', host: 'body', out: [[0, 7.5, 0], [-10, 7.5, 0]], needs: ['cover'], options: [hvBolt()] },
      { id: 'barrel', name: 'Barrel', host: 'body', out: [[16, 0, 0]], needs: ['bolt', 'shroud'], dflt: 'bl_std', options: [
        hvBarrel('bl_std', 'Standard barrel', 'A short, thick tube for the big, slow .45 bullet. It keeps the gun compact.', 14, 460, null),
        hvBarrel('bl_long', 'Long barrel', 'A longer tube. The bullet leaves a little faster and flies a little straighter, but the gun is longer.', 20, 590, { rng: 6, dmg: 2, acc: 2, mob: -4 })
      ] },
      { id: 'shroud', name: 'Barrel shroud', host: 'body', out: [[12, 0, 0], [14, -9, 0]], needs: ['muzzle'], dflt: 'none', options: [
        none('No shroud', 'The barrel is left bare. This keeps the gun as light as it can be.'),
        opt('sh_vent', 'Vented shroud', 'A metal cover with holes, fixed around the barrel. It keeps your hand off the hot barrel and adds a little weight up front.', 190, { ctl: 3, mob: -2 }, [
          X(SEC45S, 3.25, 10.3, 'alu', { r: 0.25, hole: 1.25 }),
          both((s) => many(4, (i) => [C(0.36, 0.06, 4.8 + i * 1.45, 0.4, s * 1.75, 'slot', 'z'), C(0.36, 0.06, 4.8 + i * 1.45, -0.75, s * 1.75, 'slot', 'z')])),
          many(3, (i) => RB(1.2, 0.1, 0.9, 5.6 + i * 1.7, 1.4, 0, 'slot', 0.25, 'xz')),
          k.slots([6.9], -1.9, 0, 3.0, 'xz'),
          both((s) => screw(3.9, -1.4, s * 1.75, 0.2))
        ])
      ] },
      { id: 'stock', name: 'Stock', host: 'body', out: [[-14, 0, 0]], dflt: 'st_fold', options: hvStocks() },
      { id: 'mag', name: 'Magazine', host: 'body', out: [[0, -20, 0]], dflt: 'mg_25', options: [
        mag45('mg_25', '25-round magazine', 'A thick plastic box for the fat .45 rounds. A spring inside pushes them up one at a time.', -21.9, 310, null),
        mag45('mg_13', '13-round magazine', 'A short box that barely sticks out of the gun. Light and neat, but you reload more often.', -13.4, 190, { mob: 4 }),
        mag45('mg_40', '40-round magazine', 'A very long box. It holds a lot of rounds, but it is heavy and gets in the way when you lie down.', -30.9, 470, { mob: -7 })
      ] },
      { id: 'optic', name: 'Optic', host: 'cover', at: [-12.5, 4.02, 0], out: [[0, 9, 0]], dflt: 'op_dot', options: [
        none('No optic', 'No sight fitted. You aim with the two small fold-down sights on the rail.'),
        k.opDot(), k.opHolo(), k.opPrism()
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[8, 0, 0]], dflt: 'mz_comp', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'),
        k.mzFlash(0.95), k.mzComp(0.9), k.mzSupp(18, 2.0, 'GB QD-45')
      ] },
      { id: 'under', name: 'Under rail', host: 'body', at: [0.5, -4.42, 0], out: [[0, -9, 0]], dflt: 'ub_vert', options: [
        none('Nothing fitted', 'The short rail under the front of the body is left empty.'),
        k.ubVert(), k.ubStop()
      ] },
      { id: 'side', name: 'Side slot', host: 'body', at: [0.5, -2.35, 2.0], out: [[0, 0, 9]], dflt: 'none', options: [
        none('Nothing fitted', 'The slot on the side of the body is left empty.'),
        k.sdLight(), k.sdLaser()
      ] }
    ]
  });

  /* =====================================================================
     MV-9 machine pistol. x = 0 is the front face of the receiver; the magazine goes up through the grip.
     ===================================================================== */
  const SECM = [[-1.55, -1.4], [1.55, -1.4], [1.55, 1.5], [1.15, 2.0], [-1.15, 2.0], [-1.55, 1.5]];
  const SKINM = [[-27.4, -1.2], [-0.4, -1.2], [-0.4, 1.3], [-27.4, 1.3]];

  const mpFrame = () => opt('fr', 'Frame', 'The plastic lower half. You hold it by the grip, and the magazine slides up inside the grip.', 380, null, [
    P([[-27.6, -1.4], [-0.4, -1.4], [-0.4, -3.0, 0.4], [-0.9, -3.4, 0.3], [-6.2, -3.4, 0.2], [-6.6, -3.0, 0.2], [-12.2, -3.0], [-12.5, -3.5, 0.2], [-17.9, -3.5, 0.2], [-18.6, -3.0, 0.4], [-27.0, -3.0, 0.5], [-27.6, -2.4, 0.4]], 3.1, 'poly', { r: 0.12, bv: 0.2 }),
    LF([[-12.2, -18.9, -13.5, 1.5, 4.5], [-10.5, -18.75, -13.3, 1.52, 4], [-7.0, -18.35, -12.9, 1.5, 4], [-3.4, -17.9, -12.5, 1.48, 4.5]], 'grip', { axis: 'y', cap: [0.3, 0.1] }),
    RB(5.9, 0.5, 3.3, -16.25, -12.4, 0, 'poly', 0.5, 'xz'),
    RB(3.5, 0.1, 2.4, -16.25, -12.66, 0, 'slot', 0.3, 'xz'),
    /* openings in the top deck, seen when the upper receiver is off */
    RB(3.5, 0.06, 2.4, -14.95, -1.4, 0, 'slot', 0.3, 'xz'),
    RB(4.6, 0.06, 1.4, -9.6, -1.4, 0, 'slot', 0.3, 'xz'),
    /* trigger guard, trigger and the short rail under the front */
    P([[-6.2, -3.2], [-6.2, -5.2, 0.6], [-7.2, -6.0, 0.5], [-13.1, -6.0], [-13.1, -5.5], [-7.4, -5.5, 0.3], [-6.8, -5.0, 0.3], [-6.8, -3.2]], 1.5, 'poly', { r: 0.08, bv: 0.1 }),
    k.trig(-10.2, -3.0, 1.9),
    R(-5.8, -0.8, -3.4, 'poly', { rot: [180, 0, 0] }),
    both((s) => lever(-15.4, -2.2, 1.55, s, 1.5)),
    D('S', -13.3, -2.2, 1.55, 0.34), D('F', -16.5, -2.2, 1.55, 0.34, RED),
    D('S', -13.3, -2.2, -1.55, 0.34, { side: 'l' }), D('F', -16.5, -2.2, -1.55, 0.34, REDL),
    RB(0.5, 1.3, 2.2, -19.05, -11.3, 0, 'steel', 0.2),
    RB(1.6, 0.4, 0.22, -11.6, -1.9, -1.6, 'steel', 0.15),
    pin(-2.0, -2.2, 3.1, 0.3), pin(-25.8, -2.2, 3.1, 0.3), pin(-10.4, -2.2, 3.1, 0.18),
    RB(0.9, 0.5, 0.6, -26.2, -3.1, 0, 'steel', 0.15),
    ring(-26.2, -3.7, 0.75),
    D('SN GB 009 541', -22.4, -2.2, 1.55, 0.28)
  ]);

  const mpUpper = () => opt('up', 'Upper receiver', 'The top half. The bolt and the barrel sit inside it, and the rail on top holds a sight.', 380, null, [
    X(SECM, -28.0, 0, 'poly', { r: 0.25 }),
    P(SKINM, 0.14, 'poly', { z: 1.62, r: 0.25, bv: 0.05, holes: [[[-16.9, -0.4], [-12.7, -0.4], [-12.7, 1.0], [-16.9, 1.0]]], hr: 0.25 }),
    P(SKINM, 0.14, 'poly', { z: -1.62, r: 0.25, bv: 0.05 }),
    RB(4.3, 1.5, 0.06, -14.8, 0.3, 1.55, 'slot', 0.2),
    P([[-19.2, -0.2], [-17.4, -0.4], [-17.4, 1.05], [-19.2, 0.85]], 0.7, 'poly', { z: 1.8, r: 0.2, bv: 0.25 }),
    R(-27.6, -0.3, 2.0, 'alu'),
    k.flipSight(-25.6, 2.92, false), k.flipSight(-2.2, 2.92, true),
    /* cooling cuts at the front, and the slot the cocking knob runs in */
    both((s) => k.grooves(-6.6, 4, 1.1, -0.1, 1.4, s * 1.69, 25, 0.34)),
    RB(9.2, 0.42, 0.08, -7.0, 1.0, -1.69, 'slot', 0.2),
    C(1.05, 0.5, 0.2, 0, 0, 'steel'),
    /* open ends of the body, seen when the barrel or the bolt is out */
    C(0.8, 0.05, 0.46, 0, 0, 'slot'),
    C(1.25, 0.06, -28.0, 0, 0, 'slot'),
    D('MV-9', -22.4, 0.5, 1.69, 0.72), D('STEELWRIGHT  CAL 9 MM', -22.4, -0.3, 1.69, 0.28),
    D('MV-9', -9.5, 0.2, -1.69, 0.72, { side: 'l' })
  ]);

  const mpCharge = () => opt('ch', 'Cocking knob', 'A small knob on the left side. Pull it back to load the first round. It stays still while the gun fires.', 40, null, [
    C(0.3, 0.9, -3.4, 1.0, -2.1, 'steel', 'z'),
    C(0.5, 0.8, -3.4, 1.0, -2.9, 'knurl', 'z'),
    B(8.6, 0.3, 0.25, -7.4, 1.0, -1.38, 'steel')
  ]);

  const mpBolt = () => opt('bt', 'Bolt', 'A steel block that closes the back of the barrel. It is short and heavy, which keeps the whole gun small. The plug on its tail closes the back of the body.', 350, null, [
    L([[-21.0, 0], [-21.0, 1.12], [-20.7, 1.22], [-17.4, 1.22], [-17.4, 1.08], [-16.9, 1.08], [-16.9, 1.22], [-13.4, 1.22], [-13.2, 1.05], [-13.2, 0]], 0, 0, 0, 'bare'),
    C(0.52, 0.08, -13.18, 0, 0, 'slot'),
    RB(3.8, 1.1, 0.5, -14.8, 0.3, 1.37, 'bare', 0.3),
    RB(1.3, 0.28, 0.05, -13.9, 0.3, 1.63, 'steel', 0.1),
    /* tail rod and the plug that closes the back of the body */
    C(0.2, 6.9, -24.4, 0, 0, 'steel'),
    C(1.18, 0.5, -27.9, 0, 0, 'steel'),
    C(0.35, 0.06, -28.16, 0, 0, 'slot')
  ]);

  const mpSpring = () => opt('sp', 'Recoil spring', 'A long spring on a thin rod, above the barrel. It pushes the bolt forward again after each shot.', 40, null, [
    SP(-12.6, -1.0, 0.34, 0.05, 1.2, 0, 'bare', 24),
    C(0.14, 12.2, -6.8, 1.2, 0, 'steel'),
    C(0.4, 0.3, -0.9, 1.2, 0, 'steel'),
    C(0.4, 0.3, -12.7, 1.2, 0, 'steel')
  ]);

  const mpBarrel = () => opt('bl', 'Barrel', 'The tube the bullet travels down. Most of it hides inside the body; only the threaded tip sticks out.', 210, null, [
    L([[-13.2, 0.5], [-13.2, 0.98], [-10.6, 0.98], [-10.4, 0.8], [0.2, 0.78], [0.2, 0.95], [0.9, 0.95], [1.0, 0.7], [2.4, 0.7], [2.4, 0.46], [1.4, 0.46]], 0, 0, 0, 'steel'),
    L([[1.05, 0.7], [1.05, 0.88], [1.9, 0.88], [1.9, 0.7]], 0, 0, 0, 'knurl')
  ], { muzzle: [2.4, 0, 0] });

  const mpHinge = () => RB(1.2, 1.6, 3.6, -28.2, -0.6, 0, 'steel', 0.3);
  const mpStocks = () => [
    none('No stock', 'No shoulder rest. The gun is as small as it can be, and you hold it like a big pistol.'),
    opt('st_wire', 'Folding wire stock', 'A loop of steel wire that swings out to rest on your shoulder. It makes the gun much easier to control.', 260, { ctl: 14, acc: 6, mob: -5 }, [
      mpHinge(),
      TB([[-28.4, -0.6, 1.6], [-40, -0.3, 1.6], [-48.4, 0.1, 1.55], [-49.8, -0.9, 1.35], [-50.1, -5.4, 0.95], [-49.8, -7.3, 0], [-50.1, -5.4, -0.95], [-49.8, -0.9, -1.35], [-48.4, 0.1, -1.55], [-40, -0.3, -1.6], [-28.4, -0.6, -1.6]], 0.28, 'steel'),
      RB(1.0, 6.4, 2.9, -50.4, -3.5, 0, 'rubber', 0.45)
    ]),
    opt('st_brace', 'Fixed brace', 'A short, stiff blade of plastic at the back. It steadies the gun against your shoulder or your arm.', 190, { ctl: 8, acc: 3, mob: -3 }, [
      mpHinge(),
      P([[-28.6, 0.9, 0.3], [-40.4, 0.7, 0.8], [-41.4, -0.1, 0.5], [-41.7, -6.0, 0.5], [-40.0, -6.2, 0.5], [-36.8, -1.9, 1.0], [-28.6, -1.7, 0.3]], 2.4, 'poly', { r: 0.3, bv: 0.35, bs: 4 }),
      pad(-42.35, -3.05, 0.8, 6.6, 2.5, 2.9)
    ])
  ];

  /* the magazine leans back with the grip: this gives the x of its middle at height y */
  const mpX = (y) => -15.2 + (y + 3.4) * 0.1136;
  const mpMag = (id, name, note, bot, w, stats) => opt(id, name, note, w, stats, [
    P([[mpX(-0.9) - 1.6, -0.9], [mpX(-0.9) + 1.6, -0.9], [mpX(bot) + 1.6, bot, 0.2], [mpX(bot) - 1.6, bot, 0.2]], 2.2, 'stamped', { r: 0.12, bv: 0.16 }),
    both((s) => RB(0.45, -bot - 5.0, 0.08, mpX((bot - 3.0) / 2) + 0.3, (bot - 3.0) / 2, s * 1.1, 'stamped', 0.2, 'xy', [0, 0, -6.5])),
    RB(4.0, 0.8, 2.8, mpX(bot - 0.3), bot - 0.3, 0, 'poly', 0.3),
    RB(3.0, 0.4, 1.4, mpX(-0.75), -0.75, 0, 'stamped', 0.15),
    k.round('pistol', mpX(-0.65) - 1.5, -0.65, 0)
  ]);

  const mpFrontGrip = () => opt('fg_fold', 'Folding front grip', 'A small handle that swings down under the front. Your other hand holds it to keep the gun from climbing.', 120, { ctl: 9, mob: -2 }, [
    RB(4.2, 0.9, 2.5, 0, -0.45, 0, 'black', 0.25),
    C(0.25, 2.7, 0, -1.0, 0, 'steel', 'z'),
    LF([[-7.6, -1.5, 1.5, 1.3, 3], [-6.6, -1.4, 1.4, 1.25, 2.6], [-2.2, -1.3, 1.3, 1.2, 2.6], [-1.0, -1.6, 1.6, 1.3, 3]], 'grip', { axis: 'y', cap: [0.45, 0.15] })
  ]);

  GS.ARMORY.add({
    id: 'mpistol', code: 'MV-9', label: 'Machine pistol', cls: 'smg', sort: 30,
    spec: '9 mm · select fire · 20 rounds',
    base: { dmg: 32, rng: 22, acc: 38, ctl: 44, mob: 94 },
    slots: ['optic', 'muzzle', 'mag', 'stock', 'front'],
    strip: ['mag', 'optic', 'front', 'muzzle', 'stock', 'upper', 'charge', 'bolt', 'spring', 'barrel'],
    nodes: [
      { id: 'frame', name: 'Frame', options: [mpFrame()] },
      { id: 'upper', name: 'Upper receiver', host: 'frame', out: [[0, 11, 0]], needs: ['mag'], options: [mpUpper()] },
      { id: 'charge', name: 'Cocking knob', host: 'upper', out: [[0, 0, -6]], needs: ['upper'], options: [mpCharge()] },
      { id: 'bolt', name: 'Bolt', host: 'upper', out: [[-16, 0, 0]], needs: ['upper', 'charge', 'stock'], options: [mpBolt()] },
      { id: 'spring', name: 'Recoil spring', host: 'upper', out: [[0, 7, 0]], needs: ['upper', 'bolt'], options: [mpSpring()] },
      { id: 'barrel', name: 'Barrel', host: 'upper', out: [[16, 0, 0]], needs: ['bolt', 'spring'], options: [mpBarrel()] },
      { id: 'stock', name: 'Stock', host: 'upper', out: [[-13, 0, 0], [-15, -8, 0]], dflt: 'none', options: mpStocks() },
      { id: 'mag', name: 'Magazine', host: 'frame', out: [[-1.9, -17, 0]], dflt: 'mg_20', options: [
        mpMag('mg_20', '20-round magazine', 'A short box of rounds that fits almost flush in the grip. A spring pushes the rounds up one at a time.', -13.6, 150, null),
        mpMag('mg_30', '30-round magazine', 'A longer box that sticks out below the grip. More rounds, but the gun is longer and heavier.', -21.2, 220, { mob: -4 })
      ] },
      { id: 'optic', name: 'Optic', host: 'upper', at: [-13.5, 2.92, 0], out: [[0, 9, 0]], dflt: 'op_micro', options: [
        none('No optic', 'No sight fitted. You aim with the two small fold-down sights on the rail.'),
        k.opMicro(), k.opDot()
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[7, 0, 0]], dflt: 'none', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel, only a ring to protect the thread.'),
        k.mzComp(0.75), k.mzSupp(14, 1.6, 'GB QD-9K')
      ] },
      { id: 'front', name: 'Front grip', host: 'frame', at: [-3.3, -4.32, 0], out: [[0, -8, 0]], dflt: 'fg_fold', options: [
        none('Nothing fitted', 'The short rail under the front is left empty.'),
        mpFrontGrip(), k.ubStop()
      ] }
    ]
  });

  /* =====================================================================
     BP-21 bullpup rifle. x = 0 is the back end of the barrel.
     The magazine and the bolt sit behind the grip, inside the butt, so a long barrel fits in a short rifle.
     ===================================================================== */
  const SKINB = [[-17.5, -1.4], [5.2, -1.4], [5.2, 2.4], [-17.5, 2.4]];

  const bpBody = () => opt('bd', 'Body', 'One long plastic shell. The grip and trigger are in the middle; the magazine, the bolt and the barrel all fit inside it.', 1650, null, [
    P([[-19.4, 3.4, 0.8], [26.0, 3.4, 1.0], [31.9, 2.3, 0.6], [32.0, -1.5, 0.6], [30.2, -2.9, 0.8], [-0.2, -2.9, 0.15], [-0.55, -8.35, 0.5], [-7.3, -7.75, 0.4], [-7.6, -6.4, 0.4], [-18.3, -9.3, 0.8], [-19.4, -8.5, 0.5]], 4.4, 'poly', { r: 0.3, bv: 0.5, bs: 4 }),
    RB(6.0, 0.1, 2.3, -3.9, -8.02, 0, 'slot', 0.3, 'xz', [0, 0, -5.1]),
    /* the hole for the barrel, and the two openings behind the butt pad where the bolt and the hammer pack slide out */
    C(1.4, 0.08, 31.98, 0, 0, 'slot'),
    RB(0.06, 3.7, 3.0, -19.4, 0.6, 0, 'slot', 0.4, 'yz'),
    RB(0.06, 3.3, 3.2, -19.4, -3.4, 0, 'slot', 0.3, 'yz'),
    /* raised panel on each side; the right one has the ejection port, the left one a blanking plate */
    P(SKINB, 0.16, 'poly', { z: 2.27, r: 0.4, bv: 0.05, holes: [[[-6.6, -0.5], [-0.8, -0.5], [-0.8, 1.0], [-6.6, 1.0]]], hr: 0.25 }),
    P(SKINB, 0.16, 'poly', { z: -2.27, r: 0.4, bv: 0.05 }),
    RB(6.0, 1.6, 0.06, -3.7, 0.25, 2.2, 'slot', 0.2),
    P([[-8.9, -0.4], [-7.0, -0.6], [-7.0, 1.1], [-8.9, 0.9]], 0.8, 'poly', { z: 2.5, r: 0.2, bv: 0.28 }),
    RB(6.2, 1.9, 0.1, -3.7, 0.25, -2.38, 'poly', 0.25),
    screw(-6.2, 0.25, -2.43, 0.16), screw(-1.2, 0.25, -2.43, 0.16),
    /* fore-end: textured panels with accessory slots, a slot for the charging handle, slots underneath */
    both((s) => P([[19.0, -2.1], [29.4, -2.1], [30.6, -0.9, 0.5], [30.4, 1.2, 0.5], [19.0, 1.2]], 0.1, 'grip', { z: s * 2.21, r: 0.3, bv: 0.04 })),
    both((s) => k.slots([22.2, 26.6], -0.45, s * 2.27, 3.2)),
    k.slots([22.0, 26.4], -2.9, 0, 3.2, 'xz'),
    both((s) => RB(9.2, 0.5, 0.08, 23.0, 2.1, s * 2.2, 'slot', 0.22)),
    /* sight rail on top */
    R(-8.0, 25.6, 3.4, 'alu'),
    k.flipSight(-5.8, 4.32, false), k.flipSight(23.4, 4.32, true),
    /* grip, trigger and the guard that the whole hand fits in */
    LF([[-12.6, 4.4, 8.7, 1.35, 3.4], [-11.2, 4.6, 9.1, 1.5, 3], [-8.2, 5.2, 10.0, 1.55, 2.8], [-5.2, 5.9, 10.7, 1.5, 2.8], [-2.7, 6.4, 11.2, 1.45, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    RB(4.6, 0.3, 2.6, 6.5, -12.75, 0, 'poly', 0.5, 'xz'),
    P([[19.0, -2.7], [17.9, -12.4, 1.6], [16.5, -13.7, 1.0], [8.2, -13.7, 0.3], [8.2, -12.6, 0.2], [15.6, -12.6, 0.8], [16.6, -11.7, 0.9], [17.7, -2.7]], 2.0, 'poly', { r: 0.1, bv: 0.25, bs: 4 }),
    k.trig(13.4, -2.9, 2.3),
    /* cross-bolt safety above the trigger, magazine paddle behind the well */
    both((s) => C(0.55, 0.3, 12.2, -1.2, s * 2.25, 'steel', 'z')),
    D('S', 12.2, -0.25, 2.2, 0.34), D('F', 12.2, -0.25, -2.2, 0.34, REDL),
    P([[-8.0, -6.2], [-8.0, -8.5, 0.3], [-9.3, -8.9, 0.3], [-9.7, -6.6]], 2.2, 'steel', { r: 0.1, bv: 0.12 }),
    RB(1.1, 1.8, 0.3, -8.9, -3.4, -2.3, 'steel', 0.25),
    /* body pins, sling sockets and stiffening ribs on the butt */
    both((s) => [C(0.42, 0.2, -15.0, 1.6, s * 2.36, 'steel', 'z'), C(0.4, 0.2, 15.2, 1.9, s * 2.2, 'steel', 'z')]), pin(-13.0, -6.4, 4.4, 0.3),
    both((s) => [socket(28.6, 1.75, 2.2, s), socket(-17.9, -3.5, 2.2, s)]),
    both((s) => many(3, (i) => RB(7.6, 0.35, 0.14, -13.3, -3.4 - i * 1.1, s * 2.2, 'poly', 0.15))),
    D('BP-21', 2.2, 1.45, 2.35, 0.76), D('STEELWRIGHT', 2.2, 0.65, 2.35, 0.28), D('CAL 5.56', 2.2, 0.25, 2.35, 0.28), D('SN GB 210 077', 2.2, -0.15, 2.35, 0.28),
    D('BP-21', 12.6, 1.4, -2.2, 0.84, { side: 'l' })
  ]);

  const bpButts = () => [
    opt('bp_std', 'Butt pad', 'A rubber pad on the back of the rifle. It sits against your shoulder and stops the rifle slipping.', 110, null, [
      pad(-21.0, -2.55, 1.6, 12.0, 4.2, 0)
    ]),
    opt('bp_thick', 'Thick recoil pad', 'A thicker, softer pad. It takes more of the kick, and makes the rifle a little longer.', 190, { ctl: 5, mob: -2 }, [
      RB(0.4, 11.6, 4.0, -19.6, -2.55, 0, 'steel', 0.5),
      pad(-23.0, -2.55, 3.2, 12.2, 4.3, 0),
      both((s) => many(3, (i) => RB(1.7, 0.55, 0.06, -21.5, -5.75 + i * 3.2, s * 2.15, 'slot', 0.22)))
    ]),
    opt('bp_cheek', 'Pad with cheek rest', 'The normal pad, plus a raised rest for your cheek. It lines your eye up with a scope.', 210, { acc: 4, mob: -2 }, [
      pad(-21.0, -2.55, 1.6, 12.0, 4.2, 0),
      P([[-19.4, 2.9], [-8.7, 3.2], [-9.1, 4.5, 0.5], [-18.9, 4.5, 0.5]], 3.4, 'rubber', { r: 0.2, bv: 0.4, bs: 4 })
    ])
  ];

  const bpPack = () => opt('pk', 'Hammer pack', 'A small box that holds the hammer and its springs. The trigger works it through a long bar, because the trigger sits far in front.', 260, null, [
    RB(9.0, 3.0, 3.0, -13.6, -3.4, 0, 'steel', 0.3),
    P([[-12.6, -1.95], [-10.9, -1.95], [-9.5, -1.6, 0.25], [-9.8, -1.2, 0.25], [-12.2, -1.4]], 1.0, 'bare', { r: 0.15, bv: 0.1 }),
    both((s) => SP(-17.4, -13.2, 0.3, 0.05, -1.6, s * 0.9, 'bare', 10)),
    pin(-11.6, -2.7, 3.0, 0.2), pin(-15.4, -3.4, 3.0, 0.2), pin(-10.4, -4.2, 3.0, 0.2),
    D('GB PACK', -14.2, -3.9, 1.5, 0.4)
  ]);

  const bpBolt = () => opt('bt', 'Bolt carrier group', 'The moving heart of the rifle. A rod from the gas piston pushes it back after each shot, and two springs push it forward again.', 520, null, [
    L([[-10.5, 0], [-10.5, 0.95], [-10.2, 1.05], [-2.6, 1.05], [-2.6, 0.75], [-1.9, 0.75], [-1.9, 0]], 0, 0, 0, 'bare'),
    HX(0.9, 1.3, -1.25, 0, 0, 'steel', 'x', 8),
    RB(7.0, 1.0, 1.4, -6.5, 1.5, 0, 'bare', 0.2),
    /* the flat you can see through the ejection port */
    RB(5.4, 1.0, 1.3, -3.7, 0.25, 1.62, 'bare', 0.3),
    RB(1.5, 0.3, 0.06, -2.0, 0.25, 2.28, 'steel', 0.1),
    both((s) => [C(0.18, 15.6, -9.4, 1.9, s * 0.95, 'steel'), SP(-17.0, -9.2, 0.3, 0.05, 1.9, s * 0.95, 'bare', 20)]),
    RB(1.2, 2.2, 2.8, -17.7, 1.2, 0, 'rubber', 0.4)
  ]);

  const bpCharge = () => opt('ch', 'Charging handle', 'A knob on the left side of the fore-end. Pull it back to load the first round. It stays still while the rifle fires.', 70, null, [
    C(0.4, 1.3, 26.2, 2.1, -2.8, 'steel', 'z'),
    C(0.62, 1.0, 26.2, 2.1, -3.8, 'knurl', 'z'),
    B(10.0, 0.4, 0.3, 21.6, 2.1, -1.8, 'steel')
  ]);

  const bpBarrel = (id, name, note, len, w, stats) => { const xt = Math.max(len - 6.2, 34.6); return opt(id, name, note, w, stats, [
    L([[-0.6, 0.6], [-0.6, 1.25], [0.8, 1.25], [0.8, 1.15], [6.0, 1.15], [6.4, 0.95], [31.6, 0.92], [31.6, 1.3], [33.0, 1.3], [33.2, 1.15], [33.2, 0.9], [len - 2.2, 0.82], [len - 2.0, 0.64], [len, 0.64], [len, 0.3], [len - 1.2, 0.3]], 0, 0, 0, 'steel'),
    /* gas block, with the piston rod that runs back to the bolt */
    RB(2.6, 2.6, 2.1, 24.0, 0.45, 0, 'steel', 0.3),
    C(0.3, 26.8, 10.6, 1.75, 0, 'bare'),
    C(0.42, 1.0, -2.3, 1.75, 0, 'steel'),
    many(6, (i) => B(0.7, 0.22, 0.06, 32.4, Math.sin(i * Math.PI / 3) * 1.3, Math.cos(i * Math.PI / 3) * 1.3, 'slot', [-i * 60, 0, 0])),
    D('5.56  1:7', xt, 0.915 - (xt - 33.2) / (len - 35.4) * 0.08, 0, 0.3, { side: 't' })
  ], { muzzle: [len, 0, 0] }); };

  const lips556 = () => [RB(5.9, 0.5, 1.5, -4.02, -2.05, 0, 'poly', 0.2), k.round('rifle', -6.7, -1.82, 0)];
  const bpMags = () => [
    opt('mg_30', '30-round magazine', 'The box that holds the rounds. A spring inside pushes them up into the rifle one at a time.', 130, null, [
      P([[-7.1, -2.3], [-0.95, -2.3], [-0.95, -9.0, 4], [-0.3, -14.6, 6], [1.16, -19.04, 0.3], [-4.76, -20.76, 0.3], [-6.45, -14.6, 6], [-7.1, -9.0, 4]], 2.26, 'poly', { r: 0.2, bv: 0.22 }),
      both((s) => P([[-6.5, -9.4], [-1.55, -9.4], [-0.9, -14.6, 5], [0.3, -18.6, 0.3], [-4.4, -19.9, 0.3], [-5.85, -14.6, 5]], 0.1, 'ribbed', { r: 0.3, bv: 0.04, z: s * 1.12 })),
      RB(6.8, 0.9, 2.7, -1.7, -20.25, 0, 'poly', 0.3, 'xy', [0, 0, 16.2]),
      lips556()
    ]),
    opt('mg_20', '20-round magazine', 'A short, straight box. It holds fewer rounds, but it is light and stays out of the way when you rest the rifle.', 100, { mob: 3 }, [
      P([[-7.1, -2.3], [-0.95, -2.3], [-0.95, -13.9, 0.3], [-7.1, -13.9, 0.3]], 2.26, 'stamped', { r: 0.2, bv: 0.18 }),
      both((s) => many(3, (i) => RB(0.5, 5.0, 0.08, -5.4 + i * 1.4, -11.1, s * 1.13, 'stamped', 0.2))),
      RB(6.6, 0.5, 2.6, -4.02, -14.05, 0, 'stamped', 0.2),
      lips556()
    ]),
    opt('mg_drum', '60-round drum', 'A big round drum that holds the most rounds. Fewer reloads, but it is heavy and bulky.', 620, { mob: -11, ctl: 2 }, [
      P([[-7.1, -2.3], [-0.95, -2.3], [-0.95, -9.5], [-7.1, -9.5]], 2.26, 'poly', { r: 0.2, bv: 0.2 }),
      L([[-2.6, 0], [-2.6, 5.6], [-2.3, 6.1], [-1.2, 6.2], [1.2, 6.2], [2.3, 6.1], [2.6, 5.6], [2.6, 0]], -4.0, -14.4, 0, 'poly', 'z'),
      drumFace(-4.0, -14.4, 6.2, 2.6),
      lips556()
    ])
  ];

  GS.ARMORY.add({
    id: 'bullpup', code: 'BP-21', label: 'Bullpup rifle', cls: 'rifle', sort: 50,
    spec: '5.56 mm · gas piston · bullpup',
    base: { dmg: 53, rng: 60, acc: 58, ctl: 57, mob: 66 },
    slots: ['optic', 'muzzle', 'barrel', 'under', 'side', 'mag', 'butt'],
    strip: ['mag', 'optic', 'side', 'under', 'muzzle', 'butt', 'pack', 'bolt', 'charge', 'barrel'],
    nodes: [
      { id: 'body', name: 'Body', options: [bpBody()] },
      { id: 'butt', name: 'Butt pad', host: 'body', out: [[-5, 0, 0], [-7, 12, 0]], dflt: 'bp_std', options: bpButts() },
      { id: 'pack', name: 'Hammer pack', host: 'body', out: [[-12, 0, 0], [-14, -7, 0]], needs: ['butt'], options: [bpPack()] },
      { id: 'bolt', name: 'Bolt carrier group', host: 'body', out: [[-24, 0, 0]], needs: ['butt', 'pack'], options: [bpBolt()] },
      { id: 'charge', name: 'Charging handle', host: 'body', out: [[0, 0, -7]], needs: ['bolt'], options: [bpCharge()] },
      { id: 'barrel', name: 'Barrel', host: 'body', out: [[37, 0, 0]], needs: ['bolt', 'charge'], dflt: 'bl_std', options: [
        bpBarrel('bl_std', 'Standard barrel', 'The tube the bullet travels down. It is full rifle length, yet the whole gun stays short because it starts so far back.', 46, 880, null),
        bpBarrel('bl_long', 'Long barrel', 'A longer tube. The bullet goes further and straighter, but the rifle is slower to swing.', 51, 980, { rng: 6, dmg: 3, acc: 2, mob: -4 }),
        bpBarrel('bl_short', 'Short barrel', 'A shorter tube that barely sticks out of the body. Very handy in tight places, but the bullet does not reach as far.', 38, 760, { mob: 5, rng: -6, dmg: -2 })
      ] },
      { id: 'mag', name: 'Magazine', host: 'body', out: [[1.5, -18, 0]], dflt: 'mg_30', options: bpMags() },
      { id: 'optic', name: 'Optic', host: 'body', at: [5.5, 4.32, 0], out: [[0, 9, 0]], dflt: 'op_prism', options: [
        none('No optic', 'No sight fitted. You aim with the two small fold-down sights on the rail.'),
        k.opDot(), k.opHolo(), k.opPrism(),
        k.scope('op_4x', '4x scope', 'Makes far targets look four times closer. Helps with longer shots, but is slower up close.', 16, 1.4, 2.0, 430, { rng: 10, acc: 8, mob: -5 })
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[9, 0, 0]], dflt: 'mz_flash', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'),
        k.mzFlash(), k.mzComp(), k.mzBrake(0.85), k.mzSupp(17, 1.9, 'GB QD-556')
      ] },
      { id: 'under', name: 'Underbarrel', host: 'body', at: [24.8, -2.9, 0], out: [[0, -9, 0]], dflt: 'ub_angled', options: [
        none('Nothing fitted', 'The space under the fore-end is left empty.'),
        k.ubVert(), k.ubAngled(), k.ubStop()
      ] },
      { id: 'side', name: 'Side slot', host: 'body', at: [26.6, -0.45, 2.3], out: [[0, 0, 10]], dflt: 'none', options: [
        none('Nothing fitted', 'The side of the fore-end is left empty.'),
        k.sdLight(), k.sdLaser()
      ] }
    ]
  });
})();
