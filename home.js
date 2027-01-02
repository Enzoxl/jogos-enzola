/* ---------- filtro de ódio e preconceito + poderes de administrador no feed ---------- */
// Mesma lista do banco (função hate_text no Supabase, que bloqueia de verdade); aqui serve para avisar na hora e esconder o que já existia.
const HATE_RE = new RegExp("(^| )(viado|viadinho|viadao|baitola|sapatao|traveco|crioulo|retardado|mongoloide|heil hitler|sieg heil|viva hitler|salve hitler|hitler tinha razao|hitler foi (um )?(heroi|certo)|white power|supremacia branca|volta pra senzala|volta pro nordeste|(judeu|judeus|negro|negros|preto|pretos|gay|gays|gordo|gordos) (nojento|nojentos|imundo|imundos|lixo|fedido|fedidos)|holocausto (nao existiu|nunca existiu|foi (uma )?mentira)|(morte|matem|matar) (aos|os) (judeus|negros|gays|nordestinos))( |$)");
function hateCheck(t) {
  const s = String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t").replace(/@/g, "a").replace(/\$/g, "s").replace(/[^a-z]+/g, " ").replace(/([a-z])\1+/g, "$1").trim();
  return HATE_RE.test(s) || /[\u534d\u5350]/.test(String(t || ""));
}
const HATE_MSG = "Isso tem conteúdo de ódio ou preconceito e não pode ser publicado aqui.";
const isHateErr = e => !!(e && /conteudo_proibido/.test(String(e.message || e.details || "")));
let hmAdm = false, hmAdmP = null, hmAdmU = null;
function hmAdmInit() {
  if (hmAdmP && user && hmAdmU === user.id) return hmAdmP;
  hmAdm = false; hmAdmU = user && user.id; $("#menu-mod").hidden = true;
  return hmAdmP = (typeof FN === "function" && FN() && user ? api("admin_me").then(r => { hmAdm = !!(r && r.admin); $("#menu-mod").hidden = !hmAdm }).catch(() => { }) : Promise.resolve());
}

/* =====================================================================
   Jogos Enzola — tela inicial: aura, menções, envio de arquivos (o feed fica em feed.js)
   e a página do Instagram do Movimento Enzola.
   Só quem é amigo (ou você mesmo) vê posts e stories.
   ===================================================================== */
const HM_LINKS = "https://linktr.ee/movimento.enzola";
const HM_BG = ["linear-gradient(160deg,#6C93FF,#A88BFA)", "linear-gradient(160deg,#ff9a3c,#e8505b)", "linear-gradient(160deg,#13895D,#0b4f6c)", "linear-gradient(160deg,#f5c542,#e0742a)", "linear-gradient(160deg,#2B7DE9,#0B1129)", "linear-gradient(160deg,#c04fd8,#4b2a9c)"];
const hm = { loaded: false, loading: false, posts: [], likes: {}, comments: {}, stories: [], open: new Set(), tags: [], tagOpen: false, busy: false, sc: null, sv: null };
const hmSeen = () => { try { return new Set(JSON.parse(localStorage.getItem("seen:" + user.id) || "[]")) } catch (e) { return new Set() } };
const hmMarkSeen = id => { try { const s = hmSeen(); s.add(id); localStorage.setItem("seen:" + user.id, JSON.stringify([...s].slice(-300))) } catch (e) { } };
const hmWho = id => id === user.id ? { user_id: user.id, nickname: nick(), username: uname(), avatar: profile && profile.avatar } : pOf(id);

/* ---------- imagens ---------- */
function hmResize(file, max = 1080) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(new Error("img")), "image/jpeg", .82);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error("img")) }; im.src = url;
  });
}
async function hmUpload(blob) {
  const id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "" + Math.random().toString(16).slice(2));
  const type = String(blob.type || "image/jpeg").split(";")[0] || "image/jpeg", ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "audio/webm": "weba", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/mpeg": "mp3", "audio/ogg": "ogg", "audio/wav": "wav", "audio/aac": "aac" }[type] || "bin";
  const path = `${user.id}/${id}.${ext}`;
  const { error } = await sb.storage.from("social").upload(path, blob, { contentType: type, cacheControl: "31536000" });
  if (error) { if (/row-level security|violates|policy|unauthorized/i.test(error.message || "")) throw new Error(HM_COTA); throw error }
  return sb.storage.from("social").getPublicUrl(path).data.publicUrl;
}
const HM_COTA = "Você chegou no limite de 100 MB de fotos, vídeos e áudios no feed. Apague publicações com vídeo ou stories do arquivo para liberar espaço (veja em Configurações › Seus dados).";
const hmPath = url => { const i = String(url || "").indexOf("/social/"); return i < 0 ? null : decodeURIComponent(url.slice(i + 8).split("?")[0]) };
/* Apaga o arquivo só quando mais nada usa ele (um story repostado usa a mesma foto do original).
   Se ainda estiver em uso ou a internet falhar, fica numa fila neste aparelho e tenta de novo na próxima vez que o feed abrir. */
const rmKey = () => "rm-q:" + user.id;
const rmGet = () => { try { const q = JSON.parse(localStorage.getItem(rmKey()) || "[]"); return Array.isArray(q) ? q : [] } catch (e) { return [] } };
const rmPut = q => { try { localStorage.setItem(rmKey(), JSON.stringify(q.slice(-200))) } catch (e) { } };
async function rmTry(p) {
  let done = false;
  try { const u = await sb.rpc("social_em_uso", { p }); if (!u.error && u.data === false) { const r = await sb.storage.from("social").remove([p]); done = !r.error } } catch (e) { }
  if (done) rmPut(rmGet().filter(x => x !== p));
}
async function hmRemoveFile(url) { const p = hmPath(url); if (!p || !p.startsWith(user.id + "/")) return; rmPut([...rmGet().filter(x => x !== p), p]); await rmTry(p) }
let rmSwept = false;
async function rmSweep() { if (rmSwept || !user) return; rmSwept = true; for (const p of rmGet().slice(0, 20)) await rmTry(p) }

/* ---------- @menções ---------- */
const hmUsers = () => { const m = {}; [...Object.values(fr.profs), { user_id: user.id, username: uname() }].forEach(p => { if (p && p.username) m[p.username.toLowerCase()] = p.user_id }); return m };
const hmMentioned = t => { const m = hmUsers(), ids = new Set(); (String(t).match(/@[\w.\-]+/g) || []).forEach(x => { const id = m[x.slice(1).toLowerCase().replace(/[.\-]+$/, "")]; if (id && id !== user.id) ids.add(id) }); return ids };
let hmMn = null;
function hmMnClose() { const b = $("#hm-mn"); if (b) b.remove(); hmMn = null }
function hmMnCheck(el) {
  const v = el.value, c = el.selectionStart, m = /(^|\s)@([\w.\-]{0,30})$/.exec(v.slice(0, c)); if (!m) return hmMnClose();
  const q = m[2].toLowerCase(), list = frAccepted().map(f => pOf(other(f))).filter(p => p.username && ((p.username || "").toLowerCase().includes(q) || (p.nickname || "").toLowerCase().includes(q))).slice(0, 6);
  if (!list.length) return hmMnClose();
  hmMnClose(); const par = el.parentElement; par.classList.add("hm-rel");
  const b = document.createElement("div"); b.id = "hm-mn"; b.className = "hm-mn"; b.setAttribute("role", "listbox");
  b.style.cssText = `left:${el.offsetLeft}px;width:${Math.max(el.offsetWidth, 200)}px;top:${el.offsetTop + el.offsetHeight + 4}px`;
  b.innerHTML = list.map((p, i) => `<button type="button" role="option" class="hm-mo${i ? "" : " on"}" data-u="${esc(p.username)}">${hmAv(p.user_id, "xs")}<span><b>${esc(pName(p))}</b><i>@${esc(p.username)}</i></span></button>`).join("");
  par.append(b); hmMn = { el, at: m.index + m[1].length };
}
function hmMnPick(u) {
  if (!hmMn) return; const { el, at } = hmMn, v = el.value, c = el.selectionStart, ins = "@" + u + " ";
  el.value = v.slice(0, at) + ins + v.slice(c); const pos = at + ins.length; el.focus(); el.setSelectionRange(pos, pos); hmMnClose();
}
document.addEventListener("input", e => { if (user && e.target.matches && e.target.matches("#hm-text,.hm-cf input")) hmMnCheck(e.target) });
document.addEventListener("pointerdown", e => { const o = e.target.closest && e.target.closest(".hm-mo"); if (o) { e.preventDefault(); hmMnPick(o.dataset.u) } else if (hmMn && !e.target.closest("#hm-mn")) hmMnClose() });
document.addEventListener("keydown", e => {
  if (!hmMn || !$("#hm-mn")) return; const os = [...document.querySelectorAll(".hm-mo")], i = os.findIndex(o => o.classList.contains("on"));
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); os[i].classList.remove("on"); os[(i + (e.key === "ArrowDown" ? 1 : os.length - 1)) % os.length].classList.add("on") }
  else if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); e.stopImmediatePropagation(); hmMnPick(os[Math.max(i, 0)].dataset.u) }
  else if (e.key === "Escape") { e.stopImmediatePropagation(); hmMnClose() }
}, true);

/* ---------- tela ---------- */
function hmAv(id, cls = "sm") { const p = hmWho(id); return `<span class="av ${cls}">${avatar(p.avatar)}</span>` }
/* ---------- medidor de aura diário ---------- */
const AU_TIERS = [
  { min: 0, name: "Desaura", h: "hipopotamo.webp", emoji: "🌧️", c1: "#5b6b8c", c2: "#2b3350", msgs: ["O universo está em atualização. Evite decisões importantes e proteja seu Wi-Fi hoje.", "Dia de ficar quietinho: o lag da vida está alto. Amanhã a gente reinicia.", "Sua sorte foi pra loja trocar a bateria. Jogue só o que você já domina."] },
  { min: 20, name: "Aura nublada", h: "hipopotamo.webp", emoji: "☁️", c1: "#7a8fb8", c2: "#39466e", msgs: ["Nem tudo vai dar certo hoje, mas dá pra tirar um ranked sem perder a paz.", "A sorte está de óculos escuros: te vê, mas finge que não. Vá com calma.", "Dia de jogar casual e guardar a ousadia pra amanhã."] },
  { min: 40, name: "Aura estável", h: "loja/h-boia.webp", emoji: "🌤️", c1: "#38b6a8", c2: "#1d5a7a", msgs: ["Equilibrado como um Wi-Fi de 5G: sem milagres, sem tragédias.", "Um dia normal com chance de pequenas boas surpresas. Bora jogar.", "A sorte está do seu lado, mas sentada no banco de reservas."] },
  { min: 60, name: "Aura brilhante", h: "loja/h-fone.webp", emoji: "✨", c1: "#ffb347", c2: "#e8505b", msgs: ["A sorte te notou hoje! Bom dia pra começar aquele jogo que está na fila.", "Sua aura está brilhando: tudo tende a dar certo, até o drop raro.", "Dia ótimo pra arriscar uma jogada ousada e ainda sair rindo."] },
  { min: 80, name: "Aura lendária", h: "loja/h-heroi.webp", emoji: "🔥", c1: "#ff7a18", c2: "#af002d", msgs: ["Hoje é o seu dia: clutch, loot e vitória garantidos (quase).", "Os hipopótamos se curvam. Qualquer partida hoje tem cheiro de vitória.", "Sorte nível lendário! Chame a galera, hoje o servidor é seu."] },
  { min: 95, name: "Aura do Enzola", h: "loja/h-rei.webp", emoji: "👑", c1: "#ffd23f", c2: "#b8860b", msgs: ["AURA MÁXIMA! Compre o bilhete, aposte tudo, ligue pro Silvio: hoje você é imbatível.", "Nível Enzola: o universo inteiro torce por você. Aproveite cada minuto.", "Você é a lenda do dia. Os amigos precisam saber disso agora."] },
];
const AU_COLORS = ["verde", "azul", "roxo", "laranja", "dourado", "vermelho", "rosa", "branco"];
const auTier = v => { let t = AU_TIERS[0]; for (const x of AU_TIERS) if (v >= x.min) t = x; return t };
const auKey = () => "aura:" + user.id + ":" + spDay(0);
const auSeed = () => { let h = 2166136261; for (const c of user.id + "|aura|" + spDay(0)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
const auRng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
function auCalc() {            // resultado do dia: sempre o mesmo para a mesma pessoa até 00:00 (Brasília)
  const r = auRng(auSeed()), v = Math.floor(r() * 101), t = auTier(v);
  return { v, m: Math.floor(r() * t.msgs.length), n: 1 + Math.floor(r() * 99), col: AU_COLORS[Math.floor(r() * AU_COLORS.length)] };
}
function auGet() {
  const st = (profile && profile.settings && profile.settings.aura) || {}, remote = st.day === spDay(0) ? st : null;
  let loc = null; try { loc = JSON.parse(localStorage.getItem(auKey()) || "null") } catch (e) {}
  if (!remote && !loc) return null;
  return { ...auCalc(), posted: !!((remote && remote.posted) || (loc && loc.posted)) };
}
function auSet(o) {
  try { localStorage.setItem(auKey(), JSON.stringify({ measured: 1, posted: !!o.posted })) } catch (e) {}
  try { if (profile && typeof saveProfile === "function") saveProfile({ settings: { ...(profile.settings || {}), aura: { day: spDay(0), posted: !!o.posted } } }) } catch (e) {}
}
/* apagou a publicação da aura de hoje: pode publicar de novo */
function auApagou(p) { const a = p && user && p.user_id === user.id && /Minha aura de hoje/.test(p.body || "") && spDiaDe(p.created_at) === spDay(0) && auGet(); if (a && a.posted) auSet({ posted: false }) }
const spDiaDe = d => new Date(d).toLocaleDateString("sv", { timeZone: "America/Sao_Paulo" });
function auMeasure() {
  if (auGet()) return;
  auSet({ posted: false }); hm.auraT0 = performance.now(); renderHome(); auAnima();
}
/* a contagem lê o relógio: se o cartão for fechado ou redesenhado no meio, ela continua de onde estaria */
const AU_MS = 1400, auK = () => { if (!hm.auraT0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return 1; const k = Math.min(1, (performance.now() - hm.auraT0) / AU_MS); return 1 - Math.pow(1 - k, 3) };
function auAnima() {
  const a = auGet(), k = auK(), n = $("#au-n"), f = $("#au-f"); if (!a) return;
  if (n) n.textContent = Math.round(a.v * k); if (f) f.style.strokeDashoffset = 100 - a.v * k;
  if (k < 1) requestAnimationFrame(auAnima); else hm.auraT0 = 0;
}
function hmAura() {
  const a = auGet();
  if (!a) return `<div class="au panel au-empty"><img class="au-h0" src="loja/h-mago.webp" alt="" width="64" height="64"><div class="au-tx"><b>Medidor de aura diário</b><span class="muted">Descubra como está a sua sorte hoje.</span></div><button class="btn sm" data-hm="aura">Medir minha aura</button></div>`;
  const t = auTier(a.v), v = Math.round(a.v * auK());
  return `<div class="au au-sm panel" style="--c1:${t.c1};--c2:${t.c2}"><div class="au-g" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a.v}" aria-label="Nível de aura"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="53" pathLength="133.34"/><circle id="au-f" cx="60" cy="60" r="53" pathLength="133.34" style="stroke-dashoffset:${100 - v}"/></svg><img src="${t.h}" alt=""></div>
    <div class="au-i"><small>Sua aura de hoje</small><div class="au-v"><span id="au-n">${v}</span><i>%</i></div><b class="au-t">${t.name}</b></div>
    <p class="au-m">${esc(t.msgs[a.m % t.msgs.length])}</p>
    <div class="au-a"><span class="au-x">Número da sorte <b>${a.n}</b><br>Cor do dia <b>${a.col}</b></span>${a.posted ? `<span class="au-done">${ic("check")}Publicado</span>` : `<button class="btn sm" data-hm="aurapost"${hm.busy ? " disabled" : ""}>${ic("send")}${hm.auraPub ? "Publicando…" : "Publicar"}</button>`}</div></div>`;
}
/* a foto fica em aura.js, baixado só na hora de publicar */
async function auCard(a, t) {
  await hubNeed("aura.js"); const q = String((profile && (profile.nickname || profile.username)) || "").trim();
  return auraFoto({ v: a.v, n: a.n, cor: a.col, nivel: AU_TIERS.indexOf(t), nome: t.name, msg: t.msgs[a.m % t.msgs.length], quem: q ? "Aura de " + q : "Medidor de aura", dia: spDay(0).split("-").reverse().join("/"), img: t.h });
}
async function auPost() {
  if (hm.busy) return; const a = auGet(); if (!a) { renderHome(); return toast("O dia virou. Meça a sua aura de hoje.") } if (a.posted) return; let image = null;
  hm.busy = hm.auraPub = true; renderHome(); const t = auTier(a.v);
  try {
    const ja = await sb.from("posts").select("id,created_at").eq("user_id", user.id).like("body", "%Minha aura de hoje%").order("created_at", { ascending: false }).limit(1);   // já publicou por outro aparelho?
    if (!ja.error && ja.data && ja.data[0] && spDiaDe(ja.data[0].created_at) === spDay(0)) { auSet({ posted: true }); toast("Você já publicou a sua aura de hoje."); return }
    const blob = await auCard(a, t).catch(() => null); image = blob ? await hmUpload(blob) : null;
    const body = `${t.emoji} Minha aura de hoje: ${a.v}%, ${t.name}` + (image ? "" : `\n${t.msgs[a.m % t.msgs.length]}\nNúmero da sorte: ${a.n}\nCor do dia: ${a.col}`);   // com a foto, o texto não repete o que já está nela
    const { data, error } = await sb.from("posts").insert({ body, image, tags: [] }).select().single();
    if (error) throw error;
    hm.likes[data.id] = []; hm.comments[data.id] = []; hm.votos[data.id] = {}; hm.posts.unshift(data); auSet({ posted: true }); toast("Aura publicada para seus amigos!");
  } catch (e) { if (image) hmRemoveFile(image); toast(e && e.message === HM_COTA ? HM_COTA : "Não foi possível publicar agora.") }
  finally { hm.busy = hm.auraPub = false; renderHome() }
}
/* trailer do site: card no Início, botão na tela de login e player em tela cheia */
function hmIntro() { const age = user && user.created_at ? Date.now() - new Date(user.created_at).getTime() : 1e12; if (age > 14 * 864e5) return ""; return `<div class="hm-intro"><button class="hm-intro-b" data-trailer><i>▶</i> Veja como usar o site <small>· 48 s</small></button></div>` }
function hmTrailer() {
  return `<button class="hm-trl" data-trailer><span class="hm-trl-th"><img src="videos/trailer.jpg?v=4" alt="" loading="lazy"><i>▶</i></span><span class="hm-trl-t"><b>🎬 Trailer do Jogos Enzola</b><small>Veja tudo o que dá para fazer no site em 48 segundos</small></span></button>`;
}
function trailerOpen() { vidOpen("trailer", "?v=4", "Trailer do Jogos Enzola") }
function vidOpen(nome, v_, rot, alto) {
  if ($("#trl-ov")) return;
  const o = document.createElement("div"); o.id = "trl-ov"; o.className = "trl-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", rot);
  o.innerHTML = `<div class="trl-box${alto ? " alto" : ""}"><video src="${window.MEDIA_HOST || ""}videos/${nome}.mp4${v_}" poster="videos/${nome}.jpg${v_}" controls autoplay playsinline></video><button class="trl-x" data-trl-x aria-label="Fechar">✕</button></div>`;
  document.body.appendChild(o);
  const v = o.querySelector("video"); v.play().catch(() => { });
  const close = () => { v.pause(); o.remove(); document.removeEventListener("keydown", esc_) };
  const esc_ = e => { if (e.key === "Escape") close() };
  document.addEventListener("keydown", esc_);
  o.addEventListener("click", e => { if (e.target === o || e.target.closest("[data-trl-x]")) close() });
}
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-trailer]")) { e.preventDefault(); trailerOpen() } });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-movtodos]")) { movTodos = !movTodos; movPinta(); const b = $("#mvp-c .mvp-mb"); if (b) { b.focus({ preventScroll: true }); if (!movTodos) $("#mvp-c").scrollIntoView({ block: "nearest" }) } } });
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-movpg]"), t = b && $("#mvp-tr"); if (t) t.scrollTo({ left: (Math.round(t.scrollLeft / t.clientWidth) + +b.dataset.movpg) * t.clientWidth, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }) });
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-movvid]"); if (b) vidOpen("hipo-" + b.dataset.movvid, "", "Vídeo dos hipopótamos", true) });
/* faixa "Jogue agora" no Início: o destaque do dia, os últimos jogados e alguns novos, com as capas ilustradas */
function hmPlay() {
  if (typeof HUB === "undefined" || typeof HUB_ART === "undefined") return "";
  const ids = [], add = g => { if (g && HUB_ART.has(g.id) && !ids.includes(g.id)) ids.push(g.id) };
  try { add(hubDaily()) } catch (e) { }
  (lsGet("hub-recent") || []).forEach(id => add(hubGame(id)));
  ["eleicao", "cidade", "termo", "car", "pet", "truco", "torre", "show", "chess", "album"].forEach(id => add(hubGame(id)));
  const day = (() => { try { return hubDaily().id } catch (e) { return "" } })();
  return `<section class="hm-play" aria-label="Jogue agora"><div class="hm-play-h"><b>🎮 Jogue agora</b><a href="#minigames">Ver todos →</a></div>
    <div class="hm-play-row">${ids.slice(0, 10).map(id => { const g = hubGame(id); return `<a class="hm-pc" href="#minigames/${id}"><img src="capas/${id}.webp" alt="" loading="lazy" decoding="async">${id === day ? `<em>⭐ Destaque</em>` : ""}<span>${esc(g.name)}</span></a>` }).join("")}</div></section>`;
}
/* card do Movimento: abre a página (#movimento), que tem o formulário e as redes */
function hmPromo() {
  try { if (sessionStorage.getItem("promo-x")) return "" } catch (e) { }
  return `<div class="hm-promo-w sm"><button class="hm-promo-x" data-hm="promox" aria-label="Fechar o aviso do Movimento Enzola" title="Fechar">${ic("x")}</button><a class="hm-promo lt" href="#movimento"><span class="hm-pl"><img src="movimento/h1.webp" alt="" width="52" height="52"></span><span class="hm-pt"><b>Movimento Enzola</b><span>Conheça e se junte ao Movimento</span></span><span class="hm-go hm-lt-go">Abrir ${ic("external")}</span></a></div>`;
}

/* ---------- ações ---------- */
/* ---------- janela por cima de tudo (ver foto, stories) ---------- */
function hmOvl() { let b = $("#hm-ovl"); if (!b) { b = document.createElement("div"); b.id = "hm-ovl"; b.className = "hm-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); document.body.append(b); document.documentElement.classList.add("lg-open") } return b }
function hmCloseOvl() {
  if (typeof mdMusicStop === "function") mdMusicStop(); const v = hm.sv; if (v) stSolta(v); hm.sv = null;
  if (hm.ed) { const e = hm.ed; if (e.txt) e.txt = null; if (!e.busy && !e.items.every(stVazio)) { hm.rasc = e; toast("Rascunho do story guardado.") } hm.ed = null }   // botão Voltar do celular: nada se perde
  const b = $("#hm-ovl"); if (b) b.remove(); document.documentElement.classList.remove("lg-open"); if (tab === "inicio" && hm.loaded) stBarPaint(); if (v && v.bgm && typeof musicPlay === "function" && !bgm.userPaused) musicPlay();
}

/* ---------- página do Movimento Enzola ---------- */
const MOV_CRIA = "2023-09-13", movN4 = n => "nº " + String(n).padStart(4, "0");
let movP = null, movTodos = false;
const MOV_HIST = [["13 de setembro de 2023", "Enzola cria o Movimento Enzola."], ["Outubro de 2023", "Enzola recruta os primeiros membros."], ["Novembro de 2023", "Enzola cria o Instagram, que se torna o maior projeto do Movimento."], ["Dezembro de 2023", "Enzola cria o Twitter/X e o TikTok do Movimento Enzola."], ["Março de 2024", "Enzola cria os Ministérios do Movimento Enzola."], ["Maio de 2024", "Enzola cria a Enzola Esports."], ["Junho de 2024", "O Movimento Enzola chega à marca de 500 filiados."], ["Setembro de 2024", "O Movimento Enzola completa 1 ano de criação com um Festival Especial, a festa do Enzola para todos os membros."], ["Setembro de 2025", "Dois anos de Movimento."], ["Setembro de 2026", "Três anos valorizando os hipopótamos."], ["Dezembro de 2026", "Enzola cria o Jogos Enzola e amplia seu legado."]];
const MOV_CURI = [["115 dB", "de barulho, igual a um show de rock de perto"], ["45 kg", "é quanto um filhote pode pesar ao nascer"]];
/* artes do Dia Mundial do Hipopótamo (movimento/curiosidades/1 a 11): o texto de cada uma vai no alt, para quem usa leitor de tela */
const MOV_PAG = ["1. Protetor solar. A pele dos hipopótamos solta uma substância avermelhada, o suor de sangue, que protege do sol e das bactérias.", "2. Velocidade. Em terra, um hipopótamo chega a 30 km/h em curtas distâncias, mais do que o ser humano.", "3. Dormem debaixo d'água. Um reflexo automático faz o hipopótamo subir para respirar sem acordar.", "4. Herbívoros noturnos. Passam o dia na água e saem à noite para comer, principalmente gramíneas.", "5. Caminham na água. Em vez de nadar, andam no fundo dos rios e lagos, e prendem a respiração por até 5 minutos.", "6. Espécies. O hipopótamo-comum vive na África subsaariana, e o hipopótamo-pigmeu, nas florestas da África Ocidental.", "7. Tamanho. O hipopótamo-comum é o terceiro maior mamífero terrestre, atrás dos elefantes e rinocerontes, com até 4.500 kg e cerca de 4 metros de comprimento.", "8. Sons e barulhos. Grunhidos, rugidos e até risadas, dentro e fora da água.", "9. Vivem com os parça. Grupos de até 30, liderados por um macho dominante.", "10. Bocão enorme. A boca abre até 150 graus, e os caninos podem chegar a 50 cm.", "11. Dia Mundial do Hipopótamo. Em 15 de fevereiro é comemorado o dia mundial do hipopótamo, uma data para valorizar esses gigantes e lembrar que eles precisam de proteção."];
const MOV_MISSAO = [["Salvar os hipopótamos", "Defender a conservação da espécie, para que esses animais majestosos continuem cumprindo o papel deles na natureza."], ["Construir um império de hipopótamos", "Um lugar onde a convivência e o respeito pela natureza são a base de uma nova sociedade."], ["Unir natureza e sociedade", "Um futuro em que hipopótamos e humanos vivem em harmonia, e os dois lados ganham."]];
function movRosa(cv) {   // a mesma rosácea do certificado
  const x = cv.getContext("2d"), f = (R, n, k, cor) => { x.strokeStyle = cor; x.lineWidth = 1.6; for (let j = 0; j < k; j++) { x.beginPath(); for (let a = 0; a <= 360; a++) { const t = a * Math.PI / 180, r = R * (.78 + .2 * Math.cos(n * t + j * Math.PI * 2 / k)); x[a ? "lineTo" : "moveTo"](340 + r * Math.cos(t), 340 + r * Math.sin(t)) } x.closePath(); x.stroke() } };
  f(338, 14, 9, "rgba(242,193,78,.42)"); f(222, 22, 7, "rgba(207,228,218,.3)");
}
/* os aniversários de 2027 em diante entram sozinhos na história */
const movHist = () => { const t = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }), L = [...MOV_HIST], N = ["Quatro", "Cinco", "Seis", "Sete", "Oito", "Nove", "Dez"]; for (let y = 2027; `${y}-09-13` <= t; y++) L.push([`Setembro de ${y}`, `${N[y - 2027] || y - 2023} anos de Movimento Enzola.`]); return L };
function renderMovimento() {
  const el = $("#movimento"); if (!el) return; const dias = Math.floor((new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" })) - new Date(MOV_CRIA)) / 864e5);
  el.innerHTML = `<div class="mvp"><header class="mvp-h"><canvas width="680" height="680" aria-hidden="true"></canvas><a class="mvp-v" href="#inicio">${ic("back")}Início</a><img src="hipopotamo.webp" alt="Enzola, o hipopótamo do Movimento, saindo da lagoa" width="480" height="562"><i class="o1"></i><i class="o2"></i><i class="o3"></i></header>
    <div class="mvp-t"><h1>Movimento Enzola</h1><p>Valorizando os hipopótamos desde 13 de setembro de 2023.</p><div id="mvp-eu"></div><div class="mvp-b"><a class="mvp-bt" id="mvp-j" href="junte-se.html">Junte-se a nós</a><a class="mvp-bt l" href="${HM_LINKS}" target="_blank" rel="noopener">Nossas redes</a></div><div id="mov-adm"></div><nav class="mvp-at" aria-label="Partes da página">${[["sobre", "Sobre"], ["hist", "História"], ["c", "Membros"], ["hip", "Hipopótamos"]].map(([k, n]) => `<button data-mvir="mvp-${k}"${k === "c" ? " hidden" : ""}>${n}</button>`).join("")}</nav>
      <dl class="mvp-n"><div><dt>dias de Movimento</dt><dd>${dias.toLocaleString("pt-BR")}</dd></div><div id="mvp-q" hidden><dt></dt><dd></dd></div></dl></div>
    <section class="mvp-s" id="mvp-c" hidden></section>
    <section class="mvp-s" id="mvp-sobre"><div class="mvp-l"><span><img src="logo.png" alt="Logo do Movimento Enzola" width="297" height="388"></span><h2>Sobre o Movimento Enzola</h2></div>
      <div class="mvp-tx"><p>Criado por Enzola em setembro de 2023, o Movimento nasceu da adoração pelos hipopótamos e se tornou o maior movimento do universo.</p><p>De lá para cá, chegou a 500 filiados, criou os próprios Ministérios, fundou a Enzola Esports e ganhou um site inteiro, o Jogos Enzola.</p><p>O maior projeto do Movimento foi o Instagram, o <a href="https://www.instagram.com/movimento.enzola" target="_blank" rel="noopener">@movimento.enzola</a>. Ele também chegou ao Twitter/X e ao TikTok.</p><p class="mvp-ci">“This is Enzola, Gênio Contemporâneo”</p></div>
      <h3>Nossa missão</h3><ul class="mvp-f">${MOV_MISSAO.map(([a, b]) => `<li><b>${a}.</b> ${b}</li>`).join("")}</ul>
      <h3 id="mvp-hist">Nossa história</h3><ol class="mvp-h2">${movHist().map(([d, t]) => `<li><b>${d}</b><span>${t}</span></li>`).join("")}</ol>
      <div class="mvp-fc"><p>A jornada continua. <span style="white-space:nowrap">Junte-se</span> ao Movimento Enzola e vamos juntos mudar o mundo!</p><a class="mvp-bt" id="mvp-j2" href="junte-se.html">Junte-se a nós</a></div></section>
    <section class="mvp-s" id="mvp-hip"><h2>Por que hipopótamos?</h2><div class="mvp-vs">${[1, 2].map(n => `<button data-movvid="${n}" aria-label="Assistir ao vídeo ${n} dos hipopótamos"><img src="videos/hipo-${n}.jpg" alt="" width="480" height="640" loading="lazy"><i>${ic("play")}</i></button>`).join("")}</div><ul class="mvp-f"><li><b>Não são porcos.</b> O parente vivo mais próximo do hipopótamo é a baleia.</li><li><b>Fazem o próprio protetor solar.</b> A pele solta um líquido avermelhado que protege do sol e de infecções.</li><li><b>Quase não nadam.</b> Eles andam e dão impulso no fundo da água.</li><li><b>Precisam de cuidado.</b> A espécie é considerada vulnerável à extinção.</li></ul>
      <h3>11 curiosidades sobre os hipopótamos</h3><div class="mvp-pg"><div class="mvp-tr" id="mvp-tr" tabindex="0" role="group" aria-label="Curiosidades, arraste para o lado">${MOV_PAG.map((t, i) => `<img src="movimento/curiosidades/${i + 1}.webp" alt="${esc(t)}" width="900" height="900" ${i ? `loading="lazy"` : ""}>`).join("")}</div><div class="mvp-nv"><button data-movpg="-1" aria-label="Página anterior" disabled>${ic("chev")}</button><span id="mvp-pn" aria-live="polite">1 de ${MOV_PAG.length}</span><button data-movpg="1" aria-label="Próxima página">${ic("chev")}</button></div></div>
      <h3>E tem mais</h3><dl class="mvp-cu">${MOV_CURI.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join("")}</dl>
      <ul class="mvp-f"><li><b>“Cavalo do rio”.</b> É o que a palavra hipopótamo quer dizer em grego.</li><li><b>Conhecem os amigos pela voz.</b> Quando ouvem o chamado de um estranho, ficam bem mais bravos.</li><li><b>Têm óculos de mergulho.</b> Uma película transparente protege os olhos, e eles enxergam debaixo d'água.</li></ul><p class="mvp-fo">Fontes: National Geographic, San Diego Zoo, revista Current Biology e Lista Vermelha da IUCN.</p></section></div>`;
  const tr = $("#mvp-tr"); tr.addEventListener("scroll", () => { const n = Math.round(tr.scrollLeft / tr.clientWidth), t = `${n + 1} de ${MOV_PAG.length}`, p = $("#mvp-pn"); if (p.textContent === t) return; p.textContent = t; const [a, b] = el.querySelectorAll("[data-movpg]"); a.disabled = !n; b.disabled = n === MOV_PAG.length - 1 }, { passive: true });
  movRosa(el.querySelector("canvas")); movPagina(); movAdm();
}
async function movPagina() {
  if (movP) movPinta(); if (!sb) return; const r = await sb.rpc("mov_pagina").then(x => x, () => ({ error: 1 })); if (r.error || !r.data) return; movP = r.data; movPinta();
}
function movPinta() {
  const q = $("#mvp-q"), c = $("#mvp-c"), eu = $("#mvp-eu"), p = movP; if (!q) return;
  q.hidden = !p.total; q.querySelector("dt").textContent = p.total === 1 ? "registro no site" : "registros no site"; q.querySelector("dd").textContent = p.total;
  eu.innerHTML = p.eu ? `<p class="mvp-eu">Você é <b>${esc(p.eu.cargo || "Membro oficial")}</b>, <span>registro ${movN4(p.eu.n)}</span></p>` : "";
  const j = $("#mvp-j"); $("#mvp-j2").hidden = !!p.eu; if (p.eu) { j.textContent = "Meu certificado"; j.href = "junte-se.html#certificado" }
const M = p.membros || p.cargos, tudo = movTodos || M.length <= 5, L = tudo ? M : M.slice(0, 5), li = x => `<li><span class="av">${avatar(x.avatar)}</span><span><b>${esc(x.nome)}</b><small>@${esc(x.user)}</small></span><em class="${x.cargo ? "" : "m"}">${esc(x.cargo || "Membro")}</em></li>`;
  c.hidden = !M.length; const at = document.querySelector("[data-mvir=mvp-c]"); if (at) at.hidden = !M.length; c.innerHTML = M.length <= 5 ? `<h2>Membros registrados no site</h2><ul class="mvp-g">${L.map(li).join("")}</ul>` : `<button class="mvp-mb" data-movtodos aria-expanded="${tudo}"><h2>Membros registrados no site</h2><span>${M.length}</span>${ic("chev")}</button><ul class="mvp-g">${L.map(li).join("")}</ul><button class="mvp-vt" data-movtodos>${tudo ? "Mostrar só os 5 primeiros" : `Ver a lista completa (${M.length})`}</button>`;
}
/* etiqueta do Movimento no perfil ("Membro oficial" ou o cargo): quem dá é o banco, para quem preencheu o formulário (a pessoa não edita) */
const mvN = {}, movTagIn = x => `<img src="movimento/h1.webp" alt="" width="20" height="20">${esc(x && x.cargo || "Membro oficial")} <small>${movN4(x ? x.n : 0)}</small>`;
function movTag(id) {
  if (!id) return ""; if (mvN[id] === undefined) movTagLoad(id); const x = mvN[id];
  return `<span class="mov-tag${x && x.cargo ? " cg" : ""}" data-movt="${esc(id)}" ${x ? "" : "hidden"} title="Movimento Enzola">${movTagIn(x)}</span>`;
}
async function movTagLoad(id) {
  if (!sb) return; mvN[id] = 0; const r = await sb.rpc("mov_membros", { ids: [id] }).then(x => x, () => ({ error: 1 })); if (r.error) { delete mvN[id]; return }
  const x = (r.data || [])[0]; if (!x) return; mvN[id] = x; document.querySelectorAll(`[data-movt="${id}"]`).forEach(e => { e.hidden = false; e.classList.toggle("cg", !!x.cargo); e.innerHTML = movTagIn(x) });
}
/* o certificado feito neste aparelho (junte-se.html) vira a etiqueta da conta que está aberta */
async function movVincula() {
  let c = null; try { c = JSON.parse(localStorage.getItem("movimento-cert") || "null") } catch (e) { } if (!user || ehConv()) return; if (!c || !c.id || c.lig) return movConvite();
  const r = await sb.rpc("mov_vincula", { p_id: c.id }).then(x => x, () => ({ error: 1 })); if (r.error) return; try { localStorage.setItem("movimento-cert", JSON.stringify({ ...c, lig: 1 })) } catch (e) { }
  if (r.data) { delete mvN[user.id]; toast("Você ganhou a etiqueta de Membro Oficial do Movimento Enzola!"); if (tab === "perfil") renderProfile() }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && user && loaded) { let c = null; try { c = JSON.parse(localStorage.getItem("movimento-cert") || "null") } catch (e) { } if (c && c.id && !c.lig) movVincula() } });
/* formulário feito em outro navegador (Instagram, WhatsApp) dizendo o usuário: a conta confirma aqui */
let movCv = "";
async function movConvite() {
  if (movCv === user.id) return; movCv = user.id; const r = await sb.rpc("mov_convite").then(x => x, () => ({})), x = r && r.data; if (!x || !x.id) return;
  modal2(`<h2>Este registro é seu?</h2><p class="sub">Alguém fez o formulário do Movimento Enzola com o seu usuário: ${movN4(x.n)}, em nome de <b>${esc(x.nome)}</b>. Se foi você, a etiqueta de membro entra no seu perfil.</p><div class="acts"><button class="btn ghost" data-movc="nao" data-id="${x.id}">Não fui eu</button><button class="btn" data-movc="sim" data-id="${x.id}">Sim, sou eu</button></div>`);
}
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("[data-movc]"); if (!b) return; b.disabled = true; const sim = b.dataset.movc === "sim", r = await sb.rpc(sim ? "mov_vincula" : "mov_recusa", { p_id: b.dataset.id }).then(x => x, () => ({ error: 1 }));
  if (r.error) { b.disabled = false; return toast("Não consegui salvar agora. Tente de novo.") } closeModal2(); if (!sim) return toast("Certo, o registro não foi ligado à sua conta.");
  delete mvN[user.id]; toast("Pronto! A etiqueta do Movimento está no seu perfil."); if (tab === "perfil") renderProfile();
});
/* atalho para a Moderação do Movimento (moderacao.js), só para o administrador */
async function movAdm() { await hmAdmInit(); const el = $("#mov-adm"); if (el && hmAdm) el.innerHTML = `<a class="mvp-bt l" href="#moderacao/movimento">Moderação do Movimento</a>` }

document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-mvir]"), x = b && $("#" + b.dataset.mvir); if (x) x.scrollIntoView({ behavior: typeof reduceMotion === "function" && reduceMotion() ? "auto" : "smooth", block: "start" }) });
/* ---------- eventos ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-hm]"); if (!b || !user) return;
  const a = b.dataset.hm, id = b.dataset.id;
  if (a === "promox") { e.preventDefault(); try { sessionStorage.setItem("promo-x", "1") } catch (er) { } const w = b.closest(".hm-promo-w"); if (w) w.remove(); 0 }
  else if (a === "today") { const k = b.dataset.k; if (k === "aura" && !auGet()) { hm.today = "aura"; auMeasure(); return } hm.today = hm.today === k ? null : k; renderHome() }
  else if (a === "aura") auMeasure(); else if (a === "aurapost") auPost();
  else if (a === "smusicx") { if (hm.sc) { hm.sc.music = null; hm.sc.mopen = true; mdMusicStop(); mdMusicPaint() } }
  else if (a === "newstory") hmNewStory(); else if (a === "story") hmOpenStory(b.dataset.u);
  else if (a === "srepost") hmRepost();
  else if (a === "poststory") hmPostStory(); else if (a === "close") hmCloseOvl();
  else if (a === "snext") hmStoryNext(); else if (a === "sprev") hmStoryPrev(); 
  else if (a === "slike") hmStoryLike(); else if (a === "sfwd") hmStoryForward(); else if (a === "sviews") hmStoryViewers(id);
  else if (a === "srx") { stVoa(b.dataset.r); hmStoryReply("", "x:" + b.dataset.r); if (document.activeElement) document.activeElement.blur() }
});
/* resposta ao story: enquanto escreve o tempo para; enviar vai para o chat privado */
document.addEventListener("focusin", e => { if (e.target.id === "hm-svi") { stPause("texto", true); const s = $(".hm-sv"); if (s) s.classList.add("escreve") } });
document.addEventListener("focusout", e => { if (e.target.id === "hm-svi") setTimeout(() => { if (document.activeElement && document.activeElement.id === "hm-svi") return; stPause("texto", false); const s = $(".hm-sv"); if (s) s.classList.remove("escreve") }, 120) });
document.addEventListener("submit", async e => { if (e.target.id !== "hm-svr") return; e.preventDefault(); const i = $("#hm-svi"), t = i.value.trim(); if (!t) return; i.value = ""; i.blur(); if (await hmStoryReply(t, "r") === false && i.isConnected && !i.value) i.value = t });

/* ---------- faixa "Hoje": aura, termo e missões em cartões pequenos que abrem ao tocar ---------- */
/* previsão do tempo compacta no feed (mesma cidade e dados do relógio do topo) */
function hmWxHTML() {
  if (typeof AG === "undefined" || typeof agWeather !== "function") return "";
  const w = AG.wx; if (!w && !AG.wxBusy && (!AG.wxAt || Date.now() - AG.wxAt > 5 * 60e3)) setTimeout(() => agWeather(), 0);
  const n = new Date(), p2_ = x => String(x).padStart(2, "0"), bd = typeof agBdaysOn === "function" && typeof agMD === "function" && agBdaysOn(agMD(n)).length > 0;
  let wx = `<span class="hm-wx-e">🌡️</span><b>--°</b>`;
  if (w && w.current) { const c = w.current, [e] = WMO(c.weather_code); wx = `<span class="hm-wx-e">${(c.is_day === 0 && c.weather_code <= 1) ? "🌙" : e}</span><b>${Math.round(c.temperature_2m)}°</b>` }
  return `<div class="clk hm-clk" id="hm-wx"><button class="clk-t" data-hm-cal aria-label="Abrir calendário" title="Calendário, feriados e agenda"><b id="hm-clk-h">${p2_(n.getHours())}:${p2_(n.getMinutes())}</b>${bd ? `<i class="clk-b" title="Aniversário hoje">🎂</i>` : ""}</button><button class="clk-w" data-hm-wx aria-label="Previsão do tempo" title="Previsão do tempo">${wx}</button></div>`;
}
document.addEventListener("click", e => { if (e.target.closest("[data-hm-wx]") && typeof agOpenWeather === "function") agOpenWeather(); else if (e.target.closest("[data-hm-cal]") && typeof agOpenCal === "function") agOpenCal() });
function hmToday() {
  const a = auGet(), t = a ? auTier(a.v) : null;
  let tm = { v: "Jogar", done: false, n: "" };
  try { if (typeof tmLoad === "function") { const T = tmLoad(), W_ = T.m.word, G = T.m.game; tm.n = "#" + tmNum(); tm.done = W_.done && G.done; tm.v = tm.done ? "✔ Feito" : (W_.rows.length || G.rows.length) ? "Continuar" : "Jogar" } } catch (e) { }
  let ms = null; try { if (typeof misToday === "function") { const L = misToday(), S = misState(); ms = { d: L.filter(k => S.got.includes(k)).length } } } catch (e) { }
  const open = hm.today;
  const tile = (k, attrs, e, lbl, val, done, extra = "") => `<button class="hm-td${open === k ? " on" : ""}${done ? " done" : ""}" ${attrs} aria-expanded="${open === k}"${extra}><span class="hm-td-e" aria-hidden="true">${e}</span><span class="hm-td-t"><small>${lbl}</small><b>${val}</b></span></button>`;
  const body = open === "aura" ? hmAura() : open === "mis" && typeof misHTML === "function" ? misHTML() : "";
  return `<div class="hm-today"><div class="hm-td-h"><span>☀️ Hoje</span>${hmWxHTML()}</div><div class="hm-td-row">
    ${tile("aura", `data-hm="today" data-k="aura"`, t ? t.emoji : "🔮", "Aura", t ? `${a.v}% · ${esc(t.name)}` : "Medir", !!t, t ? ` style="--c1:${t.c1};--c2:${t.c2}"` : "")}
    ${tile("termo", `data-tm="open"`, tm.done ? "🏆" : "🟩", "Termo " + tm.n, tm.v, tm.done)}
    ${ms ? tile("mis", `data-hm="today" data-k="mis"`, "🎯", "Missões", `${ms.d}/3${ms.d === 3 ? " 🏆" : ""}`, ms.d === 3) : ""}
  </div>${body ? `<div class="hm-td-body">${body}</div>` : ""}</div>`;
}
