/* Jogos Enzola — aba "Salas" (estilo Discord): cada grupo vira um servidor com canal de texto e salas de voz.
   Voz, câmera e transmissão de tela usam WebRTC direto entre os participantes (malha, até SL.max pessoas por sala).
   A sinalização passa por canais privados do Supabase Realtime ("call:<id do grupo>"), liberados só para membros do grupo
   (políticas em realtime.messages, ver migracao.sql).
   Conexão em redes difíceis (4G, firewalls): o site pede um servidor TURN à função "enzola" (ação "turn") ou usa
   CFG.ICE_SERVERS do config.js: [{urls:"turn:...", username:"...", credential:"..."}].
   Celular: os navegadores de Android e iPhone não permitem transmitir a tela; lá o botão oferece a câmera.
   O chat de texto fica em salas-chat.js. */
const SL = {
  max: 10,   // por sala: em malha cada um manda áudio/vídeo para todos os outros; acima disso o celular não aguenta
  rooms: [{ id: "v1", name: "Sala 1" }, { id: "v2", name: "Sala 2" }, { id: "v3", name: "Sala 3" }],
  stun: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }, { urls: "stun:stun.cloudflare.com:3478" }],
  turn: null, turnAt: 0,
  tries: 8,   // tentativas automáticas de refazer a conexão com uma pessoa; depois disso aparece o botão "Tentar de novo"
  grace: 12000,   // quem some da presença com a conexão ainda ativa ganha esse tempo para voltar (queda rápida de internet)
  ice(relay) { return { iceServers: [...this.stun, ...((typeof CFG !== "undefined" && CFG.ICE_SERVERS) || []), ...(this.turn || [])], ...(relay && this.turn ? { iceTransportPolicy: "relay" } : {}) } },
};
const SL_DEV = Math.random().toString(36).slice(2, 10);   // identifica esta aba/aparelho
const slNew = () => ({ cdP: {}, heal: {}, healing: {}, cd: {}, glv: {}, gid: null, ch: "geral", pane: "list", msgs: {}, loaded: {}, chans: {}, chst: {}, roster: {}, live: {}, hide: {}, more: {}, lding: {}, drafts: {}, rx: {}, quo: {}, mut: {}, wantCh: null, pop: null, tch: null, call: null, speak: {}, vel: {}, open: false, blocked: false, elsewhere: null, home: false });
let sl = slNew();
/* só mexe na tela quando o conteúdo mudou, e devolve o foco do teclado para o mesmo botão */
function slHTML(el, h) {
  if (!el || el.__h === h) return; const a = document.activeElement, k = a && a !== el && el.contains(a) && a.dataset.sl; el.innerHTML = h; el.__h = h;
  if (k) { const f = [...el.querySelectorAll("[data-sl]")].find(x => x.dataset.sl === k); if (f) f.focus({ preventScroll: true }) }
}

const slMe = () => ({ user_id: user.id, nickname: nick(), username: uname(), avatar: profile && profile.avatar });
const slP = id => id === user.id ? slMe() : pOf(id);
const slName = p => p.nickname || p.username || "alguém";
const slGroup = () => fr.groups.find(g => g.id === sl.gid);
/* canais do grupo (texto e voz) — vêm da tabela group_channels; enquanto não carregam, valem os padrões */
const SL_DEFCH = () => ({ text: [{ id: "geral", name: "geral" }], voice: SL.rooms.map(r => ({ ...r })) });
const slCh = gid => sl.cd[gid] || SL_DEFCH();
const slIsText = id => slCh(sl.gid).text.some(c => c.id === id);
function slRoomName(id) { for (const d of [...Object.values(sl.cd), SL_DEFCH()]) { const r = d.voice.find(x => x.id === id); if (r) return r.name } return "" }
const slTextName = () => (slCh(sl.gid).text.find(c => c.id === sl.ch) || slCh(sl.gid).text[0] || { name: "geral" }).name;
const slMsgCh = (m, gid) => m.channel_id || (slCh(gid).text[0] || {}).id;
const slCanMod = gid => slLvlGuess(gid, user.id) >= 1 || (sl.glv[gid] || 0) >= 1;
function slFixCh() { const d = slCh(sl.gid); if (!d.text.some(c => c.id === sl.ch) && !d.voice.some(c => c.id === sl.ch)) sl.ch = d.text[0].id }
async function slLoadChans(gid) {
  const { data, error } = await sb.from("group_channels").select("id,kind,name,pos,created_at").eq("group_id", gid).order("pos").order("created_at");
  if (error || !data || !data.length) return;
  const prev = JSON.stringify(sl.cd[gid] || null);
  sl.cd[gid] = { text: data.filter(c => c.kind === "text"), voice: data.filter(c => c.kind === "voice") };
  const changed = prev !== JSON.stringify(sl.cd[gid]);
  if (sl.call && sl.call.gid === gid && !sl.cd[gid].voice.some(v => v.id === sl.call.room)) { slLeave(); toast("Essa sala de voz foi excluída.") }
  if (gid === sl.gid && changed) {
    if (sl.wantCh && [...sl.cd[gid].text, ...sl.cd[gid].voice].some(c => c.id === sl.wantCh)) sl.ch = sl.wantCh; sl.wantCh = null;
    slFixCh(); if (sl.open && !sl.home) { slRenderList(); slRenderMain() }
  }
}
/* criar / renomear / excluir canais (dono e moderadores) */
function slChanMenu(kind, id) {
  const gid = sl.gid, d = slCh(gid), cur = id ? [...d.text, ...d.voice].find(c => c.id === id) : null; if (id && !cur) return;
  const old = $("#sl-chm"); if (old) old.remove();
  const w = document.createElement("div"); w.id = "sl-chm"; w.className = "sl-ask-bg";
  const isText = cur ? d.text.some(c => c.id === id) : kind === "text";
  w.innerHTML = `<form class="sl-ask sl-chf" role="dialog" aria-modal="true" aria-label="${cur ? "Editar canal" : "Novo canal"}"><h3>${cur ? "Editar canal" : isText ? "Novo canal de texto" : "Nova sala de voz"}</h3>
    <label>Nome<input id="sl-chn" maxlength="24" autocomplete="off" value="${cur ? esc(cur.name) : ""}" placeholder="${isText ? "ex.: memes" : "ex.: Sala do Valorant"}"></label>
    <div class="acts">${cur ? `<button type="button" class="btn danger left" data-ch="del">${ic("trash")}Excluir</button>` : ""}<button type="button" class="btn ghost" data-ch="x">Cancelar</button><button class="btn">${cur ? "Salvar" : "Criar"}</button></div></form>`;
  const done = async (p) => {
    const { error } = await p;
    if (error) { const m = String(error.message || ""); toast(/limite/.test(m) ? "Limite de canais atingido." : /pelo menos/.test(m) ? "O grupo precisa ter pelo menos um canal de cada tipo." : "Não foi possível salvar o canal."); return false }
    w.remove(); await slLoadChans(gid); try { const ch = sl.chans[gid]; ch && ch.send({ type: "broadcast", event: "chs", payload: { from: user.id } }) } catch (e) { } return true;
  };
  w.addEventListener("submit", async e => {
    e.preventDefault(); const n = $("#sl-chn").value.trim(); if (!n) { toast("Dê um nome ao canal."); return }
    if (cur) await done(sb.rpc("channel_rename", { c: id, n }));
    else if (await done(sb.rpc("channel_add", { g: gid, k: isText ? "text" : "voice", n }))) toast("Canal criado!");
  });
  w.addEventListener("click", async e => {
    if (e.target === w) { w.remove(); return }
    const b = e.target.closest("[data-ch]"); if (!b) return;
    if (b.dataset.ch === "x") w.remove();
    else if (b.dataset.ch === "del") { if (!b.dataset.sure) { b.dataset.sure = 1; b.lastChild.textContent = "Confirmar exclusão"; return } if (await done(sb.rpc("channel_del", { c: id }))) toast("Canal excluído.") }
  });
  document.body.appendChild(w); const f = $("#sl-chn"); if (f) { f.focus(); f.select() }
}
const slSupported = () => !!(sb && sb.channel && window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
// Android e iPhone/iPad: o navegador não transmite a tela (mesmo quando a função existe, ela sempre recusa)
const slMobile = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const slCanScreen = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && (!slMobile() || window.enzolaApp));   // no app Enzola Tela o celular consegue
const SL_HANG = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15.5c5-4.7 13-4.7 18 0l-2.4 2.4a1 1 0 0 1-1.3.1l-2.2-1.6a1 1 0 0 1-.4-.9l.2-1.9a11 11 0 0 0-5.8 0l.2 1.9a1 1 0 0 1-.4.9l-2.2 1.6a1 1 0 0 1-1.3-.1z" fill="currentColor" stroke="none"/></svg>`;

const SL_FULL = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`;

/* ---------- abrir a aba ---------- */
async function slOpen() {
  const el = $("#salas"); if (!el) return;
  document.documentElement.classList.add("on-salas");
  if (!user || !sb) { el.innerHTML = `<div class="panel empty"><b>Entre na sua conta</b>As salas funcionam com grupos de amigos.</div>`; return }
  sl.open = true;
  if (!fr.loaded) { el.innerHTML = `<div class="panel empty"><b>Carregando…</b></div>`; await loadFriends() }
  if (!sl.open) return;
  // endereço de uma menção (#salas/grupo/canal), senão o último grupo e canal em que a pessoa esteve
  const [ag, ac] = String(routeArg || "").split("/");
  if (ag && fr.groups.some(g => g.id === ag)) { sl.home = false; sl.pane = "main"; slGoGroup(ag, ac); history.replaceState(history.state, "", "#salas") }
  else if (!fr.groups.find(g => g.id === sl.gid)) { const u = slLast().g, g = fr.groups.find(x => x.id === u) || grpSorted()[0]; if (g) slGoGroup(g.id); else sl.gid = null }
  if (!sl.gid) sl.home = true;
  slRender(); if (sl.gid) slEnter(sl.gid);
  if (sl.home) loadFriends();
  slRevive();   // presença de todos os grupos, para mostrar quem está em chamada
  slGunSub(); slGunLoad();
}
/* liga a presença de todos os grupos. Canal que caiu enquanto a tela estava fechada fica "morto" e mostraria a call vazia: esse é refeito */
function slRevive() { fr.groups.forEach(g => { const ch = sl.chans[g.id]; if (ch && !["joined", "joining"].includes(ch.state)) { sl.heal[g.id] = 0; slHeal(g.id, true) } else try { slChan(g.id) } catch (e) { } }) }
function slEnter(gid) {
  sl.gid = gid; slChan(gid); slTextSub(gid); slFixCh();
  // primeiro os canais, depois as mensagens do canal aberto
  slLoadChans(gid).catch(() => { }).then(() => { sl.wantCh = null; if (sl.gid === gid) slNeed() });
  slLvl(gid, user.id).then(v => { if (sl.glv[gid] !== v) { sl.glv[gid] = v; if (sl.open && sl.gid === gid) slRenderList() } });
}
/* mensagens do canal de texto aberto, se ainda não vieram */
function slNeed() { if (sl.gid && slIsText(sl.ch) && !sl.loaded[slCur()]) slLoadMsgs(sl.gid, sl.ch).then(() => { slCtx() }) }
function slLeaveTab() { sl.open = false; sl.pop = null; document.documentElement.classList.remove("on-salas") }
/* atalho flutuante enquanto você está numa chamada e navega por outras abas */
function slPill() {
  let b = $("#sl-pill"); const on = !!sl.call && (tab !== "salas" || !sl.open || sl.home);
  if (!on) { if (b) b.remove(); return }
  const g = fr.groups.find(x => x.id === sl.call.gid);
  if (!b) { b = document.createElement("div"); b.id = "sl-pill"; document.body.appendChild(b) }
  let min = false; try { min = localStorage.getItem("sl-pill-min") === "1" } catch (e) { }
  if (sl.blocked) min = false;   // precisa tocar em "Ativar som"
  b.classList.toggle("min", min);
  b.innerHTML = min ? `<button class="sl-pill-dot" data-slp="max" aria-label="Mostrar controles da chamada" title="Em chamada · ${esc(g ? g.name : "")}">🟢</button>`
    : `${sl.blocked ? `<button class="sl-pill-snd" data-slp="sound">🔈 Ativar som</button>` : ""}<button class="sl-pill-go" data-slp="go" title="Voltar para a chamada">🟢 ${esc(g ? g.name : "Chamada")}</button>${slMicBtns("slp", "sl-pill-b")}<button class="sl-pill-x" data-slp="leave" aria-label="Sair da chamada" title="Sair da chamada">${SL_HANG}</button><button class="sl-pill-m" data-slp="min" aria-label="Minimizar" title="Minimizar">–</button>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-slp]"); if (!b) return;
  const a = b.dataset.slp;
  if (a === "leave") slLeave();
  else if (a === "min" || a === "max") { try { localStorage.setItem("sl-pill-min", a === "min" ? "1" : "0") } catch (e) { } slPill() }
  else if (a === "sound") slUnblock();
  else if (a === "mute") slMute();
  else if (a === "deaf") slDeaf();
  else if (sl.call) { sl.home = false; sl.gid = sl.call.gid; sl.ch = sl.call.room; sl.pane = "main"; if (location.hash === "#salas") slOpen(); else location.hash = "#salas" }
});

/* ---------- tamanho da área (no celular cabe entre o topo e a barra de abas) ---------- */
function slFit() {
  const el = $("#salas .sl"); if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const nav = $("nav.tabs"); let bottom = window.innerHeight;
  if (nav && getComputedStyle(nav).position === "fixed") { const r = nav.getBoundingClientRect(); if (r.top > window.innerHeight / 2) bottom = r.top }
  el.style.height = Math.max(360, Math.floor(bottom - top - 12)) + "px";
}
window.addEventListener("resize", () => { if (!sl.open) return; slFit(); if ($("#sl-in") && slMemOn() && slWideMem() !== !!$("#sl-mem")) slRender() });
if (window.visualViewport) window.visualViewport.addEventListener("resize", () => { if (sl.open) slFit() });

/* ---------- renderização ---------- */
/* prévia: quantas pessoas estão em chamada em cada grupo, antes de entrar */
function slRailHTML() {
  const pend = (typeof frIn === "function" ? frIn().length : 0) + Object.values(fr.unread || {}).reduce((a, x) => a + x, 0);
  const slHue = n => { let h = 0; for (const ch of String(n || "")) h = (h * 31 + ch.codePointAt(0)) % 360; return h };
  const home = `<button class="sl-srv home${sl.home ? " on" : ""}" data-sl="home" title="Amigos, pedidos e grupos" aria-label="Amigos" aria-pressed="${!!sl.home}">${ic("users")}${pend ? `<i class="sl-bd">${pend}</i>` : ""}</button><span class="sl-sep"></span>`;
  const ord = !!sl.ordering;
  return home + grpSorted().map(g => {
    const ro = slRoster(g.id), n = Object.values(ro).reduce((a, l) => a + l.length, 0), who = Object.values(ro).flat().slice(0, 4).map(m => slName(slP(m.uid))).join(", ");
    return (ord ? `<div class="sl-ordw" data-gid="${g.id}"><button class="sl-oa" data-sl="gmove:${g.id}|-1" aria-label="Subir ${esc(g.name)}">▲</button>` : "") + `<button class="sl-srv${ord ? " drag" : ""}${!sl.home && g.id === sl.gid ? " on" : ""}${sl.call && sl.call.gid === g.id ? " live" : ""}" data-sl="srv:${g.id}" title="${esc(g.name)}${n ? " · " + n + " em chamada: " + esc(who) : ""}" aria-label="${esc(g.name)}${n ? ", " + n + " em chamada" : ""}" aria-pressed="${g.id === sl.gid}" style="--g1:${slHue(g.name)}${g.photo ? `;background:center/cover url('${esc(g.photo)}');color:transparent;text-shadow:none` : ""}">${esc([...g.name.trim()][0] || "?").toUpperCase()}${n ? `<i class="sl-n">${n}</i>` : ""}${slGun(g.id) ? `<i class="sl-bd" title="Mensagens novas">${slGun(g.id) > 99 ? "99+" : slGun(g.id)}</i>` : ""}</button>` + (ord ? `<button class="sl-oa" data-sl="gmove:${g.id}|1" aria-label="Descer ${esc(g.name)}">▼</button></div>` : "");
  }).join("") + (ord ? "" : `<button class="sl-srv add" data-sl="newgroup" title="Novo grupo" aria-label="Novo grupo">+</button>`) + (fr.groups.length > 1 ? `<button class="sl-ord${ord ? " on" : ""}" data-sl="gorder" title="${ord ? "Pronto" : "Mudar a ordem dos grupos"}" aria-label="${ord ? "Terminar de organizar" : "Mudar a ordem dos grupos"}" aria-pressed="${ord}">${ord ? "✓" : "⇅"}</button>` : "");
}
function slRender() {
  const el = $("#salas"); if (!el || !sl.open) return;
  if (!fr.groups.length) sl.home = true;
  if (sl.home) {
    el.innerHTML = `<div class="sl" data-home="1" data-pane="main"><aside class="sl-rail" aria-label="Grupos">${slRailHTML()}</aside><section class="sl-main sl-homepane"><div id="sl-now">${slNowHTML()}</div><div id="sl-home"></div></section></div>`;
    renderFriends(); slFit(); return;
  }
  const f0 = document.activeElement, foc = f0 && f0.id === "sl-in" ? [f0.selectionStart, f0.selectionEnd] : null;
  el.innerHTML = `<div class="sl" data-pane="${sl.pane}">
    <aside class="sl-rail" aria-label="Grupos">${slRailHTML()}</aside>
    <nav class="sl-chs" aria-label="Canais"><div class="sl-chl" id="sl-chs"></div><div id="sl-barbox"></div></nav>
    <section class="sl-main" id="sl-main"></section></div>`;
  slRenderList(); slRenderMain(); slFit(); const i = foc && $("#sl-in"); if (i) { i.focus(); i.setSelectionRange(...foc) }
}
function slRoster(gid) { return sl.roster[gid] || {} }
/* microfone e fone (como no Discord): mudo / voltar a falar, ensurdecer / voltar a ouvir */
function slMicBtns(attr, cls) {
  const c = sl.call; if (!c) return "";
  const mo = c.muted || c.deaf;
  return `<button class="${cls}${mo ? " off" : ""}" data-${attr}="mute" aria-pressed="${mo}" aria-label="${mo ? "Ativar microfone" : "Silenciar microfone"}" title="${mo ? "Ativar microfone" : "Silenciar microfone"}">${mo ? "🔇" : "🎙"}</button><button class="${cls}${c.deaf ? " off" : ""}" data-${attr}="deaf" aria-pressed="${c.deaf}" aria-label="${c.deaf ? "Voltar a ouvir" : "Ensurdecer (parar de ouvir)"}" title="${c.deaf ? "Voltar a ouvir" : "Ensurdecer (parar de ouvir)"}">${c.deaf ? "🔕" : "🎧"}</button>`;
}
function slRenderBar() {
  const box = $("#sl-barbox"); if (!box) return; const c = sl.call;
  slHTML(box, c ? `<div class="sl-bar"><div><b>🟢 Voz conectada</b><small>${esc(slRoomName(c.room))} em ${esc(((fr.groups.find(x => x.id === c.gid) || {}).name) || "")}</small></div>
    <div class="sl-bar-b">${slMicBtns("sl", "iconbtn")}<button class="sl-bar-x" data-sl="leave" aria-label="Sair da chamada" title="Sair da chamada">${SL_HANG}<span>Sair</span></button></div></div>` : "");
}
/* quem está numa sala: foto, nome, microfone, fone, transmissão e câmera. Vale para qualquer grupo, sem entrar na call */
function slWhoHTML(ms) {
  return `<ul class="sl-who">${ms.map(m => { const p = slP(m.uid), mudo = m.mic === false, t = m.deaf ? "Sem ouvir e sem falar" : mudo ? "Microfone desligado" : "Microfone ligado"; return `<li${sl.speak[m.uid] ? ' class="speaking"' : ""} data-uid="${m.uid}"><span class="av xs">${avatar(p.avatar)}</span><span>${esc(slName(p))}</span>${m.share ? `<i class="sl-live">AO VIVO</i>` : ""}${m.cam ? `<i class="sl-live cam">CÂMERA</i>` : ""}<i class="sl-mic${mudo || m.deaf ? " off" : ""}" title="${t}" role="img" aria-label="${t}">${mudo || m.deaf ? "🔇" : "🎙"}${m.deaf ? `<u>🎧</u>` : ""}</i></li>` }).join("")}</ul>`;
}
/* "Em call agora": todas as salas com gente. No grupo aberto mostra só as dos outros, porque as dele já aparecem na lista */
function slNowHTML(menos) {
  const L = grpSorted().filter(g => g.id !== menos).flatMap(g => { const ro = slRoster(g.id), V = slCh(g.id).voice.map(v => v.id); return Object.keys(ro).filter(k => ro[k].length).sort((a, b) => V.indexOf(a) - V.indexOf(b)).map(k => ({ g, k, ms: ro[k] })) });
  return L.length ? `<section class="sl-now" aria-label="${menos ? "Em call em outros grupos" : "Em call agora"}"><h3>${menos ? "Em call em outros grupos" : "Em call agora"}</h3>${L.map(x => `<div><button class="sl-nwb" data-sl="ir:${x.g.id}|${x.k}"><b>${esc(x.g.name)}</b><small>${esc(slRoomName(x.k) || "Sala de voz")}, ${x.ms.length} ${x.ms.length === 1 ? "pessoa" : "pessoas"}</small></button>${slWhoHTML(x.ms)}</div>`).join("")}</section>` : "";
}
function slNowPaint() { slHTML($("#sl-now"), slNowHTML()); if ($("#sl-chs")) slRenderList() }
/* abre a sala (sem entrar na call) a partir do resumo */
async function slIr(gid, room) { if (!sl.cd[gid]) await slLoadChans(gid); if (!sl.open) return; const troca = sl.home || sl.gid !== gid; sl.home = false; sl.gid = gid; sl.ch = room; sl.pane = "main"; sl.wantCh = null; slLastSave(); if (troca) sl.elsewhere = null; slEnter(gid); slSync(gid); slRender(); slPill() }
function slRenderList() {
  const box = $("#sl-chs"); if (!box) return; const g = slGroup(); if (!g) return;
  const ro = slRoster(g.id), dc = slCh(g.id), mod = slCanMod(g.id);
  slHTML(box, `<div class="sl-gh"><b>${esc(g.name)}</b><button class="iconbtn" data-sl="manage" aria-label="Membros e configurações do grupo" title="Membros e configurações do grupo">⚙</button></div>
    <div id="sl-now2">${slNowHTML(g.id)}</div>
    <div class="sl-cat"><span>Canais de texto</span>${mod ? `<button class="sl-add" data-sl="chadd:text" title="Novo canal de texto" aria-label="Novo canal de texto">＋</button>` : ""}</div>
    ${dc.text.map(c => { const n = slGunCh(g.id, c.id); return `<div class="sl-cr"><button class="sl-c${sl.ch === c.id ? " on" : ""}${n ? " unr" : ""}" data-sl="ch:${c.id}"><span class="sl-hash">#</span> <span class="sl-cn">${esc(c.name)}</span>${n ? `<i class="sl-bd" aria-label="${n} ${n === 1 ? "mensagem nova" : "mensagens novas"}">${n > 99 ? "99+" : n}</i>` : ""}</button>${mod ? `<button class="sl-ce" data-sl="chedit:${c.id}" title="Renomear ou excluir" aria-label="Editar canal ${esc(c.name)}">✎</button>` : ""}</div>` }).join("")}
    <div class="sl-cat"><span>Salas de voz</span>${mod ? `<button class="sl-add" data-sl="chadd:voice" title="Nova sala de voz" aria-label="Nova sala de voz">＋</button>` : ""}</div>
    ${dc.voice.map(r => { const ms = ro[r.id] || []; return `<div class="sl-cr"><button class="sl-c${sl.ch === r.id ? " on" : ""}${sl.call && sl.call.gid === g.id && sl.call.room === r.id ? " live" : ""}" data-sl="ch:${r.id}"><span class="sl-hash">🔊</span> <span class="sl-cn">${esc(r.name)}</span>${ms.length ? `<small>${ms.length}/${SL.max}</small>` : ""}</button>${mod ? `<button class="sl-ce" data-sl="chedit:${r.id}" title="Renomear ou excluir" aria-label="Editar sala ${esc(r.name)}">✎</button>` : ""}</div>
      ${ms.length ? slWhoHTML(ms) : ""}` }).join("")}`);
  slMemPaint(); slRenderBar();
}
function slRenderMain() {
  const box = $("#sl-main"); if (!box) return; const g = slGroup(); if (!g) return;
  const voice = !slIsText(sl.ch); if (typeof slMnClose === "function") slMnClose();
  const head = `<header class="sl-mh"><button class="iconbtn sl-back" data-sl="back" aria-label="Voltar aos canais">${ic("back")}</button><b>${voice ? "🔊 " + esc(slRoomName(sl.ch)) : "# " + esc(slTextName())}</b><small class="muted">${esc(g.name)}</small>${voice ? `<button class="iconbtn" data-sl="cfg" aria-label="Ajustes de voz" title="Ajustes de voz">⚙</button>` : `${window.IAE && slIaOn(g.id) && !ehConv() ? `<button class="iconbtn" data-sl="iares" aria-label="Resumir o que perdi" title="Resumir o que perdi">${ic("list")}</button>` : ""}<button class="iconbtn" data-sl="busca" aria-label="Buscar mensagens" title="Buscar mensagens">${ic("search")}</button><button class="iconbtn" data-sl="mem" aria-label="Membros do grupo" title="Membros do grupo">${ic("users")}</button>`}</header>`;
  if (!voice) {
    const mem = slMemOn() && slWideMem();
    box.innerHTML = `${head}<div class="sl-txt${mem ? " mem" : ""}"><div class="sl-chat">${slChatHTML()}</div>${mem ? `<aside class="sl-mem" id="sl-mem" aria-label="Membros do grupo"></aside>` : ""}</div>`;
    slRenderMsgs(true); slCtx(); slGrow(); slMemPaint(); slNeed(); slSeen(); return;
  }
  box.innerHTML = `${head}<div class="sl-voice" id="sl-voice"></div>`;
  slRenderVoice();
}

/* ---------- canal de presença / sinalização por grupo ---------- */
function slChan(gid) {
  if (sl.chans[gid]) return sl.chans[gid];
  const ch = sb.channel("call:" + gid, { config: { private: true, presence: { key: user.id }, broadcast: { self: false } } });
  ch.on("broadcast", { event: "mrx" }, ({ payload }) => slRxEvt(gid, payload)).on("broadcast", { event: "mut" }, () => slMutLoad(gid))
    .on("presence", { event: "sync" }, () => slSync(gid))
    .on("broadcast", { event: "sig" }, ({ payload }) => slSig(gid, payload))
    .on("broadcast", { event: "st" }, ({ payload }) => slLive(gid, payload))
    .on("broadcast", { event: "bye" }, ({ payload }) => slBye(gid, payload))
    .on("broadcast", { event: "kick" }, ({ payload }) => slKicked(gid, payload))
    .on("broadcast", { event: "adm" }, ({ payload }) => slAdm(gid, payload))
    .on("broadcast", { event: "bot" }, ({ payload }) => slBotEv(gid, payload))
    .on("broadcast", { event: "rx" }, ({ payload }) => slRxEv(gid, payload))
    .on("broadcast", { event: "chs" }, () => slLoadChans(gid));
  ch.subscribe(st => {
    if (sl.chans[gid] !== ch) return;   // canal antigo, já substituído
    sl.chst[gid] = st;
    // a cada (re)conexão o servidor esquece a presença: anuncia de novo quem está na chamada
    if (st === "SUBSCRIBED") { sl.heal[gid] = 0; if (sl.call && sl.call.gid === gid) slTrack() }
    else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") slHeal(gid);
    if (sl.open && sl.gid === gid && !slIsText(sl.ch)) slRenderVoice();
  });
  return sl.chans[gid] = ch;
}
/* refaz o canal do grupo quando ele cai. Causa comum: a aba ficou em segundo plano, o login (token de 1 h) venceu
   e o servidor fechou o canal privado. Renova a sessão primeiro e recria o canal com espera crescente. */
async function slHeal(gid, now) {
  if (!sl.chans[gid] || sl.healing[gid]) return;
  const inCall = sl.call && sl.call.gid === gid; if (!inCall && !sl.open) return;   // com a tela aberta, todos os grupos contam
  sl.healing[gid] = true;
  const n = sl.heal[gid] = (sl.heal[gid] || 0) + 1;
  slLog("canal caiu, refazendo", gid, "tentativa", n);
  await new Promise(r => setTimeout(r, now ? 0 : Math.min(15000, 800 * 2 ** Math.min(n - 1, 4))));
  try { const { data } = await sb.auth.getSession(); if (data && data.session && data.session.expires_at * 1000 - Date.now() < 120e3) await sb.auth.refreshSession() } catch (e) { }
  sl.healing[gid] = false;
  const old = sl.chans[gid]; if (!old || ["joined", "joining"].includes(old.state) && !now) return;
  delete sl.chans[gid]; try { sb.removeChannel(old) } catch (e) { }
  slChan(gid);
  if (sl.open && sl.gid === gid && !slIsText(sl.ch)) slRenderVoice();
}
const slLog = (...a) => { try { if (localStorage.getItem("slDebug")) console.log("[salas]", ...a) } catch (e) { } };
/* vigia da chamada (a cada 10 s e ao voltar para a aba / à internet): canal de pé, presença anunciada, conexões vivas */
function slCheck(reason) {
  const c = sl.call; if (!c) return;
  const ch = sl.chans[c.gid];
  if (!navigator.onLine) return;
  if (!ch || ch.state !== "joined") { slLog("vigia:", reason, "canal", ch && ch.state); return slHeal(c.gid, reason === "online" || reason === "visible") }
  const me = (ch.presenceState()[user.id] || []).some(m => m.t === c.t);
  if (!me) { slLog("vigia: presença sumiu, anunciando de novo"); slTrack() }
  if (Date.now() - (sl.mutAt || 0) > 120e3) slMutLoad(c.gid);
  if (reason === "online") for (const uid in c.pcs) { const p = c.pcs[uid]; if ((c.rb && c.rb[uid] || 0) > SL.tries) slRetry(uid); else if (p.pc.connectionState !== "connected") { try { p.pc.restartIce() } catch (e) { } } }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) { slCheck("visible"); if (sl.open) slRevive() } });
window.addEventListener("online", () => setTimeout(() => { slCheck("online"); if (sl.open) slRevive() }, 800));
if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener("change", () => setTimeout(() => slCheck("online"), 1200));
function slDrop(gid) { if (sl.call && sl.call.gid === gid) return; const c = sl.chans[gid]; if (c) { sb.removeChannel(c); delete sl.chans[gid]; delete sl.roster[gid]; delete sl.chst[gid] } }
function slSync(gid) {
  const st = sl.chans[gid] ? sl.chans[gid].presenceState() : {}, ro = {}, c = sl.call && sl.call.gid === gid ? sl.call : null;
  let elsewhere = null;
  for (const [uid, arr] of Object.entries(st)) {
    // mesma pessoa pode estar com o site aberto em mais de um aparelho: vale quem está numa sala, o mais recente
    const cand = arr.filter(m => m && m.room && !sl.hide[uid + ":" + m.t]).sort((a, b) => (a.t || 0) - (b.t || 0) || (a.v || 0) - (b.v || 0));
    if (uid === user.id) {
      const other = cand.filter(m => m.dev !== SL_DEV && (!c || m.t !== c.t)).pop();
      if (other) elsewhere = other;
      continue;   // eu mesmo: mostrado pelo estado local
    }
    let m = cand.pop(); if (!m) continue;
    const lv = sl.live[uid]; if (lv && lv.t === m.t && (lv.v || 0) > (m.v || 0)) m = { ...m, ...lv };
    (ro[m.room] = ro[m.room] || []).push({ uid, ...m });
  }
  if (c) (ro[c.room] = ro[c.room] || []).push(slMine());
  if (c && c.gid === gid) {   // som quando alguém entra ou sai da sua sala
    const cur = new Set((ro[c.room] || []).map(m => m.uid));
    if (c.seen && Date.now() - c.t > 3000) { for (const u of cur) if (!c.seen.has(u)) slSfx("in"); for (const u of c.seen) if (!cur.has(u)) slSfx("out") }
    c.seen = cur;
  }
  for (const k in ro) ro[k].sort((a, b) => (a.t || 0) - (b.t || 0));
  sl.roster[gid] = ro;
  if (gid === sl.gid || (c && c.gid === gid)) sl.elsewhere = elsewhere && !c ? { gid, ...elsewhere } : null;
  if (c) slReconcile();
  if (Object.keys(ro).length && !sl.cd[gid] && !sl.cdP[gid]) { sl.cdP[gid] = 1; slLoadChans(gid).then(slNowPaint) }   // nome certo das salas dos outros grupos
  if (sl.open) { slNowPaint(); const rl = $("#salas .sl-rail"); if (rl && !sl.ordering) slHTML(rl, slRailHTML()); if (sl.gid === gid && !slIsText(sl.ch)) slRenderVoice() }
}
/* pv: 2 = esta versão pede o vídeo antes de receber; ss e cs dizem qual transmissão é a tela e qual é a câmera */
const slTalking = () => { const c = sl.call; return !(c.muted || c.deaf || c.listen || c.micLost || slMuted(c.gid, user.id)) };
const slState = () => { const c = sl.call; return { room: c.room, mic: slTalking(), deaf: !!c.deaf, share: !!c.vids.s, cam: !!c.vids.c, ss: c.vids.s ? c.vids.s.id : undefined, cs: c.vids.c ? c.vids.c.id : undefined, li: c.listen || undefined, pv: 2, t: c.t, v: c.v, dev: SL_DEV, bot: slBotMine() } };
function slMine() { return { uid: user.id, ...slState() } }
function slTrack() {
  const c = sl.call; const ch = c && sl.chans[c.gid]; if (!ch) return;
  c.v = (c.v || 0) + 1; c.botPub = slBotKey();
  const st = { ...slState(), name: nick() };
  // presença (para quem chegar depois) + aviso imediato (para quem já está na sala ver a mudança na hora)
  ch.track(st).catch(() => { });
  try { ch.send({ type: "broadcast", event: "st", payload: { from: user.id, ...st } }) } catch (e) { }
}
function slLive(gid, d) {
  if (!d || !d.from || d.from === user.id) return;
  const cur = sl.live[d.from];
  if (cur && cur.t === d.t && (cur.v || 0) >= (d.v || 0)) return;
  sl.live[d.from] = { room: d.room, mic: d.mic, deaf: d.deaf, share: d.share, cam: d.cam, ss: d.ss, cs: d.cs, li: d.li, pv: d.pv, t: d.t, v: d.v, bot: d.bot };
  slSync(gid);
}
function slBye(gid, d) {
  if (!d || !d.from || d.from === user.id) return; const k = d.from + ":" + d.t;
  sl.hide[k] = true; slSync(gid);
  // confere depois de alguns segundos: se a pessoa continua anunciada, o aviso de saída não era verdadeiro e ela volta
  setTimeout(() => {
    const ch = sl.chans[gid], c = sl.call; if (!sl.hide[k]) return;
    if (ch && (ch.presenceState()[d.from] || []).some(m => m.t === d.t && m.room)) { delete sl.hide[k]; slSync(gid); return }
    delete sl.live[d.from]; const p = c && c.gid === gid && c.pcs[d.from]; if (p && p.rt === d.t) slClosePeer(c, d.from);   // só a conexão daquela chamada (a pessoa pode ter entrado de novo por outro aparelho)
  }, 5000);
}
async function slKicked(gid, d) {
  // a mesma conta entrou numa sala em outro aparelho (ou pediu para desconectar este)
  if (!d || d.from !== user.id || d.dev === SL_DEV || (d.target && d.target !== SL_DEV) || !sl.call || sl.call.gid !== gid) return;
  const c = sl.call; let tg = d.target;
  if (d.id) { const o = await slOrdVer(d.id); if (!o || o.act !== "here" || o.gid !== gid || o.dev === SL_DEV || (o.target && o.target !== SL_DEV)) return; tg = o.target }
  else if (sl.ordOk !== false) return;   // sem registro no servidor não dá para saber quem mandou
  if (sl.call !== c) return; slLeave(); toast(tg ? "Sua chamada foi encerrada pelo outro aparelho." : "Você entrou na chamada em outro aparelho, então ela foi encerrada aqui.");
}
/* ordens da call (sair, silenciar): o servidor confere o cargo e registra quem mandou (call_ordem em grupos-chat.sql).
   sl.ordOk === false: o SQL ainda não foi rodado, vale o jeito antigo */
async function slOrdem(gid, to, act, target) {
  let r; try { r = await sb.rpc("call_ordem", { p_gid: gid, p_to: to, p_act: act, p_dev: SL_DEV, p_target: target || null }) } catch (e) { r = { error: e } }
  if (r.error && (r.error.code === "PGRST202" || r.error.code === "42883")) { sl.ordOk = false; return { velho: true } }
  if (!r.error) sl.ordOk = true; return r.error ? { erro: true } : { id: r.data };
}
async function slOrdVer(id) { try { const r = await sb.rpc("call_ordem_ver", { p_id: id }); return r.data || null } catch (e) { return null } }
async function slHere(gid, target) {
  const o = await slOrdem(gid, user.id, "here", target), ch = sl.chans[gid]; if (!ch || o.erro) return;
  try { ch.send({ type: "broadcast", event: "kick", payload: { from: user.id, dev: SL_DEV, target, id: o.id } }) } catch (e) { }
}
/* quem está silenciado para todos: a lista vem do banco e cada aparelho obedece (o dela e o de quem ouve) */
const slMuted = (gid, uid) => !!(sl.mut[gid] && sl.mut[gid].has(uid));
async function slMutLoad(gid) {
  sl.mutAt = Date.now(); let r; try { r = await sb.from("call_mutes").select("user_id").eq("group_id", gid).gt("until", new Date().toISOString()) } catch (e) { return }
  if (r.error) return; const era = slMuted(gid, user.id), a = [...(sl.mut[gid] || [])].sort().join(), n = (r.data || []).map(x => x.user_id); sl.mut[gid] = new Set(n);
  if (a === [...n].sort().join()) return; const c = sl.call, eu = slMuted(gid, user.id); if (!c || c.gid !== gid) return;
  if (eu && !era) toast("Seu microfone foi silenciado por quem modera o grupo."); else if (era && !eu) toast("Seu microfone foi liberado.");
  slVolAll(); if (eu !== era) slApply(); else if (sl.open) slRenderVoice();
}

/* ---------- servidores de conexão (TURN) ---------- */
async function slLoadTurn() {
  if (SL.turn && Date.now() - SL.turnAt < 6 * 3600e3) return;
  if ((typeof FN !== "function" || !FN()) && !(typeof CFG !== "undefined" && CFG.ICE_SERVERS && CFG.ICE_SERVERS.length)) { SL.noTurn = true; return }
  if (SL.turnP) return SL.turnP;
  // a função pode demorar para "acordar": espera até 9 s e tenta de novo uma vez antes de seguir só com STUN
  SL.turnP = (async () => {
    for (let i = 0; i < 2 && !(SL.turn && Date.now() - SL.turnAt < 6 * 3600e3); i++) {
      try {
        const r = await Promise.race([sb.functions.invoke(FN(), { body: { action: "turn" } }), new Promise(res => setTimeout(() => res({ error: "tempo" }), 9000))]);
        const s = r && r.data && r.data.iceServers;
        if (Array.isArray(s) && s.length) { SL.turn = s; SL.turnAt = Date.now(); SL.noTurn = false; break }
        if (r && r.data && Array.isArray(r.data.iceServers)) { SL.noTurn = !(typeof CFG !== "undefined" && CFG.ICE_SERVERS && CFG.ICE_SERVERS.length); break }   // a função respondeu, mas sem TURN configurado
      } catch (e) { }
    }
  })().finally(() => { SL.turnP = null });
  return SL.turnP;
}

/* ---------- chamada de voz ---------- */
async function slJoin(room, gidArg, o = {}) {
  if (!slSupported()) { toast("Seu navegador não suporta chamadas de voz."); return false }
  if (sl.joining) return false;
  const gid = gidArg || sl.gid; if (sl.call) { if (sl.call.gid === gid && sl.call.room === room) return true; slLeave(true) }
  if ((slRoster(gid)[room] || []).filter(m => m.uid !== user.id).length >= SL.max) { toast(`Sala cheia (máx. ${SL.max} pessoas).`); return false }
  sl.joining = { gid, room }; if (sl.open) slRenderVoice();   // o botão mostra "Entrando…" na hora
  const fim = () => { sl.joining = null; if (sl.open) slRenderVoice() };
  // o áudio do navegador precisa ser criado no próprio toque (Safari/iPhone), antes de esperar o microfone
  let ac = null; try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume().catch(() => { }) } catch (e) { }
  const apoio = slLoadTurn(); let mic = new MediaStream();   // o servidor de apoio é procurado enquanto a pessoa libera o microfone
  if (!o.listen) try { mic = await slMicGet() }
  catch (e) {
    fim(); if (!o.resume) slClearSaved(); try { ac && ac.close() } catch (er) { }
    if (!o.resume) slAsk(e && e.name === "NotAllowedError" ? "Microfone bloqueado" : "Sem microfone", e && e.name === "NotAllowedError" ? "O navegador não liberou o microfone. Libere no cadeado ao lado do endereço do site, ou entre só para ouvir." : "Não encontrei um microfone neste aparelho. Você pode entrar só para ouvir.", "Entrar só para ouvir", () => slJoin(room, gid, { listen: true }));
    return false;
  }
  // espera pouco pelo servidor de apoio: se ele demorar, entra assim mesmo e ele é usado quando chegar
  await Promise.race([apoio, new Promise(r => setTimeout(r, 2500))]);
  sl.joining = null;
  if (sl.call) slLeave(true);
  const c = sl.call = { gid, room, local: mic, listen: !!o.listen, vids: {}, want: {}, watch: {}, nocam: {}, gn: {}, q: [], facing: "user", pcs: {}, muted: !!o.muted, deaf: !!o.deaf, ac, an: {}, t: Date.now(), v: 0, gone: {} };
  if (ac) ac.onstatechange = () => { if (sl.call === c) slVolAll() };
  slMicWatch(mic); slWatch(user.id, mic);
  apoio.then(() => { if (sl.call === c && SL.turn) for (const p of Object.values(c.pcs)) if (p.pc.connectionState !== "connected") { try { p.pc.setConfiguration(SL.ice()) } catch (e) { } } });
  const ch = slChan(gid);
  if (ch.state === "joined") slTrack();   // senão o track sai no SUBSCRIBED
  slHere(gid);   // encerra a chamada desta conta em outro aparelho
  if (!sl.speakT) sl.speakT = setInterval(slSpeakTick, 140);
  if (!sl.recT) sl.recT = setInterval(slReconcile, 2000);
  if (!sl.chkT) sl.chkT = setInterval(() => slCheck("tick"), 10000);
  // o supabase-js para de renovar o login quando a aba fica escondida; numa chamada isso derruba o canal depois de ~1 h
  try { sb.auth.startAutoRefresh && sb.auth.startAutoRefresh() } catch (e) { }
  if (typeof musicPause === "function") musicPause();   // música de fundo para enquanto estiver na chamada
  slSave(); slSync(gid); slRender(); slPill(); slWake();
  slAdmInit(); slMutLoad(gid); slPttApply(); if (!o.resume) slSfx("join");
  if (!o.resume) { try { sb.rpc("call_notify", { gid }).then(() => { }, () => { }) } catch (e) { } }   // avisa a galera do grupo (no máx. 1 vez a cada 20 min)
  return true;
}
const slMicGet = () => navigator.mediaDevices.getUserMedia({ audio: slAudioCons(), video: false }).catch(e => e && e.name === "OverconstrainedError" ? navigator.mediaDevices.getUserMedia({ audio: slAudioCons(true), video: false }) : Promise.reject(e));
/* microfone que cai no meio da call (cabo solto, bluetooth sem bateria): tenta trocar pelo padrão; se não der, avisa a pessoa e a sala */
function slMicWatch(s) {
  const t = s.getAudioTracks()[0]; if (!t) return;
  t.onended = async () => {
    const c = sl.call; if (!c || c.local !== s) return; c.micLost = true; slApply();
    if (await slSwapMic(true)) toast("O microfone caiu e troquei para o padrão do aparelho."); else toast("Seu microfone parou de funcionar. Ninguém está te ouvindo.");
  };
  let tm = 0;   // outro app pegou o microfone (uma ligação, por exemplo): só avisa se passar de 2 s
  t.onmute = () => { clearTimeout(tm); tm = setTimeout(() => { const c = sl.call; if (c && c.local === s && t.muted && !c.micLost) { c.micLost = true; slApply() } }, 2000) };
  t.onunmute = () => { clearTimeout(tm); const c = sl.call; if (c && c.local === s && c.micLost && t.readyState === "live") { c.micLost = false; slApply() } };
}
/* celular: a tela não apaga sozinha durante a call (o sistema solta quando a aba some; pedimos de novo na volta) */
async function slWake() {
  const on = !!sl.call && slMobile() && slCfg().wake && !document.hidden;
  if (!on) { if (sl.wl) { const w = sl.wl; sl.wl = null; w.release().catch(() => { }) } return }
  if (sl.wl || !navigator.wakeLock) return;
  try { const w = await navigator.wakeLock.request("screen"); if (!sl.call) { w.release().catch(() => { }); return } sl.wl = w; w.addEventListener("release", () => { if (sl.wl === w) sl.wl = null }) } catch (e) { }
}
document.addEventListener("visibilitychange", slWake);
/* moderação: o dono do grupo, quem ele nomeou moderador e os administradores do site podem tirar alguém da chamada
   ou silenciar o microfone da pessoa para todos. Níveis: 3 admin do site, 2 dono, 1 moderador, 0 membro.
   Quem confere o cargo é o servidor (slOrdem); quem recebe a ordem busca o registro dela antes de obedecer. */
const slLvl = async (gid, uid) => { try { const r = await sb.rpc("moderation_level", { g: gid, u: uid }); return r && typeof r.data === "number" ? r.data : 0 } catch (e) { return 0 } };
function slAdmInit() {
  const c = sl.call; if (!c) return; sl.lvl = 0;
  slLvl(c.gid, user.id).then(v => { if (sl.call === c) { sl.lvl = v; if (sl.open) slRenderVoice() } });
}
// nível provável de outra pessoa, só para decidir se mostramos os botões (quem manda de verdade é o servidor)
function slLvlGuess(gid, uid) {
  const g = fr.groups.find(x => x.id === gid); if (g && g.owner === uid) return 2;
  const m = fr.members.find(x => x.group_id === gid && x.user_id === uid); return m && m.is_mod ? 1 : 0;
}
async function slAdmSend(uid, act) {
  const c = sl.call, ch = c && sl.chans[c.gid]; if (!ch || !(sl.lvl >= 1)) return false;
  const o = await slOrdem(c.gid, uid, act), vai = (event, payload) => { try { ch.send({ type: "broadcast", event, payload }) } catch (e) { } };
  if (o.erro || (o.velho && act === "unmute")) return false;
  if (o.velho || act === "kick") vai("adm", { from: user.id, to: uid, act, t: c.t, id: o.id });
  else { vai("mut", {}); await slMutLoad(c.gid) }
  return true;
}
async function slAdm(gid, d) {
  const c = sl.call;
  if (!d || d.to !== user.id || d.from === user.id || !c || c.gid !== gid || (d.act !== "kick" && d.act !== "mute")) return;
  if (d.id) { const o = await slOrdVer(d.id); if (!o || o.act !== "kick" || o.gid !== gid || d.act !== "kick") return }
  else { if (sl.ordOk !== false) return; const [from, mine] = await Promise.all([slLvl(gid, d.from), slLvl(gid, user.id)]); if (from < 1 || from <= mine) return }
  if (sl.call !== c) return;
  if (d.act === "kick") { slLeave(); toast("Você foi tirado da chamada por quem modera o grupo.") }
  else { c.muted = true; slApply(); toast("Seu microfone foi silenciado por quem modera o grupo.") }
}
/* a chamada sobrevive a recarregar a página: guardamos onde você estava e voltamos sozinhos */
function slSave() { const c = sl.call; if (!c) return; try { sessionStorage.setItem("sl-call", JSON.stringify({ gid: c.gid, room: c.room, uid: user.id, at: Date.now(), muted: !!c.muted, deaf: !!c.deaf, listen: !!c.listen })) } catch (e) { } }
function slClearSaved() { try { sessionStorage.removeItem("sl-call") } catch (e) { } }
async function slResume() {
  if (sl.resumed || !user || !sb || sl.call) return; sl.resumed = true;
  let r = null; try { r = JSON.parse(sessionStorage.getItem("sl-call") || "null") } catch (e) { }
  if (!r) return;
  if (r.uid !== user.id || Date.now() - r.at > 10 * 60e3 || !fr.groups.find(g => g.id === r.gid)) { slClearSaved(); return }
  await slLoadChans(r.gid);
  if (!slRoomName(r.room) || sl.call) { slClearSaved(); return }
  sl.home = false; sl.gid = r.gid; sl.ch = r.room; sl.pane = "main"; sl.wantCh = null;
  toast("Voltando para a chamada…");
  const ok = await slJoin(r.room, r.gid, { muted: r.muted, deaf: r.deaf, listen: r.listen, resume: true });
  // o navegador pode exigir um toque para liberar o microfone ou o som depois de recarregar: oferece um botão grande
  if (!ok) slResumeAsk(r);
  else if (sl.blocked || (sl.call && sl.call.ac && sl.call.ac.state === "suspended")) slResumeAsk(null);
}
function slResumeAsk(r) {
  let b = $("#sl-resume"); if (b) b.remove();
  b = document.createElement("div"); b.id = "sl-resume"; b.className = "sl-resume"; b.setAttribute("role", "alert");
  const g = r ? fr.groups.find(x => x.id === r.gid) : sl.call && fr.groups.find(x => x.id === sl.call.gid);
  b.innerHTML = `<span class="sl-resume-i">🔊</span><div><b>${r ? "Voltar para a chamada" : "Você voltou para a chamada"}</b><small>${esc(g ? g.name : "")} · ${esc(slRoomName(r ? r.room : sl.call.room) || "")}</small></div><button class="btn sm" data-slb="go">${r ? "Entrar de novo" : "Ativar o som"}</button><button class="iconbtn" data-slb="x" aria-label="Fechar">✕</button>`;
  document.body.appendChild(b);
  const close = () => { b.remove(); document.removeEventListener("pointerdown", any, true) };
  const any = e => { if (!r && !e.target.closest("[data-slb=x]")) { slUnblock(); close() } };   // som bloqueado: qualquer toque libera
  if (!r) document.addEventListener("pointerdown", any, true);
  b.addEventListener("click", async e => {
    const t = e.target.closest("[data-slb]"); if (!t) return;
    if (t.dataset.slb === "x") { if (r) slClearSaved(); close(); return }
    close();
    if (r) { const ok = await slJoin(r.room, r.gid, { muted: r.muted, deaf: r.deaf, listen: r.listen }); if (ok && sl.open) slRender() } else slUnblock();
  });
}
function slLeave(silent, keep) {
  const c = sl.call; if (!c) return;
  if (keep) slSave(); else { slClearSaved(); slSfx("leave") }
  const um = $("#sl-um"); if (um) um.remove();
  slYtStop();
  sl.call = null;
  const ch = sl.chans[c.gid];
  sl.hide[user.id + ":" + c.t] = true;
  // avisa os outros na hora (sem esperar a presença) e tira a presença em segundo plano
  try { if (ch) ch.send({ type: "broadcast", event: "bye", payload: { from: user.id, room: c.room, t: c.t } }) } catch (e) { }
  try { if (ch) ch.untrack().catch(() => { }) } catch (e) { }
  for (const uid in c.pcs) slClosePeer(c, uid);
  c.local.getTracks().forEach(t => t.stop()); for (const v of Object.values(c.vids)) v.getTracks().forEach(t => t.stop());
  try { if (c.ac) c.ac.close() } catch (e) { }
  clearInterval(sl.speakT); sl.speakT = 0; clearInterval(sl.recT); sl.recT = 0; clearInterval(sl.chkT); sl.chkT = 0; sl.speak = {};
  for (const el of Object.values(sl.vel)) { try { el.pause(); el.srcObject = null; el.remove() } catch (e) { } }
  const box = $("#sl-audio"); if (box) box.innerHTML = "";
  sl.vel = {}; sl.blocked = false; sl.botEl = null; sl.pop = null; slWake();
  if (!sl.open) slDrop(c.gid); else slSync(c.gid);
  if (!silent) slRender();
  slPill();
  if (!silent && typeof musicPlay === "function" && typeof bgm !== "undefined" && bgm.started && !bgm.userPaused) musicPlay();
}
function slReconcile() {
  const c = sl.call; if (!c) return;
  const room = slRoster(c.gid)[c.room] || []; slBotSync(room);
  // limite por sala garantido por todos: quem entrou por último além do limite não recebe conexão de ninguém e sai sozinho
  if (room.length > SL.max) {
    const pos = room.findIndex(m => m.uid === user.id);
    if (pos >= SL.max && Date.now() - c.t > 2500) { slLeave(); toast(`Sala cheia (máx. ${SL.max} pessoas). Tente outra sala.`); return }
  }
  const here = room.slice(0, SL.max).map(m => m.uid).filter(u => u !== user.id);
  for (const uid of here) { delete c.gone[uid]; if (!c.pcs[uid]) slPeer(uid) }
  for (const uid of Object.keys(c.pcs)) {
    if (here.includes(uid)) continue;
    const p = c.pcs[uid], alive = !["failed", "closed"].includes(p.pc.connectionState);
    // sumiu da presença mas a conexão está viva: pode ser só uma queda rápida do servidor; espera um pouco
    if (alive) { c.gone[uid] = c.gone[uid] || Date.now(); if (Date.now() - c.gone[uid] < SL.grace) continue }
    delete c.gone[uid]; slClosePeer(c, uid); if (sl.open) slRenderVoice();
  }
  for (const uid of here) {
    slVidSync(uid);
    // pedido de vídeo perdido no caminho: pede de novo enquanto a transmissão não aparece
    const m = room.find(x => x.uid === uid), p = c.pcs[uid]; if (!m.share) delete c.watch[uid]; if (!m.cam) delete c.nocam[uid];
    if (p && p.state === "connected" && ((m.share && c.watch[uid] && !slVideoOf(uid, "s")) || (m.cam && !c.nocam[uid] && !slVideoOf(uid, "c"))) && Date.now() - (p.askAt || 0) > 4000) slWant(uid);
  }
}
/* ---------- vídeo sob pedido: cada um só manda a tela para quem clicou em Assistir ----------
   A câmera vai para todos, a não ser para quem a escondeu. s = tela, c = câmera */
function slWant(uid) { const c = sl.call, p = c && c.pcs[uid]; if (!p) return; p.askAt = Date.now(); slSend(uid, { w: { s: !!c.watch[uid], c: !c.nocam[uid] } }) }
function slWants(uid) {
  const c = sl.call, m = (slRoster(c.gid)[c.room] || []).find(x => x.uid === uid), w = c.want[uid];
  if (m && !m.pv) return { s: true, c: true };   // versão antiga do site: não sabe pedir
  return w && (!m || w.t === m.t) ? w : { s: false, c: true };
}
function slVidSync(uid) {
  const c = sl.call, p = c && c.pcs[uid]; if (!p || !p.added) return; const w = slWants(uid); let mudou = false;
  for (const k of ["s", "c"]) {
    const st = c.vids[k], cur = p.vs[k];
    if (cur && (cur.st !== st || !w[k])) { cur.sn.forEach(sn => { try { p.pc.removeTrack(sn) } catch (e) { } }); delete p.vs[k]; mudou = true }
    if (st && w[k] && !p.vs[k]) { p.vs[k] = { st, sn: st.getTracks().map(t => p.pc.addTrack(t, st)) }; mudou = true }
  }
  if (mudou) { slRates(); setTimeout(slRates, 1500) }
}
const slVidSyncAll = () => { for (const uid in (sl.call || {}).pcs) slVidSync(uid) };
/* limite de envio por pessoa: jogo prioriza movimento, texto prioriza nitidez. Quanto mais gente assistindo, menor a fatia de cada um */
function slRates() {
  const c = sl.call; if (!c) return; const jogo = slCfg().scr !== "texto", n = k => Object.values(c.pcs).filter(p => p.vs[k]).length;
  for (const p of Object.values(c.pcs)) for (const k of ["s", "c"]) {
    if (!p.vs[k] || (k === "s" && window.enzolaApp)) continue;   // no app Enzola Tela quem controla a qualidade é o próprio app
    const total = k === "c" ? 3e6 : jogo ? 12e6 : 8e6, max = Math.round(Math.max(k === "c" ? 3e5 : 1e6, Math.min(k === "c" ? 1.2e6 : jogo ? 6e6 : 3e6, total / n(k)))), fps = k === "c" ? 30 : jogo ? 60 : 15;
    for (const sn of p.vs[k].sn) {
      if (!sn.track || sn.track.kind !== "video") continue; const q = sn.getParameters(), e = q.encodings && q.encodings[0]; if (!e || (e.maxBitrate === max && e.maxFramerate === fps)) continue;
      q.encodings.forEach(x => { x.maxBitrate = max; x.maxFramerate = fps }); q.degradationPreference = k === "c" ? "balanced" : jogo ? "maintain-framerate" : "maintain-resolution"; sn.setParameters(q).catch(() => { });
    }
  }
}
const slDesc = pc => ({ type: pc.localDescription.type, sdp: pc.localDescription.sdp });
function slSend(uid, data) { const c = sl.call; if (!c || !sl.chans[c.gid]) return; const p = c.pcs[uid]; try { sl.chans[c.gid].send({ type: "broadcast", event: "sig", payload: { to: uid, from: user.id, room: c.room, t: c.t, pid: p && p.id, ...data } }) } catch (e) { } }
function slPeer(uid) {
  const c = sl.call; if (c.pcs[uid]) return c.pcs[uid];
  const pc = new RTCPeerConnection(SL.ice((c.rb && c.rb[uid] || 0) >= 2)), p = { pc, id: Math.random().toString(36).slice(2, 10), rid: null, polite: user.id > uid, making: false, ignore: false, queue: [], streams: {}, vs: {}, state: "new" };
  c.pcs[uid] = p;
  // quem tem o id maior (educado) só adiciona as trilhas depois de receber a oferta do outro: evita o "choque" de ofertas simultâneas
  p.addTracks = () => { if (p.added) return; p.added = true; const l = c.local.getTracks(); l.forEach(t => pc.addTrack(t, c.local)); if (!l.length && !p.polite) pc.addTransceiver("audio", { direction: "recvonly" }); slVidSync(uid) };   // só ouvindo: abre a conexão mesmo sem nada para enviar
  pc.onicecandidate = e => { if (e.candidate) slSend(uid, { c: e.candidate.toJSON() }) };
  pc.onnegotiationneeded = async () => { try { p.making = true; await pc.setLocalDescription(); slSend(uid, { d: slDesc(pc) }) } catch (e) { } finally { p.making = false } };
  pc.ontrack = e => {
    const s = e.streams[0] || new MediaStream([e.track]);
    if (p.streams[s.id] !== s) { p.streams[s.id] = s; s.onremovetrack = () => slPaintMedia(uid) }
    e.track.onunmute = () => slPaintMedia(uid); e.track.onended = () => slPaintMedia(uid);
    slPaintMedia(uid);
  };
  pc.onconnectionstatechange = () => {
    const st = p.state = pc.connectionState;
    clearTimeout(p.wd);
    // vigia: nunca fica preso em "reconectando/conectando" — tenta refazer o caminho e, se não der, recria a conexão do zero
    if (st === "connected") { if (c.rb) delete c.rb[uid]; slRates(); if (c.watch[uid] || c.nocam[uid]) slWant(uid) }
    else if (st === "disconnected") p.wd = setTimeout(() => { if (c.pcs[uid] === p && p.pc.connectionState === "disconnected") { try { pc.restartIce() } catch (e) { } p.wd = setTimeout(() => slRebuild(uid, p), 9000) } }, 4000);
    else if (st === "failed") { try { pc.restartIce() } catch (e) { } p.wd = setTimeout(() => slRebuild(uid, p), 6000) }
    else if (st === "connecting" || st === "new") p.wd = setTimeout(() => slRebuild(uid, p), 15000);
    if (sl.open) slRenderVoice();
  };
  p.wd = setTimeout(() => slRebuild(uid, p), 20000);   // nunca chegou a conectar
  slSend(uid, { hi: 1 });   // "esta é a minha conexão nova": se o outro tinha uma antiga, ele recomeça
  if (!p.polite) p.addTracks();
  return p;
}
/* recria a conexão com uma pessoa quando a atual ficou presa; pede o servidor TURN de novo (pode ter falhado na entrada) */
async function slRebuild(uid, old) {
  const c = sl.call; if (!c || c.pcs[uid] !== old) return;
  if (["connected", "closed"].includes(old.pc.connectionState)) return;
  c.rb = c.rb || {}; c.rb[uid] = (c.rb[uid] || 0) + 1;
  if (c.rb[uid] > SL.tries) { if (sl.open) slRenderVoice(); return }   // para de tentar sozinho; na tela fica o botão "Tentar de novo"
  slClosePeer(c, uid);
  await slLoadTurn();
  if (sl.call !== c || c.pcs[uid]) return;
  if (!(slRoster(c.gid)[c.room] || []).some(m => m.uid === uid)) return;
  slPeer(uid); if (sl.open) slRenderVoice();
}
function slRetry(uid) { const c = sl.call; if (!c) return; if (c.rb) delete c.rb[uid]; slClosePeer(c, uid); if ((slRoster(c.gid)[c.room] || []).some(m => m.uid === uid)) slPeer(uid); if (sl.open) slRenderVoice() }
function slClosePeer(c, uid) {
  const p = c.pcs[uid]; if (!p) return; delete c.pcs[uid]; clearTimeout(p.wd);
  try { p.pc.close() } catch (e) { }
  for (const k of Object.keys(sl.vel)) if (k.startsWith(uid + ":")) { try { sl.vel[k].srcObject = null; sl.vel[k].remove() } catch (e) { } delete sl.vel[k] }
  for (const k of Object.keys(c.gn)) if (k.startsWith(uid + ":")) slGainOff(c, k);
  delete sl.speak[uid]; delete c.an[uid];
}
async function slSig(gid, d) {
  const c = sl.call; if (!c || c.gid !== gid || !d || d.to !== user.id || d.room !== c.room) return;
  const uid = d.from; if (!uid || uid === user.id) return;
  if (d.w) { c.want[uid] = { t: d.t, s: !!d.w.s, c: d.w.c !== false }; slVidSync(uid); return }
  let p = c.pcs[uid];
  // mensagem de uma conexão diferente da que conhecemos: o outro lado recomeçou, então recomeçamos também
  const other = p && ((p.rid && d.pid && d.pid !== p.rid) || (p.rt && d.t && d.t !== p.rt));
  if (other && (d.hi || (d.d && d.d.type === "offer") || (p.rt && d.t > p.rt))) { slClosePeer(c, uid); p = null }
  else if (other) return;   // resto de uma conexão antiga
  if (!p) p = slPeer(uid);
  if (!p.rid && d.pid) p.rid = d.pid;
  if (!p.rt && d.t) p.rt = d.t;
  if (d.hi) return;
  const pc = p.pc;
  try {
    if (d.d) {
      const collision = d.d.type === "offer" && (p.making || pc.signalingState !== "stable");
      p.ignore = !p.polite && collision; if (p.ignore) return;
      await pc.setRemoteDescription(d.d);
      if (d.d.type === "offer") p.addTracks();
      for (const q of p.queue.splice(0)) { try { await pc.addIceCandidate(q) } catch (e) { } }
      if (d.d.type === "offer") { await pc.setLocalDescription(); slSend(uid, { d: slDesc(pc) }) }
    } else if (d.c) {
      if (!pc.remoteDescription) p.queue.push(d.c); else { try { await pc.addIceCandidate(d.c) } catch (e) { } }
    }
  } catch (e) { }
}

/* ---------- mídia: áudio, vídeo e quem está falando ---------- */
function slAudioBox() { let b = $("#sl-audio"); if (!b) { b = document.createElement("div"); b.id = "sl-audio"; b.hidden = true; document.body.appendChild(b) } return b }
function slPlay(el) {
  const pr = el.play();
  if (pr && pr.catch) pr.catch(e => { if (e && e.name === "NotAllowedError" && sl.call) { sl.blocked = true; slPill(); if (sl.open) slRenderVoice() } });
}
function slUnblock() {
  sl.blocked = false;
  for (const el of Object.values(sl.vel)) slPlay(el);
  try { sl.call && sl.call.ac && sl.call.ac.resume() } catch (e) { }
  slPill(); if (sl.open) slRenderVoice();
}
function slPaintMedia(uid) {
  const c = sl.call, p = c && c.pcs[uid]; if (!p) return;
  for (const [id, s] of Object.entries(p.streams)) {
    const vt = s.getVideoTracks().filter(t => t.readyState === "live"), key = uid + ":" + id;
    if (!s.getTracks().some(t => t.readyState === "live")) { delete p.streams[id]; if (sl.vel[key]) { sl.vel[key].srcObject = null; sl.vel[key].remove(); delete sl.vel[key] } continue }
    const want = vt.length ? "VIDEO" : "AUDIO";
    if (sl.vel[key] && sl.vel[key].tagName !== want) { sl.vel[key].srcObject = null; sl.vel[key].remove(); delete sl.vel[key] }   // trilha de vídeo saiu ou entrou
    if (sl.vel[key] && sl.vel[key].srcObject !== s) { sl.vel[key].srcObject = s; slPlay(sl.vel[key]) }
    if (!sl.vel[key]) {
      const el = document.createElement(want === "VIDEO" ? "video" : "audio");
      el.autoplay = true; el.setAttribute("playsinline", ""); el.srcObject = s; el.dataset.uid = uid; el.dataset.at = Date.now(); slSink(el);
      if (want === "AUDIO") { slAudioBox().appendChild(el); slWatch(uid, s) }
      sl.vel[key] = el; slPlay(el);
    }
  }
  slVolAll(uid);
  if (sl.open) slRenderVoice();
}
function slWatch(uid, stream) {
  const c = sl.call; if (!c || !c.ac || !stream.getAudioTracks().length) return;
  try { const src = c.ac.createMediaStreamSource(stream), an = c.ac.createAnalyser(); an.fftSize = 512; src.connect(an); c.an[uid] = { an, buf: new Uint8Array(an.fftSize) } } catch (e) { }
}
function slSpeakTick() {
  const c = sl.call; if (!c) return;
  if (c.ac && c.ac.state === "suspended") c.ac.resume().catch(() => { });
  for (const [uid, o] of Object.entries(c.an)) {
    o.an.getByteTimeDomainData(o.buf); let s = 0; for (const v of o.buf) { const x = (v - 128) / 128; s += x * x }
    let on = Math.sqrt(s / o.buf.length) > 0.035; if (uid === user.id && (c.muted || c.deaf)) on = false;
    if (!!sl.speak[uid] !== on) { sl.speak[uid] = on; $$(`[data-uid="${uid}"]`).forEach(e => { if (!/^(AUDIO|VIDEO)$/.test(e.tagName)) e.classList.toggle("speaking", on) }) }
  }
}
/* de quem é cada fluxo que chega: "s" tela, "c" câmera, "v" voz */
function slKind(uid, id) {
  const c = sl.call, m = c && (slRoster(c.gid)[c.room] || []).find(x => x.uid === uid); if (!m) return "v";
  if (id === m.ss) return "s"; if (id === m.cs) return "c";
  const e = sl.vel[uid + ":" + id]; return e && e.tagName === "VIDEO" ? (m.share && !m.ss ? "s" : m.cam && !m.cs ? "c" : m.share && !m.cam ? "s" : "c") : "v";
}
/* vídeo (k: "s" tela ou "c" câmera) que a pessoa está mandando agora */
function slVideoOf(uid, k) {
  const c = sl.call; if (!c) return null;
  if (uid === user.id) {
    const st = c.vids[k], id = "me:" + k; let v = sl.vel[id]; if (!st) return null;
    if (!v || v.srcObject !== st) { if (v) v.remove(); v = document.createElement("video"); v.muted = true; v.autoplay = true; v.setAttribute("playsinline", ""); v.srcObject = st; v.dataset.at = Date.now(); if (k === "c" && c.facing === "user") v.classList.add("mirror"); sl.vel[id] = v; slPlay(v) }
    return v;
  }
  const vs = Object.entries(sl.vel).filter(([x, e]) => x.startsWith(uid + ":") && e.tagName === "VIDEO" && slKind(uid, x.slice(uid.length + 1)) === k && e.srcObject && e.srcObject.getVideoTracks().some(t => t.readyState === "live" && !t.muted));
  vs.sort((a, b) => a[1].dataset.at - b[1].dataset.at);
  return vs.length ? vs[vs.length - 1][1] : null;
}

/* ---------- tela da sala de voz ----------
   Sem vídeo: as pessoas em blocos. Com vídeo: um em destaque (toque em outro para trocar) e as pessoas numa faixa embaixo.
   Os controles ficam fora da área que rola, então nunca cobrem a transmissão. */
function slRenderVoice() {
  const box = $("#sl-voice"); if (!box || slIsText(sl.ch)) return;
  const c = sl.call, inHere = !!(c && c.gid === sl.gid && c.room === sl.ch), ms = slRoster(sl.gid)[sl.ch] || [], k = inHere ? "in" : "out";
  if (box.dataset.k !== k) {
    box.dataset.k = k; box.dataset.v = "";
    box.innerHTML = inHere ? `<div class="sl-vs"><div class="sl-snd" id="sl-snd"></div><div id="sl-bot"></div><div class="sl-stage" id="sl-stage"></div><div class="sl-strip"><div class="sl-ths" id="sl-ths"></div><div class="sl-tiles" id="sl-tiles"></div></div></div><div class="sl-pop" id="sl-pop" hidden></div><div class="sl-ctl" id="sl-ctl" role="toolbar" aria-label="Controles da chamada"></div>`
      : `<div class="sl-vs"><div class="sl-pre"><h3>🔊 ${esc(slRoomName(sl.ch))}</h3><div id="sl-tiles" class="sl-tiles"></div><div id="sl-prei"></div></div></div>`;
  }
  const tiles = $("#sl-tiles");
  if (!inHere) {
    const full = ms.length >= SL.max, st = sl.chst[sl.gid], el = sl.elsewhere && sl.elsewhere.gid === sl.gid ? sl.elsewhere : null, j = sl.joining, aqui = j && j.gid === sl.gid && j.room === sl.ch, off = full || j ? " disabled" : "";
    slHTML(tiles, ms.map(m => slTile(m, null)).join(""));
    slHTML($("#sl-prei"), `${ms.length ? "" : `<p class="muted">Ninguém na sala. Entre e chame o pessoal!</p>`}
      ${el ? `<div class="sl-warn">📱 Você está em ${esc(slRoomName(el.room) || "outra sala")} em outro aparelho.<button class="btn sm ghost" data-sl="kick">Desconectar lá</button></div>` : ""}
      <div class="sl-go"><button class="btn" data-sl="join"${off} aria-live="polite">${aqui ? `<i class="sl-spin"></i>Entrando…` : full ? "Sala cheia" : `🎙 ${sl.call ? "Trocar para esta sala" : "Entrar na sala"}`}</button>${aqui || full ? "" : `<button class="btn ghost" data-sl="listen"${off}>🎧 Só ouvir</button>`}</div>
      ${st && st !== "SUBSCRIBED" ? `<p class="sl-note sl-err">${st === "CHANNEL_ERROR" ? "Não foi possível conectar ao servidor de chamadas. Tentando de novo…" : "Conectando ao servidor de chamadas…"}</p>` : ""}
      <p class="muted sl-note">Até ${SL.max} pessoas por sala.</p>`);
    return;
  }
  /* o que cada um está mostrando; "pede" é uma tela que a pessoa ainda não abriu */
  const F = [], pede = [];
  for (const m of ms) {
    const eu = m.uid === user.id;
    if (m.share || (eu && c.vids.s)) { if (!eu && !c.watch[m.uid]) pede.push(m); else F.push({ m, k: "s", id: m.uid + ":s", v: slVideoOf(m.uid, "s") }) }
    if (m.cam && !c.nocam[m.uid]) { const v = slVideoOf(m.uid, "c"); if (v) F.push({ m, k: "c", id: m.uid + ":c", v }) }
  }
  // em destaque: o que a pessoa escolheu; senão a última tela aberta. Só com câmeras, todas dividem o espaço
  if (c.focus && !F.some(f => f.id === c.focus)) c.focus = null;
  const big = F.find(f => f.id === c.focus) || F.filter(f => f.k === "s" && f.m.uid !== user.id).pop() || F.find(f => f.k === "s") || null, inStage = big ? [big] : F, ths = big ? F.filter(f => f !== big) : [];
  box.dataset.v = F.length ? "1" : ""; const stage = $("#sl-stage"), tb = $("#sl-ths");
  const fig = (f, mini) => { const eu = f.m.uid === user.id, nm = eu ? "você" : esc(slName(slP(f.m.uid))), b = (a, i, t) => `<button class="iconbtn" data-sl="${a}" title="${t}" aria-label="${t}">${i}</button>`;
    return `<figure class="sl-share${f.k === "c" ? " cam" : ""}${mini ? " mini" : ""}" data-slv="${f.id}" data-uid="${f.k === "c" ? f.m.uid : ""}">${f.v ? "" : `<div class="sl-wait"><i class="sl-spin"></i>Abrindo a transmissão…</div>`}<figcaption>${f.k === "s" ? "🖥 " + (eu ? "Sua tela" : "Tela de " + nm) : `${f.m.mic === false ? "🔇 " : ""}${nm}`}</figcaption>
      ${mini ? `<button class="sl-fbig" data-sl="focus:${f.id}" aria-label="Pôr em destaque: ${f.k === "s" ? "tela" : "câmera"} de ${nm}"></button>` : `<div class="sl-fa">${eu && f.k === "c" && slMobile() ? b("flip", "🔄", "Trocar câmera (frente/trás)") : ""}${eu && f.k === "s" && !window.enzolaApp ? `<button class="sl-ql" data-sl="qual" title="Trocar a qualidade da transmissão">${slCfg().scr === "texto" ? "Texto nítido" : "Jogo fluido"}</button>` : ""}${!eu && f.k === "c" ? b("user:" + f.m.uid, "⋯", "Opções de " + nm) : ""}${!eu ? b((f.k === "s" ? "nowatch:" : "nocam:") + f.m.uid, ic("x"), f.k === "s" ? "Parar de assistir" : "Esconder esta câmera") : ""}${b("fs", SL_FULL, "Tela cheia")}</div>${inStage.length > 1 ? `<button class="sl-fbig" data-sl="focus:${f.id}" aria-label="Pôr em destaque: ${nm}"></button>` : ""}`}</figure>` };
  const pinta = (el, l, mini, extra = "") => {   // só refaz quando muda: assim o vídeo não pisca
    const h = l.map(f => fig(f, mini)).join("") + extra, key = h + l.map(f => (f.v && f.v.dataset.at) || "").join(); if (el.dataset.h === key && l.every(f => !f.v || el.contains(f.v))) return;
    slHTML(el, h); el.__h = null; el.dataset.h = key; l.forEach(f => { if (f.v) { const x = el.querySelector(`[data-slv="${CSS.escape(f.id)}"]`); x.insertBefore(f.v, x.firstChild) } });
  };
  pinta(tb, ths, true); pinta(stage, inStage, false, pede.map(m => `<div class="sl-see"><span class="av xs">${avatar(slP(m.uid).avatar)}</span><span><b>${esc(slName(slP(m.uid)))}</b> está transmitindo a tela</span><button class="btn sm" data-sl="watch:${m.uid}">▶ Assistir</button></div>`).join(""));
  stage.dataset.n = inStage.length; F.forEach(f => { if (f.v && f.v.paused) slPlay(f.v) });   // vídeo tirado da tela pausa sozinho: volta a tocar
  const cams = new Set(F.filter(f => f.k === "c").map(f => f.m.uid));   // quem aparece em vídeo não precisa de bloco também
  slHTML(tiles, ms.filter(m => !cams.has(m.uid)).map(m => slTile(m, c.pcs[m.uid] || null, true)).join(""));
  slBotRender();
  const mudo = slMuted(c.gid, user.id);
  slHTML($("#sl-snd"), (sl.blocked ? `<button class="btn" data-sl="sound">🔈 O navegador bloqueou o som. Toque aqui para ouvir</button>` : "")
    + (c.micLost ? `<div class="sl-warn">🔇 Seu microfone parou: ninguém está te ouvindo.<button class="btn sm" data-sl="micre">Reconectar</button></div>` : mudo ? `<div class="sl-warn">🔇 Quem modera o grupo silenciou seu microfone.</div>` : ""));
  const off = !slTalking(), B = (a, i, t, cl = "", pr) => `<button class="sl-b${cl}" data-sl="${a}" title="${t}" aria-label="${t}"${pr === undefined ? "" : ` aria-pressed="${pr}"`}>${i}</button>`;
  slHTML($("#sl-ctl"), B("mute", off ? "🔇" : "🎙", c.listen ? "Ligar o microfone" : off ? "Ativar microfone" : "Silenciar microfone", off ? " off" : "", off) + B("deaf", c.deaf ? "🔕" : "🎧", c.deaf ? "Voltar a ouvir" : "Ensurdecer (parar de ouvir)", c.deaf ? " off" : "", c.deaf)
    + B("cam", "📷", c.vids.c ? "Desligar câmera" : "Ligar câmera", c.vids.c ? " on" : "", !!c.vids.c) + B("share", "🖥", c.vids.s ? "Parar transmissão" : "Transmitir tela", (c.vids.s ? " on" : "") + (slCanScreen() ? "" : " na"), !!c.vids.s)
    + B("pop:rx", "😀", "Reagir", sl.pop === "rx" ? " sel" : "", sl.pop === "rx") + B("pop:dj", "🎵", "Música na sala", (sl.pop === "dj" ? " sel" : "") + (c.bot ? " tem" : ""), sl.pop === "dj") + B("leave", SL_HANG, "Sair da chamada", " end"));
  slPop();
}
/* painel que abre acima dos controles: reações, música ou tipo de transmissão */
function slPop() {
  const p = $("#sl-pop"), c = sl.call; if (!p || !c) return; const k = sl.pop || ""; p.hidden = !k; if (p.dataset.k !== k) { p.dataset.k = k; p.__h = null; p.innerHTML = "" } if (!k) return;
  if (k === "rx") slHTML(p, `<div class="sl-rxbar" role="group" aria-label="Reações" data-emo>${SL_RX.map(e => `<button class="sl-rxb" data-sl="rx:${e}" aria-label="Reagir ${e}">${e}</button>`).join("")}</div>`);
  else if (k === "scr") slHTML(p, `<b>O que você vai transmitir?</b><div class="sl-scr"><button data-sl="scr:jogo"><b>Jogo ou vídeo</b><small>Movimento fluido</small></button><button data-sl="scr:texto"><b>Texto ou planilha</b><small>Letras nítidas</small></button></div>`);
  else if (k === "dj") slDjPanel(p);
}
function slTile(m, p, act) {
  const pr = slP(m.uid), c = sl.call, st = p ? p.pc.connectionState : "", eu = m.uid === user.id, vo = slVolOf(m.uid), fim = act && p && (c.rb && c.rb[m.uid] || 0) > SL.tries, sm = act && slMuted(c.gid, m.uid);
  const tx = [(eu ? ehConv() : cvEh(pr)) ? CV_TAG : "", sm ? "🔇 silenciado pela moderação" : m.li ? "🎧 só ouvindo" : m.mic === false ? "🔇 mudo" : "", act && !eu ? vo.m ? "🔕 silenciado por você" : vo.v !== 1 ? "🔉 " + Math.round(vo.v * 100) + "%" : "" : "", m.share ? "🖥 ao vivo" : "", m.cam && act && c.nocam[m.uid] ? `<button class="link" data-sl="nocam:${m.uid}">Mostrar câmera</button>` : m.cam ? "📷 câmera" : "",
    fim ? "" : st === "connecting" || (st === "new" && p) ? "conectando…" : st === "disconnected" ? "reconectando…" : st === "failed" ? `<span class="sl-fail">⚠ sem conexão, tentando de novo</span>` : ""].filter(Boolean).join(" ");
  return `<div class="sl-t${sl.speak[m.uid] ? " speaking" : ""}" data-uid="${m.uid}">${act && !eu ? `<button class="sl-tm" data-sl="user:${m.uid}" aria-label="Opções de ${esc(slName(pr))}" title="Volume, silenciar e amizade">⋯</button>` : ""}<span class="av lg">${avatar(pr.avatar)}</span><b>${esc(slName(pr))}${eu ? " (você)" : ""}</b>
    <small>${tx}</small>${fim ? `<span class="sl-fail">⚠ sem conexão</span><button class="btn sm" data-sl="retry:${m.uid}">Tentar de novo</button>` : ""}</div>`;
}

/* ---------- ajustes por pessoa (só para você) + adicionar amigo pela chamada ---------- */
/* volume de 0 a 200%. A voz usa o id da pessoa; a transmissão dela tem volume próprio (id + "#s") */
function slVolOf(k) { if (!sl.vol) { try { sl.vol = JSON.parse(localStorage.getItem("sl-vol") || "{}") } catch (e) { sl.vol = {} } } const o = sl.vol[k]; return { v: o && typeof o.v === "number" ? Math.min(2, Math.max(0, o.v)) : 1, m: !!(o && o.m) } }
function slVolSet(k, patch) {
  const n = { ...slVolOf(k), ...patch };
  if (n.v === 1 && !n.m) delete sl.vol[k]; else sl.vol[k] = n;
  try { localStorage.setItem("sl-vol", JSON.stringify(sl.vol)) } catch (e) { }
  slVolAll(k.split("#")[0]); if (sl.open) slRenderVoice();
}
/* iPhone: o volume do elemento é só de leitura, então qualquer ajuste passa pelo amplificador */
const slVolFixo = (() => { try { const a = document.createElement("audio"); a.volume = .5; return a.volume !== .5 } catch (e) { return false } })();
function slGainOff(c, key) { const g = c.gn[key]; if (!g) return; try { g.src.disconnect(); g.g.disconnect() } catch (e) { } delete c.gn[key] }
function slVolAll(alvo) {
  const c = sl.call; if (!c) return;
  for (const [key, e] of Object.entries(sl.vel)) {
    if (key.startsWith("me:")) continue; const uid = e.dataset.uid; if (alvo && uid !== alvo) continue;
    const kd = slKind(uid, key.slice(uid.length + 1)), o = slVolOf(kd === "s" ? uid + "#s" : uid), mudo = c.deaf || o.m || (kd === "v" && slMuted(c.gid, uid)), s = e.srcObject;
    if (!mudo && (o.v > 1 || (slVolFixo && o.v !== 1)) && c.ac && c.ac.state === "running" && s && s.getAudioTracks().length) {
      let g = c.gn[key]; if (g && g.s !== s) { slGainOff(c, key); g = null }
      if (!g) try { const src = c.ac.createMediaStreamSource(s), gn = c.ac.createGain(); src.connect(gn); gn.connect(c.ac.destination); g = c.gn[key] = { s, src, g: gn } } catch (er) { }
      if (g) { g.g.gain.value = o.v; e.muted = true; continue }
    }
    slGainOff(c, key); e.volume = Math.min(1, o.v); e.muted = mudo;
  }
}
function slUserMenu(uid) {
  if (!sl.call || uid === user.id) return;
  const old = $("#sl-um"); if (old) old.remove();
  const d = document.createElement("div"); d.id = "sl-um"; d.className = "sl-ask-bg";
  const draw = () => {
    const pr = slP(uid), o = slVolOf(uid), rel = frRel(uid), c = sl.call, m = c && (slRoster(c.gid)[c.room] || []).find(x => x.uid === uid), sm = c && slMuted(c.gid, uid);
    const vol = (k, t) => { const v = Math.round(slVolOf(k).v * 100); return `<label class="sl-um-v"><span>${t} <output>${v}%</output></span><input type="range" min="0" max="200" step="5" value="${v}" data-um="vol" data-k="${k}" aria-label="${t}"></label>` };
    let fb = "";
    if (rel && rel.status === "accepted") fb = `<p class="sl-um-f">✅ Vocês já são amigos</p>`;
    else if (rel && rel.requester === user.id) fb = `<p class="sl-um-f">⏳ Pedido de amizade enviado</p>`;
    else if (rel) fb = `<button class="btn" data-um="accept">Aceitar pedido de amizade</button>`;
    else if (cvEh(slP(uid))) fb = `<p class="muted">Está como convidado</p>`;
    else fb = `<button class="btn" data-um="add">➕ Adicionar amigo</button>`;
    d.innerHTML = `<div class="sl-ask sl-um" role="dialog" aria-modal="true" aria-label="Opções de ${esc(slName(pr))}">
      <div class="sl-um-h"><span class="av lg">${avatar(pr.avatar)}</span><b>${esc(slName(pr))}</b></div>
      ${vol(uid, "Volume da voz (só para você)")}${m && m.share && c.watch[uid] ? vol(uid + "#s", "Volume da transmissão") : ""}
      <button class="btn ghost" data-um="mute" aria-pressed="${o.m}">${o.m ? "🔊 Voltar a ouvir" : "🔕 Silenciar só para mim"}</button>
      ${fb}
      ${sl.lvl >= 1 && sl.lvl > slLvlGuess(sl.call.gid, uid) ? `<div class="sl-um-a"><small>Moderação</small><button class="btn ghost" data-um="${sm ? "aunmute" : "amute"}">${sm ? "🎙 Liberar o microfone" : "🔇 Mutar para todos"}</button><button class="btn danger" data-um="akick">🚫 Tirar da chamada</button></div>` : ""}
      <div class="acts"><button class="btn ghost" data-um="close">Fechar</button></div></div>`;
  };
  draw();
  d.addEventListener("input", e => { if (e.target.dataset.um === "vol") { slVolSet(e.target.dataset.k, { v: +e.target.value / 100 }); e.target.parentElement.querySelector("output").textContent = e.target.value + "%" } });
  d.addEventListener("click", async e => {
    if (e.target === d) { d.remove(); return }
    const b = e.target.closest("[data-um]"); if (!b) return; const a = b.dataset.um;
    if (a === "close") d.remove();
    else if (a === "mute") { slVolSet(uid, { m: !slVolOf(uid).m }); draw() }
    else if (a === "add") { b.disabled = true; await frDo(sb.from("friendships").insert({ addressee: uid }), "Pedido de amizade enviado!"); if (d.isConnected) draw() }
    else if (/^a(mute|unmute|kick)$/.test(a)) { b.disabled = true; const ok = await slAdmSend(uid, a.slice(1)); toast(!ok ? "Não foi possível fazer isso agora." : a === "amute" ? "Microfone silenciado para todos." : a === "aunmute" ? "Microfone liberado." : "Pessoa removida da chamada."); if (ok && a === "akick") d.remove(); else if (d.isConnected) draw() }
    else if (a === "accept") { const rel = frRel(uid); if (rel) { b.disabled = true; await frDo(sb.from("friendships").update({ status: "accepted" }).eq("id", rel.id), "Agora vocês são amigos!"); if (d.isConnected) draw() } }
  });
  document.body.appendChild(d); const f = d.querySelector("input"); if (f) f.focus();
}

/* ---------- ajustes de voz, sons, reações e atalhos (como no Discord) ---------- */
const SL_RX = ["👍", "😂", "❤️", "🔥", "👏", "😮"];
const slCfgDef = { mic: "", spk: "", cam: "", ns: true, ec: true, agc: true, ptt: false, key: "KeyV", sfx: true, wake: true, scr: "jogo" };
function slCfg() { if (!sl.cfg) { let o = {}; try { o = JSON.parse(localStorage.getItem("sl-cfg") || "{}") } catch (e) { } sl.cfg = { ...slCfgDef, ...o } } return sl.cfg }
function slCfgSet(p) { sl.cfg = { ...slCfg(), ...p }; try { localStorage.setItem("sl-cfg", JSON.stringify(sl.cfg)) } catch (e) { } }
function slAudioCons(plain) { const f = slCfg(); return { echoCancellation: f.ec, noiseSuppression: f.ns, autoGainControl: f.agc, ...(f.mic && !plain ? { deviceId: { ideal: f.mic } } : {}) } }
function slSink(el) { const f = slCfg(); if (f.spk && el && el.setSinkId) el.setSinkId(f.spk).catch(() => { }) }
function slSinkAll() { Object.values(sl.vel).forEach(slSink); slSink(sl.botEl); const c = sl.call; if (c && c.ac && c.ac.setSinkId) c.ac.setSinkId(slCfg().spk || "").catch(() => { }) }
function slPttApply() { const c = sl.call; if (!c) return; const on = !c.muted && !c.deaf && !slMuted(c.gid, user.id) && (!slCfg().ptt || !!sl.ptt); c.local.getAudioTracks().forEach(t => t.enabled = on) }
/* troca (ou liga pela primeira vez) o microfone sem sair da call */
async function slSwapMic(quieto) {
  const c = sl.call; if (!c) return false;
  let s; try { s = await slMicGet() } catch (e) { if (!quieto) toast(e && e.name === "NotAllowedError" ? "Libere o microfone no cadeado ao lado do endereço do site." : "Não consegui usar o microfone."); return false }
  if (sl.call !== c) { s.getTracks().forEach(t => t.stop()); return false }
  const nt = s.getAudioTracks()[0], old = c.local.getAudioTracks()[0];
  for (const p of Object.values(c.pcs)) { const sd = old && p.pc.getSenders().find(x => x.track === old); if (sd) sd.replaceTrack(nt).catch(() => { }); else if (p.added) p.pc.addTrack(nt, s) }
  c.local.getTracks().forEach(t => { t.onended = null; t.stop() }); c.local = s; c.micLost = false; c.listen = false; slMicWatch(s); slWatch(user.id, s); slApply(); return true;
}
/* efeitos sonoros simples (sons gerados no próprio navegador) */
const SL_SFX = { join: [[523, 0], [784, .11]], leave: [[784, 0], [523, .11]], in: [[660, 0]], out: [[440, 0]], mute: [[330, 0]], unmute: [[587, 0]], deaf: [[392, 0], [294, .09]], undeaf: [[294, 0], [392, .09]] };
function slSfx(kind, force) {
  try {
    if (!force && !slCfg().sfx) return;
    const c = sl.call; if ((kind === "in" || kind === "out") && c && c.deaf) return;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const x = sl.sfxCtx || (sl.sfxCtx = new A()); if (x.state === "suspended") x.resume().catch(() => { });
    const soft = kind === "in" || kind === "out" ? .05 : .11, t0 = x.currentTime + .01;
    for (const [f, d] of SL_SFX[kind] || []) {
      const o = x.createOscillator(), g = x.createGain(); o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t0 + d); g.gain.exponentialRampToValueAtTime(soft, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .16);
      o.connect(g); g.connect(x.destination); o.start(t0 + d); o.stop(t0 + d + .18);
    }
  } catch (e) { }
}
/* reações: aparecem para todos da sala */
function slRxShow(uid, emoji) {
  let box = $("#sl-rxl"); if (!box) { box = document.createElement("div"); box.id = "sl-rxl"; box.setAttribute("aria-hidden", "true"); document.body.appendChild(box) }
  if (box.children.length > 8) box.firstChild.remove();
  const b = document.createElement("span"); b.className = "sl-rx"; b.style.setProperty("--dx", (Math.random() * 40 - 20).toFixed(0) + "px");
  b.innerHTML = `${emoji}<small>${esc(uid === user.id ? "você" : slName(slP(uid)))}</small>`; box.appendChild(b); setTimeout(() => b.remove(), 2600);
}
function slReact(e) {
  const c = sl.call, ch = c && sl.chans[c.gid]; if (!c || !SL_RX.includes(e) || Date.now() - (sl.rxAt || 0) < 500) return; sl.rxAt = Date.now();
  slRxShow(user.id, e);
  try { ch.send({ type: "broadcast", event: "rx", payload: { from: user.id, room: c.room, e } }) } catch (er) { }
}
function slRxEv(gid, d) { const c = sl.call; if (c && d && d.from !== user.id && c.gid === gid && d.room === c.room && SL_RX.includes(d.e)) slRxShow(d.from, d.e) }
/* atalhos: Alt+Shift+M mutar, Alt+Shift+D ensurdecer, e a tecla de apertar-para-falar */
document.addEventListener("keydown", e => {
  if (!sl.call) return;
  if (e.altKey && e.shiftKey && e.code === "KeyM") { e.preventDefault(); slMute(); return }
  if (e.altKey && e.shiftKey && e.code === "KeyD") { e.preventDefault(); slDeaf(); return }
  const f = slCfg();
  if (f.ptt && e.code === f.key && !e.repeat && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || "")) { sl.ptt = true; slPttApply() }
});
document.addEventListener("keyup", e => { if (sl.ptt && e.code === slCfg().key) { sl.ptt = false; slPttApply() } });
window.addEventListener("blur", () => { if (sl.ptt) { sl.ptt = false; slPttApply() } });
async function slCfgMenu() {
  const old = $("#sl-cfgm"); if (old) { old.remove(); return }
  const d = document.createElement("div"); d.id = "sl-cfgm"; d.className = "sl-ask-bg";
  let devs = []; try { devs = await navigator.mediaDevices.enumerateDevices() } catch (e) { }
  const opt = (kind, cur) => { const l = devs.filter(x => x.kind === kind); return `<option value="">Padrão do aparelho</option>` + l.map((x, i) => `<option value="${esc(x.deviceId)}"${x.deviceId === cur ? " selected" : ""}>${esc(x.label || (kind === "audioinput" ? "Microfone " : kind === "audiooutput" ? "Saída de áudio " : "Câmera ") + (i + 1))}</option>`).join("") };
  const draw = () => {
    const f = slCfg(), sink = "setSinkId" in HTMLMediaElement.prototype, kn = f.key.replace(/^Key/, "").replace(/^Digit/, "");
    d.innerHTML = `<div class="sl-ask sl-cfg" role="dialog" aria-modal="true" aria-label="Configurações de voz"><h3>⚙ Configurações de voz</h3>
      <label>Microfone<select data-cf="mic">${opt("audioinput", f.mic)}</select></label>
      ${sink ? `<label>Saída de áudio<select data-cf="spk">${opt("audiooutput", f.spk)}</select></label>` : ""}
      ${slMobile() ? "" : `<label>Câmera<select data-cf="cam">${opt("videoinput", f.cam)}</select></label>`}
      <label class="sl-cf-c"><input type="checkbox" data-cf="ns"${f.ns ? " checked" : ""}> Supressão de ruído</label>
      <label class="sl-cf-c"><input type="checkbox" data-cf="ec"${f.ec ? " checked" : ""}> Cancelamento de eco</label>
      <label class="sl-cf-c"><input type="checkbox" data-cf="agc"${f.agc ? " checked" : ""}> Controle automático de volume</label>
      <label class="sl-cf-c"><input type="checkbox" data-cf="ptt"${f.ptt ? " checked" : ""}> Apertar para falar</label>
      ${f.ptt ? `<button class="btn ghost" data-cf="key">Tecla: <b>${esc(kn)}</b> (clique para trocar)</button><small class="muted">Funciona com o site em primeiro plano.</small>` : ""}
      ${slMobile() ? `<label class="sl-cf-c"><input type="checkbox" data-cf="wake"${f.wake ? " checked" : ""}> Manter a tela ligada durante a call</label>` : ""}
      <label class="sl-cf-c"><input type="checkbox" data-cf="sfx"${f.sfx ? " checked" : ""}> Sons de entrar, sair e mutar</label>
      <small class="muted">Atalhos na chamada: <b>Alt+Shift+M</b> muta · <b>Alt+Shift+D</b> ensurdece.</small>
      <div class="sl-net" id="sl-net" aria-live="polite"></div>
      <div class="acts"><button class="btn ghost" data-cf="test">Testar som</button><button class="btn ghost" data-cf="net">Testar conexão</button><button class="btn" data-cf="close">Pronto</button></div></div>`;
  };
  draw();
  d.addEventListener("change", e => {
    const k = e.target.dataset.cf; if (!k) return;
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    slCfgSet({ [k]: v });
    const c = sl.call;
    if (k === "mic") { if (c && !c.listen) slSwapMic() }
    else if (k === "wake") slWake();
    else if (k === "spk") slSinkAll();
    else if ((k === "ns" || k === "ec" || k === "agc") && c) { const t = c.local.getAudioTracks()[0]; if (t && t.applyConstraints) t.applyConstraints({ noiseSuppression: slCfg().ns, echoCancellation: slCfg().ec, autoGainControl: slCfg().agc }).catch(() => { }) }
    else if (k === "ptt") { sl.ptt = false; slPttApply(); draw() }
    else if (k === "sfx" && v) slSfx("join", true);
  });
  d.addEventListener("click", e => {
    if (e.target === d) { d.remove(); return }
    const b = e.target.closest("button[data-cf]"); if (!b) return; const k = b.dataset.cf;
    if (k === "close") d.remove();
    else if (k === "test") slSfx("join", true);
    else if (k === "net") slNetTest(d.querySelector("#sl-net"), b);
    else if (k === "key") {
      b.textContent = "Aperte uma tecla…";
      const on = ev => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener("keydown", on, true); if (ev.code !== "Escape") slCfgSet({ key: ev.code }); draw() };
      document.addEventListener("keydown", on, true);
    }
  });
  document.body.appendChild(d);
}

/* ---------- DJ Enzola (música na sala) ----------
   Não existe servidor de áudio: o pedido vai para todos da sala e cada aparelho toca a música sozinho (o volume é só seu).
   A fila (c.q) anda pelo aparelho do "responsável": quem pediu a música que está tocando ou, se a pessoa sair, quem está
   na sala há mais tempo. Ele anuncia a música e a fila na presença, e é de lá que quem entra depois pega o ponto certo.
   Fontes: YouTube (busca pela função "ytbusca" ou link, tocado pelo player oficial), Audius (músicas completas, catálogo
   independente), prévia de 30 s do iTunes, ou link direto de áudio (.mp3, .ogg, .m4a…). Spotify não dá. */
const slBotPref = () => { if (!sl.botP) { try { sl.botP = JSON.parse(localStorage.getItem("sl-bot") || "{}") } catch (e) { sl.botP = {} } } return { v: typeof sl.botP.v === "number" ? sl.botP.v : 0.6, m: !!sl.botP.m } };
function slBotSavePref(p) { sl.botP = p; try { localStorage.setItem("sl-bot", JSON.stringify(p)) } catch (e) { } slBotApplyVol() }
function slBotApplyVol() {
  const c = sl.call, el = sl.botEl, p = slBotPref(), yp = sl.ytp;
  if (yp && yp.setVolume) { try { yp.setVolume(Math.round(Math.min(1, Math.max(0, p.v)) * 100)); if (p.m || (c && c.deaf)) yp.mute(); else yp.unMute() } catch (e) { } }
  if (!el) return; el.volume = Math.min(1, Math.max(0, p.v)); el.muted = p.m || !!(c && c.deaf) }
function slBotOwner() { const c = sl.call; if (!c || !c.bot) return null; const l = (slRoster(c.gid)[c.room] || []).map(m => m.uid); return l.includes(c.bot.by) || !l.length ? c.bot.by : l[0] }
const slBotPos = () => { const b = sl.call && sl.call.bot; if (!b) return 0; if (b.p !== undefined) return b.p; if (b.sk && Date.now() - b.sk.em < 1500) return b.sk.t + (Date.now() - b.sk.em) / 1000; try { const t = b.yt ? sl.ytp && sl.ytp.getCurrentTime && sl.ytp.getCurrentTime() : sl.botEl && sl.botEl.currentTime; if (t > 0) return t } catch (e) { } return Math.max(0, (Date.now() - b.at) / 1000) };
const slBotPub = b => ({ id: b.id, url: b.url, yt: b.yt || undefined, title: b.title, by: b.by, byName: b.byName, at: b.at, p: b.p, rep: b.rep || undefined });
const slBotMine = () => { const c = sl.call; return c && c.bot && slBotOwner() === user.id ? { ...slBotPub(c.bot), q: c.q } : null };
const slBotKey = () => { const b = slBotMine(); return b ? [b.id, b.p, b.at, b.rep, b.title, ...b.q.map(x => x.id)].join("|") : "" };
/* itens da fila que chegam de fora: só os campos esperados, em tamanho limitado */
function slBotLimpa(b) {
  if (!b) return null; const yt = /^[\w-]{11}$/.test(String(b.yt || "")) ? String(b.yt) : "", url = yt ? "https://www.youtube.com/watch?v=" + yt : String(b.url || ""); if (!/^https:\/\//i.test(url) || url.length > 600) return null;
  return { id: String(b.id || "").slice(0, 40), url, yt: yt || undefined, title: String(b.title || "música").slice(0, 120), by: String(b.by || ""), byName: String(b.byName || "alguém").slice(0, 40), at: +b.at || Date.now(), p: typeof b.p === "number" ? b.p : undefined, rep: b.rep === true };
}
const slBotFila = q => (Array.isArray(q) ? q : []).slice(0, 20).map(slBotLimpa).filter(Boolean);
function slBotSync(room) {
  const c = sl.call, o = room.find(m => m.uid !== user.id && m.bot && m.bot.url);
  if (!c.bot) { if (o && c.botEnded !== o.bot.id) { c.q = slBotFila(o.bot.q); slBotStart(o.bot, true) } return }   // entrou depois: pega a música onde ela está
  const ow = slBotOwner(); if (ow === user.id) { if (c.botPub !== slBotKey()) slTrack(); return }
  const m = room.find(x => x.uid === ow); if (!m) return;
  if (m.bot && m.bot.id === c.bot.id) { c.botMiss = 0; if (m.v !== c.botV) { c.botV = m.v; if (m.bot.q) c.q = slBotFila(m.bot.q); slBotRender() } }
  else { c.botMiss = c.botMiss || Date.now(); if (Date.now() - c.botMiss > 8000) { c.botMiss = 0; slBotStop() } }   // o responsável não está mais tocando
}
function slBotStop(keep) {
  const c = sl.call; slYtStop(); if (sl.botEl) { try { sl.botEl.pause(); sl.botEl.removeAttribute("src"); sl.botEl.load(); sl.botEl.remove() } catch (e) { } sl.botEl = null }
  if (c && c.bot) { c.botEnded = c.bot.id; c.bot = null }
  if (!keep && sl.open) slRenderVoice();
}
function slBotStart(b0, late) {
  const c = sl.call, b = c && slBotLimpa(b0); if (!b) return;
  c.q = c.q.filter(x => x.id !== b.id); if (c.bot && c.bot.id === b.id) { slBotRender(); return }
  slBotStop(true);
  const bot = c.bot = { ...b, since: Date.now() }; c.botEnded = null; c.botMiss = 0;
  if (!late) bot.at = Date.now();   // relógios diferentes: para quem recebe na hora, a música começa agora
  if (slBotOwner() === user.id) slTrack(); if (sl.open) slRenderVoice();
  if (bot.yt) { slYtStart(bot, late); return }
  const el = document.createElement("audio"); el.preload = "auto"; el.src = bot.url; sl.botEl = el; slSink(el); slAudioBox().appendChild(el); slBotApplyVol();
  if (late) el.addEventListener("loadedmetadata", () => { const off = bot.p !== undefined ? bot.p : (Date.now() - bot.at) / 1000; if (off > 2 && isFinite(el.duration)) { if (off >= el.duration) { slBotEnded(bot.id); return } try { el.currentTime = off } catch (e) { } } }, { once: true });
  el.addEventListener("ended", () => slBotEnded(bot.id));
  el.addEventListener("error", () => { if (sl.call && sl.call.bot && sl.call.bot.id === bot.id) { if (bot.by === user.id) toast("Não consegui tocar essa música."); slBotEnded(bot.id) } });
  if (bot.p === undefined) slPlay(el);
}
/* YouTube: cada aparelho toca o vídeo pelo player oficial (IFrame API), sincronizado pelo horário do pedido.
   O player fica invisível (só o áudio toca); só aparece o botão "Toque para ouvir" se o navegador bloquear o som automático. */
function slYtBox() {
  let b = document.getElementById("sl-yt");
  if (!b) {
    b = document.createElement("div"); b.id = "sl-yt"; b.className = "sl-yt"; b.hidden = true;
    b.innerHTML = `<div class="sl-yt-h"><b class="sl-yt-t"></b></div><div class="sl-yt-p"></div><button class="sl-yt-go btn" hidden>▶ Toque para ouvir</button>`;
    document.body.appendChild(b);
    b.querySelector(".sl-yt-go").addEventListener("click", () => { try { sl.ytp.unMute(); sl.ytp.playVideo() } catch (e) { } b.querySelector(".sl-yt-go").hidden = true; slBotApplyVol() });
  }
  return b;
}
function slYtApi() {
  return new Promise((res, rej) => {
    if (window.YT && window.YT.Player) return res();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { prev && prev() } catch (e) { } res() };
    if (!document.getElementById("yt-api")) { const s = document.createElement("script"); s.id = "yt-api"; s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => rej(new Error("yt")); document.head.appendChild(s) }
    setTimeout(() => rej(new Error("timeout")), 12000);
  });
}
function slYtStop() {
  if (sl.ytp) { try { sl.ytp.destroy() } catch (e) { } sl.ytp = null }
  const b = document.getElementById("sl-yt"); if (b) { b.hidden = true; const p = b.querySelector(".sl-yt-p"); if (p) p.innerHTML = ""; const g = b.querySelector(".sl-yt-go"); if (g) g.hidden = true }
}
async function slYtStart(bot, late) {
  const box = slYtBox(), mine = bot.by === user.id, alive = () => sl.call && sl.call.bot && sl.call.bot.id === bot.id;
  box.querySelector(".sl-yt-t").textContent = "🎵 " + bot.title; box.hidden = false;
  try { await slYtApi() } catch (e) { if (alive()) { if (mine) toast("Não consegui carregar o player do YouTube."); slBotEnded(bot.id) } return }
  if (!alive()) return;
  const host = box.querySelector(".sl-yt-p"); host.innerHTML = '<div id="sl-yt-pl"></div>';
  const off = bot.p !== undefined ? Math.floor(bot.p) : late ? Math.max(0, Math.floor((Date.now() - bot.at) / 1000)) : 0;
  let failed = false;
  sl.ytp = new YT.Player("sl-yt-pl", {
    width: 200, height: 200, videoId: bot.yt,
    playerVars: { autoplay: bot.p === undefined ? 1 : 0, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, modestbranding: 1, start: off, origin: location.origin },
    events: {
      onReady: e => {
        if (!alive()) return; slBotApplyVol();
        try {
          const d = e.target.getDuration(); if (off > 2 && d > 0 && off >= d) { slBotEnded(bot.id); return }
          const t = (e.target.getVideoData() || {}).title; if (t && t !== bot.title) { bot.title = t.slice(0, 120); box.querySelector(".sl-yt-t").textContent = "🎵 " + bot.title; slBotRender(); if (slBotOwner() === user.id) slTrack() }
          if (bot.p === undefined) e.target.playVideo();
        } catch (er) { }
        setTimeout(() => { if (!alive() || bot.p !== undefined || !sl.ytp || !sl.ytp.getPlayerState) return; const s = sl.ytp.getPlayerState(); if (s !== 1 && s !== 3 && !failed) box.querySelector(".sl-yt-go").hidden = false }, 3500);
      },
      onStateChange: e => { if (!alive()) return; if (e.data === 0) slBotEnded(bot.id); else if (e.data === 1) { box.querySelector(".sl-yt-go").hidden = true; slBotApplyVol() } },
      onError: () => { failed = true; if (!alive()) return; if (mine) toast("Esse vídeo não pode ser tocado aqui (o dono bloqueou). Tente outra versão da música."); slBotEnded(bot.id) },
    },
  });
}
/* acabou neste aparelho. Quem anuncia a próxima é o responsável; se ele não anunciar em alguns segundos, a fila anda mesmo assim */
function slBotEnded(id) {
  const c = sl.call; if (!c || !c.bot || c.bot.id !== id) return; const meu = slBotOwner() === user.id, de = c.bot.rep && { ...slBotPub(c.bot), id: slBotId(), p: undefined, at: Date.now() }; slBotStop();
  if (meu && de && Date.now() - (c.repEm || 0) > 3000) { c.repEm = Date.now(); slBotStart(de); if (c.bot) slBotSend("play", { bot: slBotPub(c.bot), q: c.q }); return }   // repetir: recomeça para todos (com freio, se a música nem tocar)
  if (meu) { slBotNext(); return }
  const espera = () => { if (sl.call !== c || c.bot || c.botEnded !== id || !c.q.length) return; if ((slRoster(c.gid)[c.room] || []).some(m => m.uid !== user.id && m.bot && m.bot.id === id)) setTimeout(espera, 6000); else slBotNext() };
  setTimeout(espera, 6000);
}
function slBotSend(act, x) { const c = sl.call, ch = c && sl.chans[c.gid]; try { ch.send({ type: "broadcast", event: "bot", payload: { from: user.id, room: c.room, t: c.t, act, ...x } }) } catch (e) { } }
const slBotId = () => Math.random().toString(36).slice(2, 10);
/* ordem da fila: vai a lista inteira, e cada aparelho arruma a sua */
function slBotOrd(ids) { const c = sl.call; if (!c || !Array.isArray(ids)) return; const n = x => { const i = ids.indexOf(x.id); return i < 0 ? 99 : i }; c.q = [...c.q].sort((a, b) => n(a) - n(b)) }
function slBotNext() {
  const c = sl.call; if (!c) return; const n = c.q.shift();
  if (!n) { const id = c.bot && c.bot.id; slBotStop(); slBotSend("stop", { id }); slTrack(); return }
  slBotStart({ ...n, p: undefined, at: Date.now() }); if (c.bot) slBotSend("play", { bot: slBotPub(c.bot), q: c.q });
}
function slBotPausa(p, pos) {   // p: true pausa, false continua a partir de pos
  const c = sl.call, b = c && c.bot; if (!b || (b.p !== undefined) === p) return; const t = typeof pos === "number" && pos >= 0 ? pos : slBotPos();
  if (p) { b.p = t; try { b.yt ? sl.ytp && sl.ytp.pauseVideo() : sl.botEl && sl.botEl.pause() } catch (e) { } }
  else { b.p = undefined; b.at = Date.now() - t * 1000; try { if (b.yt) { if (sl.ytp && sl.ytp.seekTo) { sl.ytp.seekTo(t, true); sl.ytp.playVideo() } } else if (sl.botEl) { if (Math.abs(sl.botEl.currentTime - t) > 1) sl.botEl.currentTime = t; slPlay(sl.botEl) } } catch (e) { } }
  if (slBotOwner() === user.id) slTrack(); slBotRender();
}
/* duração da música neste aparelho (0 = ainda não se sabe, ou é ao vivo) */
const slBotDur = () => { const b = sl.call && sl.call.bot; try { const d = b.yt ? sl.ytp.getDuration() : sl.botEl.duration; return isFinite(d) && d > 0 ? d : 0 } catch (e) { return 0 } };
/* vai para um ponto da música; pausada, continua pausada */
function slBotIr(t) {
  const c = sl.call, b = c && c.bot; if (!b || !Number.isFinite(t) || t < 0) return; const d = slBotDur(), pa = b.p !== undefined; if (d) t = Math.min(t, Math.max(0, d - 1));
  b.sk = { t, em: Date.now() }; if (pa) b.p = t; else b.at = Date.now() - t * 1000;
  try { if (b.yt) { sl.ytp.seekTo(t, true); if (pa) sl.ytp.pauseVideo() } else sl.botEl.currentTime = t } catch (e) { }
  if (slBotOwner() === user.id) slTrack(); slBotTempo();
}
const slMin = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
function slBotTempo() {
  const x = $("#sl-djs"); if (!x) return; const d = sl.call && sl.call.bot ? slBotDur() : 0; x.hidden = !d; if (!d || x.dataset.mexe) return;
  const t = Math.min(d, slBotPos()), i = x.querySelector("input"); i.max = Math.floor(d); i.value = Math.floor(t); i.setAttribute("aria-valuetext", `${slMin(t)} de ${slMin(d)}`); x.firstElementChild.textContent = slMin(t); x.lastElementChild.textContent = slMin(d);
}
setInterval(slBotTempo, 1000);
/* faixa "tocando agora" (só aparece com música) e painel com a fila */
function slBotRender() {
  const bx = $("#sl-bot"), c = sl.call; if (!c) return; const b = c.bot, pa = b && b.p !== undefined;
  if (bx) slHTML(bx, b ? `<div class="sl-bot"><span class="sl-bot-i">🎵</span><button class="sl-bot-t" data-sl="pop:dj" title="Abrir a fila"><b data-emo>${esc(b.title)}</b><small>Pedido de ${b.by === user.id ? "você" : esc(b.byName)}${c.q.length ? `, mais ${c.q.length} na fila` : ""}</small></button>
      <button class="iconbtn" data-sl="botpause" title="${pa ? "Continuar para todos" : "Pausar para todos"}" aria-label="${pa ? "Continuar a música" : "Pausar a música"}">${ic(pa ? "play" : "pause")}</button><button class="iconbtn" data-sl="botskip" title="Pular para todos" aria-label="Pular música">${ic("next")}</button></div>` : "");
  const l = $("#sl-djl"); if (l) slHTML(l, !b ? `<p class="muted">Nada tocando. Peça uma música pelo nome ou cole um link do YouTube.</p>` : (c.q.length ? `<ol>${c.q.map((x, i) => `<li><i>${i + 1}</i><span data-emo>${esc(x.title)}</span><small>${x.by === user.id ? "você" : esc(x.byName)}</small>${i ? `<button class="iconbtn" data-sl="botup:${esc(x.id)}" title="Tocar antes" aria-label="Subir na fila: ${esc(x.title)}">${ic("chev")}</button>` : ""}<button class="iconbtn" data-sl="botrm:${esc(x.id)}" aria-label="Tirar da fila: ${esc(x.title)}">${ic("x")}</button></li>`).join("")}</ol>` : `<p class="muted">Fila vazia. A próxima música que alguém pedir entra aqui.</p>`));
  const rp = $("#sl-djr"); if (rp) { const on = !!(b && b.rep); rp.setAttribute("aria-pressed", on); rp.title = on ? "Parar de repetir" : "Repetir esta música para todos"; rp.setAttribute("aria-label", rp.title) }
  slBotTempo(); const r = $("#sl-djv"); if (r) r.hidden = !b; const pf = slBotPref(), m = $("#sl-djm"); if (m) { m.innerHTML = pf.m ? "🔇" : "🔊"; m.setAttribute("aria-pressed", pf.m); m.title = pf.m ? "Voltar a ouvir a música" : "Silenciar a música só para você"; m.setAttribute("aria-label", m.title) }
}
function slDjPanel(p) {
  if (!$("#sl-djf")) p.innerHTML = `<form id="sl-djf" class="sl-fr"><input type="text" id="sl-djq" maxlength="200" autocomplete="off" placeholder="Nome da música ou link do YouTube" aria-label="Pedir música"><button class="btn">Pedir</button></form><div id="sl-djs" class="sl-djv sl-djs" hidden><span></span><input type="range" min="0" step="1" data-bot="ir" aria-label="Ponto da música (muda para todos)"><span></span></div><div id="sl-djl" class="sl-djl"></div>
    <div id="sl-djv" class="sl-djv"><button class="iconbtn" id="sl-djm" data-sl="botmute"></button><input type="range" min="0" max="100" step="5" value="${Math.round(slBotPref().v * 100)}" data-bot="vol" aria-label="Volume da música (só para você)"><button class="iconbtn" id="sl-djr" data-sl="botrep">${ic("refresh")}</button><button class="btn ghost sm" data-sl="botstop">Parar a música</button></div>`;
  slBotRender();
}
document.addEventListener("submit", async e => {
  if (e.target.id !== "sl-djf") return; e.preventDefault(); const i = $("#sl-djq"), b = e.target.querySelector(".btn"), q = i.value.trim(); if (!q || b.disabled) return;
  b.disabled = true; b.textContent = "Buscando…"; const ok = await slBotCmd("play", q); if (b.isConnected) { b.disabled = false; b.textContent = "Pedir"; if (ok) i.value = "" }
});
function slYtId(u) {
  try {
    const x = new URL(u), h = x.hostname.replace(/^(www|m|music)\./, ""); let id = "";
    if (h === "youtu.be") id = x.pathname.slice(1).split("/")[0];
    else if (h === "youtube.com" || h === "youtube-nocookie.com") id = x.searchParams.get("v") || ((x.pathname.match(/^\/(?:shorts|embed|live|v)\/([\w-]{11})/) || [])[1] || "");
    return /^[\w-]{11}$/.test(id) ? id : "";
  } catch (e) { return "" }
}
async function slBotFetch(url) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 7000);
  try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error("http"); return await r.json() } finally { clearTimeout(t) }
}
async function slBotResolve(q) {
  if (/^https?:\/\//i.test(q)) {
    const yid = slYtId(q); if (yid) return { yt: yid, title: "vídeo do YouTube" };
    if (/(spotify\.com|soundcloud\.com|deezer\.com|music\.apple\.com)/i.test(q)) return { err: "Links do Spotify e de outros apps não dá para tocar aqui. Digite o nome da música (ou cole um link do YouTube)." };
    if (!/^https:\/\//i.test(q)) return { err: "Use um link https." };
    let n = ""; try { n = decodeURIComponent(new URL(q).pathname.split("/").pop() || "") } catch (e) { }
    return { url: q, title: (n || "áudio").slice(0, 80) };
  }
  try {   // 1º YouTube (precisa da chave no servidor), depois Audius e iTunes
    const r = await api("ytbusca", { q });
    const l = ((r && r.items) || []).map(v => ({ yt: v.id, nome: v.title, de: v.channel || "", title: `${v.title}${v.channel ? " — " + v.channel : ""}`.slice(0, 120) })); if (l.length) return slBotCerta(q, l);
  } catch (e) { }
  try {
    const j = await slBotFetch("https://api.audius.co/v1/tracks/search?app_name=JogosEnzola&limit=8&query=" + encodeURIComponent(q));
    const l = ((j && j.data) || []).filter(x => x && x.id && x.is_streamable !== false && !x.stream_conditions && !x.is_unlisted).slice(0, 5).map(t => { const de = (t.user && t.user.name) || ""; return { url: "https://api.audius.co/v1/tracks/" + encodeURIComponent(t.id) + "/stream?app_name=JogosEnzola", nome: t.title, de, title: `${t.title}${de ? " — " + de : ""}` } });
    if (l.length) return slBotCerta(q, l);
  } catch (e) { }
  try {
    const j = await slBotFetch("https://itunes.apple.com/search?media=music&entity=song&limit=5&country=BR&term=" + encodeURIComponent(q));
    const l = ((j && j.results) || []).filter(t => t.previewUrl).map(t => ({ url: t.previewUrl.replace(/^http:/, "https:"), nome: t.trackName, de: `${t.artistName} (prévia de 30 s)`, title: `${t.trackName} — ${t.artistName} (prévia de 30 s)` }));
    if (l.length) return slBotCerta(q, l);
  } catch (e) { }
  return null;
}
/* o pedido deixa claro qual é a música? Precisa bater por inteiro com o primeiro resultado e dizer mais que o nome dela
   (o artista, por exemplo). "Evidências" sozinho tem várias versões: aí a pessoa escolhe. */
const slPal = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter(x => x && !/^(a|o|e|as|os|de|da|do|das|dos|the|of|and|feat|ft|musica|audio|video|oficial|official)$/.test(x));
function slBotCerta(q, l) {
  if (l.length < 2) return l[0]; const p = slPal(q), n = slPal(l[0].nome), d = slPal(l[0].de), junto = d.join("");
  const tudo = p.length && p.every(x => n.includes(x) || d.includes(x) || junto.includes(x)), corte = l[0].nome.split(/\s[-–|]\s/), art = corte.length > 1 ? slPal(corte[0]) : [];
  const diz = p.some(x => art.includes(x)) && p.some(x => !art.includes(x)) || p.some(x => !n.includes(x) && (d.includes(x) || junto.includes(x)));
  return tudo && diz ? l[0] : { ops: l.slice(0, 5) };
}
function slBotEscolhe(q, l) {
  return new Promise(ok => {
    const old = $("#sl-ask"); if (old) old.remove(); const d = document.createElement("div"), antes = document.activeElement; d.id = "sl-ask"; d.className = "sl-ask-bg";
    d.innerHTML = `<div class="sl-ask" role="dialog" aria-modal="true" aria-label="Escolher a música"><b>Qual destas músicas?</b><p>Encontrei mais de uma para “${esc(q)}”.</p><div class="sl-ops">${l.map((x, i) => `<button data-op="${i}">${x.yt ? `<img src="https://i.ytimg.com/vi/${esc(x.yt)}/default.jpg" alt="" loading="lazy">` : ic("music")}<span><b data-emo>${esc(x.nome)}</b><small data-emo>${esc(x.de)}</small></span></button>`).join("")}</div><div class="acts"><button class="btn ghost" data-op="">Nenhuma destas</button></div></div>`;
    const fim = x => { document.removeEventListener("keydown", tc, true); obs.disconnect(); d.remove(); if (antes && antes.isConnected) antes.focus({ preventScroll: true }); ok(x) }, tc = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fim(null) } };
    const obs = new MutationObserver(() => { if (!d.isConnected) { document.removeEventListener("keydown", tc, true); obs.disconnect(); ok(null) } });   // outra janela tomou o lugar
    d.addEventListener("click", e => { const b = e.target.closest("[data-op]"); if (b) fim(b.dataset.op === "" ? null : l[+b.dataset.op]); else if (e.target === d) fim(null) });
    document.addEventListener("keydown", tc, true); document.body.appendChild(d); obs.observe(document.body, { childList: true }); d.querySelector("[data-op]").focus();
  });
}
async function slBotCmd(kind, arg) {
  const c = sl.call;
  if (!c || c.gid !== sl.gid) { toast("Entre numa sala de voz deste grupo para pedir música."); return false }
  if (kind !== "play" && !c.bot) { toast("Nenhuma música tocando."); return false }
  if (kind === "stop") { const id = c.bot.id; c.q = []; slBotStop(); slTrack(); slBotSend("stop", { id }); toast("Música encerrada."); return true }
  if (kind === "skip") { slBotNext(); return true }
  if (kind === "pause") { const p = c.bot.p === undefined; slBotPausa(p); slBotSend(p ? "pause" : "resume", { id: c.bot.id, pos: slBotPos() }); return true }
  if (!arg) { toast("Digite o nome da música ou um link."); return false }
  if (c.q.length >= 20) { toast("A fila está cheia (20 músicas)."); return false }
  let r = await slBotResolve(arg);
  if (sl.call !== c) return false;
  if (r && r.ops) { r = await slBotEscolhe(arg, r.ops); if (!r || sl.call !== c) return false; if (c.q.length >= 20) { toast("A fila está cheia (20 músicas)."); return false } }
  if (!r) { toast("Não achei essa música. Tente outro nome ou um link direto de áudio."); return false }
  if (r.err) { toast(r.err); return false }
  const bot = { id: slBotId(), url: r.yt ? "https://www.youtube.com/watch?v=" + r.yt : r.url, yt: r.yt || undefined, title: String(r.title).slice(0, 120), by: user.id, byName: nick(), at: Date.now() };
  if (c.bot) { c.q.push(bot); slBotSend("add", { item: bot }); if (slBotOwner() === user.id) slTrack(); slBotRender(); toast("Entrou na fila: " + bot.title.slice(0, 60)); return true }
  slBotStart(bot); if (!c.bot) { toast("Não consegui tocar essa música."); return false } slBotSend("play", { bot: slBotPub(c.bot), q: c.q }); toast("Tocando: " + bot.title.slice(0, 60)); return true;
}
function slBotEv(gid, d) {
  const c = sl.call; if (!c || !d || d.from === user.id || c.gid !== gid || d.room !== c.room) return; const b = c.bot;
  if (d.act === "play" && d.bot) { if (d.q) c.q = slBotFila(d.q); slBotStart({ ...d.bot, by: d.bot.by || d.from }, false) }
  else if (d.act === "stop") { if (b && d.id && d.id !== b.id) return; c.q = []; if (b) slBotStop(); else slBotRender() }
  else if (d.act === "add") { const x = slBotLimpa(d.item); if (x && c.q.length < 20 && !c.q.some(y => y.id === x.id) && !(b && b.id === x.id)) c.q.push(x) }
  else if (d.act === "rm") c.q = c.q.filter(x => x.id !== d.id);
  else if ((d.act === "pause" || d.act === "resume") && b && b.id === d.id) slBotPausa(d.act === "pause", d.pos);
  else if (d.act === "ord") slBotOrd(d.ids);
  else if (d.act === "rep" && b && b.id === d.id) b.rep = d.on === true;
  else if (d.act === "seek" && b && b.id === d.id) slBotIr(d.pos);
  if (c.bot && slBotOwner() === user.id && c.botPub !== slBotKey()) slTrack(); slBotRender();
}

/* ---------- controles ---------- */
function slMute() {
  const c = sl.call; if (!c) return;
  if (c.listen || c.micLost) { slSwapMic(); return }   // estava só ouvindo (ou o microfone caiu): liga agora
  if (slMuted(c.gid, user.id) && !c.deaf) { toast("Quem modera o grupo silenciou seu microfone."); return }
  // surdo + tocar no microfone = voltar a ouvir E falar (como no Discord)
  const wasDeaf = c.deaf;
  if (c.deaf) { c.deaf = false; c.muted = false } else c.muted = !c.muted;
  slSfx(wasDeaf ? "undeaf" : c.muted ? "mute" : "unmute");
  slApply()
}
function slDeaf() { const c = sl.call; if (!c) return; c.deaf = !c.deaf; slSfx(c.deaf ? "deaf" : "undeaf"); slApply() }
function slApply() {
  const c = sl.call;
  slPttApply();
  slVolAll();
  slBotApplyVol(); slPill(); slTrack(); slSync(c.gid); slSave(); if (sl.open) { slRenderVoice(); slRenderBar() }
}
/* transmitir: tela (s) e câmera (c) são independentes e podem ficar ligadas juntas */
function slShare() {
  const c = sl.call; if (!c) return;
  if (c.vids.s) return slVidStop("s");
  if (!slCanScreen()) { slAsk("📱 Tela do celular", "Os navegadores de celular (Android e iPhone) não deixam sites transmitirem a tela. No computador funciona normalmente.<br><br>Pelo celular você pode transmitir a <b>câmera</b> (frontal ou traseira).", "Ligar câmera", () => { if (!sl.call || !sl.call.vids.c) slCam() }); return }
  if (window.enzolaApp) return slShareGo();
  sl.pop = sl.pop === "scr" ? null : "scr"; slRenderVoice();
}
const slHint = t => { try { t.contentHint = slCfg().scr === "texto" ? "detail" : "motion" } catch (e) { } };
async function slShareGo(tipo) {
  if (tipo) slCfgSet({ scr: tipo }); sl.pop = null; slRenderVoice(); const jogo = slCfg().scr !== "texto";
  let s; try { s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: jogo ? 60 : 30 } }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, restrictOwnAudio: true } }) } catch (e) { if (e && e.name !== "NotAllowedError" && e.name !== "AbortError") toast("Não consegui iniciar a transmissão de tela."); return }
  const v = s.getVideoTracks()[0]; if (v) slHint(v);
  slVidStart(s, "s");
}
function slQual() { const c = sl.call; if (!c || !c.vids.s) return; slCfgSet({ scr: slCfg().scr === "texto" ? "jogo" : "texto" }); const t = c.vids.s.getVideoTracks()[0]; if (t) { slHint(t); t.applyConstraints({ frameRate: { ideal: slCfg().scr === "texto" ? 30 : 60 } }).catch(() => { }) } slRates(); slRenderVoice() }
async function slCam() {
  const c = sl.call; if (!c || c.camPed) return;
  if (c.vids.c) return slVidStop("c");
  let s; c.camPed = true; try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: c.facing, width: { ideal: 1280 }, height: { ideal: 720 }, ...(slCfg().cam && !slMobile() ? { deviceId: { ideal: slCfg().cam } } : {}) }, audio: false }) }
  catch (e) { toast(e && e.name === "NotAllowedError" ? "Permita o uso da câmera no navegador." : "Não encontrei uma câmera."); return } finally { c.camPed = false }
  slVidStart(s, "c");
}
function slVidStart(s, k) {
  const c = sl.call; if (!c) { s.getTracks().forEach(t => t.stop()); return }
  if (c.vids[k]) slVidStop(k, true);
  c.vids[k] = s; if (k === "s") for (const w of Object.values(c.want)) w.s = false;   // transmissão nova: cada um escolhe de novo se quer assistir
  const v = s.getVideoTracks()[0]; if (v) v.onended = () => { if (sl.call && sl.call.vids[k] === s) slVidStop(k) };
  slVidSyncAll(); slTrack(); slSync(c.gid);
}
function slVidStop(k, quiet) {
  const c = sl.call, s = c && c.vids[k]; if (!s) return; delete c.vids[k]; slVidSyncAll();
  s.getTracks().forEach(t => t.stop()); const e = sl.vel["me:" + k]; if (e) { e.srcObject = null; e.remove(); delete sl.vel["me:" + k] }
  if (quiet) return;
  slTrack(); slSync(c.gid);
}
async function slFlip() {
  const c = sl.call, old = c && c.vids.c; if (!old) return;
  c.facing = c.facing === "user" ? "environment" : "user";
  let s; try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: c.facing }, audio: false }) } catch (e) { toast("Não consegui trocar de câmera."); c.facing = c.facing === "user" ? "environment" : "user"; return }
  if (sl.call !== c || c.vids.c !== old) { s.getTracks().forEach(t => t.stop()); return }
  const nt = s.getVideoTracks()[0], ot = old.getVideoTracks()[0];
  for (const p of Object.values(c.pcs)) p.pc.getSenders().forEach(sn => { if (sn.track && sn.track === ot) sn.replaceTrack(nt).catch(() => { }) });
  old.getVideoTracks().forEach(t => { old.removeTrack(t); t.stop() }); old.addTrack(nt);
  nt.onended = () => { if (sl.call && sl.call.vids.c === old) slVidStop("c") };
  if (sl.vel["me:c"]) { sl.vel["me:c"].remove(); delete sl.vel["me:c"] }
  slRenderVoice();
}
/* janelinha simples de aviso com uma ação */
function slAsk(title, html, label, fn) {
  const old = $("#sl-ask"); if (old) old.remove();
  const d = document.createElement("div"); d.id = "sl-ask"; d.className = "sl-ask-bg";
  d.innerHTML = `<div class="sl-ask" role="dialog" aria-modal="true" aria-label="${esc(title)}"><b>${title}</b><p>${html}</p><div class="acts"><button class="btn ghost" data-ask="0">Fechar</button><button class="btn" data-ask="1">${label}</button></div></div>`;
  d.addEventListener("click", e => { const b = e.target.closest("[data-ask]"); if (b || e.target === d) { d.remove(); if (b && b.dataset.ask === "1") fn() } });
  document.body.appendChild(d); const f = d.querySelector('[data-ask="1"]'); if (f) f.focus();
}

/* ---------- eventos ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-sl]"); if (!b || !$("#salas") || $("#salas").hidden) return;
  const [a, v] = b.dataset.sl.split(":");
  if (a === "home") { sl.home = true; slRender(); slPill(); loadFriends(); return }
  if (a === "gorder") { sl.ordering = !sl.ordering; slRender(); if (!sl.ordering) toast("Ordem dos grupos salva."); return }
  if (a === "gmove") { const [gid, d] = v.split("|"); grpMove(gid, +d); return }
  if (sl.ordering && a === "srv") return;   // organizando: tocar no grupo não abre
  if (a === "srv") { sl.home = false; slPill(); sl.pane = "list"; sl.pop = null; if (v === sl.gid) { slRender(); return } slGoGroup(v); slLastSave(); sl.elsewhere = null; slEnter(v); slSync(v); slRender() }
  else if (a === "ir") { const [gid, room] = v.split("|"); slIr(gid, room) }
  else if (a === "ch") { sl.ch = v; sl.wantCh = null; sl.pane = "main"; sl.pop = null; sl.msgOn = sl.rxOn = sl.delOn = null; slLastSave(); const el = $("#salas .sl"); if (el) el.dataset.pane = "main"; slRenderList(); slRenderMain() }
  else if (a === "back") { sl.pane = "list"; const el = $("#salas .sl"); if (el) el.dataset.pane = "list" }
  else if (a === "newgroup") openNewGroup();
  else if (a === "manage") openGroup(sl.gid);
  else if (a === "join") slJoin(sl.ch);
  else if (a === "listen") slJoin(sl.ch, null, { listen: true });
  else if (a === "micre") slSwapMic();
  else if (a === "retry") slRetry(v);
  else if (a === "pop") { sl.pop = sl.pop === v ? null : v; slRenderVoice(); const f = sl.pop && document.querySelector(sl.pop === "dj" ? "#sl-djq" : "#sl-pop button"); if (f && !slMobile()) f.focus({ preventScroll: true }) }
  else if (a === "scr") slShareGo(v);
  else if (a === "qual") slQual();
  else if (a === "focus") { if (sl.call) { sl.call.focus = b.dataset.sl.slice(6); slRenderVoice() } }
  else if (a === "leave") slLeave();
  else if (a === "mute") slMute();
  else if (a === "deaf") slDeaf();
  else if (a === "share") slShare();
  else if (a === "cam") slCam();
  else if (a === "flip") slFlip();
  else if (a === "sound") slUnblock();
  else if (a === "user") slUserMenu(v);
  else if (a === "cfg") slCfgMenu();
  else if (a === "chadd") slChanMenu(v);
  else if (a === "chedit") slChanMenu(null, v);
  else if (a === "rx") slReact(v);
  else if (a === "botmute") { const pf = slBotPref(); slBotSavePref({ ...pf, m: !pf.m }); slBotRender() }
  else if (a === "botstop") slBotCmd("stop");
  else if (a === "botskip") slBotCmd("skip");
  else if (a === "botup") { const c = sl.call, i = c ? c.q.findIndex(x => x.id === v) : -1; if (i > 0) { const q = [...c.q]; [q[i - 1], q[i]] = [q[i], q[i - 1]]; c.q = q; slBotSend("ord", { ids: q.map(x => x.id) }); if (slBotOwner() === user.id) slTrack(); slBotRender() } }
  else if (a === "botrep") { const b = sl.call && sl.call.bot; if (b) { b.rep = !b.rep; slBotSend("rep", { id: b.id, on: b.rep }); if (slBotOwner() === user.id) slTrack(); slBotRender(); toast(b.rep ? "Esta música vai repetir até alguém desligar." : "Não repete mais.") } }
  else if (a === "botpause") slBotCmd("pause");
  else if (a === "botrm") { const c = sl.call; if (c) { c.q = c.q.filter(x => x.id !== v); slBotSend("rm", { id: v }); if (slBotOwner() === user.id) slTrack(); slBotRender() } }
  else if (a === "nowatch" || a === "watch" || a === "nocam") { const c = sl.call; if (c) { if (a === "nocam") { if (c.nocam[v]) delete c.nocam[v]; else c.nocam[v] = true } else if (a === "watch") { c.watch[v] = true; c.focus = v + ":s" } else delete c.watch[v]; slWant(v); slRenderVoice() } }
  else if (a === "kick") { const el = sl.elsewhere; if (el && sl.chans[el.gid]) { slHere(el.gid, el.dev); sl.hide[user.id + ":" + el.t] = true; sl.elsewhere = null; slSync(el.gid); toast("Pedido enviado para o outro aparelho.") } }
  else if (a === "fs") { const f = b.closest("figure"), vd = f && f.querySelector("video"); if (vd) { const go = vd.requestFullscreen || vd.webkitRequestFullscreen || vd.webkitEnterFullscreen; if (go) { const r = go.call(vd); if (r && r.catch) r.catch(() => { }) } } }
});
/* arrastando a barra só muda o tempo escrito; ao soltar, a música vai para lá em todos os aparelhos */
document.addEventListener("input", e => { if (e.target.dataset && e.target.dataset.bot === "ir") { const x = e.target.parentElement; x.dataset.mexe = 1; x.firstElementChild.textContent = slMin(+e.target.value) } });
document.addEventListener("change", e => { if (e.target.dataset && e.target.dataset.bot === "ir") { delete e.target.parentElement.dataset.mexe; const c = sl.call; if (!c || !c.bot) return; const t = +e.target.value; slBotIr(t); slBotSend("seek", { id: c.bot.id, pos: t }) } });
document.addEventListener("input", e => { if (e.target.dataset && e.target.dataset.bot === "vol") slBotSavePref({ ...slBotPref(), v: +e.target.value / 100 }) });
/* Esc fecha a janela de cima (ajustes, pessoa, canal, aviso) ou o painel aberto acima dos controles */
document.addEventListener("keydown", e => {
  if (e.key !== "Escape" || e.defaultPrevented) return; const w = [...document.querySelectorAll(".sl-ask-bg")].pop();
  if (w) { w.remove(); e.preventDefault() } else if (sl.pop && $("#sl-pop")) { sl.pop = null; slRenderVoice() }
});
// fechar a aba / sair do app: avisa os outros na hora (pagehide funciona também no iPhone)
window.addEventListener("pagehide", e => { if (!e.persisted && sl.call) slLeave(true, true) });
/* ao mudar a lista de grupos (criar/sair/excluir) a aba atualiza */
function slGroupsChanged() {
  if (sl.call && !fr.groups.find(g => g.id === sl.call.gid)) slLeave(true);
  Object.keys(sl.chans).forEach(id => { if (!fr.groups.find(g => g.id === id)) slDrop(id) }); if (sl.open) slRevive();
  if (sl.open) { if (!fr.groups.length) sl.home = true; if (!fr.groups.find(g => g.id === sl.gid)) { const g = grpSorted()[0]; if (g) { slGoGroup(g.id); slEnter(g.id) } else sl.gid = null } slRender() }
}
function slReset() {
  if (sl.call) slLeave(true);
  for (const g of Object.keys(sl.chans)) { try { sb.removeChannel(sl.chans[g]) } catch (e) { } }
  for (const x of [sl.tch && sl.tch.c, sl.gunCh]) if (x) { try { sb.removeChannel(x) } catch (e) { } }
  const p = $("#sl-pill"); if (p) p.remove();
  sl = slNew(); document.documentElement.classList.remove("on-salas");
}

/* ---------- teste de conexão (Ajustes de voz) ----------
   Mostra, em linguagem simples, se o microfone funciona, se o servidor do site responde e por quais caminhos
   a chamada consegue passar: rede local, internet (STUN) e servidor de apoio (TURN, o que salva 4G e redes com firewall). */
async function slNetTest(box, btn) {
  if (!box) return; btn.disabled = true;
  const row = (ok, t, d) => `<div class="sl-nt ${ok === null ? "wait" : ok ? "ok" : "bad"}"><i>${ok === null ? "…" : ok ? "✓" : "!"}</i><div><b>${t}</b>${d ? `<small>${d}</small>` : ""}</div></div>`;
  const out = { mic: null, srv: null, net: null, turn: null }, txt = {};
  const paint = () => { box.innerHTML = row(out.mic, "Microfone", txt.mic) + row(out.srv, "Servidor do site", txt.srv) + row(out.net, "Internet (conexão direta)", txt.net) + row(out.turn, "Servidor de apoio (TURN)", txt.turn) };
  paint();
  // microfone: abre e mede o volume por 1,5 s
  try {
    const s = sl.call ? sl.call.local : await navigator.mediaDevices.getUserMedia({ audio: slAudioCons() });
    const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); ac.createMediaStreamSource(s).connect(an);
    const buf = new Uint8Array(an.fftSize); let peak = 0; const t0 = Date.now();
    while (Date.now() - t0 < 1500) { an.getByteTimeDomainData(buf); for (const v of buf) peak = Math.max(peak, Math.abs(v - 128)); await new Promise(r => setTimeout(r, 60)) }
    ac.close(); if (!sl.call) s.getTracks().forEach(t => t.stop());
    out.mic = true; txt.mic = peak > 6 ? "Funcionando — captamos sua voz." : "Ligado. Fale algo durante o teste para conferir o volume.";
  } catch (e) { out.mic = false; txt.mic = e && e.name === "NotAllowedError" ? "O navegador bloqueou o microfone. Libere no cadeado ao lado do endereço do site." : "Não encontrei um microfone." }
  paint();
  const ch = sl.gid && sl.chans[sl.gid]; out.srv = !!(ch && ch.state === "joined"); txt.srv = out.srv ? "Conectado." : "Sem conexão com o servidor agora. Confira a internet e tente de novo."; paint();
  await slLoadTurn();
  let host = 0, srflx = 0, relay = 0;
  try {
    const pc = new RTCPeerConnection(SL.ice()); pc.createDataChannel("t");
    pc.onicecandidate = e => { const c = e.candidate && e.candidate.candidate; if (!c) return; if (/ typ relay/.test(c)) relay++; else if (/ typ srflx/.test(c)) srflx++; else if (/ typ host/.test(c)) host++ };
    await pc.setLocalDescription(await pc.createOffer());
    await new Promise(r => { const t = setTimeout(r, 6000); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); r() } } });
    pc.close();
  } catch (e) { }
  out.net = srflx > 0; txt.net = out.net ? "Sua rede permite chamadas diretas." : host ? "Sua rede bloqueia o caminho direto; a chamada depende do servidor de apoio." : "Não consegui testar a rede.";
  out.turn = relay > 0;
  txt.turn = relay > 0 ? "Disponível — funciona até em 4G e redes com firewall." : SL.noTurn ? "Não configurado no site. Quem estiver em 4G ou atrás de firewall pode não conectar. (Administrador: configure CF_TURN_KEY_ID e CF_TURN_API_TOKEN na função enzola.)" : "Não respondeu agora. Se a chamada não conectar, tente pelo Wi-Fi.";
  paint(); btn.disabled = false;
}

/* ---------- ordem dos grupos (salva na conta: vale no celular e no PC) ---------- */
function grpOrder() { const s = (profile && profile.settings && profile.settings.gorder) || lsGet("gorder:" + (user ? user.id : "x")); return Array.isArray(s) ? s : [] }
function grpSorted() {
  const o = grpOrder(), pos = id => { const i = o.indexOf(id); return i < 0 ? 1e6 : i };
  return fr.groups.map((g, i) => [g, i]).sort((a, b) => pos(a[0].id) - pos(b[0].id) || a[1] - b[1]).map(x => x[0]);
}
let grpSaveT = null;
function grpSetOrder(ids) {
  lsSet("gorder:" + (user ? user.id : "x"), ids);
  if (profile) { profile.settings = { ...(profile.settings || {}), gorder: ids }; clearTimeout(grpSaveT); grpSaveT = setTimeout(() => { try { if (typeof saveProfile === "function" && sb) saveProfile({ settings: profile.settings }) } catch (e) { } }, 800) }
}
function grpMove(id, d) {
  const ids = grpSorted().map(g => g.id), i = ids.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]]; grpSetOrder(ids); slRender();
  const f = document.querySelector(`.sl-ordw[data-gid="${id}"] [data-sl="gmove:${id}|${d}"]`); if (f) f.focus();
}
/* arrastar com o dedo ou o mouse enquanto organiza; segurar um grupo por meio segundo também começa a organizar */
(function () {
  let drag = null, press = null, px = 0, py = 0;
  document.addEventListener("pointerdown", e => {
    const w = e.target.closest && e.target.closest(".sl-rail .sl-ordw"); 
    if (!w) {
      const b = e.target.closest && e.target.closest(".sl-rail .sl-srv[data-sl^='srv:']");
      if (b && !sl.ordering && fr.groups.length > 1) { clearTimeout(press); px = e.clientX; py = e.clientY; press = setTimeout(() => { press = "fired"; sl.ordering = true; slRender(); if (navigator.vibrate) try { navigator.vibrate(20) } catch (er) { } toast("Arraste os grupos ou use ▲ ▼. Toque em ✓ quando terminar.") }, 550) }
      return;
    }
    if (e.target.closest(".sl-oa")) return;
    drag = { w, id: w.dataset.gid, y: e.clientY, moved: false, rail: w.parentElement };
    w.classList.add("dragging"); try { w.setPointerCapture(e.pointerId) } catch (er) { }
  });
  document.addEventListener("pointermove", e => {
    if (press && press !== "fired" && typeof press === "number" && (Math.abs(e.clientX - px) > 8 || Math.abs(e.clientY - py) > 8)) { clearTimeout(press); press = null }
    if (!drag) return; e.preventDefault();
    const items = [...drag.rail.querySelectorAll(".sl-ordw")].filter(x => x !== drag.w);
    const after = items.find(x => { const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2 });
    if (after) { if (after.previousElementSibling !== drag.w) drag.rail.insertBefore(drag.w, after) } else { const last = items[items.length - 1]; if (last && last.nextElementSibling !== drag.w) last.after(drag.w) }
    drag.moved = true;
  }, { passive: false });
  const end = () => {
    if (typeof press === "number") clearTimeout(press); press = null;
    if (!drag) return; const d = drag; drag = null; d.w.classList.remove("dragging");
    if (d.moved) { grpSetOrder([...d.rail.querySelectorAll(".sl-ordw")].map(x => x.dataset.gid)); slRender() }
  };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  // depois de segurar para organizar, o clique que vem em seguida não deve abrir o grupo
  document.addEventListener("click", e => { if (press === "fired" && e.target.closest && e.target.closest(".sl-rail")) { e.stopPropagation(); e.preventDefault(); press = null } }, true);
})();
