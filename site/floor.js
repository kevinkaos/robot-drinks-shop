/* The floor plan as numbers: where everything stands for the chosen sizes, and whether people still fit.
   Same tests as simulations/robot-cell/source/shop.py. Metres, the arm at (0, 0), customers towards -y. */
RDS.floor = (() => {
const F = {}, D = CELL, S0 = D.shop, STAFF = .6, CUSTOMER = .5, BODY = .22, DEEP = .6, rad = a => a * Math.PI / 180, r3 = v => Math.round(v * 1e4) / 1e4;
F.KEYS = ['roomW', 'roomF', 'roomB', 'shift', ...['cup', 'ice', 'coffee', 'tea', 'seal'].flatMap(k => [k + 'D', k + 'W'])];
F.MACHINES = ['cup', 'ice', 'coffee', 'tea', 'seal']; F.BODY = BODY;
F.corners = b => { const t = rad(b.a), c = Math.cos(t), s = Math.sin(t); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [b.c[0] + i * b.s[0] / 2 * c - j * b.s[1] / 2 * s, b.c[1] + i * b.s[0] / 2 * s + j * b.s[1] / 2 * c]) };
/* a deeper machine grows away from the arm; the cup stays where the arm expects it */
const boxes = P => D.boxes.map(b => { const k = b.n.split('_')[0], part = b.n.split('_')[1]; if (!F.MACHINES.includes(k)) return b;
  const dd = P[k + 'D'] - RDS.IN[k + 'D'].def, dw = P[k + 'W'] - RDS.IN[k + 'W'].def; if (!dd && !dw) return b;
  const s = [...b.s], c = [...b.c], u = D.stations[k].u, grow = part === 'stand' || part === 'body' && k !== 'tea' && k !== 'cup' || k === 'cup' && part === 'head', move = k === 'cup' && part === 'body' ? dd : grow ? dd / 2 : 0;
  if (grow) s[0] += dd; if (part === 'stand' ? k !== 'cup' : k !== 'tea' && part !== 'tube' && !(k === 'cup' && part !== 'head') && !(k === 'seal' && part === 'tray')) s[1] += dw;
  return {...b, s, c: [c[0] + u[0] * move, c[1] + u[1] * move, c[2]]} });
F.outer = (L, k) => { const u = D.stations[k].u; return Math.max(...L.boxes.filter(b => b.n.startsWith(k + '_')).flatMap(F.corners).map(p => p[0] * u[0] + p[1] * u[1])) };
F.layout = P => {
  const x0 = r3(-P.roomW / 2 + P.shift), x1 = r3(P.roomW / 2 + P.shift), wall = S0.wall, y0 = r3(wall[0] - P.roomF), y1 = r3(wall[1] + P.roomB), O = S0.room, L = {room: [x0, y0, x1, y1], wall, lockers: S0.lockers, pickupY: S0.pickupY, boxes: boxes(P)};
  /* things on a wall move with that wall */
  const left = x0 - O[0], right = x1 - O[2], back = y1 - O[3], street = y0 - O[1], mv = (r, dx, dy) => [r[0] + dx, r[1] + dy, r[2] + dx, r[3] + dy].map(r3);
  L.door = S0.door.map(x => r3(x + right)); L.screen = mv(S0.screen, left, 0);
  L.fixed = {sink: mv(S0.fixed['Sink and water filter'], left, 0), stock: mv(S0.fixed['Spare cups and stock'], right, back), brewer: mv(S0.fixed['Tea brewer'], left, back)};
  L.line = S0.line.map(([x, y], i) => [x + left, i > 3 ? y + street : y]); L.wait = S0.wait.map(([x, y]) => [x + right, y]);
  L.service = {}; F.MACHINES.forEach(k => { const r = F.outer(L, k) + STAFF / 2 + .03, u = D.stations[k].u; L.service[k] = [r * u[0], r * u[1]] });
  L.service.sink = [S0.service.sink[0] + left, S0.service.sink[1]]; L.service.stock = [S0.service.stock[0] + right, S0.service.stock[1] + back]; L.service.brewer = [S0.service.brewer[0] + left, S0.service.brewer[1] + back];
  L.area = P.roomW * (P.roomF + P.roomB + wall[1] - wall[0]); return L };
const rect = (x0, y0, x1, y1) => ({c: [(x0 + x1) / 2, (y0 + y1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2], a: 0});
const solids = (L, open) => { const [x0, y0, x1, y1] = L.room, w = .1, [a, b] = L.door, [w0, w1] = L.wall;
  return [rect(x0 - w, y0, x0, y1), rect(x1, y0, x1 + w, y1), rect(x0, y1, x1, y1 + w), rect(...L.screen), ...Object.values(L.fixed).map(r => rect(...r)), rect(x0, w0, a, w1), rect(b, w0, x1, w1), open ? rect(b, w0 - (b - a), b + .04, w0) : rect(a, w0, b, w1), ...L.boxes.map(b => ({c: b.c, h: [b.s[0] / 2, b.s[1] / 2], a: rad(b.a)})), {c: [0, 0], h: [.13, .13], a: 0}].map(o => ({...o, cos: Math.cos(o.a), sin: Math.sin(o.a)})) };
/* from a point to the nearest solid thing or standing person */
const dist = (px, py, things, people = []) => {
  let d = 9;
  for (let i = 0; i < things.length; i++) { const o = things[i], x = px - o.c[0], y = py - o.c[1], ox = Math.abs(x * o.cos + y * o.sin) - o.h[0]; if (ox >= d) continue; const oy = Math.abs(y * o.cos - x * o.sin) - o.h[1]; if (oy >= d) continue;
    const e = ox > 0 ? oy > 0 ? Math.sqrt(ox * ox + oy * oy) : ox : oy > ox ? oy : ox; if (e < d) d = e }
  for (let i = 0; i < people.length; i++) { const x = px - people[i][0], y = py - people[i][1], e = Math.sqrt(x * x + y * y) - BODY; if (e < d) d = e }
  return d };
/* for every point, the width of the tightest spot on the best way there */
const widest = (L, things, people, from) => { const q = .02, [x0, y0, x1, y1] = L.room, gy = y0 - .8, nx = Math.floor((x1 - x0) / q + 1e-6) + 1, ny = Math.floor((y1 - gy) / q + 1e-6) + 1, E = new Float64Array(nx * ny), T = new Float64Array(nx * ny).fill(-1);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) E[i * ny + j] = dist(x0 + i * q, gy + j * q, things, people);
  const at = p => Math.max(0, Math.min(nx - 1, Math.round((p[0] - x0) / q))) * ny + Math.max(0, Math.min(ny - 1, Math.round((p[1] - gy) / q))), H = [], K = [];
  const push = (w, k) => { let i = H.length; H.push(w); K.push(k); while (i) { const p = i - 1 >> 1; if (H[p] >= w) break; H[i] = H[p]; K[i] = K[p]; i = p } H[i] = w; K[i] = k };
  const pop = () => { const w = H[0], k = K[0], lw = H.pop(), lk = K.pop(), n = H.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && H[c + 1] > H[c]) c++; if (H[c] <= lw) break; H[i] = H[c]; K[i] = K[c]; i = c } H[i] = lw; K[i] = lk } return [w, k] };
  const s = at(from); T[s] = E[s]; push(E[s], s);
  while (H.length) { const [w, k] = pop(); if (w < T[k]) continue; const i = Math.floor(k / ny), j = k % ny; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b || i + a < 0 || i + a >= nx || j + b < 0 || j + b >= ny) continue; const n = (i + a) * ny + j + b, v = Math.min(w, E[n]); if (v > T[n] && v > .05) { T[n] = v; push(v, n) } } }
  return p => Math.max(0, 2 * T[at(p)]) };
F.behind = (L, k) => { const things = solids(L, false), u = D.stations[k].u, o = F.outer(L, k); return Math.min(...[-.15, 0, .15].map(s => { for (let i = 0; i < 600; i++) { const r = .01 + i * .005; if (dist(u[0] * (o + r) - u[1] * s, u[1] * (o + r) + u[0] * s, things) < .004) return r } return 3 })) };
/* gap between two neighbouring machines, seen from above */
const apart = (L, a, b) => { const of = k => L.boxes.filter(x => x.n.startsWith(k + '_')), edge = x => { const c = F.corners(x), out = []; c.forEach((p, i) => { const q = c[(i + 1) % 4]; for (let t = 0; t < 1; t += .05) out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) }); return out }, sol = l => l.map(b => ({c: b.c, h: [b.s[0] / 2, b.s[1] / 2], cos: Math.cos(rad(b.a)), sin: Math.sin(rad(b.a))})), one = (p, q) => { const t = sol(of(q)); return Math.min(...of(p).flatMap(edge).map(e => dist(e[0], e[1], t))) }; return Math.min(one(a, b), one(b, a)) };
F.check = L => { const out = [], add = (id, got, need, k) => out.push({id, k, got, need, ok: got >= need - 1e-6}), y0 = L.room[1], go = widest(L, solids(L, true), [], [0, y0 - .5]), crowd = [...L.line.slice(0, 3), ...L.wait];
  for (const k in L.service) add('route', go(L.service[k]), STAFF, k);
  F.MACHINES.forEach(k => add('behind', F.behind(L, k), DEEP, k));
  const c = widest(L, solids(L, false), crowd, [0, y0 - .15]); add('pickup', Math.min(...[-.24, 0, .24].map(x => c([x, L.pickupY]))), CUSTOMER);
  add('door', Math.min(...crowd.map(p => Math.hypot(p[0] - L.door[1], p[1] - L.wall[0]))) - BODY, L.door[1] - L.door[0]);
  add('gap', Math.min(...F.MACHINES.slice(1).map((k, i) => apart(L, F.MACHINES[i], k))), 0);
  return out };
/* the arm's movements were planned around these widths; a wider machine needs a new plan */
F.replan = P => F.MACHINES.some(k => P[k + 'W'] > RDS.IN[k + 'W'].def + 1e-6);
return F;
})();
