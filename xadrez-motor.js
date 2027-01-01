/* Jogos Enzola — motor do xadrez: regras e computador. Roda na página e também num Worker (em segundo plano), para a tela
   não travar enquanto ele pensa. Busca por profundidade crescente com limite de tempo e, no fim de cada linha, só para
   quando não há mais capturas: assim ele não entrega peça. */
const XD_VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
/* níveis: [profundidade, tempo em ms, sorteio nas notas, chance de um lance distraído] */
const XD_NV = [[1, 200, 70, .1], [2, 300, 35, .03], [3, 600, 22, 0], [6, 1000, 4, 0], [12, 2000, 0, 0]];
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
/* onde cada peça rende mais (visto pelas brancas, linha 8 em cima) */
const XD_TAB = {
  P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  F: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
};
function xdEval(s) {   // do ponto de vista de quem joga
  const b = s.b; let v = 0, mat = 0, wk = 0, bk = 0, wm = 0, bm = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue; const k = p[1], w = p[0] === "w"; if (k === "K") { if (w) wk = i; else bk = i; continue }
    const x = XD_VAL[k] + XD_TAB[k][w ? i : i ^ 56]; if (k !== "P") mat += XD_VAL[k]; if (w) { v += x; wm += XD_VAL[k] } else { v -= x; bm += XD_VAL[k] }
  }
  const T = mat < 2600 ? XD_TAB.F : XD_TAB.K; v += T[wk] - T[bk ^ 56];
  // final ganho: empurra o rei que está perdendo para o canto e aproxima os reis
  if (mat < 2600 && Math.abs(wm - bm) > 350) { const l = wm > bm ? bk : wk, d = Math.max(Math.abs((wk >> 3) - (bk >> 3)), Math.abs((wk & 7) - (bk & 7))), x = (Math.abs((l >> 3) - 3.5) + Math.abs((l & 7) - 3.5)) * 12 + (7 - d) * 10; v += wm > bm ? x : -x }
  return s.turn === "w" ? v : -v;
}
const xdPeso = (s, m) => (s.b[m[1]] ? 10 * XD_VAL[s.b[m[1]][1]] - XD_VAL[s.b[m[0]][1]] / 10 + 1000 : 0) + (m[3] === "Q" ? 9000 : 0) + (m[2] === "ep" ? 1900 : 0);
let xdFim = 0, xdNos = 0; const XD_PARA = { para: 1 };
function xdFila(s, ms, h1, mata) { const P = ms.map(m => { let w = xdPeso(s, m); if (h1 && m[0] === h1[0] && m[1] === h1[1] && m[3] === h1[3]) w += 1e6; else if (!w && mata && mata.some(k => k && k[0] === m[0] && k[1] === m[1])) w = 500; return [m, w] }); P.sort((a, b) => b[1] - a[1]); return P }
function xdCalma(s, a, b, d) {   // só capturas, até a posição acalmar
  let v = xdEval(s); if (v >= b || d <= 0) return v; if (v > a) a = v; const o = s.turn === "w" ? "b" : "w";
  for (const [m, w] of xdFila(s, xdPseudo(s).filter(m => s.b[m[1]] || m[3] === "Q" || m[2] === "ep"))) {
    if (v + (s.b[m[1]] ? XD_VAL[s.b[m[1]][1]] : 100) + (m[3] ? 800 : 0) + 200 < a) continue;
    const n = xdMake(s, m); if (xdAttacked(n.b, xdKing(n.b, s.turn), o)) continue; const r = -xdCalma(n, -b, -a, d - 1); if (r >= b) return r; if (r > v) v = r; if (r > a) a = r;
  }
  return v;
}
function xdSearch(s, d, a, b, ply, M, K) {
  if ((++xdNos & 255) === 0 && Date.now() > xdFim) throw XD_PARA;
  const o = s.turn === "w" ? "b" : "w", chk = xdAttacked(s.b, xdKing(s.b, s.turn), o); if (chk && ply < 12) d++; if (d <= 0) return xdCalma(s, a, b, 6); if (s.hm >= 100) return 0;
  const key = M && d > 1 ? s.b.join() + s.turn + s.ep + s.cr.K + s.cr.Q + s.cr.k + s.cr.q : "", e = key && M.get(key); if (e && e[0] >= d && (e[1] === 0 || e[1] === 1 && e[2] >= b || e[1] === 2 && e[2] <= a) && Math.abs(e[2]) < 9e4) return e[2];
  let best = -1e9, bm = null, n1 = 0; const a0 = a;
  for (const [m, w] of xdFila(s, xdPseudo(s), e && e[3], K[ply])) {
    const n = xdMake(s, m); if (xdAttacked(n.b, xdKing(n.b, s.turn), o)) continue; n1++; let v;
    if (n1 === 1) v = -xdSearch(n, d - 1, -b, -a, ply + 1, M, K); else { v = -xdSearch(n, d - 1 - (n1 > 4 && d > 2 && !w && !chk ? 1 : 0), -a - 1, -a, ply + 1, M, K); if (v > a) v = -xdSearch(n, d - 1, -b, -a, ply + 1, M, K) }
    if (v > best) { best = v; bm = m } if (v > a) a = v; if (a >= b) { if (!w) { const k = K[ply] = K[ply] || []; if (!k[0] || k[0][1] !== m[1] || k[0][0] !== m[0]) { k[1] = k[0]; k[0] = m } } break }
  }
  if (!n1) return chk ? -1e5 + ply : 0; if (key) { if (M.size > 2e5) M.clear(); M.set(key, [d, best >= b ? 1 : best <= a0 ? 2 : 0, best, bm]) } return best;
}
/* melhor lance. nv: nível 0 a 4. reps: quantas vezes cada posição já apareceu (evita repetir quando está ganhando) */
function xdPensa(s, nv, reps = {}, lim) {
  let ms = xdLegal(s); if (!ms.length) return null; const [D, t, ruido, dis] = XD_NV[nv], M = new Map(), K = []; xdFim = Date.now() + (lim || t); xdNos = 0;
  if (ruido && Math.random() < dis) return { m: ms[Math.floor(Math.random() * ms.length)], v: 0, d: 0 };
  const rep = new Map(ms.map(m => [m, (reps[xdKey(xdMake(s, m))] || 0) >= 1])); let melhor = xdFila(s, ms)[0][0], val = 0, feito = 0; ms = xdFila(s, ms).map(x => x[0]);
  const azar = new Map(ms.map(m => [m, ruido ? (Math.random() - .5) * 2 * ruido : 0]));
  try {
    for (let d = 1; d <= D; d++) {
      let b = -1e9, bm = null; const N = [];
      for (const m of ms) { const a = ruido ? -1e9 : b; let v = rep.get(m) ? -20 : -xdSearch(xdMake(s, m), d - 1, -1e9, -a, 1, M, K); if (Math.abs(v) < 9e4) v += azar.get(m); N.push([m, v]); if (v > b) { b = v; bm = m } }
      melhor = bm; val = b; feito = d; N.sort((x, y) => y[1] - x[1]); ms = [bm, ...N.map(x => x[0]).filter(m => m !== bm)]; if (b > 9e4 || ms.length === 1) break;
    }
  } catch (e) { if (e !== XD_PARA) throw e }
  return { m: melhor, v: val, d: feito };
}
/* mate forçado em n lances: devolve os primeiros lances que funcionam */
function xdMates(s, n) {
  const fim = q => !xdLegal(q).length && xdInCheck(q);
  return xdLegal(s).filter(m => { const q = xdMake(s, m); if (fim(q)) return true; if (n <= 1) return false; const R = xdLegal(q); return R.length > 0 && R.every(r => xdMates(xdMake(q, r), n - 1).length > 0) });
}
/* quando este arquivo roda como Worker: recebe a posição e devolve o lance */
if (typeof document === "undefined" && typeof self !== "undefined" && typeof importScripts === "function") self.onmessage = e => { const p = e.data; self.postMessage({ id: p.id, r: xdPensa(p.s, p.nv, p.reps, p.lim) }) };
/* problemas: [mate em 1, mate em 2, mate em 2 difícil, mate em 2 do dia, mate em 1 do desafio diário]. Letra maiúscula = branca, número = casas vazias */
const XD_PROB = [["7r92bk2pQ3p94N2K2P1P2P1P4q1r1b","1rb3kr2p3ppp1P2p5n3Q3Np3B6PP2P1PP2R2KB1Rw","r4rk2p3ppRp3b3P1p6b1P5P3nq1R1PPK1P1B2Q1B2b","r1k2b1r1bp3p2P3pnpPN1Pp7P1q3Q1BN8PP1R2R1K1w","r1b3k2p3ppNp3p5b7K9q7P1P6B1Rb","4k4R97RP4P3N1P1P5K7P9w","2B5k4p7R2p8b2K9B1PPP2PPP7Rw","2R4rQ3nk1p1p2p1p5BpP4P2N1PP92P1P6K1w","r5krp5pp2p1bn5p6p9PKb1PPPPQ1PqRNB1R3b","7r4p1bpR5p3P1Pk1n3P8BK2P1P2P1P6R1w","91pQ91ppp1k1N6p1P1P3BB1P1PPP3N1R5K1w","1r2k1r2p1b1p4qppQ5p2B93B1N2PP3PPPR3R1K1w","2kr3rRp4p3pbPn1p7b9Q1B4PP3pPP1K5Rw","rnb6p1p1p1pp3k9Q1q2PP8N2P1P2PPPRN2KB1Rw","r5k1pb1Q8N6P1p3p6P3P8PPPR3K2Rw"],["r3r3ppNk2pp96PP3n9q2P4P8Kb","3r5pp2pkpp1b1p2p4P96NPP5K1nP6r1b","N4b1rpp1k2p6n4p5P1B2B1p2N6PP1QPPP2K4Rw","r1b3k2p3p1p3R8np2p2n93PP3N2R3KBq1b","r5k2pp3p4p4p1n1p4PP1b2b3r3NP3K2P3R3Rb","r3kb1rpb3ppp1p2p6p7K2PRPP1P1P4q6RB5b","3Q1R1r3B2pk7pp9Np8P3PPP3PP6K1w","8k1p9rp1b1Q4p1P97P3PPP2R2K1Rw","3r2k3p5R1Bb1Qpr1P3n1p94N1P1BP2P1P5RK1w","3k1b1r5p3p5p1N1p1B2P2Pn1p3Q1P4PP2PPPR3R1K1w","N1bR1b2kp2ppp92p1Q3p5P1P6r1PP1PPB5K2Rw","1N2kb1r2pb2p1p2p1B1p3P1P6q3P9P2P1PR2Q1RK1w","r1bqk2r1ppp1p1Np2n1Q5P5P4p9PP2PP1PR3KBNRw","rn3bnrp1p2p3k4p2N1Q3p4P7N3PPP1PPqPR1B1K2Rw","2b1kbnrr1P2p1p4p5PNP1p6P7N1PP1PBB1P1RR4K1w"],["2b1k2r5R5p2Q7pp4P91P1P3PP3K2B1Rw","6Q3p2p4Pkpp1p3p5b1P7P1B2PP2RPP6R1Kw","r1b1k2rp4p1pp3p96p7P2PP1q3P5K3b","3k6R8B7K1P991P5P8w","8k2B6R8KP6N4P9P2PPPR7w","8ppp2p2r6k4P3P2p5P1P6P3K5q3b","r5k2p4p2P1p3r1Qp1p5P1p3pRB1N3P2Pq4K6b","4R91k5p1p3PBP8P1P2K6P4P8w","r2r2k1pb3pp8p1Pp1b3P3n3P1q1P2PR3KPP3B2B1Rb","r5r2pp1k3p2n3p3p7p3P1P2np4P2K3N5Rb"],["95k2p1R1p1R2p5p3B9P1PbPN1P1P6K1w","N1b2b3p5kp1n3Nn3B1p5P3Q7PPPP2P2R3K1R1w","1Qbk6p3p1p3P1N2p7Pp1N5P5P5PbR1B1K3w","2k4rppp2p1p4p9bP2q1p1b2P6P1PrN1P1RQK1R3b","2r1r3R1p4k1p1b2p2P3QBp99P2PPP5RK1w","r1b1r1k1p5p2p5p1P1p4P4Pq92QP1K91b","993R2p1NNP1kp1p91K2PPP4P1R1B5w","9R9N1N2k1P8P93P4PPP6K1w","1k5r3R7RN1Bp1P7P2r3P9P2P1P2K5w","4Q5k2K99PBP3pp9PP2P1P1R2R3w","rn1k4ppp1bQp7p2P2Npr2P2p3P6P1B1PP3RN2K2Rw","r5kr1pp3ppp96Pb2q1P2P8p3P1n1K1QB1Rb","6k3p2p1p1p2p1p2b1p7P6B1P2Pr1PKBq7N2b","r2r5pp4p5Q2p1p7k1P3P5P2PP2P1P1R2R1K1w","6k2p2b1pp8p1p1p2P1q2P6P1r2PP7n1N2KRb","3k1b1r2p3pp1p2p4B2P1p2n1PQ2P1PN91PP1R5K1w","4rk3p2bq2p91pP2N6QpP3B4PP2PPP4R1KRw","2b2rk1p1p2nppp93p4PPp7P3qrQK1bPR1R3BN1b","1k2r4pp3pp5P9P3pbPP96r4K4b","r1bk1nQ1p1p1np3p2p6pP1B1PP1P3P3B5P1N2PN2R1K2Rw","r2q2bk1rp5p3pbQ2pBp3p3P1P2P1NB5PP2RP4R2K1w","r1b3k2pp4pp4qp1P91pr2PN8PP3P7KRb","r4rk1p1p2pbpB5b2N1p2p5P7P1K1PP1q2PPR6Rb","4k2r1pp3pp3b1p5n9Pq9r3BK1P4R3b","r3kb1rppn1pppp5n5q93N1P1K1P1PP3P1PR1B4Rb","2b3k3P7Q1p1p4pBp5P1P1P91P3P6RK1w","4kr4p3p3p4pq4p5p5P1PnP6P1BP2N3KRb","91B1kp1p2Q8p2p4b8NPPbP1P2K1P8w","r1b6pN94pB2k1p2b2P8R1PPPP3PK3R4w"],["3rk1r2pp2pp91N2pqbpP3p7Qb3PR2P6K3b","3k3r1B1pbQ4p6p2P3p2NN3P2P4RPPB9RK1w","3k1b1r1p1bppp1p6p4q91PP8PPQ1PP4R2KRw","6k2ppbn1bpr5p1p3p7q1N7PPPP2r3n1B3KRb","r1b1r1k2p3ppp8p1n2pP6K6N2qP1P4P1RB4Rb","r1bqk3p1pppp1R1p95Pn1P8B1P2PP1P1P1RN1QKB2w","r1k2b1rppp2Qp8p4n9P9PPP1NN1PR1BR2K1w","91Q5p99k8R3PP4PP1K3B1Rw","5k1rpqppn1pp5p5bp7P5PNn1P1r2NP2P2K2BR1b","r1b2B2ppk2p1p2p2bp3Qp95PBP3P1P2PPP1R2R1K1w","rn1Q1br1pk5p4N1p3p9P5N4B1PP2P1PR3K2Rw","9pr2p7k8p1p3p1P1P2bR2P7rK7b","r1b2rk2ppn1p2p5p1R6p3P2q2P2P5p2P1P2B1K2Rb","6kr4b1p3bp3p4p9r5BqPN1PP2P1K3RR3b","5rk2ppB1pp1p1n3P93P1q3PnK3pP1P4b4R2Rb","4kb1rN1p3ppP3p6p1b93P5PB1PP3RNK2Bqnb","98p5Nk7B3Q2PP1P1P4PP2PP1R1B2RK1w","r5kr1p3pp4p3pp1pP3P4Pb3P1P1B2q2N5R1K3Rb","R1b2kr6p4B2Bp2pN3P2P1N3p6P2P5P6KRw","7rp2N1k6R1p7b2p1P1p1p1B6PPP2PPP1K2R3w","r4k1rppp1np1p4pN3q2P1B4Q2P6P2PPPK3PR6Rw","1rq1kb1r1pp1n1p1p92P2p2B1Q2P1PN1B3P1P3P4R1RK1w","r1b1k2rppnpbppp3P97Q2P5N2nP3PP1R1B2RK1w","3rr1k2pp2p2p1n4p2P3p1q3pPP5P2Pb1P1B1N3K1QR2b","1k93R2p6p92Q4P5bP1P1PP1P3RK3w","4r3ppp2p9pr6P3p2b2Pb1k5P1P1P4K1B1Rb","1r2q3p1Q3p5kp6p2pNP2P2P5P4P2P2R1B1K1R1w","2k5p1q2pprp1p2n4b4pQ3n2PP1P4bRP1r8K1R1b","r1b1kb1r1pp2pppn7p2Q4P5PB2N2P1N1PP4PR3KB1Rw","1k3r3p4p5R2p91pp4P8r2P6K4b","1r1r7Bkp2p1Q4p9P3n2P9P2PPP3R1RK1w","r3k1nrpp3pp3b91K1pPb4P3q1Bp6PP1P5B1Rb","2RB4k2b4pp9B7PP2p7PPP1N1PP5K1R1w","6Q6p5R1n1p4R1p4K1k2PB3P1P1PP2P91w","1rb1kr3p3pp1p2Pp3q3N1Qp1p1P4P9P2PPPR4RK1w","91p5p1p3p2p4P2P5p4k4r91K3b","6k2pp3p1p3b2p3p5P1Pp1n1P5Q1K3BrP4q3Rb","r3k2rp4pp2pn9p2p3pn3P1q1P2NP1P2PPP1RB3KRb","4k1nr1pp3pp2n2pb5p91PP1P2PB3PK1P7q1rb","1k1r3rpp4qp2n98pP5Pn3P1P1P1BPR2Q2K1b","3r2k1pp3ppp97P3p5P1n2P1Pq4P2R1K2Rb","r1b2k2ppp2pbp93P5n1q1p9P1P2PPPR4KNRb","Q98p7k3P91P1R6P2PP7K1w","3k4p1prr5b9B6P4P3R3P1P4P1R4K1w","r1b3r1p4Rp9kpQ4p2B1P1P3P4PP1P5R3K3w","rn5QppN2kpp93P92b7PP1P2PPR1B1K1NRw","r1b1Qbkrp1p4p4pp1p4P3P2P1P4NBR5P2P1PR5K1w","4r1k3p3ppp91qNp2Rb1P1P8P4r91KRb","r1bq1r3ppp1p1kp1n1N6pP3P2P2Q91PP4PR1B1KB1Rw","r2k1b1Nppp3pp2n1Q5P1p4PB1n3P3B5P2PPPR3K2Rw","r4rk1pppP1pp4b3p91pP4N1P1PpP1P2q2PPR5KRb","4kb1Qrbpq3N2p3p1p9P1PP4B1n1P1P2NB2PR3K2Rw","96k5rpp1p3p3b2b4P9r6K5b","k96nQp94p3PB4pP3PPPP2P2R3KB1Rw","91p3p1p4k1p1p2p9R1PPPr8r4K6b","r1b3k2p4ppp2R4P1pP3P91BPr4P2p2K4Rq2b","1r4k1ppN2p1p2np1bp3qQ1b7N6r5P1P1PP1RK2BR1b","4k5p2p1p2N2Kn5P991PPP2PPP3R3Rw","5bkr3N3p5Qp2p9P1P92PP1NRPP1b4K1w","1r3bnr1nk1pNp2p1p4p2P3pQPP5P3P8PPPR1B1K2Rw","4rk1rp1Q2pp3p4p92P8B3PPP4PR4RK1w","3Q992p2Pk3P3P5P3P2P5P2R3KRw","2k92R4p3p3P2p9P9P2PPP4R1K1w","2kr3rp4ppp1p1P6p5P1b2q4K993b","1r4k1p3bppp91p7np4PP6K1PBp3R2q3Rb","r2k2nrpb2ppb6qpp3PN3Q4B4N5PPP2PPPR3K2Rw","6k1pbp2rpp4K4n93P1P2PB2P1P91r3b","b91pk1b4p2p2Q1Pp3B3P91rPPP4P3R1RK1w","r1bRQ4p5k7p5q2p1B2P2P8PP3PP2R3K1w","3q1k2rpp1ppp1p91p1bP4P6N1P1P1PPP1NK2R1B2B1Rw","r5kr1p3pp3nB4p2p7P1P4P4p1Pq6R2R1K1b","2b3kr5ppp4p3QpNpqn3P8P5P4PPPR2R2K1w","5rk3p2pqpp1P6Q7P6P2p1P6r5B2K2b","r4k3pP2p2p92n91Pb7P2K4r4q2b","91p4pp3p3P3k2K2P9NP5r91q1b","9pp2p1pp3k7pb3PK95r1r4R7b","2R5pr1n1Qp2k7p3pp2P1P4P8BPN1PPP2K4Rw","5k3p2rp5b3p2pR3r4q5QN4PPP2P1P1K5Rw","4r1k6p1p1p5Kr5p5pnP95P9Rb","5rkrpp92npp3pqp6p2P2P1n1P1PP1RP1B2Q2K1R1b","9p4pp5p3p91b7k4r92K2b","1r8pn1ppp2k1p3p2p2P1P7K94q9b","1k7pp2p1p5n91pb2p2P4Pp1KPP4r4r4b","2b1kbQ2p1p7B3pp92B92PPP2PPP4R1KRw","r5k2p5pp2p91q3Pb2p2b92rPP1K2R2Rb","6krBp4pp5p6pb3b5P3P1P6K1P2q3B1Rb","3rr3p4kp7qp2pbp4p1p5P1Q4P1P2PPP4R1K1b","6k2R94pr3PP93P1K2PP2R2P9w","2b2rk2pp2ppp2n2n2p7P2qPP5P1K3r4PP1R3B1Rb","r4kr1ppp2ppp93n9b1P5P1P1q1BK1PR1B3R1b","r1bn2Q1p1ppkpB8p4P1q2pB9P3PPP2PPPR3K1NRw"]];
