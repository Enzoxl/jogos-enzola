/* Jogos Enzola — Show com amigos (Minigames › Show do Enzolão): de 2 a 8 pessoas na mesma pergunta, ao vivo.
   Quem acerta ganha de 100 a 200 pontos, conforme a rapidez. Duas ajudas por partida: eliminar duas alternativas e valendo o dobro.
   O líder da sala (grupo-base.js) sorteia as perguntas e confere; todos ouvem as respostas, então outro pode assumir.
   As perguntas vêm dos bancos do show sozinho (show.js e show-banco.js). Sozinho: shIntro(), em show.js. */
(function () {
  const TEMAS = { mix: "De tudo", hip: "Hipopótamos", idi: "Idiomas", ger: "Gerais", jog: "Games" }, TEMPO = 20;
  let S = null, err = "", vivo = false, tq = 0;
  const cfg = () => ({ tema: "mix", tot: 10, ...(lsGet("shw-cfg") || {}) }), poe = o => lsSet("shw-cfg", { ...cfg(), ...o });
  const nome = id => { const p = S.R.players.find(p => p.id === id); return id === user.id ? "Você" : p ? p.n : (S.st.nomes || {})[id] || "Jogador" };
  const soma = q => [...q].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 4, certa = st => (st.q.k - soma(st.q.q) + 8) % 4;   // a resposta certa viaja deslocada, para não aparecer escrita

  /* ---------- líder ---------- */
  function sorteia(tema, us) {
    const B = { hip: () => [SH_HIPPO, "Hipopótamos", 0], ger: () => [SH_GEN, "Conhecimentos gerais", 0], jog: () => [typeof SH_GAMEQ !== "undefined" ? SH_GAMEQ : SH_GEN, "Games", 0], idi: () => [SH_LANG, "Idiomas", 1], mov: () => [SH_MOV, "Movimento Enzola", 0] };
    const t = tema === "mix" ? shPick(["ger", "ger", "ger", "hip", "idi", "jog", "mov"], 1)[0] : tema, [L, cat, d] = B[t](), liv = L.filter(x => !us.includes(x[d])), x = shFresh(liv.length ? liv : L, 1, x => x[d])[0], op = shShuffle([x[d + 1], ...x[d + 2].slice(0, 3)]);
    return { cat: d ? `${cat} ${x[0]}` : cat, q: x[d], op, k: (op.indexOf(x[d + 1]) + soma(x[d])) % 4 };
  }
  function pergunta(novo) {
    const v = novo ? null : S.st, c = v || cfg(), us = (S.st && S.st.us || []).slice(-60), q = sorteia(c.tema, us); shMarkSeen([q]);
    S.R.pub({ j: v ? v.j : Math.random().toString(36).slice(2, 8), f: "perg", n: v ? v.n + 1 : 1, tot: c.tot, tema: c.tema, q, us: [...us, q.q], pts: v ? v.pts : {}, ac: v ? v.ac : {}, nomes: { ...(v ? v.nomes : {}), ...Object.fromEntries(S.R.players.map(p => [p.id, p.n])) }, ate: Date.now() + TEMPO * 1000 });
  }
  function confere() {
    const st = S.st, k = certa(st), pts = { ...st.pts }, ac = { ...st.ac }, rs = {};
    for (const [id, r] of Object.entries(S.r)) { if (r.n !== st.n) continue; const ok = r.i === k, g = ok ? Math.round(100 + 100 * Math.max(0, 1 - r.ms / (TEMPO * 1000))) * (r.d ? 2 : 1) : 0; rs[id] = [r.i, g]; pts[id] = (pts[id] || 0) + g; if (ok) ac[id] = (ac[id] || 0) + 1 }
    for (const p of S.R.players) pts[p.id] = pts[p.id] || 0; const fim = st.n >= st.tot; S.R.pub({ ...st, f: fim ? "fim" : "res", pts, ac, rs, k, ate: fim ? null : Date.now() + 7000 });
  }
  const julga = () => { const st = S.st; if (S.R.host && st && st.f === "perg" && S.R.players.length && S.R.players.every(p => S.r[p.id] && S.r[p.id].n === st.n)) confere() };
  function tick() {
    if (!S || !vivo || !S.st || !S.st.ate) return; const st = S.st, r = Math.max(0, st.ate - Date.now()), e = document.querySelector("[data-shw-t]"), b = document.querySelector("[data-shw-b]");
    if (e) { const t = String(Math.ceil(r / 1000)); if (e.textContent !== t) e.textContent = t; e.classList.toggle("low", st.f === "perg" && r < 6000) } if (b) b.style.transform = `scaleX(${Math.min(1, r / (TEMPO * 1000))})`;
    if (S.R.host && !r) st.f === "perg" ? confere() : st.f === "res" && pergunta();
  }

  /* ---------- todos ---------- */
  function estado(st) {
    const v = S.st; S.st = st; if (!v || v.j !== st.j) { S.aju = { cin: 1, dob: 1 }; S.r = {}; S.res = null; S.pago = 0; AK.start("show") }
    if (!v || v.j !== st.j || v.n !== st.n) { S.fora = []; S.dob = 0; if (st.f === "perg") AK.snd("poder") }
    if (st.f !== "perg" && v && v.j === st.j && v.n === st.n && v.f === "perg") { const m = st.rs[user.id], ok = m && m[1] > 0; AK.snd(ok ? "ouro" : "bate"); if (ok) { AK.add("ac"); if (/Hipop/.test(st.q.cat)) AK.add("hip") } }
    if (st.f === "fim" && !S.pago) { S.pago = 1; fim() } paint(); julga();
  }
  const ordem = () => Object.entries(S.st.pts).sort((a, b) => b[1] - a[1]);
  function fim() {
    const st = S.st, O = ordem(), n = O.length, eu = st.pts[user.id] || 0, v = n > 1 && eu > 0 && eu === O[0][1], ja = lsGet("shw-pago") === st.j; lsSet("shw-pago", st.j); AK.add("fim"); if (n > 1) AK.add("sala"); if (v) AK.add("vsala");
    S.v = v; S.res = AK.end("show", eu, { rank: false, src: "show", coins: ja || n < 2 || !(st.ac[user.id] > 0) ? 0 : v ? 15 : 6 }); if (v) AK.snd("vitoria");
  }
  function responde(i) {
    const st = S.st; if (!st || st.f !== "perg" || S.r[user.id] && S.r[user.id].n === st.n || S.fora.includes(i)) return; const r = { k: "r", n: st.n, i, ms: Math.max(0, TEMPO * 1000 - (st.ate - Date.now())), d: S.dob }; S.r[user.id] = r; S.R.send("ev", r); AK.snd("junta"); paint(); julga();
  }
  function ajuda(k) {
    const st = S.st; if (!st || st.f !== "perg" || !S.aju[k] || S.r[user.id] && S.r[user.id].n === st.n) return; S.aju[k] = 0; AK.snd("poder"); if (k === "cin") S.fora = shShuffle([0, 1, 2, 3].filter(i => i !== certa(st))).slice(0, 2); else S.dob = 1; paint();
  }
  function entra(code) {
    sai(); const c = code || MG_CODE(), g = MZ.sala("show"), velho = g && g.c === c && g.v; S = { st: null, r: {}, aju: { cin: 1, dob: 1 }, fora: [], R: null }; const E = S;
    const R = S.R = GR.grupo("show", c, {
      max: 8, onPlayers: () => { if (S === E) { paint(); julga() } }, onEntrou: () => { if (S === E && S.r[user.id]) R.send("ev", S.r[user.id]) }, onState: st => { if (S !== E) return; MZ.poeSala("show", c, st.f === "fim" ? null : st); estado(st) },
      onEv: (p, de) => { if (S !== E || p.k !== "r") return; S.r[de] = p; paint(); julga() },
      onLider: () => { if (S !== E) return; if (!S.st && velho && velho.f) R.pub({ ...velho, ate: Date.now() + (velho.f === "perg" ? TEMPO * 1000 : 7000) }); else if (S.st) R.pub({ ...S.st, ate: S.st.ate ? Math.max(S.st.ate, Date.now() + 1500) : null }) },
      onError: () => { if (S !== E) return; S = null; err = "Não consegui entrar na sala. Confira o código ou tente de novo."; paint() }, onFull: () => { R.leave(); if (S !== E) return; S = null; err = "Essa sala está cheia: são até 8 pessoas."; paint() },
    });
    err = ""; if (!velho) MZ.poeSala("show", c, null); paint();
  }

  /* ---------- telas ---------- */
  const gente = () => { const st = S.st, max = Math.max(1, ...Object.values(st.pts)), L = [...S.R.players].sort((a, b) => (st.pts[b.id] || 0) - (st.pts[a.id] || 0)); return GR.gente(S.R, p => { const r = S.r[p.id], x = st.rs && st.rs[p.id]; return `<em>${st.pts[p.id] || 0}</em><i class="shw-bar"><u style="transform:scaleX(${(st.pts[p.id] || 0) / max})"></u></i><small>${st.f === "perg" ? r && r.n === st.n ? "Respondeu" : "Pensando" : x ? x[1] ? `+${x[1]}` : "Errou" : "Não respondeu"}</small>` }, { cls: "shw-g", lista: L, classe: p => st.f !== "perg" && st.rs && st.rs[p.id] && st.rs[p.id][1] ? "ok" : "" }) };
  function paint() {
    const root = $("#shw-root"); if (!root) return; if (!S) return menu(root); const R = S.R, st = S.st;
    if (!st) { const c = cfg(); root.innerHTML = GR.sala(R, "Show com amigos", R.host ? `${MZ.opcoes("Tema", "data-shw-tema", Object.entries(TEMAS), c.tema).replace("class=\"", "class=\"shw-op ")}${MZ.opcoes("Perguntas", "data-shw-tot", [[5, "5"], [10, "10"], [15, "15"], [20, "20"]], c.tot)}<button class="btn msa-go" data-shw="comeca"${R.players.length < 2 ? " disabled" : ""}>${R.players.length < 2 ? "Esperando um amigo entrar" : "Começar o show"}</button>` : `<p>${R.players.length > 1 ? "Quem está de líder escolhe o tema e começa." : "Entrando na sala…"}</p>`, 'data-shw="sair"') + (R.ok ? GR.reacoes(R) : ""); return }
    const m = S.r[user.id], dei = m && m.n === st.n, k = st.f === "perg" ? -1 : st.k, q = st.q, foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.shwO : null; let c;
    if (st.f === "fim") { const O = ordem(), emp = O.length > 1 && O[0][1] === O[1][1]; c = `<div class="sp-fim">${AK.over(S.res, { t: S.v ? emp ? "Empate no topo!" : "Você venceu o show!" : `${nome(O[0][0])} venceu`, sub: `${st.ac[user.id] || 0} de ${st.tot} certas`, again: R.host ? `data-shw="comeca"` : "disabled", nx: R.host ? "" : "Quem está de líder começa o próximo" })}<p class="td-pa">A última resposta era <b>${esc(q.op[st.k])}</b>.</p>${R.host ? `<button class="btn ghost" data-shw="sala">Mudar o tema</button>` : ""}</div>` }
    else c = `<div class="shw-tp"><span class="sh-cat">${esc(q.cat)}</span><span>Pergunta ${st.n} de ${st.tot}</span><time class="sh-clock" data-shw-t></time></div><div class="sh-tbar"><i data-shw-b style="width:100%;transform-origin:left"></i></div><h2 class="sh-prompt">${esc(q.q)}</h2>
      <div class="sh-opts">${q.op.map((o, i) => `<button class="sh-opt${dei && m.i === i ? k < 0 ? " sel" : i === k ? "" : " wrong" : ""}${i === k ? " right" : ""}${S.fora.includes(i) ? " fora" : ""}" data-shw-o="${i}"${dei || k >= 0 || S.fora.includes(i) ? " disabled" : ""}><kbd>${"ABCD"[i]}</kbd><span>${esc(o)}</span>${k >= 0 && st.rs ? `<small>${Object.values(st.rs).filter(x => x[0] === i).length || ""}</small>` : ""}</button>`).join("")}</div>
      ${k < 0 ? `<div class="sh-aju"><button data-shw-a="cin"${S.aju.cin && !dei ? "" : " disabled"}>Eliminar duas</button><button data-shw-a="dob" class="${S.dob ? "on" : ""}"${S.aju.dob && !dei ? "" : " disabled"}>${S.dob ? "Valendo o dobro!" : "Valer o dobro"}</button></div><p class="shw-nt" aria-live="polite">${dei ? "Resposta enviada. Esperando os outros." : ""}</p>` : `<p class="shw-nt" aria-live="polite"><b>${dei ? m.i === k ? `Certa resposta! +${(st.rs[user.id] || [])[1] || 0}` : "Não foi dessa vez." : "O tempo acabou."}</b> A próxima já vem.</p>`}`;
    root.innerHTML = `<div class="ar-game grp shw">${mgRoomBar(R, "Show com amigos", 'data-shw="sair"')}<div class="shw-m"><div class="shw-st${st.f === "fim" ? " fim" : ""}">${c}</div><aside>${gente()}</aside></div>${GR.reacoes(R)}${AK.strip("show")}</div>`; if (foco != null) { const b = root.querySelector(`[data-shw-o="${foco}"]`); if (b && !b.disabled) b.focus({ preventScroll: true }) } tick();
  }
  function menu(root) {
    const sl = MZ.sala("show"), b = profile && profile.settings && profile.settings.show || {}, tem = rewardsHas("silvio");
    root.innerHTML = MZ.menu({ id: "show", tit: "Show do Enzolão", err, sala: sl && [sl.c, `data-shw="volta"`], corpo: `<h3>Sozinho</h3><p>20 perguntas, três ajudas e um prêmio que cresce a cada acerto. Pare e leve quando quiser.</p><ol class="sh-esc claro">${[5, 10, 15, 20].map(n => `<li><small>${n} acertos</small><b>${shVale(n)}</b><small>moedas</small></li>`).join("")}</ol><p class="muted">${tem ? "Você já tem o avatar e o banner do apresentador." : "Acertando as 20, você ganha o avatar e o banner do apresentador."}${b.best ? ` Seu recorde: ${b.best} de 20.` : ""}</p><button class="btn msa-go" data-show-open>Jogar sozinho</button>`, amigos: "De 2 a 8 pessoas respondem à mesma pergunta ao mesmo tempo. Quem acerta mais rápido ganha mais pontos." });
  }
  const sai = () => { if (S && S.R) S.R.leave(); S = null };
  function mount(el) { sai(); el.innerHTML = `<div id="shw-root"></div>`; vivo = true; clearInterval(tq); tq = setInterval(tick, 200); AK.carrega(); if (window.mgPending && window.mgPending.game === "show") { const c = window.mgPending.code; window.mgPending = null; return entra(c) } paint() }
  document.addEventListener("keydown", e => { if (!$("#shw-root") || $("#sh-ovl") || !S || !S.st || S.st.f !== "perg" || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "") || document.querySelector(".ovl:not([hidden]) .modal")) return; const i = /^[1-4]$/.test(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0) { e.preventDefault(); responde(i) } });
  document.addEventListener("submit", e => { const f = e.target.closest && e.target.closest("[data-mg-join='show']"); if (!f || !$("#shw-root")) return; e.preventDefault(); const c = MZ.codigo(f); if (!c) { err = "O código tem 5 letras ou números."; return paint() } entra(c) });
  document.addEventListener("click", e => {
    if (!$("#shw-root") || e.target.closest("#sh-ovl")) return; let b; if (e.target.closest("[data-mg-create='show']")) return entra(); if ((b = e.target.closest("[data-shw-o]"))) return responde(+b.dataset.shwO); if ((b = e.target.closest("[data-shw-a]"))) return ajuda(b.dataset.shwA);
    if ((b = e.target.closest("[data-shw-tema]"))) { poe({ tema: b.dataset.shwTema }); return paint() } if ((b = e.target.closest("[data-shw-tot]"))) { poe({ tot: +b.dataset.shwTot }); return paint() }
    if (!(b = e.target.closest("[data-shw]"))) return; const a = b.dataset.shw; if (a === "sair") { MZ.poeSala("show", null); sai(); AK.sair(); paint() } else if (a === "volta") entra(MZ.sala("show").c); else if (a === "comeca" && S.R.host) pergunta(true); else if (a === "sala" && S.R.host) { S.st = null; S.R.state = null; paint() }
  });
  AR_EXT.show = { mount, stop() { vivo = false; clearInterval(tq); sai(); AK.sair() }, get dbg() { return S && { S, certa } } };
})();
