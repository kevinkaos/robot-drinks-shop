/* A working draft of the customer's order screen. The drinks, prices and amounts come from model/recipes.py. */
RDS.orderView = (() => {
const {$, t, nt} = RDS, M = CONTENT.menu, MOST = 4, box = () => $('simOrder');
const NAME = {'Black tea': ['Black tea', '紅茶'], 'Black tea with milk': ['Milk tea', '鮮奶茶'], 'Coffee': ['Coffee', '咖啡'], 'Coffee with milk': ['Latte', '拿鐵']};
const SWEET = {none: ['No sugar', '無糖'], light: ['Light', '微糖'], half: ['Half', '半糖'], regular: ['Regular', '正常糖']}, ICE = {regular: ['Regular ice', '正常冰'], less: ['Less ice', '少冰'], none: ['No ice', '去冰']}, TEMP = {regular: ['Iced', '冰'], hot: ['Hot', '熱']}, CHANGE = {less: 'less_ice', none: 'no_ice', hot: 'hot'};   /* a coffee is iced or hot, a tea has an amount of ice */
const PAY = [['Card', '信用卡'], ['LINE Pay', 'LINE Pay'], ['EasyCard', '悠遊卡']], INVOICE = [['Phone barcode', '手機條碼載具'], ['Company tax ID', '公司統編'], ['Donate', '捐贈發票']];
const name = k => t(...NAME[k]), usual = k => Object.keys(M.sugar).find(s => M.sugar[s] === M.drinks[k].syrup), sugarG = s => Math.round(M.sugar[s] * .77);
const made = c => ({...M.drinks[c.k], ...M[CHANGE[c.ice]]?.[c.k], syrup: M.sugar[c.sweet]});
/* the same sums as cost() and leaves() in model/recipes.py */
const cost = d => { const p = M.price, leaf = M.tea.water * 1000 / M.tea.ratio; return d.tea * leaf * p.leaf / (M.tea.water * 1000 - leaf * M.tea.soaked_up) + d.beans * p.beans + d.milk * p.milk + d.syrup * p.syrup + p.cup + p.film };
const leaves = d => d.price / 1.05 - CONTENT.model.payment_fee * d.price - cost(d);
const said = c => [t(SWEET[c.sweet][0] + (c.sweet === 'none' ? '' : ' sugar'), SWEET[c.sweet][1]), t(...(M.hot[c.k] ? TEMP : ICE)[c.ice])].join(t(', ', '、')), total = () => S.cart.reduce((a, c) => a + M.drinks[c.k].price, 0);
let S; const fresh = () => ({at: 'start', cart: [], c: null, from: 0, took: 0, no: 0});
S = fresh();

/* ---------- the screen ---------- */
const glass = k => { const d = M.drinks[k], dark = d.tea ? '#b4511e' : '#4a2513', pale = d.tea ? '#d79a68' : '#b98a62'; return `<svg viewBox="0 0 40 50" aria-hidden="true"><path d="M6 8h28l-4 40H10z" fill="${d.milk ? pale : dark}"/><path d="M12 14l8-3 4 7-8 3zM22 22l8-1-1 8-8-1z" fill="#fff" opacity=".45"/><path d="M4 4h32v5H4z" fill="var(--key)"/></svg>` };
const choice = (id, legend, all, now) => `<fieldset class="opt"><legend>${legend}</legend><div class="seg">${Object.entries(all).map(([k, w]) => `<label><input type="radio" name="${id}" value="${k}"${k === now ? ' checked' : ''}><span>${t(...w)}</span></label>`).join('')}</div></fieldset>`;
const button = (act, text, main = 1, off = '') => `<button data-o="${act}" class="${main ? 'main' : ''}"${off}>${text}</button>`;
const SCREEN = {
  start: () => `<h2 tabindex="-1">${t('Black tea and coffee, made by a robot', '機器人現做紅茶與咖啡')}</h2><p>${t('Cards and mobile payment only', '只收信用卡與行動支付')}</p>${button('menu', t('Start an order', '開始點餐'))}`,
  menu: () => `<h2 tabindex="-1">${t('Choose a drink', '選擇飲料')}</h2><div class="drinks">${Object.keys(M.drinks).map(k => `<button data-o="pick:${k}">${glass(k)}<b>${name(k)}</b><span class="num">${nt(M.drinks[k].price)}</span></button>`).join('')}</div>${S.cart.length ? button('cart', t('Back to my order', '回到訂單'), 0) : ''}`,
  options: () => { const c = S.c, d = made(c); return `<h2 tabindex="-1">${name(c.k)}</h2>${choice('oSweet', t('Sweetness', '甜度'), SWEET, c.sweet)}${M.hot[c.k] ? choice('oIce', t('Iced or hot', '冰或熱'), TEMP, c.ice) + (c.ice === 'hot' ? `<p>${t('Served very hot. Let it cool before you drink.', '飲料很燙，請放涼一點再喝。')}</p>` : '') : choice('oIce', t('Ice', '冰量'), ICE, c.ice)}
    <p>${t(`Added sugar: ${sugarG(c.sweet)} g`, `添加糖：${sugarG(c.sweet)} 公克`)}</p><div class="end"><b class="num">${nt(d.price)}</b>${button('menu', t('Back', '返回'), 0)}${button('add', t('Add to order', '加入訂單'))}</div>` },
  cart: () => `<h2 tabindex="-1">${t('Your order', '你的訂單')}</h2><ul>${S.cart.map((c, i) => `<li><span><b>${name(c.k)}</b><small>${said(c)}</small></span><span class="num">${nt(M.drinks[c.k].price)}</span><button data-o="drop:${i}" aria-label="${t('Remove', '移除')} ${name(c.k)}">✕</button></li>`).join('')}</ul>
    ${S.cart.length < MOST ? button('menu', t('Add another drink', '再加一杯'), 0) : `<p>${t(`Up to ${MOST} drinks an order.`, `每筆訂單最多 ${MOST} 杯。`)}</p>`}<div class="end"><b class="num">${nt(total())}</b>${button('pay', t('Pay', '付款'))}</div>`,
  pay: () => `<h2 tabindex="-1">${t(`Pay ${nt(total())}`, `付款 ${nt(total())}`)}</h2>${choice('oInv', t('Invoice', '電子發票'), Object.fromEntries(INVOICE.map((w, i) => [i, w])), '0')}<p>${t('Then tap or scan with:', '選擇付款方式：')}</p><div class="ways">${PAY.map((w, i) => button('paid:' + i, t(...w))).join('')}</div>${button('cart', t('Back', '返回'), 0)}`,
  done: () => `<h2 tabindex="-1">${t('Paid. Your number is', '付款完成，取餐號碼')}</h2><strong class="num">${S.no}</strong><p>${t('Your locker lights up when the drink is ready. Scan your ticket or type the number to open it.', '飲料完成後，取餐格會亮燈。掃描取餐碼或輸入號碼即可開門。')}</p>${button('again', t('Order again', '再點一次'), 0)}`};

/* ---------- beside it: what this order means for us ---------- */
const side = () => { const c = S.at === 'options' ? S.c : S.cart.at(-1), d = c && made(c), row = (a, b) => b ? `<div><dt>${a}</dt><dd class="num">${b}</dd></div>` : '';
  $('oSide').innerHTML = `<h2>${t('What the robot makes', '機器人要做的')}</h2>${c ? `<p>${name(c.k)}${t(', ', '，')}${said(c)}</p><dl class="facts">${row(t('Syrup', '糖漿'), d.syrup && d.syrup + ' g')}${row(t('Ice', '冰'), d.ice ? d.ice + ' g' : t('None', '無'))}${row(t('Beans', '咖啡豆'), d.beans && d.beans + ' g')}${row(t('Coffee', '咖啡'), d.coffee && d.coffee + ' ml')}${row(t('Milk', '牛奶'), d.milk && d.milk + ' ml' + (c.ice === 'hot' ? t(', steamed', '，加熱') : ''))}${row(t('Tea', '紅茶'), d.tea && d.tea + ' ml')}${row(t('Costs us', '成本'), 'NT$' + cost(d).toFixed(1))}${row(t('Leaves', '剩下'), 'NT$' + leaves(d).toFixed(1))}</dl><p class="quiet">${t('After sales tax and payment fees, before waste.', '已扣營業稅與支付手續費，未含耗損。')}</p>` : `<p class="quiet">${t('Pick a drink to see its amounts, cost and what it leaves.', '選一杯飲料，查看份量、成本與剩餘金額。')}</p>`}
   <h2>${t('How long it takes to order', '點餐要多久')}</h2><p class="big num" id="oClock"></p><p class="quiet">${t(`From the first touch until payment. The shop simulation uses ${RDS.say('tOrder')}.`, `從第一次觸碰到付款完成。店面模擬目前採用 ${RDS.say('tOrder')}。`)}</p>${S.took ? button('use', t(`Use ${near5()} s in the simulation`, `在模擬中採用 ${near5()} 秒`), 0) : ''}
   <p><a href="#research/10-menu-and-ordering" data-go="research/10-menu-and-ordering">${t('Read the menu and ordering plan', '閱讀菜單與點餐規劃')}</a></p>`; tick() };
const near5 = () => Math.min(180, Math.max(15, Math.round(S.took / 5) * 5)), secs = () => S.took || (S.from ? (performance.now() - S.from) / 1000 : 0), tick = () => { const e = $('oClock'); if (e) e.textContent = Math.round(secs()) + t(' s', ' 秒') };
const draw = focus => { $('kiosk').className = 'at-' + S.at; $('kiosk').innerHTML = SCREEN[S.at](); side(); if (focus) $('kiosk').querySelector('h2').focus({preventScroll: true}) };
const act = a => { const [k, x] = a.split(/:(.*)/);
  if (k === 'use') return RDS.set({tOrder: near5()});
  if (k === 'again') S = fresh(); else if (k === 'pick') { S.c = {k: x, sweet: usual(x), ice: 'regular'}; S.at = 'options' }
  else if (k === 'add') { S.cart.push(S.c); S.at = 'cart' } else if (k === 'drop') { S.cart.splice(+x, 1); S.at = S.cart.length ? 'cart' : 'menu' }
  else if (k === 'paid') { S.took = secs(); S.no = 101 + Math.floor(Math.random() * 899); S.at = 'done' } else { if (!S.from) S.from = performance.now(); S.at = k }
  draw(true) };

const A = {started: false, start: () => { if (A.started) return; A.started = true; draw();
  box().addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) act(b.dataset.o) });
  box().addEventListener('input', e => { const {name: n, value} = e.target; if (n !== 'oSweet' && n !== 'oIce') return; S.c[n === 'oIce' ? 'ice' : 'sweet'] = value; draw(); box().querySelector(`[name=${n}][value=${value}]`).focus() });
  RDS.on('lang', () => draw()); RDS.on('change', () => side()); setInterval(() => { if (S.from && !S.took && box().offsetParent) tick() }, 500) }, made, cost, leaves, name};
return A;
})();
