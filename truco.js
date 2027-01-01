/* Jogos Enzola — Truco do Enzola (Minigames): truco paulista 1×1 ou em duplas, contra o computador ou online.
   Baralho de 40 cartas (sem 8, 9 e 10). A VIRA define a MANILHA (a carta seguinte); entre manilhas vale o naipe:
   ♣ zap > ♥ copas > ♠ espadilha > ♦ pica-fumo. Força normal: 3 > 2 > A > K > J > Q > 7 > 6 > 5 > 4.
   Mão em melhor de 3 rodadas (empates: quem ganhar a próxima leva; empate depois de alguém ganhar a 1ª = quem ganhou
   a 1ª). TRUCO vale 3, depois 6, 9 e 12; quem é desafiado pode aceitar, correr ou aumentar. Jogo até 12 pontos.
   Mão de onze: quem tem 11 decide se joga (vale 3) ou corre (o outro ganha 1). 11 a 11 = mão de ferro.
   Lugares: 0, 1 (1×1) ou 0 a 3 (duplas: 0+2 contra 1+3). O time de um lugar é o resto da divisão por 2.
   Online: o anfitrião guarda o baralho e publica a mesa SEM as cartas; cada mão vai fechada só para o dono (MZ.fecha). */
(function () {
  const RK = ["4", "5", "6", "7", "Q", "J", "K", "A", "2", "3"], SU = ["♦", "♠", "♥", "♣"], SUN = { "♦": "ouros", "♠": "espadas", "♥": "copas", "♣": "paus" };
  const NEXTV = { 1: 3, 3: 6, 6: 9, 9: 12 }, CALL = { 3: "Truco!", 6: "Seis!", 9: "Nove!", 12: "Doze!" }, MAN = { "♣": "Zap", "♥": "Copas", "♠": "Espadilha", "♦": "Pica-fumo" };
  const pow = (c, man) => c.r === man ? 100 + SU.indexOf(c.s) : RK.indexOf(c.r), tm = p => p % 2;
  function deck(rnd = Math.random) { const d = []; for (const r of RK) for (const s of SU) d.push({ r, s }); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[d[i], d[j]] = [d[j], d[i]] } return d }

  /* ---------- regras (estado puro; quem é anfitrião roda e publica) ---------- */
  const ev = (st, o) => { st.ev.push({ id: ++st.eid, ...o }); if (st.ev.length > 14) st.ev.shift() };
  function newGame(n = 2, o = {}) {
    const st = { n, gid: Math.random().toString(36).slice(2, 9), score: [0, 0], mao: 0, over: null, hn: 0, ev: [], eid: 0, sem: o.sem, ...o };
    st.mao = Math.floor((o.sem != null ? MZ.sorte(o.sem)() : Math.random()) * n); newHand(st); return st;
  }
  function newHand(st) {
    st.hn++; const d = deck(st.sem != null ? MZ.sorte(st.sem + st.hn * 7919) : Math.random); st.mao = (st.mao + 1) % st.n;
    const vira = d.pop(), man = RK[(RK.indexOf(vira.r) + 1) % RK.length];
    Object.assign(st, { hands: Array.from({ length: st.n }, () => d.splice(0, 3)), vira, man, table: [], rw: [], leader: st.mao, turn: st.mao, value: 1, pending: null, lastRaiser: null, phase: "play", noTruco: false, handWin: null, onze: null, pedi: {} });
    const [a, b] = st.score; ev(st, { k: "da" });
    if (a === 11 && b === 11) st.noTruco = true;
    else if (a === 11 || b === 11) { st.phase = "onze"; st.onze = a === 11 ? 0 : 1; st.noTruco = true }
  }
  function finishHand(st, w, why) {
    if (w != null) st.score[w] = Math.min(12, st.score[w] + st.value);
    st.handWin = { w, value: w == null ? 0 : st.value, why }; ev(st, { k: "mao", w, v: st.handWin.value, why });
    if (st.score[0] >= 12 || st.score[1] >= 12) { st.over = st.score[0] >= 12 ? 0 : 1; st.phase = "over" } else st.phase = "handEnd";
  }
  function handWinner(rw) {
    const [r1, r2, r3] = rw, n0 = rw.filter(x => x === 0).length, n1 = rw.filter(x => x === 1).length;
    if (n0 >= 2) return 0; if (n1 >= 2) return 1;
    if (rw.length >= 2) { if (r1 === -1 && r2 !== -1) return r2; if (r1 !== -1 && r2 === -1) return r1 }
    if (rw.length === 3) { if (r3 === -1) return r1 !== -1 ? r1 : "tie"; return r3 }
    return null;
  }
  /* quem está ganhando a rodada: [time ou -1 no empate, lugar] */
  function topo(ps) { let b = -2, q = -1, w = -1; ps.forEach((v, p) => { if (v == null) return; if (v > b) { b = v; q = p; w = tm(p) } else if (v === b && tm(p) !== w) w = -1 }); return [w, q, b] }
  const forca = (c, man) => c == null ? null : c.down ? -1 : pow(c, man);
  function act(st, p, a) {   // devolve mensagem de erro ou null
    if (st.over != null) return "Fim de jogo";
    if (a.k === "next") { if (st.phase === "handEnd") newHand(st); return null }
    if (st.phase === "onze") {
      if (a.k !== "onze" || tm(p) !== st.onze) return "Aguarde";
      if (a.play) { st.value = 3; st.phase = "play"; ev(st, { k: "aceita", p }) } else { st.value = 1; ev(st, { k: "corre", p }); finishHand(st, 1 - tm(p), "onze") }
      return null;
    }
    if (st.phase !== "play") return "Aguarde";
    if (st.pending) {
      if (tm(p) === tm(st.pending.by) || a.k !== "resp") return "Responda ao truco";
      const by = st.pending.by, v = st.pending.val; st.pending = null;
      if (a.a === "run") { ev(st, { k: "corre", p, by, v }); finishHand(st, tm(by), "correu"); return null }
      st.value = v; st.lastRaiser = tm(by);
      if (a.a === "raise" && NEXTV[v]) { st.pending = { by: p, val: NEXTV[v] }; ev(st, { k: "truco", p, v: NEXTV[v] }) } else ev(st, { k: "aceita", p });
      return null;
    }
    if (p !== st.turn) return "Não é sua vez";
    if (a.k === "truco") {
      if (st.noTruco || !NEXTV[st.value] || st.lastRaiser === tm(p)) return "Não dá para pedir agora";
      st.pending = { by: p, val: NEXTV[st.value] }; ev(st, { k: "truco", p, v: st.pending.val }); return null;
    }
    if (a.k === "play") {
      const h = st.hands[p], c = h[a.i]; if (!c) return "Carta inválida";
      h.splice(a.i, 1); const r = st.rw.length; st.table[r] = st.table[r] || Array(st.n).fill(null);
      const down = !!a.down && r > 0; st.table[r][p] = down ? { down: true } : { r: c.r, s: c.s }; ev(st, { k: "joga", p, r, m: !down && c.r === st.man });
      if (st.table[r].every(Boolean)) {   // rodada completa
        const [w, q] = topo(st.table[r].map(x => forca(x, st.man))); st.rw.push(w); ev(st, { k: "rod", w, p: q });
        const hw = handWinner(st.rw);
        if (hw === "tie") finishHand(st, null, "empate"); else if (hw != null) finishHand(st, hw);
        else { if (w !== -1) st.leader = q; st.turn = st.leader }
      } else st.turn = (p + 1) % st.n;
      return null;
    }
    return "Ação inválida";
  }

  /* ---------- computador: imagina como as cartas podem estar e joga a mão até o fim muitas vezes ---------- */
  const baixa = (h, f) => h.reduce((b, v, i) => f(v) && (b < 0 || v < h[b]) ? i : b, -1);
  function escolhe(h, cur, p, r) {   // jogada simples usada na simulação (h: forças na mão)
    const [w, q, top] = topo(cur);
    if (q >= 0) { if (w === tm(p) && q !== p) return baixa(h, () => true); const g = baixa(h, v => v > top); return g >= 0 ? g : baixa(h, () => true) }
    const o = h.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); return (r === 0 && o.length > 1 ? o[1] : o[0])[1];
  }
  function termina(st, H, me, i, down) {   // joga a carta i e completa a mão; devolve 1, 0 ou 0,5
    const n = st.n, rw = st.rw.slice(); let r = rw.length, cur = (st.table[r] || Array(n).fill(null)).map(c => forca(c, st.man)), t = st.turn, lead = st.leader;
    for (let k = 0; k < 14; k++) {
      const h = H[t], j = k === 0 && t === me && i != null ? i : escolhe(h, cur, t, r), v = h.splice(j, 1)[0]; cur[t] = k === 0 && down ? -1 : v;
      if (cur.every(x => x != null)) {
        const [w, q] = topo(cur); rw.push(w); const hw = handWinner(rw); if (hw === "tie") return .5; if (hw != null) return hw === tm(me) ? 1 : 0;
        if (w !== -1) lead = q; t = lead; cur = Array(n).fill(null); r++;
      } else t = (t + 1) % n;
    }
    return .5;
  }
  /* chance de ganhar a mão com cada carta. forte: o outro lado pediu truco, então deve ter carta boa */
  function chances(st, me, N, forte) {
    const my = st.hands[me], fora = new Set([...my, st.vira, ...st.table.flat().filter(c => c && !c.down)].map(c => c.r + c.s)), resto = deck().filter(c => !fora.has(c.r + c.s)).map(c => pow(c, st.man)), meu = my.map(c => pow(c, st.man));
    const qt = p => 3 - st.table.filter(t => t && t[p]).length, e = my.map(() => 0), vez = st.turn === me && !st.pending;
    for (let s = 0; s < N; s++) {
      let H = null, melhor = -2;
      for (let z = 0; z < (forte ? 2 : 1); z++) {
        const L = resto.slice(); for (let a = 0; a < 9 && a < L.length; a++) { const b = a + Math.floor(Math.random() * (L.length - a));[L[a], L[b]] = [L[b], L[a]] }
        let k = 0; const X = Array.from({ length: st.n }, (_, p) => p === me ? meu : L.slice(k, k += qt(p))), q = Math.max(-1, ...X.filter((_, p) => tm(p) !== tm(me)).flat()); if (q > melhor) { melhor = q; H = X }
      }
      if (vez) my.forEach((_, i) => { e[i] += termina(st, H.map(h => h.slice()), me, i) }); else e[0] += termina(st, H.map(h => h.slice()), me, null);
    }
    return e.map(x => x / N);
  }
  /* nv: 0 fácil, 1 médio, 2 difícil */
  function cpuThink(st, me, nv = 1) {
    const h = st.hands[me], ps = h.map(c => pow(c, st.man)), R = Math.random, eu = tm(me), N = [0, 8, 120][nv];
    if (st.phase === "onze") { if (st.onze !== eu) return null; const f = ps.filter(v => v >= 100).length * 2 + ps.filter(v => v >= 8 && v < 100).length; return { k: "onze", play: nv === 2 ? Math.max(...chances({ ...st, turn: me, phase: "play" }, me, 80)) > .5 : f >= 2 } }
    if (st.phase !== "play") return null;
    const meus = st.score[eu], deles = st.score[1 - eu];
    if (st.pending) {
      if (tm(st.pending.by) === eu) return null; const v = st.pending.val, pv = st.value;
      if (!h.length) { const c = Math.max(-1, ...st.table.map(t => forca(t && t[me], st.man)).filter(x => x != null)); return { k: "resp", a: c >= 8 || R() < .3 ? "accept" : "run" } }
      if (deles + pv >= 12) return { k: "resp", a: NEXTV[v] && R() < .3 ? "raise" : "accept" };
      if (nv === 0) { const f = ps.filter(x => x >= 100).length * 2 + ps.filter(x => x >= 7).length + st.rw.filter(w => w === eu).length; return { k: "resp", a: f >= 2 || R() < .25 ? "accept" : "run" } }
      const x = Math.max(...chances(st, me, N, true)) + (nv === 1 ? (R() - .5) * .4 : 0), min = (1 - pv / v) / 2 + (nv === 1 ? .04 : .02);
      if (NEXTV[v] && meus + v < 12 && (x > (nv === 2 ? .85 : .8) + (v >= 6 ? .08 : 0) && R() < .6 || nv === 2 && x < min && R() < .03)) return { k: "resp", a: "raise" };
      return { k: "resp", a: x >= min ? "accept" : "run" };
    }
    if (st.turn !== me || !h.length) return null;
    const r = st.rw.length, cur = (st.table[r] || Array(st.n).fill(null)).map(c => forca(c, st.man)), [w, , top] = topo(cur);
    if (nv === 0) {
      if (!st.noTruco && NEXTV[st.value] && st.lastRaiser !== eu && !st.pedi[me] && ps.filter(v => v >= 100).length >= 2 && R() < .6) return { k: "truco" };
      return { k: "play", i: R() < .3 ? Math.floor(R() * h.length) : escolhe(ps, cur, me, r) };
    }
    const E = chances(st, me, N), i = E.reduce((b, x, j) => x > E[b] + .004 || Math.abs(x - E[b]) <= .004 && ps[j] < ps[b] ? j : b, 0), x = E[i];
    if (!st.noTruco && NEXTV[st.value] && st.lastRaiser !== eu && !st.pedi[me + ":" + r] && meus + st.value < 12) {
      const nada = deles + st.value >= 12, ganhei1 = st.rw[0] === eu;   // se perder a mão já perde o jogo, pedir não custa nada
      if (nada && R() < .8 || x > (nv === 2 ? .8 : .74) && R() < .8 || x < .36 && R() < (nv === 2 ? .07 : .1) * (ganhei1 ? 1.8 : 1)) return { k: "truco" };
    }
    /* carta que não ganha a rodada pode ir coberta, para esconder o jogo */
    return { k: "play", i, down: r > 0 && top >= 0 && ps[i] <= top && w !== eu && R() < (nv === 2 ? .6 : .25) };
  }

  /* ---------- quem joga e o que fala ---------- */
  const A = n => `loja/a-${n}.webp`, RIV = [["caipira", "Caipira", "Fácil"], ["cauboi", "Caubói", "Médio"], ["rei", "King", "Difícil"]], EXT = ["pirata", "Pirata"], PAR = ["cavalheiro", "Cavalheiro"];
  const FALA = {
    truco: ["Truco, marreco!", "TRUCO! E aí, vai encarar?", "Truco! Quero ver coragem.", "É truco, meu chapa!", "Truuuuco, ladrão!"],
    sobe: ["Tá achando pouco?", "Então aumenta isso aí!", "Agora ficou bom!", "Não me provoca, não."],
    aceita: ["Pode vir!", "Tá aceito. Joga.", "Desce essa carta!", "Hipopótamo não corre."],
    corre: ["Hoje não, hein.", "Tô fora dessa.", "Leva, leva…", "Essa eu deixo."],
    ganha: ["Aprendeu?", "Essa foi bonita.", "Tá fácil hoje.", "Mais uma na conta!"],
    perde: ["Foi sorte.", "Eu deixei, tá?", "Volta aqui…", "Anota aí, vou cobrar."],
    zap: ["Olha o zap!", "Essa mata!", "Segura essa!"],
  }, FRASES = ["Boa!", "Foi blefe…", "Olha o zap!", "Tô de olho", "Joga logo!", "Que sorte!"];

  /* ---------- estado da tela ---------- */
  const novoT = () => ({ mode: null, st: null, me: 0, R: null, nv: 1, err: "", fl: {}, visto: 0, pago: "", bl: 0, k: null, cv: {}, mao: {}, desde: {}, alvo: 0, cheio: false });
  let T = novoT(), tmp = 0, vivo = false; const cfg = () => ({ nv: 1, n: 2, ...(lsGet("tr-cfg") || {}) }), poe = o => lsSet("tr-cfg", { ...cfg(), ...o });
  const on = () => T.mode === "online", manda = () => !on() || (T.R && T.R.host && T.cheio);
  const bot = p => !on() ? p !== 0 : !T.st.ids[p] || (T.st.n === 4 && T.desde[T.st.ids[p]] && Date.now() - T.desde[T.st.ids[p]] > 12000);
  const aqui = p => !on() || !T.st.ids[p] || T.R.players.some(x => x.id === T.st.ids[p]);
  const quem = p => {   // [imagem, nome]
    const st = T.st; if (on() && st.ids[p]) { const q = T.R.players.find(x => x.id === st.ids[p]); return [null, p === T.me ? "Você" : (q && q.n) || (st.nom || [])[p] || "Amigo", q ? q.a : null] }
    if (!on() && p === 0) return [null, "Você", profile && profile.avatar];
    const L = st.n === 2 ? [0, RIV[T.nv]] : [PAR, RIV[st.nv != null ? st.nv : T.nv], PAR, EXT], x = on() && p === 3 ? EXT : L[p] || PAR; return [A(x[0]), x[1]];
  };
  const rosto = (p, c = "") => { const [i, , a] = quem(p); return i ? `<span class="tk-av ${c}"><img src="${i}" alt=""></span>` : `<span class="tk-av av ${c}">${avatar(a)}</span>` };

  /* ---------- desenho das cartas ---------- */
  const NAIPE = { "♦": "M12 1.5 20.5 12 12 22.5 3.5 12z", "♥": "M12 21.5C5 15.6 2 12 2 8.2 2 5 4.4 2.8 7.2 2.8c2 0 3.7 1 4.8 2.9 1.1-1.9 2.8-2.9 4.8-2.9C19.6 2.8 22 5 22 8.2c0 3.8-3 7.4-10 13.3z", "♠": "M12 1.8C18 7 21.6 10.4 21.6 14.2c0 2.7-2 4.5-4.4 4.5-1.6 0-2.9-.7-3.8-2 .1 2.3.9 4.1 2.4 5.5H8.2c1.5-1.4 2.3-3.2 2.4-5.5-.9 1.3-2.2 2-3.8 2-2.4 0-4.4-1.8-4.4-4.5C2.4 10.4 6 7 12 1.8z", "♣": "M12 1.6a4.8 4.8 0 0 1 3.9 7.6 4.8 4.8 0 1 1-2.6 6.6c.1 2.6.9 4.8 2.5 6.4H8.2c1.6-1.6 2.4-3.8 2.5-6.4a4.8 4.8 0 1 1-2.6-6.6A4.8 4.8 0 0 1 12 1.6z" };
  const np = s => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAIPE[s]}"/></svg>`, FIG = { K: "rei", Q: "flores", J: "cauboi" };
  const carta = (c, cls = "", at = "", tag = "span") => { const m = T.st && c.r === T.st.man; return `<${tag} class="tk-c ${c.s === "♥" || c.s === "♦" ? "vm" : ""}${m ? " man" : ""} ${cls}" ${at}><i class="tk-q"><b>${c.r}</b>${np(c.s)}</i>${FIG[c.r] ? `<img class="tk-fg" src="loja/h-${FIG[c.r]}.webp" alt="">` : `<i class="tk-gr">${np(c.s)}</i>`}<i class="tk-q b"><b>${c.r}</b>${np(c.s)}</i>${m ? `<em>${MAN[c.s]}</em>` : ""}</${tag}>` };
  const verso = (cls = "") => `<span class="tk-c vs ${cls}"><img src="jogos/enzola.webp" alt=""></span>`;
  const balao = p => { const f = T.fl[p]; if (!f) return ""; const d = Date.now() - f.t; return d < 2600 ? `<span class="tk-fl${f.g ? " g" : ""}" style="animation-delay:-${d}ms">${esc(f.x)}</span>` : "" };

  /* ---------- telas ---------- */
  function paint() {
    const root = $("#tr-root"); if (!root) return; const st = T.st;
    if (!T.mode) return menu(root); if (!st) return salaHTML(root);
    if (on() && T.me < 0) { root.innerHTML = `<div class="ar-game msa">${mgRoomBar(T.R, "Truco", 'data-tr="leave"')}<section class="msa-c"><h3>A partida já começou</h3><p>Essa sala está com a mesa cheia. Espere a próxima partida aqui ou crie outra sala.</p></section></div>`; return }
    const me = T.me, n = st.n, eu = tm(me), my = st.hands[me] || [], r = st.rw.length, ord = Array.from({ length: n }, (_, i) => (me + i) % n), lug = n === 2 ? ["s", "n"] : ["s", "e", "n", "w"];
    const jogo = st.phase === "play", minha = jogo && !st.pending && st.turn === me, devo = jogo && st.pending && tm(st.pending.by) !== eu, onze = st.phase === "onze" && st.onze === eu;
    const pode = minha && !st.noTruco && NEXTV[st.value] && st.lastRaiser !== eu, prev = !st.table[r] && r > 0, show = st.table[r] || st.table[st.table.length - 1] || [];
    const ganhou = prev ? topo(show.map(c => forca(c, st.man))) : null, ult = T.novo;
    const nome = p => esc(quem(p)[1]), deles = st.n === 2 ? nome((me + 1) % 2) : "Eles", pl = v => `${v} ponto${v > 1 ? "s" : ""}`, hw = st.handWin, fora = on() ? ord.filter(p => !aqui(p)) : [];
    const msg = st.phase === "handEnd" ? (hw.w == null ? "Tudo empatado: ninguém marca" : hw.w === eu ? `${n === 2 ? "Você levou" : "Vocês levaram"} ${pl(hw.value)}` : `${deles} ${n === 2 ? "levou" : "levaram"} ${pl(hw.value)}`)
      : st.phase === "onze" ? (onze ? "Mão de onze: jogar valendo 3 ou correr?" : `${deles} ${n === 2 ? "está" : "estão"} decidindo a mão de onze`)
        : devo ? `${nome(st.pending.by)} pediu ${CALL[st.pending.val].toLowerCase()} Vale ${st.pending.val}` : st.pending ? "Esperando a resposta…" : minha ? (my.length ? "Sua vez: toque numa carta" : "Sua vez") : jogo ? `Vez: ${nome(st.turn)}` : "";
    const assento = (p, l) => { const k = (st.hands[p] || []).length; return `<div class="tk-j ${l}${jogo && !st.pending && st.turn === p ? " vez" : ""}${aqui(p) ? "" : " fora"}">${balao(p)}${rosto(p)}<b>${nome(p)}${st.mao === p ? `<i title="Começou a mão">mão</i>` : ""}</b><span class="tk-mo">${(onze && T.par && tm(p) === eu ? T.par.map(c => carta(c, "mini")) : Array.from({ length: k }, () => verso("mini"))).join("")}</span></div>` };
    const pont = t => `<span class="tk-tt" aria-hidden="true">${[0, 1, 2].map(g => `<i>${[0, 1, 2, 3].map(j => `<u class="${st.score[t] > g * 4 + j ? "on" : ""}"></u>`).join("")}</i>`).join("")}</span>`;
    root.innerHTML = `<div class="ar-game tk${n === 4 ? " dp" : ""}">${on() ? mgRoomBar(T.R, "Truco", 'data-tr="leave"') : mgHud("Truco do Enzola", [], `<button class="btn ghost sm" data-tr="menu">Sair</button>`)}
      <div class="tk-pl"><div><small>${n === 2 ? "Você" : "Nós"}</small><b>${st.score[eu]}</b>${pont(eu)}</div><div class="tk-vl${st.value > 1 ? " q" : ""}"><small>${st.noTruco ? (st.score[0] === st.score[1] ? "mão de ferro" : "mão de onze") : "a mão vale"}</small><b>${st.value}</b></div><div><small>${n === 2 ? nome((me + 1) % 2) : "Eles"}</small><b>${st.score[1 - eu]}</b>${pont(1 - eu)}</div></div>
      <div class="ar-stage tk-mesa"><div class="tk-vr"><small>Vira</small>${carta(st.vira, "mini")}<small>Manilha <b>${st.man}</b></small></div>
        <div class="tk-rd" aria-label="Rodadas">${[0, 1, 2].map(i => { const w = st.rw[i]; return `<i class="${w == null ? "" : w === -1 ? "e" : w === eu ? "v" : "d"}">${w == null ? i + 1 : w === -1 ? "=" : w === eu ? "✓" : "✕"}</i>` }).join("")}</div>
        ${ord.slice(1).map((p, i) => assento(p, lug[i + 1])).join("")}
        <div class="tk-ct">${ord.map((p, i) => { const c = show[p]; if (!c) return `<span class="tk-p ${lug[i]} vz"></span>`; const nv = ult && ult.p === p && ult.r === (st.table[r] ? r : st.table.length - 1) ? " cai" : ""; return `<span class="tk-p ${lug[i]}${nv}${prev ? (ganhou[1] === p && ganhou[0] !== -1 ? " win" : " ant") : ""}">${c.down ? verso() : carta(c)}</span>` }).join("")}</div>
        <p class="tk-ms${minha || devo || onze ? " on" : ""}" aria-live="polite">${msg}</p>
        <div class="tk-eu">${balao(me)}${my.map((c, i) => carta(c, `${minha ? "pode" : ""}${T.cob ? " cob" : ""}${ult && ult.da ? " da" : ""}`, `data-tr-play="${i}" style="--i:${i - (my.length - 1) / 2};--d:${i}" aria-label="Jogar ${c.r} de ${SUN[c.s]}${c.r === st.man ? ", manilha" : ""}${T.cob ? ", coberta" : ""}"${minha ? "" : " disabled"}`, "button")).join("")}</div>
        
        ${st.phase === "over" ? `<div class="tk-fim">${T.fim ? AK.over(T.fim, { t: st.over === eu ? (n === 2 ? "Você venceu!" : "Sua dupla venceu!") : "Não foi dessa vez", sub: `${st.over === eu ? "vitória" : "derrota"} por ${st.score[eu]} a ${st.score[1 - eu]}`, again: T.dia ? `data-ak="sairdia"` : on() && !T.R.host ? "disabled" : `data-tr="again"`, nx: on() && !T.R.host ? "Quem criou a sala começa a próxima" : "" }) : ""}</div>` : ""}</div>
      ${fora.length && st.phase !== "over" ? `<p class="tk-cai">${fora.map(nome).join(" e ")} ${fora.length > 1 ? "caíram" : "caiu"}. ${n === 4 ? "O computador joga até voltar." : "A partida espera a volta pela sala " + esc(T.R.code) + "."}</p>` : ""}
      <div class="tk-ac">${devo ? `<button class="btn" data-tr-a="accept">Aceitar</button>${NEXTV[st.pending.val] ? `<button class="btn tk-tr" data-tr-a="raise">${CALL[NEXTV[st.pending.val]]}</button>` : ""}<button class="btn ghost" data-tr-a="run">Correr</button>` : ""}
        ${onze ? `<button class="btn" data-tr-o="1">Jogar valendo 3</button><button class="btn ghost" data-tr-o="0">Correr</button>` : ""}
        ${pode ? `<button class="btn tk-tr" data-tr="truco">${CALL[NEXTV[st.value]]}</button>` : ""}${minha && r > 0 && my.length ? `<button class="btn ghost" data-tr="cob" aria-pressed="${!!T.cob}">${T.cob ? "Jogar aberta" : "Jogar coberta"}</button>` : ""}
        ${st.phase === "handEnd" && manda() ? `<button class="btn" data-tr="next">Próxima mão</button>` : ""}${on() && jogo ? `<button class="btn ghost" data-tr="falar" aria-expanded="${!!T.fala}">Falar</button>` : ""}</div>
      ${T.fala && on() ? `<div class="tk-frs">${FRASES.map((f, i) => `<button class="chip" data-tr-f="${i}">${f}</button>`).join("")}</div>` : ""}${AK.strip("truco")}</div>`;
    T.novo = null;
  }
  function menu(root) {
    if (AK.dia) { const d = MZ.dia("truco"); if (d.fim) { root.innerHTML = MZ.diaFeito("truco", "Truco do Enzola", d.pts); return } return joga(null, d.st) }
    const c = cfg(), s = MZ.salvo("truco"), sl = MZ.sala("truco");
    root.innerHTML = MZ.menu({ id: "truco", tit: "Truco do Enzola", err: T.err, cont: s && [`${s.st.score[0]} a ${s.st.score[1]} contra ${s.st.n === 4 ? RIV[s.nv][1] + " e " + EXT[1] : RIV[s.nv][1]}`, 'data-tr="volta"'], sala: sl && [sl.c, `data-tr="sala"`], amigos: "Um contra um ou em duplas. Se faltar gente, o computador completa a mesa.",
      corpo: `${MZ.rivais("data-tr-nv", RIV.map(([i, nm, nv]) => [A(i), nm, nv]), c.nv)}${MZ.opcoes("Mesa", "data-tr-n", [[2, "Um contra um"], [4, "Duplas"]], c.n)}<button class="btn msa-go" data-tr="cpu">Dar as cartas</button>` });
  }
  function salaHTML(root) {
    const R = T.R, P = R.players, h = R.host, n = T.n || 2, outros = P.slice(1, 4); if (n === 4) T.alvo %= 3;
    const par = T.alvo < outros.length ? outros[T.alvo].n : "Computador";
    root.innerHTML = `<div class="ar-game msa">${mgRoomBar(R, "Truco", 'data-tr="leave"')}<section class="msa-c msa-sl"><h3>Sala ${esc(R.code)}</h3><div class="mg-pl">${P.map(p => `<span class="mg-p${p.id === user.id ? " me" : ""}"><span class="av xs">${avatar(p.a)}</span>${esc(p.n)}</span>`).join("")}</div>
      ${h ? `${MZ.opcoes("Mesa", "data-tr-sn", [[2, "Um contra um"], [4, "Duplas"]], n)}${n === 4 ? `<div class="msa-op"><span>Sua dupla</span><div><button data-tr="par" aria-pressed="true">${esc(par)}${outros.length ? " · trocar" : ""}</button></div></div>` : ""}<button class="btn msa-go" data-tr="comeca"${P.length < 2 ? " disabled" : ""}>${P.length < 2 ? "Esperando um amigo entrar" : "Começar"}</button>${n === 2 && P.length > 2 ? `<p>Com ${P.length} pessoas, prefira Duplas para todo mundo jogar.</p>` : ""}` : `<p>${P.length ? "Quem criou a sala escolhe a mesa e começa a partida." : "Entrando na sala…"}</p>`}</section></div>`;
  }

  /* ---------- andamento ---------- */
  function joga(o, volta) {   // contra o computador. volta: partida guardada
    clearTimeout(tmp); const d = AK.dia, c = d ? { nv: 1, n: 2 } : o || cfg(); T = novoT(); T.mode = "cpu"; T.dia = d; T.nv = c.nv; AK.start("truco");
    if (volta) { T.st = volta; T.visto = volta.eid } else T.st = newGame(c.n, { nv: c.nv, ...(d ? { sem: Math.floor(AK.rnd()() * 1e9) } : {}) });
    if (volta && !d && o) T.bl = o.bl || 0; after();
  }
  const diz = (p, k, g) => { const L = FALA[k]; T.fl[p] = { x: g || L[Math.floor(Math.random() * L.length)], t: Date.now(), g: k === "truco" || k === "sobe" }; setTimeout(() => { if (vivo && T.fl[p] && Date.now() - T.fl[p].t > 2500) { delete T.fl[p]; document.querySelectorAll(".tk-fl").forEach(x => { if (getComputedStyle(x).opacity === "0") x.remove() }) } }, 2700) };
  /* o que aconteceu desde a última tela: sons, falas e missões */
  function eventos() {
    const st = T.st, eu = tm(T.me); let som = null;
    for (const e of st.ev) {
      if (e.id <= T.visto) continue; T.visto = e.id; const b = e.p != null && e.p !== T.me && (!on() || !st.ids[e.p]);
      if (e.k === "da") { T.novo = { da: 1 }; T.cob = false; T.fr = null; som = "vira" }
      else if (e.k === "joga") { T.novo = { p: e.p, r: e.r }; som = e.m ? "ouro" : "quebra"; if (e.p === T.me && e.m) T.man = st.gid + st.hn; if (b && e.m && Math.random() < .5) diz(e.p, "zap"); if (e.m) AK.vib(25) }
      else if (e.k === "truco") { som = "poder"; AK.vib([40, 40, 80]); diz(e.p, e.v > 3 ? "sobe" : "truco", b ? (e.v > 3 ? CALL[e.v] + " " + FALA.sobe[Math.floor(Math.random() * 4)] : "") : CALL[e.v]); if (e.p === T.me) AK.add("pede") }
      else if (e.k === "aceita") { som = "junta"; diz(e.p, "aceita", b ? "" : "Aceito!") }
      else if (e.k === "corre") { som = "pulo"; diz(e.p, "corre", b ? "" : "Corro…"); if (e.by === T.me) { AK.add("corre"); if (T.fraca === st.gid + st.hn) { AK.add("blefe"); T.bl++ } } }
      else if (e.k === "rod" && e.w !== -1) som = e.w === eu ? "ponto" : som;
      else if (e.k === "mao" && e.w != null) {
        if (e.w === eu) { AK.add("mao"); AK.max("vale", e.v); if (T.man === st.gid + st.hn) AK.add("manil"); som = "mundo" } else som = "bate";
        for (let p = 0; p < st.n; p++) if (p !== T.me && (!on() || !st.ids[p]) && !T.fl[p] && Math.random() < .55) diz(p, tm(p) === e.w ? "ganha" : "perde");
      }
      else if (e.k === "fala" && FRASES[e.i]) diz(e.p, "", FRASES[e.i]);
    }
    if (som) AK.snd(som);
  }
  function fimJogo() {
    const st = T.st, eu = tm(T.me), v = st.over === eu, nv = T.nv, chave = "tr-pago"; if (T.pago === st.gid) return; T.pago = st.gid;
    const ja = on() && lsGet(chave) === st.gid; if (on()) lsSet(chave, st.gid);
    AK.add("fim"); if (v) { AK.add("vit"); if (st.score[1 - eu] <= 3) AK.add("lavada"); if (st.n === 4) AK.add("dup"); if (!on()) { if (nv >= 1) AK.add("vmed"); if (nv === 2) AK.add("vdif") } }
    const pts = Math.round((st.score[eu] * 8 + (v ? 100 + (12 - st.score[1 - eu]) * 10 : 0) + Math.min(4, T.bl) * 15) * [1, 1.5, 2][nv]);
    T.fim = AK.end("truco", pts, { rank: !on(), src: "truco", coins: !v || ja ? 0 : on() ? 18 : [8, 12, 16][nv] });
    if (T.dia) MZ.poeDia("truco", { fim: 1, pts, st: null }); else if (!on()) MZ.limpa("truco"); AK.snd(v ? "vitoria" : "bate");
  }
  function after() {
    const st = T.st; if (!st) return paint(); eventos(); if (st.phase === "over" && T.me >= 0) fimJogo();
    if (!on() && st.phase !== "over") T.dia ? MZ.poeDia("truco", { st }) : MZ.guarda("truco", { st, nv: T.nv, bl: T.bl });
    if (manda() && on()) publica(); paint(); passo();
  }
  /* a vez do computador (ou de quem caiu, nas duplas) */
  function passo() {
    clearTimeout(tmp); const st = T.st; if (!vivo || !st || !manda() || st.phase === "over") return;
    if (on() && st.n === 2 && !(aqui(0) && aqui(1))) return;
    const faz = (p, a, ms) => { const e0 = st.eid; tmp = setTimeout(() => { if (T.st !== st || st.eid !== e0) return; act(st, p, a || pensa(p)); after() }, ms) };
    const pensa = p => { const a = cpuThink(st, p, on() ? 1 : T.nv) || { k: "play", i: 0 }; if (a.k === "truco") st.pedi[p] = st.pedi[p + ":" + st.rw.length] = 1; return a };
    if (st.phase === "handEnd") return faz(0, { k: "next" }, 3600);
    const time = st.phase === "onze" ? st.onze : st.pending ? 1 - tm(st.pending.by) : null;
    if (time != null) { const L = Array.from({ length: st.n }, (_, p) => p).filter(p => tm(p) === time); if (L.every(bot)) faz(L.sort((a, b) => Math.max(0, ...st.hands[b].map(c => pow(c, st.man))) - Math.max(0, ...st.hands[a].map(c => pow(c, st.man))))[0], null, 1300); else if (on()) tmp = setTimeout(passo, 3000); return }
    if (bot(st.turn)) faz(st.turn, null, !st.table[st.rw.length] && st.rw.length ? 1500 : 850); else if (on() && !aqui(st.turn)) tmp = setTimeout(passo, 2000);
  }
  function doAct(a) {
    const st = T.st; if (a.k === "truco") { const h = [...st.hands[T.me], ...st.table.map(t => t[T.me]).filter(Boolean)]; T.fraca = h.every(c => c.down || pow(c, st.man) < 8) ? st.gid + st.hn : null }
    if (manda()) { const e = act(st, T.me, a); if (e) return toast(e); after() } else T.R.send("act", a);
  }

  /* ---------- online ---------- */
  /* mesa sem as cartas: é só isto que vai para todo mundo */
  function publica(soEles) { const st = T.st, { hands, sem, pedi, ...pub } = st; pub.hc = hands.map(h => h.length); T.R.state = pub; T.R.send("st", { st: pub }); if (T.ult !== st.gid + st.hn + st.phase || soEles) { T.ult = st.gid + st.hn + st.phase; maos() } MZ.poeSala("truco", T.R.code, { st }) }
  async function maos(so) {
    const st = T.st; if (!T.k) return;
    for (let p = 0; p < st.n; p++) { const id = st.ids[p]; if (!id || id === user.id || so && id !== so || !T.cv[id]) continue; try { const m = await MZ.fecha(T.k, T.cv[id], { g: st.gid, n: st.hn, h: st.hands[p], t: st.table.map(t => t[p]).filter(Boolean).length, par: st.phase === "onze" && st.n === 4 && tm(p) === st.onze ? st.hands[(p + 2) % 4] : null }); if (T.R) T.R.send("ev", { k: "mao", para: id, m }) } catch (e) { } }
  }
  function monta(pub) {   // a mesa vista por quem não é o anfitrião
    const st = { ...pub, hands: pub.hc.map(q => Array(q).fill(null)) }, M = T.mao; T.st = st; T.me = st.ids.indexOf(user.id);
    if (T.me >= 0) { const jogadas = new Set(st.table.map(t => t[T.me]).filter(c => c && !c.down).map(c => c.r + c.s)), h = M.g === st.gid && M.n === st.hn ? M.h.filter(c => !jogadas.has(c.r + c.s) && !(T.cobs || []).includes(c.r + c.s + st.gid + st.hn)) : []; st.hands[T.me] = h.slice(0, st.hc[T.me]); T.par = M.g === st.gid && M.n === st.hn ? M.par : null }
  }
  async function online(code) {
    clearTimeout(tmp); if (T.R) T.R.leave(); T = novoT(); T.mode = "online"; const meu = T, c = code || MG_CODE(), g = MZ.sala("truco"), velho = g && g.c === c && g.v ? g.v.st : null;
    const chave = para => { if (T === meu && T.k) R.send("ev", { k: "chave", p: T.k.pub, r: !!para }) };
    const R = T.R = mgRoom("truco", c, {
      max: 4,
      onPlayers: pl => {
        if (T !== meu) return; const ag = Date.now(); if (T.st) for (const id of T.st.ids) if (id) { if (pl.some(p => p.id === id)) delete T.desde[id]; else T.desde[id] = T.desde[id] || ag }
        if (!R.host) { T.cheio = false; chave() } else if (!T.cheio) assume();
        paint(); passo();
      },
      onState: pub => { if (T !== meu || R.host && T.cheio) return; const novo = !T.st || T.st.gid !== pub.gid; if (novo) { T.fim = null; T.bl = 0; AK.start("truco"); T.visto = pub.over != null ? pub.eid : Math.max(0, pub.eid - 1) } monta(pub); MZ.poeSala("truco", c, null); after(); if (T.me >= 0 && T.st.hands[T.me].length < pub.hc[T.me]) chave() },
      onAct: (a, de) => { if (T !== meu || !manda() || !T.st) return; const p = T.st.ids.indexOf(de); if (p < 0) return; if (a.k === "fala") { ev(T.st, { k: "fala", p, i: a.i | 0 }); return after() } if (a.k === "next") return; if (!act(T.st, p, a)) after(); else maos(de) },
      onEv: async (m, de) => {
        if (T !== meu) return;
        if (m.k === "chave") { T.cv[de] = m.p; if (T.cheio && T.st) maos(de) }
        else if (m.k === "mao" && m.para === user.id && T.k) { try { const o = await MZ.abre(T.k, m.m); if (T !== meu) return; T.mao = o; if (T.st && !T.cheio && T.R.state) { monta(T.R.state); paint() } } catch (e) { } }
      },
      onError: () => { if (T !== meu) return; T = novoT(); T.err = "Não consegui entrar na sala. Confira o código ou tente de novo."; paint() },
      onFull: () => { if (T !== meu) return; R.leave(); T = novoT(); T.err = "Essa sala já está cheia."; paint() },
    });
    /* virou anfitrião: com a partida guardada neste aparelho, segue de onde parou; sem ela, as cartas são dadas de novo */
    function assume() {
      const pub = R.state; if (!pub) { if (velho && velho.over == null && velho.ids.includes(user.id) && !T.esp) { T.esp = setTimeout(() => { if (T === meu && R.host && !T.st && !R.state) { T.st = velho; T.me = velho.ids.indexOf(user.id); T.cheio = true; T.visto = velho.eid; AK.start("truco"); after() } }, 1800) } return }
      if (pub.over != null) { monta(pub); T.cheio = true; return } if (pub.n === 2 && R.players.length < 2) return;
      const vai = () => { if (T !== meu || !R.host || T.cheio) return; const st = { ...R.state, hands: [] }; delete st.hc; st.mao = (st.mao + st.n - 1) % st.n; if (velho && velho.gid === st.gid && velho.hn === st.hn) { T.st = velho } else { newHand(st); T.st = st; toast("A conexão caiu: as cartas foram dadas de novo.") } T.me = T.st.ids.indexOf(user.id); T.cheio = true; after() };
      pub.n === 2 ? vai() : setTimeout(vai, 5000);
    }
    MZ.poeSala("truco", c, velho ? { st: velho } : null); paint(); try { const k = await MZ.chaves(); if (T === meu) { T.k = k; chave() } } catch (e) { }
  }
  function comeca() {
    const R = T.R, n = T.n || 2, P = R.players, o = P.slice(1, 4); if (!R.host || P.length < 2) return; let ids, nom;
    if (n === 2) ids = [P[0], P[1]]; else { const L = [o[0], o[1], o[2]], par = L.splice(T.alvo, 1)[0]; if (!L[0]) L.reverse(); ids = [P[0], L[0], par, L[1]] }
    nom = ids.map(p => p ? p.n : null); T.st = newGame(n, { ids: ids.map(p => p ? p.id : null), nom, nv: 1 }); T.me = 0; T.cheio = true; T.visto = 0; T.fim = null; T.bl = 0; AK.start("truco"); after();
  }
  const sai = () => { clearTimeout(tmp); if (T.R) T.R.leave() };
  function mount(el) {
    sai(); el.innerHTML = `<div id="tr-root"></div>`; vivo = true; T = novoT(); AK.carrega();
    if (window.mgPending && window.mgPending.game === "truco") { const c = window.mgPending.code; window.mgPending = null; online(c); return }
    paint();
  }
  document.addEventListener("click", e => {
    if (!$("#tr-root")) return; let b; const st = T.st;
    if ((b = e.target.closest("[data-tr-play]"))) { if (!st || st.phase !== "play" || st.pending || st.turn !== T.me) return; const i = +b.dataset.trPlay, c = st.hands[T.me][i]; if (!c) return; const down = !!T.cob && st.rw.length > 0; if (on() && !manda()) { if (T.env === st.eid) return; T.env = st.eid; if (down) (T.cobs = T.cobs || []).push(c.r + c.s + st.gid + st.hn) } T.cob = false; doAct({ k: "play", i, down }); return }
    if ((b = e.target.closest("[data-tr-a]"))) return doAct({ k: "resp", a: b.dataset.trA });
    if ((b = e.target.closest("[data-tr-o]"))) return doAct({ k: "onze", play: b.dataset.trO === "1" });
    if ((b = e.target.closest("[data-tr-nv]"))) { poe({ nv: +b.dataset.trNv }); return paint() }
    if ((b = e.target.closest("[data-tr-n]"))) { poe({ n: +b.dataset.trN }); return paint() }
    if ((b = e.target.closest("[data-tr-sn]"))) { T.n = +b.dataset.trSn; return paint() }
    if ((b = e.target.closest("[data-tr-f]"))) { T.fala = false; const i = +b.dataset.trF; if (manda()) { ev(st, { k: "fala", p: T.me, i }); after() } else { T.R.send("act", { k: "fala", i }); paint() } return }
    if (e.target.closest("[data-mg-create='truco']")) return online();
    if (!(b = e.target.closest("[data-tr]"))) return; const a = b.dataset.tr;
    if (a === "cpu") { MZ.limpa("truco"); joga() }
    else if (a === "volta") { const s = MZ.salvo("truco"); if (s) joga({ nv: s.nv, bl: s.bl }, s.st); else paint() }
    else if (a === "sala") online(MZ.sala("truco").c);
    else if (a === "truco") doAct({ k: "truco" });
    else if (a === "cob") { T.cob = !T.cob; paint() } else if (a === "falar") { T.fala = !T.fala; paint() }
    else if (a === "next" && manda()) { act(st, 0, { k: "next" }); after() }
    else if (a === "again") { if (!on()) joga({ nv: T.nv, n: st.n }); else if (T.R.host) { T.st = null; paint(); if (T.R.players.length >= 2 && st.n === 2) comeca() } }
    else if (a === "par") { T.alvo = (T.alvo + 1) % 3; paint() } else if (a === "comeca") comeca();
    else if (a === "menu" || a === "leave") { const acabou = !st || st.over != null; if (T.R && acabou) MZ.poeSala("truco", null); sai(); if (AK.dia) AK.sair(); else AK.sair(); T = novoT(); paint() }
  });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='truco']"); if (!f) return; e.preventDefault(); const c = MZ.codigo(f); if (!c) { T.err = "O código tem 5 letras ou números."; paint(); return } online(c) });
  AR_EXT.truco = { mount, stop() { vivo = false; sai(); AK.sair(); T = novoT() }, get dbg() { return T } };
  window.trRules = { newGame, act, handWinner, pow, cpuThink, topo };
})();
