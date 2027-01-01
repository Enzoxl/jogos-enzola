/* Jogos Enzola — variações do Termo (Minigames): Dueto (2 palavras), Quarteto (4), Treino (sem limite), Termo em outros idiomas
   (com a tradução no final), Termo Labum (palavras do nosso universo) e Contexto do Enzola (adivinhe pelo SENTIDO, com a IA medindo a proximidade).
   Dueto e Quarteto são do dia (iguais para todos) e ficam na conta (TMS, em termo.js); a partida extra fica guardada à parte.
   Só valem palavras que existem: termo-palavras.js (português) e termo-mundo.js (outros idiomas). */
(function () {
  /* Termo Labum: palavras do universo do site (hipopótamos, games, o grupo) */
  const TURMA_OK = [...new Set("lagoa barro nadar boiar capim dente filho manga fruta grama mario sonic zelda kirby crash spyro limbo gamer pixel skins coins album festa pizza memes noite praia salve labum pingo bagre nerds copas mitos lagos rodar tacos jogos fases chefe vidas pulos moeda dados torre bispo peoes xeque damas truco navio radar lance sorte bonus chave porta troca baile combo tiros mapas level vitor nivel ranks bingo stops cobra carta cards canos asas piano plays titan tiers arena dupla grupo amigo votos urnas linha falta cesta cofre perfil fotos reels posts video audio grito final podio prata ouros turno lutas pista carro motos pneus turbo regar mudas folha galho adubo brota frota bomba zumbi ninja magia elixo mundo ilhas barra boneco tapas socos casal namoro cinco".split(" "))].filter(w => /^[a-z]{5}$/.test(w) && !["stops", "elixo", "ouros"].includes(w));
  const W_PT = TM_WORDS, mundo = l => () => TMM.sai[l].map(x => x[0]), trad = l => w => (TMM.sai[l].find(x => x[0] === w) || [])[1];
  const IDI = { "termo-en": ["en", "Inglês"], "termo-es": ["es", "Espanhol"], "termo-fr": ["fr", "Francês"], "termo-it": ["it", "Italiano"], "termo-de": ["de", "Alemão"] };
  const MODES = {
    dueto: { n: 2, max: 7, daily: true, title: "Termo Dueto", list: () => W_PT, c: 18 },
    quarteto: { n: 4, max: 9, daily: true, title: "Termo Quarteto", list: () => W_PT, c: 25 },
    treino: { n: 1, max: 6, title: "Termo Treino", list: () => W_PT, c: 10 },
    "termo-turma": { n: 1, max: 6, title: "Termo Labum", list: () => TURMA_OK, c: 10 },
  };
  for (const m in IDI) MODES[m] = { n: 1, max: 6, title: `Termo em ${IDI[m][1]}`, list: mundo(IDI[m][0]), gloss: trad(IDI[m][0]), idi: IDI[m][0], c: 10 };
  const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, ""), ac = w => MODES[X.mode].idi ? w : tmAc(w);
  const existe = w => MODES[X.mode].idi ? TMM.vale(MODES[X.mode].idi).has(w) : TM_ACEITA.has(w) || TURMA_OK.includes(w) || W_PT.includes(w);
  const day = () => typeof spDay === "function" ? spDay(0) : new Date().toISOString().slice(0, 10);
  const seedOf = str => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  let X = null;   // partida atual
  const KEY = m => `tx:${m}:${user ? user.id : "x"}`;
  function pick(mode, seed) { const L = MODES[mode].list(), r = rng(seed), out = []; while (out.length < MODES[mode].n) { const w = L[Math.floor(r() * L.length)]; if (!out.includes(w)) out.push(w) } return out }
  function start(mode, again) {
    const M = MODES[mode], velho = lsGet(KEY(mode)); AK.start("termo"); const nova = (seed, extra) => { X = { mode, ans: pick(mode, seed), rows: [], over: false, won: false, day: day(), extra, solved: [] }; if (extra || !M.daily) { const L = lsGet("txv:" + mode) || []; for (let i = 0; i < 30 && X.ans.some(w => L.includes(w)); i++) X.ans = pick(mode, seed + i + 1); lsSet("txv:" + mode, [...X.ans, ...L].slice(0, 40)) } save() };
    if (M.daily && !again) { const d = TMS.dia(mode); if (d && d.day === day()) X = { ...d, mode, extra: false }; else if (velho && velho.day === day() && !velho.extra) { X = { ...velho, mode }; save() } else nova(seedOf(mode + day()), false) }
    else if (!again && velho && !velho.over && velho.ans) X = { ...velho, mode }; else nova((Math.random() * 1e9) | 0, !!M.daily); X.cur = "";
  }
  function save() { const o = { ...X }; delete o.cur; delete o.mode; delete o.reveal; delete o.bump; if (MODES[X.mode].daily && !X.extra) TMS.dia(X.mode, o); else lsSet(KEY(X.mode), o) }
  function submit() {
    if (!X || X.over) return; const M = MODES[X.mode], ruim = X.cur.length < 5 ? "Faltam letras." : !existe(X.cur) ? "Essa palavra não está na lista." : X.rows.includes(X.cur) ? "Você já tentou essa." : M.n === 1 && TMS.cfg().dificil ? TMS.dificil(X.rows, X.ans[0], X.cur) : "";
    if (ruim) { X.bump = X.rows.length; paint(); AK.snd("raspao"); return toast(ruim) }
    X.rows.push(X.cur); X.reveal = X.rows.length - 1; X.ans.forEach((a, i) => { if (X.solved[i] == null && X.cur === norm(a)) X.solved[i] = X.reveal }); AK.snd(X.ans.includes(X.cur) ? "ouro" : "junta", 2); X.cur = "";
    const all = X.ans.every((_, i) => X.solved[i] != null), n = X.rows.length;
    if (all || n >= M.max) {
      X.over = true; X.won = all; if (window.sePlay) sePlay(X.mode); TMS.grava(X.mode, all, n); if (typeof lgStreakTick === "function") lgStreakTick(); AK.add("fim");
      if (all) { AK.add("ac"); if (X.mode === "dueto") AK.add("vdue"); if (X.mode === "quarteto") AK.add("vqua"); if (M.idi) AK.add("idi"); if (M.n === 1) { if (n <= 3) AK.max("rap", 1); if (n <= 2) AK.max("dois", 1); if (TMS.cfg().dificil) AK.add("dif") } mgEarn("termo_mais", M.c, X.mode + ":" + X.day + ":" + (X.extra || !M.daily ? Date.now() : "d")) }
      AK.end("termo", TMS.vit(), { rank: TMS.vit() > 0 }); AK.snd(all ? "vitoria" : "bate"); AK.start("termo");
    }
    save(); paint();
  }
  function type(l) { if (!X || X.over) return; if (l === "⌫") X.cur = X.cur.slice(0, -1); else if (l === "↵") return submit(); else if (X.cur.length < 5) X.cur += l; paint() }
  function keyState(i) { const st = {}, rank = { x: 1, y: 2, g: 3 }; X.rows.forEach((r, ri) => { if (X.solved[i] != null && ri > X.solved[i]) return; const e = tmEval(norm(r), norm(X.ans[i])); [...norm(r)].forEach((c, k) => { if ((rank[e[k]] || 0) > (rank[st[c]] || 0)) st[c] = e[k] }) }); return st }
  function boardHTML(i) {
    const M = MODES[X.mode], a = norm(X.ans[i]), sol = X.solved[i]; let h = `<div class="tx-board${sol != null ? " ok" : ""}${X.over && sol == null ? " bad" : ""}">`;
    for (let r = 0; r < M.max; r++) { const done = r < X.rows.length && (sol == null || r <= sol), word = done ? X.rows[r] : r === X.rows.length && sol == null && !X.over ? X.cur : "", ev = done ? tmEval(norm(word), a) : "", v = done ? ac(word) : word; h += `<div class="tx-r${X.reveal === r && done ? " rv" : ""}${X.bump === r && sol == null ? " bump" : ""}">${[0, 1, 2, 3, 4].map(k => `<span class="tm-t ${done ? ev[k] : word[k] ? "fill" : ""}" style="--d:${k * .14}s">${esc((v[k] || "").toUpperCase())}</span>`).join("")}</div>` }
    return h + (X.over && sol == null ? `<p class="tx-ans">${esc(ac(X.ans[i]).toUpperCase())}</p>` : "") + "</div>";
  }
  function kbHTML() {
    const sts = X.ans.map((_, i) => keyState(i)), n = X.ans.length, fora = l => sts.every((s, i) => X.solved[i] != null || s[l] === "x");
    const key = l => `<button class="tm-k ${n === 1 ? sts[0][l] || "" : fora(l) && sts.some(s => s[l]) ? "x" : ""}" data-tx-k="${l}">${n > 1 ? `<i class="tx-seg n${n}">${sts.map((s, i) => `<b class="${X.solved[i] != null ? "z" : s[l] || ""}"></b>`).join("")}</i>` : ""}<span>${l.toUpperCase()}</span></button>`;
    return `<div class="tm-kb">${["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((r, j) => `<div class="tm-kr">${j === 2 ? `<button class="tm-k wide" data-tx-k="↵">ENTER</button>` : ""}${[...r].map(key).join("")}${j === 2 ? `<button class="tm-k wide" data-tx-k="⌫" aria-label="Apagar">⌫</button>` : ""}</div>`).join("")}</div>`;
  }
  function shareText() { const M = MODES[X.mode]; return `${M.title}${M.daily && !X.extra ? " " + X.day.split("-").reverse().slice(0, 2).join("/") : ""} ${X.won ? X.rows.length : "X"}/${M.max}\n` + (X.ans.length > 1 ? X.ans.map((a, i) => X.solved[i] != null ? ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣"][X.solved[i]] || "✅" : "🟥").join(" ") : X.rows.map(r => [...tmEval(r, X.ans[0])].map(c => tmEmoji[c]).join("")).join("\n")) }
  function resHTML() {
    const M = MODES[X.mode], n = X.rows.length, gl = M.gloss ? X.ans.map(a => `<b>${esc(a.toUpperCase())}</b> quer dizer <b>${esc(M.gloss(a) || "?")}</b>`).join(", ") : "";
    return `<section class="tx-res"><h2>${X.won ? `Acertou em ${n} de ${M.max}!` : "Não foi dessa vez"}</h2>${gl ? `<p class="tx-gl">${gl}.</p>` : ""}<div class="tx-ac"><button class="btn" data-tx="again">${M.daily ? "Jogar uma extra" : "Nova palavra"}</button><button class="btn ghost" data-tx="copy">Copiar resultado</button></div>
      ${TMS.quadro(X.mode, M.max, X.won ? n : 0)}${M.daily && !X.extra ? `<div class="tm-am" id="tx-am"></div><p class="tx-nt">Amanhã tem palavras novas.</p>` : ""}</section>`;
  }
  function paint() {
    const root = $("#tx-root"); if (!root || !X) return; const M = MODES[X.mode], n = X.ans.length;
    root.innerHTML = `<div class="ar-game grp tx td tx2 tx-n${n}${X.over ? " fim" : ""}">${mgHud(M.title, [], `<span class="tx-tt">${X.over ? "" : `${X.rows.length + 1} de ${M.max}`}</span><button class="iconbtn" data-tx="help" aria-label="Como jogar e opções">?</button>`)}
      ${M.idi ? `<div class="tx-id" role="group" aria-label="Idioma">${Object.entries(IDI).map(([m, [, nm]]) => `<button data-tx-id="${m}" aria-pressed="${m === X.mode}">${nm}</button>`).join("")}</div>` : ""}
      <div class="ar-stage td-st"><div class="tx-boards">${X.ans.map((_, i) => boardHTML(i)).join("")}</div>${X.over ? resHTML() : kbHTML()}</div>${AK.strip("termo")}</div>`;
    X.reveal = -1; X.bump = -1; if (X.over && M.daily && !X.extra) TMS.amigos(X.mode, X.won ? 100 - X.rows.length : 1, "#tx-am", v => v < 2 ? "Não acertou" : `${100 - v} tentativas`);
  }
  function help() { const M = MODES[X.mode]; modalShell(`<h2>${esc(M.title)}</h2><div class="ar-help"><ol><li>Adivinhe ${M.n > 1 ? `as <b>${M.n} palavras</b> ao mesmo tempo. Cada palpite vale para todas,` : "a palavra de <b>5 letras</b>"} em ${M.max} tentativas.</li><li>Só valem palavras que existem. Acentos não importam.</li><li><b>Verde:</b> letra no lugar certo. <b>Amarelo:</b> está na palavra, em outro lugar. <b>Cinza:</b> não está.</li>${M.n > 1 ? "<li>No teclado, cada tecla mostra a cor em cada palavra, na mesma ordem.</li>" : ""}</ol><p>Acertar dá ${M.c} Enzola Coins. Todos os Termos somam até 80 por dia.</p></div>${TMS.opcoes(X.rows.length > 0 && !X.over)}`, false) }
  /* ---------- Contexto do Enzola (pela IA) ----------
     O que vale é a POSIÇÃO da palavra (1 = a secreta). O dia de hoje fica na conta (TMS); os anteriores, só no aparelho e sem moedas. */
  const C0 = () => ({ day: day(), guesses: [], won: false, fim: false, dicas: 0, top: null }); let C = C0(), cOc = false, cErr = "";
  const CKEY = d => `ctx:${d}:${user ? user.id : "x"}`, INI = "2026-12-13", hojeC = () => C.day === day(), num = n => n.toLocaleString("pt-BR"), dataC = d => d.split("-").reverse().slice(0, 2).join("/");
  const CX_MAIS = new Set(["joaninha", "spray", "cafe", "wifi", "selfie", "streamer", "podcast", "meme", "emoji", "gamer", "youtube", "tiktok", "instagram", "netflix", "minecraft"]);
  function ctxAbre(d) { const h = d === day() ? TMS.dia("contexto") : null, l = lsGet(CKEY(d)), v = h && h.day === d ? h : l; C = { ...C0(), day: d, ...(v || {}) }; C.day = d; C.guesses = (C.guesses || []).filter(g => g.r); if (C.won && !C.fim) C.fim = true; cErr = ""; AK.start("contexto"); if (C.fim && !C.top) ctxTop(); ctxPaint() }
  const ctxSave = () => { const o = { ...C }; if (hojeC()) TMS.dia("contexto", o); else lsSet(CKEY(C.day), o) };
  const zona = r => r <= 60 ? "g" : r <= 300 ? "y" : "r", perto = r => r <= 1 ? "É ela!" : r <= 10 ? "Quase lá" : r <= 60 ? "Muito perto" : r <= 200 ? "Perto" : r <= 400 ? "Morno" : "Longe";
  async function ctxIA(o) { const { data, error } = await sb.functions.invoke("enzola-ia", { body: { action: "contexto", day: C.day, ...o } }); if (error || !data || data.error) { let m = data && data.error; try { if (!m && error.context && error.context.json) m = (await error.context.json()).error } catch (e) { } throw new Error(m || "off") } return data }
  function ctxPaint() {
    const root = $("#tx-root"); if (!root) return; const L = [...C.guesses].sort((a, b) => a.r - b.r), last = C.guesses.at(-1), foco = document.activeElement && document.activeElement.id === "cx-in", tx = foco ? $("#cx-in").value : "";
    const row = (g, c = "") => `<li class="z-${zona(g.r)} ${c}"><i style="transform:scaleX(${Math.max(.04, Math.min(1, g.p / 100))})"></i><b>${esc(g.w)}${g.h ? ` <small>dica</small>` : ""}</b><em>${num(g.r)}</em></li>`;
    root.innerHTML = `<div class="ar-game grp tx2 cx2">${mgHud("Contexto do Enzola", [], `<button class="iconbtn" data-cx="help" aria-label="Como jogar">?</button>`)}
      <div class="ar-stage cx-st"><header><div><h2>${hojeC() ? "Palavra de hoje" : `Palavra de ${dataC(C.day)}`}</h2><small>${C.guesses.length} ${C.guesses.length === 1 ? "palpite" : "palpites"}${C.dicas ? `, ${C.dicas} ${C.dicas === 1 ? "dica" : "dicas"}` : ""}${hojeC() ? "" : ". Sem moedas"}</small></div><button class="btn ghost sm" data-cx="dias">Outros dias</button></header>
      ${C.fim ? `<section class="cx-fi"><p>${C.won ? "Você acertou!" : "A palavra era"}</p><h3>${esc(C.palavra || C.won || "")}</h3><small>${C.won ? `Em ${C.guesses.length} palpites` : "Amanhã tem outra."}${C.dicas && C.won ? `, com ${C.dicas} ${C.dicas === 1 ? "dica" : "dicas"}` : ""}</small></section>${hojeC() ? `<div class="tm-am" id="tx-am"></div>` : ""}` : `<form class="cx-f" id="cx-f"><input id="cx-in" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" placeholder="Digite uma palavra" aria-label="Seu palpite"><button class="btn">${cOc ? "Medindo" : "Chutar"}</button></form>${cErr ? `<p class="cx-er" role="alert">${esc(cErr)}</p>` : ""}${last ? `<div class="cx-ul"><small>Último palpite: ${perto(last.r).toLowerCase()}</small><ul>${row(last, "ult")}</ul></div>` : `<p class="cx-in">Chute qualquer palavra. Ela ganha uma posição pelo <b>sentido</b>: a secreta é a nº 1, e quanto menor o número, mais perto você está.</p>`}<div class="cx-bt"><button class="btn ghost sm" data-cx="dica">Pedir uma dica</button><button class="btn ghost sm" data-cx="desiste">Desistir</button></div>`}
      ${L.length ? `<ul class="cx-li">${L.map(g => row(g)).join("")}</ul>` : ""}${C.fim && C.top ? `<details class="cx-top"><summary>As ${C.top.length} palavras mais próximas</summary><ol>${C.top.map((w, k) => `<li><em>${k + 2}</em>${esc(w)}</li>`).join("")}</ol></details>` : ""}</div>${AK.strip("contexto")}</div>`;
    const i = $("#cx-in"); if (i) { i.value = tx; if (foco || innerWidth > 800) i.focus({ preventScroll: true }) } if (C.fim && hojeC()) TMS.amigos("contexto", C.won ? Math.max(2, 1000 - C.guesses.length) : 1, "#tx-am", v => v < 2 ? "Não acertou" : `${1000 - v} palpites`);
  }
  const falhaC = e => cErr = /sem_chave|off|not found|50[012]/.test(String(e.message)) ? "O Contexto precisa da IA do Enzola ligada no servidor. Tente mais tarde." : e.message === "calma" ? "Muitos palpites seguidos. Espere um pouquinho." : "Não consegui medir agora. Tente de novo.";
  async function ctxGuess(w) {
    w = String(w || "").trim().toLowerCase().replace(/\s+/g, " "); if (!w || cOc || C.fim) return; const P = w.split(/[ -]/).map(norm).filter(Boolean);
    cErr = C.guesses.some(g => norm(g.w) === norm(w)) ? "Você já chutou essa." : !P.length || typeof CX_TEM !== "undefined" && !P.every(x => x.length < 3 || CX_TEM.has(x) || CX_MAIS.has(x)) ? `Não conheço “${w}”. Esse palpite não contou.` : ""; if (cErr) { AK.snd("raspao"); return ctxPaint() }
    const c = C; cOc = true; ctxPaint(); try { const d = await ctxIA({ guess: w }); if (typeof d.p !== "number") throw new Error("off"); if (c === C) { C.guesses.push({ w: d.p >= 100 ? d.word || w : w, p: Math.max(0, Math.min(100, Math.round(d.p))), r: d.p >= 100 ? 1 : Number(d.rank) || Math.max(2, Math.round((100 - d.p) * 10)) }); const r = C.guesses.at(-1).r; AK.add("palp"); if (r <= 10) AK.max("perto", 1); AK.snd(r === 1 ? "vitoria" : r <= 60 ? "ouro" : r <= 300 ? "junta" : "raspao", 2); if (r === 1) ctxGanha(d.word || w); ctxSave() } } catch (e) { falhaC(e) } cOc = false; ctxPaint(); const i = $("#cx-in"); if (i) { i.value = ""; i.focus({ preventScroll: true }) }
  }
  function ctxGanha(w) { C.won = C.palavra = w; C.fim = true; const n = C.guesses.length; if (window.sePlay) sePlay("contexto"); AK.add("ac"); if (!C.dicas) AK.add("semd"); if (n <= 60) AK.max("a60", 1); if (n <= 30) AK.max("a30", 1); if (n <= 15) AK.max("a15", 1); if (hojeC()) { mgEarn("termo_mais", Math.max(5, 20 - 5 * C.dicas), "ctx:" + C.day); if (typeof lgStreakTick === "function") lgStreakTick(); AK.end("contexto", Math.max(50, 1000 - 12 * (n - 1) - 40 * C.dicas), { rank: true }) } else { AK.add("velho"); AK.end("contexto", 0, { rank: false }) } AK.start("contexto"); ctxTop() }
  async function ctxTop() { const c = C; try { const d = await ctxIA({ op: "fim" }); if (d.word) { c.palavra = d.word; c.top = (d.top || []).slice(0, 50); if (c === C) { ctxSave(); ctxPaint() } } } catch (e) { } }
  async function ctxDica() { if (cOc || C.fim) return; const c = C; cOc = true; cErr = ""; try { const d = await ctxIA({ op: "dica", best: Math.min(9999, ...C.guesses.map(g => g.r)), ja: C.guesses.map(g => g.w).slice(-150) }); if (!d.dica) throw new Error("velha"); if (c === C) { C.dicas++; C.guesses.push({ w: d.dica, p: d.p, r: d.rank, h: 1 }); AK.snd("poder"); ctxSave() } } catch (e) { e.message === "velha" || e.message === "vazio" ? cErr = "As dicas ainda não foram ligadas no servidor." : falhaC(e) } cOc = false; ctxPaint() }
  function ctxDesiste() { pkConfirm("Desistir desta palavra?", "A resposta aparece e o dia acaba sem moedas.", "Ver a resposta").then(async ok => { if (!ok || C.fim) return; const c = C; cOc = true; try { const d = await ctxIA({ op: "fim" }); if (!d.word) throw new Error("off"); c.fim = true; c.palavra = d.word; c.top = (d.top || []).slice(0, 50); if (c === C) { ctxSave(); AK.snd("bate") } } catch (e) { e.message === "vazio" ? cErr = "A resposta ainda não foi ligada no servidor." : falhaC(e) } cOc = false; ctxPaint() }) }
  function ctxDias() { const L = []; for (let i = 0; i < 21; i++) { const d = spDay(i); if (d < INI) break; const v = i ? lsGet(CKEY(d)) : TMS.dia("contexto"), x = v && (v.day || d) === d ? v : null; L.push(`<button data-cx="dia:${d}" aria-pressed="${d === C.day}"><b>${i ? dataC(d) : "Hoje"}</b><small>${x && x.won ? "Acertou" : x && x.fim ? "Desistiu" : x && (x.guesses || []).length ? "Começado" : "Não jogou"}</small></button>`) } modalShell(`<h2>Outros dias</h2><p class="sub">Dias anteriores não valem moedas.</p><div class="cx-di">${L.join("")}</div>`, false) }
  window.TX_TURMA = TURMA_OK; window.__tx = () => X;   // usado nos testes automáticos
  /* ---------- registro no hub ---------- */
  let vez = 0;
  const mountMode = mode => async el => {
    const v = ++vez; X = null; el.innerHTML = `<div id="tx-root"><div class="hub-load"><span class="hub-spin"></span>Abrindo…</div></div>`; AK.carrega(); TMS.pele();
    await Promise.all([TMS.carrega(), mode === "contexto" ? hubNeed("contexto-palavras.js").catch(() => { }) : 0]); if (v !== vez || !el.isConnected || !$("#tx-root")) return; if (mode === "contexto") return ctxAbre(day()); start(mode); paint();
  };
  for (const m of [...Object.keys(MODES), "contexto"]) AR_EXT[m] = { mount: mountMode(m), stop() { vez++; AK.sair() } };
  const active = () => !!$("#tx-root");
  document.addEventListener("keydown", e => {
    if (!active() || !X || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "") || $("#cx-f") || $(".cx2") || document.querySelector("#modal .modal")) return;
    if (e.key === "Enter") { if (X.over) return; e.preventDefault(); submit() } else if (e.key === "Backspace") { e.preventDefault(); type("⌫") } else { const k = norm(e.key); if (e.key.length === 1 && k) type(k) }
  });
  document.addEventListener("click", e => {
    if (!active()) return; let b;
    if ((b = e.target.closest("[data-tx-k]"))) return type(b.dataset.txK);
    if ((b = e.target.closest("[data-tx-id]"))) { start(b.dataset.txId); return paint() }
    if ((b = e.target.closest("[data-tx]"))) { const a = b.dataset.tx; if (a === "again") { start(X.mode, true); paint() } else if (a === "copy") { const t = shareText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copiado!"), () => toast("Não deu para copiar.")) } else if (a === "help") help(); return }
    if ((b = e.target.closest("[data-cx]"))) { const [a, v] = b.dataset.cx.split(":"); if (a === "dica") ctxDica(); else if (a === "desiste") ctxDesiste(); else if (a === "dias") ctxDias(); else if (a === "dia") { closeModal(); ctxAbre(v) } else modalShell(`<h2>Contexto do Enzola</h2><div class="ar-help"><ol><li>Existe uma palavra secreta por dia, igual para todo mundo.</li><li>Chute palavras. Cada uma ganha uma <b>posição</b>, conforme o sentido dela se parece com o da secreta.</li><li>A secreta é a <b>nº 1</b>. Até 60 é muito perto, até 300 é morno e acima disso é longe.</li></ol><p><b>Dica:</b> mostra uma palavra mais perto do que a sua melhor. Cada uma tira 5 moedas do prêmio.</p><p>Palavras que não existem não contam como palpite.</p><p>Acertar vale 20 Enzola Coins sem dica, e no mínimo 5. Dias anteriores não valem moedas.</p></div>`, false) }
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "cx-f") { e.preventDefault(); ctxGuess($("#cx-in").value); return }
  });
})();
