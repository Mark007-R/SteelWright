/* Steelwright · throwables, part 3: blades (throwing knife, throwing axe, throwing star).
   Game items: plain outside shapes, shown from the side like the guns. The knife lies along +X on its edge,
   the axe leans on its bit with the end of the handle on the mat, and the star stands on two of its points.
   Each blade is two plates: a thick coated one, and a thin bright one that shows as the ground edge.
   Stat rows for this class: Damage, Area, Lasts, Control, Throw (see the 'throw' class in gs-armory.js).
   All of them are made up for this page. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const k = GS.kit;
  const RB = k.RB;
  const C = k.C;
  const S = k.S;
  const P = k.P;
  const TB = k.TB;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const opt = k.opt;
  const none = k.none;
  const both = k.both;
  const bent = k.bent;
  const disc = k.disc;
  const RAD = Math.PI / 180;
  const MARK = { c: 0xb4b8bd, a: 0.7 };

  /* ---------- TK-11 throwing knife ---------- */
  /* the handle end every blade shape shares: tail, grip and the two small guard bumps (top side; the bottom mirrors it) */
  const TANG = [[-12.4, 0.62, 0.5], [-2.2, 0.8, 0.2], [-1.0, 1.32, 0.3]];
  /* the same points on the other side of the middle line */
  const under = (pts) => pts.map((p) => [p[0], -p[1], p[2]]);
  const TANG_HOLES = [-10.4, -7.4, -4.4].map((x) => disc(x, 0, 0.3, 14));
  /* thick = the coated plate from the guard to the point: along the under side, round the point, back along the top */
  const knife = (id, name, note, w, stats, thick, edge) => opt(id, name, note, w, stats, [
    P(under(TANG).concat(thick, TANG.slice().reverse()), 0.44, 'paint', { bv: 0.12, holes: TANG_HOLES, hr: 0 }),
    P(edge, 0.14, 'bare', { bv: 0.05 }),
    D('TK-11', 1.9, 0.0, 0.23, 0.3, MARK)
  ]);

  GS.ARMORY.add({
    id: 'knife', code: 'TK-11', label: 'Throwing knife', tab: 'Knife', cls: 'throw', sort: 110, role: 'Blade', view: [0.36, 1.1],
    spec: 'Blade · silent, and you can pick it up again',
    play: 'A silent throw. It hits one target hard and makes no noise at all. You can pick it up and throw it again.',
    base: { dmg: 70, area: 2, dur: 0, ctl: 5, rng: 62 },
    slots: ['blade', 'handle', 'tail'],
    strip: ['tail', 'handle'],
    nodes: [
      { id: 'blade', name: 'Blade', icon: 'blade', options: [
        knife('bl_spear', 'Spear point', 'One piece of steel from the point to the tail. Both sides are the same, so it flies straight however you hold it.', 190, {},
          [[0.4, -1.0, 0.5], [5.4, -1.02, 4], [10.6, 0, 0.12], [5.4, 1.02, 4], [0.4, 1.0, 0.5]],
          [[-0.4, -1.3, 0.4], [5.5, -1.55, 4], [12.5, 0, 0.03], [5.5, 1.55, 4], [-0.4, 1.3, 0.4]]),
        knife('bl_drop', 'Drop point', 'A straight back and one curved edge. It cuts deeper, but you must throw it the right way round.', 200, { dmg: 3, rng: -2 },
          [[0.3, -0.72, 0.4], [7.6, -0.74, 3.5], [10.7, 0.5, 0.3], [11.7, 0.66, 0.12], [8.0, 1.3, 3], [0.2, 1.3, 0.3]],
          [[-0.2, -1.3, 0.3], [8.4, -1.36, 3.5], [12.5, 0.45, 0.03], [10.5, 0.62, 0.3], [7.6, -0.64, 3.5], [-0.2, -0.62, 0.2]]),
        knife('bl_leaf', 'Leaf blade', 'The blade is widest near the point. That puts the weight in front, so it hits harder but does not fly as far.', 225, { dmg: 6, rng: -5 },
          [[0.4, -0.6, 0.4], [3.2, -0.55, 3], [8.0, -1.35, 3.5], [10.9, 0, 0.12], [8.0, 1.35, 3.5], [3.2, 0.55, 3], [0.4, 0.6, 0.4]],
          [[-0.4, -0.95, 0.4], [3.0, -1.0, 3], [8.2, -1.95, 3.5], [12.6, 0, 0.03], [8.2, 1.95, 3.5], [3.0, 1.0, 3], [-0.4, 0.95, 0.4]])
      ] },
      { id: 'handle', name: 'Handle', icon: 'wrap', host: 'blade', out: [[0, 0, 3.6]], options: [
        opt('hw_cord', 'Cord wrap', 'Cord wound around the bare steel. It is light, and it does not slip in a wet hand.', 28, {}, [
          RB(9.2, 1.72, 0.84, -7.0, 0, 0, 'cord', 0.4),
          many(11, (i) => RB(0.46, 1.8, 0.92, -11.2 + i * 0.84, 0, 0, 'cord', 0.2, 'xy', [0, 0, 12]))
        ]),
        opt('hw_slab', 'Grip plates', 'Two rough plates pinned to the steel. They fill the hand better, and they add a little weight at the back.', 60, { ctl: 1, rng: -1 }, [
          both((s) => RB(9.3, 1.5, 0.3, -7.0, 0, s * 0.36, 'grip', 0.5)),
          [-10.4, -7.4, -4.4].map((x) => C(0.2, 1.08, x, 0, 0, 'bare', 'z'))
        ]),
        none('Bare steel', 'No wrap at all. The lightest handle, so the throw goes a bit farther.')
      ] },
      { id: 'tail', name: 'Tail', icon: 'ring', host: 'blade', out: [[-4.2, 0, 0]], options: [
        opt('tl_ring', 'Ring end', 'A steel ring at the end of the handle. You can spin the knife on a finger or hang it on a hook.', 25, { ctl: 1 }, [
          P(disc(-13.05, 0, 1.0, 26), 0.42, 'paint', { holes: [disc(-13.05, 0, 0.56, 20)], hr: 0, bv: 0.11 })
        ]),
        opt('tl_cloth', 'Cloth tail', 'A strip of cloth tied to the end. It keeps the point in front, so the throw goes a little farther.', 6, { rng: 2 }, [
          P(bent([[-12.0, 0.0], [-12.9, 0.25], [-14.0, 0.05], [-15.2, -0.4], [-16.6, -0.82], [-18.0, -0.96], [-19.2, -1.05]], 0.09), 1.0, 'rag', { bv: 0.03 }),
          S(0.3, -12.25, 0.04, 0, 'rag', [1.2, 0.9, 1.4])
        ]),
        none('Plain end', 'A plain rounded end.')
      ] }
    ]
  });

  /* ---------- TA-12 throwing axe ---------- */
  /* It is drawn lying flat along +X and then leaned, so the bit and the end of the handle both touch the mat. */
  const LEAN = 15;
  const lc = Math.cos(LEAN * RAD);
  const ls = Math.sin(LEAN * RAD);
  const lean = (x, y) => [x * lc - y * ls, x * ls + y * lc];
  const TILT = [0, 0, LEAN];
  const tP = (pts, depth, m, o) => P(pts, depth, m, Object.assign({ rot: TILT }, o || {}));
  const tRB = (w, h, d, x, y, z, m, r) => { const q = lean(x, y); return RB(w, h, d, q[0], q[1], z, m, r, 'xy', TILT); };
  const tC = (r, len, x, y, m) => { const q = lean(x, y); return C(r, len, q[0], q[1], 0, m, 'z'); };
  const tLF = (secs, m, o) => LF(secs, m, Object.assign({ rot: TILT }, o || {}));
  const tD = (text, x, y, z, h, o) => { const q = lean(x, y); return D(text, q[0], q[1], z, h, Object.assign({ rot: LEAN }, o || {})); };
  const HAFT = [[-15.5, -1.26, 1.26, 0.8, 2.6], [-14.6, -1.38, 1.38, 0.86, 2.6], [-13.0, -1.1, 1.1, 0.74, 2.4, 1], [-4.4, -1.05, 1.05, 0.72, 2.4, 1], [8.0, -1.05, 1.05, 0.74, 2.4], [13.6, -1.1, 1.1, 0.76, 2.4]];
  /* the bit: neck under the eye, the beard reaching back, and the curved edge */
  const BIT = [[10.4, -1.2, 0.2], [10.0, -3.4, 1.6], [7.6, -6.4, 0.4], [8.0, -7.3, 0.3], [12.0, -8.0, 6], [16.2, -6.6, 0.3], [16.0, -5.6, 0.3], [13.6, -3.2, 1.6], [12.8, -1.2, 0.2]];
  const BIT_EDGE = [[7.9, -6.6, 0.2], [7.7, -7.5, 0.25], [12.0, -8.55, 6], [16.7, -6.7, 0.25], [16.2, -5.9, 0.2], [12.0, -7.5, 6]];
  /* a thin ring around the handle at x, a little proud of it (grooves, the ends of a wrap) */
  const haftRing = (x, half, grow, m) => tLF([[x - half, -1.05 - grow, 1.05 + grow, 0.73 + grow, 2.4, 1], [x + half, -1.05 - grow, 1.05 + grow, 0.73 + grow, 2.4, 1]], m, { cap: 0 });
  /* the eye: the thick, rounded middle of the head that the handle goes through */
  const eye = () => tP([[10.1, -1.55, 0.7], [13.1, -1.55, 0.7], [13.1, 1.55, 0.7], [10.1, 1.55, 0.7]], 2.3, 'paint', { bv: 0.6, bs: 5 });
  const bit = () => [tP(BIT, 1.1, 'paint', { bv: 0.3 }), tP(BIT_EDGE, 0.28, 'bare', { bv: 0.1 }), tD('TA-12', 11.9, -4.4, 0.56, 0.42, MARK)];

  GS.ARMORY.add({
    id: 'axe', code: 'TA-12', label: 'Throwing axe', tab: 'Axe', cls: 'throw', sort: 120, role: 'Blade',
    spec: 'Blade · heavy and silent',
    play: 'A heavy silent throw. It spins in the air and hits harder than a knife, but it does not fly as far. You can pick it up and throw it again.',
    base: { dmg: 85, area: 3, dur: 0, ctl: 8, rng: 50 },
    slots: ['head', 'handle', 'wrap', 'loop'],
    strip: ['loop', 'wrap', 'head'],
    nodes: [
      { id: 'handle', name: 'Handle', icon: 'grip', options: [
        opt('ax_wood', 'Wooden handle', 'A straight wooden handle with a knob at the end. The knob stops it from sliding out of your hand too early.', 260, {}, [
          tLF(HAFT, 'wood')
        ]),
        opt('ax_poly', 'Polymer handle', 'A black plastic handle with grooves. Lighter than wood, so the throw goes a bit farther.', 210, { rng: 3, dmg: -2 }, [
          tLF(HAFT, 'poly'),
          many(5, (i) => haftRing(1.2 + i * 1.3, 0.11, 0.028, 'slot'))
        ])
      ] },
      { id: 'head', name: 'Head', icon: 'axe', host: 'handle', out: [[9 * lc, 9 * ls, 0]], options: [
        opt('hd_beard', 'Bearded bit', 'One wide bit with a long lower corner, and a flat hammer face on the back.', 420, {}, [
          eye(), bit(),
          tP([[10.6, 1.2, 0.2], [12.6, 1.2, 0.2], [12.95, 2.75, 0.3], [10.25, 2.75, 0.3]], 1.8, 'paint', { bv: 0.34 })
        ]),
        opt('hd_spike', 'Spike back', 'The same bit with a spike on the back. If the bit misses, the spike may still stick.', 440, { dmg: 4, rng: -2 }, [
          eye(), bit(),
          tP([[10.6, 1.2, 0.2], [12.6, 1.2, 0.2], [12.3, 3.4, 0.8], [11.6, 6.3, 0.06], [10.9, 3.4, 0.8]], 0.9, 'paint', { bv: 0.26 })
        ]),
        opt('hd_double', 'Double bit', 'A bit on both sides. Whichever way it spins, an edge comes round first. It is the heaviest head.', 620, { dmg: 8, rng: -8 }, [
          eye(), bit(),
          tP(under(BIT), 1.1, 'paint', { bv: 0.3 }),
          tP(under(BIT_EDGE), 0.28, 'bare', { bv: 0.1 })
        ])
      ] },
      { id: 'wrap', name: 'Grip wrap', icon: 'wrap', host: 'handle', out: [[0, 0, 3.6]], options: [
        opt('wr_leather', 'Leather wrap', 'A leather sleeve on the lower handle. This is where your hand goes.', 30, {}, [
          tLF([[-12.8, -1.19, 1.19, 0.83, 2.4, 1], [-4.6, -1.14, 1.14, 0.81, 2.4, 1]], 'leather', { cap: 0.06 }),
          [-12.5, -4.9].map((x) => haftRing(x, 0.17, 0.2, 'leather'))
        ]),
        opt('wr_cord', 'Cord wrap', 'A long cord wrap. It grips better when wet, and it adds a little weight.', 42, { ctl: 1, rng: -1 }, [
          tLF([[-12.8, -1.19, 1.19, 0.83, 2.4, 1], [-2.6, -1.14, 1.14, 0.81, 2.4, 1]], 'cord', { cap: 0.06 })
        ]),
        none('Bare handle', 'No wrap. The handle slides out of the hand more easily, which some throwers like.')
      ] },
      { id: 'loop', name: 'Wrist loop', icon: 'cord', host: 'handle', out: [[-3.2, -0.6, 2.6]], options: [
        opt('lp_thong', 'Leather loop', 'A leather loop through the end of the handle. It hangs the axe on a hook or on your belt.', 12, {}, [
          tC(0.2, 1.76, -14.8, 0, 'slot'),
          TB([[-14.3, -3.83, 0.84], [-15.5, -4.5, 1.25], [-17.2, -5.08, 1.45], [-19.2, -5.08, 0.5], [-19.4, -5.08, -1.0], [-17.7, -5.08, -1.5], [-15.6, -4.55, -1.15], [-14.3, -3.83, -0.84]], 0.13, 'leather', { closed: true, tension: 0.5 })
        ]),
        none('No loop', 'A plain end with nothing hanging from it.')
      ] }
    ]
  });

  /* ---------- TS-13 throwing star ---------- */
  /* n points; R = to the tips, r = to the notches between them, a0 turns it so that it stands on two tips */
  const starPts = (n, R, r, a0, tip) => many(n * 2, (i) => {
    const a = (a0 + i * 180 / n) * RAD;
    const q = i % 2 ? r : R;
    return [Math.cos(a) * q, Math.sin(a) * q, i % 2 ? 0.35 : tip];
  });
  const star = (id, name, note, w, stats, n, R, r, a0) => opt(id, name, note, w, stats, [
    P(starPts(n, R - 0.8, r - 0.26, a0, 0.1), 0.34, 'paint', { bv: 0.1, holes: [disc(0, 0, 0.7, 22)], hr: 0 }),
    P(starPts(n, R, r, a0, 0.03), 0.12, 'bare', { bv: 0.045, holes: [disc(0, 0, 0.7, 22)], hr: 0 })
  ]);

  GS.ARMORY.add({
    id: 'star', code: 'TS-13', label: 'Throwing star', tab: 'Star', cls: 'throw', sort: 130, role: 'Blade',
    spec: 'Blade · light and fast',
    play: 'A light, fast throw. It does less damage than a knife, but it flies far and you can carry it easily. You can pick it up and throw it again.',
    base: { dmg: 45, area: 1, dur: 0, ctl: 4, rng: 75 },
    slots: ['body', 'ring', 'face'],
    strip: ['ring'],
    nodes: [
      { id: 'body', name: 'Star', icon: 'star', options: [
        star('st_four', 'Four points', 'A flat steel star with four long points. It spins flat through the air.', 85, {}, 4, 5.4, 1.9, 45),
        star('st_six', 'Six points', 'Six shorter points. One of them is more likely to land first.', 95, { dmg: 2, rng: -1 }, 6, 5.2, 2.6, 0),
        star('st_eight', 'Eight points', 'Eight short points all the way round. It nearly always sticks, but it does not go in as deep.', 105, { dmg: -3, ctl: 2, rng: -2 }, 8, 5.0, 3.2, 22.5)
      ] },
      { id: 'ring', name: 'Centre ring', icon: 'ring', host: 'body', out: [[0, 0, 3.2]], options: [
        opt('cr_brass', 'Brass ring', 'A brass ring pressed into the middle hole. The extra weight in the middle makes the spin steadier.', 12, { rng: 1 }, [
          P(disc(0, 0, 1.08, 26), 0.52, 'brass', { holes: [disc(0, 0, 0.58, 20)], hr: 0, bv: 0.1 })
        ]),
        opt('cr_steel', 'Steel ring', 'A plain steel ring in the middle hole.', 11, { rng: 1 }, [
          P(disc(0, 0, 1.08, 26), 0.52, 'bare', { holes: [disc(0, 0, 0.58, 20)], hr: 0, bv: 0.1 })
        ]),
        none('Open hole', 'Just the hole. You can carry a few stars on one cord.')
      ] },
      { id: 'face', name: 'Face', icon: 'band', host: 'body', options: [
        opt('fc_ring', 'Ring groove', 'A thin groove cut around the middle on both faces.', 0, {}, [
          P(disc(0, 0, 1.52, 30), 0.36, 'slot', { holes: [disc(0, 0, 1.44, 30)], hr: 0, bv: 0 })
        ]),
        opt('fc_mark', 'Stamped mark', 'The item code stamped above the hole.', 0, {}, [
          D('TS-13', 0, 1.32, 0.18, 0.28, MARK)
        ]),
        none('Plain face', 'A smooth face with nothing on it.')
      ] }
    ]
  });
})();
