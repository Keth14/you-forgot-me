'use strict';
/* Miso's room in 3D: a furry bear cub, a window that follows the real clock, tea, yarn and a lamp. */
const Room = (() => {
  const T = THREE, PI = Math.PI, R = (a, b) => a + Math.random() * (b - a), V = (x, y, z) => new T.Vector3(x, y, z);
  const host = document.getElementById('scene'), cv = document.getElementById('room3d');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true }); }
  catch (e) { return { react() {}, rain() {}, turnAway() {}, onStroke() {}, give() {}, hum() {}, sleep() {}, breathe() {}, ok: false }; }
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1.3, .1, 30);
  const M = (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: .75 }, o));
  const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
  const add = (geo, mat, x = 0, y = 0, z = 0, p = scene) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const ball = (r, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 40, 30).scale(sx, sy, sz);

  /* ---------- the room ---------- */
  const hour = new Date().getHours(), time = hour < 5 || hour >= 20 ? 'night' : hour < 8 ? 'dawn' : hour < 17 ? 'day' : 'dusk';
  const SKY = { night: ['#070d22', '#1c2a4a', '#24344c'], dawn: ['#7d8fb8', '#f2bfa0', '#66786a'], day: ['#79b4dd', '#dcefee', '#6f9468'], dusk: ['#4d4a80', '#f4a266', '#4d5a4e'] }[time];
  scene.background = new T.Color('#1b2925');
  const wall = tex(512, 512, (c, w, h) => { c.fillStyle = '#4f6b5e'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 42) { c.fillStyle = '#ffffff09'; c.fillRect(x, 0, 18, h); } for (let i = 0; i < 9000; i++) { c.fillStyle = Math.random() < .5 ? '#0000000d' : '#ffffff0b'; c.fillRect(R(0, w), R(0, h), 2, 2); } });
  add(new T.PlaneGeometry(9, 5), M('#ffffff', { map: wall, roughness: .95 }), 0, 2.2, -1.5);
  const planks = tex(512, 512, (c, w, h) => { for (let x = 0; x < w; x += 64) { c.fillStyle = `hsl(26,38%,${R(27, 36)}%)`; c.fillRect(x, 0, 64, h); c.fillStyle = '#0005'; c.fillRect(x, 0, 2, h); for (let i = 0; i < 22; i++) { c.fillStyle = `rgba(40,20,8,${R(.08, .25)})`; c.fillRect(x + R(2, 60), R(0, h), 1, R(30, 150)); } } });
  add(new T.PlaneGeometry(9, 5), M('#ffffff', { map: planks, roughness: .6 }), 0, 0, 1).rotation.x = -PI / 2;
  add(new T.BoxGeometry(9, .12, .05), M('#c9bfa4'), 0, .06, -1.47);
  const skyCanvas = document.createElement('canvas'); skyCanvas.width = 384; skyCanvas.height = 256; const sc = skyCanvas.getContext('2d');
  const skyTex = new T.CanvasTexture(skyCanvas); skyTex.encoding = T.sRGBEncoding;
  add(new T.PlaneGeometry(1.9, 1.25), new T.MeshBasicMaterial({ map: skyTex, toneMapped: false }), 0, 1.55, -1.48);
  const stars = Array.from({ length: 60 }, () => [R(0, 384), R(0, 150), R(.5, 1.6), R(0, 7)]), drops = Array.from({ length: 90 }, () => [R(0, 420), R(0, 256), R(220, 360)]);
  let raining = false;
  function paintSky(t, dt) {
    const g = sc.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, raining ? '#4a5866' : SKY[0]); g.addColorStop(1, raining ? '#8c979b' : SKY[1]); sc.fillStyle = g; sc.fillRect(0, 0, 384, 256);
    if (!raining) {
      if (time === 'night') for (const s of stars) { sc.globalAlpha = .5 + .5 * Math.sin(t * 1.5 + s[3]); sc.fillStyle = '#fff'; sc.fillRect(s[0], s[1], s[2], s[2]); }
      sc.globalAlpha = 1; const sx = 292, sy = time === 'day' ? 55 : time === 'night' ? 60 : 150;
      const glow = sc.createRadialGradient(sx, sy, 4, sx, sy, 62); glow.addColorStop(0, time === 'night' ? '#fff8e0aa' : '#ffe2a0dd'); glow.addColorStop(1, '#ffe2a000'); sc.fillStyle = glow; sc.fillRect(sx - 62, sy - 62, 124, 124);
      sc.fillStyle = time === 'night' ? '#f4efd8' : '#fff0c4'; sc.beginPath(); sc.arc(sx, sy, 20, 0, PI * 2); sc.fill();
    }
    for (const [dy, col, amp] of [[182, SKY[2], 24], [214, '#263a30', 17]]) { sc.fillStyle = col; sc.beginPath(); sc.moveTo(0, 256); for (let x = 0; x <= 384; x += 12) sc.lineTo(x, dy + Math.sin(x / 54 + dy) * amp); sc.lineTo(384, 256); sc.fill(); }
    if (raining) { sc.strokeStyle = '#e8eef099'; sc.lineWidth = 1.4; for (const d of drops) { d[1] = (d[1] + d[2] * dt) % 270; sc.beginPath(); sc.moveTo(d[0] - d[1] * .15, d[1]); sc.lineTo(d[0] - d[1] * .15 - 2, d[1] + 13); sc.stroke(); } }
    skyTex.needsUpdate = true;
  }
  const frame = M('#e4dcc4', { roughness: .5 });
  for (const [w, h, x, y] of [[2.04, .1, 0, 2.21], [2.04, .12, 0, .9], [.1, 1.3, -.97, 1.55], [.1, 1.3, .97, 1.55], [.05, 1.3, 0, 1.55], [1.9, .05, 0, 1.6]]) add(new T.BoxGeometry(w, h, .09), frame, x, y, -1.45);
  const cloth = M('#c98a6a', { roughness: 1, side: T.DoubleSide });
  for (const s of [-1, 1]) { const g = new T.PlaneGeometry(.45, 1.75, 40, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), tie = 1 - Math.exp(-Math.pow((y + .25) * 3, 2)) * .5; p.setXYZ(i, x * tie + s * (1 - tie) * .2, y, Math.sin(x * 42) * .035); } g.computeVertexNormals(); add(g, cloth, s * 1.17, 1.48, -1.36); }
  add(new T.CylinderGeometry(.022, .022, 2.9, 10), M('#8a6a3a', { metalness: .5 }), 0, 2.38, -1.36).rotation.z = PI / 2;
  const rug = tex(512, 512, c => { ['#b5654a', '#e3d3ae', '#7f8f6c', '#e3d3ae', '#b5654a', '#d9a25f'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(256, 256, 254 - i * 40, 0, PI * 2); c.fill(); }); for (let i = 0; i < 16000; i++) { c.fillStyle = Math.random() < .5 ? '#0001' : '#fff1'; c.fillRect(R(0, 512), R(0, 512), 3, 1); } });
  add(new T.CircleGeometry(1.05, 64), M('#ffffff', { map: rug, roughness: 1 }), 0, .008, .05).rotation.x = -PI / 2;
  // side table and lamp
  const wood = M('#7a4a2b', { roughness: .45 });
  add(new T.CylinderGeometry(.32, .32, .05, 36), wood, 1.22, .5, -.75); add(new T.CylinderGeometry(.04, .06, .5, 16), wood, 1.22, .25, -.75);
  add(new T.SphereGeometry(.11, 24, 18), M('#4a7b82', { roughness: .2 }), 1.22, .63, -.75); add(new T.CylinderGeometry(.015, .015, .18, 8), wood, 1.22, .8, -.75);
  const lit = time === 'night' || time === 'dusk';
  add(new T.CylinderGeometry(.14, .25, .27, 36, 1, true), M('#f1d9a6', { side: T.DoubleSide, emissive: '#ffb95e', emissiveIntensity: lit ? .75 : .2 }), 1.22, .96, -.75).castShadow = false;
  const lamp = new T.PointLight('#ffb765', lit ? 1.3 : .35, 4, 1.6); lamp.position.set(1.15, .98, -.6); scene.add(lamp);
  // plant
  add(new T.CylinderGeometry(.19, .14, .34, 28), M('#b4623c', { roughness: .85 }), -1.25, .17, -.8); add(new T.CylinderGeometry(.205, .205, .05, 28), M('#c56f46'), -1.25, .35, -.8);
  const leafShape = new T.Shape(); leafShape.moveTo(0, 0); leafShape.bezierCurveTo(.13, .08, .12, .26, 0, .38); leafShape.bezierCurveTo(-.12, .26, -.13, .08, 0, 0);
  const leafGeo = new T.ShapeGeometry(leafShape, 10), greens = ['#3f7a43', '#56904a', '#2f6239'].map(c => M(c, { side: T.DoubleSide, roughness: .55 }));
  for (let i = 0; i < 26; i++) { const a = i * 2.4, h = .36 + i * .018, r = .13 - i * .003; const l = add(leafGeo, greens[i % 3], -1.25 + Math.cos(a) * r * .5, h, -.8 + Math.sin(a) * r * .5); l.rotation.set(R(-.3, .3), -a + PI / 2, Math.cos(a) * -.8 + R(-.2, .2), 'YXZ'); l.scale.setScalar(R(.65, 1)); }
  // tea and yarn
  const china = M('#f3ecdd', { roughness: .18 });
  function cup() { const g = new T.Group(); add(new T.CylinderGeometry(.085, .062, .12, 28, 1, true), M('#f3ecdd', { side: T.DoubleSide, roughness: .18 }), 0, .065, 0, g); add(new T.CircleGeometry(.062, 24), china, 0, .007, 0, g).rotation.x = -PI / 2; add(new T.CircleGeometry(.078, 24), M('#a5622a', { roughness: .15 }), 0, .1, 0, g).rotation.x = -PI / 2; add(new T.TorusGeometry(.035, .011, 8, 20), china, .095, .07, 0, g); scene.add(g); return g; }
  const myCup = cup(), hisCup = cup(); myCup.position.set(.52, 0, .72); hisCup.position.set(-.56, 0, .5);
  const soft = tex(64, 64, c => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const steam = Array.from({ length: 16 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: soft, transparent: true, opacity: 0, depthWrite: false })); s.userData = { u: i / 16, cup: i % 2 ? myCup : hisCup }; scene.add(s); return s; });
  const yarn = new T.Group(); scene.add(yarn); const wool = M('#d4574e', { roughness: 1 });
  add(new T.SphereGeometry(.115, 32, 24), wool, 0, 0, 0, yarn);
  for (let i = 0; i < 26; i++) add(new T.TorusGeometry(.116, .007, 6, 40), wool, 0, 0, 0, yarn).rotation.set(R(0, PI), R(0, PI), R(0, PI));
  const YARN = V(-.82, .125, .55); yarn.position.copy(YARN);
  add(new T.TubeGeometry(new T.CatmullRomCurve3([V(-.82, .02, .66), V(-1.02, .012, .8), V(-.8, .012, .92), V(-1.05, .012, 1.1)]), 40, .007, 6), wool);

  /* ---------- Miso ---------- */
  const noise = 'float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n';
  const furCache = {};
  function furMats(color, len) { // layers of hair, each a little further out and thinner
    const key = color + len; if (furCache[key]) return furCache[key];
    const N = 18;
    return furCache[key] = Array.from({ length: N + 1 }, (_, i) => {
      const h = i / N, m = M(color, { roughness: 1 });
      m.onBeforeCompile = s => {
        s.uniforms.uH = { value: h }; s.uniforms.uLen = { value: len };
        s.vertexShader = 'uniform float uH, uLen; varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; transformed += normal * uH * uLen; transformed.y -= uH * uH * uLen * .55;');
        s.fragmentShader = 'uniform float uH; varying vec3 vO;\n' + noise + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (uH > 0. && h31(floor(vO * 150.)) < uH * .92) discard;\ndiffuseColor.rgb *= mix(.62, 1.22, uH) * (.93 + .14 * h31(floor(vO * 38.)));');
      };
      m.customProgramCacheKey = () => 'fur'; return m;
    });
  }
  function furry(geo, color, len, x, y, z, parent) { const g = new T.Group(); g.position.set(x, y, z); furMats(color, len).forEach((m, i) => { const s = new T.Mesh(geo, m); s.castShadow = i === 0 || i === 9; s.receiveShadow = true; g.add(s); }); parent.add(g); return g; }
  const BROWN = '#96592c', CREAM = '#dfbd8c';
  const bear = new T.Group(); scene.add(bear);
  const torso = new T.Group(); bear.add(torso);
  furry(ball(.34, 1, 1.08, .88), BROWN, .05, 0, .37, 0, torso);
  furry(ball(.22, 1, 1.15, .5), CREAM, .032, 0, .33, .23, torso);
  const legs = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .24, .13, .14); g.rotation.y = s * .38; bear.add(g); furry(new T.CapsuleGeometry(.12, .22, 12, 28).rotateX(PI / 2), BROWN, .042, 0, 0, .13, g); add(ball(.085, 1, 1.05, .35), M('#e2b98c', { roughness: .9 }), 0, 0, .39, g); for (const k of [-1, 0, 1]) add(ball(.027, 1, 1, .5), M('#8a5a3c'), k * .057, .088 - Math.abs(k) * .02, .385, g); return g; });
  const arms = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .28, .54, .03); bear.add(g); furry(new T.CapsuleGeometry(.092, .22, 12, 28), BROWN, .042, s * .035, -.15, 0, g); return g; });
  const head = new T.Group(); head.position.set(0, .7, .02); bear.add(head);
  furry(ball(.34, 1.1, .97, .95), BROWN, .048, 0, .24, 0, head);
  const ears = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .27, .5, -.02); head.add(g); furry(ball(.12, 1, 1, .6), BROWN, .042, 0, .03, 0, g); furry(ball(.064, 1, 1, .4), CREAM, .012, 0, .02, .08, g); return g; });
  furry(ball(.14, 1.12, .82, .8), CREAM, .018, 0, .14, .29, head);
  add(ball(.052, 1.25, .85, .8), M('#2a1b17', { roughness: .25 }), 0, .19, .43, head);
  const dark = M('#3b231c', { roughness: .5 });
  const line = pts => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, .0085, 8), dark, 0, 0, 0, head);
  line([V(0, .16, .435), V(0, .11, .43)]);
  const smile = line([V(-.062, .12, .412), V(-.028, .09, .428), V(0, .11, .432), V(.028, .09, .428), V(.062, .12, .412)]);
  const mouth = add(ball(.032, 1.2, 1, .4), M('#6a2c28'), 0, .08, .41, head); mouth.visible = false; smile.castShadow = false;
  const eyes = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .13, .28, .352); head.add(g); add(ball(.043, 1, 1.12, .7), M('#140d0b', { roughness: .08 }), 0, 0, 0, g); add(ball(.012), new T.MeshBasicMaterial({ color: '#fff' }), .013, .018, .03, g); return g; });
  const shut = [-1, 1].map(s => { const m = add(new T.TorusGeometry(.04, .009, 8, 20, PI), dark, s * .13, .265, .37, head); m.visible = false; return m; });
  for (const s of [-1, 1]) add(new T.CircleGeometry(.05, 24), new T.MeshBasicMaterial({ color: '#e0705f', transparent: true, opacity: .28, depthWrite: false }), s * .22, .17, .352, head).rotation.y = s * .55;
  const tail = furry(ball(.085), BROWN, .05, 0, .2, -.32, bear);

  scene.add(new T.HemisphereLight(time === 'night' ? '#8ea0d8' : '#eaf2ff', '#5a3b28', time === 'night' ? .5 : .6));
  const sun = new T.DirectionalLight(time === 'night' ? '#aebcff' : time === 'day' ? '#fff0d8' : '#ffc08a', time === 'night' ? .4 : .7);
  sun.position.set(-1.8, 3, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.001; Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -1 }); scene.add(sun);
  const fill = new T.DirectionalLight('#ffe6cc', .12); fill.position.set(1.5, 1, 3); scene.add(fill);

  /* ---------- things you give him; they stay ---------- */
  const gifts = {};
  const G = (name, parent = scene) => { const g = new T.Group(); g.visible = false; parent.add(g); gifts[name] = g; return g; };
  { const g = G('scarf', bear), wool = M('#c4433a', { roughness: 1 }); add(new T.TorusGeometry(.215, .058, 14, 48), wool, 0, .66, .02, g).rotation.x = PI / 2 - .08;
    const tail = add(new T.BoxGeometry(.11, .3, .05), wool, .11, .5, .3, g); tail.rotation.z = .18; tail.rotation.x = -.1; for (const y of [.42, .5]) add(new T.BoxGeometry(.118, .025, .056), M('#f0d9a8'), .11 + (y - .5) * .18, y, .3 - (y - .5) * .1, g).rotation.z = .18; }
  { const g = G('blanket'), quilt = tex(256, 256, c => { const cols = ['#d98f7c', '#e8cf9a', '#8fae92', '#b7a0c8']; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = cols[(x + y * 3) % 4]; c.fillRect(x * 64, y * 64, 64, 64); c.strokeStyle = '#fff8'; c.setLineDash([5, 5]); c.strokeRect(x * 64 + 5, y * 64 + 5, 54, 54); } });
    const geo = new T.PlaneGeometry(1.02, .72, 40, 30).rotateX(-PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, .285 * Math.exp(-Math.pow(x / .4, 4)) * Math.exp(-Math.pow(z / .34, 4)) + Math.sin(x * 19 + z * 7) * .008 + .02); } geo.computeVertexNormals();
    add(geo, M('#ffffff', { map: quilt, roughness: 1, side: T.DoubleSide }), 0, 0, .43, g); }
  { const g = G('flower'); g.position.set(.82, 0, .3); add(new T.CylinderGeometry(.055, .08, .2, 24), M('#8fb8c9', { roughness: .15 }), 0, .1, 0, g);
    [[0, .44, '#fff6ee'], [-.07, .37, '#f7a8b8'], [.08, .39, '#ffd76a']].forEach(([x, y, col]) => { add(new T.CylinderGeometry(.006, .006, y - .15, 6), M('#4f8a57'), x / 2, (y + .15) / 2, 0, g); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; add(ball(.034, 1, .65, .35), M(col), x + Math.cos(a) * .042, y + Math.sin(a) * .042, 0, g).rotation.z = a; } add(ball(.022), M('#e8a825'), x, y, .014, g); }); }
  { const g = G('honey'); g.position.set(-.36, 0, .9); add(new T.CylinderGeometry(.085, .075, .14, 28), M('#e59a1a', { roughness: .12 }), 0, .07, 0, g); add(new T.CylinderGeometry(.092, .092, .035, 28), M('#f3ead2'), 0, .158, 0, g); add(new T.CylinderGeometry(.087, .082, .055, 28, 1, true), M('#f6e8c4'), 0, .07, 0, g); }
  { const g = G('book'); g.position.set(.34, .03, 1.0); g.rotation.y = -.35; add(new T.BoxGeometry(.27, .045, .2), M('#3f5f8a'), 0, 0, 0, g); add(new T.BoxGeometry(.255, .03, .19), M('#f4efe0'), .012, .001, .008, g); add(new T.BoxGeometry(.27, .008, .2), M('#3f5f8a'), 0, .024, 0, g); add(new T.BoxGeometry(.13, .004, .045), M('#e4cc8a'), 0, .03, 0, g); }
  { const g = G('balloon'); g.position.set(.7, 0, -.35); add(ball(.17, 1, 1.18, 1), M('#e86a6a', { roughness: .18 }), 0, 1.5, 0, g); add(new T.ConeGeometry(.03, .05, 12), M('#e86a6a'), 0, 1.285, 0, g);
    add(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 1.27, 0), V(.05, .9, .02), V(-.03, .45, 0), V(0, .01, 0)]), 30, .004, 5), M('#eee'), 0, 0, 0, g); }

  /* ---------- behaviour ---------- */
  const look = { x: 0, y: 0 }, act = { type: '', t: 9 };
  let away = 0, blink = 2, stroke = 0, strokeCb = () => {}, pointer = null;
  const DUR = { pet: 2, tea: 3, play: 2.6, gift: 2.4 };
  let humming = 0, asleep = false, breath = null, dim = 0;
  const ray = new T.Raycaster(), hit = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera); return ray.intersectObject(head, true).length > 0; };
  cv.addEventListener('pointerdown', e => { pointer = { x: e.clientX, y: e.clientY, d: 0, on: hit(e) }; });
  cv.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); look.x = (e.clientX - r.left) / r.width * 2 - 1; look.y = (e.clientY - r.top) / r.height * 2 - 1;
    if (!pointer || !pointer.on) return;
    pointer.d += Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y); pointer.x = e.clientX; pointer.y = e.clientY; stroke = .35;
    if (pointer.d > 110 && act.t > DUR.pet) { pointer.d = 0; strokeCb(); }
  });
  const up = () => { if (pointer && pointer.on && pointer.d < 8) strokeCb(); pointer = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { pointer = null; });

  const ease = (a, b, k) => a + (b - a) * k;
  function step(t, dt) {
    act.t += dt; blink -= dt; stroke -= dt;
    const d = DUR[act.type] || 1, on = act.t < d, u = on ? Math.sin(Math.min(1, act.t / d) * PI) : 0, hold = on ? Math.min(1, u * 1.8) : 0, type = on ? act.type : '';
    if (away > 0) away -= dt;
    humming -= dt; const hum = humming > 0 && !on;
    const k = Math.min(1, dt * 7), breathe = Math.sin(t * 1.9);
    bear.rotation.y = ease(bear.rotation.y, away > 0 ? PI : 0, Math.min(1, dt * 2.2));
    const deep = breath === null ? 0 : breath;
    torso.scale.set(1 + breathe * .008 + deep * .09, 1 + breathe * .014 + deep * .06, 1 + breathe * .012 + deep * .09);
    bear.rotation.x = ease(bear.rotation.x, asleep ? -.12 : 0, k); bear.rotation.z = ease(bear.rotation.z, hum ? Math.sin(t * 1.3) * .06 : 0, k);
    dim = ease(dim, asleep ? 1 : 0, Math.min(1, dt * 1.5)); renderer.toneMappingExposure = .9 - dim * .5; mouth.userData.hum = hum;
    gifts.balloon.position.y = Math.sin(t * 1.1) * .03; gifts.balloon.rotation.z = Math.sin(t * .8) * .03;
    bear.position.y = type === 'play' ? Math.abs(Math.sin(act.t * 7)) * .09 * hold : 0;
    const petting = type === 'pet' || stroke > 0, happy = petting || asleep || hum || type === 'gift' || type === 'play' || (type === 'tea' && hold > .7);
    head.rotation.y = ease(head.rotation.y, asleep ? .12 : Math.max(-1, Math.min(1, look.x)) * .28, k);
    head.rotation.x = ease(head.rotation.x, Math.max(-1, Math.min(1, look.y)) * .12 + (petting ? .18 : 0) + (asleep ? .28 : 0) - (hum ? .1 : 0) - (type === 'tea' ? hold * .16 : 0), k);
    head.rotation.z = ease(head.rotation.z, asleep ? .3 : hum ? Math.sin(t * 2.6) * .15 : petting ? Math.sin(t * 4) * .13 : Math.sin(t * .7) * .035, k);
    head.position.y = .7 + breathe * .006;
    const closed = happy, wink = blink < .12; if (blink < 0) blink = R(2, 5);
    eyes.forEach(e => { e.visible = !closed; e.scale.y = wink ? .1 : 1; }); shut.forEach(s => { s.visible = closed; });
    mouth.visible = type === 'play' || (hum && Math.sin(t * 5) > .2);
    ears.forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * (petting ? .25 : .0) + Math.max(0, Math.sin(t * .9 + i * 2.7) - .96) * 4 * (i ? -1 : 1); });
    arms.forEach((a, i) => { const s = i ? 1 : -1; let x = -.25, z = s * .28;
      if (type === 'tea') { x = -1.45 * hold - .25 * (1 - hold); z = s * (.28 - .5 * hold); }
      if (type === 'play') { x = -1.25 * hold - .25 * (1 - hold) + Math.sin(act.t * 14 + i * PI) * .45 * hold; z = s * (.28 + .2 * hold); }
      a.rotation.x = ease(a.rotation.x, x, k); a.rotation.z = ease(a.rotation.z, z, k); });
    legs.forEach((l, i) => { l.rotation.x = type === 'play' ? -Math.abs(Math.sin(act.t * 7 + i)) * .3 * hold : 0; });
    tail.position.x = Math.sin(t * (happy ? 12 : 1.4)) * (happy ? .04 : .008);
    // his cup goes to his mouth
    const tea = type === 'tea' ? hold : 0; hisCup.position.set(ease(-.56, 0, tea), ease(0, .66, tea), ease(.5, .52, tea)); hisCup.rotation.x = -tea * .35;
    if (type === 'play') { const p = act.t / d; yarn.position.set(YARN.x + Math.sin(p * PI) * 1.15, YARN.y + Math.abs(Math.sin(p * PI * 4)) * .14 * u, YARN.z + Math.sin(p * PI) * .25); yarn.rotation.z = -Math.sin(p * PI) * 9; } else yarn.position.lerp(YARN, k);
    for (const s of steam) { const q = (s.userData.u + t * .22) % 1, c = s.userData.cup.position; s.position.set(c.x + Math.sin(q * 7 + s.userData.u * 9) * .03, c.y + .13 + q * .34, c.z); s.scale.setScalar(.06 + q * .11); s.material.opacity = Math.sin(q * PI) * .2; }
    paintSky(t, dt); renderer.render(scene, camera);
  }
  function fit() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = Math.atan(Math.max(.36, .4 / camera.aspect * 1.15)) * 360 / PI; camera.updateProjectionMatrix();
    camera.position.set(0, 1.35, 3.6); camera.lookAt(0, .82, 0);
  }
  new ResizeObserver(fit).observe(host); fit();
  let last = performance.now();
  renderer.setAnimationLoop(now => { const dt = Math.min(.05, (now - last) / 1000); last = now; step(now / 1000, dt); });
  return { ok: true, time, react(type) { away = 0; asleep = false; act.type = type; act.t = 0; }, rain(v) { raining = v; }, turnAway() { bear.rotation.y = PI; away = 2.2; }, onStroke(fn) { strokeCb = fn; },
    give(list) { for (const k in gifts) gifts[k].visible = list.includes(k); }, hum(sec) { humming = sec; asleep = false; }, sleep(v) { asleep = v; humming = 0; }, breathe(v) { breath = v; } };
})();
