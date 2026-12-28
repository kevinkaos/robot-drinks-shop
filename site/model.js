/* The numbers: one shop day second by second, the money, and how long the arm takes. No page code in here. */
RDS.model = (() => {
const M = {}, D = CELL, W = [1,.6,.4,.3,.3,.6,1.5,3.5,6,7,5,8,15,13,8,8,7,6.5,7,5,3,1.5,1.5,1.2], WS = W.slice(8, 22).reduce((a, b) => a + b), EXTRA = {1: [], 2: [15], 3: [11, 16], 4: [11, 15, 18.5]};   /* customers by hour; visits while open */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
let uid = 0;
M.newDay = (P, seed) => ({r: rng(seed), t: P.a * 3600, line: [], ord: null, jobs: [], arms: [{}, {}], slot: 0, ready: [], stock: P.cap, fault: 0, age: 0, visit: 0, sold: 0, wait: 0, lost: {line: 0, down: 0, out: 0}, sh: Array(24).fill(0), lh: Array(24).fill(0), busy: Array(24).fill(0), out: [], over: false});
const lose = (S, c, why) => { S.lost[why]++; S.lh[Math.floor(S.t / 3600) % 24]++; if (c) { c.gone = why; S.out.push(c) } };
M.breakIt = (S, secs) => { S.fault = secs; S.age = 0; S.line.forEach(c => lose(S, c, 'down')); S.line = []; if (S.ord) { lose(S, S.ord, 'down'); S.ord = null } };
M.visit = (P, S) => { S.visit = S.visitAll = P.visitMin * 60 };
M.step = (P, S) => {
  S.t++; const h = Math.floor(S.t / 3600), open = h < P.b, H = h % 24, r = S.r;
  if (open) {
    if (!S.fault && r() < P.faults / 7 / ((P.b - P.a) * 3600)) M.breakIt(S, P.fix * 60 * (.5 + r()));
    if (EXTRA[P.visits].some(v => v * 3600 === S.t)) M.visit(P, S);
    if (r() < P.cust * W[H] / WS / 3600) {
      const c = {id: ++uid, t0: S.t, coffee: r() * 100 < P.mix}, n = S.line.length + S.jobs.length + (S.ord ? 1 : 0) + S.arms.filter(a => a.c).length, est = (n + 1) * 3600 / P.speed / P.arms + S.visit, ok = P.pat * 60 * (.6 + .8 * r());
      if (S.fault) lose(S, c, 'down'); else if (!S.visit && S.stock - S.line.length - S.jobs.length - (S.ord ? 1 : 0) <= 0) lose(S, c, 'out'); else if (est > ok) lose(S, c, 'line'); else { c.ok = S.t + 8; S.line.push(c) }
    }
  }
  if (S.fault) { S.fault = Math.max(0, S.fault - 1); if (++S.age === 600) { S.jobs.forEach(c => lose(S, c, 'down')); S.jobs = [] } }
  if (S.visit && --S.visit === 0) S.stock = P.cap;
  if (S.ord && S.t >= S.ord.end) { S.jobs.push(S.ord); S.ord = null }
  if (!S.ord && S.line[0] && S.t >= S.line[0].ok && !S.fault) { S.ord = S.line.shift(); S.ord.end = S.t + P.tOrder }
  if (!S.fault && !S.visit) for (let i = 0; i < 2; i++) { const a = S.arms[i];
    if (a.c) { S.busy[H]++; if (--a.left <= 0) { const c = a.c; c.done = S.t; S.ready.push(c); S.sold++; S.sh[H]++; S.wait += S.t - c.t0; a.c = null } }
    if (!a.c && i < P.arms && S.jobs.length && S.stock > 0) { let k = P.arms > 1 ? S.jobs.findIndex(j => j.coffee === (i === 0)) : 0; if (k < 0) k = 0; a.c = S.jobs.splice(k, 1)[0]; a.all = a.left = 3600 / P.speed / 1.25 * (a.c.coffee ? 1.5 : 1); S.stock--;
      const used = new Set([...S.ready, ...S.arms.map(x => x.c)].filter(x => x && x !== a.c).map(x => x.slot)); a.c.slot = S.slot = [1, 2, 3, 4, 5, 6].map(k => (S.slot + k) % 6).find(s => !used.has(s)) ?? 0 } }
  S.ready = S.ready.filter(c => S.t < c.done + (c.w || 14) || (S.out.push(c), false));
  if (!open && (!(S.line.length + S.jobs.length + S.ready.length || S.ord || S.arms[0].c || S.arms[1].c) || S.t > P.b * 3600 + 3600)) S.over = true;
};

/* ---------- money: the same sums as model/business_model.py. Each row: input to edit, English, Chinese, NT$ ---------- */
M.monthly = (P, own = P.own) => [['rent', 'Rent', '店租', P.rent], ['visits', 'Maintenance visits and on-call', '維護到店與待命', P.visits * P.visitHours * P.wage * 30 + P.onCall],
  own === 'buy' ? ['robotService', 'Robot service contract', '機器人保養合約', P.robotService * P.arms] : ['robotRent', 'Robot rental with service', '機器人租金（含保養）', P.robotRent * P.arms],
  ['utilities', 'Power and water', '水電費', P.utilities * (P.hours === '0' ? 1.2 : 1)], ['other', 'Internet, insurance, accounts, marketing', '網路、保險、記帳、行銷', P.other]];
M.startup = (P, own = P.own) => { const l = [['robotBuy', 'Robot, delivered and installed', '機器人（含運送安裝）', own === 'buy' ? P.robotBuy * P.arms : 0], ['fitOut', 'Fit-out, wiring, drains, sign', '裝潢、配電、排水、招牌', P.fitOut], ['equipment', 'Fridge, water filter, till system', '冰箱、濾水器、收銀系統', P.equipment], ['automation', 'Tea brewer, lockers, cameras', '煮茶機、取餐櫃、監視器', P.automation],
  ['deposit', 'Deposit and first month', '押金與首月租金', P.rent * P.deposit], ['stock', 'First stock and opening marketing', '首批備料與開幕行銷', P.stock], ['registration', 'Registration, testing, insurance', '登記、檢驗、保險', P.registration]].filter(x => x[3]); l.push(['spare', 'Set aside for surprises', '預備金', M.total(l) * P.spare / 100]); return l };
M.total = l => l.reduce((a, x) => a + x[3], 0);
M.cup = P => [['tax', 'Sales tax', '營業稅', P.price - P.price / (1 + P.tax / 100)], ['ingredients', 'Ingredients, cup and lid', '原料、紙杯與封膜', P.ingredients], ['fee', 'Payment fees', '支付手續費', P.fee / 100 * P.price]];
M.perCup = P => P.price - M.total(M.cup(P));
M.option = (P, own, sold) => { const up = M.total(M.startup(P, own)), profit = sold * 30 * M.perCup(P) - M.total(M.monthly(P, own)); return {up, left: P.budget - up, profit, even: M.perCup(P) > 0 ? M.total(M.monthly(P, own)) / M.perCup(P) / 30 : Infinity} };

/* 28 days with these inputs, averaged */
M.crunch = P => {
  const N = 28, s = {sold: 0, wait: 0, lost: {line: 0, down: 0, out: 0}, sh: Array(24).fill(0), lh: Array(24).fill(0), busy: Array(24).fill(0)};
  for (let d = 0; d < N; d++) { const S = M.newDay(P, 1000 + d * 77); while (!S.over) { M.step(P, S); S.out.length = 0 }
    s.sold += S.sold / N; s.wait += S.wait; for (const k in s.lost) s.lost[k] += S.lost[k] / N; for (let h = 0; h < 24; h++) { s.sh[h] += S.sh[h] / N; s.lh[h] += S.lh[h] / N; s.busy[h] += S.busy[h] / N / 3600 / P.arms } }
  s.wait = s.wait / (s.sold * N || 1) / 60;
  /* remove luck: scale to the exact number of customers asked for */
  const want = P.cust * W.slice(P.a, P.b).reduce((a, b) => a + b) / WS, q = want / (s.sold + s.lost.line + s.lost.down + s.lost.out || 1); s.sold *= q; for (const k in s.lost) s.lost[k] *= q; for (let h = 0; h < 24; h++) { s.sh[h] *= q; s.lh[h] *= q }
  s.all = s.lost.line + s.lost.down + s.lost.out; s.buy = M.option(P, 'buy', s.sold); s.rent = M.option(P, 'rent', s.sold); return Object.assign(s, s[P.own]) };

/* ---------- the arm: planned movements plus the machine times ---------- */
const WHO = {ice: 'tIce', tea: 'tTea', coffee: 'tCoffee', seal: 'tSeal'};
M.dur = (P, p) => p.kind === 'move' ? p.dur / (P.arm / 100) : p.who === 'arm' ? p.dur : p.who === 'cup' ? 1 : P[WHO[p.who]];
M.build = (P, kind, slot) => { const out = []; let at = 0; D.plan[kind].steps.concat(D.plan[kind].lock[slot]).forEach((s, i) => s.parts.forEach(p => { const d = M.dur(P, p); out.push({p, s, i, a: at, b: at + d}); at += d })); return out };
M.rates = P => { const secs = l => l.flatMap(s => s.parts).reduce((a, p) => a + M.dur(P, p), 0), len = k => secs(D.plan[k].steps) + D.plan[k].lock.reduce((a, e) => a + secs(e), 0) / D.plan[k].lock.length;   /* average over the lockers */
  const tea = len('tea'), coffee = len('coffee'), m = P.mix / 100, one = 3600 / (tea * (1 - m) + coffee * m), C = M.build(P, 'coffee', 1), ip = C.findIndex(x => x.p.who === 'coffee'), hop = 5 / (P.arm / 100), pair = C[ip].a + hop + Math.max(P.tCoffee - hop, tea) + coffee - C[ip].b;
  return {tea, coffee, one, over: 3600 / (Math.min(m, 1 - m) * pair + (m > .5 ? (2 * m - 1) * coffee : (1 - 2 * m) * tea))} };
return M;
})();
