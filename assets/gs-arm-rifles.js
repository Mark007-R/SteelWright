/* Gunsmith Bench · rifles on the direct-gas carbine pattern: CR-01 carbine, CR-9K compact carbine, DM-10 marksman rifle.
   One set of parts, three guns: each gun lists which options it offers and which ones it starts with.
   The barrel line is y = 0 and x = 0 is the front face of the upper receiver. */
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
  const HX = k.HX;
  const TB = k.TB;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const opt = k.opt;
  const none = k.none;
  const both = k.both;
  const pin = k.pin;
  const screw = k.screw;

  const oct = (r) => many(8, (i) => { const a = (i + 0.5) * Math.PI / 4; return [Math.sin(a) * r, Math.cos(a) * r]; });
  const FLAT = 2.28 * Math.cos(Math.PI / 8);
  const DIAG = FLAT * Math.SQRT1_2;

  /* ---------- lower receiver ---------- */
  const lower = (code) => opt('lw', 'Lower receiver', 'The base of the rifle. It holds the trigger and the grip, and the magazine clicks into it. Every other part joins on to this one.', 1050, null, [
    P([[-21.3, -1.9], [-7.4, -1.9], [-7.4, -5.75], [-13.9, -5.75], [-14.3, -6.1, 0.2], [-18.3, -6.1, 0.2], [-19.0, -5.2, 0.6], [-20.9, -3.6, 1.0], [-21.3, -2.6, 0.3]], 2.4, 'alu', { r: 0.12, bv: 0.14 }),
    P([[-7.7, -1.9], [-0.7, -1.9], [-0.2, -2.5, 0.3], [-0.2, -3.7, 0.3], [-0.55, -8.35, 0.5], [-7.3, -7.75, 0.4], [-7.7, -5.9, 0.3]], 2.9, 'alu', { r: 0.12, bv: 0.2 }),
    RB(6.0, 0.1, 2.3, -3.9, -8.02, 0, 'slot', 0.3, 'xz', [0, 0, -5.1]),
    /* the ring the stock tube screws into */
    C(1.72, 1.65, -20.57, 0, 0, 'alu'),
    RB(1.65, 2.6, 2.4, -20.57, -1.3, 0, 'alu', 0.2),
    /* raised fence around the magazine button, and the flat the markings sit on */
    P([[-9.9, -3.3], [-7.9, -3.3], [-7.9, -5.3], [-9.9, -5.3]], 0.14, 'alu', { z: 1.25, r: 0.3, bv: 0.05, holes: [[[-9.4, -3.6], [-8.3, -3.6], [-8.3, -5.0], [-9.4, -5.0]]], hr: 0.25 }),
    RB(0.95, 1.25, 0.2, -8.85, -4.3, 1.24, 'steel', 0.25),
    many(3, (i) => B(0.7, 0.07, 0.05, -8.85, -3.95 - i * 0.35, 1.35, 'slot')),
    RB(2.5, 0.62, 0.26, -8.5, -4.75, -1.3, 'steel', 0.2),
    RB(1.0, 2.3, 0.42, -8.3, -2.95, -1.4, 'steel', 0.3),
    many(4, (i) => B(0.8, 0.07, 0.05, -8.3, -2.3 - i * 0.3, -1.62, 'slot')),
    /* trigger and its guard */
    k.trig(-10.9, -5.75, 2.0),
    P([[-7.35, -7.3], [-7.35, -7.75], [-14.9, -7.55, 0.2], [-14.9, -7.1, 0.2]], 1.25, 'alu', { r: 0.1, bv: 0.08 }),
    /* grip */
    LF([[-14.9, -21.9, -17.7, 1.28, 3.4], [-13.4, -21.75, -17.3, 1.45, 3], [-10.6, -20.7, -16.3, 1.5, 2.8], [-7.6, -19.6, -15.1, 1.45, 2.8], [-6.0, -19.0, -14.2, 1.36, 3.4]], 'grip', { axis: 'y', cap: [0.35, 0.12] }),
    P([[-18.4, -6.0], [-19.1, -5.1], [-20.7, -3.7, 0.3], [-21.2, -4.3, 0.4], [-19.9, -6.9, 0.6]], 2.5, 'grip', { r: 0.25, bv: 0.3 }),
    RB(4.3, 0.3, 2.5, -19.8, -15.05, 0, 'poly', 0.5, 'xz'),
    /* pins: front pivot, rear takedown, trigger, hammer */
    pin(-1.25, -2.75, 2.9, 0.36), pin(-18.2, -2.85, 2.4, 0.36), pin(-10.6, -4.3, 2.4, 0.2), pin(-12.5, -3.5, 2.4, 0.2),
    C(0.16, 0.05, -1.25, -2.75, 1.5, 'slot', 'z'), C(0.16, 0.05, -18.2, -2.85, 1.25, 'slot', 'z'),
    /* safety lever (left) and its pointer (right) */
    C(0.52, 0.22, -15.2, -3.4, -1.3, 'steel', 'z'),
    RB(2.1, 0.55, 0.32, -14.3, -3.4, -1.48, 'steel', 0.22),
    C(0.46, 0.16, -15.2, -3.4, 1.26, 'steel', 'z'),
    B(0.75, 0.1, 0.05, -15.2, -3.4, 1.345, 'slot'),
    D('SAFE', -13.6, -3.4, 1.2, 0.24), D('FIRE', -15.2, -2.55, 1.2, 0.24, { c: 0xd0473a, a: 0.9 }),
    D('SAFE', -12.6, -3.4, -1.2, 0.24, { side: 'l' }), D('FIRE', -15.2, -2.45, -1.2, 0.24, { side: 'l', c: 0xd0473a, a: 0.9 }),
    D(code, -4.2, -3.5, 1.45, 0.7), D('STEELWRIGHT  CAL 5.56', -4.2, -4.4, 1.45, 0.24), D('SN GB 000 417', -4.2, -4.85, 1.45, 0.24),
    D('GB', -4.1, -4.0, -1.45, 1.3, { side: 'l', a: 0.5 })
  ]);

  /* ---------- upper receiver ---------- */
  const SKIN = [[-17.4, -1.72], [-0.25, -1.72], [-0.25, 0.9], [-17.4, 0.9]];
  const upper = () => opt('up', 'Upper receiver', 'The top half of the rifle. It holds the barrel and the bolt, and has the rail on top where sights go.', 520, null, [
    X([[-1.2, -1.9], [1.2, -1.9], [1.2, 1.0], [0.85, 2.1], [-0.85, 2.1], [-1.2, 1.0]], -17.6, 0, 'alu', { r: 0.22 }),
    X([[-1.2, -1.9], [1.2, -1.9], [1.2, 0.6], [0.8, 1.35], [-0.8, 1.35], [-1.2, 0.6]], -19.6, -17.5, 'alu', { r: 0.2 }),
    P(SKIN, 0.16, 'alu', { z: 1.27, r: 0.25, bv: 0.05, holes: [[[-9.9, -0.6], [-3.5, -0.6], [-3.5, 0.75], [-9.9, 0.75]]], hr: 0.25 }),
    P(SKIN, 0.16, 'alu', { z: -1.27, r: 0.25, bv: 0.05 }),
    RB(6.3, 1.3, 0.06, -6.7, 0.07, 1.2, 'slot', 0.2),
    /* dust cover, hanging open, and its hinge rod */
    RB(6.6, 1.45, 0.16, -6.7, -1.52, 1.52, 'alu', 0.2, 'xy', [-14, 0, 0]),
    C(0.13, 6.9, -6.7, -0.8, 1.42, 'steel', 'x'),
    RB(1.2, 0.5, 0.2, -6.7, -2.0, 1.72, 'steel', 0.15, 'xy', [-14, 0, 0]),
    /* case deflector and the forward-assist plunger */
    P([[-12.3, -0.55], [-10.2, -0.78], [-10.2, 0.85], [-12.3, 0.62]], 0.9, 'alu', { z: 1.5, r: 0.2, bv: 0.3 }),
    CY([-13.2, 0.0, 1.1], [-15.9, -0.35, 2.05], 0.56, 'alu'),
    CY([-15.9, -0.35, 2.05], [-16.5, -0.43, 2.26], 0.66, 'steel'),
    R(-17.3, -0.2, 2.08, 'alu'),
    k.flipSight(-15.0, 3.0, false),
    C(1.55, 0.8, 0.3, 0, 0, 'steel'),
    D('GB MULTI', -14.8, -1.25, 1.35, 0.22)
  ]);

  const charge = () => opt('ch', 'Charging handle', 'A small handle you pull back by hand. It moves the bolt so the first round can load.', 40, null, [
    RB(1.5, 0.62, 4.3, -19.95, 1.72, 0, 'steel', 0.25, 'xz'),
    RB(1.3, 0.5, 1.5, -19.6, 1.72, -1.9, 'black', 0.2, 'xz'),
    B(15, 0.36, 1.0, -12.4, 1.9, 0, 'steel'),
    both((s) => k.grooves(-20.3, 3, 0.3, 1.72, 0.4, s * 2.16, 0, 0.1))
  ]);

  const bolt = () => opt('bc', 'Bolt carrier group', 'The moving heart of the rifle. It pushes a round into the barrel, holds it shut for the shot, then pulls the empty case out.', 320, null, [
    L([[-17.2, 0], [-17.2, 0.95], [-16.9, 1.05], [-9.8, 1.05], [-9.8, 0.92], [-9.2, 0.92], [-9.2, 1.05], [-3.4, 1.05], [-3.4, 0.74], [-2.9, 0.74], [-2.9, 0]], 0, 0, 0, 'bare'),
    HX(0.9, 1.3, -2.25, 0, 0, 'steel', 'x', 8),
    C(0.5, 0.5, -1.4, 0, 0, 'bare'),
    RB(4.6, 0.75, 0.8, -10.6, 1.3, 0, 'bare', 0.15),
    k.screwTop(-11.6, 1.67, 0, 0.2), k.screwTop(-10.2, 1.67, 0, 0.2),
    C(0.26, 1.8, -7.6, 1.5, 0, 'bare'),
    C(0.36, 0.5, -5.2, 1.15, 0, 'steel', 'y'),
    pin(-13.0, 0, 2.1, 0.12),
    /* the flat you can see through the ejection port */
    RB(5.7, 0.95, 0.3, -6.7, 0.07, 1.11, 'bare', 0.3),
    C(0.17, 0.05, -5.2, 0.07, 1.27, 'slot', 'z'), C(0.17, 0.05, -6.0, 0.07, 1.27, 'slot', 'z')
  ]);

  /* ---------- handguards ---------- */
  const handguard = (id, name, note, len, w, stats) => {
    const xs = [];
    for (let x = 4.6; x + 2.2 < len; x += 4.0) xs.push(x);
    const xd = xs.map((x) => x + 2.0).filter((x) => x + 2.2 < len);
    return opt(id, name, note, w, stats, [
      X(oct(2.28), 0.9, len, 'alu', { y: 0, hole: 1.62, r: 0.12 }),
      X(oct(2.44), 0.1, 2.5, 'alu', { y: 0, hole: 1.62, r: 0.12 }),
      both((s) => [screw(0.8, 0, s * 2.25, 0.24), screw(1.9, 0, s * 2.25, 0.24)]),
      R(0.2, len - 0.2, 2.08, 'alu'),
      both((s) => k.slots(xs, 0, s * FLAT, 3.2)),
      k.slots(xs, -FLAT, 0, 3.2, 'xz'),
      k.slots(xd, DIAG, DIAG, 3.2, 'xy', [-45, 0, 0]), k.slots(xd, DIAG, -DIAG, 3.2, 'xy', [45, 0, 0]),
      k.slots(xd, -DIAG, DIAG, 3.2, 'xy', [45, 0, 0]), k.slots(xd, -DIAG, -DIAG, 3.2, 'xy', [-45, 0, 0]),
      k.flipSight(len - 2.4, 3.0, true)
    ], { under: [Math.min(len * 0.6, len - 7), -FLAT, 0], side: [len - 6.5, 0, FLAT] });
  };
  const HG = {
    hg_full: handguard('hg_full', 'Long handguard', 'A cover around the barrel, so your front hand has a safe place to hold. This long one has more room for a grip and a light.', 33, 380, { acc: 2, mob: -2 }),
    hg_compact: handguard('hg_compact', 'Short handguard', 'A shorter cover around the barrel. Lighter and quicker to move, but with less room for your hand.', 23.5, 270, { mob: 3, ctl: -2 }),
    hg_ext: handguard('hg_ext', 'Extra-long handguard', 'The longest cover. It reaches almost to the end of a long barrel, so a bipod can sit far forward.', 38.5, 440, { acc: 3, mob: -4 })
  };

  /* ---------- barrels ---------- */
  const barrel = (id, name, note, len, gb, w, stats, heavy) => {
    const r0 = heavy ? 1.02 : 0.9;
    const xm = len - 2;
    return opt(id, name, note, w, stats, [
      L([[-2.0, 0.6], [-2.0, 1.25], [-0.4, 1.25], [-0.4, 1.5], [0.2, 1.5], [0.2, 1.22], [3.6, 1.22], [3.9, r0], [gb - 1.6, r0], [gb - 1.4, 0.95], [gb + 1.5, 0.95], [gb + 1.7, r0 - 0.08], [xm - 2.2, heavy ? 0.95 : 0.8], [xm - 2.0, 0.64], [xm, 0.64], [xm, 0.3], [xm - 1.2, 0.3]], 0, 0, 0, 'steel'),
      RB(2.6, 2.5, 2.1, gb, 0.35, 0, 'steel', 0.3),
      C(0.2, gb + 1.0, (gb - 2) / 2, 1.35, 0, 'bare'),
      C(0.16, 0.08, gb - 0.6, -0.92, 0, 'slot', 'y'), C(0.16, 0.08, gb + 0.6, -0.92, 0, 'slot', 'y'),
      D('5.56  1:7', xm - 5.5, heavy ? 0.95 : 0.815, 0, 0.3, { side: 't' })
    ], { muzzle: [xm, 0, 0] });
  };
  const BL = {
    bl_std: barrel('bl_std', 'Standard barrel', 'The tube the bullet travels down. A middle length that works well for most things.', 36.8, 19.7, 780, null),
    bl_short: barrel('bl_short', 'Short barrel', 'A shorter tube. Easier to move in tight places, but the bullet does not reach as far.', 26.2, 11.5, 640, { mob: 6, rng: -8, dmg: -3 }),
    bl_long: barrel('bl_long', 'Long barrel', 'A longer tube. The bullet goes further and straighter, but the rifle is slower to move.', 45.7, 24.9, 940, { rng: 9, dmg: 4, acc: 3, mob: -6 }),
    bl_match: barrel('bl_match', 'Heavy match barrel', 'A long, thick tube made with extra care. It stays still when you shoot, so far shots land close together.', 50.8, 30.5, 1320, { rng: 4, acc: 5, mob: -5 }, true)
  };

  /* ---------- stocks (each one brings its own tube) ---------- */
  const tube = (len) => [
    L([[-21.4 - len, 0], [-21.4 - len, 1.3], [-21.2 - len, 1.45], [-21.4, 1.45], [-21.4, 0]], 0, 0, 0, 'alu'),
    L([[-23.0, 1.45], [-23.0, 1.9], [-21.75, 1.9], [-21.75, 1.45]], 0, 0, 0, 'knurl'),
    RB(0.32, 4.3, 3.0, -21.56, -0.55, 0, 'steel', 0.7, 'yz')
  ];
  const ST = {
    st_adj: opt('st_adj', 'Sliding stock', 'The part that rests on your shoulder. This one slides in and out to fit the length of your arm.', 420, null, [
      tube(18.4),
      B(13, 0.5, 0.9, -32.2, -1.62, 0, 'alu'),
      P([[-27.8, 2.1, 0.3], [-43.2, 2.2, 0.8], [-44.6, 1.2, 0.6], [-45.4, -9.4, 0.5], [-43.0, -9.9, 0.6], [-37.2, -3.4, 1.5], [-29.6, -2.5, 0.5], [-27.8, -1.9, 0.3]], 3.4, 'poly', { r: 0.3, bv: 0.45, bs: 4, holes: [[[-39.2, -2.9], [-43.3, -7.6], [-43.6, -2.6]]], hr: 0.5 }),
      RB(1.0, 11.6, 3.5, -45.5, -4.1, 0, 'rubber', 0.45, 'xy', [0, 0, -4.3]),
      many(7, (i) => B(0.08, 0.5, 3.52, -46.0 + (i - 3) * 0.105, -8.2 + i * 1.4, 0, 'slot', [0, 0, -4.3])),
      P([[-30.4, -2.5], [-35.6, -3.15], [-35.6, -3.75, 0.2], [-30.9, -3.25, 0.2]], 1.3, 'poly', { r: 0.1, bv: 0.12 }),
      both((s) => [C(0.55, 0.16, -41.6, 0.3, s * 1.7, 'steel', 'z'), C(0.33, 0.06, -41.6, 0.3, s * 1.76, 'slot', 'z')]),
      both((s) => k.grooves(-36, 5, 0.9, 1.2, 1.0, s * 1.71, 0, 0.16))
    ]),
    st_fixed: opt('st_fixed', 'Solid stock', 'A solid shoulder rest. It keeps the rifle steady when it kicks.', 620, { ctl: 7, acc: 3, mob: -5 }, [
      L([[-23.0, 1.45], [-23.0, 1.9], [-21.75, 1.9], [-21.75, 1.45]], 0, 0, 0, 'knurl'),
      RB(0.32, 4.3, 3.0, -21.56, -0.55, 0, 'steel', 0.7, 'yz'),
      LF([[-47.4, -9.8, 2.0, 1.75, 4.5], [-44, -9.0, 2.0, 1.8, 4], [-36, -6.4, 1.95, 1.8, 3.6], [-28, -3.9, 1.85, 1.7, 3.4], [-22.6, -2.3, 1.75, 1.6, 3.4]], 'poly', { cap: [0.3, 0.4] }),
      RB(1.1, 12.2, 3.6, -47.9, -3.9, 0, 'rubber', 0.5),
      many(8, (i) => B(0.08, 0.5, 3.62, -48.46, -8.9 + i * 1.4, 0, 'slot')),
      TB([[-43.5, -8.9, 0], [-43.0, -10.4, 0], [-41.0, -10.0, 0], [-40.6, -8.0, 0]], 0.2, 'steel'),
      both((s) => screw(-46.2, -1.0, s * 1.7, 0.3))
    ]),
    st_pdw: opt('st_pdw', 'Wire stock', 'A very short shoulder rest on two steel rods. It makes the rifle easy to carry, but it kicks more.', 300, { mob: 7, ctl: -5 }, [
      tube(9.5),
      both((s) => C(0.34, 15.5, -29.2, 0.5, s * 1.55, 'steel')),
      RB(3.0, 2.2, 3.9, -23.2, 0.4, 0, 'alu', 0.5),
      P([[-36.4, 2.4, 0.5], [-38.0, 2.4, 0.5], [-38.5, -8.6, 0.5], [-36.9, -8.6, 0.5]], 3.6, 'alu', { r: 0.3, bv: 0.3 }),
      RB(0.8, 11.2, 3.7, -38.75, -3.1, 0, 'rubber', 0.35, 'xy', [0, 0, -2.6])
    ]),
    st_prec: opt('st_prec', 'Precision stock', 'A shoulder rest you can set up to fit you exactly: the cheek rest goes up and down and the back moves in and out.', 780, { acc: 5, ctl: 6, mob: -7 }, [
      L([[-23.0, 1.45], [-23.0, 1.9], [-21.75, 1.9], [-21.75, 1.45]], 0, 0, 0, 'knurl'),
      RB(0.32, 4.3, 3.0, -21.56, -0.55, 0, 'steel', 0.7, 'yz'),
      P([[-22.2, 1.8], [-30.4, 1.9], [-40.6, 1.9], [-46.2, 1.9, 0.6], [-46.8, -9.6, 0.6], [-44.0, -10.0, 0.6], [-41.0, -6.4, 1.0], [-33.0, -5.6, 1.2], [-28.8, -2.7, 0.8], [-22.2, -2.0]], 3.4, 'poly', { r: 0.3, bv: 0.45, bs: 4, holes: [[[-34.0, -0.6], [-41.0, -0.6], [-43.4, -4.4], [-40.4, -4.6], [-34.0, -3.6]]], hr: 0.7 }),
      P([[-30.6, 1.75], [-40.4, 1.75], [-40.4, 3.3, 0.5], [-30.6, 3.3, 0.5]], 3.7, 'poly', { r: 0.2, bv: 0.5, bs: 4 }),
      both((s) => [C(0.8, 0.5, -35.5, 1.0, s * 1.95, 'knurl', 'z'), C(0.8, 0.5, -44.4, -2.0, s * 1.95, 'knurl', 'z')]),
      RB(1.4, 12.2, 3.6, -47.6, -3.9, 0, 'rubber', 0.5),
      many(8, (i) => B(0.08, 0.5, 3.62, -48.31, -8.9 + i * 1.4, 0, 'slot'))
    ])
  };

  /* ---------- magazines ---------- */
  const lips = () => [
    RB(5.9, 0.5, 1.5, -4.02, -2.05, 0, 'poly', 0.2),
    k.round('rifle', -6.7, -1.82, 0)
  ];
  const MG = {
    mg_30: opt('mg_30', '30-round magazine', 'The box that holds the rounds. A spring inside pushes them up into the rifle one at a time.', 130, null, [
      P([[-7.1, -2.3], [-0.95, -2.3], [-0.95, -9.0, 4], [-0.3, -14.6, 6], [1.16, -19.04, 0.3], [-4.76, -20.76, 0.3], [-6.45, -14.6, 6], [-7.1, -9.0, 4]], 2.26, 'poly', { r: 0.2, bv: 0.22 }),
      both((s) => P([[-6.5, -9.4], [-1.55, -9.4], [-0.9, -14.6, 5], [0.3, -18.6, 0.3], [-4.4, -19.9, 0.3], [-5.85, -14.6, 5]], 0.1, 'ribbed', { r: 0.3, bv: 0.04, z: s * 1.12 })),
      RB(6.8, 0.9, 2.7, -1.7, -20.25, 0, 'poly', 0.3, 'xy', [0, 0, 16.2]),
      lips()
    ]),
    mg_20: opt('mg_20', '20-round magazine', 'A short, straight box. It holds fewer rounds, but it is light and stays out of the way when you rest the rifle.', 100, { mob: 3 }, [
      P([[-7.1, -2.3], [-0.95, -2.3], [-0.95, -13.9, 0.3], [-7.1, -13.9, 0.3]], 2.26, 'stamped', { r: 0.2, bv: 0.18 }),
      both((s) => many(3, (i) => RB(0.5, 9.0, 0.08, -5.4 + i * 1.4, -9.2, s * 1.13, 'stamped', 0.2))),
      RB(6.6, 0.5, 2.6, -4.02, -14.05, 0, 'stamped', 0.2),
      lips()
    ]),
    mg_drum: opt('mg_drum', '60-round drum', 'A big round drum that holds the most rounds. Fewer reloads, but it is heavy and bulky.', 620, { mob: -11, ctl: 2 }, [
      P([[-7.1, -2.3], [-0.95, -2.3], [-0.95, -9.5], [-7.1, -9.5]], 2.26, 'poly', { r: 0.2, bv: 0.2 }),
      L([[-2.6, 0], [-2.6, 5.6], [-2.3, 6.1], [-1.2, 6.2], [1.2, 6.2], [2.3, 6.1], [2.6, 5.6], [2.6, 0]], -4.0, -14.4, 0, 'poly', 'z'),
      both((s) => [C(2.0, 0.3, -4.0, -14.4, s * 2.65, 'black', 'z'), C(0.6, 0.3, -4.0, -14.4, s * 2.85, 'steel', 'z')]),
      both((s) => many(6, (i) => RB(3.0, 0.5, 0.12, -4.0 + Math.cos(i * Math.PI / 3) * 3.6, -14.4 + Math.sin(i * Math.PI / 3) * 3.6, s * 2.62, 'black', 0.2, 'xy', [0, 0, i * 60]))),
      lips()
    ])
  };

  /* ---------- the three guns ---------- */
  const pick = (table, ids) => ids.map((id) => table[id]);
  const make = (p) => GS.ARMORY.add({
    id: p.id, code: p.code, label: p.label, cls: p.cls, sort: p.sort, spec: p.spec, base: p.base,
    slots: ['optic', 'muzzle', 'barrel', 'hguard', 'under', 'side', 'mag', 'stock'],
    strip: ['mag', 'optic', 'side', 'under', 'muzzle', 'stock', 'upper', 'charge', 'bolt', 'hguard', 'barrel'],
    nodes: [
      { id: 'lower', name: 'Lower receiver', options: [lower(p.code)] },
      { id: 'upper', name: 'Upper receiver', host: 'lower', out: [[0, 14, 0]], needs: ['mag'], options: [upper()] },
      { id: 'charge', name: 'Charging handle', host: 'upper', out: [[-7, 0, 0], [-12, 7, 0]], needs: ['upper'], options: [charge()] },
      { id: 'bolt', name: 'Bolt carrier group', host: 'upper', out: [[-27, 0, 0]], needs: ['upper', 'charge'], options: [bolt()] },
      { id: 'hguard', name: 'Handguard', host: 'upper', out: [[30, 0, 0], [32, -13, 0]], dflt: p.dflt.hguard, options: pick(HG, p.hguards) },
      { id: 'barrel', name: 'Barrel', host: 'upper', out: [[14, 0, 0]], needs: ['hguard', 'bolt'], dflt: p.dflt.barrel, options: pick(BL, p.barrels) },
      { id: 'stock', name: 'Stock', host: 'lower', out: [[-16, 0, 0]], dflt: p.dflt.stock, options: pick(ST, p.stocks) },
      { id: 'mag', name: 'Magazine', host: 'lower', out: [[1.5, -18, 0]], dflt: p.dflt.mag, options: pick(MG, p.mags) },
      { id: 'optic', name: 'Optic', host: 'upper', at: [-8.7, 3.0, 0], out: [[0, 9, 0]], dflt: p.dflt.optic, options: [none('No optic', 'No sight fitted. You aim with the two small fold-down sights on the rail.')].concat(p.optics) },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[9, 0, 0]], dflt: p.dflt.muzzle, options: [none('Bare muzzle', 'Nothing on the end of the barrel.'), k.mzFlash(), k.mzComp(), k.mzBrake(0.85), k.mzSupp(17, 1.9, 'GB QD-556')] },
      { id: 'under', name: 'Underbarrel', host: 'hguard', out: [[0, -9, 0]], dflt: p.dflt.under, options: [none('Nothing fitted', 'The space under the handguard is left empty.'), k.ubVert(), k.ubAngled(), k.ubStop(), k.ubBipod()] },
      { id: 'side', name: 'Side rail', host: 'hguard', out: [[0, 0, 10]], dflt: p.dflt.side, options: [none('Nothing fitted', 'The side of the handguard is left empty.'), k.sdLight(), k.sdLaser()] }
    ]
  });

  const scope4 = () => k.scope('op_4x', '4x scope', 'Makes far targets look four times closer. Helps with longer shots, but is slower up close.', 16, 1.4, 2.0, 430, { rng: 10, acc: 8, mob: -5 });
  const scope6 = () => k.scope('op_6x', '6x scope', 'Makes far targets look six times closer. Good for medium and long shots.', 26, 1.5, 2.4, 620, { rng: 8, acc: 10, mob: -4 });
  const scope10 = () => k.scope('op_10x', '10x scope', 'Makes far targets look ten times closer. Best for the longest shots, but heavy.', 32, 1.7, 2.9, 840, { rng: 14, acc: 13, mob: -8 });

  make({
    id: 'carbine', code: 'CR-01', label: 'Carbine', cls: 'rifle', sort: 10,
    spec: '5.56 mm · gas operated · 30 rounds',
    base: { dmg: 52, rng: 58, acc: 60, ctl: 55, mob: 62 },
    hguards: ['hg_full', 'hg_compact'], barrels: ['bl_std', 'bl_short', 'bl_long'], stocks: ['st_adj', 'st_fixed', 'st_pdw'], mags: ['mg_30', 'mg_20', 'mg_drum'],
    optics: [k.opDot(), k.opHolo(), k.opPrism(), scope4()],
    dflt: { hguard: 'hg_full', barrel: 'bl_std', stock: 'st_adj', mag: 'mg_30', optic: 'op_dot', muzzle: 'mz_flash', under: 'ub_vert', side: 'none' }
  });
  make({
    id: 'compact', code: 'CR-9K', label: 'Compact carbine', cls: 'rifle', sort: 20,
    spec: '5.56 mm · gas operated · short barrel',
    base: { dmg: 49, rng: 48, acc: 54, ctl: 50, mob: 74 },
    hguards: ['hg_compact', 'hg_full'], barrels: ['bl_short', 'bl_std'], stocks: ['st_pdw', 'st_adj'], mags: ['mg_30', 'mg_20', 'mg_drum'],
    optics: [k.opDot(), k.opHolo(), k.opPrism()],
    dflt: { hguard: 'hg_compact', barrel: 'bl_short', stock: 'st_pdw', mag: 'mg_30', optic: 'op_holo', muzzle: 'mz_supp', under: 'ub_stop', side: 'sd_light' }
  });
  make({
    id: 'marksman', code: 'DM-10', label: 'Marksman rifle', cls: 'sniper', sort: 20,
    spec: '5.56 mm · gas operated · match barrel',
    base: { dmg: 60, rng: 76, acc: 70, ctl: 58, mob: 44 },
    hguards: ['hg_ext', 'hg_full'], barrels: ['bl_match', 'bl_long'], stocks: ['st_prec', 'st_fixed', 'st_adj'], mags: ['mg_20', 'mg_30'],
    optics: [scope6(), scope10(), k.opPrism(), k.opDot()],
    dflt: { hguard: 'hg_ext', barrel: 'bl_match', stock: 'st_prec', mag: 'mg_20', optic: 'op_6x', muzzle: 'mz_brake', under: 'ub_bipod', side: 'none' }
  });
})();
