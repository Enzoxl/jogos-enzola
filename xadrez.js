/* Jogos Enzola — Xadrez dos Personagens (aba "Outros jogos")
   Xadrez completo (roque, en passant, promoção, xeque-mate, afogamento, repetição, 50 lances) contra o computador (3 níveis) ou em 2 jogadores no mesmo aparelho.
   As peças são personagens da loja: o Enzola é o rei do time branco e o Leão é o rei do time preto (sem as skins do Enzola). */
const XD_SET = {
  w: { K: ["Enzola", "jogos/enzola.webp"], Q: ["Cavalo chique", "pecas/cavalo.webp"], R: ["Hulk Padre", "pecas/padre.webp"], B: ["Galo de casaco", "pecas/galo.webp"], N: ["Canguru Roger", "convite/c4.jpg"], P: ["Gatinho", "pecas/gato.webp"] },
  b: { K: ["Leão", "pecas/leao.webp"], Q: ["CJ", "pecas/cj.webp"], R: ["Lata roxa", "pecas/lata.webp"], B: ["Pica-pau", "pecas/picapau.webp"], N: ["Veadinho", "convite/c15.jpg"], P: ["Hamster", "pecas/hamster.webp"] },
};
const XD_SYM = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" }, XD_PN = { K: "Rei", Q: "Rainha", R: "Torre", B: "Bispo", N: "Cavalo", P: "Peão" };
const XD_VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
const XD_LV = { facil: ["Fácil", 1], medio: ["Médio", 2], dificil: ["Difícil", 3], mestre: ["Mestre", 4] };

/* ---------- motor ---------- */
const xdStart = () => {
  const b = Array(64).fill(null), back = ["R", "N", "B", "Q", "K", "B", "N", "R"];
  for (let c = 0; c < 8; c++) { b[c] = "b" + back[c]; b[8 + c] = "bP"; b[48 + c] = "wP"; b[56 + c] = "w" + back[c] }
  return { b, turn: "w", cr: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, hm: 0 };
};
const XD_N = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], XD_K = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const XD_D = { B: [[-1, -1], [-1, 1], [1, -1], [1, 1]], R: [[-1, 0], [1, 0], [0, -1], [0, 1]] }; XD_D.Q = XD_D.B.concat(XD_D.R);
function xdAttacked(b, i, by) {
  const r = i >> 3, c = i & 7, f = by === "w" ? 1 : -1;   // peão branco ataca "para cima" (r-1): quem ataca (r,c) está em r+1
  for (const dc of [-1, 1]) { const rr = r + f, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by + "P") return true }
  for (const [dr, dc] of XD_N) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by + "N") return true }
  for (const [dr, dc] of XD_K) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by + "K") return true }
  for (const k of ["B", "R"]) for (const [dr, dc] of XD_D[k]) {
    let rr = r + dr, cc = c + dc;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr * 8 + cc]; if (p) { if (p[0] === by && (p[1] === k || p[1] === "Q")) return true; break } rr += dr; cc += dc }
  }
  return false;
}
const xdKing = (b, col) => b.indexOf(col + "K");
function xdPseudo(s) {
  const { b, turn: t, cr, ep } = s, o = t === "w" ? "b" : "w", out = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p || p[0] !== t) continue; const r = i >> 3, c = i & 7, k = p[1];
    if (k === "P") {
      const f = t === "w" ? -1 : 1, st = t === "w" ? 6 : 1, last = t === "w" ? 0 : 7, r1 = r + f;
      const push = (to, fl) => { if ((to >> 3) === last) for (const pr of ["Q", "R", "B", "N"]) out.push([i, to, fl || 0, pr]); else out.push([i, to, fl || 0]) };
      if (r1 >= 0 && r1 < 8 && !b[r1 * 8 + c]) { push(r1 * 8 + c); if (r === st && !b[(r + 2 * f) * 8 + c]) out.push([i, (r + 2 * f) * 8 + c, "dbl"]) }
      for (const dc of [-1, 1]) { const cc = c + dc; if (cc < 0 || cc > 7 || r1 < 0 || r1 > 7) continue; const to = r1 * 8 + cc; if (b[to] && b[to][0] === o) push(to); else if (to === ep) out.push([i, to, "ep"]) }
    } else if (k === "N" || k === "K") {
      for (const [dr, dc] of (k === "N" ? XD_N : XD_K)) { const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue; const q = b[rr * 8 + cc]; if (!q || q[0] === o) out.push([i, rr * 8 + cc, 0]) }
      if (k === "K") {
        const home = t === "w" ? 60 : 4;
        if (i === home && !xdAttacked(b, i, o)) {
          if (cr[t === "w" ? "K" : "k"] && !b[home + 1] && !b[home + 2] && b[home + 3] === t + "R" && !xdAttacked(b, home + 1, o) && !xdAttacked(b, home + 2, o)) out.push([i, home + 2, "ck"]);
          if (cr[t === "w" ? "Q" : "q"] && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === t + "R" && !xdAttacked(b, home - 1, o) && !xdAttacked(b, home - 2, o)) out.push([i, home - 2, "cq"]);
        }
      }
    } else {
      for (const [dr, dc] of XD_D[k]) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const q = b[rr * 8 + cc]; if (!q) out.push([i, rr * 8 + cc, 0]); else { if (q[0] === o) out.push([i, rr * 8 + cc, 0]); break } rr += dr; cc += dc } }
    }
  }
  return out;
}
function xdMake(s, m) {
  const b = s.b.slice(), [from, to, fl, pr] = m, p = b[from], t = s.turn, cr = { ...s.cr }; let ep = -1, hm = s.hm + 1;
  const cap = b[to]; if (cap || p[1] === "P") hm = 0;
  b[to] = p; b[from] = null;
  if (fl === "ep") b[to + (t === "w" ? 8 : -8)] = null;
  if (fl === "ck") { b[to - 1] = b[to + 1]; b[to + 1] = null } if (fl === "cq") { b[to + 1] = b[to - 2]; b[to - 2] = null }
  if (fl === "dbl") ep = (from + to) / 2;
  if (pr) b[to] = t + pr;
  if (p[1] === "K") { if (t === "w") cr.K = cr.Q = 0; else cr.k = cr.q = 0 }
  for (const [sq, key] of [[56, "Q"], [63, "K"], [0, "q"], [7, "k"]]) if (from === sq || to === sq) cr[key] = 0;
  return { b, turn: t === "w" ? "b" : "w", cr, ep, hm };
}
function xdLegal(s) {
  const me = s.turn, o = me === "w" ? "b" : "w"; const out = [];
  for (const m of xdPseudo(s)) { const n = xdMake(s, m); if (!xdAttacked(n.b, xdKing(n.b, me), o)) out.push(m) }
  return out;
}
const xdInCheck = s => xdAttacked(s.b, xdKing(s.b, s.turn), s.turn === "w" ? "b" : "w");
const xdKey = s => s.b.map(x => x || "-").join("") + s.turn + (s.cr.K ? "K" : "") + (s.cr.Q ? "Q" : "") + (s.cr.k ? "k" : "") + (s.cr.q ? "q" : "") + (s.ep >= 0 && xdPseudo(s).some(m => m[2] === "ep") ? s.ep : "");
function xdInsuff(b) {
  const l = b.filter(x => x && x[1] !== "K"); if (!l.length) return true;
  if (l.length === 1 && (l[0][1] === "N" || l[0][1] === "B")) return true; return false;
}
function xdEval(s) {   // do ponto de vista de quem joga
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const p = s.b[i]; if (!p) continue; const r = i >> 3, c = i & 7, k = p[1], sgn = p[0] === s.turn ? 1 : -1;
    let x = XD_VAL[k]; const cen = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)) * .7;
    if (k === "N" || k === "B") x += cen * 10; else if (k === "P") { const adv = p[0] === "w" ? 6 - r : r - 1; x += adv * 6 + (c > 1 && c < 6 ? cen * 3 : 0) } else if (k === "Q") x += cen * 2; else if (k === "K") x += (r === (p[0] === "w" ? 7 : 0) ? 8 : -cen * 4);
    v += sgn * x;
  }
  return v;
}
const xdOrder = (s, ms) => ms.map(m => [m, (s.b[m[1]] ? 10 * XD_VAL[s.b[m[1]][1]] - XD_VAL[s.b[m[0]][1]] / 10 : 0) + (m[3] === "Q" ? 800 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
function xdSearch(s, d, a, b, ply) {
  const ms = xdLegal(s);
  if (!ms.length) return xdInCheck(s) ? -100000 + ply : 0;
  if (d === 0) return xdEval(s);
  let best = -Infinity;
  for (const m of xdOrder(s, ms)) { const v = -xdSearch(xdMake(s, m), d - 1, -b, -a, ply + 1); if (v > best) best = v; if (v > a) a = v; if (a >= b) break }
  return best;
}
function xdBest(s, depth) {
  const ms = xdOrder(s, xdLegal(s)); if (!ms.length) return null;
  let best = null, bv = -Infinity;
  for (const m of ms) {
    let v = -xdSearch(xdMake(s, m), depth - 1, -Infinity, Infinity, 1);
    if (depth === 1) v += Math.random() * 140;   // nível fácil: joga meio no escuro
    else v += Math.random() * 6;
    if (v > bv) { bv = v; best = m }
  }
  return best;
}

/* ---------- partida ---------- */
let xd = { view: "menu", mode: "bot", lv: "medio", s: null, hist: [], sel: -1, tos: [], last: null, over: "", think: false, promo: null, reps: {} };
function xdNew() {
  const s = xdStart(); xd = { ...xd, view: "game", s, hist: [], moves: [], sel: -1, tos: [], last: null, over: "", think: false, promo: null, reps: { [xdKey(s)]: 1 }, cap: { w: [], b: [] } };
  xdRender();
}
/* ---------- online (sala com código): quem cria joga de brancas; os lances são conferidos pelas regras dos dois lados ---------- */
const XO = { R: null, err: "" };
function xdOnline(code) {
  if (XO.R) XO.R.leave(); XO.err = "";
  const R = XO.R = mgRoom("chess", code || MG_CODE(), {
    max: 2,
    onPlayers: (pl, becameHost) => { if (R.host && pl.length >= 2 && (xd.mode !== "online" || xd.view !== "game")) xdOnStart("w"); else xdRender() },
    onEv: p => {
      if (p.k === "start") { xd.mode = "online"; xd.color = p.hostColor === "w" ? "b" : "w"; xdNew() }
      else if (p.k === "mv" && xd.mode === "online" && xd.view === "game") { if (p.n !== xd.hist.length) { XO.R.send("ev", { k: "sync?" }); return } const m = xdLegal(xd.s).find(x => x[0] === p.m[0] && x[1] === p.m[1] && (x[3] || "") === (p.m[3] || "")); if (m) xdApply(m, true) }
      else if (p.k === "sync?" && R.host) R.send("ev", { k: "sync", hist: xd.hist.length, moves: xd.moves || [] })
      else if (p.k === "sync" && !R.host) { const mvs = p.moves || []; xdNew(); for (const mm of mvs) { const m = xdLegal(xd.s).find(x => x[0] === mm[0] && x[1] === mm[1] && (x[3] || "") === (mm[3] || "")); if (m) xdApply(m, true) } }
      else if (p.k === "resign") { if (xd.over || xd.view !== "game") return; xd.over = `${p.c === "w" ? "Brancas" : "Pretas"} desistiram. Você venceu!`; if (window.sePlay) sePlay("chess"); if (xd.hist.length >= 4) mgEarn("chess", 20, "chess:" + R.code + ":" + xd.hist.length); xdRender() }
    },
    onError: () => { XO.R = null; XO.err = "Não consegui entrar na sala. Confira o código ou tente de novo."; xd.view = "menu"; xdRender() },
    onFull: () => { R.leave(); XO.R = null; XO.err = "Essa sala já tem 2 jogadores."; xd.view = "menu"; xdRender() },
  });
  xd.mode = "online"; xd.view = "wait"; xdRender();
}
function xdOnStart(hostColor) { xd.mode = "online"; xd.color = hostColor; XO.R.send("ev", { k: "start", hostColor }); xdNew() }
function xdApply(m, fromNet) {
  const s = xd.s, cap = s.b[m[1]] || (m[2] === "ep" ? (s.turn === "w" ? "bP" : "wP") : null);
  xd.hist.push({ s, last: xd.last, cap: { w: xd.cap.w.slice(), b: xd.cap.b.slice() }, reps: { ...xd.reps }, over: xd.over });
  if (cap) xd.cap[cap[0]].push(cap[1]);
  const n = xdMake(s, m); xd.s = n; xd.last = [m[0], m[1]]; xd.sel = -1; xd.tos = []; xd.promo = null;
  xd.moves = [...(xd.moves || []), [m[0], m[1], m[2] || "", m[3] || ""]];
  if (xd.mode === "online" && !fromNet && XO.R) XO.R.send("ev", { k: "mv", m: [m[0], m[1], m[2] || "", m[3] || ""], n: xd.hist.length - 1 });
  const k = xdKey(n); xd.reps[k] = (xd.reps[k] || 0) + 1;
  const ms = xdLegal(n), chk = xdInCheck(n);
  if (!ms.length) xd.over = chk ? `Xeque-mate! ${n.turn === "w" ? "Time preto" : "Time branco"} venceu.` : "Empate por afogamento (rei sem jogadas).";
  else if (xd.reps[k] >= 3) xd.over = "Empate por repetição de posição.";
  else if (n.hm >= 100) xd.over = "Empate pela regra dos 50 lances.";
  else if (xdInsuff(n.b)) xd.over = "Empate: material insuficiente.";
  if (xd.over && window.sePlay) sePlay("chess");
  if (xd.over && xd.mode === "online" && /vence/.test(xd.over) && xd.s.turn !== xd.color) mgEarn("chess", 20, "chess:" + (XO.R ? XO.R.code : "") + ":" + xd.hist.length);
  if (xd.over && xd.mode === "bot" && /branco venceu/.test(xd.over)) mgEarn("chess", { facil: 6, medio: 12, dificil: 18, mestre: 25 }[xd.lv] || 10, "chessbot:" + Date.now());
  xdRender();
  if (!xd.over && xd.mode === "bot" && n.turn === "b") {
    xd.think = true; xdRender();
    setTimeout(() => { if (xd.view !== "game") return; const bm = xdBest(xd.s, XD_LV[xd.lv][1]); xd.think = false; if (bm && xd.s.turn === "b" && !xd.over) xdApply(bm); else xdRender() }, 60);
  }
}
function xdClick(i) {
  if (xd.over || xd.think || xd.promo) return;
  if (xd.mode === "bot" && xd.s.turn !== "w") return;
  if (xd.mode === "online" && xd.s.turn !== xd.color) return;
  const s = xd.s, p = s.b[i];
  if (xd.sel >= 0) {
    const mv = xd.tos.filter(m => m[1] === i);
    if (mv.length) { if (mv.length > 1) { xd.promo = mv; xdRender(); return } xdApply(mv[0]); return }
  }
  if (p && p[0] === s.turn) { xd.sel = i; xd.tos = xdLegal(s).filter(m => m[0] === i) } else { xd.sel = -1; xd.tos = [] }
  xdRender();
}
function xdUndo() {
  if (xd.think || !xd.hist.length || xd.mode === "online") return;
  let h = xd.hist.pop(); if (xd.mode === "bot" && xd.hist.length && h.s.turn === "b") h = xd.hist.pop();
  xd.s = h.s; xd.last = h.last; xd.cap = h.cap; xd.reps = h.reps; xd.over = ""; xd.sel = -1; xd.tos = []; xd.promo = null; xdRender();
}
const xdCut = s => /^pecas\/|^hipopotamo/.test(s);
const xdPiece = p => `<span class="xd-p ${p[0]}${xdCut(XD_SET[p[0]][p[1]][1]) ? " cut" : ""}" title="${XD_SET[p[0]][p[1]][0]} (${XD_PN[p[1]]})"><img src="${XD_SET[p[0]][p[1]][1]}" alt="${XD_SET[p[0]][p[1]][0]}" draggable="false"><i>${XD_SYM[p[1]]}</i></span>`;
function xdHTML() {
  if (xd.view === "menu") return `<div class="cg-menu"><div class="ar-hud"><button class="btn ghost sm" data-ar="back">← Minigames</button><b class="cg-ttl">Xadrez dos Personagens</b></div>
    <p class="muted ar-tip">Xadrez de verdade com os personagens da loja: o <b>Enzola</b> é o rei do seu time. Você joga de brancas.</p>
    <div class="cg-diff" role="group" aria-label="Modo">${Object.keys(XD_LV).map(l => `<button class="chip" aria-pressed="${xd.mode === "bot" && xd.lv === l}" data-xd="bot:${l}">🤖 ${XD_LV[l][0]}</button>`).join("")}<button class="chip" aria-pressed="${xd.mode === "two"}" data-xd="two">👥 2 jogadores</button></div>
    <div class="cg-menu-a"><button class="btn" data-xd="start">▶ Jogar</button><button class="btn ghost" data-ar-how="chess">❓ Como jogar</button></div>
    ${typeof mgLobbyHTML === "function" ? mgLobbyHTML({ game: "chess", title: "🌐 Online com um amigo", text: "Crie uma sala e mande o código (ou convide pelo chat). Quem cria joga de brancas.", err: XO.err }) : ""}</div>`;
  if (xd.view === "wait") return `<div class="ar-game xd">${mgRoomBar(XO.R, "Xadrez", 'data-xd="menu"')}<div class="panel dg-box"><h3>Sala ${esc(XO.R.code)}</h3>${mgPlayersHTML(XO.R)}<p class="muted">Esperando o amigo entrar… a partida começa sozinha.</p></div></div>`;
  const s = xd.s, chk = !xd.over && xdInCheck(s), kp = chk ? xdKing(s.b, s.turn) : -1, tosSet = new Set(xd.tos.map(m => m[1]));
  let sq = ""; const flip = xd.mode === "online" && xd.color === "b";
  for (let j = 0; j < 64; j++) { const i = flip ? 63 - j : j;
    const r = i >> 3, c = i & 7, p = s.b[i], cls = ["xd-s", (r + c) % 2 ? "dk" : "lt"];
    if (xd.sel === i) cls.push("sel"); if (xd.last && (xd.last[0] === i || xd.last[1] === i)) cls.push("lm"); if (kp === i) cls.push("chk");
    if (tosSet.has(i)) cls.push(p || (s.b[xd.sel] && s.b[xd.sel][1] === "P" && i === s.ep) ? "cap" : "mv");
    sq += `<button class="${cls.join(" ")}" data-xd="sq:${i}" aria-label="${String.fromCharCode(97 + c)}${8 - r}${p ? " " + XD_SET[p[0]][p[1]][0] : ""}">${p ? xdPiece(p) : ""}</button>`;
  }
  const status = xd.over ? `<b class="xd-end">${esc(xd.over)}</b>` : xd.think ? `🤖 Pensando…` : xd.mode === "online" ? `${s.turn === xd.color ? "Sua vez" : "Vez do amigo"} (você joga de ${xd.color === "w" ? "brancas" : "pretas"})${chk ? " · <b class=\"xd-chk\">XEQUE!</b>" : ""}` : `${s.turn === "w" ? "Vez do time branco" : "Vez do time preto"}${xd.mode === "bot" && s.turn === "w" ? " (você)" : ""}${chk ? " · <b class=\"xd-chk\">XEQUE!</b>" : ""}`;
  const capRow = c => `<div class="xd-cap">${xd.cap[c].map(k => `<img src="${XD_SET[c][k][1]}" alt="${XD_SET[c][k][0]}" title="${XD_SET[c][k][0]}">`).join("")}</div>`;
  return `<div class="ar-game xd"><div class="ar-hud"><button class="btn ghost sm" data-xd="menu">✕ Sair</button><span class="xd-st" aria-live="polite">${status}</span>${xd.mode === "online" ? `<button class="btn ghost sm" data-xd="resign">Desistir</button>` : `<button class="iconbtn" data-xd="undo" aria-label="Desfazer jogada" title="Desfazer">↶</button><button class="btn ghost sm" data-xd="start">Nova</button>`}</div>
    ${capRow("w")}<div class="xd-wrap"><div class="xd-b" role="grid" aria-label="Tabuleiro de xadrez">${sq}</div>
    ${xd.promo ? `<div class="xd-pro"><div class="ar-card2"><b>Promover o peão para:</b><div class="xd-pr">${["Q", "R", "B", "N"].map(k => `<button class="btn ghost" data-xd="pr:${k}">${xdPiece(s.turn + k)}<small>${XD_PN[k]}</small></button>`).join("")}</div></div></div>` : ""}
    ${xd.over ? `<div class="xd-pro"><div class="ar-card2"><h3>${/vence/.test(xd.over) ? "🏆" : "🤝"} Fim de jogo</h3><p>${esc(xd.over)}</p><div class="acts">${xd.mode === "online" ? (XO.R && XO.R.host ? `<button class="btn" data-xd="rematch">Revanche (trocando as cores)</button>` : `<span class="muted">Esperando o anfitrião pedir revanche…</span>`) : `<button class="btn" data-xd="start">Jogar de novo</button>`}<button class="btn ghost" data-xd="menu">Menu</button></div></div></div>` : ""}</div>${capRow("b")}</div>`;
}
function xdRender() { const r = $("#xd-root"); if (r) r.innerHTML = xdHTML() }
function xdMount() {
  if (window.mgPending && window.mgPending.game === "chess") { const c = window.mgPending.code; window.mgPending = null; xdOnline(c); return }
  if (XO.R && xd.mode === "online") { xdRender(); return }
  xd.view = "menu"; xd.think = false; xdRender() }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-xd]"); if (!b || !$("#xd-root") || !$("#xd-root").contains(b)) return;
  const [a, v] = b.dataset.xd.split(":");
  if (a === "bot") { xd.mode = "bot"; xd.lv = v; xdRender() } else if (a === "two") { xd.mode = "two"; xdRender() }
  else if (a === "start") { if (xd.mode === "online") xd.mode = "bot"; xdNew() } else if (a === "menu") { if (XO.R) { XO.R.leave(); XO.R = null; xd.mode = "bot" } xd.view = "menu"; xd.think = false; xdRender() }
  else if (a === "resign" && XO.R && !xd.over) { XO.R.send("ev", { k: "resign", c: xd.color }); xd.over = "Você desistiu."; if (window.sePlay) sePlay("chess");  xdRender() }
  else if (a === "rematch" && XO.R && XO.R.host) xdOnStart(xd.color === "w" ? "b" : "w")
  else if (a === "sq") xdClick(+v); else if (a === "undo") xdUndo();
  else if (a === "pr") { const m = (xd.promo || []).find(x => x[3] === v); if (m) xdApply(m) }
});

document.addEventListener("click", e => { if (e.target.closest("[data-mg-create='chess']") && $("#xd-root")) xdOnline() });
document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='chess']"); if (!f) return; e.preventDefault(); const c = f.querySelector("input").value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) { XO.err = "O código tem 5 letras/números."; xdRender(); return } xdOnline(c) });
