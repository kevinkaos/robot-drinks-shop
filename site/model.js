/* The numbers: one shop day second by second, the money, and how long the arm takes. No page code in here. */
RDS.model = (() => {
const M = {}, D = CELL, W = [1,.6,.4,.3,.3,.6,1.5,3.5,6,7,5,8,15,13,8,8,7,6.5,7,5,3,1.5,1.5,1.2], WS = W.slice(8, 22).reduce((a, b) => a + b), EXTRA = {0: [], 1: [], 2: [15], 3: [11, 16], 4: [11, 15, 18.5]};   /* customers by hour; visits while open */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
let uid = 0;
/* ---------- supplies: what each drink uses, from model/recipes.py ---------- */
const MENU = CONTENT.menu, DRINK = (coffee, milk) => (coffee ? 'Coffee' : 'Black tea') + (milk ? ' with milk' : ''), NEED = {};   /* millilitres, grams and cups */
for (const n in MENU.drinks) NEED[n] = [{}, MENU.less_ice[n], MENU.no_ice[n], MENU.hot[n]].map(x => { const d = {...MENU.drinks[n], ...x}; return {tea: d.tea, milk: d.milk, beans: d.beans, cups: 1, ice: d.ice} });
M.KEEP = ['tea', 'milk', 'cups', 'beans']; M.SUPPLY = [...M.KEEP, 'ice'];   /* the technician refills KEEP; the machine makes ice all day */
M.full = P => ({tea: P.tea * 1000, milk: P.milk * 1000, cups: P.cups, beans: P.beans * 1000, ice: P.iceHold * 1000});
/* what an average cup uses, and how many cups one fill makes */
M.uses = P => { const m = P.mix / 100, no = P.noIce / 100, hot = P.hot / 100, less = Math.min(1 - no, P.lessIce / 100), o = {}; M.SUPPLY.forEach(s => { o[s] = 0; [0, 1].forEach(c => [0, 1].forEach(w => { const n = NEED[DRINK(c, w)], q = (c ? m : 1 - m) * ((k => w ? k : 1 - k)((c ? P.milkCoffee : P.milkTea) / 100)); o[s] += q * (c ? n[0][s] * (1 - hot) + n[3][s] * hot : n[0][s] * (1 - no - less) + n[1][s] * less + n[2][s] * no) })) }); return o };
M.refill = P => { const u = M.uses(P), f = M.full(P), o = {}; M.KEEP.forEach(s => o[s] = u[s] ? f[s] / u[s] : Infinity); const first = M.KEEP.reduce((a, s) => o[s] < o[a] ? s : a); return {of: o, first, cups: Math.floor(o[first] + 1e-6)} };
const waiting = S => [...S.line, ...S.jobs, ...(S.ord ? [S.ord] : [])], ZERO = () => ({tea: 0, milk: 0, cups: 0, beans: 0, ice: 0});
M.left = (P, S) => { const u = M.uses(P); return Math.max(0, Math.floor(Math.min(...M.KEEP.map(s => u[s] ? S.st[s] / u[s] : Infinity)))) };
/* a supply is out as soon as a drink on the menu can't be made for lack of it, even if a splash is left */
M.lacks = (S, n) => M.KEEP.filter(s => S.st[s] < NEED[n][0][s]);
M.empty = S => M.KEEP.filter(s => Object.values(NEED).some(n => S.st[s] < n[0][s]));
/* what the shop would send to a phone. A supply is low when it won't last until the next refill, on a day as busy as the settings say */
M.nextRefill = (P, t) => (EXTRA[P.visits].find(v => v * 3600 > t) ?? P.b) * 3600;
M.runsOut = (P, S, s, u = M.uses(P)[s]) => { const end = M.nextRefill(P, S.t); let left = S.st[s]; for (let t = S.t; t < end; t += 600) { left -= Math.min(P.cust * W[Math.floor(t / 3600) % 24] / WS, P.speed * P.arms) / 6 * u; if (left < 0) return t } return 0 };
const tell = (S, key, level, at = 0) => { if (!S.told[key]) { S.told[key] = 1; S.log.push({t: S.t, key, level, at}) } };
const watch = (P, S) => {
  if (S.stuck) tell(S, 'full', 'now'); else delete S.told.full;
  if (S.visit || S.t >= P.b * 3600) return; const u = M.uses(P), out = M.empty(S);
  M.KEEP.forEach(s => { if (out.includes(s)) { S.told[s] = 1; tell(S, s + '-out', 'now') } else if (!S.told[s]) { const at = M.runsOut(P, S, s, u[s]); if (at) tell(S, s, 'early', at) } }) };
/* the drinks the stock can still make, and the hours of the planned refills while open */
M.sells = S => Object.keys(NEED).filter(n => !M.lacks(S, n).length);
M.refills = P => EXTRA[P.visits];
M.newDay = (P, seed) => ({r: rng(seed), r2: rng(seed ^ 0x5bd1e995), t: P.a * 3600, line: [], ord: null, jobs: [], arms: [{}, {}], slot: 0, ready: [], st: M.full(P), used: ZERO(), low: M.full(P), short: ZERO(), forgotten: 0, thrown: 0, stuck: 0, fault: 0, age: 0, visit: 0, sold: 0, wait: 0, lost: {line: 0, down: 0, out: 0, lock: 0}, sh: Array(24).fill(0), lh: Array(24).fill(0), busy: Array(24).fill(0), out: [], told: {}, log: [], over: false});
const lose = (S, c, why) => { S.lost[why]++; S.lh[Math.floor(S.t / 3600) % 24]++; if (c) { c.gone = why; S.out.push(c) } };
M.breakIt = (S, secs) => { S.fault = secs; S.age = 0; delete S.told.stop; tell(S, 'stop', 'now'); S.line.forEach(c => lose(S, c, 'down')); S.line = []; if (S.ord) { lose(S, S.ord, 'down'); S.ord = null } };
M.visit = (P, S) => { S.visit = S.visitAll = P.visitMin * 60 };
/* every locker holds a drink nobody is coming for */
const blocked = (P, S) => S.ready.length >= P.lockers && S.ready.every(c => c.forgot);
M.step = (P, S) => {
  S.t++; S.st.ice = Math.min(P.iceHold * 1000, S.st.ice + P.iceMake / 86.4); const h = Math.floor(S.t / 3600), open = h < P.b, H = h % 24, r = S.r;
  if (open) {
    if (!S.fault && r() < P.faults / 7 / ((P.b - P.a) * 3600)) M.breakIt(S, P.fix * 60 * (.5 + r()));
    if (EXTRA[P.visits].some(v => v * 3600 === S.t)) M.visit(P, S);
    if (r() < P.cust * W[H] / WS / 3600) {
      const coffee = r() * 100 < P.mix, c = {id: ++uid, t0: S.t, coffee}, r2 = S.r2, milk = r2() * 100 < (coffee ? P.milkCoffee : P.milkTea), ice = r2() * 100, n = S.line.length + S.jobs.length + (S.ord ? 1 : 0) + S.arms.filter(a => a.c).length, est = (n + 1) * 3600 / P.speed / P.arms + S.visit, ok = P.pat * 60 * (.6 + .8 * r());
      c.forgot = r2() * 100 < P.forget; c.w = Math.min(600, Math.max(5, -Math.log(1 - r2()) * P.tPick)); c.need = NEED[DRINK(c.coffee, milk)][c.coffee ? ice < P.hot ? 3 : 0 : ice < P.noIce ? 2 : ice < P.noIce + P.lessIce ? 1 : 0];
      const q = waiting(S), kept = s => q.reduce((a, x) => a + x.need[s], c.need[s]), gone = S.visit ? null : M.KEEP.find(s => c.need[s] && S.st[s] < kept(s)), thaw = Math.max(0, kept('ice') - S.st.ice) / (P.iceMake / 86.4), full = blocked(P, S) ? P.clear === 'robot' ? Math.max(0, S.ready[0].done + P.limit * 60 - S.t) : Infinity : 0;
      if (S.fault) lose(S, c, 'down'); else if (gone) { S.short[gone]++; lose(S, c, 'out') } else if (est > ok) lose(S, c, 'line'); else if (est + full > ok) lose(S, c, 'lock'); else if (est + thaw > ok) { S.short.ice++; lose(S, c, 'out') } else { c.ok = S.t + 8; S.line.push(c) }
    }
  }
  if (S.fault) { S.fault = Math.max(0, S.fault - 1); if (++S.age === 600) { S.jobs.forEach(c => lose(S, c, 'down')); S.jobs = [] } }
  if (S.visit && --S.visit === 0) { S.st = {...M.full(P), ice: S.st.ice}; M.KEEP.forEach(s => { delete S.told[s]; delete S.told[s + '-out'] }); S.thrown += S.ready.filter(c => c.forgot).length; S.ready = S.ready.filter(c => !c.forgot) }   /* the technician also empties forgotten drinks */
  if (S.ord && S.t >= S.ord.end) { S.jobs.push(S.ord); S.ord = null }
  if (!S.ord && S.line[0] && S.t >= S.line[0].ok && !S.fault) { S.ord = S.line.shift(); S.ord.end = S.t + P.tOrder }
  if (!S.fault && !S.visit) for (let i = 0; i < 2; i++) { const a = S.arms[i];
    if (a.c) { S.busy[H]++; if (--a.left <= 0) { const c = a.c; c.done = S.t; S.ready.push(c); S.sold++; S.sh[H]++; S.wait += S.t - c.t0; a.c = null; if (c.forgot) { S.forgotten++; S.out.push(c) } } }
    if (a.clr) { S.busy[H]++; if (--a.left <= 0) { S.ready = S.ready.filter(c => c !== a.clr); S.thrown++; a.clr = null } }
    if (a.c || a.clr || i >= P.arms) continue; const room = P.lockers - S.ready.length - S.arms.filter(x => x.c).length, old = P.clear === 'robot' && S.ready.find(c => S.t > c.done + P.limit * 60 && !S.arms.some(x => x.clr === c));
    if (old && (!S.jobs.length || room <= 0)) { a.clr = old; a.all = a.left = M.clearTime(P, old.slot) }
    else if (S.jobs.length && room > 0 && S.st.ice >= S.jobs[0].need.ice) { let k = P.arms > 1 ? S.jobs.findIndex(j => j.coffee === (i === 0)) : 0; if (k < 0) k = 0; a.c = S.jobs.splice(k, 1)[0]; a.all = a.left = 3600 / P.speed / 1.25 * (a.c.coffee ? 1.5 : 1); M.SUPPLY.forEach(s => { S.st[s] -= a.c.need[s]; S.used[s] += a.c.need[s]; S.low[s] = Math.min(S.low[s], S.st[s]) });
      const used = new Set([...S.ready, ...S.arms.map(x => x.c)].filter(x => x && x !== a.c).map(x => x.slot)); a.c.slot = S.slot = Array.from({length: P.lockers}, (_, k) => (S.slot + k + 1) % P.lockers).find(s => !used.has(s)) ?? 0 } }
  if (S.jobs.length && blocked(P, S) && !S.visit) { if (++S.stuck === 600) { S.jobs.forEach(c => lose(S, c, 'lock')); S.jobs = [] } } else S.stuck = 0;   /* paid orders are refunded after 10 minutes */
  S.ready = S.ready.filter(c => c.forgot || S.t < c.done + c.w || (S.out.push(c), false));
  if (S.t % 300 === 0) watch(P, S);   /* every 5 minutes is soon enough, and keeps the 28-day average quick */
  if (!open && (!(S.line.length + S.jobs.length || S.ready.some(c => !c.forgot) || S.ord || S.arms[0].c || S.arms[1].c) || S.t > P.b * 3600 + 3600)) S.over = true;
};

/* 21 days without a refill: when the first supply runs out on each (Infinity: never), soonest first */
M.lasts = P => { const p = {...P, visits: 0}; return Array.from({length: 21}, (_, i) => { const seed = 5000 + i * 77, S = M.newDay(p, seed); while (!S.over && !M.empty(S).length) { M.step(p, S); S.out.length = 0 } return {seed, t: S.over ? Infinity : S.t} }).sort((a, b) => a.t - b.t) };

/* ---------- money: the same sums as model/business_model.py. Each row: input to edit, English, Chinese, NT$ ---------- */
M.monthly = (P, own = P.own) => [['rent', 'Rent', '店租', P.rent], ['visits', 'Maintenance visits and on-call', '維護到店與待命', P.visits * P.visitHours * P.wage * 30 + P.onCall],
  own === 'buy' ? ['robotService', 'Robot service contract', '機器人保養合約', P.robotService * P.arms] : ['robotRent', 'Robot rental with service', '機器人租金（含保養）', P.robotRent * P.arms],
  ['utilities', 'Power and water', '水電費', P.utilities * (P.hours === '0' ? 1.2 : 1)], ['other', 'Internet, insurance, accounts, marketing', '網路、保險、記帳、行銷', P.other]];
M.startup = (P, own = P.own) => { const l = [['robotBuy', 'Robot, delivered and installed', '機器人（含運送安裝）', own === 'buy' ? P.robotBuy * P.arms : 0], ['fitOut', 'Fit-out, wiring, drains, sign', '裝潢、配電、排水、招牌', P.fitOut], ['equipment', 'Order screen, payment, water filter', '點餐螢幕、付款設備、濾水器', P.equipment], ['automation', 'Tea equipment, lockers, cameras', '煮茶設備、取餐櫃、監視器', P.automation],
  ['deposit', 'Deposit and first month', '押金與首月租金', P.rent * P.deposit], ['stock', 'First stock and opening marketing', '首批備料與開幕行銷', P.stock], ['registration', 'Registration, testing, insurance', '登記、檢驗、保險', P.registration]].filter(x => x[3]); l.push(['spare', 'Set aside for surprises', '預備金', M.total(l) * P.spare / 100]); return l };
M.total = l => l.reduce((a, x) => a + x[3], 0);
M.cup = P => [['tax', 'Sales tax', '營業稅', P.price - P.price / (1 + P.tax / 100)], ['ingredients', 'Ingredients, cup and lid', '原料、紙杯與封膜', P.ingredients], ['fee', 'Payment fees', '支付手續費', P.fee / 100 * P.price]];
M.perCup = P => P.price - M.total(M.cup(P));
M.option = (P, own, sold) => { const up = M.total(M.startup(P, own)), profit = sold * 30 * M.perCup(P) - M.total(M.monthly(P, own)); return {up, left: P.budget - up, profit, even: M.perCup(P) > 0 ? M.total(M.monthly(P, own)) / M.perCup(P) / 30 : Infinity} };

/* 28 days with these inputs, averaged */
M.crunch = P => {
  const N = 28, s = {alerts: {now: 0, early: 0}, sold: 0, wait: 0, forgotten: 0, used: ZERO(), low: ZERO(), short: ZERO(), lost: {line: 0, down: 0, out: 0, lock: 0}, sh: Array(24).fill(0), lh: Array(24).fill(0), busy: Array(24).fill(0)};
  for (let d = 0; d < N; d++) { const S = M.newDay(P, 1000 + d * 77); while (!S.over) { M.step(P, S); S.out.length = 0 }
    S.log.forEach(a => s.alerts[a.level] += 1 / N); s.sold += S.sold / N; s.wait += S.wait; s.forgotten += S.forgotten / N; M.SUPPLY.forEach(k => { s.used[k] += S.used[k] / N; s.low[k] += S.low[k] / N; s.short[k] += S.short[k] / N }); for (const k in s.lost) s.lost[k] += S.lost[k] / N; for (let h = 0; h < 24; h++) { s.sh[h] += S.sh[h] / N; s.lh[h] += S.lh[h] / N; s.busy[h] += S.busy[h] / N / 3600 / P.arms } }
  s.wait = s.wait / (s.sold * N || 1) / 60;
  /* remove luck: scale to the exact number of customers asked for */
  const want = P.cust * W.slice(P.a, P.b).reduce((a, b) => a + b) / WS, q = want / (s.sold + s.lost.line + s.lost.down + s.lost.out + s.lost.lock || 1); s.sold *= q; s.forgotten *= q; for (const k in s.used) { s.used[k] *= q; s.short[k] *= q } for (const k in s.lost) s.lost[k] *= q; for (let h = 0; h < 24; h++) { s.sh[h] *= q; s.lh[h] *= q }
  s.all = s.lost.line + s.lost.down + s.lost.out + s.lost.lock; s.buy = M.option(P, 'buy', s.sold); s.rent = M.option(P, 'rent', s.sold); return Object.assign(s, s[P.own]) };

/* ---------- the arm: planned movements plus the machine times ---------- */
const WHO = {ice: 'tIce', tea: 'tTea', coffee: 'tCoffee', seal: 'tSeal'};
M.dur = (P, p) => p.kind === 'move' ? p.dur / (P.arm / 100) : p.who === 'arm' ? p.dur : p.who === 'cup' ? 1 : P[WHO[p.who]];
M.build = (P, kind, slot) => { const out = []; let at = 0; D.plan[kind].steps.concat(D.plan[kind].lock[slot]).forEach((s, i) => s.parts.forEach(p => { const d = M.dur(P, p); out.push({p, s, i, a: at, b: at + d}); at += d })); return out };
/* taking a forgotten drink out: the planned movement, slowed by as much as a real shop runs behind the plan */
const SLACK = 1.4; M.clearTime = (P, slot) => D.plan.clear.lock[slot % 6].flatMap(s => s.parts).reduce((a, p) => a + M.dur(P, p), 0) * SLACK;
M.rates = P => { const secs = l => l.flatMap(s => s.parts).reduce((a, p) => a + M.dur(P, p), 0), len = k => secs(D.plan[k].steps) + D.plan[k].lock.reduce((a, e) => a + secs(e), 0) / D.plan[k].lock.length;   /* average over the lockers */
  const tea = len('tea'), coffee = len('coffee'), m = P.mix / 100, one = 3600 / (tea * (1 - m) + coffee * m), C = M.build(P, 'coffee', 1), ip = C.findIndex(x => x.p.who === 'coffee'), hop = 5 / (P.arm / 100), pair = C[ip].a + hop + Math.max(P.tCoffee - hop, tea) + coffee - C[ip].b;
  return {tea, coffee, one, over: 3600 / (Math.min(m, 1 - m) * pair + (m > .5 ? (2 * m - 1) * coffee : (1 - 2 * m) * tea))} };
return M;
})();
