/* Jogos Enzola — amigos, página do amigo, mensagens, cutucadas, sugestões e notificações */
function newFr() { return { rows: [], profs: {}, groups: [], members: [], loaded: false, found: null, fmsg: "", q: "", allGames: null, unread: {}, notifs: [], nLoaded: false } }
let fr = newFr(), gBusy = false, rtChans = [], fpv = null, chat = null;
const other = f => f.requester === user.id ? f.addressee : f.requester;
const pOf = id => fr.profs[id] || { user_id: id, username: "usuário", nickname: "" };
const pName = p => p.nickname || p.username || "usuário";
const frAccepted = () => fr.rows.filter(f => f.status === "accepted");
/* número de amigos de qualquer pessoa (função friend_count no banco); fica em cache por 5 min */
const frnCache = {};
function frnSet(el, n) { el.textContent = Number(n).toLocaleString("pt-BR"); const w = el.nextElementSibling; if (w && w.matches("[data-frw]")) w.textContent = +n === 1 ? "amigo" : "amigos"; else if (w && /^Amigos?$/.test(w.textContent)) w.textContent = +n === 1 ? "Amigo" : "Amigos" }
async function frnFill(root) {
  for (const el of (root || document).querySelectorAll("[data-frn]")) {
    const id = el.dataset.frn, c = frnCache[id];
    if (c && Date.now() - c.t < 3e5) { frnSet(el, c.n); continue }
    try { const { data, error } = await sb.rpc("friend_count", { p: id }); if (!error && data != null) { frnCache[id] = { n: data, t: Date.now() }; frnSet(el, data) } } catch (e) { }
  }
}
const frIn = () => fr.rows.filter(f => f.status === "pending" && f.addressee === user.id);
const frOut = () => fr.rows.filter(f => f.status === "pending" && f.requester === user.id);
const frRel = id => fr.rows.find(f => other(f) === id);
const isFriend = id => frAccepted().some(f => other(f) === id);
const PCOLS = () => "user_id,username,nickname,avatar,banner,bio,favorites,now_playing" + (caps.v3 ? ",tag,birthday" : "");
const tagOf = p => p && p.tag ? ` <span class="idtag">#${esc(p.tag)}</span>` : "";

async function loadProfiles(ids) {
  ids = [...new Set(ids)].filter(x => x && x !== user.id && !fr.profs[x]);
  if (!ids.length) return;
  // a função devolve o perfil completo só de amigos; de colega de grupo ou pedido pendente, só nome, foto e capa
  let p = await sb.rpc("profiles_of", { ids });
  if (p.error) p = await sb.from("profiles").select(PCOLS()).in("user_id", ids);
  (p.data || []).forEach(x => fr.profs[x.user_id] = x);
}
/* pontos dos grupos: somados no banco (grupo_metas, perfil-1.sql). Sem a função, soma aqui, de mil em mil registros */
async function gMetas() {
  const z = await sb.rpc("grupo_metas").then(x => x, () => ({ error: 1 })); if (!z.error && Array.isArray(z.data)) { fr.gm = Object.fromEntries(z.data.map(g => [g.id, g])); fr.gact = []; return }
  fr.gm = null; const L = []; for (let i = 0; i < 20; i++) { const q = await sb.from("group_activity").select("*").order("day").range(i * 1000, i * 1000 + 999).then(x => x, () => ({ error: 1 })); if (q.error) break; L.push(...(q.data || [])); if ((q.data || []).length < 1000) break } fr.gact = L;
}
async function loadFriends() {
  if (!sb || !user) return;
  const [a, b, c, d, e] = await Promise.all([sb.from("friendships").select("*"), sb.from("groups").select("*"), sb.from("group_members").select("*"), gMetas(), sb.from("group_claims").select("*")]);
  if (a.error || b.error || c.error) { toast("Não foi possível carregar os amigos."); return }
  fr.rows = a.data || []; fr.groups = b.data || []; fr.members = c.data || [];  fr.gclaims = e.data || [];
  const ids = [...new Set([...fr.rows.map(other), ...fr.members.map(m => m.user_id), ...fr.groups.map(g => g.owner)])].filter(x => x !== user.id);
  fr.profs = {}; await loadProfiles(ids);
  if (caps.v3) {
    const u = await sb.from("messages").select("sender").eq("recipient", user.id).is("read_at", null);
    fr.unread = {}; (u.data || []).forEach(m => fr.unread[m.sender] = (fr.unread[m.sender] || 0) + 1);
  }
  fr.loaded = true; fr.allGames = null; updateBadge();
  if (frHere()) renderFriends(); if (tab === "amigo") renderFriendPage(); if (tab === "jogo" && gv) renderGame();
  if (tab === "salas" && typeof slGroupsChanged === "function") slGroupsChanged();
  if (typeof slResume === "function") slResume();
  if (typeof slGunSub === "function") { slGunSub(); slGunLoad() }
}
function updateBadge() {
  const b = $("#fr-badge"); if (!b) return;
  mpBadge(); const n = user ? frIn().length + Object.values(fr.unread).reduce((a, x) => a + x, 0) + (typeof slGunTotal === "function" ? slGunTotal() : 0) : 0;
  const r = typeof sl !== "undefined" && sl.open && !sl.ordering ? document.querySelector("#salas .sl-rail") : null; if (r && typeof slRailHTML === "function") slHTML(r, slRailHTML());
  b.hidden = !n; b.textContent = n > 9 ? "9+" : n;
}

/* ---------- lista de amigos ---------- */
function person(p, extra = "", link = true) {
  const unread = fr.unread[p.user_id] || 0;
  return `<div class="fcard">${link && isFriend(p.user_id) ? `<a class="fhead" href="#amigo/${p.user_id}">` : `<div class="fhead">`}<div class="av md">${avatar(p.avatar)}</div><div class="fi"><div class="fn">${esc(pName(p))}${unread ? ` <span class="ubadge">${unread} nova${unread > 1 ? "s" : ""}</span>` : ""}</div><div class="fu">@${esc(p.username || "")}${tagOf(p)}</div></div>${link && isFriend(p.user_id) ? "</a>" : "</div>"}<div class="fa">${extra}</div></div>`;
}
const frHere = () => tab === "amigos" || (tab === "salas" && typeof sl !== "undefined" && sl.home && !!$("#sl-home"));
function renderFriends() {
  const el = $("#sl-home") || $("#amigos"); if (!el) return;
  if (!fr.loaded) { el.innerHTML = `<div class="sec-head"><div><h2 class="h">Amigos</h2></div></div>${hippoLoad("Procurando seus amigos…")}`; return }
  const fl = frAccepted(), inc = frIn(), out = frOut();
  let found = "";
  if (fr.found && fr.found.length) {
    found = `<div class="flist" style="margin-top:8px">${fr.found.map(f => {
      const r2 = frRel(f.user_id);
      const st = f.user_id === user.id ? `<span class="muted">Esse é você</span>` : r2 ? `<span class="muted">${r2.status === "accepted" ? "Já são amigos" : "Pedido pendente"}</span>` : `<button class="btn sm" data-fr="request" data-id="${f.user_id}">${ic("userplus")}Enviar pedido</button>`;
      return person(f, st, false);
    }).join("")}</div>`;
  } else if (fr.fmsg) found = `<div class="muted" style="margin:10px 6px 4px">${esc(fr.fmsg)}</div>`;
  if (ehConv()) {
    el.innerHTML = `<div class="sec-head"><div><h2 class="h">Grupos</h2><p class="muted">Como convidado, você entra nas calls e lê o chat dos grupos.</p></div></div>${cvLinkHTML()}
      ${fr.groups.length ? `<div class="gwrap">${grpSorted().map(g => { const n = fr.members.filter(m => m.group_id === g.id).length; return `<button class="gcard" data-sl="srv:${g.id}"><div class="gn">${gPic(g, "sm")}${esc(g.name)}</div><span class="muted">${n} membro${n === 1 ? "" : "s"}</span></button>` }).join("")}</div>` : ""}${cvFaixa()}`; return;
  }
  const section = (title, n, body) => `<div class="blk"><div class="blk-h"><h3>${title}${n != null ? ` <span class="muted">· ${n}</span>` : ""}</h3></div>${body}</div>`;
  const incHTML = inc.length ? section(ic("userplus") + "Pedidos recebidos", inc.length, `<div class="flist">${inc.map(f => person(pOf(f.requester), `<button class="btn sm" data-fr="accept" data-id="${f.id}">${ic("check")}Aceitar</button><button class="btn ghost sm" data-fr="remove" data-id="${f.id}">Recusar</button>`)).join("")}</div>`) : "";
  const outHTML = out.length ? section(ic("clock") + "Pedidos enviados", out.length, `<div class="flist">${out.map(f => person(pOf(f.addressee), `<button class="btn ghost sm" data-fr="remove" data-id="${f.id}">Cancelar</button>`)).join("")}</div>`) : "";
  const v3 = caps.v3;
  const friendsHTML = section(ic("users") + "Meus amigos", fl.length, fl.length ? `<div class="flist">${fl.map(f => { const p = pOf(other(f)); return person(p, `${v3 ? `<button class="iconbtn" data-fr="chat" data-id="${p.user_id}" aria-label="Mensagem para ${esc(pName(p))}" title="Mensagem">${ic("message")}</button><button class="iconbtn" data-ligar="${p.user_id}" aria-label="Ligar para ${esc(pName(p))}" title="Ligar">${ic("phone")}</button><button class="iconbtn" data-fr="poke" data-id="${p.user_id}" aria-label="Cutucar ${esc(pName(p))}" title="Cutucar">${ic("hand")}</button><button class="iconbtn" data-fr="duel" data-id="${p.user_id}" aria-label="Desafiar ${esc(pName(p))} pro Duelo de Cartas" title="Duelo de Cartas">⚔️</button>` : ""}<a class="btn ghost sm" href="#amigo/${p.user_id}">Ver perfil</a>`) }).join("")}</div>` : `<div class="panel empty"><b>Nenhum amigo ainda</b>Busque pelo usuário ou pelo #ID de quem usa o site e envie um pedido.</div>`);
  const groupsHTML = section(ic("layers") + "Grupos", fr.groups.length, (fr.groups.length ? `<div class="gwrap">${(typeof grpSorted === "function" ? grpSorted() : fr.groups).map(g => { const ms = fr.members.filter(m => m.group_id === g.id); return `<button class="gcard" data-fr="group" data-id="${g.id}"><div class="gn">${gPic(g, "sm")}${esc(g.name)}</div><div class="stackav">${ms.slice(0, 5).map(m => `<div class="av xs">${avatar(m.user_id === user.id ? profile && profile.avatar : pOf(m.user_id).avatar)}</div>`).join("")}</div><div class="muted">${ms.length} membro${ms.length === 1 ? "" : "s"}${g.owner === user.id ? " · você é o dono" : ""}</div>${gSummary(g.id)}</button>` }).join("")}</div>` : `<div class="panel empty"><b>Nenhum grupo</b>Crie um grupo e chame seus amigos.</div>`));
  el.innerHTML = `<div class="sec-head"><div><h2 class="h">Amigos</h2><p class="muted">${profile && profile.tag ? `Seu ID é <button class="idtag big" data-act="copy-id" title="Copiar">${esc(uname())}#${esc(profile.tag)}</button>. Passe para seus amigos te acharem.` : "Adicione quem também usa o Jogos Enzola."}</p></div><button class="btn" data-fr="newgroup">${ic("plus")}Novo grupo</button></div>
  <div class="panel fsearch"><div class="bar" style="margin:0"><span class="inp grow">${ic("search")}<input type="search" id="fq" placeholder="${v3 ? "Usuário ou #ID (ex.: enzola ou #0427)" : "Usuário do seu amigo (ex.: enzola)"}" value="${esc(fr.q)}"></span><button class="btn" data-fr="search">${ic("userplus")}Buscar</button></div>${found}</div>
  ${incHTML}${frSugHTML()}${friendsHTML}${outHTML}${groupsHTML}`;
  if (!fr.sug && caps.v3 !== false) frSugLoad();
}
/* sugestões: amigos dos seus amigos e gente dos seus grupos */
function frSugLoad() {
  if (fr.sugBusy || !sb) return; fr.sugBusy = true;
  sb.rpc("friend_suggestions", { lim: 8 }).then(r => { fr.sugBusy = false; fr.sug = r.error ? [] : (r.data || []); if (fr.sug.length && frHere()) renderFriends() }, () => { fr.sugBusy = false; fr.sug = [] });
}
function frSugHTML() {
  const hide = lsGet("fr-sug-hide") || [];
  const l = (fr.sug || []).filter(s => !hide.includes(s.user_id) && !frRel(s.user_id)); if (!l.length) return "";
  const why = s => [s.mutual ? `${s.mutual} amigo${s.mutual > 1 ? "s" : ""} em comum` : "", s.groups ? `${s.groups > 1 ? s.groups + " grupos" : "1 grupo"} em comum` : ""].filter(Boolean).join(" · ");
  return `<div class="blk"><div class="blk-h"><h3>✨ Você talvez conheça <span class="muted">· ${l.length}</span></h3></div><div class="fr-sug">${l.map(s => `<div class="fr-sc"><button class="fr-scx" data-fr="sugx" data-id="${s.user_id}" aria-label="Não sugerir ${esc(pName(s))}">${ic("x")}</button><div class="av lg">${avatar(s.avatar)}</div><b>${esc(pName(s))}</b><span class="muted">@${esc(s.username || "")}</span><small>${why(s)}</small><button class="btn sm" data-fr="request" data-id="${s.user_id}">${ic("userplus")}Adicionar</button></div>`).join("")}</div></div>`;
}
async function frSearch() {
  fr.q = $("#fq").value; const u = fr.q.trim().replace(/^@/, "").toLowerCase();
  if (!u) { toast("Digite o usuário ou o #ID do seu amigo."); return }
  let r = caps.v3 ? await sb.rpc("find_user2", { q: u }) : { error: true };
  if (r.error) r = await sb.rpc("find_user", { uname: u.replace(/#.*$/, "") });
  if (r.error) { toast("Não foi possível buscar agora."); return }
  fr.found = (r.data || []).slice(0, 5); fr.fmsg = fr.found.length ? "" : "Ninguém encontrado. Confira o usuário ou o #ID.";
  for (const f of fr.found) fr.profs[f.user_id] = fr.profs[f.user_id] || f;
  renderFriends();
}
async function frDo(q, ok) {
  const { error } = await q;
  if (error) { if (!ehConv()) toast(/convidado_bloqueado/.test(error.message || "") ? "Essa pessoa está como convidada. Ela precisa criar uma conta antes." : "Não foi possível concluir. Tente de novo."); return false }
  if (ok) toast(ok); await loadFriends(); return true;
}

/* ---------- interações: cutucar, sugerir, mensagem ---------- */
async function poke(uid) {
  if (!caps.v3) return toast("Rode a migracao.sql para ativar as cutucadas.");
  const { error } = await sb.from("notifications").insert({ user_id: uid, actor: user.id, kind: "poke" });
  if (error) { toast(/minuto/i.test(error.message) ? "Espere um minuto para cutucar de novo." : "Essa pessoa não aceita cutucadas agora."); return }
  toast(`Você cutucou ${pName(pOf(uid))}! 👉`);
}
function openSuggest(uid, game) {
  if (!caps.v3) return toast("Rode a migracao.sql para ativar as sugestões.");
  const friends = frAccepted().map(f => pOf(other(f)));
  if (!friends.length) return toast("Adicione um amigo para sugerir jogos.");
  openSuggest.game = game || null;
  modalShell(`<h2>Sugerir um jogo</h2><p class="sub">Seu amigo recebe uma notificação com o jogo e pode adicionar direto à lista de desejos.</p>
    <div class="f">
      <label>Para<select id="sg-to">${friends.map(p => `<option value="${p.user_id}"${p.user_id === uid ? " selected" : ""}>${esc(pName(p))} (@${esc(p.username)})</option>`).join("")}</select></label>
      <div><div class="fld" style="margin-bottom:6px">Jogo</div><div id="sg-game">${sgGameHTML()}</div></div>
      <label>Recado (opcional)<textarea id="sg-note" rows="2" maxlength="300" placeholder="Ex.: joga esse, a história é incrível!"></textarea></label>
    </div>
    <div class="acts"><button class="btn ghost" data-close>Cancelar</button><button class="btn" data-fr="sg-send">${ic("send")}Enviar sugestão</button></div>`);
}
function sgGameHTML() {
  const g = openSuggest.game;
  if (g) return `<div class="sg-pick"><span class="mini">${cover(g)}</span><b>${esc(g.name)}</b><button class="link" data-fr="sg-change">Trocar</button></div>`;
  return `<span class="inp">${ic("search")}<input type="search" id="sg-q" placeholder="Busque um jogo ou escolha da sua biblioteca" autocomplete="off"></span><div class="sug" id="sg-res">${sorted(games.filter(x => x.status === "Finalizado" && (x.rating ?? 0) >= 8), "rating").slice(0, 4).map((x, i) => `<button class="it sgi" data-sg-lib="${x.id}"><span class="ib"><span class="mini">${cover(x)}</span><span>${esc(x.name)}<small class="meta"> · sua nota ${rateTxt(x)}</small></span></span></button>`).join("")}</div>`;
}
let sgTimer = null, sgFound = [];
document.addEventListener("input", e => {
  if (e.target.id !== "sg-q") return;
  clearTimeout(sgTimer); const q = e.target.value.trim(); if (q.length < 2) return;
  sgTimer = setTimeout(async () => {
    try {
      const r = await searchGames(q, 6); sgFound = r.map(rawgToDraft);
      const lib = games.filter(g => norm(g.name).includes(norm(q))).slice(0, 2);
      $("#sg-res").innerHTML = lib.map(x => `<button class="it sgi" data-sg-lib="${x.id}"><span class="ib"><span class="mini">${cover(x)}</span><span>${esc(x.name)} <small class="meta">· na sua biblioteca</small></span></span></button>`).join("") +
        sgFound.map((x, i) => `<button class="it sgi" data-sg-rawg="${i}"><span class="ib"><span class="mini">${x.cover_url ? `<img class="cv" alt="" referrerpolicy="no-referrer" src="${esc(x.cover_url)}">` : ""}</span><span>${esc(x.name)} <small class="meta">${esc(x.year)}</small></span></span></button>`).join("");
    } catch (er) { if ($("#sg-res")) $("#sg-res").innerHTML = `<p class="muted" style="padding:8px">${esc(er.user ? er.message : "Não foi possível pesquisar agora.")}</p>` }
  }, 350);
});
async function sendSuggest() {
  const g = openSuggest.game; if (!g) { toast("Escolha um jogo para sugerir."); return }
  const to = $("#sg-to").value, note = $("#sg-note").value.trim();
  const { error } = await sb.from("notifications").insert({ user_id: to, actor: user.id, kind: "suggest", payload: { name: g.name, rawg_id: g.rawg_id || null, steam_id: g.steam_id || null, cover_url: g.cover_url || null, note } });
  if (error) { toast("Essa pessoa não aceita sugestões agora."); return }
  closeModal(); toast(`Sugestão enviada para ${pName(pOf(to))}.`);
}
async function openChat(uid) {
  if (!caps.v3) return toast("Rode a migracao.sql para ativar as mensagens.");
  const p = pOf(uid);
  chat = { uid, msgs: null };
  modalShell(`<div class="chat-h"><a class="fhead" href="#amigo/${uid}" data-close><span class="av xs">${avatar(p.avatar)}</span><b>${esc(pName(p))}</b></a><span class="grow"></span><button class="iconbtn" data-ligar="${uid}" aria-label="Ligar" title="Ligar">${ic("phone")}</button><button class="iconbtn" data-ligar="${uid}:v" aria-label="Chamada de vídeo" title="Chamada de vídeo">📹</button></div>
    <div class="chat-list" id="chat-list"><div class="sk" style="height:40px;width:60%;border-radius:14px"></div><div class="sk" style="height:40px;width:50%;border-radius:14px;margin-left:auto"></div></div>
    <form class="chat-form" id="chat-form"><div id="chat-md" class="chat-md"></div><button type="button" class="iconbtn" data-cm="foto" title="Enviar foto" aria-label="Enviar foto" hidden>${ic("image")}</button><button type="button" class="iconbtn" data-cm="audio" title="Gravar áudio" aria-label="Gravar áudio" hidden>${ic("mic")}</button><input type="file" id="chat-file" accept="image/*" hidden><textarea id="chat-in" rows="1" maxlength="1000" placeholder="Escreva uma mensagem…" aria-label="Mensagem"></textarea><button class="btn" aria-label="Enviar">${ic("send")}</button></form>`, false);
  $(".modal").classList.add("chat"); chatCap();
  const [a, b] = await Promise.all([
    sb.from("messages").select("*").eq("sender", user.id).eq("recipient", uid).order("created_at", { ascending: false }).limit(100),
    sb.from("messages").select("*").eq("sender", uid).eq("recipient", user.id).order("created_at", { ascending: false }).limit(100),
  ]);
  if (!chat || chat.uid !== uid) return;
  chat.msgs = [...(a.data || []), ...(b.data || [])].sort((x, y) => new Date(x.created_at) - new Date(y.created_at));
  renderChat();
  if ((b.data || []).some(m => !m.read_at)) {
    await sb.from("messages").update({ read_at: new Date().toISOString() }).eq("sender", uid).eq("recipient", user.id).is("read_at", null);
    delete fr.unread[uid]; updateBadge();
  }
  const ids = fr.notifs.filter(n => n.kind === "message" && n.actor === uid && !n.read_at).map(n => n.id);
  if (ids.length) { await sb.from("notifications").update({ read_at: new Date().toISOString() }).in("id", ids); fr.notifs.forEach(n => { if (ids.includes(n.id)) n.read_at = new Date().toISOString() }); updateBell() }
  if (!matchMedia("(pointer:coarse)").matches) $("#chat-in") && $("#chat-in").focus();
}
function renderChat() {
  const box = $("#chat-list"); if (!box || !chat || !chat.msgs) return;
  let lastDay = "";
  box.innerHTML = chat.msgs.length ? chat.msgs.map(m => {
    const day = new Date(m.created_at).toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
    const sep = day !== lastDay ? `<p class="chat-day">${day}</p>` : ""; lastDay = day;
    const rich = typeof msgRich === "function" ? msgRich(m.body, m.sender === user.id) : null;
    return `${sep}<div class="msg ${m.sender === user.id ? "me" : ""}${rich ? " rich" : ""}">${m.image && chatUrl(m.image) ? `<button class="msg-im" data-cm="ver" data-u="${esc(m.image)}" aria-label="Abrir foto"><img src="${esc(m.image)}" alt="Foto" loading="lazy"></button>` : ""}${m.audio && chatUrl(m.audio) ? `<audio src="${esc(m.audio)}" controls preload="metadata"></audio>` : ""}${rich || (m.body ? `<p>${esc(m.body).replace(/\n/g, "<br>")}</p>` : "")}<time>${new Date(m.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</time></div>`;
  }).join("") : `<p class="chat-empty">Comece a conversa. Que tal comentar o jogo que ${esc(pName(pOf(chat.uid)))} está jogando?</p>`;
  box.scrollTop = box.scrollHeight;
}
async function sendChat() {
  const inp = $("#chat-in"), c = chat, body = inp.value.trim(), md = c && c.md; if (!c || !c.msgs || (!body && !md) || c.indo) return;
  inp.value = ""; inp.style.height = ""; c.md = null; chatMd();
  const tmp = { id: "tmp" + Date.now(), sender: user.id, recipient: c.uid, body, created_at: new Date().toISOString() }; let up = null, erro = null, data = null;
  if (md) { c.indo = 1; chatMd() } else { c.msgs.push(tmp); renderChat() }
  try {
    if (md) up = await hmUpload(md.kind === "image" ? await hmResize(md.blob, 1600) : md.blob);
    const r = await sb.from("messages").insert({ recipient: c.uid, body, ...(up ? { [md.kind]: up } : {}) }).select().single(); erro = r.error; data = r.data;
  } catch (e) { erro = e }
  c.indo = 0;
  if (erro) {
    if (up) hmRemoveFile(up); c.msgs = c.msgs.filter(m => m !== tmp); c.md = md || null; if (chat === c) { renderChat(); chatMd(); const i = $("#chat-in"); if (i && !i.value) i.value = body }
    toast(erro.message === HM_COTA ? HM_COTA : md ? "Não foi possível enviar o arquivo. Tente de novo." : "Não foi possível enviar. Essa pessoa pode ter desativado as mensagens."); return;
  }
  if (md) { URL.revokeObjectURL(md.url); c.msgs.push(data) } else Object.assign(tmp, data);
  if (mp.last) mp.last[c.uid] = data; if (chat === c) { chatMd(); if (md) renderChat() }
}
/* foto e áudio: só aparecem se o contas.sql já foi rodado */
const chatUrl = u => /^https:\/\/[a-z0-9.-]+\/storage\/v1\/object\/public\/social\/[\w-]+\/[\w.-]+$/i.test(u || "");
let chatOk = null;
async function chatCap() {
  if (chatOk === null) try { const r = await sb.from("messages").select("image,audio").limit(1); chatOk = !r.error ? true : /column|schema cache/i.test(r.error.message || "") ? false : null } catch (e) { }
  document.querySelectorAll('#chat-form [data-cm="foto"],#chat-form [data-cm="audio"]').forEach(b => b.hidden = !chatOk);
}
function chatMd() {
  const b = $("#chat-md"); if (!b || !chat) return; const m = chat.md;
  b.innerHTML = chat.indo ? `<span class="muted">Enviando…</span>` : m ? `${m.kind === "image" ? `<img src="${m.url}" alt="Foto escolhida">` : `<audio src="${m.url}" controls></audio>`}<button type="button" class="iconbtn" data-cm="tira" aria-label="Tirar o anexo">${ic("x")}</button>` : "";
}
function chatPoe(kind, blob) { if (!chat || chat.indo) return; if (chat.md) URL.revokeObjectURL(chat.md.url); chat.md = { kind, blob, url: URL.createObjectURL(blob) }; chatMd(); const i = $("#chat-in"); if (i) i.focus() }
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("[data-cm]"); if (!b) return; const a = b.dataset.cm;
  if (a === "foto") $("#chat-file").click(); else if (a === "tira") { if (chat && chat.md) { URL.revokeObjectURL(chat.md.url); chat.md = null; chatMd() } }
  else if (a === "audio") { const c = chat, r = await mdMic(); if (r && chat === c) chatPoe("audio", r.blob) }
  else if (a === "ver" && chatUrl(b.dataset.u)) modal2(`<button class="iconbtn mclose" data-close2 aria-label="Fechar">${ic("x")}</button><img class="sl-zoom" src="${esc(b.dataset.u)}" alt="Foto">`);
});
document.addEventListener("change", e => { if (e.target.id !== "chat-file") return; const f = e.target.files[0]; e.target.value = ""; if (!f) return; if (!/^image\//.test(f.type)) { toast("Escolha uma imagem."); return } chatPoe("image", f) });
document.addEventListener("paste", e => { if (e.target.id !== "chat-in" || !chatOk || !e.clipboardData) return; const f = [...e.clipboardData.files].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); chatPoe("image", f) } });
document.addEventListener("submit", e => { if (e.target.id === "chat-form") { e.preventDefault(); sendChat() } });
document.addEventListener("keydown", e => { if (e.target.id === "chat-in" && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat() } });
document.addEventListener("input", e => { if (e.target.id === "chat-in") { e.target.style.height = "auto"; e.target.style.height = Math.min(120, e.target.scrollHeight) + "px" } });

/* ---------- notificações ---------- */
const NTXT = {
  poke: n => `<b>${esc(pName(pOf(n.actor)))}</b> cutucou você 👉`,
  suggest: n => `<b>${esc(pName(pOf(n.actor)))}</b> sugeriu <b>${esc(n.payload.name || "um jogo")}</b>${n.payload.note ? `<span class="nnote">“${esc(n.payload.note)}”</span>` : ""}`,
  message: n => `<b>${esc(pName(pOf(n.actor)))}</b> mandou uma mensagem`,
  friend_request: n => `<b>${esc(pName(pOf(n.actor)))}</b> quer ser seu amigo`,
  friend_accept: n => `<b>${esc(pName(pOf(n.actor)))}</b> aceitou seu pedido de amizade`,
  tag: n => `<b>${esc(pName(pOf(n.actor)))}</b> marcou você ${n.payload.in === "comment" ? "num comentário" : "numa publicação"}${n.payload.text ? `<span class="nnote">“${esc(n.payload.text)}”</span>` : ""}`,
  like: n => `<b>${esc(pName(pOf(n.actor)))}</b> curtiu sua publicação`,
  comment: n => `<b>${esc(pName(pOf(n.actor)))}</b> comentou na sua publicação${n.payload.text ? `<span class="nnote">“${esc(n.payload.text)}”</span>` : ""}`,
  transfer: n => { const w = `<b>${esc(pName(pOf(n.actor)))}</b>`, e = n.payload && n.payload.ev; return e === "accept" ? `${w} aceitou sua proposta 🎉` : e === "decline" ? `${w} recusou sua proposta` : e === "trade" ? `${w} propôs uma troca de fotos 🔁` : `${w} enviou um presente pra você 🎁` },
  ring: n => `<b>${esc((n.payload && n.payload.who) || pName(pOf(n.actor)))}</b> ${n.payload && n.payload.video ? "fez uma chamada de vídeo" : "te ligou"} 📞`,
  pix: n => { const P = n.payload || {}, c = P.coins || 0, u = P.user ? "@" + P.user : pName(pOf(n.actor)); return `<span class="nt-pix"><b>Pix recebido</b><span>Pix no valor de <strong>${c} ${c === 1 ? "Enzola Coin" : "Enzola Coins"}</strong> recebido de <strong>${esc(u)}</strong>.</span>${P.msg ? `<span class="nnote">“${esc(P.msg)}”</span>` : ""}</span>` },
  aviso: n => { const P = n.payload || {}; return `<span class="nt-pix"><b>${esc(P.title || "Jogos Enzola")}</b><span>${esc(P.body || "")}</span></span>` },
  call: n => `<b>${esc((n.payload && n.payload.who) || pName(pOf(n.actor)))}</b> entrou numa call no grupo <b>${esc((n.payload && n.payload.name) || "")}</b> 🎧`,
  duel: n => { const w = `<b>${esc(pName(pOf(n.actor)))}</b>`, e = n.payload && n.payload.ev; return e === "accept" ? `${w} aceitou seu duelo de cartas ⚔️` : e === "decline" ? `${w} recusou seu duelo de cartas` : `${w} desafiou você pro Duelo de Cartas ⚔️` },
};
const NICON = { aviso: "bell", ring: "phone", pix: "gift", call: "headset", poke: "hand", suggest: "gift", message: "message", friend_request: "userplus", friend_accept: "users", tag: "userplus", like: "heart", comment: "message", duel: "layers", transfer: "gift" };
function nActions(n) {
  const a = n.actor;
  if (n.kind === "poke") return `<button class="btn ghost sm" data-fr="poke" data-id="${a}">${ic("hand")}Cutucar de volta</button>`;
  if (n.kind === "ring") return `<button class="btn ghost sm" data-ligar="${a}">${ic("phone")}Ligar de volta</button>`;
  if (n.kind === "pix") return `<a class="btn ghost sm" href="#pacote/bank/extrato">Ver no Enzola Bank</a>`;
  if (n.kind === "call") return `<button class="btn ghost sm" data-go="salas">${ic("headset")}Ir para a call</button>`;
  if (n.kind === "aviso" && n.payload && /^#pacote\/camp\/[a-z0-9]{6,40}(\/avisos)?$/.test(n.payload.url || "")) return `<a class="btn ghost sm" href="${n.payload.url}">Abrir campeonato</a>`;
  if (n.kind === "aviso" && n.payload && /^#salas\/[0-9a-f-]{36}(\/[0-9a-f-]{36})?$/.test(n.payload.url || "")) return `<a class="btn ghost sm" href="${n.payload.url}">Abrir conversa</a>`;
  if (n.kind === "aviso" && n.payload && /^#loja\/p-[a-z]+$/.test(n.payload.url || "")) return `<a class="btn ghost sm" href="${n.payload.url}">Ver na loja</a>`;
  if (n.kind === "aviso" && n.payload && n.payload.url === "#movimento/membro") return `<a class="btn ghost sm" href="#movimento">Ver o Movimento</a>`;
  if (n.kind === "aviso" && n.payload && n.payload.url === "#movimento/mural") return `<a class="btn ghost sm" href="#movimento/mural">Ver o mural</a>`;
  if (n.kind === "aviso" && n.payload && /^#amigo\/[0-9a-f-]{36}$/.test(n.payload.url || "")) return `<a class="btn ghost sm" href="${n.payload.url}">Ver perfil</a>`;
  if (n.kind === "aviso" && n.payload && n.payload.url === "#movimento") return `<a class="btn ghost sm" href="#moderacao/movimento">Ver inscrições</a>`;
  if (n.kind === "aviso" && n.payload && n.payload.url === "#minigames/mega") return `<a class="btn ghost sm" href="#minigames/mega">Ver o sorteio</a>`;
  if (n.kind === "aviso" && n.payload && n.payload.url === "#minigames/manager") return `<a class="btn ghost sm" href="#minigames/manager">Abrir o Enzola Manager</a>`;
  if (n.kind === "message") return `<button class="btn ghost sm" data-fr="chat" data-id="${a}">${ic("message")}Responder</button>`;
  if (n.kind === "suggest") return `${gameHref(n.payload) ? `<a class="btn ghost sm" href="#${gameHref(n.payload)}">Ver jogo</a>` : ""}<button class="btn ghost sm" data-nt="addwish" data-id="${n.id}">${ic("bookmark")}Quero</button>`;
  if (n.kind === "friend_request") { const r = fr.rows.find(f => f.requester === a && f.addressee === user.id && f.status === "pending"); return r ? `<button class="btn sm" data-fr="accept" data-id="${r.id}">${ic("check")}Aceitar</button>` : `<a class="btn ghost sm" href="#amigos">Ver amigos</a>` }
  if (n.kind === "friend_accept") return `<a class="btn ghost sm" href="#amigo/${a}">Ver perfil</a>`;
  if (n.kind === "transfer") return `<button class="btn ghost sm" data-go="trocas">Ver proposta</button>`;
  if (n.kind === "duel") return `<button class="btn ghost sm" data-go="duelo">${n.payload && n.payload.ev === "decline" ? "Ver jogo" : "Abrir duelo"}</button>`;
  if (n.kind === "tag" || n.kind === "like" || n.kind === "comment") return `<button class="btn ghost sm" data-go="${n.payload && /^[0-9a-f-]{36}$/i.test(n.payload.post_id || "") ? "post/" + n.payload.post_id : "inicio"}">${n.kind === "comment" ? "Ver comentário" : "Ver no feed"}</button>`;
  return "";
}
async function loadNotifs() {
  if (!caps.v3 || !user) { updateBell(); return }
  const { data, error } = await sb.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(40);
  if (error) return;
  fr.notifs = (data || []).sort((x, y) => new Date(y.created_at) - new Date(x.created_at)); fr.nLoaded = true;
  await loadProfiles(fr.notifs.map(n => n.actor)); updateBell();
}
function updateBell() {
  const b = $("#nt-badge"); if (!b) return;
  const n = fr.notifs.filter(x => !x.read_at).length; b.hidden = !n; b.textContent = n > 9 ? "9+" : n;
  $("#bell").hidden = $("#msgs").hidden = !caps.v3 && !!user;
  if (!$("#npanel").hidden) renderNotifs();
}
function renderNotifs() {
  const el = $("#npanel");
  el.innerHTML = `<div class="np-h"><b>Notificações</b></div>${pushPromo()}
    <div class="np-list">${fr.notifs.length ? fr.notifs.map(n => `<div class="nt ${n.read_at && !(fr.fresh && fr.fresh.has(n.id)) ? "" : "new"}"><span class="av xs">${n.kind === "aviso" ? `<img src="${esc((n.payload && n.payload.img) || "hipopotamo.webp")}" alt="">` : avatar(pOf(n.actor).avatar)}</span><span class="nt-ic ${n.kind}">${ic(NICON[n.kind] || "bell")}</span>
      <div class="nt-b"><p>${(NTXT[n.kind] || (() => ""))(n)}</p>${n.kind === "suggest" && n.payload.cover_url ? `<span class="nt-cover"><img alt="" referrerpolicy="no-referrer" loading="lazy" src="${esc(n.payload.cover_url)}"></span>` : ""}<time>${rel(n.created_at)}</time><div class="nt-a">${nActions(n)}</div></div></div>`).join("")
      : `<div class="empty" style="padding:28px 16px"><b>Nada por aqui</b>Cutucadas, sugestões e mensagens dos amigos aparecem aqui.</div>`}</div>`;
}
/* abriu o sininho = leu. As novas continuam destacadas (fr.fresh) até o painel fechar */
async function markAllRead() {
  const ids = fr.notifs.filter(n => !n.read_at).map(n => n.id); if (!ids.length) return; fr.fresh = new Set([...(fr.fresh || []), ...ids]);
  const now = new Date().toISOString(); fr.notifs.forEach(n => { if (!n.read_at) n.read_at = now });
  updateBell();
  await sb.from("notifications").update({ read_at: now }).eq("user_id", user.id).is("read_at", null);
}
async function sysNotify(title, body) {
  if (lsGet("pref-push") || !lsGet("pref-sysnotif") || !("Notification" in window) || Notification.permission !== "granted" || !document.hidden) return;
  try { const r = await navigator.serviceWorker.ready; r.showNotification(title, { body, icon: "icons/notif.png", badge: "icons/badge.png", tag: "enzola" }) }
  catch (e) { try { new Notification(title, { body, icon: "icons/notif.png" }) } catch (e2) { } }
}
async function onNotif(n) {
  if (fr.notifs.some(x => x.id === n.id)) return;
  await loadProfiles([n.actor]);
  fr.notifs.unshift({ ...n, payload: n.payload || {} }); updateBell(); if (!$("#npanel").hidden && !document.hidden) markAllRead();
  const who = pName(pOf(n.actor));
  const txt = { poke: `${who} cutucou você! 👉`, suggest: `${who} sugeriu ${n.payload && n.payload.name || "um jogo"} para você`, message: `Nova mensagem de ${who}`, friend_request: `${who} quer ser seu amigo`, friend_accept: `${who} aceitou seu pedido de amizade`, tag: `${who} marcou você`, like: `${who} curtiu sua publicação`, transfer: n.payload && n.payload.ev === "accept" ? `${who} aceitou sua proposta 🎉` : n.payload && n.payload.ev === "decline" ? `${who} recusou sua proposta` : n.payload && n.payload.ev === "trade" ? `${who} propôs uma troca de fotos 🔁` : `${who} enviou um presente pra você 🎁`, duel: n.payload && n.payload.ev === "accept" ? `${who} aceitou seu duelo de cartas ⚔️` : n.payload && n.payload.ev === "decline" ? `${who} recusou o duelo` : `${who} desafiou você pro Duelo de Cartas ⚔️`, comment: `${who} comentou na sua publicação` }[n.kind];
  if (n.kind === "message" && chat && chat.uid === n.actor && $("#chat-list")) return;
  if (n.kind === "ring") { if (typeof lgIncoming === "function") lgIncoming(n.actor, n.payload && n.payload.video, n.created_at); return }
  if (n.kind === "aviso") { const P = n.payload || {}; if (/^#loja\/p-/.test(P.url || "") && typeof dpCarrega === "function") { dpCarrega(); if (typeof walletLoad === "function") walletLoad(true).then(() => { if ($("#lgs-ovl")) lgShopRender() }) } toast(`${P.title || ""} ${P.body || ""}`.trim()); return }
  if (n.kind === "pix") { pixPop(n); if (typeof walletLoad === "function") walletLoad(true).then(() => { if (typeof walletRefresh === "function") walletRefresh() }); return }
  if (txt) { toast(txt); sysNotify("Jogos Enzola", txt) }
  if (n.kind === "transfer" && typeof xfLoad === "function") xfLoad();
  if (n.kind === "poke") { const b = $("#bell"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); if (lsGet("pref-vibrate") !== false && navigator.vibrate) navigator.vibrate([90, 60, 90]) }
}
async function onMessage(m) {
  if (chat && chat.uid === m.sender && $("#chat-list")) {
    if (!chat.msgs.some(x => x.id === m.id)) { chat.msgs.push(m); renderChat() }
    await sb.from("messages").update({ read_at: new Date().toISOString() }).eq("id", m.id);
    const nn = fr.notifs.find(n => n.kind === "message" && n.actor === m.sender && !n.read_at); if (nn) { nn.read_at = new Date().toISOString(); updateBell() }
    return;
  }
  if (mp.last) mp.last[m.sender] = m; fr.unread[m.sender] = (fr.unread[m.sender] || 0) + 1; updateBadge();
  if (frHere()) renderFriends(); if (tab === "amigo") renderFriendPage();
}
function subscribeRT() {
  if (!sb || !sb.channel || !user) return; unsubRT();
  const me = user.id;
  try {
    rtChans.push(sb.channel("amizades-" + me).on("postgres_changes", { event: "*", schema: "public", table: "friendships" }, p => {
      const r = p.new || {};
      if (!caps.v3) {
        if (p.eventType === "INSERT" && r.addressee === me) toast("Você recebeu um pedido de amizade!");
        if (p.eventType === "UPDATE" && r.requester === me && r.status === "accepted") toast("Seu pedido de amizade foi aceito!");
      }
      loadFriends();
    }).subscribe());
    if (caps.v3) {
      if (typeof xfLoad === "function") xfLoad();
      rtChans.push(sb.channel("notif-" + me).on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${me}` }, p => onNotif(p.new)).subscribe());
      rtChans.push(sb.channel("msg-" + me).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `recipient=eq.${me}` }, p => onMessage(p.new)).subscribe());
    }
  } catch (e) { }
}
function unsubRT() { for (const c of rtChans) { try { sb.removeChannel(c) } catch (e) { } } rtChans = [] }
async function socialStart() { await loadFriends(); await applyInvite(); await loadNotifs(); subscribeRT(); pushSync() }
function socialReset() { if (typeof slReset === "function") slReset(); if (typeof hmReset === "function") hmReset(); unsubRT(); fr = newFr(); fpv = null; chat = null; updateBadge(); updateBell() }

/* ---------- jogos dos amigos (para "amigos que têm") ---------- */
async function friendsWithGame(name) {
  if (!user) return [];
  if (!fr.loaded) await loadFriends();
  const ids = frAccepted().map(other); if (!ids.length) return [];
  if (!fr.allGames) { const r = await sb.from("games").select("user_id,name,status,rating").in("user_id", ids); fr.allGames = r.data || [] }
  const n = norm(name);
  return fr.allGames.filter(g => norm(g.name) === n).map(g => ({ g, p: pOf(g.user_id) }));
}

/* ---------- página do amigo ---------- */
async function openFriendPage(uid) {
  if (!fr.loaded) { renderFriendPage(); await loadFriends() }
  if (fpv && fpv.uid === uid && fpv.games) { renderFriendPage(); return }
  fpv = { uid, games: null, sub: "geral", q: "", st: "" }; renderFriendPage();
  await loadProfiles([uid]);
  const { data, error } = await sb.from("games").select("*").eq("user_id", uid).order("n");
  if (!fpv || fpv.uid !== uid) return;
  fpv.games = error ? [] : (data || []); fpv.err = !!error; renderFriendPage();
}
function compat(gs) {
  const mine = new Map(games.map(g => [norm(g.name), g]));
  const common = gs.filter(g => mine.has(norm(g.name)));
  const both = common.filter(g => g.rating != null && mine.get(norm(g.name)).rating != null);
  const pct = both.length ? Math.round(100 - both.reduce((a, g) => a + Math.abs(g.rating - mine.get(norm(g.name)).rating), 0) / both.length * 10) : null;
  return { mine, common, both, pct: pct == null ? null : Math.max(0, pct) };
}
function renderFriendPage() {
  const el = $("#amigo"); if (tab !== "amigo") return;
  if (!fpv || !fr.loaded || !fpv.games) { el.innerHTML = hippoLoad("Nadando até o perfil do seu amigo…", "big"); return }
  const uid = fpv.uid, p = pOf(uid), gs = fpv.games, friend = isFriend(uid), rel0 = frRel(uid);
  if (!friend) {
    el.innerHTML = `<button class="btn ghost sm" data-go="amigos">${ic("back")}Amigos</button>${bannerHTML(p, null)}</div><div class="phead"><div class="av lg">${avatar(p.avatar)}</div><div class="pid"><h1>${esc(pName(p))}</h1><div class="un">@${esc(p.username)}${tagOf(p)}</div>${movTag(p.user_id)}</div></div>
    <div class="panel empty" style="margin-top:24px"><b>Vocês ainda não são amigos</b>${rel0 ? "O pedido de amizade está pendente." : "Envie um pedido para ver a biblioteca e conversar."}<br>${rel0 ? "" : `<button class="btn sm" data-fr="request" data-id="${uid}">${ic("userplus")}Enviar pedido</button>`}</div>`;
    return;
  }
  const cur = gs.find(g => g.id === p.now_playing) || gs.find(g => g.status === "Jogando");
  const favs = (p.favorites || []).map(id => gs.find(g => g.id === id)).filter(Boolean).slice(0, 5);
  const { fin, avg, hrs } = statsOf(gs), { mine, common, pct } = compat(gs);
  const wl = gs.filter(g => g.wishlist || g.status === "Não comprado");
  const lib = gs.filter(g => !(g.wishlist || g.status === "Não comprado"));
  const since = rel0 && rel0.created_at ? new Date(rel0.created_at).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }) : "";
  const unread = fr.unread[uid] || 0, v3 = caps.v3;
  const sub = fpv.sub;
  const subs = [["geral", "Visão geral"], ["acervo", "🗂️ Acervo"], ["biblioteca", `Biblioteca · ${lib.length}`], ["comum", `Em comum · ${common.length}`], ["desejos", `Desejos · ${wl.length}`]];
  gs.forEach(g => qvGames.set("f:" + g.id, { g, owner: pName(p) }));
  const gameCard = g => `<button class="card" data-qv="f:${g.id}" aria-label="Ver resumo de ${esc(g.name)}"><div class="poster"><span class="tag badge ${stClass(g.status)}">${esc(g.status)}</span>${cover(g)}</div><div class="t">${esc(g.name)}</div><div class="meta">${[g.platform, g.rating != null ? "nota " + rateTxt(g) : ""].filter(Boolean).map(esc).join(" · ")}</div></button>`;
  let body = "";
  if (sub === "geral") {
    const tiers = TIERS.map(([t, c]) => [t, c, gs.filter(g => g.tier === t).sort((a, b) => (a.tier_order || 0) - (b.tier_order || 0))]).filter(x => x[2].length);
    body = `<div class="pgrid"><div>
      ${cur ? `<div class="blk"><div class="blk-h"><h3>${ic("play")}Jogando agora</h3></div><div class="now nohover"><button class="poster qv-btn" data-qv="f:${cur.id}" aria-label="Ver resumo de ${esc(cur.name)}">${cover(cur)}</button><div class="now-b"><span class="k">Jogando agora</span><span class="t">${esc(cur.name)}</span><span class="m">${[cur.platform, cur.genre, hoursTxt(cur.hours)].filter(Boolean).map(esc).join(" · ")}</span>${cur.review ? `<span class="q">“${esc(cur.review)}”</span>` : ""}${mine.has(norm(cur.name)) ? `<span class="kchip br">você também tem</span>` : ""}</div></div></div>` : ""}
      ${favs.length ? `<div class="blk"><div class="blk-h"><h3>${ic("heart")}Favoritos</h3></div><div class="favgrid">${favs.map((g, i) => `<button class="fav" data-qv="f:${g.id}" aria-label="Ver resumo de ${esc(g.name)}"><div class="poster"><span class="rank">${i + 1}</span>${cover(g)}</div><div class="n">${esc(g.name)}</div><div class="r">${g.rating != null ? "Nota " + rateTxt(g) : ""}</div></button>`).join("")}</div></div>` : ""}
      ${tiers.length ? `<div class="blk"><div class="blk-h"><h3>${ic("layers")}Tier list</h3></div>${tiers.map(([t, c, l]) => `<div class="tier"><div class="lab" style="background:${c}">${t}</div><div class="zone">${l.map(g => `<div class="tcw"><button class="tc" data-qv="f:${g.id}" title="${esc(g.name)}">${cover(g)}</button><span class="tcn">${esc(g.name)}</span></div>`).join("")}</div></div>`).join("")}</div>` : ""}
      ${!cur && !favs.length && !tiers.length ? `<div class="panel empty"><b>Perfil ainda vazio</b>${esc(pName(p))} ainda não montou favoritos nem tier list.</div>` : ""}
    </div><aside>
      <div class="blk"><div class="blk-h"><h3>${ic("clock")}Atividade recente</h3></div><div id="atv-fr"></div></div>
    </aside></div>`;
  } else if (sub === "acervo") {
    body = `<div id="acv-box" class="acv"></div>`;
  } else if (sub === "biblioteca") {
    const q = norm(fpv.q), list = lib.filter(g => (!q || norm(g.name).includes(q)) && (!fpv.st || g.status === fpv.st));
    body = `<div class="bar"><span class="inp grow">${ic("search")}<input type="search" id="fpq" placeholder="Buscar na biblioteca de ${esc(pName(p))}" value="${esc(fpv.q)}"></span></div>
      <div class="chips">${[["", "Todos"], ["Finalizado", "Finalizados"], ["Jogando", "Jogando"], ["Não iniciado", "Não iniciados"]].map(([v, l]) => `<button class="chip" data-fpst="${v}" aria-pressed="${fpv.st === v}">${l}</button>`).join("")}</div>
      <div class="grid">${list.length ? list.map(gameCard).join("") : empty("Nada encontrado", "Tente outro nome ou filtro.")}</div>`;
  } else if (sub === "comum") {
    const theyFinished = lib.filter(g => g.status === "Finalizado" && (g.rating ?? 0) >= 8 && !mine.has(norm(g.name))).slice(0, 8);
    body = `${window.PFX ? PFX.compara(uid) : ""}${common.length ? `<div class="panel cmp"><div class="cmp-h"><span></span><span>Jogo</span><span>Você</span><span>${esc(pName(p))}</span></div>${common.map(g => { const m = mine.get(norm(g.name)); const diff = g.rating != null && m.rating != null ? Math.abs(g.rating - m.rating) : null; return `<div class="cmp-r"><span class="mini">${cover(g)}</span><span class="cmn-n">${esc(g.name)}${diff != null ? `<small class="${diff <= 1 ? "agree" : diff >= 3 ? "disagree" : ""}">${diff <= 1 ? "Notas parecidas" : diff >= 3 ? "Opiniões bem diferentes" : ""}</small>` : ""}</span><span><b>${rateTxt(m)}</b><small>${esc(m.status)}</small></span><span><b>${rateTxt(g)}</b><small>${esc(g.status)}</small></span></div>` }).join("")}</div>` : `<div class="panel empty"><b>Nenhum jogo em comum ainda</b>Que tal começar por uma recomendação abaixo?</div>`}
      ${theyFinished.length ? `<div class="blk" style="margin-top:28px"><div class="blk-h"><h3>${ic("star")}${esc(pName(p))} recomenda (zerou com nota alta e você não tem)</h3></div><div class="grid">${theyFinished.map(gameCard).join("")}</div></div>` : ""}`;
  } else {
    body = `<p class="hint" style="margin:0 0 14px">Ideias de presente: toque num jogo para ver onde está mais barato.</p><div class="grid">${wl.length ? wl.map(gameCard).join("") : empty("Lista de desejos vazia", `${esc(pName(p))} ainda não guardou jogos para comprar.`)}</div>`;
  }
  el.innerHTML = `<button class="btn ghost sm fp-back" data-go="amigos">${ic("back")}Amigos</button>
  ${bannerHTML(p, cur)}</div>
  <div class="phead">
    <div class="av lg">${avatar(p.avatar)}</div>
    <div class="pid"><h1>${esc(pName(p))}</h1><div class="un">@${esc(p.username)}${tagOf(p)}${since ? ` · amigos desde ${since}` : ""}</div>${window.PFX ? PFX.titulo(uid) : ""}${(labLoad([uid]), labHTML(uid))}${movTag(uid)}${p.birthday && typeof agBdayTxt === "function" ? `<div class="bday-tag${p.birthday === agMD(new Date()) ? " now" : ""}">🎂 Aniversário: ${agBdayTxt(p.birthday)}${p.birthday === agMD(new Date()) ? " · é hoje!" : ""}</div>` : ""}${window.MVD ? MVD.parabens(uid, p.birthday) : ""}</div>
    <div class="pstats">
      <div class="pstat"><b data-frn="${uid}">·</b><span>Amigos</span></div><div class="pstat"><b>${gs.length}</b><span>Jogos</span></div><div class="pstat"><b>${fin}</b><span>Zerados</span></div>
      <div class="pstat"><b>${avg}</b><span>Nota média</span></div>${hrs ? `<div class="pstat"><b>${Math.round(hrs)}</b><span>Horas</span></div>` : ""}
      ${pct != null ? `<div class="pstat hl"><b>${pct}%</b><span>Compatível</span></div>` : ""}
    </div>
  </div>
  ${p.bio ? `<p class="bio">${esc(p.bio)}</p>` : ""}
  ${window.PFX ? PFX.vitrine(uid) : ""}${typeof AK !== "undefined" ? AK.perfil(uid) : ""}
  <div class="fp-acts">
    ${v3 ? `<button class="btn" data-fr="chat" data-id="${uid}">${ic("message")}Mensagem${unread ? ` <span class="ubadge light">${unread}</span>` : ""}</button><button class="btn ghost" data-ligar="${uid}">${ic("phone")}Ligar</button>` : ""}
    <details class="fp-more"><summary class="btn ghost">⋯ Mais</summary><div class="fp-menu">
    ${v3 ? `<button class="btn ghost" data-ligar="${uid}:v">📹 Chamada de vídeo</button>
    <button class="btn ghost" data-fr="poke" data-id="${uid}">${ic("hand")}Cutucar</button>
    <button class="btn ghost" data-fr="duel" data-id="${uid}">⚔️ Desafiar</button>
    <button class="btn ghost" data-fr="xfgift" data-id="${uid}">🎁 Presentear</button>
    <button class="btn ghost" data-fr="xftrade" data-id="${uid}">🔁 Trocar fotos</button>
    <button class="btn ghost" data-fr="suggest" data-id="${uid}">${ic("gift")}Sugerir jogo</button>` : ""}
    <button class="btn ghost" data-fp-sub="comum">${ic("users")}Comparar</button>
    <button class="btn ghost danger-text" data-fr="unfriend" data-id="${rel0.id}" title="Remover amigo">${ic("trash")}<span>Remover amigo</span></button></div></details>
  </div>
  ${typeof stHl === "function" ? stHl(uid) : ""}
  <div class="subtabs" role="tablist">${subs.map(([k, l]) => `<button role="tab" aria-selected="${sub === k}" data-fp-sub="${k}">${l}</button>`).join("")}</div>
  <div class="fp-body">${body}</div>`;
  frnFill(el); if (typeof stHlFill === "function") stHlFill();
  if (sub === "geral" && window.ATV) ATV.mount($("#atv-fr"), uid, { mini: true, gs: () => gs });
  if (sub === "acervo") { const box = $("#acv-box"), go = () => window.ACV && ACV.mount(box, uid, false); if (window.ACV) go(); else loadJs("acervo.js").then(go, () => { }) }
}
document.addEventListener("input", e => { if (e.target.id === "fpq" && fpv) { fpv.q = e.target.value; const pos = e.target.selectionStart; renderFriendPage(); const i = $("#fpq"); if (i) { i.focus(); i.setSelectionRange(pos, pos) } } });

/* ---------- grupos ---------- */
function openNewGroup() {
  const fl = frAccepted();
  modalShell(`<h2>Novo grupo</h2><p class="sub">Dê um nome e escolha amigos para entrar.</p>
  <div class="f"><label>Nome do grupo<input type="text" id="g-name" maxlength="40" placeholder="Ex.: Squad de sábado"></label>
  <div><div class="fld" style="margin-bottom:6px">Amigos</div><div class="picker">${fl.length ? fl.map(f => { const p = pOf(other(f)); return `<label class="pk"><input type="checkbox" data-gk="${p.user_id}"><span class="av xs">${avatar(p.avatar)}</span><span>${esc(pName(p))} <span class="muted">@${esc(p.username || "")}</span></span></label>` }).join("") : `<div class="empty" style="padding:16px">Você ainda não tem amigos. Pode criar o grupo e adicionar depois.</div>`}</div></div></div>
  <div class="acts"><button class="btn ghost" data-close>Cancelar</button><button class="btn" data-fr="gcreate">Criar grupo</button></div>`);
  $("#g-name").focus();
}
/* ---------- ofensiva e metas do grupo (Enzolingo) ---------- */
const GRP_TIERS = [{ pts: 100, coins: 20 }, { pts: 250, coins: 40 }, { pts: 500, coins: 80 }, { pts: 750, coins: 150 }, { pts: 1000, coins: 300, skin: "ff" }];
const spDay = (off = 0) => { const d = new Date(Date.now() - off * 864e5); return d.toLocaleDateString("sv", { timeZone: "America/Sao_Paulo" }) };
function gStats(gid) {
  const gm = fr.gm && fr.gm[gid]; if (fr.gm) return gm ? { total: gm.total, streak: gm.of.agora, maior: gm.of.maior, todayN: gm.hoje_n, todayOn: gm.of.hoje } : { total: 0, streak: 0, maior: 0, todayN: 0, todayOn: false };
  const rows = (fr.gact || []).filter(r => r.group_id === gid), byDay = {};
  let total = 0; for (const r of rows) { total += r.points; if (r.points > 0) (byDay[r.day] = byDay[r.day] || new Set()).add(r.user_id) }
  const act = d => (byDay[d] ? byDay[d].size : 0) >= 2;
  let off = act(spDay(0)) ? 0 : 1, streak = 0; while (act(spDay(off))) { streak++; off++ }
  return { total, streak, todayN: byDay[spDay(0)] ? byDay[spDay(0)].size : 0, todayOn: act(spDay(0)) };
}
const gSummary = gid => { const st = gStats(gid); return `<div class="g-sum"><span class="g-fire${st.todayOn ? " on" : ""}">🔥 ${st.streak}</span><span class="muted">${st.total} pts</span></div>` };
async function gClaim(gid, i) {
  const t = GRP_TIERS[i]; if (!t || typeof lgAward !== "function") return;
  const { data, error } = await sb.rpc("group_claim", { gid, p_tier: i });
  if (error || !data) { toast("Meta ainda não liberada ou já resgatada."); return }
  fr.gclaims.push({ group_id: gid, user_id: user.id, tier: i });
  // as moedas (e a skin da meta máxima) entram pelo servidor junto com o resgate
  if (typeof W !== "undefined" && !W.missing) await walletLoad(true);
  else { lgAward(t.coins); if (t.skin) { lg = lg || lgLoad(); lg.skins = { ...(lg.skins || {}), [t.skin]: true }; lgSave(true) } }
  toast(t.skin ? `Meta máxima! +${t.coins} Enzola Coins e a skin “Enzola Free Fire” 🔥` : `+${t.coins} Enzola Coins resgatados!`);
  if (typeof lgBeep === "function") lgBeep("ok"); openGroup(gid);
}
/* temporada do mês, desafio da semana, ofensiva e quem mais ajudou (perfil-1.sql: os números precisam bater com grupo_premio) */
const G_MES = [[500, 40], [1500, 80], [3000, 150, "comum"], [6000, 300, "raro"]], G_OF = [[7, 50, "comum"], [30, 150, "raro"], [100, 500, "epico"]], G_BAU = { comum: "baú comum", raro: "baú raro", epico: "baú épico" };
const G_SEM = [m => [`Joguem ${m} partidas juntos`, "partidas"], m => [`Juntem ${m} pessoas jogando no mesmo dia`, "pessoas"], m => [`Somem ${m} pontos na semana`, "pontos"], m => [`Joguem ${m} jogos diferentes`, "jogos"], m => [`Acendam a chama em ${m} dias`, "dias"]];
const gMesNome = () => new Date(spDay(0) + "T12:00:00").toLocaleDateString("pt-BR", { month: "long" }), gSegunda = () => { const d = new Date(spDay(0) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10) };
const gPegou = k => (fr.gres || []).includes(k), gBarra = (v, m, l) => `<div class="g-bar" role="progressbar" aria-label="${l}" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${Math.min(v, m)}"><i style="width:${Math.min(100, v / m * 100)}%"></i></div>`;
const gPremio = (c, b) => `<span class="g-rw">${typeof gbI === "function" ? gbI() : ""}+${c}</span>${b ? `<small>${G_BAU[b]}</small>` : ""}`;
function gBotao(gid, tipo, i, ok, chave, falta) { return gPegou(chave) ? `<small class="g-okk">${ic("check")}Recebido</small>` : ok ? `<button class="btn sm" data-fr="gpremio" data-gid="${gid}" data-id="${tipo}:${i}">Resgatar</button>` : `<small class="muted">${falta}</small>` }
function groupLingoHTML(gid) {
  const st = gStats(gid), gm = fr.gm && fr.gm[gid], g = fr.groups.find(x => x.id === gid) || {}, done = new Set((fr.gclaims || []).filter(c => c.group_id === gid).map(c => c.tier)), max = GRP_TIERS[GRP_TIERS.length - 1].pts, fechou = GRP_TIERS.every((_, i) => done.has(i)), pend = GRP_TIERS.some((t, i) => st.total >= t.pts && !done.has(i));
  const chama = `<div class="g-flame${st.todayOn ? " on" : ""}"><span class="g-fi" aria-hidden="true">🔥</span><div><b>${st.streak} ${st.streak === 1 ? "dia" : "dias"} de ofensiva</b><small class="muted">${st.todayOn ? "Ofensiva de hoje garantida" : `Hoje: ${st.todayN} de 2 pessoas pontuaram`}${st.maior > st.streak ? `. Recorde: ${st.maior} dias` : ""}</small></div></div>`;
  const fixas = `<details class="g-fix"${!gm || pend ? " open" : ""}><summary>Metas do grupo <small>${fechou ? "todas recebidas" : `${preco(st.total)} de ${preco(max)} pontos`}</small></summary>${fechou ? "" : gBarra(st.total, max, "Pontos do grupo")}
    <div class="g-tiers">${GRP_TIERS.map((t, i) => { const ok = st.total >= t.pts, got = done.has(i);
      return `<div class="g-tier${ok ? " ok" : ""}${got ? " got" : ""}"><b>${preco(t.pts)}</b><span class="g-rw">${typeof gbI === "function" ? gbI() : ""}+${t.coins}</span>${t.skin ? `<img class="g-skin" src="loja/h-ff.webp" alt="Skin Enzola Free Fire">` : ""}
      ${got ? `<small class="g-okk">${ic("check")}Recebido</small>` : ok ? `<button class="btn sm" data-fr="gclaim" data-gid="${gid}" data-i="${i}">Resgatar</button>` : `<small class="muted">faltam ${preco(t.pts - st.total)}</small>`}</div>` }).join("")}</div></details>`;
  const regra = `<p class="muted g-how">Cada moeda ganha nos minigames vale 1 ponto, e o Enzolingo e o Termo também contam. Cada pessoa soma até 300 pontos por dia. A chama acende quando 2 pessoas pontuam no mesmo dia.</p>`;
  if (!gm) return `<div class="g-lingo">${chama}</div>${fixas}${regra}`;
  const S = gm.sem, [tx, un] = G_SEM[S.k](S.m), sOk = S.v >= S.m, per = openGroup.per === "m" ? "m" : "s", L = [...gm.gente].filter(x => x[per] > 0 && fr.members.some(m => m.group_id === gid && m.user_id === x.u)).sort((a, b) => b[per] - a[per]), mx = L.length ? L[0][per] : 1, d = new Date(spDay(0) + "T12:00:00Z").getUTCDay(), falta = d === 0 ? 0 : 7 - d;
  const prox = G_MES.find(t => gm.mes < t[0]), mes = gMesNome();
  return `<div class="g-mt">
    <section class="g-cx g-sem${sOk ? " ok" : ""}"><header><h3>Desafio da semana</h3><small class="muted">${falta ? `termina em ${falta + 1} dias` : "último dia"}</small></header><p><b>${tx}</b></p>${gBarra(S.v, S.m, tx)}<footer><span>${preco(S.v)} de ${preco(S.m)} ${un}</span><span class="g-pz">${gPremio(60, "comum")}</span>${gBotao(gid, "sem", 0, sOk, "sem-" + gSegunda(), "")}</footer></section>
    <section class="g-cx"><header><h3>Temporada de ${mes}</h3><small class="muted">${preco(gm.mes)} pontos</small></header>${gBarra(gm.mes, prox ? prox[0] : G_MES[3][0], "Pontos da temporada")}<div class="g-tiers q4">${G_MES.map(([p, c, b], i) => { const ok = gm.mes >= p, k = `mes-${spDay(0).slice(0, 7)}-${i}`; return `<div class="g-tier${ok ? " ok" : ""}${gPegou(k) ? " got" : ""}"><b>${preco(p)}</b>${gPremio(c, b)}${gBotao(gid, "mes", i, ok, k, `faltam ${preco(p - gm.mes)}`)}</div>` }).join("")}</div><p class="muted g-how">Recomeça todo dia 1º. Cada pessoa recebe uma vez por mês, e precisa ter feito 30 pontos.</p></section>
    <section class="g-cx"><header><h3>Quem mais ajudou</h3><div class="g-per" role="group" aria-label="Período">${[["s", "Semana"], ["m", "Mês"]].map(([k, n]) => `<button data-fr="gper" data-gid="${gid}" data-id="${k}" aria-pressed="${per === k}">${n}</button>`).join("")}</div></header>${L.length ? `<ol class="g-aj">${L.slice(0, 10).map(x => { const eu = x.u === user.id, p = eu ? { ...(profile || {}), username: uname() } : pOf(x.u); return `<li class="${eu ? "eu" : ""}"><span class="av xs">${avatar(p.avatar)}</span><b>${esc(eu ? "Você" : pName(p))}</b><i><u style="transform:scaleX(${x[per] / mx})"></u></i><em>${preco(x[per])}</em></li>` }).join("")}</ol>` : `<p class="muted">Ninguém pontuou ${per === "s" ? "nesta semana" : "neste mês"} ainda.</p>`}</section>
    <section class="g-cx">${chama}<div class="g-tiers q3">${G_OF.map(([n, c, b], i) => { const ok = st.maior >= n, k = "of-" + n; return `<div class="g-tier${ok ? " ok" : ""}${gPegou(k) ? " got" : ""}"><b>${n} dias</b>${gPremio(c, b)}${gBotao(gid, "of", i, ok, k, `faltam ${n - st.streak}`)}</div>` }).join("")}</div></section>
    ${fixas}${regra}<button class="btn ghost sm g-rkb" data-fr="grank" data-gid="${gid}">${ic("trophy")}Ranking entre grupos</button></div>`;
}
/* atualiza os números quando a pessoa abre as metas */
async function gAtualiza(gid) {
  if (!sb || !user) return; const [, z] = await Promise.all([gMetas(), fr.gm === null ? { data: [] } : sb.rpc("grupo_resgates").then(x => x, () => ({ error: 1 }))]); fr.gres = z.error ? fr.gres || [] : z.data || [];
  const at = document.querySelector(`#modal .modal[data-g="${gid}"] .g-sec`); if (at && openGroup.sec === "metas") at.innerHTML = groupLingoHTML(gid);
}
async function gResgata(gid, tipo, i, b) {
  b.disabled = true; const { data, error } = await sb.rpc("grupo_premio", { gid, p_tipo: tipo, p_i: i }).then(x => x, () => ({ error: {} }));
  if (error || !data) { b.disabled = false; return toast(error && error.code === "P0001" ? error.message + "." : "Não consegui resgatar agora. Tente de novo.") }
  if (typeof walletApply === "function") walletApply(data); if (typeof walletRefresh === "function") walletRefresh(); const [c, bau] = tipo === "sem" ? [60, "comum"] : (tipo === "mes" ? G_MES : G_OF)[i].slice(1);
  toast(`+${c} Enzola Coins${bau ? ` e um ${G_BAU[bau]}` : ""}!`); if (typeof lgBeep === "function") lgBeep("ok"); gAtualiza(gid);
}
async function gRanking(gid) {
  modalShell(`<h2>Ranking entre grupos</h2><p class="sub">Pontos de ${gMesNome()}. Só entram os grupos que escolheram participar.</p><div id="g-rk"><p class="muted">Carregando…</p></div>`); const z = await sb.rpc("grupo_ranking").then(x => x, () => ({ error: 1 })), B = $("#g-rk"); if (!B) return; const L = z.data || [], g = fr.groups.find(x => x.id === gid);
  B.innerHTML = z.error ? `<p class="muted">O ranking ainda não está ligado.</p>` : `${L.length ? `<div class="hub-rk">${L.map(x => `<div class="hub-rk-r${x.meu ? " me" : ""}"><b class="hub-rk-n">${x.pos}</b>${gPic({ name: x.nome, photo: x.foto }, "sm")}<span>${esc(x.nome)}<small class="muted"> ${x.n} ${x.n === 1 ? "pessoa" : "pessoas"}</small></span><b>${preco(x.pts)}</b></div>`).join("")}</div>` : `<div class="panel empty"><b>Nenhum grupo participando ainda</b>O dono liga a opção na aba Grupo.</div>`}${g && g.owner === user.id && g.ranking === false ? `<button class="btn" data-fr="grkon" data-gid="${gid}" style="margin-top:14px">Participar com ${esc(g.name)}</button>` : ""}`;
}
/* foto do grupo: usada na lista de grupos, na barra das salas e aqui no modal */
const gPic = (g, cls = "") => g && g.photo ? `<span class="gpic ${cls}" style="background-image:url('${esc(g.photo)}')"></span>` : `<span class="gpic ${cls} none">${esc([...String((g && g.name) || "?").trim()][0] || "?").toUpperCase()}</span>`;
/* configurações do grupo: em seções, uma de cada vez */
function openGroup(gid, sec) {
  const g = fr.groups.find(x => x.id === gid); if (!g) { closeModal(); return }
  const own = g.owner === user.id, ms = fr.members.filter(m => m.group_id === gid), mod = own || !!(ms.find(m => m.user_id === user.id) || {}).is_mod;
  const secs = [["membros", "Membros"], ...(mod ? [["convite", "Convidar"]] : []), ["metas", "Metas"], ["grupo", "Grupo"]]; sec = secs.some(x => x[0] === (sec || openGroup.sec)) ? sec || openGroup.sec : "membros"; openGroup.sec = sec;
  const B = (a, t, x = "", c = "ghost sm") => `<button class="btn ${c}" data-fr="${a}" data-gid="${gid}"${x}>${t}</button>`;
  const membros = () => { const cargo = m => m.user_id === g.owner ? "Dono" : m.is_mod ? "Moderador" : "", peso = m => m.user_id === g.owner ? 0 : m.is_mod ? 1 : 2;
    return `<div class="g-mem">${[...ms].sort((a, b) => peso(a) - peso(b)).map(m => { const me = m.user_id === user.id, p = me ? { ...(profile || {}), username: uname(), user_id: user.id } : pOf(m.user_id), id = ` data-id="${m.user_id}"`, amigo = !me && isFriend(m.user_id);
      return `<div class="g-mr">${amigo ? `<a class="g-mp" href="#amigo/${m.user_id}">` : `<div class="g-mp">`}<span class="av sm">${avatar(p.avatar)}</span><span><b>${esc(pName(p))}${me ? " (você)" : ""}</b><small>${cargo(m) || (cvEh(p) ? "Convidado" : "@" + esc(p.username || ""))}</small></span>${amigo ? "</a>" : "</div>"}
        ${own && !me ? `<details class="fp-more" name="g-mr"><summary class="iconbtn" aria-label="Opções de ${esc(pName(p))}">⋯</summary><div class="fp-menu">${B("gmod", m.is_mod ? "Tirar moderador" : "Tornar moderador", id + ` data-on="${m.is_mod ? 0 : 1}"`)}${cvEh(p) ? "" : B("gown", "Passar a liderança", id)}${B("gkick", "Remover do grupo", id, "ghost sm danger-text")}</div></details>` : ""}</div>` }).join("")}</div>` };
  const convite = () => { const addable = own ? frAccepted().map(f => pOf(other(f))).filter(p => !ms.some(m => m.user_id === p.user_id)) : [];
    return `<h3>Link de convite</h3><div id="g-cv"></div>${own && "guests" in g ? `<button class="g-sw" role="switch" aria-checked="${g.guests !== false}" data-fr="gconv" data-gid="${gid}"><span><b>Aceitar convidados</b><small>Quem não tem conta entra pelo link com um apelido. Desligar não tira quem já está.</small></span><i class="st-ck">${ic("check")}</i></button>` : ""}${own ? `<h3>Adicionar um amigo</h3>${addable.length ? `<div class="bar"><select class="grow" id="g-add" aria-label="Amigo"><option value="">Escolha um amigo…</option>${addable.map(p => `<option value="${p.user_id}">${esc(pName(p))} (@${esc(p.username || "")})</option>`).join("")}</select>${B("gadd", "Adicionar", "", "")}</div>` : `<p class="muted">Todos os seus amigos já estão no grupo.</p>`}` : ""}` };
  const mudo = () => { if (typeof slMudo !== "function") return ""; const m = slMudo(gid), H = [[1, "1 hora"], [8, "8 horas"], [24, "1 dia"], [-1, "Sempre"]];
    return `<h3>Silenciar</h3>${m ? `<div class="bar"><span class="grow">Silenciado ${slMudoTxt(gid)}.</span>${B("gmudo", "Ligar os avisos", ' data-h="0"')}</div>` : `<p class="muted">Sem avisos de call, de menção e sem contador deste grupo.</p><div class="bar">${H.map(([h, t]) => B("gmudo", t, ` data-h="${h}"`)).join("")}</div>`}` };
  const grupo = () => `${mudo()}${own ? `<h3>Nome</h3><div class="bar"><input type="text" class="grow" id="g-nm" maxlength="40" value="${esc(g.name)}" aria-label="Nome do grupo">${B("gren", "Salvar", "", "")}</div>
      <h3>Foto</h3><div class="bar">${B("gpic", ic("camera") + (g.photo ? "Trocar foto" : "Colocar foto"))}${g.photo ? B("gpicx", "Remover") : ""}</div>` : `<p class="muted">Só o dono muda o nome e a foto do grupo.</p>`}${own && "ia" in g ? `<h3>IA no chat</h3><button class="g-sw" role="switch" aria-checked="${!!g.ia}" data-fr="gia" data-gid="${gid}"><span><b>Enzola responde no grupo</b><small>Quem escrever @Enzola ou @ia recebe resposta, e dá para pedir um resumo do que perdeu. As mensagens lidas vão para um serviço de IA de fora (como o Google).</small></span><i class="st-ck">${ic("check")}</i></button>` : ""}
      ${own && "ranking" in g ? `<h3>Ranking</h3><button class="g-sw" role="switch" aria-checked="${!!g.ranking}" data-fr="grkon" data-gid="${gid}"><span><b>Participar do ranking entre grupos</b><small>O nome, a foto e os pontos do mês deste grupo aparecem para todo mundo do site.</small></span><i class="st-ck">${ic("check")}</i></button>` : ""}
      <h3>Sair</h3>${own ? `${ms.some(m => m.user_id !== user.id && !cvEh(pOf(m.user_id))) ? `<p class="muted">Para sair, escolha quem vai liderar no seu lugar.</p><div class="bar"><select class="grow" id="g-newowner" aria-label="Quem vai liderar o grupo"><option value="">Escolha uma pessoa…</option>${ms.filter(m => m.user_id !== user.id && !cvEh(pOf(m.user_id))).map(m => { const p = pOf(m.user_id); return `<option value="${m.user_id}">${esc(pName(p))} (@${esc(p.username || "")})</option>` }).join("")}</select>${B("gownleave", "Sair do grupo")}</div>` : ""}<p class="muted">Excluir apaga o grupo e todas as mensagens para todos.</p>${B("gdel", ic("trash") + "Excluir grupo", "", "danger")}` : B("gleave", "Sair do grupo", "", "danger")}`;
  const html = `<div class="ghead">${gPic(g, "lg")}<div><h2>${esc(g.name)}</h2><p class="sub">${ms.length} membro${ms.length === 1 ? "" : "s"}</p></div></div>
  <div class="subtabs g-secs" role="tablist">${secs.map(([k, t]) => `<button role="tab" aria-selected="${k === sec}" data-fr="gsec" data-gid="${gid}" data-id="${k}">${t}</button>`).join("")}</div>
  <div class="g-sec">${sec === "membros" ? membros() : sec === "convite" ? convite() : sec === "metas" ? groupLingoHTML(gid) : grupo()}</div>`, at = document.querySelector(`#modal .modal[data-g="${gid}"]`);
  if (at) at.innerHTML = at.querySelector(".mclose").outerHTML + html;   // já aberta: troca só o conteúdo, sem piscar
  else { modalShell(html); document.querySelector("#modal .modal").dataset.g = gid }
  if (sec === "convite" && typeof slCvBox === "function") slCvBox(gid); if (sec === "metas") gAtualiza(gid);
}

/* ---------- eventos ---------- */
document.addEventListener("click", async e => {
  const c = s => e.target.closest(s);
  if (c("#bell")) { const p = $("#npanel"); p.hidden = !p.hidden; $("#bell").setAttribute("aria-expanded", String(!p.hidden)); $("#menu").hidden = true; fr.fresh = null; if (!p.hidden) { renderNotifs(); (fr.nLoaded ? Promise.resolve() : loadNotifs()).then(() => { if (!p.hidden) markAllRead() }) } return }
  let b;
  if (b = c("[data-nt]")) {
    const a = b.dataset.nt;
    if (a === "readall") markAllRead();
    else if (a === "push-on") { if (await enablePush()) pushPromoGone() }
    else if (a === "push-no") { lsSet("push-promo-off", true); pushPromoGone() }
    else if (a === "addwish") {
      const n = fr.notifs.find(x => x.id === b.dataset.id); if (!n) return;
      $("#npanel").hidden = true;
      if (gameHref(n.payload)) location.hash = gameHref(n.payload);
      else { const ins = await create({ name: n.payload.name, cover_url: n.payload.cover_url, status: "Não comprado", wishlist: true }); if (ins) toast(`${n.payload.name} entrou na sua lista de desejos.`) }
    }
    return;
  }
  if (b = c("[data-fp-sub]")) { fpv.sub = b.dataset.fpSub; renderFriendPage(); $(".subtabs") && $(".subtabs").scrollIntoView({ block: "nearest", behavior: "smooth" }); return }
  if (b = c("[data-fpst]")) { fpv.st = b.dataset.fpst; renderFriendPage(); return }
  if (b = c("[data-sg-lib]")) { const g = gameById(b.dataset.sgLib); openSuggest.game = { name: g.name, rawg_id: g.rawg_id, steam_id: g.steam_id || null, cover_url: g.cover_url }; $("#sg-game").innerHTML = sgGameHTML(); return }
  if (b = c("[data-sg-rawg]")) { const g = sgFound[+b.dataset.sgRawg]; openSuggest.game = { name: g.name, rawg_id: g.rawg_id || null, steam_id: g.steam_id || null, cover_url: g.cover_url }; $("#sg-game").innerHTML = sgGameHTML(); return }
  b = c("[data-fr]"); if (!b) return;
  const a = b.dataset.fr, id = b.dataset.id, gid = b.dataset.gid;
  if (a === "search") return frSearch();
  if (a === "chat") { $("#npanel").hidden = true; return openChat(id) }
  if (a === "poke") return poke(id);
  if (a === "xfgift") return xfStart("gift", { to: id });
  if (a === "xftrade") return xfStart("trade", { to: id });
  if (a === "duel") { if (typeof cgChallenge === "function") return cgChallenge(id) }
  if (a === "suggest") return openSuggest(id, null);
  if (a === "sg-change") { openSuggest.game = null; $("#sg-game").innerHTML = sgGameHTML(); $("#sg-q").focus(); return }
  if (a === "sg-send") return sendSuggest();
  if (a === "sugx") { const h = lsGet("fr-sug-hide") || []; lsSet("fr-sug-hide", [...h, id].slice(-60)); renderFriends(); return }
  if (a === "request") { await frDo(sb.from("friendships").insert({ addressee: id }), "Pedido enviado!"); fr.found = null; if (frHere()) renderFriends(); else if (tab === "amigo") renderFriendPage(); return }
  if (a === "accept") { await frDo(sb.from("friendships").update({ status: "accepted" }).eq("id", id), "Agora vocês são amigos!"); if (!$("#npanel").hidden) renderNotifs(); return }
  if (a === "remove") return frDo(sb.from("friendships").delete().eq("id", id));
  if (a === "unfriend") { if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add("sure"); toast("Toque de novo para remover este amigo."); return } const ok = await frDo(sb.from("friendships").delete().eq("id", id), "Amigo removido."); if (ok && tab === "amigo") location.hash = "amigos"; return }
  if (a === "newgroup") return openNewGroup();
  if (a === "group") return openGroup(id);
  if (a === "gsec") { openGroup(gid, id); const f = document.querySelector(`#modal [data-fr="gsec"][data-id="${id}"]`); if (f) f.focus(); return }
  if (a === "gmudo") { b.disabled = true; await slMudar(gid, +b.dataset.h); openGroup(gid); return }
  if (a === "gia") {
    const g = fr.groups.find(x => x.id === gid); if (!g || b.disabled) return; b.disabled = true; const on = !g.ia, { error } = await sb.from("groups").update({ ia: on }).eq("id", gid);
    if (error) toast("Não foi possível mudar agora."); else { g.ia = on; toast(on ? `Pronto. Escreva @${slIaNm(gid)} no chat para chamar.` : "A IA não responde mais neste grupo.") } openGroup(gid, "grupo"); return
  }
  if (a === "gpremio") { const [t, i] = id.split(":"); return gResgata(gid, t, +i, b) } if (a === "gper") { openGroup.per = id; const at = document.querySelector(`#modal .modal[data-g="${gid}"] .g-sec`); if (at) at.innerHTML = groupLingoHTML(gid); return } if (a === "grank") return gRanking(gid);
  if (a === "grkon") {
    const g = fr.groups.find(x => x.id === gid), on = g && !g.ranking; if (!g || b.disabled) return; b.disabled = true; const { error } = await sb.from("groups").update({ ranking: on }).eq("id", gid); if (error) { b.disabled = false; return toast("Não foi possível mudar agora.") }
    g.ranking = on; toast(on ? "O grupo entrou no ranking." : "O grupo saiu do ranking."); return $("#g-rk") ? gRanking(gid) : openGroup(gid, "grupo");
  }
  if (a === "gconv") {
    const g = fr.groups.find(x => x.id === gid); if (!g || b.disabled) return; b.disabled = true; const on = g.guests === false, { error } = await sb.from("groups").update({ guests: on }).eq("id", gid);
    if (error) toast("Não foi possível mudar agora."); else { g.guests = on; toast(on ? "O grupo aceita convidados." : "Só entra quem tem conta.") } openGroup(gid); return
  }
  if (a === "gren") {
    const g = fr.groups.find(x => x.id === gid), name = $("#g-nm").value.trim(); if (!name) { toast("O grupo precisa de um nome."); return } if (!g || name === g.name) return; b.disabled = true;
    const { data, error } = await sb.from("groups").update({ name }).eq("id", gid).select("id"); b.disabled = false;
    if (error || !data || !data.length) { toast("Não foi possível mudar o nome."); return }
    g.name = name; toast("Nome do grupo atualizado."); openGroup(gid); if (typeof sl !== "undefined" && sl.open) slRender(); if (frHere()) renderFriends(); return;
  }
  if (a === "gclaim") return gClaim(gid, +b.dataset.i);
  if (a === "gcreate") {
    const name = $("#g-name").value.trim(); if (!name) { toast("Dê um nome ao grupo."); return }
    if (gBusy) return; gBusy = true;
    try {
      const { data, error } = await sb.from("groups").insert({ name }).select().single();
      if (error) { toast("Não foi possível criar o grupo."); return }
      const ids = [user.id, ...$$("[data-gk]:checked").map(x => x.dataset.gk)];
      const r = await sb.from("group_members").insert(ids.map(u => ({ group_id: data.id, user_id: u })));
      if (r.error) toast("Grupo criado, mas alguns membros não entraram."); else toast("Grupo criado!");
      await loadFriends(); openGroup(data.id);
    } finally { gBusy = false }
    return;
  }
  if (a === "gpic" || a === "gpicx") {
    let url = null;
    if (a === "gpic") { url = await pickAndUpload("group"); if (!url) return }
    const g = fr.groups.find(x => x.id === gid), old = g && g.photo;
    const { error } = await sb.from("groups").update({ photo: url }).eq("id", gid);
    if (error) { toast(/photo/.test(error.message || "") ? "Atualize o site e tente de novo." : "Só o dono do grupo pode mudar a foto."); return }
    if (g) g.photo = url; toast(url ? "Foto do grupo atualizada!" : "Foto removida.");
    if (old && /\/media\//.test(old)) { const path = decodeURIComponent(old.split("/media/")[1] || ""); if (path.startsWith(user.id + "/")) sb.storage.from("media").remove([path]) }
    openGroup(gid); if (typeof slRender === "function" && typeof sl !== "undefined" && sl.open) slRender(); if (frHere && frHere()) renderFriends();
    return;
  }
  if (a === "gadd") { const u = $("#g-add").value; if (!u) return; if (await frDo(sb.from("group_members").insert({ group_id: gid, user_id: u }), "Membro adicionado.")) openGroup(gid); return }
  if (a === "gown") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmar"; return } const { error } = await sb.rpc("transfer_group", { g: gid, u: id }); if (error) { toast("Não foi possível passar a liderança."); return } toast("Liderança passada!"); await loadFriends(); openGroup(gid); return }
  if (a === "gownleave") { const nid = ($("#g-newowner") || {}).value; if (!nid) { toast("Escolha quem vai liderar o grupo."); return } if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmar saída"; return } const { error } = await sb.rpc("leave_group", { g: gid, new_owner: nid }); if (error) { toast("Não foi possível sair do grupo."); return } toast("Você saiu do grupo e passou a liderança."); closeModal(); await loadFriends(); return }
  if (a === "gmod") { const { error } = await sb.rpc("set_group_mod", { g: gid, u: id, on_: b.dataset.on === "1" }); if (error) { toast("Não foi possível mudar o cargo."); return } toast(b.dataset.on === "1" ? "Agora é moderador do grupo." : "Cargo de moderador removido."); await loadFriends(); openGroup(gid); return }
  if (a === "gkick") { if (await frDo(sb.from("group_members").delete().eq("group_id", gid).eq("user_id", id))) openGroup(gid); return }
  if (a === "gleave") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmar saída"; return } await frDo(sb.from("group_members").delete().eq("group_id", gid).eq("user_id", user.id), "Você saiu do grupo."); closeModal(); return }
  if (a === "gdel") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmar exclusão"; return } await frDo(sb.from("groups").delete().eq("id", gid), "Grupo excluído."); closeModal(); return }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "fq") { e.preventDefault(); frSearch() } });

function pushPromoGone() { document.querySelectorAll(".np-push").forEach(x => x.remove()); renderNotifs() }
function pushPromo() {
  if (pushOn() || lsGet("push-promo-off") || !("Notification" in window) || Notification.permission === "denied") return "";
  const ios = isIOS() && !standalone();
  return `<div class="np-push">${ic("phone")}<span><b>Receber no celular</b>${ios ? "No iPhone, instale o app na tela de início para receber cutucadas e mensagens." : "Cutucadas, mensagens e sugestões chegam como notificação, mesmo com o site fechado."}</span>
    <div class="np-push-a">${ios ? `<button class="btn sm" data-act="install">Instalar app</button>` : `<button class="btn sm" data-nt="push-on">Ativar</button>`}<button class="link" data-nt="push-no">Agora não</button></div></div>`;
}

/* ---------- conversas: o balão do topo ---------- */
/* conversas privadas e grupos juntos, da mais recente para a mais antiga; depois, grupos sem mensagem e amigos com quem ainda não se conversou */
const mp = { last: null, gl: {}, n: 0 };
function mpBadge() {
  const b = $("#ms-badge"); if (!b) return; const n = user ? Object.values(fr.unread).reduce((a, x) => a + x, 0) + (typeof slGunTotal === "function" ? slGunTotal() : 0) : 0;
  b.hidden = !n; b.textContent = n > 9 ? "9+" : n; $("#msgs").setAttribute("aria-label", n ? `Conversas, ${n} ${n === 1 ? "nova" : "novas"}` : "Conversas"); if (!$("#mpanel").hidden) mpRender();
}
const mpTxt = m => (typeof msgPlain === "function" ? msgPlain(m.body) : m.body || "").replace(/\s+/g, " ").slice(0, 80) || (m.image ? "Foto" : m.audio ? "Áudio" : "Anexo");
function mpRender() {
  const el = $("#mpanel"); if (!el) return; const L = mp.last || {}, ids = frAccepted().map(other), N = (n, q) => n ? `<i class="nb${q ? " q" : ""}">${n > 9 ? "9+" : n}</i>` : "";
  const um = (att, foto, nome, txt, t, n, q) => `<button class="cvs-r${n && !q ? " new" : ""}" ${att}>${foto}<span class="cvs-t"><b>${esc(nome)}</b>${txt ? `<small data-emo>${esc(txt)}</small>` : ""}</span><span class="cvs-d">${t ? `<time>${rel(t)}</time>` : ""}<span>${q ? `<i class="cvs-q" title="Silenciado" aria-label="Silenciado">${ic("mute")}</i>` : ""}${N(n, q)}</span></span></button>`;
  const pes = id => { const m = L[id], p = pOf(id); return um(`data-cvs="p" data-id="${id}"`, `<span class="av xs">${avatar(p.avatar)}</span>`, pName(p), m ? (m.sender === user.id ? "Você: " : "") + mpTxt(m) : "", m && m.created_at, fr.unread[id] || 0) };
  const gru = g => { const m = mp.gl[g.id], q = typeof slMudo === "function" && !!slMudo(g.id); return um(`data-cvs="g" data-id="${g.id}"`, gPic(g, "sm"), g.name, m ? `${m.user_id === user.id ? "Você" : pName(pOf(m.user_id))}: ${typeof slBody === "function" && m.body ? mpTxt({ ...m, body: slBody(m.body) }) : mpTxt(m)}` : "", m && m.created_at, typeof slGun === "function" ? slGun(g.id) : 0, q) };
  const rec = [...ids.filter(id => L[id] || fr.unread[id]).map(id => [L[id] ? L[id].created_at : new Date().toISOString(), pes, id]), ...fr.groups.filter(g => mp.gl[g.id]).map(g => [mp.gl[g.id].created_at, gru, g])].sort((a, b) => new Date(b[0]) - new Date(a[0]));
  const sem = ids.filter(id => !L[id] && !fr.unread[id]).sort((a, b) => pName(pOf(a)).localeCompare(pName(pOf(b)), "pt-BR")), gs = (typeof grpSorted === "function" ? grpSorted() : fr.groups).filter(g => !mp.gl[g.id]), sec = (t, h) => h ? `<h4>${t}</h4>${h}` : "";
  const sk = `<div class="sk" style="height:52px;border-radius:12px;margin:8px"></div>`, h = !fr.loaded || !mp.last && (ids.length || fr.groups.length) ? sk + sk : sec("Recentes", rec.map(([, f, x]) => f(x)).join("")) + sec("Grupos", gs.map(gru).join("")) + sec("Amigos", sem.map(pes).join(""));
  const cheio = `<div class="np-h"><b>Conversas</b></div><div class="np-list cvs-l">${h || `<div class="empty" style="padding:28px 16px"><b>Nenhuma conversa ainda</b>${ehConv() ? "Entre em um grupo por convite para ver o chat dele aqui." : "Adicione amigos ou crie um grupo para conversar."}<br><button class="btn sm" data-cvs="ir" style="margin-top:10px">Abrir Grupos</button></div>`}</div>`;
  if (el.__h === cheio) return; const l = el.querySelector(".cvs-l"), y = l ? l.scrollTop : 0; el.innerHTML = el.__h = cheio; el.querySelector(".cvs-l").scrollTop = y;
}
async function mpLoad() {
  const id = user.id, k = ++mp.n, G = fr.groups.map(g => g.id), [r, ...gs] = await Promise.all([sb.from("messages").select("*").or(`sender.eq.${id},recipient.eq.${id}`).order("created_at", { ascending: false }).limit(300),
    ...G.map(g => sb.from("group_messages").select("*").eq("group_id", g).order("created_at", { ascending: false }).limit(1).then(x => x, () => ({ error: 1 })))]);
  if (!user || user.id !== id || k !== mp.n) return; const L = {}; for (const m of r.data || []) { const o = m.sender === id ? m.recipient : m.sender; if (!L[o]) L[o] = m } mp.last = r.error ? mp.last || {} : L;
  gs.forEach((x, i) => { if (x.error) return; if ((x.data || [])[0]) mp.gl[G[i]] = x.data[0]; else delete mp.gl[G[i]] }); if (!$("#mpanel").hidden) mpRender();
}
const mpGrupoMsg = m => { mp.gl[m.group_id] = m; if (!$("#mpanel").hidden) mpRender() };
async function mpAbreGrupo(gid) {
  if (tab !== "salas" || !sl.open) { location.hash = "#salas"; for (let i = 0; i < 40 && !(tab === "salas" && sl.open); i++) await new Promise(r => setTimeout(r, 25)) }
  if (!sl.cd[gid]) await slLoadChans(gid); const t = (sl.cd[gid] || {}).text || [], c = t.find(x => slGunCh(gid, x.id)) || t[0]; slIr(gid, c ? c.id : "geral");   // cai no canal com mensagem nova, senão no primeiro
}
document.addEventListener("click", e => {
  const c = s => e.target.closest && e.target.closest(s); let b;
  if (c("#msgs")) { const p = $("#mpanel"), abre = p.hidden; closeMenus(); if (abre && user) { p.hidden = false; $("#msgs").setAttribute("aria-expanded", "true"); mpRender(); mpLoad() } return }
  if (c("#bell")) { $("#mpanel").hidden = true; $("#msgs").setAttribute("aria-expanded", "false"); return }
  if (b = c("[data-cvs]")) { const a = b.dataset.cvs, id = b.dataset.id; closeMenus(); if (a === "p") openChat(id); else if (a === "g") mpAbreGrupo(id); else { sl.home = true; location.hash = "#salas" } }
});

/* aviso de Pix que desce do topo, no estilo de app de banco */
async function pixPop(n) {
  const P = n.payload || {}, c = P.coins || 0, M = `${c.toLocaleString("pt-BR")} ${c === 1 ? "Enzola Coin" : "Enzola Coins"}`; let p = pOf(n.actor);
  if (n.actor && !fr.profs[n.actor] && sb) try { p = ((await sb.rpc("profiles_of", { ids: [n.actor] })).data || [])[0] || p } catch (e) { }
  const u = p.username && p.username !== "usuário" ? pName(p) : P.who || pName(p); sysNotify("Pix recebido", `${u} mandou ${M}.` + (P.msg ? ` “${P.msg}”` : ""));
  const d = document.createElement("div"); d.className = "pix-pop"; d.setAttribute("role", "status");
  d.innerHTML = `<a href="#pacote/bank/extrato"><span class="av">${avatar(p.avatar)}</span><span class="pix-tx"><small>Pix recebido</small><b>${esc(u)} mandou ${M}</b>${P.msg ? `<span>“${esc(P.msg)}”</span>` : ""}</span><img src="loja/coin.webp" alt=""></a>${P.ref ? `<button type="button">Agradecer</button>` : ""}`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add("on"));
  try { if (lsGet("pref-vibrate") !== false && navigator.vibrate) navigator.vibrate([40, 40, 80]) } catch (e) { }
  let t = 0; const bye = () => { clearTimeout(t); d.classList.remove("on"); setTimeout(() => d.remove(), 400) }; t = setTimeout(bye, 8000); d.querySelector("a").addEventListener("click", bye);
  const b = d.querySelector("button"); if (b) b.onclick = async () => { b.disabled = true; clearTimeout(t); const r = await sb.rpc("pix_agradecer", { p_ref: P.ref }).then(x => x, e => ({ error: e })); b.textContent = r.error ? "Não deu agora" : "Agradecimento enviado"; t = setTimeout(bye, 1600) };
}
