/* Jogos Enzola — chat dos grupos (canais de texto): histórico por canal, não lidas, responder, editar, apagar, reagir,
   fotos, menções, lista de membros e convite por link. As salas de voz ficam em salas.js (o estado "sl" é o mesmo).
   Banco: grupos-chat.sql. Sem ele o chat continua funcionando como antes, só com ler, enviar e apagar as próprias. */
const SLC_PAGE = 50;
const slK = (gid, cid) => gid + "|" + cid;
const slCur = () => slK(sl.gid, sl.ch);
const slFirst = gid => (slCh(gid).text[0] || {}).id;
const slWide = () => window.matchMedia("(min-width:761px)").matches;
const slWideMem = () => window.matchMedia("(min-width:1100px)").matches;
const slDraft = k => sl.drafts[k || slCur()] || (sl.drafts[k || slCur()] = { t: "" });
const slFind = id => { for (const l of Object.values(sl.msgs)) { const m = l.find(x => x.id === id); if (m) return m } return sl.quo[id] || null };

/* ---------- não lidas, por canal ---------- */
const slReadK = () => "sl-read:" + (user ? user.id : "");
function slReadMap() { try { return JSON.parse(localStorage.getItem(slReadK()) || "{}") } catch (e) { return {} } }
function slReadSave(m) { try { localStorage.setItem(slReadK(), JSON.stringify(m)) } catch (e) { } }
/* mensagem antiga pode não ter canal: conta no primeiro canal de texto do grupo (chave "") */
function slGunCh(gid, cid) { const o = (sl.gun || {})[gid] || {}; return (o[cid] || 0) + (cid === slFirst(gid) ? o[""] || 0 : 0) }
function slGun(gid) { const o = (sl.gun || {})[gid] || {}; return sl.cd[gid] ? sl.cd[gid].text.reduce((a, c) => a + slGunCh(gid, c.id), 0) : Object.values(o).reduce((a, x) => a + x, 0) }
function slGunTotal() { return Object.keys(sl.gun || {}).filter(id => !slMudo(id) && fr.groups.some(g => g.id === id)).reduce((a, id) => a + slGun(id), 0) }
function slGunPaint() {
  if (typeof updateBadge === "function") updateBadge();
  if (sl.open && !sl.home) slRenderList();
}
function slMarkRead(gid, cid) {
  if (!gid || !cid) return; const m = slReadMap(), t = new Date().toISOString(), first = cid === slFirst(gid);
  m[slK(gid, cid)] = t; if (first) m[slK(gid, "")] = t; slReadSave(m);
  if (slGunCh(gid, cid)) { const o = sl.gun[gid]; delete o[cid]; if (first) delete o[""]; slGunPaint() }
}
/* a pessoa está mesmo olhando para este canal? No celular a conversa só aparece depois de tocar no canal */
const slViewing = (gid, cid) => sl.open && !sl.home && sl.gid === gid && sl.ch === cid && typeof tab !== "undefined" && tab === "salas" && !document.hidden && (sl.pane === "main" || slWide());
function slSeen() { if (sl.gid && slIsText(sl.ch) && sl.loaded[slCur()] === true && slViewing(sl.gid, sl.ch)) slMarkRead(sl.gid, sl.ch) }
async function slGunLoad() {
  if (!user || !sb || !fr.groups || !fr.groups.length || (sl.gunAt && Date.now() - sl.gunAt < 30000)) return; sl.gunAt = Date.now(); sl.gun = sl.gun || {};
  const m = slReadMap(), now = new Date().toISOString(), min = new Date(Date.now() - 14 * 864e5).toISOString();
  await Promise.all(fr.groups.map(async g => {
    if (!m[g.id]) { m[g.id] = now; return }   // primeira vez: começa do zero (a data do grupo vale para os canais nunca abertos)
    const lido = cid => { const r = m[slK(g.id, cid || "")] || m[g.id]; return r > min ? r : min };
    const ks = Object.keys(m).filter(k => k.startsWith(g.id + "|")).map(k => m[k]), since = [m[g.id], ...ks].sort()[0];
    try {
      const { data, error } = await sb.from("group_messages").select("channel_id,created_at").eq("group_id", g.id).neq("user_id", user.id).gt("created_at", since > min ? since : min).order("created_at", { ascending: false }).limit(300);
      if (error) return; const o = {}; (data || []).forEach(x => { if (x.created_at > lido(x.channel_id)) o[x.channel_id || ""] = (o[x.channel_id || ""] || 0) + 1 }); sl.gun[g.id] = o;
    } catch (e) { }
  }));
  const at = slReadMap(); for (const k in at) if (!m[k] || at[k] > m[k]) m[k] = at[k];   // algo foi lido enquanto buscava
  slReadSave(m); slSeen(); slGunPaint();
}
function slGunSub() {
  if (sl.gunCh || !user || !sb) return;
  sl.gunCh = sb.channel("gm-all-" + user.id).on("postgres_changes", { event: "INSERT", schema: "public", table: "group_messages" }, p => {
    const m = p.new; if (!m || m.user_id === user.id || !fr.groups.some(g => g.id === m.group_id)) return;
    if (typeof mpGrupoMsg === "function") mpGrupoMsg(m);
    if (slViewing(m.group_id, slMsgCh(m, m.group_id))) { slMarkRead(m.group_id, sl.ch); return }
    sl.gun = sl.gun || {}; const o = sl.gun[m.group_id] = sl.gun[m.group_id] || {}, k = m.channel_id || ""; o[k] = (o[k] || 0) + 1; slGunPaint();
  }).subscribe();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) slSeen() });

/* ---------- silenciar o grupo por um tempo (vale em todos os aparelhos; o servidor também segura os avisos) ---------- */
const slMudo = gid => { const t = (setting("gmute", {}) || {})[gid]; return !!t && new Date(t) > Date.now() ? t : "" };
async function slMudar(gid, horas) {   // 0 = voltar ao normal, -1 = até a pessoa religar
  const o = {}, m = setting("gmute", {}) || {}; for (const k in m) if (k !== gid && new Date(m[k]) > Date.now()) o[k] = m[k];
  if (horas) o[gid] = horas < 0 ? "2999-01-01T00:00:00.000Z" : new Date(Date.now() + horas * 36e5).toISOString();
  // o salvamento junta as mudanças de outros aparelhos: "voltar ao normal" grava uma data passada em vez de só tirar a chave
  else o[gid] = "2000-01-01T00:00:00.000Z";
  const ok = await saveProfile({ settings: { ...((profile && profile.settings) || {}), gmute: o } }); if (ok === false) return; toast(horas ? "Grupo silenciado." : "Avisos do grupo ligados."); slGunPaint(); if (typeof mpBadge === "function") mpBadge();
}
const slMudoTxt = gid => { const t = slMudo(gid); if (!t) return ""; const d = new Date(t); return d.getFullYear() > 2900 ? "até você religar" : `até ${d.toDateString() === new Date().toDateString() ? "" : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + ", "}${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}` };

/* ---------- último grupo e canal abertos (neste aparelho) ---------- */
const slLastK = () => "sl-last:" + (user ? user.id : "");
function slLast() { try { return JSON.parse(localStorage.getItem(slLastK()) || "{}") || {} } catch (e) { return {} } }
function slLastSave() { if (!sl.gid || sl.wantCh) return; const o = slLast(); o.g = sl.gid; o.c = { ...(o.c || {}), [sl.gid]: sl.ch }; try { localStorage.setItem(slLastK(), JSON.stringify(o)) } catch (e) { } }
/* troca de grupo já apontando para o canal onde a pessoa parou; se a lista de canais ainda não chegou, guarda o desejo */
function slGoGroup(gid, ch) {
  sl.gid = gid; ch = ch || (slLast().c || {})[gid] || ""; const d = sl.cd[gid]; sl.wantCh = null;
  if (d && [...d.text, ...d.voice].some(c => c.id === ch)) sl.ch = ch;
  else { sl.ch = d ? d.text[0].id : "geral"; if (ch && !d) sl.wantCh = ch }
}

/* ---------- carregar ---------- */
const slBody = b => typeof hateCheck === "function" && !(typeof hmAdm !== "undefined" && hmAdm) && hateCheck(b) ? "🚫 mensagem removida (conteúdo de ódio)" : b;
function slMsgQuery(gid, cid) {
  const q = sb.from("group_messages").select("*").eq("group_id", gid);
  return cid === "geral" ? q : cid === slFirst(gid) ? q.or(`channel_id.is.null,channel_id.eq.${cid}`) : q.eq("channel_id", cid);
}
async function slLoadMsgs(gid, cid, older) {
  const k = slK(gid, cid), had = sl.msgs[k] || []; if (sl.lding[k]) return; sl.lding[k] = 1;
  let r; try { let q = slMsgQuery(gid, cid); if (older && had[0]) q = q.lt("created_at", had[0].created_at); r = await q.order("created_at", { ascending: false }).limit(SLC_PAGE) } catch (e) { r = { error: e } }
  delete sl.lding[k];
  if (r.error) {
    if (older || sl.loaded[k] === true) { if (older) toast("Não foi possível carregar as mensagens anteriores."); return }
    sl.loaded[k] = "erro"; if (k === slCur()) slRenderMsgs(true);
    setTimeout(() => { if (sl.loaded[k] === "erro") { delete sl.loaded[k]; if (k === slCur()) slLoadMsgs(gid, cid) } }, 8000); return;
  }
  const page = (r.data || []).reverse(), ids = new Set(page.map(m => m.id));
  if (older) { sl.msgs[k] = [...page.filter(m => !had.some(x => x.id === m.id)), ...had]; sl.more[k] = page.length >= SLC_PAGE }
  else {
    // recarregou depois de uma queda: mantém o histórico já aberto se as duas pontas se encontram
    const cola = page.length >= SLC_PAGE && had.some(m => ids.has(m.id)); sl.msgs[k] = cola ? [...had.filter(m => !ids.has(m.id) && m.created_at < page[0].created_at), ...page] : page;
    if (!cola) sl.more[k] = page.length >= SLC_PAGE;
  }
  sl.loaded[k] = true; if (!older) slFixLoad(gid, cid);
  await slExtras(page);
  if (k !== slCur()) return;
  const box = $("#sl-msgs"), h = box ? box.scrollHeight : 0, t = box ? box.scrollTop : 0;
  slRenderMsgs(!older && !had.length); if (older && box) box.scrollTop = t + box.scrollHeight - h;
}
/* reações e as mensagens citadas que não estão na página carregada */
async function slExtras(list) {
  const falta = [...new Set(list.map(m => m.reply_to).filter(id => id && !slFind(id)))];
  const [a] = await Promise.all([slRxLoad(list.map(m => m.id)),
    falta.length ? sb.from("group_messages").select("*").in("id", falta).then(r => (r.data || []).forEach(m => sl.quo[m.id] = m), () => { }) : null]);
  return a;
}
/* também serve de teste: se a tabela não existe, o SQL novo ainda não foi rodado e os botões novos ficam escondidos */
async function slRxLoad(ids) {
  try {
    const r = await sb.from("group_msg_reactions").select("message_id,user_id,emoji").in("message_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
    if (r.error) { if (/PGRST205|42P01/.test(r.error.code || "") || /find the table|does not exist/i.test(r.error.message || "")) sl.chatOk = false; return }
    sl.chatOk = true; ids.forEach(id => delete sl.rx[id]);
    (r.data || []).forEach(x => { const o = sl.rx[x.message_id] = sl.rx[x.message_id] || {}; (o[x.emoji] = o[x.emoji] || []).push(x.user_id) });
  } catch (e) { }
}
function slTextSub(gid) {
  if (sl.tch && sl.tch.gid === gid) return;
  if (sl.tch) sb.removeChannel(sl.tch.c);
  const f = { schema: "public", table: "group_messages", filter: `group_id=eq.${gid}` };
  const c = sb.channel("gm-" + gid).on("postgres_changes", { event: "INSERT", ...f }, p => slPush(p.new)).on("postgres_changes", { event: "UPDATE", ...f }, p => slUpd(p.new))
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "group_messages" }, p => { if (p.old && p.old.id) slGone(p.old.id) })
    .subscribe(st => { if (st === "SUBSCRIBED" && sl.tch && sl.tch.gid === gid && sl.tch.n++) { for (const k of Object.keys(sl.loaded)) if (k.startsWith(gid + "|") && k !== slCur()) { delete sl.loaded[k]; delete sl.msgs[k] } if (sl.gid === gid && slIsText(sl.ch)) slLoadMsgs(gid, sl.ch) } });   // reconectou: busca o que chegou enquanto estava fora
  sl.tch = { gid, c, n: 0 };
}
function slPush(m) {
  if (!m || !m.group_id) return;
  const cid = slMsgCh(m, m.group_id), k = slK(m.group_id, cid); if (sl.loaded[k] !== true) return;
  const l = sl.msgs[k] = sl.msgs[k] || []; if (l.some(x => x.id === m.id)) return; l.push(m);
  if (m.reply_to && !slFind(m.reply_to)) slExtras([m]).then(() => { if (k === slCur()) slRenderMsgs(false) });
  if (k !== slCur()) return;
  slRenderMsgs(m.user_id === user.id, m.user_id !== user.id); slSeen();
}
function slUpd(m) { if (!m) return; slFixMuda(m); for (const k in sl.msgs) { const i = sl.msgs[k].findIndex(x => x.id === m.id); if (i >= 0) { sl.msgs[k][i] = { ...sl.msgs[k][i], ...m }; if (k === slCur()) slRenderMsgs(false) } } if (sl.quo[m.id]) sl.quo[m.id] = m }
function slGone(id) { for (const k in sl.fix || {}) if (sl.fix[k].some(x => x.id === id)) { sl.fix[k] = sl.fix[k].filter(x => x.id !== id); slFixPinta() } for (const k in sl.msgs) if (sl.msgs[k].some(m => m.id === id)) { sl.msgs[k] = sl.msgs[k].filter(m => m.id !== id); if (k === slCur()) slRenderMsgs(false) } delete sl.quo[id]; delete sl.rx[id] }

/* ---------- mostrar ---------- */
/* @Enzola: a IA do site responde no grupo quando o dono liga (coluna groups.ia, arquivo ia.sql) */
const slIaOn = gid => { const g = fr.groups.find(x => x.id === gid); return !!(g && g.ia) }, slNmM = m => m && m.ia ? "Enzola" : slName(slP(m.user_id)), SL_IA_AV = `<img src="ia-enzola.webp" alt="">`;
async function slIaResp(m) {
  const k = slCur(); sl.iaW = { ...(sl.iaW || {}), [k]: 1 }; slCtx();
  try { const r = await IAE.pede("grupo", { grupo: m.group_id, canal: m.channel_id || "geral", id: m.id, guia: window.IAG ? IAG.guia(m.body) : undefined }); if (r.msg) slPush(r.msg) } catch (e) { toast(e.message) }
  delete sl.iaW[k]; slCtx();
}
function slIaResumo() {
  const H = [["6 horas", 6], ["24 horas", 24], ["3 dias", 72]]; modalShell(`<h2>O que eu perdi?</h2><p class="muted">A IA resume este canal só para você.</p><div class="tl-mn" id="sl-iar">${H.map(([t, h]) => `<button data-h="${h}">Últimas ${t}</button>`).join("").replace("Últimas 3 dias", "Últimos 3 dias")}</div>`); const gid = sl.gid, ch = sl.ch;
  $("#sl-iar").onclick = async e => { const b = e.target.closest("[data-h]"); if (!b) return; const x = $("#sl-iar"); x.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Lendo a conversa…</div>`; let h; try { const r = await IAE.pede("resumo", { grupo: gid, canal: ch, desde: new Date(Date.now() - b.dataset.h * 36e5).toISOString() }); h = `<div class="dc-iar">${IAE.md(r.text)}</div><p class="muted">${r.n} mensagens lidas. A IA pode errar.</p>` } catch (er) { h = `<p class="muted">${esc(er.message)}</p>` } if (x.isConnected) x.innerHTML = h };
}
/* se alguém do grupo já usa o nome "enzola", a IA atende por @ia */
const slIaNm = gid => slUsers(gid).enzola === "ia" ? "Enzola" : "ia";
const slMembers = gid => fr.members.filter(m => m.group_id === gid).map(m => slP(m.user_id)).filter(p => p && p.user_id);
const slUsers = gid => { const o = {}; slMembers(gid).forEach(p => { if (p.username) o[p.username.toLowerCase()] = p.user_id }); if (slIaOn(gid)) { o.enzola = o.enzola || "ia"; o.ia = o.ia || "ia" } return o };
/* texto da mensagem: endereços viram links e @usuario de quem é do grupo fica destacado. Tudo o mais é escapado */
function slRich(t, users) {
  const at = s => esc(s).replace(/(^|[^\w.@-])@([\w.\-]+)/g, (all, a, u) => { const n = u.replace(/[.\-]+$/, ""), id = users[n.toLowerCase()]; return id ? `${a}<span class="sl-at${id === user.id ? " eu" : ""}">@${n}</span>${u.slice(n.length)}` : all });
  let out = "", i = 0; const re = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi; let m;
  while ((m = re.exec(t))) {
    let u = m[0].replace(/[.,;:!?'…]+$/, ""); while (/[)\]]$/.test(u) && !/[(\[]/.test(u)) u = u.slice(0, -1);
    let h = ""; try { h = new URL(/^www\./i.test(u) ? "https://" + u : u).href } catch (e) { }
    out += at(t.slice(i, m.index)) + (h ? `<a href="${esc(h)}"${h.startsWith(location.origin + "/") ? "" : ` target="_blank" rel="noopener noreferrer nofollow"`}>${esc(u.length > 70 ? u.slice(0, 67) + "…" : u)}</a>` : esc(u)); i = m.index + u.length; re.lastIndex = i;
  }
  return out + at(t.slice(i));
}
const slImgOk = u => /^https:\/\/[a-z0-9.-]+\/storage\/v1\/object\/public\/social\/[\w-]+\/[\w.-]+$/i.test(u || "");
const slResumo = m => m.body ? slBody(typeof msgPlain === "function" ? msgPlain(m.body) : m.body).replace(/\s+/g, " ").slice(0, 90) : "Foto";
function slDay(d) {
  const z = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()), n = Math.round((z(new Date()) - z(d)) / 864e5);
  return n === 0 ? "Hoje" : n === 1 ? "Ontem" : d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", ...(d.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) });
}
function slCanDel(m) { return m.user_id === user.id || (sl.chatOk && (sl.glv[m.group_id] || 0) > slLvlGuess(m.group_id, m.user_id)) }
function slActs(m) {
  if (sl.rxOn === m.id) return `<div class="sl-ma" role="group" aria-label="Escolher reação" data-emo>${SL_RX.map(e => `<button data-sl="mrx:${m.id}|${e}" aria-label="Reagir ${e}">${e}</button>`).join("")}</div>`;
  const b = (a, i, t, x = "") => `<button data-sl="${a}:${m.id}" title="${t}" aria-label="${t}"${x}>${i}</button>`;
  const l = (sl.chatOk ? b("mpick", "😀", "Reagir") + b("mrep", "↩", "Responder") + (m.user_id === user.id && !m.ia ? b("medit", ic("pencil"), "Editar") : "") : "") + (sl.fixOk && slSouMod(m.group_id) ? b("mfix", ic("bookmark"), m.pinned_at ? "Desafixar" : "Fixar", m.pinned_at ? ' class="on"' : "") : "") + (slCanDel(m) ? sl.delOn === m.id ? b("mdel", "Apagar?", "Confirmar: apagar mensagem", ' class="sure"') : b("mdel", ic("trash"), "Apagar") : "");
  return l ? `<div class="sl-ma">${l}</div>` : "";
}
function slRenderMsgs(scroll, nova) {
  const box = $("#sl-msgs"); if (!box) return; const k = slCur(), list = sl.msgs[k] || [], st = sl.loaded[k];
  const atEnd = scroll || box.scrollHeight - box.scrollTop - box.clientHeight < 80, vazio = h => { box.innerHTML = h };
  if (!st) return vazio(`<div class="sl-empty">${typeof hippoLoad === "function" ? hippoLoad("Carregando mensagens…") : "Carregando mensagens…"}</div>`);
  if (st === "erro") return vazio(`<p class="muted sl-empty">Não foi possível carregar as mensagens. Tentando de novo…</p>`);
  if (!list.length) return vazio(`<div class="sl-empty sl-hi"><img src="hipopotamo.webp" alt=""><b>Ninguém falou ainda</b><span class="muted">Mande um oi ou um meme para começar.</span></div>`);
  const users = slUsers(sl.gid), foc = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.sl : null; let last = null, lastT = 0, day = "";
  box.innerHTML = (sl.more[k] ? `<button class="btn ghost sm sl-old" data-sl="old">${sl.lding[k] ? "Carregando…" : "Ver mensagens anteriores"}</button>` : "") + list.map(m => {
    const t = new Date(m.created_at), p = slP(m.user_id), d = slDay(t), novoDia = d !== day, q = m.reply_to && slFind(m.reply_to), quem = m.ia ? "ia" : m.user_id, head = novoDia || !!m.reply_to || last !== quem || t - lastT > 5 * 60000; last = quem; lastT = +t; day = d;
    const hh = t.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), rx = sl.rx[m.id] || {}, pub = figHTML(m.body) || (typeof hmPostMsg === "function" ? hmPostMsg(m.body) : null), txt = slRich(slBody(pub ? msgPlain(m.body) : m.body || ""), users), eu = m.user_id !== user.id && txt.includes('class="sl-at eu"') || q && !q.ia && q.user_id === user.id && (m.ia || m.user_id !== user.id);
    return `${novoDia ? `<div class="sl-day"><span>${d}</span></div>` : ""}<div class="sl-m${head ? " head" : ""}${m.ia ? " ia" : (m.user_id === user.id ? " me" : "") + (figId(m.body) ? "" : balCls(p.avatar))}${eu ? " eu" : ""}${sl.msgOn === m.id || sl.rxOn === m.id || sl.delOn === m.id ? " on" : ""}" data-mid="${m.id}">${head ? `<span class="av sm">${m.ia ? SL_IA_AV : avatar(p.avatar)}</span>` : `<time class="sl-hh">${hh}</time>`}<div class="sl-mb">
      ${m.reply_to ? q ? `<button class="sl-q" data-sl="mgo:${q.id}">↩ <b>${esc(slNmM(q))}</b> <span data-emo>${esc(slResumo(q))}</span></button>` : `<span class="sl-q">↩ mensagem apagada</span>` : ""}
      ${head ? `<b${m.ia ? "" : nmCls(p.avatar)}>${esc(slNmM(m))}</b>${m.ia ? ` <span class="sl-iat">IA</span>` : ""} <small class="muted">${hh}</small>` : ""}${m.body && !figId(m.body) ? `<p>${txt}${m.edited_at ? ` <small class="muted">(editada)</small>` : ""}</p>` : ""}${pub || ""}
      ${slImgOk(m.image) ? `<button class="sl-img" data-sl="mimg:${m.id}" aria-label="Abrir foto"><img src="${esc(m.image)}" alt="Foto enviada por ${esc(slName(p))}" loading="lazy"></button>` : ""}
      ${Object.keys(rx).length ? `<div class="sl-rxs" data-emo>${SL_RX.filter(e => rx[e]).map(e => `<button class="${rx[e].includes(user.id) ? "on" : ""}" data-sl="mrx:${m.id}|${e}" aria-pressed="${rx[e].includes(user.id)}" title="${esc(rx[e].map(u => u === user.id ? "Você" : slName(slP(u))).join(", "))}">${e} ${rx[e].length}</button>`).join("")}</div>` : ""}</div>${slActs(m)}</div>`;
  }).join("");
  if (foc) { const f = box.querySelector(`[data-sl="${CSS.escape(foc)}"]`); if (f) f.focus({ preventScroll: true }) }
  if (atEnd) box.scrollTop = box.scrollHeight;
  const dn = $("#sl-down"); if (dn) dn.hidden = atEnd || !(nova || !dn.hidden);
}
document.addEventListener("scroll", e => {
  const b = e.target; if (!b || b.id !== "sl-msgs") return;
  if (b.scrollTop < 120 && sl.more[slCur()] && !sl.lding[slCur()] && b.scrollHeight > b.clientHeight + 200) slLoadMsgs(sl.gid, sl.ch, true);
  if (b.scrollHeight - b.scrollTop - b.clientHeight < 80) { const d = $("#sl-down"); if (d) d.hidden = true }
}, true);
/* foto que termina de carregar aumenta a conversa: quem estava no fim continua no fim */
document.addEventListener("load", e => { const b = $("#sl-msgs"); if (b && e.target.tagName === "IMG" && b.contains(e.target) && b.scrollHeight - b.scrollTop - b.clientHeight < e.target.offsetHeight + 120) b.scrollTop = b.scrollHeight }, true);

/* ---------- escrever ---------- */
function slChatHTML() {
  const n = esc(slTextName());
  const lista = `<div id="sl-pins"></div><div class="sl-msgs" id="sl-msgs" aria-live="polite"></div><button class="btn sm sl-down" id="sl-down" data-sl="down" hidden>Novas mensagens ↓</button>`;
  if (ehConv()) return lista + `<div class="sl-form sl-conv"><span>Convidados só leem o chat.</span><button class="btn sm" data-cv-conta>Criar conta para escrever</button></div>`;
  return `${lista}
    <form class="sl-form" id="sl-form"><div id="sl-ctx"></div><div class="sl-fr"><button type="button" class="iconbtn" id="sl-pic" data-sl="pic" title="Enviar foto" aria-label="Enviar foto"${sl.chatOk ? "" : " hidden"}>${ic("image")}</button>${figBtn("sl")}<textarea id="sl-in" rows="1" maxlength="1000" autocomplete="off" placeholder="Mensagem em #${n}" aria-label="Mensagem em ${n}">${esc(slDraft().t)}</textarea><button class="btn" id="sl-send" aria-label="Enviar">${ic("send")}</button></div><input type="file" id="sl-file" accept="image/*" hidden></form>`;
}
function slGrow() { const i = $("#sl-in"); if (!i) return; i.style.height = "auto"; i.style.height = Math.min(140, i.scrollHeight + 2) + "px" }
/* faixa acima do campo: respondendo, editando ou foto escolhida */
function slCtx() {
  const b = $("#sl-ctx"); if (!b) return; const d = slDraft(), m = d.edit || d.reply ? slFind(d.edit || d.reply) : null;
  const pic = $("#sl-pic"); if (pic) pic.hidden = !sl.chatOk || !!d.edit;
  b.innerHTML = (sl.iaW && sl.iaW[slCur()] ? `<div class="sl-cx" role="status"><span>Enzola está escrevendo…</span></div>` : "") + (m ? `<div class="sl-cx"><span>${d.edit ? "Editando a mensagem" : `Respondendo a <b>${esc(slNmM(m))}</b>`}</span><small data-emo>${esc(slResumo(m))}</small><button type="button" class="iconbtn" data-sl="cxx" aria-label="Cancelar">${ic("x")}</button></div>` : "")
    + (d.img ? `<div class="sl-cx"><img src="${d.img.url}" alt="Foto escolhida"><span>Foto pronta para enviar</span><button type="button" class="iconbtn" data-sl="cximg" aria-label="Tirar a foto">${ic("x")}</button></div>` : "");
}
function slCxOff() { const d = slDraft(), ed = d.edit; delete d.edit; delete d.reply; if (ed) { d.t = d.antes || ""; delete d.antes; const i = $("#sl-in"); if (i) i.value = d.t; slGrow() } slCtx() }
function slPicSet(f) {
  if (!f || !/^image\//.test(f.type) || !sl.chatOk || !slIsText(sl.ch) || slDraft().edit) return; const d = slDraft();
  if (d.img) URL.revokeObjectURL(d.img.url); d.img = { f, url: URL.createObjectURL(f) }; slCtx(); const i = $("#sl-in"); if (i) i.focus();
}
function slEdit(m) { const d = slDraft(), i = $("#sl-in"); if (!i || !m) return; if (!d.edit) d.antes = d.t; delete d.reply; d.edit = m.id; d.t = i.value = m.body || ""; slCtx(); slGrow(); i.focus(); i.setSelectionRange(i.value.length, i.value.length) }
async function slSendMsg() {
  const i = $("#sl-in"); if (!i || !sl.gid || sl.sending) return; const k = slCur(), gid = sl.gid, cid = sl.ch, d = { ...slDraft() }, body = i.value.trim();
  if (d.edit) { const m = slFind(d.edit); if (!m) { slCxOff(); return } if (body === m.body) { slCxOff(); return } if (!body && !m.image) { toast("A mensagem não pode ficar vazia. Para tirar, use Apagar."); return } }
  else if (!body && !d.img) return;
  if (typeof hateCheck === "function" && hateCheck(body)) { toast(HATE_MSG); return }
  const cmd = !d.edit && !d.img && body.match(/^[\/!](tocar|play|pular|pausar|sair|parar|stop)\b\s*(.*)$/i);
  if (cmd) { sl.drafts[k] = { t: "" }; i.value = ""; slGrow(); slCtx(); const c = cmd[1].toLowerCase(); slBotCmd(/tocar|play/.test(c) ? "play" : c === "pular" ? "skip" : c === "pausar" ? "pause" : "stop", cmd[2].trim()); return }   // comandos do DJ não viram mensagem
  // o campo é liberado na hora; se der erro o texto volta para o mesmo canal
  sl.sending = true; sl.drafts[k] = { t: d.edit ? d.antes || "" : "" }; i.value = sl.drafts[k].t; slGrow(); slCtx(); const bt = $("#sl-send"); if (bt) bt.disabled = true;
  let err = null, data = null, up = null;
  try {
    if (d.edit) { const r = await sb.rpc("msg_editar", { p_id: d.edit, p_body: body }); err = r.error; if (!err) slUpd({ ...slFind(d.edit), body, edited_at: r.data || new Date().toISOString() }) }
    else {
      if (d.img) up = await hmUpload(await hmResize(d.img.f, 1600));
      const r = await sb.from("group_messages").insert({ group_id: gid, body, ...(cid !== "geral" ? { channel_id: cid } : {}), ...(d.reply ? { reply_to: d.reply } : {}), ...(up ? { image: up } : {}) }).select().single(); err = r.error; data = r.data;
    }
  } catch (e) { err = e }
  sl.sending = false; { const b2 = $("#sl-send"); if (b2) b2.disabled = false }
  if (err) {
    if (up) hmRemoveFile(up);
    if (!slDraft(k).t || d.edit) { sl.drafts[k] = { ...d, t: body }; if (k === slCur()) { const j = $("#sl-in"); if (j) j.value = body; slGrow(); slCtx() } }
    toast(typeof isHateErr === "function" && isHateErr(err) ? HATE_MSG : typeof HM_COTA !== "undefined" && err.message === HM_COTA ? HM_COTA : d.img ? "Não foi possível enviar a foto. Tente de novo." : d.edit ? "Não foi possível editar a mensagem." : "Não foi possível enviar a mensagem."); return;
  }
  if (d.img) URL.revokeObjectURL(d.img.url);
  if (data) { slPush(data); const mt = /(^|[^\w.@-])@(enzola|ia)(?![\w-])/i.exec(body); if (mt && window.IAE && slUsers(gid)[mt[2].toLowerCase()] === "ia") slIaResp(data) }
}
async function slDelMsg(id) {
  if (sl.delOn !== id) { sl.delOn = id; slRenderMsgs(false); setTimeout(() => { if (sl.delOn === id) { sl.delOn = null; slRenderMsgs(false) } }, 4000); return }
  sl.delOn = null; const m = slFind(id); if (!m) return;
  const { data, error } = await sb.from("group_messages").delete().eq("id", id).select("id");
  if (error || !data || !data.length) { toast("Não foi possível apagar a mensagem."); slRenderMsgs(false); return }
  slGone(id); if (m.image && m.user_id === user.id && typeof hmRemoveFile === "function") hmRemoveFile(m.image);
}
async function slRxTog(id, e) {
  const o = sl.rx[id] = sl.rx[id] || {}, me = (o[e] || []).includes(user.id); sl.rxOn = sl.msgOn = null;
  o[e] = me ? o[e].filter(u => u !== user.id) : [...(o[e] || []), user.id]; if (!o[e].length) delete o[e]; slRenderMsgs(false);
  const q = sb.from("group_msg_reactions"), r = me ? await q.delete().eq("message_id", id).eq("user_id", user.id).eq("emoji", e) : await q.insert({ message_id: id, emoji: e });
  if (r.error && r.error.code !== "23505") { toast("Não foi possível reagir."); await slRxLoad([id]); slRenderMsgs(false); return }
  const ch = sl.chans[sl.gid]; try { ch && ch.send({ type: "broadcast", event: "mrx", payload: { id } }) } catch (er) { }   // os outros buscam as reações desta mensagem no banco
}
function slRxEvt(gid, d) { if (d && /^[0-9a-f-]{36}$/i.test(d.id || "") && Object.values(sl.msgs).some(l => l.some(m => m.id === d.id))) slRxLoad([d.id]).then(() => { if (gid === sl.gid) slRenderMsgs(false) }) }

/* ---------- @menção: sugestões enquanto digita ---------- */
function slMnClose() { const b = $("#sl-mn"); if (b) b.remove(); sl.mn = null }
function slMnCheck() {
  const i = $("#sl-in"); if (!i) return slMnClose(); const m = /(^|\s)@([\w.\-]{0,30})$/.exec(i.value.slice(0, i.selectionStart)); if (!m) return slMnClose();
  const q = m[2].toLowerCase(), l = slMembers(sl.gid).filter(p => p.user_id !== user.id && p.username && (p.username.toLowerCase().includes(q) || slName(p).toLowerCase().includes(q))).slice(0, 6); if (slIaOn(sl.gid) && ("enzola".includes(q) || q === "i" || q === "ia")) l.unshift({ username: slIaNm(sl.gid), ia: 1 });
  slMnClose(); if (!l.length) return; sl.mn = { at: m.index + m[1].length, i: 0, l };
  const b = document.createElement("div"); b.id = "sl-mn"; b.className = "hm-mn sl-mn"; b.setAttribute("role", "listbox");
  b.innerHTML = l.map((p, n) => `<button type="button" role="option" class="hm-mo${n ? "" : " on"}" data-mn="${n}"><span class="av xs">${p.ia ? SL_IA_AV : avatar(p.avatar)}</span><span><b>${p.ia ? "Enzola (IA do site)" : esc(slName(p))}</b><i>@${esc(p.username)}</i></span></button>`).join(""); $("#sl-form").append(b);
}
function slMnPick(n) { const i = $("#sl-in"), o = sl.mn; if (!i || !o) return; const u = "@" + o.l[n].username + " ", e = i.selectionStart; i.value = i.value.slice(0, o.at) + u + i.value.slice(e); slDraft().t = i.value; slMnClose(); i.focus(); i.setSelectionRange(o.at + u.length, o.at + u.length) }
document.addEventListener("pointerdown", e => { const b = e.target.closest("[data-mn]"); if (b) { e.preventDefault(); slMnPick(+b.dataset.mn) } else if (sl.mn) slMnClose() });

/* ---------- lista de membros ao lado do chat (computador) ---------- */
const slMemOn = () => { try { return localStorage.getItem("sl-mem") !== "0" } catch (e) { return true } };
function slMemHTML() {
  const g = slGroup(), call = new Set(Object.values(slRoster(sl.gid)).flat().map(m => m.uid)), L = slMembers(sl.gid).sort((a, b) => slName(a).localeCompare(slName(b), "pt-BR"));
  const row = p => { const lv = slLvlGuess(sl.gid, p.user_id), in_ = `<span class="av xs">${avatar(p.avatar)}</span><span>${esc(slName(p))}</span>${lv ? `<small>${lv === 2 ? "dono" : "moderador"}</small>` : cvEh(p) || p.user_id === user.id && ehConv() ? `<small>convidado</small>` : ""}`; return typeof isFriend === "function" && isFriend(p.user_id) ? `<a href="#amigo/${p.user_id}">${in_}</a>` : `<div>${in_}</div>` };
  const sec = (t, l) => l.length ? `<h3>${t} (${l.length})</h3>${l.map(row).join("")}` : "";
  return g ? sec("Em call", L.filter(p => call.has(p.user_id))) + sec(call.size ? "Fora da call" : "Membros", L.filter(p => !call.has(p.user_id))) : "";
}
function slMemPaint() { const b = $("#sl-mem"); if (b) slHTML(b, slMemHTML()) }

/* ---------- eventos ---------- */
document.addEventListener("click", e => {
  if (!$("#salas") || $("#salas").hidden) return; const b = e.target.closest("[data-sl]");
  if (!b) {   // no celular não existe "passar o mouse": tocar na mensagem mostra as opções dela
    const m = e.target.closest(".sl-m[data-mid]"); if (m && window.matchMedia("(hover:none)").matches && !e.target.closest("a,button") && !String(window.getSelection() || "")) { const on = sl.msgOn === m.dataset.mid; sl.rxOn = sl.delOn = null; sl.msgOn = on ? null : m.dataset.mid; slRenderMsgs(false) }
    else if (sl.rxOn && !m) { sl.rxOn = null; slRenderMsgs(false) } return;
  }
  const i = b.dataset.sl.indexOf(":"), a = i < 0 ? b.dataset.sl : b.dataset.sl.slice(0, i), v = i < 0 ? "" : b.dataset.sl.slice(i + 1), box = $("#sl-msgs");
  if (a === "old") slLoadMsgs(sl.gid, sl.ch, true);
  else if (a === "down") { if (box) box.scrollTop = box.scrollHeight; b.hidden = true }
  else if (a === "mpick") { sl.rxOn = v; slRenderMsgs(false); const f = document.querySelector(`[data-mid="${v}"] .sl-ma button`); if (f) f.focus({ preventScroll: true }) }
  else if (a === "mrx") { const [id, em] = v.split("|"); if (SL_RX.includes(em)) slRxTog(id, em) }
  else if (a === "mrep") { const d = slDraft(); if (d.edit) slCxOff(); slDraft().reply = v; sl.msgOn = null; slRenderMsgs(false); slCtx(); const f = $("#sl-in"); if (f) f.focus() }
  else if (a === "medit") { sl.msgOn = null; slRenderMsgs(false); slEdit(slFind(v)) }
  else if (a === "mdel") slDelMsg(v);
  else if (a === "mgo") { const m = box && box.querySelector(`[data-mid="${CSS.escape(v)}"]`); if (m) { m.scrollIntoView({ block: "center" }); m.classList.remove("pisca"); void m.offsetWidth; m.classList.add("pisca") } else { const q = sl.quo[v]; if (q) slIrMsg(q); else toast("Essa mensagem é mais antiga. Suba a conversa para encontrar.") } }
  else if (a === "mfix") slFixar(v);
  else if (a === "fixver") slFixVer();
  else if (a === "busca") slBusca(); else if (a === "iares") slIaResumo();
  else if (a === "bir") { const m = (sl.achou || []).find(x => x.id === v); closeModal2(); if (m) slIrMsg(m) }
  else if (a === "mimg") { const m = slFind(v); if (m && slImgOk(m.image)) modal2(`<button class="iconbtn mclose" data-close2 aria-label="Fechar">${ic("x")}</button><img class="sl-zoom" src="${esc(m.image)}" alt="Foto enviada por ${esc(slName(slP(m.user_id)))}">`) }
  else if (a === "cxx") { slCxOff(); const f = $("#sl-in"); if (f) f.focus() }
  else if (a === "cximg") { const d = slDraft(); if (d.img) URL.revokeObjectURL(d.img.url); delete d.img; slCtx() }
  else if (a === "pic") $("#sl-file").click();
  else if (a === "mem") { if (!slWideMem()) return openGroup(sl.gid); try { localStorage.setItem("sl-mem", slMemOn() ? "0" : "1") } catch (er) { } slRenderMain() }
});
document.addEventListener("submit", e => { if (e.target.id === "sl-form") { e.preventDefault(); slSendMsg() } });
document.addEventListener("keydown", e => {
  if (e.target.id !== "sl-in" || e.isComposing) return; const o = sl.mn;
  if (o && /^(ArrowDown|ArrowUp|Enter|Tab|Escape)$/.test(e.key)) {
    e.preventDefault(); e.stopPropagation(); if (e.key === "Escape") return slMnClose(); if (e.key === "Enter" || e.key === "Tab") return slMnPick(o.i);
    o.i = (o.i + (e.key === "ArrowDown" ? 1 : o.l.length - 1)) % o.l.length; document.querySelectorAll("#sl-mn [data-mn]").forEach((x, n) => x.classList.toggle("on", n === o.i)); return;
  }
  if (e.key === "Enter" && !e.shiftKey && !slMobile()) { e.preventDefault(); slSendMsg() }   // no celular o Enter pula linha, como no WhatsApp
  else if (e.key === "Escape" && (slDraft().edit || slDraft().reply)) { e.preventDefault(); slCxOff() }
  else if (e.key === "ArrowUp" && !e.target.value && sl.chatOk && !slDraft().edit) { const m = [...(sl.msgs[slCur()] || [])].reverse().find(x => x.user_id === user.id); if (m) { e.preventDefault(); slEdit(m) } }
});
document.addEventListener("input", e => { if (e.target.id === "sl-in") { slDraft().t = e.target.value; slGrow(); slMnCheck() } });
document.addEventListener("change", e => { if (e.target.id === "sl-file") { slPicSet(e.target.files[0]); e.target.value = "" } });
document.addEventListener("paste", e => { if (e.target.id !== "sl-in" || !e.clipboardData) return; const f = [...e.clipboardData.files].find(x => /^image\//.test(x.type)); if (f && sl.chatOk) { e.preventDefault(); slPicSet(f) } });
document.addEventListener("dragover", e => { if (e.target.closest && e.target.closest("#sl-main") && $("#sl-form") && sl.chatOk) e.preventDefault() });
document.addEventListener("drop", e => { if (e.target.closest && e.target.closest("#sl-main") && $("#sl-form") && sl.chatOk && e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); slPicSet(e.dataTransfer.files[0]) } });

/* ---------- convite por link: #convite/<código> ---------- */
const slCvUrl = c => location.origin + location.pathname.replace(/index\.html$/, "") + "#convite/" + c;
const slCvK = "sl-convite";
/* sem login: guarda o convite e segue depois que a pessoa entrar ou criar a conta (vale por 1 dia) */
function slCvGuarda(c) { try { localStorage.setItem(slCvK, JSON.stringify({ c, at: Date.now() })) } catch (e) { } }
function slCvPend() { try { const o = JSON.parse(localStorage.getItem(slCvK) || "null"); localStorage.removeItem(slCvK); return o && Date.now() - o.at < 864e5 && /^[a-f0-9]{16}$/.test(o.c) ? o.c : null } catch (e) { return null } }
async function slCvAbre(c) {
  try { localStorage.removeItem(slCvK) } catch (e) { }
  let r = { error: 1 }; if (/^[a-f0-9]{16}$/.test(c)) try { r = await sb.rpc("convite_info", { p_code: c }) } catch (e) { }
  const g = r.data;
  if (!g) { modalShell(`<h2>Convite indisponível</h2><p class="sub">${r.error && !/^[a-f0-9]{16}$/.test(c) || !r.error ? "Este link venceu, foi trocado ou está incompleto. Peça um novo para quem enviou." : "Não consegui conferir o convite agora. Confira a internet e abra o link de novo."}</p><div class="acts"><button class="btn" data-close>Fechar</button></div>`); return }
  if (g.dentro) { sl.home = false; slGoGroup(g.gid); if (tab === "salas" && sl.open) slOpen(); else location.hash = "#salas"; toast(`Você já está no grupo ${g.name}.`); return }
  modalShell(`<div class="ghead">${gPic(g, "lg")}<div><h2>${esc(g.name)}</h2><p class="sub">${g.n} membro${g.n === 1 ? "" : "s"}</p></div></div><p>Você recebeu um convite para entrar neste grupo.</p><div class="acts"><button class="btn ghost" data-close>Agora não</button><button class="btn" data-cv="${c}">Entrar no grupo</button></div>`);
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-cv]"); if (!b || b.disabled || !/^[a-f0-9]{16}$/.test(b.dataset.cv)) return; b.disabled = true;
  const { data, error } = await sb.rpc("convite_entrar", { p_code: b.dataset.cv });
  if (error) { b.disabled = false; if (/grupo_sem_convidados/.test(error.message || "")) { cvPede("Este grupo só aceita quem tem conta."); return } toast(/invalido/.test(error.message || "") ? "Este convite não vale mais." : "Não foi possível entrar no grupo."); return }
  closeModal(); await loadFriends(); sl.home = false; slGoGroup(data); if (tab === "salas" && sl.open) slOpen(); else location.hash = "#salas"; toast("Você entrou no grupo!");
});
/* parte do convite nas configurações do grupo (dono e moderadores) */
async function slCvBox(gid, modo = "ver") {
  const box = $("#g-cv"); if (!box) return; box.innerHTML = `<p class="muted">Carregando…</p>`;
  let r; try { r = await sb.rpc("convite_grupo", { p_gid: gid, p_modo: modo }) } catch (e) { r = { error: e } } if (!box.isConnected) return;
  if (r.error) { box.innerHTML = `<p class="muted">O convite por link ainda não está disponível.</p>`; return }
  const c = r.data; if (modo === "novo") toast("Link criado."); if (modo === "desligar") toast("Link desativado.");
  box.innerHTML = c ? `<p class="muted">Quem abrir o link entra no grupo. Vale até ${new Date(c.expires_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}${c.uses ? `. Já usado por ${c.uses} ${c.uses === 1 ? "pessoa" : "pessoas"}` : ""}.</p>
      <div class="bar"><input class="grow" readonly value="${esc(slCvUrl(c.code))}" aria-label="Link do convite" id="g-cvl"><button class="btn" data-cvb="copy" data-gid="${gid}">${ic("share")}${navigator.share && slMobile() ? "Enviar" : "Copiar"}</button></div>
      <div class="bar"><button class="btn ghost sm" data-cvb="novo" data-gid="${gid}">Trocar o link</button><button class="btn ghost sm" data-cvb="desligar" data-gid="${gid}">Desativar</button></div>`
    : `<p class="muted">Crie um link e mande para quem você quiser no grupo. Ele vale por 7 dias e você pode desativar quando quiser.</p><button class="btn" data-cvb="novo" data-gid="${gid}">Criar link de convite</button>`;
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-cvb]"); if (!b) return; const a = b.dataset.cvb; if (a !== "copy") return slCvBox(b.dataset.gid, a);
  const i = $("#g-cvl"), u = i.value;
  if (navigator.share && slMobile()) { try { await navigator.share({ title: "Convite para o grupo", url: u }) } catch (er) { } return }
  try { await navigator.clipboard.writeText(u); toast("Link copiado.") } catch (er) { i.select(); toast("Copie o link selecionado.") }
});

/* ---------- mensagens fixadas ---------- */
const slSouMod = gid => { const g = fr.groups.find(x => x.id === gid); return !!g && (g.owner === user.id || !!(fr.members.find(m => m.group_id === gid && m.user_id === user.id) || {}).is_mod || (sl.glv[gid] || 0) >= 1) };
async function slFixLoad(gid, cid) {
  const r = await slMsgQuery(gid, cid).not("pinned_at", "is", null).order("pinned_at", { ascending: false }).limit(10);
  if (r.error) { if (/column|schema cache|pinned_at/i.test(r.error.message || "")) sl.fixOk = false; return }   // contas.sql ainda não rodado: o botão não aparece
  const novo = !sl.fixOk; sl.fixOk = true; sl.fix = sl.fix || {}; sl.fix[slK(gid, cid)] = r.data || []; slFixPinta(); if (novo && slK(gid, cid) === slCur()) slRenderMsgs(false);
}
function slFixMuda(m) {
  if (!sl.fix || !m.group_id || !("pinned_at" in m)) return; const k = slK(m.group_id, slMsgCh(m, m.group_id)), l = sl.fix[k]; if (!l) return;
  sl.fix[k] = [...(m.pinned_at ? [m] : []), ...l.filter(x => x.id !== m.id)].sort((a, b) => a.pinned_at < b.pinned_at ? 1 : -1); slFixPinta();
}
/* faixa no alto da conversa com a mais recente; tocar mostra todas */
function slFixPinta() {
  const b = $("#sl-pins"); if (!b) return; const l = (sl.fix || {})[slCur()] || [];
  slHTML(b, l.length ? `<button class="sl-pin" data-sl="fixver" aria-label="Mensagens fixadas: ${l.length}">${ic("bookmark")}<span data-emo>${esc(slResumo(l[0]))}</span>${l.length > 1 ? `<small>${l.length} fixadas</small>` : ""}</button>` : "");
}
const slLinhaMsg = (m, x = "") => { const d = new Date(m.created_at), ch = ((sl.cd[m.group_id] || {}).text || []).find(c => c.id === slMsgCh(m, m.group_id)); return `<div class="sl-ac"><button data-sl="bir:${m.id}"><span class="av xs">${avatar(slP(m.user_id).avatar)}</span><span><b>${esc(slName(slP(m.user_id)))}</b> <small>${ch ? "#" + esc(ch.name) + ", " : ""}${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", ...(d.getFullYear() !== new Date().getFullYear() ? { year: "2-digit" } : {}) })} ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</small><em data-emo>${slMarca(m)}</em></span></button>${x}</div>` };
/* trecho em volta do que foi buscado */
function slMarca(m) {
  const t = m.body ? slBody(m.body).replace(/\s+/g, " ") : "Foto", q = sl.bq || "", i = q ? t.toLowerCase().indexOf(q.toLowerCase()) : -1; if (i < 0) return esc(t.slice(0, 160));
  const a = Math.max(0, i - 40); return `${a ? "…" : ""}${esc(t.slice(a, i))}<mark>${esc(t.slice(i, i + q.length))}</mark>${esc(t.slice(i + q.length, i + q.length + 110))}`;
}
function slFixVer() {
  const l = (sl.fix || {})[slCur()] || []; sl.bq = ""; sl.achou = l; if (!l.length) { closeModal2(); return } const mod = slSouMod(sl.gid);
  modal2(`<h2>Mensagens fixadas</h2><div class="sl-acs">${l.map(m => slLinhaMsg(m, mod ? `<button class="iconbtn" data-sl="mfix:${m.id}" title="Desafixar" aria-label="Desafixar">${ic("x")}</button>` : "")).join("")}</div><div class="acts"><button class="btn ghost" data-close2>Fechar</button></div>`);
}
async function slFixar(id) {
  const m = slFind(id) || (sl.achou || []).find(x => x.id === id); if (!m || sl.fixando) return; sl.fixando = 1; const on = !m.pinned_at, aberta = !!document.querySelector("#modal2 .sl-acs");
  const { data, error } = await sb.rpc("msg_fixar", { p_id: id, p_on: on }); sl.fixando = 0;
  if (error) { toast(/limite/.test(error.message || "") ? "Este canal já tem 10 mensagens fixadas. Tire uma antes." : "Não foi possível fixar agora."); return }
  slUpd({ ...m, pinned_at: on ? data || new Date().toISOString() : null }); toast(on ? "Mensagem fixada." : "Mensagem desafixada."); if (aberta) slFixVer();
}

/* ---------- buscar no grupo ---------- */
function slBusca() {
  sl.bq = ""; modal2(`<h2>Buscar em ${esc(slGroup().name)}</h2><form id="sl-bf" class="bar"><input type="search" class="grow" id="sl-bq" maxlength="80" autocomplete="off" placeholder="Palavra ou frase" aria-label="Buscar mensagens"><button class="btn">Buscar</button></form><div class="sl-acs" id="sl-br" aria-live="polite"><p class="muted">Procura em todos os canais de texto deste grupo.</p></div><div class="acts"><button class="btn ghost" data-close2>Fechar</button></div>`);
  const i = $("#sl-bq"); if (i) i.focus();
}
document.addEventListener("submit", async e => {
  if (e.target.id !== "sl-bf") return; e.preventDefault(); const q = $("#sl-bq").value.trim(), box = $("#sl-br"), gid = sl.gid; if (q.length < 2) { box.innerHTML = `<p class="muted">Escreva pelo menos 2 letras.</p>`; return }
  box.innerHTML = `<p class="muted">Procurando…</p>`; const n = sl.bn = (sl.bn || 0) + 1;
  let r; try { r = await sb.from("group_messages").select("*").eq("group_id", gid).ilike("body", "%" + q.replace(/[\\%_]/g, "\\$&") + "%").order("created_at", { ascending: false }).limit(50) } catch (er) { r = { error: er } }
  if (n !== sl.bn || !box.isConnected) return; if (r.error) { box.innerHTML = `<p class="muted">Não foi possível buscar agora. Confira a internet.</p>`; return }
  sl.bq = q; sl.achou = r.data || []; box.innerHTML = sl.achou.length ? sl.achou.map(m => slLinhaMsg(m)).join("") + (sl.achou.length === 50 ? `<p class="muted">Mostrando as 50 mais recentes.</p>` : "") : `<p class="muted">Nenhuma mensagem com “${esc(q)}”.</p>`;
});
/* vai até uma mensagem, mesmo antiga: troca de canal e traz tudo o que veio depois dela */
async function slIrMsg(m) {
  const gid = m.group_id, cid = slMsgCh(m, gid), k = slK(gid, cid); if (sl.gid !== gid || sl.ch !== cid) await slIr(gid, cid);
  const vai = () => { const e = document.querySelector(`#sl-msgs [data-mid="${CSS.escape(m.id)}"]`); if (!e) return false; e.scrollIntoView({ block: "center" }); e.classList.remove("pisca"); void e.offsetWidth; e.classList.add("pisca"); return true };
  for (let i = 0; i < 60 && sl.loaded[k] !== true; i++) await new Promise(r => setTimeout(r, 50)); if (k !== slCur() || vai()) return;
  const [a, b] = await Promise.all([slMsgQuery(gid, cid).gte("created_at", m.created_at).order("created_at", { ascending: false }).limit(1000), slMsgQuery(gid, cid).lt("created_at", m.created_at).order("created_at", { ascending: false }).limit(20)]);
  if (a.error || b.error || !(a.data || []).some(x => x.id === m.id)) { toast(a.error || b.error ? "Não foi possível abrir essa parte da conversa agora." : "Essa mensagem é antiga demais para abrir por aqui."); return }
  const L = [...(b.data || []).reverse(), ...a.data.reverse()], ids = new Set(L.map(x => x.id)); sl.msgs[k] = [...L, ...(sl.msgs[k] || []).filter(x => !ids.has(x.id) && x.created_at > L.at(-1).created_at)]; sl.more[k] = (b.data || []).length >= 20;
  await slExtras(L.slice(-100)); if (k === slCur()) { slRenderMsgs(false); vai() }
}
