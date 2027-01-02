/* Jogos Enzola — salas online dos minigames (Stop, Truco, Batalha Naval, Damas, Xadrez e Termo Duelo).
   Cada sala é um canal privado do Supabase Realtime "mg:<jogo>:<CÓDIGO>" (políticas em migracao-dez-2026.sql),
   com presença (quem está na sala, em ordem de chegada) e mensagens (broadcast). O primeiro a chegar é o anfitrião:
   é ele quem guarda e publica o estado oficial da partida. Se ele sair, o próximo assume com o último estado recebido.
   Convites vão pelo chat privado com o código; tocar no convite abre o jogo direto na sala. */
const MG_CODE = () => Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
function mgRoom(game, code, h = {}) {
  code = String(code || "").trim().toUpperCase();
  const R = { game, code, me: user.id, players: [], host: false, ch: null, alive: true, state: null, max: h.max || 8, joinedAt: Date.now(), ok: false };
  const ch = sb.channel(`mg:${game}:${code}`, { config: { private: true, presence: { key: user.id }, broadcast: { self: false } } });
  R.ch = ch;
  R.send = (event, payload) => { if (R.ch && R.alive) try { R.ch.send({ type: "broadcast", event, payload: { ...payload, _f: user.id } }) } catch (e) { } };
  R.pub = st => { R.state = st; R.send("st", { st }); h.onState && h.onState(st, true) };   // só o anfitrião publica o estado oficial
  R.leave = () => { if (!R.alive) return; R.alive = false; try { ch.untrack() } catch (e) { } try { sb.removeChannel(ch) } catch (e) { } };
  ch.on("presence", { event: "sync" }, () => {
    if (!R.alive) return;
    const st = ch.presenceState(), pl = [];
    for (const [id, arr] of Object.entries(st)) { const m = arr && arr[arr.length - 1]; if (m) pl.push({ id, n: m.n || "Jogador", a: m.a || null, t: m.t || 0 }) }
    pl.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    const was = R.host; R.players = pl; R.host = pl.length > 0 && pl[0].id === user.id;
    if (pl.findIndex(p => p.id === user.id) >= R.max && Date.now() - R.joinedAt > 1500) { h.onFull && h.onFull(); return }
    h.onPlayers && h.onPlayers(pl, R.host && !was);
    if (R.host && R.state) R.send("st", { st: R.state });   // quem chegou agora recebe o estado atual
  });
  ch.on("broadcast", { event: "st" }, ({ payload }) => { if (!R.alive || !payload) return; R.state = payload.st; h.onState && h.onState(payload.st, false) });
  ch.on("broadcast", { event: "act" }, ({ payload }) => { if (R.alive && payload) h.onAct && h.onAct(payload, payload._f) });
  ch.on("broadcast", { event: "ev" }, ({ payload }) => { if (R.alive && payload) h.onEv && h.onEv(payload, payload._f) });
  ch.subscribe(s => {
    if (!R.alive) return;
    if (s === "SUBSCRIBED") { R.ok = true; ch.track({ n: nick(), a: (profile && profile.avatar) || null, t: R.joinedAt }) }
    else if ((s === "CHANNEL_ERROR" || s === "TIMED_OUT") && !R.ok) { R.leave(); h.onError && h.onError() }
  });
  return R;
}
/* convite pelo chat: o texto funciona em qualquer versão do site; o marcador vira um cartão clicável */
async function mgInvite(game, code, name) {
  const fs = typeof frAccepted === "function" ? frAccepted().map(other) : [];
  if (!fs.length) { toast("Adicione amigos para convidar (aba Grupos)."); return }
  modalShell(`<h2>📨 Convidar para ${esc(name)}</h2><p class="sub">O convite chega no chat com o código <b>${esc(code)}</b>.</p>
    <div class="mg-inv">${fs.map(id => { const p = pOf(id); return `<button class="mg-inv-r" data-mg-inv="${id}"><span class="av xs">${avatar(p.avatar)}</span><span>${esc(p.nickname || p.username)}</span><b>Convidar</b></button>` }).join("")}</div>`, false);
  const box = document.querySelector(".mg-inv");
  box.addEventListener("click", async e => {
    const b = e.target.closest("[data-mg-inv]"); if (!b || b.disabled) return; b.disabled = true; b.querySelector("b").textContent = "Enviando…";
    const body = `🎮 Bora jogar ${name}? Sala ${code} em Minigames. ⟦jogo:${game}:${code}⟧`;
    const { error } = await sb.from("messages").insert({ recipient: b.dataset.mgInv, body });
    b.querySelector("b").textContent = error ? "Não deu" : "Enviado ✓"; if (error) b.disabled = false;
  });
}
/* abre um convite recebido no chat */
function mgOpenInvite(game, code) {
  window.mgPending = { game, code };
  if (typeof hubGo === "function") hubGo(game);
}
/* cabeçalho padrão da sala (código, copiar, convidar, jogadores) */
function mgRoomBar(R, name, leaveAttr) {
  return `<div class="ar-hud mg-hud"><button class="btn ghost sm" ${leaveAttr}>← Sair da sala</button><span class="dg-code" title="Código da sala">Sala <b>${esc(R.code)}</b></span>
    <button class="btn ghost sm" data-mg-copy="${esc(R.code)}">Copiar código</button><button class="btn sm" data-mg-invite="${esc(R.game)}|${esc(R.code)}|${esc(name)}">Convidar amigo</button></div>`;
}
function mgPlayersHTML(R, extra) {
  return `<div class="mg-pl">${R.players.map((p, i) => `<span class="mg-p${p.id === user.id ? " me" : ""}"><span class="av xs">${avatar(p.a)}</span>${esc(p.n)}${i === 0 ? " 👑" : ""}${extra ? extra(p) : ""}</span>`).join("")}</div>`;
}
/* tela de entrada (criar sala / entrar com código) */
function mgLobbyHTML(o) {
  return `<div class="panel dg-box mg-lob"><h3>${o.title}</h3><p class="muted">${o.text}</p>
    <div class="acts">${o.local || ""}<button class="btn" data-mg-create="${o.game}">Criar sala online</button></div>
    <form class="dg-join" data-mg-join="${o.game}"><input maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="CÓDIGO" aria-label="Código da sala"><button class="btn ghost" type="submit">Entrar</button></form>
    ${o.err ? `<p class="dg-err" role="alert">${esc(o.err)}</p>` : ""}</div>`;
}
document.addEventListener("click", e => {
  let b;
  if ((b = e.target.closest("[data-mg-copy]"))) { const t = b.dataset.mgCopy; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Código copiado: " + t), () => toast("Código: " + t)) }
  else if ((b = e.target.closest("[data-mg-invite]"))) { const [g, c, n] = b.dataset.mgInvite.split("|"); mgInvite(g, c, n) }
  else if ((b = e.target.closest("[data-mg-open]"))) { e.preventDefault(); const [g, c] = b.dataset.mgOpen.split(":"); if (typeof closeChat === "function") try { closeChat() } catch (er) { } mgOpenInvite(g, c) }
});
const MG_GAME_NAMES = { clash: "Clash Enzola", pistas: "As 3 Pistas do Enzola", stop: "Stop", truco: "Truco", naval: "Batalha Naval", damas: "Damas", chess: "Xadrez", "termo-duelo": "Termo Duelo", draw: "Desenha & Adivinha", bingo: "Bingo", show: "Show do Enzolão", manager: "Enzola Manager" };
/* cartão do convite dentro do chat (social.js chama mgMsgHTML antes de mostrar o texto) */
function mgMsgHTML(body) {
  const m = /⟦jogo:([a-z0-9-]+):([A-Z0-9]{5})⟧/.exec(body || ""); if (!m) return null;
  const g = typeof hubGame === "function" && hubGame(m[1]);
  return `<button class="mg-card" data-mg-open="${m[1]}:${m[2]}"><span class="mg-card-e">${g ? g.e : "🎮"}</span><span><b>${esc(g ? g.name : MG_GAME_NAMES[m[1]] || "Minigame")}</b><small>Convite para a sala ${m[2]} · tocar para entrar</small></span></button>`;
}
/* mensagens especiais no chat: convite de jogo e resposta/encaminhamento de story */
function msgRich(body, mine) { return figHTML(body) || mgMsgHTML(body) || (typeof hmPostMsg === "function" ? hmPostMsg(body) : null) || (typeof hmStoryMsg === "function" ? hmStoryMsg(body, mine) : null) }
/* texto limpo para prévias (lista de conversas, notificações) */
const msgPlain = body => String(body || "").replace(/\s*⟦[^⟧]*⟧/g, "").trim();
