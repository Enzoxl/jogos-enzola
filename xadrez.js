/* Jogos Enzola — Xadrez dos Personagens (Minigames): contra o computador (5 níveis), dois no mesmo aparelho, online e
   problemas de mate. Regras e computador ficam em xadrez-motor.js, que pensa em segundo plano (Worker).
   O Enzola é o rei do time branco e o Leão é o rei do time preto. Peças de personagens ou clássicas, à escolha.
   Online: os dois aparelhos conferem os lances; quem volta de uma queda recebe a lista de lances de quem ficou. */
const XD_SET = {
  w: { K: ["Enzola", "jogos/enzola.webp"], Q: ["Cavalo chique", "pecas/cavalo.webp"], R: ["Hulk Padre", "pecas/padre.webp"], B: ["Galo de casaco", "pecas/galo.webp"], N: ["Canguru Roger", "convite/c4.jpg"], P: ["Gatinho", "pecas/gato.webp"] },
  b: { K: ["Leão", "pecas/leao.webp"], Q: ["CJ", "pecas/cj.webp"], R: ["Lata roxa", "pecas/lata.webp"], B: ["Pica-pau", "pecas/picapau.webp"], N: ["Veadinho", "convite/c15.jpg"], P: ["Hamster", "pecas/hamster.webp"] },
};
const XD_SYM = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" }, XD_PN = { K: "Rei", Q: "Rainha", R: "Torre", B: "Bispo", N: "Cavalo", P: "Peão" };
(function () {
  const RIV = [["x-hamster", "Hamster", "Fácil"], ["c6", "Pica-pau", "Tranquilo"], ["c14", "Lata roxa", "Médio"], ["c16", "CJ", "Difícil"], ["c3", "Leão", "Mestre"]], MOEDA = [6, 9, 13, 18, 25], BASE = [200, 400, 700, 1100, 1500], VP = { P: 1, N: 3, B: 3, R: 5, Q: 9 }, outro = c => c === "w" ? "b" : "w", NC = { w: "brancas", b: "pretas" };
  const MUNDOS = [["Mate em 1", "#2f9e5b", 15], ["Mate em 2", "#c9851a", 15], ["Mate em 2 difícil", "#a83254", 10]], cfg = () => ({ modo: "bot", nv: 1, cor: "w", t: 0, pc: "p", ...(lsGet("xd-cfg") || {}) }), poe = o => lsSet("xd-cfg", { ...cfg(), ...o });
  const TEMPOS = [[0, "Sem"], [3, "3 min"], [5, "5 min"], [10, "10 min"]], CORES = [["w", "Brancas"], ["s", "Sorteio"], ["b", "Pretas"]];
  let X = null, ON = { R: null, err: "", aba: "" }, vivo = false, tmp = 0, tique = 0;

  /* ---------- computador em segundo plano; sem Worker, pensa na própria página ---------- */
  let wk = null, pid = 0; const espera = {};
  function pensa(s, nv, reps, lim) {
    const id = ++pid, aqui = () => new Promise(ok => setTimeout(() => ok(xdPensa(s, nv, reps, lim)), 40));
    if (wk === null) try { wk = new Worker("xadrez-motor.js?v=" + (window.APP_V || "1")); wk.onmessage = e => { const f = espera[e.data.id]; delete espera[e.data.id]; f && f(e.data.r) }; wk.onerror = () => { wk = false; for (const k in espera) { const f = espera[k]; delete espera[k]; f(null) } } } catch (e) { wk = false }
    if (!wk) return aqui(); return new Promise(ok => { espera[id] = ok; wk.postMessage({ id, s, nv, reps, lim }) }).then(r => r || aqui());
  }
  /* ---------- posição, lances e nome dos lances ---------- */
  const casa = i => "abcdefgh"[i & 7] + (8 - (i >> 3)), sim = k => XD_SYM[k] + "\uFE0E", curto = m => [m[0], m[1], m[2] || "", m[3] || ""], acha = (s, m) => xdLegal(s).find(x => x[0] === m[0] && x[1] === m[1] && (x[3] || "") === (m[3] || ""));
  function nota(s, m) {
    if (m[2] === "ck") return "O-O"; if (m[2] === "cq") return "O-O-O"; const k = s.b[m[0]][1], cap = s.b[m[1]] || m[2] === "ep", n = xdMake(s, m), ig = k === "P" ? [] : xdLegal(s).filter(x => x[1] === m[1] && x[0] !== m[0] && s.b[x[0]][1] === k);
    return (k === "P" ? (cap ? "abcdefgh"[m[0] & 7] : "") : sim(k) + (ig.length ? (ig.every(x => (x[0] & 7) !== (m[0] & 7)) ? casa(m[0])[0] : casa(m[0])[1]) : "")) + (cap ? "x" : "") + casa(m[1]) + (m[3] ? "=" + sim(m[3]) : "") + (xdInCheck(n) ? (xdLegal(n).length ? "+" : "#") : "");
  }
  const lePos = f => { const b = []; for (const c of f.slice(0, -1)) if (c >= "1" && c <= "9") for (let i = 0; i < +c; i++) b.push(null); else b.push((c === c.toUpperCase() ? "w" : "b") + c.toUpperCase()); return { b, turn: f.slice(-1), cr: { K: 0, Q: 0, k: 0, q: 0 }, ep: -1, hm: 0 } };
  const nova = (mode, o = {}) => { const s = o.s || xdStart(); X = { mode, nv: 1, eu: "w", s, hist: [], moves: [], nt: [], sel: -1, tos: [], last: null, over: null, think: false, promo: null, reps: { [xdKey(s)]: 1 }, tt: 0, rel: null, dicas: 0, desf: 0, dica: null, ...o }; if (X.tt && !X.rel) X.rel = { w: X.tt * 6e4, b: X.tt * 6e4 } };
  const perdidas = c => { const t = { P: 8, N: 2, B: 2, R: 2, Q: 1 }; for (const p of X.s.b) if (p && p[0] === c && p[1] !== "K") t[p[1]]--; return ["Q", "R", "B", "N", "P"].flatMap(k => Array(Math.max(0, t[k])).fill(k)) }, mat = c => X.s.b.reduce((a, p) => a + (p && p[0] === c ? VP[p[1]] || 0 : 0), 0);
  const humano = () => X.mode === "two" || X.s.turn === X.eu, meu = () => X.mode === "two" ? X.s.turn : X.eu;

  /* ---------- jogar ---------- */
  function joga(m, rede) {
    const s = X.s, n = xdMake(s, m), cap = s.b[m[1]] || m[2] === "ep"; desconta(); X.hist.push({ s, last: X.last, reps: X.reps }); X.nt.push(nota(s, m)); X.moves.push(curto(m)); X.s = n; X.last = [m[0], m[1]]; X.sel = -1; X.tos = []; X.promo = null; X.dica = null; X.novo = m[1]; X.prop = null;
    const k = xdKey(n); X.reps = { ...X.reps, [k]: (X.reps[k] || 0) + 1 };
    if (X.mode !== "two" && s.turn === X.eu) { if (cap) AK.add("cap"); if (m[2] === "ck" || m[2] === "cq") AK.add("roque"); if (m[3]) AK.add("promo") }
    const ms = xdLegal(n), chk = xdInCheck(n); let o = null;
    if (!ms.length) o = chk ? { w: s.turn, why: "Xeque-mate" } : { w: null, why: "Rei afogado" }; else if (X.reps[k] >= 3) o = { w: null, why: "A mesma posição apareceu 3 vezes" }; else if (n.hm >= 100) o = { w: null, why: "50 lances sem captura nem peão" }; else if (xdInsuff(n.b)) o = { w: null, why: "Faltam peças para dar mate" };
    AK.snd(chk ? "raspao" : cap ? "quebra" : "vira"); if (cap || chk) AK.vib(chk ? [20, 30, 20] : 15);
    if (X.mode === "online" && !rede && ON.R) ON.R.send("ev", { k: "mv", j: X.j, m: curto(m), n: X.moves.length - 1, t: X.rel });
    if (o) return fim(o); guarda(); paint(); vezDoPC();
  }
  function vezDoPC() {
    if (X.mode !== "bot" || X.over || X.s.turn === X.eu) return; const v = X, n = X.moves.length, t0 = Date.now(); X.think = true; paint();
    pensa(X.s, X.nv, X.reps, X.rel ? Math.max(120, Math.min(XD_NV[X.nv][1], X.rel[X.s.turn] / 30)) : undefined).then(r => setTimeout(() => { if (!vivo || X !== v || X.over || X.moves.length !== n) return; X.think = false; const m = r && acha(X.s, r.m); if (X.prop === "pc") { X.prop = null; const ruim = r.v < -120 || Math.abs(r.v) < 60 && X.moves.length > 50; if (ruim) return fim({ w: null, why: "Empate combinado" }); toast(`${RIV[X.nv][1]} não aceitou o empate.`) } m ? joga(m) : paint() }, Math.max(0, 480 - (Date.now() - t0))));
  }
  function fim(o, rede) {
    if (X.over) return; X.over = o; X.think = false; X.sel = -1; X.tos = []; const v = o.w === X.eu, n = Math.ceil(X.moves.length / 2), bot = X.mode === "bot";
    if (X.mode === "online" && ON.R && !rede) ON.R.send("ev", { k: "fim", j: X.j, o });
    if (X.mode === "two") { if (window.sePlay) sePlay("chess"); AK.snd("vitoria"); return paint() }
    AK.add("fim"); if (v) { AK.add("vit"); if (!X.dicas && !X.desf) AK.add("limpa"); if (n <= 30 && o.why === "Xeque-mate") AK.add("rapido"); if (bot) { if (X.nv >= 2) AK.add("vmed"); if (X.nv >= 3) AK.add("vdif"); if (X.nv === 4) AK.add("vmes") } }
    const pts = !bot ? 0 : v ? BASE[X.nv] + Math.max(0, 60 - n) * 5 + (X.dicas || X.desf ? 0 : 100) : o.w == null ? Math.round(BASE[X.nv] / 3) : Math.max(0, 39 - mat(outro(X.eu))) * 4, ja = !bot && lsGet("xd-pago") === X.j; if (!bot) lsSet("xd-pago", X.j);
    X.res = AK.end("chess", pts, { rank: bot, src: "chess", coins: !v || ja || X.moves.length < 4 ? 0 : bot ? MOEDA[X.nv] : 20 }); if (bot) MZ.limpa("chess"); else salaGuarda(); AK.snd(v ? "vitoria" : "bate"); paint();
  }
  const guarda = () => { if (X.mode === "bot") MZ.guarda("chess", { nv: X.nv, eu: X.eu, moves: X.moves, tt: X.tt, rel: X.rel, dicas: X.dicas, desf: X.desf }); else if (X.mode === "online") salaGuarda() };
  const refaz = moves => { for (const m of moves) { const x = acha(X.s, m); if (!x) return false; const s = X.s; X.hist.push({ s, last: X.last, reps: X.reps }); X.nt.push(nota(s, x)); X.moves.push(curto(x)); X.s = xdMake(s, x); X.last = [x[0], x[1]]; const k = xdKey(X.s); X.reps = { ...X.reps, [k]: (X.reps[k] || 0) + 1 } } return true };
  function volta() { const g = MZ.salvo("chess"); if (!g) return paint(); AK.start("chess"); nova("bot", { nv: g.nv, eu: g.eu, tt: g.tt, rel: g.rel, dicas: g.dicas, desf: g.desf }); refaz(g.moves); X.t0 = Date.now(); paint(); vezDoPC() }
  function comeca() { const c = cfg(), eu = c.cor === "s" ? (Math.random() < .5 ? "w" : "b") : c.cor; MZ.limpa("chess"); AK.start("chess"); nova(c.modo === "two" ? "two" : "bot", { nv: c.nv, eu: c.modo === "two" ? "w" : eu, tt: c.t }); AK.snd("mundo"); paint(); vezDoPC() }
  function desfaz() { if (X.think || X.over || !X.hist.length || X.mode === "online") return; let q = X.mode === "bot" ? (X.hist.length >= 2 ? 2 : 0) : 1; if (!q) return; let h; while (q--) { h = X.hist.pop(); X.moves.pop(); X.nt.pop() } X.s = h.s; X.last = h.last; X.reps = h.reps; X.sel = -1; X.tos = []; X.dica = null; X.desf++; guarda(); paint() }
  /* relógio: começa a andar depois do primeiro lance de cada um */
  function desconta() { if (X.rel && X.moves.length >= 2 && !X.over) X.rel[X.s.turn] = Math.max(0, X.rel[X.s.turn] - (Date.now() - (X.t0 || Date.now()))); X.t0 = Date.now() }
  const resta = c => X.rel ? X.rel[c] - (X.s.turn === c && X.moves.length >= 2 && !X.over ? Date.now() - X.t0 : 0) : 0, mmss = v => { v = Math.max(0, v); const s = Math.ceil(v / 1000); return v < 1e4 ? (v / 1000).toFixed(1).replace(".", ",") : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") };
  function bate() {
    if (!vivo || !X || !X.rel) return; for (const c of ["w", "b"]) { const e = document.querySelector(`[data-xz-rel="${c}"]`); if (e) { const v = resta(c); e.textContent = mmss(v); e.classList.toggle("pouco", v < 2e4) } }
    if (X.over) return; const c = X.s.turn, v = resta(c); if (v > 0 || X.mode === "online" && c !== X.eu && v > -3000) return; X.rel[c] = 0; X.t0 = Date.now(); const o = outro(c), so = X.s.b.filter(p => p && p[0] === o).length === 1; fim({ w: so ? null : o, why: "Tempo esgotado" });
  }

  /* ---------- problemas ---------- */
  const PB = () => XD_PROB, diaN = () => Math.floor(Date.parse((typeof spDay === "function" ? spDay(0) : new Date().toISOString().slice(0, 10)) + "T12:00:00Z") / 864e5);
  const lista = { fase: n => n <= 15 ? [PB()[0][n - 1], 1] : n <= 30 ? [PB()[1][n - 16], 2] : [PB()[2][n - 31], 2], dia: () => [PB()[3][diaN() % PB()[3].length], 2] };
  function problema([f, n], o) { const s = lePos(f); nova("prob", { s, eu: s.turn, n, k: n, err: 0, t1: Date.now(), ...o }); paint() }
  function lanceProb(m) {
    if (!xdMates(X.s, X.k).some(x => curto(x) + "" === curto(m) + "")) { X.err++; X.sel = -1; X.tos = []; X.erro = m[1]; X.msg = `${nota(X.s, m)} não leva ao mate. Tente outro lance.`; AK.snd("bate"); AK.vib(40); paint(); X.erro = null; return }
    const s = X.s; X.nt.push(nota(s, m)); X.s = xdMake(s, m); X.last = [m[0], m[1]]; X.sel = -1; X.tos = []; X.promo = null; X.dica = null; X.novo = m[1]; X.msg = ""; X.k--; AK.snd(s.b[m[1]] ? "quebra" : "vira");
    if (!xdLegal(X.s).length) { X.think = true; paint(); return setTimeout(resolveu, 550, X) }
    X.think = true; paint(); const v = X; setTimeout(() => { if (!vivo || X !== v) return; const q = X.s, L = xdLegal(q), r = L.map(x => [x, xdMates(xdMake(q, x), X.k).length + (q.b[x[1]] ? -.5 : 0) + Math.random() * .4]).sort((a, b) => a[1] - b[1])[0][0]; X.nt.push(nota(q, r)); X.s = xdMake(q, r); X.last = [r[0], r[1]]; X.novo = r[1]; X.think = false; X.msg = "Boa! Agora termine."; AK.snd("vira"); paint() }, 650);
  }
  function resolveu(v) {
    if (!vivo || X !== v) return; X.think = false; const seg = (Date.now() - X.t1) / 1000, e = X.dicas || X.err > 1 ? 1 : X.err ? 2 : 3; AK.add("prob");
    if (X.fase) { const g = AK.ganhou("chess", X.fase, e), r = AK.end("chess", 0, { rank: false, src: "chess", coins: g > 0 ? 3 : 0 }); X.over = { e, r }; AK.snd("vitoria"); return paint() }
    if (X.pd) { const d = MZ.dia("chess-pd"); if (!d.ok) { const o = lsGet("xd-seq") || { d: 0, n: 0 }; lsSet("xd-seq", { d: diaN(), n: o.d === diaN() - 1 ? o.n + 1 : 1 }) } MZ.poeDia("chess-pd", { ok: 1 }); X.over = { e, r: AK.end("chess", 0, { rank: false, src: "chess", coins: d.ok ? 0 : 6 }), pd: 1 }; AK.snd("vitoria"); return paint() }
    const D = X.D; D.pts += Math.max(25, 100 - X.err * 25 - X.dicas * 40) + Math.max(0, Math.round(40 - seg)); D.i++; MZ.poeDia("chess", { D }); D.i < D.L.length ? (AK.snd("ponto"), desafio()) : fechaDia();
  }
  /* desafio do dia: 5 problemas iguais para todo mundo */
  function desafio() {
    const d = MZ.dia("chess"); if (d.fim) { X = null; return paint() } if (!(AK.aberto() && AK.dia)) AK.start("chess"); let D = d.D; if (!D) { const r = MZ.sorte(diaN() * 7919), P = PB(), pega = (k, q, n) => { const L = P[k].slice(); return Array.from({ length: q }, () => [L.splice(Math.floor(r() * L.length), 1)[0], n]) }; D = { i: 0, pts: 0, L: [...pega(4, 2, 1), ...pega(3, 3, 2)] }; MZ.poeDia("chess", { D }) }
    problema(D.L[D.i], { D });
  }
  function fechaDia() { const D = X.D, r = AK.end("chess", D.pts, { rank: false }); MZ.poeDia("chess", { fim: 1, pts: D.pts, D: null }); X.over = { r, dia: 1 }; paint() }

  /* ---------- toques ---------- */
  function toca(i) {
    if (!X || X.over || X.think || X.promo || !humano()) return; const s = X.s, p = s.b[i];
    if (X.sel >= 0) { const mv = X.tos.filter(m => m[1] === i); if (mv.length > 1) { X.promo = mv; return paint() } if (mv.length) return X.mode === "prob" ? lanceProb(mv[0]) : joga(mv[0]) }
    if (p && p[0] === s.turn && X.sel !== i) { X.sel = i; X.tos = xdLegal(s).filter(m => m[0] === i) } else { X.sel = -1; X.tos = [] } paint();
  }
  function dica() {
    if (!X || X.over || X.think || !humano()) return; const v = X, n = X.moves.length; if (X.mode === "prob") { const m = xdMates(X.s, X.k)[0]; X.dicas++; X.dica = [m[0]]; return paint() }
    if (X.dicas >= 3) return toast("As 3 dicas desta partida já foram usadas."); X.dicas++; X.think = true; paint(); pensa(X.s, 4, X.reps, 900).then(r => { if (X !== v || X.moves.length !== n) return; X.think = false; if (r) X.dica = [r.m[0], r.m[1]]; guarda(); paint() });
  }

  /* ---------- online ---------- */
  const salaGuarda = () => { if (ON.R && X) MZ.poeSala("chess", ON.R.code, { j: X.j, cor: X.cor, mv: X.moves, rel: X.rel, tt: X.tt, over: X.over }) };
  const estado = () => ({ k: "est", j: X.j, cor: X.cor, mv: X.moves, rel: X.rel, tt: X.tt, over: X.over && { w: X.over.w, why: X.over.why } });
  function aceita(e, inicio) {   // monta a partida que veio do outro aparelho (ou a guardada neste)
    const eu = e.cor.w === user.id ? "w" : "b"; AK.start("chess"); nova("online", { j: e.j, cor: e.cor, eu, tt: e.tt, rel: e.rel }); refaz(e.mv); X.t0 = Date.now(); if (e.over) X.over = e.over; salaGuarda(); if (inicio) AK.snd("mundo"); paint();
  }
  function online(code) {
    sai(); const c = code || MG_CODE(), g = MZ.sala("chess"), velho = g && g.c === c && g.v && g.v.j ? g.v : null; let antes = 0;
    const R = mgRoom("chess", c, {
      max: 2,
      onPlayers: pl => { if (ON.R !== R) return; const o = pl.find(p => p.id !== user.id); if (o) { ON.nome = o.n; ON.av = o.a } if (pl.length > 1 && antes < 2 && X && X.j) R.send("ev", estado()); antes = pl.length; paint() },
      onEv: e => {
        if (ON.R !== R) return;
        if (e.k === "est") { if (!e.cor || e.cor.w !== user.id && e.cor.b !== user.id) return; if (e.ini && R.host && Date.now() - (ON.ini || 0) < 1500) return R.send("ev", { ...estado(), ini: 1 }); if (!X || X.j !== e.j && (e.ini || !R.host) || X.j === e.j && e.mv.length > X.moves.length) aceita(e, e.ini); else if (X.j === e.j && e.over && !X.over) fim(e.over, true); else if (X.j === e.j && e.mv.length < X.moves.length) R.send("ev", estado()) }
        else if (!X || e.j !== X.j) return;
        else if (e.k === "mv") { if (X.over) return; if (e.n !== X.moves.length) return e.n > X.moves.length && R.send("ev", estado()); const m = acha(X.s, e.m); if (!m || X.s.turn === X.eu) return; const t = e.t; joga(m, true); if (t && X.rel) { X.rel = t; X.t0 = Date.now() } salaGuarda() }
        else if (e.k === "fim") fim(e.o, true);
        else if (e.k === "emp") { X.prop = "ele"; AK.snd("ponto"); paint() } else if (e.k === "naoemp") { X.prop = null; toast(`${ON.nome || "Seu amigo"} não aceitou o empate.`); paint() }
      },
      onError: () => { if (ON.R !== R) return; ON = { R: null, err: "Não consegui entrar na sala. Confira o código ou tente de novo." }; X = null; paint() },
      onFull: () => { R.leave(); if (ON.R !== R) return; ON = { R: null, err: "Essa sala já tem 2 jogadores." }; X = null; paint() },
    });
    ON = { R, err: "" }; if (velho) aceita(velho); else { X = null; MZ.poeSala("chess", c, null) } paint();
  }
  function comecaOn(inv) {
    const R = ON.R, o = R && R.players.find(p => p.id !== user.id); if (!o) return; const c = cfg(), eu = inv ? outro(X.eu) : c.cor === "s" ? (Math.random() < .5 ? "w" : "b") : c.cor, cor = { [eu]: user.id, [outro(eu)]: o.id }, tt = inv ? X.tt : c.t;
    const e = { k: "est", ini: 1, j: Math.random().toString(36).slice(2, 9), cor, mv: [], rel: tt ? { w: tt * 6e4, b: tt * 6e4 } : null, tt, over: null }; ON.ini = Date.now(); R.send("ev", e); aceita(e, 1);
  }

  /* ---------- desenho ---------- */
  const corte = s => /^pecas\//.test(s), peca = (p, pc) => { const [n, im] = XD_SET[p[0]][p[1]]; return pc === "c" ? `<span class="xz-gl ${p[0]}">${sim(p[1])}</span>` : `<span class="xz-p ${p[0]}${corte(im) ? " corte" : ""}"><img src="${im}" alt="" draggable="false"><i>${sim(p[1])}</i></span>` };
  function tabuleiro() {
    const s = X.s, chk = xdInCheck(s), rei = chk ? xdKing(s.b, s.turn) : -1, vira = X.mode !== "two" && X.eu === "b", to = new Set(X.tos.map(m => m[1])), pc = cfg().pc; let h = "";
    for (let j = 0; j < 64; j++) {
      const i = vira ? 63 - j : j, r = i >> 3, c = i & 7, p = s.b[i], cl = ["xz-s", (r + c) % 2 ? "e" : "c", X.sel === i ? "sel" : "", X.last && X.last.includes(i) ? "ult" : "", rei === i ? "xeque" : "", to.has(i) ? (p || s.b[X.sel][1] === "P" && i === s.ep ? "pega" : "vai") : "", X.dica && X.dica.includes(i) ? "dica" : "", X.erro === i ? "erro" : "", X.novo === i ? "novo" : ""].filter(Boolean).join(" ");
      h += `<button class="${cl}" data-xz-s="${i}" aria-label="${casa(i)}${p ? ", " + XD_PN[p[1]] + " " + (p[0] === "w" ? "branco" : "preto") + (pc === "c" ? "" : ", " + XD_SET[p[0]][p[1]][0]) : ""}">${(j & 7) === 0 ? `<u>${8 - r}</u>` : ""}${j > 55 ? `<u class="l">${"abcdefgh"[c]}</u>` : ""}${p ? peca(p, pc) : ""}</button>`;
    }
    X.novo = null; return `<div class="xz-tab" role="grid" aria-label="Tabuleiro de xadrez">${h}</div>`;
  }
  function jogador(c) {
    const s = X.s, eu = X.mode !== "two" && c === X.eu, bot = X.mode === "bot" && !eu, av = X.mode === "two" ? `<img src="${XD_SET[c].K[1]}" alt="">` : bot ? `<img src="loja/c-${RIV[X.nv][0]}.webp" alt="">` : X.mode === "prob" && !eu ? `<img src="${XD_SET[c].K[1]}" alt="">` : avatar(eu ? profile && profile.avatar : ON.av), nm = X.mode === "two" ? (c === "w" ? "Time do Enzola" : "Time do Leão") : eu ? "Você" : bot ? RIV[X.nv][1] : X.mode === "prob" ? "Defesa" : ON.nome || "Amigo", dif = mat(c) - mat(outro(c));
    return `<div class="xz-j${!X.over && s.turn === c ? " vez" : ""}"><span class="tk-av av">${av}</span><div><b>${esc(nm)}</b><small>${NC[c]}${X.think && bot ? ", pensando…" : ""}</small></div>${X.mode === "prob" ? "" : `<span class="xz-cp ${outro(c)}" aria-label="Peças capturadas">${perdidas(outro(c)).map(k => `<i>${sim(k)}</i>`).join("")}${dif > 0 ? `<b>+${dif}</b>` : ""}</span>`}${X.rel ? `<time data-xz-rel="${c}">${mmss(resta(c))}</time>` : ""}</div>`;
  }
  function paint() {
    const root = $("#xz-root"); if (!root) return; if (!X) return ON.R ? salaHTML(root) : menu(root); const baixo = X.mode === "two" ? "w" : X.eu, cima = outro(baixo), on = X.mode === "online", prob = X.mode === "prob", chk = !X.over && xdInCheck(X.s), so = on && ON.R && ON.R.players.length < 2;
    const ms = prob ? X.msg || (X.think ? "" : `${NC[X.eu][0].toUpperCase() + NC[X.eu].slice(1)} jogam e dão mate em ${X.k === 1 ? "1 lance" : X.k + " lances"}`) : so ? `${esc(ON.nome || "Seu amigo")} caiu. A partida fica guardada.` : chk ? "Xeque!" : X.mode === "two" ? `Vez das ${NC[X.s.turn]}` : X.s.turn === X.eu ? (X.think ? "Procurando uma boa jogada…" : "Sua vez") : `Vez: ${esc(on ? ON.nome || "Amigo" : RIV[X.nv][1])}`;
    const o = X.over, tit = o && !prob ? (X.mode === "two" ? (o.w ? (o.w === "w" ? "Time do Enzola venceu!" : "Time do Leão venceu!") : "Empate") : o.w === X.eu ? "Você venceu!" : o.w ? "Não foi dessa vez" : "Empate") : "";
    const quadro = !o ? "" : o.dia ? AK.over(o.r, { t: "Desafio concluído", again: `data-ak="sairdia"` }) : prob ? AK.overFase(o.r, { e: o.e, t: o.pd ? "Problema do dia resolvido!" : `Problema ${X.fase} resolvido!`, sub: o.pd ? `Sequência: ${(lsGet("xd-seq") || { n: 1 }).n} dia${(lsGet("xd-seq") || { n: 1 }).n > 1 ? "s" : ""} seguidos.`.replace("1 dia seguidos", "1 dia") : o.e < 3 ? "3 estrelas: acertar de primeira, sem dica." : "De primeira!", prox: X.fase && X.fase < 40 ? `data-xz="fase:${X.fase + 1}"` : "", again: X.fase ? `data-xz="fase:${X.fase}"` : `data-xz="pd"`, mapa: `data-xz="menu"` })
      : X.mode === "two" || !X.res ? `<div class="ak-over"><h3>${tit}</h3><p>${esc(o.why)}</p><div class="cg-menu-a">${on ? `<button class="btn" data-xz="rev">Revanche</button>` : `<button class="btn" data-xz="jogar">Jogar de novo</button>`}<button class="btn ghost" data-xz="menu">Menu</button></div></div>`
        : AK.over(X.res, { t: tit, sub: `${o.why.toLowerCase()}, ${Math.ceil(X.moves.length / 2)} lances`, again: on ? `data-xz="rev"` : `data-xz="jogar"` });
    const acts = o ? `<button class="btn ghost" data-xz="ver">${X.ver ? "Ver resultado" : "Ver o tabuleiro"}</button>` : X.prop === "ele" ? `<span>${esc(ON.nome || "Seu amigo")} propôs empate.</span><button class="btn" data-xz="sim">Aceitar</button><button class="btn ghost" data-xz="nao">Recusar</button>` : `${on ? "" : `<button class="btn ghost" data-xz="dica"${X.think ? " disabled" : ""}>Dica${prob || X.mode === "two" ? "" : ` (${3 - X.dicas})`}</button>`}${on || prob ? "" : `<button class="btn ghost" data-xz="desf"${X.think || X.hist.length < (X.mode === "bot" ? 2 : 1) ? " disabled" : ""}>Desfazer</button>`}${prob || X.mode === "two" ? "" : `<button class="btn ghost" data-xz="emp"${X.prop || X.moves.length < 10 ? " disabled" : ""}>${X.prop ? "Empate proposto" : "Propor empate"}</button>`}${prob ? "" : `<button class="btn ghost" data-xz="des">${X.conf ? "Confirmar desistência" : "Desistir"}</button>`}`;
    root.innerHTML = `<div class="ar-game xz">${on ? mgRoomBar(ON.R, "Xadrez", 'data-xz="sair"') : mgHud(prob ? (X.D ? `Desafio do dia: ${Math.min(X.D.i + (o ? 0 : 1), 5)} de 5` : X.pd ? "Problema do dia" : `Problema ${X.fase}`) : "Xadrez", [], `<button class="btn ghost sm" data-xz="menu">Sair</button>`)}
      <div class="xz-g"><div class="xz-m">${jogador(cima)}<div class="ar-stage xz-pal">${tabuleiro()}${X.promo ? `<div class="xz-ov"><div class="xz-pro"><b>Promover o peão para</b><div>${["Q", "R", "B", "N"].map(k => `<button data-xz="pr:${k}">${peca(X.s.turn + k, cfg().pc)}<small>${XD_PN[k]}</small></button>`).join("")}</div></div></div>` : ""}${o && !X.ver ? `<div class="xz-ov">${quadro}</div>` : ""}</div>${jogador(baixo)}</div>
      <div class="xz-l"><p class="xz-ms${!o && humano() && !X.think ? " on" : ""}" aria-live="polite">${o ? (prob ? "" : `${esc(o.why)}.`) : ms}</p><div class="xz-ac">${acts}</div>
        ${X.nt.length ? `<ol class="xz-nt" aria-label="Lances">${Array.from({ length: Math.ceil((X.nt.length + (prob && X.eu === "b" ? 1 : 0)) / 2) }, (_, i) => { const L = prob && X.eu === "b" ? ["…", ...X.nt] : X.nt; return `<li><em>${i + 1}.</em><span>${L[2 * i]}</span><span>${L[2 * i + 1] || ""}</span></li>` }).join("")}</ol>` : ""}
        <div class="msa-op xz-pc"><span>Peças</span><div role="group" aria-label="Peças"><button data-xz="pc:p" aria-pressed="${cfg().pc === "p"}">Personagens</button><button data-xz="pc:c" aria-pressed="${cfg().pc === "c"}">Clássicas</button></div></div>${on ? "" : AK.strip("chess")}</div></div></div>`;
    const nt = root.querySelector(".xz-nt"); if (nt) { nt.scrollTop = nt.scrollHeight; nt.scrollLeft = nt.scrollWidth }
  }
  const opTempo = c => MZ.opcoes("Relógio", "data-xz-t", TEMPOS, c.t), opCor = c => MZ.opcoes("Suas peças", "data-xz-cor", CORES, c.cor);
  function menu(root) {
    if (AK.dia) { const d = MZ.dia("chess"); if (d.fim) { root.innerHTML = MZ.diaFeito("chess", "Xadrez", d.pts); return } return desafio() }
    const c = cfg(), g = MZ.salvo("chess"), sl = MZ.sala("chess"), pd = MZ.dia("chess-pd").ok;
    root.innerHTML = MZ.menu({ id: "chess", tit: "Xadrez dos Personagens", err: ON.err, cont: g && c.modo === "bot" && g.moves.length ? [`Contra ${RIV[g.nv][1]}, ${Math.ceil(g.moves.length / 2)} lances`, 'data-xz="volta"'] : null, sala: sl && [sl.c, 'data-xz="sala"'], amigos: "Cada um no seu aparelho, com ou sem relógio.",
      corpo: `${MZ.opcoes("Modo", "data-xz-m", [["bot", "Computador"], ["two", "Dois aqui"], ["prob", "Problemas"]], c.modo)}${c.modo === "bot" ? MZ.rivais("data-xz-nv", RIV.map(([i, n, v]) => [`loja/c-${i}.webp`, n, v]), c.nv).replace("msa-rv", "msa-rv c5") + opCor(c) : ""}${c.modo === "prob" ? `<button class="msa-ct" data-xz="pd"><span><b>Problema do dia</b><small>${pd ? "Resolvido hoje. Amanhã tem outro." : "Mate em 2, um novo todo dia"}</small></span></button>${AK.mapa("chess", MUNDOS, "data-xz", () => "")}` : opTempo(c) + `<button class="btn msa-go" data-xz="jogar">Jogar</button>`}` });
  }
  function salaHTML(root) { const R = ON.R, c = cfg(), P = R.players; root.innerHTML = `<div class="ar-game msa">${mgRoomBar(R, "Xadrez", 'data-xz="sair"')}<section class="msa-c msa-sl"><h3>Sala ${esc(R.code)}</h3><div class="mg-pl">${P.map(p => `<span class="mg-p${p.id === user.id ? " me" : ""}"><span class="av xs">${avatar(p.a)}</span>${esc(p.n)}</span>`).join("")}</div>${R.host ? `${opCor(c)}${opTempo(c)}<button class="btn msa-go" data-xz="on"${P.length < 2 ? " disabled" : ""}>${P.length < 2 ? "Esperando um amigo entrar" : "Começar"}</button>` : `<p>${P.length ? "Quem criou a sala escolhe as cores e o relógio e começa." : "Entrando na sala…"}</p>`}</section></div>` }

  const sai = () => { clearTimeout(tmp); if (ON.R) ON.R.leave(); ON = { R: null, err: "" }; X = null };
  function mount(el) {
    sai(); el.innerHTML = `<div id="xz-root"></div>`; vivo = true; clearInterval(tique); tique = setInterval(bate, 200); AK.carrega();
    if (window.mgPending && window.mgPending.game === "chess") { const c = window.mgPending.code; window.mgPending = null; online(c); return } paint();
  }
  document.addEventListener("click", e => {
    if (!$("#xz-root")) return; let b;
    if ((b = e.target.closest("[data-xz-s]"))) return toca(+b.dataset.xzS);
    for (const [at, k, f] of [["xz-m", "modo", x => x], ["xz-nv", "nv", Number], ["xz-cor", "cor", x => x], ["xz-t", "t", Number]]) if ((b = e.target.closest(`[data-${at}]`))) { poe({ [k]: f(b.getAttribute("data-" + at)) }); return paint() }
    if (e.target.closest("[data-mg-create='chess']")) return online();
    if (!(b = e.target.closest("[data-xz]"))) return; const [a, v] = b.dataset.xz.split(":");
    if (a === "jogar") comeca(); else if (a === "volta") volta(); else if (a === "sala") online(MZ.sala("chess").c); else if (a === "on") comecaOn(); else if (a === "rev") comecaOn(true);
    else if (a === "fase") { AK.start("chess"); problema(lista.fase(+v), { fase: +v }) } else if (a === "pd") { AK.start("chess"); problema(lista.dia(), { pd: 1 }) }
    else if (a === "pc") { poe({ pc: v }); paint() } else if (a === "pr") { const m = (X.promo || []).find(x => x[3] === v); X.promo = null; if (m) X.mode === "prob" ? lanceProb(m) : joga(m) }
    else if (a === "dica") dica(); else if (a === "desf") desfaz(); else if (a === "ver") { X.ver = !X.ver; paint() }
    else if (a === "emp") { if (X.over) return; if (X.mode === "online") { X.prop = "eu"; ON.R.send("ev", { k: "emp", j: X.j }) } else { X.prop = "pc"; toast("Empate proposto. A resposta vem no próximo lance.") } paint() }
    else if (a === "sim") { X.prop = null; fim({ w: null, why: "Empate combinado" }) } else if (a === "nao") { X.prop = null; ON.R.send("ev", { k: "naoemp", j: X.j }); paint() }
    else if (a === "des") { if (X.conf) fim({ w: outro(meu()), why: "Desistência" }); else { const v0 = X; X.conf = 1; paint(); setTimeout(() => { if (X === v0 && !X.over) { X.conf = 0; paint() } }, 4000) } }
    else if (a === "menu" || a === "sair") { if (ON.R && (!X || X.over)) MZ.poeSala("chess", null); sai(); AK.sair(); paint() }
  });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='chess']"); if (!f || !$("#xz-root")) return; e.preventDefault(); const c = MZ.codigo(f); if (!c) { ON.err = "O código tem 5 letras ou números."; paint(); return } online(c) });
  AR_EXT.chess = { mount, stop() { vivo = false; clearInterval(tique); sai(); AK.sair() }, get dbg() { return { X, ON } } };
})();
