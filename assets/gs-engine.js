/* Gunsmith Bench · engine.
   Owns the 3D scene: the bench, the light, the camera and the parts of the gun on show.
   The page tells it what to load and which part is picked; it draws the picture. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};
  const ACC = 64;
  const RAD = Math.PI / 180;
  const TAU = Math.PI * 2;
  const SUN_DIST = 420;
  const SHADOW_HALF = 112;
  /* the lowest point of the gun rests just on top of the cutting mat (which is 0.3 cm thick) */
  const GAP = 0.34;
  /* the view the camera starts from: [turn, tilt] in radians (tilt 0 = straight down, 1.57 = level) */
  const HOME = [0.5, 1.28];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function halton(i, b) {
    let f = 1;
    let r = 0;
    while (i > 0) {
      f /= b;
      r += f * (i % b);
      i = Math.floor(i / b);
    }
    return r;
  }

  /* can this browser draw into floating-point buffers? (needed for the film pipeline) */
  function probe() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2');
      if (!gl) return false;
      const ok = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return ok;
    } catch (e) { return false; }
  }

  /* Lighting looks. Each one is a small "room" of glowing panels (it lights the gun and shows up in every reflection),
     a main light that casts the shadows, two rim lights and a film grade. */
  const LOOKS = {
    golden: {
      label: 'Golden hour',
      sun: { dir: [-0.75, 0.5, 0.43], color: [1.0, 0.86, 0.68], power: 9, size: 0.02 },
      rimA: { dir: [0.7, 0.45, -0.55], color: [0.62, 0.78, 1.0], power: 4.5 },
      rimB: { dir: [-0.5, 0.3, -0.8], color: [1.0, 0.85, 0.7], power: 1.2 },
      env: 1.0, bg: [0.3, 0.55], bench: true, gobo: true, lamp: 7000,
      fx: { exposure: 1.25, bloom: 0.55, vignette: 0.34, grain: 0.03, contrast: 1.14, sat: 1.1, warm: [1.02, 1.0, 0.96], ca: 0.004, dof: 1.0 },
      room: (a) => {
        a.shell([0.022, 0.026, 0.032]);
        a.ground(-90, [0.05, 0.04, 0.03], 3000);
        a.ground(-14, [0.34, 0.25, 0.15], [360, 176]);
        a.ground(-13.6, [0.05, 0.085, 0.075], [140, 70]);
        a.wall([0.42, 0.33, 0.22]);
        a.rect(300, 220, [-620, 150, 330], [15, 11.5, 7.5]);
        a.rect(10, 220, [-600, 150, 320], [0.02, 0.016, 0.012]);
        a.rect(300, 10, [-600, 170, 320], [0.02, 0.016, 0.012]);
        a.rect(900, 600, [100, 420, 100], [0.55, 0.7, 0.95]);
        a.rect(170, 260, [640, 130, 260], [2.6, 3.6, 5.5]);
        a.rect(30, 30, [-150, 60, -70], [20, 12, 5]);
      }
    },
    workshop: {
      label: 'Workshop',
      sun: { dir: [-0.2, 0.9, 0.38], color: [1.0, 0.96, 0.9], power: 5.2, size: 0.07 },
      rimA: { dir: [0.7, 0.45, -0.55], color: [0.8, 0.88, 1.0], power: 2.2 },
      rimB: { dir: [-0.85, 0.25, -0.2], color: [1.0, 0.85, 0.7], power: 0.8 },
      env: 1.0, bg: [0.3, 0.7], bench: true, gobo: false, lamp: 4000,
      fx: { exposure: 1.3, bloom: 0.4, vignette: 0.3, grain: 0.028, contrast: 1.1, sat: 1.05, warm: [1.0, 1.0, 0.99], ca: 0.004, dof: 1.0 },
      room: (a) => {
        a.shell([0.085, 0.09, 0.1]);
        a.ground(-90, [0.1, 0.1, 0.1], 3000);
        a.ground(-14, [0.3, 0.22, 0.13], [360, 176]);
        a.ground(-13.6, [0.04, 0.07, 0.06], [140, 70]);
        a.wall([0.3, 0.25, 0.18]);
        a.rect(430, 36, [0, 300, 40], [13, 13, 12.4]);
        a.rect(430, 36, [0, 300, 330], [10, 10, 9.6]);
        a.rect(36, 300, [-300, 300, 160], [8, 8, 7.6]);
        a.rect(160, 120, [640, 150, 220], [2.6, 3.2, 4.2]);
        a.rect(30, 30, [-150, 60, -70], [10, 6, 2.6]);
      }
    },
    studio: {
      label: 'Studio',
      sun: { dir: [0.22, 0.86, 0.46], color: [1, 1, 1], power: 5.4, size: 0.08 },
      rimA: { dir: [-0.72, 0.36, -0.6], color: [0.85, 0.92, 1.0], power: 3.4 },
      rimB: { dir: [0.8, 0.2, -0.56], color: [1, 1, 1], power: 1.5 },
      env: 1.0, bg: [0.5, 1.0], bench: false, gobo: false, lamp: 0,
      fx: { exposure: 1.3, bloom: 0.45, vignette: 0.42, grain: 0.022, contrast: 1.2, sat: 1.0, warm: [1.0, 1.0, 1.0], ca: 0.003, dof: 1.0 },
      room: (a) => {
        a.shell([0.012, 0.012, 0.014]);
        a.ground(-14, [0.03, 0.03, 0.032], 3000);
        a.rect(300, 190, [60, 330, 150], [12, 12, 12]);
        a.rect(70, 300, [-420, 110, -330], [10, 10.6, 12]);
        a.rect(60, 260, [470, 90, -260], [5, 5, 5.4]);
        a.rect(240, 60, [0, 40, 520], [1.6, 1.6, 1.6]);
      }
    },
    neon: {
      label: 'Night neon',
      sun: { dir: [0.25, 0.82, 0.5], color: [0.55, 0.68, 1.0], power: 1.5, size: 0.06 },
      rimA: { dir: [-0.8, 0.35, -0.3], color: [1.0, 0.16, 0.6], power: 6.5 },
      rimB: { dir: [0.85, 0.3, -0.22], color: [0.1, 0.8, 1.0], power: 5.5 },
      env: 1.0, bg: [0.3, 1.0], bench: true, gobo: false, lamp: 700, neon: true,
      fx: { exposure: 1.35, bloom: 1.0, vignette: 0.4, grain: 0.04, contrast: 1.18, sat: 1.25, warm: [1.0, 1.0, 1.02], ca: 0.008, dof: 1.0 },
      room: (a) => {
        a.shell([0.01, 0.012, 0.022]);
        a.ground(-90, [0.012, 0.012, 0.02], 3000);
        a.ground(-14, [0.05, 0.035, 0.04], [360, 176]);
        a.wall([0.05, 0.03, 0.05]);
        a.rect(360, 26, [-560, 150, 200], [22, 1.6, 11]);
        a.rect(26, 300, [-600, 120, 420], [14, 1.2, 8]);
        a.rect(300, 26, [560, 170, 120], [1.2, 12, 17]);
        a.rect(26, 260, [640, 110, 360], [1, 9, 13]);
        a.rect(200, 120, [0, 300, 560], [3.2, 0.8, 5]);
        a.rect(400, 240, [0, 380, 200], [0.3, 0.36, 0.6]);
        a.rect(30, 30, [-150, 60, -70], [16, 9, 3.5]);
      }
    }
  };
  const LOOK_ORDER = ['golden', 'workshop', 'studio', 'neon'];

  const CONTACT_FS = [
    'uniform float uRange;',
    'varying float vH;',
    'void main() { float a = clamp( 1.0 - vH / uRange, 0.0, 1.0 ); gl_FragColor = vec4( a * a ); }'
  ].join('\n');
  const CONTACT_VS = [
    'varying float vH;',
    'void main() { vec4 wp = modelMatrix * vec4( position, 1.0 ); vH = wp.y; gl_Position = projectionMatrix * viewMatrix * wp; }'
  ].join('\n');
  const BLUR_FS = [
    'uniform sampler2D tSrc;',
    'uniform vec2 uDir;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec4 s = texture2D( tSrc, vUv ) * 0.1964825501511404;',
    '  s += ( texture2D( tSrc, vUv + uDir * 1.411764705882353 ) + texture2D( tSrc, vUv - uDir * 1.411764705882353 ) ) * 0.2969069646728344;',
    '  s += ( texture2D( tSrc, vUv + uDir * 3.2941176470588234 ) + texture2D( tSrc, vUv - uDir * 3.2941176470588234 ) ) * 0.09447039785044732;',
    '  s += ( texture2D( tSrc, vUv + uDir * 5.176470588235294 ) + texture2D( tSrc, vUv - uDir * 5.176470588235294 ) ) * 0.010381362401148057;',
    '  gl_FragColor = s;',
    '}'
  ].join('\n');
  const PLANE_VS = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }';
  const PLANE_FS = 'uniform sampler2D tMap;\nuniform float uOpacity;\nvarying vec2 vUv;\nvoid main() { gl_FragColor = vec4( 0.0, 0.0, 0.0, texture2D( tMap, vUv ).a * uOpacity ); }';

  class Engine {
    /* opt: { accent, outlines, dof, look, finish, wear, onPick(id), onMetrics({ len, h, w }) } */
    constructor(T, canvas, opt) {
      const o = opt || {};
      this.T = T;
      this.canvas = canvas;
      this.cb = o;
      this.accent = o.accent || '#ffb000';
      this.edges = !!o.outlines;
      this.dofOn = o.dof !== false;
      this.expo = 1;
      this.dead = false;
      this.hdr = probe();

      const renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !this.hdr, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      this.renderer = renderer;
      this.prScale = 1;
      this.pr = 0;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.toneMapping = this.hdr ? T.NoToneMapping : T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;

      this.tex = new GS.TexLib(T);
      this.mats = new GS.MatLib(T, this.tex);
      this.benchMats = new GS.MatLib(T, this.tex);
      this.benchMats.amt.value.set(0.42, 0.4, 0.7);
      if (o.finish && GS.FINISH[o.finish]) this.mats.finish = o.finish;
      if (o.wear != null) this.applyWear(o.wear);

      const scene = new T.Scene();
      this.scene = scene;
      const cam = new T.PerspectiveCamera(30, 1, 2, 3000);
      this.cam = cam;

      const key = new T.DirectionalLight(0xffffff, 1);
      key.castShadow = true;
      const big = renderer.capabilities.maxTextureSize >= 8192;
      key.shadow.mapSize.set(big ? 4096 : 2048, big ? 4096 : 2048);
      key.shadow.bias = -0.0002;
      key.shadow.normalBias = big ? 0.07 : 0.12;
      const sc = key.shadow.camera;
      sc.left = -SHADOW_HALF;
      sc.right = SHADOW_HALF;
      sc.top = SHADOW_HALF;
      sc.bottom = -SHADOW_HALF;
      sc.near = SUN_DIST - 230;
      sc.far = SUN_DIST + 230;
      sc.updateProjectionMatrix();
      this.key = key;
      scene.add(key);
      scene.add(key.target);
      this.rimA = new T.DirectionalLight(0xffffff, 1);
      this.rimB = new T.DirectionalLight(0xffffff, 1);
      scene.add(this.rimA);
      scene.add(this.rimA.target);
      scene.add(this.rimB);
      scene.add(this.rimB.target);

      this.root = new T.Group();
      scene.add(this.root);
      /* one small coloured light for a part that glows (a light stick, a signal light). It is always in the
         scene, so switching it on never makes the materials build again; it rides on the glowing part. */
      this.glow = new T.PointLight(0xffffff, 0, 70, 2);
      scene.add(this.glow);

      this.center = new T.Vector3();
      this.sunDir = new T.Vector3(0, 1, 0);
      this.sunU = new T.Vector3(1, 0, 0);
      this.sunV = new T.Vector3(0, 0, 1);
      this.up = new T.Vector3(0, 1, 0);

      this.nodes = [];
      this.byId = {};
      this.pick = [];
      this.trays = [];
      this.def = null;
      this.sel = '';
      this.hover = '';

      this.home = HOME;
      this.theta = HOME[0];
      this.phi = HOME[1];
      this.zoom = 1;
      this.thetaG = HOME[0];
      this.phiG = HOME[1];
      this.zoomG = 1;
      this.dist = 120;
      this.goalD = 120;
      this.target = new T.Vector3(0, 12, 0);
      this.goalT = new T.Vector3(0, 12, 0);
      this.lift = 12;
      this.liftG = 12;
      this.size = new T.Vector3(40, 20, 6);
      this.snap = true;
      this.spin = false;
      this.fade = 0;
      /* how much of each picture edge is covered by floating panels (CSS px), and the sideways
         shift that puts the gun in the middle of what is left free */
      this.inset = { l: 0, r: 0, t: 0, b: 0 };
      this.shiftX = 0;
      this.shiftY = 0;
      this.shiftXG = 0;
      this.shiftYG = 0;

      this.ray = new T.Raycaster();
      this.ndc = new T.Vector2();
      this.box = new T.Box3();
      this.tb = new T.Box3();
      this.v = new T.Vector3();
      this.buf = new T.Vector2();
      this.fxo = { warm: [1, 1, 1] };

      this.acc = 0;
      this.dirty = true;
      this.boxDirty = true;
      this.shadowDirty = true;
      this.maskDirty = false;
      this.lightOff = false;
      this.jittered = false;
      this.w = 0;
      this.h = 0;
      this.last = performance.now();
      this.slow = 0;
      this.down = null;
      this.ptr = null;

      this.quad = new GS.Quad(T);
      this.fx = null;
      if (this.hdr) {
        try { this.fx = new GS.FX(T, renderer); } catch (e) { this.fx = null; }
      }
      if (!this.fx) {
        renderer.toneMapping = T.ACESFilmicToneMapping;
        this.hdr = false;
      }
      this.maskR = new T.MeshBasicMaterial({ color: 0xff0000, depthTest: false, depthWrite: false, toneMapped: false });
      this.maskG = new T.MeshBasicMaterial({ color: 0x00ff00, depthTest: false, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending });

      this.buildBench();
      this.buildContact();
      this.setLook(o.look || 'golden');
      this.bind();

      GS.live = this;
      this.tick = (t) => this.frame(t);
      this.raf = requestAnimationFrame(this.tick);
    }

    /* ---------- the set: bench top, cutting mat, tools ---------- */
    solid(shapes, lib, seed, parent, cast) {
      const T = this.T;
      const built = GS.Geo.build(T, shapes, (m) => lib.isWood(m));
      const out = [];
      Object.keys(built.geos).forEach((key) => {
        const mat = lib.make(key, seed);
        const mesh = new T.Mesh(built.geos[key], mat);
        mesh.castShadow = cast !== false && !mat.userData.ghost;
        mesh.receiveShadow = !mat.userData.keep;
        /* see-through layers are drawn in a fixed order: the tint of the glass, then its shine */
        if (mat.userData.order) mesh.renderOrder = mat.userData.order;
        parent.add(mesh);
        out.push(mesh);
      });
      built.marks.forEach((s) => this.addMark(s, parent));
      return out;
    }

    /* printed or engraved text: a thin picture laid on a face. With s.wrap it bends around an upright
       can of that radius (s.x, s.z is the middle line of the can, s.ang the way the text faces: 0 = front) */
    addMark(s, parent) {
      const T = this.T;
      const mk = this.tex.mark(s.text, { font: s.font, box: s.box, heavy: s.heavy });
      const h = s.h || 0.5;
      const e = 0.012;
      const wd = h * mk.aspect;
      let geo;
      if (s.wrap) {
        const R = s.wrap + e;
        geo = new T.PlaneGeometry(wd, h, Math.max(6, Math.ceil(wd / R * 14)), 1);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i += 1) {
          const a = p.getX(i) / R;
          p.setXYZ(i, Math.sin(a) * R, p.getY(i), Math.cos(a) * R);
        }
        geo.computeVertexNormals();
      } else {
        geo = new T.PlaneGeometry(wd, h);
      }
      const mat = new T.MeshStandardMaterial({ map: mk.tex, color: s.c == null ? 0xb4b8bd : s.c, transparent: true, opacity: s.a == null ? 0.7 : s.a, depthWrite: false, roughness: 0.6, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
      mat.userData.keep = true;
      mat.userData.ghost = true;
      mat.userData.mark = true;
      const mesh = new T.Mesh(geo, mat);
      if (s.wrap) { mesh.rotation.y = (s.ang || 0) * RAD; mesh.position.set(s.x, s.y, s.z); }
      else if (s.side === 'l') { mesh.rotation.y = Math.PI; mesh.position.set(s.x, s.y, s.z - e); }
      else if (s.side === 't') { mesh.rotation.x = -Math.PI / 2; mesh.position.set(s.x, s.y + e, s.z); }
      else if (s.side === 'f') { mesh.rotation.y = Math.PI / 2; mesh.position.set(s.x + e, s.y, s.z); }
      else mesh.position.set(s.x, s.y, s.z + e);
      if (s.rot && !s.wrap) mesh.rotateZ(s.rot * RAD);
      mesh.renderOrder = s.order || 2;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    buildBench() {
      const T = this.T;
      const K = GS.shape;
      const g = new T.Group();
      this.bench = g;
      this.scene.add(g);
      this.solid([K.RB(360, 7, 176, 0, -3.5, 0, 'benchWood', 3, 'xz')], this.benchMats, 0.37, g);
      const mt = this.tex.get('mat');
      if (mt) {
        mt.repeat.set(1 / 140, -1 / 70);
        mt.offset.set(0.5, 0.5);
      }
      this.solid([K.RB(140, 0.3, 70, 0, 0.15, 0, 'benchMat', 2.4, 'xz')], this.benchMats, 0.11, g);

      /* a plain dark floor for the studio look */
      const cove = new T.Mesh(new T.CircleGeometry(900, 64), new T.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.5, metalness: 0 }));
      cove.rotation.x = -Math.PI / 2;
      cove.receiveShadow = true;
      cove.visible = false;
      this.cove = cove;
      this.scene.add(cove);

      /* tools and small things. ax/az scale with the size of the gun on show, so they sit near it without being under it */
      const round = (x, z, deg) => [
        K.L([[0, 0], [0, 0.47], [0.12, 0.47], [0.16, 0.4], [0.3, 0.4], [0.34, 0.47], [3.3, 0.44], [3.75, 0.31], [4.4, 0.31], [4.4, 0]], x, 0.47, z, 'brass', 'x', { rot: [0, deg, 0] }),
        K.L([[4.4, 0], [4.4, 0.285], [5.0, 0.28], [5.6, 0.2], [6.0, 0.09], [6.1, 0]], x, 0.47, z, 'copper', 'x', { rot: [0, deg, 0] })
      ];
      const hexKey = (z, len, leg, r) => K.TB([[0, r, z], [len, r, z], [len + r * 2.4, r, z + r * 1.4], [len + r * 3.4, r, z + r * 4.5], [len + r * 3.4, r, z + leg]], r, 'blued', { tension: 0.2 });
      const punch = (z, m, len) => [
        K.L([[0, 0], [0, 0.3], [0.15, 0.36], [3.4, 0.36], [3.6, 0.28], [len * 0.72, 0.28], [len * 0.75, 0.16], [len, 0.16], [len, 0]], 0, 0.385, z, m, 'x'),
        K.C(0.385, 2.6, 1.9, 0.385, z, 'knurl')
      ];
      const shell = (x, z) => [
        K.L([[0, 0], [0, 1.08], [0.12, 1.08], [0.18, 1.0], [0.9, 1.0], [0.9, 0]], x, 0, z, 'brass', 'y'),
        K.L([[0.9, 0], [0.9, 0.99], [5.6, 0.99], [5.9, 0.8], [5.9, 0]], x, 0, z, 'shellRed', 'y')
      ];
      const props = [
        { ax: 0.55, dx: 4, dz: 13, ry: 0, y: 0.3, s: [].concat(round(0, 0, 14), round(1.5, 2.4, -32), round(-3.4, 3.6, 71), round(4.2, -2.2, 160), [
          K.L([[0, 0], [0, 0.47], [0.12, 0.47], [0.16, 0.4], [0.3, 0.4], [0.34, 0.47], [3.3, 0.44], [3.75, 0.31], [4.4, 0.31], [4.4, 0]], 7.4, 0, 2.6, 'brass', 'y'),
          K.L([[4.4, 0], [4.4, 0.285], [5.0, 0.28], [5.6, 0.2], [6.0, 0.09], [6.1, 0]], 7.4, 0, 2.6, 'copper', 'y')
        ]) },
        { ax: -0.7, dx: -6, dz: 15, ry: 0.35, y: 0.3, s: [hexKey(0, 6.4, 2.6, 0.17), hexKey(1.6, 5.2, 2.2, 0.14), hexKey(2.9, 4.2, 1.8, 0.11)] },
        { ax: -0.2, dx: 0, dz: 19, ry: -0.12, y: 0.3, s: [].concat(punch(0, 'steel', 12.4), punch(1.5, 'brass', 11)) },
        { ax: 0.9, dx: 6, dz: -16, ry: 0.2, y: 0.3, s: [
          K.RB(5.4, 0.1, 5.4, 0, 0.05, 0, 'cloth', 0.25, 'xz', [0, 8, 0]),
          K.RB(5.4, 0.1, 5.4, 0.3, 0.16, -0.2, 'cloth', 0.25, 'xz', [0, -11, 0]),
          K.RB(5.4, 0.1, 5.4, -0.2, 0.27, 0.3, 'cloth', 0.25, 'xz', [0, 24, 0])
        ] },
        { ax: -1.0, dx: -14, dz: 8, ry: 0.2, y: 0, s: [
          K.RB(8.6, 0.06, 12.4, 0, 0.03, 0, 'paper', 0.4, 'xz'),
          K.D('WORK ORDER', 0, 0.065, -4.7, 0.7, { side: 't', c: 0x1c2126, a: 0.9 }),
          K.D('No. 0417', 0, 0.065, -3.6, 0.42, { side: 't', c: 0x1c2126, a: 0.75 }),
          K.D('STRIP  ·  CLEAN\nINSPECT  ·  FIT', 0, 0.065, -0.9, 0.5, { side: 't', c: 0x1c2126, a: 0.7 }),
          K.D('CHECKED  ______', 0, 0.065, 4.6, 0.4, { side: 't', c: 0x8a1d16, a: 0.8 })
        ] },
        { ax: 1.0, dx: 18, dz: -6, ry: 0, y: 0, s: [
          K.L([[0, 0], [0, 4.2], [0.25, 4.6], [1.3, 5.0], [1.45, 4.85], [0.55, 4.3], [0.4, 0]], 0, 0, 0, 'bare', 'y'),
          K.C(0.12, 1.8, 0.8, 0.54, 1.1, 'steel', 'x', null, 0, [0, 24, 0]),
          K.C(0.12, 1.8, -1.2, 0.54, -0.6, 'steel', 'x', null, 0, [0, -51, 0]),
          K.C(0.16, 2.3, 0.6, 0.58, -1.9, 'steel', 'x', null, 0, [0, 78, 0]),
          K.SP(-2.6, -0.8, 0.26, 0.045, 0.7, 1.6, 'bare'),
          K.HX(0.3, 0.26, -1.9, 0.55, 2.2, 'steel', 'y')
        ] },
        { ax: -0.9, dx: -10, dz: -22, ry: 0, y: 0, s: [
          K.L([[0, 0], [0, 1.7], [0.15, 1.85], [6.0, 1.85], [7.0, 1.2], [7.4, 0.6], [8.2, 0.6], [8.2, 0]], 0, 0, 0, 'toolAmber', 'y'),
          K.C(1.88, 3.3, 0, 3.4, 0, 'paper', 'y'),
          K.L([[8.2, 0], [8.2, 0.72], [9.4, 0.72], [9.6, 0.5], [11.6, 0.16], [11.6, 0]], 0, 0, 0, 'toolRed', 'y')
        ] },
        { ax: -0.6, dx: -4, dz: -27, ry: 0, y: 0, s: [
          K.L([[0, 0], [0, 2.9], [0.1, 3.0], [1.5, 3.0], [1.5, 0]], 0, 0, 0, 'toolBlue', 'y'),
          K.L([[1.5, 0], [1.5, 3.1], [2.1, 3.1], [2.2, 3.0], [2.2, 0]], 0, 0, 0, 'bare', 'y')
        ] },
        { ax: 0.3, dx: 0, dz: 27, ry: 0.15, y: 0.3, s: [
          K.L([[0, 0], [0, 1.1], [0.3, 1.3], [3.2, 1.35], [6.2, 1.15], [7.4, 1.3], [8.0, 1.2], [8.3, 0.6], [8.3, 0]], 0, 1.35, 0, 'toolRed', 'x'),
          K.CY([8.3, 1.35, 0], [19.4, 0.5, 0], 0.3, 'bare'),
          K.CY([19.4, 0.5, 0], [20.5, 0.42, 0], 0.3, 'bare', 0.1)
        ] },
        { ax: -1.0, dx: -24, dz: -6, ry: -1.25, y: 0, s: [
          K.C(1.45, 6.4, 0, 1.45, 0, 'brass', 'z'),
          K.C(1.4, 1.0, 0, 1.45, 3.7, 'poly', 'z'),
          K.CY([0.8, 1.45, 0], [26, 0.95, 0], 0.82, 'wood', 0.95)
        ] },
        { ax: 0.1, dx: 0, dz: -31, ry: 0.06, y: 0, s: [
          K.L([[-38, 0], [-38, 1.0], [-37.4, 1.25], [-31.5, 1.25], [-30.6, 0.5], [-30, 0.5], [-30, 0]], 0, 1.25, 0, 'toolBlue', 'x'),
          K.CY([-30, 1.25, 0], [26, 0.3, 0], 0.28, 'bare'),
          K.CY([26, 0.3, 0], [28.4, 0.36, 0], 0.36, 'brass')
        ] },
        { ax: 1.0, dx: 12, dz: -28, ry: 0, y: 0, s: [].concat(shell(0, 0), shell(2.5, 0.6), shell(1.0, 2.6)) },
        /* desk lamp with a real light in it */
        { ax: -1.0, dx: -46, dz: -60, ry: 0, y: 0, lamp: [44, 55, 15.6], s: [
          K.L([[0, 0], [0, 7.5], [0.6, 8], [1.6, 8], [2.2, 7.4], [2.6, 1.6], [4, 1.2], [4, 0]], 0, 0, 0, 'toolGreen', 'y'),
          K.TB([[0, 3, 0], [0, 30, 0], [4, 50, 2], [16, 62, 6], [30, 64, 10]], 0.9, 'bare', { tension: 0.5 }),
          K.CY([28, 64.4, 9.4], [42, 57, 14.6], 3.2, 'toolGreen', 9.5),
          K.CY([42, 57, 14.6], [42.5, 56.74, 14.8], 8.6, 'lamp')
        ] }
      ];
      this.props = props.map((p, i) => {
        const grp = new T.Group();
        this.solid(p.s, this.benchMats, 0.07 + i * 0.83, grp);
        grp.rotation.y = p.ry;
        if (p.lamp) {
          grp.children.forEach((o) => { if (o.material && o.material.userData.key === 'lamp') this.lampGlow = o.material; });
          this.lamp = new T.PointLight(0xffb469, 0, 320, 2);
          this.lamp.position.set(p.lamp[0], p.lamp[1], p.lamp[2]);
          grp.add(this.lamp);
        }
        g.add(grp);
        return { grp: grp, def: p };
      });
      this.layoutProps(45);

      /* the wall the bench stands against: pegboard, a shelf, hanging tools */
      const wall = new T.Group();
      this.wall = wall;
      g.add(wall);
      const WZ = -88;
      const wrench = (x, y, len) => K.P([[0, -0.55], [len, -0.55], [len + 0.6, -1.3], [len + 2.4, -1.3], [len + 2.4, -0.5], [len + 1.2, -0.5], [len + 1.2, 0.5], [len + 2.4, 0.5], [len + 2.4, 1.3], [len + 0.6, 1.3], [len, 0.55], [0, 0.55], [-0.8, 1.2], [-2.2, 1.2], [-2.9, 0], [-2.2, -1.2], [-0.8, -1.2]], 0.45, 'bare', { r: 0.25, bv: 0.12, pos: [x, y, WZ + 0.5], rot: [0, 0, -90], holes: [[[-1.0, 0.6], [-2.0, 0.6], [-2.4, 0], [-2.0, -0.6], [-1.0, -0.6], [-0.6, 0]]], hr: 0.2 });
      const driver = (x, m) => [
        K.L([[0, 0], [0, 1.0], [0.4, 1.3], [5.5, 1.35], [7.2, 1.1], [8, 0.5], [8, 0]], x, 86, WZ + 1.6, m, 'y'),
        K.C(0.28, 11, x, 80.5, WZ + 1.6, 'bare', 'y')
      ];
      const bin = (x, m) => [K.RB(11, 7, 14, x, 125.7, WZ + 11, m, 0.6), K.RB(7, 3, 0.2, x, 125.4, WZ + 18.1, 'paper', 0.2)];
      const can = (x, z, m) => [
        K.L([[0, 0], [0, 3.2], [16, 3.2], [17, 2.6], [18, 1.2], [19.4, 1.2], [19.4, 0]], x, 122.2, WZ + z, m, 'y'),
        K.C(1.5, 2.4, x, 142.6, WZ + z, 'poly', 'y')
      ];
      this.solid([].concat(
        [
          K.B(900, 440, 2, 0, 110, WZ - 2.6, 'plaster'),
          K.RB(430, 112, 1.2, 0, 63, WZ - 0.6, 'pegboard', 0.6),
          K.RB(430, 8, 2.6, 0, 4, WZ + 0.2, 'benchWood', 0.8),
          K.RB(430, 3.2, 24, 0, 120.6, WZ + 11, 'benchWood', 1, 'xz'),
          wrench(-152, 92, 17), wrench(-143, 92, 14), wrench(-135, 92, 11.5), wrench(-128, 92, 9.5),
          K.RB(9, 2.6, 2.6, 62, 94, WZ + 1.9, 'steel', 0.5),
          K.C(1.0, 27, 62, 80, WZ + 1.9, 'wood', 'y', 1.2),
          K.RB(46, 2.6, 0.12, 118, 98, WZ + 0.2, 'bare', 0.2),
          K.TB([[100, 68, WZ + 1], [100, 82, WZ + 1], [136, 82, WZ + 1], [136, 68, WZ + 1]], 0.5, 'toolBlue', { tension: 0.05 }),
          K.B(36, 0.9, 0.1, 118, 68, WZ + 1, 'bare'),
          K.RB(3.2, 10, 2.2, 98.4, 72, WZ + 1.2, 'toolRed', 1),
          K.RB(24, 32, 0.12, -30, 82, WZ + 0.1, 'paper', 0.3),
          K.D('BEFORE YOU START', -30, 94, WZ + 0.17, 1.5, { c: 0x1c2126, a: 0.9 }),
          K.D('CHECK IT IS\nUNLOADED', -30, 86, WZ + 0.17, 5.4, { c: 0x9a1d16, a: 0.92 }),
          K.D('point it at nothing  ·  finger off the trigger', -30, 72, WZ + 0.17, 0.95, { c: 0x1c2126, a: 0.8 }),
          K.RB(28, 18, 15, 150, 131.2, WZ + 12, 'toolOlive', 0.6),
          K.RB(13, 4.4, 7.4, 96, 124.4, WZ + 10, 'paper', 0.3),
          K.RB(13, 4.4, 7.4, 97, 128.8, WZ + 10.6, 'paper', 0.3),
          K.RB(13, 4.4, 7.4, 112, 124.4, WZ + 11, 'paper', 0.3)
        ],
        driver(-98, 'toolRed'), driver(-90, 'toolAmber'), driver(-82, 'toolBlue'), driver(-74, 'toolRed'),
        bin(-172, 'toolRed'), bin(-160, 'toolRed'), bin(-148, 'toolBlue'), bin(-136, 'toolBlue'), bin(-124, 'toolAmber'),
        can(40, 9, 'toolAmber'), can(49, 13, 'benchSteel'), can(-40, 10, 'toolBlue')
      ), this.benchMats, 0.53, wall);

      /* two sign tubes that only light up in the night look */
      this.neon = new T.Group();
      wall.add(this.neon);
      this.solid([
        K.C(0.75, 118, -112, 47, WZ + 2.4, 'neonA'),
        K.C(0.75, 64, 34, 44, WZ + 2.4, 'neonB', 'y'),
        K.B(118, 1.2, 1.2, -112, 47, WZ + 0.9, 'benchSteel'),
        K.B(1.2, 64, 1.2, 34, 44, WZ + 0.9, 'benchSteel')
      ], this.benchMats, 0.91, this.neon, false);

      /* window frame between the sun and the bench: it only casts shadows, onto the wall and the far side of the bench */
      const gobo = new T.Group();
      const gm = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
      [[0, 122, 280, 40], [97, -12, 70, 230], [-60, -12, 6, 230], [-32, 58, 190, 6]].forEach((q) => {
        const bar = new T.Mesh(new T.BoxGeometry(q[2], q[3], 2), gm);
        bar.position.set(q[0], q[1], 0);
        bar.castShadow = true;
        bar.frustumCulled = false;
        gobo.add(bar);
      });
      this.gobo = gobo;
      this.scene.add(gobo);
    }

    /* The small things keep clear of the two ends of whatever is on show, up to a thing 220 cm long.
       deep (optional) is half the depth of a pack that lies flat on the bench: the small things then move out
       in front of it and behind it, so nothing ends up under a weapon. The lamp stays where it is. */
    layoutProps(half, deep) {
      const hx = clamp(half, 12, 110);
      const push = Math.max(0, (deep || 0) - 9);
      this.props.forEach((p) => {
        const d = p.def;
        const dz = d.lamp || !push ? d.dz : Math.sign(d.dz) * Math.min(80, Math.abs(d.dz) + push);
        p.grp.position.set(d.ax * hx + d.dx, d.y, dz);
      });
    }

    /* soft shadow where the gun blocks the room light from reaching the bench */
    buildContact() {
      const T = this.T;
      const n = 512;
      const mk = (depth) => new T.WebGLRenderTarget(n, n, { type: T.UnsignedByteType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: depth, stencilBuffer: false });
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5]), 3));
      geo.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
      geo.setIndex([0, 2, 1, 0, 3, 2]);
      const cs = {
        a: mk(true),
        b: mk(false),
        range: 46,
        cam: new T.OrthographicCamera(-1, 1, 1, -1, 0, 46),
        mat: new T.ShaderMaterial({ vertexShader: CONTACT_VS, fragmentShader: CONTACT_FS, uniforms: { uRange: { value: 46 } }, side: T.DoubleSide }),
        blur: new T.ShaderMaterial({ vertexShader: GS.QUAD_VS, fragmentShader: BLUR_FS, uniforms: { tSrc: { value: null }, uDir: { value: new T.Vector2() } }, depthTest: false, depthWrite: false }),
        plane: null
      };
      cs.cam.layers.set(1);
      cs.cam.up.set(0, 0, 1);
      cs.plane = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: PLANE_VS, fragmentShader: PLANE_FS, uniforms: { tMap: { value: cs.a.texture }, uOpacity: { value: 0.62 } }, transparent: true, depthWrite: false }));
      cs.plane.position.y = 0.36;
      cs.plane.renderOrder = 1;
      cs.plane.frustumCulled = false;
      this.scene.add(cs.plane);
      this.cs = cs;
    }

    drawContact() {
      const cs = this.cs;
      const r = this.renderer;
      const scene = this.scene;
      const b = this.box;
      if (b.isEmpty()) return;
      const cx = (b.min.x + b.max.x) / 2;
      const cz = (b.min.z + b.max.z) / 2;
      const hx = (b.max.x - b.min.x) / 2 + 36;
      const hz = (b.max.z - b.min.z) / 2 + 36;
      const cam = cs.cam;
      cam.left = -hx;
      cam.right = hx;
      cam.top = hz;
      cam.bottom = -hz;
      cam.updateProjectionMatrix();
      cam.position.set(cx, 0, cz);
      cam.lookAt(cx, 1, cz);
      cam.updateMatrixWorld();
      cs.plane.position.set(cx, 0.36, cz);
      cs.plane.scale.set(hx * 2, 1, hz * 2);
      const bg = scene.background;
      scene.background = null;
      scene.overrideMaterial = cs.mat;
      r.setClearColor(0x000000, 0);
      r.setRenderTarget(cs.a);
      r.render(scene, cam);
      scene.overrideMaterial = null;
      scene.background = bg;
      const u = cs.blur.uniforms;
      const t = 1 / 512;
      [2.2, 5.5].forEach((k) => {
        u.tSrc.value = cs.a.texture;
        u.uDir.value.set(t * k, 0);
        this.quad.pass(r, cs.blur, cs.b);
        u.tSrc.value = cs.b.texture;
        u.uDir.value.set(0, t * k);
        this.quad.pass(r, cs.blur, cs.a);
      });
      r.setRenderTarget(null);
    }

    /* ---------- looks ---------- */
    buildEnv(L) {
      const T = this.T;
      const es = new T.Scene();
      const k = L.env == null ? 1 : L.env;
      const geos = [];
      const mats = [];
      const mat = (c, side) => {
        const m = new T.MeshBasicMaterial({ color: new T.Color(c[0] * k, c[1] * k, c[2] * k), side: side });
        mats.push(m);
        return m;
      };
      const add = (g, m) => {
        geos.push(g);
        const mesh = new T.Mesh(g, m);
        es.add(mesh);
        return mesh;
      };
      L.room({
        shell: (c) => { add(new T.BoxGeometry(1800, 1000, 1800), mat(c, T.BackSide)).position.y = 300; },
        ground: (y, c, size) => {
          const w = Array.isArray(size) ? size[0] : size;
          const d = Array.isArray(size) ? size[1] : size;
          const m = add(new T.PlaneGeometry(w, d), mat(c, T.DoubleSide));
          m.rotation.x = -Math.PI / 2;
          m.position.y = y;
        },
        rect: (w, h, p, c) => {
          const m = add(new T.PlaneGeometry(w, h), mat(c, T.DoubleSide));
          m.position.set(p[0], p[1], p[2]);
          m.lookAt(0, 0, 0);
        },
        /* the wall behind the bench, as the gun "sees" it */
        wall: (c) => { add(new T.PlaneGeometry(1400, 600), mat(c, T.DoubleSide)).position.set(0, 180, -100); }
      });
      let rt = null;
      try {
        const pm = new T.PMREMGenerator(this.renderer);
        rt = pm.fromScene(es, 0.025, 1, 3000);
        pm.dispose();
      } catch (e) { rt = null; }
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      if (this.envRT) this.envRT.dispose();
      this.envRT = rt;
      this.scene.environment = rt ? rt.texture : null;
      this.scene.background = rt ? rt.texture : new T.Color(0x101214);
    }

    setLook(id) {
      const key = LOOKS[id] ? id : 'golden';
      const L = LOOKS[key];
      this.lookId = key;
      this.look = L;
      this.sunDir.set(L.sun.dir[0], L.sun.dir[1], L.sun.dir[2]).normalize();
      this.sunU.crossVectors(this.up, this.sunDir).normalize();
      this.sunV.crossVectors(this.sunDir, this.sunU).normalize();
      this.key.color.setRGB(L.sun.color[0], L.sun.color[1], L.sun.color[2]);
      this.key.intensity = L.sun.power;
      this.rimA.color.setRGB(L.rimA.color[0], L.rimA.color[1], L.rimA.color[2]);
      this.rimA.intensity = L.rimA.power;
      this.rimB.color.setRGB(L.rimB.color[0], L.rimB.color[1], L.rimB.color[2]);
      this.rimB.intensity = L.rimB.power;
      this.buildEnv(L);
      this.scene.backgroundBlurriness = L.bg[0];
      this.scene.backgroundIntensity = L.bg[1];
      this.bench.visible = L.bench !== false;
      this.cove.visible = !this.bench.visible;
      this.gobo.visible = !!L.gobo;
      this.neon.visible = !!L.neon;
      if (this.lamp) this.lamp.intensity = L.lamp || 0;
      if (this.lampGlow) this.lampGlow.emissiveIntensity = 9 * Math.min(1, (L.lamp || 0) / 4000);
      this.placeLights();
      this.shadowDirty = true;
      this.dirty = true;
    }

    placeLights() {
      const L = this.look;
      const c = this.center;
      this.key.target.position.copy(c);
      this.key.target.updateMatrixWorld();
      this.key.position.copy(c).addScaledVector(this.sunDir, SUN_DIST);
      this.gobo.quaternion.setFromRotationMatrix(new this.T.Matrix4().makeBasis(this.sunU, this.sunV, this.sunDir));
      this.gobo.position.copy(c).addScaledVector(this.sunDir, 200);
      [[this.rimA, L.rimA], [this.rimB, L.rimB]].forEach((p) => {
        p[0].target.position.copy(c);
        p[0].target.updateMatrixWorld();
        p[0].position.set(c.x + p[1].dir[0] * 300, c.y + p[1].dir[1] * 300, c.z + p[1].dir[2] * 300);
      });
    }

    setFinish(id) {
      if (!GS.FINISH[id] || id === this.mats.finish) return;
      this.mats.finish = id;
      this.nodes.forEach((n) => n.body.traverse((o) => { if (o.isMesh && o.material.userData.gs) this.mats.restyle(o.material); }));
      this.dirty = true;
    }

    applyWear(v) {
      const w = clamp(Number(v) || 0, 0, 1);
      this.wear = w;
      this.mats.amt.value.set(w, 0.08 + w * 0.5, 0.25 + w * 0.6);
    }

    setWear(v) {
      this.applyWear(v);
      this.dirty = true;
    }

    setOptions(o) {
      if (o.accent != null && o.accent !== this.accent) { this.accent = o.accent; this.maskDirty = true; if (!this.fx) this.dirty = true; }
      if (o.outlines != null && !!o.outlines !== this.edges) { this.edges = !!o.outlines; this.maskDirty = true; }
      if (o.dof != null && !!o.dof !== this.dofOn) { this.dofOn = !!o.dof; this.dirty = true; }
      if (o.exposure != null && o.exposure !== this.expo) { this.expo = o.exposure; this.maskDirty = true; }
    }

    /* ---------- the gun ---------- */
    strip(node) {
      if (this.glow.parent === node.body) { this.scene.add(this.glow); this.glow.intensity = 0; }
      node.body.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        o.material.dispose();
      });
      node.body.clear();
      this.pick = this.pick.filter((m) => m.userData.node !== node.id);
    }

    /* put the glow light on the first part whose fitted option gives off light: opt.glow = { c, i, at, d } */
    syncGlow() {
      const g = this.glow;
      const n = this.nodes.find((x) => x.opt && x.opt.glow && x.body.children.length);
      if (!n) {
        if (g.parent !== this.scene) this.scene.add(g);
        g.intensity = 0;
        return;
      }
      const q = n.opt.glow;
      if (g.parent !== n.body) n.body.add(g);
      g.color.set(q.c);
      g.intensity = q.i;
      g.distance = q.d || 70;
      g.position.set(q.at[0], q.at[1], q.at[2]);
    }

    /* parts that light up together: in a row of separate things (a belt) the whole thing, else the one part */
    mates(id) {
      const n = id ? this.byId[id] : null;
      if (!n) return [];
      const g = n.def.grp;
      return g == null ? [n] : this.nodes.filter((x) => x.def.grp === g);
    }

    same(node, id) {
      if (!id) return false;
      if (node.id === id) return true;
      const b = this.byId[id];
      return !!b && node.def.grp != null && b.def.grp === node.def.grp;
    }

    clear() {
      this.nodes.forEach((n) => this.strip(n));
      this.root.clear();
      this.trays = [];
      this.nodes = [];
      this.byId = {};
      this.pick = [];
    }

    flag(node, layer, on) {
      node.body.children.forEach((o) => {
        if (!o.isMesh || o.material.userData.ghost) return;
        if (on) o.layers.enable(layer); else o.layers.disable(layer);
      });
    }

    buildNode(node, optId) {
      this.strip(node);
      const o = node.def.options.find((x) => x.id === optId) || node.def.options[0];
      node.opt = o;
      if (!o.shapes || !o.shapes.length) return;
      const meshes = this.solid(o.shapes, this.mats, node.seed, node.body);
      meshes.forEach((mesh) => {
        mesh.userData.node = node.id;
        if (mesh.material.userData.ghost) return;
        mesh.layers.enable(1);
        this.pick.push(mesh);
      });
      if (this.same(node, this.sel)) this.flag(node, 2, true);
      if (this.same(node, this.hover)) this.flag(node, 3, true);
      if (!this.fx) this.paint(node);
    }

    anchorOf(node) {
      const d = node.def;
      let a = d.at || [0, 0, 0];
      const host = d.host ? this.byId[d.host] : null;
      if (host && host.opt && host.opt.anchors && host.opt.anchors[d.id]) a = host.opt.anchors[d.id];
      node.anchor.set(a[0], a[1], a[2]);
    }

    place(node) {
      const o = node.def.out;
      let x = 0;
      let y = 0;
      let z = 0;
      if (o && node.t > 0) {
        const u = node.t * node.t * (3 - 2 * node.t);
        const n = o.length;
        const f = Math.min(u * n, n);
        const i = Math.min(Math.floor(f), n - 1);
        const k = f - i;
        const a = i ? o[i - 1] : [0, 0, 0];
        const b = o[i];
        x = a[0] + (b[0] - a[0]) * k;
        y = a[1] + (b[1] - a[1]) * k;
        z = a[2] + (b[2] - a[2]) * k;
      }
      node.group.position.set(node.anchor.x + x, node.anchor.y + y, node.anchor.z + z);
    }

    /* finish (optional) is the colour finish to build with: guns and throwables each keep their own */
    load(def, lo, finish) {
      const T = this.T;
      this.clear();
      if (finish && GS.FINISH[finish]) this.mats.finish = finish;
      this.def = def;
      this.sel = '';
      this.hover = '';
      /* a thing that lies flat brings its own starting view (def.view). The camera only moves there when the
         starting view changes, so turning the model by hand carries over from one gun to the next. */
      const home = def.view || HOME;
      if (home[0] !== this.home[0] || home[1] !== this.home[1]) {
        this.home = home;
        this.resetView();
      }
      /* def.row: true = separate things standing in a row, 'flat' = separate things lying on the bench */
      const flat = def.row === 'flat';
      def.nodes.forEach((nd, i) => {
        const node = { def: nd, id: nd.id, group: new T.Group(), body: new T.Group(), t: 0, target: 0, delay: 0, opt: null, anchor: new T.Vector3(), seed: ((i * 0.6180339 + 0.137) % 1) * 9 };
        node.group.add(node.body);
        this.byId[nd.id] = node;
        this.nodes.push(node);
        const host = nd.host ? this.byId[nd.host] : null;
        (host ? host.group : (flat ? this.tray(nd.grp || 0) : this.root)).add(node.group);
      });
      this.nodes.forEach((n) => this.buildNode(n, lo[n.id]));
      this.nodes.forEach((n) => { this.anchorOf(n); this.place(n); });
      if (flat) this.layFlat(def.gap == null ? 6 : def.gap);
      else if (def.row) this.lineUp(def.gap == null ? 3 : def.gap);
      this.syncGlow();
      const rb = flat ? this.worldBox() : this.restBox();
      if (!rb.isEmpty()) this.seat(rb, flat ? (rb.max.z - rb.min.z) / 2 : 0);
      this.snap = true;
      this.fade = 0;
      this.boxDirty = true;
      this.shadowDirty = true;
      this.dirty = true;
      this.metrics(rb);
    }

    /* put the bench, the small things on it, the shadow square and the lights around the box of the thing on show */
    seat(rb, deep) {
      this.center.set((rb.min.x + rb.max.x) / 2, 0, 0);
      this.bench.position.copy(this.center);
      this.cove.position.copy(this.center);
      this.layoutProps((rb.max.x - rb.min.x) / 2, deep);
      this.shadowArea(rb);
      this.placeLights();
      this.seated = [this.center.x, (rb.max.x - rb.min.x) / 2];
    }

    /* A row of separate things (a belt of throwables; every part carries the number of its thing in def.grp):
       stand them side by side on one line, each on its own lowest point. */
    lineUp(gap) {
      const list = [];
      const count = this.nodes.reduce((m, n) => Math.max(m, (n.def.grp || 0) + 1), 0);
      for (let g = 0; g < count; g += 1) {
        const b = this.restBox(g);
        if (!b.isEmpty()) list.push({ g: g, b: b });
      }
      let x = -(list.reduce((s, q) => s + (q.b.max.x - q.b.min.x), 0) + gap * Math.max(0, list.length - 1)) / 2;
      list.forEach((q) => {
        const dx = x - q.b.min.x;
        const dy = -q.b.min.y;
        const dz = -(q.b.min.z + q.b.max.z) / 2;
        this.nodes.forEach((n) => {
          if (n.def.grp !== q.g || n.def.host) return;
          n.anchor.x += dx;
          n.anchor.y += dy;
          n.anchor.z += dz;
          this.place(n);
        });
        x += (q.b.max.x - q.b.min.x) + gap;
      });
    }

    /* Things that lie flat each ride on a tray: a group turned so that the side that faced the viewer faces up. */
    tray(g) {
      if (!this.trays[g]) {
        const t = new this.T.Group();
        t.rotation.x = -Math.PI / 2;
        this.root.add(t);
        this.trays[g] = t;
      }
      return this.trays[g];
    }

    /* A pack of long things (melee weapons; every part carries the number of its thing in def.grp): lay each one
       flat on its back, one behind the other, the first at the back. Lying down, a thing is as deep on the bench
       as it was tall, and as tall as it was thick. */
    layFlat(gap) {
      const list = [];
      this.trays.forEach((t, g) => {
        const b = this.restBox(g);
        if (!b.isEmpty()) list.push({ t: t, b: b });
      });
      let z = -(list.reduce((s, q) => s + (q.b.max.y - q.b.min.y), 0) + gap * Math.max(0, list.length - 1)) / 2;
      list.forEach((q) => {
        q.t.position.set(-(q.b.min.x + q.b.max.x) / 2, -q.b.min.z, z + q.b.max.y);
        z += (q.b.max.y - q.b.min.y) + gap;
      });
    }

    /* the box around everything on show as it stands in the scene (things on trays are turned, so they are measured here) */
    worldBox() {
      const box = new this.T.Box3();
      const tb = new this.T.Box3();
      this.root.updateMatrixWorld(true);
      this.nodes.forEach((n) => n.body.children.forEach((m) => {
        if (!m.isMesh || m.material.userData.ghost || !m.geometry.boundingBox) return;
        box.union(tb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));
      }));
      return box;
    }

    /* the main light draws its shadows inside a square around the thing on show; a very long thing needs a bigger one */
    shadowArea(box) {
      const half = Math.max(SHADOW_HALF, (box.max.x - box.min.x) / 2 + 34);
      const sc = this.key.shadow.camera;
      if (sc.right === half) return;
      sc.left = -half;
      sc.right = half;
      sc.top = half;
      sc.bottom = -half;
      sc.updateProjectionMatrix();
    }

    /* the size of the gun with every part in place (grp: only the parts of that one thing in a row) */
    restBox(grp) {
      const T = this.T;
      const box = new T.Box3();
      const tb = new T.Box3();
      const off = new T.Vector3();
      this.nodes.forEach((n) => {
        if (grp != null && n.def.grp !== grp) return;
        off.set(0, 0, 0);
        let p = n;
        while (p) {
          off.add(p.anchor);
          p = p.def.host ? this.byId[p.def.host] : null;
        }
        n.body.children.forEach((m) => {
          if (!m.isMesh || m.material.userData.ghost || !m.geometry.boundingBox) return;
          tb.copy(m.geometry.boundingBox).translate(off);
          box.union(tb);
        });
      });
      return box;
    }

    metrics(box) {
      const b = box || this.restBox();
      if (b.isEmpty() || !this.cb.onMetrics) return;
      this.cb.onMetrics({ len: b.max.x - b.min.x, h: b.max.y - b.min.y, w: b.max.z - b.min.z });
    }

    setTargets(rem, explode, stagger, instant) {
      if (!this.def) return;
      const r = rem || {};
      const ex = Number(explode) || 0;
      const ids = stagger === 'in' ? this.def.strip.slice().reverse() : this.def.strip;
      let k = 0;
      ids.forEach((id) => {
        const n = this.byId[id];
        if (!n) return;
        const tg = Math.max(r[id] ? 1 : 0, ex);
        if (tg !== n.target) {
          n.target = tg;
          n.delay = stagger ? k * 0.09 : 0;
          k += 1;
        }
        if (instant) { n.t = n.target; n.delay = 0; this.place(n); }
      });
      this.boxDirty = true;
      this.shadowDirty = true;
      this.dirty = true;
    }

    rebuild(nodeId, optId) {
      const node = this.byId[nodeId];
      if (!node) return;
      this.buildNode(node, optId);
      this.nodes.forEach((n) => {
        if (n.def.host === nodeId) { this.anchorOf(n); this.place(n); }
      });
      if (node.def.out) { node.t = 1; node.delay = 0; this.place(node); }
      this.syncGlow();
      /* a part that changes the length a great deal (the second blade of a paddle) moves the bench and the small
         things on it as well, so that nothing ends up under the thing on show */
      const rb = this.restBox();
      const was = this.seated;
      if (!this.def.row && was && !rb.isEmpty() && (Math.abs((rb.min.x + rb.max.x) / 2 - was[0]) > 16 || Math.abs((rb.max.x - rb.min.x) / 2 - was[1]) > 16)) this.seat(rb, 0);
      this.boxDirty = true;
      this.shadowDirty = true;
      this.dirty = true;
      this.metrics(rb);
    }

    select(id) {
      const next = id || '';
      if (next === this.sel) return;
      const old = this.mates(this.sel);
      old.forEach((n) => this.flag(n, 2, false));
      this.sel = next;
      const cur = this.mates(next);
      cur.forEach((n) => this.flag(n, 2, true));
      this.maskDirty = true;
      if (!this.fx) { old.concat(cur).forEach((n) => this.paint(n)); this.dirty = true; }
    }

    setHover(id) {
      const next = id || '';
      if (next === this.hover) return;
      const old = this.mates(this.hover);
      old.forEach((n) => this.flag(n, 3, false));
      this.hover = next;
      const cur = this.mates(next);
      cur.forEach((n) => this.flag(n, 3, true));
      this.maskDirty = true;
      if (!this.fx) { old.concat(cur).forEach((n) => this.paint(n)); this.dirty = true; }
    }

    /* simple glow for browsers that cannot run the film pipeline */
    paint(node) {
      const lvl = this.same(node, this.sel) ? 2 : (this.same(node, this.hover) ? 1 : 0);
      node.body.children.forEach((o) => {
        const m = o.material;
        if (!o.isMesh || m.userData.keep || !m.emissive) return;
        if (lvl) m.emissive.set(this.accent); else m.emissive.setHex(0x000000);
        m.emissiveIntensity = lvl === 2 ? 0.22 : (lvl === 1 ? 0.1 : 0);
      });
    }

    /* ---------- camera ---------- */
    measure() {
      const box = this.box;
      this.root.updateMatrixWorld(true);
      box.makeEmpty();
      for (let i = 0; i < this.pick.length; i += 1) {
        const m = this.pick[i];
        this.tb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
        box.union(this.tb);
      }
      if (box.isEmpty()) return;
      const lift = this.root.position.y;
      const s = box.getSize(this.size);
      this.liftG = GAP - (box.min.y - lift);
      box.getCenter(this.goalT);
      this.goalT.y += this.liftG - lift;
      /* fit the gun into the part of the picture that no panel covers */
      const w = this.w || 1;
      const h = this.h || 1;
      const ins = this.inset;
      const fw = Math.max(w * 0.3, w - ins.l - ins.r);
      const fh = Math.max(h * 0.3, h - ins.t - ins.b);
      const tv = Math.tan(this.cam.fov * RAD / 2);
      /* a small gun is not blown up to fill the picture: nothing is framed tighter than a 30 x 17 cm box,
         so a pistol still looks like a pistol next to the tools on the bench. Hand-sized things (throwables)
         bring their own, smaller box in def.frame. */
      const fr = (this.def && this.def.frame) || [30, 17];
      const sx = Math.max(s.x, fr[0]);
      const sy = Math.max(s.y, fr[1]);
      /* a little air left and right; more above and below, where the title and the buttons sit */
      this.goalD = Math.max((sx / 2) / (tv * fw / h) * 1.17, (sy / 2) / (tv * fh / h) * 1.5) + s.z / 2 + 6;
      this.shiftXG = (w - fw) > 0 ? clamp((ins.l - ins.r) / 2, -(w - fw) / 2, (w - fw) / 2) : 0;
      this.shiftYG = (h - fh) > 0 ? clamp((ins.t - ins.b) / 2, -(h - fh) / 2, (h - fh) / 2) : 0;
    }

    /* tell the scene which strips of the picture are hidden under panels (CSS px from each edge) */
    setInsets(l, r, t, b) {
      const ins = this.inset;
      const a = [Math.max(0, +l || 0), Math.max(0, +r || 0), Math.max(0, +t || 0), Math.max(0, +b || 0)];
      if (ins.l === a[0] && ins.r === a[1] && ins.t === a[2] && ins.b === a[3]) return;
      ins.l = a[0];
      ins.r = a[1];
      ins.t = a[2];
      ins.b = a[3];
      this.boxDirty = true;
      this.dirty = true;
    }

    /* lens shift: slide the picture so the gun sits in the free middle, plus the sub-pixel
       jitter used while the still picture is refined */
    viewShift(jx, jy) {
      const cam = this.cam;
      const bx = this.buf.x;
      const by = this.buf.y;
      const sx = this.w ? -this.shiftX * bx / this.w : 0;
      const sy = this.h ? -this.shiftY * by / this.h : 0;
      if (bx && by && (sx || sy || jx || jy)) cam.setViewOffset(bx, by, sx + jx, sy + jy, bx, by);
      else if (cam.view && cam.view.enabled) cam.clearViewOffset();
    }

    approach(dt) {
      const snap = this.snap;
      this.snap = false;
      const k = snap ? 1 : 1 - Math.exp(-dt * 5.5);
      const kc = snap ? 1 : 1 - Math.exp(-dt * 16);
      let ch = snap;
      if (this.target.distanceToSquared(this.goalT) > 1e-5) { this.target.lerp(this.goalT, k); ch = true; }
      if (Math.abs(this.goalD - this.dist) > 0.005) { this.dist += (this.goalD - this.dist) * k; ch = true; }
      if (Math.abs(this.liftG - this.lift) > 0.002) {
        this.lift += (this.liftG - this.lift) * k;
        this.root.position.y = this.lift;
        this.shadowDirty = true;
        this.boxDirty = true;
        ch = true;
      }
      if (Math.abs(this.thetaG - this.theta) > 1e-4) { this.theta += (this.thetaG - this.theta) * kc; ch = true; }
      if (Math.abs(this.phiG - this.phi) > 1e-4) { this.phi += (this.phiG - this.phi) * kc; ch = true; }
      if (Math.abs(this.zoomG - this.zoom) > 1e-4) { this.zoom += (this.zoomG - this.zoom) * kc; ch = true; }
      if (this.shiftX !== this.shiftXG || this.shiftY !== this.shiftYG) {
        const near = Math.abs(this.shiftXG - this.shiftX) < 0.3 && Math.abs(this.shiftYG - this.shiftY) < 0.3;
        this.shiftX = near ? this.shiftXG : this.shiftX + (this.shiftXG - this.shiftX) * k;
        this.shiftY = near ? this.shiftYG : this.shiftY + (this.shiftYG - this.shiftY) * k;
        ch = true;
      }
      if (ch) {
        const d = this.dist * this.zoom;
        const sp = Math.sin(this.phi);
        const t = this.target;
        this.cam.position.set(t.x + d * sp * Math.sin(this.theta), Math.max(1.2, t.y + d * Math.cos(this.phi)), t.z + d * sp * Math.cos(this.theta));
        this.cam.lookAt(t);
        this.cam.updateMatrixWorld();
        /* looking from behind the bench? take the wall away so it does not block the view */
        const show = this.cam.position.z > this.center.z - 80;
        if (this.wall.visible !== show) {
          this.wall.visible = show;
          this.shadowDirty = true;
        }
      }
      return ch;
    }

    zoomBy(f) { this.zoomG = clamp(this.zoomG * f, 0.28, 2.6); }

    resetView() {
      const turns = Math.round((this.theta - this.home[0]) / TAU);
      this.thetaG = this.home[0] + turns * TAU;
      this.phiG = this.home[1];
      this.zoomG = 1;
    }

    /* named views: 'side', 'three', 'top', 'front', 'rear' */
    setView(name) {
      const turns = Math.round(this.theta / TAU) * TAU;
      const v = { side: [0, 1.5], three: this.home, top: [0, 0.22], front: [1.25, 1.3], rear: [-1.3, 1.3], left: [Math.PI, 1.5] }[name];
      if (!v) return;
      this.thetaG = turns + v[0];
      this.phiG = v[1];
      this.zoomG = 1;
    }

    setSpin(on) { this.spin = !!on; }

    pickAt(cx, cy) {
      const r = this.canvas.getBoundingClientRect();
      if (!r.width || !r.height) return '';
      this.ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      this.ray.setFromCamera(this.ndc, this.cam);
      const hits = this.ray.intersectObjects(this.pick, false);
      return hits.length ? (hits[0].object.userData.node || '') : '';
    }

    bind() {
      const c = this.canvas;
      const pts = new Map();
      let pinch = 0;
      const onDown = (e) => {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 1) this.down = { x: e.clientX, y: e.clientY, moved: false };
        else if (this.down) this.down.moved = true;
        pinch = 0;
        try { c.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
        c.style.cursor = 'grabbing';
      };
      const onMove = (e) => {
        const p = pts.get(e.pointerId);
        if (p && pts.size >= 2) {
          p.x = e.clientX;
          p.y = e.clientY;
          const a = Array.from(pts.values());
          const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
          if (pinch > 0 && d > 0) this.zoomBy(pinch / d);
          pinch = d;
          return;
        }
        if (this.down && p) {
          const dx = e.clientX - this.down.x;
          const dy = e.clientY - this.down.y;
          if (!this.down.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
          this.down.moved = true;
          this.down.x = e.clientX;
          this.down.y = e.clientY;
          this.thetaG -= dx * 0.008;
          this.phiG = clamp(this.phiG - dy * 0.006, 0.2, 1.53);
          return;
        }
        this.ptr = { x: e.clientX, y: e.clientY };
      };
      const onUp = (e) => {
        pts.delete(e.pointerId);
        const d = this.down;
        if (pts.size === 0) this.down = null;
        pinch = 0;
        try { c.releasePointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
        c.style.cursor = this.hover ? 'pointer' : 'grab';
        if (d && !d.moved && pts.size === 0 && this.cb.onPick) this.cb.onPick(this.pickAt(e.clientX, e.clientY));
      };
      const onCancel = (e) => {
        pts.delete(e.pointerId);
        if (pts.size === 0) this.down = null;
        pinch = 0;
        c.style.cursor = 'grab';
      };
      const onLeave = () => {
        this.ptr = null;
        if (!this.down) this.setHover('');
      };
      const onWheel = (e) => {
        e.preventDefault();
        this.zoomBy(Math.exp(e.deltaY * 0.0012));
      };
      c.addEventListener('pointerdown', onDown);
      c.addEventListener('pointermove', onMove);
      c.addEventListener('pointerup', onUp);
      c.addEventListener('pointercancel', onCancel);
      c.addEventListener('pointerleave', onLeave);
      c.addEventListener('wheel', onWheel, { passive: false });
      this.off = () => {
        c.removeEventListener('pointerdown', onDown);
        c.removeEventListener('pointermove', onMove);
        c.removeEventListener('pointerup', onUp);
        c.removeEventListener('pointercancel', onCancel);
        c.removeEventListener('pointerleave', onLeave);
        c.removeEventListener('wheel', onWheel);
      };
    }

    /* ---------- drawing ---------- */
    resize(w, h, pr) {
      const r = this.renderer;
      this.w = w;
      this.h = h;
      this.pr = pr;
      r.setPixelRatio(pr);
      r.setSize(w, h, false);
      this.cam.clearViewOffset();
      this.cam.aspect = w / h;
      this.cam.updateProjectionMatrix();
      r.getDrawingBufferSize(this.buf);
      if (this.fx) this.fx.setSize(this.buf.x, this.buf.y);
      this.jittered = false;
      this.viewShift(0, 0);
      this.boxDirty = true;
      this.dirty = true;
    }

    frame(now) {
      if (this.dead) return;
      this.raf = requestAnimationFrame(this.tick);
      const raw = (now - this.last) / 1000;
      this.last = now;
      const dt = clamp(raw, 0, 0.05);
      const c = this.canvas;
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (!w || !h) return;
      const pr = Math.min(window.devicePixelRatio || 1, 2) * this.prScale;
      if (w !== this.w || h !== this.h || pr !== this.pr) this.resize(w, h, pr);

      let changed = this.dirty;
      this.dirty = false;
      let moving = false;
      for (let i = 0; i < this.nodes.length; i += 1) {
        const n = this.nodes[i];
        if (n.t === n.target) continue;
        moving = true;
        if (n.delay > 0) { n.delay -= dt; continue; }
        const step = dt / 0.6;
        n.t = n.t < n.target ? Math.min(n.target, n.t + step) : Math.max(n.target, n.t - step);
        this.place(n);
      }
      if (moving) { this.boxDirty = true; this.shadowDirty = true; changed = true; }
      if (this.spin && !this.down) this.thetaG += dt * 0.35;
      if (this.boxDirty) { this.boxDirty = false; this.measure(); }
      if (this.approach(dt)) changed = true;
      if (this.ptr && !this.down) {
        const id = this.pickAt(this.ptr.x, this.ptr.y);
        this.ptr = null;
        if (id !== this.hover) {
          this.setHover(id);
          c.style.cursor = id ? 'pointer' : 'grab';
        }
      }
      if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt / 0.5); changed = true; }

      if (changed) {
        /* too slow while moving? draw fewer pixels (ignores the slow ticks of a hidden tab) */
        if (this.acc < 2 && raw < 0.1) {
          this.slow = raw > 0.034 ? this.slow + 1 : Math.max(0, this.slow - 2);
          if (this.slow > 50 && this.prScale > 0.6) { this.prScale = Math.max(0.6, this.prScale - 0.15); this.slow = 0; }
        }
        this.acc = 0;
      }
      if (this.acc >= ACC) {
        if (this.maskDirty && this.fx) this.present();
        this.maskDirty = false;
        return;
      }
      this.draw();
    }

    params(n) {
      const F = this.look.fx;
      const o = this.fxo;
      const s = this.size;
      const dir = this.v.copy(this.target).sub(this.cam.position);
      const d = dir.length();
      dir.multiplyScalar(1 / (d || 1));
      const f = this.fade;
      o.n = n;
      o.seed = n;
      o.ao = true;
      o.aoRadius = 2.4;
      o.aoPower = 1.0;
      o.dof = this.dofOn;
      o.dofAmount = F.dof;
      o.focus = d;
      o.range = Math.abs(dir.x) * s.x / 2 + Math.abs(dir.y) * s.y / 2 + Math.abs(dir.z) * s.z / 2 + 3;
      o.exposure = F.exposure * this.expo * f * f * (3 - 2 * f);
      o.bloom = F.bloom;
      o.vignette = F.vignette;
      o.grain = F.grain;
      o.contrast = F.contrast;
      o.sat = F.sat;
      o.ca = F.ca;
      o.warm = F.warm;
      o.accent = this.accent;
      o.sel = !!this.sel;
      o.hover = !!this.hover;
      o.edges = this.edges;
      return o;
    }

    drawMask() {
      const r = this.renderer;
      const scene = this.scene;
      const cam = this.cam;
      const bg = scene.background;
      const auto = r.autoClear;
      scene.background = null;
      r.setRenderTarget(this.fx.rtMask);
      r.setClearColor(0x000000, 0);
      r.clear();
      r.autoClear = false;
      if (this.sel) {
        cam.layers.set(2);
        scene.overrideMaterial = this.maskR;
        r.render(scene, cam);
      }
      if (this.hover) {
        cam.layers.set(3);
        scene.overrideMaterial = this.maskG;
        r.render(scene, cam);
      }
      cam.layers.set(0);
      scene.overrideMaterial = null;
      scene.background = bg;
      r.autoClear = auto;
    }

    present() {
      if (this.jittered) { this.viewShift(0, 0); this.jittered = false; }
      if (this.sel || this.hover) this.drawMask();
      this.fx.final(this.params(ACC));
    }

    draw() {
      const r = this.renderer;
      const fx = this.fx;
      const cam = this.cam;
      const n = this.acc;
      const L = this.look;
      if (fx && n > 0) {
        this.viewShift(halton(n, 2) - 0.5, halton(n, 3) - 0.5);
        this.jittered = true;
      } else {
        this.viewShift(0, 0);
        this.jittered = false;
      }
      /* the main light is a small glowing disc, not a point: sample a new spot on it each frame */
      let ox = 0;
      let oy = 0;
      if (fx && n > 0) {
        const a = halton(n, 5) * TAU;
        const rr = Math.sqrt(halton(n, 7)) * L.sun.size * SUN_DIST;
        ox = Math.cos(a) * rr;
        oy = Math.sin(a) * rr;
      }
      this.key.position.copy(this.center).addScaledVector(this.sunDir, SUN_DIST).addScaledVector(this.sunU, ox).addScaledVector(this.sunV, oy);
      if (this.shadowDirty || n > 0 || this.lightOff) r.shadowMap.needsUpdate = true;
      this.lightOff = n > 0;
      if (this.shadowDirty) {
        this.shadowDirty = false;
        this.drawContact();
      }
      if (fx) {
        if ((this.sel || this.hover) && (n === 0 || this.maskDirty)) this.drawMask();
        this.maskDirty = false;
        fx.render(this.scene, cam, this.params(n));
        this.acc = n + 1;
      } else {
        r.setRenderTarget(null);
        r.render(this.scene, cam);
        this.maskDirty = false;
        this.acc = ACC;
      }
    }

    snapshot() {
      try { return this.canvas.toDataURL('image/png'); } catch (e) { return ''; }
    }

    dispose() {
      this.dead = true;
      cancelAnimationFrame(this.raf);
      if (this.off) this.off();
      try {
        this.clear();
        this.scene.traverse((o) => {
          if (!o.isMesh) return;
          if (o.geometry) o.geometry.dispose();
          if (o.material && o.material.dispose) o.material.dispose();
        });
        if (this.cs) {
          this.cs.a.dispose();
          this.cs.b.dispose();
          this.cs.mat.dispose();
          this.cs.blur.dispose();
        }
        this.maskR.dispose();
        this.maskG.dispose();
        if (this.fx) this.fx.dispose();
        this.quad.dispose();
        if (this.envRT) this.envRT.dispose();
        this.tex.dispose();
        this.renderer.dispose();
      } catch (e) { /* nothing left to clean */ }
    }
  }

  GS.Engine = Engine;
  GS.LOOKS = LOOKS;
  GS.LOOK_ORDER = LOOK_ORDER;
})();
