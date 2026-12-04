/* Gunsmith Bench · pistols: PS-02 service pistol, PS-02C compact pistol, PH-45 classic .45 and the RV-357 revolver.
   The barrel line is y = 0. On the three self-loading pistols x = 0 is the rear face of the slide;
   on the revolver x = 0 is the rear wall of the cylinder window. */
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
  const SP = k.SP;
  const D = k.D;
  const LF = k.LF;
  const many = k.many;
  const opt = k.opt;
  const none = k.none;
  const both = k.both;
  const pin = k.pin;
  const screw = k.screw;
  const RAD = Math.PI / 180;
  const INK = { c: 0x2c3036, a: 0.85 };

  /* a cross-section written as (z, y) in gun coordinates, turned into what X() expects */
  const sec = (pts) => pts.map((q) => (q.length > 2 ? [-q[0], q[1], q[2]] : [-q[0], q[1]]));
  /* a slotted screw head on a side face at z (z < 0 = left side) */
  const slotScrew = (x, y, z, r, lean) => {
    const s = z < 0 ? -1 : 1;
    const q = r || 0.26;
    return [C(q, 0.12, x, y, z + s * 0.04, 'steel', 'z'), B(q * 1.7, q * 0.3, 0.05, x, y, z + s * 0.085, 'slot', [0, 0, lean == null ? 20 : lean])];
  };
  /* a white aiming dot on the back of a sight */
  const dot = (x, y, z, r) => C(r || 0.1, 0.04, x, y, z, 'paper', 'x');
  /* a thin dark line between two points on a side face at z */
  const line = (x0, y0, x1, y1, z, w) => HX((w || 0.045) * 0.71, Math.hypot(x1 - x0, y1 - y0), (x0 + x1) / 2, (y0 + y1) / 2, z, 'slot', 'x', 4, [0, 0, Math.atan2(y1 - y0, x1 - x0) / RAD]);
  /* the part of a line that lies inside a convex outline */
  const clip = (poly, px, py, dx, dy) => {
    let t0 = -1e9;
    let t1 = 1e9;
    let area = 0;
    const n = poly.length;
    for (let i = 0; i < n; i += 1) { const a = poly[i]; const b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i += 1) {
      const a = poly[i];
      const b = poly[(i + 1) % n];
      const ex = b[0] - a[0];
      const ey = b[1] - a[1];
      const c0 = sg * (ex * (py - a[1]) - ey * (px - a[0]));
      const c1 = sg * (ex * dy - ey * dx);
      if (Math.abs(c1) < 1e-9) { if (c0 < 0) return null; continue; }
      const t = -c0 / c1;
      if (c1 > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    }
    return t1 - t0 > 0.15 ? [t0, t1] : null;
  };
  /* rows of cut lines across a panel, kept inside its outline (checkering) */
  const hatch = (poly, angle, pitch, z) => {
    const dx = Math.cos(angle * RAD);
    const dy = Math.sin(angle * RAD);
    let cx = 0;
    let cy = 0;
    poly.forEach((q) => { cx += q[0] / poly.length; cy += q[1] / poly.length; });
    const out = [];
    for (let i = -40; i <= 40; i += 1) {
      const px = cx - dy * i * pitch;
      const py = cy + dx * i * pitch;
      const q = clip(poly, px, py, dx, dy);
      if (q) out.push(line(px + dx * q[0], py + dy * q[0], px + dx * q[1], py + dy * q[1], z));
    }
    return out;
  };

  /* ================= PS-02 and PS-02C: polymer frame, striker fired ================= */
  const RAKE = Math.tan(20 * RAD);
  /* the grip leans back 20 degrees: front strap and backstrap at height y */
  const fx = (y) => 6.4 + RAKE * (y + 5.85);
  const bx = (y) => 2.2 + 0.37 * (y + 2.9);
  /* slide cross-section, the same with the ejection port cut out of its top right corner, and the railed dust cover */
  const SLW = [[-1.275, -1.3, 0.13], [1.275, -1.3, 0.13], [1.275, -0.05], [1.275, 0.5, 0.15], [1.0, 1.0, 0.18], [-0.42, 1.0], [-1.0, 1.0, 0.18], [-1.275, 0.5, 0.15]];
  const SLP = [[-1.271, -1.296, 0.13], [1.271, -1.296, 0.13], [1.271, -0.05], [-0.42, -0.05], [-0.42, 0.996], [-0.996, 0.996, 0.18], [-1.271, 0.498, 0.15]];
  const RAILW = [[-1.4, -1.3], [1.4, -1.3], [1.4, -1.95], [1.18, -2.02], [1.18, -2.2], [1.36, -2.27], [1.36, -2.47], [1.28, -2.55], [-1.28, -2.55], [-1.36, -2.47], [-1.36, -2.27], [-1.18, -2.2], [-1.18, -2.02], [-1.4, -1.95]];

  const sFrame = (p) => {
    const S = p.len;
    const yb = p.yb;
    const mid = (yb - 5.9) / 2;
    return opt('fr', 'Frame', 'The body you hold. It has the grip and the trigger, and the slide rides on top of it.', p.frameW, null, [
      /* the block the slide rides on, with the beavertail at the back */
      P([[-0.35, -1.3, 0.2], [12.3, -1.3], [12.3, -2.55, 0.16], [3.2, -2.55], [2.3, -3.05, 0.5], [0.9, -2.3, 1.0], [-0.35, -2.05, 0.25]], 2.8, 'poly', { bv: 0.12 }),
      /* dust cover with the accessory rail and its cross slot */
      X(sec(RAILW), 12.0, S - 0.3, 'poly'),
      RB(0.5, 0.36, 2.76, S - 2.3, -2.4, 0, 'slot', 0.08),
      /* grip: smooth above, textured below */
      LF([[-5.9, bx(-5.9), fx(-5.9), 1.46, 3.6], [-4.7, bx(-4.7), fx(-4.7), 1.43, 3.6], [-3.6, bx(-3.6) + 0.05, fx(-3.6), 1.4, 3.8], [-2.9, 2.32, fx(-2.9), 1.38, 4], [-2.3, 2.6, fx(-2.3), 1.36, 4]], 'poly', { axis: 'y', cap: 0 }),
      LF([[yb, bx(yb) - 0.08, fx(yb) + 0.1, 1.45, 4.2], [yb + 0.9, bx(yb + 0.9) - 0.02, fx(yb + 0.9) + 0.03, 1.5, 3.8], [mid, bx(mid) - 0.12, fx(mid), 1.52, 3.6], [-6.6, bx(-6.6) - 0.05, fx(-6.6), 1.49, 3.6], [-5.9, bx(-5.9), fx(-5.9), 1.46, 3.6]], 'grip', { axis: 'y', cap: [0.3, 0] }),
      RB(3.5, 0.05, 2.3, fx(yb) - 2.1, yb, 0, 'slot', 0.3, 'xz'),
      /* trigger guard, trigger and the safety blade in its middle */
      P([[7.2, -2.3], [11.95, -2.3], [12.0, -5.3, 0.3], [11.6, -5.62, 0.3], [6.3, -5.62], [6.7, -4.6]], 1.5, 'poly', { bv: 0.2, bs: 4, holes: [[[7.5, -2.56], [11.42, -2.56], [11.42, -5.14], [6.6, -5.14]]], hr: 0.45 }),
      many(4, (i) => B(0.05, 0.06, 0.9, 12.0, -3.3 - i * 0.4, 0, 'slot')),
      k.trig(9.25, -2.55, 2.3, 'poly'),
      P([[9.67, -2.85], [9.44, -3.55, 0.3], [9.6, -4.6, 0.08], [9.46, -4.68, 0.08], [9.26, -3.55, 0.3], [9.45, -2.85]], 0.16, 'steel', { bv: 0.04 }),
      /* slide stop levers, takedown tabs, pins */
      both((s) => [RB(2.4, 0.34, 0.1, 4.9, -1.75, s * 1.44, 'steel', 0.12), RB(0.8, 0.5, 0.2, 3.95, -1.7, s * 1.47, 'steel', 0.18), k.grooves(3.7, 3, 0.25, -1.7, 0.36, s * 1.57, 0, 0.08)]),
      both((s) => [RB(0.8, 0.34, 0.12, 10.55, -2.0, s * 1.42, 'steel', 0.1), k.grooves(10.4, 2, 0.3, -2.0, 0.24, s * 1.48, 0, 0.08)]),
      pin(9.55, -2.25, 2.8, 0.17), pin(9.1, -1.72, 2.8, 0.13), pin(2.95, -3.35, 2.76, 0.15),
      /* magazine button (left) and the end of its catch (right) */
      RB(0.85, 0.85, 0.3, 6.0, -4.75, -1.3, 'poly', 0.2),
      k.grooves(5.72, 3, 0.28, -4.75, 0.6, -1.45, 0, 0.1),
      C(0.28, 0.1, 6.0, -4.75, 1.3, 'poly', 'z'),
      D(p.serial, (12.0 + S) / 2, -1.63, 1.4, 0.2),
      D('STEELWRIGHT', (12.0 + S) / 2, -1.63, -1.4, 0.18, { side: 'l' })
    ]);
  };

  const sSlide = (p) => {
    const S = p.len;
    const xb = S - p.barrel;
    const pe = xb + 3.3;
    return opt('sl', 'Slide', 'The top part that slides back and forward with every shot. It throws out the empty case and loads the next round.', p.slideW, null, [
      X(sec(SLW), 0, xb, 'steel'),
      X(sec(SLW), pe, S, 'steel'),
      X(sec(SLP), xb - 0.3, pe + 0.3, 'steel'),
      /* the dark inside of the ejection port, seen when the barrel is out */
      RB(3.3, 0.04, 1.4, xb + 1.65, -0.03, 0.29, 'slot', 0.05, 'xz'),
      RB(3.3, 1.0, 0.04, xb + 1.65, 0.47, -0.4, 'slot', 0.05),
      /* muzzle hole, guide rod hole and the cover plate at the back */
      C(0.8, 0.04, S, 0, 0, 'slot'),
      C(0.36, 0.04, S, -0.9, 0, 'slot'),
      RB(0.05, 1.9, 1.8, 0, -0.15, 0, 'poly', 0.2, 'yz'),
      /* extractor */
      RB(2.3, 0.38, 0.03, xb - 1.2, 0.2, 1.28, 'slot', 0.1),
      RB(2.2, 0.26, 0.06, xb - 1.2, 0.2, 1.285, 'steel', 0.08),
      both((s) => k.grooves(0.9, 7, 0.42, -0.3, 1.45, s * 1.275, -12, 0.2)),
      p.frontSerr ? both((s) => k.grooves(S - 3.3, 5, 0.42, -0.3, 1.45, s * 1.275, -12, 0.2)) : null,
      /* rear sight with a real notch between its two ears, and the front post */
      RB(1.15, 0.24, 2.1, 0.95, 1.1, 0, 'black', 0.08),
      both((s) => RB(1.0, 0.36, 0.8, 0.92, 1.37, s * 0.6, 'black', 0.08)),
      both((s) => dot(0.41, 1.37, s * 0.6)),
      P([[S - 1.25, 0.98], [S - 0.45, 0.98], [S - 0.5, 1.5, 0.05], [S - 1.1, 1.5, 0.05]], 0.36, 'black', { bv: 0.04 }),
      dot(S - 1.165, 1.28, 0),
      D(p.code, p.markX, 0.05, 1.275, p.markH),
      D('9x19', p.markX, -0.62, 1.275, 0.24),
      D('STEELWRIGHT', 8.2, -0.25, -1.275, 0.3, { side: 'l' }),
      D(p.code, 12.4, -0.25, -1.275, 0.4, { side: 'l' })
    ]);
  };

  const sBarrel = (p, id, name, note, ext, w, stats) => {
    const S = p.len;
    const xb = S - p.barrel;
    const xe = S + 0.15;
    const xm = xe + ext;
    return opt(id, name, note, w, stats, [
      L(ext ? [[xb, 0], [xb, 0.7], [xe, 0.7], [xe, 0.6], [xm, 0.6], [xm, 0.45], [xm - 1.0, 0.45]] : [[xb, 0], [xb, 0.7], [xm, 0.7], [xm, 0.45], [xm - 1.0, 0.45]], 0, 0, 0, 'bare'),
      ext ? L([[xe + 0.12, 0.6], [xe + 0.12, 0.615], [xm - 0.1, 0.615], [xm - 0.1, 0.6]], 0, 0, 0, 'knurl') : null,
      C(0.43, 0.04, xm - 0.9, 0, 0, 'slot'),
      /* chamber block (it shows through the ejection port) and the lug under it */
      RB(3.24, 1.535, 2.1, xb + 1.64, 0.2175, 0, 'bare', 0.12, 'yz'),
      P([[xb + 0.7, -0.5], [xb + 3.2, -0.5], [xb + 3.2, -1.05], [xb + 2.7, -1.5, 0.15], [xb + 1.3, -1.5, 0.15], [xb + 0.7, -1.0]], 1.3, 'bare', { bv: 0.08 }),
      D('9x19', xb + 1.6, 0.99, 0.3, 0.26, Object.assign({ side: 't' }, INK)),
      D('GB 9x19', xb + 1.65, 0.42, 1.05, 0.24, INK)
    ], { muzzle: [xe, 0, 0] });
  };

  const sSpring = (p) => {
    const S = p.len;
    const x0 = S - p.barrel + 2.6;
    return opt('rs', 'Recoil spring', 'A spring on a rod. It soaks up the kick and pushes the slide forward again after each shot.', 30, null, [
      C(0.17, S - 0.15 - x0, (S - 0.15 + x0) / 2, -0.9, 0, 'bare'),
      C(0.36, 0.22, x0 + 0.05, -0.9, 0, 'bare'),
      C(0.3, 0.3, S - 0.11, -0.9, 0, 'bare'),
      SP(x0 + 0.25, S - 0.35, 0.3, 0.05, -0.9, 0, 'steel')
    ]);
  };

  const sMag = (p, m) => {
    const yb = p.yb;
    const ext = m.ext;
    const y1 = yb + 0.05 - ext;
    const yp = yb - ext;
    const body = (y, hw) => [y, fx(y) - 3.75, fx(y) - 0.45, hw, 5];
    const nHoles = Math.floor((-4.5 - (y1 + 1.0)) / 1.4) + 1;
    const ribY = (-4.2 + y1 + 0.6) / 2;
    return opt(m.id, m.name, m.note, m.w, m.stats, [
      LF([body(y1, 1.1), body(-3.7, 1.1), body(-2.8, 0.8), body(-1.5, 0.78)], 'stamped', { axis: 'y', cap: [0.05, 0.1] }),
      both((s) => RB(0.45, (-4.8 - y1) / Math.cos(20 * RAD), 0.05, fx(ribY) - 2.1, ribY, s * 1.1, 'stamped', 0.2, 'xy', [0, 0, -20])),
      both((s) => RB(2.3, 0.5, 0.07, fx(-1.3) - 2.2, -1.3, s * 0.62, 'stamped', 0.1)),
      k.round('pistol', fx(-1.4) - 3.6, -1.38, 0, [0, 0, 5]),
      many(nHoles, (i) => C(0.1, 0.06, fx(-4.5 - i * 1.4) - 3.76, -4.5 - i * 1.4, 0, 'slot', 'x')),
      ext > 0 ? LF([[yp, fx(yp) - 4.0, fx(yp) + 0.1, 1.42, 4.5], [yb - 0.03, fx(yb) - 4.0, fx(yb) + 0.1, 1.42, 4.5]], 'poly', { axis: 'y', cap: [0.1, 0.12] }) : null,
      RB(m.rest ? 4.85 : 4.1, 0.75, 2.84, fx(yp) - (m.rest ? 1.575 : 1.95), yp - 0.375, 0, 'poly', 0.25),
      D('9x19  ' + m.count, fx(yp) - 1.95, yp - 0.38, 1.42, 0.22)
    ]);
  };

  const pComp = () => opt('pz_comp', 'Compensator', 'A small block on the muzzle. It vents gas upward so the front does not flip up, and you get back on target faster.', 60, { ctl: 8, mob: -2 }, [
    X(sec(SLW), 0.05, 3.2, 'steel'),
    [1.0, 2.15].map((x) => RB(0.75, 0.06, 1.3, x, 1.0, 0, 'slot', 0.2, 'xz')),
    both((s) => RB(1.7, 0.45, 0.06, 1.6, 0.05, s * 1.275, 'slot', 0.2)),
    both((s) => screw(2.7, -0.85, s * 1.275, 0.16)),
    C(0.5, 0.04, 3.2, 0, 0, 'slot')
  ]);

  /* light and laser that clamp under the dust cover (origin = the underside of the frame) */
  const pLight = (id, name, note, len, w) => opt(id, name, note, w, { mob: -1 }, [
    RB(len - 0.3, 0.6, 3.0, -0.1, 0, 0, 'black', 0.15, 'yz'),
    RB(len, 1.6, 2.5, 0, -1.05, 0, 'black', 0.5, 'yz'),
    L([[len / 2 - 0.3, 0], [len / 2 - 0.3, 0.95], [len / 2 + 0.1, 1.15], [len / 2 + 1.0, 1.15], [len / 2 + 1.12, 1.05], [len / 2 + 1.12, 0.92], [len / 2 + 0.9, 0.9], [len / 2 + 0.9, 0]], 0, -1.15, 0, 'black'),
    L([[len / 2 + 0.25, 1.15], [len / 2 + 0.25, 1.17], [len / 2 + 0.85, 1.17], [len / 2 + 0.85, 1.15]], 0, -1.15, 0, 'knurl'),
    C(0.88, 0.06, len / 2 + 0.93, -1.15, 0, 'lamp'),
    both((s) => RB(0.4, 1.2, 0.55, -len / 2 - 0.12, -0.95, s * 0.85, 'rubber', 0.15)),
    screw(0.2, 0, 1.5, 0.22),
    D('GB-L500', 0, -1.0, 1.25, 0.22)
  ]);
  const pLaser = (len) => opt('pl_laser', 'Laser', 'Shines a red dot on the target to help you aim.', 60, { acc: 4 }, [
    RB(len - 0.3, 0.6, 3.0, -0.1, 0, 0, 'black', 0.15, 'yz'),
    RB(len, 1.2, 2.3, 0, -0.85, 0, 'black', 0.35, 'yz'),
    C(0.42, 0.2, len / 2, -0.9, 0, 'steel'),
    C(0.28, 0.24, len / 2, -0.9, 0, 'laser'),
    C(0.045, 38, len / 2 + 19.1, -0.9, 0, 'beam'),
    both((s) => RB(0.7, 0.5, 0.14, -0.4, -0.9, s * 1.16, 'rubber', 0.12)),
    screw(0.3, 0, 1.5, 0.18)
  ]);

  const striker = (p) => GS.ARMORY.add({
    id: p.id, code: p.code, label: p.label, cls: 'pistol', sort: p.sort, spec: p.spec, base: p.base,
    slots: ['optic', 'muzzle', 'barrel', 'rail', 'mag'],
    strip: ['mag', 'optic', 'rail', 'muzzle', 'slide', 'spring', 'barrel'],
    nodes: [
      { id: 'frame', name: 'Frame', options: [sFrame(p)] },
      { id: 'slide', name: 'Slide', host: 'frame', out: [[6, 0, 0], [9, 10, 0]], needs: ['mag'], options: [sSlide(p)] },
      { id: 'barrel', name: 'Barrel', host: 'slide', out: [[0, -5.5, 0]], needs: ['slide', 'spring'], dflt: 'pb_std', options: [
        sBarrel(p, 'pb_std', 'Standard barrel', 'The tube the bullet travels down. This one ends level with the front of the slide.', 0, p.barrelW, null),
        sBarrel(p, 'pb_thr', 'Threaded barrel', 'A slightly longer tube with a screw thread on the end, made for fitting things to the muzzle. It gives a little more reach.', 1.5, p.barrelW + 25, { rng: 4, acc: 2, mob: -2 })
      ] },
      { id: 'spring', name: 'Recoil spring', host: 'slide', out: [[0, -8.5, 0]], needs: ['slide'], options: [sSpring(p)] },
      { id: 'mag', name: 'Magazine', host: 'frame', out: [[-4.8, -13.2, 0]], dflt: p.mags[0].id, options: p.mags.map((m) => sMag(p, m)) },
      { id: 'optic', name: 'Optic', host: 'slide', at: [4.2, 1.0, 0], out: [[0, 7, 0]], dflt: 'none', options: [
        none('No optic', 'No extra sight. You aim with the two small metal sights on the slide.'),
        k.opMicro()
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[8, 0, 0]], dflt: 'none', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'),
        pComp(),
        k.mzSupp(13.5, 1.5, 'GB QD-9')
      ] },
      { id: 'rail', name: 'Rail', host: 'frame', at: [p.railAt, -2.55, 0], out: [[0, -7, 0]], dflt: p.railDflt, options: [
        none('Nothing fitted', 'The rail under the front of the frame is left empty.'),
        pLight('pl_light', p.lightName, p.lightNote, p.lightLen, p.lightW),
        pLaser(p.lightLen - 0.2)
      ] }
    ]
  });

  striker({
    id: 'pistol', code: 'PS-02', label: 'Service pistol', sort: 10,
    spec: '9 mm · striker fired · 17 rounds',
    base: { dmg: 34, rng: 24, acc: 48, ctl: 60, mob: 90 },
    len: 18.6, barrel: 11.4, yb: -11.6, frameW: 240, slideW: 360, barrelW: 110, frontSerr: true,
    railAt: 14.6, railDflt: 'pl_light', lightLen: 3.2, lightW: 110,
    lightName: 'Weapon light', lightNote: 'A small torch under the barrel. Helps you see in the dark.',
    markX: 12.9, markH: 0.55, serial: 'GB 417 PS2',
    mags: [
      { id: 'pm_17', name: '17-round magazine', note: 'Holds the rounds inside the grip. A spring pushes them up one at a time.', count: 17, ext: 0, w: 90, stats: null },
      { id: 'pm_24', name: '24-round magazine', note: 'A longer magazine that holds more rounds. It sticks out below the grip.', count: 24, ext: 3.0, w: 125, stats: { mob: -3 } }
    ]
  });
  striker({
    id: 'pocket', code: 'PS-02C', label: 'Compact pistol', sort: 20,
    spec: '9 mm · striker fired · 12 rounds',
    base: { dmg: 31, rng: 20, acc: 44, ctl: 52, mob: 96 },
    len: 16.0, barrel: 9.0, yb: -8.85, frameW: 200, slideW: 300, barrelW: 90, frontSerr: false,
    railAt: 13.8, railDflt: 'none', lightLen: 2.2, lightW: 70,
    lightName: 'Small weapon light', lightNote: 'A very short torch that fits under this small pistol. Helps you see in the dark.',
    markX: 12.6, markH: 0.5, serial: 'GB 902 P2C',
    mags: [
      { id: 'pm_12', name: '12-round magazine', note: 'A short magazine that ends level with the grip, so the pistol stays small and light.', count: 12, ext: 0, w: 70, stats: null },
      { id: 'pm_15', name: '15-round magazine', note: 'A longer magazine with a rest for your little finger. More rounds and a steadier hold, but a bigger pistol.', count: 15, ext: 1.9, w: 95, stats: { ctl: 4, mob: -3 }, rest: true }
    ]
  });

  /* ================= PH-45: steel frame, hammer fired ================= */
  const R45 = Math.tan(17.5 * RAD);
  /* the grip leans back 17.5 degrees: front of the magazine, front strap and backstrap at height y */
  const mf = (y) => 6.7 + R45 * (y + 1.3);
  const fs = (y) => mf(y) + 0.4;
  const bs = (y) => mf(y) - 4.95;
  const BUTT = -3.8;
  const PB = 6.85;
  const PE = 10.1;
  /* slide cross-section with its rounded top, the same with the ejection port cut out, and the spring tunnel under the front */
  const S45W = [[-1.15, -1.2, 0.13], [1.15, -1.2, 0.13], [1.15, 0], [1.15, 0.4, 0.25], [0.86, 0.86, 0.35], [0.34, 1.05, 0.3], [0.1, 1.05], [-0.1, 1.05], [-0.34, 1.05, 0.3], [-0.86, 0.86, 0.35], [-1.15, 0.4, 0.25]];
  const S45P = [[-1.146, -1.196, 0.13], [1.146, -1.196, 0.13], [1.146, 0], [-0.1, 0], [-0.1, 1.046], [-0.34, 1.046, 0.3], [-0.858, 0.857, 0.35], [-1.146, 0.4, 0.25]];
  const TUN = [[-0.93, -0.9], [0.93, -0.9], [0.93, -1.5, 0.3], [0.6, -2.0, 0.4], [0.2, -2.14, 0.3], [-0.2, -2.14, 0.3], [-0.6, -2.0, 0.4], [-0.93, -1.5, 0.3]];
  /* a fatter pistol round for the .45 */
  const round45 = (x, y, z, rot) => k.round('pistol', x, y, z, rot).map((s) => Object.assign({}, s, { pts: s.pts.map((q) => [q[0] * 1.09, q[1] * 1.2]) }));
  /* grip screws sit on the middle line of the panel */
  const gsx = (y) => mf(y) - 2.125;

  const cFrame = () => opt('fr', 'Frame', 'The steel body you hold. It carries the trigger, the hammer and the safeties, and the slide rides on rails along its top.', 370, null, [
    P([[0.05, -0.9], [15.4, -0.9], [15.4, -1.95, 0.3], [14.95, -2.4, 0.3], [12.6, -2.4], [11.95, -2.55, 0.5], [11.95, -3.9, 0.9], [10.75, -5.4, 1.3], [7.0, -5.4, 0.5], [6.05, -4.8, 0.35], [fs(-12.1), -12.1, 0.3], [bs(-11.75) - 0.06, -11.75, 0.3], [bs(-6.5), -6.5], [0.7, -6.35], [1.5, -3.9, 0.5], [1.25, -2.7, 0.5], [0.3, -2.1, 0.3], [0.05, -1.9]], 1.9, 'blued', { bv: 0.18, bs: 4, holes: [[[7.35, -2.45], [11.4, -2.45], [11.4, -3.85], [10.45, -4.95], [7.1, -4.95]]], hr: 0.5 }),
    RB(3.7, 0.05, 1.5, mf(-12.0) - 1.75, -11.97, 0, 'slot', 0.2, 'xz', [0, 0, BUTT]),
    /* grip safety with its tang, and the ribbed housing below it */
    P([[0.3, -1.75], [-1.85, -1.9, 0.2], [-1.85, -2.3, 0.2], [-0.4, -2.75, 0.6], [0.5, -3.6, 0.9], [0.0, -6.5, 0.2], [0.8, -6.45, 0.2], [1.4, -3.6, 0.4], [0.9, -2.4, 0.3]], 1.5, 'blued', { bv: 0.14 }),
    P([[bs(-6.5) - 0.03, -6.5], [bs(-6.5) + 0.4, -6.5], [bs(-11.7) + 0.4, -11.7], [bs(-11.7) - 0.03, -11.7]], 1.5, 'knurl', { bv: 0.08 }),
    /* hammer, resting forward on the slide, with its ribbed spur */
    P([[0.0, -1.7], [0.0, 0.35], [-0.25, 0.75, 0.2], [-1.45, 1.0, 0.12], [-1.6, 0.72, 0.12], [-0.7, 0.3, 0.35], [-0.85, -1.7]], 0.7, 'steel', { bv: 0.08 }),
    RB(1.15, 0.14, 0.95, -0.87, 0.9, 0, 'steel', 0.05, 'xy', [0, 0, -11.8]),
    many(5, (i) => B(0.06, 0.05, 0.85, -0.47 - i * 0.2, 0.9 + i * 0.042, 0, 'slot', [0, 0, -11.8])),
    /* straight sliding trigger */
    P([[8.15, -2.2], [8.95, -2.2], [9.02, -3.0, 0.3], [8.9, -4.35, 0.2], [8.3, -4.45, 0.2], [8.25, -3.0, 0.3]], 0.6, 'steel', { bv: 0.1 }),
    /* thumb safety (left), with the end of its shaft on the right */
    P([[0.3, -1.45], [2.9, -1.4, 0.15], [2.9, -1.75, 0.15], [1.3, -2.25, 0.3], [0.4, -2.25, 0.3]], 0.2, 'steel', { z: -1.05, bv: 0.05 }),
    RB(1.3, 0.26, 0.5, 2.25, -1.42, -1.3, 'steel', 0.1),
    many(4, (i) => B(0.07, 0.04, 0.42, 1.85 + i * 0.27, -1.28, -1.3, 'slot')),
    C(0.26, 0.08, 0.75, -1.85, -1.17, 'steel', 'z'),
    C(0.18, 0.06, 0.75, -1.85, 0.96, 'steel', 'z'),
    /* plunger tube and magazine button (left), the lock of the magazine catch (right) */
    RB(2.5, 0.26, 0.2, 4.6, -1.52, -1.03, 'steel', 0.1),
    C(0.34, 0.3, 6.75, -3.95, -1.02, 'knurl', 'z'),
    slotScrew(6.75, -3.95, 0.95, 0.24, 70),
    pin(0.95, -2.35, 1.9, 0.17), pin(1.9, -3.25, 1.9, 0.13), pin(bs(-11.2) + 0.45, -11.2, 1.9, 0.14),
    /* threaded bushes for the grip screws */
    both((s) => [C(0.3, 0.1, gsx(-4.2), -4.2, s * 0.99, 'steel', 'z'), C(0.3, 0.1, gsx(-10.4), -10.4, s * 0.99, 'steel', 'z')]),
    D('GB 045 119', 13.3, -1.75, 0.95, 0.2),
    D('STEELWRIGHT', 13.0, -1.75, -0.95, 0.18, { side: 'l' })
  ]);

  const cSlide = () => opt('sl', 'Slide', 'The heavy steel top that slides back and forward with every shot. It throws out the empty case and loads the next round.', 400, null, [
    X(sec(S45W), 0, PB, 'blued'),
    X(sec(S45W), PE, 19.2, 'blued'),
    X(sec(S45P), PB - 0.3, PE + 0.3, 'blued'),
    X(TUN, 12.5, 19.2, 'blued'),
    /* the dark inside of the ejection port */
    RB(3.2, 0.04, 0.9, PB + 1.62, 0.02, 0.37, 'slot', 0.05, 'xz'),
    RB(3.2, 1.0, 0.04, PB + 1.62, 0.52, -0.08, 'slot', 0.05),
    /* holes for the barrel and the spring plug at the front; firing pin stop, firing pin and extractor at the back */
    C(0.95, 0.04, 19.2, 0, 0, 'slot'),
    C(0.6, 0.04, 19.2, -1.35, 0, 'slot'),
    RB(0.05, 1.25, 1.0, 0, -0.15, 0, 'steel', 0.1, 'yz'),
    C(0.1, 0.05, -0.02, 0, 0, 'bare'),
    C(0.2, 0.05, -0.005, 0.1, 0.72, 'steel'),
    both((s) => k.grooves(0.75, 9, 0.38, -0.3, 1.25, s * 1.15, 0, 0.17)),
    /* the two notches for the slide stop on the left */
    RB(0.5, 0.3, 0.06, 9.75, -1.06, -1.15, 'slot', 0.14),
    RB(0.45, 0.26, 0.06, 7.6, -1.08, -1.15, 'slot', 0.12),
    /* low rear sight with a real notch, and the front blade */
    RB(1.1, 0.4, 1.5, 1.2, 1.05, 0, 'black', 0.1, 'yz'),
    both((s) => RB(1.0, 0.3, 0.55, 1.18, 1.38, s * 0.47, 'black', 0.06)),
    both((s) => dot(0.67, 1.38, s * 0.47, 0.08)),
    P([[17.5, 1.0], [18.75, 1.0], [18.75, 1.5, 0.06], [18.3, 1.5, 0.06]], 0.3, 'black', { bv: 0.04 }),
    D('PH-45', 14.2, 0.0, 1.15, 0.5),
    D('CAL .45', 14.2, -0.55, 1.15, 0.22),
    D('STEELWRIGHT', 12.3, -0.25, -1.15, 0.3, { side: 'l' })
  ]);

  const cBarrel = (id, name, note, ext, w, stats) => {
    const xe = 19.5;
    const xm = xe + ext;
    return opt(id, name, note, w, stats, [
      L(ext ? [[6.8, 0], [6.8, 0.875], [9.35, 0.875], [9.5, 0.74], [19.0, 0.74], [19.2, 0.75], [xe, 0.75], [xe, 0.66], [xm, 0.66], [xm, 0.57], [xm - 1.0, 0.57]] : [[6.8, 0], [6.8, 0.875], [9.35, 0.875], [9.5, 0.74], [19.0, 0.74], [19.2, 0.75], [xm, 0.75], [xm, 0.57], [xm - 1.0, 0.57]], 0, 0, 0, 'bare'),
      ext ? L([[xe + 0.12, 0.66], [xe + 0.12, 0.675], [xm - 0.1, 0.675], [xm - 0.1, 0.66]], 0, 0, 0, 'knurl') : null,
      C(0.55, 0.04, xm - 0.9, 0, 0, 'slot'),
      /* locking ribs on top and the link lug underneath */
      [9.75, 10.45].map((x) => RB(0.4, 0.3, 1.1, x, 0.72, 0, 'bare', 0.1, 'yz')),
      P([[7.3, -0.7], [9.2, -0.7], [9.2, -1.3], [8.7, -1.75, 0.15], [7.9, -1.75, 0.15], [7.3, -1.3]], 0.8, 'bare', { bv: 0.08 }),
      pin(8.3, -1.5, 0.8, 0.12),
      D('.45', 8.0, 0.86, 0.2, 0.24, Object.assign({ side: 't' }, INK))
    ], { muzzle: [xe, 0, 0] });
  };

  const cBushing = () => opt('bu', 'Barrel bushing', 'A collar at the front of the slide. It holds the end of the barrel steady and keeps the spring plug in place.', 25, null, [
    L([[19.2, 0.76], [19.2, 1.0], [19.4, 1.0], [19.46, 0.94], [19.46, 0.76], [19.2, 0.76]], 0, 0, 0, 'blued'),
    RB(0.24, 0.8, 1.5, 19.33, -0.95, 0, 'blued', 0.3, 'yz')
  ]);

  const cSpring = () => opt('rs', 'Recoil spring', 'A strong spring with a short rod and a plug. It soaks up the kick and pushes the slide forward again after each shot.', 45, null, [
    C(0.5, 1.6, 18.62, -1.35, 0, 'steel'),
    C(0.42, 0.04, 19.44, -1.35, 0, 'knurl'),
    SP(13.0, 17.85, 0.42, 0.06, -1.35, 0, 'steel'),
    C(0.2, 3.0, 14.2, -1.35, 0, 'bare'),
    C(0.55, 0.3, 12.75, -1.35, 0, 'bare')
  ]);

  const cStop = () => opt('ss', 'Slide stop', 'A lever with a pin that goes right through the frame. It locks the slide open when the magazine is empty, and pulling it out lets the slide come off.', 30, null, [
    C(0.2, 2.15, 9.75, -1.55, -0.03, 'steel', 'z'),
    RB(3.1, 0.42, 0.2, 8.45, -1.47, -1.05, 'steel', 0.15),
    RB(0.9, 0.5, 0.4, 7.3, -1.42, -1.2, 'steel', 0.15),
    k.grooves(7.02, 3, 0.28, -1.42, 0.36, -1.4, 0, 0.09)
  ]);

  /* grip panels: one on each side, held by two screws */
  const cGrips = (id, name, note, m, w, stats) => {
    const outline = [[2.3, -2.9, 0.5], [6.15, -2.9, 0.45], [3.36, -11.85, 0.3], [-0.82, -11.55, 0.3], [1.75, -3.6, 0.4]];
    const inner = [[2.55, -3.25], [5.65, -3.25], [3.1, -11.45], [-0.4, -11.2], [1.95, -3.9]];
    return opt(id, name, note, w, stats, [
      both((s) => [
        P(outline, 0.62, m, { z: s * 1.26, bv: 0.2, bs: 4 }),
        m === 'wood' ? [hatch(inner, 42.5, 0.32, s * 1.572), hatch(inner, 102.5, 0.32, s * 1.572)] : many(8, (i) => line(gsx(-5.4 - i * 0.6) - 1.5, -5.3 - i * 0.6, gsx(-5.4 - i * 0.6) + 1.5, -5.5 - i * 0.6, s * 1.572, 0.07)),
        C(0.42, 0.06, gsx(-4.2), -4.2, s * 1.57, 'bare', 'z'),
        C(0.42, 0.06, gsx(-10.4), -10.4, s * 1.57, 'bare', 'z'),
        slotScrew(gsx(-4.2), -4.2, s * 1.58, 0.26, s > 0 ? 35 : -20),
        slotScrew(gsx(-10.4), -10.4, s * 1.58, 0.26, s > 0 ? -15 : 50)
      ])
    ]);
  };

  const cMag = (id, name, note, count, ext, w, stats) => {
    const y1 = -12.0 - ext;
    const cx = mf(y1) - 1.63;
    return opt(id, name, note, w, stats, [
      LF([[y1, mf(y1) - 3.5, mf(y1) - 0.02, 0.68, 5], [-1.5, mf(-1.5) - 3.5, mf(-1.5) - 0.02, 0.68, 5]], 'bare', { axis: 'y', cap: [0.05, 0.08] }),
      both((s) => RB(2.4, 0.45, 0.07, mf(-1.3) - 1.9, -1.3, s * 0.55, 'bare', 0.1)),
      round45(mf(-1.3) - 3.4, -1.12, 0, [0, 0, 4]),
      both((s) => many(6, (i) => C(0.12, 0.05, mf(-4.0 - i * 1.3) - 1.0, -4.0 - i * 1.3, s * 0.68, 'slot', 'z'))),
      ext > 0
        ? RB(4.3, 0.9, 1.9, cx, y1 - 0.3, 0, 'poly', 0.3)
        : RB(4.1, 0.22, 1.5, cx, -12.1, 0, 'bare', 0.08, 'xy', [0, 0, BUTT]),
      D('.45  ' + count, mf(-9.0) - 1.9, -9.0, 0.685, 0.26, INK)
    ]);
  };

  const cComp = () => opt('pz_comp', 'Compensator', 'A block on the muzzle that vents gas upward so the front does not flip up. Helps you get back on target faster.', 85, { ctl: 9, mob: -3 }, [
    X(sec(S45W), 0.02, 3.2, 'blued'),
    X(TUN, 0.02, 3.2, 'blued'),
    [1.0, 2.15].map((x) => RB(0.75, 0.06, 0.62, x, 1.05, 0, 'slot', 0.2, 'xz')),
    both((s) => RB(1.7, 0.45, 0.06, 1.6, -0.1, s * 1.15, 'slot', 0.2)),
    C(0.62, 0.04, 3.2, 0, 0, 'slot')
  ]);

  GS.ARMORY.add({
    id: 'classic', code: 'PH-45', label: 'Classic .45', cls: 'pistol', sort: 30,
    spec: '.45 · single action · 7 rounds',
    base: { dmg: 46, rng: 26, acc: 52, ctl: 48, mob: 84 },
    slots: ['muzzle', 'barrel', 'grips', 'mag'],
    strip: ['mag', 'muzzle', 'grips', 'spring', 'stop', 'slide', 'bushing', 'barrel'],
    nodes: [
      { id: 'frame', name: 'Frame', options: [cFrame()] },
      { id: 'slide', name: 'Slide', host: 'frame', out: [[6, 0, 0], [9, 10, 0]], needs: ['mag', 'stop'], options: [cSlide()] },
      { id: 'barrel', name: 'Barrel', host: 'slide', out: [[0, -5.5, 0]], needs: ['bushing', 'spring'], dflt: 'cb_std', options: [
        cBarrel('cb_std', 'Standard barrel', 'The tube the bullet travels down. It ends level with the collar at the front of the slide.', 0, 150, null),
        cBarrel('cb_thr', 'Threaded barrel', 'A slightly longer tube with a screw thread on the end, made for fitting things to the muzzle.', 1.6, 175, { rng: 3, acc: 2, mob: -2 })
      ] },
      { id: 'bushing', name: 'Barrel bushing', host: 'slide', out: [[4, 0, 0], [5, 4.5, 0]], needs: ['slide'], options: [cBushing()] },
      { id: 'spring', name: 'Recoil spring', host: 'slide', out: [[9, 0, 0], [10, -4, 0]], needs: ['mag', 'muzzle'], options: [cSpring()] },
      { id: 'stop', name: 'Slide stop', host: 'frame', out: [[0, 0, -6], [0, 6.5, -6]], needs: ['spring'], options: [cStop()] },
      { id: 'grips', name: 'Grip panels', host: 'frame', out: [[-10, -1, 0]], dflt: 'cg_wood', options: [
        cGrips('cg_wood', 'Checkered wood', 'Two wooden panels, one on each side of the grip. Fine cut lines in the wood help your hand hold on.', 'wood', 60, null),
        cGrips('cg_rubber', 'Black rubber', 'Two soft rubber panels. They grip your hand well, even when it is wet.', 'grip', 70, { ctl: 4 })
      ] },
      { id: 'mag', name: 'Magazine', host: 'frame', out: [[-4.4, -14, 0]], dflt: 'cm_7', options: [
        cMag('cm_7', '7-round magazine', 'A slim steel box inside the grip that holds seven big rounds in a single row.', 7, 0, 85, null),
        cMag('cm_10', '10-round magazine', 'A longer magazine that holds three more rounds. It sticks out below the grip.', 10, 3.2, 120, { mob: -3 })
      ] },
      { id: 'muzzle', name: 'Muzzle', host: 'barrel', out: [[8, 0, 0]], dflt: 'none', options: [
        none('Bare muzzle', 'Nothing on the end of the barrel.'),
        cComp(),
        k.mzSupp(15, 1.6, 'GB QD-45')
      ] }
    ]
  });

  /* ================= RV-357: six-shot revolver ================= */
  const AY = -1.3;
  const RCH = 1.3;
  const RC = 1.95;
  const six = (f) => many(6, (i) => { const a = i * 60 * RAD; return f(AY + RCH * Math.cos(a), RCH * Math.sin(a), i * 60); });
  /* the six chambers as real holes through the cylinder */
  const CHAMBERS = many(6, (i) => many(20, (j) => [RCH * Math.sin(i * 60 * RAD) + 0.52 * Math.cos(j * 18 * RAD), RCH * Math.cos(i * 60 * RAD) + 0.52 * Math.sin(j * 18 * RAD)]));
  /* outline of the cylinder seen from the front: round, or with a scallop of the given half-angle and floor between each pair of chambers */
  const cylOutline = (half, floor, rad) => {
    const pts = [];
    for (let i = 0; i < 6; i += 1) {
      const a0 = i * 60 - 30 + half;
      const a1 = i * 60 + 30 - half;
      const n = Math.max(2, Math.round((a1 - a0) / 6));
      for (let j = 0; j <= n; j += 1) {
        if (!half && j === n) break;
        const a = (a0 + (a1 - a0) * j / n) * RAD;
        pts.push([Math.sin(a) * rad, Math.cos(a) * rad]);
      }
      if (half) {
        [-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].forEach((t) => {
          const a = (i * 60 + 30 + t * half) * RAD;
          const r = rad - (rad - floor) * (1 - t * t);
          pts.push([Math.sin(a) * r, Math.cos(a) * r]);
        });
      }
    }
    return pts;
  };
  /* one slice of the cylinder from x0 to x1 */
  const cylSlice = (x0, x1, half, floor, rad, bv, bs) => P(cylOutline(half, floor, rad), x1 - x0, 'blued', { rot: [0, 90, 0], pos: [(x0 + x1) / 2, AY, 0], holes: CHAMBERS, hr: 0, bv: bv, bs: bs });

  /* the grip is laid out along the slope of the butt: u runs forward along the butt, t runs up the grip */
  const GP = [-4.5, -12.2];
  const GA = -11.04;
  const gLocal = (q) => { const dx = q[0] - GP[0]; const dy = q[1] - GP[1]; const c = Math.cos(GA * RAD); const s = Math.sin(GA * RAD); return [dx * c + dy * s, -dx * s + dy * c]; };
  const gWorld = (u, t) => { const c = Math.cos(GA * RAD); const s = Math.sin(GA * RAD); return [GP[0] + u * c - t * s, GP[1] + u * s + t * c]; };
  const G_FRONT = [[-4.5, -12.2], [-3.4, -10.0], [-1.6, -7.3], [-0.2, -5.6], [0.35, -4.9]].map(gLocal);
  const G_BACK = [[-8.6, -11.4], [-7.7, -10.0], [-6.4, -7.5], [-5.3, -4.5], [-4.9, -2.6]].map(gLocal);
  const gCut = (poly, t) => {
    if (t <= poly[0][1]) return poly[0][0];
    for (let i = 0; i < poly.length - 1; i += 1) {
      const a = poly[i];
      const b = poly[i + 1];
      if (t <= b[1]) return a[0] + (b[0] - a[0]) * (t - a[1]) / (b[1] - a[1]);
    }
    return poly[poly.length - 1][0];
  };

  const rFrame = () => opt('fr', 'Frame', 'The steel body of the revolver. The cylinder sits in the window in its middle, and the barrel screws into its front.', 520, null, [
    P([[-2.3, 1.25, 0.3], [5.9, 1.25, 0.2], [5.9, -3.3, 0.4], [5.35, -4.4, 0.5], [0.6, -4.4, 0.3], [0.35, -4.9, 0.4], [-0.2, -5.6, 1], [-1.6, -7.3, 2], [-3.4, -10.0, 2], [-4.5, -12.2, 0.35], [-8.6, -11.4, 0.5], [-7.7, -10.0, 2], [-6.4, -7.5, 2], [-5.3, -4.5, 2], [-4.9, -2.6, 0.7], [-2.5, 0.3, 0.6]], 1.6, 'blued', {
      bv: 0.14, bs: 3, hr: 0.25,
      holes: [
        [[0, 0.72], [4.3, 0.72], [4.3, -3.42], [0, -3.42]],
        [[-1.2, -5.9], [-2.5, -7.8], [-4.0, -10.2], [-4.9, -11.5], [-7.6, -10.95], [-7.0, -9.6], [-5.9, -7.4], [-4.9, -5.0], [-4.4, -4.4], [-2.2, -4.9]]
      ]
    }),
    /* the flat mainspring inside the grip frame */
    B(0.1, 7.18, 0.5, -4.65, -7.925, 0, 'steel', [0, 0, -22.1]),
    /* the round shield behind the cylinder, with the holes for the firing pin and the cylinder pin */
    L([[-0.75, 0], [-0.75, 1.2], [-0.5, 1.7], [-0.14, 1.92], [-0.03, 1.92], [-0.03, 0]], 0, AY, 0, 'blued'),
    C(0.4, 0.03, -0.02, AY, 0, 'slot'),
    C(0.22, 0.04, 0, 0, 0, 'steel'),
    C(0.07, 0.05, 0.005, 0, 0, 'slot'),
    /* rear sight: a leaf on the top strap with a notched blade */
    RB(3.0, 0.12, 0.7, -0.6, 1.3, 0, 'black', 0.05),
    RB(0.5, 0.3, 1.56, -1.95, 1.45, 0, 'black', 0.06),
    both((s) => RB(0.22, 0.34, 0.6, -2.08, 1.74, s * 0.48, 'black', 0.05)),
    slotScrew(-1.95, 1.45, 0.78, 0.13, 0),
    /* trigger guard and trigger */
    P([[5.45, -4.2], [5.35, -6.2, 1.3], [3.7, -7.45, 1.2], [1.5, -7.35, 1.0], [0.0, -5.9, 0.9], [0.25, -4.2]], 1.15, 'blued', { bv: 0.16, bs: 4, holes: [[[4.95, -4.42], [4.9, -6.05], [3.6, -7.0], [1.6, -6.9], [0.5, -5.75], [0.7, -4.42]]], hr: 0.7 }),
    k.trig(2.3, -4.4, 2.25, 'steel'),
    /* cylinder latch (left) and pins */
    RB(1.2, 0.72, 0.26, -1.85, -1.2, -0.92, 'steel', 0.25),
    k.grooves(-2.25, 4, 0.26, -1.2, 0.5, -1.06, 0, 0.09),
    pin(1.9, -3.95, 1.6, 0.13),
    C(0.16, 0.05, -2.3, -2.6, -0.82, 'steel', 'z'),
    C(0.12, 0.05, -0.9, -4.0, -0.82, 'steel', 'z'),
    D('RV-357', 2.2, -3.78, -0.8, 0.26, { side: 'l' }),
    D('SN 357 0462', 2.2, -4.12, -0.8, 0.15, { side: 'l' })
  ]);

  const rBarrel = (id, name, note, len, full, w, stats) => {
    const xm = 4.2 + len;
    const front = full ? [[xm - 0.2, -0.5], [xm - 0.2, -1.75, 0.3], [xm - 0.55, -2.1, 0.3]] : [[10.7, -0.5], [9.8, -2.1, 0.5]];
    return opt(id, name, note, w, stats, [
      L([[4.22, 0.44], [4.22, 0.6], [4.4, 0.7], [5.9, 0.7], [5.9, 0.98], [xm - 0.14, 0.9], [xm, 0.8], [xm, 0.6], [xm - 0.22, 0.455], [xm - 1.2, 0.455]], 0, 0, 0, 'blued'),
      C(0.43, 0.03, 4.3, 0, 0, 'slot'),
      C(0.44, 0.04, xm - 1.1, 0, 0, 'slot'),
      /* top rib and the ramp front sight with its red insert */
      RB(xm - 5.95, 0.4, 0.85, (xm + 5.95) / 2, 1.0, 0, 'blued', 0.1, 'yz'),
      RB(2.3, 0.14, 0.6, xm - 1.45, 1.25, 0, 'blued', 0.05),
      P([[xm - 2.55, 1.2], [xm - 0.3, 1.2], [xm - 0.3, 2.0, 0.06], [xm - 0.78, 2.0, 0.06]], 0.3, 'blued', { bv: 0.04 }),
      B(0.5, 0.05, 0.2, xm - 1.106, 1.87, 0, 'shellRed', [0, 0, 24.3]),
      /* lug under the barrel: closed on the right, open on the left so the ejector rod can swing out */
      P([[5.9, -0.5]].concat(front, [[5.9, -2.1]]), 0.34, 'blued', { z: 0.53, bv: 0.15 }),
      P([[5.9, -1.74], [8.85, -1.74], [8.85, -0.5]].concat(front, [[5.9, -2.1]]), 1.2, 'blued', { z: -0.1, bv: 0.15 }),
      D('.357 MAGNUM', (5.9 + xm) / 2 + 0.3, 0, 0.95, 0.28),
      D('STEELWRIGHT', (5.9 + xm) / 2 + 0.3, 0, -0.95, 0.2, { side: 'l' })
    ]);
  };

  const rCylinder = (id, name, note, plain, w, stats) => opt(id, name, note, w, stats, [
    plain
      ? cylSlice(0.17, 4.15, 0, 0, RC, 0.04, 2)
      : [
        cylSlice(0.17, 1.7, 0, 0, RC, 0.04, 2),
        cylSlice(1.64, 1.8, 4, 1.9, RC - 0.004, 0.02, 1),
        cylSlice(1.74, 1.9, 6.5, 1.84, RC - 0.004, 0.02, 1),
        cylSlice(1.84, 2.0, 8.5, 1.77, RC - 0.004, 0.02, 1),
        cylSlice(1.94, 2.1, 10.5, 1.69, RC - 0.004, 0.02, 1),
        cylSlice(2.04, 4.15, 12, 1.62, RC - 0.004, 0.04, 2)
      ],
    /* stop notches, the extractor star and its ratchet */
    six((y, z, a) => RB(0.5, 0.05, 0.26, 0.8, AY + (RC - 0.005) * Math.cos((a + 12) * RAD), (RC - 0.005) * Math.sin((a + 12) * RAD), 'slot', 0.06, 'xz', [a + 12, 0, 0])),
    C(0.72, 0.07, 0.135, AY, 0, 'steel'),
    HX(0.36, 0.1, 0.03, AY, 0, 'steel', 'x', 6),
    /* six rounds: you see the rims and primers from behind and the bullets in the chambers from the front */
    six((y, z) => [k.round('magnum', 0.02, y, z), C(0.19, 0.03, 0.01, y, z, 'bare')])
  ]);

  const rCrane = () => opt('cr', 'Crane', 'A small swinging arm. The cylinder turns on it, and it lets the cylinder swing out to the left side for loading.', 60, null, [
    C(0.42, 3.9, 2.3, AY, 0, 'blued'),
    C(0.55, 0.1, 4.2, AY, 0, 'blued'),
    P([[4.4, -0.75], [5.85, -0.75], [5.85, -3.3, 0.3], [5.4, -4.3, 0.4], [4.4, -4.3, 0.2]], 0.5, 'blued', { z: -0.62, bv: 0.05 }),
    C(0.25, 1.4, 5.1, -3.75, -0.2, 'steel')
  ]);

  const rEjector = () => opt('ej', 'Ejector rod', 'A rod under the barrel. Push it back when the cylinder is open and it shoves all six empty cases out at once.', 25, null, [
    L([[0.2, 0], [0.2, 0.16], [5.95, 0.16], [5.95, 0.26], [7.8, 0.26], [7.8, 0.3], [8.7, 0.3], [8.75, 0.24], [8.75, 0]], 0, AY, 0, 'bare'),
    L([[7.85, 0.3], [7.85, 0.315], [8.6, 0.315], [8.6, 0.3]], 0, AY, 0, 'knurl'),
    SP(1.0, 3.8, 0.28, 0.04, AY, 0, 'steel', 12)
  ]);

  /* grips that slide on over the grip frame */
  const rGrips = (id, name, note, m, w, stats, rows, o) => {
    const secs = rows.map((q) => { const t = Math.max(q[0], 0); return [q[0], gCut(G_BACK, t) + q[1], gCut(G_FRONT, t) + q[2], q[3], q[4]]; });
    const zAt = (i, u) => { const q = secs[i]; const c = (q[1] + q[2]) / 2; const a = (q[2] - q[1]) / 2; return q[3] * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u - c) / a, q[4])), 1 / q[4]); };
    const mid = (i, du) => { const q = secs[i]; const u = (q[1] + q[2]) / 2 + du; const xy = gWorld(u, q[0]); return [xy[0], xy[1], zAt(i, u)]; };
    const md = mid(o.medal, 0.1);
    const sc = mid(o.screw, 0);
    return opt(id, name, note, w, stats, [
      LF(secs, m, { axis: 'y', rot: [0, 0, GA], x: GP[0], y: GP[1], cap: o.cap }),
      C(0.4, md[2] * 2 + 0.1, md[0], md[1], 0, 'brass', 'z'),
      both((s) => slotScrew(sc[0], sc[1], s * (sc[2] - 0.03), 0.24, s > 0 ? 30 : -40))
    ]);
  };

  const rHammer = () => opt('hm', 'Hammer', 'The part that swings forward to fire the round. You can pull it back with your thumb for a lighter trigger pull.', 40, null, [
    P([[-2.35, 0.95, 0.15], [-3.0, 1.0, 0.3], [-4.75, 0.15, 0.12], [-4.8, -0.15, 0.12], [-3.6, -0.25, 0.4], [-3.9, -1.6], [-2.4, -2.9], [-1.6, -2.2], [-2.3, -0.2]], 0.65, 'steel', { bv: 0.08 }),
    RB(1.55, 0.14, 0.95, -3.92, 0.64, 0, 'steel', 0.05, 'xy', [0, 0, 25.9]),
    many(6, (i) => B(0.06, 0.05, 0.85, -3.44 - i * 0.2, 0.96 - i * 0.097, 0, 'slot', [0, 0, 25.9]))
  ]);

  const rPlate = () => opt('sp', 'Side plate', 'A thin steel cover on the right side. Take it off to reach the small moving parts inside.', 45, null, [
    P([[-1.0, -0.2, 0.4], [-0.85, -3.3, 0.3], [0.3, -3.62, 0.2], [4.6, -3.62, 0.1], [4.9, -3.95, 0.2], [4.3, -4.22, 0.2], [0.6, -4.22, 0.3], [-0.6, -4.7, 0.5], [-3.6, -4.3, 0.7], [-4.4, -2.9, 0.6], [-3.2, -1.2, 0.5]], 0.1, 'blued', { z: 0.85, bv: 0.04 }),
    slotScrew(-3.5, -2.6, 0.9, 0.2, 40), slotScrew(-1.4, -3.95, 0.9, 0.2, -25), slotScrew(1.0, -3.93, 0.9, 0.18, 10), slotScrew(4.45, -3.93, 0.9, 0.18, 60),
    D('RV-357', 2.7, -3.92, 0.9, 0.26)
  ]);

  const rOptic = () => opt('op_micro', 'Micro red dot on a rail', 'A short rail on the top strap with a tiny red-dot window on it. Helps you aim faster than with the metal sights.', 70, { acc: 7, mob: -1 }, [
    R(-2.3, 2.3, -0.92, 'black'),
    k.screwTop(-1.9, -0.36, 0, 0.16), k.screwTop(2.1, -0.36, 0, 0.16),
    k.opMicro().shapes
  ]);

  GS.ARMORY.add({
    id: 'revolver', code: 'RV-357', label: 'Revolver', cls: 'pistol', sort: 40,
    spec: '.357 · double action · 6 rounds',
    base: { dmg: 62, rng: 30, acc: 50, ctl: 36, mob: 80 },
    slots: ['optic', 'barrel', 'cylinder', 'grips'],
    strip: ['optic', 'grips', 'cylinder', 'ejector', 'crane', 'plate', 'hammer', 'barrel'],
    nodes: [
      { id: 'frame', name: 'Frame', options: [rFrame()] },
      { id: 'barrel', name: 'Barrel', host: 'frame', out: [[9, 0, 0]], needs: ['cylinder'], dflt: 'rb_4', options: [
        rBarrel('rb_4', '10 cm barrel', 'The tube the bullet travels down. A middle length that is easy to carry and still shoots straight.', 10.2, false, 320, null),
        rBarrel('rb_6', '15 cm heavy barrel', 'A long barrel with a full steel bar under it. The extra weight at the front keeps the kick down and the aim steady.', 15.2, true, 470, { rng: 6, acc: 5, ctl: 6, mob: -7 }),
        rBarrel('rb_2', '6 cm short barrel', 'A very short barrel. Small and light, but harder to aim and it kicks more.', 6.4, true, 240, { mob: 8, rng: -8, acc: -6, ctl: -4 })
      ] },
      { id: 'cylinder', name: 'Cylinder', host: 'frame', out: [[0, -0.4, -4.4], [6.5, -4.5, -6.0]], dflt: 'rc_flute', options: [
        rCylinder('rc_flute', 'Fluted cylinder', 'The drum that holds six rounds and turns to bring the next one in line with the barrel. Grooves cut along it save weight.', false, 290, null),
        rCylinder('rc_plain', 'Smooth cylinder', 'The same six-round drum without the grooves. A little heavier, which softens the kick slightly.', true, 335, { ctl: 2, mob: -1 })
      ] },
      { id: 'crane', name: 'Crane', host: 'cylinder', out: [[6, 0, 0]], needs: ['ejector'], options: [rCrane()] },
      { id: 'ejector', name: 'Ejector rod', host: 'cylinder', out: [[13, 0, 0]], needs: ['cylinder'], options: [rEjector()] },
      { id: 'grips', name: 'Grips', host: 'frame', out: [[-3, -9, 0]], dflt: 'rg_wood', options: [
        rGrips('rg_wood', 'Wood grips', 'Smooth wooden grips, one on each side of the steel grip frame. A classic look that fills your hand.', 'wood', 95, null,
          [[0, 0.12, -0.12, 1.42, 2.6], [0.7, 0.12, -0.12, 1.52, 2.6], [2.0, 0.12, -0.12, 1.6, 2.6], [3.5, 0.12, -0.12, 1.62, 2.6], [5.0, 0.12, -0.12, 1.58, 2.6], [6.3, 0.12, -0.12, 1.5, 2.6], [7.2, 0.12, -0.12, 1.4, 2.6], [7.7, 0.12, -0.12, 1.3, 2.6]],
          { cap: [0.35, 0.3], medal: 5, screw: 3 }),
        rGrips('rg_rubber', 'Rubber grips', 'Soft rubber grips that wrap right round the grip frame, with grooves for your fingers. They take some of the sting out of the kick.', 'rubber', 115, { ctl: 5 },
          [[-0.35, -0.4, 0.3, 1.46, 3], [0.3, -0.42, 0.35, 1.52, 3], [1.3, -0.45, 0.55, 1.56, 3], [2.3, -0.45, 0.25, 1.58, 3], [3.3, -0.45, 0.55, 1.58, 3], [4.3, -0.45, 0.25, 1.56, 3], [5.3, -0.45, 0.55, 1.54, 3], [6.3, -0.42, 0.3, 1.5, 3], [7.2, -0.4, 0.25, 1.42, 3], [7.8, -0.38, 0.2, 1.34, 3]],
          { cap: [0.4, 0.3], medal: 7, screw: 4 })
      ] },
      { id: 'hammer', name: 'Hammer', host: 'frame', out: [[-4, 5, 0]], needs: ['plate'], options: [rHammer()] },
      { id: 'plate', name: 'Side plate', host: 'frame', out: [[0, 0, 7]], needs: ['grips'], options: [rPlate()] },
      { id: 'optic', name: 'Optic', host: 'frame', at: [3.4, 2.17, 0], out: [[0, 7, 0]], dflt: 'none', options: [
        none('No optic', 'No extra sight. You aim with the notch at the back and the ramp at the front of the barrel.'),
        rOptic()
      ] }
    ]
  });
})();
