/* Steelwright · melee weapons, part 1: tools (claw hammer, sledgehammer, crowbar, pipe wrench, hatchet, fire axe).
   Game items: plain outside shapes, shown from the side like the guns. Each one is drawn lying straight along +X
   with the end that hits on the right, and is then leaned so that it rests on the mat the way it would in real
   life (see pose and restOf in gs-armory.js).
   Stat rows for this class: Damage, Reach, Speed, Lasts, Quiet (see the 'melee' class in gs-armory.js).
   Lasts is ten points for every hit a thing takes before it breaks. All of them are made up for this page. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const k = GS.kit;
  const RB = k.RB;
  const C = k.C;
  const P = k.P;
  const L = k.L;
  const HX = k.HX;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const none = k.none;
  const both = k.both;
  const bent = k.bent;
  const disc = k.disc;
  const over = k.over;
  const pose = k.pose;
  const restOf = k.restOf;
  const RAD = Math.PI / 180;
  const MARK = { c: 0xb4b8bd, a: 0.7 };

  /* a sleeve over a handle from x0 to x1, d thick (a grip, a wrap, a collar) */
  const cuff = (secs, x0, x1, d, m) => LF(over(secs, x0, x1, d), m, { cap: 0.08 });
  /* a thin ring around a handle at x (a groove, a rib, the end of a wrap) */
  const ring = (secs, x, half, d, m) => LF(over(secs, x - half, x + half, d), m, { cap: 0 });

  /* ---------- HM-01 claw hammer ---------- */
  /* the handle, from the end you hold to the top of the head: [along, under side, top side, half thickness, squareness] */
  const HM_HAFT = [[-18.0, -1.5, 1.5, 0.95, 2.6], [-16.6, -1.75, 1.75, 1.08, 2.6], [-13.0, -1.5, 1.5, 1.0, 2.5], [-6.0, -1.3, 1.3, 0.92, 2.4], [3.0, -1.08, 1.08, 0.84, 2.4], [9.0, -1.1, 1.1, 0.86, 2.6], [13.45, -1.12, 1.12, 0.88, 2.8]];
  /* the head sits around the handle here */
  const HM_X = 11.65;
  const hm = pose(restOf([[-16.6, -1.75], [-17.8, -1.55]], [[HM_X - 1.3, -5.24], [HM_X, -5.26]]));
  const hmEye = () => P([[10.05, -1.75, 0.6], [13.25, -1.75, 0.6], [13.25, 1.75, 0.6], [10.05, 1.75, 0.6]], 2.7, 'paint', { bv: 0.6, bs: 5 });
  /* the neck and the round face that does the hitting; the face is ground bright */
  const hmFace = () => [
    L([[-4.95, 1.36], [-4.35, 1.4], [-4.05, 1.16], [-2.9, 1.0], [-1.9, 1.24], [-1.5, 1.3], [-1.5, 0]], HM_X, 0, 0, 'paint', 'y'),
    L([[-5.26, 0], [-5.26, 1.18], [-5.14, 1.34], [-4.95, 1.37]], HM_X, 0, 0, 'bare', 'y'),
    D('HM-01', HM_X, 0.0, 1.36, 0.36, MARK)
  ];
  /* a claw is two prongs with a slot between them, joined where they leave the head */
  const hmClaw = (pts, rootTop) => [
    P([[10.35, 1.2, 0.2], [13.05, 1.2, 0.2], [13.2, rootTop, 0.6], [10.8, rootTop, 0.6]], 2.7, 'paint', { bv: 0.5, bs: 4 }),
    both((s) => P(pts, 1.08, 'paint', { z: s * 0.84, bv: 0.2 }))
  ];

  GS.ARMORY.add({
    id: 'hammer', code: 'HM-01', label: 'Claw hammer', tab: 'Hammer', cls: 'melee', sort: 10, role: 'Blunt',
    spec: 'Blunt · one hand',
    play: 'Fast and tough for its size. The reach is short, so you have to get close.',
    base: { dmg: 58, rch: 30, spd: 70, dur: 40, qt: 55 },
    slots: ['head', 'handle', 'grip'],
    strip: ['grip', 'head'],
    nodes: [
      { id: 'handle', name: 'Handle', icon: 'handle', options: [
        hm.opt('hh_wood', 'Hickory handle', 'A wooden handle that is thicker at the end, so it does not slide out of your hand. Wood takes up some of the shock of each hit.', 200, {}, [
          LF(HM_HAFT, 'ash')
        ]),
        hm.opt('hh_glass', 'Fibreglass handle', 'A yellow fibreglass handle with a black collar under the head. It does not split or rot, so it lasts longer.', 230, { dur: 10, spd: -2 }, [
          LF(HM_HAFT, 'mkYellow'),
          cuff(HM_HAFT, 7.4, 10.0, 0.15, 'rubber'),
          cuff(HM_HAFT, -18.0, -17.0, 0.12, 'rubber')
        ]),
        hm.opt('hh_steel', 'Steel handle', 'Head and handle are one piece of steel. It can not snap, but it is heavier and it rings when it hits.', 330, { dmg: 3, spd: -5, dur: 20, qt: -8 }, [
          LF([[-18.0, -1.5, 1.5, 0.6, 4], [-16.6, -1.75, 1.75, 0.64, 4], [-14.4, -1.15, 1.15, 0.52, 4], [-6.0, -1.0, 1.0, 0.48, 4], [9.0, -0.98, 0.98, 0.52, 4], [13.45, -1.0, 1.0, 0.6, 4]], 'bare')
        ])
      ] },
      { id: 'head', name: 'Head', icon: 'hammer', host: 'handle', out: hm.out([[9, 0, 0]]), options: [
        hm.opt('hd_claw', 'Curved claw', 'A flat face for hitting and a curved claw on the back. The claw hooks under things and pulls them out.', 454, {}, [
          hmEye(), hmFace(),
          hmClaw([[10.35, 1.2, 0.2], [13.05, 1.2, 0.2], [13.2, 3.4, 2.4], [12.3, 5.9, 3], [10.5, 7.5, 3], [8.1, 8.3, 0.08], [7.95, 8.05, 0.08], [9.9, 6.7, 3], [10.95, 4.8, 3], [10.75, 2.9, 2]], 3.3)
        ]),
        hm.opt('hd_rip', 'Straight claw', 'The claw is longer and almost straight. It digs in and pries boards apart, and the extra steel adds a little weight.', 510, { dmg: 3, spd: -3 }, [
          hmEye(), hmFace(),
          hmClaw([[10.35, 1.2, 0.2], [13.05, 1.2, 0.2], [13.25, 3.8, 1.6], [12.0, 9.1, 0.08], [11.7, 9.05, 0.08], [10.7, 3.5, 1.6]], 3.6)
        ]),
        hm.opt('hd_ball', 'Ball peen', 'A round steel ball on the back in place of the claw. Compact and well balanced, so it swings a little faster.', 400, { dmg: -2, spd: 4 }, [
          hmEye(), hmFace(),
          L([[1.5, 0], [1.5, 1.28], [2.3, 0.98], [3.2, 0.96], [3.75, 1.26]], HM_X, 0, 0, 'paint', 'y'),
          L([[3.75, 1.27], [4.4, 1.5], [5.1, 1.36], [5.6, 0.9], [5.8, 0]], HM_X, 0, 0, 'bare', 'y')
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'grip', host: 'handle', out: hm.out([[-9, 0, 0]]), options: [
        hm.opt('hg_rubber', 'Rubber grip', 'A ribbed rubber sleeve on the lower handle. It does not slip in a wet hand.', 70, { spd: 2 }, [
          cuff(HM_HAFT, -18.0, -6.4, 0.16, 'rubber'),
          many(7, (i) => ring(HM_HAFT, -15.2 + i * 1.2, 0.2, 0.23, 'rubber'))
        ]),
        hm.opt('hg_leather', 'Leather grip', 'Rings of leather pressed onto the handle and polished smooth. A little heavier than rubber, and it looks the part.', 85, { spd: 1, qt: 2 }, [
          cuff(HM_HAFT, -17.6, -7.2, 0.15, 'leather'),
          many(12, (i) => ring(HM_HAFT, -16.8 + i * 0.82, 0.045, 0.16, 'slot')),
          ring(HM_HAFT, -7.3, 0.22, 0.2, 'bare')
        ]),
        none('Bare handle', 'No grip at all. The lightest choice, but it can slip.')
      ] }
    ]
  });

  /* ---------- SL-08 sledgehammer ---------- */
  const SL_HAFT = [[-46.0, -1.7, 1.7, 1.25, 2.6], [-44.4, -1.95, 1.95, 1.4, 2.6], [-40.0, -1.75, 1.75, 1.3, 2.5], [-20.0, -1.6, 1.6, 1.2, 2.4], [10.0, -1.5, 1.5, 1.15, 2.4], [30.0, -1.6, 1.6, 1.2, 2.5], [38.0, -1.75, 1.75, 1.3, 2.8], [45.0, -1.75, 1.75, 1.3, 2.8]];
  const SL_X = 41.6;
  const sl = pose(restOf([[-44.4, -1.95], [-45.8, -1.75]], [[SL_X - 2.6, -7.75], [SL_X, -7.75]]));
  /* a bright, slightly domed face at each end of the head; r is the radius of the head there */
  const slFaces = (r) => [
    L([[-7.75, 0], [-7.75, r - 0.4], [-7.45, r - 0.04], [-7.2, r]], SL_X, 0, 0, 'bare', 'y'),
    L([[7.2, r], [7.45, r - 0.04], [7.75, r - 0.4], [7.75, 0]], SL_X, 0, 0, 'bare', 'y')
  ];

  GS.ARMORY.add({
    id: 'sledge', code: 'SL-08', label: 'Sledgehammer', tab: 'Sledge', cls: 'melee', sort: 20, role: 'Heavy',
    spec: 'Heavy · two hands',
    play: 'The hardest hit there is, with a long reach. It is very slow to swing and it is loud.',
    base: { dmg: 96, rch: 68, spd: 22, dur: 50, qt: 20 },
    slots: ['head', 'handle', 'grip', 'collar'],
    strip: ['grip', 'collar', 'head'],
    nodes: [
      { id: 'handle', name: 'Handle', icon: 'handle', options: [
        sl.opt('sh_wood', 'Hickory handle', 'A long wooden handle that swells at the end. Wood bends a little under a heavy hit, which is easier on the hands.', 800, {}, [
          LF(SL_HAFT, 'ash')
        ]),
        sl.opt('sh_glass', 'Fibreglass handle', 'A yellow fibreglass handle with a black cap on the end. It does not split, so it takes more hits.', 900, { dur: 10, spd: -1 }, [
          LF(SL_HAFT, 'mkYellow'),
          cuff(SL_HAFT, -46.0, -44.6, 0.14, 'rubber')
        ]),
        sl.opt('sh_core', 'Steel core handle', 'A steel bar inside a black jacket. Almost impossible to break, but it is the heaviest handle.', 1250, { dmg: 2, spd: -3, dur: 30 }, [
          LF(SL_HAFT, 'poly'),
          many(9, (i) => ring(SL_HAFT, -40.0 + i * 2.0, 0.28, 0.07, 'slot'))
        ])
      ] },
      { id: 'head', name: 'Head', icon: 'hammer', host: 'handle', out: sl.out([[11, 0, 0]]), options: [
        sl.opt('sd_oct', 'Eight-sided head', 'A forged steel block with eight flat sides and a bright face at each end.', 3630, {}, [
          HX(3.464, 11.2, SL_X, 0, 0, 'paint', 'y', 8),
          L([[-7.2, 3.0], [-5.6, 3.08]], SL_X, 0, 0, 'paint', 'y'),
          L([[5.6, 3.08], [7.2, 3.0]], SL_X, 0, 0, 'paint', 'y'),
          slFaces(3.0),
          D('SL-08', SL_X, 1.1, 3.21, 0.62, MARK),
          D('8 LB', SL_X, -1.3, 3.21, 0.9, MARK)
        ]),
        sl.opt('sd_round', 'Round head', 'A round head with a thick middle. The same weight in a shape that is easier to swing.', 3630, { spd: 2, dmg: -2 }, [
          L([[-7.2, 3.0], [-5.4, 3.2], [-4.8, 3.0], [-3.4, 2.9], [-2.7, 3.3], [2.7, 3.3], [3.4, 2.9], [4.8, 3.0], [5.4, 3.2], [7.2, 3.0]], SL_X, 0, 0, 'paint', 'y'),
          slFaces(3.0)
        ]),
        sl.opt('sd_dead', 'Dead-blow head', 'A hollow plastic head filled with steel shot. It does not bounce and it is far quieter, but it hits softer.', 2700, { dmg: -14, spd: 4, qt: 22, dur: -10 }, [
          L([[-7.75, 0], [-7.75, 2.6], [-7.5, 2.95], [-5.9, 2.95], [-5.7, 3.25], [5.7, 3.25], [5.9, 2.95], [7.5, 2.95], [7.75, 2.6], [7.75, 0]], SL_X, 0, 0, 'mkOrange', 'y')
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'grip', host: 'handle', out: sl.out([[-12, 0, 0]]), options: [
        sl.opt('sg_rubber', 'Rubber grip', 'A long ribbed sleeve for both hands. It stops the handle turning when the head lands off centre.', 90, { spd: 2 }, [
          cuff(SL_HAFT, -46.0, -22.0, 0.17, 'rubber'),
          many(14, (i) => ring(SL_HAFT, -42.6 + i * 1.5, 0.24, 0.25, 'rubber'))
        ]),
        sl.opt('sg_tape', 'Tape wrap', 'Black cloth tape wound round the lower handle. Cheap, light and easy to replace.', 35, { spd: 1 }, [
          cuff(SL_HAFT, -44.0, -24.0, 0.07, 'tape'),
          many(13, (i) => ring(SL_HAFT, -43.2 + i * 1.55, 0.06, 0.085, 'slot'))
        ]),
        none('Bare handle', 'Plain wood all the way down.')
      ] },
      { id: 'collar', name: 'Collar', icon: 'ring', host: 'handle', dflt: 'none', out: sl.out([[0, 0, 5]]), options: [
        sl.opt('sc_rubber', 'Rubber collar', 'A thick rubber sleeve just under the head. If you miss and the handle lands instead, the collar takes the hit.', 140, { dur: 10, spd: -1 }, [
          cuff(SL_HAFT, 32.6, 38.3, 0.26, 'rubber'),
          ring(SL_HAFT, 32.9, 0.3, 0.36, 'rubber')
        ]),
        sl.opt('sc_steel', 'Steel collar', 'A steel sleeve under the head. It protects the handle even better than rubber, and it adds weight.', 260, { dur: 20, spd: -2, qt: -3 }, [
          cuff(SL_HAFT, 33.6, 38.3, 0.16, 'bare'),
          [34.6, 37.2].map((x) => C(0.34, 3.0, x, 0, 0, 'steel', 'z'))
        ]),
        none('No collar', 'Nothing between the head and the handle.')
      ] }
    ]
  });

  /* ---------- CB-12 crowbar ---------- */
  /* the bend of the hook: a round arc that starts where the straight bar ends and comes back underneath */
  const CB_ARC = many(17, (i) => {
    const a = (90 - i * 12.5) * RAD;
    return [28.5 + Math.cos(a) * 5.3, -5.3 + Math.sin(a) * 5.3];
  });
  const CB_PATH = [[-34.2, 0]].concat(CB_ARC);
  /* the claw carries on from the end of the arc: along = the way it points, side = across it (+ is the inside of the hook) */
  const CB_A = CB_ARC[16];
  const cbAt = (along, side) => [CB_A[0] - 0.94 * along + 0.342 * side, CB_A[1] + 0.342 * along + 0.94 * side];
  const CB_WEDGE = [cbAt(-0.6, 0.95), cbAt(-0.6, -0.95), cbAt(5.8, -0.52), cbAt(5.8, -0.38)];
  /* the neck starts just before the end of the arc, so its corner is not lower than the bend that rests on the mat */
  const CB_NECK = [cbAt(-0.6, 0.95), cbAt(-0.6, -0.95), cbAt(1.3, -0.92), cbAt(1.3, 0.84)];
  /* the far end, bent down a little so that it gets under things */
  const CB_TIP = [[-33.8, 0.95], [-33.8, -0.95], [-38.6, -1.75, 0.05], [-38.75, -1.58, 0.05], [-36.2, 0.45, 2]];
  const cb = pose(restOf([[-38.6, -1.75], [-38.75, -1.58]], many(9, (i) => {
    const a = (-70 - i * 5) * RAD;
    return [28.5 + Math.cos(a) * 6.25, -5.3 + Math.sin(a) * 6.25];
  })));
  const cbBar = (id, name, note, w, stats, m) => cb.opt(id, name, note, w, stats, [
    P(bent(CB_PATH, 1.9), 1.9, m, { bv: 0.5, bs: 2 }),
    D('CB-12', 4, 0, 0.96, 0.5, MARK)
  ]);

  GS.ARMORY.add({
    id: 'crowbar', code: 'CB-12', label: 'Crowbar', tab: 'Crowbar', cls: 'melee', sort: 30, role: 'Blunt',
    spec: 'Blunt · one piece of steel',
    play: 'One solid bar of steel, so it almost never breaks. A good reach and a fair hit, at a middling speed.',
    base: { dmg: 72, rch: 56, spd: 50, dur: 100, qt: 30 },
    slots: ['bar', 'claw', 'tip', 'grip'],
    strip: ['grip', 'tip', 'claw'],
    nodes: [
      { id: 'bar', name: 'Bar', icon: 'pole', options: [
        cbBar('cb_paint', 'Painted steel', 'A forged steel bar with a painted coat. The colour finish you pick changes the paint.', 1750, {}, 'paint'),
        cbBar('cb_red', 'Red enamel', 'The same bar in bright red enamel, the colour most people think of.', 1750, {}, 'mkCrimson'),
        cbBar('cb_ti', 'Titanium', 'A bare titanium bar. Much lighter, so it swings faster, but it hits a little softer and does not last quite as long.', 1000, { dmg: -6, spd: 8, dur: -10 }, 'bare')
      ] },
      { id: 'claw', name: 'Hook end', icon: 'part', host: 'bar', out: cb.out([[-6.6, 2.4, 0]]), options: [
        cb.opt('cc_nail', 'Nail claw', 'The end of the hook is flattened and split in two. The slot grips a nail so the bend can lever it out.', 120, {}, [
          P(CB_NECK, 3.3, 'bare', { bv: 0.5, bs: 3 }),
          both((s) => P(CB_WEDGE, 1.5, 'bare', { z: s * 1.05, bv: 0.1 }))
        ]),
        cb.opt('cc_blade', 'Wide blade', 'One wide flat blade with no slot. It spreads the load, so it is the best end for prying things open.', 150, { dmg: 2, spd: -1 }, [
          P(CB_NECK, 4.0, 'bare', { bv: 0.5, bs: 3 }),
          P(CB_WEDGE, 4.6, 'bare', { bv: 0.12 })
        ]),
        cb.opt('cc_pick', 'Pick point', 'The hook ends in a round point. All the force lands on one small spot.', 110, { dmg: 5, dur: -10 }, [
          L([[-0.8, 0], [-0.8, 1.0], [1.0, 0.98], [5.4, 0.16], [5.6, 0]], CB_A[0], CB_A[1], 0, 'bare', 'x', { rot: [0, 0, 160] })
        ])
      ] },
      { id: 'tip', name: 'Far end', icon: 'part', host: 'bar', out: cb.out([[-7, 0, 0]]), options: [
        cb.opt('ct_chisel', 'Chisel end', 'A flat chisel edge, bent down a little so that it slides under things.', 60, {}, [
          P(CB_TIP, 2.4, 'bare', { bv: 0.12 })
        ]),
        cb.opt('ct_point', 'Pinch point', 'A round point for lining up holes and for getting into narrow gaps.', 55, { dmg: 2 }, [
          L([[-0.6, 0], [-0.6, 0.98], [0.6, 0.95], [4.75, 0.12], [4.9, 0]], -34.2, 0, 0, 'bare', 'x', { rot: [0, 0, 200] })
        ]),
        cb.opt('ct_scraper', 'Wide scraper', 'A wide flat blade for scraping and lifting. It adds a little weight at the back.', 110, { spd: -1 }, [
          P(CB_TIP, 4.8, 'bare', { bv: 0.12 })
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'grip', host: 'bar', dflt: 'none', out: cb.out([[0, 0, 4.6]]), options: [
        cb.opt('cg_tape', 'Tape wrap', 'Black cloth tape wound round the middle of the bar. Cold steel is easier to hold with tape on it.', 30, { spd: 1 }, [
          RB(17.0, 2.04, 2.04, -15.0, 0, 0, 'tape', 0.56, 'yz'),
          many(11, (i) => RB(0.1, 2.07, 2.07, -22.6 + i * 1.52, 0, 0, 'slot', 0.57, 'yz'))
        ]),
        cb.opt('cg_rubber', 'Rubber sleeve', 'A ribbed rubber sleeve where your hand goes. It takes some of the sting out of a hard hit.', 90, { spd: 2, qt: 2 }, [
          RB(18.0, 2.26, 2.26, -15.0, 0, 0, 'rubber', 0.72, 'yz'),
          many(8, (i) => RB(0.5, 2.44, 2.44, -22.0 + i * 2.0, 0, 0, 'rubber', 0.8, 'yz'))
        ]),
        none('Bare steel', 'Nothing on the bar at all.')
      ] }
    ]
  });

  /* ---------- PW-13 pipe wrench ---------- */
  const pw = pose(restOf([[-23.4, -1.45]], [[14.6, -2.2], [21.7, -2.3], [24.5, -2.3]]));
  /* a row of saw teeth along a jaw: from y0 to y1 at x, biting toward dir (+1 = toward +X) */
  const teeth = (x, y0, y1, n, dir) => many(n * 2 + 1, (i) => [x + (i % 2 ? dir * 0.24 : 0), y0 + (y1 - y0) * i / (n * 2)]);
  const pwBody = (id, name, note, w, stats, m) => pw.opt(id, name, note, w, stats, [
    /* the handle: a thin web between two rails, with a hole to hang it up by */
    P([[-23.0, -1.1], [8.4, -1.6], [8.4, 1.5], [-23.0, 1.05]], 0.8, m, { bv: 0.1, holes: [disc(-21.0, 0, 0.62, 18)], hr: 0 }),
    P(bent([[-23.2, 1.2], [8.6, 1.72]], 0.5), 1.7, m, { bv: 0.14 }),
    P(bent([[-23.2, -1.2], [8.6, -1.82]], 0.5), 1.7, m, { bv: 0.14 }),
    P([[-23.4, -1.45, 0.6], [-22.4, -1.45], [-22.4, 1.45], [-23.4, 1.45, 0.6]], 1.7, m, { bv: 0.14 }),
    /* the head: the heel jaw at the end of the handle, and a frame on top that the hook jaw slides through */
    P([[8.2, -2.0, 0.5], [14.4, -2.2, 0.3], [18.0, -2.2, 0.3], [18.0, 0.95, 0.2], [8.2, 0.95, 0.2]], 2.5, m, { bv: 0.3 }),
    P([[8.0, 0.6], [9.7, 0.6], [9.7, 3.75, 0.4], [8.0, 3.75, 0.6]], 3.0, m, { bv: 0.3 }),
    P([[12.8, 0.6], [14.5, 0.6], [14.5, 3.75, 0.6], [12.8, 3.75, 0.4]], 3.0, m, { bv: 0.3 }),
    /* the heel jaw has a hard steel insert with teeth */
    P([[17.2, -2.05]].concat(teeth(18.25, -2.05, 0.85, 6, 1), [[17.2, 0.85]]), 2.1, 'bare', { bv: 0.05 }),
    D('PW-13', -7.5, 0, 0.41, 0.62, MARK),
    D('18', 3.2, 0, 0.41, 0.8, MARK)
  ]);
  /* the hook jaw: a threaded shank that slides through the frame, and the hook that comes down in front of the heel jaw */
  const pwHook = (out, deep, face) => [
    RB(15.4, 1.8, 1.5, 14.9, 2.25, 0, 'steel', 0.3),
    many(13, (i) => RB(0.14, 1.86, 1.56, 8.6 + i * 0.62, 2.25, 0, 'slot', 0.05)),
    P([[20.6, 3.15, 0.3], [22.6 + out, 3.15, 1.4], [23.75 + out, 2.0, 1.0], [23.6 + out, -2.3, 0.4]].concat(face, [[21.2, 1.35, 0.3], [20.6, 1.35]]), deep, 'steel', { bv: 0.25 })
  ];

  GS.ARMORY.add({
    id: 'wrench', code: 'PW-13', label: 'Pipe wrench', tab: 'Wrench', cls: 'melee', sort: 40, role: 'Blunt',
    spec: 'Blunt · heavy for its size',
    play: 'A lump of iron with a jaw on the end. It hits harder than a hammer and it is very hard to break, but it is slow for its size.',
    base: { dmg: 66, rch: 36, spd: 48, dur: 90, qt: 30 },
    slots: ['body', 'jaw', 'nut', 'grip'],
    strip: ['grip', 'jaw', 'nut'],
    nodes: [
      { id: 'body', name: 'Body', icon: 'body', options: [
        pwBody('pb_iron', 'Cast iron', 'A heavy cast iron handle and head with a painted coat. The colour finish you pick changes the paint.', 1500, {}, 'paint'),
        pwBody('pb_red', 'Red cast iron', 'The same iron body in the bright red these wrenches are known for.', 1500, {}, 'mkCrimson'),
        pwBody('pb_alu', 'Aluminium', 'A bare cast aluminium body. Much lighter, so it swings faster, but it hits softer and wears sooner.', 900, { dmg: -6, spd: 8, dur: -10 }, 'bare')
      ] },
      { id: 'jaw', name: 'Hook jaw', icon: 'part', host: 'body', out: pw.out([[13, 0, 0], [13, 4.5, 0]]), options: [
        pw.opt('pj_tooth', 'Toothed jaw', 'A steel hook with teeth that bite into round pipe. Turn the nut to open or close it.', 600, {}, [
          pwHook(1.0, 1.9, teeth(21.7, -2.3, 0.9, 6, -1)),
          P([[22.2, -2.3]].concat(teeth(21.7, -2.3, 0.9, 6, -1), [[22.2, 0.9]]), 2.0, 'bare', { bv: 0.04 })
        ]),
        pw.opt('pj_soft', 'Smooth jaw', 'A hook with a smooth brass pad in place of the teeth. It is made for soft pipe, and it makes less noise when it hits.', 580, { dmg: -3, qt: 5 }, [
          pwHook(1.0, 1.9, [[21.7, -2.3], [21.7, 0.9]]),
          P([[21.6, -2.25, 0.1], [22.15, -2.25], [22.15, 0.85], [21.6, 0.85, 0.1]], 2.0, 'brass', { bv: 0.08 })
        ]),
        pw.opt('pj_heavy', 'Heavy jaw', 'A thicker hook with more steel in it. The extra weight sits right at the end, so it hits harder.', 820, { dmg: 5, spd: -4, dur: 10 }, [
          pwHook(2.0, 2.4, teeth(21.7, -2.3, 0.9, 6, -1)),
          P([[22.2, -2.3]].concat(teeth(21.7, -2.3, 0.9, 6, -1), [[22.2, 0.9]]), 2.5, 'bare', { bv: 0.04 })
        ])
      ] },
      { id: 'nut', name: 'Nut', icon: 'ring', host: 'body', needs: ['jaw'], out: pw.out([[0, 0, 5.5]]), options: [
        pw.opt('pn_steel', 'Steel nut', 'A rough steel wheel on the thread of the hook jaw. Turning it moves the jaw in or out.', 90, {}, [
          C(2.05, 2.9, 11.25, 2.25, 0, 'knurl', 'x')
        ]),
        pw.opt('pn_brass', 'Brass nut', 'The same wheel in brass. Brass does not rust onto the thread.', 100, {}, [
          C(2.05, 2.9, 11.25, 2.25, 0, 'brass', 'x'),
          many(4, (i) => C(2.08, 0.1, 10.2 + i * 0.7, 2.25, 0, 'slot', 'x'))
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'grip', host: 'body', dflt: 'none', out: pw.out([[-9, 0, 0]]), options: [
        pw.opt('pg_dip', 'Dipped grip', 'The end of the handle dipped in thick blue rubber. Softer on the hand and a little quieter.', 60, { spd: 1, qt: 2 }, [
          P([[-23.7, -1.62, 0.6], [-10.6, -1.84, 0.2], [-10.6, 1.74, 0.2], [-23.7, 1.62, 0.6]], 2.05, 'toolBlue', { bv: 0.32, bs: 4 })
        ]),
        pw.opt('pg_tape', 'Tape wrap', 'Black cloth tape wound round the end of the handle.', 25, { spd: 1 }, [
          P([[-22.2, -1.5, 0.2], [-10.6, -1.7, 0.2], [-10.6, 1.6, 0.2], [-22.2, 1.4, 0.2]], 1.84, 'tape', { bv: 0.2 }),
          many(8, (i) => P([[-21.4 + i * 1.45, -1.25], [-21.3 + i * 1.45, -1.25], [-20.98 + i * 1.45, 1.2], [-21.08 + i * 1.45, 1.2]], 1.86, 'slot', { bv: 0 }))
        ]),
        none('Bare handle', 'Just the iron.')
      ] }
    ]
  });

  /* ---------- axes ---------- */
  /* An axe head is drawn around the middle of its eye: the first number runs along the handle, the second across
     it, and the bit hangs down. at() puts such an outline on a handle at ex, s times as big. */
  const at = (pts, ex, s) => pts.map((p) => (p[2] == null ? [ex + p[0] * s, p[1] * s] : [ex + p[0] * s, p[1] * s, p[2] * s]));
  /* a bit is three plates, each thinner than the one above: the cheek, the ground part, and the bright edge */
  const BIT = {
    cheek: [[-1.25, -1.3, 0.2], [-1.5, -3.6, 1.8], [-2.75, -6.4, 0.4], [3.25, -6.4, 0.4], [1.75, -3.6, 1.8], [1.4, -1.3, 0.2]],
    grind: [[-2.6, -6.0, 0.3], [-3.3, -7.6, 0.5], [-3.1, -8.5, 0.3], [0.3, -9.5, 6], [3.8, -8.3, 0.3], [3.7, -7.3, 0.4], [3.1, -6.0, 0.3]],
    edge: [[-3.25, -7.9, 0.2], [-3.3, -8.75, 0.25], [0.3, -10.0, 6], [4.05, -8.55, 0.25], [3.85, -7.7, 0.2], [0.3, -8.9, 6]]
  };
  /* the same with a long lower corner that reaches back toward the hand */
  const BEARD = {
    cheek: [[-1.25, -1.3, 0.2], [-1.6, -3.4, 1.6], [-3.6, -5.9, 0.4], [3.3, -5.9, 0.4], [1.9, -3.4, 1.6], [1.4, -1.3, 0.2]],
    grind: [[-3.5, -5.5, 0.3], [-5.0, -7.4, 0.4], [-4.7, -8.12, 0.3], [0.2, -9.38, 6], [3.9, -8.2, 0.3], [3.8, -7.2, 0.4], [3.2, -5.5, 0.3]],
    edge: [[-4.95, -7.7, 0.2], [-4.95, -8.4, 0.25], [0.3, -9.85, 6], [4.15, -8.45, 0.25], [3.95, -7.6, 0.2], [0.2, -8.9, 6]]
  };
  /* where the edge of a plain bit touches the mat */
  const BIT_REST = [[-3.25, -8.73], [-1.32, -9.44], [0.3, -9.71], [1.9, -9.38]];
  const axBit = (bit, ex, s, m) => [
    P(at(bit.cheek, ex, s), 1.5 * s, m, { bv: 0.32 * s }),
    P(at(bit.grind, ex, s), 0.9 * s, m, { bv: 0.3 * s }),
    P(at(bit.edge, ex, s), 0.26 * s, 'bare', { bv: 0.1 * s })
  ];
  /* the eye: the thick middle of the head that the handle goes through */
  const axEye = (ex, s, m) => P(at([[-1.6, -1.7, 0.7], [1.6, -1.7, 0.7], [1.6, 1.7, 0.7], [-1.6, 1.7, 0.7]], ex, s), 2.6 * s, m, { bv: 0.6 * s, bs: 5 });
  /* the back of the head: a flat hammer face, or a pick with a bright point */
  const axPoll = (ex, s, m) => P(at([[-1.2, 1.3, 0.2], [1.3, 1.3, 0.2], [1.5, 2.95, 0.35], [-1.4, 2.95, 0.35]], ex, s), 2.2 * s, m, { bv: 0.34 * s });
  const axPick = (ex, s, m) => [
    P(at([[-1.2, 1.3, 0.2], [1.3, 1.3, 0.2], [0.95, 4.2, 1.0], [0.3, 8.9, 0.05], [0.0, 8.85, 0.05], [-0.85, 4.2, 1.0]], ex, s), 1.2 * s, m, { bv: 0.3 * s }),
    P(at([[0.6, 6.7, 0.1], [0.3, 8.96, 0.04], [-0.01, 8.9, 0.04], [-0.42, 6.7, 0.1]], ex, s), 1.2 * s + 0.05, 'bare', { bv: 0.3 * s })
  ];

  /* ---------- AX-02 hatchet ---------- */
  /* the handle curves down toward the end, so the under side and the top side are not the same */
  const HT_HAFT = [[-19.0, -2.0, 0.9, 0.85, 2.6], [-17.6, -2.15, 1.15, 0.95, 2.6], [-14.5, -1.6, 1.3, 0.9, 2.5], [-8.0, -1.2, 1.35, 0.86, 2.4], [2.0, -1.15, 1.25, 0.84, 2.4], [9.0, -1.2, 1.2, 0.86, 2.6], [15.25, -1.2, 1.2, 0.86, 2.8]];
  const HT_X = 13.4;
  const ht = pose(restOf([[-17.6, -2.15], [-19.0, -2.0]], at(BIT_REST, HT_X, 1)));
  const htStamp = () => D('AX-02', HT_X + 0.2, -3.9, 0.76, 0.42, MARK);

  GS.ARMORY.add({
    id: 'hatchet', code: 'AX-02', label: 'Hatchet', tab: 'Hatchet', cls: 'melee', sort: 50, role: 'Bladed',
    spec: 'Bladed · one hand',
    play: 'A short axe for one hand. It hits harder than a knife and is still quick, but the reach is short.',
    base: { dmg: 70, rch: 34, spd: 62, dur: 50, qt: 50 },
    slots: ['head', 'handle', 'grip', 'guard'],
    strip: ['guard', 'grip', 'head'],
    nodes: [
      { id: 'handle', name: 'Handle', icon: 'handle', options: [
        ht.opt('ah_wood', 'Hickory handle', 'A curved wooden handle with a hooked end that sits in the heel of your hand.', 130, {}, [
          LF(HT_HAFT, 'ash')
        ]),
        ht.opt('ah_poly', 'Composite handle', 'A black moulded handle that weather does not hurt. A little heavier than wood, and it lasts longer.', 170, { dur: 10, spd: -1 }, [
          LF(HT_HAFT, 'poly'),
          many(5, (i) => ring(HT_HAFT, 3.0 + i * 1.3, 0.12, 0.03, 'slot'))
        ]),
        ht.opt('ah_steel', 'Steel handle', 'Head and handle forged from one piece of steel. It will not snap, but it is heavier and slower.', 290, { dmg: 3, spd: -5, dur: 20, qt: -6 }, [
          LF([[-19.0, -2.0, 0.9, 0.6, 4], [-17.6, -2.15, 1.15, 0.64, 4], [-14.8, -1.35, 0.95, 0.5, 4], [-8.0, -1.0, 1.0, 0.46, 4], [9.0, -1.0, 1.0, 0.5, 4], [15.25, -1.05, 1.05, 0.6, 4]], 'bare')
        ])
      ] },
      { id: 'head', name: 'Head', icon: 'axe', host: 'handle', out: ht.out([[9, 0, 0]]), options: [
        ht.opt('hd_camp', 'Camp head', 'A broad bit with a curved edge, and a flat hammer face on the back.', 570, {}, [
          axEye(HT_X, 1, 'paint'), axBit(BIT, HT_X, 1, 'paint'), axPoll(HT_X, 1, 'paint'), htStamp()
        ]),
        ht.opt('hd_beard', 'Bearded head', 'The lower corner of the bit reaches back toward your hand. A longer edge for the same weight.', 590, { dmg: 3, spd: -1 }, [
          axEye(HT_X, 1, 'paint'), axBit(BEARD, HT_X, 1, 'paint'), axPoll(HT_X, 1, 'paint'), htStamp()
        ]),
        ht.opt('hd_spike', 'Spike back', 'A plain bit with a spike on the back in place of the hammer face. Two ways to hit, and a little more weight.', 640, { dmg: 5, spd: -3 }, [
          axEye(HT_X, 1, 'paint'), axBit(BIT, HT_X, 1, 'paint'), axPick(HT_X, 1, 'paint'), htStamp()
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'wrap', host: 'handle', out: ht.out([[-9, -0.6, 0]]), options: [
        ht.opt('ag_leather', 'Leather wrap', 'A leather sleeve on the lower handle, where your hand goes.', 30, { spd: 1 }, [
          cuff(HT_HAFT, -16.4, -6.4, 0.15, 'leather'),
          [-16.2, -6.6].map((x) => ring(HT_HAFT, x, 0.18, 0.22, 'leather'))
        ]),
        ht.opt('ag_rubber', 'Rubber grip', 'A ribbed rubber sleeve. The surest hold, wet or dry.', 45, { spd: 2 }, [
          cuff(HT_HAFT, -19.0, -6.0, 0.16, 'rubber'),
          many(8, (i) => ring(HT_HAFT, -15.8 + i * 1.2, 0.2, 0.23, 'rubber'))
        ]),
        none('Bare handle', 'No grip. The lightest choice.')
      ] },
      { id: 'guard', name: 'Edge cover', icon: 'cap', host: 'head', dflt: 'none', out: ht.out([[0, -6, 0], [0, -6, 4]]), options: [
        ht.opt('ac_leather', 'Leather cover', 'A leather cover snapped over the edge. It keeps the edge sharp in your pack, and you take it off before you swing.', 40, { qt: 3, spd: -2 }, [
          /* the pouch is wide enough at the heel for the bearded bit as well. Its under side runs along the mat, a
             leather's thickness below the edge, so the hatchet still lies flat with the cover on */
          P(at([[-3.4, -5.3, 0.5], [-5.45, -7.1, 0.8], [-5.3, -8.64, 0.9], [1.5, -10.27, 2.5], [4.6, -8.8, 0.8], [4.4, -7.0, 0.8], [3.5, -5.3, 0.5]], HT_X, 1), 1.76, 'leather', { bv: 0.34, bs: 4 }),
          /* a strap round the bit above the pouch, closed with a brass snap */
          RB(6.3, 1.25, 1.96, HT_X + 0.05, -4.85, 0, 'leather', 0.36),
          C(0.36, 0.26, HT_X + 0.05, -4.85, 0.99, 'brass', 'z')
        ]),
        none('No cover', 'The edge is bare and ready.')
      ] }
    ]
  });

  /* ---------- FA-09 fire axe ---------- */
  const FA_HAFT = [[-46.0, -2.3, 1.3, 1.0, 2.6], [-44.2, -2.45, 1.5, 1.1, 2.6], [-40.0, -1.9, 1.55, 1.05, 2.5], [-25.0, -1.6, 1.6, 1.05, 2.4], [0, -1.55, 1.55, 1.05, 2.4], [25.0, -1.6, 1.6, 1.1, 2.5], [37.5, -1.7, 1.7, 1.2, 2.8], [43.9, -1.7, 1.7, 1.2, 2.8]];
  const FA_X = 41.4;
  const FA_S = 1.42;
  const fa = pose(restOf([[-44.2, -2.45], [-46.0, -2.3]], at(BIT_REST, FA_X, FA_S)));
  const faStamp = () => D('FA-09', FA_X + 0.3, -5.6, 0.75 * FA_S + 0.01, 0.6, { c: 0xe9e6dc, a: 0.82 });

  GS.ARMORY.add({
    id: 'fireaxe', code: 'FA-09', label: 'Fire axe', tab: 'Fire axe', cls: 'melee', sort: 60, role: 'Heavy',
    spec: 'Heavy · two hands',
    play: 'Big damage and a long reach, but slow. In many games it also gets you through doors.',
    base: { dmg: 92, rch: 70, spd: 30, dur: 50, qt: 25 },
    slots: ['head', 'handle', 'grip', 'band'],
    strip: ['band', 'grip', 'head'],
    nodes: [
      { id: 'handle', name: 'Handle', icon: 'handle', options: [
        fa.opt('fh_wood', 'Hickory handle', 'A long curved wooden handle for two hands. The hooked end stops it sliding out of your grip.', 900, {}, [
          LF(FA_HAFT, 'ash')
        ]),
        fa.opt('fh_glass', 'Fibreglass handle', 'A yellow fibreglass handle. It does not rot or split, so it lasts longer than wood.', 1000, { dur: 10, spd: -1 }, [
          LF(FA_HAFT, 'mkYellow'),
          cuff(FA_HAFT, 34.6, 38.9, 0.16, 'rubber'),
          cuff(FA_HAFT, -46.0, -44.6, 0.13, 'rubber')
        ]),
        fa.opt('fh_poly', 'Composite handle', 'A black moulded handle with a steel core. The toughest of the three, and the heaviest.', 1250, { dmg: 2, spd: -3, dur: 20 }, [
          LF(FA_HAFT, 'poly'),
          many(8, (i) => ring(FA_HAFT, 20.0 + i * 1.8, 0.16, 0.035, 'slot'))
        ])
      ] },
      { id: 'head', name: 'Head', icon: 'axe', host: 'handle', out: fa.out([[10, 0, 0]]), options: [
        fa.opt('fd_pick', 'Pick head', 'A wide cutting bit on one side and a pick on the other, painted red. The pick breaks locks and punches through panels.', 2720, {}, [
          axEye(FA_X, FA_S, 'mkCrimson'), axBit(BIT, FA_X, FA_S, 'mkCrimson'), axPick(FA_X, FA_S, 'mkCrimson'), faStamp()
        ]),
        fa.opt('fd_flat', 'Flat head', 'The same bit with a flat hammer face on the back. Lighter than the pick head, so it comes round a little sooner.', 2400, { dmg: -3, spd: 3 }, [
          axEye(FA_X, FA_S, 'mkCrimson'), axBit(BIT, FA_X, FA_S, 'mkCrimson'), axPoll(FA_X, FA_S, 'mkCrimson'), faStamp()
        ]),
        fa.opt('fd_paint', 'Painted pick head', 'The pick head with a plain painted coat in place of the red. The colour finish you pick changes the paint.', 2720, {}, [
          axEye(FA_X, FA_S, 'paint'), axBit(BIT, FA_X, FA_S, 'paint'), axPick(FA_X, FA_S, 'paint'),
          D('FA-09', FA_X + 0.3, -5.6, 0.75 * FA_S + 0.01, 0.6, MARK)
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'grip', host: 'handle', out: fa.out([[-12, -0.6, 0]]), options: [
        fa.opt('fg_rubber', 'Rubber grip', 'A long ribbed sleeve for the hand at the end of the handle.', 80, { spd: 2 }, [
          cuff(FA_HAFT, -46.0, -26.0, 0.17, 'rubber'),
          many(12, (i) => ring(FA_HAFT, -42.4 + i * 1.4, 0.22, 0.25, 'rubber'))
        ]),
        fa.opt('fg_tape', 'Tape wrap', 'Black cloth tape wound round the lower handle.', 30, { spd: 1 }, [
          cuff(FA_HAFT, -43.6, -27.0, 0.07, 'tape'),
          many(11, (i) => ring(FA_HAFT, -42.8 + i * 1.5, 0.06, 0.085, 'slot'))
        ]),
        none('Bare handle', 'Plain all the way down.')
      ] },
      { id: 'band', name: 'Marking', icon: 'band', host: 'handle', out: fa.out([[0, 0, 4.4]]), options: [
        fa.opt('fb_yellow', 'Yellow bands', 'Two yellow bands under the head, so the axe is easy to find in smoke or on dark ground.', 10, {}, [
          cuff(FA_HAFT, 26.0, 28.6, 0.045, 'mkYellow'),
          cuff(FA_HAFT, 30.2, 32.8, 0.045, 'mkYellow')
        ]),
        fa.opt('fb_red', 'Red end', 'The end of the handle dipped in red paint.', 10, {}, [
          cuff(FA_HAFT, -46.0, -38.0, 0.045, 'mkCrimson')
        ]),
        none('No marking', 'A plain handle.')
      ] }
    ]
  });
})();
