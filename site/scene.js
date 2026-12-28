/* 3D pieces both simulations use: materials, the machines and lockers from the shared layout, and Techman's arm. */
RDS.scene = (() => {
const X = {}, D = CELL, {$, t} = RDS; X.calm = matchMedia('(prefers-reduced-motion:reduce)').matches; X.ok = !!(window.THREE && THREE.OrbitControls);
X.ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
if (!X.ok) return X;
THREE.ColorManagement.legacyMode = false;
const mat = X.mat = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: .72, ...o});
X.materials = () => ({white: mat(0xfbf8f1), wall: mat(0xffffff), counter: mat(0xe9e4d8), stand: mat(0xe9e2d2), steel: mat(0xbdc3cb, {metalness: .52, roughness: .36}), dark: mat(0x25241f), arm: mat(0x1d3bff, {roughness: .44}), red: mat(0xd63a22), lock: mat(0xfaf7ef), floor: mat(0xd8cfba),
  tea: mat(0x8d2f12, {roughness: .22}), coffee: mat(0x33200f, {roughness: .3}), cup: mat(0xfffdf6, {side: 2}), screen: mat(0x10204f, {emissive: 0x3f6bff, emissiveIntensity: .55}), off: mat(0x55606e), ice: mat(0xdff4ff, {transparent: true, opacity: .75, roughness: .1}), film: mat(0xffffff, {transparent: true, opacity: .55, roughness: .15}),
  glass: mat(0xbfe3f2, {transparent: true, opacity: .2, roughness: .08, depthWrite: false}), guard: mat(0xbfe3f2, {transparent: true, opacity: .16, roughness: .08, depthWrite: false})});
const add = X.add = (g, m, p, x = 0, y = 0, z = 0, sh = 1) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = !!sh; e.receiveShadow = true; p.add(e); return e };
const cyl = X.cyl = (a, b, h, m, p, x, y, z, sh) => { const e = add(new THREE.CylinderGeometry(a, b, h, 30), m, p, x, y, z, sh); e.rotation.x = Math.PI / 2; return e };   /* upright where z is up */
const box = X.box = (w, d, h, m, p, x, y, z, sh) => add(new THREE.BoxGeometry(w, d, h), m, p, x, y, z, sh);
X.clear = g => { g.traverse(e => e.geometry?.dispose()); g.clear() };

/* canvas, camera and light. The model keeps z up; W turns it for the screen */
X.view = (stage, {fov, target, sun, shadow, label}) => {
  const R = new THREE.WebGLRenderer({antialias: true, alpha: true}); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputEncoding = THREE.sRGBEncoding; stage.prepend(R.domElement);
  const c = R.domElement; c.setAttribute('role', 'img'); c.dataset.zhLabel = label[1]; c.setAttribute('aria-label', label[0]); c.style.touchAction = 'pan-y';
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .05, 80), orb = new THREE.OrbitControls(cam, c); orb.enableZoom = orb.enablePan = false; orb.maxPolarAngle = 1.46; orb.minPolarAngle = .02;
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd8cbb0, .62), key = new THREE.DirectionalLight(0xfff1d6, .72); key.position.set(...sun); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, shadow); key.shadow.bias = -.0005; key.shadow.normalBias = shadow.right > 4 ? .02 : .008; sc.add(hemi, key);
  const W = new THREE.Group(); W.rotation.x = -Math.PI / 2; sc.add(W);
  const V = {stage, R, sc, cam, orb, W, M: X.materials(), hemi, key}; let fly = null; orb.addEventListener('start', () => fly = null);
  V.fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); V.look(V.name, true) };
  V.look = (name, now) => { V.name = name; const [p, q] = target(name, cam); if (now || X.calm) { cam.position.copy(p); orb.target.copy(q); orb.update(); fly = null } else fly = {k: 0, p0: cam.position.clone(), q0: orb.target.clone()} };
  V.render = (dt, follow) => { if (fly) { fly.k = Math.min(1, fly.k + dt / .7); const k = X.ease(fly.k), [p, q] = target(V.name, cam); cam.position.lerpVectors(fly.p0, p, k); orb.target.lerpVectors(fly.q0, q, k); if (k === 1) fly = null } else follow?.(); orb.update(); R.render(sc, cam) };
  new ResizeObserver(V.fit).observe(stage);
  V.night = false; const theme = () => { V.night = getComputedStyle(document.documentElement).getPropertyValue('color-scheme').includes('dark') && matchMedia('(prefers-color-scheme:dark)').matches; V.theme?.(V.night) }; V.themed = theme; matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
  return V };

/* name tags over the model: [English, Chinese, position]. Overlapping ones hide */
X.tags = (V, host, list, blocked) => { const T = list.map(([en, zh, p, o]) => { const e = document.createElement('span'); e.dataset.zh = zh; e.textContent = e.dataset.en = en; host.append(e); return {e, p, ...o} }), v = new THREE.Vector3(); RDS.words(host);
  T.draw = () => { if (host.hidden) return; const w = V.stage.clientWidth, h = V.stage.clientHeight, stop = blocked(w), put = []; T.forEach(g => { v.copy(typeof g.p === 'function' ? g.p() : g.p).project(V.cam); const tw = g.e.offsetWidth, x = Math.max(0, Math.min(w - tw, (v.x + 1) / 2 * w - tw / 2)), y = (1 - v.y) / 2 * h - 26, hide = g.wide && w < 560 || Math.abs(v.x) > .97 || v.z > 1 || y < 0 || y > h - 20 || stop.some(b => x < b[2] && x + tw > b[0] && y < b[3] && y + 24 > b[1]) || put.some(b => x < b[0] + b[2] + 4 && x + tw + 4 > b[0] && Math.abs(y - b[1]) < 26); g.e.style.visibility = hide ? 'hidden' : ''; if (!hide) { put.push([x, y, tw]); g.e.style.transform = `translate(${x}px,${y}px)` } }) }; return T };

/* the machines, lockers and panels: the boxes the collision check used, plus detail inside them */
X.cell = (boxes, p, M) => { const G = {}, skin = n => /guard|cup_tube/.test(n) ? M.guard : /return/.test(n) ? M.stand : /tea_stand/.test(n) ? M.steel : /stand|lock_base/.test(n) ? M.stand : /tray|ice_head|coffee|tea_head|cup_head/.test(n) ? M.dark : /^lock/.test(n) ? M.lock : /seal/.test(n) ? M.red : M.steel;
  boxes.forEach(b => { const e = add(new THREE.BoxGeometry(...b.s), skin(b.n), p, ...b.c, !/guard/.test(b.n)); e.rotation.z = b.a * Math.PI / 180; if (/guard/.test(b.n)) e.receiveShadow = false; G[b.n] = e });
  { const b = D.boxes.find(b => b.n === 'return_bin'); box(.2, .2, .006, M.dark, p, b.c[0], b.c[1], b.s[2] + .002, 0) }   /* the opening on top */
  const q = n => G[n].geometry.parameters, face = (n, w, h, m, z) => box(.004, w, h, m, G[n], -q(n).width / 2, 0, z, 0); face('coffee_head', .2, .16, M.screen, .06); face('ice_head', .13, .2, M.white, .08); face('seal_body', .2, .2, M.dark, -.1); cyl(.03, .03, .02, M.dark, G.tea_body, 0, 0, .185);
  ['coffee_stand', 'tea_stand'].forEach(n => { const s = q(n); box(.004, s.height * .92, s.depth - .1, M.steel, G[n], s.width / 2, 0, 0, 0); box(.02, .02, .3, M.dark, G[n], s.width / 2 + .01, s.height * .34, .1, 0) });   /* the milk and tea fridges open to the rear aisle */
  [['tea_head', -.09], ['coffee_head', -.009], ['ice_head', -.014]].forEach(([n, x]) => cyl(n === 'ice_head' ? .03 : .013, .012, .04, M.steel, G[n], x, 0, -q(n).depth / 2 - .018)); for (let k = 0; k < 4; k++) for (let i = 0; i < 20; i++) cyl(D.cup.r + .004, D.cup.r - .008, .1, M.cup, G.cup_tube, k % 2 ? 0 : k === 0 ? -.075 : .075, k % 2 ? k === 1 ? -.075 : .075 : 0, -.24 + i * .0245);   /* four tubes that turn over the dropper */
  const lights = D.lockers.map(l => box(.2, .012, .02, M.off.clone(), p, l[0], l[1] - .085, l[2] - .085, 0)); G.light = (i, on) => { lights[i].material.color.set(on ? 0x4df08a : 0x55606e); lights[i].material.emissive.set(on ? 0x2fd46c : 0) }; return G };

/* Techman's TM5-900 */
const b64 = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer) };
X.arm = (W, M) => { const paint = new Map(), pm = c => { const k = c.join(); if (!paint.has(k)) paint.set(k, k === '3,3,255' || k === '79,76,82' ? M.arm : mat(new THREE.Color(`rgb(${c})`), {roughness: .45})); return paint.get(k) };
  const link = (parts, p) => parts.forEach(o => { const g = new THREE.BufferGeometry(), q = b64(o.p, Int16Array), f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) f[i] = q[i] / 20000; g.setAttribute('position', new THREE.BufferAttribute(f, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b64(o.n, Int8Array), 3, true)); add(g, pm(o.c), p) });
  cyl(.13, .145, D.arm.base - .02, M.stand, W, 0, 0, (D.arm.base - .02) / 2); cyl(.12, .12, .02, M.dark, W, 0, 0, D.arm.base - .01);
  const base = new THREE.Group(), J = []; base.position.z = D.arm.base; W.add(base); link(D.arm.links[0], base); let par = base;
  D.arm.joints.forEach((j, i) => { const f = new THREE.Group(); f.position.set(...j.p); f.quaternion.set(j.q[1], j.q[2], j.q[3], j.q[0]); par.add(f); const r = new THREE.Group(); f.add(r); link(D.arm.links[i + 1], r); J.push(r); par = r });
  const hand = J[5]; box(.116, .052, .07, M.dark, hand, 0, 0, .04); const fing = [1, -1].map(s => { const g = new THREE.Group(); hand.add(g); box(.012, .032, .12, M.steel, g, 0, 0, .132); box(.006, .034, .05, M.arm, g, -s * .004, 0, .165); g.s = s; return g }), tcp = new THREE.Object3D(); tcp.position.z = D.arm.tcp; hand.add(tcp);
  return {J, hand, tcp, grip: open => fing.forEach(g => g.position.x = g.s * (D.cup.r + .007 + .012 * open)), rest: q => J.forEach((j, i) => j.rotation.z = q[i]),
    pose: (p, f) => { const n = p.q.length - 1, x = Math.max(0, Math.min(1, f)) * n, i = Math.min(n - 1, Math.floor(x)), w = x - i; for (let j = 0; j < 6; j++) J[j].rotation.z = p.q[i][j] * (1 - w) + p.q[i + 1][j] * w }} };
X.opening = (p, f) => p.what === 'Gripper closes' ? 1 - f : p.what === 'Gripper opens' ? f : p.hold ? 0 : 1;
/* the sealer pulls the cup in and pushes it back out: how far, 0 to 0.26 m */
X.sealIn = (p, f) => p.who === 'seal' ? X.ease(Math.min(1, Math.min(f, 1 - f) * 4)) * .26 : 0;
return X;
})();
