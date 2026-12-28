/* Collects everything the website shows into site/.  Run:  node build.mjs      (Vercel runs it on every deploy)
   The research pages come from docs/ and PLAN.md, the starting numbers from model/business_model.py,
   the layout and arm movements from simulations/robot-cell/data.js. Edit those, never the copies in site/.
   node build.mjs --check   changes nothing; fails if site/ or a Chinese page is out of date */
import {readFileSync as read, writeFileSync as write, existsSync} from 'node:fs';
const check = process.argv.includes('--check'), root = new URL('.', import.meta.url), file = p => new URL(p, root), text = p => read(file(p), 'utf8'), problems = [];

const PAGES = ['PLAN', '1-market-and-competitors', '2-robot-options', '3-business-case', '4-robot-cycle', '5-steps-rules-gaps', '6-simulation-tools', '7-floor-plan', '8-equipment', '9-recipes', '10-menu-and-ordering'];
const shape = s => ({links: [...s.matchAll(/\]\((\S+?)\)/g)].map(m => m[1].replace(/^(\.\.\/)+/, '').replace(/^docs\//, '')).sort().join('\n'), headings: (s.match(/^#+ /gm) || []).length, rows: (s.match(/^\|/gm) || []).length, bullets: (s.match(/^(- |\d+\. )/gm) || []).length});
const docs = {};
for (const slug of PAGES) {
  const en = text(slug === 'PLAN' ? 'PLAN.md' : `docs/${slug}.md`), path = `docs/zh/${slug}.md`;
  if (!existsSync(file(path))) { problems.push(`${path} is missing`); docs[slug] = {en, zh: en}; continue; }
  const zh = text(path), a = shape(en), b = shape(zh);
  for (const k in a) if (a[k] !== b[k]) problems.push(`${path} doesn't match the English page: ${k}`);
  docs[slug] = {en, zh};
}

const py = text('model/business_model.py'), model = {budget: +py.match(/^BUDGET = ([\d_]+)/m)[1].replaceAll('_', '')};
for (const [, k, v] of py.match(/^PLAN = \{[\s\S]*?^\}/m)[0].matchAll(/"(\w+)": ([\d_.]+)/g)) model[k] = +v.replaceAll('_', '');

/* the menu for the order screen, from the lists in model/recipes.py */
const rp = text('model/recipes.py'), menu = {};
for (const [, k, body] of rp.matchAll(/^(DRINKS|LESS_ICE|NO_ICE) = \{([\s\S]*?)^\}/gm)) menu[k.toLowerCase()] = JSON.parse('{' + [...body.matchAll(/^ +("[^"]+": \{.*\}),/gm)].map(m => m[1]).join(',') + '}');
for (const [, k, body] of rp.matchAll(/^(SUGAR|PRICE|TEA) = (\{.*?\})/gm)) menu[k.toLowerCase()] = JSON.parse(body);
if (Object.keys(menu).length !== 6 || Object.keys(menu.drinks).length !== 4) throw new Error('build.mjs could not read the menu in model/recipes.py');

const out = {'site/content.js': '/* Made by build.mjs from docs/, PLAN.md and model/. Do not edit. */\nwindow.CONTENT=' + JSON.stringify({model, menu, docs}) + ';\n', 'site/data.js': text('simulations/robot-cell/data.js')};
for (const p in out) {
  if (existsSync(file(p)) && text(p) === out[p]) continue;
  if (check) problems.push(`${p} is out of date: run node build.mjs`); else { write(file(p), out[p]); console.log('wrote', p); }
}
problems.forEach(p => console.log('  !', p));
if (check && problems.length) process.exit(1);
console.log(problems.length ? 'built, with the notes above' : 'site is up to date');
