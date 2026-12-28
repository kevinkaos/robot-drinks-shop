/* Simulation tab, "The robot arm": one drink, move by move. */
RDS.armView = (() => {
const {$, t, model: M, scene: X} = RDS, D = CELL, SAY = {   /* the plan's own English, in Chinese */
  'Take a paper cup': '拿紙杯', 'Add ice': '加冰', 'Pour the black tea': '倒紅茶', 'Brew the coffee': '沖煮咖啡', 'Seal the top': '封口', 'Put it in a pickup locker': '放進取餐櫃', 'Back to the start': '回到起點',
  'The dispenser drops one cup. The gripper closes on it from the side.': '落杯器放下一個杯子，夾爪從側面夾住。', 'The arm holds the cup under the chute.': '手臂把杯子拿到出冰口下方。', 'The arm holds the cup under the tap of the tea fridge.': '手臂把杯子拿到紅茶冰箱的龍頭下方。', 'The arm sets the cup down and backs away. The machine grinds and brews on its own.': '手臂放下杯子後退開，咖啡機自行磨豆沖煮。',
  'The arm sets the cup on the sealer\'s tray and lets go. The machine pulls it in, seals it and pushes it back out.': '手臂把杯子放上封口機托盤並鬆開，機器把杯子拉進去封膜，再推出來。', 'The customer\'s locker lights up once the arm is clear.': '手臂離開後，顧客的格子就會亮燈。', 'The arm turns back the way it came, so its cables unwind, and waits for the next order.': '手臂沿原路轉回，讓線路鬆開，等待下一張單。',
  'Take the forgotten drink': '拿出沒人領的飲料', 'Nobody collected it in time. The arm reaches into the locker from behind.': '超過時限沒人來領，手臂從背面伸進取餐格。', 'Drop it in the return bin': '丟進回收桶', 'The bin stands beside the staff door. The technician empties it at the next visit.': '回收桶在員工門旁，維護人員下次到店時清空。', 'The locker is free again.': '取餐格又可以使用了。',
  'Cup drops': '落杯', 'Gripper closes': '夾爪夾緊', 'Gripper opens': '夾爪鬆開', 'Ice drops': '落冰', 'Tea pours': '倒茶', 'Coffee brews': '沖煮咖啡', 'Film seals': '封膜'}, say = s => t(s, SAY[s] || s);
const pickOf = n => document.querySelector(`[name=${n}]:checked`).value;
let kind = 'tea', slot = 1, L, total = 1, at = 0, playing = !X.calm, V = null;
const now = () => L.find(x => at < x.b) || L.at(-1);

function retime() {
  const f = at / total; L = M.build(RDS.P, kind, slot); total = L.at(-1).b; at = Math.min(total, f * total);
  const steps = [...new Set(L.map(x => x.s))];
  $('steps').innerHTML = steps.map((s, i) => `<li><button data-i="${i}"><b>${say(s.title)}</b><b class="num">${L.filter(x => x.i === i).reduce((a, x) => a + x.b - x.a, 0).toFixed(1)} s</b><small>${say(s.note)}</small></button></li>`).join('');
  $('line').querySelectorAll('i').forEach(e => e.remove()); $('pin').insertAdjacentHTML('beforebegin', L.map((x, n) => `<i class="${x.p.kind === 'move' ? '' : 'w'}${n && L[n - 1].i !== x.i ? ' first' : ''}" style="width:${(x.b - x.a) / total * 100}%"></i>`).join('')); $('line').setAttribute('aria-valuemax', Math.round(total));
  const mv = L.filter(x => x.p.kind === 'move').reduce((a, x) => a + x.b - x.a, 0); $('kA').textContent = mv.toFixed(1) + ' s'; $('kW').textContent = (total - mv).toFixed(1) + ' s';
  const r = M.rates(RDS.P), top = Math.max(r.one, r.over, RDS.P.speed), long = Math.max(r.tea, r.coffee), rate = v => t(`${Math.round(v)} cups/h`, `每小時 ${Math.round(v)} 杯`);
  $('rHead').textContent = t(`About ${Math.round(r.one)} cups an hour, one drink at a time`, `一次做一杯，每小時約 ${Math.round(r.one)} 杯`);
  $('rates').innerHTML = [[t('One black tea', '一杯紅茶'), r.tea.toFixed(0) + ' s', r.tea / long], [t('One coffee', '一杯咖啡'), r.coffee.toFixed(0) + ' s', r.coffee / long], [t('One drink at a time', '一次做一杯'), rate(r.one), r.one / top, 1], [t('Making a tea while a coffee brews (rough estimate)', '沖煮咖啡時同時做紅茶（粗估）'), rate(r.over), r.over / top, 1], [t('What the shop simulation uses', '店面模擬採用的速度'), rate(RDS.P.speed), RDS.P.speed / top, 1]]
    .map(x => `<div class="${x[3] ? 'z' : ''}"><span>${x[0]}</span><b class="num">${x[1]}</b><u style="width:${x[2] * 100}%"></u></div>`).join('');
  const all = ['tea', 'coffee', 'clear'].flatMap(k => D.plan[k].steps.concat(...D.plan[k].lock).flatMap(s => s.parts)).filter(p => p.kind === 'move'), k = RDS.P.arm / 100, ac = Math.max(...all.filter(p => p.full).map(p => p.acc)) * k * k;
  $('facts').innerHTML = [['0', t('collisions with the machines, lockers or the arm\'s own body', '次碰撞（機器、取餐櫃或手臂自身）')], [Math.min(...all.map(p => p.gap)) + ' mm', t('smallest gap anywhere, with either drink, any locker, and clearing a locker', '全程最小間隙，涵蓋兩種飲料、所有取餐格與清空取餐格')], [Math.round(Math.max(...Object.values(D.stations).map(s => s.r), ...D.lockers.map(l => Math.hypot(l[0], l[1]))) * 1000) + ' mm', t('furthest the cup gets from the arm\'s centre; the arm is rated for 900 mm', '杯子離手臂中心最遠的距離，手臂額定為 900 mm')], [Math.round(Math.max(...all.map(p => p.speed)) * k * 100) + '%', t('of the arm\'s top joint speed, at the fastest moment', '最快時用到的關節極速比例')], [Math.round(Math.atan(ac / 9.81) * 57.3) + '°', t('the drink\'s surface leans when carrying a full open cup, so leave about 2 cm at the top', '端著未封口的滿杯時液面的傾斜角度，因此杯口要留約 2 cm')]].map(f => `<div><b class="num">${f[0]}</b>${f[1]}</div>`).join('');
  $('replan').hidden = !RDS.floor.replan(RDS.P); paint();
}
function paint() { const x = now(), p = x.p; $('aTitle').textContent = say(x.s.title); $('aNote').textContent = p.kind === 'move' ? t(`${p.hold ? 'Carrying the cup' : 'Gripper empty'}, ${(p.speed * RDS.P.arm).toFixed(0)}% of top joint speed`, `${p.hold ? '端著杯子' : '夾爪空著'}，關節極速的 ${(p.speed * RDS.P.arm).toFixed(0)}%`) : t(`${p.what}, ${Math.max(0, x.b - at).toFixed(0)} s left`, `${say(p.what)}，剩 ${Math.max(0, x.b - at).toFixed(0)} 秒`);
  $('pin').style.left = at / total * 100 + '%'; $('aClock').textContent = t(`${at.toFixed(1)} of ${total.toFixed(1)} s`, `${at.toFixed(1)} / ${total.toFixed(1)} 秒`); $('line').setAttribute('aria-valuenow', Math.round(at)); $('line').setAttribute('aria-valuetext', say(x.s.title)); $('steps').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', i === x.i)) }
const steps = () => L.at(-1).i + 1, jump = i => { at = L.find(x => x.i === (i + steps()) % steps()).a + 1e-4; paint() }, cur = () => now().i;
const setPlay = v => { playing = v; $('aPlay').textContent = v ? t('Pause', '暫停') : t('Play', '播放') };

function start3D() {
  V = X.view($('aStage'), {fov: 30, sun: [2.2, 4.5, 2.6], shadow: {left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, far: 9}, label: ['3D model of the robot arm and the machines around it', '機械手臂與周圍機器的 3D 模型'], target: goal}); V.name = 'all';
  const {W, M: Q} = V; X.cyl(1.2, 1.2, .04, Q.floor, W, 0, 0, -.02, 0); X.box(.72, .004, .55, Q.glass, W, 0, -.712, 1.255, 0).receiveShadow = false;
  const A = X.arm(W, Q), cellG = new THREE.Group(); W.add(cellG); let G; const rebuild = () => { X.clear(cellG); G = X.cell(RDS.floor.layout(RDS.P).boxes, cellG, Q) }; rebuild(); RDS.on('change', ids => ids.some(i => RDS.floor.KEYS.includes(i)) && rebuild());
  /* the cup and what is in it */
  const cup = new THREE.Group(), h = D.cup.h, r0 = D.cup.r; W.add(cup); { const s = X.add(new THREE.CylinderGeometry(r0 + .004, r0 - .01, h, 36, 1, true), Q.cup, cup); s.rotation.x = Math.PI / 2 } X.cyl(r0 - .01, r0 - .01, .003, Q.cup, cup, 0, 0, -h / 2 + .002);
  const band = X.cyl(r0 + .0025, r0 - .0035, .05, Q.tea, cup, 0, 0, 0), liq = X.cyl(r0, r0, 1, Q.tea, cup, 0, 0, 0, 0), film = X.cyl(r0 + .005, r0 + .005, .003, Q.film, cup, 0, 0, h / 2 + .001, 0), jet = X.cyl(.0045, .0045, 1, Q.tea, W, 0, 0, 0, 0);
  const cubes = Array.from({length: 7}, (_, i) => { const e = X.box(.02, .02, .02, Q.ice, cup, Math.cos(i * 2.4) * .019 * (i % 3 ? 1 : .3), Math.sin(i * 2.4) * .019 * (i % 3 ? 1 : .3), 0, 0); e.rotation.set(i, i * 2, i * 3); return e });
  const v = new THREE.Vector3(), follow = new THREE.Vector3(0, 1.1, 0), local = () => W.worldToLocal(A.tcp.getWorldPosition(v)), lastMove = n => { while (n >= 0 && L[n].p.kind !== 'move') n--; return n < 0 ? null : L[n].p };
  function place() { const x = now(), n = L.indexOf(x), p = x.p, f = (at - x.a) / (x.b - x.a);
    let k = n; const old = kind === 'clear', got = old && n >= L.findIndex(y => y.p.hold); while (k >= 0 && !(L[k].p.hold || L[k].p.who === 'cup')) k--;   /* where the cup was last put down */
    if (old && !got) cup.position.set(...D.lockers[slot]); else if (k >= 0 && !p.hold) { const mv = lastMove(k); if (mv) { A.pose(mv, 1); W.updateMatrixWorld(true); cup.position.copy(local()) } }
    const mv = p.kind === 'move' ? p : lastMove(n); if (mv) A.pose(mv, p.kind === 'move' ? f : 1); W.updateMatrixWorld(true); if (p.hold) cup.position.copy(local()); cup.visible = old ? !got || p.hold : k >= 0;
    if (p.who === 'cup') { const d = D.stations.cup.p, e = Math.min(1, f * 1.6); cup.position.set(d[0], d[1], d[2] + .2 * (1 - e * e)) } A.grip(X.opening(p, f));
    const prog = w => { const q = L.findIndex(y => y.p.who === w); return old ? 1 : q < 0 || n < q ? 0 : n > q ? 1 : f }, ice = prog('ice') * 7, pour = prog(kind), look = old ? 'tea' : kind; cubes.forEach((c, i) => { const q = Math.max(0, Math.min(1, ice - i)); c.visible = q > 0; c.position.z = -h / 2 + .014 + Math.floor(i / 3) * .02 + pour * .052 + (1 - q) * .16 });
    liq.material = band.material = jet.material = Q[look]; const lv = pour * h * .8; liq.visible = lv > .001; liq.scale.set(.8 + .2 * pour, Math.max(lv, .001), .8 + .2 * pour); liq.position.z = -h / 2 + .003 + lv / 2; film.visible = prog('seal') > .6;
    jet.visible = p.who === kind && f < .97; if (jet.visible) { const top = D.stations[kind].p[2] + h / 2 + .075, bot = cup.position.z - h / 2 + lv; jet.scale.set(1, top - bot, 1); jet.position.set(cup.position.x, cup.position.y, (top + bot) / 2) }
    const tr = G.seal_tray, su = D.stations.seal.u, sk = X.sealIn(p, f); tr.userData.p ??= tr.position.clone(); tr.position.set(tr.userData.p.x + su[0] * sk, tr.userData.p.y + su[1] * sk, tr.userData.p.z); if (sk) { cup.position.x += su[0] * sk; cup.position.y += su[1] * sk }
    const done = n > L.findLastIndex(y => y.p.what === 'Gripper opens'); D.lockers.forEach((_, i) => G.light(i, i === slot && (old ? !got : done))) }
  /* camera: "grip" rides above and beside the wrist, looking out at the cup */
  const dir = new THREE.Vector3(), VIEW = {all: [[-2.6, 3.3, 2.6], [-.06, 1, .02], 1], front: [[.35, 1.62, 2.95], [0, 1.12, 0], .9], top: [[0, 4.3, .02], [0, .9, 0], 1]};
  function goal(name, cam) { if (name === 'grip') { A.hand.getWorldDirection(dir); dir.y = 0; dir.normalize(); const k = Math.max(1, 1.15 / cam.aspect); return [new THREE.Vector3(-dir.x * .62 - dir.z * .5, .78, -dir.z * .62 + dir.x * .5).multiplyScalar(1.25 * k).add(follow), follow] }
    const [p, q, s] = VIEW[name], k = cam.aspect < 1.2 ? 1 + (1.2 - cam.aspect) * 1.05 * s : 1, T = new THREE.Vector3(...q); return [new THREE.Vector3(...p).sub(T).multiplyScalar(k).add(T), T] }
  const S = D.stations, T = X.tags(V, $('aTags'), [['Paper cups', '紙杯', 'cup', 1.28], ['Ice', '冰塊', 'ice', .76], ['Coffee and milk', '咖啡與牛奶', 'coffee', .68], ['Black tea', '紅茶', 'tea', .34], ['Sealer', '封口機', 'seal', .58]].map(([en, zh, k, z]) => [en, zh, new THREE.Vector3(S[k].p[0] * 1.25, 1 + z, -S[k].p[1] * 1.25)]).concat([['Return bin', '回收桶', new THREE.Vector3(D.boxes.find(b => b.n === 'return_bin').c[0] + .1, .95, .45)], ['Pickup lockers', '取餐櫃', new THREE.Vector3(0, 1.62, .75)], ['TM5-900 arm', 'TM5-900 手臂', () => { A.J[2].getWorldPosition(v); v.y += .13; return v }]]), () => { const b = $('aNow'); return [[0, 0, b.offsetWidth + 8, b.offsetHeight + 6]] });
  V.theme = n => { V.hemi.intensity = n ? .5 : .62; V.key.intensity = n ? .45 : .72 }; V.themed(); V.fit(); RDS.words($('aStage'));
  V.frame = dt => { place(); A.tcp.getWorldPosition(v); follow.lerp(v, Math.min(1, dt * 5)); V.render(dt, () => { if (V.name === 'grip') { const g = goal('grip', V.cam), q = Math.min(1, dt * 4); V.cam.position.lerp(g[0], q); V.orb.target.copy(follow) } }); T.draw() };
}
let last = 0, tick = 0;
function frame(ms) { requestAnimationFrame(frame); const dt = Math.min(.1, (ms - last) / 1000); last = ms; if (!$('aStage').offsetParent) return; if (playing) { at += dt * pickOf('aSp'); if (at >= total) at = 0 } V?.frame(dt); if (ms - tick > 90) { tick = ms; paint() } }

const A = {started: false};
A.start = () => { if (A.started) return; A.started = true; slot = +pickOf('lk'); kind = pickOf('drink');
  $('steps').onclick = e => { const b = e.target.closest('button'); if (b) jump(+b.dataset.i) }; $('aNext').onclick = () => jump(cur() + 1); $('aPrev').onclick = () => jump(at - L.find(x => x.i === cur()).a > 1.2 ? cur() : cur() - 1); $('aPlay').onclick = () => setPlay(!playing);
  const scrub = e => { const r = $('line').getBoundingClientRect(); at = Math.max(0, Math.min(.9999, (e.clientX - r.left) / r.width)) * total; paint() }; $('line').onpointerdown = e => { $('line').setPointerCapture(e.pointerId); setPlay(false); scrub(e) }; $('line').onpointermove = e => { if (e.buttons) scrub(e) };
  $('line').onkeydown = e => { const k = {ArrowRight: .5, ArrowLeft: -.5}[e.key]; if (k) { e.preventDefault(); setPlay(false); at = Math.max(0, Math.min(total - .001, at + k)); paint() } };
  document.querySelectorAll('[name=drink]').forEach(r => r.oninput = () => { kind = r.value; at = 0; retime() }); document.querySelectorAll('[name=lk]').forEach(r => r.oninput = () => { slot = +r.value; retime() });
  const words = () => { setPlay(playing); retime() }; RDS.on('lang', words); RDS.on('change', retime); words();
  if (X.ok) start3D(); else $('aNote').textContent = t('The 3D view could not load. Check your internet connection. The times below still work.', '3D 畫面無法載入，請檢查網路連線。下方時間仍可使用。');
  document.querySelectorAll('[data-av]').forEach(b => b.onclick = () => V?.look(b.dataset.av)); $('aLab').onclick = () => { const on = $('aTags').hidden; $('aTags').hidden = !on; $('aLab').setAttribute('aria-pressed', on) };
  requestAnimationFrame(frame) };
return A;
})();
