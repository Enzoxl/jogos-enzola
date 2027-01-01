/* Jogos Enzola — Termo Duelo (Minigames): de 2 a 6 pessoas, a mesma palavra para todo mundo, ao vivo.
   Quem acerta primeiro leva a rodada; quem chega ao número de rodadas combinado leva a partida.
   Modos: clássico (1 palavra, 6 tentativas), Dueto (2 palavras, 7) e Labum (palavras do nosso universo).
   Cada aparelho avisa as CORES das suas tentativas (nunca as letras). O líder da sala (grupo-base.js) decide a rodada.
   Quem sai e volta continua com as tentativas que já gastou. Só entram palavras que existem (termo-palavras.js). */
(function () {
  const MODO = { classico: ["Clássico", 1, 6], dueto: ["Dueto", 2, 7], labum: ["Labum", 1, 6] }, LAB = "lagoa barro nadar boiar capim dente filho manga fruta grama mario sonic zelda kirby crash spyro limbo gamer pixel skins coins album festa pizza memes noite praia salve labum pingo bagre nerds copas mitos lagos rodar tacos jogos fases chefe vidas pulos moeda dados torre bispo peoes xeque damas truco navio radar lance sorte bonus chave porta troca baile combo tiros mapas level vitor nivel ranks".split(" ");
  let S = null, err = "", vivo = false, tq = 0, rv = -1, treme = 0;
  const cfg = () => ({ modo: "classico", alvo: 2, t: 0, ...(lsGet("td-cfg") || {}) }), poe = o => lsSet("td-cfg", { ...cfg(), ...o }), sem = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  /* a palavra viaja embaralhada, para não aparecer escrita no meio das mensagens */
  const esconde = w => [...w].map((c, i) => String.fromCharCode(97 + (c.charCodeAt(0) - 97 + 7 + i * 3) % 26)).reverse().join(""), mostra = w => [...w].reverse().map((c, i) => String.fromCharCode(97 + ((c.charCodeAt(0) - 97 - 7 - i * 3) % 26 + 26) % 26)).join("");
  const lista = m => m === "labum" ? LAB : TM_WORDS.map(sem).filter(w => /^[a-z]{5}$/.test(w)), existe = w => TM_ACEITA.has(w) || LAB.includes(w);
  const pal = () => S.st.pal.map(mostra), max = () => MODO[S.st.modo][2], eu = () => S.p[user.id], nome = id => { const p = S.R.players.find(p => p.id === id); return id === user.id ? "Você" : p ? p.n : (S.st.nomes || {})[id] || "Jogador" };
  const K = () => `td-l:${S.R.code}:${S.st.j}:${S.st.rod}`, resolvida = (ls, w) => { const i = ls.indexOf(w); return i < 0 ? null : i };

  /* ---------- líder ---------- */
  const pub = o => S.R.pub({ ...S.st, ...o });
  function rodada(nova) {
    const v = S.st, c = nova || !v ? cfg() : v, us = v ? v.us || [] : [], L = lista(c.modo).filter(w => !us.includes(w)), n = MODO[c.modo][1], pal = []; while (pal.length < n) { const w = (L.length > n ? L : lista(c.modo))[Math.floor(Math.random() * (L.length > n ? L.length : lista(c.modo).length))]; if (!pal.includes(w)) pal.push(w) }
    S.R.pub({ j: nova || !v ? Math.random().toString(36).slice(2, 8) : v.j, f: "jogo", rod: nova || !v ? 1 : v.rod + 1, modo: c.modo, alvo: c.alvo, t: c.t, pal: pal.map(esconde), us: [...us, ...pal].slice(-200), vit: nova || !v ? {} : v.vit, hist: nova || !v ? [] : v.hist, nomes: { ...(nova || !v ? {} : v.nomes), ...Object.fromEntries(S.R.players.map(p => [p.id, p.n])) }, quem: S.R.players.map(p => p.id), ok: {}, gan: null, ate: c.t ? Date.now() + c.t * 1000 : null });
  }
  function acaba(gan) {   // gan: quem levou a rodada, ou null
    const st = S.st, vit = { ...st.vit }; if (gan) vit[gan] = (vit[gan] || 0) + 1; const fimJ = gan && vit[gan] >= st.alvo; pub({ f: fimJ ? "fim" : "res", gan, vit, hist: [...st.hist, gan], p: Object.fromEntries(Object.entries(S.p).map(([id, p]) => [id, { n: p.c.length, g: p.g }])), ok: {}, ate: fimJ ? null : Date.now() + 12000 });
  }
  function julga() {
    const st = S.st; if (!S.R.host || !st || st.f !== "jogo") return; const g = Object.entries(S.p).filter(([, p]) => p.r === st.rod && p.g).sort((a, b) => a[1].ms - b[1].ms)[0]; if (g) return acaba(g[0]);
    const aqui = st.quem.filter(id => S.R.players.some(p => p.id === id)), falta = aqui.filter(id => !(S.p[id] && S.p[id].r === st.rod && S.p[id].fim)); if (!aqui.length) return; if (!falta.length) return acaba(null);
    /* só falta gente parada: os outros não esperam para sempre */
    if (falta.length < aqui.length && !st.ult || aqui.length === 1 && st.quem.length > 1 && !st.ult) { const fim = Date.now() + (aqui.length === 1 ? 30000 : 90000); if (!st.ate || st.ate > fim) pub({ ate: fim, ult: 1 }) }
  }
  function tick() {
    if (!S || !vivo || !S.st) return; const st = S.st, e = document.querySelector("[data-td-t]"); if (e && st.ate) { const r = Math.max(0, Math.ceil((st.ate - Date.now()) / 1000)), t = st.f === "jogo" ? Math.floor(r / 60) + ":" + String(r % 60).padStart(2, "0") : r; if (e.textContent !== String(t)) e.textContent = t; e.classList.toggle("pouco", st.f === "jogo" && r <= 15) }
    if (S.R.host && st.ate && Date.now() >= st.ate) st.f === "jogo" ? acaba(null) : st.f === "res" && rodada();
  }
  function evento(p, de) {
    const st = S.st; if (p.k === "lin") { S.p[de] = { r: p.r, c: p.c, fim: p.fim, g: p.g, ms: p.ms }; if (st && p.r === st.rod) { lado(); julga() } return }
    if (p.k === "quem") return avisa(); if (!S.R.host || !st) return; if (p.k === "ok" && st.f === "res") { st.ok = { ...st.ok, [de]: 1 }; S.R.players.every(q => st.ok[q.id]) ? rodada() : pub({}) }
  }

  /* ---------- todos ---------- */
  function estado(st) {
    const v = S.st; S.st = st; const nova = !v || v.j !== st.j || v.rod !== st.rod;
    if (nova) { const g = lsGet(K()); S.ls = (g && g.ls) || []; S.t0 = (g && g.t0) || Date.now(); S.cur = ""; S.p = Object.fromEntries(Object.entries(S.p).filter(([, p]) => p.r === st.rod && v && v.j === st.j)); rv = -1; if (!v || v.j !== st.j) { AK.start("termo-duelo"); S.res = null; S.p = {}; if (st.quem.length > 2) AK.max("tres", 1) } lsSet(K(), { ls: S.ls, t0: S.t0 }); avisa(); S.R.send("ev", { k: "quem" }); if (st.f === "jogo") AK.snd("mundo") }
    if (v && v.f === "jogo" && st.f !== "jogo" && !nova) { const g = st.gan === user.id; AK.snd(g ? "vitoria" : "bate"); if (g) { AK.add("rodv"); if (st.modo === "dueto") AK.add("vdue") } }
    if (st.f === "fim" && (!v || v.f !== "fim" || v.j !== st.j)) fim(); paint(); julga();
  }
  const estou = () => S.st.quem.includes(user.id), acabou = () => { const P = pal(), g = P.every(w => S.ls.includes(w)); return [g || S.ls.length >= max(), g] };
  function avisa() { if (!S.st || S.st.f !== "jogo" || !estou()) return; const P = pal(), [fim, g] = acabou(), m = { k: "lin", r: S.st.rod, c: S.ls.map(l => P.map((w, i) => { const s = resolvida(S.ls, w); return s != null && S.ls.indexOf(l) > s ? "" : tmEval(l, w) }).join("|")), fim, g, ms: S.ms || Date.now() - S.t0 }; S.p[user.id] = m; S.R.send("ev", m) }
  function tecla(l) {
    if (!S || !S.st || S.st.f !== "jogo" || !estou() || acabou()[0]) return; if (l === "⌫") S.cur = S.cur.slice(0, -1); else if (l !== "↵") { if (S.cur.length < 5) S.cur += l }
    else {
      const ruim = S.cur.length < 5 ? "Faltam letras." : !existe(S.cur) ? "Essa palavra não está na lista." : S.ls.includes(S.cur) ? "Você já tentou essa." : ""; if (ruim) { treme = 1; toast(ruim); AK.snd("raspao"); return paint() }
      S.ls.push(S.cur); S.cur = ""; rv = S.ls.length - 1; S.ms = Date.now() - S.t0; lsSet(K(), { ls: S.ls, t0: S.t0 }); const P = pal(), [, g] = acabou(); AK.snd(P.includes(S.ls[rv]) ? "ouro" : "junta", 2); if (g) { AK.add("ac"); const n = S.ls.length - (P.length - 1); if (P.length === 1) { if (n <= 3) AK.max("rap", 1); if (n <= 2) AK.max("dois", 1) } } avisa(); julga();
    }
    paint();
  }
  function fim() {
    const st = S.st, v = st.gan === user.id, n = Object.keys(st.nomes).length, ja = lsGet("td-pago") === st.j; lsSet("td-pago", st.j); if (S.fim === st.j || !estou()) return; S.fim = st.j; AK.add("fim");
    const perdi = st.hist.filter(x => x !== user.id).length; if (v) { AK.add("vit"); if (st.alvo > 1) AK.add("serie"); if (st.alvo === 3 && !perdi) AK.add("limpo"); if (n >= 4) AK.add("v4") }
    const tot = st.hist.filter(x => x === user.id).length; S.res = AK.end("termo-duelo", Math.round(700 * tot / Math.max(1, st.hist.length) + (v ? 200 + (st.alvo - 1) * 50 : 0)), { rank: n > 1, src: "termo_mais", coins: ja ? 0 : v ? 12 : 3 });
  }
  function entra(code) {
    sai(); const c = code || MG_CODE(), g = MZ.sala("termo-duelo"), velho = g && g.c === c && g.v; S = { st: null, p: {}, ls: [], cur: "", R: null }; const E = S;
    const R = S.R = GR.grupo("termo-duelo", c, {
      max: 6, onPlayers: () => { if (S === E) { paint(); julga() } }, onEntrou: () => { if (S === E) avisa() }, onState: st => { if (S !== E) return; MZ.poeSala("termo-duelo", c, st.f === "fim" ? null : st); estado(st) }, onEv: (p, de) => { if (S === E) evento(p, de) },
      onLider: () => { if (S !== E) return; if (!S.st && velho && velho.f) R.pub({ ...velho, ate: velho.ate ? Date.now() + 30000 : null }); else if (S.st) { pub({ ate: S.st.ate ? Math.max(S.st.ate, Date.now() + 1500) : null }); R.send("ev", { k: "quem" }) } },
      onError: () => { if (S !== E) return; S = null; err = "Não consegui entrar na sala. Confira o código ou tente de novo."; paint() }, onFull: () => { R.leave(); if (S !== E) return; S = null; err = "Essa sala está cheia: são até 6 pessoas."; paint() },
    });
    err = ""; if (!velho) MZ.poeSala("termo-duelo", c, null); paint();
  }

  /* ---------- telas ---------- */
  const mini = p => { const n = MODO[S.st.modo][1], M = max(), c = p && p.r === S.st.rod ? p.c : []; return `<span class="td-mi n${n}">${Array.from({ length: n }, (_, k) => `<span>${Array.from({ length: M }, (_, i) => { const x = c[i] ? c[i].split("|")[k] : ""; return `<i>${[0, 1, 2, 3, 4].map(q => `<u class="${x[q] || ""}"></u>`).join("")}</i>` }).join("")}</span>`).join("")}</span>` };
  const gente = () => { const st = S.st; return GR.gente(S.R, p => { const q = S.p[p.id], a = q && q.r === st.rod; return `<em>${st.vit[p.id] || 0} de ${st.alvo}</em>${p.id === user.id ? "" : mini(q)}<small>${!st.quem.includes(p.id) ? "Entra na próxima" : a && q.g ? "Acertou" : a && q.fim ? "Sem tentativas" : a && q.c.length ? `${q.c.length}ª tentativa` : st.f === "jogo" ? "Pensando" : "Sem palpites"}</small>` }, { cls: "td-g", classe: p => st.gan === p.id ? "ok" : "" }) };
  const lado = () => { const e = $("#td-g"); if (e) e.innerHTML = gente() };
  function quadro() {
    const P = pal(), M = max(); return `<div class="tx-boards td-q n${P.length}">${P.map(w => {
      const sol = resolvida(S.ls, w); let h = `<div class="tx-board${sol != null ? " ok" : ""}">`; for (let r = 0; r < M; r++) { const f = r < S.ls.length && (sol == null || r <= sol), x = f ? S.ls[r] : r === S.ls.length && sol == null ? S.cur : "", ev = f ? tmEval(x, w) : ""; h += `<div class="tx-r${rv === r && f ? " rv" : ""}${treme && r === S.ls.length && sol == null ? " bump" : ""}">${[0, 1, 2, 3, 4].map(k => `<span class="tm-t ${f ? ev[k] : x[k] ? "fill" : ""}" style="--d:${k * .12}s">${(x[k] || "").toUpperCase()}</span>`).join("")}</div>` } return h + "</div>";
    }).join("")}</div>`;
  }
  function teclado() {
    const P = pal(), ord = { x: 1, y: 2, g: 3 }, st = P.map(w => { const o = {}, sol = resolvida(S.ls, w); S.ls.forEach((l, i) => { if (sol != null && i > sol) return; const e = tmEval(l, w);[...l].forEach((c, k) => { if ((ord[e[k]] || 0) > (ord[o[c]] || 0)) o[c] = e[k] }) }); return [o, sol != null] });
    const b = l => `<button class="tm-k ${P.length === 1 ? st[0][0][l] || "" : ""}" data-td-k="${l}">${P.length > 1 ? `<i class="tx-seg n2">${st.map(([o, z]) => `<b class="${z ? "z" : o[l] || ""}"></b>`).join("")}</i>` : ""}<span>${l.toUpperCase()}</span></button>`;
    return `<div class="tm-kb">${["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((r, j) => `<div class="tm-kr">${j === 2 ? `<button class="tm-k wide" data-td-k="↵">ENTER</button>` : ""}${[...r].map(b).join("")}${j === 2 ? `<button class="tm-k wide" data-td-k="⌫" aria-label="Apagar">⌫</button>` : ""}</div>`).join("")}</div>`;
  }
  const marcas = () => { const st = S.st; return `${MODO[st.modo][0]}, ${st.alvo === 1 ? "partida única" : `melhor de ${st.alvo * 2 - 1}`}` };
  function paint() {
    const root = $("#td-root"); if (!root) return; if (!S) return menu(root); const R = S.R, st = S.st;
    if (!st) { const c = cfg(); root.innerHTML = GR.sala(R, "Termo Duelo", R.host ? `${MZ.opcoes("Modo", "data-td-m", Object.entries(MODO).map(([k, v]) => [k, v[0]]), c.modo)}${MZ.opcoes("Partida", "data-td-a", [[1, "1 rodada"], [2, "Melhor de 3"], [3, "Melhor de 5"]], c.alvo)}${MZ.opcoes("Tempo", "data-td-tm", [[0, "Livre"], [120, "2 min"], [240, "4 min"]], c.t)}<button class="btn msa-go" data-td="comeca"${R.players.length < 2 ? " disabled" : ""}>${R.players.length < 2 ? "Esperando um amigo entrar" : "Começar"}</button>` : `<p>${R.players.length > 1 ? "Quem está de líder escolhe o modo e começa." : "Entrando na sala…"}</p>`, 'data-td="sair"') + (R.ok ? GR.reacoes(R) : ""); return }
    const P = pal(), [fimEu] = acabou(), n = Object.keys(st.ok).length; let c = "";
    if (st.f === "jogo") c = !estou() ? `<div class="sp-grito"><b>Quase lá</b><p>A rodada já começou. Você entra na próxima.</p></div>` : quadro() + (fimEu ? `<p class="td-es">${acabou()[1] ? "Você acertou!" : "Acabaram as tentativas."} Esperando os outros.</p>` : teclado());
    else {
      const t = st.gan ? `${esc(nome(st.gan))} ${st.gan === user.id ? "levou" : "levou"} a rodada` : "Ninguém acertou", gp = st.gan && st.p && st.p[st.gan], dif = `<p class="td-pa">${P.length > 1 ? "As palavras eram" : "A palavra era"} ${P.map(w => `<b>${w.toUpperCase()}</b>`).join(" e ")}${gp ? `, na ${gp.n}ª tentativa` : ""}.</p>`;
      c = st.f === "fim" ? `<div class="sp-fim">${S.res ? AK.over(S.res, { t: st.gan === user.id ? "Você venceu!" : `${nome(st.gan)} venceu`, sub: marcas().toLowerCase(), again: R.host ? `data-td="comeca"` : "disabled", nx: R.host ? "" : "Quem está de líder começa a próxima" }) : `<h3>${esc(nome(st.gan))} venceu!</h3>${R.host ? `<button class="btn" data-td="comeca">Jogar de novo</button>` : ""}`}${dif}${R.host ? `<button class="btn ghost" data-td="sala">Mudar o modo</button>` : ""}</div>` : `<div class="sp-grito"><b>${t}</b>${dif}<button class="btn" data-td="ok"${st.ok[user.id] ? " disabled" : ""}>${st.ok[user.id] ? `Esperando (${n} de ${R.players.length})` : "Próxima rodada"}</button></div>${estou() ? quadro() : ""}`;
    }
    root.innerHTML = `<div class="ar-game grp tx td tx-n${P.length}">${mgRoomBar(R, "Termo Duelo", 'data-td="sair"')}<div class="td-ca"><span>Rodada ${st.rod}</span><span>${marcas()}</span>${st.ate && st.f !== "fim" ? `<time data-td-t></time>` : ""}</div><div class="td-m"><div class="ar-stage td-st">${c}</div><aside id="td-g">${gente()}</aside></div>${GR.reacoes(R)}${AK.strip("termo-duelo")}</div>`;
    rv = -1; treme = 0; tick();
  }
  function menu(root) { const sl = MZ.sala("termo-duelo"); root.innerHTML = MZ.menu({ id: "termo-duelo", tit: "Termo Duelo", err, grupo: 1, sala: sl && [sl.c, `data-td="volta"`], amigos: "De 2 a 6 pessoas tentam a mesma palavra ao mesmo tempo. Você vê as cores dos outros, sem as letras. Quem acertar primeiro leva a rodada." }) }
  const sai = () => { if (S && S.R) S.R.leave(); S = null };
  function mount(el) { sai(); el.innerHTML = `<div id="td-root"></div>`; vivo = true; clearInterval(tq); tq = setInterval(tick, 250); AK.carrega(); if (window.mgPending && window.mgPending.game === "termo-duelo") { const c = window.mgPending.code; window.mgPending = null; return entra(c) } paint() }
  document.addEventListener("keydown", e => { if (!$("#td-root") || !S || !S.st || S.st.f !== "jogo" || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "") || document.querySelector(".ovl:not([hidden]) .modal")) return; if (e.key === "Enter") { e.preventDefault(); tecla("↵") } else if (e.key === "Backspace") { e.preventDefault(); tecla("⌫") } else { const k = sem(e.key); if (/^[a-z]$/.test(k)) tecla(k) } });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='termo-duelo']"); if (!f || !$("#td-root")) return; e.preventDefault(); const c = MZ.codigo(f); if (!c) { err = "O código tem 5 letras ou números."; return paint() } entra(c) });
  document.addEventListener("click", e => {
    if (!$("#td-root")) return; let b; if ((b = e.target.closest("[data-td-k]"))) return tecla(b.dataset.tdK); if (e.target.closest("[data-mg-create='termo-duelo']")) return entra();
    for (const [at, k, f] of [["td-m", "modo", x => x], ["td-a", "alvo", Number], ["td-tm", "t", Number]]) if ((b = e.target.closest(`[data-${at}]`))) { poe({ [k]: f(b.getAttribute("data-" + at)) }); return paint() }
    if (!(b = e.target.closest("[data-td]"))) return; const a = b.dataset.td;
    if (a === "sair") { MZ.poeSala("termo-duelo", null); sai(); AK.sair(); paint() } else if (a === "volta") entra(MZ.sala("termo-duelo").c); else if (a === "comeca" && S.R.host) rodada(true); else if (a === "sala" && S.R.host) { S.st = null; S.R.state = null; paint() }
    else if (a === "ok") { S.R.host ? evento({ k: "ok" }, user.id) : (S.R.send("ev", { k: "ok" }), S.st.ok = { ...S.st.ok, [user.id]: 1 }, paint()) }
  });
  AR_EXT["termo-duelo"] = { mount, stop() { vivo = false; clearInterval(tq); sai(); AK.sair() }, get dbg() { return S && { S, pal } } };
})();
