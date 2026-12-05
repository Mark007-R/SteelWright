/* Steelwright · melee weapons, part 2: knives (hunting knife, kitchen knife, machete).
   Game items: plain outside shapes, shown from the side like the guns. Each one lies along +X with the point on
   the right and the edge down, and is leaned so that it rests on the mat (see pose and restOf in gs-armory.js).
   A blade is two plates: a thick one for the flat of the blade, and a thinner, brighter one that shows below it
   as the ground edge.
   Stat rows for this class: Damage, Reach, Speed, Lasts, Quiet (see the 'melee' class in gs-armory.js).
   All of them are made up for this page. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const k = GS.kit;
  const RB = k.RB;
  const C = k.C;
  const P = k.P;
  const TB = k.TB;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const none = k.none;
  const both = k.both;
  const disc = k.disc;
  const hoop = k.hoop;
  const over = k.over;
  const pose = k.pose;
  const restOf = k.restOf;
  const MARK = { c: 0x5c6066, a: 0.75 };

  /* a thin ring around a handle at x (a groove, a spacer, the end of a wrap) */
  const ring = (secs, x, half, d, m) => LF(over(secs, x - half, x + half, d), m, { cap: 0 });

  /* ---------- KN-03 hunting knife ---------- */
  const KN_GRIP = [[-11.6, -1.35, 1.2, 0.95, 2.6], [-10.2, -1.5, 1.3, 1.02, 2.6], [-6.5, -1.35, 1.35, 1.05, 2.5], [-3.0, -1.2, 1.2, 1.0, 2.5], [-0.45, -1.3, 1.25, 1.0, 2.6]];
  const KN_CAP = [[-12.6, -1.15, 1.0, 0.78, 2.8], [-12.2, -1.5, 1.3, 1.0, 2.8], [-11.55, -1.5, 1.3, 1.03, 2.8]];
  const kn = pose(restOf([[-12.2, -1.5], [-12.6, -1.15]], [[0.1, -2.9], [0.75, -2.75]]));
  /* flat = the thick upper part of the blade, edge = the whole outline */
  const knBlade = (id, name, note, w, stats, flat, edge, groove) => kn.opt(id, name, note, w, stats, [
    P(flat, 0.5, 'bare', { bv: 0.14 }),
    P(edge, 0.24, 'chrome', { bv: 0.09 }),
    groove ? RB(7.2, 0.3, 0.53, 5.2, 0.72, 0, 'steel', 0.15) : null,
    /* the tang: the narrow part of the blade that runs through the handle */
    P([[-11.5, -0.5], [0.3, -0.75], [0.3, 0.75], [-11.5, 0.5]], 0.4, 'bare', { bv: 0.08 }),
    D('KN-03', 2.6, -0.02, 0.26, 0.3, MARK)
  ]);
  const knGuard = (id, name, note, w, stats, m, top) => kn.opt(id, name, note, w, stats, [
    P(top
      ? [[-0.45, -1.2], [-0.5, -2.3, 0.4], [0.1, -2.9, 0.3], [0.75, -2.75, 0.25], [0.5, -1.6, 0.6], [0.45, 1.5], [0.62, 2.0, 0.2], [0.1, 2.35, 0.3], [-0.45, 1.9, 0.3]]
      : [[-0.45, -1.2], [-0.5, -2.3, 0.4], [0.1, -2.9, 0.3], [0.75, -2.75, 0.25], [0.5, -1.6, 0.6], [0.45, 1.5, 0.3], [-0.45, 1.5, 0.3]], 1.5, m, { bv: 0.22, bs: 4 })
  ]);

  GS.ARMORY.add({
    id: 'huntknife', code: 'KN-03', label: 'Hunting knife', tab: 'Hunting', cls: 'melee', sort: 70, role: 'Bladed',
    spec: 'Bladed · fast and quiet',
    play: 'The fastest and quietest weapon here. The damage is low and the reach is the shortest, so it suits a sneak attack.',
    base: { dmg: 40, rch: 14, spd: 95, dur: 30, qt: 95 },
    slots: ['blade', 'guard', 'handle', 'pommel'],
    strip: ['pommel', 'handle', 'guard'],
    nodes: [
      { id: 'blade', name: 'Blade', icon: 'blade', options: [
        knBlade('kb_clip', 'Clip point', 'The back of the blade dips before the point, which makes the point fine and sharp. The classic hunting shape.', 130, {},
          [[0.2, 1.45, 0.1], [9.6, 1.45, 1.2], [12.6, 0.95, 3], [14.3, 0.32, 0.1], [12.0, -0.3, 3], [0.2, -0.45, 0.1]],
          [[0.2, 1.45, 0.1], [9.6, 1.45, 1.2], [12.6, 0.95, 3], [14.75, 0.18, 0.04], [12.4, -1.05, 4], [9.0, -1.75, 4], [0.2, -1.75, 0.2]], true),
        knBlade('kb_drop', 'Drop point', 'The back curves gently down to the point. A stronger point that is harder to snap.', 140, { dur: 10, dmg: -1 },
          [[0.2, 1.45, 0.1], [8.5, 1.45, 3], [13.0, 0.75, 3], [14.2, 0.0, 0.1], [12.0, -0.4, 3], [0.2, -0.45, 0.1]],
          [[0.2, 1.45, 0.1], [8.5, 1.45, 3], [13.0, 0.75, 3], [14.6, -0.15, 0.04], [12.6, -1.2, 4], [9.0, -1.75, 4], [0.2, -1.75, 0.2]], true),
        knBlade('kb_spear', 'Spear point', 'Both sides curve in to a point in the middle, with an edge on each. It goes in deeper, but the thin point wears sooner.', 135, { dmg: 4, dur: -10 },
          [[0.2, 0.62, 0.1], [9.4, 0.56, 3], [14.2, -0.15, 0.1], [9.4, -0.86, 3], [0.2, -0.92, 0.1]],
          [[0.2, 1.3, 0.1], [9.5, 1.3, 4], [14.9, -0.15, 0.04], [9.5, -1.6, 4], [0.2, -1.6, 0.2]], false)
      ] },
      { id: 'guard', name: 'Guard', icon: 'part', host: 'blade', needs: ['handle'], out: kn.out([[-3.2, 0, 0]]), options: [
        knGuard('kg_brass', 'Brass guard', 'A brass bar between the blade and the handle. It stops your hand sliding forward onto the edge.', 40, {}, 'brass', true),
        knGuard('kg_steel', 'Steel guard', 'The same guard in plain steel.', 42, {}, 'bare', true),
        knGuard('kg_half', 'Finger guard', 'A guard on the under side only. A little lighter, and nothing sticks up to catch on your clothes.', 30, { spd: 1 }, 'blued', false)
      ] },
      { id: 'handle', name: 'Handle', icon: 'grip', host: 'blade', needs: ['pommel'], out: kn.out([[-12, 0, 0]]), options: [
        kn.opt('kh_leather', 'Stacked leather', 'Rings of leather pressed onto the tang and polished smooth. Warm in the hand, and it grips well.', 110, {}, [
          LF(KN_GRIP, 'leather'),
          many(17, (i) => ring(KN_GRIP, -10.4 + i * 0.56, 0.035, 0.012, 'slot')),
          [-11.2, -0.95].map((x) => ring(KN_GRIP, x, 0.16, 0.012, 'lqRed')),
          [-10.9, -1.25].map((x) => ring(KN_GRIP, x, 0.09, 0.014, 'brass'))
        ]),
        kn.opt('kh_wood', 'Wood handle', 'A dark wooden handle held on with three brass pins.', 100, {}, [
          LF(KN_GRIP, 'wood'),
          [-9.4, -6.0, -2.6].map((x) => C(0.2, 2.16, x, -0.05, 0, 'brass', 'z'))
        ]),
        kn.opt('kh_rubber', 'Rubber handle', 'A black rubber handle with grooves for your fingers. The surest grip when it is wet.', 95, { spd: 2 }, [
          LF(KN_GRIP, 'rubber'),
          many(6, (i) => ring(KN_GRIP, -8.8 + i * 1.35, 0.22, 0.06, 'rubber'))
        ])
      ] },
      { id: 'pommel', name: 'End cap', icon: 'cap', host: 'blade', out: kn.out([[-17, 0, 0]]), options: [
        kn.opt('kp_brass', 'Brass cap', 'A brass cap screwed onto the end of the tang. It holds the handle on and balances the blade.', 45, {}, [
          LF(KN_CAP, 'brass')
        ]),
        kn.opt('kp_steel', 'Steel cap', 'A plain steel cap. You can hit with it without marking it.', 48, { dur: 10 }, [
          LF(KN_CAP, 'bare')
        ]),
        kn.opt('kp_ring', 'Ring cap', 'A steel cap with a ring on the end for a cord, so the knife can hang from your wrist or your pack.', 55, {}, [
          LF(KN_CAP, 'bare'),
          hoop(0.78, 0.15, -13.25, -0.1, 0, 'bare', 'xy')
        ])
      ] }
    ]
  });

  /* ---------- CK-10 kitchen knife ---------- */
  const CK_GRIP = [[-12.6, -1.15, 0.8], [-11.6, -1.55, 0.8], [-7.0, -1.3, 2], [-1.0, -1.3], [-1.0, 1.35], [-8.0, 1.3, 3], [-12.3, 0.8, 0.8]];
  const ck = pose(restOf([[-11.6, -1.55], [-12.6, -1.15]], [[1.0, -3.05], [1.3, -3.03]]));
  const ckBlade = (id, name, note, w, stats, flat, edge, extra) => ck.opt(id, name, note, w, stats, [
    P(flat, 0.3, 'bare', { bv: 0.08 }),
    P(edge, 0.14, 'chrome', { bv: 0.05 }),
    /* the bolster: the thick part where the blade meets the handle */
    P([[-1.0, -1.3, 0.3], [0.5, -1.4, 0.3], [0.5, 1.55, 0.3], [-1.0, 1.35, 0.3]], 1.5, 'bare', { bv: 0.3, bs: 4 }),
    /* the tang shows as a strip of steel between the two halves of the handle */
    P(CK_GRIP, 0.34, 'bare', { bv: 0.02 }),
    D('CK-10', 4.2, 0.55, 0.16, 0.36, MARK),
    extra || null
  ]);
  /* a handle is two plates, one on each side of the tang, held on with three rivets */
  const ckScales = (m, rivet) => [
    both((s) => P(CK_GRIP, 0.8, m, { z: s * 0.57, bv: 0.3, bs: 4 })),
    [-3.2, -6.5, -9.8].map((x) => C(0.3, 2.0, x, 0.0, 0, rivet, 'z'))
  ];

  GS.ARMORY.add({
    id: 'chefknife', code: 'CK-10', label: 'Kitchen knife', tab: 'Kitchen', cls: 'melee', sort: 80, role: 'Bladed',
    spec: 'Bladed · found in any house',
    play: 'A kitchen knife is in every house, so it is easy to find. Quick and quiet, but it does not last long.',
    base: { dmg: 34, rch: 18, spd: 92, dur: 20, qt: 95 },
    slots: ['blade', 'handle', 'cover'],
    strip: ['cover', 'handle'],
    nodes: [
      { id: 'blade', name: 'Blade', icon: 'blade', options: [
        ckBlade('cb_chef', 'Chef blade', 'A wide blade that narrows to a point, with a curved edge. It does a little of everything.', 135, {},
          [[0.0, 1.5, 0.1], [11.0, 1.4, 8], [17.5, 0.5, 6], [20.2, -0.75, 0.1], [16.8, -1.15, 6], [9.0, -1.85, 8], [0.85, -2.0, 0.2], [0.7, -1.3, 0.3], [0.0, -1.2]],
          [[0.0, 1.5, 0.1], [11.0, 1.4, 8], [17.5, 0.5, 6], [20.7, -0.95, 0.04], [17.0, -2.2, 6], [9.0, -2.9, 8], [1.0, -3.05, 0.2], [0.7, -1.3, 0.4], [0.0, -1.2]]),
        ckBlade('cb_santoku', 'Santoku blade', 'A shorter blade with a straight edge and a rounded nose. The hollows along the side stop food sticking to it.', 125, { spd: 2, rch: -2 },
          [[0.0, 1.5, 0.1], [13.0, 1.5, 6], [17.4, 0.6, 3], [18.4, -1.2, 1.2], [17.0, -1.95, 1.5], [0.85, -2.0, 0.2], [0.7, -1.3, 0.3], [0.0, -1.2]],
          [[0.0, 1.5, 0.1], [13.0, 1.5, 6], [17.6, 0.6, 3], [18.9, -2.0, 1.5], [17.5, -2.95, 2], [1.0, -3.05, 0.2], [0.7, -1.3, 0.4], [0.0, -1.2]],
          many(7, (i) => RB(0.62, 1.15, 0.32, 3.2 + i * 2.0, -1.2, 0, 'steel', 0.3))),
        ckBlade('cb_cleaver', 'Cleaver blade', 'A tall, heavy slab of steel with a hole to hang it up by. It hits much harder, but it is slower.', 330, { dmg: 16, spd: -14, dur: 20, qt: -5 },
          [[0.0, 1.5, 0.1], [0.5, 4.3, 0.5], [16.8, 4.4, 0.8], [17.0, -1.9, 0.5], [0.85, -2.0, 0.2], [0.7, -1.3, 0.3], [0.0, -1.2]],
          [[0.0, 1.5, 0.1], [0.5, 4.3, 0.5], [16.8, 4.4, 0.8], [17.05, -2.95, 0.6], [1.0, -3.05, 0.2], [0.7, -1.3, 0.4], [0.0, -1.2]],
          P(disc(14.6, 2.9, 0.56, 20), 0.31, 'slot', { bv: 0 }))
      ] },
      { id: 'handle', name: 'Handle', icon: 'grip', host: 'blade', out: ck.out([[0, 0, 3.4]]), options: [
        ck.opt('ch_black', 'Black handle', 'Two black plastic plates riveted to the steel. The handle most kitchen knives have.', 60, {}, ckScales('poly', 'bare')),
        ck.opt('ch_wood', 'Wood handle', 'Two wooden plates held on with brass rivets. Nicer to hold, and a little heavier.', 70, {}, ckScales('wood', 'brass')),
        ck.opt('ch_steel', 'Steel handle', 'A hollow steel handle welded to the blade, with rows of small dimples for grip. Nothing can come loose.', 85, { dur: 10 }, [
          P(CK_GRIP, 1.9, 'bare', { bv: 0.62, bs: 5 }),
          many(4, (i) => many(2, (j) => C(0.17, 1.92, -3.4 - i * 2.1 - j * 1.05, j ? -0.45 : 0.45, 0, 'steel', 'z')))
        ])
      ] },
      { id: 'cover', name: 'Blade cover', icon: 'cap', host: 'blade', dflt: 'none', out: ck.out([[9, -3, 0], [9, -3, 4]]), options: [
        ck.opt('cc_cover', 'Edge cover', 'A plastic cover that clips over the edge. It keeps the edge sharp in a drawer or a pack, and you take it off first.', 25, { spd: -2, qt: 2 }, [
          /* its under side is only just below the heel of the blade, so the knife still lies flat with the cover on */
          P([[1.6, -0.9, 0.3], [17.6, -0.9, 0.3], [17.8, -2.6, 0.5], [16.4, -3.3, 0.6], [1.4, -3.18, 0.4]], 0.62, 'toolBlue', { bv: 0.2 })
        ]),
        none('No cover', 'The edge is bare.')
      ] }
    ]
  });

  /* ---------- MC-11 machete ---------- */
  /* the handle, with a hooked end that stops it flying out of your hand */
  const MC_GRIP = [[-14.2, -2.6, 0.5], [-12.6, -2.75, 0.8], [-11.2, -1.75, 1.2], [-4.0, -1.5, 3], [-0.6, -1.9, 0.5], [0.0, -1.75, 0.2], [0.0, 1.7, 0.2], [-6.0, 1.75, 4], [-12.5, 1.45, 2], [-14.4, 0.2, 1.2]];
  const mc = pose(restOf([[-12.6, -2.75], [-14.2, -2.6]], [[30.0, -3.85], [36.0, -4.2], [40.0, -3.75], [43.5, -2.9]]));
  /* coat = the painted flat of the blade, edge = the whole outline, which shows below the paint as bright steel */
  const mcBlade = (id, name, note, w, stats, coat, edge) => mc.opt(id, name, note, w, stats, [
    P(coat, 0.32, 'paint', { bv: 0.09 }),
    P(edge, 0.15, 'bare', { bv: 0.05 }),
    P(MC_GRIP, 0.32, 'paint', { bv: 0.05, holes: [disc(-12.9, -0.7, 0.36, 14)], hr: 0 }),
    D('MC-11', 5.4, 0.2, 0.17, 0.5, { c: 0xb4b8bd, a: 0.7 })
  ]);
  const mcScales = (m) => [
    both((s) => P(MC_GRIP, 0.82, m, { z: s * 0.57, bv: 0.3, bs: 4, holes: [disc(-12.9, -0.7, 0.36, 14)], hr: 0 })),
    [-2.6, -6.3, -10.0].map((x) => C(0.32, 2.02, x, 0.0, 0, 'brass', 'z')),
    [-2.6, -6.3, -10.0].map((x) => C(0.15, 2.04, x, 0.0, 0, 'slot', 'z'))
  ];

  GS.ARMORY.add({
    id: 'machete', code: 'MC-11', label: 'Machete', tab: 'Machete', cls: 'melee', sort: 90, role: 'Bladed',
    spec: 'Bladed · long and light',
    play: 'A long, light blade. A good hit, a fair reach and a quick swing, and it lasts longer than most blades.',
    base: { dmg: 66, rch: 46, spd: 72, dur: 70, qt: 70 },
    slots: ['blade', 'handle', 'guard', 'lanyard'],
    strip: ['lanyard', 'guard', 'handle'],
    nodes: [
      { id: 'blade', name: 'Blade', icon: 'blade', options: [
        mcBlade('mb_latin', 'Latin blade', 'A long blade that gets wider toward the end, so the weight is where it lands. The shape most machetes have.', 396, {},
          [[-0.2, 1.7, 0.1], [20.0, 2.1, 20], [38.0, 2.75, 6], [45.1, 0.7, 2], [43.0, -2.1, 5], [36.0, -3.3, 10], [20.0, -2.45, 20], [2.4, -1.5, 0.6], [-0.2, -1.5]],
          [[-0.2, 1.7, 0.1], [20.0, 2.1, 20], [38.0, 2.75, 6], [45.6, 0.6, 2.2], [43.5, -2.9, 5], [36.0, -4.2, 10], [20.0, -3.3, 20], [2.2, -2.3, 0.8], [1.2, -1.75, 0.3], [-0.2, -1.75]]),
        mcBlade('mb_bolo', 'Bolo blade', 'Narrow in the middle with a round belly near the end. The belly adds weight to the hit, and it swings a little slower.', 450, { dmg: 5, spd: -4 },
          [[-0.2, 1.7, 0.1], [18.0, 1.6, 20], [36.0, 2.3, 8], [45.3, 1.0, 2.2], [44.0, -1.9, 5], [37.0, -3.4, 8], [28.0, -2.75, 12], [15.0, -1.4, 12], [2.4, -1.4, 0.6], [-0.2, -1.5]],
          [[-0.2, 1.7, 0.1], [18.0, 1.6, 20], [36.0, 2.3, 8], [45.8, 0.9, 2.5], [44.6, -2.6, 5], [37.0, -4.3, 8], [28.0, -3.6, 12], [15.0, -2.2, 12], [2.2, -2.1, 0.8], [1.2, -1.75, 0.3], [-0.2, -1.75]]),
        mcBlade('mb_tanto', 'Square point', 'A straight edge that ends in a slanted, square point. The thick point is hard to break.', 420, { dur: 10, dmg: -2 },
          [[-0.2, 1.7, 0.1], [45.2, 2.3, 0.4], [45.6, 1.9, 0.2], [42.0, -3.05, 0.5], [20.0, -2.5, 20], [2.4, -1.5, 0.6], [-0.2, -1.5]],
          [[-0.2, 1.7, 0.1], [45.5, 2.3, 0.4], [46.0, 1.9, 0.2], [41.6, -4.3, 0.5], [20.0, -3.4, 20], [2.2, -2.3, 0.8], [1.2, -1.75, 0.3], [-0.2, -1.75]])
      ] },
      { id: 'handle', name: 'Handle', icon: 'grip', host: 'blade', out: mc.out([[0, 0, 3.6]]), options: [
        mc.opt('mh_black', 'Black handle', 'Two black plastic plates riveted to the steel, with a hook at the end to keep it in your hand.', 110, {}, mcScales('poly')),
        mc.opt('mh_wood', 'Wood handle', 'Two wooden plates on brass rivets. A little heavier, and easier on the hand over a long day.', 125, {}, mcScales('wood')),
        mc.opt('mh_orange', 'Orange handle', 'A bright orange handle, so you can find the machete again when you put it down in long grass.', 110, {}, mcScales('mkOrange'))
      ] },
      { id: 'guard', name: 'Guard', icon: 'part', host: 'blade', dflt: 'none', out: mc.out([[0, 0, 4.2]]), options: [
        mc.opt('mg_steel', 'Steel guard', 'A short steel bar in front of your hand. It stops your fingers sliding onto the edge.', 60, { spd: -1 }, [
          P([[-0.55, -2.55, 0.3], [0.55, -2.55, 0.3], [0.5, 2.5, 0.3], [-0.5, 2.5, 0.3]], 1.9, 'bare', { bv: 0.24, bs: 4 })
        ]),
        none('No guard', 'Nothing in front of your hand. Most machetes are made this way.')
      ] },
      { id: 'lanyard', name: 'Wrist cord', icon: 'cord', host: 'blade', dflt: 'none', out: mc.out([[-4, -0.4, 2.4]]), options: [
        mc.opt('ml_cord', 'Wrist cord', 'A loop of cord through the hole in the handle. If your grip slips, the machete stays on your wrist.', 12, {}, [
          TB([[-13.0, -0.7, 0.62], [-15.5, -1.3, 0.9], [-18.5, -2.15, 1.2], [-21.0, -2.3, 0.4], [-21.2, -2.3, -0.9], [-19.0, -2.25, -1.3], [-16.0, -1.4, -1.0], [-13.0, -0.7, -0.62]], 0.14, 'cord', { closed: true, tension: 0.5 })
        ]),
        none('No cord', 'Just the hole in the handle.')
      ] }
    ]
  });
})();
