// Click Day: evento a tempo con regole proprie. Ogni tempo reale (now) arriva da fuori, in millisecondi.
(function (root) {
  const E = root.Engine, H = 3600e3;
  const RANK = 3, DAYS = 3, TOK = 4, REGEN = 3 * H; // accessi: massimo 4, uno ogni 3 ore
  const RUN = 45, DOWN = 4, DECAY = 12; // secondi per accesso, durata del crollo, carico smaltito al secondo
  const BUSY = 2, MULT = [1,2,5,10]; // secondi per protocollare; valore di ogni invio per fascia di carico
  const UP = [
    { n: 'Modulo precompilato', d: '+1 domanda per ogni invio', c: 60, g: 2, max: 12 },
    { n: 'Fibra ministeriale', d: 'Ogni invio carica il portale il 10% in meno', c: 100, g: 2.6, max: 5 },
    { n: 'Nipote al computer', d: 'Un invio automatico in più al secondo, si ferma se il portale è instabile', c: 150, g: 3, max: 4 },
  ];
  // Traguardi sulle domande protocollate in tutta l'edizione
  const GOALS = [
    { at: 200, t: '2 nomine', give: s => E.draw(s, 2) },
    { at: 900, t: 'Coda di 10 minuti', give: s => { s.coda += E.queueRate(s) * 600; return []; } },
    { at: 3000, t: 'Dott. Accesso Negato, solo qui', give: s => card(s, 1) },
    { at: 8000, t: '3 nomine', give: s => E.draw(s, 3) },
    { at: 18000, t: 'Seconda copia di Accesso Negato', give: s => card(s, 1) },
    { at: 36000, t: '1 decreto permanente', give: s => { s.decreti++; return []; } },
    { at: 65000, t: '5 nomine', give: s => E.draw(s, 5) },
    { at: 110000, t: 'Due copie di Accesso Negato', give: s => { s.evWins++; return card(s, 2); } },
  ];
  function card(s, n) {
    const c = E.CARDS.find(x => x.id === 'spid'), before = E.lvl(s, 'spid');
    s.cards.spid = (s.cards.spid || 0) + n; return [{ card: c, before, after: E.lvl(s, 'spid') }];
  }
  // Calendario: ogni venerdì alle 12, ora locale, per 3 giorni
  function slot(now) {
    const a = new Date(now); a.setHours(12, 0, 0, 0); a.setDate(a.getDate() - (a.getDay() + 2) % 7);
    if (a > now) a.setDate(a.getDate() - 7);
    const b = new Date(a), n = new Date(a); b.setDate(b.getDate() + DAYS); n.setDate(n.getDate() + 7);
    return { start: +a, end: +b, next: +n, on: now < +b };
  }
  const make = (id, end, now) => ({ id, end, tok: TOK, tokAt: now, total: 0, bal: 0, lv: UP.map(() => 0), goal: 0, runs: 0, best: 0, crash: 0, run: null, told: false });
  const active = (s, now) => !!s.ev && now < s.ev.end;
  // Apre l'edizione in calendario e ricarica gli accessi. Va chiamata spesso.
  function sync(s, now) {
    if (s.rank < RANK) return;
    const w = slot(now);
    if (!active(s, now) && w.on && !(s.ev && s.ev.id === w.start)) s.ev = make(w.start, w.end, now);
    const e = s.ev; if (!active(s, now)) return;
    if (e.tok >= TOK || e.tokAt > now) e.tokAt = now;
    const k = Math.floor((now - e.tokAt) / REGEN);
    if (k > 0) { e.tok = Math.min(TOK, e.tok + k); e.tokAt = e.tok >= TOK ? now : e.tokAt + k * REGEN; }
  }
  const trial = (s, now) => { s.ev = make('prova-' + now, now + DAYS * 24 * H, now); };
  const nextTok = (s, now) => s.ev.tok >= TOK ? 0 : Math.max(0, s.ev.tokAt + REGEN - now);
  function enter(s, now) {
    const e = s.ev; if (!active(s, now) || e.tok < 1 || e.run) return false;
    if (e.tok === TOK) e.tokAt = now;
    e.tok--; e.runs++; e.run = { t: RUN, load: 0, draft: 0, down: 0, got: 0, auto: 0, busy: 0 }; return true;
  }
  const zone = r => Math.min(3, Math.floor(r.load / 25)), mult = r => MULT[zone(r)];
  const risk = r => r.load <= 75 ? 0 : (r.load - 75) / 25 * 0.2; // sopra 75 ogni invio può far crollare il portale
  const weight = s => 7 * Math.pow(0.9, s.ev.lv[1]);
  function send(s, rnd = Math.random) {
    const r = s.ev.run; if (!r || r.down > 0 || r.busy > 0 || r.t <= 0) return 0;
    r.load += weight(s);
    if (r.load >= 100 || rnd() < risk(r)) { r.draft = 0; r.load = 0; r.down = DOWN; s.ev.crash++; return -1; }
    const v = (1 + s.ev.lv[0]) * mult(r); r.draft += v; return v;
  }
  // Protocolla: mette al sicuro le domande, ma il portale riparte da vuoto. Ritorna i premi raggiunti
  function bank(s) {
    const e = s.ev, r = e.run, out = []; if (!r || !r.draft) return out;
    e.total += r.draft; e.bal += r.draft; r.got += r.draft; r.draft = 0; r.load = 0; r.busy = BUSY;
    while (e.goal < GOALS.length && e.total >= GOALS[e.goal].at) { const g = GOALS[e.goal++]; out.push({ t: g.t, got: g.give(s) }); }
    return out;
  }
  // Fa scorrere un accesso. Alla fine protocolla da solo; ritorna null finché è in corso
  function step(s, dt, rnd) {
    const e = s.ev, r = e && e.run; if (!r) return null;
    r.t -= dt;
    if (r.down > 0) r.down = Math.max(0, r.down - dt);
    else if (r.busy > 0) r.busy = Math.max(0, r.busy - dt);
    else {
      r.load = Math.max(0, r.load - DECAY * dt); r.auto += e.lv[2] * dt;
      while (r.auto >= 1) { r.auto--; if (r.load < 65) send(s, rnd); }
    }
    if (r.t > 0) return null;
    const won = bank(s), got = r.got; e.best = Math.max(e.best, got); e.run = null; return { got, won };
  }
  const upCost = (s, i) => Math.ceil(UP[i].c * Math.pow(UP[i].g, s.ev.lv[i]));
  function upgrade(s, i) {
    const e = s.ev, c = upCost(s, i); if (e.lv[i] >= UP[i].max || e.bal < c) return false;
    e.bal -= c; e.lv[i]++; return true;
  }
  root.ClickDay = { RANK, TOK, REGEN, RUN, UP, GOALS, MULT, BUSY, slot, sync, trial, active, nextTok, enter, send, bank, step, upCost, upgrade, zone, mult, risk };
})(typeof window !== 'undefined' ? window : globalThis);
