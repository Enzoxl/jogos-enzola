/* Jogos Enzola — Desenha & Adivinha (estilo Gartic) · aba "Outros jogos"
   Salas com código de 5 letras num canal Realtime privado "draw:CODE" (broadcast + presença).
   O anfitrião (quem entrou primeiro) é a "autoridade": sorteia palavras, confere palpites, pontua e passa a vez.
   Se o anfitrião sair, o próximo da fila assume. */
const DG_WORDS = ("gato,cachorro,elefante,girafa,leão,tartaruga,pinguim,coruja,polvo,tubarão,golfinho,borboleta,aranha,cobra,jacaré,macaco,cavalo,vaca,porco,galinha,coelho,urso,panda,canguru,abelha,formiga,caracol,baleia,caranguejo,estrela do mar," +
  "pizza,hambúrguer,sorvete,bolo,banana,maçã,melancia,abacaxi,morango,uva,cenoura,tomate,ovo frito,pipoca,sanduíche,chocolate,pão,queijo,macarrão,sushi,café,leite,biscoito,cachorro-quente,batata frita,melão,laranja,limão,milho," +
  "casa,carro,bicicleta,avião,navio,trem,foguete,helicóptero,ônibus,moto,caminhão,barco,balão,submarino,patinete,trator," +
  "sol,lua,estrela,nuvem,chuva,arco-íris,vulcão,montanha,praia,ilha,árvore,flor,cacto,cogumelo,folha,raio,neve,boneco de neve,tornado,cachoeira,deserto,floresta,rio,ponte," +
  "óculos,chapéu,sapato,camiseta,meia,mochila,guarda-chuva,relógio,anel,coroa,luva,gravata,vestido,bota,boné,colar," +
  "bola,violão,piano,bateria,microfone,fone de ouvido,controle de videogame,dado,xadrez,pipa,bolo de aniversário,presente,balões,fogos de artifício,vela,cartas,skate,bicicleta ergométrica,barraca de acampamento,fogueira," +
  "telefone,computador,televisão,geladeira,fogão,cama,sofá,cadeira,mesa,janela,porta,escada,chave,lâmpada,vassoura,tesoura,martelo,serrote,martelo,lápis,caneta,livro,caderno,régua,mochila escolar,quadro negro,microscópio,telescópio,bússola,mapa,martelo," +
  "robô,fantasma,dragão,unicórnio,sereia,vampiro,bruxa,pirata,astronauta,ninja,palhaço,rei,rainha,princesa,cavaleiro,zumbi,alienígena,esqueleto,múmia,duende,super-herói,mágico,fada," +
  "médico,bombeiro,policial,professor,cozinheiro,dentista,jogador de futebol,nadador,fotógrafo,pescador,agricultor,cantor," +
  "dentista,coração,olho,boca,mão,pé,dente,nariz,orelha,cérebro,esqueleto,digital,bigode,barba,cabelo,sorriso," +
  "hipopótamo,melancia gigante,pé de feijão,casa na árvore,castelo,igreja,farol,moinho,pirâmide,iglu,circo,hospital,escola,padaria,supermercado,estádio,cinema,parque de diversões,roda-gigante,montanha-russa,piscina,tobogã,escorregador,balanço,gangorra").split(",").filter((w, i, a) => a.indexOf(w) === i);
const DG_COLORS = ["#000000", "#7f7f7f", "#ffffff", "#e5484d", "#f76b15", "#ffd60a", "#30a46c", "#12a594", "#0090ff", "#6e56cf", "#e93d82", "#8b5a2b"];
const DG_SIZES = [[4, "Fino"], [10, "Médio"], [22, "Grosso"]];
const DG_CV = { w: 800, h: 600 };
const dgNorm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const dgLeven = (a, b) => { const m = a.length, n = b.length; if (Math.abs(m - n) > 1) return 9; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n] };
let dg = { view: "menu", code: "", ch: null, me: null, players: [], host: false, S: null, log: [], strokes: [], cur: null, pend: [], word: "", color: "#000000", size: 10, tool: "pen", turnSeen: -1, needSent: -1, timer: 0, flush: 0, pkey: "", err: "", words3: null, endsAt: 0, rev: [], t0: 0, total: 0, mine: 0 };

/* ---------- entrar / sair ---------- */
const dgCode = () => Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
function dgJoin(code) {
  code = String(code || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { dg.err = "O código tem 5 letras/números."; dgRender(); return }
  if (!sb || !user) { dg.err = "Entre na sua conta para jogar."; dgRender(); return }
  dgLeave(true); dg.err = ""; dg.code = code; dg.me = user.id; dg.view = "room"; dg.log = []; dg.S = null; dg.strokes = []; dg.turnSeen = -1; dg.needSent = -1;
  const ch = sb.channel("draw:" + code, { config: { private: true, presence: { key: user.id }, broadcast: { self: false } } }); dg.ch = ch;
  ch.on("presence", { event: "sync" }, dgSync);
  for (const ev of ["st", "d", "u", "cl", "all", "need", "g", "chat", "ok", "close", "opts", "pick", "word", "kick"]) ch.on("broadcast", { event: ev }, m => dgEv(ev, m.payload || {}));
  ch.subscribe(st => {
    if (st === "SUBSCRIBED") ch.track({ n: nick(), a: profile && profile.avatar || null, t: Date.now() });
    else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") { if (dg.ch === ch) { dgLeave(); dg.err = "Não consegui entrar na sala. Tente de novo."; dgRender() } }
  });
  clearInterval(dg.timer); dg.timer = setInterval(dgTick, 400); dg.flush = setInterval(dgFlush, 110);
  dgRender();
}
function dgLeave(silent) {
  clearInterval(dg.timer); clearInterval(dg.flush);
  if (dg.ch) { try { dg.ch.untrack() } catch (e) { } try { sb.removeChannel(dg.ch) } catch (e) { } }
  dg.ch = null; dg.S = null; dg.players = []; dg.host = false; dg.strokes = []; dg.cur = null; dg.pend = []; dg.word = ""; dg.words3 = null; dg.pkey = "";
  if (!silent) { dg.view = "menu"; dg.code = "" }
}
const dgSend = (event, payload) => { if (dg.ch) dg.ch.send({ type: "broadcast", event, payload }) };

/* ---------- presença e anfitrião ---------- */
function dgSync() {
  if (!dg.ch) return;
  const st = dg.ch.presenceState(), pl = [];
  for (const [id, arr] of Object.entries(st)) { const m = arr && arr[0]; if (m) pl.push({ id, n: m.n || "Jogador", a: m.a, t: m.t || 0 }) }
  pl.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); dg.players = pl;
  const was = dg.host; dg.host = pl.length > 0 && pl[0].id === dg.me;
  if (dg.host) {
    if (!dg.S) dg.S = { phase: "lobby", round: 0, rounds: 3, time: 80, order: [], ti: -1, drawer: "", turn: 0, hint: "", word: "", scores: {}, guessed: {}, left: 0 };
    if (!was) dgTakeover();
    const S = dg.S, ids = pl.map(p => p.id);
    if ((S.phase === "choose" || S.phase === "draw") && !ids.includes(S.drawer)) dgEndTurn();
    else if (S.phase !== "lobby" && S.phase !== "end" && ids.length < 2) { S.phase = "lobby"; dgNote("Jogadores insuficientes. Voltando ao lobby.") }
    const key = ids.join(","); if (key !== dg.pkey || !was) { dg.pkey = key; dgPub() }
  }
  dgUI();
}
function dgTakeover() {
  const S = dg.S; if (!S) return; dg.endsAt = Date.now() + Math.max(0, (S.left || 0) - (Date.now() - (S._at || Date.now())));
  if (S.phase === "choose" || S.phase === "draw") { dg.word = ""; dgEndTurn() }
}
const dgNote = t => { dgLog({ sys: 1, t }); dgSend("chat", { sys: 1, t }) };

/* ---------- lógica do anfitrião ---------- */
function dgPub() {
  const S = dg.S; if (!S) return; S.left = Math.max(0, dg.endsAt - Date.now()); S.players = dg.players.map(p => p.id);
  const snap = { ...S }; delete snap._at; dgSend("st", snap); S._at = Date.now(); dgUI();
}
function dgStart() {
  const S = dg.S; if (!dg.host || !S || dg.players.length < 2) return;
  S.order = dg.players.map(p => p.id); S.round = 1; S.ti = -1; S.scores = {}; S.order.forEach(i => S.scores[i] = 0); S.guessed = {};
  dgNext();
}
function dgNext() {
  const S = dg.S; let guard = 0;
  for (;;) {
    S.ti++; if (S.ti >= S.order.length) { S.ti = 0; S.round++ }
    if (S.round > S.rounds) { S.phase = "end"; S.word = ""; S.drawer = ""; dg.endsAt = 0; dgPub(); return }
    if (dg.players.find(p => p.id === S.order[S.ti]) || ++guard > 30) break;
  }
  const pool = DG_WORDS.slice(), w3 = []; while (w3.length < 3) w3.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  dg.words3 = w3; dg.word = ""; dg.wordMine = ""; dg.myWords = null; dg.rev = []; S.drawer = S.order[S.ti]; S.turn++; S.phase = "choose"; S.hint = ""; S.word = ""; S.guessed = {}; dg.endsAt = Date.now() + 15000;
  dgPub(); dgSend("opts", { to: S.drawer, w: w3, turn: S.turn }); if (S.drawer === dg.me) dgOnOpts(w3);
}
function dgPickWord(i) {
  const S = dg.S; if (!S || S.phase !== "choose" || !dg.words3) return;
  dg.word = dg.words3[Math.max(0, Math.min(2, i | 0))]; dg.words3 = null; S.phase = "draw"; dg.t0 = Date.now(); dg.total = S.time * 1000; dg.endsAt = dg.t0 + dg.total; dg.rev = [];
  S.hint = dgHint(); dgPub(); dgSend("word", { to: S.drawer, w: dg.word, turn: S.turn }); if (S.drawer === dg.me) dg.mine = S.turn, dg.wordMine = dg.word;
}
function dgHint() { return [...dg.word].map((c, i) => /[a-zA-ZÀ-ÿ0-9]/.test(c) ? (dg.rev.includes(i) ? c : "_") : c === " " ? "  " : c).join(" ") }
function dgEndTurn() {
  const S = dg.S; if (!S) return; S.phase = "reveal"; S.word = dg.word || ""; dg.endsAt = Date.now() + 5000; dgPub();
}
function dgOnGuess(uid, text) {
  const S = dg.S; if (!dg.host || !S) return; text = String(text || "").slice(0, 60).trim(); if (!text) return;
  if (typeof hateCheck === "function" && hateCheck(text)) return;
  const live = S.phase === "draw" && uid !== S.drawer && !S.guessed[uid];
  if (live && dgNorm(text) === dgNorm(dg.word)) {
    const left = Math.max(0, dg.endsAt - Date.now()), pts = 100 + Math.round(400 * left / Math.max(1, dg.total));
    S.guessed[uid] = pts; S.scores[uid] = (S.scores[uid] || 0) + pts; S.scores[S.drawer] = (S.scores[S.drawer] || 0) + 60;
    dgSend("ok", { uid, pts }); dgOk(uid, pts);
    const guessers = S.order.filter(i => i !== S.drawer && dg.players.find(p => p.id === i));
    if (guessers.every(i => S.guessed[i])) { dgPub(); dgEndTurn() } else dgPub();
    return;
  }
  const priv = S.phase === "draw" && (uid === S.drawer || S.guessed[uid]) ? 1 : 0, m = { uid, t: text, p: priv };
  if (live && dgNorm(dg.word).length > 3 && dgLeven(dgNorm(text), dgNorm(dg.word)) <= 1) { if (uid === dg.me) dgLog({ sys: 1, t: "Está quase! 🔥" }); else dgSend("close", { to: uid }) }
  dgSend("chat", m); dgLog(m);
}
function dgTick() {
  const root = $("#dg-root");
  if (!root) { dgLeave(); return }
  if (!root.firstChild) dgRender();
  const S = dg.S; if (!S) return;
  if (dg.host) {
    const now = Date.now();
    if (S.phase === "choose" && now >= dg.endsAt) dgPickWord(Math.floor(Math.random() * 3));
    else if (S.phase === "draw") {
      if (now >= dg.endsAt) dgEndTurn();
      else { const f = (now - dg.t0) / dg.total, want = f > .75 ? 2 : f > .45 ? 1 : 0, w = [...dg.word]; const idx = w.map((c, i) => /[a-zA-ZÀ-ÿ0-9]/.test(c) ? i : -1).filter(i => i >= 0);
        if (w.length > 3 && dg.rev.length < want && idx.length > 3) { const left = idx.filter(i => !dg.rev.includes(i)); dg.rev.push(left[Math.floor(Math.random() * left.length)]); S.hint = dgHint(); dgPub() } }
    } else if (S.phase === "reveal" && now >= dg.endsAt) dgNext();
  }
  dgTimerUI();
}
const dgLeft = () => { const S = dg.S; if (!S || !S._at) return 0; return Math.max(0, (S.left || 0) - (Date.now() - S._at)) };

/* ---------- eventos recebidos ---------- */
function dgEv(ev, p) {
  const S = dg.S;
  if (ev === "st") {
    if (dg.host) return; const prevTurn = dg.S && dg.S.turn; p._at = Date.now(); dg.S = p;
    if (p.turn !== dg.turnSeen) { dg.turnSeen = p.turn; dg.strokes = []; dg.cur = null; dgClearCv(); if (p.drawer !== dg.me) dg.wordMine = "" }
    if (p.phase === "draw" && p.drawer !== dg.me && dg.needSent !== p.turn && !dg.strokes.length) { dg.needSent = p.turn; dgSend("need", { turn: p.turn }) }
    dgUI(); return;
  }
  if (ev === "d") { dgRecvStroke(p); return }
  if (ev === "u") { dg.strokes = dg.strokes.filter(s => s.id !== p.id); dgRedraw(); return }
  if (ev === "cl") { dg.strokes = []; dgRedraw(); return }
  if (ev === "need") { if (S && S.drawer === dg.me && S.phase === "draw") dgSend("all", { turn: S.turn, strokes: dg.strokes }); return }
  if (ev === "all") { if (S && p.turn === S.turn && S.drawer !== dg.me) { dg.strokes = (p.strokes || []).slice(-300); dgRedraw() } return }
  if (ev === "g") { dgOnGuess(p.u, p.t); return }
  if (ev === "chat") { dgLog(p); return }
  if (ev === "ok") { dgOk(p.uid, p.pts); return }
  if (ev === "close") { if (p.to === dg.me) dgLog({ sys: 1, t: "Está quase! 🔥" }); return }
  if (ev === "opts") { if (p.to === dg.me) dgOnOpts(p.w); return }
  if (ev === "pick") { if (dg.host && S && S.phase === "choose" && p.u === S.drawer) dgPickWord(p.i); return }
  if (ev === "word") { if (p.to === dg.me) { dg.wordMine = p.w; dgUI() } return }
  if (ev === "kick") { if (p.to === dg.me) { dgLeave(); dg.err = "Você foi removido da sala pelo anfitrião."; dgRender() } return }
}
function dgOnOpts(w) { dg.myWords = w; dgUI() }
function dgLog(m) { dg.log.push(m); if (dg.log.length > 80) dg.log.shift(); dgChatUI() }
function dgOk(uid, pts) { const p = dg.players.find(x => x.id === uid); dgLog({ sys: 1, ok: 1, t: `${uid === dg.me ? "Você" : (p ? p.n : "Alguém")} acertou! +${pts}` }); dgUI() }

/* ---------- desenho ---------- */
function dgCtx() { const c = $("#dg-cv"); return c ? c.getContext("2d") : null }
function dgClearCv() { const x = dgCtx(); if (!x) return; x.fillStyle = "#fff"; x.fillRect(0, 0, DG_CV.w, DG_CV.h) }
function dgSeg(x, s, from) {
  const P = s.p; x.strokeStyle = s.c; x.fillStyle = s.c; x.lineWidth = s.s; x.lineCap = "round"; x.lineJoin = "round";
  const px = i => P[i] * DG_CV.w / 1000, py = i => P[i + 1] * DG_CV.h / 1000;
  if (P.length === 2 || from === 0) { x.beginPath(); x.arc(px(0), py(0), s.s / 2, 0, 6.2832); x.fill() }
  x.beginPath(); let i = Math.max(0, from - 2); x.moveTo(px(i), py(i)); for (i += 2; i < P.length; i += 2) x.lineTo(px(i), py(i)); x.stroke();
}
function dgRedraw() { const x = dgCtx(); if (!x) return; dgClearCv(); for (const s of dg.strokes) dgSeg(x, s, 0) }
function dgRecvStroke(p) {
  if (dg.S && dg.S.drawer === dg.me) return; let s = dg.strokes.find(q => q.id === p.id); const x = dgCtx(); if (!x || !Array.isArray(p.p)) return;
  if (!s) { s = { id: String(p.id), c: /^#[0-9a-f]{6}$/i.test(p.c) ? p.c : "#000000", s: Math.max(1, Math.min(40, +p.s || 8)), p: [] }; dg.strokes.push(s) }
  const from = s.p.length; for (const n of p.p) s.p.push(Math.max(0, Math.min(1000, +n || 0))); dgSeg(x, s, from);
}
function dgPos(e) { const r = $("#dg-cv").getBoundingClientRect(); return [Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 1000), Math.round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * 1000)] }
const dgCanDraw = () => dg.S && dg.S.phase === "draw" && dg.S.drawer === dg.me;
function dgDown(e) {
  if (!dgCanDraw()) return; e.preventDefault(); $("#dg-cv").setPointerCapture(e.pointerId);
  const [x, y] = dgPos(e), c = dg.tool === "eraser" ? "#ffffff" : dg.color;
  dg.cur = { id: dg.me.slice(0, 4) + (dg.strokes.length + 1) + Date.now().toString(36).slice(-3), c, s: dg.tool === "eraser" ? dg.size * 1.6 : dg.size, p: [x, y] };
  dg.strokes.push(dg.cur); dg.pend = [x, y]; dg.curNew = true; dgSeg(dgCtx(), dg.cur, 0);
}
function dgMove(e) {
  if (!dg.cur) return; e.preventDefault(); const [x, y] = dgPos(e), P = dg.cur.p; if (Math.abs(x - P[P.length - 2]) + Math.abs(y - P[P.length - 1]) < 3) return;
  const from = P.length; P.push(x, y); dg.pend.push(x, y); dgSeg(dgCtx(), dg.cur, from);
}
function dgUp() { if (!dg.cur) return; dgFlush(); dg.cur = null }
function dgFlush() {
  if (!dg.cur || !dg.pend.length) return; dgSend("d", { id: dg.cur.id, c: dg.cur.c, s: dg.cur.s, p: dg.pend }); dg.pend = [];
}
function dgUndo() { if (!dgCanDraw() || !dg.strokes.length) return; const s = dg.strokes.pop(); dgSend("u", { id: s.id }); dgRedraw() }
function dgClear() { if (!dgCanDraw()) return; dg.strokes = []; dgSend("cl", {}); dgRedraw() }

/* ---------- interface ---------- */
function dgMount() { dgRender() }
function dgRender() {
  const root = $("#dg-root"); if (!root) return;
  if (dg.view === "menu") {
    root.innerHTML = `<div class="ar-game dg-menu"><div class="ar-hud"><button class="btn ghost sm" data-ar="back">← Minigames</button><b>🎨 Desenha &amp; Adivinha</b></div>
      <div class="panel dg-box"><h3>Jogue com seus amigos</h3><p class="muted">Um desenha a palavra secreta, os outros tentam adivinhar no chat. Quanto mais rápido acertar, mais pontos. Todos desenham em turnos.</p>
      <div class="acts"><button class="btn" data-dg="create">Criar sala</button></div>
      <form id="dg-joinf" class="dg-join"><input id="dg-code" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="CÓDIGO" aria-label="Código da sala"><button class="btn ghost" type="submit">Entrar</button></form>
      ${dg.err ? `<p class="dg-err" role="alert">${esc(dg.err)}</p>` : ""}<p class="muted sl-note">Crie uma sala e passe o código para os amigos. Mínimo de 2 jogadores.</p></div></div>`;
    return;
  }
  root.innerHTML = `<div class="ar-game dg"><div class="ar-hud"><button class="btn ghost sm" data-dg="leave">← Sair da sala</button><span class="dg-code" title="Código da sala">Sala <b>${esc(dg.code)}</b></span><button class="btn ghost sm" data-dg="copy">Copiar código</button></div>
    <div class="dg-top"><div id="dg-info"></div><div id="dg-tm" class="dg-tm"></div></div>
    <div class="dg-main"><div class="dg-left"><div class="dg-stage"><canvas id="dg-cv" width="${DG_CV.w}" height="${DG_CV.h}" aria-label="Quadro de desenho"></canvas><div id="dg-ov" class="dg-ov"></div></div><div id="dg-tools"></div></div>
    <aside class="dg-side"><div id="dg-pl" class="dg-pl"></div><div id="dg-chat" class="dg-chat" aria-live="polite"></div><form id="dg-form" class="dg-form"><input id="dg-in" maxlength="60" autocomplete="off" placeholder="Digite seu palpite…" aria-label="Palpite"><button class="btn sm" type="submit">${ic("send")}</button></form></aside></div></div>`;
  const cv = $("#dg-cv"); dgClearCv(); for (const s of dg.strokes) dgSeg(dgCtx(), s, 0);
  cv.addEventListener("pointerdown", dgDown); cv.addEventListener("pointermove", dgMove); cv.addEventListener("pointerup", dgUp); cv.addEventListener("pointercancel", dgUp);
  dgUI(); dgChatUI();
}
function dgUI() {
  if (dg.view !== "room" || !$("#dg-ov")) return; const S = dg.S, ov = $("#dg-ov"), me = dg.me;
  if (S && S.phase === "end" && window.sePlay) sePlay("draw", "draw:" + dg.code + ":" + S.turn + ":" + JSON.stringify(S.scores || {}));
  const pn = id => { const p = dg.players.find(x => x.id === id); return p ? p.n : "Jogador" };
  // jogadores
  const scores = (S && S.scores) || {}, order = dg.players.slice().sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  $("#dg-pl").innerHTML = order.map((p, i) => `<div class="dg-p${S && S.drawer === p.id && S.phase !== "lobby" ? " drawing" : ""}${S && S.guessed && S.guessed[p.id] ? " ok" : ""}"><span class="av xs">${avatar(p.a)}</span><span class="dg-pn">${esc(p.n)}${p.id === me ? " (você)" : ""}${dg.players[0] && dg.players[0].id === p.id ? " 👑" : ""}</span><span class="dg-ps">${S && S.drawer === p.id && S.phase !== "lobby" && S.phase !== "end" ? "✏️" : S && S.guessed && S.guessed[p.id] ? "✅" : ""} <b>${scores[p.id] || 0}</b></span>${dg.host && p.id !== me ? `<button class="iconbtn dg-k" data-dg="kick:${p.id}" aria-label="Remover ${esc(p.n)}" title="Remover da sala">✕</button>` : ""}</div>`).join("");
  if (!S) { ov.hidden = false; ov.innerHTML = `<div class="dg-card"><b>Entrando na sala…</b></div>`; $("#dg-info").textContent = ""; $("#dg-tools").innerHTML = ""; return }
  // topo
  const word = dg.wordMine, drawer = S.drawer === me;
  $("#dg-info").innerHTML = S.phase === "lobby" || S.phase === "end" ? `<b>Aguardando</b>` : `<span class="muted">Rodada ${Math.min(S.round, S.rounds)}/${S.rounds}</span> · ${S.phase === "draw" ? (drawer ? `Desenhe: <b class="dg-w">${esc(word || "")}</b>` : `<span class="dg-h">${esc(S.hint || "")}</span>`) : S.phase === "choose" ? `<b>${esc(pn(S.drawer))}</b> está escolhendo…` : `A palavra era <b class="dg-w">${esc(S.word || "?")}</b>`}`;
  // overlay
  let h = "";
  if (S.phase === "lobby") {
    h = `<div class="dg-card"><h3>Sala ${esc(dg.code)}</h3><p class="muted">${dg.players.length} jogador(es). Chame amigos pelo código.</p>` + (dg.host
      ? `<div class="dg-set"><label>Rodadas <select id="dg-rounds">${[2, 3, 5].map(n => `<option${n === S.rounds ? " selected" : ""}>${n}</option>`).join("")}</select></label><label>Tempo <select id="dg-time">${[60, 80, 120].map(n => `<option value="${n}"${n === S.time ? " selected" : ""}>${n}s</option>`).join("")}</select></label></div><button class="btn" data-dg="start"${dg.players.length < 2 ? " disabled" : ""}>${dg.players.length < 2 ? "Aguardando jogadores…" : "Começar!"}</button>`
      : `<p>Aguardando o anfitrião (${esc(pn(dg.players[0] ? dg.players[0].id : ""))}) começar…</p>`) + `</div>`;
  } else if (S.phase === "choose") {
    h = drawer && dg.myWords ? `<div class="dg-card"><h3>Escolha a palavra</h3><div class="dg-words">${dg.myWords.map((w, i) => `<button class="btn" data-dg="pick:${i}">${esc(w)}</button>`).join("")}</div><p class="muted">Se demorar, uma é sorteada.</p></div>` : `<div class="dg-card"><b>${esc(pn(S.drawer))}</b> está escolhendo a palavra…</div>`;
  } else if (S.phase === "reveal") {
    h = `<div class="dg-card"><p class="muted">A palavra era</p><h3 class="dg-w">${esc(S.word || "?")}</h3><p class="muted">Próximo turno já já…</p></div>`;
  } else if (S.phase === "end") {
    const top = order.slice(0, 5); h = `<div class="dg-card"><h3>🏆 Fim de jogo!</h3><ol class="dg-pod">${top.map((p, i) => `<li><span>${["🥇", "🥈", "🥉"][i] || (i + 1) + "º"}</span> ${esc(p.n)} <b>${scores[p.id] || 0}</b></li>`).join("")}</ol>${dg.host ? `<button class="btn" data-dg="again">Jogar de novo</button>` : `<p class="muted">O anfitrião pode iniciar outra partida.</p>`}</div>`;
  }
  ov.hidden = !h; ov.innerHTML = h;
  // ferramentas (quem desenha)
  const tools = $("#dg-tools");
  tools.innerHTML = dgCanDraw() ? `<div class="dg-tl"><div class="dg-cols">${DG_COLORS.map(c => `<button class="dg-c${dg.tool === "pen" && dg.color === c ? " on" : ""}" style="background:${c}" data-dg="col:${c}" aria-label="Cor ${c}"></button>`).join("")}</div>
    <div class="dg-bs">${DG_SIZES.map(([s, n]) => `<button class="chip" data-dg="sz:${s}" aria-pressed="${dg.size === s}">${n}</button>`).join("")}<button class="chip" data-dg="eraser" aria-pressed="${dg.tool === "eraser"}">🧽 Borracha</button><button class="chip" data-dg="undo">↶ Desfazer</button><button class="chip warn" data-dg="clear">🗑 Limpar</button></div></div>` : "";
  const inp = $("#dg-in"); if (inp) { const off = S.phase === "draw" && (drawer || S.guessed[me]); inp.disabled = off; inp.placeholder = off ? (drawer ? "Você está desenhando…" : "Você acertou! Aguarde…") : "Digite seu palpite…" }
  $("#dg-cv").style.cursor = dgCanDraw() ? "crosshair" : "default"; dgTimerUI();
}
function dgTimerUI() { const t = $("#dg-tm"); if (!t || !dg.S) return; const S = dg.S, l = Math.ceil(dgLeft() / 1000); t.textContent = S.phase === "draw" || S.phase === "choose" ? `⏱ ${l}s` : ""; t.classList.toggle("low", S.phase === "draw" && l <= 10) }
function dgChatUI() {
  const box = $("#dg-chat"); if (!box) return; const S = dg.S, me = dg.me, see = !S || S.phase !== "draw" || S.drawer === me || (S.guessed && S.guessed[me]);
  const pn = id => { const p = dg.players.find(x => x.id === id); return p ? p.n : "Jogador" };
  box.innerHTML = dg.log.filter(m => !m.p || see).map(m => m.sys ? `<div class="dg-m sys${m.ok ? " ok" : ""}">${esc(m.t)}</div>` : `<div class="dg-m${m.p ? " priv" : ""}"><b>${esc(pn(m.uid))}:</b> ${esc(m.t)}</div>`).join("");
  box.scrollTop = box.scrollHeight;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-dg]"); if (!b || !$("#dg-root") || !$("#dg-root").contains(b)) return;
  const [a, v] = b.dataset.dg.split(":"), S = dg.S;
  if (a === "create") dgJoin(dgCode());
  else if (a === "leave") { dgLeave(); dgRender() }
  else if (a === "copy") { const t = dg.code; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Código copiado: " + t), () => toast("Código: " + t)) }
  else if (a === "start") dgStart();
  else if (a === "again") { if (dg.host && S) { S.phase = "lobby"; S.round = 0; S.scores = {}; S.drawer = ""; dg.endsAt = 0; dgPub() } }
  else if (a === "pick") { if (dg.host) dgPickWord(+v); else dgSend("pick", { u: dg.me, i: +v }); dg.myWords = null; dgUI() }
  else if (a === "col") { dg.color = v; dg.tool = "pen"; dgUI() }
  else if (a === "sz") { dg.size = +v; dgUI() }
  else if (a === "eraser") { dg.tool = dg.tool === "eraser" ? "pen" : "eraser"; dgUI() }
  else if (a === "undo") dgUndo();
  else if (a === "clear") dgClear();
  else if (a === "kick") { if (dg.host) { dgSend("kick", { to: v }); toast("Jogador removido.") } }
});
document.addEventListener("submit", e => {
  if (e.target.id === "dg-joinf") { e.preventDefault(); dgJoin($("#dg-code").value) }
  else if (e.target.id === "dg-form") { e.preventDefault(); const i = $("#dg-in"), t = i.value.trim(); if (!t || i.disabled) return; i.value = ""; if (dg.host) dgOnGuess(dg.me, t); else dgSend("g", { u: dg.me, t }) }
});
document.addEventListener("change", e => {
  if (!dg.host || !dg.S) return;
  if (e.target.id === "dg-rounds") { dg.S.rounds = +e.target.value; dgPub() } else if (e.target.id === "dg-time") { dg.S.time = +e.target.value; dgPub() }
});
window.addEventListener("pagehide", () => { if (dg.ch) dgLeave(true) });
