/* The research: reads the pages in docs/ and PLAN.md, and the facts other tabs need from them. */
RDS.research = (() => {
const R = {}, {t} = RDS, docs = CONTENT.docs, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
R.slugs = ['PLAN', ...Object.keys(docs).filter(k => k !== 'PLAN')]; R.text = (slug, l = RDS.lang) => docs[slug][l]; R.title = slug => R.text(slug).match(/^# (.+)/m)[1];
const url = u => { if (/^https?:/.test(u)) return `href="${u}" target="_blank" rel="noopener"`; const s = u.replace(/^.*\//, '').replace(/\.md$/, ''); return docs[s] ? `href="#research/${s}" data-go="research/${s}"` : null };
const inline = R.inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((\S+?)\)/g, (_, a, u) => { const h = url(u); return h ? `<a ${h}>${a}</a>` : a }).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const cells = l => l.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
/* only the Markdown these pages use: headings, paragraphs, lists, tables, code blocks and the floor plan picture */
R.html = md => { const L = md.split('\n'), out = []; let i = 0;
  while (i < L.length) { const l = L[i]; let m;
    if (!l.trim()) i++;
    else if (l.startsWith('```')) { const b = []; i++; while (i < L.length && !L[i].startsWith('```')) b.push(L[i++]); i++; out.push(`<pre tabindex="0"><code>${esc(b.join('\n'))}</code></pre>`) }
    else if (m = l.match(/^(#+) (.+)/)) { out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++ }
    else if (/^!\[/.test(l)) { out.push(`<div class="picture">${RDS.pages.svg({dims: 1, people: 1, route: 1})}</div><p><a href="#floor" data-go="floor">${t('Open the live floor plan', '開啟可調整的平面圖')}</a></p>`); i++ }
    else if (l.startsWith('|')) { const rows = []; while (i < L.length && L[i].startsWith('|')) rows.push(cells(L[i++])); out.push(`<div class="table" tabindex="0"><table><thead><tr>${rows[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(2).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`) }
    else if (/^(- |\d+\. )/.test(l)) { const tag = l.startsWith('- ') ? 'ul' : 'ol', b = []; while (i < L.length && /^(- |\d+\. )/.test(L[i])) b.push(L[i++].replace(/^(- |\d+\. )/, '')); out.push(`<${tag}>${b.map(x => `<li>${inline(x)}</li>`).join('')}</${tag}>`) }
    else { const b = []; while (i < L.length && L[i].trim() && !/^(#+ |- |\d+\. |\||```|!\[)/.test(L[i])) b.push(L[i++]); if (!b.length) b.push(L[i++]); out.push(`<p>${b.map(inline).join('<br>')}</p>`) } }
  return out.join('') };
/* table number n on a page, as rows of raw cells. The Chinese pages keep the same rows in the same order */
const table = (slug, n, l) => { const T = []; let on = false; R.text(slug, l).split('\n').forEach(x => { if (x.startsWith('|')) { if (!on) T.push([]); on = true; T.at(-1).push(cells(x)) } else on = false }); return T[n].slice(2) };
const row = (slug, n, re) => { const i = table(slug, n, 'en').findIndex(r => re.test(r[0])); return i < 0 ? null : table(slug, n, RDS.lang)[i] };
R.blockers = () => table('PLAN', 0, RDS.lang).map((r, i) => ({n: r[0], what: r[1], how: r[2], out: r[3], status: r[4], state: /Done/.test(table('PLAN', 0, 'en')[i][4]) ? 'done' : /Next/.test(table('PLAN', 0, 'en')[i][4]) ? 'next' : 'todo'}));
const EQ = {cup: [/^Drop/, /^Cup dropper/, /^Cup dropper/], ice: [/^Ice/, /^Ice/, /ice machine/], coffee: [/^Coffee and/, /^Coffee/, /^Coffee machine/], milk: [/^Milk/, /^Milk/, /^Milk fridge/], tea: [/^Tea fridge/, /^Tea fridge/, /^Tea fridge/], seal: [/^Seal/, /^Sealer/, /sealer$/], brewer: [/^Brew/, /^Tea brewer/, /^Tea brewer/], arm: [/^Move the cup/, /^Robot arm/, /^Robot arm/]};
R.machine = k => { const [a, b, c] = EQ[k], size = a && row('8-equipment', 0, a), power = row('8-equipment', 1, b), price = c && row('8-equipment', 3, c); return {model: size?.[1], size: size?.[2], source: size?.[3], power: power[1], water: power[2], drain: power[3], price: price?.[1]} };
R.wet = k => { const p = row('8-equipment', 1, EQ[k][1]), e = table('8-equipment', 1, 'en').find(r => EQ[k][1].test(r[0])); return {power: p[1], water: /^Yes/.test(e[2]), drain: /^Yes/.test(e[3])} };
/* pages and lines that contain every word */
R.search = q => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); if (!w.length) return null; return R.slugs.flatMap(slug => R.text(slug).split('\n').filter(l => l.trim() && !/^\|[-| ]+$/.test(l)).filter(l => { const p = plain(l).toLowerCase(); return w.every(x => p.includes(x)) }).slice(0, 4).map(l => ({slug, line: plain(l)}))) };
const plain = l => l.replace(/\]\(\S+?\)/g, '').replace(/[[*`]/g, '').replace(/^#+ |^- |^\d+\. /, '').replace(/^\||\|$/g, '').replace(/\|/g, ' · ').trim();
R.esc = esc; return R;
})();
