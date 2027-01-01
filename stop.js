/* Jogos Enzola — Stop / Adedanha (Minigames): salas de 2 a 10 pessoas e treino contra o Enzola.
   Quem está de líder na sala (grupo-base.js) sorteia a letra, recolhe as respostas e passa as telas; se ele cair, outro assume.
   Na conferência aparece uma categoria por vez: dá para reprovar, defender a própria resposta e avançar quando todos derem pronto.
   Pontos: resposta única 10, repetida 5, vazia, errada ou reprovada 0. Os pontos são calculados em cada aparelho a partir das
   mesmas respostas e votos. Palavras que o site não conhece (stop-palavras.js) só ganham um aviso: quem decide é a turma. */
(function () {
  const CATS = [...Object.keys(ST_PAL), "Coisa que tem no Jogos Enzola", "Alguém do grupo", "Meme", "Desculpa para faltar", "Comida de rolê", "Item ou arma de jogo", "Console ou empresa de jogos"], LET = "ABCDEFGHIJLMNOPRSTUV";
  const PAC = { "Clássico": ["Nome", "Cidade/Estado/País", "Animal", "Cor", "Fruta, legume ou verdura", "Objeto", "Marca", "Comida"], "Games": ["Jogo de videogame", "Personagem", "Item ou arma de jogo", "Console ou empresa de jogos", "Filme ou série", "Animal", "Nome", "Cor"], "Turma": ["Alguém do grupo", "Meme", "Desculpa para faltar", "Comida de rolê", "Coisa que tem no Jogos Enzola", "Música ou cantor", "Nome", "Filme ou série"], "Rápido": ["Nome", "Animal", "Cor", "Objeto", "Comida"] };
  let S = null, err = "", vivo = false, tq = 0;
  const cfg = () => ({ cats: PAC["Clássico"], rods: 5, t: 90, ...(lsGet("st-cfg") || {}) }), poe = o => lsSet("st-cfg", { ...cfg(), ...o });
  const limpo = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").trim().replace(/\s+/g, " "), nu = s => limpo(s).replace(/^(o|a|os|as|um|uma|the) (?=\S)/, "");   // "O Rei Leão" vale para O e para R
  const serve = (a, l) => { const k = l.toLowerCase(), x = limpo(a); return x.replace(/ /g, "").length > 1 && (x.startsWith(k) || nu(a).startsWith(k)) };
  const SAB = {}, sabe = c => SAB[c] = SAB[c] || (ST_PAL[c] ? new Set(ST_PAL[c].map(nu)) : null);
  /* avisos automáticos: não tiram ponto */
  function duvida(st, id, ci) {
    const a = (st.ans[id] || {})[ci]; if (!a || !serve(a, st.letra)) return ""; const x = nu(a), L = sabe(st.cats[ci]); if (/(.)\1\1/.test(x) || !/[aeiouy]/.test(x)) return "Parece digitado ao acaso";
    if (Object.entries(st.ans[id]).some(([k, v]) => +k !== ci && v && nu(v) === x)) return "Usada em duas categorias"; return L && !L.has(x) ? "Não reconheci esta palavra" : "";
  }
  /* ---------- pontos ---------- */
  function vale(st, id, ci) { const a = (st.ans[id] || {})[ci]; if (!a || !serve(a, st.letra)) return false; const n = Object.keys(st.ans).length - 1, r = ((st.rej || {})[id + "|" + ci] || []).length; return !(r && r * 2 > Math.max(1, n)) }
  function nota(st, id, ci) { if (!vale(st, id, ci)) return 0; const x = nu(st.ans[id][ci]); return Object.keys(st.ans).some(o => o !== id && vale(st, o, ci) && nu(st.ans[o][ci]) === x) ? 5 : 10 }
  const soma = (st, id) => st.cats.reduce((a, _, i) => a + nota(st, id, i), 0), nome = id => { const p = S.R.players.find(p => p.id === id); return id === user.id ? "Você" : p ? p.n : (S.st.nomes || {})[id] || "Jogador" }, meu = () => S.st.ans && S.st.ans[user.id];

  /* ---------- líder ---------- */
  const pub = o => S.R.pub({ ...S.st, ...o });
  function rodada(nova) {
    const v = S.st, c = nova || !v ? cfg() : v, us = nova || !v ? [] : v.usadas, L = [...LET].filter(l => !us.includes(l)), letra = (L.length ? L : [...LET])[Math.floor(Math.random() * (L.length || LET.length))];
    S.R.pub({ j: nova || !v ? Math.random().toString(36).slice(2, 8) : v.j, f: "jogo", rod: nova || !v ? 1 : v.rod + 1, rods: c.rods, t: c.t, cats: c.cats, letra, usadas: [...us, letra], tot: nova || !v ? {} : v.tot, nomes: { ...(nova || !v ? {} : v.nomes), ...Object.fromEntries(S.R.players.map(p => [p.id, p.n])) }, ans: {}, rej: {}, def: {}, ok: {}, stop: null, ate: Date.now() + c.t * 1000 });
  }
  const coleta = por => pub({ f: "coleta", stop: por, ct: (S.st.ct || 0) + 1, ate: Date.now() + 2800 });
  function confere() { const st = S.st, tem = st.cats.map((_, i) => i).find(i => Object.values(st.ans).some(a => a[i])); if (tem == null) return placar(); pub({ f: "confere", ci: tem, ok: {}, ate: Date.now() + 40000 }) }
  function avanca() { const st = S.st, p = st.cats.map((_, i) => i).find(i => i > st.ci && Object.values(st.ans).some(a => a[i])); p == null ? placar() : pub({ ci: p, ok: {}, ate: Date.now() + 40000 }) }
  function placar() { const st = S.st, tot = { ...st.tot }; for (const id in st.ans) tot[id] = (tot[id] || 0) + soma(st, id); pub({ f: st.rod >= st.rods ? "fim" : "placar", tot, ok: {}, ate: st.rod >= st.rods ? null : Date.now() + 20000 }) }
  const prontos = () => S.R.players.filter(p => !p.bot).every(p => S.st.ok[p.id]);
  function tick() {
    if (!S || !vivo) return; const st = S.st; if (!st) return; const e = document.querySelector("[data-st-t]"); if (e && st.ate) { const r = Math.max(0, Math.ceil((st.ate - Date.now()) / 1000)); if (e.textContent !== String(r)) { e.textContent = r; if (st.f === "jogo" && r <= 5 && r > 0) AK.snd("vira") } const b = document.querySelector(".sp-bar u"); if (b && st.f === "jogo") b.style.transform = `scaleX(${Math.max(0, (st.ate - Date.now()) / (st.t * 1000))})`; document.querySelector(".sp-cab")?.classList.toggle("fim", st.f === "jogo" && r <= 10) }
    if (S.bot) botJoga(); if (!S.R.host || !st.ate || Date.now() < st.ate) return; if (st.f === "jogo") coleta(null); else if (st.f === "coleta") confere(); else if (st.f === "confere") avanca(); else if (st.f === "placar") rodada();
  }
  function evento(p, de) {
    const st = S.st; if (!st) return;
    if (p.k === "n") { if (p.r === st.rod) { S.prog[de] = p.n; gentes() } return } if (!S.R.host) return;
    if (p.k === "stop") { if (st.f === "jogo" && p.r === st.rod) coleta(de) }
    else if (p.k === "ans") { if (p.r !== st.rod || st.f !== "coleta") return; st.ans = { ...st.ans, [de]: p.a }; if (S.R.players.every(q => st.ans[q.id])) confere() }
    else if (p.k === "voto" && st.f === "confere") { const r = new Set(st.rej[p.key] || []); p.on ? r.add(de) : r.delete(de); pub({ rej: { ...st.rej, [p.key]: [...r] } }) }
    else if (p.k === "def" && st.f === "confere") pub({ def: { ...st.def, [de + "|" + p.ci]: String(p.t || "").slice(0, 80) } })
    else if (p.k === "ok") { if (st.f !== p.f || st.f === "confere" && p.ci !== st.ci) return; st.ok = { ...st.ok, [de]: 1 }; if (prontos()) st.f === "confere" ? avanca() : rodada(); else pub({}) }
  }
  const diz = o => { if (!S.R.local) S.R.send("ev", o); if (S.R.host) evento(o, user.id) };

  /* ---------- todos ---------- */
  const K = () => `st-a:${S.R.code}:${S.st.j}:${S.st.rod}`;
  function estado(st) {
    const v = S.st; S.st = st; const mudou = !v || v.j !== st.j || v.rod !== st.rod || v.f !== st.f || v.ci !== st.ci;
    if (st.f === "jogo" && (!v || v.j !== st.j || v.rod !== st.rod)) { S.meu = lsGet(K()) || {}; S.prog = {}; S.env = 0; if (!S.R.local && (st.rod === 1 || !S.ak)) { AK.start("stop"); S.ak = 1 } AK.snd("mundo") }
    if (st.f === "coleta" && S.env !== st.ct) { S.env = st.ct; const a = {}; st.cats.forEach((_, i) => { const x = String(S.meu[i] || "").trim().slice(0, 40); if (x && !(typeof hateCheck === "function" && hateCheck(x))) a[i] = x }); setTimeout(() => S && diz({ k: "ans", r: st.rod, a }), 60); if (!v || v.f !== "coleta") { AK.snd("bate"); AK.vib([60, 40, 60]) } if (st.stop === user.id) AK.add("grita") }
    if ((st.f === "placar" || st.f === "fim") && v && v.f !== st.f && !S.R.local) conta(st); if (st.f === "fim" && (!v || v.f !== "fim")) fim(); if (mudou && st.f === "confere") AK.snd("vira"); paint();
  }
  function conta(st) {   // missões da rodada
    if (!meu() || S.cont === st.j + st.rod) return; S.cont = st.j + st.rod; const N = st.cats.map((_, i) => nota(st, user.id, i)), ok = N.filter(Boolean).length, tot = N.reduce((a, b) => a + b, 0);
    if (ok) AK.add("certa", ok); const un = N.filter(x => x === 10).length; if (un && Object.keys(st.ans).length > 1) AK.add("unica", un); if (st.cats.every((_, i) => meu()[i])) AK.add("cheio"); if (ok === st.cats.length && ok >= 8) AK.add("perf"); AK.max("prod", tot);
    const R = Object.entries(st.tot).sort((a, b) => a[1] - b[1]); if (R.length > 2 && R[0][0] === user.id && R[0][1] < R[1][1]) S.ult = st.j;
  }
  function fim() {
    const st = S.st, R = Object.entries(st.tot).sort((a, b) => b[1] - a[1]), eu = st.tot[user.id] || 0, v = eu > 0 && R[0] && R[0][1] === eu; if (S.R.local) { AK.snd(v ? "vitoria" : "bate"); return } const gente = R.filter(x => x[1] > 0).length, ja = lsGet("st-pago") === st.j; lsSet("st-pago", st.j); if (S.fim === st.j || !(user.id in st.tot)) return; S.fim = st.j;
    AK.add("fim"); if (v && gente > 1) { AK.add("vit"); if (R.length > 2) AK.add("v3"); if (S.ult === st.j) AK.add("vira") }
    S.res = AK.end("stop", Math.round(1000 * eu / (10 * st.cats.length * st.rods)), { rank: gente > 1, src: "stop", coins: ja || gente < 2 ? 0 : v ? 15 : eu >= 50 ? 4 : 0 }); AK.snd(v ? "vitoria" : "ponto");
  }

  /* ---------- sala e treino ---------- */
  function entra(code) {
    sai(); const c = code || MG_CODE(), g = MZ.sala("stop"), velho = g && g.c === c && g.v; S = { st: null, meu: {}, prog: {}, R: null }; const eu = S;
    const R = S.R = GR.grupo("stop", c, {
      max: 10, onPlayers: () => { if (S === eu) paint() }, onState: st => { if (S !== eu) return; MZ.poeSala("stop", c, st.f === "fim" ? null : st); estado(st) }, onEv: (p, de) => { if (S === eu) evento(p, de) },
      onLider: () => { if (S !== eu) return; if (!S.st && velho && velho.f) { const ms = velho.f === "jogo" ? 20000 : 5000; R.pub({ ...velho, ate: Date.now() + ms }) } else if (S.st && S.st.f === "coleta") coleta(S.st.stop); else if (S.st) pub({ ate: S.st.ate ? Math.max(S.st.ate, Date.now() + 1500) : null }) },
      onError: () => { if (S !== eu) return; S = null; err = "Não consegui entrar na sala. Confira o código ou tente de novo."; paint() }, onFull: () => { R.leave(); if (S !== eu) return; S = null; err = "Essa sala está cheia: são até 10 pessoas."; paint() },
    });
    err = ""; if (!velho) MZ.poeSala("stop", c, null); paint();
  }
  function treino() {
    sai(); S = { st: null, meu: {}, prog: {}, bot: {}, R: null }; S.R = { local: true, code: "TREINO", host: true, alive: true, players: [{ id: user.id, n: nick(), a: profile && profile.avatar }, { id: "enzola", n: "Enzola", img: "loja/a-classico.webp", bot: 1 }], send() { }, leave() { }, pub(st) { estado(st) } }; rodada(true);
  }
  /* o Enzola vai lembrando uma palavra por vez; às vezes não lembra nenhuma */
  function botJoga() {
    const st = S.st, B = S.bot; if (B.r !== st.j + st.rod) { S.bot = { r: st.j + st.rod, a: {}, n: 0, i: 0, h: Date.now() + 5000 }; return }
    if (st.f === "jogo" && Date.now() > B.h) { if (B.i < st.cats.length) { const L = (ST_PAL[st.cats[B.i]] || []).filter(w => serve(w, st.letra)); if (L.length && Math.random() < .84) { B.a[B.i] = L[Math.floor(Math.random() * L.length)]; B.n++ } B.i++; B.h = Date.now() + st.t * 1000 / st.cats.length * (.55 + Math.random() * .55); S.prog.enzola = B.n; gentes() } else if (B.n === st.cats.length) coleta("enzola") }
    if (st.f === "coleta" && !st.ans.enzola) evento({ k: "ans", r: st.rod, a: B.a }, "enzola");
  }

  /* ---------- telas ---------- */
  const btn = (a, t, c = "") => `<button class="btn ${c}" data-st="${a}">${t}</button>`;
  function gentes() { const e = $("#sp-g"); if (e) e.innerHTML = lista() }
  const lista = () => GR.gente(S.R, p => { const n = p.id === user.id ? S.st.cats.filter((_, i) => String(S.meu[i] || "").trim()).length : S.prog[p.id] || 0, t = S.st.cats.length; return `<em>${n}/${t}</em><i><u style="transform:scaleX(${n / t})"></u></i>` }, { cls: "pg", classe: p => (S.prog[p.id] || 0) >= S.st.cats.length ? "ok" : "" });
  const cab = (t, s) => `<header class="sp-cab"><span class="sp-l" aria-label="Letra ${S.st.letra}">${S.st.letra}</span><div><b>${t}</b><small>${s}</small></div>${S.st.ate ? `<time data-st-t>${Math.max(0, Math.ceil((S.st.ate - Date.now()) / 1000))}</time>` : ""}</header>`;
  function paint() {
    const root = $("#st-root"); if (!root) return; if (!S) return menu(root); const R = S.R, st = S.st, head = R.local ? mgHud("Stop: treino", [], btn("sair", "Sair", "ghost sm")) : mgRoomBar(R, "Stop", 'data-st="sair"');
    if (!st) { root.innerHTML = GR.sala(R, "Stop", R.host ? `${config()}${btn("comeca", R.players.length < 2 ? "Esperando um amigo entrar" : "Começar", "msa-go")}` : `<p>${R.players.length > 1 ? "Quem está de líder escolhe as categorias e começa." : "Entrando na sala…"}</p>`, 'data-st="sair"') + `${R.ok ? GR.reacoes(R) : ""}`; const b = root.querySelector("[data-st=comeca]"); if (b && (R.players.length < 2 || cfg().cats.length < 3)) b.disabled = true; return }
    const casca = (c, x = "") => root.innerHTML = `<div class="ar-game grp sp ${x}">${head}<div class="ar-stage sp-st">${c}</div>${R.local ? "" : GR.reacoes(R) + AK.strip("stop")}</div>`, fila = R.players.filter(p => !p.bot).length;
    if (st.f === "jogo") {
      const id = st.j + ":" + st.rod; if (root.dataset.r === id && $("#st-f")) return gentes(); casca(`${cab(`Rodada ${st.rod} de ${st.rods}`, `Tudo começa com ${st.letra}`)}<div class="sp-bar"><u></u></div><div id="sp-g">${lista()}</div><form id="st-f" class="sp-f">${st.cats.map((c, i) => `<label><span>${esc(c)}</span><input data-st-a="${i}" value="${esc(S.meu[i] || "")}" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="next"></label>`).join("")}<button class="btn sp-stop" type="submit">STOP!</button></form>`, "jogo");
      root.dataset.r = id; root.querySelectorAll("[data-st-a]").forEach(marca); const f = $("#st-f input"); if (f && !Object.keys(S.meu).length) f.focus({ preventScroll: true }); return;
    }
    root.dataset.r = "";
    if (st.f === "coleta") return casca(`<div class="sp-grito"><b>${st.stop ? "STOP!" : "Tempo!"}</b><p>${st.stop ? `${esc(nome(st.stop))} ${st.stop === user.id ? "terminou" : "terminou"} primeiro.` : "O tempo acabou."}</p></div>`);
    if (st.f === "confere") {
      const ci = st.ci, ids = Object.keys(st.ans).sort((a, b) => nota(st, b, ci) - nota(st, a, ci)), n = Object.values(st.ok).length;
      return casca(`${cab(esc(st.cats[ci]), `Categoria ${ci + 1} de ${st.cats.length}`)}<ul class="sp-c">${ids.map(id => {
        const a = (st.ans[id] || {})[ci], k = id + "|" + ci, rj = st.rej[k] || [], p = nota(st, id, ci), eu = id === user.id, dv = duvida(st, id, ci), mi = rj.includes(user.id), fora = a && !serve(a, st.letra);
        return `<li class="p${p}"><em>${p}</em><div><small>${esc(nome(id))}</small><b>${a ? esc(a) : "Em branco"}</b>${fora ? `<i>Não começa com ${st.letra}</i>` : dv && p ? `<i>${dv}</i>` : ""}${!p && a && !fora ? `<i>Reprovada pela turma</i>` : ""}${st.def[k] ? `<q>${esc(st.def[k])}</q>` : ""}</div>${!a || fora ? "" : eu && !R.local ? `<button data-st="def:${ci}">${st.def[k] ? "Mudar defesa" : "Defender"}</button>` : `<button data-st-v="${esc(k)}" aria-pressed="${mi}">${mi ? "Reprovei" : "Reprovar"}${rj.length ? ` (${rj.length})` : ""}</button>`}</li>`
      }).join("")}</ul><div class="sp-pe"><button class="btn" data-st="ok"${st.ok[user.id] ? " disabled" : ""}>${st.ok[user.id] ? `Esperando a turma (${n} de ${fila})` : "Pronto"}</button></div>`);
    }
    const T = Object.entries(st.tot).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...T.map(x => x[1])), tab = `<ol class="sp-pl">${T.map(([id, v], i) => `<li class="${id === user.id ? "eu" : ""}"><em>${T.findIndex(x => x[1] === v) + 1}º</em><b>${esc(nome(id))}</b>${st.ans[id] ? `<small>+${soma(st, id)}</small>` : "<small></small>"}<strong>${v}</strong><i><u style="transform:scaleX(${v / max})"></u></i></li>`).join("")}</ol>`, n = Object.values(st.ok).length;
    if (st.f === "placar") return casca(`${cab(`Fim da rodada ${st.rod}`, `Faltam ${st.rods - st.rod}`)}${tab}<div class="sp-pe"><button class="btn" data-st="ok"${st.ok[user.id] ? " disabled" : ""}>${st.ok[user.id] ? `Esperando a turma (${n} de ${fila})` : "Próxima rodada"}</button></div>`);
    const v = T[0] && T[0][0] === user.id, dn = R.host ? btn("comeca", "Jogar de novo") : `<p>Quem está de líder começa a próxima.</p>`;
    casca(`<div class="sp-fim">${S.res && !R.local ? AK.over(S.res, { t: v ? "Você venceu!" : `${nome(T[0][0])} venceu`, un: "de 1.000", sub: `${st.tot[user.id] || 0} pontos na partida`, again: R.host ? `data-st="comeca"` : "disabled" }) : `<h3>${v ? "Você venceu!" : `${esc(T[0] ? nome(T[0][0]) : "Ninguém")} venceu`}</h3>`}</div>${tab}<div class="sp-pe">${S.res && !R.local ? btn("sala", "Mudar categorias", "ghost") : dn}</div>`);
    if (!R.host) { const b = root.querySelector("[data-st=sala]"); if (b) b.remove() }
  }
  function config() {
    const c = cfg(), pr = c.cats.filter(x => !CATS.includes(x)), P = Object.entries(PAC).find(([, L]) => L.length === c.cats.length && L.every(x => c.cats.includes(x)));
    return `${MZ.opcoes("Pacote", "data-st-pac", Object.keys(PAC).map(k => [k, k]), P && P[0])}<div class="sp-cats" role="group" aria-label="Categorias">${[...CATS, ...pr].map(x => `<button class="chip" data-st-cat="${esc(x)}" aria-pressed="${c.cats.includes(x)}">${esc(x)}</button>`).join("")}</div>
      <form class="msa-cod" id="st-nova"><input maxlength="30" placeholder="Criar categoria" aria-label="Nome da nova categoria" autocomplete="off"><button class="btn ghost" type="submit">Incluir</button></form><p class="msa-nt">${c.cats.length} categoria${c.cats.length === 1 ? "" : "s"}. Escolha de 3 a 12.</p>${MZ.opcoes("Rodadas", "data-st-rods", [[3, "3"], [5, "5"], [7, "7"], [10, "10"]], c.rods)}${MZ.opcoes("Tempo", "data-st-tm", [[60, "1 min"], [90, "1:30"], [120, "2 min"], [180, "3 min"]], c.t)}`;
  }
  function menu(root) { const sl = MZ.sala("stop"); root.dataset.r = ""; root.innerHTML = MZ.menu({ id: "stop", tit: "Stop (Adedanha)", err, grupo: 1, sala: sl && [sl.c, `data-st="volta"`], amigos: "De 2 a 10 pessoas. Sai uma letra, todos preenchem as categorias e quem terminar primeiro grita STOP.", corpo: `<h3>Treinar com o Enzola</h3><p class="msa-nt">Não vale moedas. Ele joga com as categorias que o site conhece.</p>${btn("treino", "Treinar sozinho", "ghost")}` }) }
  const marca = i => { const v = i.value.trim(); i.parentElement.className = !v ? "" : serve(v, S.st.letra) ? "ok" : "ruim" };
  const sai = () => { if (S && S.R) S.R.leave(); S = null };
  function mount(el) { sai(); el.innerHTML = `<div id="st-root"></div>`; vivo = true; clearInterval(tq); tq = setInterval(tick, 200); AK.carrega(); if (window.mgPending && window.mgPending.game === "stop") { const c = window.mgPending.code; window.mgPending = null; return entra(c) } paint() }
  let pn = 0;
  document.addEventListener("input", e => { const i = e.target.closest && e.target.closest("[data-st-a]"); if (!i || !S || !S.st) return; S.meu[i.dataset.stA] = i.value; marca(i); lsSet(K(), S.meu); clearTimeout(pn); pn = setTimeout(() => { if (!S || !S.st || S.st.f !== "jogo") return; const n = S.st.cats.filter((_, k) => String(S.meu[k] || "").trim()).length; S.prog[user.id] = n; if (!S.R.local) S.R.send("ev", { k: "n", r: S.st.rod, n }); gentes() }, 350) });
  document.addEventListener("keydown", e => { const i = e.target.closest && e.target.closest("[data-st-a]"); if (!i || e.key !== "Enter") return; const L = [...document.querySelectorAll("[data-st-a]")], p = L.slice(L.indexOf(i) + 1).find(x => !x.value.trim()) || L.find(x => !x.value.trim()); if (p) { e.preventDefault(); p.focus() } });
  document.addEventListener("submit", e => {
    if (!$("#st-root")) return; if (e.target.id === "st-f") { e.preventDefault(); const st = S.st, v = st.cats.findIndex((_, i) => !String(S.meu[i] || "").trim()); if (v >= 0) { toast("Preencha todas as categorias para gritar STOP."); const i = document.querySelector(`[data-st-a="${v}"]`); i && i.focus(); return } return diz({ k: "stop", r: st.rod }) }
    if (e.target.id === "st-nova") { e.preventDefault(); const v = e.target.querySelector("input").value.trim().replace(/\s+/g, " "), c = cfg(); if (v.length < 2) return; if (typeof hateCheck === "function" && hateCheck(v)) return toast("Escolha outro nome para a categoria."); if (c.cats.length >= 12) return toast("São no máximo 12 categorias."); if (!c.cats.some(x => limpo(x) === limpo(v))) poe({ cats: [...c.cats, v] }); return paint() }
    if (e.target.id === "st-def") { e.preventDefault(); const t = e.target.querySelector("input").value.trim(); if (t && !(typeof hateCheck === "function" && hateCheck(t))) diz({ k: "def", ci: +e.target.dataset.ci, t }); return closeModal() }
    const f = e.target.closest("[data-mg-join='stop']"); if (f) { e.preventDefault(); const c = MZ.codigo(f); if (!c) { err = "O código tem 5 letras ou números."; return paint() } entra(c) }
  });
  document.addEventListener("click", e => {
    if (!$("#st-root")) return; let b; if (e.target.closest("[data-mg-create='stop']")) return entra();
    if ((b = e.target.closest("[data-st-cat]"))) { const c = cfg(), x = b.dataset.stCat; if (!c.cats.includes(x) && c.cats.length >= 12) return toast("São no máximo 12 categorias."); poe({ cats: c.cats.includes(x) ? c.cats.filter(y => y !== x) : [...c.cats, x] }); return paint() }
    if ((b = e.target.closest("[data-st-pac]"))) { poe({ cats: PAC[b.dataset.stPac] }); return paint() } if ((b = e.target.closest("[data-st-rods]"))) { poe({ rods: +b.dataset.stRods }); return paint() } if ((b = e.target.closest("[data-st-tm]"))) { poe({ t: +b.dataset.stTm }); return paint() }
    if ((b = e.target.closest("[data-st-v]"))) return diz({ k: "voto", key: b.dataset.stV, on: b.getAttribute("aria-pressed") !== "true" });
    if (!(b = e.target.closest("[data-st]"))) return; const [a, v] = b.dataset.st.split(":");
    if (a === "sair") { if (S && !S.R.local) MZ.poeSala("stop", null); sai(); AK.sair(); paint() } else if (a === "volta") entra(MZ.sala("stop").c); else if (a === "treino") { const c = cfg(), L = c.cats.filter(x => ST_PAL[x]); if (L.length < 3) poe({ cats: PAC["Clássico"] }); else if (L.length < c.cats.length) poe({ cats: L }); treino() }
    else if (a === "comeca" && S.R.host) { S.res = null; rodada(true) } else if (a === "sala" && S.R.host) { S.st = null; S.R.state = null; paint() }
    else if (a === "ok") { diz({ k: "ok", f: S.st.f, ci: S.st.ci }); if (!S.R.host) { S.st.ok = { ...S.st.ok, [user.id]: 1 }; paint() } }
    else if (a === "def") { const k = user.id + "|" + v; modalShell(`<h2>Defender “${esc(meu()[v])}”</h2><p class="sub">Explique em uma frase por que a resposta vale.</p><form id="st-def" data-ci="${v}" class="sp-df"><input maxlength="80" value="${esc(S.st.def[k] || "")}" aria-label="Sua defesa" autocomplete="off"><button class="btn" type="submit">Enviar</button></form>`, false); const i = $("#st-def input"); i && i.focus() }
  });
  AR_EXT.stop = { mount, stop() { vivo = false; clearInterval(tq); sai(); AK.sair() }, get dbg() { return S } };
  window.stRules = { serve, nota, duvida, nu };
})();
