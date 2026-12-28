// Disegni a biro generati dal codice: ogni linea è una spezzata con il tremolio della mano, ripassata due volte.
const Art = (() => {
  const INK = '#23318f', RED = '#cf2038', HI = '#efe448', GRN = '#8fcfa6', ORA = '#ffb27a', PAPER = '#f6f8f1';
  let seed = 1, W = 1.8; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, j = k => (rnd() - .5) * 2 * k;
  const n1 = x => Math.round(x * 10) / 10;
  // Forme: elenchi di punti
  const ell = (cx, cy, rx, ry, { k = 0, n = 2, a = 0, b = 360, m = 18 } = {}) => [...Array(m + 1)].map((_, i) => { const t = (a + (b - a) * i / m) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), p = 2 / n; return [cx + rx * (1 + k * s) * Math.sign(c) * Math.abs(c) ** p, cy + ry * Math.sign(s) * Math.abs(s) ** p]; });
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  const curve = P => { let d = `M${n1(P[0][0])} ${n1(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c; d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`; } return d; };
  const line = P => 'M' + P.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L');
  const wob = (P, k) => P.map(p => [p[0] + j(k), p[1] + j(k)]);
  // Lati dritti: spezzati a metà, con gli angoli che sbordano come a mano libera
  const sides = (P, k) => P.slice(1).map((q, i) => { const p = P[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, o = Math.min(3, L * .05), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; return curve([[p[0] - ux * o * rnd() + j(k), p[1] - uy * o * rnd() + j(k)], [(p[0] + q[0]) / 2 + j(k), (p[1] + q[1]) / 2 + j(k)], [q[0] + ux * o * rnd() + j(k), q[1] + uy * o * rnd() + j(k)]]); }).join('');
  const st = (d, c = INK, w = W, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
  // Contorno curvo o dritto, pieno di carta così copre quello che ha dietro
  const pen = (P, { c = INK, w = W, f, s = 0, k = w * .28 } = {}) => (f ? `<path d="${s ? line(P) : curve(P)}Z" fill="${f}"/>` : '') + st(s ? sides(P, k) : curve(wob(P, k)), c, w) + st(s ? sides(P, k * 2) : curve(wob(P, k * 2)), c, w * .55, .6);
  const seg = (x1, y1, x2, y2, o) => pen([[x1, y1], [x2, y2]], { s: 1, ...o });
  // Tratteggio a zigzag dentro una forma
  const hatch = (P, { a = -50, g = 4, c = INK, w = W * .6, o = .85 } = {}) => {
    const t = a * Math.PI / 180, co = Math.cos(t), si = Math.sin(t), R = P.map(([x, y]) => [x * co + y * si, -x * si + y * co]), ys = R.map(p => p[1]); let d = '', side = 0, last = null;
    for (let y = Math.min(...ys) + g * .6; y < Math.max(...ys); y += g * (1 + j(.25))) { const X = []; R.forEach((p, i) => { const q = R[(i + 1) % R.length]; if ((p[1] > y) !== (q[1] > y)) X.push(p[0] + (y - p[1]) * (q[0] - p[0]) / (q[1] - p[1])); }); if (X.length < 2) continue; X.sort((m, n) => m - n); let u = X[0] + rnd() * 1.5, v = X[X.length - 1] - rnd() * 1.5; if (side) [u, v] = [v, u]; side ^= 1; const pt = (x, yy) => n1(x * co - yy * si) + ' ' + n1(x * si + yy * co); d += (last === null ? 'M' : 'L') + pt(u, y + j(.4)) + 'L' + pt(v, y + j(.4)); last = y; }
    return d ? st(d, c, w, o) : '';
  };
  // Pennarello: colore pieno, fuori registro rispetto alla linea
  const felt = (P, c, dx = 2.5, dy = 1.5) => `<path d="${curve(wob(P.map(p => [p[0] + dx, p[1] + dy]), 1))}Z" fill="${c}" style="mix-blend-mode:multiply"/>`;
  const loops = (P, r, { c = INK, w = W * .8 } = {}) => { const Q = []; P.forEach(([x, y], i) => { for (let t = 0; t < 6; t++) { const q = P[i + 1] || [x, y], u = t / 6, an = t / 6 * 6.28 + i; Q.push([x + (q[0] - x) * u + Math.cos(an) * r * (1 + j(.3)), y + (q[1] - y) * u + Math.sin(an) * r * (1 + j(.3))]); } }); return st(curve(Q), c, w); };

  // Caricature. t testa [rx, ry, k, n], n naso, e occhi, m bocca, h capelli, b corpo [larghezza, spalle], v vestito, a accessori, col pennarello
  const NOSE = {
    lungo: [[47, 36], [40, 41], [27, 48], [17, 52], [15, 58], [22, 61], [34, 57], [46, 55]], bulbo: [[46, 38], [41, 42], [32, 43], [27, 50], [31, 58], [40, 59], [46, 54]], uncino: [[47, 32], [36, 34], [26, 42], [23, 54], [27, 61], [32, 56], [40, 54], [46, 55]],
    goccia: [[46, 34], [41, 44], [34, 56], [33, 66], [40, 71], [47, 66], [48, 56]], punta: [[46, 42], [34, 45], [22, 42], [30, 51], [45, 53]], patata: [[47, 40], [36, 38], [24, 42], [20, 51], [28, 59], [40, 59], [47, 54]], piccolo: [[45, 45], [38, 48], [37, 53], [44, 54]],
  };
  const EYES = {
    punti: () => [[43, 34], [56, 34]].map(([x, y]) => pen(ell(x, y, 1.1, 1.5, { m: 6 }), { f: INK })).join(''),
    tondi: () => pen(ell(42, 32, 7, 8), { f: PAPER }) + pen(ell(57, 33, 5.5, 6.5), { f: PAPER }) + [[39, 34], [54, 35]].map(([x, y]) => pen(ell(x, y, 1, 1.2, { m: 6 }), { f: INK })).join(''),
    stanchi: () => [[42, 34], [56, 34]].map(([x, y]) => pen(ell(x, y, 1, 1.2, { m: 6 }), { f: INK }) + pen([[x - 5, y - 3], [x, y - 4], [x + 5, y - 2]]) + st(curve([[x - 4, y + 5], [x, y + 7], [x + 4, y + 5]]) + curve([[x - 3, y + 8], [x, y + 10], [x + 4, y + 8]]), INK, W * .6)).join(''),
    chiusi: () => [[42, 35], [56, 35]].map(([x, y]) => pen([[x - 5, y], [x, y + 3], [x + 5, y - 1]])).join(''),
    storti: () => pen(ell(41, 31, 8, 8.5), { f: PAPER }) + pen(ell(56, 36, 4, 4.5), { f: PAPER }) + pen(ell(44, 33, 1.2, 1.5, { m: 6 }), { f: INK }) + pen(ell(54, 36, .8, 1, { m: 6 }), { f: INK }),
    lenti: () => [[41, 34, 8.5], [58, 34, 7]].map(([x, y, r]) => pen(ell(x, y, r, r), { f: PAPER, w: W * 1.3 }) + pen(ell(x - 2, y + 1, 1, 1.3, { m: 6 }), { f: INK })).join('') + seg(65, 33, 73, 31),
    neri: () => [box(31, 28, 17, 11), box(51, 28, 13, 10)].map(b => pen(b, { s: 1, f: PAPER }) + hatch(b, { g: 1.5, w: W, a: 20 })).join('') + seg(48, 31, 51, 31) + seg(64, 30, 74, 28),
  };
  const MOUTH = {
    linea: () => pen([[41, 66], [49, 67], [57, 65]]), giu: () => pen([[40, 69], [48, 64], [57, 67]]), su: () => pen([[38, 63], [47, 69], [59, 62]]) + pen([[57, 60], [61, 63]]), denti: () => pen(box(38, 62, 20, 7), { s: 1, f: PAPER }) + [43, 48, 53].map(x => seg(x, 62, x, 69, { w: W * .7 })).join(''),
    urlo: () => pen(ell(49, 67, 6, 5), { f: PAPER }) + hatch(ell(49, 67, 6, 5), { g: 1.6 }), bacio: () => felt(ell(47, 66, 5, 3.5), '#f58a94', 1, 1) + pen([[41, 66], [45, 63], [48, 65], [51, 63], [54, 66], [48, 70], [41, 66]]),
    baffi: () => hatch([[30, 60], [46, 56], [62, 60], [66, 68], [47, 63], [28, 69]], { a: 80, g: 1.6, w: W, o: 1 }), scopa: () => hatch([[34, 58], [60, 58], [62, 72], [32, 72]], { a: 86, g: 1.8, w: W, o: 1 }), arricciati: () => pen([[46, 61], [36, 65], [27, 62], [25, 56], [30, 56]], { w: W * 1.6 }) + pen([[48, 61], [58, 65], [68, 61], [69, 55], [64, 56]], { w: W * 1.6 }),
    sigaro: () => pen([[42, 66], [57, 65]]) + pen(box(27, 65, 15, 4.5), { s: 1, f: PAPER }) + loops([[24, 60], [20, 50], [24, 42]], 2.5, { w: W * .6 }), barba: () => loops([[33, 62], [36, 72], [44, 80], [54, 80], [63, 72], [66, 60]], 5) + loops([[42, 70], [50, 74], [58, 68]], 5) + pen([[42, 64], [55, 64]]),
  };
  const HAIR = {
    tre: (T) => [-6, 0, 7].map(d => pen([[52 + d, T + 1], [50 + d * 1.8, T - 9], [56 + d * 2, T - 13]])).join(''),
    riporto: (T, r) => [0, 3, 6, 9].map(d => pen([[52 + r, T + 16 + d], [54, T - 3 + d * .8], [50 - r * .8, T + 7 + d]], { w: W * .8 })).join('') + hatch(ell(52 + r, T + 26, 4, 9), { g: 1.8 }),
    ciuffi: (T, r) => loops([[50 + r, T + 18], [53 + r, T + 30]], 5) + loops([[51 - r, T + 16], [50 - r, T + 22]], 3),
    ricci: (T, r) => loops([[48 - r, T + 14], [42 - r * .5, T], [50, T - 5], [58 + r * .4, T - 1], [53 + r, T + 12], [55 + r, T + 26]], 7) + loops([[44, T + 2], [56, T + 3]], 6),
    cotonata: (T, r) => { const P = ell(53, T - 2, r + 11, 21, { a: 130, b: 410 }); return pen([...P, P[0]], { f: PAPER }) + hatch(P, { a: 65, g: 3.2 }) + loops([[40, T - 12], [54, T - 18], [66, T - 8]], 4); },
    caschetto: (T, r) => { const P = [[48 - r, T + 20], [47 - r, T + 2], [50, T - 7], [56 + r, T], [59 + r, T + 24], [58 + r, T + 40], [47 + r, T + 40], [48 + r, T + 14], [50, T + 11], [48 - r, T + 20]]; return pen(P, { f: PAPER }) + hatch(P, { a: 84, g: 2.4 }); },
    chignon: (T, r) => { const P = ell(52, T + 8, r + 2, 13, { a: 175, b: 372 }), B = ell(60, T - 11, 10, 9); return pen(B, { f: PAPER }) + hatch(B, { a: 20, g: 2 }) + pen([...P, P[0]], { f: PAPER }) + hatch(P, { a: 40, g: 2.4 }) + seg(48, T - 18, 73, T - 5); },
    spazzola: (T, r) => [...Array(13)].map((_, i) => { const x = 50 + (i - 6) * r / 6.5, y = T + 1 + Math.abs(i - 6) ** 2 * .22; return pen([[x, y + 3], [x + (i - 6) * .5, y - 8 - rnd() * 4]]); }).join(''),
    onda: (T, r) => { const P = [[49 - r, T + 10], [40 - r, T - 4], [44, T - 15], [62, T - 9], [56 + r, T + 4], [54 + r, T + 24], [48 + r, T + 12], [50, T + 6], [49 - r, T + 10]]; return pen(P, { f: PAPER }) + [0, 4, 8].map(d => pen([[42 - r + d, T + 1], [50, T - 11 + d], [56 + r - d, T + 5]], { w: W * .7 })).join(''); },
    lungo: (T, r) => { const L = [[50, T - 4], [56 + r, T + 6], [62 + r, T + 36], [66 + r, T + 66], [48 + r, T + 64], [49 + r, T + 22], [50, T + 7], [51 - r, T + 16], [47 - r, T + 10], [50, T - 4]]; return pen(L, { f: PAPER }) + hatch(L, { a: 78, g: 2.8 }); },
    vuota: () => '',
  };
  const HAT = {
    usciere: T => { const P = [[28, T + 10], [24, T - 8], [50, T - 17], [78, T - 8], [75, T + 10], [28, T + 10]]; return felt(P, '#a9b8ff') + pen(P, { s: 1 }) + pen([[28, T + 10], [50, T + 13], [75, T + 10]]) + pen([[28, T + 3], [50, T + 6], [76, T + 3]]) + pen([[30, T + 11], [16, T + 18], [34, T + 19], [52, T + 14]], { f: INK }) + pen(ell(50, T - 5, 5, 5), { f: HI }); },
    casco: T => { const P = ell(52, T + 11, 27, 24, { a: 180, b: 360 }); return `<path d="${curve(P)}Z" fill="#fff"/>` + felt(P, HI) + pen(P) + pen(ell(51, T + 12, 34, 4), { f: HI }) + pen([[52, T - 13], [53, T + 8]]) + pen([[42, T - 10], [40, T + 8]]); },
    basco: T => { const P = [[24, T + 6], [22, T - 6], [46, T - 13], [80, T - 6], [84, T + 6], [60, T + 10], [24, T + 6]]; return pen(P, { f: PAPER }) + hatch(P, { g: 2.2, a: 30, w: W * .8 }) + pen([[54, T - 11], [57, T - 18]]); },
    tuba: T => { const P = [[33, T + 5], [30, T - 32], [72, T - 32], [69, T + 5], [33, T + 5]]; return pen(P, { s: 1, f: PAPER }) + hatch(P, { a: 88, g: 2.4, w: W * .8 }) + pen(ell(51, T + 6, 30, 4), { f: PAPER }) + felt([[32, T - 6], [70, T - 6], [69, T + 1], [33, T + 1]], '#f58a94', 1, 0); },
    cartoccio: T => { const P = [[26, T + 8], [51, T - 22], [80, T + 8], [26, T + 8]]; return pen(P, { s: 1, f: PAPER }) + seg(51, T - 22, 53, T + 8) + [0, 4, 8].map(d => seg(36 + d, T + 3 - d, 47, T + 2 - d, { w: W * .5 })).join(''); },
  };
  const ACC = {
    cravatta: () => { const P = [[47, 88], [54, 88], [59, 110], [50, 116], [43, 110], [47, 88]]; return felt(P, '#f58a94', 1.5, 1) + pen(P, { s: 1 }); }, papillon: () => pen([[50, 88], [36, 81], [37, 96], [50, 88], [64, 81], [64, 96], [50, 88]], { f: '#f58a94', s: 1 }),
    fascia: () => { const P = [[24, 88], [34, 84], [80, 112], [62, 112]]; return pen([...P, P[0]], { s: 1, f: PAPER }) + felt([[24, 88], [28, 86], [68, 112], [62, 112]], GRN, 0, 0) + felt([[31, 85], [34, 84], [80, 112], [74, 112]], '#f58a94', 0, 0); },
    medaglie: () => [[66, 94], [75, 96], [70, 105]].map(([x, y]) => seg(x, y - 5, x, y) + pen(ell(x, y + 3, 3.4, 3.4), { f: HI })).join(''), penne: () => pen(box(64, 94, 15, 14), { s: 1 }) + [67, 71, 75].map((x, i) => pen([[x, 95], [x, 85 - i]], { c: i === 1 ? RED : INK, w: W * 1.6 })).join(''),
    perle: () => ell(50, 80, 15, 12, { a: 20, b: 160, m: 7 }).map(([x, y]) => pen(ell(x, y, 2.4, 2.4, { m: 8 }), { f: PAPER })).join(''), sciarpa: () => { const P = [[32, 78], [50, 86], [68, 77], [71, 87], [50, 96], [30, 88], [32, 78]], Q = [[60, 90], [72, 88], [76, 112], [64, 112], [60, 90]]; return pen(Q, { f: PAPER }) + pen(P, { f: PAPER }) + felt(P, ORA, 1, 1) + felt(Q, ORA, 1, 1) + hatch(Q, { a: 0, g: 5 }); },
    badge: () => pen([[40, 80], [58, 98]], { w: W * .7 }) + pen(box(54, 97, 17, 12), { s: 1, f: PAPER }) + pen(ell(59, 102, 2.2, 2.6, { m: 8 })) + seg(64, 101, 69, 101) + seg(64, 105, 69, 105), matita: () => pen([[66, 27], [86, 17]], { w: W * 2.6, c: '#d99a00' }) + seg(86, 17, 91, 15),
    colletto: () => pen([[36, 80], [48, 96], [50, 84], [55, 96], [66, 79]], { f: PAPER, s: 1 }),
  };
  const WEAR = { righe: P => hatch(P, { a: 88, g: 5 }), fitto: P => hatch(P, { a: -48, g: 2.4, w: W * .75 }), quadri: P => hatch(P, { a: 80, g: 7 }) + hatch(P, { a: -8, g: 7 }), largo: P => hatch(P, { a: -35, g: 5 }), punti: () => [[24, 98], [34, 104], [66, 100], [76, 106], [30, 90], [70, 90], [82, 98]].map(([x, y]) => pen(ell(x, y, 1.6, 1.6, { m: 6 }))).join(''), vuoto: () => '' };
  const bust = p => { const [w, y] = p.b || [36, 86], P = [[42, 74], [50 - w * .6, y - 3], [50 - w, y + 9], [50 - w - 3, 114], [50 + w + 5, 114], [51 + w, y + 9], [50 + w * .6, y - 4], [59, 73]]; return pen([[43, 66], [42, 80]], {}) + pen(P, { f: PAPER }) + (p.col ? felt(P, p.col, 3, 2) : '') + (WEAR[p.v || 'vuoto'])(P); };
  const head = p => {
    const [rx, ry, k = 0, n = 2] = p.t, T = 42 - ry, H = ell(51, 42, rx, ry, { k, n }), back = p.h === 'lungo';
    const nose = `<path d="${curve(NOSE[p.n])}Z" fill="#fff"/>` + (p.rosso ? felt(NOSE[p.n], '#f9a3a3', 0, 0) : '') + pen(NOSE[p.n]);
    return (back ? HAIR.lungo(T, rx) : '') + pen(ell(51 + rx, 45, 4.5, 6.5), { f: PAPER }) + pen(H, { f: PAPER }) + (p.h && !back ? HAIR[p.h](T, rx) : '') + EYES[p.e]() + (p.mono ? hatch([[34, 23], [62, 22], [63, 27], [34, 28]], { a: 80, g: 1.6, w: W, o: 1 }) : '') + (p.m === 'baffi' || p.m === 'scopa' || p.m === 'arricciati' || p.m === 'barba' ? MOUTH[p.m]() + nose : nose + MOUTH[p.m]()) + (p.hat ? HAT[p.hat](T) : '');
  };
  const acc = p => (p.a || []).map(a => ACC[a]()).join('');
  const portrait = (p, s = 7) => { seed = s * 7919 + p.n.length * 31 + p.t[0] * 17; W = 2.3; return `<svg class="pt" viewBox="-2 -20 104 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${bust(p)}${head(p)}${acc(p)}</svg>`; };
  const vuota = '<svg class="pt" viewBox="0 0 60 74" aria-hidden="true"><path d="M8 66c0-16 9-20 22-20s22 4 22 20M30 12c-9 0-12 7-12 14s4 14 12 14 12-7 12-14-3-14-12-14z" fill="none" stroke="#5a6a7c" stroke-width="1.500" stroke-dasharray="3 3"/><text x="30" y="30" text-anchor="middle" font-size="9.500" fill="#4c5a6b" font-weight="700">FOTO</text></svg>';

  const TIER = [
    { t: [17, 27], n: 'lungo', e: 'stanchi', m: 'linea', h: 'tre', v: 'righe', a: ['cravatta', 'penne'], b: [28, 90] },
    { t: [25, 21, .2], n: 'bulbo', e: 'lenti', m: 'scopa', h: 'riporto', v: 'quadri', a: ['colletto', 'cravatta'], b: [42, 84], rosso: 1 },
    { t: [17, 25, -.15], n: 'uncino', e: 'chiusi', m: 'giu', h: 'cotonata', v: 'punti', a: ['perle'], b: [30, 88], col: GRN },
    { t: [23, 28, .25, 2.6], n: 'patata', e: 'punti', m: 'sigaro', h: 'ciuffi', v: 'fitto', a: ['colletto', 'medaglie'], b: [46, 82], mono: 1 },
    { t: [22, 25, .1], n: 'goccia', e: 'chiusi', m: 'su', h: 'onda', v: 'largo', a: ['fascia'], b: [40, 86] },
    { t: [15, 32], n: 'uncino', e: 'neri', m: 'giu', h: 'chignon', v: 'fitto', a: ['perle'], b: [26, 92] },
    { t: [22, 24, .1], n: 'patata', e: 'storti', m: 'arricciati', hat: 'casco', v: 'largo', a: ['matita'], b: [38, 86], col: ORA },
    { t: [18, 24, -.2], n: 'punta', e: 'lenti', m: 'denti', h: 'ricci', v: 'quadri', a: ['colletto', 'penne'], b: [30, 88] },
    { t: [16, 28, -.1], n: 'lungo', e: 'tondi', m: 'bacio', h: 'lungo', v: 'righe', a: ['badge'], b: [32, 88], col: '#f9b9bf' },
    { t: [24, 26, .15], n: 'bulbo', e: 'stanchi', m: 'barba', hat: 'tuba', v: 'fitto', a: ['medaglie'], b: [44, 84], rosso: 1 },
  ];
  const CARD = {
    timbroni: { t: [27, 22, .15, 2.6], n: 'patata', e: 'punti', m: 'baffi', h: 'spazzola', v: 'largo', a: ['colletto', 'cravatta'], b: [46, 82], mono: 1 },
    protocolli: { t: [14, 30], n: 'punta', e: 'lenti', m: 'giu', h: 'chignon', v: 'righe', a: ['perle'], b: [25, 92] },
    faldoni: { t: [22, 25, .2], n: 'goccia', e: 'stanchi', m: 'linea', hat: 'cartoccio', v: 'quadri', a: ['matita'], b: [40, 85] },
    cavilli: { t: [15, 29, -.25], n: 'uncino', e: 'storti', m: 'su', h: 'onda', v: 'fitto', a: ['colletto', 'papillon'], b: [28, 90] },
    rinvii: { t: [28, 23, .2], n: 'bulbo', e: 'chiusi', m: 'denti', h: 'riporto', v: 'righe', a: ['fascia'], b: [47, 82] },
    verbali: { t: [19, 27], n: 'lungo', e: 'neri', m: 'barba', h: 'ciuffi', v: 'fitto', a: ['medaglie'], b: [38, 87] },
    sportello: { t: [23, 24, .25], n: 'patata', e: 'tondi', m: 'giu', h: 'cotonata', v: 'punti', a: ['sciarpa'], b: [42, 85], col: '#f9b9bf' },
    lentini: { t: [20, 26, .1], n: 'goccia', e: 'stanchi', m: 'baffi', hat: 'usciere', v: 'largo', a: ['cravatta'], b: [36, 86], rosso: 1 },
    copia: { t: [18, 27, -.1, 2.5], n: 'piccolo', e: 'lenti', m: 'denti', h: 'spazzola', v: 'quadri', a: ['penne', 'badge'], b: [30, 88] },
    stagista: { t: [17, 22, -.1], n: 'piccolo', e: 'tondi', m: 'urlo', h: 'ricci', v: 'vuoto', a: ['badge'], b: [23, 94], col: HI },
    veranda: { t: [16, 29, -.15], n: 'lungo', e: 'chiusi', m: 'bacio', h: 'caschetto', v: 'righe', a: ['sciarpa'], b: [30, 88] },
    mappa: { t: [24, 23, .1], n: 'uncino', e: 'storti', m: 'arricciati', hat: 'basco', v: 'largo', a: ['medaglie'], b: [40, 86], col: GRN },
    spid: { t: [19, 27, 0, 3.4], n: 'piccolo', e: 'neri', m: 'linea', h: 'tre', v: 'fitto', a: ['colletto', 'cravatta'], b: [44, 82] },
  };
  const CROWD = [
    { t: [19, 23, .15], n: 'uncino', e: 'lenti', m: 'giu', h: 'chignon', v: 'punti', a: ['sciarpa'], b: [28, 88], g: 1 }, { t: [14, 30], n: 'lungo', e: 'stanchi', m: 'linea', h: 'tre', v: 'righe', a: [], b: [22, 90] }, { t: [27, 23, .2], n: 'patata', e: 'punti', m: 'scopa', h: 'riporto', v: 'quadri', a: [], b: [42, 84], mono: 1, col: ORA },
    { t: [16, 26, -.15], n: 'punta', e: 'tondi', m: 'bacio', h: 'lungo', v: 'largo', a: ['perle'], b: [25, 88], g: 1 }, { t: [22, 25, .1], n: 'bulbo', e: 'chiusi', m: 'barba', hat: 'casco', v: 'fitto', a: [], b: [38, 85], rosso: 1 }, { t: [18, 23], n: 'goccia', e: 'storti', m: 'urlo', h: 'ricci', v: 'vuoto', a: ['badge'], b: [27, 88], col: GRN },
    { t: [15, 28, -.2], n: 'lungo', e: 'neri', m: 'su', h: 'onda', v: 'righe', a: ['cravatta'], b: [26, 90] }, { t: [23, 22, .2], n: 'goccia', e: 'stanchi', m: 'arricciati', hat: 'basco', v: 'largo', a: [], b: [36, 86] }, { t: [20, 25], n: 'patata', e: 'lenti', m: 'denti', h: 'cotonata', v: 'punti', a: ['perle'], b: [34, 86], g: 1, col: '#f9b9bf' },
  ];
  const person = (p, s) => {
    seed = s; W = 3.5; const [w, y] = p.b, hem = p.g ? 198 : 172, P = [[42, 74], [50 - w * .6, y - 3], [50 - w, y + 9], [48 - w, hem], [55 + w * .9, hem + 2], [51 + w, y + 9], [50 + w * .6, y - 4], [59, 73]];
    const leg = x => pen([[x, hem - 2], [x + j(2), 226]], { w: W * 1.2 }) + pen([[x + 2, 225], [x - 13, 227], [x - 15, 232], [x + 3, 232], [x + 2, 225]], { f: INK });
    return leg(42) + leg(62) + pen(P, { f: PAPER }) + (p.col ? felt(P, p.col, 5, 3) : '') + WEAR[p.v](P) + head(p) + acc(p) + pen([[50 + w * .7, y + 14], [44 + w * .6, 134], [22, 140]], { w: W * 1.1 }) + pen([[2, 116], [26, 111], [31, 143], [7, 148], [2, 116]], { s: 1, f: PAPER }) + [0, 8, 16].map(d => seg(9, 124 + d, 24, 121 + d, { c: RED, w: W * .8 })).join('');
  };
  // Due versioni dello stesso disegno alternate: la linea "bolle" come nei cartoni a mano
  const boil = f => `<g class="fa">${f(11)}</g><g class="fb">${f(977)}</g>`;
  const queue = n => [...Array(n)].map((_, k) => `<g transform="translate(${202 - k * 28} ${154 + (k % 2) * 8}) scale(-.47 .47)">${k < 4 ? boil(s => person(CROWD[k % CROWD.length], s + k * 41)) : person(CROWD[k % CROWD.length], 11 + k * 41)}</g>`).reverse().join('');
  const pile = n => { let o = ''; for (let k = 0; k < n; k++) { seed = 300 + k; W = 1.5; const c = k < 11 ? 0 : 1, y = 180 - (k % 11) * 6.2, x = 374 + c * 48 + (k * 7 % 6) - 3; o += pen([[x, y], [x + 41, y - 1], [x + 41, y + 5], [x, y + 6], [x, y]], { s: 1, f: k % 5 === 2 ? '#ffd9dc' : k % 5 === 4 ? HI : PAPER }); } return o; };

  const txt = (x, y, t, z, c = INK, r = 0, f = 'sc') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" fill="${c}" class="${f}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}>${t}</text>`;
  const scene = (o, lv) => {
    seed = 42 + o * 9; W = 1.7; let g = '<g opacity=".42">';
    // parete e pavimento
    g += pen([[-200, 214], [0, 213], [240, 215], [680, 213]], { w: 2 });
    if (o) { const M = box(30, 58, 110, 78); g += pen(M, { s: 1, f: PAPER, w: 2.2 }) + felt(M, '#bcd3ff', 3, 3) + pen([[42, 70], [84, 70], [84, 92], [126, 92], [126, 124], [42, 124], [42, 70]], { s: 1 }) + seg(66, 70, 66, 92) + seg(66, 106, 66, 124) + seg(98, 92, 98, 124) + pen(box(94, 66, 34, 18), { s: 1, c: RED }) + txt(111, 80, 'boh', 16, RED, 0, 'hw'); }
    else {
      const V = [[46, 150], [46, 82], [58, 64], [80, 57], [102, 64], [114, 82], [114, 150], [46, 150]]; g += pen(V, { f: PAPER, w: 2.2 }) + felt([[50, 146], [50, 84], [80, 62], [110, 84], [110, 146]], '#c9e6f5', 2, 2) + seg(80, 58, 80, 150) + seg(46, 102, 114, 102) + seg(38, 153, 122, 152, { w: 2.6 });
      g += pen([[52, 148], [52, 130], [62, 130], [62, 118], [70, 112], [76, 118], [76, 148]], { s: 1 }) + pen([[86, 148], [86, 126], [84, 126], [96, 116], [108, 126], [106, 126], [106, 148]], { s: 1 }) + pen(ell(99, 82, 6, 6), { c: RED });
    }
    // il ritratto del sottosegretario storto
    if (!o && lv > 1) { const s = seed; g += `<g transform="rotate(${lv > 2 ? -7 : 4} 180 40)">` + pen([[166, 52], [180, 36], [194, 52]], { w: 1 }) + pen(box(154, 52, 52, 66), { s: 1, f: PAPER, w: 2.4 }) + (lv > 1 ? felt(box(154, 52, 52, 66), HI, 0, 0) + pen(box(160, 58, 40, 54), { s: 1, f: PAPER }) : '') + `<svg x="160" y="58" width="40" height="54" viewBox="-2 -20 104 132">` + (W = 3.4, bust(TIER[4]) + head(TIER[4]) + acc(TIER[4])) + '</svg></g>'; W = 1.7; seed = s; }
    // scaffale: più grado, più faldoni; alla fine cedono
    if (lv > 0) { g += pen(box(436, 60, 78, 154), { s: 1, f: PAPER, w: 2.2 }); for (let r = 0; r < 4; r++) { g += seg(436, 97 + r * 38, 514, (lv > 3 ? 101 : 97) + r * 38, { w: 2 }); for (let i = 0; i < 6; i++) if ((r * 5 + i * 3) % 11 < 3 + lv * 2) { const x = 440 + i * 12, h = 25 + (i * 5 + r) % 6, B = box(x, 96 + r * 38 - h, 10, h); g += pen(B, { s: 1, f: PAPER }) + ((i + r) % 3 === 0 ? felt(B, [HI, GRN, '#f9b9bf', ORA][(i + r) % 4], 1, 1) : (i + r) % 3 === 1 ? hatch(B, { g: 3 }) : seg(x + 5, 76 + r * 38, x + 5, 88 + r * 38)); } }
    }
    // pianta: arriva col grado, ed è finta
    if (lv > 2) g += pen([[6, 198], [40, 198], [35, 238], [11, 238], [6, 198]], { s: 1, f: PAPER }) + (lv > 2 ? [[-6, 158], [8, 144], [26, 140], [42, 150], [50, 168]].map(([x, y]) => { const L = [[23, 198], [(23 + x) / 2 - 5, (198 + y) / 2], [x, y], [(23 + x) / 2 + 6, (198 + y) / 2 + 4], [23, 198]]; return felt(L, GRN, 1, 0) + pen(L); }).join('') + txt(23, 224, 'finta', 14, RED, -6, 'hw') : pen([[23, 198], [22, 170], [14, 152], [4, 158]]) + pen([[23, 180], [34, 160], [46, 164], [48, 174]]) + pen(ell(56, 236, 5, 2.4)) + pen(ell(-4, 240, 5, 2.4)) + txt(23, 224, 'R.I.P.', 13, INK, -5, 'hw'));
    if (lv > 1) g += seg(222, -120, 222, 14) + (P => felt(P, GRN) + pen(P, { s: 1 }))([[206, 14], [238, 14], [256, 36], [188, 36], [206, 14]]) + pen(ell(222, 40, 6, 5), { f: HI }); else g += seg(222, -120, 222, 20) + pen(ell(222, 28, 7, 9), { f: HI });
    // sportello: da qui in poi tratto pieno
    g += '</g>';
    g += pen(box(250, 36, 178, 152), { s: 1, f: PAPER, w: 2.6 }) + hatch([[250, 70], [262, 70], [262, 186], [250, 186]], { g: 3 }) + hatch([[414, 70], [428, 70], [428, 186], [414, 186]], { g: 3 }) + pen(box(262, 70, 152, 118), { s: 1 }) + pen(box(256, 42, 166, 24), { s: 1, f: HI }) + txt(339, 61, o ? 'SPORTELLO 2 (di 1)' : 'SPORTELLO 1 (di 1)', 19);
    g += `<g id="clerk" transform="translate(296 74) scale(1.02)">${boil(s => { seed = s; W = 2; const p = TIER[o ? 6 : 0]; return bust(p) + head(p) + acc(p); })}</g>`; W = 1.7; seed = 88;
    g += `<g transform="rotate(-7 392 98)">` + pen(box(366, 82, 52, 30), { s: 1, f: PAPER }) + txt(392, 95, 'TORNO', 13, RED) + txt(392, 108, 'SUBITO', 13, RED) + '</g>' + pen(ell(392, 80, 2, 2), { f: RED });
    // bancone
    const top = [[224, 186], [560, 186], [560, 202], [224, 202], [224, 186]]; g += pen(top, { s: 1, f: PAPER, w: 2.4 }) + felt(top, ORA, 2, 2) + pen([[236, 202], [556, 202], [556, 290], [236, 290], [236, 202]], { s: 1, f: PAPER, w: 2.2 });
    g += pen(box(248, 216, 50, 56), { s: 1 }); g += txt(273, 250, 'fuori', 16, INK, -4, 'hw') + txt(273, 264, 'servizio', 16, INK, -4, 'hw');
    g += '<g id="pile"></g>' + pen(box(268, 181, 44, 4), { s: 1, f: PAPER }) + `<g id="arm">${pen(ell(290, 138, 8, 9), { f: PAPER, w: 2 }) + hatch(ell(290, 138, 8, 9), { g: 2.4 }) + pen([[286, 146], [284, 160], [297, 160], [294, 146]], { s: 1, f: PAPER }) + pen(box(273, 160, 34, 12), { s: 1, f: '#f58a94', w: 2 })}</g><g id="queue"></g>`;
    g += pen(ell(212, 216, 5, 4), { f: PAPER }) + seg(212, 220, 212, 262, { w: 2.4 }) + pen(ell(212, 264, 13, 4), { f: PAPER });
    return g;
  };

  const IC = {
    modulo: () => pen([[5, 2], [15, 2], [20, 7], [19, 22], [5, 22], [5, 2]], { s: 1, f: PAPER }) + pen([[15, 2], [15, 7], [20, 7]], { s: 1 }) + [11, 14.5, 18].map(y => seg(8, y, 16, y, { c: RED })).join(''),
    coda: () => [[6, 8], [13, 6], [19, 9]].map(([x, y]) => pen(ell(x, y, 2.8, 3.2, { m: 10 }), { f: PAPER }) + pen([[x - 3.5, 21], [x - 3, y + 6], [x, y + 4], [x + 3, y + 6], [x + 3.5, 21]], { f: PAPER })).join(''),
    plan: () => pen(box(2, 4, 20, 16), { s: 1, f: '#c9dcff' }) + pen([[5, 8], [12, 8], [12, 12], [19, 12], [19, 17], [5, 17], [5, 8]], { s: 1 }) + seg(10, 13, 10, 17),
    timbro: () => pen(ell(12, 5, 3.6, 3.6), { f: PAPER }) + pen([[10.5, 8], [9, 15], [15, 15], [13.5, 8]], { s: 1, f: PAPER }) + pen(box(4, 15, 16, 4.5), { s: 1, f: '#f58a94' }) + seg(5, 22, 19, 22, { c: RED }),
    decreto: () => pen(box(4, 2, 15, 17), { s: 1, f: PAPER }) + seg(7, 6, 16, 6) + seg(7, 10, 16, 10) + pen(ell(16, 17, 4, 4), { f: '#f58a94' }) + seg(14, 20, 12, 23.5) + seg(18, 20, 20, 23.5),
    ufficio: () => pen([[2, 9], [12, 3], [22, 9], [2, 9]], { s: 1, f: HI }) + [5, 10, 14.5, 19].map(x => seg(x, 11, x, 18)).join('') + pen(box(2, 19, 20, 3), { s: 1, f: PAPER }),
    missioni: () => pen(box(4, 4, 16, 18), { s: 1, f: PAPER }) + pen(box(9, 2, 6, 4), { s: 1, f: ORA }) + pen([[7, 11], [9, 13], [12, 8.5]], { c: RED }) + pen([[7, 17], [9, 19], [12, 14.5]], { c: RED }) + seg(14, 11, 17, 11) + seg(14, 17, 17, 17),
    persone: () => pen([[3, 5], [13, 3], [16, 19], [6, 21], [3, 5]], { s: 1, f: '#cfe8d8' }) + pen(box(9, 4, 12, 17), { s: 1, f: PAPER }) + pen(ell(15, 10, 2.8, 3.3), {}) + pen([[10.5, 19], [12, 15.5], [15, 14.5], [18, 15.5], [19.5, 19]]),
    auto: () => pen(ell(12, 12, 8, 8, { a: 20, b: 320 })) + pen([[20, 3], [19, 8], [14, 7]], { s: 1 }), video: () => pen(box(2, 7, 20, 14), { s: 1, f: PAPER }) + pen([[10, 11], [10, 17], [15, 14], [10, 11]], { s: 1, f: RED, c: RED }) + seg(12, 7, 7, 2) + seg(12, 7, 17, 2),
    ruota: () => pen([...Array(17)].map((_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 7 : 10; return [12 + Math.cos(a) * r, 12 + Math.sin(a) * r]; }), { s: 1, f: PAPER }) + pen(ell(12, 12, 3, 3)), chiudi: () => seg(5, 5, 19, 19, { w: 3, c: RED }) + seg(19, 5, 5, 19, { w: 3, c: RED }), si: () => pen([[4, 12], [10, 18], [21, 5]], { w: 3, c: RED }),
    busta: () => pen(box(2, 5, 20, 14), { s: 1, f: PAPER }) + pen([[2, 5], [12, 13], [22, 5]], { s: 1, c: RED }), server: () => pen(box(3, 3, 18, 13), { s: 1, f: '#cfe8d8' }) + seg(12, 16, 12, 20) + seg(7, 21, 17, 21) + pen([[8, 12], [8, 6], [14, 10], [11, 10.5], [12.5, 14]], { s: 1, f: PAPER }),
    freccia: () => pen([[3, 12], [20, 12]], {}) + pen([[14, 6], [21, 12], [14, 18]], { s: 1 }), lampo: () => pen([[13, 1], [5, 13], [11, 13], [9, 23], [19, 10], [13, 10], [13, 1]], { s: 1, f: HI }), ore: () => pen(ell(12, 12, 9.5, 9.5), { f: PAPER }) + pen([[12, 6], [12, 12], [16, 14]], { s: 1, c: RED }),
  };
  const cache = {}, icon = (n, s = 24) => { if (!cache[n]) { seed = 50 + n.length * 13; W = 1.5; cache[n] = IC[n](); } return `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${cache[n]}</svg>`; };
  // Timbro tondo a inchiostro
  const crest = `<svg viewBox="0 0 160 160" aria-hidden="true"><defs><path id="giro" d="M80 80m-56 0a56 56 0 1 1 112 0a56 56 0 1 1-112 0"/></defs><g fill="none" stroke="${RED}"><circle cx="80" cy="80" r="75" stroke-width="5"/><circle cx="80" cy="80" r="69" stroke-width="1.500"/><circle cx="80" cy="80" r="46" stroke-width="2"/></g><text class="sc" font-size="17" fill="${RED}" letter-spacing="2.200"><textPath href="#giro">UFFICIO TIMBRI · SEZ. DISTACCATA · </textPath></text><text class="sc" x="80" y="76" text-anchor="middle" font-size="30" fill="${RED}">VISTO</text><path d="M46 84h68" stroke="${RED}" stroke-width="2"/><text class="sc" x="80" y="104" text-anchor="middle" font-size="17" fill="${RED}">MA NON LETTO</text></svg>`;
  const server = () => { seed = 5; W = 2; let g = seg(0, 136, 480, 137) + pen(box(20, 22, 132, 58), { s: 1, f: PAPER }) + txt(86, 48, 'SERVER', 24) + txt(86, 70, 'l’unico che abbiamo', 19, RED, -2, 'hw') + seg(50, 80, 50, 136) + seg(122, 80, 122, 136);
    g += '<g id="smoke" hidden>' + loops([[214, 28], [206, 14], [222, 4]], 7) + loops([[240, 28], [250, 12], [238, 2]], 8) + '</g><g id="fire" hidden>' + [[200, 14], [226, 20], [250, 15]].map(([x, h]) => { const F = [[x - 13, 36], [x - 15, 22], [x - 5, 24], [x, 24 - h], [x + 6, 20], [x + 14, 14], [x + 13, 36], [x - 13, 36]]; return pen(F, { f: HI, c: RED }); }).join('') + '</g>';
    g += pen(box(184, 34, 86, 102), { s: 1, f: PAPER, w: 2.6 }) + hatch(box(254, 34, 16, 102), { g: 3 }) + [44, 72, 100].map(y => pen(box(192, y, 54, 20), { s: 1 }) + seg(198, y + 10, 226, y + 10)).join('') + '<g id="leds">' + [54, 82, 110].map(y => `<circle cx="237" cy="${y}" r="4.500"/>`).join('') + '</g>' + pen([[270, 122], [300, 126], [310, 96], [346, 92]], { w: 2.4 });
    g += `<svg x="384" y="8" width="80" height="92" viewBox="-2 -20 104 132">${(W = 2.6, bust(CARD.spid) + head(CARD.spid) + acc(CARD.spid))}</svg>`; W = 2; return g + pen(box(336, 58, 46, 32), { s: 1, f: '#cfe8d8' }) + seg(359, 90, 359, 96) + pen(box(322, 96, 146, 10), { s: 1, f: ORA }) + seg(332, 106, 332, 136) + seg(458, 106, 458, 136); };
  const spot = () => { seed = 9; W = 2.4; const P = [[150, 40], [262, 34], [270, 196], [142, 200], [150, 40]]; return pen(P, { s: 1, f: PAPER }) + [70, 92, 114].map(y => seg(166, y, 244, y - 3)).join('') + pen([[60, 60], [90, 90], [70, 110], [110, 140]], { c: RED }) + pen([[340, 60], [310, 92], [332, 108], [296, 142]], { c: RED }) + `<g transform="rotate(-13 206 150)">` + pen(box(146, 122, 122, 50), { s: 1, c: RED, w: 4 }) + txt(207, 161, 'FORSE', 40, RED) + '</g>'; };
  return { icon, portrait, vuota, TIER, CARD, scene, queue, pile, crest, server, spot };
})();
