/* Jogos Enzola — núcleo: dados, perfil, catálogo, galeria, tier list, lista de desejos, resumo, rotas.
   Outros arquivos: jogo.js (busca e página do jogo, preços), social.js (amigos, mensagens, notificações),
   extras.js (configurações, senha, PDF, instalar app, recorte de imagem). */
const CFG = window.APP_CONFIG || {};
const VERSION = "3.4";
const STATUS = ["Finalizado", "Jogando", "Não iniciado", "Não comprado"];
const EXPS = ["Obra-Prima", "Perfeito", "Ótimo", "Muito bom", "Bom", "Ok", "Meh", "Chumbos", "Outros"];
const expSel = e => !e ? "" : EXPS.includes(e) ? e : "Outros";   // experiência personalizada (texto livre) conta como "Outros"
const EXPCOL = { "Obra-Prima": "#9B59D0", "Perfeito": "#2E8B6A", "Ótimo": "#4C9F7A", "Muito bom": "#6FA8DC", "Bom": "#4B6B9E", "Ok": "#C9A227", "Meh": "#D98A3D", "Chumbos": "#B14A47", "Outros": "#8A8F98" };
const tierNm = (t, names) => { const n = ((names || (profile && profile.settings && profile.settings.tierNames)) || {})[t]; return (typeof n === "string" && n.trim()) ? n.trim().slice(0, 14) : t };
const labCls = n => n.length > 8 ? " xl" : n.length > 5 ? " md" : n.length > 3 ? " lg" : "";
const TIERS = [["S", "#F28B82"], ["A", "#F6B26B"], ["B", "#F5DC78"], ["C", "#A8D5A2"], ["D", "#9CC0F5"]];
const PLATS = ["PC", "PlayStation", "Xbox", "Switch", "Outro"];
const PLATCOL = { "PC": "#6C93FF", "PlayStation": "#4F8BE8", "Xbox": "#4ADE9B", "Switch": "#FF7A7A", "Outro": "#A88BFA" };
const TABS = ["inicio", "moderacao", "movimento", "perfil", "catalogo", "galeria", "tier", "desejos", "amigos", "salas", "idiomas", "config", "esportes", "filmes", "pacote"];
// aba "Jogos": Catálogo, Galeria, Tier List, Lista de desejos, Resumo e Montador de PC ficam juntos, com submenu
const CAT_SUBS = ["catalogo", "galeria", "tier", "desejos", "esportes", "filmes"];
// endereços amigáveis (#jogos, #minigames, #grupos) — os ids internos continuam os mesmos para não quebrar links antigos
const TAB_ALIAS = { ferramentas: () => "pacote", jogos: () => (lsGet("jogos-sub") === "resumo" ? "" : lsGet("jogos-sub")) || "catalogo", minigames: () => "idiomas", grupos: () => "salas", galeria: () => "galeria", tierlist: () => "tier", resumo: () => "catalogo" };
const NEW_COLS = ["hours", "metacritic", "playtime", "rawg_id", "steam_id", "target_price", "price", "price_checked_at"];
const PRICE_TTL = 12 * 3600 * 1000;
const PRESETS = [
  { k: "p1", icon: "gamepad", bg: "linear-gradient(135deg,#2F5FA8,#14213D)" },
  { k: "p2", icon: "trophy", bg: "linear-gradient(135deg,#C9A227,#7A5B0F)" },
  { k: "p3", icon: "star", bg: "linear-gradient(135deg,#6FA8DC,#2F5FA8)" },
  { k: "p4", icon: "heart", bg: "linear-gradient(135deg,#B14A47,#5A1F1D)" },
  { k: "p5", icon: "play", bg: "linear-gradient(135deg,#4C9F7A,#1D4E3C)" },
  { k: "p6", icon: "layers", bg: "linear-gradient(135deg,#8E6FD0,#3D2A73)" },
  { k: "p7", icon: "chart", bg: "linear-gradient(135deg,#D98A3D,#7A3F0F)" },
  { k: "p8", icon: "bookmark", bg: "linear-gradient(135deg,#3B7F8C,#173F47)" },
];

const $ = s => document.querySelector(s);
/* data no fuso da pessoa, em AAAA-MM-DD (toISOString usa Londres: depois das 21h no Brasil já é "amanhã") */
const dayLocal = d => { const x = d ? new Date(d) : new Date(); return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}` };
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// links e imagens vindos de fora (APIs, perfis): só http(s); bloqueia "javascript:" e quebra de CSS
const hrefOk = u => esc(/^(https?:\/\/|#|mailto:)/i.test(String(u || "")) ? u : "#");
const REWARDS = { silvio: { name: "Hipopótamo apresentador", avatar: "premios/silvio-avatar.webp", banner: "premios/silvio-banner.webp" } };
const rewardOf = v => { const m = /^reward:([a-z0-9_-]+)$/.exec(String(v || "")); return m && REWARDS[m[1]] ? REWARDS[m[1]] : null };
/* moldura (#m=) e efeito (#e=) viajam junto do valor da foto e do banner: "skin:rei#m=fogo". Assim aparecem em todo lugar que mostra a pessoa */
const ENF = /(#[a-z]=[a-z]+)+$/, enfs = v => { const m = ENF.exec(v || ""); return m ? Object.fromEntries(m[0].slice(1).split("#").map(x => x.split("="))) : {} }, semEnf = v => String(v || "").replace(ENF, ""), enfDe = (v, t) => enfs(v)[t] || "";
/* põe, troca ou tira um enfeite sem mexer nos outros: na foto, m = moldura, n = nome, b = balão; no banner, e = efeito, h = tema do perfil */
const comEnf = (v, t, k) => semEnf(v) + Object.entries({ ...enfs(v), [t]: k }).filter(x => x[1]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => `#${x[0]}=${x[1]}`).join("");
const cssUrl = u0 => { const u = semEnf(u0); return cssUrl1(u) };
const cssUrl1 = u => rewardOf(u) ? rewardOf(u).banner : /^skin:[a-z0-9_-]+$/.test(String(u || "")) ? "loja/b-" + String(u).slice(5) + ".webp" : /^(https?:\/\/|data:image\/|blob:)/i.test(String(u || "")) ? String(u).replace(/['"()\\\s<>]/g, c => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")) : "";
const ic = (n, cls = "") => `<svg class="ic ${cls}"><use href="#i-${n}"/></svg>`;
const sk = s => s.replace("ã", "a").replace(/ /g, "-");
const stClass = s => "st-" + sk(s || "Não iniciado");
const rateTxt = g => g.rating == null || g.rating === "" ? "—" : Number(g.rating).toFixed(1).replace(".0", "");
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const num = v => v === "" || v == null || isNaN(Number(v)) ? null : Number(v);
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
function money(v, cur) { try { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: cur || "BRL" }).format(v) } catch (e) { return (cur || "") + " " + Number(v).toFixed(2) } }
function hue(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h }
function rel(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "agora há pouco";
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `há ${Math.floor(s / 86400)} d`;
  return new Date(iso).toLocaleDateString("pt-BR");
}

let sb = null, user = null, games = [], profile = null, loaded = false, sessionKnown = false;
let tab = "perfil", routeArg = "", fStatus = "", gStatus = "", tStatus = "played", selected = null, wlSort = "n";
let found = [], busy = false, pe = null, searchTimer = null;
const caps = { games: true, pub: true, v3: true };

function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 3800) }
// Nome de usuário: vem do cadastro (contas novas) ou, nas contas antigas, da parte antes do @ do e-mail interno.
const ehConv = () => !!(user && user.is_anonymous && !user.email);   // convidado: entrou sem senha e ainda não criou usuário (ver convidado.js)
const uname = () => { if (!user) return ""; if (profile && profile.user_id === user.id && profile.username && !/^convidado-/.test(profile.username)) return profile.username; const md = user.user_metadata || {}; if (md.username) return md.username; if (profile && profile.username) return profile.username; return (user.email || "").split("@")[0] };
const siteUrl = () => location.origin + location.pathname;
const nick = () => (profile && profile.nickname) || uname();
const myTag = () => profile && profile.tag ? "#" + profile.tag : "";
const gameById = id => games.find(g => g.id === id);
const wishlist = () => games.filter(g => g.wishlist || g.status === "Não comprado");
const shareUrl = u => location.origin + location.pathname + "#u/" + encodeURIComponent(u);
const hoursTxt = h => h == null || h === "" ? "" : `${Number(h).toLocaleString("pt-BR")} h`;
const setting = (k, d) => { const s = (profile && profile.settings) || {}; return s[k] === undefined ? d : s[k] };
const isConsole = p => p === "PlayStation" || p === "Xbox" || p === "Switch";

/* ---------- visuais reutilizáveis ---------- */
function cover(g) {
  if (g.cover_url) return `<img class="cv" alt="" referrerpolicy="no-referrer" loading="lazy" src="${esc(g.cover_url)}">`;
  const h = hue(g.name || "");
  return `<div class="cvf" style="background:linear-gradient(160deg,hsl(${h} 45% 38%),hsl(${(h + 40) % 360} 50% 20%))">${esc(g.name)}</div>`;
}
function avatar(a) { const m = enfDe(a, "m"), h = avatar1(semEnf(a)); return m ? `<span class="avm m-${m}">${h}</span>` : h }
/* enfeites que aparecem fora da foto: nome especial (na foto, n), balão de conversa (na foto, b) e tema do perfil (no banner, h) */
const nmCls = (a, c = "") => { const n = enfDe(a, "n"); return n || c ? ` class="${c}${n ? `${c ? " " : ""}nm nm-${n}` : ""}"` : "" }, balCls = a => { const b = enfDe(a, "b"); return b ? " bal-" + b : "" }, tpfHTML = b => { const h = enfDe(b, "h"); return h ? `<div class="tpf tpf-${h}" aria-hidden="true"></div>` : "" };
/* nome de alguém já com o estilo comprado: p = { nickname, username, avatar } */
const nmHTML = (p, t) => { const n = esc(t || p.nickname || p.username || "usuário"); return enfDe(p.avatar, "n") ? `<span${nmCls(p.avatar)}>${n}</span>` : n };
function avatar1(a) {
  if (/^skin:/.test(a || "") && typeof skinAvatarSrc === "function") { const s = skinAvatarSrc(String(a).slice(5)); if (s) return `<img alt="" src="${s}">` }
  if (rewardOf(a)) return `<img alt="" src="${rewardOf(a).avatar}">`;
  if (a && /^https?:/.test(a)) return `<img alt="" src="${esc(a)}">`;
  const k = a && a.startsWith("preset:") ? a.slice(7) : "p1";
  const p = PRESETS.find(x => x.k === k) || PRESETS[0];
  return `<div class="av-preset" style="background:${p.bg}">${ic(p.icon)}</div>`;
}
function bannerHTML(p, cur, extraCls = "") {
  const ef = efeitoHTML(enfDe(p.banner, "e"));
  if (semEnf(p.banner)) return `<div class="banner ${extraCls}" style="background-image:url('${cssUrl(p.banner)}')">${ef}`;
  if (cur && cur.cover_url) return `<div class="banner auto ${extraCls}"><div class="bgauto" style="background-image:url('${cssUrl(cur.cover_url)}')"></div><span class="logo wm" aria-hidden="true"></span>${ef}`;
  return `<div class="banner ${extraCls}"><span class="logo wm" aria-hidden="true"></span>${ef}`;
}
/* efeito do perfil: partículas leves sobre o banner. Cada pessoa pode desligar em Configurações > Aparência */
function efeitoHTML(k) { if (!k || lsGet("pref-efeitos") === false) return ""; const n = k === "neve" ? 16 : 11, C = { confete: ["#FF5D8F", "#FFD43B", "#4CC9F0", "#5DD39E", "#B388FF"], folhas: ["#7ED957", "#FF9F1C", "#2FBF5A"], coracoes: ["#FF6B8F", "#FF9DBE", "#FF2E63"], estrelas: ["#FFE066", "#FFF6C2"], baloes: ["#FF5D8F", "#4C8BFF", "#FFC531", "#5DD39E", "#B36BF0"], morcegos: ["#1A0B2A", "#2E1246"], notas: ["#FFD43B", "#FF7AB8", "#7FD8FF", "#B388FF"], vagalumes: ["#F4FF9A", "#D9F65A"], fogos: ["#FF5D8F", "#FFD43B", "#4CC9F0", "#5DD39E", "#FF9F43"], raios: ["#8FC7FF", "#C9B8FF"], petalas: ["#FFB3CF", "#FFFFFF", "#FF8FB8", "#FFD9B8"] }[k] || ["#fff"]; return `<span class="efx e-${k}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 100 / n + (i * 37 % 9)).toFixed(1)}%;--c:${C[i % C.length]};--s:${(.7 + (i * 53 % 60) / 100).toFixed(2)};animation-duration:${7 + i * 29 % 7}s;animation-delay:-${(i * 1.7).toFixed(1)}s;--dx:${(i * 41 % 60) - 30}px"></i>`).join("")}</span>` }
// tela de carregamento: o filhote nadando na nossa direção, com a linha d'água no queixo, ondas, ondulações e bolhas
const hippoLoad = (msg = "Carregando…", cls = "") => `<div class="hload ${cls}" role="status" aria-live="polite"><div class="hl-pool" aria-hidden="true">
  <div class="hl-sky"></div><div class="hl-far"></div>
  <div class="hl-rip"><i></i><i></i><i></i></div>
  <div class="hl-swim"><img src="hipopotamo.webp" alt="" draggable="false"></div>
  <div class="hl-front"><div class="hl-crest"></div><div class="hl-crest b"></div></div>
  <div class="hl-wake"><i></i><i></i></div>
  <i class="hl-b"></i><i class="hl-b"></i><i class="hl-b"></i><i class="hl-b"></i>
  <i class="hl-drop"></i><i class="hl-drop"></i></div><p>${esc(msg)}</p></div>`;
const skRows = n => Array.from({ length: n }, () => `<div class="row skrow"><span class="sk" style="width:18px;height:12px"></span><span class="sk" style="width:44px;aspect-ratio:2/3"></span><span><span class="sk" style="width:55%;height:14px"></span><span class="sk" style="width:35%;height:10px;margin-top:8px"></span></span><span class="sk" style="height:30px;border-radius:999px"></span><span class="sk" style="height:30px"></span><span class="sk" style="height:18px"></span><span></span></div>`).join("");
const skGrid = n => Array.from({ length: n }, () => `<div><div class="sk" style="aspect-ratio:2/3;border-radius:10px"></div><div class="sk" style="height:12px;width:70%;margin-top:12px"></div></div>`).join("");
const empty = (t, d, extra = "") => `<div class="panel empty" style="grid-column:1/-1"><b>${t}</b>${d}${extra}</div>`;

/* ---------- imagens (recorte em extras.js) ---------- */
async function uploadBlob(blob, kind) {
  const path = `${user.id}/${kind}-${Date.now()}.jpg`;
  const { error } = await sb.storage.from("media").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return sb.storage.from("media").getPublicUrl(path).data.publicUrl;
}
async function pickAndUpload(kind) {
  const file = await pickImage(); if (!file) return null;
  const blob = await openCropper(file, kind); if (!blob) return null;
  toast("Enviando imagem…");
  try { return await uploadBlob(blob, kind) } catch (e) { toast("Não foi possível enviar a imagem. Tente de novo."); return null }
}

/* ---------- dados ---------- */
async function checkSchema() {
  const [a, b, c] = await Promise.all([
    sb.from("games").select(NEW_COLS.join(",")).limit(1),
    sb.from("profiles").select("is_public").limit(1),
    sb.from("profiles").select("tag,settings").limit(1),
  ]);
  // só conta como "falta no banco" quando o banco responde que a coluna/tabela não existe; internet ruim não é isso
  const falta = r => !!(r.error && (/^(42703|42P01|PGRST20[0-9])$/.test(r.error.code || "") || /does not exist|schema cache/i.test(r.error.message || "")));
  caps.games = !falta(a); caps.pub = !falta(b); caps.v3 = !falta(c);
  $("#bell").hidden = $("#msgs").hidden = !caps.v3;
  const m = $("#mig"); if (m.dataset.off) return; m.hidden = caps.games && caps.pub && caps.v3;
  if (!m.hidden) m.innerHTML = `${ic("shield")}<span><b>Falta um passo no banco.</b> Rode o arquivo <code>migracao.sql</code> no SQL Editor do Supabase para ativar ID de usuário, mensagens, notificações, preços salvos e perfil público. Até lá, o resto funciona normalmente.</span>`;
}
function clean(patch) { if (caps.games) return patch; const p = { ...patch }; for (const k of NEW_COLS) delete p[k]; return p }

/* aviso de falha ao carregar: explica, deixa tentar de novo e tenta sozinho quando a internet volta */
let loadFail = false, loadTry = 0, loadT = null;
function loadError(on) {
  loadFail = on; clearTimeout(loadT); const m = $("#mig");
  if (!on) { loadTry = 0; if (m.dataset.off) { delete m.dataset.off; m.hidden = true; m.innerHTML = "" } return }
  m.dataset.off = "1"; m.hidden = false;
  m.innerHTML = `${ic("refresh")}<span role="alert"><b>Não consegui carregar seus dados.</b> Eles continuam salvos na sua conta. Confira a internet; vou tentando de novo sozinho.</span><button class="btn sm" type="button" data-reload-all>Tentar agora</button>`;
  loadT = setTimeout(reloadAll, Math.min(60000, 5000 * 2 ** loadTry++));
}
async function reloadAll() { if (!user || loaded) return; clearTimeout(loadT); await loadAll(); if (loaded) { if (!fr.loaded) socialStart(); if (typeof hm !== "undefined" && (hm.error || !hm.loaded)) hmLoad(true) } }
window.addEventListener("online", () => { if (loadFail) reloadAll() });

let loadingAll = false;
async function loadAll() {
  if (loadingAll) return; loadingAll = true;
  try { await loadAll2() } catch (e) { console.error(e); if (!loaded) loadError(true); render() } finally { loadingAll = false }
}
async function loadAll2() {
  const [g, p] = await Promise.all([
    sb.from("games").select("*").eq("user_id", user.id).order("n", { ascending: true }),
    sb.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
    checkSchema(),
  ]);
  if (g.error || p.error) { if (loaded) toast("Não foi possível atualizar. Confira a internet."); else { loadError(true); render() } return }
  loadError(false);
  sb.from("bans").select("user_id").eq("user_id", user.id).maybeSingle().then(async r => { if (r.data) { await sb.auth.signOut(); toast("Esta conta foi suspensa."); showAuth(true, "Esta conta foi suspensa pelo administrador.") } });
  games = g.data; profile = p.data || null; settingsBase = clone(profile && profile.settings); loaded = true; applyLocalPrefs(); render(); if (typeof voltaGuarda === "function") voltaGuarda();
  if (typeof walletLoad === "function") walletLoad(true).then(() => { if (typeof walletRefresh === "function") walletRefresh() });
  if (!profile || profile.username !== uname() || (caps.v3 && !profile.tag)) await saveProfile(!profile && ehConv() ? { nickname: String((user.user_metadata || {}).nickname || "Convidado").slice(0, 24) } : {});
  if (tab === "desejos") refreshPrices(false);
  if (typeof movVincula === "function") movVincula();
  if (typeof hmAdmInit === "function") hmAdmInit();
  if (typeof tourMaybe === "function") setTimeout(tourMaybe, 900);
}
/* o banco recusou algo por ser convidado: explica e oferece criar a conta (só se foi um toque da pessoa, não um salvamento automático) */
async function sbFetch(u, o) {
  const r = await fetch(u, o);
  if (r.status >= 400 && ehConv()) r.clone().text().then(t => {
    if (!/convidado_bloqueado/.test(t) && !(/\/storage\/v1\/object/.test(String(u && u.url || u)) && /row-level|security/i.test(t))) return;
    if (Date.now() - cvToque < 5000 && Date.now() - cv.at > 5000) cvPede("Isso é só para quem tem conta.");
  }).catch(() => { });
  return r;
}
let cvToque = 0; document.addEventListener("pointerdown", () => { cvToque = Date.now() }, true);
async function save(id, patch, quiet) {
  const g = gameById(id); if (!g) return;
  const now = new Date().toISOString();
  const finishing = patch.status === "Finalizado" && g.status !== "Finalizado";
  if (finishing && !patch.finished_at) patch.finished_at = now;
  const ratingChanged = "rating" in patch && patch.rating != null && patch.rating !== g.rating;
  const reviewChanged = "review" in patch && patch.review && patch.review !== g.review;
  if (ratingChanged || reviewChanged) patch.rated_at = now;
  Object.assign(g, patch); render();
  if (finishing && !quiet) celebrate(g.name);
  const send = clean(patch); if (!Object.keys(send).length) return;
  const { error } = await sb.from("games").update(send).eq("id", id);
  if (error) { toast("Erro ao salvar. Recarregando…"); loadAll() }
}
async function create(data) {
  const n = games.reduce((m, g) => Math.max(m, g.n || 0), 0) + 1;
  const row = { n, name: "", status: "Não iniciado", exp: "", ...data };
  if (row.status === "Finalizado" && !row.finished_at) row.finished_at = new Date().toISOString();
  if (row.rating != null || row.review) row.rated_at = new Date().toISOString();
  const { data: ins, error } = await sb.from("games").insert(clean(row)).select().single();
  if (error) { toast("Erro ao adicionar o jogo."); return null }
  games.push(ins); render(); return ins;
}
async function removeGame(id) {
  const { error } = await sb.from("games").delete().eq("id", id);
  if (error) { toast("Erro ao remover."); return }
  games = games.filter(g => g.id !== id);
  if (profile) {
    const patch = {};
    if ((profile.favorites || []).includes(id)) patch.favorites = profile.favorites.filter(x => x !== id);
    if (profile.now_playing === id) patch.now_playing = null;
    if (Object.keys(patch).length) await saveProfile(patch);
  }
  render();
}
/* ---------- configurações em mais de um aparelho ----------
   Cada salvamento busca a versão do servidor e junta as duas mudanças (mesclagem em três vias): o que ESTE aparelho
   mudou desde a última sincronização entra por cima do que o OUTRO aparelho salvou. Números somam as diferenças
   (XP, partidas), listas/objetos se juntam e, em conflito de texto, vale a mudança mais nova deste aparelho. */
let settingsBase = null;
const jsonEq = (a, b) => { if (a === b) return true; if (typeof a !== typeof b || a == null || b == null || typeof a !== "object") return false; if (Array.isArray(a) !== Array.isArray(b)) return false; const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => jsonEq(a[k], b[k])) };
const isObj = x => x && typeof x === "object" && !Array.isArray(x);
const MAXY = /best|recorde?|max|streak/i;   // recordes e ofensiva: vale o maior; o resto (XP, partidas) soma as diferenças
function merge3(base, mine, theirs, key = "", up = "") {
  if (jsonEq(mine, base)) return theirs;
  if (jsonEq(theirs, base) || jsonEq(mine, theirs)) return mine;
  if (isObj(mine) && isObj(theirs)) {
    const out = {}, b = isObj(base) ? base : {};
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) { const v = merge3(b[k], mine[k], theirs[k], k, key); if (v !== undefined) out[k] = v }
    return out;
  }
  if (typeof mine === "number" && typeof theirs === "number") {
    if (MAXY.test(key) || MAXY.test(up) || typeof base !== "number") return Math.max(mine, theirs);
    const v = theirs + (mine - base); return mine >= 0 && theirs >= 0 ? Math.max(0, v) : v;
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) { const m = mergeList(Array.isArray(base) ? base : [], mine, theirs); if (m) return m }
  return mine;
}
/* listas mudadas nos dois aparelhos: fica o que cada um acrescentou e sai o que cada um apagou.
   Só vale para listas de textos ou de itens com id; as outras (posição importa) seguem a versão deste aparelho. */
function mergeList(base, mine, theirs) {
  const key = x => typeof x === "string" ? "s:" + x : isObj(x) && (typeof x.id === "string" || typeof x.id === "number") ? "i:" + x.id : null;
  const map = a => { const m = new Map(); for (const x of a) { const k = key(x); if (k === null || m.has(k)) return null; m.set(k, x) } return m };
  const B = map(base), M = map(mine), T = map(theirs); if (!B || !M || !T) return null;
  const out = [];
  for (const [k, x] of M) { if (T.has(k)) out.push(isObj(x) ? merge3(B.get(k), x, T.get(k)) : x); else if (!B.has(k) || !jsonEq(B.get(k), x)) out.push(x) }
  for (const [k, x] of T) if (!M.has(k) && (!B.has(k) || !jsonEq(B.get(k), x))) out.push(x);
  return out;
}
const clone = x => x == null ? x : JSON.parse(JSON.stringify(x));
// as moedas, skins, fotos e baús ficam na carteira do servidor: não vão mais para as configurações
function settingsClean(st) {
  st = { ...(st || {}) };
  if (st.lingo && typeof W !== "undefined" && !W.missing) { const l = { ...st.lingo }; for (const k of ECON_KEYS) delete l[k]; st.lingo = l }
  return st;
}
let spQ = Promise.resolve(), spPending = null;
function saveProfile(patch, enf) {
  if (!enf && profile) for (const k of ["avatar", "banner"]) if (k in patch) for (const [t, v] of Object.entries(enfs(profile[k]))) if (!enfDe(patch[k], t)) patch = { ...patch, [k]: comEnf(patch[k], t, v) };   // trocou a foto ou o banner: a moldura, o efeito e os outros enfeites continuam
  const next = { ...(profile || {}), ...patch };
  profile = next;   // atualiza na hora: mudanças seguidas não se sobrescrevem
  if (spPending) return spPending;   // já tem um salvamento na fila: ele vai levar esta mudança junto
  spPending = spQ = spQ.then(() => { spPending = null; return saveProfileNow() }).catch(() => false);
  return spPending;
}
async function saveProfileNow() {
  const next = profile; if (!next || !user) return false;
  const row = { user_id: user.id, username: uname(), nickname: next.nickname ?? null, bio: next.bio ?? null, avatar: next.avatar ?? null, banner: next.banner ?? null, favorites: next.favorites || [], now_playing: next.now_playing ?? null, birthday: next.birthday ?? null, updated_at: new Date().toISOString() };
  if (caps.pub) row.is_public = !!next.is_public;
  let mine = settingsClean(next.settings);
  if (caps.v3) {
    const cur = await sb.from("profiles").select("settings").eq("user_id", user.id).maybeSingle();
    if (!cur.error && cur.data) { const theirs = settingsClean(cur.data.settings); mine = merge3(settingsBase == null ? theirs : settingsClean(settingsBase), mine, theirs) }
    if (mine.lingo) mine.lingo.rev = Math.max((mine.lingo.rev || 0), ((cur.data && cur.data.settings && cur.data.settings.lingo) || {}).rev || 0) + 1;
    row.settings = mine;
  }
  const { data, error } = await sb.from("profiles").upsert(row, { onConflict: "user_id" }).select().single();
  if (error) { toast(/skin/i.test(error.message || "") ? "Você ainda não tem essa skin." : "Não foi possível salvar o perfil."); return false }
  if (!caps.v3) data.settings = next.settings || {};
  settingsBase = clone(data.settings);
  // o que mudou enquanto salvava (feito depois de montar este envio) continua valendo por cima
  const later = profile !== next ? profile : null;
  profile = later ? { ...data, ...later, settings: merge3(next.settings, later.settings, data.settings) } : data;
  settingsAdopt(); if (typeof skinSync === "function") skinSync();
  render(); return true;
}
// depois de juntar com o outro aparelho: o progresso do Enzolingo na tela passa a ser o mesclado
function settingsAdopt() {
  const l = profile && profile.settings && profile.settings.lingo;
  if (!l || typeof lg === "undefined" || !lg) return;
  Object.assign(lg, l); if (typeof walletMirror === "function") walletMirror(lg); lsSet(lgKey(), lg);
}
// voltou para o site (outro aparelho pode ter jogado): busca as configurações e a carteira de novo
async function settingsPull() {
  if (!user || !profile || !caps.v3) return;
  const cur = await sb.from("profiles").select("settings").eq("user_id", user.id).maybeSingle();
  if (cur.error || !cur.data) return;
  const theirs = cur.data.settings || {}, mine = profile.settings || {};
  if (jsonEq(settingsClean(theirs), settingsClean(settingsBase))) return;   // nada novo do outro lado
  const merged = merge3(settingsClean(settingsBase == null ? theirs : settingsBase), settingsClean(mine), settingsClean(theirs));
  if (jsonEq(merged, settingsClean(theirs))) { profile.settings = theirs; settingsBase = clone(theirs); settingsAdopt() }
  else { profile.settings = merged; saveProfile({}) }
  if (typeof tab !== "undefined" && tab === "idiomas" && !$("#lg-lesson") && typeof renderLingo === "function" && !(typeof hubJogando === "function" && hubJogando())) renderLingo();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && user && loaded) { settingsPull(); if (typeof walletLoad === "function") walletLoad(true).then(() => { if (typeof walletRefresh === "function") walletRefresh() }) } });

/* ---------- comemoração ao zerar ---------- */
function celebrate(name) {
  toast(`🏆 Você zerou ${name}!`);
  if (!setting("confetti", true) || reduceMotion()) return;
  const box = document.createElement("div"); box.className = "confetti"; box.setAttribute("aria-hidden", "true");
  const cols = ["#6C93FF", "#A88BFA", "#F2C14E", "#4ADE9B", "#FF8A80", "#fff"];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement("i");
    s.style.cssText = `--l:${Math.random() * 100}vw;--x:${(Math.random() - .5) * 30}vw;--r:${Math.random() * 900 - 450}deg;--d:${1.4 + Math.random() * 1.4}s;--w:${6 + Math.random() * 6}px;background:${cols[i % cols.length]};animation-delay:${Math.random() * .25}s`;
    box.append(s);
  }
  document.body.append(box); setTimeout(() => box.remove(), 3200);
}

/* ---------- filtros ---------- */
function chipsHTML(cur, prefix, list = games) {
  return [["", "Todos"], ...STATUS.map(s => [s, s])].map(([v, l]) => {
    const c = v ? list.filter(g => g.status === v).length : list.length;
    return `<button class="chip" data-${prefix}="${esc(v)}" aria-pressed="${cur === v}">${esc(l)} · ${c}</button>`;
  }).join("");
}
function sorted(list, mode) {
  const a = [...list];
  if (mode === "name") a.sort((x, y) => x.name.localeCompare(y.name, "pt"));
  else if (mode === "rating") a.sort((x, y) => (y.rating ?? -1) - (x.rating ?? -1));
  else if (mode === "exp") a.sort((x, y) => { const i = v => EXPS.indexOf(v) < 0 ? 99 : EXPS.indexOf(v); return i(x.exp) - i(y.exp) });
  else if (mode === "recent") a.sort((x, y) => new Date(y.created_at || 0) - new Date(x.created_at || 0));
  else if (mode === "hours") a.sort((x, y) => (+y.hours || 0) - (+x.hours || 0));
  else if (mode === "price") a.sort((x, y) => (brl(bestOf(x)) ?? 1e9) - (brl(bestOf(y)) ?? 1e9));
  else if (mode === "cut") a.sort((x, y) => (bestOf(y)?.cut ?? -1) - (bestOf(x)?.cut ?? -1));
  else a.sort((x, y) => (x.n || 0) - (y.n || 0));
  return a;
}

/* ---------- topo do perfil: o mesmo no seu, no do amigo e no público ----------
   foto, nome, bio, botões e os números em uma linha. nums: [valor, nome, atributos do botão] */
function pfTopo(o) {
  return `<div class="phead pft">${o.foto}<div class="pid"><h1>${o.nome}</h1><div class="un">${o.un}</div>${o.extra || ""}</div>${o.acoes ? `<div class="pft-ac">${o.acoes}</div>` : ""}${o.bio || ""}
    <div class="pft-n">${o.nums.filter(Boolean).map(([v, n, at]) => `<${at ? `button ${at}` : "div"}>${v}<span${/data-frn/.test(v) ? " data-frw" : ""}>${n}</span></${at ? "button" : "div"}>`).join("")}</div></div>`;
}
const pfN = v => `<b>${v}</b>`, pfNota = v => String(v).replace(".", ",");
/* ---------- perfil ---------- */
function statsOf(list) {
  const fin = list.filter(g => g.status === "Finalizado").length;
  const rated = list.filter(g => g.rating != null && g.rating !== "");
  const avg = rated.length ? (rated.reduce((a, g) => a + Number(g.rating), 0) / rated.length).toFixed(1) : "—";
  const hrs = list.reduce((a, g) => a + (+g.hours || 0), 0);
  return { fin, avg, hrs };
}
function renderProfile() {
  const el = $("#perfil");
  if (!loaded) {
    el.innerHTML = hippoLoad("Carregando seu perfil…", "big");
    return;
  }
  if (!ehConv() && hm.lab[user.id] === undefined) labLoad([user.id]).then(() => { if (tab === "perfil" && hm.lab[user.id]) renderProfile() });
  const p = profile || {};
  const favs = (p.favorites || []).filter(id => gameById(id)).slice(0, 5).map(gameById);
  const cur = gameById(p.now_playing) || games.find(g => g.status === "Jogando");
  const { fin, avg, hrs } = statsOf(games);
  const revs = games.filter(g => g.review && g.review.trim()).sort((a, b) => new Date(b.rated_at || 0) - new Date(a.rated_at || 0)).slice(0, 4);
  const wl = wishlist();
  const slots = [];
  for (let i = 0; i < 5; i++) {
    const g = favs[i];
    slots.push(g ? `<button class="fav" data-open="${g.id}"><div class="poster"><span class="rank">${i + 1}</span>${cover(g)}</div><div class="n">${esc(g.name)}</div><div class="r">${g.exp ? esc(g.exp) : "Sem experiência"}${g.rating != null ? " · " + rateTxt(g) : ""}</div></button>`
      : `<button class="fav slot" data-act="edit-profile" data-pe-ir="jogos" aria-label="Escolher um favorito"><div class="poster">${ic("plus")}</div></button>`);
  }
  const ptab = window.profTab || "acervo";
  const favSlots = favs.map((g, i) => slots[i]).concat(favs.length < 5 ? [`<button class="fav slot" data-act="edit-profile" data-pe-ir="jogos" aria-label="Escolher um favorito"><div class="poster">${ic("plus")}</div></button>`] : []);
  let body;
  if (ptab === "jogos") body = `
      <div class="blk"><div class="blk-h"><h3>${ic("play")}Jogo do momento</h3><button class="link" data-act="edit-profile" data-pe-ir="jogos">Alterar</button></div>
        ${cur ? `<button class="now" data-open="${cur.id}"><div class="poster">${cover(cur)}</div><div class="now-b"><span class="k">Jogando agora</span><span class="t">${esc(cur.name)}</span>
          <span class="m">${[cur.platform, cur.genre, cur.year, hoursTxt(cur.hours)].filter(Boolean).map(esc).join(" · ") || "&nbsp;"}</span>
          ${cur.review ? `<span class="q">“${esc(cur.review)}”</span>` : ""}</div></button>`
      : `<div class="panel empty"><b>Nenhum jogo no momento</b><button class="btn sm" data-act="edit-profile" data-pe-ir="jogos">Escolher jogo</button></div>`}</div>
      <div class="blk"><div class="blk-h"><h3>${ic("heart")}Favoritos</h3><button class="link" data-act="edit-profile" data-pe-ir="jogos">Escolher (até 5)</button></div>
        <div class="favgrid">${favSlots.join("")}</div></div>
      ${revs.length ? `<div class="blk"><div class="blk-h"><h3>${ic("message")}Avaliações</h3></div><div class="revs">${revs.map(g => `<button class="rev" data-open="${g.id}"><div class="mini">${cover(g)}</div><div class="rev-b"><div class="rev-t"><span>${esc(g.name)}</span><span class="sc">${rateTxt(g)}</span></div><div class="rev-q">${esc(g.review)}</div></div></button>`).join("")}</div></div>` : ""}
      ${wl.length ? `<div class="blk"><div class="blk-h"><h3>${ic("bookmark")}Lista de desejos</h3><button class="link" data-go="desejos">Ver preços</button></div>
        <div class="wmini">${wl.slice(0, 8).map(g => { const b = bestOf(g); return `<button data-open="${g.id}" title="${esc(g.name)}"><div class="poster">${cover(g)}${b ? `<span class="ptag">${money(brl(b), "BRL")}</span>` : ""}</div></button>` }).join("")}</div></div>` : ""}`;
  else if (ptab === "atividade") body = `${window.PFX && !ehConv() ? PFX.numeros(user.id) : ""}<div id="atv-box"></div>`;
  else body = `<div id="acv-box" class="acv"></div>`;
  el.innerHTML = `
  ${tpfHTML(p.banner)}${bannerHTML(p, cur)}
    <div class="ban-acts">
      <button class="btn ghost sm icon-only" data-act="quick-banner" title="Trocar banner" aria-label="Trocar banner">${ic("image")}</button></div></div>
  ${pfTopo({
    foto: `<button class="av lg av-edit" data-act="quick-avatar" aria-label="Trocar foto de perfil" title="Trocar foto">${avatar(p.avatar)}<span class="av-cam">${ic("camera")}</span></button>`,
    nome: nmHTML({ avatar: p.avatar }, nick()), un: `${ehConv() ? "Convidado" : "@" + esc(uname())}${p.tag ? ` <button class="idtag" data-act="copy-id" title="Copiar seu ID">#${esc(p.tag)}</button>` : ""}${p.is_public ? ` <span class="pubdot" title="Perfil público">${ic("globe")}</span>` : ""}`,
    extra: `${ehConv() || !window.PFX ? "" : PFX.titulo(user.id)}${ehConv() ? "" : hm.lab[user.id] ? labHTML(user.id) : ""}${movTag(user.id)}${p.birthday && typeof agBdayTxt === "function" ? `<button class="pf-niver" data-ag-open="cal">🎂 ${agBdayTxt(p.birthday)}</button>` : ""}`,
    acoes: `${ehConv() ? "" : `<button class="btn" data-provador>${ic("store")}Personalizar</button>`}<button class="btn ghost" data-act="edit-profile">${ic("pencil")}Editar</button>${p.is_public ? `<button class="btn ghost icon-only" data-act="share-profile" title="Compartilhar perfil" aria-label="Compartilhar perfil">${ic("share")}</button>` : ""}`,
    bio: p.bio ? `<p class="bio">${esc(p.bio)}</p>` : "",
    nums: [[`<b data-frn="${user.id}">${fr && fr.loaded ? frAccepted().length : "·"}</b>`, fr && fr.loaded && frAccepted().length === 1 ? "amigo" : "amigos", 'data-go="amigos"'], [pfN(games.length), games.length === 1 ? "jogo" : "jogos", 'data-go="catalogo"'], [pfN(fin), fin === 1 ? "zerado" : "zerados"], avg !== "—" && [pfN(pfNota(avg)), "média"], hrs && [pfN(Math.round(hrs).toLocaleString("pt-BR")), "horas"]],
  })}
  ${ehConv() ? cvFaixa() : ""}
  ${window.PFX && !ehConv() ? PFX.passos() : ""}
  ${typeof stHl === "function" && !ehConv() ? stHl(user.id) : ""}
  ${window.PFX && !ehConv() ? PFX.vitrine(user.id) : ""}${typeof AK !== "undefined" ? AK.perfil(user.id) : ""}
  <div class="pf-tabs" role="tablist">${[["acervo", "Acervo"], ["jogos", "Jogos"], ["atividade", "Atividade"]].map(([k, l]) => `<button role="tab" aria-selected="${ptab === k}" data-pf-tab="${k}">${l}</button>`).join("")}</div>
  <div class="pf-body">${body}</div>`;
  if (typeof frnFill === "function") frnFill(el); if (typeof stHlFill === "function") stHlFill();
  if (ptab === "atividade" && window.ATV) ATV.mount($("#atv-box"), user.id, { own: true, gs: () => games });
  if (ptab === "acervo") { const box = $("#acv-box"); const go = () => window.ACV && ACV.mount(box, user.id, true); if (window.ACV) go(); else if (typeof loadJs === "function") loadJs("acervo.js").then(go, () => { box.innerHTML = "" }) }
}
document.addEventListener("click", e => { const b = e.target.closest("[data-pf-tab]"); if (!b) return; window.profTab = b.dataset.pfTab; renderProfile() });
async function quickImage(kind) {
  const url = await pickAndUpload(kind); if (!url) return;
  if (await saveProfile(kind === "avatar" ? { avatar: url } : { banner: url })) toast(kind === "avatar" ? "Foto atualizada." : "Banner atualizado.");
}

/* ---------- catálogo ---------- */
/* resumo do catálogo: zerados (anel de progresso), jogando, horas e nota média */
function catStats() {
  let el = $("#cat-stats"); const head = $("#cat-sub") && $("#cat-sub").closest(".sec-head");
  if (!el && head) { el = document.createElement("div"); el.id = "cat-stats"; el.className = "cst"; head.insertAdjacentElement("afterend", el) }
  if (!el) return;
  if (!loaded || !games.length) { el.hidden = true; return }
  const fin = games.filter(g => g.status === "Finalizado").length, play = games.filter(g => g.status === "Jogando").length;
  const hrs = games.reduce((a, g) => a + (Number(g.hours) || 0), 0), rated = games.filter(g => g.rating != null && g.rating !== "");
  const avg = rated.length ? rated.reduce((a, g) => a + Number(g.rating), 0) / rated.length : null, pct = Math.round(fin / games.length * 100);
  el.hidden = false;
  el.innerHTML = `<div class="cst-ring" style="--p:${pct}"><b>${pct}%</b><small>zerados</small></div>
    <div class="cst-t"><span>🏆</span><b>${fin}</b><small>finalizados</small></div>
    <div class="cst-t"><span>🎮</span><b>${play}</b><small>jogando agora</small></div>
    <div class="cst-t"><span>⏱️</span><b>${hrs >= 1000 ? (hrs / 1000).toFixed(1).replace(".", ",") + " mil" : Math.round(hrs)}</b><small>horas jogadas</small></div>
    <div class="cst-t"><span>⭐</span><b>${avg == null ? "—" : avg.toFixed(1).replace(".", ",")}</b><small>nota média</small></div>`;
}
function renderCatalog() {
  $("#fchips").innerHTML = chipsHTML(fStatus, "f");
  $("#cat-sub").textContent = loaded ? `${games.length} ${games.length === 1 ? "jogo" : "jogos"} na sua biblioteca` : "";
  catStats();
  const ps = $("#plat"), pv = ps.value, all = [...new Set([...PLATS, ...games.map(g => g.platform).filter(Boolean)])];
  const opts = `<option value="">Todas as plataformas</option>` + all.map(p => `<option${p === pv ? " selected" : ""}>${esc(p)}</option>`).join("");
  if (ps.dataset.sig !== opts) { ps.innerHTML = opts; ps.dataset.sig = opts }
  const q = norm($("#q").value), favs = (profile && profile.favorites) || [];
  const list = sorted(games.filter(g => (!fStatus || g.status === fStatus) && (!pv || g.platform === pv) && (!q || norm(g.name).includes(q))), $("#sort").value);
  const box = $("#list");
  if (!loaded) { box.innerHTML = loadFail ? `<div class="empty"><b>Sua biblioteca não carregou</b>Seus jogos estão salvos. Assim que a internet voltar eles aparecem aqui.<br><button class="btn sm" type="button" data-reload-all>Tentar de novo</button></div>` : hippoLoad("Carregando sua biblioteca…"); return }
  if (!games.length) { box.innerHTML = `<div class="empty cat-empty"><img src="hipopotamo.webp" alt="" class="cat-hippo"><b>Nenhum jogo ainda</b>Adicione o primeiro jogo ou importe uma planilha.<br><button class="btn sm" data-act="add">${ic("plus")}Adicionar jogo</button></div>`; return }
  if (!list.length) { box.innerHTML = `<div class="empty"><b>Nada encontrado</b>Tente outro nome ou filtro.<br><button class="btn ghost sm" data-act="clear-cat">Limpar filtros</button></div>`; return }
  box.innerHTML = `<div class="row head"><span>Nº</span><span></span><span>Jogo</span><span>Status</span><span>Experiência</span><span style="text-align:center">Nota</span><span></span></div>` +
    list.map(g => {
      const meta = [g.platform, g.genre, g.year, hoursTxt(g.hours)].filter(Boolean).map(esc);
      if (g.notes) meta.push(esc(g.notes));
      return `<div class="row" data-id="${g.id}">
      <span class="num">${g.n ?? ""}</span><button class="mini qv-btn" data-qv="m:${g.id}" aria-label="Ver resumo de ${esc(g.name)}" title="Ver resumo do jogo">${cover(g)}</button>
      <div class="nmbox" style="min-width:0"><div class="nm">${gameHref(g) ? `<a class="glink" href="#${gameHref(g)}" title="Ver ficha do jogo">${esc(g.name)}</a>` : esc(g.name)}${favs.includes(g.id) ? ic("heart", "fill") : ""}${g.wishlist ? ic("bookmark", "w") : ""}</div>
        <div class="meta">${meta.join(" · ")}</div></div>
      <div class="stbox"><select class="stsel ${stClass(g.status)}" data-f="status" aria-label="Status de ${esc(g.name)}">${STATUS.map(s => `<option${s === g.status ? " selected" : ""}>${s}</option>`).join("")}</select></div>
      <div class="exbox"><select data-f="exp" aria-label="Experiência de ${esc(g.name)}"><option value="">—</option>${EXPS.map(s => `<option${s === expSel(g.exp) ? " selected" : ""}>${s}</option>`).join("")}</select>${expSel(g.exp) === "Outros" ? `<input class="exo" maxlength="24" value="${g.exp === "Outros" ? "" : esc(g.exp)}" placeholder="Qual?" aria-label="Experiência personalizada de ${esc(g.name)}">` : ""}</div>
      <span class="rate">${rateTxt(g)}</span>
      <button class="iconbtn" data-open="${g.id}" aria-label="Editar ${esc(g.name)}">${ic("pencil")}</button></div>`;
    }).join("");
}

/* ---------- galeria ---------- */
function renderGallery() {
  const q = norm($("#gq").value);
  const base = games.filter(g => !q || norm(g.name).includes(q));
  $("#gchips").innerHTML = chipsHTML(gStatus, "g", base);
  const list = sorted(base.filter(g => !gStatus || g.status === gStatus), "n");
  $("#grid").innerHTML = !loaded ? hippoLoad("Carregando as capas…") : !list.length
    ? empty(games.length ? "Nada encontrado" : "Galeria vazia", games.length ? "Tente outro nome ou filtro." : "Adicione jogos para ver as capas aqui.")
    : list.map(g => `<button class="card" data-open="${g.id}"><div class="poster"><span class="tag badge ${stClass(g.status)}">${esc(g.status)}</span>${g.metacritic ? `<span class="mc" title="Metacritic">${g.metacritic}</span>` : ""}${cover(g)}<div class="ov"><span class="badge st-Finalizado" style="visibility:${g.exp ? "visible" : "hidden"}">${esc(g.exp)}</span><span class="rate">${rateTxt(g)}</span></div></div><div class="t">${esc(g.name)}</div></button>`).join("");
}

/* ---------- lista de desejos ---------- */
function renderWishlist() {
  const q = norm($("#wq").value);
  const all = wishlist(), list = sorted(all.filter(g => !q || norm(g.name).includes(q)), wlSort);
  const priced = all.filter(bestOf);
  const tot = priced.reduce((a, g) => a + (brl(bestOf(g)) || 0), 0), totUsd = priced.filter(g => g.price.currency === "USD").reduce((a, g) => a + bestOf(g).amount, 0);
  const checkedTimes = all.map(g => g.price_checked_at).filter(Boolean).sort();
  $("#wl-sub").textContent = loaded ? `${all.length} ${all.length === 1 ? "jogo" : "jogos"} que você quer jogar ou comprar.` : "";
  $("#wl-refresh").disabled = priceRun || !all.length; $("#wl-pdf").disabled = !all.length;
  $("#wl-bar").innerHTML = !loaded || !all.length ? "" : `
    <div class="wl-sum">
      <div><span class="k">Total no menor preço</span><b>${priced.length ? money(tot, "BRL") : "—"}</b>${totUsd && usdRate ? `<span class="usd">inclui ${money(totUsd, "USD")} convertidos pela cotação de hoje (US$ 1 = ${money(usdRate, "BRL")})</span>` : ""}</div>
      <div><span class="k">Com preço</span><b>${priced.length}/${all.length}</b></div>
      <div><span class="k">Em promoção</span><b>${priced.filter(g => bestOf(g).cut > 0).length}</b></div>
    </div>
    <div class="wl-tools"><p class="hint">${esc(priceSourceText())}${checkedTimes.length ? ` Conferido ${rel(checkedTimes[checkedTimes.length - 1])}.` : ""}</p>
      <select id="wl-sort" aria-label="Ordenar lista de desejos">${[["n", "Ordem da lista"], ["price", "Menor preço"], ["cut", "Maior desconto"], ["name", "Nome (A–Z)"]].map(([v, l]) => `<option value="${v}"${v === wlSort ? " selected" : ""}>${l}</option>`).join("")}</select></div>`;
  $("#wgrid").innerHTML = !loaded ? hippoLoad("Carregando sua lista de desejos…") : !all.length
    ? empty("Sua lista está vazia", "Use a busca no topo para achar um jogo e veja onde ele está mais barato.", `<br><button class="btn sm" id="add-wish2">${ic("plus")}Adicionar à lista</button>`)
    : !list.length ? empty("Nada encontrado", "Nenhum jogo da lista tem esse nome.")
    : list.map(g => { const b = bestOf(g); return `<div class="wcard"><button class="card" data-open="${g.id}"><div class="poster">${b && b.cut > 0 ? `<span class="cut">-${b.cut}%</span>` : ""}${cover(g)}</div><div class="t">${esc(g.name)}</div><div class="meta">${platLabel(g.platform)}</div></button>
      ${priceBox(g)}
      <div class="wact"><button class="btn ghost sm" data-bought="${g.id}">${ic("check")}Já comprei</button></div></div>` }).join("");
}

/* ---------- tier list ---------- */
function tc(g) { return `<div class="tcw"><button class="tc" draggable="true" data-tc="${g.id}" aria-pressed="${selected === g.id}" title="${esc(g.name)}" aria-label="${esc(g.name)}">${cover(g)}</button><span class="tcn">${esc(g.name)}</span></div>` }
function renderTier() {
  if (typeof tlHook === "function" && tlHook()) return;
  $("#tiers").innerHTML = TIERS.map(([t, c]) => {
    const l = games.filter(g => g.tier === t).sort((a, b) => (a.tier_order || 0) - (b.tier_order || 0));
    return `<div class="tier"><div class="lab${labCls(tierNm(t))}" style="background:${c}"><span>${esc(tierNm(t))}</span></div><div class="zone" data-tier="${t}">${l.map(tc).join("") || `<span class="zhint">Solte um jogo aqui</span>`}</div></div>`;
  }).join("");
  $("#tchips").innerHTML = [["played", "Jogados"], ["", "Todos"], ["Não iniciado", "Não iniciados"]].map(([v, l]) => `<button class="chip" data-t="${esc(v)}" aria-pressed="${tStatus === v}">${l}</button>`).join("") +
    (selected ? `<button class="chip warn" data-t="__clear">${ic("x")}Tirar da tier</button>` : "");
  let pool = games.filter(g => !g.tier);
  if (tStatus === "played") pool = pool.filter(g => g.status === "Finalizado" || g.status === "Jogando");
  else if (tStatus) pool = pool.filter(g => g.status === tStatus);
  $("#pool").innerHTML = pool.length ? sorted(pool, "n").map(tc).join("") : `<div class="meta" style="padding:8px">Nenhum jogo para classificar neste filtro.</div>`;
  $("#tier .sel-hint").hidden = !selected;
}
function tierRenameOpen() {
  modalShell(`<h2>Nomes das tiers</h2><p class="sub">Troque S, A, B, C e D por qualquer nome (até 14 letras). Deixe vazio para voltar ao original.</p>
    <form id="tn-form" class="tn-form">${TIERS.map(([t, c]) => `<label class="tn-row"><span class="tn-sw" style="background:${c}">${t}</span><input type="text" maxlength="14" data-tn="${t}" value="${esc(tierNm(t) === t ? "" : tierNm(t))}" placeholder="${t}" autocomplete="off"></label>`).join("")}
    <div class="tn-act"><button type="button" class="btn ghost" id="tn-reset">Restaurar padrão</button><button type="submit" class="btn">Salvar</button></div></form>`);
}
document.addEventListener("submit", async e => {
  if (e.target.id !== "tn-form") return; e.preventDefault();
  const tierNames = {}; $$("#tn-form [data-tn]").forEach(i => { const v = i.value.trim().slice(0, 14); if (v && v !== i.dataset.tn) tierNames[i.dataset.tn] = v });
  closeModal(); await saveSettings({ tierNames }); renderTier();
});
function setTier(id, tier, beforeId) {
  const g = gameById(id); if (!g) return;
  if (!tier) { if (g.tier) save(id, { tier: null, tier_order: null }); return }
  const list = games.filter(x => x.tier === tier && x.id !== id).sort((a, b) => (a.tier_order || 0) - (b.tier_order || 0));
  const i = beforeId ? list.findIndex(x => x.id === beforeId) : -1;
  let ord;
  if (i >= 0) { const nx = list[i], pv = list[i - 1]; ord = pv ? (pv.tier_order + nx.tier_order) / 2 : nx.tier_order - 1 }
  else ord = list.length ? list[list.length - 1].tier_order + 1 : 1;
  save(id, { tier, tier_order: ord });
}
function loadImg1(src, cors) {
  return new Promise(res => {
    if (!src) return res(null);
    const im = new Image(); if (cors) im.crossOrigin = "anonymous";
    const t = setTimeout(() => res(null), 8000);
    im.onload = () => { clearTimeout(t); res(im.naturalWidth ? im : null) }; im.onerror = () => { clearTimeout(t); res(null) };
    im.src = src;
  });
}
// Para desenhar capas em imagens e PDFs. No celular, a capa que já está na tela fica guardada sem a
// permissão de uso (CORS) e o navegador recusa; por isso pedimos uma cópia separada e, se ainda falhar,
// buscamos pelo wsrv.nl (serviço público de imagens que libera o uso).
async function loadImg(src, cors) {
  if (!src || !cors) return loadImg1(src, false);
  if (/^(data|blob):/.test(src)) return loadImg1(src, true);
  const sep = src.includes("?") ? "&" : "?";
  return (await loadImg1(src + sep + "jecors=1", true))
    || (await loadImg1("https://wsrv.nl/?url=" + encodeURIComponent(src.replace(/^https?:\/\//, "")) + "&w=480&output=jpg", true));
}
function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath() }
function fallbackCover(x, g, cx, cy, CW, CH, fs = 11) {
  const h0 = hue(g.name || ""), gr = x.createLinearGradient(cx, cy, cx + CW, cy + CH);
  gr.addColorStop(0, `hsl(${h0} 45% 38%)`); gr.addColorStop(1, `hsl(${(h0 + 40) % 360} 50% 20%)`); x.fillStyle = gr; x.fillRect(cx, cy, CW, CH);
  x.fillStyle = "#fff"; x.font = `700 ${fs}px 'Chakra Petch', system-ui, sans-serif`;
  const words = String(g.name).split(/\s+/), lines = []; let ln = "";
  for (const w of words) { const t = ln ? ln + " " + w : w; if (x.measureText(t).width > CW - 12 && ln) { lines.push(ln); ln = w } else ln = t }
  lines.push(ln); lines.slice(-4).forEach((l, j, a) => x.fillText(l, cx + 6, cy + CH - 8 - (a.length - 1 - j) * (fs + 2)));
}
function drawCover(x, im, g, cx, cy, CW, CH, fs) {
  if (im) { const s = Math.max(CW / im.width, CH / im.height); x.drawImage(im, cx + (CW - im.width * s) / 2, cy + (CH - im.height * s) / 2, im.width * s, im.height * s) }
  else fallbackCover(x, g, cx, cy, CW, CH, fs);
}
async function tierCanvas() {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const W = 1200, PAD = 40, LAB = 96, CW = 84, CH = 126, NAMEH = 30, GAP = 10, HEAD = 150, FOOT = 64;
  const perRow = Math.floor((W - PAD * 2 - LAB - GAP) / (CW + GAP));
  const rows = TIERS.map(([t, c]) => ({ t, c, list: games.filter(g => g.tier === t).sort((a, b) => (a.tier_order || 0) - (b.tier_order || 0)) }));
  const hs = rows.map(r => Math.max(1, Math.ceil(r.list.length / perRow)) * (CH + NAMEH + GAP) + GAP);
  const H = HEAD + hs.reduce((a, b) => a + b + 12, 0) + FOOT, S = 2;
  const cv = document.createElement("canvas"); cv.width = W * S; cv.height = H * S;
  const x = cv.getContext("2d"); x.scale(S, S);
  const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#0B1129"); bg.addColorStop(1, "#172A66"); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const gl = x.createRadialGradient(W - 120, 40, 10, W - 120, 40, 420); gl.addColorStop(0, "rgba(168,139,250,.35)"); gl.addColorStop(1, "rgba(168,139,250,0)"); x.fillStyle = gl; x.fillRect(0, 0, W, H);
  const logo = await loadImg("logo.png");
  if (logo) x.drawImage(logo, PAD, 30, 297 * 90 / 388, 90);
  const tx = PAD + (logo ? 297 * 90 / 388 + 22 : 0);
  x.fillStyle = "#fff"; x.font = "700 40px 'Chakra Petch', system-ui, sans-serif"; x.textBaseline = "alphabetic";
  x.fillText(`Tier list de ${nick()}`, tx, 78);
  x.fillStyle = "#AEBBDD"; x.font = "500 20px Figtree, system-ui, sans-serif";
  x.fillText(`@${uname()}${myTag() ? " " + myTag() : ""} · ${games.filter(g => g.tier).length} jogos classificados`, tx, 110);
  const imgs = await Promise.all(rows.flatMap(r => r.list).map(g => loadImg(g.cover_url, true).then(im => [g.id, im])));
  const imap = Object.fromEntries(imgs);
  let y = HEAD;
  rows.forEach((r, i) => {
    const h = hs[i];
    x.fillStyle = "rgba(20,29,61,.92)"; rr(x, PAD, y, W - PAD * 2, h, 14); x.fill();
    x.save(); rr(x, PAD, y, W - PAD * 2, h, 14); x.clip(); x.fillStyle = r.c; x.fillRect(PAD, y, LAB, h); x.restore();
    x.fillStyle = "#121A33"; x.font = "700 42px 'Chakra Petch', system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    { const nm = tierNm(r.t); x.font = `700 ${nm.length > 8 ? 20 : nm.length > 4 ? 28 : 42}px 'Chakra Petch', system-ui, sans-serif`; x.fillText(nm, PAD + LAB / 2, y + h / 2, LAB - 14) } x.textAlign = "left"; x.textBaseline = "alphabetic";
    r.list.forEach((g, k) => {
      const cx = PAD + LAB + GAP + (k % perRow) * (CW + GAP), cy = y + GAP + Math.floor(k / perRow) * (CH + NAMEH + GAP);
      x.save(); rr(x, cx, cy, CW, CH, 8); x.clip(); drawCover(x, imap[g.id], g, cx, cy, CW, CH); x.restore();
      x.fillStyle = "#DCE4FA"; x.font = "600 11px Figtree, system-ui, sans-serif"; x.textAlign = "center";
      const words = String(g.name).split(" "), ln = []; let cur = "";
      for (const w of words) { const t = cur ? cur + " " + w : w; if (x.measureText(t).width > CW + 6 && cur) { ln.push(cur); cur = w } else cur = t }
      ln.push(cur); let l2 = ln.slice(0, 2); if (ln.length > 2) { let t = l2[1]; while (t.length > 1 && x.measureText(t + "…").width > CW + 6) t = t.slice(0, -1); l2[1] = t + "…" } else if (l2[0] && x.measureText(l2[0]).width > CW + 6) { let t = l2[0]; while (t.length > 1 && x.measureText(t + "…").width > CW + 6) t = t.slice(0, -1); l2[0] = t + "…" }
      l2.forEach((t, j) => x.fillText(t, cx + CW / 2, cy + CH + 13 + j * 12)); x.textAlign = "left";
    });
    y += h + 12;
  });
  x.fillStyle = "#7F8DB5"; x.font = "500 16px Figtree, system-ui, sans-serif"; x.fillText("Feito no Jogos Enzola · Movimento Enzola", PAD, H - 28);
  return cv;
}
async function shareOrDownload(blob, name, title) {
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title }); return true } catch (e) { if (e.name === "AbortError") return true }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); return false;
}
async function exportTier() {
  if (!games.some(g => g.tier)) { toast("Coloque pelo menos um jogo numa linha antes de salvar a imagem."); return }
  const b = $("#tier-img"); b.disabled = true; const old = b.innerHTML; b.innerHTML = `${ic("image")}Gerando…`;
  try {
    const cv = await tierCanvas();
    const blob = await new Promise(r => cv.toBlob(r, "image/png"));
    if (!(await shareOrDownload(blob, `tier-list-${uname() || "enzola"}.png`, "Minha tier list"))) toast("Imagem da tier list salva.");
  } catch (e) { toast("Não foi possível gerar a imagem.") }
  finally { b.disabled = false; b.innerHTML = old }
}

/* ---------- imagem personalizada da galeria ---------- */
const GALSTY = {
  escuro: { n: "Escuro", a: "#0B1129", b: "#172A66", t: "#FFFFFF", s: "#AEBBDD", c: "#DCE4FA", f: "#7F8DB5" },
  roxo:   { n: "Roxo", a: "#1A0F33", b: "#5B2A9E", t: "#FFFFFF", s: "#CDB8F5", c: "#EBDFFF", f: "#9C86C9" },
  verde:  { n: "Verde", a: "#06241B", b: "#0F6B4F", t: "#FFFFFF", s: "#A5DCC6", c: "#D9F3E8", f: "#6FAE96" },
  claro:  { n: "Claro", a: "#F4F7FD", b: "#D6E2F7", t: "#14213D", s: "#51607A", c: "#1F2937", f: "#64748B" },
};
let galO = { title: "", status: "", cols: 6, sort: "n", names: true, rates: true, style: "escuro" }, galPrev = 0;
const galImgs = {};
function galList(o) { return sorted(games.filter(g => !o.status || g.status === o.status), o.sort) }
async function galCanvas(o, preview) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const st = GALSTY[o.style] || GALSTY.escuro, list = galList(o);
  const W = 1200, PAD = 40, GAP = 14, cols = o.cols, CW = (W - PAD * 2 - GAP * (cols - 1)) / cols, CH = Math.round(CW * 1.5), NAMEH = o.names ? 34 : 0, HEAD = 150, FOOT = 64;
  const rows = Math.max(1, Math.ceil(list.length / cols)), H = Math.round(HEAD + rows * (CH + NAMEH + GAP) + FOOT);
  let S = preview ? 0.5 : 2; S = Math.min(S, Math.sqrt(16e6 / (W * H)), 15000 / H);
  const cv = document.createElement("canvas"); cv.width = Math.round(W * S); cv.height = Math.round(H * S);
  const x = cv.getContext("2d"); x.scale(S, S);
  const bg = x.createLinearGradient(0, 0, W, H); bg.addColorStop(0, st.a); bg.addColorStop(1, st.b); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const logo = await loadImg("logo.png");
  if (logo) { if (o.style === "claro") { x.fillStyle = "#14213D"; rr(x, PAD - 8, 22, 297 * 90 / 388 + 16, 106, 14); x.fill() } x.drawImage(logo, PAD, 30, 297 * 90 / 388, 90) }
  const tx = PAD + (logo ? 297 * 90 / 388 + 22 : 0), ttl = (o.title || "").trim() || `Galeria de ${nick()}`;
  x.fillStyle = st.t; x.font = "700 40px 'Chakra Petch', system-ui, sans-serif"; x.textBaseline = "alphabetic";
  let fs = 40; while (fs > 22 && x.measureText(ttl).width > W - tx - PAD) { fs -= 2; x.font = `700 ${fs}px 'Chakra Petch', system-ui, sans-serif` }
  x.fillText(ttl, tx, 78);
  x.fillStyle = st.s; x.font = "500 20px Figtree, system-ui, sans-serif";
  x.fillText(`@${uname()}${myTag() ? " " + myTag() : ""} · ${list.length} ${list.length === 1 ? "jogo" : "jogos"}${o.status ? " · " + o.status : ""}`, tx, 110);
  await Promise.all(list.filter(g => !(g.id in galImgs)).map(g => loadImg(g.cover_url, true).then(im => { galImgs[g.id] = im })));
  list.forEach((g, k) => {
    const cx = PAD + (k % cols) * (CW + GAP), cy = HEAD + Math.floor(k / cols) * (CH + NAMEH + GAP);
    x.save(); rr(x, cx, cy, CW, CH, 10); x.clip(); drawCover(x, galImgs[g.id], g, cx, cy, CW, CH, Math.max(11, CW / 9)); x.restore();
    if (o.rates && g.rating != null && g.rating !== "") {
      const t = rateTxt(g); x.font = "700 14px Figtree, system-ui, sans-serif"; const w = x.measureText(t).width + 14;
      x.fillStyle = "rgba(8,12,28,.78)"; rr(x, cx + CW - w - 6, cy + 6, w, 22, 11); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(t, cx + CW - w / 2 - 6, cy + 22); x.textAlign = "left";
    }
    if (o.names) {
      x.fillStyle = st.c; x.font = "600 12px Figtree, system-ui, sans-serif"; x.textAlign = "center";
      const ln = []; let cur = "";
      for (const w of String(g.name).split(" ")) { const t = cur ? cur + " " + w : w; if (x.measureText(t).width > CW && cur) { ln.push(cur); cur = w } else cur = t }
      ln.push(cur); const l2 = ln.slice(0, 2);
      if (ln.length > 2) { let t = l2[1]; while (t.length > 1 && x.measureText(t + "…").width > CW) t = t.slice(0, -1); l2[1] = t + "…" }
      l2.forEach((t, j) => x.fillText(t, cx + CW / 2, cy + CH + 15 + j * 14)); x.textAlign = "left";
    }
  });
  x.fillStyle = st.f; x.font = "500 16px Figtree, system-ui, sans-serif"; x.fillText("Feito no Jogos Enzola · Movimento Enzola", PAD, H - 28);
  return cv;
}
function galOpen() {
  if (!games.length) { toast("Adicione jogos para gerar a imagem da galeria."); return }
  galO = { ...galO, title: galO.title || "", status: gStatus || galO.status };
  const o = galO, chip = (k, v, l, cur) => `<button type="button" class="chip" data-gk="${k}:${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`;
  modalShell(`<h2>Imagem da galeria</h2><p class="sub">Monte do seu jeito e baixe. O que você mudar aparece na prévia.</p>
    <div class="gal-opts">
      <label class="gal-f">Título<input type="text" id="gal-title" maxlength="50" value="${esc(o.title)}" placeholder="Galeria de ${esc(nick())}"></label>
      <div class="gal-f"><span>Quais jogos</span><div class="chips">${chip("status", "", "Todos", o.status)}${STATUS.map(s => chip("status", s, esc(s), o.status)).join("")}</div></div>
      <div class="gal-f"><span>Capas por linha</span><div class="chips">${[3, 4, 5, 6, 8].map(n => chip("cols", n, n, o.cols)).join("")}</div></div>
      <div class="gal-f"><span>Ordem</span><div class="chips">${chip("sort", "n", "Da lista", o.sort)}${chip("sort", "rating", "Maior nota", o.sort)}${chip("sort", "name", "A–Z", o.sort)}</div></div>
      <div class="gal-f"><span>Estilo</span><div class="chips">${Object.entries(GALSTY).map(([k, v]) => chip("style", k, v.n, o.style)).join("")}</div></div>
      <div class="gal-f"><span>Detalhes</span><div class="chips"><button type="button" class="chip" data-gk="names:t" aria-pressed="${o.names}">Nomes dos jogos</button><button type="button" class="chip" data-gk="rates:t" aria-pressed="${o.rates}">Notas</button></div></div>
    </div>
    <div class="gal-prev" id="gal-prev"><span class="muted">Gerando prévia…</span></div>
    <div class="acts"><button class="btn ghost" data-close>Fechar</button><button class="btn" id="gal-go">${ic("image")}Baixar imagem</button></div>`, true);
  galPreview();
}
function galPreview() {
  clearTimeout(galPrev); galPrev = setTimeout(async () => {
    const box = $("#gal-prev"); if (!box) return;
    try {
      const cv = await galCanvas(galO, true); if (!$("#gal-prev")) return;
      const im = new Image(); im.alt = "Prévia da imagem da galeria"; im.src = cv.toDataURL("image/jpeg", .8); box.innerHTML = ""; box.append(im);
    } catch (e) { box.innerHTML = `<span class="muted">Não foi possível gerar a prévia.</span>` }
  }, 250);
}
async function galDownload() {
  const b = $("#gal-go"); if (!b) return; b.disabled = true; const old = b.innerHTML; b.innerHTML = "Gerando…";
  try {
    const cv = await galCanvas(galO, false), blob = await new Promise(r => cv.toBlob(r, "image/png"));
    if (!blob) throw 0;
    if (!(await shareOrDownload(blob, `galeria-${uname() || "enzola"}.png`, "Minha galeria"))) toast("Imagem da galeria salva.");
  } catch (e) { toast("Não foi possível gerar a imagem.") }
  finally { b.disabled = false; b.innerHTML = old }
}
document.addEventListener("click", e => {
  const g = e.target.closest("#gal-img"); if (g) { galOpen(); return }
  if (e.target.closest("#gal-go")) { galDownload(); return }
  const k = e.target.closest("[data-gk]"); if (!k || !$("#gal-prev")) return;
  const [key, v] = k.dataset.gk.split(":");
  if (key === "names" || key === "rates") { galO[key] = !galO[key]; k.setAttribute("aria-pressed", galO[key]) }
  else { galO[key] = key === "cols" ? +v : v; k.parentElement.querySelectorAll("[data-gk]").forEach(c => c.setAttribute("aria-pressed", c === k)) }
  galPreview();
});
document.addEventListener("input", e => { if (e.target.id === "gal-title") { galO.title = e.target.value; galPreview() } });

/* ---------- resumo ---------- */
function bars(rows, color) {
  const mx = Math.max(1, ...rows.map(r => r[1]));
  return `<div class="bars">${rows.map(([l, n, c]) => `<div class="br"><span>${esc(l)}</span><div class="tr"><div class="fl" style="width:${n / mx * 100}%;background:${c || color}"></div></div><b>${n}</b></div>`).join("")}</div>`;
}
function renderSummary() {
  const el = $("#resumo");
  if (!loaded) { el.innerHTML = hippoLoad("Calculando seus números…"); return }
  if (!games.length) { el.innerHTML = `<div class="panel empty"><b>Sem dados ainda</b>Adicione jogos para ver os gráficos.</div>`; return }
  const cnt = s => games.filter(g => g.status === s).length;
  const rated = games.filter(g => g.rating != null && g.rating !== "");
  const avg = rated.length ? rated.reduce((a, g) => a + Number(g.rating), 0) / rated.length : null;
  const hrs = games.reduce((a, g) => a + (+g.hours || 0), 0);
  const colors = { "Finalizado": "var(--fin)", "Jogando": "var(--play)", "Não iniciado": "var(--todo)", "Não comprado": "var(--nobuy)" };
  let acc = 0; const segs = STATUS.map(s => { const p = cnt(s) / games.length * 100; const r = `${colors[s]} ${acc}% ${acc + p}%`; acc += p; return r }).join(",");
  const ec = EXPS.map(e => [e, games.filter(g => expSel(g.exp) === e).length, EXPCOL[e]]);
  const top = sorted(rated, "rating").slice(0, 6);
  const plats = [...new Set(games.map(g => g.platform).filter(Boolean))].map(p => [p, games.filter(g => g.platform === p).length, PLATCOL[p] || "var(--accent)"]).sort((a, b) => b[1] - a[1]);
  const years = {}; for (const g of games) if (g.status === "Finalizado" && g.finished_at) { const y = new Date(g.finished_at).getFullYear(); years[y] = (years[y] || 0) + 1 }
  const yrows = Object.entries(years).sort((a, b) => b[0] - a[0]).slice(0, 6);
  const topH = games.filter(g => +g.hours > 0).sort((a, b) => b.hours - a.hours).slice(0, 5);
  el.innerHTML = `<div class="sec-head"><div><h2 class="h">Resumo</h2><p class="muted">Seus números em um só lugar.</p></div></div>
  <div class="tiles">
    <div class="tilec"><div class="k">Jogos</div><div class="v">${games.length}</div></div>
    <div class="tilec"><div class="k">Finalizados</div><div class="v">${cnt("Finalizado")}</div></div>
    <div class="tilec"><div class="k">Concluído</div><div class="v">${Math.round(cnt("Finalizado") / games.length * 100)}%</div></div>
    <div class="tilec"><div class="k">Nota média</div><div class="v">${avg == null ? "—" : avg.toFixed(1)}</div></div>
    ${hrs ? `<div class="tilec"><div class="k">Horas jogadas</div><div class="v">${Math.round(hrs).toLocaleString("pt-BR")}</div></div>` : ""}
  </div>
  <div class="two">
    <div class="panel"><h3>Por status</h3><div class="donutw"><div class="donut" role="img" aria-label="Distribuição por status" style="background:conic-gradient(${segs})"></div>
      <div class="legend">${STATUS.map(s => `<div><i style="background:${colors[s]}"></i>${s} · <b>${cnt(s)}</b></div>`).join("")}</div></div></div>
    <div class="panel"><h3>Experiência</h3>${bars(ec)}</div>
    <div class="panel"><h3>Maiores notas</h3>${top.length ? top.map(g => `<div class="toprow"><span class="nm">${esc(g.name)}</span><span class="rate">${rateTxt(g)}</span></div>`).join("") : `<div class="muted">Dê notas aos jogos para ver o ranking.</div>`}</div>
    <div class="panel"><h3>Por plataforma</h3>${plats.length ? bars(plats) : `<div class="muted">Informe a plataforma dos jogos para ver este gráfico.</div>`}</div>
    <div class="panel"><h3>Zerados por ano</h3>${yrows.length ? bars(yrows, "var(--fin)") : `<div class="muted">Zere um jogo para começar a contagem.</div>`}</div>
    <div class="panel"><h3>Mais horas jogadas</h3>${topH.length ? topH.map(g => `<div class="toprow"><span class="nm">${esc(g.name)}</span><span class="rate">${hoursTxt(g.hours)}</span></div>`).join("") : `<div class="muted">Registre as horas no cadastro do jogo.</div>`}</div>
  </div>`;
}

/* ---------- modais ---------- */
function closeModal() { $("#modal").innerHTML = ""; pe = null; clearTimeout(searchTimer); document.body.classList.toggle("noscroll", !!$("#modal2").innerHTML) }
function modalShell(inner, wide) { $("#modal").innerHTML = `<div class="ovl" data-ovl><div class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true"><button class="iconbtn mclose" data-close aria-label="Fechar">${ic("x")}</button>${inner}</div></div>`; document.body.classList.add("noscroll") }
function closeModal2() { $("#modal2").innerHTML = ""; document.body.classList.toggle("noscroll", !!$("#modal").innerHTML) }
function modal2(inner, cls = "") { $("#modal2").innerHTML = `<div class="ovl top" data-ovl2><div class="modal ${cls}" role="dialog" aria-modal="true">${inner}</div></div>`; document.body.classList.add("noscroll") }

function openSearch(preset = {}) {
  if (!CFG.RAWG_KEY) return openForm(null, preset);
  modalShell(`<h2>${preset.wishlist ? "Adicionar à lista de desejos" : "Adicionar jogo"}</h2><p class="sub">Digite o nome. A capa e os dados vêm automaticamente.</p>
    <div class="bar" style="margin-bottom:0"><span class="inp grow">${ic("search")}<input type="search" id="s-q" placeholder="Nome do jogo" value="${esc(preset.name || "")}" autocomplete="off"></span><button class="btn" id="s-go">Buscar</button></div>
    <div class="sug" id="s-res"></div>
    <div class="acts"><button class="btn ghost left" data-act="manual">${ic("pencil")}Não achei, adicionar manualmente</button><button class="btn ghost" data-close>Cancelar</button></div>`);
  modalShell.preset = preset; $("#s-q").focus();
}
async function runSearch() {
  const inp = $("#s-q"); if (!inp) return;
  const q = inp.value.trim(); if (!q) { toast("Digite o nome do jogo."); return }
  const res = $("#s-res"); res.innerHTML = `<div class="it sk" style="height:66px"></div><div class="it sk" style="height:66px"></div>`;
  try {
    const j = await searchGames(q, 8);
    if (!$("#s-res") || $("#s-q").value.trim() !== q) return;
    found = j.map(rawgToDraft);
    const have = new Set(games.map(g => norm(g.name)));
    res.innerHTML = found.map((s, i) => `<div class="it"><div class="ib"><div class="mini">${s.cover_url ? `<img class="cv" alt="" referrerpolicy="no-referrer" src="${esc(s.cover_url)}">` : ""}</div><div style="min-width:0"><div class="nm">${esc(s.name)}${s.metacritic ? `<span class="mc sm" title="Metacritic">${s.metacritic}</span>` : ""}</div><div class="meta">${esc([s.year, s.genre, s._plats].filter(Boolean).join(" · "))}${have.has(norm(s.name)) ? ` · <b class="dup">já está na sua biblioteca</b>` : ""}</div></div></div><button class="btn ghost sm" data-pick="${i}">Usar</button></div>`).join("") || `<div class="muted">Nada encontrado. Use “Adicionar manualmente”.</div>`;
  } catch (e) { if ($("#s-res")) res.innerHTML = `<div class="muted">${esc(e.user ? e.message : "Não foi possível buscar agora.")} Você pode adicionar manualmente.</div>` }
}

function openForm(id, draft = {}) {
  const g = id ? gameById(id) : { name: "", status: "Não iniciado", exp: "", rating: "", platform: "", notes: "", genre: "", year: "", cover_url: "", review: "", wishlist: false, hours: "", finished_at: null, ...draft };
  if (!g) return;
  const favs = (profile && profile.favorites) || [];
  const b = bestOf(g);
  const info = [gameHref(g) ? `<a class="chipinfo link-like" href="#${gameHref(g)}" data-close>${ic("search")}Ficha completa do jogo</a>` : "", g.metacritic ? `<span class="chipinfo"><span class="mc sm">${g.metacritic}</span>Metacritic</span>` : "", g.playtime ? `<span class="chipinfo">${ic("clock")}Duração média ~${g.playtime} h</span>` : "", b ? `<button type="button" class="chipinfo link-like" data-prices="${g.id}">${ic("tag")}${money(brl(b), "BRL")} em ${esc(b.shop)}</button>` : ""].filter(Boolean).join("");
  modalShell(`<h2>${id ? "Editar jogo" : "Novo jogo"}</h2><p class="sub">${id ? esc(g.name) : "Preencha os dados do jogo."}</p>
  ${info ? `<div class="infos">${info}</div>` : ""}
  <div class="f" data-id="${id || ""}">
    <div class="coverrow"><div class="mini" id="m-prev">${cover(g)}</div>
      <div class="col"><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" id="m-up">${ic("image")}Escolher da galeria</button><button type="button" class="btn ghost sm" id="m-rm">${ic("trash")}Remover</button></div>
        <input type="text" id="m-cover" value="${esc(g.cover_url)}" placeholder="ou cole o link de uma imagem" aria-label="Link da capa"><span class="hint" id="m-cmsg">A capa é recortada em formato pôster.</span></div></div>
    <label>Nome<input type="text" id="m-name" value="${esc(g.name)}"></label>
    <div class="f2"><label>Status<select id="m-status">${STATUS.map(s => `<option${s === g.status ? " selected" : ""}>${s}</option>`).join("")}</select></label>
      <label>Experiência<select id="m-exp"><option value="">—</option>${EXPS.map(s => `<option${s === expSel(g.exp) ? " selected" : ""}>${s}</option>`).join("")}</select><input id="m-exp-o" class="exo" maxlength="24" placeholder="Qual experiência? (ex.: Nostálgico)" value="${g.exp && !EXPS.includes(g.exp) ? esc(g.exp) : ""}"${expSel(g.exp) === "Outros" ? "" : " hidden"}></label></div>
    <div class="f2"><label>Nota (0 a 10)<input type="number" id="m-rating" min="0" max="10" step="0.5" value="${g.rating ?? ""}" inputmode="decimal"></label>
      <label>Plataforma<select id="m-plat"><option value="">—</option>${PLATS.map(s => `<option${s === g.platform ? " selected" : ""}>${s}</option>`).join("")}</select></label></div>
    <div class="f2"><label>Gênero<input type="text" id="m-genre" value="${esc(g.genre)}"></label><label>Ano<input type="text" id="m-year" value="${esc(g.year)}" inputmode="numeric"></label></div>
    <div class="f2"><label>Horas jogadas<input type="number" id="m-hours" min="0" step="0.5" value="${g.hours ?? ""}" inputmode="decimal" placeholder="${g.playtime ? "média: " + g.playtime + " h" : "ex.: 42"}"></label>
      <label>Zerado em<input type="date" id="m-fin" value="${g.finished_at ? dayLocal(g.finished_at) : ""}"></label></div>
    <label>Sua avaliação<textarea id="m-review" rows="3" maxlength="500" placeholder="Escreva uma pequena análise sobre o jogo">${esc(g.review)}</textarea></label>
    <label>Observações<input type="text" id="m-notes" value="${esc(g.notes)}"></label>
    <div class="toggles">
      <label class="tg"><input type="checkbox" id="m-fav"${id && favs.includes(id) ? " checked" : ""}>${ic("heart")}Favorito</label>
      <label class="tg"><input type="checkbox" id="m-cur"${id && profile && profile.now_playing === id ? " checked" : ""}>${ic("play")}Jogo do momento</label>
      <label class="tg"><input type="checkbox" id="m-wish"${g.wishlist ? " checked" : ""}>${ic("bookmark")}Lista de desejos</label>
    </div></div>
  <div class="acts">${id ? `<button class="btn danger left" id="m-del">${ic("trash")}Remover jogo</button>` : ""}<button class="btn ghost" data-close>Cancelar</button><button class="btn" id="m-save">Salvar</button></div>`);
  modalShell.draft = id ? null : { rawg_id: draft.rawg_id ?? null, steam_id: draft.steam_id ?? null, metacritic: draft.metacritic ?? null, playtime: draft.playtime ?? null, price: draft.price ?? null };
  if (!matchMedia("(pointer:coarse)").matches) $("#m-name").focus();
}
function refreshPrev() { const g = { name: $("#m-name").value, cover_url: $("#m-cover").value.trim() }; $("#m-prev").innerHTML = cover(g) }
async function doSave() {
  if (busy) return;
  const box = $("#modal .f"), id = box.dataset.id, r = $("#m-rating").value, fin = $("#m-fin").value;
  const data = { name: $("#m-name").value.trim(), status: $("#m-status").value, exp: $("#m-exp").value === "Outros" ? ($("#m-exp-o").value.trim().slice(0, 24) || "Outros") : $("#m-exp").value, rating: r === "" ? null : Math.min(10, Math.max(0, Number(r))), platform: $("#m-plat").value, genre: $("#m-genre").value.trim(), year: $("#m-year").value.trim(), notes: $("#m-notes").value.trim(), review: $("#m-review").value.trim() || null, cover_url: $("#m-cover").value.trim() || null, wishlist: $("#m-wish").checked, hours: num($("#m-hours").value) };
  if (fin) data.finished_at = new Date(fin + "T12:00:00").toISOString(); else if (data.status !== "Finalizado") data.finished_at = null;
  if (!id && modalShell.draft) { for (const [k, v] of Object.entries(modalShell.draft)) if (v != null) data[k] = v }
  if (!data.name) { toast("Informe o nome do jogo."); $("#m-name").focus(); return }
  if (data.hours != null && data.hours < 0) { toast("As horas não podem ser negativas."); return }
  if (!id && games.some(x => norm(x.name) === norm(data.name) && (x.platform || "") === (data.platform || "")) && !doSave.dupOk) { doSave.dupOk = true; toast("Esse jogo já está na sua biblioteca nessa plataforma. Clique em Salvar de novo para adicionar mesmo assim."); return }
  doSave.dupOk = false;
  busy = true; const b = $("#m-save"); b.disabled = true; b.textContent = "Salvando…";
  try {
    let gid = id;
    if (id) await save(id, data); else { const ins = await create(data); if (!ins) return; gid = ins.id }
    const wantFav = $("#m-fav").checked, wantCur = $("#m-cur").checked;
    let favs = ((profile && profile.favorites) || []).filter(x => gameById(x)), patch = {};
    if (wantFav && !favs.includes(gid)) { if (favs.length >= 5) toast("Você já tem 5 favoritos. Remova um no perfil."); else { favs = [...favs, gid]; patch.favorites = favs } }
    if (!wantFav && favs.includes(gid)) { patch.favorites = favs.filter(x => x !== gid) }
    if (wantCur) patch.now_playing = gid; else if (profile && profile.now_playing === gid) patch.now_playing = null;
    if (Object.keys(patch).length) await saveProfile(patch);
    closeModal();
    const ng = gameById(gid); if (!id && ng && (ng.wishlist || ng.status === "Não comprado") && !isConsole(ng.platform)) refreshPrices(false, gid);
  } finally { busy = false; const b2 = $("#m-save"); if (b2) { b2.disabled = false; b2.textContent = "Salvar" } }
}

document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-pe-aba]"); if (!b) return; $$("[data-pe-aba]").forEach(x => x.setAttribute("aria-selected", String(x === b))); $$("[data-pe-p]").forEach(x => { x.hidden = x.dataset.peP !== b.dataset.peAba }); const m = b.closest(".modal"); if (m) m.scrollTop = 0 });
function openProfileEditor(aba) {
  const p = profile || {};
  pe = { avatar: semEnf(p.avatar) || "preset:p1", banner: semEnf(p.banner), favorites: ((p.favorites) || []).filter(x => gameById(x)).slice(0, 5) };
  const abas = [["sobre", "Sobre mim"], ["visual", "Foto e banner"], ["jogos", "Jogos"], ...(window.PFX && !ehConv() ? [["vit", "Destaques"]] : []), ...(caps.pub ? [["priv", "Privacidade"]] : [])], ab = abas.some(x => x[0] === aba) ? aba : "sobre", P = k => `class="f pe-p" data-pe-p="${k}"${k === ab ? "" : " hidden"}`;
  if (window.PFX) pe.vit = PFX.meu();
  modalShell(`<h2>Editar perfil</h2><p class="sub">@${esc(uname())}${p.tag ? " #" + esc(p.tag) : ""}</p>
  <div class="subtabs pe-abas" role="tablist">${abas.map(([k, n]) => `<button role="tab" aria-selected="${k === ab}" data-pe-aba="${k}">${n}</button>`).join("")}</div>
  <div ${P("sobre")}>
    <div class="pe-av"><button type="button" class="av md av-edit" id="pe-av" aria-label="Escolher foto">${avatar(pe.avatar)}<span class="av-cam">${ic("camera")}</span></button>
      <div style="display:grid;gap:8px"><button class="btn ghost sm" id="pe-up">${ic("image")}Escolher foto da galeria</button><span class="hint">Você pode recortar antes de salvar.</span></div></div>
    <label>Nickname<input type="text" id="pe-nick" maxlength="30" value="${esc(p.nickname || "")}" placeholder="${esc(uname())}"></label>
    <label>Etiqueta<input type="text" id="pe-lab" maxlength="60" value="${esc(hm.lab[user.id] || "")}" placeholder="Uma frase curta sobre você"><span class="hint">Aparece embaixo do seu nome nas publicações.</span></label>
    <label>Biografia<textarea id="pe-bio" rows="3" maxlength="200" placeholder="Conte um pouco sobre você como gamer">${esc(p.bio || "")}</textarea></label>
  </div>
  <div ${P("visual")}>
    <button type="button" class="pe-prov" data-provador><img src="loja/a-festeiro.webp" alt=""><span><b>Personalizar</b><small>Mascotes, molduras, efeitos e tudo o que você tem da loja, com prévia na hora.</small></span>${ic("chev")}</button>
    <div><div class="fld" style="margin-bottom:6px">Fotos básicas</div><div class="presets" id="pe-presets">${PRESETS.map(x => `<button type="button" data-preset="${x.k}" aria-label="Avatar ${x.k}" aria-pressed="${pe.avatar === "preset:" + x.k}"><div class="av-preset" style="background:${x.bg}">${ic(x.icon)}</div></button>`).join("")}</div></div>
    <div><div class="fld" style="margin-bottom:6px">Banner <span class="hint">sem banner, usamos a capa do jogo do momento</span></div><div class="pe-ban" id="pe-ban" style="${pe.banner ? `background-image:url('${cssUrl(pe.banner)}')` : ""}"></div>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn ghost sm" id="pe-bup">${ic("image")}Escolher banner da galeria</button><button class="btn ghost sm" id="pe-brm">${ic("trash")}Remover</button></div></div>
  </div>
  <div ${P("jogos")}>
    <label>Jogo do momento<select id="pe-cur"><option value="">Automático (jogando agora)</option>${sorted(games, "name").map(g => `<option value="${g.id}"${p.now_playing === g.id ? " selected" : ""}>${esc(g.name)}</option>`).join("")}</select></label>
    <div><div class="fld" style="margin-bottom:6px">Jogos favoritos <span class="hint" id="pe-count"></span></div>
      <span class="inp" style="margin-bottom:8px">${ic("search")}<input type="search" id="pe-q" placeholder="Filtrar jogos"></span><div class="picker" id="pe-list"></div></div>
  </div>
  ${window.PFX && !ehConv() ? `<div ${P("vit")} id="pe-vit">${PFX.editor()}</div>` : ""}
  ${caps.pub ? `<div ${P("priv")}><div class="pubbox"><label class="tg"><input type="checkbox" id="pe-pub"${p.is_public ? " checked" : ""}>${ic("globe")}Perfil público</label>
      <span class="hint">Qualquer pessoa com o link vê seu perfil, Acervo, favoritos, tier list e jogos zerados. A lista de desejos e as observações não aparecem.</span>
      <span class="bar" style="margin:0"><input type="text" readonly value="${esc(shareUrl(uname()))}" class="grow" id="pe-link" aria-label="Link do perfil"><button class="btn ghost sm" data-act="copy-link">Copiar link</button></span></div></div>` : ""}
  <div class="acts pe-acts"><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="pe-save">Salvar perfil</button></div>`, true);
  renderPicker();
}
function renderPicker() {
  const q = norm($("#pe-q").value);
  $("#pe-count").textContent = `${pe.favorites.length}/5 selecionados`;
  const list = sorted(games, "name").filter(g => !q || norm(g.name).includes(q));
  $("#pe-list").innerHTML = list.map(g => `<label class="pk"><input type="checkbox" data-pk="${g.id}"${pe.favorites.includes(g.id) ? " checked" : ""}><span class="mini">${cover(g)}</span><span>${esc(g.name)}</span></label>`).join("") || `<div class="empty" style="padding:16px">Nenhum jogo encontrado.</div>`;
}
async function peImage(kind) {
  const url = await pickAndUpload(kind); if (!url || !pe) return;
  if (kind === "avatar") { pe.avatar = url; $("#pe-av").innerHTML = avatar(url) + `<span class="av-cam">${ic("camera")}</span>`; for (const b of $$("#pe-presets button")) b.setAttribute("aria-pressed", "false") }
  else { pe.banner = url; $("#pe-ban").style.backgroundImage = `url('${cssUrl(url)}')` }
  toast("Imagem pronta. Clique em Salvar perfil.");
}
async function copyText(t, msg = "Link copiado.") {
  try { await navigator.clipboard.writeText(t); toast(msg) }
  catch (e) { const i = document.createElement("textarea"); i.value = t; document.body.append(i); i.select(); try { document.execCommand("copy") } catch (e2) { } i.remove(); toast(msg) }
}
async function shareProfile() {
  const url = shareUrl(uname());
  if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: `Perfil de ${nick()} no Jogos Enzola`, url }); return } catch (e) { if (e.name === "AbortError") return } }
  copyText(url);
}

/* ---------- CSV ---------- */
const CSV_COLS = ["n", "name", "status", "exp", "rating", "platform", "genre", "year", "hours", "finished_at", "review", "notes", "wishlist", "tier", "cover_url"];
const CSV_ALIAS = { "n": "n", "no": "n", "numero": "n", "name": "name", "nome": "name", "jogo": "name", "titulo": "name", "status": "status", "situacao": "status", "exp": "exp", "experiencia": "exp", "rating": "rating", "nota": "rating", "platform": "platform", "plataforma": "platform", "genre": "genre", "genero": "genre", "year": "year", "ano": "year", "hours": "hours", "horas": "hours", "finished at": "finished_at", "finished_at": "finished_at", "zerado em": "finished_at", "review": "review", "avaliacao": "review", "analise": "review", "notes": "notes", "observacoes": "notes", "obs": "notes", "wishlist": "wishlist", "lista de desejos": "wishlist", "desejo": "wishlist", "tier": "tier", "cover url": "cover_url", "cover_url": "cover_url", "capa": "cover_url" };
function toCSV() {
  const q = v => { v = v == null ? "" : String(v); return /[",;\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v };
  return "﻿" + [CSV_COLS.join(","), ...sorted(games, "n").map(g => CSV_COLS.map(c => q(c === "finished_at" && g[c] ? dayLocal(g[c]) : g[c])).join(","))].join("\r\n");
}
function parseCSV(text) {
  text = text.replace(/^﻿/, "");
  const first = text.split(/\r?\n/)[0] || "", d = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : ",";
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c }
    else if (c === '"') q = true;
    else if (c === d) { row.push(f); f = "" }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = "" }
    else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row) }
  return rows.filter(r => r.some(x => x.trim() !== ""));
}
function exportCSV() {
  if (!games.length) { toast("Sua biblioteca está vazia."); return }
  const blob = new Blob([toCSV()], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `jogos-enzola-${uname()}-${dayLocal()}.csv`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`${games.length} jogos exportados.`);
}
async function importCSV(file) {
  let rows;
  try { rows = parseCSV(await file.text()) } catch (e) { toast("Não consegui ler esse arquivo."); return }
  if (rows.length < 2) { toast("A planilha precisa de um cabeçalho e pelo menos uma linha."); return }
  const head = rows[0].map(h => CSV_ALIAS[norm(h)] || null);
  if (!head.includes("name")) { toast("Não achei a coluna “nome” (ou “name”) na planilha."); return }
  const have = new Set(games.map(g => norm(g.name)));
  let n = games.reduce((m, g) => Math.max(m, g.n || 0), 0), skipped = 0;
  const out = [];
  for (const r of rows.slice(1)) {
    const o = {}; head.forEach((k, i) => { if (k) o[k] = (r[i] ?? "").trim() });
    if (!o.name) continue;
    if (have.has(norm(o.name))) { skipped++; continue }
    have.add(norm(o.name));
    const st = STATUS.find(s => norm(s) === norm(o.status)) || "Não iniciado";
    const ex = EXPS.find(s => norm(s) === norm(o.exp)) || "";
    const rating = num(String(o.rating || "").replace(",", "."));
    const fin = o.finished_at && !isNaN(new Date(o.finished_at)) ? new Date(o.finished_at.length === 10 ? o.finished_at + "T12:00:00" : o.finished_at).toISOString() : (st === "Finalizado" ? new Date().toISOString() : null);
    const row = { n: ++n, name: o.name.slice(0, 200), status: st, exp: ex, rating: rating == null ? null : Math.min(10, Math.max(0, rating)), platform: o.platform || "", genre: o.genre || "", year: o.year || "", notes: o.notes || "", review: o.review || null, cover_url: /^https?:/.test(o.cover_url || "") ? o.cover_url : null, wishlist: /^(1|true|sim|s|x|yes)$/i.test(o.wishlist || ""), tier: TIERS.some(t => t[0] === (o.tier || "").toUpperCase()) ? o.tier.toUpperCase() : null, finished_at: fin, hours: num(String(o.hours || "").replace(",", ".")) };
    if (row.tier) row.tier_order = n;
    if (row.rating != null || row.review) row.rated_at = new Date().toISOString();
    out.push(clean(row));
  }
  if (!out.length) { toast(skipped ? `Nada novo: os ${skipped} jogos já estavam na biblioteca.` : "Nenhuma linha válida encontrada."); return }
  const { data, error } = await sb.from("games").insert(out).select();
  if (error) { toast("Erro ao importar. Confira o arquivo e tente de novo."); return }
  games.push(...data); render();
  toast(`${data.length} ${data.length === 1 ? "jogo importado" : "jogos importados"}${skipped ? `, ${skipped} já estavam na biblioteca` : ""}.`);
}

/* ---------- perfil público ---------- */
async function showPublic(u) {
  $("#auth").hidden = true; $("#app").hidden = true; $("#pub").hidden = false; hideSplash();
  const cta = $("#pub-cta"); cta.textContent = user ? "Voltar ao meu perfil" : "Criar meu perfil"; cta.setAttribute("href", user ? "#perfil" : "#entrar");
  const el = $("#pub-body");
  el.innerHTML = hippoLoad("Carregando o perfil…", "big");
  if (!sb) { el.innerHTML = `<div class="panel empty"><b>Site sem configuração</b>Configure o Supabase no config.js.</div>`; return }
  const { data, error } = await sb.rpc("public_profile", { uname: u.toLowerCase() });
  const p = data && data.profile;
  if (error || !p) { el.innerHTML = `<div class="panel empty" style="margin-top:40px"><b>Perfil não encontrado</b>O usuário @${esc(u)} não existe ou deixou o perfil privado.</div>`; return }
  const gs = data.games || [], by = id => gs.find(g => g.id === id);
  const cur = by(p.now_playing) || gs.find(g => g.status === "Jogando");
  const favs = (p.favorites || []).map(by).filter(Boolean).slice(0, 5);
  const fin = gs.filter(g => g.status === "Finalizado");
  const { avg } = statsOf(gs);
  const tiers = TIERS.map(([t, c]) => [t, c, gs.filter(g => g.tier === t).sort((a, b) => (a.tier_order || 0) - (b.tier_order || 0))]).filter(x => x[2].length);
  document.title = `${p.nickname || p.username} · Jogos Enzola`;
  el.innerHTML = `${tpfHTML(p.banner)}${bannerHTML(p, cur)}</div>
  ${pfTopo({ foto: `<div class="av lg">${avatar(p.avatar)}</div>`, nome: nmHTML(p), un: `@${esc(p.username)}${p.tag ? ` <span class="idtag">#${esc(p.tag)}</span>` : ""}`, extra: movTag(p.user_id), bio: p.bio ? `<p class="bio">${esc(p.bio)}</p>` : "",
    nums: [[`<b data-frn="${p.user_id}">·</b>`, "amigos"], [pfN(gs.length), gs.length === 1 ? "jogo" : "jogos"], [pfN(fin.length), fin.length === 1 ? "zerado" : "zerados"], avg !== "—" && [pfN(pfNota(avg)), "média"]] })}
  <div class="blk pub-acv" hidden><div class="blk-h"><h3>🗂️ Acervo</h3></div><div id="acv-pub" class="acv"></div></div>
  <div class="pub-grid">
    ${cur ? `<div class="blk"><div class="blk-h"><h3>${ic("play")}Jogando agora</h3></div><div class="now nohover"><div class="poster">${cover(cur)}</div><div class="now-b"><span class="k">Jogando agora</span><span class="t">${esc(cur.name)}</span><span class="m">${[cur.platform, cur.genre, cur.year].filter(Boolean).map(esc).join(" · ")}</span>${cur.review ? `<span class="q">“${esc(cur.review)}”</span>` : ""}</div></div></div>` : ""}
    ${favs.length ? `<div class="blk"><div class="blk-h"><h3>${ic("heart")}Favoritos</h3></div><div class="favgrid">${favs.map((g, i) => `<div class="fav"><div class="poster"><span class="rank">${i + 1}</span>${cover(g)}</div><div class="n">${esc(g.name)}</div><div class="r">${g.exp ? esc(g.exp) : ""}${g.rating != null ? " · " + rateTxt(g) : ""}</div></div>`).join("")}</div></div>` : ""}
    ${tiers.length ? `<div class="blk"><div class="blk-h"><h3>${ic("layers")}Tier list</h3></div>${tiers.map(([t, c, l]) => `<div class="tier"><div class="lab${labCls(tierNm(t, p.tier_names))}" style="background:${c}"><span>${esc(tierNm(t, p.tier_names))}</span></div><div class="zone">${l.map(g => `<div class="tcw"><div class="tc" title="${esc(g.name)}">${cover(g)}</div><span class="tcn">${esc(g.name)}</span></div>`).join("")}</div></div>`).join("")}</div>` : ""}
    ${fin.length ? `<div class="blk"><div class="blk-h"><h3>${ic("trophy")}Zerados · ${fin.length}</h3></div><div class="grid">${fin.map(g => `<div class="card"><div class="poster">${cover(g)}</div><div class="t">${esc(g.name)}</div><div class="meta">${g.rating != null ? "Nota " + rateTxt(g) : ""}</div></div>`).join("")}</div></div>` : ""}
  </div>`;
  if (typeof frnFill === "function") frnFill(el);
  loadJs("acervo.js").then(async () => { const box = $("#acv-pub"); if (!box) return; await ACV.mount(box, p.user_id, !!(user && user.id === p.user_id)); if (box.querySelector(".acv-grid")) box.closest(".pub-acv").hidden = false }, () => { });
}

/* ---------- login ---------- */
function hideSplash() { const s = $("#splash"); if (s && !s.hidden) { s.classList.add("out"); setTimeout(() => s.hidden = true, 350) } }
function showAuth(show, msg) {
  $("#pub").hidden = true; $("#auth").hidden = !show; $("#app").hidden = show; hideSplash(); if (show && typeof cvTem === "function") cvTem(); if (show && typeof voltaMostra === "function") { voltaMostra(); if (window.jeDatas) jeDatas.entrada() }
  if (msg !== undefined) { const m = $("#auth-msg"); m.textContent = msg; m.className = "auth-msg" }
  updateInstallUI();
}
/* Cada conta usa um e-mail interno do próprio site (usuario@jogos-enzola.vercel.app). Ele só identifica a conta: ninguém recebe nada nele.
   Antes era usuario@gmail.com, um endereço que podia ser de outra pessoa. */
const MAIL_DOMAIN = "jogos-enzola.vercel.app";
function emailFor(u) {
  const b = String(CFG.EMAIL_BASE || "").trim();
  if (/^[^@\s+]+@[^@\s]+\.[^@\s]+$/.test(b)) { const [l, d] = b.split("@"); return `${l}+${u}@${d}` }
  return `${u}@${MAIL_DOMAIN}`;
}
/* A senha já apareceu em vazamentos? Só os 5 primeiros caracteres do hash saem do aparelho (haveibeenpwned.com). Sem internet ou com erro, deixa passar. */
async function pwLeaked(p) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 3500);
  try {
    const h = [...new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(p)))].map(x => x.toString(16).padStart(2, "0")).join("").toUpperCase();
    const r = await fetch("https://api.pwnedpasswords.com/range/" + h.slice(0, 5), { signal: ac.signal, referrerPolicy: "no-referrer" });
    if (!r.ok) return false;
    return (await r.text()).split("\n").some(l => { const [s, n] = l.trim().split(":"); return s === h.slice(5) && +n > 0 });
  } catch (e) { return false } finally { clearTimeout(t) }
}
async function onSession(session, ev) {
  const was = user && user.id;
  user = session ? session.user : null; sessionKnown = true;
  if (!user) { games = []; profile = null; settingsBase = null; loaded = false; if (typeof walletReset === "function") walletReset(); if (typeof lg !== "undefined") lg = null; socialReset(); route(); return }
  if (was === user.id) return;
  if (typeof cfgRecovery !== "undefined") cfgRecovery = null; if (typeof mp !== "undefined") { mp.last = null; mp.gl = {}; mp.n++ } if (typeof cvMenu === "function") cvMenu();
  /* primeira entrada do dia: começa pelo feed (links diretos, como post, convite, grupo e campeonato, continuam valendo) */
  try { const k = "dia-ini:" + user.id, d = new Date().toLocaleDateString("sv-SE"), h = location.hash.slice(1); if (localStorage.getItem(k) !== d) { localStorage.setItem(k, d); if (!h || h !== "salas" && h !== "pacote" && TABS.includes(h)) history.replaceState(history.state, "", "#inicio") } } catch (e) { }
  loaded = false; route(); await loadAll(); if (typeof moEntra === "function") moEntra(); if (typeof corSync === "function") corSync(); socialStart();
  if (typeof lbAdMaybe === "function") setTimeout(lbAdMaybe, 700);   // anúncio do LABUM Awards logo depois de entrar
  if (newSignup) { newSignup = false; setTimeout(() => offerRecoveryCode(true), 600) }
  else if (afterRecovery) { afterRecovery = false; setTimeout(() => offerRecoveryCode("troca"), 600) }   // o código usado não vale mais: já entrega outro
  else if (typeof rcConfere === "function") setTimeout(rcConfere, 2500);
  maybeShowInstallBar();
}

/* ---------- navegação ---------- */
function route() {
  let h = location.hash.slice(1); try { h = decodeURIComponent(h) } catch (e) { h = h.replace(/%(?![0-9a-f]{2})/gi, "") }   // link com % solto não pode travar o site
  if (h.startsWith("u/") && h.length > 2) { showPublic(h.slice(2)); return }
  document.title = "Jogos Enzola";
  if (!sessionKnown) return;
  const cv = h.startsWith("convite/") ? h.slice(8).toLowerCase() : null;   // convite de grupo: sem login, espera a pessoa entrar
  if (!user) { if (cv && typeof slCvGuarda === "function") slCvGuarda(cv); showAuth(true); return }
  showAuth(false); const pend = cv || (typeof slCvPend === "function" ? slCvPend() : null);
  if (pend) { history.replaceState(history.state, "", "#salas"); show("salas"); slCvAbre(pend); return }
  show(h);
}
/* abas pesadas: o arquivo só é baixado quando a pessoa abre a aba pela primeira vez */
const lazyJs = {};
function loadJs(src) { return lazyJs[src] || (lazyJs[src] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = src + "?v=" + (window.APP_V || "1"); s.onload = res; s.onerror = () => { delete lazyJs[src]; s.remove(); rej(new Error(src)) }; document.head.appendChild(s) })) }
async function lazyTab(id, files, done) {
  const el = $("#" + id); if (el && !el.dataset.lz) el.innerHTML = typeof hippoLoad === "function" ? hippoLoad("Abrindo…") : "<p class='muted'>Abrindo…</p>";
  try { for (const f of files) await loadJs(f) } catch (e) { if (el) el.innerHTML = `<div class="panel empty"><b>Não consegui abrir agora</b>Confira a internet e tente de novo.<button class="btn" style="margin-top:10px" onclick="show('${id}')">Tentar de novo</button></div>`; return }
  if (tab === id) done();
}
/* o que só os minigames usam é baixado depois que a primeira tela já apareceu (ver o fim do index.html) */
const lateOk = () => !window.jeLate || window.jeLate.ok;
function show(h) {
  let [t, ...rest] = h.split("/"); routeArg = rest.join("/");
  if (!lateOk() && ["idiomas", "minigames", "trocas", "duelo"].includes(t)) {
    const el = $("#idiomas"); for (const s of $$("main.wrap > section")) s.hidden = s.id !== "idiomas"; $("#cat-nav").hidden = $("#jg-hero").hidden = true;
    for (const b of $$("nav.tabs button")) b.dataset.tab === "idiomas" ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
    el.innerHTML = hippoLoad("Abrindo os minigames…");
    window.jeLate.go().then(() => { if (location.hash.slice(1) === h || !location.hash) route() }, () => { el.innerHTML = `<div class="panel empty"><b>Não consegui abrir os minigames</b>Confira a internet e tente de novo.<br><button class="btn sm" type="button" onclick="route()">Tentar de novo</button></div>` });
    return;
  }
  if (TAB_ALIAS[t] && !TABS.includes(t)) { const to = TAB_ALIAS[t](); if (t === "minigames" && routeArg && typeof hubGo === "function") { hubGo(routeArg, true); routeArg = "" } t = to }
  if (t === "post" && /^[0-9a-f-]{36}$/i.test(routeArg)) { if (typeof hm !== "undefined") hm.focus = routeArg; t = "inicio"; routeArg = "" }   // link de notificação: abre o post
  if (t === "pc") { t = "pacote"; routeArg = "pc" + (routeArg ? "/" + routeArg : "") }   // o Montador de PC mudou para as Ferramentas
  if (t === "loja") { const i = routeArg; t = "inicio"; routeArg = ""; history.replaceState(history.state, "", "#inicio"); if (typeof lojaLink === "function") lojaLink(i) }   // aviso de pacote de dupla
  if (t === "trocas") { mgTab = "album"; window.xfOpenInbox = true; t = "idiomas" }
  if (t === "duelo") { mgTab = "arcade"; if (typeof arSel !== "undefined") arSel = "cards"; if (typeof cg !== "undefined") { cg.view = "menu"; cg.pv = null } t = "idiomas" }
  if (t === "amigos" && typeof sl !== "undefined") { sl.home = true; t = "salas" }   // aba Amigos virou o início de "Grupos"
  const prev = tab;
  tab = (t === "jogo" && routeArg) || (t === "amigo" && routeArg) ? t : TABS.includes(t) ? t : "inicio";
  const hl = tab === "movimento" ? "inicio" : tab === "amigo" || tab === "amigos" ? "salas" : CAT_SUBS.includes(tab) ? "catalogo" : tab;
  const cn = $("#cat-nav"); cn.hidden = !CAT_SUBS.includes(tab) || tab === "esportes" || tab === "filmes";
  const jh = $("#jg-hero"); if (jh) { jh.hidden = !CAT_SUBS.includes(tab); if (!jh.hidden && typeof jgHero === "function") jgHero(tab) }
  const jm = $("#jg-mode"); if (jm) { for (const b of jm.querySelectorAll("[data-jg]")) { const on = b.dataset.jg === (tab === "esportes" ? "sp" : tab === "filmes" ? "fm" : "vg"); b.classList.toggle("on", on); on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current") } }
  if (CAT_SUBS.includes(tab) && tab !== "esportes" && tab !== "filmes") lsSet("jogos-vg", tab);
  for (const b of cn.querySelectorAll("[data-sub]")) { const on = b.dataset.sub === tab; b.classList.toggle("on", on); on ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); if (on && !cn.hidden) requestAnimationFrame(() => { try { b.scrollIntoView({ block: "nearest", inline: "center" }) } catch (e) { } }) }
  for (const b of $$("nav.tabs button")) b.dataset.tab === hl ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  $("#who-btn").classList.toggle("on", tab === "perfil" || tab === "config");
  for (const s of $$("main.wrap > section")) s.hidden = s.id !== tab;
  if (CAT_SUBS.includes(tab)) lsSet("jogos-sub", tab);
  if (tab === "filmes") { closeMenus(); if (typeof fmRender === "function") fmRender(routeArg); else lazyTab("filmes", ["filmes.js"], () => fmRender(routeArg)); window.scrollTo({ top: 0 }); return }
  if (tab === "moderacao") { closeMenus(); if (typeof mzRender === "function") mzRender(routeArg); else lazyTab("moderacao", ["moderacao.js"], () => mzRender(routeArg)); window.scrollTo({ top: 0 }); return }
  if (tab === "esportes") { closeMenus(); if (typeof spRender === "function") spRender(routeArg); else lazyTab("esportes", ["esportes.js"], () => spRender(routeArg)); window.scrollTo({ top: 0 }); return }
  if (tab !== "pacote" && typeof pkStop === "function") pkStop();
  if (tab === "pacote") { closeMenus(); if (typeof pkRender === "function") pkRender(routeArg); window.scrollTo({ top: 0 }); return }
  if (tab === "idiomas") { renderLingo(); window.scrollTo({ top: 0 }); if (window.xfOpenInbox) { window.xfOpenInbox = false; if (typeof xfStart === "function") { xf.st = { step: "inbox" }; xfRender(); xfLoad() } } return }
  closeMenus();
  if (tab !== "salas" && typeof slLeaveTab === "function") slLeaveTab();
  if (typeof slPill === "function") slPill();
  if (tab === "salas") { slOpen(); window.scrollTo({ top: 0 }); return }
  if (tab === "amigos" && user) loadFriends();
  if (tab === "desejos" && loaded) refreshPrices(false);
  if (tab === "jogo") { openGame(routeArg); window.scrollTo({ top: 0 }); return }
  if (tab === "amigo") { openFriendPage(routeArg); window.scrollTo({ top: 0 }); return }
  if (tab === "inicio" && typeof hm !== "undefined" && !hm.focus) hm.only = null;
  if (tab === "inicio" && prev !== "inicio" && typeof hm !== "undefined" && hm.loaded) hmLoad(true);
  render(); if (prev !== tab || tab !== "perfil") window.scrollTo({ top: 0 });
}
function render() {
  if ($("#app").hidden) return;
  $("#who-av").innerHTML = avatar(profile && profile.avatar); $("#who-name").textContent = nick();
  const w = $("#sn-wish"); if (w) { const n = loaded ? wishlist().length : 0; w.textContent = n || ""; w.hidden = !n }
  if (tab === "idiomas" || tab === "moderacao") return;
  if (tab === "inicio") renderHome(); else if (tab === "movimento") renderMovimento(); else if (tab === "perfil") renderProfile(); else if (tab === "catalogo") renderCatalog(); else if (tab === "galeria") renderGallery();
  else if (tab === "amigos") renderFriends(); else if (tab === "tier") renderTier(); else if (tab === "desejos") renderWishlist();
  else if (tab === "config") renderConfig(); else if (tab === "jogo") renderGameIfLibraryChanged(); else if (tab === "amigo") renderFriendPage(); else renderSummary();
}
function closeMenus() {
  $("#menu").hidden = true; $("#who-btn").setAttribute("aria-expanded", "false");
  $("#npanel").hidden = true; $("#bell").setAttribute("aria-expanded", "false"); $("#mpanel").hidden = true; $("#msgs").setAttribute("aria-expanded", "false");
}

/* ---------- eventos ---------- */
document.addEventListener("click", async e => {
  const t = e.target, c = s => t.closest(s); let b;
  if (b = c("[data-reload-all]")) { b.disabled = true; loadTry = 0; await reloadAll(); if (b.isConnected) b.disabled = false; return }
  if (!c("#menu") && !c("#who-btn") && !$("#menu").hidden) { $("#menu").hidden = true; $("#who-btn").setAttribute("aria-expanded", "false") }
  if (!c("#npanel") && !c("#bell") && !$("#npanel").hidden) { $("#npanel").hidden = true; $("#bell").setAttribute("aria-expanded", "false") }
  if (!c("#mpanel") && !c("#msgs") && !$("#mpanel").hidden) { $("#mpanel").hidden = true; $("#msgs").setAttribute("aria-expanded", "false") }
  if (b = c("nav.tabs button")) {
    // "Jogos" volta para a última seção usada (Catálogo, Galeria, Tier List…); tocar de novo leva ao Catálogo
    if (b.hasAttribute("data-jogos")) { const last = lsGet("jogos-sub"); location.hash = CAT_SUBS.includes(tab) ? "catalogo" : (CAT_SUBS.includes(last) ? last : "catalogo"); return }
    // "Minigames": estando dentro de um jogo, volta para a tela de seleção
    if (b.dataset.tab === "idiomas" && tab === "idiomas" && typeof hubHome === "function") { hubHome(); return }
    location.hash = b.dataset.tab; return }
  if (c("#who-btn")) { const m = $("#menu"); m.hidden = !m.hidden; $("#who-btn").setAttribute("aria-expanded", String(!m.hidden)); return }
  if (c("#theme-btn")) { closeMenus(); setTheme(curTheme() === "light" ? "dark" : "light"); return }
  if (c("#logout")) { closeMenus(); await pushLogout(); await sb.auth.signOut(); location.hash = ""; return }
  if (b = c("[data-jg]")) { location.hash = b.dataset.jg === "sp" ? "esportes" : b.dataset.jg === "fm" ? "filmes" : (lsGet("jogos-vg") || "catalogo"); return }
  if (b = c("[data-go]")) { closeMenus(); const h = b.dataset.go; if (location.hash.slice(1) === h) route(); else location.hash = h; return }
  if (b = c("[data-prices]")) { openPrices(b.dataset.prices); return }
  if (b = c("[data-refresh-price]")) { const id = b.dataset.refreshPrice, inModal = !!c(".modal"); await refreshPrices(true, id); if (inModal && $("#modal .modal")) openPrices(id); return }
  if (b = c("[data-target-save]")) { const v = num($("#tp").value); await save(b.dataset.targetSave, { target_price: v }); toast(v == null ? "Preço-alvo removido." : `Preço-alvo salvo: ${money(v, "BRL")}.`); closeModal(); return }
  if (b = c("[data-open]")) { openForm(b.dataset.open); return }
  if (b = c("[data-act]")) {
    const a = b.dataset.act;
    if (a === "edit-profile") openProfileEditor((c("[data-pe-ir]") || { dataset: {} }).dataset.peIr); else if (a === "add") openSearch();
    else if (a === "manual") { const q = $("#s-q"); openForm(null, { ...(modalShell.preset || {}), name: q ? q.value.trim() : "" }) }
    else if (a === "copy-link") copyText($("#pe-link").value);
    else if (a === "copy-id") copyText(`${uname()}#${profile.tag}`, "ID copiado. Seus amigos podem buscar por ele.");
    else if (a === "share-profile") shareProfile();
    else if (a === "quick-avatar") quickImage("avatar");
    else if (a === "quick-banner") quickImage("banner");
    else if (a === "clear-cat") { fStatus = ""; $("#q").value = ""; $("#plat").value = ""; render() }
    else if (a === "install") { closeMenus(); installApp() }
    return;
  }
  if (c("#add")) { openSearch(); return }
  if (c("#add-wish") || c("#add-wish2")) { openSearch({ wishlist: true, status: "Não comprado" }); return }
  if (c("#wl-refresh")) { refreshPrices(true); return }
  if (c("#wl-pdf")) { exportWishlistPDF(); return }
  if (c("#tier-img")) { exportTier(); return }
  if (c("#tier-ren")) { tierRenameOpen(); return }
  if (c("#tn-reset")) { $$("#tn-form input").forEach(i => i.value = ""); return }
  if (c("#csv-out")) { exportCSV(); return }
  if (c("#csv-in")) { $("#csv-file").click(); return }
  if (b = c("[data-bought]")) { save(b.dataset.bought, { wishlist: false, status: "Não iniciado" }); toast("Movido para o catálogo como “Não iniciado”."); return }
  if (b = c("#fchips .chip")) { fStatus = b.dataset.f; render(); return }
  if (b = c("#gchips .chip")) { gStatus = b.dataset.g; render(); return }
  if (b = c("#tchips .chip")) { if (b.dataset.t === "__clear") { if (selected) setTier(selected, null); selected = null } else tStatus = b.dataset.t; render(); return }
  if (b = c("#tier [data-tc]")) { selected = selected === b.dataset.tc ? null : b.dataset.tc; renderTier(); return }
  if (b = c("#tier .zone")) { if (selected) { setTier(selected, b.dataset.tier || null); selected = null } return }
  /* modal */
  if ((t.hasAttribute && t.hasAttribute("data-ovl2"))) { closeModal2(); return }
  if (t.hasAttribute && t.hasAttribute("data-ovl") || c("[data-close]")) { if (c("#modal2")) closeModal2(); else closeModal(); return }
  if (c("#s-go")) { runSearch(); return }
  if (b = c("[data-pick]")) { const s = found[+b.dataset.pick]; openForm(null, { ...(modalShell.preset || {}), ...s }); return }
  if (c("#m-save")) { doSave(); return }
  if (c("#m-up")) { const url = await pickAndUpload("cover"); if (url && $("#m-cover")) { $("#m-cover").value = url; refreshPrev(); $("#m-cmsg").textContent = "Capa enviada." } return }
  if (c("#m-rm")) { $("#m-cover").value = ""; refreshPrev(); return }
  if (c("#m-del")) { const d = c("#m-del"); if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = "Confirmar remoção"; return } await removeGame($("#modal .f").dataset.id); closeModal(); return }
  if (b = c("[data-preset]")) { pe.avatar = "preset:" + b.dataset.preset; $("#pe-av").innerHTML = avatar(pe.avatar) + `<span class="av-cam">${ic("camera")}</span>`; for (const x of $$("#pe-presets button")) x.setAttribute("aria-pressed", x === b); return }
  if (b = c("[data-equip-skin]")) { const id = b.dataset.equipSkin; if (!pe || typeof skinHas !== "function" || !skinHas(id)) return;
    pe.avatar = "skin:" + id; $("#pe-av").innerHTML = avatar(pe.avatar) + `<span class="av-cam">${ic("camera")}</span>`; for (const x of $$("#pe-presets button")) x.setAttribute("aria-pressed", "false")
    toast("Equipado. Clique em Salvar perfil."); return }
  if (b = c("[data-equip-pack]")) { const [kind, id] = b.dataset.equipPack.split(":"); if (!pe || typeof skinHas !== "function" || !skinHas(id)) return;
    if (kind !== "banner") { pe.avatar = "skin:" + id; $("#pe-av").innerHTML = avatar(pe.avatar) + `<span class="av-cam">${ic("camera")}</span>`; for (const x of $$("#pe-presets button")) x.setAttribute("aria-pressed", "false") }
    if (kind !== "avatar") { pe.banner = "skin:" + id; $("#pe-ban").style.backgroundImage = `url('${cssUrl(pe.banner)}')` }
    toast("Equipado. Clique em Salvar perfil."); return }
  if (b = c("[data-equip]")) { const [kind, k] = b.dataset.equip.split(":"); if (!pe || !rewardsHas(k)) return;
    if (kind === "avatar") { pe.avatar = "reward:" + k; $("#pe-av").innerHTML = avatar(pe.avatar) + `<span class="av-cam">${ic("camera")}</span>`; for (const x of $$("#pe-presets button")) x.setAttribute("aria-pressed", "false") }
    else { pe.banner = "reward:" + k; $("#pe-ban").style.backgroundImage = `url('${cssUrl(pe.banner)}')` }
    toast("Equipado. Clique em Salvar perfil."); return }
  if (c("#pe-up") || c("#pe-av")) { peImage("avatar"); return }
  if (c("#pe-bup") || c("#pe-ban")) { peImage("banner"); return }
  if (c("#pe-brm")) { pe.banner = ""; $("#pe-ban").style.backgroundImage = ""; return }
  if (c("#pe-save")) {
    if (busy) return; busy = true;
    const patch = { nickname: $("#pe-nick").value.trim() || null, bio: $("#pe-bio").value.trim() || null, avatar: pe.avatar, banner: pe.banner || null, favorites: pe.favorites, now_playing: $("#pe-cur").value || null };
    if (pe.vit && window.PFX && JSON.stringify(pe.vit) !== JSON.stringify(PFX.meu())) patch.settings = { ...((profile && profile.settings) || {}), vit: pe.vit };
    if ($("#pe-pub")) patch.is_public = $("#pe-pub").checked;
    if ($("#pe-lab") && !(await labSalva($("#pe-lab").value))) { busy = false; return }
    const ok = await saveProfile(patch);
    busy = false; if (ok) { closeModal(); toast(patch.is_public && !(profile && profile.is_public === false) ? "Perfil salvo." : "Perfil salvo.") } return;
  }
});
document.addEventListener("change", e => {
  const s = e.target;
  if (s.id === "m-exp") { const o = $("#m-exp-o"); if (o) { o.hidden = s.value !== "Outros"; if (!o.hidden) o.focus() } return }
  if (s.matches(".row input.exo")) { save(s.closest(".row").dataset.id, { exp: s.value.trim().slice(0, 24) || "Outros" }); return }
  if (s.matches(".row select[data-f]")) save(s.closest(".row").dataset.id, { [s.dataset.f]: s.value });
  else if (s.id === "sort" || s.id === "plat") render();
  else if (s.id === "wl-sort") { wlSort = s.value; render() }
  else if (s.id === "csv-file" && s.files[0]) { importCSV(s.files[0]); s.value = "" }
  else if (s.id === "m-status" && s.value === "Finalizado" && !$("#m-fin").value) $("#m-fin").value = dayLocal();
  else if (s.matches("[data-pk]")) {
    const id = s.dataset.pk;
    if (s.checked) { if (pe.favorites.length >= 5) { s.checked = false; toast("Você pode escolher até 5 favoritos."); return } pe.favorites.push(id) }
    else pe.favorites = pe.favorites.filter(x => x !== id);
    $("#pe-count").textContent = `${pe.favorites.length}/5 selecionados`;
  }
});
document.addEventListener("input", e => {
  const id = e.target.id;
  if (id === "q") renderCatalog();
  else if (id === "gq") renderGallery();
  else if (id === "wq") renderWishlist();
  else if (id === "pe-q") renderPicker();
  else if (id === "m-cover" || id === "m-name") refreshPrev();
  else if (id === "s-q") { clearTimeout(searchTimer); if (e.target.value.trim().length >= 3) searchTimer = setTimeout(runSearch, 450) }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if ($("#modal2").innerHTML) { closeModal2(); return }
    if (!$("#gsearch").hidden) { closeGlobalSearch(); return }
    if ($("#modal").innerHTML) { closeModal(); return }
    closeMenus();
  }
  if (e.key === "Enter" && e.target.id === "s-q") { e.preventDefault(); clearTimeout(searchTimer); runSearch() }
});

/* arrastar e soltar (tier list) */
let dragId = null;
document.addEventListener("dragstart", e => { const b = e.target.closest && e.target.closest("#tier [data-tc]"); if (b) { dragId = b.dataset.tc; e.dataTransfer.setData("text/plain", dragId); e.dataTransfer.effectAllowed = "move" } });
document.addEventListener("dragover", e => { const z = e.target.closest && e.target.closest("#tier .zone"); if (z && dragId) { e.preventDefault(); for (const o of $$(".zone.over")) if (o !== z) o.classList.remove("over"); z.classList.add("over") } });
document.addEventListener("dragleave", e => { const z = e.target.closest && e.target.closest(".zone"); if (z && !z.contains(e.relatedTarget)) z.classList.remove("over") });
document.addEventListener("drop", e => { const z = e.target.closest && e.target.closest("#tier .zone"); if (!z || !dragId) return; e.preventDefault(); z.classList.remove("over"); const bf = e.target.closest("[data-tc]"); setTier(dragId, z.dataset.tier || null, bf && bf.dataset.tc !== dragId ? bf.dataset.tc : null); dragId = null; selected = null });
document.addEventListener("dragend", () => { dragId = null; for (const o of $$(".zone.over")) o.classList.remove("over") });
window.addEventListener("hashchange", route);

/* ---------- início (depois que todos os arquivos carregaram) ---------- */
function boot() {
  applyLocalPrefs();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(r => {
    // procura versão nova do site ao abrir e ao voltar para o app (ícones, notificações e correções chegam mais rápido)
    r.update().catch(() => { });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => { }) });
    // versão nova do site publicada com o app aberto: oferece atualizar (sem perder o que está na tela de surpresa)
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!had || document.getElementById("upd-bar")) return;
      const b = document.createElement("div"); b.id = "upd-bar"; b.className = "upd-bar"; b.setAttribute("role", "status");
      b.innerHTML = `<span>✨ Saiu uma versão nova do site.</span><button class="btn sm" type="button">Atualizar</button><button class="iconbtn" type="button" aria-label="Agora não">✕</button>`;
      b.querySelector(".btn").onclick = () => location.reload(); b.querySelector(".iconbtn").onclick = () => b.remove();
      document.body.appendChild(b);
    });
  }).catch(() => { });
  if (!window.supabase && CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("COLE_AQUI")) { sessionKnown = true; authSemBanco(); return }
  if (!window.supabase || !CFG.SUPABASE_URL || CFG.SUPABASE_URL.includes("COLE_AQUI")) {
    sessionKnown = true; showAuth(true, "Configure o endereço e a chave do Supabase no arquivo config.js."); return;
  }
  sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { global: { fetch: sbFetch } });
  sb.auth.onAuthStateChange((ev, session) => { setTimeout(() => { if (ev === "PASSWORD_RECOVERY") toast("Defina sua nova senha em Configurações."); onSession(session, ev) }, 0) });
  sb.auth.getSession().then(({ data }) => { if (!data.session && !sessionKnown) onSession(null) });
  route();
}
window.addEventListener("DOMContentLoaded", boot);
