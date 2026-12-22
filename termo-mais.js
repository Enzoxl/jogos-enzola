/* Jogos Enzola — variações do Termo (Minigames): Dueto (2 palavras), Quarteto (4), Treino (sem limite),
   Inglês e Espanhol (com a tradução no final), Termo da Turma (palavras do nosso universo), Termo Duelo (online,
   contra um amigo, mesma palavra) e Contexto do Enzola (adivinhe pelo SENTIDO, com a IA medindo a proximidade).
   Dueto e Quarteto são do dia (iguais para todos); os outros sorteiam uma palavra nova a cada partida. */
(function () {
  const EN = "about:sobre above:acima actor:ator agree:concordar alarm:alarme album:álbum alive:vivo apple:maçã beach:praia beard:barba bread:pão brain:cérebro brave:corajoso bride:noiva brush:escova build:construir candy:doce chair:cadeira cheap:barato chess:xadrez chief:chefe child:criança clean:limpo clock:relógio cloud:nuvem coach:treinador couch:sofá crazy:louco crown:coroa dance:dançar dream:sonho dress:vestido drink:bebida eagle:águia early:cedo earth:terra empty:vazio enjoy:aproveitar every:cada faith:fé field:campo fight:luta floor:chão focus:foco fresh:fresco fruit:fruta funny:engraçado ghost:fantasma giant:gigante glass:vidro grape:uva grass:grama green:verde guess:adivinhar happy:feliz heart:coração horse:cavalo hotel:hotel house:casa human:humano jelly:gelatina juice:suco knife:faca laugh:rir lemon:limão light:luz lucky:sortudo lunch:almoço magic:mágica money:dinheiro month:mês mouse:rato mouth:boca movie:filme music:música night:noite ocean:oceano paint:pintar party:festa peace:paz phone:telefone piano:piano pizza:pizza plant:planta plate:prato power:poder queen:rainha quiet:quieto radio:rádio river:rio robot:robô round:redondo scary:assustador shark:tubarão sheep:ovelha shirt:camisa shoes:sapatos skate:skate sleep:dormir smile:sorriso snake:cobra sound:som space:espaço sport:esporte storm:tempestade sugar:açúcar sweet:doce table:mesa teeth:dentes tiger:tigre toast:torrada tooth:dente tower:torre train:trem truck:caminhão voice:voz water:água whale:baleia world:mundo write:escrever young:jovem zebra:zebra".split(" ").map(x => x.split(":"));
  const ES2 = "arbol:árvore arroz:arroz banco:banco barco:barco bolsa:bolsa bueno:bom calle:rua campo:campo canto:canto carne:carne carta:carta cielo:céu cinco:cinco clase:aula coche:carro comer:comer corto:curto costa:costa crema:creme cuero:couro dedos:dedos dulce:doce noche:noite feliz:feliz flaco:magro fuego:fogo fuera:fora gafas:óculos gallo:galo gente:gente gordo:gordo grado:grau grupo:grupo gusto:gosto hielo:gelo hogar:lar horno:forno huevo:ovo jamon:presunto joven:jovem juego:jogo lapiz:lápis largo:comprido leche:leite libro:livro limon:limão llave:chave lleno:cheio lugar:lugar madre:mãe manos:mãos marzo:março miedo:medo mundo:mundo museo:museu nadar:nadar negro:preto nieve:neve nubes:nuvens nuevo:novo padre:pai pared:parede patio:pátio pecho:peito perro:cachorro playa:praia plaza:praça pollo:frango queso:queijo radio:rádio reloj:relógio rubio:loiro saber:saber salud:saúde santo:santo silla:cadeira sobre:sobre tarde:tarde techo:teto tener:ter tigre:tigre tirar:tirar todos:todos traje:terno trigo:trigo valle:vale venta:venda verde:verde viaje:viagem viejo:velho vivir:viver volar:voar zorro:raposa".split(" ").map(x => x.split(":")).filter(x => x[0].length === 5);
  /* Termo da Turma: palavras do universo do site (hipopótamos, games, a turma) */
  const TURMA_OK = "lagoa barro nadar boiar capim dente filho manga fruta grama mario sonic zelda kirby crash spyro limbo gamer pixel skins coins album festa pizza memes noite praia salve labum pingo bagre nerds copas mitos lagos rodar tacos jogos fases chefe vidas pulos moeda dados torre bispo peoes xeque damas truco navio radar lance sorte bonus chave porta troca baile combo tiros mapas level vitor nivel ranks aposta? camisa?".split(" ").filter(w => /^[a-z]{5}$/.test(w));
  const W_PT = typeof TM_WORDS !== "undefined" ? TM_WORDS : ["amigo", "barco", "campo"];
  const MODES = {
    dueto: { n: 2, max: 7, daily: true, title: "Termo Dueto", list: () => W_PT, src: "termo_mais" },
    quarteto: { n: 4, max: 9, daily: true, title: "Termo Quarteto", list: () => W_PT, src: "termo_mais" },
    treino: { n: 1, max: 6, title: "Termo Treino", list: () => W_PT, src: "termo_mais" },
    "termo-en": { n: 1, max: 6, title: "Termo em Inglês", list: () => EN.map(x => x[0]), gloss: w => (EN.find(x => x[0] === w) || [])[1], src: "termo_mais" },
    "termo-es": { n: 1, max: 6, title: "Termo em Espanhol", list: () => ES2.map(x => x[0]), gloss: w => (ES2.find(x => x[0] === w) || [])[1], src: "termo_mais" },
    "termo-turma": { n: 1, max: 6, title: "Termo da Turma", list: () => TURMA_OK, src: "termo_mais" },
  };
  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ñ/g, "n").replace(/[^a-z]/g, "");
  const evalW = (g, a) => typeof tmEval === "function" ? tmEval(g, a) : "";
  const day = () => typeof spDay === "function" ? spDay(0) : new Date().toISOString().slice(0, 10);
  const seedOf = str => { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  let X = null;   // partida atual
  const KEY = m => `tx:${m}:${user ? user.id : "x"}`;
  function pick(mode, seed) { const L = MODES[mode].list(), r = rng(seed), out = []; while (out.length < MODES[mode].n) { const w = L[Math.floor(r() * L.length)]; if (!out.includes(w)) out.push(w) } return out }
  function start(mode, again) {
    const M = MODES[mode]; let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY(mode)) || "null") } catch (e) { }
    if (M.daily && !again && saved && saved.day === day() && !saved.extra) { X = { ...saved, mode, cur: "" }; return }
    if (!M.daily && !again && saved && !saved.over) { X = { ...saved, mode, cur: "" }; return }
    const seed = M.daily && !again ? seedOf(mode + day()) : (Math.random() * 1e9) | 0;
    X = { mode, ans: pick(mode, seed), rows: [], cur: "", over: false, won: false, day: day(), extra: !!(M.daily && again), solved: [] };
    save();
  }
  function save() { try { const o = { ...X }; delete o.cur; localStorage.setItem(KEY(X.mode), JSON.stringify(o)) } catch (e) { } }
  const stats = mode => { try { return JSON.parse(localStorage.getItem(`txs:${mode}:${user ? user.id : "x"}`) || "null") || { p: 0, w: 0, s: 0, b: 0, d: {} } } catch (e) { return { p: 0, w: 0, s: 0, b: 0, d: {} } } };
  function record(won, n) { const s = stats(X.mode); s.p++; if (won) { s.w++; s.s++; s.b = Math.max(s.b, s.s); s.d[n] = (s.d[n] || 0) + 1 } else s.s = 0; try { localStorage.setItem(`txs:${X.mode}:${user ? user.id : "x"}`, JSON.stringify(s)) } catch (e) { } }
  function submit() {
    if (!X || X.over) return; const M = MODES[X.mode] || { max: 6, n: 1 };
    if (X.cur.length < 5) { X.bump = X.rows.length; paint(); toast("Faltam letras."); return }
    X.rows.push(X.cur); X.cur = ""; X.reveal = X.rows.length - 1;
    X.ans.forEach((a, i) => { if (X.solved[i] == null && norm(X.rows[X.rows.length - 1]) === norm(a)) X.solved[i] = X.rows.length - 1 });
    const all = X.ans.every((_, i) => X.solved[i] != null);
    if (all || X.rows.length >= M.max) {
      X.over = true; X.won = all; if (window.sePlay) sePlay(MODES[X.mode] ? X.mode : "termo-duelo"); if (MODES[X.mode]) record(all, X.rows.length); if (typeof lgStreakTick === "function") lgStreakTick();
      if (all && MODES[X.mode]) mgEarn(M.src || "termo_mais", X.mode === "quarteto" ? 25 : X.mode === "dueto" ? 18 : 10, X.mode + ":" + X.day + ":" + (X.extra ? Date.now() : "d"));
    }
    if (MODES[X.mode]) save(); paint();
    if (X.onRow) X.onRow();
  }
  function type(l) { if (!X || X.over) return; if (l === "⌫") X.cur = X.cur.slice(0, -1); else if (l === "↵") return submit(); else if (X.cur.length < 5 && /^[a-zç]$/.test(l)) X.cur += l; paint() }
  function keyState(i) { const st = {}, rank = { x: 1, y: 2, g: 3 }; X.rows.forEach((r, ri) => { if (X.solved[i] != null && ri > X.solved[i]) return; const e = evalW(norm(r), norm(X.ans[i])); [...norm(r)].forEach((c, k) => { if ((rank[e[k]] || 0) > (rank[st[c]] || 0)) st[c] = e[k] }) }); return st }
  function boardHTML(i) {
    const M = MODES[X.mode] || { max: 6 }, a = norm(X.ans[i]), sol = X.solved[i];
    let h = `<div class="tx-board${sol != null ? " ok" : ""}${X.over && sol == null ? " bad" : ""}">`;
    for (let r = 0; r < M.max; r++) {
      const done = r < X.rows.length && (sol == null || r <= sol), word = done ? norm(X.rows[r]) : (r === X.rows.length && sol == null && !X.over) ? X.cur : "", ev = done ? evalW(word, a) : "";
      h += `<div class="tx-r${X.reveal === r ? " rv" : ""}${X.bump === r && sol == null ? " bump" : ""}">${[0, 1, 2, 3, 4].map(k => `<span class="tm-t ${done ? ev[k] : word[k] ? "fill" : ""}" style="--d:${k * .16}s">${esc((word[k] || "").toUpperCase())}</span>`).join("")}</div>`;
    }
    if (X.over && sol == null) h += `<p class="tx-ans">${esc(X.ans[i].toUpperCase())}</p>`;
    return h + "</div>";
  }
  function kbHTML() {
    const sts = X.ans.map((_, i) => keyState(i)), n = X.ans.length;
    const key = l => { const cls = n === 1 ? (sts[0][l] || "") : ""; const seg = n > 1 ? `<i class="tx-seg n${n}">${sts.map((s, i) => `<b class="${X.solved[i] != null ? "z" : s[l] || ""}"></b>`).join("")}</i>` : ""; return `<button class="tm-k ${cls}" data-tx-k="${l}">${seg}<span>${l.toUpperCase()}</span></button>` };
    return `<div class="tm-kb">${["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((r, j) => `<div class="tm-kr">${j === 2 ? `<button class="tm-k wide" data-tx-k="↵">ENTER</button>` : ""}${[...r].map(key).join("")}${j === 2 ? `<button class="tm-k wide" data-tx-k="⌫" aria-label="Apagar">⌫</button>` : ""}</div>`).join("")}</div>`;
  }
  function shareText() { const M = MODES[X.mode]; return `${M.title}${M.daily && !X.extra ? " " + X.day.split("-").reverse().slice(0, 2).join("/") : ""} ${X.won ? X.rows.length : "X"}/${M.max}\n` + X.ans.map((a, i) => X.solved[i] != null ? ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣"][X.solved[i]] || "✅" : "🟥").join(" ") }
  function resHTML() {
    const M = MODES[X.mode], s = stats(X.mode), gl = M.gloss ? X.ans.map(a => `<b>${esc(a.toUpperCase())}</b> = ${esc(M.gloss(a) || "?")}`).join(" · ") : "";
    return `<div class="tx-res"><b class="tx-big">${X.won ? `🎉 Acertou em ${X.rows.length}/${M.max}!` : "Não foi dessa vez"}</b>${gl ? `<p class="tx-gl">📖 ${gl}</p>` : ""}
      <div class="tx-st"><span><b>${s.p}</b>jogos</span><span><b>${s.p ? Math.round(s.w / s.p * 100) : 0}%</b>vitórias</span><span><b>${s.s}</b>sequência</span><span><b>${s.b}</b>melhor</span></div>
      <div class="cg-menu-a">${M.daily ? `<button class="btn" data-tx="again">Jogar uma extra</button>` : `<button class="btn" data-tx="again">Nova palavra</button>`}<button class="btn ghost" data-tx="copy">Copiar resultado</button></div>
      ${M.daily && !X.extra ? `<p class="muted" style="font-size:13px">Um desafio novo do ${M.title} amanhã.</p>` : ""}</div>`;
  }
  function paint() {
    const root = $("#tx-root"); if (!root || !X) return; const M = MODES[X.mode];
    root.innerHTML = `<div class="ar-game tx tx-n${X.ans.length}">${mgHud(M.title, [["Tentativa", "tx-tr", `${Math.min(X.rows.length + (X.over ? 0 : 1), M.max)}/${M.max}`]], `<button class="iconbtn" data-tx="help" aria-label="Como jogar">?</button>`)}
      <div class="tx-boards">${X.ans.map((_, i) => boardHTML(i)).join("")}</div>${X.over ? resHTML() : kbHTML()}</div>`;
    X.reveal = -1; X.bump = -1;
  }
  function help() { modalShell(`<h2>❓ ${esc(MODES[X.mode].title)}</h2><div class="ar-help"><ol><li>Adivinhe ${X.ans.length > 1 ? `as <b>${X.ans.length} palavras</b> ao mesmo tempo — cada palpite vale para todas` : "a palavra de <b>5 letras</b>"} em ${MODES[X.mode].max} tentativas.</li><li>🟩 letra certa no lugar certo · 🟨 a letra existe em outro lugar · ⬛ não tem.</li>${X.ans.length > 1 ? "<li>No teclado, cada tecla mostra a cor em cada palavra (em ordem).</li>" : ""}<li>Acentos não importam.</li></ol></div>`, false) }
  /* ---------- Termo Duelo (online) ---------- */
  const D = { R: null, view: "menu", err: "", st: null, mine: null, opp: {} };
  function duelPaint() {
    const root = $("#tx-root"); if (!root) return;
    if (D.view === "menu") { root.innerHTML = `<div class="ar-game tx">${mgHud("⚔️ Termo Duelo")}${mgLobbyHTML({ game: "termo-duelo", title: "Você contra um amigo", text: "Os dois recebem a MESMA palavra. Você vê as cores das tentativas do outro (sem as letras). Quem acertar primeiro ganha!", err: D.err })}</div>`; return }
    const R = D.R, st = D.st || {}, opp = R.players.find(p => p.id !== user.id), op = opp && D.opp[opp.id];
    const head = mgRoomBar(R, "Termo Duelo", 'data-txd="leave"');
    if (!st.phase || st.phase === "lobby") { root.innerHTML = `<div class="ar-game tx">${head}<div class="panel dg-box"><h3>Sala ${esc(R.code)}</h3>${mgPlayersHTML(R)}<p class="muted">${R.players.length < 2 ? "Esperando um amigo entrar…" : R.host ? "Tudo pronto!" : "Esperando o anfitrião começar."}</p>${R.host && R.players.length >= 2 ? `<button class="btn" data-txd="go">Começar duelo</button>` : ""}</div></div>`; return }
    const mini = rows => `<div class="tx-mini">${Array.from({ length: 6 }, (_, i) => `<div>${[0, 1, 2, 3, 4].map(k => `<i class="${rows && rows[i] ? rows[i][k] : ""}"></i>`).join("")}</div>`).join("")}</div>`;
    const res = st.phase === "end" ? `<div class="tx-res"><b class="tx-big">${st.win === user.id ? "🏆 Você venceu!" : st.win ? `😵 ${esc((R.players.find(p => p.id === st.win) || {}).n || "O outro")} venceu` : "🤝 Empate"}</b><p>A palavra era <b>${esc(st.word.toUpperCase())}</b></p>${R.host ? `<button class="btn" data-txd="go">Revanche</button>` : `<p class="muted">Esperando o anfitrião pedir revanche…</p>`}</div>` : "";
    X.over = X.over || st.phase === "end";
    root.innerHTML = `<div class="ar-game tx">${head}<div class="tx-duel"><div class="tx-me"><small>Você</small><div class="tx-boards">${boardHTML(0)}</div></div><div class="tx-op"><small>${esc(opp ? opp.n : "Adversário")}${op && op.done ? (op.won ? " ✅" : " ❌") : ""}</small>${mini(op && op.rows)}</div></div>${res || (X.over ? `<p class="muted tx-wait">Esperando o adversário terminar…</p>` : kbHTML())}</div>`;
    X.reveal = -1; X.bump = -1;
  }
  function duelJoin(code, create) {
    if (D.R) D.R.leave();
    D.err = ""; D.st = null; D.opp = {};
    const R = D.R = mgRoom("termo-duelo", code || MG_CODE(), {
      max: 2,
      onPlayers: () => { if (R.host && D.st) R.pub(D.st); duelPaint() },
      onState: st => {
        const prev = D.st; D.st = st;
        if (st.phase === "play" && (!prev || prev.round !== st.round)) { X = { mode: "duelo", ans: [st.word], rows: [], cur: "", over: false, won: false, solved: [], onRow: duelRow }; D.opp = {} }
        duelPaint();
      },
      onEv: (p, from) => { if (p.k === "rows") { D.opp[from] = p; if (R.host) duelJudge() ; duelPaint() } },
      onError: () => { D.R = null; D.view = "menu"; D.err = "Não consegui entrar na sala. Confira o código ou tente de novo."; duelPaint() },
      onFull: () => { R.leave(); D.R = null; D.view = "menu"; D.err = "Essa sala já tem 2 jogadores."; duelPaint() },
    });
    D.view = "room"; duelPaint();
  }
  function duelRow() {
    const st = D.st; if (!st || !X) return;
    const rows = X.rows.map(r => evalW(norm(r), norm(st.word))), done = X.over, won = X.won;
    const me = { k: "rows", rows, done, won, at: Date.now() }; D.opp[user.id] = me; D.R.send("ev", me);
    if (D.R.host) duelJudge(); duelPaint();
  }
  function duelJudge() {
    const R = D.R, st = D.st; if (!R || !R.host || !st || st.phase !== "play") return;
    const ps = R.players.map(p => D.opp[p.id]).filter(Boolean);
    const winners = R.players.filter(p => D.opp[p.id] && D.opp[p.id].won).sort((a, b) => D.opp[a.id].rows.length - D.opp[b.id].rows.length || D.opp[a.id].at - D.opp[b.id].at);
    if (winners.length) { R.pub({ ...st, phase: "end", win: winners[0].id }); if (winners[0].id === user.id) mgEarn("termo_mais", 12, "duelo:" + R.code + ":" + st.round) }
    else if (ps.length >= 2 && ps.every(p => p.done)) R.pub({ ...st, phase: "end", win: null });
  }
  /* ---------- Contexto do Enzola (pela IA) ---------- */
  const C = { guesses: [], busy: false, err: "", won: false };
  const CKEY = () => `ctx:${day()}:${user ? user.id : "x"}`;
  function ctxLoad() { try { const o = JSON.parse(localStorage.getItem(CKEY()) || "null"); Object.assign(C, { guesses: [], won: false, err: "" }, o || {}); C.guesses = C.guesses.filter(g => g.r) } catch (e) { } }   // palpites da versão antiga (só %) não valem mais
  function ctxSave() { try { localStorage.setItem(CKEY(), JSON.stringify({ guesses: C.guesses, won: C.won })) } catch (e) { } }
  /* como no Contexto original: o que vale é a POSIÇÃO da palavra (1 = a secreta). Quanto menor, mais perto */
  const heat = r => r <= 1 ? "🎯" : r <= 15 ? "🔥" : r <= 60 ? "🌶️" : r <= 200 ? "☀️" : r <= 500 ? "🌤️" : "🧊";
  const zone = r => r <= 60 ? "g" : r <= 300 ? "y" : "r";
  function ctxPaint() {
    const root = $("#tx-root"); if (!root) return;
    const sorted = [...C.guesses].sort((a, b) => a.r - b.r), last = C.guesses[C.guesses.length - 1];
    const row = g => `<div class="cx-r z-${zone(g.r)}${last && g.w === last.w ? " last" : ""}"><b>${esc(g.w)}</b><i style="--p:${Math.max(3, g.p)}%"><span></span></i><em>${g.r <= 1 ? "🎯 1" : `${heat(g.r)} ${g.r.toLocaleString("pt-BR")}`}</em></div>`;
    root.innerHTML = `<div class="ar-game tx cx">${mgHud("🧭 Contexto do Enzola", [["Palpites", "cx-n", C.guesses.length]], `<button class="iconbtn" data-cx="help" aria-label="Como jogar">?</button>`)}
      ${C.won ? `<div class="tx-res"><b class="tx-big">🎯 Acertou: ${esc(C.won.toUpperCase())}!</b><p>Em ${C.guesses.length} palpites. Volte amanhã para uma palavra nova.</p></div>` : `<form class="cx-f" id="cx-f"><input id="cx-in" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" placeholder="Digite uma palavra…" aria-label="Seu palpite"${C.busy ? " disabled" : ""}><button class="btn"${C.busy ? " disabled" : ""}>${C.busy ? "Medindo…" : "Chutar"}</button></form>`}
      ${C.err ? `<p class="dg-err" role="alert">${esc(C.err)}</p>` : ""}
      ${last && !C.won ? `<div class="cx-last">Último: ${row(last)}</div>` : ""}
      <div class="cx-list">${sorted.map(row).join("") || `<p class="muted">A palavra secreta é a mesma para todo mundo hoje. Chute qualquer palavra: ela ganha uma <b>posição</b> pelo sentido. A secreta é a nº 1; quanto menor o número, mais perto você está.</p>`}</div></div>`;
    const i = $("#cx-in"); if (i && !C.busy) i.focus({ preventScroll: true });
  }
  async function ctxGuess(w) {
    w = String(w || "").trim().toLowerCase(); if (!w || C.busy) return;
    if (C.guesses.some(g => norm(g.w) === norm(w))) { C.err = "Você já chutou essa."; ctxPaint(); return }
    C.busy = true; C.err = ""; ctxPaint();
    try {
      const { data, error } = await sb.functions.invoke("enzola-ia", { body: { action: "contexto", day: day(), guess: w } });
      if (error || !data || typeof data.p !== "number") throw new Error((data && data.error) || "off");
      C.guesses.push({ w, p: Math.max(0, Math.min(100, Math.round(data.p))), r: data.p >= 100 ? 1 : (Number(data.rank) || Math.max(2, Math.round((100 - data.p) * 10))) });
      if (data.p >= 100) { C.won = data.word || w; mgEarn("termo_mais", 20, "ctx:" + day()); if (typeof lgStreakTick === "function") lgStreakTick() }
      ctxSave();
    } catch (e) { C.err = /off|not found|500|501/.test(String(e.message)) ? "O Contexto precisa da IA do Enzola ligada no servidor (veja o LEIA-ME). Tente mais tarde." : "Não consegui medir agora. Tente de novo." }
    C.busy = false; ctxPaint();
  }
  window.__tx = () => X;   // usado nos testes automáticos
  /* ---------- registro no hub ---------- */
  const mountMode = mode => el => {
    el.innerHTML = `<div id="tx-root"></div>`;
    if (mode === "termo-duelo") { if (window.mgPending && window.mgPending.game === "termo-duelo") { const c = window.mgPending.code; window.mgPending = null; duelJoin(c) } else { D.view = D.R ? "room" : "menu"; duelPaint() } return }
    if (mode === "contexto") { ctxLoad(); ctxPaint(); return }
    start(mode); paint();
  };
  for (const m of [...Object.keys(MODES), "termo-duelo", "contexto"]) AR_EXT[m] = { mount: mountMode(m), stop() { if (m === "termo-duelo" && D.R) { D.R.leave(); D.R = null; D.view = "menu" } } };
  const active = () => !!$("#tx-root");
  const isDuel = () => X && X.mode === "duelo";
  const repaint = () => isDuel() ? duelPaint() : paint();
  document.addEventListener("keydown", e => {
    if (!active() || !X || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "") || $("#cx-f")) return;
    if (e.key === "Enter") { e.preventDefault(); submit(); if (isDuel()) duelPaint() } else if (e.key === "Backspace") { e.preventDefault(); type("⌫"); if (isDuel()) duelPaint() } else if (/^[a-zA-ZçÇ]$/.test(e.key)) { type(e.key.toLowerCase()); if (isDuel()) duelPaint() }
  });
  const _paint = paint; paint = function () { if (isDuel()) return duelPaint(); _paint() };
  document.addEventListener("click", e => {
    if (!active()) return; let b;
    if ((b = e.target.closest("[data-tx-k]"))) { type(b.dataset.txK); return }
    if ((b = e.target.closest("[data-tx]"))) { const a = b.dataset.tx; if (a === "again") { start(X.mode, true); paint() } else if (a === "copy") { const t = shareText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copiado!"), () => toast("Não deu para copiar.")) } else if (a === "help") help(); return }
    if ((b = e.target.closest("[data-txd]"))) { const a = b.dataset.txd; if (a === "leave") { if (D.R) D.R.leave(); D.R = null; D.view = "menu"; X = null; duelPaint() } else if (a === "go" && D.R && D.R.host) { const r = ((D.st && D.st.round) || 0) + 1; D.R.pub({ phase: "play", round: r, word: pick("treino", (Math.random() * 1e9) | 0)[0], win: null }) } return }
    if ((b = e.target.closest("[data-mg-create='termo-duelo']"))) { duelJoin(null, true); return }
    if ((b = e.target.closest("[data-cx='help']"))) { modalShell(`<h2>❓ Contexto do Enzola</h2><div class="ar-help"><ol><li>Existe uma palavra secreta do dia.</li><li>Chute qualquer palavra. Ela recebe uma <b>posição</b> de acordo com o quanto o sentido dela se parece com o da secreta, comparando com mais de mil palavras.</li><li>A palavra secreta é a <b>nº 1</b>. Posição 2 é a mais parecida de todas, 50 já é bem perto, 500 é longe. 🟢 perto · 🟡 morno · 🔴 longe.</li><li>Use as palavras com número menor para chegar lá!</li></ol></div>`, false); return }
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "cx-f") { e.preventDefault(); ctxGuess($("#cx-in").value); return }
    const f = e.target.closest && e.target.closest("[data-mg-join='termo-duelo']"); if (f) { e.preventDefault(); const c = f.querySelector("input").value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) { D.err = "O código tem 5 letras/números."; duelPaint(); return } duelJoin(c) }
  });
})();
