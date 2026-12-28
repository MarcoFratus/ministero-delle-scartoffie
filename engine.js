// Motore del gioco: nessun accesso alla pagina, così lo stesso file gira nel browser e nel simulatore.
(function (root) {
  // Ogni livello produce unità del livello sotto; il primo produce moduli.
  // m = moduli, q = cittadini in coda, l = sottoposti promossi, cyc = secondi per ciclo
  const TIERS = [
    { n: 'Impiegato', p: 'Impiegati', make: 'moduli', cyc: 2, out: 1, m: 5, q: 1, l: 0, rank: 1 },
    { n: 'Capoufficio', p: 'Capiufficio', make: 'impiegati', cyc: 6, out: 1, m: 150, q: 5, l: 5, rank: 2 },
    { n: 'Dirigente', p: 'Dirigenti', make: 'capiufficio', cyc: 14, out: 1, m: 2e4, q: 30, l: 10, rank: 3 },
    { n: 'Direttore generale', p: 'Direttori generali', make: 'dirigenti', cyc: 30, out: 1, m: 5e6, q: 200, l: 10, rank: 5 },
    { n: 'Sottosegretario', p: 'Sottosegretari', make: 'direttori', cyc: 60, out: 1, m: 5e9, q: 1500, l: 10, rank: 7 },
    { n: 'Commissione', p: 'Commissioni', make: 'sottosegretari', cyc: 100, out: 1, m: 2e13, q: 12000, l: 10, rank: 9 },
    // Catasto (ufficio 1): m è in planimetrie
    { n: 'Geometra', p: 'Geometri', make: 'planimetrie', cyc: 3, out: 1, m: 8, q: 20, l: 0, rank: 7, o: 1 },
    { n: 'Perito', p: 'Periti', make: 'geometri', cyc: 9, out: 1, m: 400, q: 150, l: 5, rank: 7, o: 1 },
    { n: 'Ispettore', p: 'Ispettori', make: 'periti', cyc: 22, out: 1, m: 6e4, q: 2000, l: 10, rank: 9, o: 1 },
    { n: 'Soprintendente', p: 'Soprintendenti', make: 'ispettori', cyc: 45, out: 1, m: 3e7, q: 50000, l: 10, rank: 11, o: 1 },
  ];
  // Uffici: a = primo livello, q = fila. Gli arrivi si dividono secondo s.split; il Catasto non si azzera con le riforme
  const OFFICES = [{ n: 'Anagrafe', a: 0, res: 'moduli', q: 'coda' }, { n: 'Catasto', a: 6, res: 'plan', q: 'fila' }];
  const CAT = 6, off = i => TIERS[i].o || 0, first = i => i === 0 || i === CAT;
  const AUTO = 10; // acquisti necessari perché un livello lavori da solo
  const MILE = [25, 100, 500, 2500, 10000]; // scatti di anzianità: ×1,5 ciascuno
  const CARDS = [
    { id: 'timbroni', n: 'Rag. Timbroni', r: 0, tier: 0, d: 'Impiegati: produzione ×2 per livello' },
    { id: 'protocolli', n: 'Dott.ssa Protocolli', r: 0, tier: 1, d: 'Capiufficio: produzione ×2 per livello' },
    { id: 'faldoni', n: 'Geom. Faldoni', r: 0, tier: 2, d: 'Dirigenti: produzione ×2 per livello' },
    { id: 'cavilli', n: 'Avv. Cavilli', r: 1, tier: 3, d: 'Direttori generali: produzione ×2 per livello' },
    { id: 'rinvii', n: 'On. Rinvii', r: 1, tier: 4, d: 'Sottosegretari: produzione ×2 per livello' },
    { id: 'verbali', n: 'Pres. Verbali', r: 1, tier: 5, d: 'Commissioni: produzione ×2 per livello' },
    { id: 'sportello', n: 'Sig.ra Sportello', r: 0, d: 'Arrivi in coda ×1,5 per livello' },
    { id: 'lentini', n: 'Usciere Lentini', r: 1, d: 'Tutti i cicli più veloci del 20% per livello' },
    { id: 'copia', n: 'Ing. Triplacopia', r: 2, d: 'Moduli prodotti ×3 per livello' },
    { id: 'stagista', n: 'Stagista Eterno', r: 2, d: 'Costi in moduli −25% per livello' },
    { id: 'veranda', n: 'Arch. Veranda', r: 0, tier: 6, d: 'Geometri e periti: produzione ×1,5 per livello' },
    { id: 'mappa', n: 'Cav. Mappa', r: 2, tier: 6, d: 'Planimetrie prodotte ×2 per livello' },
    { id: 'spid', n: 'Dott. Accesso Negato', r: 2, ev: true, d: 'Ogni timbro vale il 50% in più per livello' }, // solo dal Click Day
  ];
  const RARITY = ['Comune', 'Raro', 'Epico'], WEIGHT = [60, 25, 8];
  // Missioni per grado: [tipo, obiettivo, livello]
  const RANKS = [
    ['Usciere', [['m', 20], ['u', 5, 0], ['q', 1]]],
    ['Impiegato di concetto', [['u', 3, 1], ['p', 1], ['m', 5000]]],
    ['Capoufficio', [['u', 25, 1], ['u', 1, 2], ['m', 2e5]]],
    ['Funzionario', [['u', 10, 2], ['e', 1], ['m', 5e7]]],
    ['Dirigente', [['u', 1, 3], ['q', 5], ['m', 5e9]]],
    ['Direttore', [['u', 15, 3], ['p', 3], ['r', 1]]],
    ['Direttore generale', [['u', 1, 4], ['e', 4], ['m', 1e14]]],
    ['Capo di gabinetto', [['c', 1], ['u', 1000, 4], ['m', 1e19]]],
    ['Sottosegretario', [['u', 1, 5], ['r', 3], ['m', 1e27]]],
    ['Ministro', [['u', 10000, 5], ['c', 8], ['m', 1e36]]],
    ['Superministro', [['u', 1, 9], ['r', 5], ['m', 1e+42]]],
    ['Presidente del Consiglio', [['c', 13], ['p', 25], ['m', 1e+48]]],
    ['Presidente dei Presidenti', [['u', 100, 9], ['q', 46], ['m', 1e+54]]],
    ['Eminenza grigia', [['c', 17], ['g', 30000000000000000000], ['m', 1e+60]]],
  ];
  const REFORM_RANK = 5;

  const fresh = () => ({
    v: 1, moduli: 0, coda: 5, u: TIERS.map((_, i) => i ? 0 : 1), bought: TIERS.map(() => 0), prog: TIERS.map(() => 0),
    run: TIERS.map(() => false), qlv: 0, total: 0, cards: {}, rank: 1, done: [false, false, false], claimed: [false, false, false],
    decreti: 0, reforms: 0, stamps: 0, events: 0, boost: 0, played: 0, log: [], won: false, last: 0, pr: null, arch: 0, auto: TIERS.map(() => false), choice: null, delT: 0, turbo: 0, adNext: { turbo: 0, skip: 0 }, adLog: [], plan: 0, ptot: 0, cond: 0, prAt: 0, ev: null, evWins: 0, fila: 0, split: 0.25,
  });
  const lvl = (s, id) => { const c = s.cards[id] || 0; return c ? Math.floor(Math.log2(c)) + 1 : 0; };
  const cycle = (s, i) => TIERS[i].cyc / Math.pow(1.2, lvl(s, 'lentini'));
  const reformMult = d => Math.pow(1.5, d);
  const condCost = s => 400 * Math.pow(7, s.cond);
  const condMult = s => Math.pow(1.2, s.cond); // condoni: ogni livello dell'Anagrafe produce di più
  const miles = (s, i) => MILE.filter(m => s.bought[i] >= m).length;
  const archMult = s => 1 + 0.1 * s.arch;
  const outOf = (s, i) => {
    let x = TIERS[i].out * (i < CAT ? Math.pow(2, lvl(s, CARDS[i].id)) * condMult(s) : (i <= CAT + 1 ? Math.pow(1.5, lvl(s, 'veranda')) : 1) * (i === CAT ? Math.pow(2, lvl(s, 'mappa')) : 1));
    x *= Math.pow(1.5, miles(s, i));
    if (i === 0) x *= archMult(s) * Math.pow(3, lvl(s, 'copia')) * reformMult(s.decreti) * (s.boost > 0 ? 3 : 1);
    return x;
  };
  const isAuto = (s, i) => first(i) || s.bought[i] >= AUTO; // gli impiegati lavorano subito da soli
  const open = (s, i) => s.rank >= TIERS[i].rank;
  const queueRate = s => 0.6 * Math.pow(2, s.qlv) * Math.pow(1.5, lvl(s, 'sportello')) * (1 + 0.25 * (s.rank - 1)) * (open(s, CAT) ? 4 / 3 : 1); // il Catasto porta i suoi visitatori
  const share = (s, o) => queueRate(s) * (open(s, CAT) ? (o ? s.split : 1 - s.split) : o ? 0 : 1);
  const queueCost = s => 60 * Math.pow(12, s.qlv);
  const cost = (s, i) => { const base = Math.max(1, TIERS[i].m * (i < CAT ? Math.pow(0.75, lvl(s, 'stagista')) : 1)); return { base, m: Math.ceil(base * Math.pow(1 + s.bought[i] / STEP, POW)), q: TIERS[i].q, l: TIERS[i].l }; };
  const rate = s => isAuto(s, 0) ? s.u[0] * outOf(s, 0) / cycle(s, 0) : 0;
  const rateP = s => s.u[CAT] * outOf(s, CAT) / cycle(s, CAT);
  const stampValue = (s, o = 0) => Math.max(1, Math.floor((o ? rateP(s) : rate(s)) * 0.15 * (1 + 0.5 * lvl(s, 'spid'))));

  const add = (s, x) => { s.moduli += x; s.total += x; };
  const addP = (s, x) => { s.plan += x; s.ptot += x; };
  // Il primo geometra è in dotazione
  const openCat = s => { if (open(s, CAT) && !s.u[CAT] && !s.bought[CAT]) s.u[CAT] = 1; };
  // Il prezzo in moduli sale con le assunzioni della legislatura: M × (1 + assunti/STEP)^POW
  const STEP = 40, POW = 2;
  const costM = (s, i, k) => {
    const M = cost(s, i).base, b = s.bought[i], q = POW + 1;
    return Math.ceil(M * STEP / q * (Math.pow(1 + (b + k) / STEP, q) - Math.pow(1 + b / STEP, q)));
  };
  const purse = (s, i) => s[OFFICES[off(i)].res];
  const maxM = (s, i, keep = 0) => { // quante assunzioni pagano i moduli disponibili
    const M = cost(s, i).base, b = s.bought[i], q = POW + 1;
    let k = Math.floor((Math.pow(Math.max(0, purse(s, i) - keep) * q / (M * STEP) + Math.pow(1 + b / STEP, q), 1 / q) - 1) * STEP - b + 1e-6);
    while (k > 0 && costM(s, i, k) > purse(s, i) - keep) k = k > 1000 ? Math.floor(k * 0.999) : k - 1;
    return Math.max(0, k);
  };
  const top = (s, o = 0) => TIERS.reduce((a, t, i) => (t.o || 0) === o && s.rank >= t.rank ? i : a, OFFICES[o].a);
  // keepHalf (pulsante Max): non promuove più di metà dei sottoposti e lascia in coda
  // abbastanza cittadini per un'assunzione del livello più alto
  const afford = (s, i, keepHalf) => {
    if (!open(s, i)) return 0;
    const c = cost(s, i);
    const spare = keepHalf ? (i !== top(s, off(i)) ? TIERS[top(s, off(i))].q : 0) + (i < CAT && s.pr && s.pr.kind === 'q' ? s.pr.need : 0) : 0;
    let k = Math.min(maxM(s, i, keepHalf && s.pr && s.pr.kind === (i < CAT ? 'm' : 'g') ? s.pr.need : 0), (s[OFFICES[off(i)].q] - spare) / c.q);
    if (c.l) k = Math.min(k, s.u[i - 1] * (keepHalf ? 0.5 : 1) / c.l);
    return Math.max(0, Math.floor(k));
  };
  const buy = (s, i, k) => {
    k = Math.min(k, afford(s, i)); if (k < 1) return 0;
    const c = cost(s, i);
    const R = OFFICES[off(i)].res; s[R] = Math.max(0, s[R] - costM(s, i, k)); s[OFFICES[off(i)].q] -= c.q * k; if (c.l) s.u[i - 1] -= c.l * k;
    s.u[i] += k; s.bought[i] += k; return k;
  };
  // Delega: ogni 10 secondi il livello assume da solo un ventesimo di quanto farebbe Max (comoda, ma più lenta di chi gioca)
  const canDelegate = (s, i) => s.rank >= 5 && s.bought[i] >= 25;
  const delegate = s => { for (let i = TIERS.length - 1; i >= 0; i--) if (s.auto[i] && canDelegate(s, i)) buy(s, i, Math.ceil(afford(s, i, true) / 20)); };
  const buyQueue = s => { const c = queueCost(s); if (s.moduli < c) return false; s.moduli -= c; s.qlv++; return true; };
  const buyCond = s => { const c = condCost(s); if (!open(s, CAT) || s.plan < c) return false; s.plan -= c; s.cond++; check(s); return true; };
  const stamp = (s, o = 0) => { const v = stampValue(s, o); (o ? addP : add)(s, v); s.stamps++; return v; };
  const start = (s, i) => { if (s.u[i] > 0 && !isAuto(s, i) && !s.run[i]) { s.run[i] = true; return true; } return false; };

  function tick(s, dt) {
    const real = dt; if (s.turbo > 0) { dt += Math.min(dt, s.turbo); s.turbo = Math.max(0, s.turbo - real); } // doppia velocità
    s.played += real; s.delT += dt; if (s.delT >= 10) { s.delT = 0; delegate(s); } const inQ = queueRate(s) * dt, sh = open(s, CAT) ? s.split : 0; s.coda += inQ * (1 - sh); s.fila += inQ * sh;
    for (let i = TIERS.length - 1; i >= 0; i--) {
      if (s.u[i] <= 0) continue;
      const a = isAuto(s, i); if (!a && !s.run[i]) continue;
      s.prog[i] += dt / cycle(s, i);
      let k = Math.floor(s.prog[i]); if (k < 1) continue;
      s.prog[i] -= k; if (!a) { k = 1; s.prog[i] = 0; s.run[i] = false; }
      const x = k * s.u[i] * outOf(s, i);
      if (i === CAT) addP(s, x); else if (i) s.u[i - 1] += x; else add(s, x);
    }
    if (s.boost > 0) s.boost = Math.max(0, s.boost - real);
    if (!s.pr) openPratica(s);
    check(s);
  }
  const rankName = r => r <= RANKS.length ? RANKS[r - 1][0] : 'Ministro, mandato ' + (r - RANKS.length + 1);
  const missions = s => {
    const k = s.rank - RANKS.length;
    return k <= 0 ? RANKS[s.rank - 1][1] : [['u', 100 * Math.pow(4, k), 9], ['c', 17 + 2 * k], ['m', 1e+60 * Math.pow(1e5, k)]];
  };
  const pool = s => CARDS.filter(c => !c.ev && (c.tier === undefined || open(s, c.tier)));
  function offerChoice(s, rnd = Math.random) {
    const p = pool(s), out = [];
    while (out.length < 3 && p.length) {
      let t = rnd() * p.reduce((a, c) => a + WEIGHT[c.r], 0), j = 0;
      while (j < p.length - 1 && (t -= WEIGHT[p[j].r]) > 0) j++;
      out.push(p.splice(j, 1)[0].id);
    }
    s.choice = out;
  }
  function choose(s, id) {
    if (!s.choice || !s.choice.includes(id)) return null;
    const card = CARDS.find(c => c.id === id), before = lvl(s, id);
    s.cards[id] = (s.cards[id] || 0) + 2; s.choice = null; return { card, before, after: lvl(s, id) };
  }
  const progress = (s, m) => ({ s: s.stamps, u: s.u[m[2]], m: s.total, q: s.qlv, e: s.events, p: s.arch, c: s.cond, g: s.ptot, r: s.reforms }[m[0]]);
  const check = s => missions(s).forEach((m, j) => { if (progress(s, m) >= m[1]) s.done[j] = true; });
  function draw(s, n, rnd = Math.random) {
    const pool = CARDS.filter(c => !c.ev && (c.tier === undefined || open(s, c.tier))), got = [];
    for (let k = 0; k < n; k++) {
      let t = rnd() * pool.reduce((a, c) => a + WEIGHT[c.r], 0), c;
      for (c of pool) if ((t -= WEIGHT[c.r]) <= 0) break;
      const before = lvl(s, c.id); s.cards[c.id] = (s.cards[c.id] || 0) + 1;
      got.push({ card: c, before, after: lvl(s, c.id) });
    }
    return got;
  }
  const pausa = s => Math.min(75, 6 * s.arch); // secondi prima della pratica successiva: poche all’inizio
  // Pratica speciale: ogni allegato consegnato ne rivela un altro. need è fissato quando l'allegato compare.
  function attach(s, step) {
    const kind = step % 3 === 2 && open(s, CAT) ? 'g' : step % 2 ? 'q' : 'm';
    return { kind, need: Math.ceil(kind === 'g' ? Math.max(10, rateP(s) * 15) : kind === 'm' ? Math.max(30, rate(s) * 12) : Math.max(8, share(s, 0) * 30)) };
  }
  function openPratica(s) { if (s.pr || s.rank < 2 || s.played < s.prAt) return; s.pr = { step: 0, steps: 3 + Math.min(3, Math.floor(s.arch / 3)), ...attach(s, 0) }; }
  const PURSE = { m: 'moduli', q: 'coda', g: 'plan' };
  const canFile = s => !!s.pr && s[PURSE[s.pr.kind]] >= s.pr.need;
  function file(s, rnd) {
    if (!canFile(s)) return null;
    s[PURSE[s.pr.kind]] -= s.pr.need;
    const step = s.pr.step + 1;
    if (step < s.pr.steps) { Object.assign(s.pr, { step }, attach(s, step)); return { end: false }; }
    s.pr = null; s.arch++; const got = draw(s, 1, rnd); s.prAt = s.played + pausa(s); check(s); return { end: true, got };
  }
  // Riscuote una missione; se era la terza, promuove
  function claim(s, j, rnd) {
    if (!s.done[j] || s.claimed[j]) return null;
    s.claimed[j] = true; const up = s.claimed.every(Boolean), got = up ? [] : draw(s, 2, rnd);
    if (up) { // alla promozione si sceglie una carta su tre, che vale due copie
      offerChoice(s, rnd); s.log.push([s.rank, Math.round(s.played)]);
      if (s.rank === RANKS.length) s.won = true;
      { s.rank++; openCat(s); s.done = [false, false, false]; s.claimed = [false, false, false]; openPratica(s); check(s); }
    }
    return { got, up };
  }
  // Salvataggi delle versioni precedenti
  function migrate(o) {
    const f = fresh(), s = Object.assign(fresh(), o);
    for (const k of ['u', 'bought', 'prog', 'run', 'auto']) s[k] = f[k].map((v, i) => o[k] && o[k][i] !== undefined ? o[k][i] : v);
    s.adNext = Object.assign(f.adNext, o.adNext); openCat(s);
    if (s.claimed.every(Boolean)) { s.rank++; s.done = [false, false, false]; s.claimed = [false, false, false]; }
    openPratica(s); check(s); return s;
  }
  const reformGain = s => s.rank < REFORM_RANK ? 0 : Math.max(0, Math.floor(1.5 * (Math.log10(Math.max(1, s.total)) - 7)) - s.decreti);
  function reform(s) {
    const g = reformGain(s); if (!g) return 0;
    const f = fresh();
    for (const k of ['moduli', 'coda', 'qlv', 'total', 'boost', 'pr']) s[k] = f[k];
    for (const k of ['u', 'bought', 'prog', 'run']) for (let i = 0; i < CAT; i++) s[k][i] = f[k][i];
    s.decreti += g; s.reforms++; s.u[0] = 1 + 5 * s.reforms; s.prAt = s.played + pausa(s); check(s); return g;
  }
  // Premi dei video. wait = secondi di gioco prima che il premio torni disponibile
  const ADS = { turbo: { rank: 3, wait: 480 }, skip: { rank: 5, wait: 900 } };
  const adOpen = (s, k) => s.rank >= ADS[k].rank;
  const adReady = (s, k) => adOpen(s, k) && s.played >= s.adNext[k];
  function adReward(s, k) {
    if (!adReady(s, k)) return null;
    s.adNext[k] = s.played + ADS[k].wait; const m = s.total, q = s.coda + s.fila, g = s.ptot;
    if (k === 'turbo') { s.turbo = 300; return { m: 0, q: 0, g: 0 }; }
    const keep = [s.played, s.boost, s.turbo]; s.boost = s.turbo = 0; // il salto non consuma né usa i bonus a tempo
    for (let i = 0; i < 600; i++) tick(s, 1);
    [s.played, s.boost, s.turbo] = keep;
    return { m: s.total - m, q: s.coda + s.fila - q, g: s.ptot - g };
  }
  // Offline: metà resa, massimo 8 ore
  function offline(s, sec) {
    const t = Math.min(sec, 8 * 3600) * 0.5, m = s.total, q = s.coda + s.fila, p = s.played, g = s.ptot, n = 1500;
    if (t < 15) return null;
    for (let k = 0; k < n; k++) tick(s, t / n);
    s.played = p; return { sec: Math.min(sec, 8 * 3600), m: s.total - m, q: s.coda + s.fila - q, g: s.ptot - g };
  }
  root.Engine = { share, OFFICES, CAT, off, purse, rateP, condCost, condMult, buyCond, ADS, adOpen, adReady, adReward, costM, canDelegate, delegate, rankName, choose, migrate, MILE, miles, archMult, top, openPratica, canFile, file, TIERS, AUTO, CARDS, RARITY, RANKS, REFORM_RANK, fresh, lvl, cycle, outOf, isAuto, open, queueRate, queueCost, cost, rate, stampValue, afford, buy, buyQueue, stamp, start, tick, missions, progress, check, draw, claim, reformGain, reform, reformMult, offline, add };
})(typeof window !== 'undefined' ? window : globalThis);
