/* Jogos Enzola — feed do Início: publicar, ver, filtrar, curtir, comentar, enquete, salvar e enviar.
   A tela é montada em partes: só o pedaço que mudou é trocado. Assim um vídeo não para quando alguém curte
   e o comentário que a pessoa está escrevendo não some. (stories, aura e mídia ficam em home.js, stories.js e midia.js) */
const HF_N = 12;   // quantos posts por vez
const HF_F0 = { quem: "todos", autor: "", tipo: "", per: "", de: "", ate: "", ord: "novo" };
Object.assign(hm, { imgs: [], mus: null, enq: null, env: null, mp: null, n2: false, salvos: [], votos: {}, cl: {}, lab: {}, mais: new Set(), tc: new Set(), rep: {}, f: { ...HF_F0 }, fim: false, novas: 0, only: null, k: 0, lk: new Set() });
function hmReset() {
  hm.imgs.forEach(x => URL.revokeObjectURL(x.url)); if (hm.media) URL.revokeObjectURL(hm.media.url);
  Object.assign(hm, { loaded: false, loading: false, error: false, posts: [], likes: {}, comments: {}, stories: [], open: new Set(), tags: [], tagOpen: false, busy: false, media: null, composeOpen: false, imgs: [], mus: null, enq: null, env: null, salvos: [], votos: {}, cl: {}, lab: {}, mais: new Set(), tc: new Set(), rep: {}, f: { ...HF_F0 }, fim: false, novas: 0, only: null, k: hm.k + 1 });
  const e = $("#inicio"); if (e) e.innerHTML = "";
}
const hmP = id => hm.posts.find(x => x.id === id) || (hm.only && hm.only.id === id ? hm.only : null);
const hmFotos = p => (p.images && p.images.length ? p.images : p.image ? [p.image] : []);
const hmFiltrado = () => Object.keys(HF_F0).some(k => hm.f[k] !== HF_F0[k]);
function hmSet(el, html) { if (!el || el.__h === html) return false; el.innerHTML = el.__h = html; return true }

/* ---------- etiqueta do usuário (frase curta embaixo do nome) ---------- */
const labHTML = id => { const t = hm.lab[id] || ""; return `<span class="hm-lab" data-lab="${esc(id)}">${esc(hateCheck(t) && !hmAdm ? "" : t)}</span>` };
async function labLoad(ids) {
  const f = [...new Set(ids)].filter(x => x && hm.lab[x] === undefined); if (!f.length || !sb || !user) return; f.forEach(x => hm.lab[x] = "");
  let r; try { r = await sb.rpc("etiquetas", { ids: f.slice(0, 200) }) } catch (e) { r = { error: e } }
  if (r.error) { if (!/PGRST202|42883/.test(r.error.code || "")) f.forEach(x => delete hm.lab[x]); return }   // internet caiu: tenta de novo na próxima
  (r.data || []).forEach(x => hm.lab[x.user_id] = x.label || ""); document.querySelectorAll("[data-lab]").forEach(e => { const t = hm.lab[e.dataset.lab] || ""; if (e.textContent !== t && !hateCheck(t)) e.textContent = t });
}
async function labSalva(t) {
  t = String(t || "").replace(/\s+/g, " ").trim().slice(0, 60); if (t === (hm.lab[user.id] || "")) return true; if (hateCheck(t)) { toast(HATE_MSG); return false }
  const r = await sb.rpc("etiqueta_salvar", { t }); if (r.error) { toast(isHateErr(r.error) ? HATE_MSG : /PGRST202|42883/.test(r.error.code || "") ? "Rode o feed.sql no Supabase para usar a etiqueta." : "Não foi possível salvar a etiqueta agora."); return false }
  hm.lab[user.id] = r.data || ""; return true;
}

/* ---------- texto com links e menções ---------- */
function hmRich(t) {
  const m = hmUsers(), at = s => esc(s).replace(/@([\w.\-]+)/g, (all, u) => { const n = u.replace(/[.\-]+$/, ""), id = m[n.toLowerCase()]; return !id ? all : isFriend(id) || id === user.id ? `<a class="hm-at" href="${id === user.id ? "#perfil" : "#amigo/" + id}">@${esc(n)}</a>${u.slice(n.length)}` : `<span class="hm-at">@${esc(n)}</span>${u.slice(n.length)}` });
  t = String(t || ""); let out = "", i = 0, x; const re = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi;
  while ((x = re.exec(t))) {
    let u = x[0].replace(/[.,;:!?'…]+$/, ""); while (/[)\]]$/.test(u) && !/[(\[]/.test(u)) u = u.slice(0, -1);
    let h = ""; try { h = new URL(/^www\./i.test(u) ? "https://" + u : u).href } catch (e) { }
    out += at(t.slice(i, x.index)) + (h ? `<a href="${esc(h)}"${h.startsWith(location.origin + "/") ? "" : ` target="_blank" rel="noopener noreferrer nofollow"`}>${esc(u.length > 60 ? u.slice(0, 57) + "…" : u)}</a>` : esc(u)); i = x.index + u.length; re.lastIndex = i;
  }
  return out + at(t.slice(i));
}
const hmYt = t => { const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/i.exec(t || ""); return m ? m[1] : "" };

/* ---------- carregar ---------- */
function hmQ(fim) {   // fim = último post da lista, para continuar dele
  const F = hm.f, rank = F.ord === "curt" || F.ord === "com"; let q = sb.from(rank ? "posts_rank" : "posts").select("*");
  if (F.quem === "meus") q = q.eq("user_id", user.id); else if (F.autor) q = q.eq("user_id", F.autor);
  if (F.quem === "marcado") q = q.contains("tags", [user.id]); if (F.quem === "salvos") q = q.in("id", hm.salvos.length ? hm.salvos : ["00000000-0000-0000-0000-000000000000"]);
  if (F.tipo === "foto") q = q.not("image", "is", null); else if (F.tipo === "video") q = q.not("video", "is", null); else if (F.tipo === "audio") q = q.or(hm.n2 ? "audio.not.is.null,music.not.is.null" : "audio.not.is.null"); else if (F.tipo === "enquete") q = q.not("poll", "is", null); else if (F.tipo === "texto") q = q.is("image", null).is("video", null).is("audio", null);
  const dia = (s, mais) => { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + mais); return d.toISOString() }, hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  if (F.per === "0" || F.per === "7" || F.per === "30") q = q.gte("created_at", new Date(hoje.getTime() - F.per * 864e5).toISOString());
  if (F.per === "x") { if (F.de) q = q.gte("created_at", dia(F.de, 0)); if (F.ate) q = q.lt("created_at", dia(F.ate, 1)) }
  if (rank) return q.order(F.ord === "curt" ? "likes_n" : "comments_n", { ascending: false }).order("created_at", { ascending: false }).range(hm.lidos, hm.lidos + HF_N - 1);
  if (fim) q = F.ord === "antigo" ? q.gt("created_at", fim) : q.lt("created_at", fim);
  return q.order("created_at", { ascending: F.ord === "antigo" }).limit(HF_N);
}
/* curtidas, comentários, votos, nomes e etiquetas de uma leva de posts */
async function hmDet(L) {
  const ids = L.map(x => x.id); if (!ids.length) return; const enq = L.filter(p => p.poll).map(p => p.id);
  const [l, c, v] = await Promise.all([sb.from("post_likes").select("post_id,user_id").in("post_id", ids), sb.from("post_comments").select("*").in("post_id", ids).order("created_at", { ascending: true }), enq.length ? sb.from("post_votes").select("post_id,user_id,opt").in("post_id", enq) : { data: [] }]);
  if (!l.error) ids.forEach(i => hm.likes[i] = []); if (!c.error) ids.forEach(i => hm.comments[i] = []); enq.forEach(i => hm.votos[i] = {});
  (l.data || []).forEach(x => hm.likes[x.post_id].push(x.user_id)); (v.data || []).forEach(x => hm.votos[x.post_id][x.user_id] = x.opt);
  const cs = (c.data || []).filter(x => hmAdm || !hateCheck(x.body)); cs.forEach(x => hm.comments[x.post_id].push(x));
  if (hm.n2) for (let i = 0; i < cs.length; i += 100) { const t = cs.slice(i, i + 100).map(x => x.id), r = await sb.from("comment_likes").select("comment_id,user_id").in("comment_id", t); if (r.error) break; t.forEach(k => hm.cl[k] = []); (r.data || []).forEach(x => hm.cl[x.comment_id].push(x.user_id)) }
  const quem = [...L.flatMap(x => [x.user_id, ...(x.tags || [])]), ...(l.data || []).map(x => x.user_id), ...cs.map(x => x.user_id)]; await loadProfiles(quem); labLoad([user.id, ...L.map(x => x.user_id)]);
}
async function hmLoad(force, troca) {
  if (!sb || !user || (hm.loading && !troca) || (hm.loaded && !force)) return;
  const k = ++hm.k, vale = () => k === hm.k && user; hm.loading = true; hm.lidos = 0;
  try {
    if (!fr.loaded) await loadFriends(); const admP = hmAdmInit();
    const sv = await sb.from("post_saves").select("post_id").order("created_at", { ascending: false }).limit(100).then(x => x, e => ({ error: e })); if (!vale()) return;
    if (!sv.error) { hm.n2 = true; hm.salvos = (sv.data || []).map(x => x.post_id) } else if (/PGRST205|42P01/.test(sv.error.code || "")) hm.n2 = false;   // feed.sql ainda não rodado: as novidades não aparecem
    const [p, s] = await Promise.all([hmQ(), stQuery()]); await admP; if (!vale()) return;
    if (!s.error) await stSet(s.data || []);
    if (p.error) throw p.error; const L = p.data || []; hm.error = false; hm.fim = L.length < HF_N; hm.lidos = L.length; hm.novas = 0; const bons = L.filter(x => hmAdm || !hateCheck(x.body));
    await Promise.all([hmDet(bons), loadProfiles(stIds())]); if (!vale()) return; hm.posts = bons; hm.ate = new Date().toISOString(); setTimeout(rmSweep, 4000);
  } catch (e) { if (!vale()) return; hm.error = true; if (hm.posts.length) toast("Não foi possível atualizar o feed.") }
  hm.loading = false; hm.loaded = true; if (tab === "inicio") renderHome();
}
async function hmMais() {
  if (hm.loading || hm.fim || hm.pag) return; hm.pag = true; hmPe(); const k = hm.k, ult = hm.posts.at(-1);
  try {
    const r = await hmQ(ult && ult.created_at); if (k !== hm.k) return; if (r.error) throw r.error; const L = r.data || [], tem = new Set(hm.posts.map(x => x.id)), bons = L.filter(x => !tem.has(x.id) && (hmAdm || !hateCheck(x.body)));
    await hmDet(bons); if (k !== hm.k) return; hm.lidos += L.length; hm.fim = L.length < HF_N; hm.posts.push(...bons);
  } catch (e) { toast("Não foi possível carregar mais. Tente de novo.") }
  finally { hm.pag = false; if (tab === "inicio") hmLista() }
}
/* publicações novas enquanto a pessoa está na tela: avisa em vez de mexer na lista */
async function hmVeNovas() {
  if (!user || !sb || !hm.loaded || hm.loading || hm.error || tab !== "inicio" || document.hidden || hm.only || hmFiltrado() || ehConv()) return;
  const k = hm.k, topo = hm.posts.reduce((a, p) => p.created_at > a ? p.created_at : a, ""), r = await sb.from("posts").select("id,user_id").gt("created_at", topo || hm.ate).neq("user_id", user.id).limit(20).then(x => x, () => ({ error: 1 }));
  if (r.error || k !== hm.k) return; const n = (r.data || []).length; if (n !== hm.novas) { hm.novas = n; hmBarra() }
}
setInterval(hmVeNovas, 60e3); document.addEventListener("visibilitychange", () => { if (!document.hidden) hmVeNovas() });

/* ---------- tela ---------- */
function renderHome() {
  const el = $("#inicio"); if (!el || !user) return;
  if (!hm.loaded) { if (!el.querySelector("#hm-comp")) el.innerHTML = hmPromo() + hmIntro() + hippoLoad("Carregando o feed…"); hmLoad(); return }
  if (ehConv()) { el.innerHTML = hmPromo() + cvHome() + hmIntro(); return }
  if (!el.querySelector("#hm-comp")) el.innerHTML = `<div id="hm-top"></div><div id="hm-st"></div><div id="hm-mid"></div>
    <div class="hm-compose panel compact" id="hm-comp"><div class="hm-cr"><span id="hm-eu"></span><textarea id="hm-text" rows="1" maxlength="2000" placeholder="Publicar algo…" aria-label="Nova publicação"></textarea><button class="iconbtn hm-quick" data-hf="arq" aria-label="Publicar foto ou vídeo" title="Foto ou vídeo">${ic("image")}</button></div><div id="hm-cx"></div><div class="hm-cb2" id="hm-ct"></div><input type="file" id="hm-file" accept="image/*,video/*" multiple hidden></div>
    <div id="hm-bar"></div><div class="hm-feed" id="hm-feed"></div><div id="hm-pe"></div>`;
  const so = !!hm.only; hmSet($("#hm-top"), so ? "" : `${hmPromo()}${typeof repBanner === "function" ? repBanner() : ""}${hmIntro()}`); hmStPinta(); $("#hm-st").hidden = $("#hm-mid").hidden = $("#hm-comp").hidden = so;
  hmSet($("#hm-mid"), so ? "" : `${rcLembra() || (typeof pushPromo === "function" ? pushPromo() : "")}${hmToday()}`); hmSet($("#hm-eu"), hmAv(user.id, "md"));
  hmCx(); hmLista(); if (hm.focus) hmFocusRun();
}
function hmStPinta() { const b = $("#hm-st"); if (!b) return; const v = b.querySelector(".hm-stories"), x = v ? v.scrollLeft : 0; if (hmSet(b, hmStoryBar()) && x) b.querySelector(".hm-stories").scrollLeft = x }
function hmLista() {
  const f = $("#hm-feed"); if (!f) return; hmBarra(); hmPe(); const L = hm.only ? [hm.only] : hm.posts;
  if (!L.length) { hmSet(f, hm.loading ? hippoLoad("Carregando…") : hm.error ? `<div class="panel empty"><b>Não foi possível carregar o feed</b>Confira a internet e tente de novo.<br><button class="btn sm" data-hf="denovo">Tentar de novo</button></div>` : hmFiltrado() ? `<div class="panel empty"><b>Nenhuma publicação com esse filtro</b><button class="btn sm" data-hf="flimpa">Limpar filtro</button></div>` : `<div class="panel empty"><b>Nada por aqui ainda</b>Publique algo ou adicione amigos para ver as novidades deles.<br><a class="btn sm" href="#amigos">Encontrar amigos</a></div>`); return }
  if (f.__h !== undefined) { f.innerHTML = ""; f.__h = undefined }
  const tem = {}; [...f.children].forEach(a => { if (L.some(p => p.id === a.dataset.pid)) tem[a.dataset.pid] = a; else a.remove() });
  let antes = null; for (const p of L) { let a = tem[p.id]; if (!a) { a = document.createElement("article"); a.className = "hm-post panel"; a.dataset.pid = p.id; a.innerHTML = HF_PARTES.map(k => `<div data-p="${k}"></div>`).join("") + `<form class="hm-cf" data-hm-form="${p.id}" hidden><input type="text" maxlength="500" placeholder="Escreva um comentário…" aria-label="Comentário" autocomplete="off"><button class="btn sm" type="submit" aria-label="Enviar comentário">${ic("send")}</button></form>` } hmArt(a, p); const n = antes ? antes.nextSibling : f.firstChild; if (n !== a) f.insertBefore(a, n); antes = a }
}
const HF_PARTES = ["h", "b", "m", "v", "a", "c", "r"];
function hmArt(a, p) {
  const H = hmPartes(p); for (const e of a.children) { const k = e.dataset.p; if (k && hmSet(e, H[k]) && k === "m") e.querySelectorAll("video,audio,.hm-yt,.hm-mp").forEach(x => hmOlho && hmOlho.observe(x)) }
  a.querySelector(".hm-cf").hidden = !hm.open.has(p.id);
}
function hmPinta(id) { const p = hmP(id), a = document.querySelector(`#hm-feed .hm-post[data-pid="${CSS.escape(id)}"]`); if (p && a) hmArt(a, p) }
const hmLink = id => id === user.id ? "#perfil" : isFriend(id) ? "#amigo/" + id : "";
const hmNome = (id, c = "hm-nm") => { const h = hmLink(id), w = hmWho(id), n = esc(pName(w)), k = nmCls(w.avatar, c); return h ? `<a${k} href="${h}">${n}</a>` : `<span${k}>${n}</span>` };
const hmHora = t => { const d = new Date(t); return `<time title="${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}, ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}">${rel(t)}</time>` };
function hmPartes(p) {
  const ment = hmMentioned(p.body), tg = (p.tags || []).filter(t => !ment.has(t)), likes = hm.likes[p.id] || [], cm = hm.comments[p.id] || [], meu = likes.includes(user.id), open = hm.open.has(p.id), D = `data-id="${p.id}"`, body = p.body || "";
  const longo = body.length > 420 || body.split("\n").length > 8, ab = hm.mais.has(p.id), F = hmFotos(p), yt = hmYt(body), M = p.music, S = hm.salvos.includes(p.id);
  return {
    h: `<header class="hm-ph">${hmAv(p.user_id, "md")}<div class="hm-pn"><span class="hm-n1">${hmNome(p.user_id)}${hmHora(p.created_at)}${p.edited_at ? `<small>editado</small>` : ""}</span>${labHTML(p.user_id)}</div><button class="iconbtn" data-hf="menu" ${D} aria-label="Opções da publicação" title="Opções">⋯</button></header>${tg.length ? `<p class="hm-tags">${ic("users")}<span>com ${tg.map(t => hmNome(t, "")).join(", ")}</span></p>` : ""}`,
    b: body ? `<p class="hm-body${longo && !ab ? " curto" : ""}">${hmRich(body)}</p>${longo ? `<button class="link hm-vm" data-hf="mais" ${D} aria-expanded="${ab}">${ab ? "Ver menos" : "Ver mais"}</button>` : ""}` : "",
    m: `${F.length ? hmGaleria(p, F) : ""}${p.video ? `<video class="hm-vid" src="${esc(p.video)}" controls playsinline preload="metadata"></video>` : ""}${p.audio ? `<div class="hm-aud post">${ic("mic")}<audio src="${esc(p.audio)}" controls preload="none"></audio></div>` : ""}${M && M.title ? `<button class="hm-mp" data-hf="toca" ${D} aria-label="Tocar ${esc(M.title)}"><i>${ic("play")}</i><span data-emo>${esc(M.title)}</span></button>` : ""}${yt ? `<div class="hm-yt" data-yt="${yt}">${hmYtCapa(yt)}</div>` : ""}`,
    v: p.poll ? hmEnquete(p) : "",
    a: `<div class="hm-acts"><button class="hm-act${meu ? " on" : ""}" data-hf="like" ${D} aria-pressed="${meu}" aria-label="Curtir">${ic("heart")}</button>${likes.length ? `<button class="hm-n" data-hf="quem" ${D} aria-label="Ver quem curtiu: ${likes.length}">${likes.length}</button>` : ""}<button class="hm-act" data-hf="cm" ${D} aria-expanded="${open}" aria-label="Comentários">${ic("message")}<span>${cm.length || ""}</span></button><button class="hm-act" data-hf="envia" ${D} aria-label="Enviar para alguém" title="Enviar">${ic("send")}</button>${hm.n2 ? `<button class="hm-act sv${S ? " on" : ""}" data-hf="salva" ${D} aria-pressed="${S}" aria-label="${S ? "Tirar dos salvos" : "Salvar"}" title="${S ? "Salvo" : "Salvar"}">${ic("bookmark")}</button>` : ""}</div>`,
    c: open ? hmComs(p, cm) : "",
    r: open && hm.rep[p.id] ? (c => c ? `<div class="hm-rp"><span>Respondendo a <b>${esc(pName(hmWho(c.user_id)))}</b></span><button class="iconbtn sm" data-hf="rpx" ${D} aria-label="Cancelar a resposta">${ic("x")}</button></div>` : "")(cm.find(c => c.id === hm.rep[p.id])) : "",
  };
}
function hmGaleria(p, F) {
  const alt = i => `Foto ${F.length > 1 ? `${i + 1} de ${F.length} ` : ""}de ${esc(pName(hmWho(p.user_id)))}`, im = (u, i) => `<button class="hm-gi" data-hf="foto" data-id="${p.id}" data-i="${i}" aria-label="Ampliar"><img class="hm-img" src="${esc(u)}" alt="${alt(i)}" loading="lazy" draggable="false"></button>`;
  return F.length === 1 ? im(F[0], 0) : `<div class="hm-g"><div class="hm-gs">${F.map(im).join("")}</div><button class="hm-gb e" data-hf="gal" data-x="-1" aria-label="Foto anterior" hidden>${ic("chev")}</button><button class="hm-gb d" data-hf="gal" data-x="1" aria-label="Próxima foto">${ic("chev")}</button><span class="hm-gc">1/${F.length}</span></div>`;
}
const hmYtCapa = id => `<button data-hf="yt" aria-label="Tocar vídeo do YouTube"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><i>${ic("play")}</i></button>`;
function hmEnquete(p) {
  const V = hm.votos[p.id] || {}, o = p.poll.o || [], meu = V[user.id], vs = Object.values(V), ver = meu !== undefined || p.user_id === user.id;
  return `<div class="hm-en" role="group" aria-label="Enquete">${o.map((x, i) => { const n = vs.filter(v => v === i).length, pc = vs.length ? Math.round(n / vs.length * 100) : 0; return `<button data-hf="vota" data-id="${p.id}" data-i="${i}" aria-pressed="${meu === i}">${ver ? `<i style="transform:scaleX(${pc / 100})"></i>` : ""}<span data-emo>${esc(x)}</span>${ver ? `<b>${pc}%</b>` : ""}</button>` }).join("")}<small>${vs.length ? `${vs.length} voto${vs.length === 1 ? "" : "s"}` : "Nenhum voto ainda"}${meu !== undefined ? `<button class="link" data-hf="desvota" data-id="${p.id}">Tirar meu voto</button>` : ""}</small></div>`;
}
function hmComs(p, cm) {
  const ids = new Set(cm.map(c => c.id)), raiz = cm.filter(c => !c.reply_to || !ids.has(c.reply_to)), todos = hm.tc.has(p.id) || raiz.length <= 5, ver = todos ? raiz : raiz.slice(-4);
  const um = c => { const L = hm.cl[c.id] || [], eu = L.includes(user.id), D = `data-id="${c.id}" data-x="${p.id}"`; return `<div class="hm-c">${hmAv(c.user_id, "xs")}<div class="hm-cw"><div class="hm-cb">${hmNome(c.user_id, "hm-cn")} ${hmRich(c.body)}</div><div class="hm-ca">${hmHora(c.created_at)}${hm.n2 ? `<button data-hf="clike" ${D} aria-pressed="${eu}">${eu ? "Curtiu" : "Curtir"}${L.length ? ` (${L.length})` : ""}</button><button data-hf="resp" ${D}>Responder</button>` : ""}<button data-hf="cmenu" ${D} aria-label="Opções do comentário">⋯</button></div></div></div>` };
  return `<div class="hm-cl">${todos ? "" : `<button class="link" data-hf="tc" data-id="${p.id}">Ver os ${raiz.length - ver.length} comentários anteriores</button>`}${ver.map(c => { const rs = cm.filter(r => r.reply_to === c.id); return um(c) + (rs.length ? `<div class="hm-rs">${rs.map(um).join("")}</div>` : "") }).join("") || `<p class="muted hm-nc">Seja o primeiro a comentar.</p>`}</div>`;
}
function hmBarra() {
  const b = $("#hm-bar"); if (!b) return; if (hm.only) return void hmSet(b, `<div class="hm-fh"><button class="btn ghost sm" data-hf="volta">${ic("back")}Voltar ao feed</button></div>`);
  const F = hm.f, t = []; if (F.quem !== "todos") t.push({ meus: "Minhas", salvos: "Salvas", marcado: "Em que fui marcado" }[F.quem]); if (F.autor && F.quem !== "meus") t.push(pName(hmWho(F.autor))); if (F.tipo) t.push({ foto: "Fotos", video: "Vídeos", audio: "Áudio e música", enquete: "Enquetes", texto: "Só texto" }[F.tipo]);
  const dm = s => s.split("-").reverse().slice(0, 2).join("/"); if (F.per) t.push({ 0: "Hoje", 7: "7 dias", 30: "30 dias" }[F.per] || [F.de && "de " + dm(F.de), F.ate && "até " + dm(F.ate)].filter(Boolean).join(" ")); if (F.ord !== "novo") t.push({ antigo: "Mais antigas", curt: "Mais curtidas", com: "Mais comentadas" }[F.ord]);
  hmSet(b, `${hm.novas ? `<button class="btn sm hm-nv" data-hf="novas">${hm.novas > 19 ? "Muitas publicações novas" : hm.novas === 1 ? "1 publicação nova" : hm.novas + " publicações novas"}</button>` : ""}<div class="hm-fh"><h2>Publicações</h2><button class="btn ghost sm" data-hf="filtro" aria-haspopup="dialog">${ic("filter")}Filtrar</button></div>${t.length ? `<div class="hm-ff"><span>${t.map(esc).join(", ")}</span><button class="link" data-hf="flimpa">Limpar</button></div>` : ""}`);
}
function hmPe() { hmSet($("#hm-pe"), hm.only || !hm.posts.length || hm.fim ? "" : `<button class="btn ghost hm-mm" data-hf="pag"${hm.pag ? " disabled" : ""}>${hm.pag ? "Carregando…" : "Carregar mais posts"}</button>`) }
/* vem de uma notificação ou de um post enviado no chat: rola até ele ou, se for antigo, mostra só ele */
async function hmFocusRun() {
  const id = hm.focus; if (!id || !hm.loaded || hm.loading) return; hm.focus = null; let p = hm.posts.find(x => x.id === id);
  if (!p) {
    const r = await sb.from("posts").select("*").eq("id", id).maybeSingle().then(x => x, e => ({ error: e })); if (r.error || !r.data || (hateCheck(r.data.body) && !hmAdm)) { toast(r.error ? "Não foi possível abrir a publicação agora." : "Essa publicação foi apagada ou não está disponível para você."); return }
    hm.only = r.data; hm.open.add(id); await hmDet([r.data]); if (!hm.only) return; renderHome(); window.scrollTo({ top: 0 }); return;
  }
  hm.only = null; hm.open.add(id); hmLista();
  requestAnimationFrame(() => { const el = document.querySelector(`.hm-post[data-pid="${id}"]`); if (!el) return; el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("hm-hl"); setTimeout(() => el.classList.remove("hm-hl"), 2600) });
}

/* ---------- caixa de publicar ---------- */
function hmCx() {
  const c = $("#hm-comp"); if (!c) return; const t = $("#hm-text"), ab = hm.composeOpen || hm.busy || hm.imgs.length || hm.media || hm.tags.length || hm.tagOpen || hm.mus || hm.enq || t.value.trim(), off = hm.busy ? " disabled" : "";
  c.classList.toggle("compact", !ab); t.rows = ab ? 2 : 1; t.placeholder = ab ? hm.enq ? "Escreva a pergunta da enquete" : `O que você está jogando ou pensando, ${nick()}?` : "Publicar algo…";
  const X = (a, l, i = "") => `<button class="iconbtn" data-hf="${a}"${i} aria-label="${l}"${off}>${ic("x")}</button>`, M = hm.media, E = hm.env;
  const vq = [...document.querySelectorAll("#hm-cx [data-eq]")].map(i => i.value), fq = [...document.querySelectorAll("#hm-cx [data-eq]")].indexOf(document.activeElement);   // o que já foi escrito nas opções da enquete continua ao redesenhar
  const mudou = hmSet($("#hm-cx"), `${hm.imgs.length ? `<div class="hm-ths">${hm.imgs.map((x, i) => `<span><img src="${x.url}" alt="Foto ${i + 1}">${X("rmimg", "Tirar a foto " + (i + 1), ` data-i="${i}"`)}</span>`).join("")}</div>` : ""}
    ${M ? `<div class="hm-prev ${M.kind}">${M.kind === "video" ? `<video src="${M.url}" controls playsinline preload="metadata"></video>` : `<div class="hm-aud">${ic("mic")}<audio src="${M.url}" controls preload="metadata"></audio></div>`}${X("rmmedia", "Remover")}</div>` : ""}
    ${hm.mus ? `<div class="hm-chips"><span class="hm-chip">${ic("music")}<span data-emo>${esc(hm.mus.title)}</span>${X("rmmus", "Tirar a música")}</span></div>` : ""}
    ${hm.enq ? `<div class="hm-eq">${Array.from({ length: hm.enq }, (_, i) => `<input type="text" maxlength="60" data-eq placeholder="Opção ${i + 1}${i > 1 ? " (se quiser)" : ""}" aria-label="Opção ${i + 1}" autocomplete="off"${off}>`).join("")}<div>${hm.enq < 4 ? `<button class="link" data-hf="eqmais"${off}>Mais uma opção</button>` : ""}<button class="link" data-hf="enq"${off}>Tirar a enquete</button></div></div>` : ""}
    ${hm.tags.length ? `<div class="hm-chips">${hm.tags.map(i => `<button class="hm-chip" data-hf="tag" data-id="${i}" aria-label="Desmarcar ${esc(pName(hmWho(i)))}"${off}>${esc(pName(hmWho(i)))} ${ic("x")}</button>`).join("")}</div>` : ""}
    ${hm.tagOpen ? `<div class="hm-pick" role="group" aria-label="Marcar amigos">${frAccepted().length ? frAccepted().map(f => { const i = other(f), on = hm.tags.includes(i); return `<button class="hm-pk${on ? " on" : ""}" data-hf="tag" data-id="${i}" aria-pressed="${on}"${off}>${hmAv(i, "xs")}<span>${esc(pName(pOf(i)))}</span>${on ? ic("check") : ""}</button>` }).join("") : `<span class="muted">Adicione amigos para poder marcá-los.</span>`}</div>` : ""}
    ${E ? `<div class="hm-env" role="status"><span>${E.t}</span><div><i style="transform:scaleX(${E.p})"></i></div></div>` : ""}`);
  if (mudou) document.querySelectorAll("#hm-cx [data-eq]").forEach((i, j) => { if (vq[j]) i.value = vq[j]; if (j === fq) i.focus() });
  const T = (a, i, l, on) => `<button class="iconbtn" data-hf="${a}" aria-label="${l}" title="${l}"${on !== undefined ? ` aria-pressed="${!!on}"` : ""}${off}>${ic(i)}</button>`;
  hmSet($("#hm-ct"), `<div class="hm-l">${T("arq", "image", "Foto ou vídeo")}${T("cam", "camera", "Câmera")}${T("mic", "mic", "Gravar áudio")}${hm.n2 ? T("mus", "music", "Música", hm.mus) + T("enq", "list", "Enquete", hm.enq) : ""}${T("tagtoggle", "userplus", "Marcar amigos", hm.tagOpen)}</div><button class="btn sm" data-hf="post"${off}>Publicar</button>`);
}
function hmAnexa(kind, blob) { if (hm.media) URL.revokeObjectURL(hm.media.url); hm.media = { kind, blob, url: URL.createObjectURL(blob) }; hmCx() }
const hmMaxF = () => hm.n2 ? 6 : 1;
function hmPoeFoto(blob) { if (hm.imgs.length >= hmMaxF()) { if (hmMaxF() > 1) { toast("São até 6 fotos por publicação."); return false } hm.imgs.forEach(x => URL.revokeObjectURL(x.url)); hm.imgs = [] } hm.imgs.push({ blob, url: URL.createObjectURL(blob) }); hmCx(); return true }
async function hmArquivos(L) {
  for (const f of L) {
    if (hm.busy) return;
    if (mdIsVideo(f)) { const v = await mdPrepVideo(f, 60); if (v) hmAnexa("video", v) }
    else if (/^image\//.test(f.type)) { try { if (!hmPoeFoto(await hmResize(f, 1440))) return } catch (e) { toast("Não foi possível usar uma das imagens.") } }
    else toast("Escolha fotos ou vídeos.");
  }
}
/* abre o Início com uma foto já escolhida para publicar (usado pela previsão do tempo) */
function hmComFoto(blob) {
  hm.only = null; hm.composeOpen = true; if (hm.imgs.length >= hmMaxF()) { hm.imgs.forEach(x => URL.revokeObjectURL(x.url)); hm.imgs = [] } hm.imgs.push({ blob, url: URL.createObjectURL(blob) });
  if (tab === "inicio") renderHome(); else location.hash = "#inicio"; setTimeout(() => { const c = $("#hm-comp"); if (c) c.scrollIntoView({ block: "center", behavior: "smooth" }) }, 500);
}
/* abre o Início com um texto pronto para revisar e publicar (resposta da IA) */
function hmComTexto(t) {
  hm.only = null; hm.composeOpen = true; if (tab === "inicio") renderHome(); else location.hash = "#inicio";
  setTimeout(() => { const i = $("#hm-text"), c = $("#hm-comp"); if (i) { i.value = String(t).slice(0, i.maxLength > 0 ? i.maxLength : 2000); i.dispatchEvent(new Event("input", { bubbles: true })) } if (c) c.scrollIntoView({ block: "center", behavior: "smooth" }) }, 500);
}
async function hmPost() {
  if (hm.busy) return; const ta = $("#hm-text"), t0 = ta ? ta.value : "", t = t0.trim(), ops = hm.enq ? [...document.querySelectorAll("#hm-cx [data-eq]")].map(i => i.value.trim()).filter(Boolean) : [];
  if (hm.enq && !t) { toast("Escreva a pergunta da enquete."); ta.focus(); return } if (hm.enq && ops.length < 2) { toast("A enquete precisa de pelo menos 2 opções."); return }
  if (!t && !hm.imgs.length && !hm.media) { toast(hm.mus ? "Escreva algo ou escolha uma foto para acompanhar a música." : "Escreva algo ou escolha uma foto, vídeo ou áudio."); return }
  if (hateCheck(t) || ops.some(hateCheck)) { toast(HATE_MSG); return }
  const I = [...hm.imgs], M = hm.media, tot = I.length + (M ? 1 : 0), subiu = [], uid = user.id, anda = () => { hm.env = tot ? { t: subiu.length < tot ? `Enviando ${tot > 1 ? `${subiu.length + 1} de ${tot}` : "o arquivo"}…` : "Finalizando…", p: (subiu.length + .15) / (tot + .3) } : null; hmCx() };
  hm.busy = true; anda();
  try {
    const row = { body: t, image: null, tags: [...new Set([...hm.tags, ...hmMentioned(t)])].slice(0, 10) }, us = [];
    for (const x of I) { const u = await hmUpload(x.blob); subiu.push(u); us.push(u); anda() } if (M) { row[M.kind] = await hmUpload(M.blob); subiu.push(row[M.kind]); anda() }
    if (us.length) row.image = us[0]; if (us.length > 1) row.images = us; if (hm.mus) row.music = hm.mus; if (ops.length) row.poll = { o: ops };
    const { data, error } = await sb.from("posts").insert(row).select().single(); if (error) throw error; if (!user || user.id !== uid) return;
    I.forEach(x => URL.revokeObjectURL(x.url)); if (M) URL.revokeObjectURL(M.url); Object.assign(hm, { imgs: [], media: null, mus: null, enq: null, tags: [], tagOpen: false, composeOpen: false });
    if (ta.value === t0) ta.value = ""; else hm.composeOpen = true;   // escreveu mais durante o envio: fica para a próxima
    hm.likes[data.id] = []; hm.comments[data.id] = []; hm.votos[data.id] = {}; hm.posts.unshift(data); toast("Publicado!"); if (hmFiltrado()) { hm.f = { ...HF_F0 }; hm.busy = false; hm.env = null; hmLoad(true, true) }
  } catch (e) {
    subiu.forEach(u => hmRemoveFile(u));   // nada fica ocupando espaço se a publicação não saiu
    toast(isHateErr(e) ? HATE_MSG : e && e.message === HM_COTA ? HM_COTA : /payload|too large|size/i.test((e && e.message) || "") ? "Arquivo grande demais (máximo 8 MB)." : "Não foi possível publicar agora. O que você escreveu continua aqui.");
  }
  hm.busy = false; hm.env = null; renderHome();
}
/* música: a mesma busca e o mesmo trecho dos stories, numa janela */
function hmMusAbre() {
  hm.mp = { music: hm.mus ? { ...hm.mus } : null, mopen: true, dur: 30, post: true };
  modal2(`<h2>Música da publicação</h2><p class="sub">Toca quando alguém apertar o play.</p><div id="hm-smus"></div><div class="acts"><button class="btn ghost" data-close2>Cancelar</button><button class="btn" data-hf="musok">Usar</button></div>`); mdMusicPaint();
}
setInterval(() => { if (hm.mp && hm.mp.post && !document.getElementById("hm-smus")) { hm.mp = null; mdMusicStop() } }, 400);

/* ---------- ações ---------- */
async function hmLike(id) {
  if (hm.lk.has(id)) return; hm.lk.add(id); const l = hm.likes[id] = hm.likes[id] || [], had = l.includes(user.id), poe = on => { const i = l.indexOf(user.id); if (on && i < 0) l.push(user.id); if (!on && i >= 0) l.splice(i, 1); hmPinta(id) };
  poe(!had); const r = await (had ? sb.from("post_likes").delete().eq("post_id", id).eq("user_id", user.id) : sb.from("post_likes").insert({ post_id: id })).then(x => x, e => ({ error: e })); hm.lk.delete(id);
  if (r.error && r.error.code !== "23505") { poe(had); toast("Não foi possível curtir agora.") }
}
async function hmCurteCom(id, pid) {
  const k = "c" + id; if (hm.lk.has(k)) return; hm.lk.add(k); const l = hm.cl[id] = hm.cl[id] || [], had = l.includes(user.id), poe = on => { const i = l.indexOf(user.id); if (on && i < 0) l.push(user.id); if (!on && i >= 0) l.splice(i, 1); hmPinta(pid) };
  poe(!had); const r = await (had ? sb.from("comment_likes").delete().eq("comment_id", id).eq("user_id", user.id) : sb.from("comment_likes").insert({ comment_id: id })).then(x => x, e => ({ error: e })); hm.lk.delete(k); if (r.error && r.error.code !== "23505") { poe(had); toast("Não foi possível curtir agora.") }
}
async function hmSalva(id) {
  const k = "s" + id; if (hm.lk.has(k)) return; hm.lk.add(k); const had = hm.salvos.includes(id), poe = on => { hm.salvos = hm.salvos.filter(x => x !== id); if (on) hm.salvos.unshift(id); hmPinta(id) };
  poe(!had); const r = await (had ? sb.from("post_saves").delete().eq("post_id", id).eq("user_id", user.id) : sb.from("post_saves").insert({ post_id: id })).then(x => x, e => ({ error: e })); hm.lk.delete(k);
  if (r.error && r.error.code !== "23505") { poe(had); toast("Não foi possível salvar agora."); return } toast(had ? "Tirada dos salvos." : "Salva. Para rever: Filtrar, Mostrar, Salvas.");
}
async function hmVota(id, i) {   // i = null tira o voto
  const k = "v" + id, V = hm.votos[id] = hm.votos[id] || {}, era = V[user.id]; if (hm.lk.has(k) || era === i) return; hm.lk.add(k); const poe = x => { if (x === undefined || x === null) delete V[user.id]; else V[user.id] = x; hmPinta(id) };
  poe(i); const r = await (i === null ? sb.from("post_votes").delete().eq("post_id", id).eq("user_id", user.id) : sb.from("post_votes").upsert({ post_id: id, user_id: user.id, opt: i }, { onConflict: "post_id,user_id" })).then(x => x, e => ({ error: e })); hm.lk.delete(k); if (r.error) { poe(era); toast("Não foi possível votar agora.") }
}
async function hmComment(id, input) {
  const body = input.value.trim(); if (!body || input.readOnly) return; if (hateCheck(body)) { toast(HATE_MSG); return }
  input.readOnly = true; const go = input.form && input.form.querySelector("button"), rp = hm.rep[id]; if (go) go.disabled = true;
  const { data, error } = await sb.from("post_comments").insert({ post_id: id, body, ...(rp ? { reply_to: rp } : {}) }).select().single().then(x => x, e => ({ error: e })); input.readOnly = false; if (go) go.disabled = false;
  if (error) { toast(isHateErr(error) ? HATE_MSG : "Não foi possível comentar agora."); return }
  (hm.comments[id] = hm.comments[id] || []).push(data); delete hm.rep[id]; input.value = ""; hmPinta(id);
}
async function hmDelComment(id, pid) {
  const { error } = await sb.from("post_comments").delete().eq("id", id); if (error) { toast("Não foi possível apagar."); return }
  hm.comments[pid] = (hm.comments[pid] || []).filter(c => c.id !== id && c.reply_to !== id); if (!hm.comments[pid].some(c => c.id === hm.rep[pid])) delete hm.rep[pid]; hmPinta(pid);
}
async function hmDelPost(id) {
  const p = hmP(id); if (!p) return; const { error } = await sb.from("posts").delete().eq("id", id); if (error) { toast("Não foi possível apagar."); return }
  if (hm.toca === id) hmMusPara(); [...new Set([p.image, ...hmFotos(p), p.video, p.audio])].forEach(u => { if (u) hmRemoveFile(u) }); auApagou(p); hm.posts = hm.posts.filter(x => x.id !== id); if (hm.only && hm.only.id === id) hm.only = null; renderHome(); toast("Publicação apagada.");
}
function hmConf(t, d, b, f) { modal2(`<h2>${t}</h2><p class="sub">${d}</p><div class="acts"><button class="btn ghost" data-close2>Cancelar</button><button class="btn danger" id="hm-sim">${b}</button></div>`); $("#hm-sim").onclick = () => { closeModal2(); f() }; $("#hm-sim").focus() }
const hmMi = (a, i, t, x = "", c = "") => `<button class="hm-mi${c}" ${a.includes("=") ? a : `data-hf="${a}"`} ${x}>${ic(i)}<span>${t}</span></button>`;
function hmMenu(id) {
  const p = hmP(id); if (!p) return; const D = `data-id="${id}"`, eu = p.user_id === user.id;
  modal2(`<div class="hm-ml" role="menu" aria-label="Opções da publicação">${eu && hm.n2 ? hmMi("edita", "pencil", "Editar texto", D) : ""}${hmMi("pstory", "plus", "Colocar no meu story", D)}${eu ? "" : hmMi("sodele", "user", `Ver só publicações de ${esc(pName(hmWho(p.user_id)))}`, `data-x="${p.user_id}"`)}${eu ? "" : hmMi('data-rep="post"', "flag", "Denunciar", D + " data-close2")}${eu || hmAdm ? hmMi("delp", "trash", "Apagar", D, " bad") : ""}<button class="btn ghost" data-close2>Fechar</button></div>`);
}
function hmCMenu(id, pid) {
  const c = (hm.comments[pid] || []).find(x => x.id === id), p = hmP(pid); if (!c || !p) return; const D = `data-id="${id}" data-p="${pid}" data-x="${pid}"`, del = c.user_id === user.id || p.user_id === user.id || hmAdm;
  modal2(`<div class="hm-ml" role="menu" aria-label="Opções do comentário">${c.user_id !== user.id ? hmMi('data-rep="comment"', "flag", "Denunciar", D + " data-close2") : ""}${del ? hmMi("delc", "trash", "Apagar", D, " bad") : ""}<button class="btn ghost" data-close2>Fechar</button></div>`);
}
async function hmQuem(id) { const l = hm.likes[id] || []; await loadProfiles(l); modal2(`<h2>Curtidas</h2><div class="mg-inv">${l.map(u => { const h = hmLink(u); return `<${h ? `a href="${h}" data-hf="fecha"` : "div"} class="mg-inv-r">${hmAv(u, "xs")}<span>${esc(pName(hmWho(u)))}</span></${h ? "a" : "div"}>` }).join("")}</div><div class="acts"><button class="btn ghost" data-close2>Fechar</button></div>`) }
function hmEdita(id) { const p = hmP(id); if (!p) return; modal2(`<h2>Editar publicação</h2><textarea id="hm-ed" rows="6" maxlength="2000" aria-label="Texto da publicação">${esc(p.body || "")}</textarea><div class="acts"><button class="btn ghost" data-close2>Cancelar</button><button class="btn" data-hf="edok" data-id="${id}">Salvar</button></div>`); const t = $("#hm-ed"); t.focus(); t.setSelectionRange(t.value.length, t.value.length) }
async function hmEdOk(id, b) {
  const p = hmP(id), t = $("#hm-ed").value.trim(); if (!p) return; if (t === (p.body || "")) { closeModal2(); return } if (hateCheck(t)) { toast(HATE_MSG); return } if (!t && (p.poll || !(p.image || p.video || p.audio))) { toast("O texto não pode ficar vazio."); return }
  b.disabled = true; const r = await sb.rpc("post_editar", { p_id: id, p_body: t }).then(x => x, e => ({ error: e })); b.disabled = false; if (r.error) { toast(isHateErr(r.error) ? HATE_MSG : "Não foi possível salvar agora."); return } p.body = t; p.edited_at = r.data; closeModal2(); hmPinta(id);
}
/* enviar para amigo ou grupo: vai no chat como um cartão que abre a publicação */
function hmEnvia(id) {
  const p = hmP(id); if (!p) return; const fs = frAccepted().map(other), L = (t, x, f, n) => `<button class="mg-inv-r" data-hf="manda" data-id="${id}" data-x="${t}:${x}">${f}<span>${esc(n)}</span><b>Enviar</b></button>`;
  modal2(`<h2>Enviar publicação</h2>${hmMi("pstory", "plus", "Colocar no meu story", `data-id="${id}"`)}${fs.length || fr.groups.length ? `<div class="mg-inv">${fr.groups.map(g => L("g", g.id, gPic(g, "sm"), g.name)).join("")}${fs.map(u => L("p", u, hmAv(u, "xs"), pName(pOf(u)))).join("")}</div>` : ""}<p class="hint">Só quem é amigo de ${p.user_id === user.id ? "você" : esc(pName(hmWho(p.user_id)))} consegue abrir.</p><div class="acts"><button class="btn ghost" data-close2>Fechar</button></div>`);
}
async function hmManda(id, x, b) {
  if (b.disabled) return; b.disabled = true; const [t, u] = x.split(":"), body = `Enviou uma publicação ⟦post:${id}⟧`, e = b.querySelector("b"); e.textContent = "Enviando…";
  const r = await (t === "p" ? sb.from("messages").insert({ recipient: u, body }) : sb.from("group_messages").insert({ group_id: u, body })).then(y => y, er => ({ error: er })); if (r.error) { b.disabled = false; e.textContent = "Enviar"; toast("Não foi possível enviar agora."); return } e.textContent = "Enviado";
}
/* cartão da publicação dentro do chat (privado e grupo) */
const hmMsgId = b => { const m = /⟦post:([0-9a-f-]{36})⟧/i.exec(b || ""); return m ? m[1] : "" };
function hmPostMsg(body) { const id = hmMsgId(body); return id ? `<button class="hm-pc2" data-hf="abre" data-id="${id}" data-hcard="${id}">${hmCartao(id)}</button>` : null }
function hmCartao(id) {
  const q = "p" + id, p = hmP(id) || hm.sq[q];
  if (p === undefined && !(q in hm.sq)) { hm.sq[q] = undefined; sb.from("posts").select("*").eq("id", id).maybeSingle().then(async r => { if (r.error) { delete hm.sq[q]; return } if (r.data) await loadProfiles([r.data.user_id]); hm.sq[q] = r.data || null; document.querySelectorAll(`[data-hcard="${CSS.escape(id)}"]`).forEach(e => e.innerHTML = hmCartao(id)) }, () => { delete hm.sq[q] }) }
  if (!p || (hateCheck(p.body) && !hmAdm)) return `<span class="hm-pcx"><small>${p === undefined ? "Carregando…" : "Publicação não disponível para você"}</small></span>`;
  return `${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ""}<span class="hm-pcx"><b>${esc(pName(hmWho(p.user_id)))}</b><small>${esc((p.body || (p.video ? "Vídeo" : p.audio ? "Áudio" : "Foto")).slice(0, 90))}</small></span>`;
}
/* ---------- filtro ---------- */
function hmFiltro() {
  const F = hm.f, op = (l, v) => l.map(([a, t]) => `<option value="${esc(a)}"${a === v ? " selected" : ""}>${esc(t)}</option>`).join(""), S = (k, t, l) => `<label>${t}<select data-ff="${k}">${op(l, F[k])}</select></label>`;
  modal2(`<h2>Filtrar publicações</h2><form class="f" id="hm-ffm">${S("quem", "Mostrar", [["todos", "Todas"], ["meus", "Minhas"], ["marcado", "Em que fui marcado"], ...(hm.n2 ? [["salvos", "Salvas"]] : [])])}${S("autor", "Autor", [["", "Qualquer pessoa"], ...frAccepted().map(f => [other(f), pName(pOf(other(f)))]).sort((a, b) => a[1].localeCompare(b[1], "pt-BR"))])}
    ${S("tipo", "Tipo", [["", "Qualquer tipo"], ["foto", "Fotos"], ["video", "Vídeos"], ["audio", hm.n2 ? "Áudio e música" : "Áudio"], ...(hm.n2 ? [["enquete", "Enquetes"]] : []), ["texto", "Só texto"]])}${S("per", "Data", [["", "Qualquer data"], ["0", "Hoje"], ["7", "Últimos 7 dias"], ["30", "Últimos 30 dias"], ["x", "Escolher datas"]])}
    <div class="f2" id="hm-ffd"${F.per === "x" ? "" : " hidden"}><label>De<input type="date" data-ff="de" value="${F.de}"></label><label>Até<input type="date" data-ff="ate" value="${F.ate}"></label></div>${S("ord", "Ordenar por", [["novo", "Mais recentes"], ["antigo", "Mais antigas"], ...(hm.n2 ? [["curt", "Mais curtidas"], ["com", "Mais comentadas"]] : [])])}
    <div class="acts"><button type="button" class="btn ghost" data-hf="flimpa">Limpar</button><button class="btn">Aplicar</button></div></form>`);
}
function hmAplica(F) { hm.f = { ...HF_F0, ...F }; if (hm.f.per === "x" && !hm.f.de && !hm.f.ate) hm.f.per = ""; if (hm.f.per !== "x") hm.f.de = hm.f.ate = ""; if (hm.f.de && hm.f.ate && hm.f.de > hm.f.ate) [hm.f.de, hm.f.ate] = [hm.f.ate, hm.f.de]; if (hm.f.quem === "meus") hm.f.autor = ""; closeModal2(); hmMusPara(); hm.only = null; hm.posts = []; hm.fim = false; hm.loading = true; hmLista(); hmLoad(true, true) }

/* ---------- fotos, vídeo e música dentro do post ---------- */
function hmZoom(id, i) {
  const p = hmP(id); if (!p) return; const F = hmFotos(p);
  hmOvl().innerHTML = `<div class="hm-zz"><div class="hm-gs">${F.map((u, j) => `<span><img src="${esc(u)}" alt="Foto ${j + 1} de ${F.length}"></span>`).join("")}</div>${F.length > 1 ? `<button class="hm-gb e" data-hf="gal" data-x="-1" aria-label="Foto anterior">${ic("chev")}</button><button class="hm-gb d" data-hf="gal" data-x="1" aria-label="Próxima foto">${ic("chev")}</button><span class="hm-gc"></span>` : ""}<button class="iconbtn hm-x" data-hm="close" aria-label="Fechar">${ic("x")}</button></div>`;
  const s = $(".hm-zz .hm-gs"); s.scrollLeft = i * s.clientWidth; hmGal(s);
}
function hmGal(s) { const g = s.parentElement, n = s.children.length, i = Math.round(s.scrollLeft / Math.max(1, s.clientWidth)), c = g.querySelector(".hm-gc"), e = g.querySelector(".hm-gb.e"), d = g.querySelector(".hm-gb.d"); if (c) c.textContent = `${i + 1}/${n}`; if (e) e.hidden = i <= 0; if (d) d.hidden = i >= n - 1 }
document.addEventListener("scroll", e => { if (e.target.classList && e.target.classList.contains("hm-gs")) hmGal(e.target) }, true);
document.addEventListener("keydown", e => { const s = $(".hm-zz .hm-gs"); if (s && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); s.scrollBy({ left: (e.key === "ArrowLeft" ? -1 : 1) * s.clientWidth, behavior: "smooth" }) } });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest(".hm-zz") && !e.target.closest("img,button")) hmCloseOvl() });
let hmTq = null;
function hmFoto(b, e) {   // um toque amplia, dois curtem
  const id = b.dataset.id, i = +b.dataset.i; if (!e.detail) return hmZoom(id, i);
  if (hmTq && hmTq.b === b) { clearTimeout(hmTq.t); hmTq = null; if (!(hm.likes[id] || []).includes(user.id)) hmLike(id); const h = document.createElement("span"); h.className = "hm-cor"; h.innerHTML = ic("heart"); b.append(h); setTimeout(() => h.remove(), 800); return }
  if (hmTq) clearTimeout(hmTq.t); hmTq = { b, t: setTimeout(() => { hmTq = null; hmZoom(id, i) }, 260) };
}
const hmMpBt = (id, on, esp) => { const b = document.querySelector(`#hm-feed .hm-mp[data-id="${CSS.escape(id)}"]`); if (b) { b.classList.toggle("on", !!on); b.querySelector("i").innerHTML = ic(on ? "pause" : "play"); b.classList.toggle("esp", !!esp) } };
function hmMusPara() { if (!hm.toca) return; const id = hm.toca; hm.toca = null; if (!hm.sv && !hm.ed && !(hm.mp && hm.mp.post)) mdMusicStop(); hmMpBt(id, false) }
function hmToca(id) { if (hm.toca === id) return hmMusPara(); const p = hmP(id); if (!p || !p.music) return; hmMusPara(); hmCala(null); hm.toca = id; hmMpBt(id, true, true); mdMusicPlay(p.music, .8, () => { if (hm.toca !== id) return; if (MD.music && MD.music.falhou) { hmMusPara(); toast("Essa música não está disponível agora."); return } hmMpBt(id, true) }) }
/* só um som por vez, e nada toca fora da tela */
function hmCala(menos) { document.querySelectorAll("#inicio video,#inicio audio").forEach(m => { if (m !== menos && !m.paused) m.pause() }); document.querySelectorAll("#hm-feed .hm-yt iframe").forEach(f => { if (f !== menos) { const y = f.parentElement; y.innerHTML = hmYtCapa(y.dataset.yt) } }) }
document.addEventListener("play", e => { if (e.target.closest && e.target.closest("#inicio")) { hmMusPara(); hmCala(e.target) } }, true);
const hmOlho = typeof IntersectionObserver === "function" ? new IntersectionObserver(L => L.forEach(x => {
  const t = x.target; if (!t.isConnected) return hmOlho.unobserve(t); if (x.isIntersecting) return;
  if (t.pause) { if (!t.paused && document.fullscreenElement !== t && document.pictureInPictureElement !== t) t.pause() } else if (t.dataset.yt) { if (t.querySelector("iframe") && !document.fullscreenElement) t.innerHTML = hmYtCapa(t.dataset.yt) } else if (hm.toca === t.dataset.id) hmMusPara();
})) : null;

/* ---------- eventos ---------- */
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("[data-hf]"); if (!b || !user || b.disabled) return; const a = b.dataset.hf, id = b.dataset.id, x = b.dataset.x, i = +b.dataset.i;
  if (a === "like") hmLike(id); else if (a === "quem") hmQuem(id); else if (a === "salva") hmSalva(id); else if (a === "envia") hmEnvia(id); else if (a === "manda") hmManda(id, x, b);
  else if (a === "cm") { const ab = !hm.open.has(id); ab ? hm.open.add(id) : hm.open.delete(id); hmPinta(id); if (ab && matchMedia("(hover:hover)").matches) { const f = document.querySelector(`[data-hm-form="${id}"] input`); if (f) f.focus({ preventScroll: true }) } }
  else if (a === "tc") { hm.tc.add(id); hmPinta(id) } else if (a === "clike") hmCurteCom(id, x); else if (a === "resp") { hm.rep[x] = id; hmPinta(x); const f = document.querySelector(`[data-hm-form="${x}"] input`); if (f) f.focus() } else if (a === "rpx") { delete hm.rep[id]; hmPinta(id) }
  else if (a === "menu") hmMenu(id); else if (a === "cmenu") hmCMenu(id, x); else if (a === "edita") hmEdita(id); else if (a === "edok") hmEdOk(id, b); else if (a === "fecha") closeModal2();
  else if (a === "delp") { const p = hmP(id); if (p) hmConf("Apagar publicação?", p.user_id === user.id ? "As curtidas e os comentários também somem. Não dá para desfazer." : "Você está apagando a publicação de outra pessoa, como administrador.", "Apagar", () => hmDelPost(id)) }
  else if (a === "delc") hmConf("Apagar comentário?", "Não dá para desfazer.", "Apagar", () => hmDelComment(id, x));
  else if (a === "pstory") { closeModal2(); stNovo([], { post: id }) } else if (a === "sodele") hmAplica({ autor: x }); else if (a === "mais") { hm.mais.has(id) ? hm.mais.delete(id) : hm.mais.add(id); hmPinta(id) }
  else if (a === "vota") hmVota(id, i); else if (a === "desvota") hmVota(id, null); else if (a === "foto") hmFoto(b, e); else if (a === "gal") { const s = b.parentElement.querySelector(".hm-gs"); s.scrollBy({ left: +x * s.clientWidth, behavior: "smooth" }) }
  else if (a === "toca") hmToca(id); else if (a === "yt") { const y = b.closest(".hm-yt"); hmMusPara(); hmCala(null); y.innerHTML = `<iframe src="https://www.youtube.com/embed/${y.dataset.yt}?autoplay=1&playsinline=1" title="Vídeo do YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>` }
  else if (a === "abre") { if (typeof closeModal === "function") closeModal(); if (location.hash === "#post/" + id) route(); else location.hash = "#post/" + id }
  else if (a === "volta") { hm.only = null; history.replaceState(null, "", "#inicio"); renderHome(); window.scrollTo({ top: 0 }) } else if (a === "pag") hmMais(); else if (a === "denovo") { hm.error = false; hm.loading = true; hmLista(); hmLoad(true, true) } else if (a === "novas") { await hmLoad(true); const s = $("#hm-bar"); if (s) s.scrollIntoView({ block: "start", behavior: "smooth" }) }
  else if (a === "filtro") hmFiltro(); else if (a === "flimpa") hmAplica({});
  else if (hm.busy) return; else if (a === "post") hmPost(); else if (a === "arq") $("#hm-file").click(); else if (a === "cam") mdCamera({ max: 60 }).then(r => { if (r) r.kind === "image" ? hmPoeFoto(r.blob) : hmAnexa("video", r.blob) }); else if (a === "mic") mdMic().then(r => { if (r) hmAnexa("audio", r.blob) });
  else if (a === "rmimg") { const [y] = hm.imgs.splice(i, 1); if (y) URL.revokeObjectURL(y.url); hmCx() } else if (a === "rmmedia") { if (hm.media) URL.revokeObjectURL(hm.media.url); hm.media = null; hmCx() }
  else if (a === "mus") hmMusAbre(); else if (a === "musok") { hm.mus = (hm.mp && hm.mp.music) || null; hm.mp = null; mdMusicStop(); closeModal2(); hmCx() } else if (a === "rmmus") { hm.mus = null; hmCx() }
  else if (a === "enq") { hm.enq = hm.enq ? null : 2; hmCx(); const q = $("#hm-text"); if (hm.enq && q) q.focus() } else if (a === "eqmais") { hm.enq = Math.min(4, hm.enq + 1); hmCx(); const n = document.querySelectorAll("#hm-cx [data-eq]"); n[n.length - 1].focus() }
  else if (a === "tagtoggle") { hm.tagOpen = !hm.tagOpen; hmCx() } else if (a === "tag") { if (!hm.tags.includes(id) && hm.tags.length >= 10) { toast("Dá para marcar até 10 pessoas."); return } hm.tags = hm.tags.includes(id) ? hm.tags.filter(y => y !== id) : [...hm.tags, id]; hmCx() }
});
document.addEventListener("submit", e => {
  const f = e.target.closest("[data-hm-form]"); if (f) { e.preventDefault(); hmComment(f.dataset.hmForm, f.querySelector("input")); return }
  if (e.target.id === "hm-ffm") { e.preventDefault(); const F = {}; e.target.querySelectorAll("[data-ff]").forEach(i => F[i.dataset.ff] = i.value); hmAplica(F) }
});
document.addEventListener("change", e => {
  if (e.target.id === "hm-file") { const L = [...e.target.files]; e.target.value = ""; hmArquivos(L) } else if (e.target.dataset && e.target.dataset.ff === "per") $("#hm-ffd").hidden = e.target.value !== "x";
});
document.addEventListener("paste", e => { if (e.target.id !== "hm-text" || !e.clipboardData || hm.busy) return; const L = [...e.clipboardData.files].filter(x => /^image\//.test(x.type)); if (L.length) { e.preventDefault(); hmArquivos(L) } });
/* a caixa abre ao tocar e fecha sozinha se a pessoa sair sem escrever nada */
document.addEventListener("focusin", e => { if (e.target.id === "hm-text" && !hm.composeOpen) { hm.composeOpen = true; hmCx() } });
document.addEventListener("pointerdown", e => { if (hm.composeOpen && $("#hm-comp") && e.target.closest && !e.target.closest("#hm-comp,#modal2,.md-ov,#hm-mn")) { hm.composeOpen = false; const t = $("#hm-text"); if (t && document.activeElement === t && !t.value.trim()) t.blur(); setTimeout(hmCx, 250) } });
