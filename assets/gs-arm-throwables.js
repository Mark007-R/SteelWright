/* Steelwright · throwables, part 1: the six grenades.
   Game items: only the outside is modelled (what you see and hold), nothing inside.
   They stand upright on the mat: +Y is up, the lever is on the +X side and the pull ring faces the viewer (+Z).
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
  const D = k.D;
  const opt = k.opt;
  const none = k.none;
  const both = k.both;
  const UP = k.UP;
  const oval = k.oval;
  const bent = k.bent;
  const hoop = k.hoop;
  const around = k.around;
  const port = k.port;
  const wrap = k.wrap;
  const coat = k.coat;
  const RAD = Math.PI / 180;
  /* stencil paint */
  const YEL = k.INK.yellow;
  const WHT = k.INK.white;
  const INK = k.INK.black;
  const REDINK = k.INK.red;

  /* ---------- the top every lever grenade shares (origin = the top of the body's neck) ---------- */
  const NOTE = {
    head: 'The top piece. The lever and the pin are fixed to it, and it gives the short delay after the throw.',
    lever: 'A spring handle you keep pressed against the side with your hand. It flies off when you let go.',
    pin: 'The pin locks the lever in place. You pull it out by the ring just before you throw.'
  };
  const topPiece = () => opt('top', 'Top piece', NOTE.head, 45, {}, [
    UP([[0, 0], [0, 1.2], [0.1, 1.27], [0.52, 1.27], [0.62, 1.16], [0.62, 0.94], [2.22, 0.94], [2.38, 0.8], [2.38, 0]], 'steel'),
    UP([[0.12, 1.27], [0.12, 1.3], [0.5, 1.3], [0.5, 1.27]], 'knurl'),
    RB(2.3, 0.78, 1.56, 0.1, 2.76, 0, 'steel', 0.22),
    C(0.17, 1.9, -0.92, 3.1, 0, 'bare', 'z'),
    both((s) => C(0.26, 0.08, 0.55, 2.76, s * 0.8, 'bare', 'z'))
  ]);
  /* a stamped lever: path is its line seen from the side, starting on top of the head */
  const leverShapes = (path, w, m) => {
    const full = [[-1.12, 2.95], [-1.25, 3.16]].concat(path);
    return [
      P(bent(full, 0.2), w, m, { bv: 0.05 }),
      /* the pressed rib down its back */
      P(bent(path.slice(3).map((p) => [p[0] + 0.1, p[1]]), 0.14), w * 0.3, m, { bv: 0.04 })
    ];
  };
  const levers = (path, shortPath) => [
    opt('lv_std', 'Standard lever', NOTE.lever, 18, {}, leverShapes(path, 1.5, 'black')),
    opt('lv_short', 'Short lever', 'A lever cut shorter. It is a little lighter, so the throw goes a bit farther.', 13, { rng: 1 }, leverShapes(shortPath, 1.5, 'black')),
    opt('lv_wide', 'Wide lever', 'A broader lever in bare steel. Easier to hold down with a glove on.', 24, { rng: -1 }, leverShapes(path, 2.05, 'bare'))
  ];
  const pinRod = () => [C(0.085, 2.6, -0.35, 2.8, 0, 'bare', 'z'), S(0.15, -0.35, 2.8, -1.3, 'bare')];
  const pins = () => [
    opt('pn_ring', 'Pull ring', NOTE.pin, 7, {}, [
      pinRod(),
      hoop(1.05, 0.075, -0.35, 1.76, 1.3, 'bare'),
      hoop(1.05, 0.075, -0.3, 1.74, 1.45, 'bare')
    ]),
    opt('pn_big', 'Glove ring', 'A bigger ring on the pin. Easy to hook with a gloved finger.', 10, {}, [
      pinRod(),
      hoop(1.34, 0.085, -0.35, 1.47, 1.3, 'bare'),
      hoop(1.34, 0.085, -0.3, 1.45, 1.47, 'bare')
    ]),
    opt('pn_tab', 'Pull tab', 'A cloth loop with a rubber tab in place of the ring. It makes no noise against the body.', 9, {}, [
      pinRod(),
      RB(0.8, 2.3, 0.1, -0.35, 1.75, 1.34, 'webbing', 0.25),
      RB(1.3, 0.95, 0.24, -0.35, 0.72, 1.36, 'rubber', 0.3),
      C(0.2, 0.3, -0.35, 0.72, 1.36, 'slot', 'z')
    ])
  ];
  const topNodes = (hostId, at, lever, shortLever) => [
    { id: 'head', name: 'Top piece', icon: 'cap', host: hostId, at: at, out: [[0, 4.5, 0]], needs: ['lever'], options: [topPiece()] },
    { id: 'lever', name: 'Safety lever', icon: 'lever', host: 'head', out: [[3.5, 2.5, 0]], needs: ['pin'], options: levers(lever, shortLever) },
    { id: 'pin', name: 'Pull ring and pin', icon: 'ring', host: 'head', out: [[0, 0, 4.5]], options: pins() }
  ];

  /* ---------- FR-01 frag grenade ---------- */
  const FRAG_NECK = [[5.78, 1.3], [6.3, 1.3], [6.3, 0]];
  const fragSmooth = () => opt('fb_smooth', 'Smooth body', 'The round shell you hold and throw. Its shape lets it roll and bounce toward the target.', 330, {}, [
    UP([[0, 0]].concat(oval(2.95, 3.1, 3.2, -72, 66, 24), FRAG_NECK), 'paint'),
    UP([[2.78, 3.19], [2.83, 3.26], [3.07, 3.26], [3.12, 3.19]], 'paint'),
    wrap('FR-01', 2.38, 3.18, 0.36, YEL),
    wrap('LOT 0417 · GB', 3.5, 3.17, 0.2, YEL)
  ]);
  const fragGrooved = () => {
    const pads = [];
    [-50, -25, 0, 25, 50].forEach((a) => {
      const sa = Math.sin(a * RAD);
      const ca = Math.cos(a * RAD);
      /* which way the shell faces at this row */
      const phi = Math.atan2(sa / 3.1, ca / 3.2);
      const r = 3.2 * ca - Math.cos(phi) * 0.2;
      const y = 2.95 + 3.1 * sa - Math.sin(phi) * 0.2;
      const wd = Math.PI * 2 * 3.2 * ca / 10 - 0.24;
      around(10, (deg) => pads.push(RB(0.5, 1.14, wd, Math.cos(deg * RAD) * r, y, Math.sin(deg * RAD) * r, 'paint', 0.28, 'yz', [0, -deg, phi / RAD])));
    });
    return opt('fb_groove', 'Grooved body', 'Deep grooves cut the shell into blocks. It is heavier in the hand and does not slip.', 390, { dmg: 4, rng: -3 }, [
      UP([[0, 0], [0, 1.05], [0.2, 1.15]].concat(oval(2.95, 2.93, 3.03, -68, 66, 22), FRAG_NECK), 'paint'),
      pads
    ]);
  };
  const fragRibbed = () => {
    const pts = [[0, 0]];
    for (let a = -72; a <= 66; a += 2) {
      const cut = [-44, -22, 0, 22, 44].indexOf(a) >= 0 ? 0.94 : 1;
      pts.push([2.95 + Math.sin(a * RAD) * 3.1, Math.cos(a * RAD) * 3.2 * cut]);
    }
    return opt('fb_rib', 'Ribbed body', 'Rings pressed around the shell. They give your fingers something to hold when it is wet.', 350, { area: 2, rng: -1 }, [
      UP(pts.concat(FRAG_NECK), 'paint'),
      wrap('FR-01', 3.56, 3.17, 0.3, YEL)
    ]);
  };
  const fragBand = (id, name, note, m) => opt(id, name, note, 3, {}, [
    UP([[5.82, 1.3], [5.82, 1.335], [6.22, 1.335], [6.22, 1.3]], m),
    UP(oval(2.95, 3.116, 3.216, 61.5, 66, 3), m)
  ]);
  const FRAG_LEVER = [[-1.0, 3.32], [0.9, 3.32], [1.45, 3.05], [1.6, 2.3], [1.6, 0.7], [1.75, 0.1], [2.0, -0.4], [2.75, -1.3], [3.25, -2.1], [3.48, -2.9], [3.5, -3.7], [3.3, -4.4]];

  GS.ARMORY.add({
    id: 'frag', code: 'FR-01', label: 'Frag grenade', tab: 'Frag', cls: 'throw', sort: 10, role: 'Lethal',
    spec: 'Lethal · bursts after a short delay',
    play: 'A lethal throw. It bounces, then goes off after a short delay and hurts anyone close. Best for clearing a room or pushing someone out of cover.',
    base: { dmg: 90, area: 60, dur: 5, ctl: 30, rng: 70 },
    slots: ['body', 'band', 'lever', 'pin'],
    strip: ['pin', 'lever', 'head'],
    nodes: [
      { id: 'body', name: 'Body', icon: 'ball', options: [fragSmooth(), fragGrooved(), fragRibbed()] },
      { id: 'band', name: 'Marking band', icon: 'band', host: 'body', options: [
        fragBand('bd_yellow', 'Yellow band', 'A yellow ring under the top piece. It tells you at a glance that this one is lethal.', 'mkYellow'),
        fragBand('bd_white', 'White band', 'A white ring. Easy to find by torch light.', 'mkWhite'),
        fragBand('bd_red', 'Red band', 'A red ring, the loudest mark on the belt.', 'mkRed'),
        fragBand('bd_blue', 'Blue band', 'A blue ring, the colour many games use for a practice item.', 'mkBlue'),
        none('No band', 'A plain shell with no colour mark.')
      ] }
    ].concat(topNodes('body', [0, 6.3, 0], FRAG_LEVER, FRAG_LEVER.slice(0, 8).concat([[3.2, -1.95], [3.3, -2.45]])))
  });

  /* ---------- SM-02 smoke grenade ---------- */
  const can = (h, ribs) => {
    const pts = [[0, 0], [0, 3.0], [0.12, 3.14], [0.42, 3.14], [0.54, 3.0]];
    (ribs || []).forEach((y) => pts.push([y - 0.22, 3.0], [y - 0.1, 3.1], [y + 0.1, 3.1], [y + 0.22, 3.0]));
    return pts.concat([[h - 0.54, 3.0], [h - 0.42, 3.14], [h - 0.12, 3.14], [h, 3.0], [h, 0]]);
  };
  /* bands and words sit a set distance under the top of the can, so they move with a shorter can */
  const smokeBand = (id, name, word, note, m, ink) => opt(id, name, note, 4, {}, [
    coat(-3.55, -2.05, 3.0, m),
    coat(-4.35, -4.05, 3.0, m),
    wrap('SM-02', -2.8, 3.016, 0.56, ink),
    wrap('SMOKE', -5.42, 3.0, 0.72, WHT),
    wrap(word, -6.3, 3.0, 0.38, WHT)
  ]);
  const CAN_LEVER = [[-1.0, 3.32], [0.9, 3.32], [1.45, 3.05], [1.6, 2.34], [1.6, 0.94], [1.85, 0.44], [2.6, 0.29], [3.15, 0.06], [3.4, -0.46], [3.42, -1.16], [3.42, -5.36], [3.32, -5.96]];

  GS.ARMORY.add({
    id: 'smoke', code: 'SM-02', label: 'Smoke grenade', tab: 'Smoke', cls: 'throw', sort: 50, role: 'Tactical',
    spec: 'Tactical · a cloud that blocks sight',
    play: 'A tactical throw. It makes a thick cloud that blocks sight for a while. Use it to cross open ground or to hide a teammate.',
    base: { dmg: 0, area: 82, dur: 90, ctl: 72, rng: 60 },
    slots: ['smoke', 'body', 'lever', 'pin'],
    strip: ['pin', 'lever', 'head', 'cap'],
    nodes: [
      { id: 'body', name: 'Canister', icon: 'can', options: [
        opt('cn_plain', 'Plain can', 'A thin metal can. The coloured band shows which colour of smoke it makes.', 440, {}, [UP(can(11.4), 'paint')]),
        opt('cn_rib', 'Ribbed can', 'Two pressed rings make the can stiffer. It takes more knocks, and it weighs a little more.', 470, { rng: -2 }, [UP(can(11.4, [1.9, 4.3]), 'paint')]),
        opt('cn_short', 'Short can', 'A shorter can. It flies farther, but the cloud does not last as long.', 350, { dur: -12, rng: 6 }, [UP(can(9.0), 'paint')], { cap: [0, 9.0, 0], smoke: [0, 9.0, 0] })
      ] },
      { id: 'smoke', name: 'Smoke colour', icon: 'smoke', host: 'body', at: [0, 11.4, 0], options: [
        smokeBand('sk_white', 'White smoke', 'WHITE', 'A thick white cloud. The usual pick for hiding a move.', 'mkWhite', INK),
        smokeBand('sk_red', 'Red smoke', 'RED', 'A red cloud. A clear signal that your team can see from far away.', 'mkRed', WHT),
        smokeBand('sk_green', 'Green smoke', 'GREEN', 'A green cloud. Often used to mark a safe spot.', 'mkGreen', WHT),
        smokeBand('sk_violet', 'Violet smoke', 'VIOLET', 'A violet cloud. It stands out against sky, sand and grass.', 'mkViolet', WHT),
        smokeBand('sk_orange', 'Orange smoke', 'ORANGE', 'An orange cloud. The easiest colour to see from the air.', 'mkOrange', INK)
      ] },
      { id: 'cap', name: 'Top plate', icon: 'cap', host: 'body', at: [0, 11.4, 0], out: [[0, 2.2, 0]], needs: ['head'], options: [
        opt('plate', 'Top plate', 'The lid of the can. The smoke comes out through its four holes.', 30, {}, [
          C(2.62, 0.16, 0, 0.08, 0, 'steel', 'y'),
          both((a) => both((b) => C(0.42, 0.05, a * 1.45, 0.15, b * 1.45, 'slot', 'y')))
        ])
      ] }
    ].concat(topNodes('cap', [0, 0.16, 0], CAN_LEVER, CAN_LEVER.slice(0, 10).concat([[3.42, -2.9], [3.33, -3.4]])))
  });

  /* ---------- ST-03 flashbang ---------- */
  const FLASH_TUBE = [[2.0, 0], [2.0, 1.9], [10.4, 1.9], [10.4, 0]];
  const hexCap = (note) => opt('hex', 'Six-sided cap', note, 55, {}, [
    C(2.45, 2.1, 0, 1.05, 0, 'paint', 'y', null, 6),
    around(6, (deg) => port(0.36, 2.09, 1.05, deg))
  ]);
  const CAP_NOTE = 'A thick six-sided cap. Its flat sides stop it from rolling far after it lands.';
  const FLASH_LEVER = [[-1.0, 3.32], [0.9, 3.32], [1.45, 3.05], [1.6, 2.3], [1.6, 0.9], [1.8, 0.46], [2.15, 0.32], [2.42, 0.05], [2.5, -0.5], [2.5, -6.0], [2.42, -6.6]];

  GS.ARMORY.add({
    id: 'flash', code: 'ST-03', label: 'Flashbang', cls: 'throw', sort: 60, role: 'Tactical',
    spec: 'Tactical · a blinding flash and a loud bang',
    play: 'A tactical throw. A bright flash and a loud bang leave anyone looking at it blind and deaf for a moment. Throw it in just before you enter.',
    base: { dmg: 4, area: 66, dur: 24, ctl: 92, rng: 72 },
    slots: ['body', 'lever', 'pin'],
    strip: ['pin', 'lever', 'head', 'top', 'base'],
    nodes: [
      { id: 'body', name: 'Vented tube', icon: 'can', options: [
        opt('tb_round', 'Round ports', 'The middle tube. Its holes let the flash and the bang out in every direction.', 240, {}, [
          UP(FLASH_TUBE, 'steel'),
          around(6, (deg) => port(0.42, 1.87, 4.0, deg)),
          around(6, (deg) => port(0.42, 1.87, 6.2, deg), 30),
          around(6, (deg) => port(0.42, 1.87, 8.4, deg)),
          wrap('ST-03  FLASH', 9.56, 1.9, 0.34, WHT)
        ]),
        opt('tb_slot', 'Slot ports', 'Long slots in place of round holes. The flash comes out as a wider sheet of light.', 225, { area: 4, ctl: -3 }, [
          UP(FLASH_TUBE, 'steel'),
          around(6, (deg) => RB(0.1, 1.9, 0.5, Math.cos(deg * RAD) * 1.87, 4.6, Math.sin(deg * RAD) * 1.87, 'slot', 0.25, 'yz', [0, -deg, 0])),
          around(6, (deg) => RB(0.1, 1.9, 0.5, Math.cos(deg * RAD) * 1.87, 7.6, Math.sin(deg * RAD) * 1.87, 'slot', 0.25, 'yz', [0, -deg, 0]), 30),
          wrap('ST-03  FLASH', 9.56, 1.9, 0.34, WHT)
        ]),
        opt('tb_train', 'Practice tube', 'A blue tube with one row of holes: the practice item. It makes a small pop, so you can train the throw.', 210, { dmg: -4, area: -30, dur: -20, ctl: -70 }, [
          UP(FLASH_TUBE, 'mkBlue'),
          around(6, (deg) => port(0.42, 1.87, 6.2, deg)),
          wrap('PRACTICE', 8.6, 1.9, 0.5, WHT),
          wrap('ST-03', 3.8, 1.9, 0.34, WHT)
        ])
      ] },
      { id: 'base', name: 'Base cap', icon: 'cap', host: 'body', out: [[0, -2.6, 0]], options: [hexCap(CAP_NOTE)] },
      { id: 'top', name: 'Top cap', icon: 'cap', host: 'body', at: [0, 10.3, 0], out: [[0, 2.6, 0]], needs: ['head'], options: [hexCap(CAP_NOTE)] }
    ].concat(topNodes('top', [0, 2.1, 0], FLASH_LEVER, FLASH_LEVER.slice(0, 9).concat([[2.5, -3.2], [2.42, -3.7]])))
  });

  /* ---------- FI-04 molotov ---------- */
  const BOTTLE = [[0.55, 0], [0.5, 2.0], [0, 2.9], [0, 3.2], [0.12, 3.38], [0.4, 3.5], [13.5, 3.5], [14.6, 3.42], [15.6, 3.2], [16.5, 2.85], [17.3, 2.4], [18.0, 1.95], [18.7, 1.6], [19.5, 1.4], [20.5, 1.32], [23.6, 1.3], [23.6, 1.55], [24.6, 1.55], [24.6, 1.05], [23.9, 1.05]];
  const FILL = [[0.76, 0], [0.71, 1.9], [0.24, 2.76], [0.24, 3.08], [0.5, 3.27], [13.4, 3.27], [14.1, 3.25], [14.1, 0]];
  const bottle = (id, name, note, glass, w) => opt(id, name, note, w, {}, [
    UP(FILL, 'fill'),
    UP(BOTTLE, 'tint' + glass),
    UP(BOTTLE, 'shine' + glass)
  ]);
  const PLUG = UP([[22.8, 0], [22.8, 1.0], [24.9, 1.0], [25.5, 0.86], [25.9, 0.5], [26.0, 0]], 'rag');
  /* a strip of cloth hanging over the lip: path seen from the side, w wide, turned a little so two strips do not lie flat on each other */
  const tail = (path, w, turn, z) => P(bent(path, 0.4), w, 'rag', { bv: 0.15, rot: [0, turn || 0, 0], z: z || 0 });
  /* a band on the glass. It has an inner side too, because through the bottle you see the back of it */
  const onGlass = (y0, y1, m) => k.collar(y0, y1, 3.45, 3.516, m);
  const bottleBand = (id, name, note, m, ink) => opt(id, name, note, 10, {}, [
    onGlass(6.4, 8.8, m),
    wrap('FI-04', 7.6, 3.516, 0.95, ink)
  ]);

  GS.ARMORY.add({
    id: 'molotov', code: 'FI-04', label: 'Molotov', cls: 'throw', sort: 40, role: 'Lethal',
    spec: 'Lethal · leaves a patch of fire',
    play: 'A lethal throw. The bottle breaks where it lands and leaves a patch of fire for a while. Good for blocking a doorway or a path.',
    base: { dmg: 56, area: 46, dur: 70, ctl: 58, rng: 46 },
    slots: ['bottle', 'band', 'wick'],
    strip: ['wick'],
    nodes: [
      { id: 'bottle', name: 'Glass bottle', icon: 'bottle', options: [
        bottle('gl_amber', 'Amber glass', 'A plain glass bottle in brown glass, like an old drink bottle. It breaks when it lands, and that is where the fire starts.', 'Amber', 660),
        bottle('gl_green', 'Green glass', 'Dark green glass. It is harder to see in the dark.', 'Green', 660),
        bottle('gl_clear', 'Clear glass', 'Plain see-through glass. You can see how full it is.', 'Clear', 640)
      ] },
      { id: 'band', name: 'Marking band', icon: 'band', host: 'bottle', options: [
        bottleBand('bd_white', 'White band', 'A painted band, so you can spot the bottle fast among your other items.', 'mkWhite', REDINK),
        bottleBand('bd_red', 'Red band', 'A red band with white letters. Red means fire on every belt.', 'mkRed', WHT),
        opt('bd_label', 'Paper label', 'An old paper label left on the glass. It hides what the bottle is for.', 6, {}, [
          onGlass(5.0, 10.6, 'paper'),
          wrap('No. 4', 8.9, 3.516, 1.25, INK),
          wrap('TABLE WATER', 7.3, 3.516, 0.5, INK),
          wrap('BOTTLED 0417  ·  0.75 L', 6.0, 3.516, 0.3, INK)
        ]),
        none('No band', 'Bare glass with no mark on it.')
      ] },
      { id: 'wick', name: 'Cloth wick', icon: 'wick', host: 'bottle', out: [[0, 5, 0]], options: [
        opt('wk_short', 'Short wick', 'A strip of cloth in the neck of the bottle. It is lit just before the throw.', 30, {}, [
          PLUG,
          tail([[0.3, 25.5], [0.8, 26.5], [1.7, 26.85], [2.5, 26.3], [2.9, 25.0], [3.0, 23.2], [2.8, 21.6]], 1.5, 0),
          tail([[0.1, 25.6], [0.5, 26.6], [1.3, 26.75], [2.0, 26.0], [2.3, 24.6], [2.35, 23.4]], 1.1, 34)
        ]),
        opt('wk_long', 'Long wick', 'A long strip that hangs down both sides. It is easier to light with cold hands.', 42, { rng: -1 }, [
          PLUG,
          tail([[0.3, 25.5], [0.8, 26.5], [1.7, 26.85], [2.5, 26.3], [2.9, 25.0], [3.05, 22.6], [2.9, 19.8], [3.3, 17.6]], 1.5, 0),
          tail([[-0.3, 25.5], [-0.8, 26.4], [-1.6, 26.6], [-2.3, 26.0], [-2.7, 24.6], [-2.8, 22.4], [-2.55, 20.6]], 1.3, 0),
          tail([[0.1, 25.6], [0.5, 26.6], [1.3, 26.75], [2.0, 26.0], [2.3, 24.6], [2.35, 23.4]], 1.0, 40)
        ]),
        opt('wk_tied', 'Tied wick', 'The cloth is tied around the neck with a knot, so it cannot fall out when you run.', 36, {}, [
          PLUG,
          UP([[21.0, 1.34], [21.0, 1.52], [21.25, 1.62], [22.05, 1.62], [22.3, 1.52], [22.3, 1.34]], 'rag'),
          S(0.62, 1.72, 21.65, 0.2, 'rag', [0.8, 1, 1.1]),
          tail([[1.9, 21.5], [2.6, 21.0], [3.0, 19.9], [3.05, 18.6]], 0.9, 0, 0.3),
          tail([[1.9, 21.7], [2.7, 21.9], [3.4, 21.4], [3.7, 20.4]], 0.8, 0, -0.2),
          tail([[0.3, 25.5], [0.7, 26.4], [1.4, 26.6], [2.0, 26.0], [2.2, 24.9]], 1.3, 20)
        ])
      ] }
    ]
  });

  /* ---------- SG-05 stick grenade ---------- */
  const HANDLE = [[0.85, 0], [0.85, 1.42], [1.3, 1.5], [5.5, 1.44], [12, 1.3], [17.6, 1.28], [17.6, 0]];
  const HEAD = [[0, 0], [0, 1.5], [0.25, 1.5], [0.25, 2.9], [0.37, 3.04], [0.67, 3.04], [0.79, 2.9], [8.6, 2.9], [8.72, 3.04], [9.02, 3.04], [9.14, 2.9], [9.3, 2.6], [9.42, 1.4], [9.45, 0]];
  /* the steel collar that screws the head onto the handle (it comes off with the head) */
  const collar = () => UP([[-1.15, 1.3], [-1.15, 1.52], [-1.05, 1.6], [0.1, 1.6], [0.25, 1.5]], 'steel');
  const stickBand = (id, name, note, m) => opt(id, name, note, 3, {}, [coat(7.95, 8.45, 2.9, m)]);

  GS.ARMORY.add({
    id: 'stick', code: 'SG-05', label: 'Stick grenade', tab: 'Stick', cls: 'throw', sort: 20, role: 'Lethal',
    spec: 'Lethal · thrown far by its handle',
    play: 'A lethal throw with a handle. The handle works like a longer arm, so it flies farther than a round grenade, but it takes more room on the belt.',
    base: { dmg: 84, area: 66, dur: 5, ctl: 28, rng: 86 },
    slots: ['head', 'handle', 'band', 'hook'],
    strip: ['hook', 'head', 'cap'],
    nodes: [
      { id: 'handle', name: 'Handle', icon: 'grip', options: [
        opt('hd_wood', 'Wooden handle', 'A turned wooden handle. It gives your arm more swing, and that makes the throw longer.', 150, {}, [UP(HANDLE, 'wood')]),
        opt('hd_poly', 'Polymer handle', 'A black plastic handle with finger rings. Lighter than wood, and it does not swell in the rain.', 110, { rng: 3 }, [
          UP(HANDLE, 'poly'),
          [2.6, 3.8, 5.0, 6.2, 7.4, 8.6].map((y) => UP([[y - 0.34, 1.4], [y - 0.24, 1.56], [y + 0.24, 1.56], [y + 0.34, 1.4]], 'ribbed'))
        ]),
        opt('hd_cord', 'Cord-wrapped handle', 'Wood with a tight cord wrap. It does not slip in a wet hand.', 165, { rng: -1 }, [
          UP(HANDLE, 'wood'),
          UP([[2.2, 1.44], [2.2, 1.6], [10.2, 1.5], [10.2, 1.34]], 'cord'),
          UP([[10.2, 1.34], [10.2, 1.58], [10.7, 1.58], [10.7, 1.32]], 'cord')
        ])
      ] },
      { id: 'cap', name: 'End cap', icon: 'cap', host: 'handle', out: [[0, -3.2, 0]], options: [
        opt('endcap', 'End cap', 'A screw cap on the end of the handle. It keeps dirt and water out.', 30, {}, [
          UP([[0, 0], [0, 1.46], [0.1, 1.56], [0.78, 1.56], [0.88, 1.46], [0.88, 0]], 'steel'),
          UP([[0.16, 1.56], [0.16, 1.59], [0.72, 1.59], [0.72, 1.56]], 'knurl')
        ])
      ] },
      { id: 'head', name: 'Head', icon: 'can', host: 'handle', at: [0, 17.6, 0], out: [[0, 5.2, 0]], options: [
        opt('hh_plain', 'Plain head', 'A thin steel can on top of the handle. This is the end that does the work.', 420, {}, [
          UP(HEAD, 'paint'),
          collar(),
          wrap('SG-05', 5.0, 2.9, 0.7, WHT),
          wrap('LOT 0417 · GB', 3.9, 2.9, 0.26, WHT)
        ]),
        opt('hh_sleeve', 'Sleeved head', 'A ribbed steel sleeve slid over the can. It hits harder and wider, but the throw is shorter.', 600, { dmg: 6, area: 6, rng: -9 }, [
          UP(HEAD, 'paint'),
          collar(),
          UP([[1.3, 2.9], [1.3, 3.2], [1.42, 3.28], [2.3, 3.28], [2.42, 3.16], [2.54, 3.28], [3.5, 3.28], [3.62, 3.16], [3.74, 3.28], [4.7, 3.28], [4.82, 3.16], [4.94, 3.28], [5.9, 3.28], [6.02, 3.16], [6.14, 3.28], [7.1, 3.28], [7.22, 3.2], [7.22, 2.9]], 'stamped'),
          wrap('SG-05', 0.98, 2.9, 0.34, WHT)
        ])
      ] },
      { id: 'band', name: 'Marking band', icon: 'band', host: 'head', options: [
        stickBand('bd_yellow', 'Yellow band', 'A yellow ring near the top. It tells you at a glance that this one is lethal.', 'mkYellow'),
        stickBand('bd_white', 'White band', 'A white ring. Easy to find by torch light.', 'mkWhite'),
        stickBand('bd_red', 'Red band', 'A red ring, the loudest mark on the belt.', 'mkRed'),
        none('No band', 'A plain head with no colour mark.')
      ] },
      { id: 'hook', name: 'Belt hook', icon: 'lever', host: 'head', out: [[-3.4, 0, 0]], options: [
        opt('hk_on', 'Belt hook', 'A spring-steel hook on the side of the head. It hangs the grenade on your belt, head up.', 25, {}, [
          P(bent([[-2.94, 7.74], [-3.22, 7.6], [-3.45, 7.15], [-3.45, 2.4], [-3.6, 1.6], [-4.05, 1.1]], 0.12), 1.2, 'bare', { bv: 0.04 }),
          C(0.24, 0.16, -3.02, 7.74, 0, 'bare', 'x')
        ]),
        none('No hook', 'A smooth head. It goes in a pouch.')
      ] }
    ]
  });

  /* ---------- SK-06 sticky grenade ---------- */
  const CORE = [[0, 0], [0, 2.3], [0.16, 2.5], [0.5, 2.6], [5.2, 2.6], [5.2, 2.3], [7.2, 2.3], [7.2, 0]];
  const light = (id, name, note, m, c) => Object.assign(opt(id, name, note, 4, {}, [
    UP([[0, 0], [0, 0.66], [0.22, 0.66], [0.32, 0.54], [0.32, 0]], 'steel'),
    S(0.46, 0, 0.3, 0, m, [1, 0.72, 1]),
    /* a thin ring of the same light around the cap */
    UP([[-1.22, 2.72], [-1.22, 2.75], [-1.08, 2.75], [-1.08, 2.72]], m)
  ]), { glow: { c: c, i: 26, at: [0, 0.9, 0], d: 46 } });
  const safety = () => [RB(0.9, 0.62, 0.5, 0, 1.0, 2.9, 'steel', 0.15), C(0.075, 1.5, 0, 1.0, 3.0, 'bare', 'x')];

  GS.ARMORY.add({
    id: 'sticky', code: 'SK-06', label: 'Sticky grenade', tab: 'Sticky', cls: 'throw', sort: 30, role: 'Lethal',
    spec: 'Lethal · stays where it lands',
    play: 'A lethal throw that sticks to the first thing it touches: a wall, a car or a door. It does not bounce or roll away, so it goes off right where you put it.',
    base: { dmg: 78, area: 48, dur: 6, ctl: 40, rng: 58 },
    slots: ['sleeve', 'light', 'tab'],
    strip: ['tab', 'cap', 'sleeve'],
    nodes: [
      { id: 'body', name: 'Core', icon: 'can', options: [
        opt('core', 'Core', 'The plain middle of the grenade. The sleeve and the cap fit over it.', 290, {}, [
          UP(CORE, 'paint'),
          UP([[0, 2.3], [0, 2.44], [0.3, 2.64], [0.62, 2.64], [0.62, 2.6]], 'steel'),
          wrap('SK-06', 4.86, 2.6, 0.3, YEL)
        ])
      ] },
      { id: 'sleeve', name: 'Sticky sleeve', icon: 'can', host: 'body', out: [[0, -5.6, 0]], options: [
        opt('sl_stud', 'Studded sleeve', 'A rubbery sleeve with soft studs. It grabs the first thing it hits and stays there.', 60, {}, [
          UP([[0.75, 2.6], [0.75, 2.78], [0.9, 2.84], [4.4, 2.84], [4.55, 2.78], [4.55, 2.6]], 'tack'),
          [1.3, 2.2, 3.1, 4.0].map((y, i) => around(12, (deg) => port(0.21, 2.86, y, deg, 'tack', 0.3), i % 2 ? 15 : 0))
        ]),
        opt('sl_gel', 'Gel sleeve', 'A thick, smooth pad all the way round. It holds on rough walls where studs let go.', 85, { ctl: 3, rng: -3 }, [
          UP([[0.75, 2.6], [0.75, 2.86], [1.0, 3.02], [2.65, 3.08], [4.3, 3.02], [4.55, 2.86], [4.55, 2.6]], 'tack'),
          UP([[2.55, 3.08], [2.55, 3.1], [2.75, 3.1], [2.75, 3.08]], 'slot')
        ]),
        opt('sl_mag', 'Magnet rings', 'Two rings of small magnets. It only sticks to metal, but there it holds much harder.', 120, { dmg: 3, rng: -6 }, [
          [1.5, 3.7].map((y) => [
            UP([[y - 0.55, 2.6], [y - 0.55, 2.74], [y - 0.45, 2.8], [y + 0.45, 2.8], [y + 0.55, 2.74], [y + 0.55, 2.6]], 'steel'),
            around(10, (deg) => RB(0.22, 0.66, 0.9, Math.cos(deg * RAD) * 2.82, y, Math.sin(deg * RAD) * 2.82, 'blued', 0.12, 'yz', [0, -deg, 0]))
          ])
        ])
      ] },
      { id: 'cap', name: 'Twist cap', icon: 'cap', host: 'body', at: [0, 5.2, 0], out: [[0, 3.4, 0]], needs: ['tab'], options: [
        opt('twist', 'Twist cap', 'The cap you turn to set it. The ribs give your fingers a grip.', 70, {}, [
          UP([[0, 2.3], [0, 2.62], [0.16, 2.72], [1.5, 2.72], [1.72, 2.6], [2.2, 2.3], [2.5, 1.3], [2.5, 0]], 'black'),
          around(18, (deg) => RB(0.14, 0.9, 0.28, Math.cos(deg * RAD) * 2.74, 0.7, Math.sin(deg * RAD) * 2.74, 'black', 0.1, 'yz', [0, -deg, 0])),
          D('TURN  ►', 0.2, 2.5, 1.0, 0.3, { side: 't', c: 0xe9e6dc, a: 0.85 })
        ])
      ] },
      { id: 'light', name: 'Signal light', icon: 'light', host: 'cap', at: [0, 2.5, 0], options: [
        light('ld_red', 'Red light', 'A small light that tells you it is live. Red is the usual warning colour.', 'ledRed', 0xff2a1a),
        light('ld_green', 'Green light', 'A green light. Easier to tell apart from red tail lights and signs.', 'ledGreen', 0x30ff60),
        light('ld_blue', 'Blue light', 'A blue light. It shows up well against warm street light.', 'ledBlue', 0x3aa0ff),
        light('ld_amber', 'Amber light', 'A soft amber light. Harder for others to spot from far away.', 'ledAmber', 0xffa51e)
      ] },
      { id: 'tab', name: 'Safety pin', icon: 'ring', host: 'cap', out: [[0, 0, 4.2]], options: [
        opt('tb_ring', 'Pull ring', 'A pin with a ring through the cap. The cap cannot turn until you pull it out.', 8, {}, [
          safety(),
          hoop(0.9, 0.07, 0.75, 0.12, 3.14, 'bare'),
          hoop(0.9, 0.07, 0.8, 0.1, 3.28, 'bare')
        ]),
        opt('tb_flag', 'Red flag', 'A pin with a red cloth flag. You can see from across the room that it is still safe.', 11, {}, [
          safety(),
          RB(1.5, 3.4, 0.09, 0.75, -0.8, 3.22, 'mkRed', 0.2),
          D('REMOVE\nBEFORE\nUSE', 0.75, -0.9, 3.27, 1.5, { c: 0xe9e6dc, a: 0.9 })
        ])
      ] }
    ]
  });
})();
