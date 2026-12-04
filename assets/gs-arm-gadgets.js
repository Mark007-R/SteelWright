/* Steelwright · throwables, part 2: gadgets and signal items (sound decoy, pulse grenade, signal flare, light stick).
   Game items: only the outside is modelled (what you see and hold), nothing inside.
   The first three stand upright on the mat like the grenades; the light stick lies along +X.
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
  const L = k.L;
  const CY = k.CY;
  const TB = k.TB;
  const D = k.D;
  const opt = k.opt;
  const none = k.none;
  const UP = k.UP;
  const bent = k.bent;
  const hoop = k.hoop;
  const around = k.around;
  const port = k.port;
  const wrap = k.wrap;
  const coat = k.coat;
  const collar = k.collar;
  const disc = k.disc;
  const RAD = Math.PI / 180;
  const WHT = k.INK.white;
  const INK = k.INK.black;
  const cos = (deg) => Math.cos(deg * RAD);
  const sin = (deg) => Math.sin(deg * RAD);
  /* a part that gives off light: the engine puts a small lamp of that colour at `at` (measured from the part) */
  const lit = (o, c, at, i, d) => Object.assign(o, { glow: { c: c, i: i || 24, at: at, d: d || 46 } });
  /* a row of short grip ribs around an upright cap */
  const ribs = (n, r, y, h, m) => around(n, (deg) => RB(0.12, h, 0.26, cos(deg) * r, y, sin(deg) * r, m || 'black', 0.08, 'yz', [0, -deg, 0]));
  /* a locking pin through the side of a cap, with the block it sits in (y = its height, z = the face of the cap) */
  const lockPin = (y, z) => [RB(0.9, 0.62, 0.5, 0, y, z, 'steel', 0.15), C(0.075, 1.5, 0, y, z + 0.1, 'bare', 'x')];

  /* ---------- DC-07 sound decoy ---------- */
  const DECOY = [[1.0, 0], [1.0, 2.46], [1.12, 2.6], [2.1, 2.6], [2.22, 2.5], [6.38, 2.5], [6.5, 2.6], [9.26, 2.6], [9.4, 2.46], [9.4, 0]];
  const decoyBody = (id, name, note, w, stats, grille) => opt(id, name, note, w, stats, [
    UP(DECOY, 'paint'),
    coat(2.26, 6.34, 2.5, 'stamped'),
    grille,
    coat(6.64, 6.74, 2.6, 'mkWhite'),
    wrap('DECOY', 8.2, 2.6, 0.62, WHT),
    wrap('DC-07', 7.3, 2.6, 0.34, WHT)
  ]);
  const startCap = (id, name, note, w, top) => opt(id, name, note, w, {}, [
    UP([[0, 0], [0, 2.4], [0.12, 2.52], [0.7, 2.52], [0.84, 2.38], [0.98, 1.7], [0.98, 0]], 'black'),
    ribs(20, 2.54, 0.42, 0.5),
    top
  ]);
  const decoyLight = (id, name, note, m, c) => lit(opt(id, name, note, 4, {}, [
    C(0.3, 0.14, -1.42, 0.98, 1.42, 'steel', 'y'),
    S(0.21, -1.42, 1.08, 1.42, m, [1, 0.8, 1])
  ]), c, [-1.42, 1.5, 1.42], 15, 36);

  GS.ARMORY.add({
    id: 'decoy', code: 'DC-07', label: 'Sound decoy', tab: 'Decoy', cls: 'throw', sort: 70, role: 'Tactical',
    spec: 'Tactical · plays fake sounds',
    play: 'A tactical throw. It plays fake footsteps and shots for a while, so the other team looks the wrong way. It does no damage.',
    base: { dmg: 0, area: 50, dur: 60, ctl: 55, rng: 68 },
    slots: ['body', 'cap', 'light', 'strap'],
    strip: ['strap', 'cap', 'base'],
    nodes: [
      { id: 'body', name: 'Speaker body', icon: 'speaker', options: [
        decoyBody('dc_grille', 'Grille body', 'A can with a ring of small holes. The sound comes out the same in every direction.', 260, {},
          [2.8, 3.55, 4.3, 5.05, 5.8].map((y, i) => around(18, (deg) => port(0.2, 2.48, y, deg), i % 2 ? 10 : 0))),
        decoyBody('dc_slat', 'Slatted body', 'Long slots in place of the holes. The sound carries a little farther, and the battery runs down a little sooner.', 250, { area: 4, dur: -4 },
          around(12, (deg) => RB(0.1, 3.5, 0.42, cos(deg) * 2.48, 4.3, sin(deg) * 2.48, 'slot', 0.2, 'yz', [0, -deg, 0]))),
        decoyBody('dc_horn', 'Horn body', 'Four small horns push the sound out. It is the loudest one, but it does not play for as long.', 300, { area: 10, dur: -10, rng: -3 },
          around(4, (deg) => [C(0.5, 0.8, cos(deg) * 2.8, 4.3, sin(deg) * 2.8, 'black', 'x', 1.15, 0, [0, -deg, 0]), port(1.0, 3.18, 4.3, deg)], 45))
      ] },
      { id: 'base', name: 'Battery cap', icon: 'cap', host: 'body', out: [[0, -2.8, 0]], options: [
        opt('batt', 'Battery cap', 'A screw cap on the bottom. The battery goes in here.', 40, {}, [
          UP([[0, 0], [0, 2.3], [0.12, 2.44], [0.88, 2.44], [1.0, 2.3], [1.0, 0]], 'black'),
          UP([[0.2, 2.44], [0.2, 2.47], [0.8, 2.47], [0.8, 2.44]], 'knurl')
        ])
      ] },
      { id: 'cap', name: 'Start cap', icon: 'cap', host: 'body', at: [0, 9.4, 0], out: [[0, 3.2, 0]], options: [
        startCap('bt_push', 'Push button', 'A big button on top. Press it, throw it, and the sound starts when it lands.', 45, [
          UP([[0.98, 0], [0.98, 1.3], [1.3, 1.3], [1.5, 1.14], [1.58, 0.7], [1.58, 0]], 'mkOrange'),
          D('START', 0, 1.58, 0, 0.26, Object.assign({ side: 't' }, INK))
        ]),
        startCap('bt_dial', 'Timer dial', 'A dial in place of the button. You set how long it waits before the sound starts.', 55, [
          UP([[0.98, 0], [0.98, 1.36], [1.08, 1.46], [1.34, 1.46], [1.42, 1.36], [1.42, 0]], 'steel'),
          UP([[1.0, 1.46], [1.0, 1.49], [1.32, 1.49], [1.32, 1.46]], 'knurl'),
          RB(0.95, 0.08, 0.18, 0.5, 1.46, 0, 'mkOrange', 0.06, 'xz'),
          D('5 · 10 · 20', 0, 1.42, 0.62, 0.2, { side: 't', c: WHT.c, a: WHT.a })
        ])
      ] },
      { id: 'light', name: 'Signal light', icon: 'light', host: 'cap', options: [
        decoyLight('ld_green', 'Green light', 'A small light on the cap. Green tells your own team that this one is a fake.', 'ledGreen', 0x30ff60),
        decoyLight('ld_red', 'Red light', 'A red light. It looks like a live grenade, so the other team keeps away from it.', 'ledRed', 0xff2a1a),
        decoyLight('ld_blue', 'Blue light', 'A blue light. It shows up well against warm street light.', 'ledBlue', 0x3aa0ff),
        decoyLight('ld_amber', 'Amber light', 'A soft amber light. Harder for others to spot from far away.', 'ledAmber', 0xffa51e),
        none('No light', 'No light at all. Nothing gives it away in the dark.')
      ] },
      { id: 'strap', name: 'Carry strap', icon: 'cord', host: 'body', out: [[-3.6, 0, 0]], options: [
        opt('st_loop', 'Cloth handle', 'A cloth handle on the side. You can pull it off the belt with one finger.', 12, {}, [
          P(bent([[-2.58, 8.6], [-3.3, 8.95], [-4.1, 8.4], [-4.4, 5.1], [-4.1, 1.8], [-3.3, 1.25], [-2.58, 1.6]], 0.12), 1.5, 'webbing', { bv: 0.04 }),
          C(0.2, 0.14, -2.62, 8.6, 0, 'bare', 'x'),
          C(0.2, 0.14, -2.62, 1.6, 0, 'bare', 'x')
        ]),
        opt('st_clip', 'Belt clip', 'A spring-steel clip. It hangs the decoy on your belt, button up.', 22, {}, [
          P(bent([[-2.6, 8.7], [-2.95, 8.6], [-3.12, 8.1], [-3.12, 3.4], [-3.28, 2.7], [-3.7, 2.3]], 0.12), 1.3, 'bare', { bv: 0.04 }),
          C(0.24, 0.16, -2.68, 8.7, 0, 'bare', 'x')
        ]),
        none('No strap', 'A smooth can. It goes in a pouch.')
      ] }
    ]
  });

  /* ---------- EP-08 pulse grenade ---------- */
  const winding = () => {
    const pts = [[2.1, 1.5]];
    for (let i = 0; i < 31; i += 1) {
      const y = 2.1 + i * 0.2;
      pts.push([y, 1.7], [y + 0.1, 1.74], [y + 0.2, 1.7]);
    }
    pts.push([8.3, 1.5]);
    return UP(pts, 'copper');
  };
  const coil = (id, name, note, m, c, stats) => lit(opt(id, name, note, 20, stats, [
    [2.9, 4.4, 5.9, 7.4].map((y) => hoop(1.9, 0.14, 0, y, 0, m, 'xz'))
  ]), c, [0, 5.2, 0], 22, 50);
  const cageEnds = () => [collar(1.9, 2.3, 2.25, 2.62, 'paint'), collar(8.1, 8.5, 2.25, 2.62, 'paint')];

  GS.ARMORY.add({
    id: 'pulse', code: 'EP-08', label: 'Pulse grenade', tab: 'Pulse', cls: 'throw', sort: 80, role: 'Tactical',
    spec: 'Tactical · switches off electronics',
    play: 'A tactical throw. Its pulse switches off cameras, drones and other gadgets nearby for a short time. It hardly hurts people.',
    base: { dmg: 10, area: 70, dur: 30, ctl: 85, rng: 65 },
    slots: ['coil', 'cage', 'pin'],
    strip: ['pin', 'cap', 'cage', 'base'],
    nodes: [
      { id: 'body', name: 'Core', icon: 'can', options: [
        opt('core', 'Core', 'The middle of the grenade, with a copper coil wound around it. The cage and the two caps fit over it.', 300, {}, [
          UP([[1.2, 0], [1.2, 2.5], [1.32, 2.6], [1.78, 2.6], [1.9, 2.48], [1.98, 1.5], [8.42, 1.5], [8.5, 2.1], [8.6, 2.2], [9.1, 2.2], [9.2, 2.1], [9.2, 0]], 'steel'),
          winding()
        ])
      ] },
      { id: 'coil', name: 'Coil light', icon: 'coil', host: 'body', options: [
        coil('cl_cyan', 'Blue-white coil', 'The rings glow while it is charged. Blue-white is the standard charge.', 'glowCyan', 0x22e0ff, {}),
        coil('cl_violet', 'Violet coil', 'A hotter charge. The pulse reaches wider, but it is over sooner.', 'glowViolet', 0xa64dff, { area: 5, dur: -5 }),
        coil('cl_amber', 'Amber coil', 'A slower charge. The pulse is smaller, but things stay switched off for longer.', 'glowAmber', 0xffb020, { area: -5, dur: 7 })
      ] },
      { id: 'cage', name: 'Cage', icon: 'can', host: 'body', out: [[0, 9.6, 0]], needs: ['cap'], options: [
        opt('cg_bars', 'Straight cage', 'Six flat bars around the coil. They keep it safe when the grenade lands.', 110, {}, [
          cageEnds(),
          around(6, (deg) => RB(0.34, 6.0, 0.8, cos(deg) * 2.44, 5.2, sin(deg) * 2.44, 'paint', 0.14, 'yz', [0, -deg, 0]), 30)
        ]),
        opt('cg_twist', 'Twisted cage', 'Eight thin rods set at a slant. More of the pulse gets out between them.', 95, { area: 3, rng: 1 }, [
          cageEnds(),
          around(8, (deg) => CY([cos(deg) * 2.44, 2.2, sin(deg) * 2.44], [cos(deg + 45) * 2.44, 8.2, sin(deg + 45) * 2.44], 0.16, 'paint'))
        ]),
        opt('cg_ring', 'Ring cage', 'Four bars and two hoops, like the guard on a lamp. Heavy, but it takes the hardest landings.', 140, { rng: -3 }, [
          cageEnds(),
          around(4, (deg) => RB(0.34, 6.0, 0.8, cos(deg) * 2.44, 5.2, sin(deg) * 2.44, 'paint', 0.14, 'yz', [0, -deg, 0]), 45),
          hoop(2.44, 0.17, 0, 4.2, 0, 'paint', 'xz'),
          hoop(2.44, 0.17, 0, 6.2, 0, 'paint', 'xz')
        ])
      ] },
      { id: 'cap', name: 'Dial cap', icon: 'cap', host: 'body', at: [0, 9.2, 0], out: [[0, 3.4, 0]], needs: ['pin'], options: [
        opt('dial', 'Dial cap', 'The cap you turn to arm it. It also holds the cage down.', 70, {}, [
          UP([[0, 0], [0, 2.3], [-0.7, 2.3], [-0.7, 2.66], [-0.56, 2.76], [0.5, 2.76], [0.64, 2.64], [0.92, 1.96], [1.1, 1.86], [1.1, 0]], 'black'),
          UP([[-0.4, 2.76], [-0.4, 2.79], [0.3, 2.79], [0.3, 2.76]], 'knurl'),
          UP([[1.1, 0], [1.1, 1.5], [1.2, 1.56], [1.36, 1.56], [1.42, 1.5], [1.42, 0]], 'steel'),
          RB(0.95, 0.08, 0.18, 0.55, 1.46, 0, 'mkOrange', 0.06, 'xz'),
          D('ARM', -0.62, 1.42, 0, 0.26, { side: 't', c: WHT.c, a: WHT.a })
        ])
      ] },
      { id: 'pin', name: 'Safety pin', icon: 'ring', host: 'cap', out: [[0, 0, 4.2]], options: [
        opt('pn_ring', 'Pull ring', 'A pin with a ring through the cap. The cap cannot turn until you pull it out.', 8, {}, [
          lockPin(0.05, 2.92),
          hoop(0.9, 0.07, 0.75, -0.83, 3.16, 'bare'),
          hoop(0.9, 0.07, 0.8, -0.85, 3.3, 'bare')
        ]),
        opt('pn_tab', 'Pull tab', 'A bright rubber tab in place of the ring. Easy to find with a glove on.', 10, {}, [
          lockPin(0.05, 2.92),
          RB(1.2, 2.1, 0.14, 0.75, -1.05, 3.12, 'mkOrange', 0.3),
          D('PULL', 0.75, -1.05, 3.19, 0.3, INK)
        ])
      ] },
      { id: 'base', name: 'Base cap', icon: 'cap', host: 'body', out: [[0, -2.8, 0]], options: [
        opt('base', 'Base cap', 'The bottom cap. It carries the name of the item.', 50, {}, [
          UP([[0, 0], [0, 2.46], [0.14, 2.6], [1.06, 2.6], [1.2, 2.5], [1.2, 0]], 'paint'),
          wrap('EP-08  PULSE', 0.62, 2.6, 0.36, WHT)
        ])
      ] }
    ]
  });

  /* ---------- SF-09 signal flare ---------- */
  const TUBE = [[0, 0], [0, 1.39], [0.08, 1.45], [14.92, 1.45], [15.0, 1.39], [15.0, 0]];
  const flareTube = (id, name, note, w, stats, m, ink) => opt(id, name, note, w, stats, [
    UP(TUBE, m),
    wrap('SIGNAL', 9.0, 1.45, 0.42, ink),
    wrap('FLARE', 8.4, 1.45, 0.42, ink),
    wrap('LOT 0417', 7.72, 1.45, 0.19, ink)
  ]);
  /* the colour marks sit a set distance under the top of the tube */
  const flareColour = (id, name, word, note, m, ink, stats) => opt(id, name, note, 3, stats, [
    coat(-4.3, -2.1, 1.45, m),
    coat(-4.95, -4.7, 1.45, m),
    wrap('SF-09', -2.72, 1.466, 0.52, ink),
    wrap(word, -3.62, 1.466, 0.52, ink)
  ]);
  const ribbedSleeve = () => {
    const pts = [[1.4, 1.45], [1.4, 1.58]];
    for (let i = 0; i < 10; i += 1) {
      const y = 1.5 + i * 0.5;
      pts.push([y, 1.58], [y + 0.08, 1.66], [y + 0.3, 1.66], [y + 0.38, 1.58]);
    }
    pts.push([6.6, 1.58], [6.6, 1.45]);
    return UP(pts, 'rubber');
  };

  GS.ARMORY.add({
    id: 'flare', code: 'SF-09', label: 'Signal flare', tab: 'Flare', cls: 'throw', sort: 90, role: 'Signal',
    spec: 'Signal · a bright light that burns long',
    play: 'A signal item. It burns with a bright coloured light for a long time. Use it to mark a spot, to call your team or to light up a dark room.',
    base: { dmg: 5, area: 40, dur: 95, ctl: 20, rng: 55 },
    slots: ['colour', 'body', 'grip', 'cap', 'feet'],
    strip: ['cap', 'feet'],
    nodes: [
      { id: 'body', name: 'Flare tube', icon: 'can', options: [
        flareTube('fl_card', 'Card tube', 'A waxed card tube, light and cheap. The coloured band shows which colour it burns.', 150, {}, 'paper', INK),
        flareTube('fl_metal', 'Metal tube', 'A painted metal tube. It is heavier, so it flies farther, and rain does not hurt it.', 210, { rng: 5 }, 'paint', WHT)
      ] },
      { id: 'colour', name: 'Flare colour', icon: 'band', host: 'body', at: [0, 15.0, 0], options: [
        flareColour('fc_red', 'Red flare', 'RED', 'A red light. Everyone reads it as a call for help.', 'mkRed', WHT, {}),
        flareColour('fc_green', 'Green flare', 'GREEN', 'A green light. Often used to say that all is well.', 'mkGreen', WHT, {}),
        flareColour('fc_white', 'White flare', 'WHITE', 'A white light. The brightest one, good for lighting up a place, but it is over sooner.', 'mkWhite', INK, { area: 8, dur: -8 }),
        flareColour('fc_orange', 'Orange flare', 'ORANGE', 'An orange light. It shows up best in daylight.', 'mkOrange', INK, {})
      ] },
      { id: 'grip', name: 'Grip sleeve', icon: 'grip', host: 'body', options: [
        opt('gr_rib', 'Ribbed sleeve', 'A rubber sleeve around the lower end. This is the end you hold.', 25, {}, [ribbedSleeve()]),
        opt('gr_cord', 'Cord wrap', 'A tight cord wrap. It does not slip when your hand is wet.', 18, {}, [
          UP([[1.4, 1.45], [1.4, 1.6], [1.5, 1.64], [6.5, 1.64], [6.6, 1.6], [6.6, 1.45]], 'cord')
        ]),
        none('Bare tube', 'No sleeve. A little lighter, so it flies a little farther.')
      ] },
      { id: 'cap', name: 'Top cap', icon: 'cap', host: 'body', at: [0, 15.0, 0], out: [[0, 3.8, 0]], options: [
        opt('cp_pull', 'Pull cap', 'A cap with a cord loop. One pull takes it off, even with gloves on.', 14, {}, [
          UP([[0.5, 0], [0.5, 1.47], [-1.6, 1.47], [-1.6, 1.62], [-1.48, 1.7], [0.6, 1.7], [0.86, 1.46], [0.95, 0.8], [0.95, 0]], 'black'),
          around(16, (deg) => RB(0.1, 1.3, 0.24, cos(deg) * 1.72, -0.75, sin(deg) * 1.72, 'black', 0.07, 'yz', [0, -deg, 0])),
          TB([[-0.45, 0.9, 0], [-0.6, 1.9, 0], [0, 2.55, 0], [0.6, 1.9, 0], [0.45, 0.9, 0]], 0.09, 'cord')
        ]),
        opt('cp_twist', 'Twist cap', 'A knurled metal cap. It keeps the top dry until you need it.', 26, { rng: 1 }, [
          UP([[0.5, 0], [0.5, 1.47], [-1.6, 1.47], [-1.6, 1.6], [-1.5, 1.68], [0.7, 1.68], [0.8, 1.58], [0.8, 0]], 'steel'),
          UP([[-1.3, 1.68], [-1.3, 1.71], [0.4, 1.71], [0.4, 1.68]], 'knurl'),
          UP([[0.8, 0], [0.8, 1.1], [0.86, 1.1], [0.86, 0]], 'knurl')
        ])
      ] },
      { id: 'feet', name: 'Stand', icon: 'bipod', host: 'body', out: [[0, -3.6, 0]], options: [
        opt('ft_wire', 'Wire stand', 'Three wire legs. They hold the flare upright, so the light is seen from far away.', 20, { area: 4, rng: -2 }, [
          collar(0.4, 1.1, 1.45, 1.58, 'steel'),
          around(3, (deg) => [
            CY([cos(deg) * 1.5, 0.75, sin(deg) * 1.5], [cos(deg) * 4.4, -1.4, sin(deg) * 4.4], 0.1, 'bare'),
            S(0.17, cos(deg) * 4.4, -1.4, sin(deg) * 4.4, 'rubber')
          ], 90)
        ]),
        opt('ft_disc', 'Base plate', 'A wide metal foot. It stands on a floor or a car roof and does not tip over.', 45, { area: 4, rng: -5 }, [
          UP([[-0.3, 0], [-0.3, 2.75], [-0.14, 2.9], [0.04, 2.8], [0.6, 1.66], [1.0, 1.6], [1.0, 1.45]], 'steel')
        ]),
        none('No stand', 'It lies where it lands. Nothing to unfold.')
      ] }
    ]
  });

  /* ---------- LS-10 light stick (it lies along +X, the cap on the left) ---------- */
  const STICK = [[-6.8, 0], [-6.8, 0.8], [-6.6, 0.84], [6.9, 0.84], [7.35, 0.66], [7.6, 0.3], [7.62, 0]];
  const stick = (id, name, note, m, c, stats) => lit(opt(id, name, note, 45, stats, [
    L(STICK, 0, 0, 0, m),
    D('LS-10  ·  12 H', 3.6, 0, 0.85, 0.3, INK)
  ]), c, [0.4, 2.2, 0], 26, 52);
  const sleeve = (x0, x1) => L([[x0, 0.84], [x0, 0.93], [x0 + 0.1, 0.98], [x1 - 0.1, 0.98], [x1, 0.93], [x1, 0.84]], 0, 0, 0, 'paint');
  /* a split ring hanging from the eye of the cap, its far side resting on the mat */
  const splitRing = (off) => {
    const R = 0.62;
    const tilt = 44;
    const cx = -8.5 - R * cos(tilt);
    const cy = -R * sin(tilt);
    return TB(k.many(16, (i) => {
      const a = i / 16 * 360;
      return [cx + cos(a) * R * cos(tilt), cy + cos(a) * R * sin(tilt), sin(a) * R + off];
    }), 0.055, 'bare', { closed: true, tension: 0.5 });
  };

  GS.ARMORY.add({
    id: 'glow', code: 'LS-10', label: 'Light stick', cls: 'throw', sort: 100, role: 'Signal', view: [0.4, 1.0],
    spec: 'Signal · a soft light that lasts',
    play: 'A signal item. It gives a soft light for a very long time and makes no noise. Drop it to mark a cleared room or a safe path.',
    base: { dmg: 0, area: 22, dur: 100, ctl: 10, rng: 60 },
    slots: ['body', 'shield', 'cap', 'cord'],
    strip: ['cord', 'shield', 'cap'],
    nodes: [
      { id: 'body', name: 'Light tube', icon: 'light', options: [
        stick('gw_green', 'Green light', 'A soft plastic tube that glows. Green looks the brightest to the eye, so it is the usual pick.', 'glowGreen', 0x3cff6e, {}),
        stick('gw_orange', 'Orange light', 'An orange glow. It is easy to tell apart from lamps and screens.', 'glowOrange', 0xff8a1e, {}),
        stick('gw_blue', 'Blue light', 'A blue glow. It is the easiest one to see under water.', 'glowBlue', 0x2e9bff, {}),
        stick('gw_red', 'Red light', 'A dim red glow. It does not spoil your night sight, and it is hard to see from far away.', 'glowRed', 0xff3322, { area: -6, ctl: 2 }),
        stick('gw_white', 'White light', 'A white glow, bright enough to read by. It does not last as long.', 'glowWhite', 0xfff1dc, { area: 8, dur: -10 })
      ] },
      { id: 'shield', name: 'Light shield', icon: 'wrap', host: 'body', dflt: 'none', out: [[9.5, 0, 0]], options: [
        opt('sh_half', 'Half shield', 'A sleeve over one half of the tube. Only the other half shows, so the light is harder to spot.', 14, { area: -8, ctl: 2 }, [
          L([[0.5, 0.84], [0.5, 0.93], [0.6, 0.98], [6.9, 0.98], [7.38, 0.8], [7.68, 0.4], [7.72, 0]], 0, 0, 0, 'paint')
        ]),
        opt('sh_band', 'Marker bands', 'Three bands that cut the light into stripes. Your team can tell this stick apart from any other.', 12, {}, [
          sleeve(-4.7, -3.1), sleeve(-0.8, 0.8), sleeve(3.1, 4.7)
        ]),
        none('No shield', 'The whole tube glows.')
      ] },
      { id: 'cap', name: 'End cap', icon: 'cap', host: 'body', out: [[-3.6, 0, 0]], options: [
        opt('ec_hook', 'Hook cap', 'A cap with an eye at the end. A cord or a ring goes through it.', 8, {}, [
          L([[-8.0, 0], [-8.0, 0.72], [-7.82, 0.92], [-6.5, 0.92], [-6.4, 0.84]], 0, 0, 0, 'black'),
          P(disc(-8.5, 0, 0.64, 22), 0.4, 'black', { holes: [disc(-8.5, 0, 0.3, 14)], hr: 0, bv: 0.09 })
        ]),
        opt('ec_clip', 'Clip cap', 'A cap with a pocket clip and an eye. The stick hangs on a strap or a pocket edge.', 14, {}, [
          L([[-8.0, 0], [-8.0, 0.72], [-7.82, 0.92], [-6.5, 0.92], [-6.4, 0.84]], 0, 0, 0, 'black'),
          P(disc(-8.5, 0, 0.64, 22), 0.4, 'black', { holes: [disc(-8.5, 0, 0.3, 14)], hr: 0, bv: 0.09 }),
          P(bent([[-7.7, 0.9], [-7.4, 1.16], [-3.4, 1.1], [-2.9, 0.92]], 0.1), 0.7, 'bare', { bv: 0.03 })
        ])
      ] },
      { id: 'cord', name: 'Lanyard', icon: 'cord', host: 'cap', out: [[-2.5, 0, 3]], options: [
        opt('ln_cord', 'Cord lanyard', 'A loop of cord through the eye. Hang the stick on a branch, a door handle or your pack.', 6, {}, [
          TB([[-8.5, 0.0, 0.0], [-9.3, -0.45, 0.35], [-10.6, -0.82, 1.2], [-12.6, -0.82, 2.2], [-14.4, -0.82, 1.3], [-14.7, -0.82, -0.5], [-13.2, -0.82, -1.6], [-10.9, -0.82, -1.1], [-9.3, -0.45, -0.25]], 0.09, 'cord', { closed: true, tension: 0.5 })
        ]),
        opt('ln_ring', 'Split ring', 'A small steel ring through the eye. It clips to a hook on your vest.', 4, {}, [splitRing(0)]),
        none('No lanyard', 'Nothing in the eye. You just drop the stick where you want the light.')
      ] }
    ]
  });
})();
