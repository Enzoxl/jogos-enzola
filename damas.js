/* Jogos Enzola — Damas do Enzola (Minigames), regras brasileiras:
   tabuleiro 8×8, peças nas casas escuras, brancas começam; peão anda 1 casa para a frente e captura para a frente
   e para trás; captura obrigatória e pela LEI DA MAIORIA (é obrigatório o lance que captura mais peças);
   as peças capturadas só saem no fim do lance; peão que chega à última fileira vira DAMA (se terminar o lance lá);
   a dama anda e captura à distância ("dama voadora"). Empate: 20 lances de cada lado só com damas e sem captura, a mesma
   posição 3 vezes ou acordo. Modos: computador (3 níveis), dois no mesmo aparelho, online e desafios ("ganhe em 2 lances").
   Time do Enzola (brancas) contra o time das Máscaras (pretas). */
(function () {
  const DIRS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const inB = (x, y) => x >= 0 && y >= 0 && x < 8 && y < 8;
  const W = "w", B = "b", opp = c => c === W ? B : W;
  function initial() { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); let id = 1; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2 === 1) { if (y < 3) b[y][x] = { c: B, k: 0, id: id++ }; else if (y > 4) b[y][x] = { c: W, k: 0, id: id++ } } return b }
  const fwd = c => c === W ? -1 : 1;
  const clone = b => b.map(r => r.map(p => p && { ...p }));
  /* todas as sequências de captura a partir de (x,y). caps = casas capturadas; as peças continuam no tabuleiro até o fim */
  function caps(b, x, y, p, taken, path, out) {
    let any = false;
    for (const [dx, dy] of DIRS) {
      if (p.k) {
        let cx = x + dx, cy = y + dy;
        while (inB(cx, cy) && !b[cy][cx]) { cx += dx; cy += dy }
        if (!inB(cx, cy) || b[cy][cx].c === p.c || taken.some(t => t[0] === cx && t[1] === cy)) continue;
        let lx = cx + dx, ly = cy + dy;
        while (inB(lx, ly) && !b[ly][lx]) { any = true; caps(b, lx, ly, p, [...taken, [cx, cy]], [...path, [lx, ly]], out); lx += dx; ly += dy }
      } else {
        const cx = x + dx, cy = y + dy, lx = x + 2 * dx, ly = y + 2 * dy;
        if (!inB(lx, ly) || !b[cy][cx] || b[cy][cx].c === p.c || b[ly][lx] || taken.some(t => t[0] === cx && t[1] === cy)) continue;
        any = true; caps(b, lx, ly, p, [...taken, [cx, cy]], [...path, [lx, ly]], out);
      }
    }
    if (!any && taken.length) out.push({ path, caps: taken });
  }
  function moves(b, c) {
    let cap = [], quiet = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const p = b[y][x]; if (!p || p.c !== c) continue;
      // a peça que se move sai da casa durante a captura (não bloqueia a si mesma)
      b[y][x] = null; const out = []; caps(b, x, y, p, [], [[x, y]], out); b[y][x] = p;
      cap.push(...out);
      if (!cap.length) for (const [dx, dy] of DIRS) {
        if (p.k) { let nx = x + dx, ny = y + dy; while (inB(nx, ny) && !b[ny][nx]) { quiet.push({ path: [[x, y], [nx, ny]], caps: [] }); nx += dx; ny += dy } }
        else if (dy === fwd(c) && inB(x + dx, y + dy) && !b[y + dy][x + dx]) quiet.push({ path: [[x, y], [x + dx, y + dy]], caps: [] });
      }
    }
    if (cap.length) { const m = Math.max(...cap.map(m => m.caps.length)); return cap.filter(x => x.caps.length === m) }   // lei da maioria
    return quiet;
  }
  function apply(b, m) {
    const nb = clone(b), [sx, sy] = m.path[0], [ex, ey] = m.path[m.path.length - 1], p = nb[sy][sx];
    nb[sy][sx] = null; for (const [cx, cy] of m.caps) nb[cy][cx] = null; nb[ey][ex] = p;
    if (!p.k && ((p.c === W && ey === 0) || (p.c === B && ey === 7))) p.k = 1;
    return nb;
  }
  const count = b => { let w = 0, bl = 0, wk = 0, bk = 0; for (const r of b) for (const p of r) if (p) { if (p.c === W) { w++; wk += p.k } else { bl++; bk += p.k } } return { w, b: bl, wk, bk } };
  /* ---------- computador: aprofunda até acabar o tempo; capturas nunca ficam pela metade ---------- */
  function evalB(b, c) {
    let s = 0, n = 0;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const p = b[y][x]; if (!p) continue; n++; let v = p.k ? 330 : 100 + (p.c === W ? 7 - y : y) * 4 + (x > 1 && x < 6 && y > 1 && y < 6 ? 7 : 0) + ((p.c === W && y === 7) || (p.c === B && y === 0) ? 9 : 0); s += p.c === c ? v : -v }
    return s + (s > 60 ? (24 - n) * 3 : s < -60 ? (n - 24) * 3 : 0);   // na frente, trocar peças é bom
  }
  let ate = 0, nos = 0; const PARA = { p: 1 };
  function search(b, c, d, a, be, ply) {
    if ((++nos & 63) === 0 && Date.now() > ate) throw PARA; const ms = moves(b, c); if (!ms.length) return -1e5 + ply; if (d <= 0 && !ms[0].caps.length || ply > 24) return evalB(b, c);
    let v = -1e9; for (const m of ms) { v = Math.max(v, -search(apply(b, m), opp(c), d - 1, -be, -a, ply + 1)); if (v > a) a = v; if (a >= be) break } return v;
  }
  const NV = [[1, 100, .3], [4, 200, 0], [14, 380, 0]], chave = (b, t) => t + b.map(l => l.map(p => p ? p.c + (p.k ? "k" : "") : ".").join("")).join("");
  function cpuMove(b, c, lv, reps = {}) {
    let ms = moves(b, c); if (!ms.length) return null; const [D, t, dis] = NV[lv]; if (ms.length === 1 || Math.random() < dis) return ms[Math.floor(Math.random() * ms.length)];
    ate = Date.now() + t; nos = 0; ms.sort(() => Math.random() - .5); let melhor = ms[0];
    try { for (let d = 1; d <= D; d++) { let bv = -1e9, bm = null; const N = []; for (const m of ms) { const q = apply(b, m), v = (reps[chave(q, opp(c))] || 0) >= 1 ? -15 : -search(q, opp(c), d - 1, -1e9, -bv, 1); N.push([m, v]); if (v > bv) { bv = v; bm = m } } melhor = bm; N.sort((x, y) => y[1] - x[1]); ms = [bm, ...N.map(x => x[0]).filter(m => m !== bm)]; if (bv > 9e4) break } } catch (e) { if (e !== PARA) throw e }
    return melhor;
  }
  /* primeiros lances que ganham em n lances, não importa a resposta */
  function ganha(b, c, n) { return moves(b, c).filter(m => { const q = apply(b, m), R = moves(q, opp(c)); return !R.length || n > 1 && R.every(r => ganha(apply(q, r), c, n - 1).length > 0) }) }
  const DES = [[".........b.....w..wb........W...","......b.B.....ww......w....W....","........Wb.w.......b...w........",".....b........b.......ww...W....","...........w....b.w......wB..w..","........w...b...b.....W.........","..W...B..b...w..............w...",".........w..b.....b.w.....B.W...","......b....w.....W.....b........","......bw..b...w...........ww....","....b.......w..bW...w.wb........","...........W.......w....b.w..B..",".....w......w.w.........bw.B....",".......b........w.W.b.........ww","....b.......w.b.w...W.b......w.."],["......w.b.w.....b..B...b........",".....w...w.w.b..b......b.B......",".....w..W.B.bw.......bbw......w.",".b...wB.W.......b.bw......w...w.",".b...w..........bBb.......ww....",".....w..w...b....b..w..b.b......","b...ww.w.......b.....bb.....w...","....wbb.....wb.....w..bw....w...","b....ww.w......bb.......bb......","....wb....b......b.b......w..wW."],[".........wb.b...b.w....wbb.....w","....b......w....bwb.......w...w.","....wb....w....w.b.....w...b....","..........b.b...........wWwbw.w.","b.......b.b.....w.w...wW..w.....","........w.....bb.....bww...ww...","........b.......w.bb....W.b.....","..b..ww.....b.....b.W......w..ww","b..B.wb.....ww.w.W........w.....","....b.b.w.............ww..Wb....","b.W.w...w..bw....b..............","bb..W...ww...w..........B..w...w","...b.bb........wb..W....w.......","....b..B......w.b.......w..wW...","b..b...w.w......b.......w...w..."],["W....wb.w...b..................w",".....Wb............w..b......ww.","....wb.....b...w..............w.",".....b.w...........b......w....W","............b........w.b....W...",".W.........w..b......w..w...B...","....w....w....B...b............w","......b.....w..b......w........W","B............b....w....W......w.","..b...w.................bW.w....","..............bw.b......w..wW...",".....w...b....b.w.w.........w...",".......W........b.........bb.w..","........b.......w......bW....w..","..W..............wb.....wBw.....","....w...w......w....bwb.........",".......wwbw.............B......w","...b..Ww..........b.......b.....","......w..w...b.wB.............w.","....ww......b...ww.......b......",".....Www...b.....b..............",".......w.w...b..b.......ww......","b...ww.w...w..........b.........","...bwb.w.........ww.............","....w.......w....bb.......w...W.","W.............b...b.......w.....","............W...wbb........w.w..",".......w..w...B..b...........w..","........b.........w..w..wb....w.",".b..w....w..b...W....w..........",".b...w...........b.W............",".....bw.....w...w...b....w......","b....ww.........b.......W.......","....w...bw...b.bW..............w","......w.......w........wBw.b....",".......w........w...b...b.w.....","....w.................bw.b..wW..",".b....b.w..........W...ww.......",".......w....w.w.......wb.......B","......bbb........w........Www..."],[".....w..w...b....w.b.....b..w...",".......Bwwbb..w...w.....wW......",".......w........b.w.bbw..ww.w...","....wwb.w.....w....b..B.....w..w","....b..b.w...w.w....bw...b....W.","......w.w.w.b....b.B....bb.....w","..b...w.w..w.......wb...b..W....","..W......w.b..w...wb....bb.w....","........b....b...w....Wb......w.","...Bw............w..b...W..b.w.w",".....Wwbw...b..b........bw......",".....w.w..w.wbb..b.........ww...","b....www....b....b.....w.w.....w","....b.Ww.w........w....bw.bw....","..........b......wb..w.b...ww..w","....bbw.........w...b......w..w.","....wbbW.b..ww......w.........w.","b....w.w..w.b...b..........w.w..",".......w..wb.W..........bb......","....b...B...b........w........W.","..b...w.b.....w.ww....wb......w.","...b.w...w....b..Bb.........W...","W....bw..w........b.w.....b..w..","b...www....w..b.wb.........w....","b....w....w........b.b.w....w...","...b.w...w.....b.w.....Bw......w","......b.......b....b...w.ww...W.","W.b...w......b.b...b.b.w........","......wbw...b....bW..b....w.....",".....b........w..b...b...bbW...."]];
  const lePos = f => { const b = Array.from({ length: 8 }, () => Array(8).fill(null)); let k = 0, id = 1; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) { const c = f[k++]; if (c !== ".") b[y][x] = { c: c.toLowerCase(), k: c < "a" ? 1 : 0, id: id++ } } return b };

  /* ---------- estado ---------- */
  const RIV = [["loja/ff-mascara.png", "Recruta", "Fácil"], ["loja/ff-mascara.png", "Capanga", "Médio"], ["loja/ff-mascara.png", "Chefão", "Difícil"]], BASE = [150, 400, 800], MOEDA = [6, 12, 20], MUNDOS = [["Ganhe em 2", "#2f9e5b", 15], ["Em 2, mais difícil", "#c9851a", 10], ["Ganhe em 3", "#a83254", 15]], CORES = [["w", "Brancas"], ["s", "Sorteio"], ["b", "Pretas"]], NC = { w: "brancas", b: "pretas" };
  const cfg = () => ({ modo: "bot", nv: 1, cor: "w", ...(lsGet("dm-cfg") || {}) }), poe = o => lsSet("dm-cfg", { ...cfg(), ...o });
  let G = null, ON = { R: null, err: "" }, vivo = false;
  const nova = (mode, o = {}) => { const b = o.b || initial(), t = o.turn || W; G = { mode, nv: 1, eu: W, b, turn: t, sel: null, last: null, over: null, quiet: 0, hist: [], mv: [], reps: { [chave(b, t)]: 1 }, dicas: 0, desf: 0, dica: null, ...o } };
  const humano = () => G.mode === "two" || G.turn === G.eu, igual = (a, b) => a.path + "" === b.path + "", acha = m => moves(G.b, G.turn).find(x => igual(x, m));
  function aplica(m) { G.hist.push({ b: G.b, turn: G.turn, quiet: G.quiet, last: G.last, reps: G.reps }); const p = G.b[m.path[0][1]][m.path[0][0]]; G.b = apply(G.b, m); G.last = m; G.mv.push({ path: m.path, caps: m.caps }); G.quiet = m.caps.length || !p.k ? 0 : G.quiet + 1; G.turn = opp(G.turn); const k = chave(G.b, G.turn); G.reps = { ...G.reps, [k]: (G.reps[k] || 0) + 1 }; return p }
  function joga(m, rede) {
    const cor = G.turn, p = aplica(m), e = m.path[m.path.length - 1], dama = !p.k && G.b[e[1]][e[0]].k; G.sel = null; G.dica = null; G.prop = null; G.anda = m;
    if (G.mode !== "two" && cor === G.eu) { if (m.caps.length) { AK.add("come", m.caps.length); AK.max("multi", m.caps.length) } if (dama) AK.add("dama") }
    AK.snd(dama ? "ouro" : m.caps.length ? "quebra" : "vira"); if (m.caps.length) AK.vib(15); if (G.mode === "online" && !rede && ON.R) ON.R.send("ev", { k: "mv", j: G.j, m: { path: m.path, caps: m.caps }, n: G.mv.length - 1 });
    const c = count(G.b), o = !moves(G.b, G.turn).length ? { w: cor, why: c[G.turn] ? "Sem jogadas" : "Sem peças" } : G.quiet >= 40 ? { w: null, why: "20 lances só com damas" } : G.reps[chave(G.b, G.turn)] >= 3 ? { w: null, why: "A mesma posição apareceu 3 vezes" } : null;
    if (o) return fim(o); guarda(); paint(); vezDoPC();
  }
  function vezDoPC() {
    if (G.mode !== "bot" || G.over || G.turn === G.eu) return; const v = G, n = G.mv.length, esp = 420 + (G.last ? G.last.caps.length * 190 : 0);
    setTimeout(() => { if (!vivo || G !== v || G.over || G.mv.length !== n) return; if (G.prop === "pc") { G.prop = null; const c = count(G.b), eu = c[G.eu] + 2 * c[G.eu + "k"], pc = c[opp(G.eu)] + 2 * c[opp(G.eu) + "k"]; if (eu > pc || eu === pc && G.mv.length > 40) return fim({ w: null, why: "Empate combinado" }); toast(`${RIV[G.nv][1]} não aceitou o empate.`) } const m = cpuMove(G.b, G.turn, G.nv, G.reps); if (m) joga(m) }, esp);
  }
  function fim(o, rede) {
    if (G.over) return; G.over = o; G.sel = null; const v = o.w === G.eu, bot = G.mode === "bot", n = Math.ceil(G.mv.length / 2), c = count(G.b); if (G.mode === "online" && ON.R && !rede) ON.R.send("ev", { k: "fim", j: G.j, o });
    if (G.mode === "two") { if (window.sePlay) sePlay("damas"); AK.snd("vitoria"); return paint() }
    AK.add("fim"); if (v) { AK.add("vit"); AK.max("sobra", o.why === "Desistência" ? 0 : c[G.eu]); if (!G.dicas && !G.desf) AK.add("limpa"); if (bot && G.nv >= 1) AK.add("vmed"); if (bot && G.nv === 2) AK.add("vdif") }
    const pts = !bot ? 0 : v ? BASE[G.nv] + c[G.eu] * 20 + Math.max(0, 50 - n) * 4 + (G.dicas || G.desf ? 0 : 100) : o.w == null ? Math.round(BASE[G.nv] / 3) : (12 - c[opp(G.eu)]) * 8, ja = !bot && lsGet("dm-pago") === G.j; if (!bot) lsSet("dm-pago", G.j);
    G.res = AK.end("damas", pts, { rank: bot, src: "damas", coins: !v || ja || G.mv.length < 4 ? 0 : bot ? MOEDA[G.nv] : 15 }); if (bot) MZ.limpa("damas"); else salaGuarda(); AK.snd(v ? "vitoria" : "bate"); paint();
  }
  const guarda = () => { if (G.mode === "bot") MZ.guarda("damas", { nv: G.nv, eu: G.eu, mv: G.mv, dicas: G.dicas, desf: G.desf }); else if (G.mode === "online") salaGuarda() }, refaz = L => { for (const m of L) { const x = acha(m); if (!x) return; aplica(x) } };
  function volta() { const g = MZ.salvo("damas"); if (!g) return paint(); AK.start("damas"); nova("bot", { nv: g.nv, eu: g.eu, dicas: g.dicas, desf: g.desf }); refaz(g.mv); paint(); vezDoPC() }
  function comeca() { const c = cfg(); MZ.limpa("damas"); AK.start("damas"); nova(c.modo === "two" ? "two" : "bot", { nv: c.nv, eu: c.modo === "two" ? W : c.cor === "s" ? (Math.random() < .5 ? W : B) : c.cor }); AK.snd("mundo"); paint(); vezDoPC() }
  function desfaz() { if (G.over || G.mode === "online" || !humano()) return; let q = G.mode === "bot" ? 2 : 1, h; if (G.hist.length < q) return; while (q--) { h = G.hist.pop(); G.mv.pop() } Object.assign(G, { b: h.b, turn: h.turn, quiet: h.quiet, last: h.last, reps: h.reps, sel: null, dica: null }); G.desf++; G.limpa = 1; guarda(); paint() }
  function dica() { if (G.over || !humano() || G.trava) return; if (G.mode === "prob") { G.dicas++; G.dica = { path: [ganha(G.b, G.eu, G.k)[0].path[0]] }; return paint() } if (G.dicas >= 3) return toast("As 3 dicas desta partida já foram usadas."); G.dicas++; G.dica = cpuMove(G.b, G.turn, 2, G.reps); guarda(); paint() }

  /* ---------- desafios ---------- */
  const diaN = () => Math.floor(Date.parse((typeof spDay === "function" ? spDay(0) : new Date().toISOString().slice(0, 10)) + "T12:00:00Z") / 864e5), fase = n => n <= 15 ? [DES[0][n - 1], 2] : n <= 25 ? [DES[1][n - 16], 2] : [DES[2][n - 26], 3];
  function problema([f, n], o) { nova("prob", { b: lePos(f), n, k: n, err: 0, t1: Date.now(), ...o }); G.limpa = 1; paint() }
  function lanceProb(m) {
    if (!ganha(G.b, G.eu, G.k).some(x => igual(x, m))) { G.err++; G.sel = null; G.msg = "Esse lance deixa escapar a vitória. Tente outro."; AK.snd("bate"); AK.vib(40); return paint() }
    aplica(m); G.k--; G.sel = null; G.dica = null; G.msg = ""; G.anda = m; G.trava = 1; AK.snd(m.caps.length ? "quebra" : "vira"); paint(); const v = G, esp = 500 + m.caps.length * 190;
    if (!moves(G.b, G.turn).length) return setTimeout(resolveu, esp, v);
    setTimeout(() => { if (!vivo || G !== v) return; const r = moves(G.b, G.turn).map(x => [x, ganha(apply(G.b, x), G.eu, G.k).length + Math.random() * .5]).sort((a, b) => a[1] - b[1])[0][0]; aplica(r); G.anda = r; G.trava = 0; G.msg = G.k > 1 ? "Boa! Continue." : "Boa! Agora termine."; AK.snd(r.caps.length ? "quebra" : "vira"); paint() }, esp);
  }
  function resolveu(v) {
    if (!vivo || G !== v) return; const seg = (Date.now() - G.t1) / 1000, e = G.dicas || G.err > 1 ? 1 : G.err ? 2 : 3; AK.add("prob");
    if (G.fase) { const g = AK.ganhou("damas", G.fase, e); G.over = { e, r: AK.end("damas", 0, { rank: false, src: "damas", coins: g > 0 ? 3 : 0 }) }; AK.snd("vitoria"); return paint() }
    const D = G.D; D.pts += Math.max(25, 100 - G.err * 25 - G.dicas * 40) + Math.max(0, Math.round(40 - seg)); D.i++; MZ.poeDia("damas", { D }); if (D.i < D.L.length) { AK.snd("ponto"); return desafio() }
    const r = AK.end("damas", D.pts, { rank: false }); MZ.poeDia("damas", { fim: 1, pts: D.pts, D: null }); G.over = { r, dia: 1 }; paint();
  }
  function desafio() {
    const d = MZ.dia("damas"); if (d.fim) { G = null; return paint() } if (!(AK.aberto() && AK.dia)) AK.start("damas"); let D = d.D; if (!D) { const r = MZ.sorte(diaN() * 6151), pega = (k, q, n) => { const L = DES[k].slice(); return Array.from({ length: q }, () => [L.splice(Math.floor(r() * L.length), 1)[0], n]) }; D = { i: 0, pts: 0, L: [...pega(3, 3, 2), ...pega(4, 2, 3)] }; MZ.poeDia("damas", { D }) }
    problema(D.L[D.i], { D });
  }

  /* ---------- online ---------- */
  const salaGuarda = () => { if (ON.R && G) MZ.poeSala("damas", ON.R.code, { j: G.j, cor: G.cor, mv: G.mv, over: G.over }) }, estado = () => ({ k: "est", j: G.j, cor: G.cor, mv: G.mv, over: G.over && { w: G.over.w, why: G.over.why } });
  function aceita(e, ini) { AK.start("damas"); nova("online", { j: e.j, cor: e.cor, eu: e.cor.w === user.id ? W : B }); refaz(e.mv); if (e.over) G.over = e.over; G.limpa = 1; salaGuarda(); if (ini) AK.snd("mundo"); paint() }
  function online(code) {
    sai(); const c = code || MG_CODE(), g = MZ.sala("damas"), velho = g && g.c === c && g.v && g.v.j ? g.v : null; let antes = 0;
    const R = mgRoom("damas", c, {
      max: 2,
      onPlayers: pl => { if (ON.R !== R) return; const o = pl.find(p => p.id !== user.id); if (o) { ON.nome = o.n; ON.av = o.a } if (pl.length > 1 && antes < 2 && G && G.j) R.send("ev", estado()); antes = pl.length; paint() },
      onEv: e => {
        if (ON.R !== R) return;
        if (e.k === "est") { if (!e.cor || e.cor.w !== user.id && e.cor.b !== user.id) return; if (e.ini && R.host && Date.now() - (ON.ini || 0) < 1500) return R.send("ev", { ...estado(), ini: 1 }); if (!G || G.j !== e.j && (e.ini || !R.host) || G.j === e.j && e.mv.length > G.mv.length) aceita(e, e.ini); else if (G.j === e.j && e.over && !G.over) fim(e.over, true); else if (G.j === e.j && e.mv.length < G.mv.length) R.send("ev", estado()) }
        else if (!G || e.j !== G.j) return;
        else if (e.k === "mv") { if (G.over) return; if (e.n !== G.mv.length) return e.n > G.mv.length && R.send("ev", estado()); const m = acha(e.m); if (m && G.turn !== G.eu) joga(m, true) }
        else if (e.k === "fim") fim(e.o, true);
        else if (e.k === "emp") { G.prop = "ele"; AK.snd("ponto"); paint() } else if (e.k === "naoemp") { G.prop = null; toast(`${ON.nome || "Seu amigo"} não aceitou o empate.`); paint() }
      },
      onError: () => { if (ON.R !== R) return; ON = { R: null, err: "Não consegui entrar na sala. Confira o código ou tente de novo." }; G = null; paint() },
      onFull: () => { R.leave(); if (ON.R !== R) return; ON = { R: null, err: "Essa sala já tem 2 jogadores." }; G = null; paint() },
    });
    ON = { R, err: "" }; if (velho) aceita(velho); else { G = null; MZ.poeSala("damas", c, null) } paint();
  }
  function comecaOn(rev) { const R = ON.R, o = R && R.players.find(p => p.id !== user.id); if (!o) return; const c = cfg(), eu = rev ? opp(G.eu) : c.cor === "s" ? (Math.random() < .5 ? W : B) : c.cor, e = { k: "est", ini: 1, j: Math.random().toString(36).slice(2, 9), cor: { [eu]: user.id, [opp(eu)]: o.id }, mv: [], over: null }; ON.ini = Date.now(); R.send("ev", e); aceita(e, 1) }

  /* ---------- desenho ---------- */
  const IMG = { w: ["loja/a-classico.webp", "loja/a-rei.webp"], b: ["loja/ff-mascara.png", "loja/ff-mascara.png"] };
  function jogador(c, q) {
    const eu = G.mode !== "two" && c === G.eu, bot = G.mode === "bot" && !eu, av = G.mode === "two" || G.mode === "prob" && !eu ? `<img src="${IMG[c][0]}" alt="">` : bot ? `<img src="${RIV[G.nv][0]}" alt="">` : avatar(eu ? profile && profile.avatar : ON.av), nm = G.mode === "two" ? (c === W ? "Time do Enzola" : "Time das Máscaras") : eu ? "Você" : bot ? RIV[G.nv][1] : G.mode === "prob" ? "Máscaras" : ON.nome || "Amigo";
    return `<div class="xz-j${!G.over && G.turn === c ? " vez" : ""}"><span class="tk-av av${c === B || bot ? " mk" : ""}">${av}</span><div><b>${esc(nm)}</b><small>${NC[c]}${bot && !G.over && G.turn === c ? ", pensando…" : ""}</small></div><span class="dz-ct"><i class="${c}"></i><b>${q[c]}</b></span></div>`;
  }
  function marcas(P) {   // casas, destinos e o caminho das capturas
    const L = G.last, ms = !G.over && humano() && !G.trava ? moves(G.b, G.turn) : [], de = new Set(ms.map(m => m.path[0] + "")), meus = G.sel ? ms.filter(m => m.path[0] + "" === G.sel) : [], obr = ms.length && ms[0].caps.length, rota = meus.length ? meus : obr && ms.length <= 3 ? ms : [], at = ([x, y]) => { const [a, b] = P(x, y); return `style="--x:${a};--y:${b}"` }; let h = "";
    if (L) for (const c of [L.path[0], L.path[L.path.length - 1]]) h += `<i class="dm-mk last" ${at(c)}></i>`; if (G.dica) for (const c of [G.dica.path[0], G.dica.path[G.dica.path.length - 1]]) h += `<i class="dm-mk dz-di" ${at(c)}></i>`;
    if (obr) { h += `<svg class="dz-ro" viewBox="0 0 80 80" aria-hidden="true">${rota.map(m => `<polyline points="${m.path.map(c => { const [a, b] = P(...c); return `${a * 10 + 5},${b * 10 + 5}` }).join(" ")}"/>`).join("")}</svg>`; for (const k of new Set(rota.flatMap(m => m.caps.map(String)))) h += `<i class="dm-mk dz-al" ${at(k.split(",").map(Number))}></i>` }
    for (const k of de) h += `<button class="dm-mk can${G.sel === k ? " sel" : ""}${obr ? " obr" : ""}" data-dm-sel="${k}" ${at(k.split(",").map(Number))} aria-label="Peça em ${casa(k)}${obr ? ", captura obrigatória" : ""}"></button>`;
    const ds = new Map(meus.map(m => [m.path[m.path.length - 1] + "", m])); for (const [k, m] of ds) h += `<button class="dm-mk dst${m.caps.length ? " cap" : ""}" data-dm-go="${k}" ${at(k.split(",").map(Number))} aria-label="Mover para ${casa(k)}${m.caps.length ? `, captura ${m.caps.length}` : ""}">${m.caps.length ? `<b>${m.caps.length}</b>` : ""}</button>`;
    return [h, obr];
  }
  const casa = k => { const [x, y] = k.split(",").map(Number); return "ABCDEFGH"[x] + (8 - y) };
  function paint() {
    const root = $("#dm-root"); if (!root) return; if (!G) return ON.R ? sala(root) : menu(root);
    const on = G.mode === "online", prob = G.mode === "prob", vira = G.mode !== "two" && G.eu === B, P = (x, y) => vira ? [7 - x, 7 - y] : [x, y], baixo = G.mode === "two" ? W : G.eu, q = count(G.b), o = G.over, so = on && ON.R && ON.R.players.length < 2, [mk, obr] = marcas(P);
    if (!$("#dm-board") || root.firstElementChild.dataset.v !== String(vira)) root.innerHTML = `<div class="ar-game xz dz" data-v="${vira}"><div id="dz-h"></div><div class="xz-g"><div class="xz-m"><div id="dz-c"></div><div class="ar-stage xz-pal"><div class="dm-board" id="dm-board" role="grid" aria-label="Tabuleiro de damas">${Array.from({ length: 64 }, (_, i) => `<i class="dm-sq ${(i % 8 + (i >> 3)) % 2 ? "d" : "l"}" style="--x:${i % 8};--y:${i >> 3}"></i>`).join("")}<div id="dm-marks"></div><div id="dm-pcs"></div></div><div id="dz-o"></div></div><div id="dz-b"></div></div><div class="xz-l" id="dz-l"></div></div></div>`;
    $("#dz-h").innerHTML = on ? mgRoomBar(ON.R, "Damas", 'data-dm="sair"') : mgHud(prob ? (G.D ? `Desafio do dia: ${Math.min(G.D.i + (o ? 0 : 1), 5)} de 5` : `Desafio ${G.fase}`) : "Damas do Enzola", [], `<button class="btn ghost sm" data-dm="menu">Sair</button>`);
    $("#dz-c").innerHTML = jogador(opp(baixo), q); $("#dz-b").innerHTML = jogador(baixo, q); $("#dm-marks").innerHTML = mk;
    const box = $("#dm-pcs"), vi = new Set(), an = G.anda; G.anda = null; if (G.limpa) { box.innerHTML = ""; G.limpa = 0 }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const p = G.b[y][x]; if (!p) continue; vi.add(String(p.id)); const [vx, vy] = P(x, y); let el = box.querySelector(`[data-p="${p.id}"]`); if (!el) { el = document.createElement("span"); el.dataset.p = p.id; box.appendChild(el) }
      el.className = `dm-pc ${p.c}${p.k ? " k" : ""}`; el.style.setProperty("--x", vx); el.style.setProperty("--y", vy); const src = IMG[p.c][p.k] + p.k; if (el.dataset.src !== src) { el.innerHTML = `<img src="${IMG[p.c][p.k]}" alt="" draggable="false">${p.k ? `<em>DAMA</em>` : ""}`; el.dataset.src = src }
      if (an && an.path[an.path.length - 1] + "" === x + "," + y && el.animate && !mgReduce()) el.animate(an.path.map(c => { const [a, b] = P(...c); return { left: a * 12.5 + "%", top: b * 12.5 + "%" } }), { duration: 190 * (an.path.length - 1) + 60, easing: "ease-in-out" });
    }
    for (const el of [...box.children]) if (!vi.has(el.dataset.p)) { el.classList.add("gone"); setTimeout(() => el.remove(), 420 + (an ? an.caps.length * 150 : 0)) }
    const tit = o && !prob ? (G.mode === "two" ? (o.w ? (o.w === W ? "Time do Enzola venceu!" : "Time das Máscaras venceu!") : "Empate") : o.w === G.eu ? "Você venceu!" : o.w ? "Não foi dessa vez" : "Empate") : "";
    const ms = prob ? G.msg || (G.trava ? "" : `Brancas jogam e ganham em ${G.k === 1 ? "1 lance" : G.k + " lances"}`) : so ? `${esc(ON.nome || "Seu amigo")} caiu. A partida fica guardada.` : humano() ? `${G.mode === "two" ? `Vez das ${NC[G.turn]}` : "Sua vez"}${obr ? ": captura obrigatória" : ""}` : `Vez: ${esc(on ? ON.nome || "Amigo" : RIV[G.nv][1])}`;
    const acts = o ? `<button class="btn ghost" data-dm="ver">${G.ver ? "Ver resultado" : "Ver o tabuleiro"}</button>` : G.prop === "ele" ? `<span>${esc(ON.nome || "Seu amigo")} propôs empate.</span><button class="btn" data-dm="sim">Aceitar</button><button class="btn ghost" data-dm="nao">Recusar</button>` : `${on ? "" : `<button class="btn ghost" data-dm="dica">Dica${prob || G.mode === "two" ? "" : ` (${3 - G.dicas})`}</button>`}${on || prob ? "" : `<button class="btn ghost" data-dm="undo"${G.hist.length < (G.mode === "bot" ? 2 : 1) ? " disabled" : ""}>Desfazer</button>`}${prob || G.mode === "two" ? "" : `<button class="btn ghost" data-dm="emp"${G.prop || G.mv.length < 10 ? " disabled" : ""}>${G.prop ? "Empate proposto" : "Propor empate"}</button>`}${prob ? "" : `<button class="btn ghost" data-dm="des">${G.conf ? "Confirmar desistência" : "Desistir"}</button>`}`;
    $("#dz-l").innerHTML = `<p class="xz-ms${!o && humano() && !G.trava ? " on" : ""}" aria-live="polite">${o ? (prob ? "" : `${esc(o.why)}.`) : ms}</p><div class="xz-ac">${acts}</div>${on ? "" : AK.strip("damas")}`;
    const quadro = !o || G.ver ? "" : o.dia ? AK.over(o.r, { t: "Desafio concluído", again: `data-ak="sairdia"` }) : prob ? AK.overFase(o.r, { e: o.e, t: `Desafio ${G.fase} resolvido!`, sub: o.e < 3 ? "3 estrelas: acertar de primeira, sem dica." : "De primeira!", prox: G.fase < 40 ? `data-dm="fase:${G.fase + 1}"` : "", again: `data-dm="fase:${G.fase}"`, mapa: `data-dm="menu"` })
      : G.mode === "two" || !G.res ? `<div class="ak-over"><h3>${tit}</h3><p>${esc(o.why)}</p><div class="cg-menu-a">${on ? `<button class="btn" data-dm="rev">Revanche</button>` : `<button class="btn" data-dm="jogar">Jogar de novo</button>`}<button class="btn ghost" data-dm="menu">Menu</button></div></div>`
        : AK.over(G.res, { t: tit, sub: `${o.why.toLowerCase()}, ${Math.ceil(G.mv.length / 2)} lances`, again: on ? `data-dm="rev"` : `data-dm="jogar"` });
    const v = G, oz = $("#dz-o"), bota = () => { oz.innerHTML = quadro ? `<div class="xz-ov">${quadro}</div>` : "" }; an && quadro && an.caps.length ? setTimeout(() => { if (G === v && $("#dz-o") === oz) bota() }, 200 + an.caps.length * 190) : bota();
  }
  function menu(root) {
    if (AK.dia) { const d = MZ.dia("damas"); if (d.fim) { root.innerHTML = MZ.diaFeito("damas", "Damas do Enzola", d.pts); return } return desafio() }
    const c = cfg(), g = MZ.salvo("damas"), sl = MZ.sala("damas");
    root.innerHTML = `<div class="dz-me">${MZ.menu({ id: "damas", tit: "Damas do Enzola", err: ON.err, cont: g && c.modo === "bot" && g.mv.length ? [`Contra ${RIV[g.nv][1]}, ${Math.ceil(g.mv.length / 2)} lances`, 'data-dm="volta"'] : null, sala: sl && [sl.c, 'data-dm="sala"'], amigos: "Cada um no seu aparelho. Quem cria a sala escolhe a cor.",
      corpo: `${MZ.opcoes("Modo", "data-dm-m", [["bot", "Computador"], ["two", "Dois aqui"], ["prob", "Desafios"]], c.modo)}${c.modo === "bot" ? MZ.rivais("data-dm-nv", RIV, c.nv) + MZ.opcoes("Suas peças", "data-dm-cor", CORES, c.cor) : ""}${c.modo === "prob" ? `<p class="msa-nt">Você joga de brancas e precisa ganhar na conta certa de lances.</p>${AK.mapa("damas", MUNDOS, "data-dm", () => "")}` : `<button class="btn msa-go" data-dm="jogar">Jogar</button>`}` })}</div>`;
  }
  function sala(root) { const R = ON.R, P = R.players; root.innerHTML = `<div class="ar-game msa">${mgRoomBar(R, "Damas", 'data-dm="sair"')}<section class="msa-c msa-sl"><h3>Sala ${esc(R.code)}</h3><div class="mg-pl">${P.map(p => `<span class="mg-p${p.id === user.id ? " me" : ""}"><span class="av xs">${avatar(p.a)}</span>${esc(p.n)}</span>`).join("")}</div>${R.host ? `${MZ.opcoes("Suas peças", "data-dm-cor", CORES, cfg().cor)}<button class="btn msa-go" data-dm="on"${P.length < 2 ? " disabled" : ""}>${P.length < 2 ? "Esperando um amigo entrar" : "Começar"}</button>` : `<p>${P.length ? "Quem criou a sala escolhe a cor e começa." : "Entrando na sala…"}</p>`}</section></div>` }
  const sai = () => { if (ON.R) ON.R.leave(); ON = { R: null, err: "" }; G = null };
  function mount(el) {
    sai(); el.innerHTML = `<div id="dm-root"></div>`; vivo = true; AK.carrega();
    if (window.mgPending && window.mgPending.game === "damas") { const c = window.mgPending.code; window.mgPending = null; online(c); return } paint();
  }
  document.addEventListener("click", e => {
    if (!$("#dm-root")) return; let b;
    if ((b = e.target.closest("[data-dm-sel]"))) { G.sel = G.sel === b.dataset.dmSel ? null : b.dataset.dmSel; return paint() }
    if ((b = e.target.closest("[data-dm-go]"))) { const m = moves(G.b, G.turn).find(m => m.path[0] + "" === G.sel && m.path[m.path.length - 1] + "" === b.dataset.dmGo); if (m) G.mode === "prob" ? lanceProb(m) : joga(m); return }
    for (const [at, k, f] of [["dm-m", "modo", x => x], ["dm-nv", "nv", Number], ["dm-cor", "cor", x => x]]) if ((b = e.target.closest(`[data-${at}]`))) { poe({ [k]: f(b.getAttribute("data-" + at)) }); return paint() }
    if (e.target.closest("[data-mg-create='damas']")) return online();
    if (!(b = e.target.closest("[data-dm]"))) return; const [a, v] = b.dataset.dm.split(":");
    if (a === "jogar") comeca(); else if (a === "volta") volta(); else if (a === "sala") online(MZ.sala("damas").c); else if (a === "on") comecaOn(); else if (a === "rev") comecaOn(true);
    else if (a === "fase") { AK.start("damas"); problema(fase(+v), { fase: +v }) } else if (a === "dica") dica(); else if (a === "undo") desfaz(); else if (a === "ver") { G.ver = !G.ver; paint() }
    else if (a === "emp") { if (G.over) return; if (G.mode === "online") { G.prop = "eu"; ON.R.send("ev", { k: "emp", j: G.j }) } else { G.prop = "pc"; toast("Empate proposto. A resposta vem no próximo lance.") } paint() }
    else if (a === "sim") { G.prop = null; fim({ w: null, why: "Empate combinado" }) } else if (a === "nao") { G.prop = null; ON.R.send("ev", { k: "naoemp", j: G.j }); paint() }
    else if (a === "des") { if (G.conf) fim({ w: opp(G.mode === "two" ? G.turn : G.eu), why: "Desistência" }); else { const g = G; G.conf = 1; paint(); setTimeout(() => { if (G === g && !G.over) { G.conf = 0; paint() } }, 4000) } }
    else if (a === "menu" || a === "sair") { if (ON.R && (!G || G.over)) MZ.poeSala("damas", null); sai(); AK.sair(); paint() }
  });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='damas']"); if (!f) return; e.preventDefault(); const c = MZ.codigo(f); if (!c) { ON.err = "O código tem 5 letras ou números."; paint(); return } online(c) });
  AR_EXT.damas = { mount, stop() { vivo = false; sai(); AK.sair() }, get dbg() { return { G, ON } } };
  window.dmRules = { initial, moves, apply, W, B, cpuMove, ganha, lePos, DES, chave };   // usado nos testes automáticos
})();
