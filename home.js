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
  hmAdm = false; hmAdmU = user && user.id;
  return hmAdmP = (typeof FN === "function" && FN() && user ? api("admin_me").then(r => { hmAdm = !!(r && r.admin) }).catch(() => { }) : Promise.resolve());
}

/* =====================================================================
   Jogos Enzola — tela inicial: feed, curtidas, comentários, stories (24 h)
   e a página do Instagram do Movimento Enzola.
   Só quem é amigo (ou você mesmo) vê posts e stories.
   ===================================================================== */
const HM_IG = "https://www.instagram.com/movimento.enzola";
const HM_LINKS = "https://linktr.ee/movimento.enzola";
const HM_BG = ["linear-gradient(160deg,#6C93FF,#A88BFA)", "linear-gradient(160deg,#ff9a3c,#e8505b)", "linear-gradient(160deg,#13895D,#0b4f6c)", "linear-gradient(160deg,#f5c542,#e0742a)", "linear-gradient(160deg,#2B7DE9,#0B1129)", "linear-gradient(160deg,#c04fd8,#4b2a9c)"];
const hm = { loaded: false, loading: false, posts: [], likes: {}, comments: {}, stories: [], open: new Set(), img: null, imgUrl: "", tags: [], tagOpen: false, busy: false, sc: null, sv: null };
const hmSeen = () => { try { return new Set(JSON.parse(localStorage.getItem("seen:" + user.id) || "[]")) } catch (e) { return new Set() } };
const hmMarkSeen = id => { try { const s = hmSeen(); s.add(id); localStorage.setItem("seen:" + user.id, JSON.stringify([...s].slice(-300))) } catch (e) { } };
const hmWho = id => id === user.id ? { user_id: user.id, nickname: nick(), username: uname(), avatar: profile && profile.avatar } : pOf(id);

function hmReset() { hm.loaded = false; hm.posts = []; hm.likes = {}; hm.comments = {}; hm.stories = []; hm.open = new Set(); hm.img = null; hm.imgUrl = ""; hm.tags = []; hm.tagOpen = false }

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
function hmRich(t) {
  const m = hmUsers();
  return esc(t).replace(/@([\w.\-]+)/g, (all, u) => { const id = m[u.toLowerCase().replace(/[.\-]+$/, "")]; if (!id) return all; const tail = u.length - u.replace(/[.\-]+$/, "").length; return `<a class="hm-at" href="${isFriend(id) ? "#amigo/" + id : "#inicio"}">@${esc(u.slice(0, u.length - tail))}</a>${u.slice(u.length - tail)}` });
}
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

/* ---------- carregar ---------- */
async function hmLoad(force) {
  if (!sb || !user || hm.loading) return;
  if (hm.loaded && !force) return;
  hm.loading = true;
  try {
    if (!fr.loaded) await loadFriends();
    const admP = hmAdmInit();
    const [p, s] = await Promise.all([
      sb.from("posts").select("*").order("created_at", { ascending: false }).limit(40),
      stQuery(),
    ]);
    if (p.error || s.error) { hm.error = true; toast("Não foi possível carregar o feed."); hm.loading = false; hm.loaded = true; return renderHome() }
    await admP; hm.error = false; hm.posts = (p.data || []).filter(x => hmAdm || !hateCheck(x.body));
    await stSet(s.data || []);
    setTimeout(rmSweep, 4000);
    const ids = hm.posts.map(x => x.id); hm.likes = {}; hm.comments = {};
    if (ids.length) {
      const [l, c] = await Promise.all([sb.from("post_likes").select("post_id,user_id").in("post_id", ids), sb.from("post_comments").select("*").in("post_id", ids).order("created_at", { ascending: true })]);
      (l.data || []).forEach(x => (hm.likes[x.post_id] = hm.likes[x.post_id] || []).push(x.user_id));
      (c.data || []).filter(x => hmAdm || !hateCheck(x.body)).forEach(x => (hm.comments[x.post_id] = hm.comments[x.post_id] || []).push(x));
    }
    await loadProfiles([...hm.posts.flatMap(x => x.tags || []), ...hm.posts.map(x => x.user_id), ...stIds(), ...Object.values(hm.comments).flat().map(x => x.user_id)]);
    hm.loaded = true;
  } catch (e) { toast("Não foi possível carregar o feed.") }
  hm.loading = false; if (tab === "inicio") renderHome();
}

/* ---------- tela ---------- */
function hmAv(id, cls = "sm") { const p = hmWho(id); return `<span class="av ${cls}">${avatar(p.avatar)}</span>` }
function hmPostHTML(p) {
  const ment = hmMentioned(p.body), tg = (p.tags || []).filter(t => !ment.has(t));
  const w = hmWho(p.user_id), likes = hm.likes[p.id] || [], cm = hm.comments[p.id] || [], liked = likes.includes(user.id), open = hm.open.has(p.id);
  const name = isFriend(p.user_id) ? `<a class="hm-nm" href="#amigo/${p.user_id}">${esc(pName(w))}</a>` : `<span class="hm-nm">${esc(pName(w))}</span>`;
  const comments = open ? `<div class="hm-cl">${cm.map(c => `<div class="hm-c">${hmAv(c.user_id, "xs")}<div class="hm-cb"><b>${esc(pName(hmWho(c.user_id)))}</b> ${hmRich(c.body)}<span class="muted"> · ${rel(c.created_at)}</span></div>${c.user_id !== user.id ? `<button class="iconbtn sm" data-rep="comment" data-id="${c.id}" data-p="${p.id}" aria-label="Denunciar comentário" title="Denunciar">${ic("flag")}</button>` : ""}${c.user_id === user.id || p.user_id === user.id || hmAdm ? `<button class="iconbtn sm" data-hm="delc" data-id="${c.id}" data-p="${p.id}" aria-label="Apagar comentário">${ic("x")}</button>` : ""}</div>`).join("") || `<p class="muted hm-nc">Seja o primeiro a comentar.</p>`}
    <form class="hm-cf" data-hm-form="${p.id}"><input type="text" maxlength="500" placeholder="Escreva um comentário…" aria-label="Comentário" autocomplete="off"><button class="btn sm" type="submit">${ic("send")}</button></form></div>` : "";
  return `<article class="hm-post panel" data-pid="${p.id}"><header class="hm-ph">${hmAv(p.user_id, "md")}<div class="hm-pn">${name}<span class="muted">${rel(p.created_at)}</span></div>${p.user_id !== user.id ? `<button class="iconbtn" data-rep="post" data-id="${p.id}" aria-label="Denunciar publicação" title="Denunciar">${ic("flag")}</button>` : ""}${p.user_id === user.id || hmAdm ? `<button class="iconbtn" data-hm="delp" data-id="${p.id}" aria-label="Apagar publicação">${ic("trash")}</button>` : ""}</header>
    ${tg.length ? `<p class="hm-tags">${ic("users")}com ${tg.map(t => `<a href="${isFriend(t) ? "#amigo/" + t : "#inicio"}">${esc(pName(hmWho(t)))}</a>`).join(", ")}</p>` : ""}${p.body ? `<p class="hm-body">${hmRich(p.body)}</p>` : ""}${p.image ? `<img class="hm-img" src="${esc(p.image)}" alt="Foto da publicação" loading="lazy" data-hm="zoom" data-src="${esc(p.image)}">` : ""}${p.video ? `<video class="hm-vid" src="${esc(p.video)}" controls playsinline preload="metadata"></video>` : ""}${p.audio ? `<div class="hm-aud post">🎤 <audio src="${esc(p.audio)}" controls preload="none"></audio></div>` : ""}
    <div class="hm-acts"><button class="hm-act${liked ? " on" : ""}" data-hm="like" data-id="${p.id}" aria-pressed="${liked}" aria-label="Curtir">${ic("heart")}<span>${likes.length || ""}</span></button>
      <button class="hm-act" data-hm="cm" data-id="${p.id}" aria-expanded="${open}" aria-label="Comentários">${ic("message")}<span>${cm.length || ""}</span></button><button class="hm-act" data-hm="pstory" data-id="${p.id}" aria-label="Compartilhar no seu story" title="Compartilhar no seu story">${ic("share")}</button></div>${comments}</article>`;
}
/* ---------- medidor de aura diário ---------- */
const AU_TIERS = [
  { min: 0, name: "Desaura", emoji: "🌧️", c1: "#5b6b8c", c2: "#2b3350", msgs: ["O universo está em atualização. Evite decisões importantes e proteja seu Wi-Fi hoje.", "Dia de ficar quietinho: o lag da vida está alto. Amanhã a gente reinicia.", "Sua sorte foi pra loja trocar a bateria. Jogue só o que você já domina."] },
  { min: 20, name: "Aura nublada", emoji: "☁️", c1: "#7a8fb8", c2: "#39466e", msgs: ["Nem tudo vai dar certo hoje, mas dá pra tirar um ranked sem perder a paz.", "A sorte está de óculos escuros: te vê, mas finge que não. Vá com calma.", "Dia de jogar casual e guardar a ousadia pra amanhã."] },
  { min: 40, name: "Aura estável", emoji: "🌤️", c1: "#38b6a8", c2: "#1d5a7a", msgs: ["Equilibrado como um Wi-Fi de 5G: sem milagres, sem tragédias.", "Um dia normal com chance de pequenas boas surpresas. Bora jogar.", "A sorte está do seu lado, mas sentada no banco de reservas."] },
  { min: 60, name: "Aura brilhante", emoji: "✨", c1: "#ffb347", c2: "#e8505b", msgs: ["A sorte te notou hoje! Bom dia pra começar aquele jogo que está na fila.", "Sua aura está brilhando: tudo tende a dar certo, até o drop raro.", "Dia ótimo pra arriscar uma jogada ousada e ainda sair rindo."] },
  { min: 80, name: "Aura lendária", emoji: "🔥", c1: "#ff7a18", c2: "#af002d", msgs: ["Hoje é o seu dia: clutch, loot e vitória garantidos (quase).", "Os hipopótamos se curvam. Qualquer partida hoje tem cheiro de vitória.", "Sorte nível lendário! Chame a galera, hoje o servidor é seu."] },
  { min: 95, name: "Aura do Enzola", emoji: "👑", c1: "#ffd23f", c2: "#b8860b", msgs: ["AURA MÁXIMA! Compre o bilhete, aposte tudo, ligue pro Silvio: hoje você é imbatível.", "Nível Enzola: o universo inteiro torce por você. Aproveite cada minuto.", "Você é a lenda do dia. Os amigos precisam saber disso agora."] },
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
function auMeasure() {
  if (auGet()) return;
  auSet({ posted: false });
  hm.auraFresh = true; renderHome();
  const n = $("#au-n"), f = $("#au-f"), a = auGet(); if (!a || !n) return;
  requestAnimationFrame(() => { if (f) f.style.width = a.v + "%" });
  const t0 = performance.now(), dur = 1400;
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), x = $("#au-n"); if (!x) return; x.textContent = Math.round(a.v * e); if (k < 1) requestAnimationFrame(step); else hm.auraFresh = false };
  requestAnimationFrame(step);
}
function hmAura() {
  const a = auGet();
  if (!a) return `<div class="au panel au-empty"><div class="au-orb" aria-hidden="true">🔮</div><div class="au-tx"><b>Medidor de aura diário</b><span class="muted">Descubra como está a sua sorte hoje.</span></div><button class="btn sm" data-hm="aura">Medir minha aura</button></div>`;
  const t = auTier(a.v), fresh = !!hm.auraFresh;
  return `<div class="au au-sm panel" style="--c1:${t.c1};--c2:${t.c2}"><div class="au-h"><span class="au-e" aria-hidden="true">${t.emoji}</span><div><small>Sua aura de hoje</small><b>${t.name}</b></div><div class="au-v"><span id="au-n">${fresh ? 0 : a.v}</span><i>%</i></div></div>
    <div class="au-bar" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a.v}" aria-label="Nível de aura"><i id="au-f" style="width:${fresh ? 0 : a.v}%"></i></div>
    <p class="au-m">${esc(t.msgs[a.m % t.msgs.length])}</p>
    <div class="au-a"><span class="au-x">🍀 <b>${a.n}</b> · 🎨 <b>${a.col}</b></span>${a.posted ? `<span class="au-done">${ic("check")}Publicado</span>` : `<button class="btn sm" data-hm="aurapost"${hm.busy ? " disabled" : ""}>${ic("send")}Publicar</button>`}</div></div>`;
}
function auCard(a, t) {
  return new Promise(res => {
    try {
      const c = document.createElement("canvas"); c.width = c.height = 1080; const x = c.getContext("2d");
      const g = x.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, t.c1); g.addColorStop(1, t.c2); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
      x.fillStyle = "rgba(255,255,255,.07)"; for (let i = -1080; i < 1080; i += 120) { x.beginPath(); x.moveTo(i, 1080); x.lineTo(i + 60, 1080); x.lineTo(i + 60 + 1080, 0); x.lineTo(i + 1080, 0); x.fill() }
      x.textAlign = "center"; x.fillStyle = "#fff"; const F = "Inter, Poppins, system-ui, sans-serif";
      x.font = `700 44px ${F}`; x.globalAlpha = .9; x.fillText("MEDIDOR DE AURA · " + spDay(0).split("-").reverse().join("/"), 540, 130); x.globalAlpha = 1;
      x.font = "180px serif"; x.fillText(t.emoji, 540, 340);
      x.font = `800 300px ${F}`; x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 30; x.fillText(a.v + "%", 540, 640); x.shadowBlur = 0;
      x.fillStyle = "rgba(0,0,0,.25)"; x.beginPath(); x.roundRect(140, 700, 800, 36, 18); x.fill();
      x.fillStyle = "#fff"; x.beginPath(); x.roundRect(140, 700, Math.max(36, 800 * a.v / 100), 36, 18); x.fill();
      x.font = `800 70px ${F}`; x.fillText(t.name, 540, 830);
      x.font = `500 38px ${F}`; const words = t.msgs[a.m % t.msgs.length].split(" "); let line = "", y = 900;
      for (const w of words) { const test = line + w + " "; if (x.measureText(test).width > 860 && line) { x.fillText(line.trim(), 540, y); line = w + " "; y += 50 } else line = test }
      x.fillText(line.trim(), 540, y);
      x.font = `700 34px ${F}`; x.globalAlpha = .85; x.fillText("jogos-enzola.vercel.app", 540, 1040);
      c.toBlob(b => res(b), "image/jpeg", .88);
    } catch (e) { res(null) }
  });
}
async function auPost() {
  const a = auGet(); if (!a || a.posted || hm.busy) return;
  hm.busy = true; renderHome(); const t = auTier(a.v);
  try {
    const blob = await auCard(a, t), image = blob ? await hmUpload(blob).catch(() => null) : null;
    const body = `${t.emoji} Minha aura de hoje: ${a.v}% — ${t.name}\n${t.msgs[a.m % t.msgs.length]}\n🍀 Número da sorte: ${a.n} · 🎨 Cor do dia: ${a.col}`;
    const { data, error } = await sb.from("posts").insert({ body, image, tags: [] }).select().single();
    if (error) throw error;
    hm.posts.unshift(data); a.posted = true; auSet(a); toast("Aura publicada para seus amigos!");
  } catch (e) { toast("Não foi possível publicar agora.") }
  hm.busy = false; renderHome();
}
function renderHome() {
  const el = $("#inicio"); if (!el || !user) return;
  if (!hm.loaded) { el.innerHTML = hmPromo() + hmIntro() + hippoLoad("Carregando o feed…"); hmLoad(); return }
  if (ehConv()) { el.innerHTML = hmPromo() + cvHome() + hmIntro(); return }
  const kc = document.activeElement && document.activeElement.closest && document.activeElement.closest("[data-hm-form]");
  if (kc && kc.querySelector("input").value) return;      // não apaga o comentário que a pessoa está digitando
  const t0 = $("#hm-text"), txt0 = t0 && !hm.limpa ? t0.value : ""; hm.limpa = false;   // o que a pessoa já escreveu não se perde quando o feed atualiza
  const cOpen = hm.composeOpen || !!hm.imgUrl || !!hm.media || hm.tags.length > 0 || hm.tagOpen;
  el.innerHTML = `${hmPromo()}${typeof repBanner === "function" ? repBanner() : ""}${hmIntro()}${hmStoryBar()}${rcLembra() || (typeof pushPromo === "function" ? pushPromo() : "")}${hmToday()}
    <div class="hm-compose panel${cOpen ? "" : " compact"}"><div class="hm-cr">${hmAv(user.id, "md")}<textarea id="hm-text" rows="${cOpen ? 2 : 1}" maxlength="2000" placeholder="${cOpen ? `O que você está jogando ou pensando, ${esc(nick())}?` : "Publicar algo…"}" data-ph="O que você está jogando ou pensando, ${esc(nick())}?" aria-label="Nova publicação"></textarea></div>
      ${hm.imgUrl ? `<div class="hm-prev"><img src="${hm.imgUrl}" alt="Prévia"><button class="iconbtn" data-hm="rmimg" aria-label="Remover foto">${ic("x")}</button></div>` : ""}
      ${hm.media ? `<div class="hm-prev ${hm.media.kind}">${hm.media.kind === "video" ? `<video src="${hm.media.url}" controls playsinline preload="metadata"></video>` : `<div class="hm-aud">🎤 <audio src="${hm.media.url}" controls preload="metadata"></audio></div>`}<button class="iconbtn" data-hm="rmmedia" aria-label="Remover">${ic("x")}</button></div>` : ""}
      ${hm.tags.length ? `<div class="hm-chips">${hm.tags.map(t => `<button class="hm-chip" data-hm="tag" data-id="${t}" aria-label="Remover marcação">${esc(pName(hmWho(t)))} ${ic("x")}</button>`).join("")}</div>` : ""}
      ${hm.tagOpen ? `<div class="hm-pick" role="group" aria-label="Marcar amigos">${frAccepted().length ? frAccepted().map(f => { const id = other(f), on = hm.tags.includes(id); return `<button class="hm-pk${on ? " on" : ""}" data-hm="tag" data-id="${id}" aria-pressed="${on}">${hmAv(id, "xs")}<span>${esc(pName(pOf(id)))}</span>${on ? ic("check") : ""}</button>` }).join("") : `<span class="muted">Adicione amigos para poder marcá-los.</span>`}</div>` : ""}
      <div class="hm-cb2"><div class="hm-l"><label class="btn ghost sm hm-file">${ic("image")}Foto<input type="file" id="hm-file" accept="image/*" hidden></label><label class="btn ghost sm hm-file">🎬 Vídeo<input type="file" id="hm-vfile" accept="video/*" hidden></label><button class="btn ghost sm" data-hm="cam">📷 Câmera</button><button class="btn ghost sm" data-hm="mic">🎤 Áudio</button><button class="btn ghost sm" data-hm="tagtoggle" aria-expanded="${hm.tagOpen}">${ic("userplus")}Marcar</button></div><button class="btn sm" data-hm="post"${hm.busy ? " disabled" : ""}>${ic("send")}Publicar</button></div></div>
    <div class="hm-feed">${hm.posts.length ? hm.posts.map(hmPostHTML).join("") : `<div class="panel empty"><b>Nada por aqui ainda</b>Publique algo ou adicione amigos para ver as novidades deles.<br><a class="btn sm" href="#amigos">Encontrar amigos</a></div>`}</div>`;
  if (txt0) $("#hm-text").value = txt0;
  if (hm.focus) hmFocusRun();
}
// vem de uma notificação de curtida/comentário: rola até o post, abre os comentários e destaca
function hmFocusRun() {
  const id = hm.focus; if (!id || !hm.loaded) return; hm.focus = null;
  if (!hm.posts.some(p => p.id === id)) { toast("Esse post não está mais no feed."); return }
  if (!hm.open.has(id)) { hm.open.add(id); renderHome() }
  requestAnimationFrame(() => { const el = document.querySelector(`.hm-post[data-pid="${id}"]`); if (!el) return; el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("hm-hl"); setTimeout(() => el.classList.remove("hm-hl"), 2600) });
}
/* trailer do site: card no Início, botão na tela de login e player em tela cheia */
function hmIntro() { const age = user && user.created_at ? Date.now() - new Date(user.created_at).getTime() : 1e12; if (age > 14 * 864e5) return ""; return `<div class="hm-intro"><button class="hm-intro-b" data-trailer><i>▶</i> Veja como usar o site <small>· 40 s</small></button></div>` }
function hmTrailer() {
  return `<button class="hm-trl" data-trailer><span class="hm-trl-th"><img src="videos/trailer.jpg?v=3" alt="" loading="lazy"><i>▶</i></span><span class="hm-trl-t"><b>🎬 Trailer do Jogos Enzola</b><small>Veja tudo o que dá para fazer no site em 40 segundos</small></span></button>`;
}
function trailerOpen() {
  if ($("#trl-ov")) return;
  const o = document.createElement("div"); o.id = "trl-ov"; o.className = "trl-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Trailer do Jogos Enzola");
  o.innerHTML = `<div class="trl-box"><video src="${window.MEDIA_HOST || ""}videos/trailer.mp4?v=3" poster="videos/trailer.jpg?v=3" controls autoplay playsinline></video><button class="trl-x" data-trl-x aria-label="Fechar">✕</button></div>`;
  document.body.appendChild(o);
  const v = o.querySelector("video"); v.play().catch(() => { });
  const close = () => { v.pause(); o.remove(); document.removeEventListener("keydown", esc_) };
  const esc_ = e => { if (e.key === "Escape") close() };
  document.addEventListener("keydown", esc_);
  o.addEventListener("click", e => { if (e.target === o || e.target.closest("[data-trl-x]")) close() });
}
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-trailer]")) { e.preventDefault(); trailerOpen() } });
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
function hmPromo() {
  try { if (sessionStorage.getItem("promo-x")) return "" } catch (e) { }
  return `<div class="hm-promo-w sm"><button class="hm-promo-x" data-hm="promox" aria-label="Fechar o aviso do Movimento Enzola" title="Fechar">${ic("x")}</button><a class="hm-promo lt" href="${HM_LINKS}" target="_blank" rel="noopener"><span class="hm-pl"><img src="movimento/h1.webp" alt="" width="52" height="52"></span><span class="hm-pt"><b>Movimento Enzola</b><span>Todas as nossas redes num lugar só</span><span class="hm-lt-chips"><i>🔗 linktr.ee/movimento.enzola</i></span></span><span class="hm-go hm-lt-go">Abrir ${ic("external")}</span></a></div>`;
}

/* ---------- ações ---------- */
/* abre o Início com uma foto já escolhida para publicar (usado pela previsão do tempo) */
function hmComFoto(blob) {
  if (hm.imgUrl) URL.revokeObjectURL(hm.imgUrl); hm.img = blob; hm.imgUrl = URL.createObjectURL(blob);
  if (tab === "inicio") { hmKeepText(); renderHome(); hmRestoreText() } else location.hash = "#inicio";
  setTimeout(() => { const c = $(".hm-compose"); if (c) c.scrollIntoView({ block: "center", behavior: "smooth" }) }, 500);
}
async function hmPost() {
  if (hm.busy) return; const t = ($("#hm-text") || {}).value || "";
  if (!t.trim() && !hm.img && !hm.media) { toast("Escreva algo ou escolha uma foto, vídeo ou áudio."); return }
  if (hateCheck(t)) { toast(HATE_MSG); return }
  hm.busy = true; renderHome();
  try {
    const image = hm.img ? await hmUpload(hm.img) : null, med = hm.media ? await hmUpload(hm.media.blob) : null;
    const row = { body: t.trim(), image, tags: [...new Set([...hm.tags, ...hmMentioned(t)])] };
    if (med) row[hm.media.kind] = med;
    const { data, error } = await sb.from("posts").insert(row).select().single();
    if (error) { if (med) hmRemoveFile(med); throw error }
    hm.posts.unshift(data); hm.img = null; hm.imgUrl = ""; if (hm.media) { URL.revokeObjectURL(hm.media.url); hm.media = null } hm.tags = []; hm.tagOpen = false; hm.composeOpen = false; hm.limpa = true; toast("Publicado!");
  } catch (e) { toast(isHateErr(e) ? HATE_MSG : e && e.message === HM_COTA ? HM_COTA : /payload|too large|size/i.test((e && e.message) || "") ? "Arquivo grande demais (máximo 8 MB)." : "Não foi possível publicar agora.") }
  hm.busy = false; renderHome();
}
async function hmLike(id) {
  const l = hm.likes[id] = hm.likes[id] || [], had = l.includes(user.id);
  if (had) l.splice(l.indexOf(user.id), 1); else l.push(user.id); renderHome();
  const r = had ? await sb.from("post_likes").delete().eq("post_id", id).eq("user_id", user.id) : await sb.from("post_likes").insert({ post_id: id });
  if (r.error) { if (had) l.push(user.id); else l.splice(l.indexOf(user.id), 1); renderHome(); toast("Não foi possível curtir agora.") }
}
async function hmComment(id, input) {
  const body = input.value.trim(); if (!body || input.disabled) return;   // travado = já está enviando
  if (hateCheck(body)) { toast(HATE_MSG); return }
  input.disabled = true; const go = input.form && input.form.querySelector("button"); if (go) go.disabled = true;
  const { data, error } = await sb.from("post_comments").insert({ post_id: id, body }).select().single();
  if (error) { input.disabled = false; if (go) go.disabled = false; toast(isHateErr(error) ? HATE_MSG : "Não foi possível comentar agora."); return }
  (hm.comments[id] = hm.comments[id] || []).push(data); input.value = ""; renderHome();
}
async function hmDelComment(id, pid) {
  const { error } = await sb.from("post_comments").delete().eq("id", id); if (error) { toast("Não foi possível apagar."); return }
  hm.comments[pid] = (hm.comments[pid] || []).filter(c => c.id !== id); renderHome();
}
async function hmDelPost(id) {
  const p = hm.posts.find(x => x.id === id); if (!p || !confirm(p.user_id === user.id ? "Apagar esta publicação?" : "Apagar a publicação de outra pessoa (como administrador)?")) return;
  const { error } = await sb.from("posts").delete().eq("id", id); if (error) { toast("Não foi possível apagar."); return }
  [p.image, p.video, p.audio].forEach(u => { if (u) hmRemoveFile(u) }); hm.posts = hm.posts.filter(x => x.id !== id); renderHome();
}

/* ---------- janela por cima de tudo (ver foto, stories) ---------- */
function hmOvl() { let b = $("#hm-ovl"); if (!b) { b = document.createElement("div"); b.id = "hm-ovl"; b.className = "hm-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); document.body.append(b); document.documentElement.classList.add("lg-open") } return b }
function hmCloseOvl() {
  if (typeof mdMusicStop === "function") mdMusicStop(); const v = hm.sv; if (v) stSolta(v); hm.sv = null;
  if (hm.ed) { const e = hm.ed; if (e.txt) e.txt = null; if (!e.busy && !e.items.every(stVazio)) { hm.rasc = e; toast("Rascunho do story guardado.") } hm.ed = null }   // botão Voltar do celular: nada se perde
  const b = $("#hm-ovl"); if (b) b.remove(); document.documentElement.classList.remove("lg-open"); if (tab === "inicio" && hm.loaded) stBarPaint(); if (v && v.bgm && typeof musicPlay === "function" && !bgm.userPaused) musicPlay();
}

/* ---------- Instagram do Movimento Enzola ---------- */
const HM_TILES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
function renderMovimento() {
  const el = $("#movimento"); if (!el) return;
  el.innerHTML = `<div class="ig"><div class="ig-top"><a class="iconbtn light" href="#inicio" aria-label="Voltar">${ic("back")}</a><b>movimento.enzola</b><a class="iconbtn light" href="${HM_IG}" target="_blank" rel="noopener" aria-label="Abrir no Instagram">${ic("external")}</a></div>
    <div class="ig-head"><img class="ig-pic" src="movimento/h1.webp" alt="Logo do Movimento Enzola" width="86" height="86"><div class="ig-info"><b>Movimento Enzola</b><span>Valorização dos hipopótamos desde 13 de setembro de 2023.<br>“This is Enzola, Gênio Contemporâneo”</span></div></div>
    <div class="ig-btns"><a class="btn ig-go lt" href="${HM_LINKS}" target="_blank" rel="noopener">🔗 Todas as nossas redes</a><a class="btn ghost" href="${HM_IG}" target="_blank" rel="noopener">${ic("insta")}Instagram</a></div>
    <div class="ig-hl"><a href="${HM_LINKS}" target="_blank" rel="noopener"><span><img src="movimento/h1.webp" alt=""></span>Redes Sociais</a><a href="${HM_IG}" target="_blank" rel="noopener"><span><img src="movimento/h2.webp" alt=""></span>Enzola</a></div>
    <div class="ig-tabs"><span class="on" role="img" aria-label="Publicações">${ic("grid")}</span><a href="${HM_IG}/reels/" target="_blank" rel="noopener" aria-label="Reels">${ic("play")}</a><a href="${HM_IG}/tagged/" target="_blank" rel="noopener" aria-label="Marcações">${ic("user")}</a></div>
    <div class="ig-grid">${HM_TILES.map(n => `<button class="ig-t" data-hm="igzoom" data-n="${n}" aria-label="Publicação ${n}"><img src="movimento/p${n}.webp" alt=""></button>`).join("")}</div>
    <p class="ig-foot muted">Mostrando algumas publicações. Para ver tudo e as novidades, abra o perfil no Instagram.</p></div>`;
}
function hmIgZoom(n) {
  hmOvl().innerHTML = `<div class="hm-zoom"><button class="iconbtn hm-x" data-hm="close" aria-label="Fechar">${ic("x")}</button><img src="movimento/p${n}.webp" alt="Publicação do Movimento Enzola"><a class="btn" href="${HM_IG}" target="_blank" rel="noopener">${ic("insta")}Ver no Instagram</a></div>`;
}

let hmTxt = "";
function hmKeepText() { hmTxt = ($("#hm-text") || {}).value || "" }
function hmRestoreText() { const t = $("#hm-text"); if (t && hmTxt) t.value = hmTxt }
/* ---------- eventos ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-hm]"); if (!b || !user) return;
  const a = b.dataset.hm, id = b.dataset.id;
  if (a === "tagtoggle") { hmKeepText(); hm.tagOpen = !hm.tagOpen; renderHome(); hmRestoreText() }
  else if (a === "tag") { hmKeepText(); hm.tags = hm.tags.includes(id) ? hm.tags.filter(x => x !== id) : hm.tags.length < 10 ? [...hm.tags, id] : hm.tags; renderHome(); hmRestoreText() }
  else if (a === "like") hmLike(id); else if (a === "cm") { hm.open.has(id) ? hm.open.delete(id) : hm.open.add(id); renderHome() }
  else if (a === "promox") { e.preventDefault(); try { sessionStorage.setItem("promo-x", "1") } catch (er) { } const w = b.closest(".hm-promo-w"); if (w) w.remove(); 0 }
  else if (a === "today") { const k = b.dataset.k; if (k === "aura" && !auGet()) { hm.today = "aura"; auMeasure(); return } hm.today = hm.today === k ? null : k; renderHome() }
  else if (a === "aura") auMeasure(); else if (a === "aurapost") auPost();
  else if (a === "post") hmPost(); else if (a === "delp") hmDelPost(id); else if (a === "delc") hmDelComment(id, b.dataset.p);
  else if (a === "rmimg") { hm.img = null; hm.imgUrl = ""; renderHome() }
  else if (a === "rmmedia") { hmKeepText(); if (hm.media) URL.revokeObjectURL(hm.media.url); hm.media = null; renderHome(); hmRestoreText() }
  else if (a === "cam") mdCamera({ max: 30 }).then(r => { if (!r) return; hmKeepText(); if (r.kind === "image") { hm.img = r.blob; hm.imgUrl = URL.createObjectURL(r.blob) } else { if (hm.media) URL.revokeObjectURL(hm.media.url); hm.media = { kind: "video", blob: r.blob, url: URL.createObjectURL(r.blob) } } renderHome(); hmRestoreText() })
  else if (a === "mic") mdMic().then(r => { if (!r) return; hmKeepText(); if (hm.media) URL.revokeObjectURL(hm.media.url); hm.media = { kind: "audio", blob: r.blob, url: URL.createObjectURL(r.blob) }; renderHome(); hmRestoreText() })
  else if (a === "smusicx") { if (hm.sc) { hm.sc.music = null; hm.sc.mopen = true; mdMusicStop(); mdMusicPaint() } }
  else if (a === "newstory") hmNewStory(); else if (a === "story") hmOpenStory(b.dataset.u);
  else if (a === "srepost") hmRepost();
  else if (a === "poststory") hmPostStory(); else if (a === "close") hmCloseOvl();
  else if (a === "snext") hmStoryNext(); else if (a === "sprev") hmStoryPrev(); 
  else if (a === "slike") hmStoryLike(); else if (a === "sfwd") hmStoryForward(); else if (a === "sviews") hmStoryViewers(id);
  else if (a === "srx") { stVoa(b.dataset.r); hmStoryReply("", "x:" + b.dataset.r); if (document.activeElement) document.activeElement.blur() }
  else if (a === "pstory") stNovo([], { post: id });
  else if (a === "zoom") { hmOvl().innerHTML = `<div class="hm-zoom"><button class="iconbtn hm-x" data-hm="close" aria-label="Fechar">${ic("x")}</button><img src="${esc(b.dataset.src)}" alt="Foto"></div>` }
  else if (a === "igzoom") hmIgZoom(b.dataset.n);
});
document.addEventListener("submit", e => { const f = e.target.closest("[data-hm-form]"); if (!f) return; e.preventDefault(); hmComment(f.dataset.hmForm, f.querySelector("input")) });
document.addEventListener("change", async e => {
  if (e.target.id === "hm-vfile") {
    const f0 = e.target.files[0]; e.target.value = ""; if (!f0) return;
    const f = await mdPrepVideo(f0, 30); if (!f) return;
    hmKeepText(); if (hm.media) URL.revokeObjectURL(hm.media.url); hm.media = { kind: "video", blob: f, url: URL.createObjectURL(f) }; renderHome(); hmRestoreText();
    return;
  }
  if (e.target.id === "hm-file") {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { toast("Escolha uma imagem."); return }
    try {
      const blob = await hmResize(f), url = URL.createObjectURL(blob);
      hm.img = blob; hm.imgUrl = url; const t = ($("#hm-text") || {}).value; renderHome(); if (t) $("#hm-text").value = t;
    } catch (er) { toast("Não foi possível usar essa imagem.") }
  }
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
/* caixa de publicar: abre os botões quando a pessoa toca para escrever */
document.addEventListener("focusin", e => { if (e.target.id === "hm-text") { hm.composeOpen = true; const c = e.target.closest(".hm-compose"); if (c && c.classList.contains("compact")) { c.classList.remove("compact"); e.target.rows = 2; e.target.placeholder = e.target.dataset.ph || e.target.placeholder } } });
document.addEventListener("focusout", e => {
  if (e.target.id !== "hm-text") return;
  setTimeout(() => { const c = document.querySelector(".hm-compose"), t = $("#hm-text"); if (!c || !t || c.contains(document.activeElement) || t.value.trim() || hm.imgUrl || hm.media || hm.tags.length || hm.tagOpen) return; hm.composeOpen = false; c.classList.add("compact"); t.rows = 1; t.placeholder = "Publicar algo…" }, 250);
});
