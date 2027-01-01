/* Jogos Enzola — Batalha Naval (Minigames): contra o computador (3 níveis) ou online com um amigo.
   Mar 10×10, 5 navios (5, 4, 3, 3 e 2 casas) que não encostam uns nos outros. Arraste para mover e toque para girar.
   Acertou, joga de novo; errou, passa a vez. Modo especial: um radar, um tiro duplo e uma bomba para cada lado.
   Online: cada um guarda a própria frota; o tiro vai numerado pela sala e o dono do mar responde. Se alguém cair, o
   tiro que ficou sem resposta é mandado de novo quando a pessoa volta. */
(function () {
  const N = 10, FLEET = [["Porta-aviões", 5], ["Encouraçado", 4], ["Cruzador", 3], ["Submarino", 3], ["Destróier", 2]], COLS = "ABCDEFGHIJ", CRUZ = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
  const RIV = [["boia", "Boia", "Fácil"], ["pirata", "Pirata", "Médio"], ["ninja", "Ninja", "Difícil"]], ARM = [["radar", "Radar", "Mostra quantas partes de navio há em 9 casas. Não gasta a vez."], ["duplo", "Tiro duplo", "Escolha 2 casas e atire nas duas."], ["bomba", "Bomba", "Atinge 5 casas em cruz."]];
  /* marcas: 0 nada · 1 água · 2 acerto · 3 afundado · 4 em volta de navio afundado (não tem nada ali) */
  const empty = () => Array.from({ length: N }, () => Array(N).fill(0)), dentro = (x, y) => x >= 0 && y >= 0 && x < N && y < N, viz = (x, y, f) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (dentro(x + a, y + b)) f(x + a, y + b) };
  const cellsOf = (x, y, len, h) => Array.from({ length: len }, (_, i) => h ? [x + i, y] : [x, y + i]);
  const fits = (ships, x, y, len, h, skip) => { const cs = cellsOf(x, y, len, h); return cs.every(([a, b]) => dentro(a, b)) && !ships.some((s, i) => i !== skip && s.cells.some(([a, b]) => cs.some(([c, d]) => Math.abs(a - c) <= 1 && Math.abs(b - d) <= 1))) };
  function randomFleet(rnd = Math.random) {
    for (let t = 0; t < 200; t++) { const ships = []; for (const [name, len] of FLEET) for (let k = 0; k < 300; k++) { const h = rnd() < .5, x = Math.floor(rnd() * N), y = Math.floor(rnd() * N); if (fits(ships, x, y, len, h)) { ships.push({ name, len, h, cells: cellsOf(x, y, len, h), hits: 0 }); break } } if (ships.length === 5) return ships }
  }
  const shipAt = (ships, x, y) => ships.find(s => s.cells.some(([a, b]) => a === x && b === y));
  function marca(g, res, sunk) { for (const [x, y, c] of res) g[y][x] = c; for (const s of sunk) { for (const [a, b] of s.cells) g[b][a] = 3; for (const [a, b] of s.cells) viz(a, b, (x, y) => { if (!g[y][x]) g[y][x] = 4 }) } }
  /* tiros em várias casas de uma vez; as que já foram jogadas não contam */
  function fire(ships, g, cells) {
    const res = [], sunk = [];
    for (const [x, y] of cells) { if (!dentro(x, y) || g[y][x] || res.some(r => r[0] === x && r[1] === y)) continue; const s = shipAt(ships, x, y); res.push([x, y, s ? 2 : 1]); if (s && ++s.hits === s.len) sunk.push({ name: s.name, len: s.len, h: s.h, cells: s.cells }) }
    marca(g, res, sunk); return { res, sunk, lost: ships.every(s => s.hits >= s.len) };
  }
  const conta = (ships, x, y) => { let n = 0; viz(x, y, (a, b) => { if (shipAt(ships, a, b)) n++ }); return n };

  /* ---------- computador ---------- */
  /* mapa de chance: em quantas posições possíveis dos navios que faltam cada casa aparece */
  function mapa(g, faltam, cpu) {
    const M = empty().map(l => l.map(() => 0)), nao = (x, y) => g[y][x] === 1 || g[y][x] >= 3 || cpu.vz.includes(x + y * N), aberto = g.some(l => l.includes(2));
    for (const len of faltam) for (const h of [true, false]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const cs = cellsOf(x, y, len, h); if (cs.some(([a, b]) => !dentro(a, b) || nao(a, b))) continue; const k = cs.filter(([a, b]) => g[b][a] === 2).length; if (aberto && !k) continue;
      const w = aberto ? 12 ** k : 1; for (const [a, b] of cs) if (!g[b][a]) M[b][a] += w;
    }
    if (!aberto && cpu.foco) viz(cpu.foco[0], cpu.foco[1], (a, b) => { M[b][a] *= 4 });
    return M;
  }
  const livres = (g, cpu) => { const L = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x] && !(cpu && cpu.vz.includes(x + y * N))) L.push([x, y]); return L };
  const melhor = (L, f) => { let b = -1, o = []; for (const c of L) { const v = f(c); if (v > b + 1e-9) { b = v; o = [c] } else if (Math.abs(v - b) < 1e-9) o.push(c) } return o[Math.floor(Math.random() * o.length)] };
  function cpuShot(g, faltam, nv, cpu = { vz: [] }) {
    if (nv === 2) { const M = mapa(g, faltam, cpu); return melhor(livres(g), ([x, y]) => M[y][x]) }
    const free = (x, y) => dentro(x, y) && !g[y][x], hits = [], L = livres(g, cpu), todos = L.length ? L : livres(g), sorteia = a => a[Math.floor(Math.random() * a.length)]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === 2) hits.push([x, y]);
    if (hits.length && !(nv === 0 && Math.random() < .25)) {
      const o = []; for (const [x, y] of hits) for (const [dx, dy] of CRUZ.slice(1)) { const linha = hits.some(([a, b]) => a === x - dx && b === y - dy), h1 = hits.length > 1; if (free(x + dx, y + dy) && (!h1 || linha)) o.push([x + dx, y + dy]) }
      if (o.length) return sorteia(o);
    }
    const cand = nv === 0 ? [] : todos.filter(([x, y]) => (x + y) % 2 === 0); return sorteia(cand.length ? cand : todos);
  }
  /* uma jogada inteira do computador: [arma, casas] */
  function cpuPlano(v) {
    const g = v.tS, faltam = v.mine.filter(s => s.hits < s.len).map(s => s.len), cpu = v.cpu, aberto = g.some(l => l.includes(2)), d = v.deles, t = cpu.t = (cpu.t || 0) + 1;
    if (v.esp) {
      const M = mapa(g, faltam, cpu), L = livres(g, cpu), soma = (c, D) => D.reduce((a, [x, y]) => a + (dentro(c[0] + x, c[1] + y) ? M[c[1] + y][c[0] + x] : 0), 0), nove = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => [a, b]));
      if (!d.radar && !aberto && t > 2 && L.length > 9) return ["radar", [v.nv ? melhor(L, c => soma(c, nove)) : L[Math.floor(Math.random() * L.length)]]];
      if (!d.bomba && !aberto && t > 5 && (v.nv || Math.random() < .3)) return ["bomba", [melhor(L, c => soma(c, CRUZ))]];
      if (!d.duplo && t > 7) { const a = cpuShot(g, faltam, v.nv, cpu), g2 = g.map(l => l.slice()); g2[a[1]][a[0]] = 1; return ["duplo", [a, cpuShot(g2, faltam, v.nv, cpu)]] }
    }
    return ["", [cpuShot(g, faltam, v.nv, cpu)]];
  }

  /* ---------- estado ---------- */
  let V = null, ON = { R: null, err: "" }, ui = {}, tmp = 0, vivo = false;
  const cfg = () => ({ nv: 1, esp: 0, ...(lsGet("nv-cfg") || {}) }), poe = o => lsSet("nv-cfg", { ...cfg(), ...o });
  const novo = (mode, o = {}) => { V = { mode, nv: 1, esp: false, phase: "place", mine: randomFleet(), mS: empty(), tS: empty(), turn: "me", sM: [], sT: [], ready: false, usei: {}, deles: {}, tiros: 0, certos: 0, cpu: { vz: [] }, rad: [], q: 0, pend: null, ult: null, msg: "", over: null, ...o }; ui = { ver: "at" } };
  const on = () => V && V.mode === "online", amigo = () => on() && ON.R ? (ON.R.players.find(p => p.id !== user.id) || {}).n || V.nome || "Amigo" : RIV[V.nv][1];
  const salva = () => { if (!V) return; if (on()) { if (ON.R) MZ.poeSala("naval", ON.R.code, { V }) } else if (V.phase !== "end") V.dia ? MZ.poeDia("naval", { st: V }) : V.phase === "battle" && MZ.guarda("naval", V) };
  const depois = (f, ms) => { clearTimeout(tmp); const v = V; tmp = setTimeout(() => { if (vivo && V === v) f() }, ms) };

  /* ---------- jogo ---------- */
  const casas = (arma, x, y) => arma === "bomba" ? CRUZ.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => dentro(a, b)) : [[x, y]];
  function toca(x, y) {
    if (!V || V.phase !== "battle" || V.turn !== "me" || ui.trava) return; const a = ui.arma || "", igual = ui.mira && ui.mira.some(([p, q]) => p === x && q === y);
    if (a !== "radar" && a !== "bomba" && V.mS[y][x]) return;
    if (a === "radar" || a === "bomba") { if (!ui.mira || ui.mira[0][0] !== x || ui.mira[0][1] !== y) { ui.mira = [[x, y]]; return paint() } return atira(a, [[x, y]]) }
    if (a === "duplo") { ui.mira = igual ? ui.mira.filter(([p, q]) => p !== x || q !== y) : [...(ui.mira || []), [x, y]]; return ui.mira.length === 2 ? atira(a, ui.mira) : paint() }
    atira("", [[x, y]]);
  }
  function atira(w, c) {
    ui.mira = null; ui.arma = ""; if (w) V.usei[w] = 1; const alvo = w === "bomba" ? casas(w, ...c[0]) : c;
    if (!on()) return w === "radar" ? meuRadar(c[0], conta(V.enemy, ...c[0])) : meuTiro(fire(V.enemy, V.mS, alvo));
    V.turn = "wait"; V.pend = { k: "shot", q: ++V.q, w, c: w === "radar" ? c : alvo, j: V.j }; ON.R.send("ev", V.pend); salva(); paint();
  }
  function meuRadar(c, n) { V.rad.push([...c, n]); V.turn = "me"; V.msg = n ? `O radar achou ${n} parte${n > 1 ? "s" : ""} de navio nessas 9 casas.` : "O radar não achou nada nessas 9 casas."; ui.fx = { r: c }; AK.snd("gelo"); salva(); paint() }
  function meuTiro(r) {
    marca(V.mS, r.res, r.sunk); const ok = r.res.filter(x => x[2] === 2).length; V.tiros += r.res.length; V.certos += ok; V.sq = ok ? (V.sq || 0) + ok : 0; ui.fx = { at: r.res };
    if (ok) { AK.add("acerto", ok); AK.max("seq", V.sq) } for (const s of r.sunk) { V.sT.push(s); AK.add("afunda") }
    V.msg = r.sunk.length ? `Você afundou o ${r.sunk.map(s => s.name).join(" e o ")}!` : ok ? "Acertou! Atire de novo." : "Água."; AK.snd(r.sunk.length ? "bate" : ok ? "quebra" : "asa"); AK.vib(r.sunk.length ? [30, 40, 60] : ok ? 30 : 8);
    if (r.lost) return fim(true); V.turn = ok ? "me" : "them"; salva(); paint(); if (!ok) vira("meu", on() ? null : cpuTurn);
  }
  /* no celular aparece um mar por vez: depois do tiro, espera um pouco e troca */
  function vira(ver, f) { depois(() => { ui.ver = ver; ui.fx = null; paint(); if (f) depois(f, 750) }, 850) }
  function levei(w, c, r) {   // tiro no meu mar
    if (w) V.deles[w] = 1; const ok = r.res.some(x => x[2] === 2); for (const s of r.sunk) V.sM.push(s.name); V.last = r.res.map(x => [x[0], x[1]]); ui.fx = { meu: r.res };
    V.msg = r.sunk.length ? `Afundaram seu ${r.sunk.map(s => s.name).join(" e seu ")}!` : ok ? "Acertaram um navio seu." : `${amigo()} errou.`; if (w) V.msg = `${w === "bomba" ? "Bomba" : "Tiro duplo"}! ` + V.msg;
    AK.snd(r.sunk.length ? "bate" : ok ? "quebra" : "asa"); if (r.lost) return fim(false); V.turn = ok ? "them" : "me"; ui.ver = "meu"; salva(); paint(); if (!ok) vira("at"); return ok;
  }
  function cpuTurn() {
    if (!V || on() || V.phase !== "battle" || V.turn !== "them") return; const [w, c] = cpuPlano(V);
    if (w === "radar") { const n = conta(V.mine, ...c[0]); V.deles.radar = 1; if (n) V.cpu.foco = c[0]; else viz(...c[0], (a, b) => V.cpu.vz.push(a + b * N)); V.msg = `${amigo()} usou o radar no seu mar.`; ui.ver = "meu"; ui.fx = { rm: c[0] }; AK.snd("gelo"); salva(); paint(); return depois(cpuTurn, 1500) }
    if (levei(w, c, fire(V.mine, V.tS, w === "bomba" ? casas(w, ...c[0]) : c))) depois(cpuTurn, 1000);
  }
  function fim(v) {
    clearTimeout(tmp); V.phase = "end"; V.over = v ? "me" : "them"; ui.ver = "at"; const sobra = V.mine.filter(s => s.hits < s.len).length, ja = on() && lsGet("nv-pago") === V.j; if (on()) { lsSet("nv-pago", V.j); ON.R.send("ev", { k: "frota", s: V.mine }) }
    AK.add("fim"); if (v) { AK.add("vit"); AK.max("sobra", sobra); if (V.tiros <= 40) AK.add("rapido"); if (V.esp) AK.add("vesp"); if (!on()) { if (V.nv >= 1) AK.add("vmed"); if (V.nv === 2) AK.add("vdif") } }
    const pts = Math.round((V.sT.length * 20 + (v ? 150 + Math.max(0, 100 - V.tiros) * 3 + sobra * 10 : 0)) * [1, 1.5, 2][V.nv]);
    ui.res = AK.end("naval", pts, { rank: !on(), src: "naval", coins: !v || ja ? 0 : on() ? 18 : [8, 12, 16][V.nv] }); if (V.dia) MZ.poeDia("naval", { fim: 1, pts, st: null }); else if (!on()) MZ.limpa("naval"); salva(); paint();
  }
  function comeca(volta) {   // contra o computador
    clearTimeout(tmp); const d = AK.dia; AK.start("naval"); if (volta) { V = volta; ui = { ver: V.turn === "them" ? "meu" : "at" }; paint(); if (V.phase === "battle" && V.turn === "them") depois(cpuTurn, 1000); return }
    const c = cfg(); novo("cpu", { nv: d ? 1 : c.nv, esp: !d && !!c.esp, dia: d, enemy: randomFleet(d ? AK.rnd() : Math.random) }); paint();
  }
  function batalha(eu) { V.phase = "battle"; V.turn = eu ? "me" : "them"; V.msg = `Sorteio: ${eu ? "você começa" : amigo() + " começa"}.`; ui = { ver: eu ? "at" : "meu" }; AK.snd("mundo"); salva(); paint(); if (!eu && !on()) depois(cpuTurn, 1500) }
  function pronto() { if (V.ready) return; V.ready = true; ui.sel = null; if (!on()) return batalha(V.dia || Math.random() < .5); ON.R.send("ev", { k: "ready" }); salva(); ambos(); paint() }

  /* ---------- online ---------- */
  function ambos() { if (!V || !ON.R || !ON.R.host || !V.ready || !V.opp || V.phase !== "place") return; V.j = Math.random().toString(36).slice(2, 9); V.h0 = Math.random() < .5; ON.R.send("ev", { k: "start", j: V.j, eu: V.h0, esp: V.esp }); AK.start("naval"); batalha(V.h0) }
  function online(code) {
    clearTimeout(tmp); if (ON.R) ON.R.leave(); const c = code || MG_CODE(), g = MZ.sala("naval"); if (g && g.c === c && g.v && g.v.V) { V = g.v.V; ui = { ver: V.turn === "them" ? "meu" : "at" }; if (V.phase === "battle") AK.start("naval") } else novo("online");
    let antes = 0; const manda = m => R.send("ev", m);
    const R = mgRoom("naval", c, {
      max: 2,
      onPlayers: pl => {
        if (ON.R !== R || !V) return; const o = pl.find(p => p.id !== user.id); if (o) V.nome = o.n;
        if (pl.length > 1 && antes < 2) { if (V.phase === "place") { if (R.host) manda({ k: "cfg", esp: V.esp }); if (V.ready) manda({ k: "ready" }) } else if (V.phase === "end") manda({ k: "frota", s: V.mine }); if (V.pend) manda(V.pend) } antes = pl.length; paint();
      },
      onEv: m => {
        if (ON.R !== R || !V) return;
        if (m.k === "cfg") { if (V.phase === "place") { V.esp = !!m.esp; paint() } }
        else if (m.k === "ready") { if (V.phase === "battle" && V.h0 != null && !V.q && !V.ult) return manda({ k: "start", j: V.j, eu: V.h0, esp: V.esp }); if (V.phase !== "place") return; const era = V.opp; V.opp = true; if (V.ready && !era && !R.host) manda({ k: "ready" }); ambos(); paint() }
        else if (m.k === "start") { if (V.phase !== "place" || !V.ready) return; V.j = m.j; V.esp = !!m.esp; AK.start("naval"); batalha(!m.eu) }
        else if (m.k === "shot") {
          if (m.j !== V.j) return; if (V.ult && V.ult.q === m.q) return manda(V.ult); if (V.phase !== "battle" || V.turn !== "them") return;
          if (m.w === "radar") { V.ult = { k: "res", q: m.q, j: V.j, n: conta(V.mine, ...m.c[0]), c: m.c[0] }; V.deles.radar = 1; V.msg = `${amigo()} usou o radar no seu mar.`; ui.ver = "meu"; ui.fx = { rm: m.c[0] }; AK.snd("gelo"); manda(V.ult); salva(); return paint() }
          const r = fire(V.mine, V.tS, m.c); V.ult = { k: "res", q: m.q, j: V.j, ...r }; manda(V.ult); levei(m.w, m.c, r);
        }
        else if (m.k === "res") { if (!V.pend || m.q !== V.pend.q || m.j !== V.j) return; V.pend = null; if (m.n != null) meuRadar(m.c, m.n); else meuTiro(m) }
        else if (m.k === "frota") { V.enemy = m.s; if (V.phase === "end") { salva(); paint() } }
        else if (m.k === "again") { const esp = V.esp, nm = V.nome; novo("online", { esp, nome: nm }); salva(); paint() }
      },
      onError: () => { if (ON.R !== R) return; ON = { R: null, err: "Não consegui entrar na sala. Confira o código ou tente de novo." }; V = null; paint() },
      onFull: () => { R.leave(); if (ON.R !== R) return; ON = { R: null, err: "Essa sala já tem 2 jogadores." }; V = null; paint() },
    });
    ON = { R, err: "" }; salva(); paint();
  }

  /* ---------- desenho dos navios ---------- */
  function barco(s, i, cap) {
    const L = s.len * 40, sub = i === 3, casco = sub ? `<rect x="4" y="9" width="${L - 8}" height="22" rx="11" fill="#3b5568"/><rect x="8" y="11" width="${L - 16}" height="7" rx="3.5" fill="#fff" opacity=".16"/><path d="M${L - 9} 12l6-6v28l-6-6z" fill="#2a4050"/>` : `<path d="M4 9Q4 5 9 5H${L - 26}Q${L - 9} 7 ${L - 2} 20 ${L - 9} 33 ${L - 26} 35H9Q4 35 4 31z" fill="#8195a8"/><path d="M8 10.500Q8 9 10 9H${L - 27}Q${L - 13} 11 ${L - 8} 20 ${L - 13} 29 ${L - 27} 31H10Q8 31 8 29.500z" fill="#b9c8d6"/>`;
    const tor = x => `<rect x="${x + 6}" y="17.5" width="17" height="5" rx="2" fill="#3c4f61"/><circle cx="${x}" cy="20" r="8" fill="#5f7487"/><circle cx="${x}" cy="20" r="4.5" fill="#7f95a8"/>`, av = x => `<path d="M${x} 13l9 0 2-4h3l-1 4h5l2-2v6l-2-2h-5l1 4h-3l-2-4h-9z" fill="#36495b"/>`;
    const cx = [70, 82, 58, 60, 27][i], det = i === 0 ? `<path d="M14 25H${L - 34}" stroke="#fff" stroke-width="2.2" stroke-dasharray="9 7"/>${av(100)}${av(134)}` : i === 1 ? tor(28) + tor(118) : i === 2 ? tor(24) + `<circle cx="88" cy="20" r="6" fill="#5f7487"/><circle cx="88" cy="20" r="3" fill="#2c3c4a"/>` : sub ? `<circle cx="90" cy="20" r="3" fill="#22333f"/><circle cx="28" cy="20" r="3" fill="#22333f"/>` : tor(50);
    return `<svg viewBox="${s.h ? `0 0 ${L} 40` : `0 0 40 ${L}`}" aria-hidden="true"><g${s.h ? "" : ` transform="translate(40 0) rotate(90)"`}>${casco}${det}</g><g transform="translate(${s.h ? cx : 20} ${s.h ? 20 : cx})"><circle r="13.5" fill="#fff"/><image href="loja/a-${cap}.webp" x="-12" y="-12" width="24" height="24" clip-path="circle(12px at 12px 12px)"/></g></svg>`;
  }
  const poeBarco = (s, i, cap, cls = "", at = "", tag = "span") => { const [x, y] = s.cells[0]; return `<${tag} class="nv-b ${cls}" style="grid-column:${x + 2}/span ${s.h ? s.len : 1};grid-row:${y + 2}/span ${s.h ? 1 : s.len}" ${at}>${barco(s, i, cap)}</${tag}>` };
  const indice = s => FLEET.findIndex(f => f[0] === s.name), IC = { radar: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12 18 6"/>`, duplo: `<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/>`, bomba: `<circle cx="11" cy="14" r="7"/><path d="M15.5 8.5 18 6M19 3v3h3"/>` };
  function grid(kind) {
    const meu = kind === "meu", g = meu ? V.tS : V.mS, place = V.phase === "place", fimj = V.phase === "end", cap = on() ? "classico" : RIV[V.nv][0], ativo = !meu && V.phase === "battle" && V.turn === "me";
    const navios = meu ? V.mine : fimj && V.enemy ? V.enemy : V.sT, mira = !meu && ui.mira ? ui.mira.flatMap(([x, y]) => ui.arma === "radar" ? (() => { const o = []; viz(x, y, (a, b) => o.push([a, b])); return o })() : casas(ui.arma, x, y)) : [], fx = ui.fx && (meu ? ui.fx.meu : ui.fx.at) || [], rad = meu ? (ui.fx && ui.fx.rm ? [[...ui.fx.rm, null]] : []) : V.rad;
    let h = `<div class="nv-g ${kind}${ativo ? " mirar" : ""}${place ? " por" : ""}" role="group" aria-label="${meu ? "Seu mar" : "Mar do adversário"}"><i></i>${[...COLS].map(c => `<i class="nv-h">${c}</i>`).join("")}`;
    for (let y = 0; y < N; y++) { h += `<i class="nv-h" style="grid-row:${y + 2};grid-column:1">${y + 1}</i>`; for (let x = 0; x < N; x++) { const s = g[y][x], f = fx.some(r => r[0] === x && r[1] === y), u = meu && V.last && V.last.some(r => r[0] === x && r[1] === y); const cls = `nv-c s${s}${f ? " fx" : ""}${u ? " ult" : ""}${mira.some(r => r[0] === x && r[1] === y) ? " mira" : ""}`, pos = `style="grid-row:${y + 2};grid-column:${x + 2}"`, nome = `${COLS[x]}${y + 1}${["", ", água", ", acerto", ", afundado", ", vazio"][s]}`; h += meu || V.phase !== "battle" ? `<span class="${cls}" ${pos}><b></b></span>` : `<button class="${cls}" ${pos} data-nv-s="${x},${y}" aria-label="${nome}"${s && !["radar", "bomba"].includes(ui.arma) ? " disabled" : ""}><b></b></button>` } }
    h += navios.map(s => poeBarco(s, indice(s), meu ? "classico" : cap, `${!meu && !V.sT.some(t => t.name === s.name) ? "esc" : ""}${(meu ? s.hits >= s.len : V.sT.some(t => t.name === s.name)) ? " foi" : ""}${place && ui.sel === indice(s) ? " sel" : ""}`, place && !V.ready ? `data-nv-b="${indice(s)}" aria-label="${s.name}, ${s.len} casas, em ${COLS[s.cells[0][0]]}${s.cells[0][1] + 1}. Setas movem, Enter gira"` : "", place && !V.ready ? "button" : "span")).join("");
    h += rad.map(([x, y, n]) => `<span class="nv-rad${n == null || ui.fx && ui.fx.r && ui.fx.r[0] === x && ui.fx.r[1] === y ? " novo" : ""}" style="grid-column:${Math.max(0, x - 1) + 2}/${Math.min(N - 1, x + 1) + 3};grid-row:${Math.max(0, y - 1) + 2}/${Math.min(N - 1, y + 1) + 3}">${n == null ? "" : `<b>${n}</b>`}</span>`).join("");
    return h + `</div>`;
  }
  const frota = (foi, nome) => `<div class="nv-fr" role="img" aria-label="${nome}: ${foi.length} de 5 afundados">${FLEET.map(([n, l]) => `<i class="${foi.includes(n) ? "x" : ""}" style="--l:${l}"></i>`).join("")}</div>`;

  /* ---------- tela ---------- */
  function paint() {
    const root = $("#nv-root"); if (!root) return;
    if (!V) {
      if (AK.dia) { const d = MZ.dia("naval"); if (d.fim) { root.innerHTML = MZ.diaFeito("naval", "Batalha Naval", d.pts); return } return comeca(d.st) }
      const c = cfg(), s = MZ.salvo("naval"), sl = MZ.sala("naval");
      root.innerHTML = MZ.menu({ id: "naval", tit: "Batalha Naval", err: ON.err, cont: s && [`Contra ${RIV[s.nv][1]}: você afundou ${s.sT.length}, perdeu ${s.sM.length}`, 'data-nv="volta"'], sala: sl && [sl.c, 'data-nv="sala"'], amigos: "Cada um esconde a frota no próprio aparelho e vocês atiram em turnos.",
        corpo: `${MZ.rivais("data-nv-nv", RIV.map(([i, n, v]) => [`loja/a-${i}.webp`, n, v]), c.nv)}${MZ.opcoes("Modo", "data-nv-esp", [[0, "Clássico"], [1, "Especial"]], c.esp)}${c.esp ? `<p class="msa-nt">Cada lado tem um radar, um tiro duplo e uma bomba.</p>` : ""}<button class="btn msa-go" data-nv="cpu">Posicionar a frota</button>` }); return;
    }
    const head = on() && ON.R ? mgRoomBar(ON.R, "Batalha Naval", 'data-nv="leave"') : mgHud("Batalha Naval", [], `<button class="btn ghost sm" data-nv="menu">Sair</button>`), so = on() && (!ON.R || ON.R.players.length < 2);
    if (V.phase === "place") {
      root.innerHTML = `<div class="ar-game nv">${head}<div class="ar-stage nv-st nv-pl"><div class="nv-tx"><h3>Esconda sua frota</h3><p>Arraste um navio para mover. Toque nele para girar.</p>
        ${on() ? (ON.R.host && !V.ready ? MZ.opcoes("Modo", "data-nv-son", [[0, "Clássico"], [1, "Especial"]], V.esp ? 1 : 0) : `<p>Modo ${V.esp ? "especial" : "clássico"}.</p>`) + `<p class="nv-sit">${so ? "Esperando o amigo entrar na sala." : V.opp ? `${esc(amigo())} está pronto.` : `${esc(amigo())} ainda está posicionando.`}</p>` : V.dia ? `<p>Desafio do dia: a frota inimiga é igual para todo mundo.</p>` : ""}
        <div class="acts"><button class="btn ghost" data-nv="rnd"${V.ready ? " disabled" : ""}>Sortear posições</button><button class="btn" data-nv="ready"${V.ready ? " disabled" : ""}>${V.ready ? "Esperando…" : "Tudo pronto"}</button></div></div>${grid("meu")}</div>${on() ? "" : AK.strip("naval")}</div>`; return;
    }
    const bat = V.phase === "battle", eu = V.turn === "me", st = V.phase === "end" ? "" : so ? `${esc(V.nome || "Seu amigo")} caiu. A partida espera a volta.` : eu ? (ui.arma === "duplo" ? `Escolha ${2 - (ui.mira || []).length} casa${(ui.mira || []).length ? "" : "s"}` : ui.arma ? (ui.mira ? "Toque de novo para confirmar" : "Toque no centro da área") : "Sua vez: atire no mar inimigo") : V.turn === "wait" ? "Atirando…" : `Vez: ${esc(amigo())}`;
    const pc = V.tiros ? Math.round(V.certos / V.tiros * 100) : 0;
    root.innerHTML = `<div class="ar-game nv">${head}
      ${bat ? `<div class="nv-ms${eu ? " on" : ""}" aria-live="polite"><b>${st}</b><small>${esc(V.msg || "")}</small></div>` : `<div class="nv-fim">${ui.res ? AK.over(ui.res, { t: V.over === "me" ? "Frota inimiga no fundo!" : "Sua frota afundou", sub: `${V.over === "me" ? "vitória" : "derrota"}, ${V.tiros} tiros, ${pc}% de acerto`, again: V.dia ? `data-ak="sairdia"` : `data-nv="again"` }) : `<div class="acts"><b>${V.over === "me" ? "Você venceu" : "Você perdeu"}</b><button class="btn" data-nv="again">Jogar de novo</button></div>`}</div>`}
      <div class="nv-tab" role="group" aria-label="Qual mar mostrar"><button data-nv-v="at" aria-pressed="${ui.ver === "at"}">Mar inimigo</button><button data-nv-v="meu" aria-pressed="${ui.ver === "meu"}">Seu mar</button></div>
      <div class="ar-stage nv-st nv-bt ver-${ui.ver}"><section class="at"><header><h4>${esc(amigo())}</h4>${frota(V.sT.map(s => s.name), "Frota inimiga")}</header>${grid("at")}
        ${V.esp && bat ? `<div class="nv-ar">${ARM.map(([k, n, d]) => `<button data-nv-a="${k}" aria-pressed="${ui.arma === k}" title="${d}"${V.usei[k] || !eu ? " disabled" : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>${n}</button>`).join("")}</div>${ui.arma ? `<p class="nv-nt">${ARM.find(a => a[0] === ui.arma)[2]}</p>` : ""}` : ""}</section>
        <section class="meu"><header><h4>Você</h4>${frota(V.sM, "Sua frota")}</header>${grid("meu")}</section></div>${on() ? "" : AK.strip("naval")}</div>`;
  }

  /* ---------- posicionar: arrastar, tocar e teclado ---------- */
  function move(i, x, y, h) { const s = V.mine[i]; if (!fits(V.mine, x, y, s.len, h, i)) return false; s.cells = cellsOf(x, y, s.len, h); s.h = h; return true }
  function gira(i) { const s = V.mine[i], [x, y] = s.cells[0], O = []; for (let a = -4; a < 5; a++) for (let b = -4; b < 5; b++) O.push([a, b]); O.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); if (!O.some(([a, b]) => move(i, x + a, y + b, !s.h))) toast("Não há espaço para girar aqui."); else AK.snd("vira") }
  let arr = null;
  document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest("[data-nv-b]"); if (!b || !V || V.ready) return; const c = b.parentElement.querySelector(".nv-c").getBoundingClientRect(), d = b.parentElement.querySelector(`.nv-c:nth-of-type(2)`); arr = { b, i: +b.dataset.nvB, x: e.clientX, y: e.clientY, w: c.width + 2, mv: false }; try { b.setPointerCapture(e.pointerId) } catch (er) { } });
  document.addEventListener("pointermove", e => { if (!arr) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (!arr.mv && Math.hypot(dx, dy) < 7) return; arr.mv = true; const s = V.mine[arr.i], [x, y] = s.cells[0], ok = fits(V.mine, x + Math.round(dx / arr.w), y + Math.round(dy / arr.w), s.len, s.h, arr.i); arr.b.style.transform = `translate(${dx}px,${dy}px) scale(1.04)`; arr.b.classList.add("leva"); arr.b.classList.toggle("nao", !ok) });
  const solta = e => { if (!arr) return; const a = arr; arr = null; if (!V || V.phase !== "place") return; const s = V.mine[a.i], [x, y] = s.cells[0]; ui.sel = a.i; if (e.type === "pointercancel") return paint(); if (!a.mv) gira(a.i); else if (move(a.i, x + Math.round((e.clientX - a.x) / a.w), y + Math.round((e.clientY - a.y) / a.w), s.h)) AK.snd("junta", 2); else toast("Não cabe aí: navios não podem encostar."); a.t = Date.now(); paint() };
  document.addEventListener("pointerup", solta); document.addEventListener("pointercancel", solta);
  document.addEventListener("keydown", e => {
    const b = e.target.closest && e.target.closest("[data-nv-b]"); if (!b || !V || V.ready) return; const i = +b.dataset.nvB, s = V.mine[i], [x, y] = s.cells[0], d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d) { for (let k = 1; k < N; k++) if (move(i, x + d[0] * k, y + d[1] * k, s.h)) break } else if (e.key === "Enter" || e.key === " ") gira(i); else return; e.preventDefault(); paint(); const n = document.querySelector(`[data-nv-b="${i}"]`); if (n) n.focus();
  });
  const sai = () => { clearTimeout(tmp); if (ON.R) ON.R.leave(); ON = { R: null, err: "" }; V = null; ui = {} };
  function mount(el) {
    sai(); el.innerHTML = `<div id="nv-root"></div>`; vivo = true; AK.carrega();
    if (window.mgPending && window.mgPending.game === "naval") { const c = window.mgPending.code; window.mgPending = null; online(c); return }
    paint();
  }
  document.addEventListener("click", e => {
    if (!$("#nv-root")) return; let b;
    if ((b = e.target.closest("[data-nv-s]"))) return toca(...b.dataset.nvS.split(",").map(Number));
    if ((b = e.target.closest("[data-nv-a]"))) { ui.arma = ui.arma === b.dataset.nvA ? "" : b.dataset.nvA; ui.mira = null; return paint() }
    if ((b = e.target.closest("[data-nv-v]"))) { ui.ver = b.dataset.nvV; ui.fx = null; return paint() }
    if ((b = e.target.closest("[data-nv-nv]"))) { poe({ nv: +b.dataset.nvNv }); return paint() }
    if ((b = e.target.closest("[data-nv-esp]"))) { poe({ esp: +b.dataset.nvEsp }); return paint() }
    if ((b = e.target.closest("[data-nv-son]"))) { V.esp = b.dataset.nvSon === "1"; ON.R.send("ev", { k: "cfg", esp: V.esp }); salva(); return paint() }
    if (e.target.closest("[data-mg-create='naval']")) return online();
    if (!(b = e.target.closest("[data-nv]"))) return; const a = b.dataset.nv;
    if (a === "cpu") { MZ.limpa("naval"); comeca() } else if (a === "volta") { const s = MZ.salvo("naval"); s ? comeca(s) : paint() } else if (a === "sala") online(MZ.sala("naval").c);
    else if (a === "rnd") { V.mine = randomFleet(); ui.sel = null; AK.snd("vira"); paint() } else if (a === "ready") pronto();
    else if (a === "again") { if (!on()) comeca(); else { const o = { esp: V.esp, nome: V.nome }; ON.R.send("ev", { k: "again" }); novo("online", o); salva(); paint() } }
    else if (a === "menu" || a === "leave") { if (on() && V.phase !== "battle") MZ.poeSala("naval", null); sai(); AK.sair(); paint() }
  });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='naval']"); if (!f) return; e.preventDefault(); const c = MZ.codigo(f); if (!c) { ON.err = "O código tem 5 letras ou números."; paint(); return } online(c) });
  AR_EXT.naval = { mount, stop() { vivo = false; sai(); AK.sair() }, get dbg() { return { V, ui, ON } } };
  window.nvRules = { randomFleet, fire, cpuShot, cpuPlano, empty, conta, casas, viz, fits };
})();
