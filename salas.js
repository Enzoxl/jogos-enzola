/* Jogos Enzola — aba "Salas" (estilo Discord): cada grupo vira um servidor com canal de texto e salas de voz.
   Voz, câmera e transmissão de tela usam WebRTC direto entre os participantes (malha, até SL.max pessoas por sala).
   A sinalização passa por canais privados do Supabase Realtime ("call:<id do grupo>"), liberados só para membros do grupo
   (políticas em realtime.messages, ver migracao.sql).
   Conexão em redes difíceis (4G, firewalls): o site pede um servidor TURN à função "enzola" (ação "turn") ou usa
   CFG.ICE_SERVERS do config.js: [{urls:"turn:...", username:"...", credential:"..."}].
   Celular: os navegadores de Android e iPhone não permitem transmitir a tela; lá o botão oferece a câmera. */
const SL = {
  max: 10,   // por sala: em malha cada um manda áudio/vídeo para todos os outros; acima disso o celular não aguenta
  rooms: [{ id: "v1", name: "Sala 1" }, { id: "v2", name: "Sala 2" }, { id: "v3", name: "Sala 3" }],
  stun: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }, { urls: "stun:stun.cloudflare.com:3478" }],
  turn: null, turnAt: 0,
  grace: 12000,   // quem some da presença com a conexão ainda ativa ganha esse tempo para voltar (queda rápida de internet)
  ice(relay) { return { iceServers: [...this.stun, ...((typeof CFG !== "undefined" && CFG.ICE_SERVERS) || []), ...(this.turn || [])], ...(relay && this.turn ? { iceTransportPolicy: "relay" } : {}) } },
};
const SL_DEV = Math.random().toString(36).slice(2, 10);   // identifica esta aba/aparelho
const slNew = () => ({ cdP: {}, heal: {}, healing: {}, cd: {}, glv: {}, gid: null, ch: "geral", pane: "list", msgs: {}, loaded: {}, chans: {}, chst: {}, roster: {}, live: {}, hide: {}, tch: null, call: null, speak: {}, draft: "", vel: {}, open: false, blocked: false, elsewhere: null, home: false });
let sl = slNew();

const slMe = () => ({ user_id: user.id, nickname: nick(), username: uname(), avatar: profile && profile.avatar });
const slP = id => id === user.id ? slMe() : pOf(id);
const slName = p => p.nickname || p.username || "alguém";
const slGroup = () => fr.groups.find(g => g.id === sl.gid);
/* canais do grupo (texto e voz) — vêm da tabela group_channels; enquanto não carregam, valem os padrões */
const SL_DEFCH = () => ({ text: [{ id: "geral", name: "geral" }], voice: SL.rooms.map(r => ({ ...r })) });
const slCh = gid => sl.cd[gid] || SL_DEFCH();
const slIsText = id => slCh(sl.gid).text.some(c => c.id === id);
function slRoomName(id) { if (id === "cine") return "Cinema Enzola"; for (const d of [...Object.values(sl.cd), SL_DEFCH()]) { const r = d.voice.find(x => x.id === id); if (r) return r.name } return "" }
const slTextName = () => (slCh(sl.gid).text.find(c => c.id === sl.ch) || slCh(sl.gid).text[0] || { name: "geral" }).name;
const slMsgCh = (m, gid) => m.channel_id || (slCh(gid).text[0] || {}).id;
const slCanMod = gid => slLvlGuess(gid, user.id) >= 1 || (sl.glv[gid] || 0) >= 1;
function slFixCh() { if (sl.ch === "cine" && typeof cnOn === "function" && cnOn()) return; const d = slCh(sl.gid); if (!d.text.some(c => c.id === sl.ch) && !d.voice.some(c => c.id === sl.ch)) sl.ch = d.text[0].id }
async function slLoadChans(gid) {
  const { data, error } = await sb.from("group_channels").select("id,kind,name,pos,created_at").eq("group_id", gid).order("pos").order("created_at");
  if (error || !data || !data.length) return;
  const prev = JSON.stringify(sl.cd[gid] || null);
  sl.cd[gid] = { text: data.filter(c => c.kind === "text"), voice: data.filter(c => c.kind === "voice") };
  const changed = prev !== JSON.stringify(sl.cd[gid]);
  if (sl.call && sl.call.gid === gid && sl.call.room !== "cine" && !sl.cd[gid].voice.some(v => v.id === sl.call.room)) { slLeave(); toast("Essa sala de voz foi excluída.") }
  if (gid === sl.gid && changed) { slFixCh(); if (sl.open) { slRenderList(); slRenderMain() } }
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
const slCanScreen = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
const SL_HANG = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15.5c5-4.7 13-4.7 18 0l-2.4 2.4a1 1 0 0 1-1.3.1l-2.2-1.6a1 1 0 0 1-.4-.9l.2-1.9a11 11 0 0 0-5.8 0l.2 1.9a1 1 0 0 1-.4.9l-2.2 1.6a1 1 0 0 1-1.3-.1z" fill="currentColor" stroke="none"/></svg>`;

/* ---------- abrir a aba ---------- */
async function slOpen() {
  const el = $("#salas"); if (!el) return;
  document.documentElement.classList.add("on-salas");
  if (!user || !sb) { el.innerHTML = `<div class="panel empty"><b>Entre na sua conta</b>As salas funcionam com grupos de amigos.</div>`; return }
  sl.open = true;
  if (!fr.loaded) { el.innerHTML = `<div class="panel empty"><b>Carregando…</b></div>`; await loadFriends() }
  if (!sl.open) return;
  if (!fr.groups.find(g => g.id === sl.gid)) sl.gid = (fr.groups[0] || {}).id || null;
  if (!sl.gid) sl.home = true;
  slRender(); if (sl.gid) slEnter(sl.gid);
  if (sl.home) loadFriends();
  slRevive();   // presença de todos os grupos, para mostrar quem está em chamada
  slGunSub(); slGunLoad();
}
/* liga a presença de todos os grupos. Canal que caiu enquanto a tela estava fechada fica "morto" e mostraria a call vazia: esse é refeito */
function slRevive() { fr.groups.forEach(g => { const ch = sl.chans[g.id]; if (ch && !["joined", "joining"].includes(ch.state)) { sl.heal[g.id] = 0; slHeal(g.id, true) } else try { slChan(g.id) } catch (e) { } }) }
function slEnter(gid) {
  sl.gid = gid; slMarkRead(gid); slChan(gid); slTextSub(gid); slFixCh();
  if (!sl.loaded[gid]) slLoadMsgs(gid);
  slLoadChans(gid);
  slLvl(gid, user.id).then(v => { if (sl.glv[gid] !== v) { sl.glv[gid] = v; if (sl.open && sl.gid === gid) slRenderList() } });
}
/* ---------- mensagens novas nos grupos (bolinha com número) ---------- */
const slReadK = () => "sl-read:" + (user ? user.id : "");
function slReadMap() { try { return JSON.parse(localStorage.getItem(slReadK()) || "{}") } catch (e) { return {} } }
function slGun(gid) { return (sl.gun || {})[gid] || 0 }
function slGunTotal() { return Object.values(sl.gun || {}).reduce((a, x) => a + x, 0) }
function slGunPaint() {
  if (typeof updateBadge === "function") updateBadge();
  const r = document.querySelector("#salas .sl-rail"); if (r && sl.open && !sl.ordering) r.innerHTML = slRailHTML();
}
function slMarkRead(gid) {
  if (!gid) return; const m = slReadMap(); m[gid] = new Date().toISOString(); try { localStorage.setItem(slReadK(), JSON.stringify(m)) } catch (e) { }
  if (slGun(gid)) { sl.gun[gid] = 0; slGunPaint() }
}
const slViewing = gid => sl.open && !sl.home && sl.gid === gid && typeof tab !== "undefined" && tab === "salas" && !document.hidden;
async function slGunLoad() {
  if (!user || !sb || !fr.groups || !fr.groups.length || (sl.gunAt && Date.now() - sl.gunAt < 30000)) return; sl.gunAt = Date.now(); sl.gun = sl.gun || {};
  const m = slReadMap(), since = new Date(Date.now() - 14 * 864e5).toISOString();
  await Promise.all(fr.groups.map(async g => {
    if (!m[g.id]) { m[g.id] = new Date().toISOString(); return }   // primeira vez: começa do zero
    try { const { count } = await sb.from("group_messages").select("id", { count: "exact", head: true }).eq("group_id", g.id).neq("user_id", user.id).gt("created_at", m[g.id] > since ? m[g.id] : since); sl.gun[g.id] = slViewing(g.id) ? 0 : (count || 0) } catch (e) { }
  }));
  try { localStorage.setItem(slReadK(), JSON.stringify(m)) } catch (e) { }
  slGunPaint();
}
function slGunSub() {
  if (sl.gunCh || !user || !sb) return;
  sl.gunCh = sb.channel("gm-all-" + user.id).on("postgres_changes", { event: "INSERT", schema: "public", table: "group_messages" }, p => {
    const m = p.new; if (!m || m.user_id === user.id || !fr.groups.some(g => g.id === m.group_id)) return;
    if (slViewing(m.group_id)) { slMarkRead(m.group_id); return }
    sl.gun = sl.gun || {}; sl.gun[m.group_id] = (sl.gun[m.group_id] || 0) + 1; slGunPaint();
  }).subscribe();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && sl.open && !sl.home && sl.gid) slMarkRead(sl.gid) });
function slLeaveTab() { sl.open = false; document.documentElement.classList.remove("on-salas") }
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
window.addEventListener("resize", () => { if (sl.open) slFit() });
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
    return (ord ? `<div class="sl-ordw" data-gid="${g.id}"><button class="sl-oa" data-sl="gmove:${g.id}|-1" aria-label="Subir ${esc(g.name)}">▲</button>` : "") + `<button class="sl-srv${ord ? " drag" : ""}${!sl.home && g.id === sl.gid ? " on" : ""}${sl.call && sl.call.gid === g.id ? " live" : ""}" data-sl="srv:${g.id}" title="${esc(g.name)}${n ? " · " + n + " em chamada: " + esc(who) : ""}" aria-label="${esc(g.name)}${n ? ", " + n + " em chamada" : ""}" aria-pressed="${g.id === sl.gid}" style="--g1:${slHue(g.name)}${g.photo ? `;background:center/cover url('${esc(g.photo)}');color:transparent;text-shadow:none` : ""}">${esc([...g.name.trim()][0] || "?").toUpperCase()}${n ? `<i class="sl-n">${n}</i>` : ""}${slGun(g.id) ? `<i class="sl-bd">${slGun(g.id) > 99 ? "99+" : slGun(g.id)}</i>` : ""}</button>` + (ord ? `<button class="sl-oa" data-sl="gmove:${g.id}|1" aria-label="Descer ${esc(g.name)}">▼</button></div>` : "");
  }).join("") + (ord ? "" : `<button class="sl-srv add" data-sl="newgroup" title="Novo grupo" aria-label="Novo grupo">+</button>`) + (fr.groups.length > 1 ? `<button class="sl-ord${ord ? " on" : ""}" data-sl="gorder" title="${ord ? "Pronto" : "Mudar a ordem dos grupos"}" aria-label="${ord ? "Terminar de organizar" : "Mudar a ordem dos grupos"}" aria-pressed="${ord}">${ord ? "✓" : "⇅"}</button>` : "");
}
function slRender() {
  const el = $("#salas"); if (!el || !sl.open) return;
  if (!fr.groups.length) sl.home = true;
  if (sl.home) {
    el.innerHTML = `<div class="sl" data-home="1" data-pane="main"><aside class="sl-rail" aria-label="Grupos">${slRailHTML()}</aside><section class="sl-main sl-homepane"><div id="sl-now">${slNowHTML()}</div><div id="sl-home"></div></section></div>`;
    renderFriends(); slFit(); return;
  }
  const keep = $("#sl-in") ? $("#sl-in").value : sl.draft; sl.draft = keep || "";
  el.innerHTML = `<div class="sl" data-pane="${sl.pane}">
    <aside class="sl-rail" aria-label="Grupos">${slRailHTML()}</aside>
    <nav class="sl-chs" aria-label="Canais"><div class="sl-chl" id="sl-chs"></div><div id="sl-barbox"></div></nav>
    <section class="sl-main" id="sl-main"></section></div>`;
  slRenderList(); slRenderMain(); slFit();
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
  box.innerHTML = c ? `<div class="sl-bar"><div><b>🟢 Voz conectada</b><small>${esc(((fr.groups.find(x => x.id === c.gid) || {}).name) || "")} · ${slRoomName(c.room)}</small></div>
    <div class="sl-bar-b">${slMicBtns("sl", "iconbtn")}<button class="sl-bar-x" data-sl="leave" aria-label="Sair da chamada" title="Sair da chamada">${SL_HANG}<span>Sair</span></button></div></div>` : "";
}
/* quem está numa sala: foto, nome, microfone, fone, transmissão e câmera. Vale para qualquer grupo, sem entrar na call */
function slWhoHTML(ms) {
  return `<ul class="sl-who">${ms.map(m => { const p = slP(m.uid), mudo = m.mic === false, t = m.deaf ? "Sem ouvir e sem falar" : mudo ? "Microfone desligado" : "Microfone ligado"; return `<li${sl.speak[m.uid] ? ' class="speaking"' : ""} data-uid="${m.uid}"><span class="av xs">${avatar(p.avatar)}</span><span>${esc(slName(p))}</span>${m.share ? `<i class="sl-live">AO VIVO</i>` : ""}${m.cam ? `<i class="sl-live cam">CÂMERA</i>` : ""}<i class="sl-mic${mudo || m.deaf ? " off" : ""}" title="${t}" role="img" aria-label="${t}">${mudo || m.deaf ? "🔇" : "🎙"}${m.deaf ? `<u>🎧</u>` : ""}</i></li>` }).join("")}</ul>`;
}
/* "Em call agora": todas as salas com gente. No grupo aberto mostra só as dos outros, porque as dele já aparecem na lista */
function slNowHTML(menos) {
  const L = grpSorted().filter(g => g.id !== menos).flatMap(g => { const ro = slRoster(g.id), V = [...slCh(g.id).voice.map(v => v.id), "cine"]; return Object.keys(ro).filter(k => ro[k].length).sort((a, b) => V.indexOf(a) - V.indexOf(b)).map(k => ({ g, k, ms: ro[k] })) });
  return L.length ? `<section class="sl-now" aria-label="${menos ? "Em call em outros grupos" : "Em call agora"}"><h3>${menos ? "Em call em outros grupos" : "Em call agora"}</h3>${L.map(x => `<div><button class="sl-nwb" data-sl="ir:${x.g.id}|${x.k}"><b>${esc(x.g.name)}</b><small>${esc(slRoomName(x.k) || "Sala de voz")}, ${x.ms.length} ${x.ms.length === 1 ? "pessoa" : "pessoas"}</small></button>${slWhoHTML(x.ms)}</div>`).join("")}</section>` : "";
}
function slNowPaint() { const a = $("#sl-now"), b = $("#sl-now2"); if (a) a.innerHTML = slNowHTML(); if (b) b.innerHTML = slNowHTML(sl.gid) }
/* abre a sala (sem entrar na call) a partir do resumo */
async function slIr(gid, room) { if (!sl.cd[gid]) await slLoadChans(gid); if (!sl.open) return; const troca = sl.home || sl.gid !== gid; sl.home = false; sl.gid = gid; sl.ch = room; sl.pane = "main"; if (troca) { sl.draft = ""; sl.elsewhere = null } slEnter(gid); slSync(gid); slRender(); slPill() }
function slRenderList() {
  const box = $("#sl-chs"); if (!box) return; const g = slGroup(); if (!g) return;
  const ro = slRoster(g.id), dc = slCh(g.id), mod = slCanMod(g.id);
  box.innerHTML = `<div class="sl-gh"><b>${esc(g.name)}</b><button class="iconbtn" data-sl="cfg" aria-label="Configurações de voz" title="Configurações de voz">⚙</button><button class="iconbtn" data-sl="manage" aria-label="Membros e configurações do grupo">${ic("users")}</button></div>
    <div id="sl-now2">${slNowHTML(g.id)}</div>
    <div class="sl-cat"><span>Canais de texto</span>${mod ? `<button class="sl-add" data-sl="chadd:text" title="Novo canal de texto" aria-label="Novo canal de texto">＋</button>` : ""}</div>
    ${dc.text.map(c => `<div class="sl-cr"><button class="sl-c${sl.ch === c.id ? " on" : ""}" data-sl="ch:${c.id}"><span class="sl-hash">#</span> ${esc(c.name)}</button>${mod ? `<button class="sl-ce" data-sl="chedit:${c.id}" title="Renomear ou excluir" aria-label="Editar canal ${esc(c.name)}">✎</button>` : ""}</div>`).join("")}
    <div class="sl-cat"><span>Salas de voz</span>${mod ? `<button class="sl-add" data-sl="chadd:voice" title="Nova sala de voz" aria-label="Nova sala de voz">＋</button>` : ""}</div>
    ${dc.voice.map(r => { const ms = ro[r.id] || []; return `<div class="sl-cr"><button class="sl-c${sl.ch === r.id ? " on" : ""}${sl.call && sl.call.gid === g.id && sl.call.room === r.id ? " live" : ""}" data-sl="ch:${r.id}"><span class="sl-hash">🔊</span> ${esc(r.name)}${ms.length ? `<small>${ms.length}/${SL.max}</small>` : ""}</button>${mod ? `<button class="sl-ce" data-sl="chedit:${r.id}" title="Renomear ou excluir" aria-label="Editar sala ${esc(r.name)}">✎</button>` : ""}</div>
      ${ms.length ? slWhoHTML(ms) : ""}` }).join("")}
    ${typeof cnListHTML === "function" ? cnListHTML(g.id, ro) : ""}`;
  slRenderBar();
}
function slRenderMain() {
  const box = $("#sl-main"); if (!box) return; const g = slGroup(); if (!g) return;
  const voice = !slIsText(sl.ch);
  const head = `<header class="sl-mh"><button class="iconbtn sl-back" data-sl="back" aria-label="Voltar aos canais">${ic("back")}</button><b>${voice ? "🔊 " + esc(slRoomName(sl.ch)) : "# " + esc(slTextName())}</b><small class="muted">${esc(g.name)}</small></header>`;
  if (!voice) {
    box.innerHTML = `${head}<div class="sl-msgs" id="sl-msgs" aria-live="polite"></div>
      <form class="sl-form" id="sl-form"><input id="sl-in" type="text" maxlength="1000" autocomplete="off" placeholder="Mensagem em #${esc(slTextName())} · /tocar música ou link do YouTube" aria-label="Mensagem" value="${esc(sl.draft)}"><button class="btn" aria-label="Enviar">${ic("send")}</button></form>`;
    slRenderMsgs(true); return;
  }
  box.innerHTML = `${head.replace("🔊 " + esc(slRoomName(sl.ch)), sl.ch === "cine" ? "🎬 Cinema Enzola" : "🔊 " + esc(slRoomName(sl.ch)))}<div class="sl-voice${sl.ch === "cine" ? " cn-v" : ""}" id="sl-voice"></div>`;
  slRenderVoice();
}
function slRenderMsgs(scroll) {
  const box = $("#sl-msgs"); if (!box) return; const list = (sl.msgs[sl.gid] || []).filter(m => slMsgCh(m, sl.gid) === sl.ch);
  const atEnd = scroll || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  if (!sl.loaded[sl.gid]) { box.innerHTML = `<div class="sl-empty">${typeof hippoLoad === "function" ? hippoLoad("Carregando mensagens…") : "Carregando mensagens…"}</div>`; return }
  if (sl.loaded[sl.gid] === "erro") { box.innerHTML = `<p class="muted sl-empty">Não foi possível carregar as mensagens.</p>`; return }
  if (!list.length) { box.innerHTML = `<div class="sl-empty sl-hi"><img src="hipopotamo.webp" alt=""><b>Ninguém falou ainda</b><span class="muted">Mande um oi, um meme ou chame o DJ com <code>/tocar</code> 🎶</span></div>`; return }
  let last = null, lastT = 0;
  box.innerHTML = list.map(m => {
    const t = new Date(m.created_at), p = slP(m.user_id), head = last !== m.user_id || t - lastT > 5 * 60000; last = m.user_id; lastT = +t;
    const hh = t.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), dd = t.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
    return `<div class="sl-m${head ? " head" : ""}${m.user_id === user.id ? " me" : ""}">${head ? `<span class="av sm">${avatar(p.avatar)}</span><div><b>${esc(slName(p))}</b> <small class="muted">${dd} ${hh}</small><p>${esc(slBody(m.body))}</p></div>` : `<div class="sl-c2"><p>${esc(slBody(m.body))}</p></div>`}</div>`;
  }).join("");
  if (atEnd) box.scrollTop = box.scrollHeight;
}

/* ---------- texto ---------- */
const slBody = b => typeof hateCheck === "function" && !(typeof hmAdm !== "undefined" && hmAdm) && hateCheck(b) ? "🚫 mensagem removida (conteúdo de ódio)" : b;
async function slLoadMsgs(gid) {
  const { data, error } = await sb.from("group_messages").select("*").eq("group_id", gid).order("created_at", { ascending: false }).limit(80);
  if (error) { sl.loaded[gid] = "erro"; if (gid === sl.gid) slRenderMsgs(true); setTimeout(() => { if (sl.loaded[gid] === "erro") { delete sl.loaded[gid]; if (sl.gid === gid) slLoadMsgs(gid) } }, 8000); return }
  sl.msgs[gid] = (data || []).reverse(); sl.loaded[gid] = true; if (gid === sl.gid) slRenderMsgs(true);
}
function slTextSub(gid) {
  if (sl.tch && sl.tch.gid === gid) return;
  if (sl.tch) sb.removeChannel(sl.tch.c);
  const c = sb.channel("gm-" + gid).on("postgres_changes", { event: "INSERT", schema: "public", table: "group_messages", filter: `group_id=eq.${gid}` }, p => slPush(p.new))
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "group_messages" }, p => { const l = sl.msgs[gid]; if (l && p.old && p.old.id) { sl.msgs[gid] = l.filter(m => m.id !== p.old.id); if (gid === sl.gid) slRenderMsgs(false) } })
    .subscribe(st => { if (st === "SUBSCRIBED" && sl.loaded[gid] === true && sl.tch && sl.tch.gid === gid && sl.tch.n++) slLoadMsgs(gid) });   // reconectou: busca o que chegou enquanto estava fora
  sl.tch = { gid, c, n: 0 };
}
function slPush(m) {
  if (!m || !m.group_id) return;
  const l = sl.msgs[m.group_id] = sl.msgs[m.group_id] || [];
  if (l.some(x => x.id === m.id)) return; l.push(m); if (l.length > 200) l.shift();
  if (m.group_id === sl.gid && slMsgCh(m, m.group_id) === sl.ch) slRenderMsgs(false);
  if (slViewing(m.group_id)) slMarkRead(m.group_id);
}
async function slSendMsg() {
  const i = $("#sl-in"); if (!i) return; const body = i.value.trim(); if (!body || !sl.gid || sl.sending) return;
  if (typeof hateCheck === "function" && hateCheck(body)) { toast(HATE_MSG); return }
  const gid = sl.gid, cmd = body.match(/^[\/!](tocar|play|sair|parar|stop)\b\s*(.*)$/i); i.value = ""; sl.draft = ""; sl.sending = true;
  if (cmd) { sl.sending = false; slBotCmd(/^(tocar|play)$/i.test(cmd[1]) ? "play" : "stop", cmd[2].trim()); return }   // comandos do bot não viram mensagem
  const { data, error } = await sb.from("group_messages").insert({ group_id: gid, body, ...(sl.ch !== "geral" ? { channel_id: sl.ch } : {}) }).select().single();
  sl.sending = false;
  if (error) { const j = $("#sl-in"); if (j && !j.value) j.value = body; toast(typeof isHateErr === "function" && isHateErr(error) ? HATE_MSG : "Não foi possível enviar a mensagem."); return }
  slPush(data);
}

/* ---------- canal de presença / sinalização por grupo ---------- */
function slChan(gid) {
  if (sl.chans[gid]) return sl.chans[gid];
  const ch = sb.channel("call:" + gid, { config: { private: true, presence: { key: user.id }, broadcast: { self: false } } });
  ch.on("presence", { event: "sync" }, () => slSync(gid))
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
  if (reason === "online") for (const uid in c.pcs) { const p = c.pcs[uid]; if (p.pc.connectionState !== "connected") { try { p.pc.restartIce() } catch (e) { } } }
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
  if (sl.open) { slRenderList(); slNowPaint(); const rl = $(".sl-rail"); if (rl) rl.innerHTML = slRailHTML(); if (sl.gid === gid && !slIsText(sl.ch)) slRenderVoice() }
}
function slMine() { const c = sl.call; return { uid: user.id, room: c.room, mic: !c.muted && !c.deaf, deaf: !!c.deaf, share: c.vidKind === "screen", cam: c.vidKind === "cam", t: c.t, v: c.v, dev: SL_DEV, bot: slBotMine() } }
function slTrack() {
  const c = sl.call; const ch = c && sl.chans[c.gid]; if (!ch) return;
  c.v = (c.v || 0) + 1;
  const st = { room: c.room, mic: !c.muted && !c.deaf, deaf: !!c.deaf, share: c.vidKind === "screen", cam: c.vidKind === "cam", name: nick(), t: c.t, v: c.v, dev: SL_DEV, bot: slBotMine() };
  // presença (para quem chegar depois) + aviso imediato (para quem já está na sala ver a mudança na hora)
  ch.track(st).catch(() => { });
  try { ch.send({ type: "broadcast", event: "st", payload: { from: user.id, ...st } }) } catch (e) { }
}
function slLive(gid, d) {
  if (!d || !d.from || d.from === user.id) return;
  const cur = sl.live[d.from];
  if (cur && cur.t === d.t && (cur.v || 0) >= (d.v || 0)) return;
  sl.live[d.from] = { room: d.room, mic: d.mic, deaf: d.deaf, share: d.share, cam: d.cam, t: d.t, v: d.v, bot: d.bot };
  slSync(gid);
}
function slBye(gid, d) {
  if (!d || !d.from || d.from === user.id) return;
  sl.hide[d.from + ":" + d.t] = true; delete sl.live[d.from];
  if (sl.call && sl.call.gid === gid && sl.call.bot && sl.call.bot.by === d.from) slBotStop();
  const c = sl.call, p = c && c.gid === gid && c.pcs[d.from]; if (p && (!p.rt || p.rt === d.t)) slClosePeer(c, d.from)   // só a conexão daquela chamada (a pessoa pode ter entrado de novo por outro aparelho)
  slSync(gid);
}
function slKicked(gid, d) {
  // a mesma conta entrou numa sala em outro aparelho (ou pediu para desconectar este)
  if (!d || d.from !== user.id || d.dev === SL_DEV) return;
  if (d.target && d.target !== SL_DEV) return;
  if (sl.call && sl.call.gid === gid) { slLeave(); toast(d.target ? "Sua chamada foi encerrada pelo outro aparelho." : "Você entrou na chamada em outro aparelho, então ela foi encerrada aqui.") }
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
  sl.joining = true;
  // o áudio do navegador precisa ser criado no próprio toque (Safari/iPhone), antes de esperar o microfone
  let ac = null; try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume().catch(() => { }) } catch (e) { }
  let mic;
  try { mic = await navigator.mediaDevices.getUserMedia({ audio: slAudioCons(), video: false }).catch(e => e && e.name === "OverconstrainedError" ? navigator.mediaDevices.getUserMedia({ audio: slAudioCons(true), video: false }) : Promise.reject(e)) }
  catch (e) { sl.joining = false; if (!o.resume) slClearSaved(); try { ac && ac.close() } catch (er) { } if (!o.resume) toast(e && e.name === "NotAllowedError" ? "Permita o uso do microfone no navegador para entrar na sala." : "Não encontrei um microfone."); return false }
  await slLoadTurn();
  sl.joining = false;
  if (sl.call) slLeave(true);
  sl.call = { gid, room, local: mic, vid: null, vidKind: null, facing: "user", pcs: {}, muted: !!o.muted, deaf: !!o.deaf, ac, an: {}, t: Date.now(), v: 0, gone: {} };
  slWatch(user.id, mic);
  const ch = slChan(gid);
  if (ch.state === "joined") slTrack();   // senão o track sai no SUBSCRIBED
  try { ch.send({ type: "broadcast", event: "kick", payload: { from: user.id, dev: SL_DEV } }) } catch (e) { }   // encerra a chamada desta conta em outro aparelho
  if (!sl.speakT) sl.speakT = setInterval(slSpeakTick, 140);
  if (!sl.recT) sl.recT = setInterval(slReconcile, 2000);
  if (!sl.chkT) sl.chkT = setInterval(() => slCheck("tick"), 10000);
  // o supabase-js para de renovar o login quando a aba fica escondida; numa chamada isso derruba o canal depois de ~1 h
  try { sb.auth.startAutoRefresh && sb.auth.startAutoRefresh() } catch (e) { }
  if (typeof musicPause === "function") musicPause();   // música de fundo para enquanto estiver na chamada
  slSave(); slSync(gid); slRender(); slPill();
  slAdmInit(); slPttApply(); if (!o.resume) slSfx("join");
  if (!o.resume) { try { sb.rpc("call_notify", { gid }).then(() => { }, () => { }) } catch (e) { } }   // avisa a galera do grupo (no máx. 1 vez a cada 20 min)
  return true;
}
/* moderação: o dono do grupo, quem ele nomeou moderador e os administradores do site podem tirar alguém da chamada
   ou silenciar o microfone da pessoa para todos. Níveis: 3 admin do site, 2 dono, 1 moderador, 0 membro.
   Quem recebe o comando confere no servidor (moderation_level) — um amigo comum não consegue forjar — e só obedece
   quem tem nível maior que o seu. */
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
function slAdmSend(uid, act) {
  const c = sl.call, ch = c && sl.chans[c.gid]; if (!ch || !(sl.lvl >= 1)) return;
  try { ch.send({ type: "broadcast", event: "adm", payload: { from: user.id, to: uid, act, t: c.t } }) } catch (e) { }
}
async function slAdm(gid, d) {
  const c = sl.call;
  if (!d || d.to !== user.id || d.from === user.id || !c || c.gid !== gid || (d.act !== "kick" && d.act !== "mute")) return;
  const [from, mine] = await Promise.all([slLvl(gid, d.from), slLvl(gid, user.id)]);
  if (sl.call !== c || from < 1 || from <= mine) return;
  if (d.act === "kick") { slLeave(); toast("Você foi tirado da chamada por quem modera o grupo.") }
  else { c.muted = true; slApply(); toast("Seu microfone foi silenciado por quem modera o grupo.") }
}
/* a chamada sobrevive a recarregar a página: guardamos onde você estava e voltamos sozinhos */
function slSave() { const c = sl.call; if (!c) return; try { sessionStorage.setItem("sl-call", JSON.stringify({ gid: c.gid, room: c.room, uid: user.id, at: Date.now(), muted: !!c.muted, deaf: !!c.deaf })) } catch (e) { } }
function slClearSaved() { try { sessionStorage.removeItem("sl-call") } catch (e) { } }
async function slResume() {
  if (sl.resumed || !user || !sb || sl.call) return; sl.resumed = true;
  let r = null; try { r = JSON.parse(sessionStorage.getItem("sl-call") || "null") } catch (e) { }
  if (!r) return;
  if (r.uid !== user.id || Date.now() - r.at > 10 * 60e3 || !fr.groups.find(g => g.id === r.gid)) { slClearSaved(); return }
  await slLoadChans(r.gid);
  if (!slRoomName(r.room) || sl.call) { slClearSaved(); return }
  sl.home = false; sl.gid = r.gid; sl.ch = r.room; sl.pane = "main";
  toast("Voltando para a chamada…");
  const ok = await slJoin(r.room, r.gid, { muted: r.muted, deaf: r.deaf, resume: true });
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
    if (r) { const ok = await slJoin(r.room, r.gid, { muted: r.muted, deaf: r.deaf }); if (ok && sl.open) slRender() } else slUnblock();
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
  c.local.getTracks().forEach(t => t.stop()); if (c.vid) c.vid.getTracks().forEach(t => t.stop());
  try { if (c.ac) c.ac.close() } catch (e) { }
  clearInterval(sl.speakT); sl.speakT = 0; clearInterval(sl.recT); sl.recT = 0; clearInterval(sl.chkT); sl.chkT = 0; sl.speak = {};
  for (const el of Object.values(sl.vel)) { try { el.pause(); el.srcObject = null; el.remove() } catch (e) { } }
  const box = $("#sl-audio"); if (box) box.innerHTML = "";
  sl.vel = {}; sl.blocked = false; sl.botEl = null;
  if (!sl.open) slDrop(c.gid); else slSync(c.gid);
  if (!silent) slRender();
  slPill();
  if (!silent && typeof musicPlay === "function" && typeof bgm !== "undefined" && bgm.started && !bgm.userPaused) musicPlay();
}
function slReconcile() {
  const c = sl.call; if (!c) return;
  const room = slRoster(c.gid)[c.room] || [], owner = room.find(m => m.uid !== user.id && m.bot && m.bot.url);
  if (!c.bot && owner && (!c.botEnded || c.botEnded !== owner.bot.id)) slBotStart({ ...owner.bot }, true);   // entrou depois: pega a música onde ela está
  else if (c.bot && c.bot.by !== user.id && !room.some(m => m.uid === c.bot.by && m.bot && m.bot.id === c.bot.id)) { const n = slBotAge(c.bot); if (n > 4) slBotStop() }   // quem pediu saiu ou parou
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
}
const slDesc = pc => ({ type: pc.localDescription.type, sdp: pc.localDescription.sdp });
function slSend(uid, data) { const c = sl.call; if (!c || !sl.chans[c.gid]) return; const p = c.pcs[uid]; try { sl.chans[c.gid].send({ type: "broadcast", event: "sig", payload: { to: uid, from: user.id, room: c.room, t: c.t, pid: p && p.id, ...data } }) } catch (e) { } }
function slPeer(uid) {
  const c = sl.call; if (c.pcs[uid]) return c.pcs[uid];
  const pc = new RTCPeerConnection(SL.ice((c.rb && c.rb[uid] || 0) >= 2)), p = { pc, id: Math.random().toString(36).slice(2, 10), rid: null, polite: user.id > uid, making: false, ignore: false, queue: [], streams: {}, state: "new" };
  c.pcs[uid] = p;
  // quem tem o id maior (educado) só adiciona as trilhas depois de receber a oferta do outro: evita o "choque" de ofertas simultâneas
  p.addTracks = () => { if (p.added) return; p.added = true; c.local.getTracks().forEach(t => pc.addTrack(t, c.local)); if (c.vid) c.vid.getTracks().forEach(t => pc.addTrack(t, c.vid)) };
  pc.onicecandidate = e => { if (e.candidate) slSend(uid, { c: e.candidate.toJSON() }) };
  pc.onnegotiationneeded = async () => { try { p.making = true; await pc.setLocalDescription(); slSend(uid, { d: slDesc(pc) }) } catch (e) { } finally { p.making = false } };
  pc.ontrack = e => {
    const s = e.streams[0] || new MediaStream([e.track]);
    if (!p.streams[s.id]) { p.streams[s.id] = s; s.onremovetrack = () => slPaintMedia(uid) }
    e.track.onunmute = () => slPaintMedia(uid); e.track.onended = () => slPaintMedia(uid);
    slPaintMedia(uid);
  };
  pc.onconnectionstatechange = () => {
    const st = p.state = pc.connectionState;
    clearTimeout(p.wd);
    // vigia: nunca fica preso em "reconectando/conectando" — tenta refazer o caminho e, se não der, recria a conexão do zero
    if (st === "connected") { if (c.rb) delete c.rb[uid] }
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
  if (c.rb[uid] > 8) return;   // desiste; o aviso "sem conexão" continua na tela
  slClosePeer(c, uid);
  await slLoadTurn();
  if (sl.call !== c || c.pcs[uid]) return;
  if (!(slRoster(c.gid)[c.room] || []).some(m => m.uid === uid)) return;
  slPeer(uid); if (sl.open) slRenderVoice();
}
function slClosePeer(c, uid) {
  const p = c.pcs[uid]; if (!p) return; delete c.pcs[uid]; clearTimeout(p.wd);
  try { p.pc.close() } catch (e) { }
  for (const k of Object.keys(sl.vel)) if (k.startsWith(uid + ":")) { try { sl.vel[k].srcObject = null; sl.vel[k].remove() } catch (e) { } delete sl.vel[k] }
  delete sl.speak[uid]; delete c.an[uid];
}
async function slSig(gid, d) {
  const c = sl.call; if (!c || c.gid !== gid || !d || d.to !== user.id || d.room !== c.room) return;
  const uid = d.from; if (!uid || uid === user.id) return;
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
    if (!sl.vel[key]) {
      const el = document.createElement(want === "VIDEO" ? "video" : "audio");
      el.autoplay = true; el.setAttribute("playsinline", ""); el.srcObject = s; { const o = slVolOf(uid); el.volume = o.v; el.muted = c.deaf || o.m } el.dataset.uid = uid; el.dataset.at = Date.now(); slSink(el);
      if (want === "AUDIO") { slAudioBox().appendChild(el); slWatch(uid, s) }
      sl.vel[key] = el; slPlay(el);
    }
  }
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
/* vídeo (tela ou câmera) que cada um está mandando agora */
function slVideoOf(uid) {
  const c = sl.call; if (!c) return null;
  if (uid === user.id) {
    if (!c.vid) return null;
    let v = sl.vel["me:vid"]; if (!v || v.srcObject !== c.vid) { if (v) v.remove(); v = document.createElement("video"); v.muted = true; v.autoplay = true; v.setAttribute("playsinline", ""); v.srcObject = c.vid; if (c.vidKind === "cam" && c.facing === "user") v.classList.add("mirror"); sl.vel["me:vid"] = v; slPlay(v) }
    return v;
  }
  const vs = Object.entries(sl.vel).filter(([k, e]) => k.startsWith(uid + ":") && e.tagName === "VIDEO" && e.srcObject && e.srcObject.getVideoTracks().some(t => t.readyState === "live" && !t.muted));
  vs.sort((a, b) => a[1].dataset.at - b[1].dataset.at);
  return vs.length ? vs[vs.length - 1][1] : null;
}

/* ---------- tela da sala de voz ---------- */
function slRenderVoice() {
  const box = $("#sl-voice"); if (!box || slIsText(sl.ch)) return;
  const c = sl.call, inHere = !!(c && c.gid === sl.gid && c.room === sl.ch), ms = slRoster(sl.gid)[sl.ch] || [];
  if (sl.ch === "cine" && typeof cnVoice === "function") { cnVoice(box, inHere, ms); return }
  const k = inHere ? "in" : "out";
  if (box.dataset.k !== k) {
    box.dataset.k = k;
    box.innerHTML = inHere ? `<div class="sl-snd" id="sl-snd"></div><div class="sl-bot" id="sl-bot"></div><div class="sl-stage" id="sl-stage"></div><div class="sl-tiles" id="sl-tiles"></div><div class="sl-ctl" id="sl-ctl" role="toolbar" aria-label="Controles da chamada"></div>`
      : `<div class="sl-pre"><h3>🔊 ${slRoomName(sl.ch)}</h3><div id="sl-tiles" class="sl-tiles"></div><div id="sl-prei"></div></div>`;
  }
  const tiles = $("#sl-tiles");
  if (!inHere) {
    const full = ms.length >= SL.max, st = sl.chst[sl.gid], el = sl.elsewhere && sl.elsewhere.gid === sl.gid ? sl.elsewhere : null;
    tiles.innerHTML = ms.length ? ms.map(m => slTile(m, null)).join("") : "";
    $("#sl-prei").innerHTML = `${ms.length ? "" : `<p class="muted">Ninguém na sala. Entre e chame o pessoal!</p>`}
      ${el ? `<div class="sl-warn">📱 Você está na ${slRoomName(el.room)} em outro aparelho.<button class="btn sm ghost" data-sl="kick">Desconectar lá</button></div>` : ""}
      <button class="btn" data-sl="join" ${full || sl.joining ? "disabled" : ""}>🎙 ${sl.call ? "Trocar para esta sala" : "Entrar na sala"}</button>
      ${st && st !== "SUBSCRIBED" ? `<p class="sl-note sl-err">${st === "CHANNEL_ERROR" ? "Não foi possível conectar ao servidor de chamadas. Tentando de novo…" : "Conectando ao servidor de chamadas…"}</p>` : ""}
      <p class="muted sl-note">Sem limite de pessoas · precisa permitir o microfone · se alguém não conectar, tente outra rede (Wi-Fi).</p>`;
    return;
  }
  // transmissões (tela ou câmera): só recria o palco quando muda quem está transmitindo, para o vídeo não piscar
  const shares = [], hid = []; c.nowatch = c.nowatch || {};
  for (const m of ms) {
    if (!m.share && !m.cam) { delete c.nowatch[m.uid]; continue }   // parou de transmitir: na próxima vez volta a aparecer
    const v = slVideoOf(m.uid); if (!v) continue;
    if (c.nowatch[m.uid] && m.uid !== user.id) { hid.push(m); if (!v.paused) v.pause(); continue }   // "parar de assistir": pausa também o som da transmissão
    shares.push({ m, v });
  }
  const stage = $("#sl-stage"), sk = shares.map(s => s.m.uid + (s.m.share ? "s" : "c") + (s.v.dataset.at || "")).join("|") + "#" + hid.map(m => m.uid + (m.share ? "s" : "c")).join("|");
  if (stage.dataset.k !== sk) {
    stage.dataset.k = sk;
    stage.innerHTML = shares.map((s, i) => `<figure class="sl-share${s.m.cam ? " cam" : ""}" data-slv="${i}"><figcaption>${s.m.cam ? "📷" : "🖥"} ${s.m.uid === user.id ? (s.m.cam ? "Sua câmera" : "Você está transmitindo") : esc(slName(slP(s.m.uid))) + (s.m.cam ? " · câmera" : " está transmitindo")}</figcaption><button class="iconbtn sl-fs" data-sl="fs:${i}" aria-label="Tela cheia">⛶</button>${s.m.uid !== user.id ? `<button class="sl-nw x" data-sl="nowatch:${s.m.uid}" title="Parar de assistir (só para você)">✕ Parar de assistir</button>` : ""}</figure>`).join("") + hid.map(m => `<button class="sl-nw" data-sl="watch:${m.uid}">▶ Assistir ${m.cam ? "câmera" : "transmissão"} de ${esc(slName(slP(m.uid)))}</button>`).join("");
    stage.querySelectorAll("[data-slv]").forEach(f => { const s = shares[+f.dataset.slv]; f.insertBefore(s.v, f.firstChild) });
  }
  shares.forEach(s => { if (s.v.paused) slPlay(s.v) });   // vídeo tirado da tela pausa sozinho: volta a tocar
  tiles.innerHTML = ms.map(m => slTile(m, c.pcs[m.uid] || null, true)).join("");
  slBotRender();
  $("#sl-snd").innerHTML = sl.blocked ? `<button class="btn" data-sl="sound">🔈 O navegador bloqueou o som. Toque aqui para ouvir</button>` : "";
  const scr = c.vidKind === "screen", cam = c.vidKind === "cam";
  $("#sl-ctl").innerHTML = `
      <button class="sl-b${c.muted || c.deaf ? " off" : ""}" data-sl="mute" aria-pressed="${c.muted || c.deaf}" title="${c.muted || c.deaf ? "Ativar microfone" : "Silenciar microfone"}">${c.muted || c.deaf ? "🔇" : "🎙"}<span>${c.muted || c.deaf ? "Mudo" : "Mic"}</span></button>
      <button class="sl-b${c.deaf ? " off" : ""}" data-sl="deaf" aria-pressed="${c.deaf}" title="${c.deaf ? "Voltar a ouvir" : "Ensurdecer (parar de ouvir)"}">${c.deaf ? "🔕" : "🎧"}<span>${c.deaf ? "Surdo" : "Áudio"}</span></button>
      <button class="sl-b${cam ? " on" : ""}" data-sl="cam" aria-pressed="${cam}" title="${cam ? "Desligar câmera" : "Ligar câmera"}">📷<span>${cam ? "Parar" : "Câmera"}</span></button>
      ${cam && slMobile() ? `<button class="sl-b" data-sl="flip" title="Trocar câmera (frente/trás)">🔄<span>Virar</span></button>` : ""}
      <button class="sl-b${scr ? " on" : ""}${slCanScreen() ? "" : " na"}" data-sl="share" aria-pressed="${scr}" title="${scr ? "Parar transmissão" : "Transmitir tela"}">🖥<span>${scr ? "Parar" : "Tela"}</span></button>
      <button class="sl-b" data-sl="cfg" title="Configurações de voz">⚙<span>Ajustes</span></button>
      <button class="sl-b end" data-sl="leave" title="Sair da chamada">${SL_HANG}<span>Sair</span></button>
      <div class="sl-rxbar" role="group" aria-label="Reações">${SL_RX.map(e => `<button class="sl-rxb" data-sl="rx:${e}" aria-label="Reagir ${e}">${e}</button>`).join("")}</div>`;
}
function slTile(m, p, act) {
  const pr = slP(m.uid), st = p ? p.pc.connectionState : "";
  return `<div class="sl-t${sl.speak[m.uid] ? " speaking" : ""}" data-uid="${m.uid}">${act && m.uid !== user.id ? `<button class="sl-tm" data-sl="user:${m.uid}" aria-label="Opções de ${esc(slName(pr))}" title="Volume, silenciar e amizade">⋯</button>` : ""}<span class="av lg">${avatar(pr.avatar)}</span><b>${esc(slName(pr))}${m.uid === user.id ? " (você)" : ""}</b>
    <small>${m.mic === false ? "🔇 mudo" : ""}${act && m.uid !== user.id ? (slVolOf(m.uid).m ? " 🔕 silenciado por você" : slVolOf(m.uid).v < 1 ? " 🔉 " + Math.round(slVolOf(m.uid).v * 100) + "%" : "") : ""}${m.share ? " 🖥 ao vivo" : m.cam ? " 📷 câmera" : ""}${st === "connecting" || st === "new" && sl.call && sl.call.pcs[m.uid] ? " conectando…" : st === "disconnected" ? " reconectando…" : st === "failed" ? ` <span class="sl-fail" title="${SL.noTurn ? "O site está sem servidor de apoio (TURN): em 4G ou redes com firewall a conexão direta não passa." : "Tentando de novo. Se não conectar, use Ajustes › Testar conexão."}">⚠ sem conexão${SL.noTurn ? " (rede bloqueia)" : ""}</span>` : ""}</small></div>`;
}

/* ---------- ajustes por pessoa (só para você) + adicionar amigo pela chamada ---------- */
function slVolOf(uid) { if (!sl.vol) { try { sl.vol = JSON.parse(localStorage.getItem("sl-vol") || "{}") } catch (e) { sl.vol = {} } } const o = sl.vol[uid]; return { v: o && typeof o.v === "number" ? o.v : 1, m: !!(o && o.m) } }
function slVolSet(uid, patch) {
  const n = { ...slVolOf(uid), ...patch };
  if (n.v >= 1 && !n.m) delete sl.vol[uid]; else sl.vol[uid] = n;
  try { localStorage.setItem("sl-vol", JSON.stringify(sl.vol)) } catch (e) { }
  const c = sl.call; if (c) for (const [k, e] of Object.entries(sl.vel)) if (k.startsWith(uid + ":")) { e.volume = n.v; e.muted = c.deaf || n.m }
  if (sl.open) slRenderVoice();
}
function slUserMenu(uid) {
  if (!sl.call || uid === user.id) return;
  const old = $("#sl-um"); if (old) old.remove();
  const d = document.createElement("div"); d.id = "sl-um"; d.className = "sl-ask-bg";
  const draw = () => {
    const pr = slP(uid), o = slVolOf(uid), rel = frRel(uid);
    let fb = "";
    if (rel && rel.status === "accepted") fb = `<p class="sl-um-f">✅ Vocês já são amigos</p>`;
    else if (rel && rel.requester === user.id) fb = `<p class="sl-um-f">⏳ Pedido de amizade enviado</p>`;
    else if (rel) fb = `<button class="btn" data-um="accept">Aceitar pedido de amizade</button>`;
    else fb = `<button class="btn" data-um="add">➕ Adicionar amigo</button>`;
    d.innerHTML = `<div class="sl-ask sl-um" role="dialog" aria-modal="true" aria-label="Opções de ${esc(slName(pr))}">
      <div class="sl-um-h"><span class="av lg">${avatar(pr.avatar)}</span><b>${esc(slName(pr))}</b></div>
      <label class="sl-um-v"><span>🔉 Volume (só para você) <output id="sl-um-o">${Math.round(o.v * 100)}%</output></span><input type="range" min="0" max="100" step="5" value="${Math.round(o.v * 100)}" data-um="vol" aria-label="Volume desta pessoa"></label>
      <button class="btn ghost" data-um="mute" aria-pressed="${o.m}">${o.m ? "🔊 Voltar a ouvir" : "🔕 Silenciar só para mim"}</button>
      ${fb}
      ${sl.lvl >= 1 && sl.lvl > slLvlGuess(sl.call.gid, uid) ? `<div class="sl-um-a"><small>Moderação</small><button class="btn ghost" data-um="amute">🔇 Mutar para todos</button><button class="btn danger" data-um="akick">🚫 Tirar da chamada</button></div>` : ""}
      <div class="acts"><button class="btn ghost" data-um="close">Fechar</button></div></div>`;
  };
  draw();
  d.addEventListener("input", e => { if (e.target.dataset.um === "vol") { const v = +e.target.value / 100; slVolSet(uid, { v }); const o = $("#sl-um-o"); if (o) o.textContent = Math.round(v * 100) + "%" } });
  d.addEventListener("click", async e => {
    if (e.target === d) { d.remove(); return }
    const b = e.target.closest("[data-um]"); if (!b) return; const a = b.dataset.um;
    if (a === "close") d.remove();
    else if (a === "mute") { slVolSet(uid, { m: !slVolOf(uid).m }); draw() }
    else if (a === "add") { b.disabled = true; await frDo(sb.from("friendships").insert({ addressee: uid }), "Pedido de amizade enviado!"); if (d.isConnected) draw() }
    else if (a === "amute") { slAdmSend(uid, "mute"); toast("Microfone silenciado."); }
    else if (a === "akick") { slAdmSend(uid, "kick"); toast("Removido da chamada."); d.remove() }
    else if (a === "accept") { const rel = frRel(uid); if (rel) { b.disabled = true; await frDo(sb.from("friendships").update({ status: "accepted" }).eq("id", rel.id), "Agora vocês são amigos!"); if (d.isConnected) draw() } }
  });
  document.body.appendChild(d); const f = d.querySelector("input"); if (f) f.focus();
}

/* ---------- ajustes de voz, sons, reações e atalhos (como no Discord) ---------- */
const SL_RX = ["👍", "😂", "❤️", "🔥", "👏", "😮"];
const slCfgDef = { mic: "", spk: "", cam: "", ns: true, ec: true, agc: true, ptt: false, key: "KeyV", sfx: true };
function slCfg() { if (!sl.cfg) { let o = {}; try { o = JSON.parse(localStorage.getItem("sl-cfg") || "{}") } catch (e) { } sl.cfg = { ...slCfgDef, ...o } } return sl.cfg }
function slCfgSet(p) { sl.cfg = { ...slCfg(), ...p }; try { localStorage.setItem("sl-cfg", JSON.stringify(sl.cfg)) } catch (e) { } }
function slAudioCons(plain) { const f = slCfg(); return { echoCancellation: f.ec, noiseSuppression: f.ns, autoGainControl: f.agc, ...(f.mic && !plain ? { deviceId: { ideal: f.mic } } : {}) } }
function slSink(el) { const f = slCfg(); if (f.spk && el && el.setSinkId) el.setSinkId(f.spk).catch(() => { }) }
function slSinkAll() { Object.values(sl.vel).forEach(slSink); slSink(sl.botEl) }
function slPttApply() { const c = sl.call; if (!c) return; const on = !c.muted && !c.deaf && (!slCfg().ptt || !!sl.ptt); c.local.getAudioTracks().forEach(t => t.enabled = on) }
async function slSwapMic() {
  const c = sl.call; if (!c) return;
  let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: slAudioCons(), video: false }) } catch (e) { toast("Não consegui usar esse microfone."); return }
  if (sl.call !== c) { s.getTracks().forEach(t => t.stop()); return }
  const nt = s.getAudioTracks()[0], old = c.local.getAudioTracks()[0];
  for (const p of Object.values(c.pcs)) for (const sd of p.pc.getSenders()) if (old && sd.track === old) sd.replaceTrack(nt).catch(() => { });
  c.local.getTracks().forEach(t => t.stop()); c.local = s; slWatch(user.id, s); slPttApply();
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
    if (k === "mic") slSwapMic();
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

/* ---------- DJ Enzola (bot de música) ----------
   Não existe servidor de áudio: quando alguém da chamada digita /tocar, todo mundo da sala recebe o aviso e cada aparelho
   toca a música sozinho (volume e mudo do bot são só seus). /sair (ou /parar) manda o bot embora para todos.
   Fontes: busca por nome no Audius (músicas completas, catálogo independente), senão prévia de 30 s do iTunes; ou link
   direto de arquivo de áudio (.mp3, .ogg, .m4a…). YouTube: busca por nome (função "ytbusca") ou link, tocado pelo player oficial embutido. Spotify não dá. */
const slBotPref = () => { if (!sl.botP) { try { sl.botP = JSON.parse(localStorage.getItem("sl-bot") || "{}") } catch (e) { sl.botP = {} } } return { v: typeof sl.botP.v === "number" ? sl.botP.v : 0.6, m: !!sl.botP.m } };
function slBotSavePref(p) { sl.botP = p; try { localStorage.setItem("sl-bot", JSON.stringify(p)) } catch (e) { } slBotApplyVol() }
function slBotApplyVol() {
  const c = sl.call, el = sl.botEl, p = slBotPref(), yp = sl.ytp;
  if (yp && yp.setVolume) { try { yp.setVolume(Math.round(Math.min(1, Math.max(0, p.v)) * 100)); if (p.m || (c && c.deaf)) yp.mute(); else yp.unMute() } catch (e) { } }
  if (!el) return; el.volume = Math.min(1, Math.max(0, p.v)); el.muted = p.m || !!(c && c.deaf) }
const slBotMine = () => { const b = sl.call && sl.call.bot; return b && b.by === user.id ? { id: b.id, url: b.url, yt: b.yt || undefined, title: b.title, by: b.by, byName: b.byName, at: b.at } : null };
const slBotAge = b => (Date.now() - (b.since || 0)) / 1000;
function slBotStop(keep) {
  const c = sl.call; slYtStop(); if (sl.botEl) { try { sl.botEl.pause(); sl.botEl.removeAttribute("src"); sl.botEl.load(); sl.botEl.remove() } catch (e) { } sl.botEl = null }
  if (c && c.bot) { c.botEnded = c.bot.id; c.bot = null }
  if (!keep && sl.open) slRenderVoice();
}
function slBotStart(b, late) {
  const c = sl.call; if (!c || !b) return;
  const yt = /^[\w-]{11}$/.test(String(b.yt || "")) ? String(b.yt) : "";
  if (yt) b = { ...b, url: "https://www.youtube.com/watch?v=" + yt };
  if (!/^https:\/\//i.test(b.url || "")) return;
  slBotStop(true);
  const bot = { id: String(b.id || "").slice(0, 40), url: b.url, yt: yt || undefined, title: String(b.title || "música").slice(0, 120), by: b.by, byName: String(b.byName || "alguém").slice(0, 40), at: b.at || Date.now(), since: Date.now() };
  c.bot = bot; c.botEnded = null;
  if (yt) { slYtStart(bot, late); if (bot.by === user.id) slTrack(); if (sl.open) slRenderVoice(); return }
  const el = document.createElement("audio"); el.preload = "auto"; el.src = bot.url; sl.botEl = el; slSink(el); slAudioBox().appendChild(el); slBotApplyVol();
  if (late) el.addEventListener("loadedmetadata", () => { const off = (Date.now() - bot.at) / 1000; if (off > 2 && isFinite(el.duration)) { if (off >= el.duration) { slBotEnded(bot.id); return } try { el.currentTime = off } catch (e) { } } }, { once: true });
  el.addEventListener("ended", () => slBotEnded(bot.id));
  el.addEventListener("error", () => { if (sl.call && sl.call.bot && sl.call.bot.id === bot.id) { if (bot.by === user.id) toast("Não consegui tocar essa música."); slBotEnded(bot.id) } });
  slPlay(el);
  if (bot.by === user.id) slTrack();
  if (sl.open) slRenderVoice();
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
  const off = late ? Math.max(0, Math.floor((Date.now() - bot.at) / 1000)) : 0;
  let failed = false;
  sl.ytp = new YT.Player("sl-yt-pl", {
    width: 200, height: 200, videoId: bot.yt,
    playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, modestbranding: 1, start: off, origin: location.origin },
    events: {
      onReady: e => {
        if (!alive()) return; slBotApplyVol();
        try {
          const d = e.target.getDuration(); if (off > 2 && d > 0 && off >= d) { slBotEnded(bot.id); return }
          const t = (e.target.getVideoData() || {}).title; if (t && t !== bot.title) { bot.title = t.slice(0, 120); box.querySelector(".sl-yt-t").textContent = "🎵 " + bot.title; slBotRender(true); if (mine) slTrack() }
          e.target.playVideo();
        } catch (er) { }
        setTimeout(() => { if (!alive() || !sl.ytp || !sl.ytp.getPlayerState) return; const s = sl.ytp.getPlayerState(); if (s !== 1 && s !== 3 && !failed) box.querySelector(".sl-yt-go").hidden = false }, 3500);
      },
      onStateChange: e => { if (!alive()) return; if (e.data === 0) slBotEnded(bot.id); else if (e.data === 1) { box.querySelector(".sl-yt-go").hidden = true; slBotApplyVol() } },
      onError: () => { failed = true; if (!alive()) return; if (mine) toast("Esse vídeo não pode ser tocado aqui (o dono bloqueou). Tente outra versão da música."); slBotEnded(bot.id) },
    },
  });
}
function slBotEnded(id) { const c = sl.call; if (!c || !c.bot || c.bot.id !== id) return; const mine = c.bot.by === user.id; slBotStop(); if (mine) slTrack() }
function slBotRender(force) {
  const bx = $("#sl-bot"), c = sl.call; if (!bx || !c) return;
  const b = c.bot, pf = slBotPref(), k = b ? b.id + "|" + pf.m : "";
  if (!force && bx.dataset.d === "1" && bx.dataset.k === k) return;
  bx.dataset.k = k; bx.dataset.d = "1";
  bx.innerHTML = b ? `<span class="sl-bot-i">🎧</span><div class="sl-bot-t"><b>🎵 ${esc(b.title)}</b><small>DJ Enzola · pedido por ${esc(b.by === user.id ? "você" : b.byName)}</small></div>
      <input type="range" min="0" max="100" step="5" value="${Math.round(pf.v * 100)}" data-bot="vol" aria-label="Volume do DJ Enzola (só para você)">
      <button class="iconbtn${pf.m ? " off" : ""}" data-sl="botmute" aria-pressed="${pf.m}" title="${pf.m ? "Ouvir o DJ Enzola" : "Silenciar o DJ Enzola (só para você)"}">${pf.m ? "🔇" : "🔊"}</button>
      <button class="btn ghost sm" data-sl="botstop" title="Mandar o DJ Enzola embora (/sair)">Sair</button>`
    : `<small class="muted">🎧 <b>DJ Enzola</b>: num canal de texto digite <b>/tocar nome da música</b>, <b>/tocar link do YouTube</b> ou <b>/tocar link.mp3</b> · <b>/sair</b> para parar</small>`;
}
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
    const v = r && r.items && r.items[0]; if (v) return { yt: v.id, title: `${v.title}${v.channel ? " — " + v.channel : ""}`.slice(0, 120) };
  } catch (e) { }
  try {
    const j = await slBotFetch("https://api.audius.co/v1/tracks/search?app_name=JogosEnzola&limit=8&query=" + encodeURIComponent(q));
    const t = ((j && j.data) || []).find(x => x && x.id && x.is_streamable !== false && !x.stream_conditions && !x.is_unlisted);
    if (t) return { url: "https://api.audius.co/v1/tracks/" + encodeURIComponent(t.id) + "/stream?app_name=JogosEnzola", title: `${t.title}${t.user && t.user.name ? " — " + t.user.name : ""}` };
  } catch (e) { }
  try {
    const j = await slBotFetch("https://itunes.apple.com/search?media=music&entity=song&limit=1&country=BR&term=" + encodeURIComponent(q));
    const t = j && j.results && j.results[0];
    if (t && t.previewUrl) return { url: t.previewUrl.replace(/^http:/, "https:"), title: `${t.trackName} — ${t.artistName} (prévia de 30 s)` };
  } catch (e) { }
  return null;
}
async function slBotCmd(kind, arg) {
  const c = sl.call;
  if (!c || c.gid !== sl.gid) { toast("Entre numa sala de voz deste grupo para usar o DJ Enzola."); return }
  const ch = sl.chans[c.gid];
  if (kind === "stop") {
    if (!c.bot) { toast("O DJ Enzola não está tocando nada."); return }
    const id = c.bot.id; slBotStop(); slTrack();
    try { ch.send({ type: "broadcast", event: "bot", payload: { from: user.id, room: c.room, t: c.t, act: "stop", id } }) } catch (e) { }
    toast("🎧 O DJ Enzola saiu da sala."); return
  }
  if (!arg) { toast("Digite o nome da música ou um link: /tocar nome da música"); return }
  toast("🔎 Procurando…");
  const r = await slBotResolve(arg);
  if (sl.call !== c) return;
  if (!r) { toast("Não achei essa música. Tente outro nome ou um link direto de áudio."); return }
  if (r.err) { toast(r.err); return }
  const bot = { id: Math.random().toString(36).slice(2, 10), url: r.yt ? "https://www.youtube.com/watch?v=" + r.yt : r.url, yt: r.yt || undefined, title: r.title, by: user.id, byName: nick(), at: Date.now() };
  slBotStart(bot);
  try { ch.send({ type: "broadcast", event: "bot", payload: { from: user.id, room: c.room, t: c.t, act: "play", bot } }) } catch (e) { }
  toast("🎵 Tocando: " + r.title.slice(0, 60));
}
function slBotEv(gid, d) {
  const c = sl.call; if (!c || !d || d.from === user.id || c.gid !== gid || d.room !== c.room) return;
  if (d.act === "play" && d.bot) slBotStart({ ...d.bot, by: d.from }, false);
  else if (d.act === "stop" && c.bot && (!d.id || d.id === c.bot.id)) { slBotStop(); toast("🎧 O DJ Enzola saiu da sala.") }
}

/* ---------- controles ---------- */
function slMute() {
  const c = sl.call; if (!c) return;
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
  Object.entries(sl.vel).forEach(([k, e]) => { if (k !== "me:vid") e.muted = c.deaf || slVolOf(k.split(":")[0]).m });
  slBotApplyVol(); slPill(); slTrack(); slSync(c.gid); slSave(); if (sl.open) { slRenderVoice(); slRenderBar() }
}
async function slShare() {
  const c = sl.call; if (!c) return;
  if (c.vidKind === "screen") return slVidStop();
  if (!slCanScreen()) { slAsk("📱 Tela do celular", "Os navegadores de celular (Android e iPhone) não deixam sites transmitirem a tela — é uma limitação do próprio sistema. No computador funciona normalmente.<br><br>Pelo celular você pode transmitir a <b>câmera</b> (frontal ou traseira).", "Transmitir câmera", () => slCam()); return }
  let s; try { s = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true }) } catch (e) { if (e && e.name !== "NotAllowedError" && e.name !== "AbortError") toast("Não consegui iniciar a transmissão de tela."); return }
  const v = s.getVideoTracks()[0]; if (v) { try { v.contentHint = "detail" } catch (e) { } }
  slVidStart(s, "screen");
}
async function slCam() {
  const c = sl.call; if (!c) return;
  if (c.vidKind === "cam") return slVidStop();
  let s; try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: c.facing, width: { ideal: 1280 }, height: { ideal: 720 }, ...(slCfg().cam && !slMobile() ? { deviceId: { ideal: slCfg().cam } } : {}) }, audio: false }) }
  catch (e) { toast(e && e.name === "NotAllowedError" ? "Permita o uso da câmera no navegador." : "Não encontrei uma câmera."); return }
  slVidStart(s, "cam");
}
function slVidStart(s, kind) {
  const c = sl.call; if (!c) { s.getTracks().forEach(t => t.stop()); return }
  if (c.vid) slVidStop(true);
  c.vid = s; c.vidKind = kind;
  const v = s.getVideoTracks()[0]; if (v) v.onended = () => { if (sl.call && sl.call.vid === s) slVidStop() };
  for (const p of Object.values(c.pcs)) if (p.added) s.getTracks().forEach(t => p.pc.addTrack(t, s));
  slTrack(); slSync(c.gid); if (sl.open) { slRenderVoice(); slRenderList() }
}
function slVidStop(quiet) {
  const c = sl.call; if (!c || !c.vid) return; const s = c.vid; c.vid = null; c.vidKind = null;
  for (const p of Object.values(c.pcs)) p.pc.getSenders().forEach(sn => { if (sn.track && s.getTracks().includes(sn.track)) { try { p.pc.removeTrack(sn) } catch (e) { } } });
  s.getTracks().forEach(t => t.stop()); if (sl.vel["me:vid"]) { sl.vel["me:vid"].remove(); delete sl.vel["me:vid"] }
  if (quiet) return;
  slTrack(); slSync(c.gid); if (sl.open) { slRenderVoice(); slRenderList() }
}
async function slFlip() {
  const c = sl.call; if (!c || c.vidKind !== "cam") return;
  c.facing = c.facing === "user" ? "environment" : "user";
  let s; try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: c.facing }, audio: false }) } catch (e) { toast("Não consegui trocar de câmera."); c.facing = c.facing === "user" ? "environment" : "user"; return }
  const nt = s.getVideoTracks()[0], old = c.vid;
  for (const p of Object.values(c.pcs)) p.pc.getSenders().forEach(sn => { if (sn.track && old.getVideoTracks().includes(sn.track)) sn.replaceTrack(nt).catch(() => { }) });
  old.getVideoTracks().forEach(t => { old.removeTrack(t); t.stop() }); old.addTrack(nt);
  nt.onended = () => { if (sl.call && sl.call.vid === old) slVidStop() };
  if (sl.vel["me:vid"]) { sl.vel["me:vid"].remove(); delete sl.vel["me:vid"] }
  const st = $("#sl-stage"); if (st) st.dataset.k = "";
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
  if (a === "srv") { sl.home = false; slPill(); if (v === sl.gid) { sl.pane = "list"; slRender(); return } sl.gid = v; sl.ch = "geral"; sl.pane = "list"; sl.draft = ""; sl.elsewhere = null; slEnter(v); slSync(v); slRender() }
  else if (a === "ir") { const [gid, room] = v.split("|"); slIr(gid, room) }
  else if (a === "ch") { sl.ch = v; sl.pane = "main"; const el = $("#salas .sl"); if (el) el.dataset.pane = "main"; slRenderList(); slRenderMain() }
  else if (a === "back") { sl.pane = "list"; const el = $("#salas .sl"); if (el) el.dataset.pane = "list" }
  else if (a === "newgroup") openNewGroup();
  else if (a === "manage") openGroup(sl.gid);
  else if (a === "join") slJoin(sl.ch);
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
  else if (a === "botmute") { const pf = slBotPref(); slBotSavePref({ ...pf, m: !pf.m }); slBotRender(true) }
  else if (a === "botstop") slBotCmd("stop")
  else if (a === "nowatch" || a === "watch") { const c = sl.call; if (c) { c.nowatch = c.nowatch || {}; if (a === "nowatch") c.nowatch[v] = true; else { delete c.nowatch[v]; const vd = Object.entries(sl.vel).find(([k, e]) => k.startsWith(v + ":") && e.tagName === "VIDEO"); if (vd) slPlay(vd[1]) } const st = $("#sl-stage"); if (st) st.dataset.k = ""; slRenderVoice() } }
  else if (a === "kick") { const el = sl.elsewhere, ch = el && sl.chans[el.gid]; if (ch) { try { ch.send({ type: "broadcast", event: "kick", payload: { from: user.id, dev: SL_DEV, target: el.dev } }) } catch (er) { } sl.hide[user.id + ":" + el.t] = true; sl.elsewhere = null; slSync(el.gid); toast("Pedido enviado para o outro aparelho.") } }
  else if (a === "fs") { const f = b.closest("figure"), vd = f && f.querySelector("video"); if (vd) { const go = vd.requestFullscreen || vd.webkitRequestFullscreen || vd.webkitEnterFullscreen; if (go) { const r = go.call(vd); if (r && r.catch) r.catch(() => { }) } } }
});
document.addEventListener("submit", e => { if (e.target.id === "sl-form") { e.preventDefault(); slSendMsg() } });
document.addEventListener("keydown", e => { if (e.target.id === "sl-in" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); slSendMsg() } });
document.addEventListener("input", e => { if (e.target.id === "sl-in") sl.draft = e.target.value; else if (e.target.dataset && e.target.dataset.bot === "vol") slBotSavePref({ ...slBotPref(), v: +e.target.value / 100 }) });
// fechar a aba / sair do app: avisa os outros na hora (pagehide funciona também no iPhone)
window.addEventListener("pagehide", e => { if (!e.persisted && sl.call) slLeave(true, true) });
/* ao mudar a lista de grupos (criar/sair/excluir) a aba atualiza */
function slGroupsChanged() {
  if (sl.call && !fr.groups.find(g => g.id === sl.call.gid)) slLeave(true);
  Object.keys(sl.chans).forEach(id => { if (!fr.groups.find(g => g.id === id)) slDrop(id) }); if (sl.open) slRevive();
  if (sl.open) { if (!fr.groups.length) sl.home = true; if (!fr.groups.find(g => g.id === sl.gid)) { sl.gid = (fr.groups[0] || {}).id || null; sl.ch = "geral"; if (sl.gid) slEnter(sl.gid) } slRender() }
}
function slReset() {
  if (sl.call) slLeave(true);
  for (const g of Object.keys(sl.chans)) { try { sb.removeChannel(sl.chans[g]) } catch (e) { } }
  if (sl.tch) { try { sb.removeChannel(sl.tch.c) } catch (e) { } }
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
