/* Steelwright · melee weapons, part 3: sports gear (baseball bat, hockey stick, golf club, pool cue, paddle).
   Game items: plain outside shapes, shown from the side like the guns. Each one lies along +X with the end that
   hits on the right, and is leaned so that it rests on the mat (see pose and restOf in gs-armory.js).
   Round things are turned profiles: points of [how far along, radius], measured from the end you hold.
   Stat rows for this class: Damage, Reach, Speed, Lasts, Quiet (see the 'melee' class in gs-armory.js).
   All of them are made up for this page. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const k = GS.kit;
  const RB = k.RB;
  const C = k.C;
  const S = k.S;
  const P = k.P;
  const L = k.L;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const none = k.none;
  const wound = k.wound;
  const pose = k.pose;
  const restOf = k.restOf;
  const INK = k.INK;

  /* tape or leather wound round a handle that gets thinner: a sleeve with a small step at every turn */
  const taper = (x0, x1, r0, r1, m, pitch) => {
    const n = Math.max(2, Math.round((x1 - x0) / pitch));
    const p = (x1 - x0) / n;
    const pts = [[0, r0 - 0.06]];
    for (let i = 0; i < n; i += 1) {
      const a = r0 + (r1 - r0) * i / n;
      const b = r0 + (r1 - r0) * (i + 1) / n;
      pts.push([i * p, a + 0.05], [(i + 1) * p - 0.03, b]);
    }
    pts.push([x1 - x0, r1 - 0.06]);
    return L(pts, x0, 0, 0, m, 'x');
  };
  /* the top half of an outline and its mirror image below the middle line, as one closed outline */
  const mirror = (top) => top.concat(top.slice().reverse().filter((p) => Math.abs(p[1]) > 1e-6).map((p) => (p[2] == null ? [p[0], -p[1]] : [p[0], -p[1], p[2]])));

  /* ---------- BT-04 baseball bat ---------- */
  const BT_X = -43;
  /* the profile, from the knob to the end of the barrel. The knob and the end of the barrel are round, so they are
     drawn in many short steps: a turned shape shades smooth only where it bends a little at a time */
  const BAT = [[0, 0], [0, 1.55], [0.072, 1.914], [0.278, 2.222], [0.586, 2.428], [0.95, 2.5], [1.314, 2.428], [1.622, 2.222], [1.828, 1.914], [2.05, 1.62], [2.35, 1.42], [2.8, 1.31], [3.6, 1.27],
    [26, 1.27], [38, 1.62], [46, 2.173], [50, 2.45], [60, 3.08], [67, 3.3], [82.5, 3.3], [83.406, 3.235], [84.25, 3.045], [84.975, 2.744], [85.531, 2.35], [85.881, 1.892], [86.0, 1.4], [86, 0]];
  /* points of the profile by name: where the barrel begins, where its round end begins, and the last point */
  const BAT_BARREL = 15;
  const BAT_CAP = 20;
  const BAT_END = BAT.length - 1;
  const bt = pose(restOf([[-42.05, -2.5], [-42.6, -2.3]], [[24.0, -3.3], [39.5, -3.3]]));
  /* a length of the bat, from one point of its profile to another */
  const btPart = (i0, i1, m) => L(BAT.slice(i0, i1 + 1), BT_X, 0, 0, m, 'x');

  GS.ARMORY.add({
    id: 'bat', code: 'BT-04', label: 'Baseball bat', tab: 'Bat', cls: 'melee', sort: 100, role: 'Blunt',
    spec: 'Blunt · two hands',
    play: 'The all-rounder. A good hit, a good reach and a fair speed, and it takes plenty of hits before it breaks.',
    base: { dmg: 62, rch: 62, spd: 55, dur: 60, qt: 40 },
    slots: ['body', 'grip', 'mark'],
    strip: ['mark', 'grip'],
    nodes: [
      { id: 'body', name: 'Bat', icon: 'pole', options: [
        bt.opt('bb_ash', 'Ash wood', 'One piece of pale ash wood, turned on a lathe. It has a little spring in it, and it sounds dull when it hits.', 880, {}, [
          btPart(0, BAT_END, 'ash')
        ]),
        bt.opt('bb_maple', 'Two-tone maple', 'A harder wood with the barrel painted and the handle left plain. The colour finish you pick changes the paint.', 900, { dmg: 2, dur: -10 }, [
          btPart(0, BAT_BARREL, 'ash'),
          btPart(BAT_BARREL, BAT_END, 'gloss')
        ]),
        bt.opt('bb_alu', 'Aluminium', 'A hollow aluminium tube with a plastic cap in the end. It lasts longer and swings faster, but it rings loudly on every hit. The colour finish you pick changes its colour.', 850, { dmg: 2, spd: 5, dur: 20, qt: -15 }, [
          btPart(0, BAT_CAP, 'alu'),
          btPart(BAT_CAP, BAT_END, 'poly')
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'wrap', host: 'body', out: bt.out([[-10, 0, 0], [-10, 0, 4]]), options: [
        bt.opt('bg_tape', 'Tape wrap', 'White cloth tape wound round the handle, turn over turn. It soaks up sweat and gives your hands something to hold.', 20, { spd: 1 }, [
          wound(-39.4, -17.0, 1.33, 'tapeW', 1.25)
        ]),
        bt.opt('bg_rubber', 'Rubber grip', 'A thin black rubber sleeve. It takes some of the sting out of a hit.', 45, { spd: 2, qt: 2 }, [
          L([[3.5, 1.3], [3.7, 1.44], [26.2, 1.44], [27.0, 1.3]], BT_X, 0, 0, 'rubber', 'x'),
          many(9, (i) => L([[5.0 + i * 2.4, 1.44], [5.1 + i * 2.4, 1.5], [5.5 + i * 2.4, 1.5], [5.6 + i * 2.4, 1.44]], BT_X, 0, 0, 'rubber', 'x'))
        ]),
        bt.opt('bg_leather', 'Leather wrap', 'A strip of brown leather wound round the handle.', 35, { spd: 1 }, [
          wound(-39.4, -15.0, 1.34, 'leather', 1.6)
        ]),
        none('Bare handle', 'Plain wood or metal. Nothing to wear out.')
      ] },
      { id: 'mark', name: 'Marking', icon: 'band', host: 'body', out: bt.out([[0, 0, 5]]), options: [
        bt.opt('bm_rings', 'Red rings', 'Two red rings painted round the bat where the handle meets the barrel.', 0, {}, [
          L([[40.0, 1.775], [41.2, 1.858]], BT_X, 0, 0, 'mkRed', 'x'),
          L([[42.4, 1.941], [43.6, 2.024]], BT_X, 0, 0, 'mkRed', 'x')
        ]),
        bt.opt('bm_name', 'Printed name', 'The item code printed along the barrel in red.', 0, {}, [
          D('BT-04', 31.0, 0.3, 3.31, 1.15, INK.red),
          D('34 IN', 31.0, -0.75, 3.24, 0.5, INK.red)
        ]),
        none('Plain', 'Nothing printed on it.')
      ] }
    ]
  });

  /* ---------- HS-05 hockey stick ---------- */
  /* The shaft lies almost flat on the mat and the blade stands up at the far end. The only lean is the little that
     the knob of tape at the top end needs. The blade is drawn lying along +X from its heel, and is then turned up
     by 45 degrees about the heel. */
  const hs = pose(restOf([[-77.3, -1.8]], [[56.0, -1.5]]));
  const hsAt = (o) => Object.assign({ pos: [58, -1.5, 0], rot: [0, 0, 45], grain: 45 }, o);
  const HS_BLADE = [[0, 0, 2.5], [23, 0, 6], [27.2, 1.6, 2.6], [27.4, 5.2, 2.4], [24.5, 7.3, 3], [8, 7.4, 8], [1.5, 6.3, 3], [-2.12, 6.36], [-4.24, 4.24]];
  const HS_HOSEL = [[-4.24, 4.24], [0, 0, 2.5], [6, 0, 3], [7, 3.5, 3], [4, 7.0, 3], [1.5, 6.3, 3], [-2.12, 6.36]];
  const HS_TAPE = [[7.5, -0.05], [23, -0.05, 6], [27.26, 1.6, 2.6], [27.46, 5.2, 2.4], [24.5, 7.36, 3], [7.5, 7.46]];
  const hsShaft = (m) => RB(134, 3.0, 2.0, -11, 0, 0, m, 0.45, 'yz');
  /* a printed band round the shaft from x0 to x1 */
  const hsBand = (x0, x1, m) => RB(x1 - x0, 3.03, 2.03, (x0 + x1) / 2, 0, 0, m, 0.46, 'yz');
  const hsBlade = (id, name, note, w, stats, m) => hs.opt(id, name, note, w, stats, [
    P(HS_BLADE, 0.7, m, hsAt({ bv: 0.2 })),
    P(HS_HOSEL, 1.9, m, hsAt({ bv: 0.62, bs: 5 }))
  ]);
  const hsTape = (id, name, note, m) => hs.opt(id, name, note, 15, {}, [
    P(HS_TAPE, 0.8, m, hsAt({ bv: 0.2 })),
    many(13, (i) => P([[8.6 + i * 1.2, 0.3], [8.7 + i * 1.2, 0.3], [9.3 + i * 1.2, 7.0], [9.2 + i * 1.2, 7.0]], 0.81, 'slot', hsAt({ bv: 0 })))
  ]);

  GS.ARMORY.add({
    id: 'hockey', code: 'HS-05', label: 'Hockey stick', tab: 'Hockey', cls: 'melee', sort: 110, role: 'Improvised',
    spec: 'Improvised · long reach',
    play: 'It keeps enemies at a distance and swings fast for its length. It does not hit hard and it snaps after a few hits.',
    base: { dmg: 44, rch: 92, spd: 58, dur: 30, qt: 45 },
    slots: ['shaft', 'blade', 'tape', 'knob'],
    strip: ['tape', 'knob', 'blade'],
    nodes: [
      { id: 'shaft', name: 'Shaft', icon: 'pole', options: [
        hs.opt('hs_wood', 'Wood shaft', 'A straight shaft of pale wood with a red band and the item code printed on it.', 430, {}, [
          hsShaft('ash'),
          hsBand(8, 40, 'lqRed'),
          hsBand(4.6, 6.4, 'lqRed'),
          D('HS-05', 24, 0, 1.02, 1.5, INK.white)
        ]),
        hs.opt('hs_carbon', 'Composite shaft', 'A hollow shaft of woven carbon. Lighter and stiffer, so it swings faster and lasts a little longer.', 330, { dmg: 2, spd: 8, dur: 10 }, [
          hsShaft('carbon'),
          hsBand(8, 40, 'gloss'),
          hsBand(4.6, 6.4, 'mkYellow'),
          hsBand(41.6, 43.4, 'mkYellow'),
          D('HS-05', 24, 0, 1.02, 1.5, INK.yellow)
        ]),
        hs.opt('hs_alu', 'Aluminium shaft', 'A hollow metal shaft that takes a new blade when the old one breaks. Tough, but it rings when it hits.', 400, { dur: 20, qt: -10, spd: 3 }, [
          hsShaft('alu'),
          hsBand(8, 40, 'mkBlue'),
          D('HS-05', 24, 0, 1.02, 1.5, INK.white)
        ])
      ] },
      { id: 'blade', name: 'Blade', icon: 'part', host: 'shaft', out: hs.out([[12, 0, 0]]), options: [
        hsBlade('hb_wood', 'Wood blade', 'Thin strips of wood glued together. It has the best feel, and it is the first thing to break.', 150, {}, 'ash'),
        hsBlade('hb_carbon', 'Composite blade', 'A stiff carbon blade over a foam middle. Lighter, and it holds together a little longer.', 120, { spd: 2, dur: 10 }, 'carbon'),
        hsBlade('hb_street', 'Street blade', 'A thick orange plastic blade made for playing on the road. It is hard to break, and a little heavier.', 190, { dmg: 2, spd: -2, dur: 20 }, 'mkOrange')
      ] },
      { id: 'tape', name: 'Blade tape', icon: 'wrap', host: 'blade', out: hs.out([[0, 0, 4]]), options: [
        hsTape('ht_white', 'White tape', 'White cloth tape wound round the blade from the heel to the toe.', 'tapeW'),
        hsTape('ht_black', 'Black tape', 'Black cloth tape. It hides the puck against the blade.', 'tape'),
        none('No tape', 'A bare blade.')
      ] },
      { id: 'knob', name: 'Top end', icon: 'grip', host: 'shaft', out: hs.out([[-12, 0, 0]]), options: [
        hs.opt('hk_tape', 'Tape knob', 'White tape built up into a knob at the top, with more tape below it for your top hand.', 25, { spd: 1 }, [
          RB(1.8, 3.6, 2.6, -77.3, 0, 0, 'tapeW', 0.9, 'yz'),
          RB(22, 3.14, 2.14, -65.4, 0, 0, 'tapeW', 0.5, 'yz'),
          many(15, (i) => RB(0.1, 3.17, 2.17, -75.4 + i * 1.42, 0, 0, 'slot', 0.51, 'yz'))
        ]),
        hs.opt('hk_rubber', 'Rubber grip', 'A black rubber sleeve with a wide end, pushed over the top of the shaft.', 60, { spd: 2 }, [
          RB(2.4, 3.9, 2.9, -77.2, 0, 0, 'rubber', 1.0, 'yz'),
          RB(24, 3.3, 2.3, -66.2, 0, 0, 'rubber', 0.6, 'yz'),
          many(8, (i) => RB(0.6, 3.46, 2.46, -74.6 + i * 2.6, 0, 0, 'rubber', 0.66, 'yz'))
        ]),
        hs.opt('hk_plug', 'End plug', 'A small plastic plug in the end of the shaft, and nothing else.', 8, {}, [
          RB(1.0, 3.06, 2.06, -77.9, 0, 0, 'poly', 0.5, 'yz')
        ])
      ] }
    ]
  });

  /* ---------- GC-14 golf club ---------- */
  const GC_X = -47;
  /* a steel shaft gets thinner in small steps */
  const GC_STEEL = [[0, 0], [0, 0.72], [26, 0.7], [40, 0.62], [40.3, 0.6], [52, 0.56], [52.3, 0.54], [64, 0.5], [64.3, 0.48], [76, 0.46], [88.4, 0.45], [88.4, 0]];
  const GC_GRIP = [[-0.35, 0], [-0.35, 1.02], [0, 1.14], [0.6, 1.15], [4.0, 1.1], [25.5, 0.86], [26.6, 0.8], [26.9, 0.62]];
  const gc = pose(restOf([[-46.4, -1.15], [-47.2, -1.05]], [[41.8, -0.66], [43.3, -0.76]]));
  /* a head is drawn standing on its sole with the heel at the left, and is then turned to the angle it sits at on the shaft */
  const gcAt = (o) => Object.assign({ pos: [43.325, -0.803, 0], rot: [0, 0, 62] }, o);
  /* the short tube of the head that the shaft goes into, and the black ring above it */
  const gcNeck = (m) => [
    C(0.66, 5.2, 39.2, 0, 0, m, 'x'),
    L([[0, 0.47], [0.2, 0.52], [1.4, 0.66]], 35.2, 0, 0, 'poly', 'x')
  ];
  const gcGrooves = (n, u0, u1, v0, z) => many(n, (i) => P([[u0, v0 + i * 0.42], [u1, v0 + i * 0.42], [u1, v0 + 0.08 + i * 0.42], [u0, v0 + 0.08 + i * 0.42]], 0.3, 'slot', gcAt({ bv: 0, z: z })));

  GS.ARMORY.add({
    id: 'golf', code: 'GC-14', label: 'Golf club', tab: 'Golf', cls: 'melee', sort: 120, role: 'Improvised',
    spec: 'Improvised · long and quick',
    play: 'A long, light club with all its weight in the head. Quick to swing and a good reach, but the thin shaft bends after a few hits.',
    base: { dmg: 48, rch: 74, spd: 68, dur: 30, qt: 40 },
    slots: ['head', 'shaft', 'grip'],
    strip: ['grip', 'head'],
    nodes: [
      { id: 'shaft', name: 'Shaft', icon: 'pole', options: [
        gc.opt('gs_steel', 'Steel shaft', 'A thin steel tube that gets narrower in small steps toward the head.', 110, {}, [
          L(GC_STEEL, GC_X, 0, 0, 'chrome', 'x')
        ]),
        gc.opt('gs_carbon', 'Graphite shaft', 'A black carbon tube. Much lighter, so the club swings faster, but it snaps sooner.', 65, { spd: 5, dur: -10 }, [
          L([[0, 0], [0, 0.72], [26, 0.7], [88.4, 0.45], [88.4, 0]], GC_X, 0, 0, 'carbon', 'x'),
          L([[30.0, 0.69], [30.2, 0.7], [33.8, 0.686], [34.0, 0.67]], GC_X, 0, 0, 'mkYellow', 'x')
        ])
      ] },
      { id: 'head', name: 'Head', icon: 'part', host: 'shaft', out: gc.out([[9, 0, 0]]), options: [
        gc.opt('gh_iron', 'Iron', 'A solid steel blade with grooves across the face. Small, heavy and hard to break.', 270, {}, [
          gcNeck('chrome'),
          P([[0.3, 0, 0.8], [6.6, 0, 2.2], [8.0, 1.4, 1.2], [7.9, 4.9, 1.0], [6.9, 5.4, 0.8], [0.4, 3.0, 0.8], [-0.5, 1.2, 0.8]], 0.75, 'chrome', gcAt({ bv: 0.2 })),
          P([[0.3, 0, 0.8], [6.6, 0, 2.2], [8.0, 1.4, 1.2], [7.6, 2.6, 0.8], [0.2, 1.9, 0.6], [-0.4, 1.0, 0.6]], 1.5, 'chrome', gcAt({ bv: 0.4, bs: 4, z: -0.9 })),
          gcGrooves(6, 1.6, 6.9, 0.9, 0.236)
        ]),
        gc.opt('gh_driver', 'Driver', 'A big hollow head on the end of the shaft. It reaches a little farther and hits harder, but the thin shell cracks sooner.', 200, { dmg: 6, rch: 4, spd: -6, dur: -10 }, [
          gcNeck('gloss'),
          Object.assign(S(1, 43.39, 5.61, -4.6, 'gloss', [5.7, 2.95, 5.0]), { rot: [0, 0, 62] }),
          P([[0.5, 0.4, 1], [10.6, 0.3, 2.4], [11.4, 2.9, 2.4], [9.8, 5.6, 2.4], [1.6, 5.4, 2], [0.2, 2.9, 1.5]], 0.36, 'bare', gcAt({ bv: 0.1, z: 0.36 })),
          gcGrooves(5, 3.0, 8.6, 1.9, 0.4)
        ]),
        gc.opt('gh_putter', 'Putter', 'A short, thick bar of steel. The heaviest head, so it lands hard, but it has the shortest reach.', 340, { dmg: 3, rch: -3, spd: -3, dur: 10 }, [
          gcNeck('bare'),
          P([[0.0, 0, 0.3], [10.4, 0, 0.3], [10.4, 2.5, 0.3], [6.4, 2.5, 0.2], [6.0, 1.5, 0.3], [4.0, 1.5, 0.3], [3.6, 2.5, 0.2], [0.0, 2.5, 0.3]], 2.4, 'bare', gcAt({ bv: 0.25 })),
          P([[4.9, 1.5], [5.1, 1.5], [5.1, 0.5], [4.9, 0.5]], 2.42, 'mkRed', gcAt({ bv: 0 }))
        ])
      ] },
      { id: 'grip', name: 'Grip', icon: 'grip', host: 'shaft', out: gc.out([[-12, 0, 0]]), options: [
        gc.opt('gg_rubber', 'Rubber grip', 'A soft black rubber sleeve with a white ring at the end.', 50, {}, [
          L(GC_GRIP, GC_X, 0, 0, 'rubber', 'x'),
          L([[0.9, 1.15], [1.0, 1.165], [1.5, 1.158], [1.6, 1.14]], GC_X, 0, 0, 'mkWhite', 'x')
        ]),
        gc.opt('gg_cord', 'Cord grip', 'Rubber with cotton cord moulded into it. Rough to the touch, so it does not slip in the rain.', 55, { spd: 1 }, [
          L(GC_GRIP, GC_X, 0, 0, 'ribbed', 'x')
        ]),
        gc.opt('gg_leather', 'Leather wrap', 'A strip of leather wound round the shaft, the way grips used to be made.', 60, {}, [
          L(GC_GRIP.slice(0, 4), GC_X, 0, 0, 'leatherB', 'x'),
          taper(GC_X + 0.6, GC_X + 26.6, 1.12, 0.82, 'leather', 1.5)
        ])
      ] }
    ]
  });

  /* ---------- PC-15 pool cue ---------- */
  /* two halves that screw together in the middle: the butt (left) and the shaft (right) */
  const PC_X = -73.5;
  const pc = pose(restOf([[-73.0, -1.5], [-71.9, -1.5]], [[66.0, -0.675], [73.0, -0.66]]));
  const pcButt = (id, name, note, w, stats, sleeve, fore) => pc.opt(id, name, note, w, stats, [
    L([[0, 0], [0, 1.25], [0.4, 1.5], [1.6, 1.5]], PC_X, 0, 0, 'rubber', 'x'),
    L([[1.6, 1.52], [22.0, 1.43]], PC_X, 0, 0, sleeve, 'x'),
    L([[22.0, 1.435], [22.2, 1.45], [22.6, 1.45], [22.8, 1.425]], PC_X, 0, 0, 'lqWhite', 'x'),
    L([[22.8, 1.42], [54.0, 1.26]], PC_X, 0, 0, sleeve, 'x'),
    L([[54.0, 1.265], [54.2, 1.28], [54.6, 1.276], [54.8, 1.255]], PC_X, 0, 0, 'lqWhite', 'x'),
    L([[54.8, 1.25], [71.0, 1.07]], PC_X, 0, 0, fore, 'x'),
    L([[71.0, 1.075], [71.3, 1.09], [73.2, 1.07], [73.5, 1.045], [73.5, 0]], PC_X, 0, 0, 'bare', 'x'),
    /* the screw that the shaft turns onto */
    C(0.3, 1.8, 0.7, 0, 0, 'brass', 'x')
  ]);
  const pcWrap = (id, name, note, w, m) => pc.opt(id, name, note, w, { spd: 1 }, [
    L([[23.6, 1.425], [23.8, 1.46], [53.2, 1.31], [53.4, 1.27]], PC_X, 0, 0, m, 'x')
  ]);

  GS.ARMORY.add({
    id: 'cue', code: 'PC-15', label: 'Pool cue', tab: 'Cue', cls: 'melee', sort: 130, role: 'Improvised',
    spec: 'Improvised · very long, very light',
    play: 'The longest reach for the least weight, and it is quick. It hardly hurts, and it snaps after a couple of hits.',
    base: { dmg: 30, rch: 96, spd: 78, dur: 20, qt: 60 },
    slots: ['butt', 'wrap', 'shaft', 'tip'],
    strip: ['tip', 'wrap', 'shaft'],
    nodes: [
      { id: 'butt', name: 'Butt', icon: 'handle', options: [
        pcButt('pb_black', 'Black butt', 'The thick half of the cue: black lacquer at the back and pale maple in front, with white rings between.', 370, {}, 'lqBlack', 'ash'),
        pcButt('pb_maple', 'Maple butt', 'Pale maple from end to end, with white rings. Plain and light.', 350, { spd: 1 }, 'ash', 'ash'),
        pcButt('pb_paint', 'Painted butt', 'Gloss paint over the whole butt. The colour finish you pick changes the paint.', 370, {}, 'gloss', 'gloss')
      ] },
      { id: 'wrap', name: 'Wrap', icon: 'wrap', host: 'butt', out: pc.out([[0, 0, 4.4]]), options: [
        pcWrap('pw_linen', 'Linen wrap', 'Fine white thread wound tightly round the part you hold. It stays dry in a sweaty hand.', 15, 'tapeW'),
        pcWrap('pw_leather', 'Leather wrap', 'A smooth black leather sleeve.', 22, 'leatherB'),
        none('No wrap', 'Bare lacquer where your hand goes.')
      ] },
      { id: 'shaft', name: 'Shaft', icon: 'pole', host: 'butt', out: pc.out([[12, 0, 0]]), options: [
        pc.opt('ps_maple', 'Maple shaft', 'The thin half of the cue, turned from straight maple. It unscrews from the butt.', 115, {}, [
          L([[0, 0], [0, 1.045], [0.25, 1.06], [2.2, 1.03]], 0, 0, 0, 'lqBlack', 'x'),
          L([[2.2, 1.03], [30.0, 0.82], [55.0, 0.69], [70.6, 0.655]], 0, 0, 0, 'ash', 'x')
        ]),
        pc.opt('ps_carbon', 'Carbon shaft', 'A black carbon shaft. Stiffer than wood, so it takes another hit or two before it snaps.', 110, { spd: 2, dur: 10 }, [
          L([[0, 0], [0, 1.045], [0.25, 1.06], [2.2, 1.03]], 0, 0, 0, 'bare', 'x'),
          L([[2.2, 1.03], [30.0, 0.82], [55.0, 0.69], [70.6, 0.655]], 0, 0, 0, 'carbon', 'x')
        ])
      ] },
      { id: 'tip', name: 'Tip', icon: 'cap', host: 'shaft', out: pc.out([[4, 0, 0]]), options: [
        pc.opt('pt_soft', 'Playing tip', 'A white collar and a leather tip, blue with chalk.', 4, {}, [
          L([[70.6, 0.66], [73.0, 0.655]], 0, 0, 0, 'lqWhite', 'x'),
          L([[73.0, 0.655], [73.2, 0.655]], 0, 0, 0, 'leather', 'x'),
          L([[73.2, 0.65], [73.38, 0.58], [73.5, 0.4], [73.5, 0]], 0, 0, 0, 'toolBlue', 'x')
        ]),
        pc.opt('pt_break', 'Break tip', 'A black collar and a hard tip, made for the first, hardest shot of a game.', 6, { dmg: 2 }, [
          L([[70.6, 0.66], [73.0, 0.655]], 0, 0, 0, 'lqBlack', 'x'),
          L([[73.0, 0.655], [73.36, 0.6], [73.5, 0.42], [73.5, 0]], 0, 0, 0, 'bakelite', 'x')
        ])
      ] }
    ]
  });

  /* ---------- PD-07 paddle ---------- */
  /* the grip across the top end: sections along Y, each [how far across, left side, right side, half thickness, squareness] */
  const PD_T = [[-4.4, -59.5, -58.1, 0.85, 2.6], [-3.2, -60.0, -57.5, 1.12, 2.6], [0, -60.2, -56.6, 1.3, 2.4], [3.2, -60.0, -57.5, 1.12, 2.6], [4.4, -59.5, -58.1, 0.85, 2.6]];
  const pd = pose(restOf([[-58.8, -4.4], [-59.5, -4.4]], [[54.4, -8.58], [58.0, -8.61], [61.6, -8.27]]));
  /* a blade is a thin plate with a rib down the middle that fades out toward the tip */
  const pdBlade = (top, m, strips) => [
    P(mirror(top), 0.7, m, { bv: 0.3, bs: 4 }),
    LF([[21.0, -1.4, 1.4, 1.3, 2.4], [30.0, -1.3, 1.3, 1.0, 2.4], [44.0, -0.9, 0.9, 0.66, 2.4], [60.0, -0.55, 0.55, 0.45, 2.4], [68.0, -0.3, 0.3, 0.37, 2.4]], m),
    strips ? [-3.3, 3.3].map((y) => P([[30.0, y - 0.5], [68.5, y - 0.4], [68.5, y + 0.4], [30.0, y + 0.5]], 0.72, strips, { bv: 0.02 })) : null
  ];
  const PD_BEAVER = [[21.0, 0], [21.0, 1.35], [26.0, 2.2, 4], [36.0, 5.6, 10], [50.0, 8.3, 12], [58.0, 8.8, 10], [66.0, 7.6, 8], [71.2, 4.2, 5], [72.2, 0]];
  /* the long edge of the square blade lies along the mat, so the blade is a little wider at the end than at the neck */
  const PD_SQUARE = [[21.0, 0], [21.0, 1.35], [25.5, 2.6, 3], [31.0, 7.0, 6], [40.0, 8.05, 10], [68.0, 9.08, 4], [72.0, 6.6, 3], [72.0, 0]];
  const PD_TEAR = [[21.0, 0], [21.0, 1.35], [30.0, 2.0, 6], [44.0, 4.6, 10], [54.0, 8.3, 10], [60.0, 8.85, 8], [67.0, 8.0, 6], [71.4, 5.0, 5], [72.2, 0]];
  /* the second blade of a kayak paddle: the square blade again at the other end, turned about the shaft so that it
     also rests on the mat (kayak paddles are made with the two blades turned against each other) */
  const PD_TURN = 77.6;
  const pdSecond = () => [
    C(1.4, 20.5, -66.0, 0, 0, 'carbon', 'x'),
    P(mirror(PD_SQUARE).map((p) => (p[2] == null ? [-53 - p[0], p[1]] : [-53 - p[0], p[1], p[2]])), 0.7, 'gloss', { bv: 0.3, bs: 4, rot: [PD_TURN, 0, 0] }),
    LF([[-121.0, -0.3, 0.3, 0.37, 2.4], [-113.0, -0.55, 0.55, 0.45, 2.4], [-97.0, -0.9, 0.9, 0.66, 2.4], [-83.0, -1.3, 1.3, 1.0, 2.4], [-74.0, -1.4, 1.4, 1.3, 2.4]], 'gloss', { rot: [PD_TURN, 0, 0] }),
    [-70.0, 10.0].map((x) => L([[0, 1.4], [0.2, 2.3], [0.6, 2.5], [1.0, 2.3], [1.2, 1.4]], x, 0, 0, 'rubber', 'x'))
  ];

  GS.ARMORY.add({
    id: 'paddle', code: 'PD-07', label: 'Paddle', tab: 'Paddle', cls: 'melee', sort: 140, role: 'Improvised',
    spec: 'Improvised · the longest reach',
    play: 'The longest reach of all, so it keeps enemies well back. It is slow, the hit is light and it breaks after a few hits.',
    base: { dmg: 42, rch: 96, spd: 44, dur: 30, qt: 45 },
    slots: ['blade', 'shaft', 'top', 'wrap'],
    strip: ['wrap', 'top', 'blade'],
    nodes: [
      { id: 'shaft', name: 'Shaft', icon: 'pole', options: [
        pd.opt('ps_wood', 'Wood shaft', 'A round shaft of pale wood, oiled and smooth.', 450, {}, [
          C(1.4, 80.5, -16.75, 0, 0, 'ash', 'x')
        ]),
        pd.opt('ps_alu', 'Aluminium shaft', 'A hollow metal tube. Cheap and hard to break, but cold to hold and loud when it hits.', 420, { dur: 10, qt: -8 }, [
          C(1.4, 80.5, -16.75, 0, 0, 'alu', 'x')
        ]),
        pd.opt('ps_carbon', 'Carbon shaft', 'A hollow carbon tube. Very light, so the paddle swings faster.', 260, { spd: 6 }, [
          C(1.4, 80.5, -16.75, 0, 0, 'carbon', 'x')
        ])
      ] },
      { id: 'blade', name: 'Blade', icon: 'part', host: 'shaft', out: pd.out([[12, 0, 0]]), options: [
        pd.opt('pb_beaver', 'Beavertail blade', 'A long wooden blade with a rounded end, made from strips of pale and dark wood.', 480, {}, pdBlade(PD_BEAVER, 'ash', 'wood')),
        pd.opt('pb_square', 'Square blade', 'A wide plastic blade with a square end. It is the heaviest blade, so it hits a little harder. The colour finish you pick changes its colour.', 520, { dmg: 3, spd: -2, dur: 10 }, pdBlade(PD_SQUARE, 'gloss', null)),
        pd.opt('pb_tear', 'Teardrop blade', 'A light carbon blade that is widest near the end. The fastest of the three, and the first to crack.', 300, { spd: 5, dmg: -2, dur: -10 }, pdBlade(PD_TEAR, 'carbon', null))
      ] },
      { id: 'top', name: 'Top end', icon: 'grip', host: 'shaft', out: pd.out([[-12, 0, 0]]), options: [
        pd.opt('pt_tee', 'T grip', 'A short bar across the top of the shaft. Your top hand wraps over it, which gives you the most control.', 90, {}, [
          LF(PD_T, 'ash', { axis: 'y', grain: 90 }),
          C(1.52, 1.6, -55.9, 0, 0, 'ash', 'x')
        ]),
        pd.opt('pt_palm', 'Palm grip', 'A flat, rounded end that fills your palm. Easier on the hand over a long day.', 100, { spd: -1, dmg: 1 }, [
          LF([[-61.2, -1.4, 1.4, 0.8, 2.6], [-60.0, -3.6, 3.6, 1.2, 2.5], [-58.6, -4.4, 4.4, 1.3, 2.4], [-56.6, -3.0, 3.0, 1.35, 2.4], [-54.0, -1.5, 1.5, 1.4, 2.2]], 'wood')
        ]),
        pd.opt('pt_second', 'Second blade', 'A second blade in place of the grip, which makes it a kayak paddle. Much longer, and you can hit with either end.', 480, { dmg: -4, rch: 4, spd: 4, qt: -5 }, pdSecond())
      ] },
      { id: 'wrap', name: 'Shaft grip', icon: 'wrap', host: 'shaft', out: pd.out([[0, 0, 4.6]]), options: [
        pd.opt('pw_cord', 'Cord wrap', 'Cord wound round the shaft where your lower hand goes.', 30, { spd: 1 }, [
          wound(-6.0, 12.0, 1.47, 'cord', 0.6)
        ]),
        pd.opt('pw_rubber', 'Rubber sleeve', 'A black rubber sleeve where your lower hand goes. It does not slip when it is wet.', 45, { spd: 2 }, [
          L([[0, 1.4], [0.2, 1.56], [17.8, 1.56], [18.0, 1.4]], -6.0, 0, 0, 'rubber', 'x'),
          many(7, (i) => L([[1.6 + i * 2.4, 1.56], [1.7 + i * 2.4, 1.63], [2.3 + i * 2.4, 1.63], [2.4 + i * 2.4, 1.56]], -6.0, 0, 0, 'rubber', 'x'))
        ]),
        none('Bare shaft', 'Nothing on the shaft.')
      ] }
    ]
  });
})();
