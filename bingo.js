/* Jogos Enzola — Bingo em Grupo (aba "Outros jogos")
   Salas com código de 5 letras num canal Realtime privado "bingo:CODE" (broadcast + presença).
   O anfitrião (quem entrou primeiro) sorteia os números (B 1-15 · I 16-30 · N 31-45 · G 46-60 · O 61-75) e confere o "BINGO!".
   Cada pessoa tem uma cartela gerada a partir da semente da rodada + id da conta, então o anfitrião consegue conferir sem confiar em ninguém.
   Se o anfitrião sair, o próximo da fila assume. */
const BG_L = "BINGO";
let bg = { view: "menu", code: "", ch: null, me: null, players: [], host: false, S: null, timer: 0, err: "", pkey: "", marks: {}, seed: "", card: null, bad: 0 };
const bgCode = () => Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
const bgLetter = n => BG_L[Math.floor((n - 1) / 15)];

/* cartela determinística */
function bgRng(str) {
  let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19 }
  let a = (h = Math.imul(h ^ h >>> 16, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909)) ^ h >>> 16;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
}
function bgCard(seed, uid) {   // 5 linhas × 5 colunas; 0 = espaço livre
  const R = bgRng(seed + ":" + uid), cols = [];
  for (let c = 0; c < 5; c++) { const pool = Array.from({ length: 15 }, (_, i) => c * 15 + i + 1); for (let i = 14; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]] } cols.push(pool.slice(0, 5)) }
  const g = Array.from({ length: 5 }, (_, r) => cols.map(col => col[r])); g[2][2] = 0; return g;
}
const BG_LINES = (() => { const l = []; for (let i = 0; i < 5; i++) { l.push([0, 1, 2, 3, 4].map(c => [i, c])); l.push([0, 1, 2, 3, 4].map(r => [r, i])) } l.push([0, 1, 2, 3, 4].map(i => [i, i])); l.push([0, 1, 2, 3, 4].map(i => [i, 4 - i])); return l })();
const bgFull = (card, drawn) => card.every(row => row.every(n => !n || drawn.includes(n)));
const bgWins = (card, drawn, mode) => mode === "full" ? bgFull(card, drawn) : BG_LINES.some(l => l.every(([r, c]) => !card[r][c] || drawn.includes(card[r][c])));

/* ---------- entrar / sair ---------- */
function bgJoin(code) {
  code = String(code || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{5}$/.test(code)) { bg.err = "O código tem 5 letras/números."; bgRender(); return }
  if (!sb || !user) { bg.err = "Entre na sua conta para jogar."; bgRender(); return }
  bgLeave(true); bg.err = ""; bg.code = code; bg.me = user.id; bg.view = "room"; bg.S = null; bg.seed = ""; bg.card = null; bg.marks = {};
  const ch = sb.channel("bingo:" + code, { config: { private: true, presence: { key: user.id }, broadcast: { self: false } } }); bg.ch = ch;
  ch.on("presence", { event: "sync" }, bgSync);
  for (const ev of ["st", "claim", "bad"]) ch.on("broadcast", { event: ev }, m => bgEv(ev, m.payload || {}));
  ch.subscribe(st => {
    if (st === "SUBSCRIBED") ch.track({ n: nick(), a: profile && profile.avatar || null, t: Date.now() });
    else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") { if (bg.ch === ch) { bgLeave(); bg.err = "Não consegui entrar na sala. Tente de novo."; bgRender() } }
  });
  clearInterval(bg.timer); bg.timer = setInterval(bgTick, 500);
  bgRender();
}
function bgLeave(silent) {
  clearInterval(bg.timer);
  if (bg.ch) { try { bg.ch.untrack() } catch (e) { } try { sb.removeChannel(bg.ch) } catch (e) { } }
  bg.ch = null; bg.S = null; bg.players = []; bg.host = false; bg.pkey = ""; bg.card = null; bg.marks = {};
  if (!silent) { bg.view = "menu"; bg.code = "" }
}
const bgSend = (event, payload) => { if (bg.ch) bg.ch.send({ type: "broadcast", event, payload }) };

/* ---------- presença e anfitrião ---------- */
function bgSync() {
  if (!bg.ch) return;
  const st = bg.ch.presenceState(), pl = [];
  for (const [id, arr] of Object.entries(st)) { const m = arr && arr[0]; if (m) pl.push({ id, n: m.n || "Jogador", a: m.a, t: m.t || 0 }) }
  pl.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); bg.players = pl;
  const was = bg.host; bg.host = pl.length > 0 && pl[0].id === bg.me;
  if (bg.host) {
    if (!bg.S) bg.S = { phase: "lobby", round: 0, seed: "", drawn: [], speed: 6, auto: true, mode: "line", wins: {}, winner: "", names: {} };
    if (!was) bg.S._next = Date.now() + bg.S.speed * 1000;
    const key = pl.map(p => p.id).join(","); if (key !== bg.pkey || !was) { bg.pkey = key; bgPub() }
  }
  bgUI();
}
function bgPub() { const S = bg.S; if (!S) return; const snap = { ...S }; delete snap._next; bgSend("st", snap); bgUI() }

/* ---------- lógica do anfitrião ---------- */
function bgStart() {
  const S = bg.S; if (!bg.host || !S || bg.players.length < 1) return;
  S.phase = "play"; S.round++; S.seed = Math.random().toString(36).slice(2, 10); S.drawn = []; S.winner = ""; S.names = Object.fromEntries(bg.players.map(p => [p.id, p.n]));
  S._next = Date.now() + 2500; bgPub();
}
function bgDraw() {
  const S = bg.S; if (!bg.host || !S || S.phase !== "play") return;
  const left = Array.from({ length: 75 }, (_, i) => i + 1).filter(n => !S.drawn.includes(n));
  if (!left.length) { S.phase = "end"; S.winner = ""; bgPub(); return }
  S.drawn.push(left[Math.floor(Math.random() * left.length)]); S._next = Date.now() + S.speed * 1000; bgPub();
}
function bgOnClaim(uid) {
  const S = bg.S; if (!bg.host || !S || S.phase !== "play") return;
  if (bgWins(bgCard(S.seed, uid), S.drawn, S.mode)) {
    S.phase = "end"; S.winner = uid; S.wins[uid] = (S.wins[uid] || 0) + 1; const p = bg.players.find(x => x.id === uid); S.names[uid] = p ? p.n : (S.names[uid] || "Jogador"); bgPub();
  } else if (uid === bg.me) bgBad(); else bgSend("bad", { to: uid });
}
function bgBad() { bg.bad++; toast("Ainda não tem bingo! Confira os números sorteados."); bgUI() }
function bgTick() {
  const S = bg.S; if (!bg.host || !S || S.phase !== "play" || !S.auto) return;
  if (S._next && Date.now() >= S._next) bgDraw();
}
function bgEv(ev, p) {
  if (ev === "st") {
    if (bg.host) return; bg.S = p; if (p.seed !== bg.seed) { bg.seed = p.seed; bg.card = null; bg.marks = {} } bgUI(); return;
  }
  if (ev === "claim") { if (bg.host) bgOnClaim(p.u); return }
  if (ev === "bad") { if (p.to === bg.me) bgBad(); return }
}

/* ---------- interface ---------- */
function bgMount() { bgRender() }
function bgMyCard() { const S = bg.S; if (!S || !S.seed) return null; if (!bg.card || bg.seed !== S.seed) { bg.seed = S.seed; bg.card = bgCard(S.seed, bg.me); bg.marks = {} } return bg.card }
function bgRender() {
  const root = $("#bg-root"); if (!root) return;
  if (bg.view === "menu") {
    root.innerHTML = `<div class="ar-game dg-menu"><div class="ar-hud"><button class="btn ghost sm" data-ar="back">← Minigames</button><b>🎱 Bingo em Grupo</b></div>
      <div class="panel dg-box"><h3>Jogue com seus amigos</h3><p class="muted">Cada um recebe uma cartela. O anfitrião sorteia os números, você marca os que tem e grita BINGO! quando completar uma linha.</p>
      <div class="acts"><button class="btn" data-bg="create">Criar sala</button></div>
      <form id="bg-joinf" class="dg-join"><input id="bg-code" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="CÓDIGO" aria-label="Código da sala"><button class="btn ghost" type="submit">Entrar</button></form>
      ${bg.err ? `<p class="dg-err" role="alert">${esc(bg.err)}</p>` : ""}<p class="muted sl-note">Crie uma sala e passe o código para os amigos. Funciona sozinho também, mas é mais divertido em grupo.</p></div></div>`;
    return;
  }
  root.innerHTML = `<div class="ar-game bg"><div class="ar-hud"><button class="btn ghost sm" data-bg="leave">← Sair da sala</button><span class="dg-code" title="Código da sala">Sala <b>${esc(bg.code)}</b></span><button class="btn ghost sm" data-bg="copy">Copiar código</button></div><div id="bg-body"></div></div>`;
  bgUI();
}
function bgUI() {
  const el = $("#bg-body"); if (bg.view !== "room" || !el) return; const S = bg.S;
  if (S && S.phase === "end" && window.sePlay) sePlay("bingo", "bingo:" + bg.code + ":" + S.seed);
  if (!S) { el.innerHTML = `<div class="panel empty"><b>Entrando na sala…</b></div>`; return }
  const pn = id => { const p = bg.players.find(x => x.id === id); return p ? p.n : ((S.names && S.names[id]) || "Jogador") };
  const players = `<div class="bg-pl">${bg.players.map((p, i) => `<div class="bg-p${S.winner === p.id ? " win" : ""}"><span class="av xs">${avatar(p.a)}</span><span class="bg-pn">${esc(p.n)}${p.id === bg.me ? " (você)" : ""}${i === 0 ? " 👑" : ""}</span><b>${S.wins[p.id] || 0}🏆</b></div>`).join("")}</div>`;
  if (S.phase === "lobby") {
    el.innerHTML = `<div class="panel dg-box bg-lobby"><h3>Sala ${esc(bg.code)}</h3><p class="muted">${bg.players.length} jogador(es). Chame amigos pelo código.</p>${players}` + (bg.host
      ? `<div class="dg-set"><label>Vitória <select id="bg-mode"><option value="line"${S.mode === "line" ? " selected" : ""}>Uma linha (ou coluna/diagonal)</option><option value="full"${S.mode === "full" ? " selected" : ""}>Cartela cheia</option></select></label><label>Sorteio <select id="bg-speed">${[3, 6, 10].map(n => `<option value="${n}"${n === S.speed ? " selected" : ""}>a cada ${n}s</option>`).join("")}</select></label></div><div class="acts"><button class="btn" data-bg="start">Começar bingo</button></div>`
      : `<p>Aguardando o anfitrião (${esc(pn(bg.players[0] ? bg.players[0].id : ""))}) começar…</p>`) + `</div>`;
    return;
  }
  const card = bgMyCard(), d = S.drawn, last = d[d.length - 1], marks = bg.marks, can = S.phase === "play";
  const grid = card ? `<div class="bg-card" role="grid" aria-label="Sua cartela"><div class="bg-hd">${[...BG_L].map(l => `<b>${l}</b>`).join("")}</div>${card.map((row, r) => row.map((n, c) => { const hit = !n || marks[n], drawn = n && d.includes(n); return `<button class="bg-n${!n ? " free" : ""}${hit ? " on" : ""}${n && !hit && drawn && can ? " hint" : ""}" data-bg="mk:${n}" ${!n ? "disabled" : ""} aria-pressed="${!!hit}">${n || "⭐"}</button>` }).join("")).join("")}</div>` : "";
  const board = `<div class="bg-all">${Array.from({ length: 75 }, (_, i) => i + 1).map(n => `<i class="${d.includes(n) ? "d" : ""}${n === last ? " l" : ""}">${n}</i>`).join("")}</div>`;
  const ball = last ? `<div class="bg-ball" key="${last}"><small>${bgLetter(last)}</small><b>${last}</b></div>` : `<div class="bg-ball empty"><small>—</small><b>?</b></div>`;
  const rec = d.slice(-6, -1).reverse().map(n => `<span class="bg-rc">${bgLetter(n)}${n}</span>`).join("");
  const mine = S.winner === bg.me;
  const ctrl = S.phase === "play" ? `<button class="btn bg-bingo" data-bg="claim">🎱 BINGO!</button>` : "";
  const hostBar = bg.host && S.phase === "play" ? `<div class="bg-host"><button class="btn ghost sm" data-bg="draw">Sortear agora</button><button class="btn ghost sm" data-bg="auto">${S.auto ? "⏸ Pausar sorteio" : "▶ Sorteio automático"}</button></div>` : "";
  const end = S.phase === "end" ? `<div class="bg-end"><h3>${S.winner ? (mine ? "🎉 BINGO! Você ganhou!" : "🏆 " + esc(pn(S.winner)) + " fez BINGO!") : "Acabaram os números!"}</h3>${bg.host ? `<button class="btn" data-bg="start">Nova rodada</button>` : `<p class="muted">Aguardando o anfitrião começar outra rodada…</p>`}</div>` : "";
  el.innerHTML = `<div class="bg-main"><div class="bg-left"><div class="bg-info"><span class="muted">Rodada ${S.round} · ${S.mode === "full" ? "cartela cheia" : "linha"}</span><span class="muted">${d.length}/75</span></div>${grid}${ctrl}${end}</div>
    <aside class="bg-side"><div class="bg-ballrow">${ball}<div class="bg-recent"><small class="muted">Anteriores</small><div>${rec || "<span class=\"muted\">—</span>"}</div></div></div>${hostBar}${board}${players}</aside></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-bg]"); if (!b || !$("#bg-root") || !$("#bg-root").contains(b)) return;
  const [a, v] = b.dataset.bg.split(":"), S = bg.S;
  if (a === "create") bgJoin(bgCode());
  else if (a === "leave") { bgLeave(); bgRender() }
  else if (a === "copy") { const t = bg.code; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Código copiado: " + t), () => toast("Código: " + t)) }
  else if (a === "start") bgStart();
  else if (a === "draw") bgDraw();
  else if (a === "auto") { if (S) { S.auto = !S.auto; S._next = Date.now() + S.speed * 1000; bgPub() } }
  else if (a === "mk") { const n = +v; if (!S || S.phase !== "play") return; if (bg.marks[n]) delete bg.marks[n]; else if (S.drawn.includes(n)) bg.marks[n] = 1; else { toast("Esse número ainda não saiu."); return } bgUI() }
  else if (a === "claim") { if (bg.host) bgOnClaim(bg.me); else bgSend("claim", { u: bg.me }) }
});
document.addEventListener("submit", e => { if (e.target.id === "bg-joinf") { e.preventDefault(); bgJoin($("#bg-code").value) } });
document.addEventListener("change", e => {
  if (!bg.host || !bg.S) return;
  if (e.target.id === "bg-mode") { bg.S.mode = e.target.value; bgPub() } else if (e.target.id === "bg-speed") { bg.S.speed = +e.target.value; bgPub() }
});
window.addEventListener("pagehide", () => { if (bg.ch) bgLeave(true) });
