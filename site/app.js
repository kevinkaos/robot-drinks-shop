/* Tabs, the adjustment panel, and keeping everything on screen in step. */
(() => {
const {$, t, nt, near} = RDS, G = RDS.pages, tab = () => RDS.route[0], VIEWS = ['overview', 'floor', 'sim', 'money', 'research'];
const FIRST = {overview: ['demand', 'robot'], floor: ['room', 'size'], shop: ['demand', 'robot', 'care', 'supply', 'pickup'], arm: ['times'], order: ['demand', 'cup'], money: ['demand', 'robot', 'monthly', 'cup', 'open'], research: []}, here = () => tab() === 'sim' ? RDS.route[1] : tab();

/* ---------- panel ---------- */
const P = $('panel'); let openGroups = new Set();
const drawPanel = () => { const first = FIRST[here()] || [], order = [...RDS.GROUPS].sort((a, b) => first.includes(b[0]) - first.includes(a[0])), y = P.scrollTop;
  P.innerHTML = `<div id="pTop"><div class="cardTop"><h2>${t('Adjust the plan', '調整計畫')}</h2><button id="pClose" aria-label="${t('Close', '關閉')}">✕</button></div><dl id="pLive"></dl><div id="pActs"><button id="pReset">${t('Reset all', '全部還原')}</button><button id="pLink">${t('Copy link', '複製連結')}</button><button id="pList">${t('Copy changes', '複製變更')}</button></div></div>
   ${order.map(([g, en, zh]) => `<details data-g="${g}"${openGroups.has(g) ? ' open' : ''}><summary>${t(en, zh)}<b class="n" hidden></b></summary><div>${Object.values(RDS.IN).filter(i => i.g === g).map(i => G.control(i.id)).join('')}</div></details>`).join('')}`;
  P.querySelectorAll('details').forEach(d => d.ontoggle = () => openGroups[d.open ? 'add' : 'delete'](d.dataset.g)); P.scrollTop = y; G.sync(P); live(); counts() };
const live = () => { if (P.hidden || !$('pLive')) return; const s = G.res; $('pLive').innerHTML = [[s.profit < 0 ? t('Loss a month', '每月虧損') : t('Profit a month', '每月獲利'), nt(near(Math.abs(s.profit))), s.profit < 0], [t('Cups a day', '每天杯數'), `${Math.round(s.sold)} / ${isFinite(s.even) ? Math.ceil(s.even) : '–'}`, s.sold < s.even, t('Sold / break-even', '售出／損益兩平')], [s.left < 0 ? t('Over budget', '超出預算') : t('Left after opening', '開店後剩餘'), nt(Math.abs(near(s.left, 1e4))), s.left < 0], [t('Floor plan', '平面圖'), G.fits ? t('Fits', '放得下') : t('Too tight', '太擠'), !G.fits]].map(x => `<div class="${x[2] ? 'no' : ''}"><dt>${x[3] || x[0]}</dt><dd class="num">${x[1]}</dd></div>`).join('') };
const counts = () => { const c = RDS.changed(); $('count').hidden = !c.length; $('count').textContent = c.length; $('count').setAttribute('aria-label', t(`${c.length} changed`, `已變更 ${c.length} 項`)); if (P.hidden) return; $('pReset').disabled = $('pList').disabled = !c.length; P.querySelectorAll('details').forEach(d => { const n = c.filter(id => RDS.IN[id].g === d.dataset.g).length, b = d.querySelector('.n'); b.hidden = !n; b.textContent = n }) };
const panel = (open, group, id) => { const was = !P.hidden; P.hidden = !open; document.body.classList.toggle('with-panel', open); $('adjust').setAttribute('aria-expanded', open); if (!open) { if (was) $('adjust').focus({preventScroll: true}); return }
  if (innerWidth < 900 && !was) document.querySelector({shop: '#sStage', arm: '#aStage', floor: '#plan'}[here()] || '#none')?.scrollIntoView({block: 'start'});   /* keep it visible above the panel */
  if (group) openGroups = new Set([group]); else if (!was) openGroups = new Set((FIRST[here()] || []).slice(0, 1)); if (!was) P.scrollTop = 0; drawPanel(); const e = id ? P.querySelector(`[data-c="${id}"]`) : group && P.querySelector(`[data-g="${group}"]`);
  if (e) { P.scrollTop += e.getBoundingClientRect().top - P.getBoundingClientRect().top - $('pTop').offsetHeight - 10; if (id) { e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 1400); (e.querySelector('[data-num]') || e.querySelector('input')).focus({preventScroll: true}) } } else if (!was) $('pClose').focus({preventScroll: true}) };
const told = s => { $('told').textContent = s; $('told').classList.add('on'); clearTimeout(told.t); told.t = setTimeout(() => $('told').classList.remove('on'), 2200) };
const copy = async (s, ok) => { try { await navigator.clipboard.writeText(s); told(ok) } catch { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); const done = document.execCommand('copy'); a.remove(); told(done ? ok : t('Copying was blocked by the browser', '瀏覽器阻擋了複製')) } };
const changes = () => [t('Changes from the plan:', '與原計畫不同之處：'), ...RDS.changed().map(id => `- ${RDS.name(id)}: ${RDS.say(id, RDS.IN[id].def)} → ${RDS.say(id)}`), '', t(`Result: ${nt(near(G.res.profit))} a month, ${Math.round(G.res.sold)} cups a day, floor plan ${G.fits ? 'fits' : 'too tight'}`, `結果：每月 ${nt(near(G.res.profit))}，每天 ${Math.round(G.res.sold)} 杯，平面圖${G.fits ? '放得下' : '太擠'}`), RDS.link()].join('\n');

/* ---------- redraw ---------- */
const draw = () => { const v = tab(); if (v === 'overview') G.overview(); if (v === 'floor') G.floor(); if (v === 'money') G.money(); if (v === 'research') G.research(); if (v === 'sim' && RDS.route[1] === 'shop') G.day() };
const route = () => { let r = RDS.route; if (!VIEWS.includes(r[0])) r = RDS.route = ['overview']; if (r[0] === 'sim' && !['shop', 'arm', 'order'].includes(r[1])) r = RDS.route = ['sim', 'shop'];
  VIEWS.forEach(v => $('v-' + v).hidden = v !== r[0]); document.querySelectorAll('#tabs a').forEach(a => a.dataset.go.split('/')[0] === r[0] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (r[0] === 'sim') { const now = r[1]; $('simShop').hidden = $('situations').hidden = now !== 'shop'; $('simArm').hidden = $('drinks').hidden = now !== 'arm'; $('simOrder').hidden = now !== 'order'; document.querySelector(`[name=sim][value=${r[1]}]`).checked = true; RDS[now + 'View'].start() }
  draw(); if (!P.hidden) { openGroups = new Set((FIRST[here()] || []).slice(0, 1)); P.scrollTop = 0; drawPanel() } RDS.address() };
let wait, waitF; RDS.on('change', ids => { G.sync(); counts(); clearTimeout(wait); wait = setTimeout(() => { G.refresh(); live(); if (tab() !== 'floor') draw() }, 110);
  if (ids.some(i => RDS.floor.KEYS.includes(i))) { clearTimeout(waitF); waitF = setTimeout(() => { G.refloor(); live(); if (tab() === 'floor') { const f = document.activeElement?.id; G.floor(); if (f) $(f)?.focus() } }, 60) } });
RDS.on('route', () => { route(); $('find').value = ''; if (tab() === 'research') G.research(); scrollTo(0, 0); $('main').focus({preventScroll: true}) });
RDS.on('lang', () => { document.querySelector(`[name=lang][value=${RDS.lang}]`).checked = true; draw(); if (!P.hidden) drawPanel(); counts() });

/* ---------- input ---------- */
document.addEventListener('input', e => { const x = e.target; if (x.dataset.in) RDS.set({[x.dataset.in]: x.value}); else if (x.name === 'lang') RDS.setLang(x.value); else if (x.name === 'sim') RDS.go('sim', x.value); else if (x.id === 'find') G.research() });
const raw = id => +(RDS.v[id] * RDS.IN[id].scale).toFixed(2);
document.addEventListener('focusin', e => { const id = e.target.dataset?.num; if (id) { e.target.value = raw(id); e.target.select() } });
document.addEventListener('focusout', e => { const id = e.target.dataset?.num; if (!id) return; const n = parseFloat(e.target.value.replace(/[^\d.-]/g, '')); if (Number.isFinite(n) && n !== raw(id)) RDS.set({[id]: n / RDS.IN[id].scale}); e.target.value = RDS.say(id) });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.num) e.target.blur(); if (e.key === 'Escape' && !P.hidden) panel(false); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-pick]')) { e.preventDefault(); pick(e.target.dataset.pick) } });
const pick = k => { G.pick = G.pick === k ? '' : k; G.plan(); G.card() }, SETS = {base: {}, quiet: {cust: 110}, busy: {cust: 420, visits: 3}, bad: {faults: 10, fix: 120}};
document.addEventListener('click', e => { const q = s => e.target.closest(s); let x;
  if (x = q('[data-go]')) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (innerWidth < 900 && P.contains(x)) panel(false); RDS.go(...x.dataset.go.split('/')) }
  else if (x = q('[data-pick]')) pick(x.dataset.pick); else if (x = q('[data-undo]')) RDS.reset([x.dataset.undo]); else if (x = q('[data-edit]')) panel(true, RDS.IN[x.dataset.edit].g, x.dataset.edit); else if (x = q('[data-panel]')) panel(true, x.dataset.panel); else if (x = q('[data-own]')) RDS.set({own: x.dataset.own});
  else if (x = q('[data-layer]')) { const k = x.dataset.layer; G.show[k] = !G.show[k]; x.setAttribute('aria-pressed', G.show[k]); G.plan() }
  else if (x = q('[data-set]')) { const d = Object.fromEntries(['cust', 'visits', 'faults', 'fix'].map(k => [k, RDS.IN[k].def])); RDS.set({...d, ...SETS[x.dataset.set]}); RDS.shopView.again() }
  else if (q('#adjust')) panel(P.hidden); else if (q('#pClose')) panel(false); else if (q('#pReset')) RDS.reset(); else if (q('#pLink')) copy(RDS.link(), t('Link copied, with your numbers in it', '已複製連結，內含你的設定')); else if (q('#pList')) copy(changes(), t('Changes copied', '已複製變更')) });

G.refresh(); G.refloor(); RDS.ready = true; RDS.setLang(RDS.lang); route();
})();
