/* Gunsmith Bench · film pipeline.
   The scene is drawn into a floating-point (HDR) buffer, then:
   ambient occlusion -> depth of field -> frame accumulation -> bloom -> AgX film curve, grade, vignette, grain.
   While nothing moves, frames are averaged (camera, light and sample patterns shift a little each frame),
   which turns the picture into a clean, soft-shadowed still within about a second. */
(function () {
  'use strict';
  const GS = window.GS = window.GS || {};

  const VS = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';

  const DEPTH = [
    'uniform sampler2D tDepth;',
    'uniform vec4 uProj;',
    'uniform vec2 uPOff;',
    'float viewZ( vec2 uv ) { float d = texture2D( tDepth, uv ).x; return uProj.x * uProj.y / ( uProj.y - d * ( uProj.y - uProj.x ) ); }',
    'vec3 viewPos( vec2 uv ) { float z = viewZ( uv ); return vec3( ( uv * 2.0 - 1.0 + uPOff ) * uProj.zw * z, - z ); }'
  ].join('\n');

  const COC = [
    'uniform vec4 uFocus;',
    'float cocOf( float z ) { float d = z - uFocus.x; float e = max( abs( d ) - uFocus.y, 0.0 ); return clamp( sign( d ) * e / z * uFocus.z, - uFocus.w, uFocus.w ); }'
  ].join('\n');

  const AOMIX = [
    'uniform sampler2D tAo;',
    'uniform float uAoMix;',
    'vec3 applyAo( vec3 c, float ao ) { float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ); float k = 1.0 - smoothstep( 2.0, 9.0, l ) * 0.85; return c * mix( 1.0, ao, uAoMix * k ); }'
  ].join('\n');

  /* scalable ambient obscurance (McGuire et al.), normals rebuilt from depth */
  const FS_AO = [
    DEPTH,
    'uniform vec2 uTexel;',
    'uniform vec4 uAo;',
    'varying vec2 vUv;',
    'float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }',
    'void main() {',
    '  if ( texture2D( tDepth, vUv ).x >= 0.99999 ) { gl_FragColor = vec4( 1.0 ); return; }',
    '  vec3 p = viewPos( vUv );',
    '  vec3 pr = viewPos( vUv + vec2( uTexel.x, 0.0 ) );',
    '  vec3 pl = viewPos( vUv - vec2( uTexel.x, 0.0 ) );',
    '  vec3 pu = viewPos( vUv + vec2( 0.0, uTexel.y ) );',
    '  vec3 pd = viewPos( vUv - vec2( 0.0, uTexel.y ) );',
    '  vec3 dx = abs( pr.z - p.z ) < abs( p.z - pl.z ) ? pr - p : p - pl;',
    '  vec3 dy = abs( pu.z - p.z ) < abs( p.z - pd.z ) ? pu - p : p - pd;',
    '  vec3 n = normalize( cross( dx, dy ) );',
    '  float R = uAo.x;',
    '  float rUv = min( R / ( - p.z * uProj.w * 2.0 ), 0.12 );',
    '  float ang = ign( gl_FragCoord.xy + uAo.w * 7.31 ) * 6.2831853;',
    '  float asp = uTexel.x / uTexel.y;',
    '  float sum = 0.0;',
    '  for ( int i = 0; i < AO_N; i ++ ) {',
    '    float t = ( float( i ) + 0.5 ) / float( AO_N );',
    '    float a = ang + t * 6.2831853 * AO_TURNS;',
    '    vec2 o = vec2( cos( a ) * asp, sin( a ) ) * t * rUv;',
    '    vec3 v = viewPos( vUv + o ) - p;',
    '    float vv = dot( v, v );',
    '    float vn = dot( v, n );',
    '    float f = max( R * R - vv, 0.0 );',
    '    sum += f * f * f * max( ( vn - uAo.z ) / ( vv + 0.01 ), 0.0 );',
    '  }',
    '  float ao = max( 0.0, 1.0 - sum * uAo.y * 5.0 / ( float( AO_N ) * R * R * R * R * R * R ) );',
    '  gl_FragColor = vec4( ao, ao, ao, 1.0 );',
    '}'
  ].join('\n');

  /* depth-aware blur, one direction */
  const FS_AOBLUR = [
    DEPTH,
    'uniform sampler2D tAo;',
    'uniform vec2 uDir;',
    'varying vec2 vUv;',
    'void main() {',
    '  float z0 = viewZ( vUv );',
    '  float tol = 0.012 * z0 + 0.25;',
    '  float sum = texture2D( tAo, vUv ).r * 0.227027;',
    '  float ws = 0.227027;',
    '  float gw[ 4 ];',
    '  gw[ 0 ] = 0.1945946; gw[ 1 ] = 0.1216216; gw[ 2 ] = 0.054054; gw[ 3 ] = 0.016216;',
    '  for ( int i = 0; i < 4; i ++ ) {',
    '    for ( int s = 0; s < 2; s ++ ) {',
    '      vec2 uv = vUv + uDir * ( float( i ) + 1.0 ) * ( s == 0 ? 1.0 : - 1.0 );',
    '      float dz = ( viewZ( uv ) - z0 ) / tol;',
    '      float w = gw[ i ] * exp( - dz * dz );',
    '      sum += texture2D( tAo, uv ).r * w;',
    '      ws += w;',
    '    }',
    '  }',
    '  gl_FragColor = vec4( vec3( sum / ws ), 1.0 );',
    '}'
  ].join('\n');

  /* half-size colour with the blur size (circle of confusion) in alpha: + behind the focus band, - in front */
  const FS_DOFPRE = [
    DEPTH, COC, AOMIX,
    'uniform sampler2D tColor;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec3 c = applyAo( texture2D( tColor, vUv ).rgb, texture2D( tAo, vUv ).r );',
    '  gl_FragColor = vec4( min( c, vec3( 32.0 ) ), cocOf( viewZ( vUv ) ) );',
    '}'
  ].join('\n');

  /* single-pass bokeh gather on a golden-angle disc (after D. Gustafsson) */
  const FS_DOFBLUR = [
    'uniform sampler2D tHalf;',
    'uniform vec2 uTexel;',
    'uniform vec2 uBokeh;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec4 c0 = texture2D( tHalf, vUv );',
    '  float centre = abs( c0.a );',
    '  vec3 col = c0.rgb;',
    '  float tot = 1.0;',
    '  for ( int i = 0; i < DOF_N; i ++ ) {',
    '    float fi = float( i ) + 1.0;',
    '    float r = sqrt( fi / float( DOF_N ) ) * uBokeh.x;',
    '    float a = fi * 2.39996323 + uBokeh.y;',
    '    vec4 s = texture2D( tHalf, vUv + vec2( cos( a ), sin( a ) ) * uTexel * r );',
    '    float ss = abs( s.a );',
    '    if ( s.a > c0.a ) ss = clamp( ss, 0.0, centre * 2.0 );',
    '    float m = smoothstep( r - 0.5, r + 0.5, ss );',
    '    col += mix( col / tot, s.rgb, m );',
    '    tot += 1.0;',
    '  }',
    '  gl_FragColor = vec4( col / tot, centre );',
    '}'
  ].join('\n');

  const FS_COMP = [
    DEPTH, COC, AOMIX,
    'uniform sampler2D tColor;',
    'uniform sampler2D tDof;',
    'uniform float uDofOn;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec3 c = applyAo( texture2D( tColor, vUv ).rgb, texture2D( tAo, vUv ).r );',
    '  if ( uDofOn > 0.5 ) {',
    '    float coc = abs( cocOf( viewZ( vUv ) ) );',
    '    vec4 b = texture2D( tDof, vUv );',
    '    c = mix( c, b.rgb, smoothstep( 0.7, 2.6, coc ) );',
    '  }',
    '  gl_FragColor = vec4( c, 1.0 );',
    '}'
  ].join('\n');

  const FS_ACC = [
    'uniform sampler2D tCur;',
    'uniform sampler2D tPrev;',
    'uniform float uW;',
    'varying vec2 vUv;',
    'void main() { gl_FragColor = mix( texture2D( tPrev, vUv ), texture2D( tCur, vUv ), uW ); }'
  ].join('\n');

  const FS_BPRE = [
    'uniform sampler2D tSrc;',
    'uniform vec2 uTexel;',
    'uniform vec3 uThr;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec3 c = texture2D( tSrc, vUv + uTexel * vec2( - 0.5, - 0.5 ) ).rgb + texture2D( tSrc, vUv + uTexel * vec2( 0.5, - 0.5 ) ).rgb + texture2D( tSrc, vUv + uTexel * vec2( - 0.5, 0.5 ) ).rgb + texture2D( tSrc, vUv + uTexel * vec2( 0.5, 0.5 ) ).rgb;',
    '  c = min( c * 0.25, vec3( 48.0 ) );',
    '  float br = max( c.r, max( c.g, c.b ) ) * uThr.z;',
    '  float soft = clamp( br - uThr.x + uThr.y, 0.0, 2.0 * uThr.y );',
    '  soft = soft * soft / ( 4.0 * uThr.y + 1e-4 );',
    '  gl_FragColor = vec4( c * max( soft, br - uThr.x ) / max( br, 1e-4 ), 1.0 );',
    '}'
  ].join('\n');

  const FS_BDOWN = [
    'uniform sampler2D tSrc;',
    'uniform vec2 uTexel;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec3 c = texture2D( tSrc, vUv ).rgb * 4.0;',
    '  c += texture2D( tSrc, vUv - uTexel ).rgb + texture2D( tSrc, vUv + uTexel ).rgb;',
    '  c += texture2D( tSrc, vUv + vec2( uTexel.x, - uTexel.y ) ).rgb + texture2D( tSrc, vUv - vec2( uTexel.x, - uTexel.y ) ).rgb;',
    '  gl_FragColor = vec4( c / 8.0, 1.0 );',
    '}'
  ].join('\n');

  const FS_BUP = [
    'uniform sampler2D tSrc;',
    'uniform sampler2D tAdd;',
    'uniform vec2 uTexel;',
    'varying vec2 vUv;',
    'void main() {',
    '  vec3 c = texture2D( tSrc, vUv + vec2( - uTexel.x * 2.0, 0.0 ) ).rgb + texture2D( tSrc, vUv + vec2( uTexel.x * 2.0, 0.0 ) ).rgb;',
    '  c += texture2D( tSrc, vUv + vec2( 0.0, uTexel.y * 2.0 ) ).rgb + texture2D( tSrc, vUv + vec2( 0.0, - uTexel.y * 2.0 ) ).rgb;',
    '  c += ( texture2D( tSrc, vUv + uTexel ).rgb + texture2D( tSrc, vUv - uTexel ).rgb + texture2D( tSrc, vUv + vec2( uTexel.x, - uTexel.y ) ).rgb + texture2D( tSrc, vUv + vec2( - uTexel.x, uTexel.y ) ).rgb ) * 2.0;',
    '  gl_FragColor = vec4( c / 12.0 + texture2D( tAdd, vUv ).rgb, 1.0 );',
    '}'
  ].join('\n');

  /* AgX tone curve: constants as in three.js r160 (after Filament / Blender), plus a small "look" step */
  const FS_FINAL = [
    DEPTH,
    'uniform sampler2D tColor;',
    'uniform sampler2D tBloom;',
    'uniform sampler2D tMask;',
    'uniform vec2 uTexel;',
    'uniform vec4 uTone;',
    'uniform vec4 uGrade;',
    'uniform vec3 uWarm;',
    'uniform vec3 uAccent;',
    'uniform vec4 uOut;',
    'varying vec2 vUv;',
    'const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3( vec3( 1.6605, - 0.1246, - 0.0182 ), vec3( - 0.5876, 1.1329, - 0.1006 ), vec3( - 0.0728, - 0.0083, 1.1187 ) );',
    'const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3( vec3( 0.6274, 0.0691, 0.0164 ), vec3( 0.3293, 0.9195, 0.0880 ), vec3( 0.0433, 0.0113, 0.8956 ) );',
    'vec3 agxDefaultContrastApprox( vec3 x ) {',
    '  vec3 x2 = x * x;',
    '  vec3 x4 = x2 * x2;',
    '  return + 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;',
    '}',
    'vec3 agx( vec3 color ) {',
    '  const mat3 AgXInsetMatrix = mat3( vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ), vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ), vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 ) );',
    '  const mat3 AgXOutsetMatrix = mat3( vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ), vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ), vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 ) );',
    '  const float AgxMinEv = - 12.47393;',
    '  const float AgxMaxEv = 4.026069;',
    '  color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;',
    '  color = AgXInsetMatrix * color;',
    '  color = max( color, 1e-10 );',
    '  color = log2( color );',
    '  color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );',
    '  color = clamp( color, 0.0, 1.0 );',
    '  color = agxDefaultContrastApprox( color );',
    '  float luma = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );',
    '  color = pow( max( color, vec3( 0.0 ) ), vec3( uGrade.x ) );',
    '  color = luma + uGrade.y * ( color - luma );',
    '  color = AgXOutsetMatrix * color;',
    '  color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );',
    '  color = LINEAR_REC2020_TO_LINEAR_SRGB * color;',
    '  return clamp( color, 0.0, 1.0 );',
    '}',
    'float hash( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * 0.1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }',
    'void main() {',
    '  vec2 cc = vUv - 0.5;',
    '  float r2 = dot( cc, cc );',
    '  vec2 off = cc * r2 * uGrade.w;',
    '  vec3 c = vec3( texture2D( tColor, vUv + off ).r, texture2D( tColor, vUv ).g, texture2D( tColor, vUv - off ).b );',
    '  c += texture2D( tBloom, vUv ).rgb * uTone.y;',
    '  c *= uTone.x;',
    '  float vg = 1.0 + r2 * uTone.z * 2.2;',
    '  c /= vg * vg;',
    '  c *= uWarm;',
    '  c = agx( c );',
    '  c = mix( c * 12.92, 1.055 * pow( c, vec3( 0.41666 ) ) - 0.055, step( 0.0031308, c ) );',
    '  float lum = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );',
    '  float g = hash( gl_FragCoord.xy + uOut.w * 61.7 ) + hash( gl_FragCoord.yx * 1.37 + uOut.w * 17.3 ) - 1.0;',
    '  c += g * uTone.w * ( 1.0 - 0.55 * lum );',
    '  if ( uOut.z > 0.5 ) {',
    '    float z0 = viewZ( vUv );',
    '    float lap = abs( viewZ( vUv + vec2( uTexel.x, 0.0 ) ) + viewZ( vUv - vec2( uTexel.x, 0.0 ) ) + viewZ( vUv + vec2( 0.0, uTexel.y ) ) + viewZ( vUv - vec2( 0.0, uTexel.y ) ) - 4.0 * z0 );',
    '    c = mix( c, vec3( 0.6, 0.65, 0.7 ), smoothstep( 0.0025, 0.012, lap / z0 ) * 0.6 );',
    '  }',
    '  if ( uOut.x > 0.0 ) {',
    '    vec2 m0 = texture2D( tMask, vUv ).rg;',
    '    vec2 mx = m0;',
    '    for ( int i = 0; i < 8; i ++ ) {',
    '      float a = float( i ) * 0.7853982;',
    '      vec2 d = vec2( cos( a ), sin( a ) ) * uTexel;',
    '      mx = max( mx, texture2D( tMask, vUv + d * 1.5 * uOut.x ).rg );',
    '      mx = max( mx, texture2D( tMask, vUv + d * 2.9 * uOut.x ).rg );',
    '    }',
    '    vec2 edge = clamp( mx - m0, 0.0, 1.0 );',
    '    c += uAccent * m0.r * 0.03;',
    '    c = mix( c, uAccent, edge.g * 0.5 * uOut.y );',
    '    c = mix( c, uAccent, edge.r * 0.96 );',
    '  }',
    '  c += ( hash( gl_FragCoord.xy * 0.71 + 3.1 ) - 0.5 ) / 255.0;',
    '  gl_FragColor = vec4( c, 1.0 );',
    '}'
  ].join('\n');

  const LEVELS = 6;

  class FX {
    constructor(T, renderer, quality) {
      this.T = T;
      this.r = renderer;
      this.q = quality || { ao: 14, turns: 7, dof: 44, samples: 4 };
      this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
      this.quad = new T.Mesh(g, null);
      this.quad.frustumCulled = false;
      this.scene = new T.Scene();
      this.scene.add(this.quad);
      this.white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      this.white.needsUpdate = true;
      this.w = 0;
      this.h = 0;
      this.cur = 0;
      this.t = [];
      this.uDepth = { value: null };
      this.uProj = { value: new T.Vector4(1, 100, 1, 1) };
      /* off-centre part of the lens (the picture can be shifted sideways under the panels) */
      this.uPOff = { value: new T.Vector2(0, 0) };
      this.uFocus = { value: new T.Vector4(100, 20, 0, 0) };
      this.uFocusH = { value: new T.Vector4(100, 20, 0, 0) };
      this.uAoMix = { value: 1 };
      this.uAoTex = { value: this.white };
      const mk = (fs, uniforms, defines) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: uniforms, defines: defines || {}, depthTest: false, depthWrite: false, toneMapped: false });
      const V2 = () => ({ value: new T.Vector2() });
      this.mAo = mk(FS_AO, { tDepth: this.uDepth, uProj: this.uProj, uPOff: this.uPOff, uTexel: V2(), uAo: { value: new T.Vector4(2.6, 1, 0.05, 0) } }, { AO_N: this.q.ao, AO_TURNS: this.q.turns.toFixed(1) });
      this.mAoBlur = mk(FS_AOBLUR, { tDepth: this.uDepth, uProj: this.uProj, uPOff: this.uPOff, tAo: { value: null }, uDir: V2() });
      this.mDofPre = mk(FS_DOFPRE, { tDepth: this.uDepth, uProj: this.uProj, uPOff: this.uPOff, uFocus: this.uFocusH, tAo: this.uAoTex, uAoMix: this.uAoMix, tColor: { value: null } });
      this.mDofBlur = mk(FS_DOFBLUR, { tHalf: { value: null }, uTexel: V2(), uBokeh: V2() }, { DOF_N: this.q.dof });
      this.mComp = mk(FS_COMP, { tDepth: this.uDepth, uProj: this.uProj, uPOff: this.uPOff, uFocus: this.uFocus, tAo: this.uAoTex, uAoMix: this.uAoMix, tColor: { value: null }, tDof: { value: null }, uDofOn: { value: 1 } });
      this.mAcc = mk(FS_ACC, { tCur: { value: null }, tPrev: { value: null }, uW: { value: 1 } });
      this.mBPre = mk(FS_BPRE, { tSrc: { value: null }, uTexel: V2(), uThr: { value: new T.Vector3(1, 0.6, 1) } });
      this.mBDown = mk(FS_BDOWN, { tSrc: { value: null }, uTexel: V2() });
      this.mBUp = mk(FS_BUP, { tSrc: { value: null }, tAdd: { value: null }, uTexel: V2() });
      this.mFinal = mk(FS_FINAL, {
        tDepth: this.uDepth, uProj: this.uProj, uPOff: this.uPOff, tColor: { value: null }, tBloom: { value: null }, tMask: { value: null }, uTexel: V2(),
        uTone: { value: new T.Vector4(1, 0.5, 0.22, 0.03) }, uGrade: { value: new T.Vector4(1.15, 1.15, 0, 0.012) },
        uWarm: { value: new T.Vector3(1, 1, 1) }, uAccent: { value: new T.Color(0xffb000) }, uOut: { value: new T.Vector4(0, 0, 0, 0) }
      });
      this.mats = [this.mAo, this.mAoBlur, this.mDofPre, this.mDofBlur, this.mComp, this.mAcc, this.mBPre, this.mBDown, this.mBUp, this.mFinal];
    }

    setSize(w, h) {
      if (w === this.w && h === this.h) return;
      this.freeTargets();
      const T = this.T;
      this.w = w;
      this.h = h;
      const make = (ww, hh, type, o) => {
        const t = new T.WebGLRenderTarget(Math.max(1, ww), Math.max(1, hh), Object.assign({ type: type, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false }, o || {}));
        this.t.push(t);
        return t;
      };
      const H = T.HalfFloatType;
      const B = T.UnsignedByteType;
      const depth = new T.DepthTexture(w, h);
      depth.type = T.UnsignedIntType;
      depth.minFilter = T.NearestFilter;
      depth.magFilter = T.NearestFilter;
      this.depth = depth;
      this.rtScene = make(w, h, H, { samples: this.q.samples, depthBuffer: true, depthTexture: depth });
      this.rtAo = [make(w, h, B), make(w, h, B)];
      const hw = Math.ceil(w / 2);
      const hh = Math.ceil(h / 2);
      this.rtDof = [make(hw, hh, H), make(hw, hh, H)];
      this.rtComp = make(w, h, H);
      this.rtAcc = [make(w, h, H), make(w, h, H)];
      this.rtMask = make(w, h, B, { samples: 4 });
      this.down = [];
      this.up = [];
      let bw = hw;
      let bh = hh;
      for (let i = 0; i < LEVELS; i += 1) {
        this.down.push(make(bw, bh, H));
        if (i < LEVELS - 1) this.up.push(make(bw, bh, H));
        bw = Math.ceil(bw / 2);
        bh = Math.ceil(bh / 2);
      }
      this.uDepth.value = depth;
      this.cur = 0;
      this.src = null;
    }

    pass(mat, target) {
      this.quad.material = mat;
      this.r.setRenderTarget(target);
      this.r.render(this.scene, this.cam);
    }

    /* o: { n, ao, aoRadius, aoPower, dof, focus, range, bloom, exposure, vignette, grain, contrast, sat, ca, warm[3], accent, sel, hover, edges } */
    render(scene, cam, o) {
      const r = this.r;
      const w = this.w;
      const h = this.h;
      r.setRenderTarget(this.rtScene);
      r.render(scene, cam);
      const pe = cam.projectionMatrix.elements;
      this.uProj.value.set(cam.near, cam.far, 1 / pe[0], 1 / pe[5]);
      this.uPOff.value.set(pe[8], pe[9]);

      if (o.ao) {
        const u = this.mAo.uniforms;
        u.uTexel.value.set(1 / w, 1 / h);
        u.uAo.value.set(o.aoRadius, o.aoPower, 0.05, o.n);
        this.pass(this.mAo, this.rtAo[0]);
        const b = this.mAoBlur.uniforms;
        b.tAo.value = this.rtAo[0].texture;
        b.uDir.value.set(1 / w, 0);
        this.pass(this.mAoBlur, this.rtAo[1]);
        b.tAo.value = this.rtAo[1].texture;
        b.uDir.value.set(0, 1 / h);
        this.pass(this.mAoBlur, this.rtAo[0]);
        this.uAoTex.value = this.rtAo[0].texture;
      } else {
        this.uAoTex.value = this.white;
      }
      this.uAoMix.value = o.ao ? 1 : 0;

      const k = h * 0.034 * (o.dofAmount == null ? 1 : o.dofAmount);
      const mx = h * 0.017;
      this.uFocus.value.set(o.focus, o.range, k, mx);
      this.uFocusH.value.set(o.focus, o.range, k / 2, mx / 2);
      if (o.dof) {
        this.mDofPre.uniforms.tColor.value = this.rtScene.texture;
        this.pass(this.mDofPre, this.rtDof[0]);
        const d = this.mDofBlur.uniforms;
        d.tHalf.value = this.rtDof[0].texture;
        d.uTexel.value.set(1 / this.rtDof[0].width, 1 / this.rtDof[0].height);
        d.uBokeh.value.set(mx / 2, o.n * 0.731);
        this.pass(this.mDofBlur, this.rtDof[1]);
      }
      const c = this.mComp.uniforms;
      c.tColor.value = this.rtScene.texture;
      c.tDof.value = this.rtDof[1].texture;
      c.uDofOn.value = o.dof ? 1 : 0;
      this.pass(this.mComp, this.rtComp);

      const prev = this.cur;
      this.cur = 1 - this.cur;
      const a = this.mAcc.uniforms;
      a.tCur.value = this.rtComp.texture;
      a.tPrev.value = this.rtAcc[prev].texture;
      a.uW.value = 1 / (o.n + 1);
      this.pass(this.mAcc, this.rtAcc[this.cur]);
      const src = this.rtAcc[this.cur];

      const bp = this.mBPre.uniforms;
      bp.tSrc.value = src.texture;
      bp.uTexel.value.set(1 / w, 1 / h);
      bp.uThr.value.set(1.0, 0.7, o.exposure);
      this.pass(this.mBPre, this.down[0]);
      for (let i = 1; i < LEVELS; i += 1) {
        const u = this.mBDown.uniforms;
        u.tSrc.value = this.down[i - 1].texture;
        u.uTexel.value.set(1 / this.down[i - 1].width, 1 / this.down[i - 1].height);
        this.pass(this.mBDown, this.down[i]);
      }
      let low = this.down[LEVELS - 1];
      for (let i = LEVELS - 2; i >= 0; i -= 1) {
        const u = this.mBUp.uniforms;
        u.tSrc.value = low.texture;
        u.tAdd.value = this.down[i].texture;
        u.uTexel.value.set(0.5 / low.width, 0.5 / low.height);
        this.pass(this.mBUp, this.up[i]);
        low = this.up[i];
      }

      this.src = src;
      this.final(o);
    }

    /* last step only: film curve, grade and the selection outline. Cheap, so a hover never restarts the picture. */
    final(o) {
      const src = this.src;
      if (!src) return;
      const f = this.mFinal.uniforms;
      f.tColor.value = src.texture;
      f.tBloom.value = this.up[0].texture;
      f.tMask.value = this.rtMask.texture;
      f.uTexel.value.set(1 / this.w, 1 / this.h);
      f.uTone.value.set(o.exposure, o.bloom / LEVELS, o.vignette, o.grain);
      f.uGrade.value.set(o.contrast, o.sat, 0, o.ca);
      f.uWarm.value.set(o.warm[0], o.warm[1], o.warm[2]);
      f.uAccent.value.set(o.accent).convertLinearToSRGB();
      f.uOut.value.set((o.sel || o.hover) ? Math.max(1, this.h / 900) : 0, o.hover ? 1 : 0, o.edges ? 1 : 0, o.seed || 0);
      this.pass(this.mFinal, null);
    }

    freeTargets() {
      this.t.forEach((t) => t.dispose());
      this.t = [];
      if (this.depth) { this.depth.dispose(); this.depth = null; }
    }

    dispose() {
      this.freeTargets();
      this.mats.forEach((m) => m.dispose());
      this.quad.geometry.dispose();
      this.white.dispose();
    }
  }

  /* one full-screen triangle, for small helper passes outside the main pipeline */
  class Quad {
    constructor(T) {
      this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
      this.mesh = new T.Mesh(g, null);
      this.mesh.frustumCulled = false;
      this.scene = new T.Scene();
      this.scene.add(this.mesh);
    }

    pass(renderer, mat, target) {
      this.mesh.material = mat;
      renderer.setRenderTarget(target);
      renderer.render(this.scene, this.cam);
    }

    dispose() { this.mesh.geometry.dispose(); }
  }

  GS.FX = FX;
  GS.Quad = Quad;
  GS.QUAD_VS = VS;
})();
