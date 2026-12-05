/* Gunsmith Bench · materials.
   Physically based finishes (anodised aluminium, phosphate steel, blued steel, polymer, walnut ...)
   with a shader add-on that puts wear where real wear happens: bright metal on sharp outer edges,
   rubbed patches and single scratches on flats, grime in inner corners, dust on faces that look up. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};

  const FRAG_PARS = [
    'uniform sampler2D uGsNoise;',
    'uniform sampler2D uGsScr;',
    'uniform vec3 uGsAmt;',
    'uniform float uGsSeed;',
    'uniform vec3 uGsWearCol;',
    'uniform vec2 uGsWearMR;',
    'uniform vec4 uGsEdge;',
    'uniform vec2 uGsVar;',
    'varying vec2 vGsUv;'
  ].join('\n');

  const FRAG_MAIN = [
    'vec2 gsUv = vGsUv + vec2( uGsSeed * 7.13, uGsSeed * 3.71 );',
    'vec4 gsN = texture2D( uGsNoise, gsUv * 0.085 );',
    'float gsFine = texture2D( uGsNoise, gsUv * 0.57 ).r;',
    'float gsScr = texture2D( uGsScr, gsUv * 0.105 ).r;',
    /* how sharply the surface turns, in 1/cm: + on outer edges, - in inner corners */
    'vec3 gsDnx = dFdx( nonPerturbedNormal );',
    'vec3 gsDny = dFdy( nonPerturbedNormal );',
    'vec3 gsDpx = dFdx( vViewPosition );',
    'vec3 gsDpy = dFdy( vViewPosition );',
    'float gsCurv = - ( dot( gsDnx, gsDpx ) + dot( gsDny, gsDpy ) ) / ( dot( gsDpx, gsDpx ) + dot( gsDpy, gsDpy ) + 1e-7 );',
    'float gsW = uGsAmt.x;',
    'float gsOn = smoothstep( 0.0, 0.06, gsW );',
    'float gsEdgeM = smoothstep( uGsEdge.x, uGsEdge.y, gsCurv * ( 0.35 + 1.3 * gsW ) + ( gsN.g - 0.55 ) * uGsEdge.z ) * gsOn;',
    'float gsRub = smoothstep( 0.80 - 0.42 * gsW, 0.97 - 0.3 * gsW, gsN.b * 0.65 + gsN.g * 0.35 ) * gsW;',
    'float gsScrM = smoothstep( 0.3, 0.85, gsScr ) * uGsEdge.w * gsW * ( 0.35 + 0.65 * gsN.b );',
    'float gsWearM = clamp( max( gsEdgeM, max( gsRub * 0.09, gsScrM ) ), 0.0, 1.0 );',
    'diffuseColor.rgb *= 1.0 + ( gsN.g - 0.5 ) * uGsVar.y * 2.0 + ( gsFine - 0.5 ) * uGsVar.y;',
    'roughnessFactor *= 1.0 + ( gsN.b - 0.5 ) * uGsVar.x * 2.0 + ( gsFine - 0.5 ) * uGsVar.x;',
    /* handling marks: slightly smoother, greasy areas */
    'float gsSm = smoothstep( 0.56, 0.8, gsN.a ) * ( 0.22 + 0.5 * gsW );',
    'roughnessFactor *= ( 1.0 - 0.4 * gsSm ) * ( 1.0 - 0.45 * gsRub );',
    'diffuseColor.rgb = mix( diffuseColor.rgb, uGsWearCol, gsWearM );',
    'metalnessFactor = mix( metalnessFactor, uGsWearMR.x, gsWearM );',
    'roughnessFactor = mix( roughnessFactor, uGsWearMR.y, gsWearM );',
    'float gsCav = smoothstep( 0.5, 3.5, - gsCurv ) * uGsAmt.z;',
    'diffuseColor.rgb *= 1.0 - 0.5 * gsCav;',
    'roughnessFactor = mix( roughnessFactor, 0.92, gsCav * 0.6 );',
    'vec3 gsUp = inverseTransformDirection( normal, viewMatrix );',
    'float gsDust = smoothstep( 0.45, 0.98, gsUp.y ) * uGsAmt.y * ( 0.3 + 0.7 * gsN.g );',
    'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.2, 0.185, 0.165 ), gsDust * 0.3 );',
    'metalnessFactor *= 1.0 - gsDust * 0.7;',
    'roughnessFactor = clamp( mix( roughnessFactor, 0.95, gsDust * 0.7 ), 0.045, 1.0 );'
  ].join('\n');

  const FRAG_AO = [
    'float gsAo = 1.0 - 0.55 * smoothstep( 0.4, 4.0, - gsCurv );',
    'reflectedLight.indirectDiffuse *= gsAo;',
    'reflectedLight.indirectSpecular *= gsAo;'
  ].join('\n');

  function hook(shader) {
    const u = this.userData.gs;
    Object.keys(u).forEach((k) => { shader.uniforms[k] = u[k]; });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGsUv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGsUv = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_PARS)
      .replace('#include <lights_physical_fragment>', FRAG_MAIN + '\n#include <lights_physical_fragment>')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + FRAG_AO);
  }
  function cacheKey() { return 'gs-surface-1'; }

  /* c colour · m metalness · r roughness · n micro normal map (ns strength) · map colour texture
     w what shows where the finish is worn off [colour, metalness, roughness]
     e edge wear [starts at, full at, break-up, scratch gain] · v [roughness variation, colour variation]
     cc clearcoat, ccr clearcoat roughness */
  const SURF = {
    alu: { c: 0x34363a, m: 0.62, r: 0.43, n: 'nGrain', ns: 0.3, w: [0xc8cbcf, 1, 0.34], e: [1.7, 4.2, 2.6, 0.55], v: [0.22, 0.1] },
    steel: { c: 0x383a3e, m: 0.9, r: 0.5, n: 'nGrain', ns: 0.45, w: [0xa5a9ae, 1, 0.32], e: [1.5, 4.0, 2.6, 0.7], v: [0.25, 0.12] },
    blued: { c: 0x1c2230, m: 1, r: 0.26, n: 'nBrush', ns: 0.1, w: [0xb3b7bd, 1, 0.28], e: [1.6, 4.2, 2.4, 0.8], v: [0.3, 0.08] },
    black: { c: 0x232427, m: 0.6, r: 0.48, n: 'nGrain', ns: 0.3, w: [0x90949a, 1, 0.38], e: [1.8, 4.4, 2.6, 0.45], v: [0.22, 0.1] },
    bare: { c: 0xb7babf, m: 1, r: 0.3, n: 'nBrush', ns: 0.22, w: [0xdadcdf, 1, 0.18], e: [1.5, 4.0, 2.4, 0.6], v: [0.35, 0.06] },
    chrome: { c: 0xd2d4d7, m: 1, r: 0.1, n: null, ns: 0, w: [0xe6e7e9, 1, 0.1], e: [3, 8, 2, 0.4], v: [0.3, 0.03] },
    stamped: { c: 0x303236, m: 0.8, r: 0.45, n: 'nCast', ns: 0.14, w: [0xa9adb2, 1, 0.3], e: [1.5, 4.0, 2.6, 0.8], v: [0.28, 0.12] },
    brass: { c: 0xd9b86c, m: 1, r: 0.28, n: 'nBrush', ns: 0.1, w: [0xf0dc9e, 1, 0.2], e: [2, 5, 2, 0.5], v: [0.3, 0.08] },
    copper: { c: 0xc68a5c, m: 1, r: 0.3, n: 'nBrush', ns: 0.1, w: [0xf2c6a0, 1, 0.22], e: [2, 5, 2, 0.5], v: [0.3, 0.08] },
    poly: { c: 0x222326, m: 0, r: 0.58, n: 'nPoly', ns: 0.5, w: [0x3d3e41, 0, 0.4], e: [2.0, 5.0, 2.4, 0.35], v: [0.18, 0.08] },
    grip: { c: 0x1d1e20, m: 0, r: 0.74, n: 'nStipple', ns: 1, w: [0x35363a, 0, 0.5], e: [2.2, 5.5, 2.4, 0.2], v: [0.15, 0.06] },
    ribbed: { c: 0x202123, m: 0, r: 0.64, n: 'nRib', ns: 0.9, w: [0x3a3b3e, 0, 0.45], e: [2.2, 5.5, 2.4, 0.25], v: [0.15, 0.06] },
    knurl: { c: 0x26272a, m: 0.7, r: 0.46, n: 'nKnurl', ns: 1, w: [0x9a9ea3, 1, 0.34], e: [1.8, 4.4, 2.4, 0.4], v: [0.2, 0.08] },
    rubber: { c: 0x151516, m: 0, r: 0.86, n: 'nCast', ns: 0.5, w: [0x2c2c2e, 0, 0.8], e: [2.2, 5.5, 2.2, 0.3], v: [0.12, 0.05] },
    wood: { c: 0xffffff, map: 'wood', m: 0, r: 0.5, n: 'nWood', ns: 0.7, cc: 0.3, ccr: 0.35, w: [0xb8946a, 0, 0.82], e: [1.8, 5.0, 2.0, 0.6], v: [0.25, 0.1] },
    bakelite: { c: 0x6a2c16, m: 0, r: 0.34, n: 'nPoly', ns: 0.12, cc: 0.4, ccr: 0.25, w: [0x8a5a3c, 0, 0.6], e: [2.0, 5.0, 2.2, 0.5], v: [0.3, 0.22] },
    /* the bench */
    benchWood: { c: 0xffffff, map: 'bench', m: 0, r: 0.56, n: 'nBench', ns: 0.8, cc: 0.14, ccr: 0.5, w: [0xc9a57a, 0, 0.85], e: [2.2, 6, 2, 0.35], v: [0.3, 0.06], env: 0.9 },
    benchMat: { c: 0xffffff, map: 'mat', m: 0, r: 0.74, n: 'nPoly', ns: 0.35, w: [0x9ab0a6, 0, 0.6], e: [9, 12, 0, 0.5], v: [0.2, 0.05] },
    benchSteel: { c: 0x1d2024, m: 0.6, r: 0.5, n: 'nCast', ns: 0.4, w: [0xa0a4a9, 1, 0.35], e: [1.8, 4.4, 2.6, 0.5], v: [0.25, 0.1] },
    cloth: { c: 0xd9d5c9, m: 0, r: 0.95, n: 'nCloth', ns: 1, w: [0x8c8a82, 0, 0.95], e: [9, 12, 0, 0], v: [0.05, 0.2] },
    /* soft kit carried on a gun: a heavy olive weave, and black cloth tape */
    webbing: { c: 0x4a4e3a, m: 0, r: 0.93, n: 'nCloth', ns: 1, w: [0x77796a, 0, 0.95], e: [9, 12, 0, 0], v: [0.06, 0.18] },
    tape: { c: 0x1a1a1c, m: 0, r: 0.88, n: 'nCloth', ns: 0.7, w: [0x3b3b3d, 0, 0.92], e: [9, 12, 0, 0], v: [0.08, 0.12] },
    paper: { c: 0xe6e0d0, m: 0, r: 0.8, n: 'nGrain', ns: 0.3, w: [0xb9b29c, 0, 0.9], e: [9, 12, 0, 0.1], v: [0.1, 0.08] },
    toolRed: { c: 0x9a1d16, m: 0, r: 0.42, n: 'nPoly', ns: 0.15, w: [0x5c1a16, 0, 0.6], e: [2.2, 5.5, 2.4, 0.5], v: [0.25, 0.1] },
    toolAmber: { c: 0xb86a12, m: 0, r: 0.3, n: null, ns: 0, cc: 0.6, ccr: 0.1, w: [0x7a4a14, 0, 0.6], e: [2.5, 6, 2.4, 0.4], v: [0.25, 0.1] },
    toolBlue: { c: 0x1d3f6e, m: 0, r: 0.4, n: 'nPoly', ns: 0.15, w: [0x16263c, 0, 0.6], e: [2.2, 5.5, 2.4, 0.4], v: [0.25, 0.1] },
    toolGreen: { c: 0x1c4a39, m: 0, r: 0.34, n: null, ns: 0, cc: 0.6, ccr: 0.14, w: [0x8a8d90, 1, 0.4], e: [2.2, 5.5, 2.4, 0.5], v: [0.25, 0.08] },
    toolOlive: { c: 0x4a5138, m: 0.2, r: 0.56, n: 'nCast', ns: 0.3, w: [0x9a9d98, 1, 0.4], e: [1.8, 4.6, 2.6, 0.6], v: [0.25, 0.1] },
    pegboard: { c: 0xffffff, map: 'peg', m: 0, r: 0.8, n: 'nPoly', ns: 0.25, w: [0xcbb08a, 0, 0.85], e: [4, 9, 2, 0.25], v: [0.15, 0.06] },
    plaster: { c: 0x8d8a82, m: 0, r: 0.93, n: 'nCast', ns: 0.7, w: [0xb5b1a8, 0, 0.95], e: [9, 12, 0, 0.1], v: [0.08, 0.1] },
    shellRed: { c: 0x8e1b16, m: 0, r: 0.42, n: 'nRib', ns: 0.35, w: [0x5c1814, 0, 0.6], e: [2.5, 6, 2.2, 0.4], v: [0.2, 0.1] },
    /* throwables: painted steel bodies and cans (the colour finishes re-colour it; chips show bare steel) */
    paint: { c: 0x26282b, m: 0.1, r: 0.56, n: 'nCast', ns: 0.22, w: [0x9a9ea3, 1, 0.36], e: [1.5, 4.0, 2.6, 0.8], v: [0.25, 0.1] },
    leather: { c: 0x5a3b24, m: 0, r: 0.7, n: 'nCast', ns: 0.55, w: [0x8a6a4a, 0, 0.86], e: [2.0, 5.0, 2.2, 0.4], v: [0.22, 0.16] },
    cord: { c: 0x8f7c58, m: 0, r: 0.92, n: 'nCloth', ns: 1, w: [0x6d6048, 0, 0.95], e: [9, 12, 0, 0], v: [0.06, 0.2] },
    rag: { c: 0xb9b3a2, m: 0, r: 0.9, n: 'nCloth', ns: 1, w: [0x8a8474, 0, 0.95], e: [9, 12, 0, 0], v: [0.08, 0.26] },
    tack: { c: 0x2c3526, m: 0, r: 0.34, n: 'nStipple', ns: 0.7, cc: 0.55, ccr: 0.22, w: [0x4a5440, 0, 0.6], e: [2.4, 6, 2.2, 0.2], v: [0.3, 0.1] },
    /* melee weapons: pale handle wood, a dark fingerboard wood, woven composite, white cloth tape, black leather,
       and a gloss paint that the colour finishes re-colour */
    ash: { c: 0xffffff, map: 'ash', m: 0, r: 0.5, n: 'nAsh', ns: 0.5, cc: 0.25, ccr: 0.4, w: [0xc9ad82, 0, 0.85], e: [1.8, 5.0, 2.0, 0.6], v: [0.25, 0.08] },
    ebony: { c: 0x6e594b, map: 'wood', m: 0, r: 0.42, n: 'nWood', ns: 0.5, cc: 0.3, ccr: 0.3, w: [0x8a745e, 0, 0.8], e: [1.8, 5.0, 2.0, 0.6], v: [0.25, 0.1] },
    carbon: { c: 0x17181a, m: 0.3, r: 0.34, n: 'nCloth', ns: 0.3, cc: 0.9, ccr: 0.12, w: [0x4a4b4e, 0, 0.55], e: [2.2, 5.5, 2.4, 0.3], v: [0.15, 0.05] },
    tapeW: { c: 0xd4d0c2, m: 0, r: 0.9, n: 'nCloth', ns: 0.7, w: [0x9a968a, 0, 0.92], e: [9, 12, 0, 0], v: [0.08, 0.14] },
    leatherB: { c: 0x1d1b1a, m: 0, r: 0.62, n: 'nCast', ns: 0.55, w: [0x4a4440, 0, 0.8], e: [2.0, 5.0, 2.2, 0.4], v: [0.22, 0.1] },
    gloss: { c: 0x17181b, m: 0.1, r: 0.3, n: null, ns: 0, cc: 1, ccr: 0.06, w: [0x9a9a96, 0, 0.6], e: [2.4, 6, 2.2, 0.3], v: [0.18, 0.05] }
  };
  SURF.woodR = SURF.wood;
  /* gloss lacquer in fixed colours (guitar bodies, sticks, paddles): it keeps its colour whatever the finish is */
  const LACQUER = { lqRed: 0x84150f, lqBlue: 0x1b4a8a, lqWhite: 0xe2ded2, lqBlack: 0x101012, lqAmber: 0xb0651c, lqGreen: 0x2f6b4f, lqYellow: 0xdcae22 };
  Object.keys(LACQUER).forEach((k) => {
    SURF[k] = { c: LACQUER[k], m: 0, r: 0.28, n: null, ns: 0, cc: 1, ccr: 0.06, w: [0xbfa37a, 0, 0.7], e: [2.4, 6, 2.2, 0.3], v: [0.18, 0.05] };
  });
  /* marking paint for bands, caps and tubes: it keeps its colour whatever the finish is.
     mkCrimson is the deep red of painted tools (fire axes, crowbars, pipe wrenches). */
  const MARK = { mkYellow: 0xd6b23a, mkWhite: 0xe4e1d6, mkRed: 0xc23a2a, mkGreen: 0x3f9a4c, mkViolet: 0x7d4fb8, mkBlue: 0x2c5a9a, mkOrange: 0xe07b1a, mkGrey: 0x70767c, mkCrimson: 0x8c1812 };
  Object.keys(MARK).forEach((k) => {
    SURF[k] = { c: MARK[k], m: 0, r: 0.5, n: 'nCast', ns: 0.18, w: [0x8c9095, 1, 0.4], e: [1.6, 4.2, 2.6, 0.7], v: [0.22, 0.1] };
  });

  /* Bottle glass and the liquid in the bottle (the key 'fill') are see-through. Each is drawn as a tint that darkens
     whatever is behind it: that does not bend the view, but it never sorts wrongly and costs no extra pass.
     The tint changes with the angle of the surface to the eye. Each entry is [colour, strength at the rim, how far in
     from the rim the change reaches]. Glass is a thin wall, so it shows most at the rim, where you look along the wall.
     The liquid shows most through the middle, where the way through it is longest. */
  const TINT = { tintAmber: [0x94500f, 2.4, 0.6], tintGreen: [0x2a6a36, 2.4, 0.6], tintClear: [0xc2d5d4, 3.2, 0.6], fill: [0xc27518, 0.35, 1] };
  const TINT_VS = 'varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }';
  const TINT_FS = 'uniform vec3 tint; uniform vec2 k; varying vec3 vN; varying vec3 vV; void main() { float nv = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(pow(tint, vec3(mix(k.x, 1.0, smoothstep(0.0, k.y, nv)))), 1.0);\n#include <colorspace_fragment>\n}';
  /* the glass gets its shine as a second layer on top. That layer also carries a faint colour of its own,
     so lit glass does not go black in front of a dark wall */
  const SHINE = { shineAmber: 0x2c1503, shineGreen: 0x08210e, shineClear: 0x0d1111 };
  /* things that give off light: [colour, strength]. glow = light sticks and coils, led = small signal lights */
  const GLOW = {
    glowGreen: [0x3cff6e, 1.5], glowOrange: [0xff8a1e, 1.7], glowBlue: [0x2e9bff, 1.9], glowRed: [0xff3322, 1.7],
    glowCyan: [0x22e0ff, 3.4], glowViolet: [0xa64dff, 3.6], glowAmber: [0xffb020, 3.2], glowWhite: [0xfff1dc, 1.9],
    ledRed: [0xff2a1a, 11], ledGreen: [0x30ff60, 9], ledBlue: [0x3aa0ff, 11], ledAmber: [0xffa51e, 10]
  };

  /* whole-gun colour finishes: each one re-colours the listed surfaces */
  const FINISH = {
    black: { label: 'Black', swatch: '#1f2023', set: {} },
    earth: { label: 'Dark earth', swatch: '#8b7658', set: { alu: { c: 0x86725a, m: 0.2, r: 0.6 }, poly: { c: 0x7c6a53 }, grip: { c: 0x736249 }, ribbed: { c: 0x7c6a53 }, paint: { c: 0x9b8763 }, gloss: { c: 0x9b8763 } } },
    olive: { label: 'Olive', swatch: '#4d5342', set: { alu: { c: 0x4c5241, m: 0.2, r: 0.6 }, poly: { c: 0x464c3c }, grip: { c: 0x3f4536 }, ribbed: { c: 0x464c3c }, paint: { c: 0x4b5237 }, gloss: { c: 0x4b5237 } } },
    grey: { label: 'Tungsten', swatch: '#6d7073', set: { alu: { c: 0x66696d, m: 0.55, r: 0.5 }, stamped: { c: 0x5c5f63, m: 0.6, r: 0.48 }, poly: { c: 0x2a2c2f }, paint: { c: 0x676a6e, m: 0.35, r: 0.5 }, gloss: { c: 0x676a6e, m: 0.45 } } },
    steel: { label: 'Stainless', swatch: '#c0c3c7', set: { alu: { c: 0xb9bcc0, m: 1, r: 0.36 }, steel: { c: 0xadb0b4, m: 1, r: 0.34 }, blued: { c: 0xbdc0c4, m: 1, r: 0.3 }, stamped: { c: 0xb4b7bb, m: 1, r: 0.34 }, paint: { c: 0xb4b7bb, m: 1, r: 0.36, w: [0xdadcdf, 1, 0.2] }, gloss: { c: 0xc4c7cb, m: 1, r: 0.2, w: [0xdadcdf, 1, 0.2] } } },
    gold: { label: 'Gold', swatch: '#d9ad4e', set: { alu: { c: 0xf2c761, m: 1, r: 0.24, w: [0xfff0c0, 1, 0.18] }, steel: { c: 0xeec25c, m: 1, r: 0.26, w: [0xfff0c0, 1, 0.18] }, blued: { c: 0xf2c761, m: 1, r: 0.2, w: [0xfff0c0, 1, 0.16] }, stamped: { c: 0xf2c761, m: 1, r: 0.24, w: [0xfff0c0, 1, 0.18] }, paint: { c: 0xf2c761, m: 1, r: 0.24, w: [0xfff0c0, 1, 0.18] }, gloss: { c: 0xf2c761, m: 1, r: 0.2, w: [0xfff0c0, 1, 0.18] } } }
  };
  const FINISH_ORDER = ['black', 'earth', 'olive', 'grey', 'steel', 'gold'];

  class MatLib {
    constructor(T, tex) {
      this.T = T;
      this.tex = tex;
      /* x wear 0..1 · y dust · z grime in corners — one shared object, so a slider moves every part at once */
      this.amt = { value: new T.Vector3(0.25, 0.25, 0.6) };
      this.finish = 'black';
    }

    isWood(key) { return key === 'wood' || key === 'bakelite' || key === 'ash' || key === 'ebony'; }

    params(key) {
      const base = SURF[key];
      if (!base) return null;
      const f = FINISH[this.finish] || FINISH.black;
      const ov = f.set[key];
      return ov ? Object.assign({}, base, ov) : base;
    }

    make(key, seed) {
      const T = this.T;
      let m;
      const P = this.params(key);
      if (P) {
        m = this.surface(P, seed);
      } else if (key === 'slot') {
        m = new T.MeshStandardMaterial({ color: 0x050506, metalness: 0, roughness: 1 });
        m.envMapIntensity = 0.25;
        m.userData.keep = true;
      } else if (key === 'glass') {
        m = new T.MeshPhysicalMaterial({ color: 0x141a2e, metalness: 1, roughness: 0.03, iridescence: 1, iridescenceIOR: 1.7 });
        m.iridescenceThicknessRange = [180, 420];
        m.envMapIntensity = 1.5;
        m.userData.keep = true;
      } else if (key === 'glassR') {
        m = new T.MeshPhysicalMaterial({ color: 0x9a3a1a, metalness: 1, roughness: 0.04, iridescence: 0.6, iridescenceIOR: 1.5, emissive: 0x5a0e05, emissiveIntensity: 0.6, transparent: true, opacity: 0.82 });
        m.envMapIntensity = 1.5;
        m.userData.keep = true;
      } else if (key === 'lamp') {
        m = new T.MeshStandardMaterial({ color: 0xfff3d6, metalness: 0, roughness: 0.3, emissive: 0xfff0c8, emissiveIntensity: 9 });
        m.userData.keep = true;
      } else if (key === 'neonA' || key === 'neonB') {
        /* glowing sign tubes on the workshop wall */
        const glow = key === 'neonA' ? 0xff2d8f : 0x19c8ff;
        m = new T.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0, roughness: 0.4, emissive: glow, emissiveIntensity: 9 });
        m.userData.keep = true;
      } else if (key === 'laser') {
        m = new T.MeshStandardMaterial({ color: 0xff2a1a, metalness: 0, roughness: 0.3, emissive: 0xff2a1a, emissiveIntensity: 14 });
        m.userData.keep = true;
      } else if (key === 'beam') {
        m = new T.MeshBasicMaterial({ color: new T.Color(5, 0.22, 0.1), transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending });
        m.userData.keep = true;
        m.userData.ghost = true;
      } else if (TINT[key]) {
        const g = TINT[key];
        m = new T.ShaderMaterial({ uniforms: { tint: { value: new T.Color(g[0]) }, k: { value: new T.Vector2(g[1], g[2]) } }, vertexShader: TINT_VS, fragmentShader: TINT_FS, transparent: true, blending: T.MultiplyBlending });
        m.userData.keep = true;
        /* the liquid is drawn before the glass around it, and the shine last */
        m.userData.order = key === 'fill' ? 2 : 3;
      } else if (SHINE[key] != null) {
        m = new T.MeshPhysicalMaterial({ color: SHINE[key], metalness: 0, roughness: 0.045, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
        m.envMapIntensity = 1.25;
        m.userData.keep = true;
        m.userData.ghost = true;
        m.userData.order = 4;
      } else if (GLOW[key]) {
        const g = GLOW[key];
        m = new T.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0, roughness: 0.34, emissive: g[0], emissiveIntensity: g[1] });
        m.userData.keep = true;
      } else {
        m = this.surface(SURF.steel, seed);
      }
      m.userData.key = key;
      return m;
    }

    surface(P, seed) {
      const T = this.T;
      const o = { color: P.c, metalness: P.m, roughness: P.r };
      const nm = P.n ? this.tex.get(P.n) : null;
      if (nm) { o.normalMap = nm; o.normalScale = new T.Vector2(P.ns, P.ns); }
      if (P.map) { const t = this.tex.get(P.map); if (t) o.map = t; }
      let m;
      if (P.cc) {
        o.clearcoat = P.cc;
        o.clearcoatRoughness = P.ccr;
        m = new T.MeshPhysicalMaterial(o);
      } else {
        m = new T.MeshStandardMaterial(o);
      }
      if (P.env != null) m.envMapIntensity = P.env;
      m.userData.gs = {
        uGsNoise: { value: this.tex.get('noise') },
        uGsScr: { value: this.tex.get('scratch') },
        uGsAmt: this.amt,
        uGsSeed: { value: seed || 0 },
        uGsWearCol: { value: new T.Color(P.w[0]) },
        uGsWearMR: { value: new T.Vector2(P.w[1], P.w[2]) },
        uGsEdge: { value: new T.Vector4(P.e[0], P.e[1], P.e[2], P.e[3]) },
        uGsVar: { value: new T.Vector2(P.v[0], P.v[1]) }
      };
      m.onBeforeCompile = hook;
      m.customProgramCacheKey = cacheKey;
      return m;
    }

    /* re-colour an existing material after the finish changed (no shader rebuild) */
    restyle(m) {
      const P = this.params(m.userData.key);
      if (!P || !m.userData.gs) return;
      m.color.set(P.c);
      m.metalness = P.m;
      m.roughness = P.r;
      m.userData.gs.uGsWearCol.value.set(P.w[0]);
      m.userData.gs.uGsWearMR.value.set(P.w[1], P.w[2]);
    }
  }

  GS.MatLib = MatLib;
  GS.FINISH = FINISH;
  GS.FINISH_ORDER = FINISH_ORDER;
})();
