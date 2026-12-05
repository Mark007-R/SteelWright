/* Steelwright · melee weapons, part 4: the guitar.
   A game item: a plain outside shape, shown from the front. You hold it by the neck and hit with the body, so the
   head is on the left and the body on the right. It rests on its side: on the tuning keys and on the lower curve of
   the body (see pose and restOf in gs-armory.js).
   The joint between neck and body is at x = 0 and the strings run along X. A body may be deep (acoustic) or thin
   (electric), so each body says how high its top is, and the neck and the strings sit at that height.
   Stat rows for this class: Damage, Reach, Speed, Lasts, Quiet (see the 'melee' class in gs-armory.js).
   It is made up for this page. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const k = GS.kit;
  const B = k.B;
  const RB = k.RB;
  const C = k.C;
  const S = k.S;
  const P = k.P;
  const CY = k.CY;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const disc = k.disc;
  const pose = k.pose;
  const restOf = k.restOf;

  /* the top half of an outline and its mirror image below the middle line, as one closed outline */
  const mirror = (top) => top.concat(top.slice().reverse().filter((p) => Math.abs(p[1]) > 1e-6).map((p) => (p[2] == null ? [p[0], -p[1]] : [p[0], -p[1], p[2]])));
  /* the same outline, d bigger all round (smaller if d is negative) */
  const grow = (pts, d) => {
    const n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i += 1) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      area += a[0] * b[1] - b[0] * a[1];
    }
    const sg = area > 0 ? 1 : -1;
    return pts.map((p, i) => {
      const a = pts[(i + n - 1) % n];
      const b = pts[(i + 1) % n];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const q = [p[0] + (b[1] - a[1]) / len * d * sg, p[1] - (b[0] - a[0]) / len * d * sg];
      if (p[2] != null) q.push(p[2]);
      return q;
    });
  };

  /* ---------- measurements ---------- */
  const NUT = -35.77;      /* where the strings leave the head */
  const SCALE = 64.5;      /* the sounding length of a string, from the nut to the bridge */
  const SADDLE = NUT + SCALE;
  const fretX = (n) => NUT + SCALE * (1 - Math.pow(2, -n / 12));
  /* six strings: [where it crosses the nut, where it crosses the bridge, thickness], thickest first (the under side) */
  const STRINGS = many(6, (i) => [(i - 2.5) * 0.72, (i - 2.5) * 1.06, [0.075, 0.06, 0.046, 0.034, 0.026, 0.022][i]]);
  /* the six tuning posts on the head: string i winds onto post i */
  const POSTS = [[-40.6, -2.2], [-45.2, -2.45], [-49.8, -2.7], [-49.8, 2.7], [-45.2, 2.45], [-40.6, 2.2]];
  /* how far the edge of the head is from the middle line at each row of posts */
  const HEAD_EDGE = { '-40.6': 3.2, '-45.2': 3.48, '-49.8': 3.75 };

  /* ---------- outlines ---------- */
  /* deep hollow body with a narrow waist */
  const AC = mirror([[0, 0], [0, 6.5, 2], [0.6, 11.2, 4], [3.5, 13.9, 5], [8.5, 14.7, 8], [14.0, 14.2, 8], [19.5, 13.5, 8], [25.0, 14.6, 8], [31.0, 17.6, 8], [37.0, 19.5, 8], [43.0, 18.9, 8], [47.5, 15.8, 8], [50.0, 10.0, 6], [50.6, 4.0, 6], [50.6, 0]]);
  /* thin solid body with two horns. It is wider below the strings than above them, and the lowest part of its
     under side is on the same line as the hollow body's, so it rests on the mat at the same lean. The lower horn
     stays just clear of the mat */
  const EL = [[0.0, 2.9], [3.5, 3.4, 2], [3.0, 6.5, 2.5], [-2.5, 9.8, 1.6], [-1.0, 12.6, 3], [5.0, 14.6, 6], [13.0, 13.2, 8], [22.0, 13.6, 8], [31.0, 15.4, 8], [39.0, 13.0, 8], [42.6, 6.0, 6], [43.0, 0.0, 8],
    [42.4, -7.0, 6], [40.2, -15.0, 8], [35.5, -19.01, 8], [27.0, -17.6, 8], [18.0, -14.2, 8], [11.0, -12.6, 8], [4.0, -13.2, 6], [-4.5, -12.2, 3], [-8.5, -9.7, 1.6], [-4.0, -7.2, 2.5], [0.5, -6.0, 2.5], [1.6, -3.4, 2], [0.0, -2.9]];
  const HEAD = mirror([[-35.6, 0], [-35.6, 2.2], [-37.6, 2.75, 1.5], [-40.0, 3.15, 3], [-51.5, 3.85, 3], [-53.3, 2.6, 1.6], [-53.0, 0.9, 1.2], [-52.4, 0]]);
  const HEAD_POINT = mirror([[-35.6, 0], [-35.6, 2.2], [-37.6, 2.75, 1.5], [-40.0, 3.15, 3], [-51.0, 3.85, 2], [-56.0, 0.5, 0.5], [-55.9, 0]]);
  const gt = pose(restOf([[-49.8, -5.38], [-45.2, -5.11], [-40.6, -4.83]], [[34.4, -18.68], [37.0, -19.23], [39.7, -19.23], [42.9, -18.61]]));

  /* ---------- bodies ---------- */
  const AC_TOP = 6.0;
  const EL_TOP = 2.2;
  const HOLE = [15.2, 0, 5.0];
  /* sides = the back and the sides, top = the flat front with the round hole in it */
  const acoustic = (id, name, note, w, stats, sides, top, ringM) => gt.opt(id, name, note, w, stats, [
    P(AC, 11.6, sides, { bv: 0.5, bs: 4 }),
    P(AC, 0.24, 'lqWhite', { z: 5.74, bv: 0.02 }),
    P(grow(AC, -0.28), 0.2, top, { z: 5.92, bv: 0.03, holes: [disc(HOLE[0], HOLE[1], HOLE[2], 40)], hr: 0 }),
    P(disc(HOLE[0], HOLE[1], HOLE[2] - 0.02, 40), 0.06, 'slot', { z: 5.84, bv: 0 }),
    /* rings round the hole */
    P(disc(HOLE[0], HOLE[1], 6.05, 48), 0.02, ringM, { z: 6.03, bv: 0, holes: [disc(HOLE[0], HOLE[1], 5.75, 48)], hr: 0 }),
    P(disc(HOLE[0], HOLE[1], 5.6, 48), 0.02, ringM, { z: 6.03, bv: 0, holes: [disc(HOLE[0], HOLE[1], 5.3, 48)], hr: 0 }),
    /* a plate that keeps the pick from scratching the top */
    P([[10.5, 5.7, 1], [14.0, 6.5, 3], [19.0, 6.1, 3], [24.5, 8.5, 3], [25.5, 12.0, 2], [21.0, 13.0, 3], [13.0, 12.6, 4], [9.6, 9.5, 3]], 0.04, 'lqBlack', { z: 6.04, bv: 0 }),
    /* the bridge: a dark block, a white strip that the strings cross, and a pin for each string */
    P([[SADDLE - 1.5, -7.6, 0.8], [SADDLE + 1.6, -7.6, 0.8], [SADDLE + 1.9, -3.0, 2], [SADDLE + 1.9, 3.0, 2], [SADDLE + 1.6, 7.6, 0.8], [SADDLE - 1.5, 7.6, 0.8]], 0.8, 'ebony', { z: 6.4, bv: 0.2 }),
    B(0.3, 7.4, 0.5, SADDLE, 0, 6.95, 'lqWhite'),
    STRINGS.map((s) => C(0.26, 0.3, SADDLE + 1.15, s[1], 6.86, 'lqWhite', 'z')),
    /* a button for a strap */
    C(0.5, 0.8, 50.9, 0, 0, 'chrome', 'x')
  ], { neck: [0, 0, AC_TOP], strings: [0, 0, AC_TOP] });
  /* a pickup: a cover with six small steel poles, one under each string */
  const pickup = (x, slant) => [
    RB(1.9, 7.4, 0.5, x, 0, EL_TOP + 0.36, 'lqBlack', 0.9, 'xy', [0, 0, slant]),
    many(6, (i) => C(0.16, 0.54, x - Math.sin(slant * Math.PI / 180) * (i - 2.5) * 1.0, (i - 2.5) * 1.0 * Math.cos(slant * Math.PI / 180), EL_TOP + 0.36, 'chrome', 'z'))
  ];
  const electric = (id, name, note, w, stats, m, plate) => gt.opt(id, name, note, w, stats, [
    P(EL, EL_TOP * 2, m, { bv: 0.7, bs: 5 }),
    /* the plate that carries the pickups and the knobs */
    P([[3.8, 3.0], [5.2, 5.6, 2], [2.4, 9.5, 2], [4.5, 12.2, 3], [13.0, 11.4, 6], [22.0, 12.0, 6], [30.0, 13.2, 5], [36.0, 9.6, 4], [33.0, 4.5, 4], [26.5, -3.5, 3], [20.0, -6.4, 4], [9.0, -6.0, 4], [3.2, -5.2, 2], [3.2, -3.0]], 0.12, plate, { z: EL_TOP + 0.07, bv: 0.03 }),
    pickup(11.5, 0), pickup(18.3, 0), pickup(25.0, 9),
    /* the bridge: a steel plate with a small block under each string */
    RB(3.6, 8.2, 0.3, SADDLE + 0.6, 0, EL_TOP + 0.16, 'chrome', 0.4),
    STRINGS.map((s) => B(1.3, 0.86, 0.72, SADDLE + 0.35, s[1], EL_TOP + 0.84, 'chrome')),
    /* three knobs and a switch */
    [[31.6, 7.6], [34.6, 10.0], [36.8, 6.6]].map((q) => [C(0.92, 0.9, q[0], q[1], EL_TOP + 0.58, 'lqBlack', 'z'), C(0.5, 0.94, q[0], q[1], EL_TOP + 0.58, 'chrome', 'z')]),
    C(0.16, 1.1, 27.5, 9.0, EL_TOP + 0.6, 'chrome', 'z', null, 0, [18, 0, 0]),
    S(0.3, 27.5, 8.82, EL_TOP + 1.14, 'lqWhite'),
    /* buttons for a strap */
    C(0.5, 0.8, 43.3, 0, 0, 'chrome', 'x'),
    C(0.5, 0.8, -8.6, -9.8, 0, 'chrome', 'x')
  ], { neck: [0, 0, EL_TOP], strings: [0, 0, EL_TOP] });

  /* ---------- neck, head, strings (z = 0 is the top of the body) ---------- */
  const FB_END = 8.5;
  /* half the width of the fingerboard at x: it gets wider toward the body */
  const fbHalf = (x) => 2.15 + (x - NUT) / (FB_END - NUT) * 0.8;
  const DOTS = [3, 5, 7, 9, 15, 17];
  const neck = (id, name, note, w, stats, board, dot) => gt.opt(id, name, note, w, stats, [
    /* the round back of the neck, and the block where it meets the body */
    LF([[NUT, -2.15, 2.15, 0.95, 2.4], [-18.0, -2.45, 2.45, 1.0, 2.4], [-4.0, -2.72, 2.72, 1.1, 2.4], [-0.2, -2.78, 2.78, 1.15, 2.6]], 'wood', { z: -0.35, cap: 0 }),
    P([[-3.4, -0.9, 0.8], [-0.05, -1.9, 0.3], [-0.05, 1.9, 0.3], [-3.4, 0.9, 0.8]], 3.8, 'wood', { z: -2.0, bv: 0.5, bs: 4 }),
    /* the fingerboard, its metal frets and its position dots */
    P([[NUT, -2.15], [FB_END, -2.95, 0.3], [FB_END, 2.95, 0.3], [NUT, 2.15]], 0.6, board, { z: 0.45, bv: 0.08 }),
    many(19, (i) => B(0.2, fbHalf(fretX(i + 1)) * 2 - 0.06, 0.1, fretX(i + 1), 0, 0.78, 'chrome')),
    DOTS.map((n) => C(0.3, 0.04, (fretX(n - 1) + fretX(n)) / 2, 0, 0.76, dot, 'z')),
    [-0.9, 0.9].map((y) => C(0.3, 0.04, (fretX(11) + fretX(12)) / 2, y, 0.76, dot, 'z')),
    /* the nut: a white strip with a notch for each string */
    B(0.45, 4.34, 0.5, NUT - 0.2, 0, 0.72, 'lqWhite')
  ]);
  /* a tuning key: a post that the string winds onto, and a button on the edge of the head to turn it */
  const tuner = (q) => {
    const side = q[1] < 0 ? -1 : 1;
    const edge = HEAD_EDGE[String(q[0])] || 3.5;
    return [
      C(0.3, 1.0, q[0], q[1], 0.55, 'chrome', 'z'),
      C(0.52, 0.14, q[0], q[1], 0.2, 'chrome', 'z'),
      C(0.16, 1.5, q[0], side * (edge + 0.5), -0.6, 'chrome', 'y'),
      S(0.5, q[0], side * (edge + 1.25), -0.6, 'chrome', [0.9, 0.76, 0.55])
    ];
  };
  const head = (id, name, note, w, stats, outline, m, face) => gt.opt(id, name, note, w, stats, [
    P(outline, 1.5, m, { z: -0.6, bv: 0.3, bs: 4 }),
    face ? P(grow(outline, -0.16), 0.04, face, { z: 0.165, bv: 0 }) : null,
    POSTS.map(tuner),
    D('GT-06', -45.2, 0, 0.2, 0.62, { c: 0xe2c276, a: 0.9 })
  ]);
  /* which = the strings that are still there; wound = the material of the three thick ones, plain = of the three thin ones */
  const strings = (id, name, note, w, stats, which, wound, plain) => gt.opt(id, name, note, w, stats, which.map((i) => {
    const s = STRINGS[i];
    const m = i < 3 ? wound : plain;
    return [
      CY([NUT, s[0], 0.95], [SADDLE, s[1], 1.25], s[2], m),
      CY([NUT, s[0], 0.95], [POSTS[i][0], POSTS[i][1], 0.72], s[2], m)
    ];
  }));

  GS.ARMORY.add({
    id: 'guitar', code: 'GT-06', label: 'Guitar', tab: 'Guitar', cls: 'melee', sort: 150, role: 'Improvised',
    spec: 'Improvised · loud and fragile',
    play: 'A last-resort weapon. Long and loud, and a hollow one breaks on the first hit. A solid one hits much harder.',
    base: { dmg: 38, rch: 70, spd: 40, dur: 10, qt: 10 },
    slots: ['body', 'neck', 'head', 'strings'],
    strip: ['strings', 'neck'],
    nodes: [
      { id: 'body', name: 'Body', icon: 'guitar', options: [
        acoustic('gb_acoustic', 'Acoustic', 'A deep hollow body of thin wood with a round hole in the top. It is light and it booms, and one good hit breaks it.', 1340, {}, 'wood', 'ash', 'lqBlack'),
        acoustic('gb_painted', 'Painted acoustic', 'The same hollow body with gloss paint all over. The colour finish you pick changes the paint.', 1380, {}, 'gloss', 'gloss', 'lqWhite'),
        electric('gb_electric', 'Electric', 'A thin body cut from a solid slab of wood, with gloss paint and a white plate. Much heavier, so it hits far harder and lasts a few hits. The colour finish you pick changes the paint.', 2640, { dmg: 22, rch: -2, spd: -6, dur: 20, qt: 5 }, 'gloss', 'lqWhite'),
        electric('gb_red', 'Red electric', 'The solid body in bright red with a black plate.', 2640, { dmg: 22, rch: -2, spd: -6, dur: 20, qt: 5 }, 'lqRed', 'lqBlack')
      ] },
      { id: 'neck', name: 'Neck', icon: 'handle', host: 'body', needs: ['strings'], out: gt.out([[-14, 0, 0]]), options: [
        neck('gn_dark', 'Dark fingerboard', 'A wooden neck with a dark fingerboard and white dots. This is the part you hold when you swing.', 500, {}, 'ebony', 'lqWhite'),
        neck('gn_maple', 'Maple fingerboard', 'The same neck with a pale maple fingerboard and black dots.', 500, {}, 'ash', 'lqBlack')
      ] },
      { id: 'head', name: 'Head', icon: 'part', host: 'neck', options: [
        head('gh_plain', 'Three a side', 'A wooden head with a black face and three tuning keys on each side.', 220, {}, HEAD, 'wood', 'lqBlack'),
        head('gh_point', 'Pointed head', 'A head that ends in a point, with gloss paint. The colour finish you pick changes the paint.', 230, {}, HEAD_POINT, 'gloss', null)
      ] },
      { id: 'strings', name: 'Strings', icon: 'strings', host: 'body', out: gt.out([[0, 0, 5]]), options: [
        strings('gs_steel', 'Steel strings', 'Six steel strings. The three thick ones are wound with bronze wire.', 40, {}, [0, 1, 2, 3, 4, 5], 'brass', 'bare'),
        strings('gs_nylon', 'Nylon strings', 'Three clear nylon strings and three wound with silver wire. Softer and quieter than steel.', 25, { qt: 3 }, [0, 1, 2, 3, 4, 5], 'bare', 'lqWhite'),
        strings('gs_three', 'Three left', 'Three of the six strings have snapped. It has been through a lot already.', 20, {}, [0, 2, 4], 'brass', 'bare')
      ] }
    ]
  });
})();
