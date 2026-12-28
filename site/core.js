/* Shared by every tab: language, the adjustable inputs, and the link that carries them. */
window.RDS = (() => {
const R = {}, m = CONTENT.model, D = CELL, heard = {};
R.on = (name, fn) => (heard[name] ??= []).push(fn);
R.tell = (name, x) => (heard[name] || []).forEach(fn => fn(x));
R.$ = i => document.getElementById(i);
const store = {get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} }};

/* ---------- language ---------- */
R.t = (en, zh) => R.lang === 'zh' ? zh : en;
/* static text: English in the page, Chinese in data-zh; data-zh-label does the same for aria-label */
R.words = (root = document) => {
  root.querySelectorAll('[data-zh]').forEach(e => { e.dataset.en ??= e.innerHTML; e.innerHTML = R.lang === 'zh' ? e.dataset.zh : e.dataset.en });
  root.querySelectorAll('[data-zh-label]').forEach(e => { e.dataset.enLabel ??= e.getAttribute('aria-label'); e.setAttribute('aria-label', R.lang === 'zh' ? e.dataset.zhLabel : e.dataset.enLabel) });
};
R.setLang = l => { R.lang = l; store.set('rds-lang', l); document.documentElement.lang = l === 'zh' ? 'zh-Hant-TW' : 'en'; document.title = R.t('Robot drinks shop, Taipei', '台北機器人飲料店'); R.words(); R.tell('lang'); R.address() };

/* ---------- numbers as text ---------- */
R.nt = n => (n < 0 ? '−' : '') + 'NT$' + Math.abs(Math.round(n)).toLocaleString('en-US');
R.near = (n, k = 1000) => Math.round(n / k) * k;
R.hour = h => R.t((h % 12 || 12) + (h % 24 < 12 ? ' am' : ' pm'), h % 24 + ' 時');
const money = v => R.nt(v), pct = v => v + '%', cm = v => Math.round(v * 100) + ' cm', met = v => v.toFixed(2) + ' m', sec = v => v + R.t(' s', ' 秒'), min = v => v + R.t(' min', ' 分鐘'), plain = v => v.toLocaleString('en-US'), litre = v => +v.toFixed(1) + R.t(' l', ' 公升'), kilo = v => +v.toFixed(1) + R.t(' kg', ' 公斤');

/* ---------- the inputs ----------
   st says how good the number is: real (published), est (estimate), guess (our assumption), choice (ours to decide) */
R.STATUS = {real: ['Published', '公開資料'], est: ['Estimate', '估計'], guess: ['Assumption', '假設'], choice: ['Our choice', '自行決定']};
R.GROUPS = [
  ['demand', 'Customers and price', '顧客與售價'], ['robot', 'Robot', '機器人'], ['care', 'Maintenance', '維護'], ['supply', 'Supplies in one refill', '每次補貨的備料'], ['pickup', 'Pickup lockers', '取餐櫃'], ['monthly', 'Monthly costs', '每月費用'], ['cup', 'Each cup', '每杯成本'],
  ['open', 'Startup costs', '開辦費用'], ['times', 'Arm and machine times', '手臂與機器時間'], ['room', 'Room', '空間'], ['size', 'Machine sizes', '機器尺寸']];
const box = n => D.boxes.find(b => b.n === n).s, near = v => Math.round(v * 1000) / 1000, room = D.shop.room;
const I = [
  /* id, group, English, Chinese, min, max, step, start, format, status, why (English), why (Chinese), research page */
  ['cust', 'demand', 'Customers a day', '每天想買的顧客', 40, 600, 10, 200, plain, 'guess', 'Our input, not a forecast. The average Taiwan bubble tea shop sells about 190 cups a day.', '這是我們輸入的數字，不是預測。台灣手搖飲店平均每天約賣 190 杯。', '1-market-and-competitors'],
  ['price', 'demand', 'Average price', '平均售價', 35, 90, 5, m.price, money, 'choice', 'The draft menu runs from NT$45 to NT$65 and averages this.', '菜單草稿的售價是 NT$45 到 65，平均就是這個數字。', '10-menu-and-ordering'],
  ['mix', 'demand', 'Share ordering coffee', '點咖啡的比例', 0, 100, 10, 50, pct, 'guess', 'A coffee keeps the arm busy longer than a tea.', '做一杯咖啡比紅茶更花手臂時間。', '4-robot-cycle'],
  ['pat', 'demand', 'Longest wait customers accept', '顧客最多願意等', 2, 20, 1, 8, min, 'guess', 'Not researched yet. People leave when the line looks longer than this.', '尚未研究。看起來要等更久時，顧客就會離開。'],
  ['tOrder', 'demand', 'Time to order at the screen', '點餐所需時間', 15, 180, 5, 30, sec, 'guess', 'Time yourself on the order screen under Simulation.', '可在「模擬」的點餐螢幕實際計時。', '10-menu-and-ordering'],
  ['hours', 'demand', 'Opening hours', '營業時間', [['11', '11am–9pm', '11–21 時'], ['8', '8am–10pm', '8–22 時'], ['0', '24 hours', '24 小時']], '8', 'choice', '', ''],
  ['own', 'robot', 'Robot', '機器人取得方式', [['buy', 'Buy it', '購買'], ['rent', 'Rent it', '租用']], 'buy', 'choice', 'I\'d rent for the first 3 to 6 months.', '建議前 3 到 6 個月先租用。', '3-business-case'],
  ['arms', 'robot', 'Robot arms', '手臂數量', [['1', 'One', '一支'], ['2', 'Two', '兩支']], '1', 'choice', 'A second arm only changes the numbers. It doesn\'t fit in this room.', '第二支手臂只影響數字，這個空間放不下。', '7-floor-plan'],
  ['speed', 'robot', 'Robot speed, cups an hour', '機器人速度（每小時杯數）', 20, 90, 1, 45, plain, 'est', 'Supplier reports range from 40-plus to 60.', '供應商的說法從 40 多杯到 60 杯。', '4-robot-cycle'],
  ['faults', 'robot', 'Breakdowns a week', '每週故障次數', 0, 14, 1, 3, plain, 'guess', 'Ask suppliers for their real figure.', '需向供應商詢問實際數字。', '11-running-the-shop'],
  ['fix', 'robot', 'Time to fix one', '每次修復時間', 5, 240, 5, 45, min, 'guess', 'Depends on how fast someone can reach the shop.', '取決於人員多快能到店。', '11-running-the-shop'],
  ['robotBuy', 'robot', 'Price to buy, installed', '購買價（含安裝）', 3e5, 45e5, 5e4, m.robot_buy, money, 'est', 'Chinese kiosks list at NT$0.6–1.2 million before shipping, tax and installation.', '中國製機台標價 NT$60–120 萬，不含運費、稅金與安裝。', '2-robot-options'],
  ['robotService', 'robot', 'Service a month, if bought', '購買後每月保養費', 0, 1e5, 1000, m.robot_service, money, 'est', 'Overseas contracts commonly run US$10,000–20,000 a year.', '國外保養合約常見每年 US$10,000–20,000。', '2-robot-options'],
  ['robotRent', 'robot', 'Rental a month, service included', '每月租金（含保養）', 2e4, 2e5, 2500, m.robot_rent, money, 'est', 'A US price of US$2,500. No Taiwan price was found.', '這是美國的價格 US$2,500，還沒找到台灣報價。', '2-robot-options'],
  ['visits', 'care', 'Visits a day', '每天到店次數', 1, 4, 1, m.visits_per_day, plain, 'choice', '', ''],
  ['visitMin', 'care', 'Robot stopped during a visit', '每次維護停機時間', 2, 60, 1, 12, min, 'guess', 'Our timed task list. The tea is brewed while the robot keeps working.', '依我們的工作清單計時。煮茶時機器人照常運作。', '11-running-the-shop'],
  ['tea', 'supply', 'Black tea in the fridge', '冰箱裡的紅茶', 5, 60, .2, 18.8, litre, 'real', 'One 19-litre keg, filled by two batches of 9.4 litres.', '一個 19 公升茶桶，煮兩批、每批 9.4 公升才能裝滿。', '9-recipes'],
  ['milk', 'supply', 'Milk in the machine', '咖啡機的牛奶', 3, 40, .5, 12, litre, 'real', 'Franke\'s 12-litre fridge, the largest its brochure pairs with this coffee machine.', 'Franke 的 12 公升冰箱，是型錄中能搭配這台咖啡機的最大款。', '8-equipment'],
  ['cups', 'supply', 'Paper cups in the tubes', '杯管裡的紙杯', 40, 480, 20, 240, plain, 'est', 'Four tubes of 60. Robot kiosks on sale list the same.', '四支杯管，每支 60 個。市售機器人咖啡亭也是這個數量。', '8-equipment'],
  ['beans', 'supply', 'Coffee beans in the hoppers', '豆槽裡的咖啡豆', .6, 6, .1, 2.4, kilo, 'real', 'Two hoppers of 1.2 kg.', '兩個 1.2 公斤的豆槽。', '9-recipes'],
  ['iceHold', 'supply', 'Ice the machine stores', '製冰機的儲冰量', 1, 40, .5, 5, kilo, 'real', 'The machine refills itself all day.', '製冰機整天會自動補冰。', '8-equipment'],
  ['iceMake', 'supply', 'Ice it makes in a day', '每天製冰量', 20, 250, 5, 95, kilo, 'real', 'At 30°C in the room.', '室溫 30°C 時。', '8-equipment'],
  ['milkTea', 'supply', 'Teas ordered with milk', '紅茶加牛奶的比例', 0, 100, 5, 50, pct, 'guess', 'In one Taiwan survey plain tea came first, with milk tea close behind.', '一份台灣調查中，純茶最多，奶茶緊追在後。', '9-recipes'],
  ['milkCoffee', 'supply', 'Coffees ordered with milk', '咖啡加牛奶的比例', 0, 100, 5, 50, pct, 'guess', 'Convenience stores report 40 to 60% lattes. A latte takes about twice the milk of a milk tea.', '超商的拿鐵約占四到六成。一杯拿鐵的牛奶約是鮮奶茶的兩倍。', '9-recipes'],
  ['lessIce', 'supply', 'Teas ordered with less ice', '紅茶選少冰的比例', 0, 100, 5, 25, pct, 'guess', 'Less ice means more tea and milk in the cup.', '冰越少，杯裡的茶和牛奶越多。', '10-menu-and-ordering'],
  ['noIce', 'supply', 'Teas ordered with no ice', '紅茶選去冰的比例', 0, 100, 5, 25, pct, 'guess', '', '', '10-menu-and-ordering'],
  ['hot', 'supply', 'Coffees ordered hot', '咖啡選熱飲的比例', 0, 100, 5, 30, pct, 'guess', 'A hot latte uses 280 ml of milk instead of 170. Expect more in winter.', '熱拿鐵用 280 毫升牛奶，冰拿鐵是 170。冬天比例會更高。', '10-menu-and-ordering'],
  ['lockers', 'pickup', 'Number of lockers', '取餐格數量', [['6', 'Six', '六格'], ['9', 'Nine', '九格'], ['12', 'Twelve', '十二格']], '6', 'choice', 'The arm\'s movements are planned for six. More would need a new arm plan, and the 3D view still draws six.', '手臂動作是依六格規劃的，增加格數需要重新規劃，3D 畫面也仍顯示六格。', '10-menu-and-ordering'],
  ['forget', 'pickup', 'Drinks nobody collects', '沒人領取的飲料', 0, 20, .5, 2, pct, 'guess', 'Not researched. The shop would learn it in the first weeks.', '尚未研究，開店幾週後就會知道。', '10-menu-and-ordering'],
  ['clear', 'pickup', 'Who empties a forgotten locker', '誰來清空沒人領的格子', [['robot', 'The robot', '機器人'], ['visit', 'The next visit', '下次維護']], 'robot', 'choice', 'The arm can take a drink back out and drop it in a bin. We planned and checked the movement.', '手臂能把飲料拿出來、丟進回收桶，動作已規劃並檢查。', '10-menu-and-ordering'],
  ['limit', 'pickup', 'Robot clears it after', '機器人幾分鐘後清空', 10, 120, 5, 20, min, 'choice', 'The screen has to tell customers this limit.', '點餐螢幕要告知顧客這個時限。', '10-menu-and-ordering'],
  ['tPick', 'pickup', 'Time to collect a finished drink', '做好到領取的時間', 5, 300, 5, 45, sec, 'guess', 'The average. A few people take several minutes.', '這是平均值，少數人會拖上幾分鐘。', '10-menu-and-ordering'],
  ['visitHours', 'care', 'Paid hours per visit', '每次到店計薪時數', .25, 4, .25, m.visit_hours, v => v + R.t(' h', ' 小時'), 'est', 'About 95 minutes before opening and 75 in the afternoon, by our task list.', '依工作清單，開店前約 95 分鐘，下午約 75 分鐘。', '11-running-the-shop'],
  ['wage', 'care', 'Hourly pay, with insurance', '時薪（含保險）', 180, 500, 5, m.wage, money, 'est', 'The minimum wage rises to NT$205 on 1 January 2027.', '最低時薪 2027 年 1 月 1 日起調為 NT$205。', '3-business-case'],
  ['onCall', 'care', 'Someone on call, a month', '每月待命費', 0, 4e4, 1000, m.on_call, money, 'est', '', ''],
  ['rent', 'monthly', 'Rent a month', '每月店租', 1e4, 15e4, 1000, m.rent, money, 'est', 'Ordinary districts run about NT$2,500–5,500 a ping, prime ones NT$6,000–14,000.', '一般地段每坪約 NT$2,500–5,500，精華地段 NT$6,000–14,000。', '3-business-case'],
  ['utilities', 'monthly', 'Power and water', '水電費', 5000, 8e4, 1000, m.utilities, money, 'est', 'Our estimate. Goes up by a fifth if the shop is open 24 hours.', '我們的估計。24 小時營業會增加兩成。', '8-equipment'],
  ['other', 'monthly', 'Internet, insurance, accounts, marketing', '網路、保險、記帳、行銷', 0, 1e5, 1000, m.other, money, 'est', '', ''],
  ['ingredients', 'cup', 'Ingredients, cup and lid', '原料、紙杯與封膜', 5, 40, 1, m.ingredients, money, 'est', 'The draft recipes average about NT$14.6. The rest is for waste and straws.', '配方草稿平均約 NT$14.6，其餘留給耗損與吸管。', '9-recipes'],
  ['fee', 'cup', 'Payment fees', '支付手續費', 0, 6, .5, m.payment_fee * 100, pct, 'est', 'LINE Pay lists 3.15%. Cards usually run 2 to 3%.', 'LINE Pay 公告 3.15%，信用卡通常 2 到 3%。', '14-costs'],
  ['tax', 'cup', 'Sales tax inside the price', '售價內含營業稅', 0, 10, 1, m.sales_tax * 100, pct, 'est', '', ''],
  ['budget', 'open', 'Budget', '預算', 1e6, 6e6, 1e5, m.budget, money, 'choice', 'NT$3 million covers everything for one store.', 'NT$300 萬要涵蓋一間店的全部費用。', 'PLAN'],
  ['fitOut', 'open', 'Fit-out, wiring, drains, sign', '裝潢、配電、排水、招牌', 0, 2e6, 1e4, m.fit_out, money, 'est', 'Added up from the price list.', '由逐項價格加總。', '14-costs'],
  ['equipment', 'open', 'Order screen, payment, water filter', '點餐螢幕、付款設備、濾水器', 0, 1e6, 1e4, m.equipment, money, 'est', 'Added up from the price list.', '由逐項價格加總。', '14-costs'],
  ['automation', 'open', 'Tea equipment, lockers, cameras', '煮茶設備、取餐櫃、監視器', 0, 1e6, 1e4, m.automation, money, 'est', 'Added up from the price list.', '由逐項價格加總。', '14-costs'],
  ['stock', 'open', 'First stock and opening marketing', '首批備料與開幕行銷', 0, 1e6, 1e4, m.opening_stock_marketing, money, 'est', '', ''],
  ['registration', 'open', 'Registration, testing, insurance', '登記、檢驗、保險', 0, 3e5, 5000, m.registration, money, 'est', 'Not itemised yet.', '尚未逐項估價。', '13-permits'],
  ['deposit', 'open', 'Deposit and first rent, in months', '押金加首月租金（月數）', 1, 8, 1, m.deposit_months, plain, 'est', '', ''],
  ['spare', 'open', 'Set aside for surprises', '預備金', 0, 30, 1, m.contingency * 100, pct, 'choice', '', ''],
  ['arm', 'times', 'Arm speed, against the plan', '手臂速度（相對於規劃）', 40, 100, 5, 100, pct, 'est', 'At 100% no joint passes 55% of its top speed.', '100% 時，各關節都不超過極速的 55%。', '4-robot-cycle'],
  ['tIce', 'times', 'Ice', '加冰', 1, 12, 1, 4, sec, 'est', '', '', '4-robot-cycle'],
  ['tTea', 'times', 'Pouring tea', '倒紅茶', 4, 30, 1, 10, sec, 'est', '', '', '4-robot-cycle'],
  ['tCoffee', 'times', 'Grinding and brewing coffee', '磨豆與沖煮咖啡', 15, 90, 5, 35, sec, 'est', '', '', '4-robot-cycle'],
  ['tSeal', 'times', 'Sealing the top', '封口', 2, 15, 1, 6, sec, 'est', '', '', '4-robot-cycle'],
  ['roomW', 'room', 'Room width', '空間寬度', 2.8, 6, .05, near(room[2] - room[0]), met, 'choice', '5 ping is 3.3 m by 5 m.', '5 坪約 3.3 m × 5 m。', '7-floor-plan'],
  ['roomF', 'room', 'Customer area depth', '顧客區深度', 1.6, 5, .01, near(D.shop.wall[0] - room[1]), met, 'choice', '', '', '7-floor-plan'],
  ['roomB', 'room', 'Robot area depth', '機器人區深度', 2.2, 5, .01, near(room[3] - D.shop.wall[1]), met, 'choice', '', '', '7-floor-plan'],
  ['shift', 'room', 'Robot left of centre', '機器人偏左', -.3, .3, .01, near((room[0] + room[2]) / 2), cm, 'choice', 'It stands left because the sealer sticks out further than the cup dropper.', '封口機比落杯器突出，所以手臂偏左。', '7-floor-plan'],
];
for (const [k, en, zh, st] of [['cup', 'Cup dropper', '落杯器', 'real'], ['ice', 'Ice machine', '製冰機', 'real'], ['coffee', 'Coffee machine', '咖啡機', 'real'], ['tea', 'Tea fridge', '紅茶冰箱', 'real'], ['seal', 'Sealer', '封口機', 'real']]) {
  const why = ['Size of the reference model.', '參考機型的尺寸。', '8-equipment'];
  I.push([k + 'D', 'size', en + ' depth', zh + '深度', .15, 1, .005, box(k + '_stand')[0], v => (v * 100).toFixed(1).replace('.0', '') + ' cm', st, ...why]);
  I.push([k + 'W', 'size', en + ' width', zh + '寬度', .15, .8, .005, k === 'cup' ? box('cup_head')[1] : box(k + '_stand')[1], v => (v * 100).toFixed(1).replace('.0', '') + ' cm', st, ...why]);
}
R.IN = {};
I.forEach(a => {
  const pick = Array.isArray(a[4]), [id, g, en, zh] = a, r = a.slice(pick ? 6 : 9);
  R.IN[id] = {id, g, en, zh, pick, ...(pick ? {opts: a[4], def: a[5]} : {min: a[4], max: a[5], step: a[6], def: +a[7].toFixed(4), fmt: a[8], top: a[8] === money ? a[5] * 5 : a[5], scale: g === 'size' || id === 'shift' ? 100 : 1}), st: r[0], why: [r[1], r[2]], doc: r[3],
    locked: g === 'size' && id.endsWith('W')};   /* a new machine width needs a new arm plan, which the site can't make. Set to false to unlock */
});
R.name = id => R.t(R.IN[id].en, R.IN[id].zh);
R.say = (id, v = R.v[id]) => { const i = R.IN[id]; if (!i.pick) return i.fmt(v); const o = i.opts.find(o => o[0] === v); return R.t(o[1], o[2]) };

/* ---------- values ---------- */
R.v = {};
const good = (id, x) => { const i = R.IN[id]; if (!i) return; if (i.locked) return i.def; if (i.pick) return i.opts.some(o => o[0] === String(x)) ? String(x) : undefined; const n = parseFloat(x); return Number.isFinite(n) ? +Math.min(i.top, Math.max(i.min, n)).toFixed(4) : undefined };
R.changed = () => Object.keys(R.IN).filter(id => R.v[id] !== R.IN[id].def);
const derive = () => { const v = R.v, o = +v.hours; R.P = {...v, arms: +v.arms, lockers: +v.lockers, a: o, b: o === 11 ? 21 : o === 8 ? 22 : 24} };
/* set several at once, so everything that listens runs only once */
R.set = o => { const ids = []; for (const id in o) { const x = good(id, o[id]); if (x !== undefined && x !== R.v[id]) { R.v[id] = x; ids.push(id) } } if (!ids.length) return; derive(); store.set('rds-inputs', JSON.stringify(Object.fromEntries(R.changed().map(k => [k, R.v[k]])))); R.tell('change', ids); R.address() };
R.reset = (ids = Object.keys(R.IN)) => R.set(Object.fromEntries(ids.map(id => [id, R.IN[id].def])));

/* ---------- address: #tab/page?rent=50000&lang=zh ---------- */
R.route = ['overview'];
const query = () => { const q = new URLSearchParams(); R.changed().forEach(id => q.set(id, R.v[id])); q.set('lang', R.lang); return q };
R.address = () => { if (R.ready) history.replaceState(null, '', '#' + R.route.join('/') + '?' + query()) };
R.link = () => location.href.split('#')[0] + '#' + R.route.join('/') + '?' + query();
R.go = (...route) => { if (route.join('/') !== R.route.join('/')) history.pushState(null, '', '#' + route.join('/') + '?' + query()); R.route = route; R.tell('route'); };
/* links and saved settings from before milk was split in two */
const split = o => { if (o.milkShare !== undefined) { o.milkTea ??= o.milkShare; o.milkCoffee ??= o.milkShare; delete o.milkShare } return o };
const load = () => { const [path, q] = location.hash.slice(1).split('?'), p = new URLSearchParams(split(Object.fromEntries(new URLSearchParams(q)))); if (path) R.route = path.split('/').map(decodeURIComponent); return p };
addEventListener('popstate', () => { const p = load(); if (p.size) { const o = Object.fromEntries(Object.keys(R.IN).map(id => [id, p.get(id) ?? R.IN[id].def])); R.set(o) } R.tell('route') });
Object.keys(R.IN).forEach(id => R.v[id] = R.IN[id].def);
{ const p = load(), given = [...p.keys()].some(k => R.IN[k]); let o = {};
  if (given) o = Object.fromEntries(p); else if (!p.size) try { o = split(JSON.parse(store.get('rds-inputs')) || {}) } catch {}
  for (const id in o) { const x = good(id, o[id]); if (x !== undefined) R.v[id] = x }
  R.lang = ({en: 'en', zh: 'zh'})[p.get('lang')] || store.get('rds-lang') || (/^zh/i.test(navigator.language) ? 'zh' : 'en') }
derive();
return R;
})();
