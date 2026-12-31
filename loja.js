/* =====================================================================
   Enzolingo — Enzola Coins (pontos) e loja de skins do mascote
   Goiabas vêm das lições, do desafio de 60 s, da meta diária e do Show do Enzolão.
   ===================================================================== */
const LG_SKINS = [
  { id: "classico", kind: "hip", name: "Enzola", img: "hipopotamo.webp", price: 0 },
  { id: "festeiro", kind: "hip", name: "Festeiro", img: "loja/h-festeiro.webp", price: 600 },
  { id: "chef", kind: "hip", name: "Chef", img: "loja/h-chef.webp", price: 600 },
  { id: "fone", kind: "hip", name: "DJ de fone", img: "loja/h-fone.webp", price: 600 },
  { id: "pirata", kind: "hip", name: "Pirata", img: "loja/h-pirata.webp", price: 600 },
  { id: "cauboi", kind: "hip", name: "Caubói", img: "loja/h-cauboi.webp", price: 1500 },
  { id: "mago", kind: "hip", name: "Mago", img: "loja/h-mago.webp", price: 1500 },
  { id: "cavalheiro", kind: "hip", name: "Cavalheiro", img: "loja/h-cavalheiro.webp", price: 4000 },
  { id: "heroi", kind: "hip", name: "Super-herói", img: "loja/h-heroi.webp", price: 4000 },
  { id: "cruzeirense", kind: "hip", name: "Enzola Cruzeirense", img: "loja/h-cruzeirense.webp", price: 4000 },
  { id: "rei", kind: "hip", name: "Enzola King", img: "loja/h-rei.webp", price: 10000 },
  { id: "dourado", kind: "hip", name: "Hipopótamo de ouro", img: "loja/h-dourado.webp", price: 10000 },
  { id: "ff", kind: "hip", name: "Enzola Free Fire", img: "loja/h-ff.webp", price: 0, group: true, lock: "Meta de grupo · 2000 pts" },
  { id: "ave", kind: "hip", name: "Enzola Pássaro", img: "loja/h-ave.webp", price: 0, group: true, lock: "Conclua todo o Enzolingo" },
  { id: "colecionador", kind: "hip", name: "Colecionador", img: "loja/h-colecionador.webp", price: 0, group: true, lock: "Complete o álbum de hipopótamos" },
  { id: "presidente", kind: "hip", name: "Enzola Presidente", img: "loja/h-presidente.webp", price: 0, group: true, lock: "Vença o Enzola Presidente" },
  { id: "palhaco", kind: "hip", name: "Enzola Palhaço", img: "loja/h-palhaco.webp", price: 0, group: true, lock: "Ofensiva de 7 dias" },
  { id: "formado", kind: "hip", name: "Enzola Formado", img: "loja/h-formado.webp", price: 0, group: true, lock: "Conclua um nível inteiro de Matérias pra Estudo" },
  { id: "esportista", kind: "hip", name: "Enzola Esportista", img: "loja/h-esportista.webp", price: 0, group: true, lock: "Faça 300 pontos em palpites no ano (Jogos › Esportes)" },
  { id: "noel", kind: "hip", name: "Enzola Noel", img: "loja/h-noel.webp", price: 0, group: true, season: true, lock: "Evento de Natal (18 a 25/12)" },
  { id: "reveillon", kind: "hip", name: "Enzola Réveillon", img: "loja/h-reveillon.webp", price: 0, group: true, season: true, lock: "Evento de Réveillon (29/12 a 4/1)" },
  { id: "folia", kind: "hip", name: "Enzola Folião", img: "loja/h-folia.webp", price: 0, group: true, season: true, lock: "Evento de Carnaval" },
  { id: "coelho", kind: "hip", name: "Enzola Coelho", img: "loja/h-coelho.webp", price: 0, group: true, season: true, lock: "Evento de Páscoa" },
  { id: "caipira", kind: "hip", name: "Enzola Caipira", img: "loja/h-caipira.webp", price: 0, group: true, season: true, lock: "Evento de Festa Junina (18 a 24/6)" },
  { id: "crianca", kind: "hip", name: "Enzola Criança", img: "loja/h-crianca.webp", price: 0, group: true, season: true, lock: "Evento do Dia das Crianças (6 a 12/10)" },
  { id: "bruxo", kind: "hip", name: "Enzola Bruxo", img: "loja/h-bruxo.webp", price: 0, group: true, season: true, lock: "Evento de Halloween (25 a 31/10)" },
  { id: "boia", kind: "hip", name: "Enzola na Boia", img: "loja/h-boia.webp", price: 0, group: true, season: true, lock: "Evento do Dia do Hipopótamo (13 a 17/2)" },
  { id: "flores", kind: "hip", name: "Enzola das Flores", img: "loja/h-flores.webp", price: 0, group: true, season: true, lock: "Evento do Dia da Mulher (4 a 8/3)" },
  { id: "paixao", kind: "hip", name: "Enzola Apaixonado", img: "loja/h-paixao.webp", price: 0, group: true, season: true, lock: "Evento do Dia dos Namorados (8 a 12/6)" },
  { id: "gamer", kind: "hip", name: "Enzola Gamer", img: "loja/h-gamer.webp", price: 0, group: true, season: true, lock: "Evento do Dia do Gamer (25 a 29/8)" },
  { id: "brasil", kind: "hip", name: "Enzola do Brasil", img: "loja/h-brasil.webp", price: 0, group: true, season: true, lock: "Evento da Independência (3 a 7/9)" },
  { id: "aniversario", kind: "hip", name: "Enzola Aniversariante", img: "loja/h-aniversario.webp", price: 0, group: true, season: true, lock: "Evento do Enzola Day (10 a 14/9)" },
  { id: "c10", kind: "chr", name: "Zé goiaba", img: "convite/c10.jpg", price: 600 },
  { id: "c1", kind: "chr", name: "Cão do zap", img: "convite/c1.jpg", price: 600 },
  { id: "c11", kind: "chr", name: "Cachorro sábio", img: "convite/c11.jpg", price: 600 },
  { id: "c17", kind: "chr", name: "Gatinho", img: "convite/c17.jpg", price: 600 },
  { id: "c14", kind: "chr", name: "Lata roxa", img: "convite/c14.jpg", price: 600 },
  { id: "c2", kind: "chr", name: "Galo de casaco", img: "convite/c2.jpg", price: 600 },
  { id: "c9", kind: "chr", name: "Cavalo chique", img: "convite/c9.jpg", price: 600 },
  { id: "c13", kind: "chr", name: "Vaca esperta", img: "convite/c13.jpg", price: 600 },
  { id: "c3", kind: "chr", name: "Leão", img: "convite/c3.jpg", price: 1500 },
  { id: "c15", kind: "chr", name: "Veadinho", img: "convite/c15.jpg", price: 1500 },
  { id: "c4", kind: "chr", name: "Canguru Roger", img: "convite/c4.jpg", price: 1500 },
  { id: "c6", kind: "chr", name: "Pica-pau", img: "convite/c6.jpg", price: 1500 },
  { id: "c12", kind: "chr", name: "paiN Alpha", img: "convite/c12.jpg", price: 1500 },
  { id: "x-pato", kind: "chr", name: "Pato Josefo", img: "cards/x-pato.webp", price: 600 },
  { id: "x-hamster", kind: "chr", name: "Hamster na câmera", img: "cards/x-hamster.webp", price: 600 },
  { id: "x-lagartixa", kind: "chr", name: "Calango do Mica", img: "cards/x-lagartixa.webp", price: 1500 },
  { id: "x-padre", kind: "chr", name: "Hulk Padre", img: "cards/x-padre.webp", price: 1500 },
  { id: "lobo", kind: "chr", name: "Lobo José", img: "loja/c-lobo.webp", price: 4000 },
  { id: "c16", kind: "chr", name: "CJ", img: "convite/c16.jpg", price: 4000 },
];
/* itens avulsos: ícone (avatar), banner e cor do site. O preço que vale é o do banco (tabela shop_items). Não saem em baú. */
const LG_ITENS = [
  ...[["raio", "Raio", 300], ["fogo", "Fogo", 300], ["coracao", "Coração", 300], ["lua", "Lua", 300], ["fantasma", "Fantasma", 300], ["dado", "Dado", 300], ["goiaba", "Goiaba", 750], ["planeta", "Planeta", 750], ["foguete", "Foguete", 750], ["caveira", "Caveira", 750], ["trofeu", "Troféu", 2000], ["diamante", "Diamante", 2000]].map(([i, n, p]) => ({ id: "i-" + i, kind: "ico", name: n, price: p })),
  ...[["mar", "Mar aberto", 750], ["floresta", "Floresta", 750], ["cidade", "Cidade à noite", 750], ["estadio", "Estádio", 750], ["lava", "Vulcão", 2000], ["retro", "Pôr do sol retrô", 2000], ["aurora", "Aurora boreal", 2000], ["galaxia", "Galáxia", 5000]].map(([i, n, p]) => ({ id: "f-" + i, kind: "ban", name: n, price: p })),
  ...[["laranja", "Laranja", 8000, "#1D1008", "#AE5509", "#EA740C"], ["verde", "Verde", 8000, "#06170C", "#108544", "#2DB664"], ["turquesa", "Turquesa", 8000, "#031718", "#0D8187", "#11AFB6"], ["roxo", "Roxo", 8000, "#170E24", "#864BD2", "#AB7DF3"], ["rosa", "Rosa", 8000, "#200B15", "#C1297E", "#E766A5"], ["vermelho", "Vermelho", 8000, "#1F0D0C", "#CD272F", "#F26761"], ["grafite", "Grafite", 10000, "#10131A", "#6B7280", "#939AA6"], ["ouro", "Ouro", 15000, "#171307", "#8D6D02", "#BE9300"]].map(([i, n, p, c0, c1, c2]) => ({ id: "t-" + i, kind: "cor", name: n, price: p, c: [c0, c1, c2] })),
];
const itemOf = id => LG_ITENS.find(x => x.id === id) || null, itemNome = id => ((LG_SKINS.find(x => x.id === id) || itemOf(id)) || { name: id }).name;
const skinAvatarSrc = id => { const it = itemOf(id); if (it) return it.kind === "ico" ? `loja/a-${id}.webp` : null; const s = LG_SKINS.find(x => x.id === id); return s ? (s.kind === "hip" ? `loja/a-${s.id}.webp` : s.img) : null };
/* raridade (só visual): pela forma de conseguir e pelo preço */
const RAR_MIN = { ico: [2000, 750], ban: [2000, 750] };   // ícones e banners custam menos: a régua deles é outra
const skinRar = s => { if (s.season) return ["ev", "Evento"]; if (s.group) return ["ex", "Exclusiva"]; const [ep, ra] = RAR_MIN[s.kind] || [4000, 1500], le = RAR_MIN[s.kind] ? 5000 : 10000; return s.price >= le ? ["le", "Lendária"] : s.price >= ep ? ["ep", "Épica"] : s.price >= ra ? ["ra", "Rara"] : s.price > 0 ? ["co", "Comum"] : ["cl", "Clássica"] };
const preco = v => Number(v || 0).toLocaleString("pt-BR");
const skinOf = id => LG_SKINS.find(s => s.id === id) || LG_SKINS[0];
const skinHas = id => id === "classico" || !!(lg && lg.skins && lg.skins[id]);
function lgSkinImg() {
  const sk = skinOf(lg && lg.skin), own = skinHas(sk.id) ? sk : LG_SKINS[0];
  return `<img class="lgh-img${own.kind === "chr" ? " chr" : ""}" src="${own.img}" alt="" draggable="false">`;
}
const gbI = (cls = "") => `<img class="gb-i ${cls}" src="loja/coin.webp" alt="Enzola Coins">`;
/* ---------- carteira no servidor ----------
   Enzola Coins, skins, fotos do álbum e baús ficam na tabela "wallets" do Supabase. O site só mostra:
   ganhar, comprar, abrir baú, apostar e trocar passam por funções do banco, com limites por jogada e por dia.
   lg.goiabas / lg.skins / lg.album / lg.cx viram um espelho do que veio do servidor. */
const W = { ok: false, data: null, loading: null, missing: false };
const ECON_KEYS = ["goiabas", "skins", "album", "cx", "chests", "free", "bauWelcome", "xf", "freeLeft"];
function walletMirror(s) {
  const w = W.data; if (!w || !s) return s;
  s.goiabas = w.coins | 0; s.skins = { ...(w.skins || {}) }; s.album = { ...(w.album || {}) }; s.cx = { ...(w.chests || {}) };
  s.freeLeft = w.free_left; s.chests = 0; s.bauWelcome = true;
  return s;
}
function walletApply(w) { if (!w || typeof w !== "object" || !("coins" in w)) return; W.data = w; W.ok = true; lg = lg || lgLoad(); walletMirror(lg); try { lsSet(lgKey(), lg) } catch (e) { } corSync() }
const walletMsg = e => /does not exist|Could not find the function|schema cache/i.test((e && e.message) || "") ? "Falta rodar o migracao.sql no Supabase (carteira)." : String((e && e.message) || "Não deu certo agora. Tente de novo.").replace(/^.*?ERROR:\s*/, "");
function walletLoad(force) {
  if (!user || !sb) return Promise.resolve(null);
  if (W.loading && !force) return W.loading;
  W.loading = sb.rpc("wallet_get").then(({ data, error }) => {
    if (error) { W.missing = /does not exist|Could not find the function|schema cache/i.test(error.message || ""); return null }
    walletApply(data); return data;
  }, () => null).finally(() => { setTimeout(() => { W.loading = null }, 0) });
  return W.loading;
}
function walletReset() { W.ok = false; W.data = null; W.loading = null; W.missing = false; corPinta("") }
/* ---------- cor do site: comprada na loja, guardada na conta (settings.cor) e no aparelho (para já abrir pintado) ---------- */
let corProva = "";
function corPinta(c) { const h = document.documentElement; if (c) h.dataset.cor = c; else delete h.dataset.cor; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(h).getPropertyValue("--bg").trim() || "#0B1129" }
const corAtual = () => { const c = (typeof profile !== "undefined" && profile && profile.settings && profile.settings.cor) || ""; return c && skinHas("t-" + c) ? c : "" };
function corSync() { if (corProva || !W.ok || typeof profile === "undefined" || !profile) return; const c = corAtual(); try { c ? localStorage.setItem("cor", c) : localStorage.removeItem("cor") } catch (e) { } corPinta(c) }
async function corUsa(c) {
  if (c && !skinHas("t-" + c)) return; corProva = ""; const settings = { ...((profile && profile.settings) || {}), cor: c };
  if (await saveProfile({ settings })) { corSync(); toast(c ? `Cor ${itemOf("t-" + c).name.toLowerCase()} aplicada no site.` : "Voltou para o azul original.") } if ($("#lgs-ovl")) lgShopRender(); if (typeof tab !== "undefined" && tab === "config") renderConfig();
}
const corEscolha = () => { const at = corAtual(), L = LG_ITENS.filter(x => x.kind === "cor" && skinHas(x.id)); return `<div class="cor-sw" role="group" aria-label="Cor do site"><button data-cor-usa="" style="--c:#3D66DF" aria-pressed="${!at}" aria-label="Azul original" title="Azul original"></button>${L.map(x => `<button data-cor-usa="${x.id.slice(2)}" style="--c:${x.c[1]}" aria-pressed="${at === x.id.slice(2)}" aria-label="${x.name}" title="${x.name}"></button>`).join("")}</div>` };
/* chama uma função da carteira; devolve a resposta (ou null com aviso) e já atualiza o saldo na tela */
async function walletCall(fn, args, opts = {}) {
  if (!user || !sb) return null;
  const { data, error } = await sb.rpc(fn, args || {});
  if (error) { if (!opts.quiet) toast(walletMsg(error)); return null }
  const w = data && data.wallet ? data.wallet : data && typeof data === "object" && "coins" in data ? data : null;
  if (w) walletApply(w);
  return data;
}
const walletRefresh = () => { if (typeof AK !== "undefined" && AK.aberto()) return; if (typeof tab !== "undefined" && tab === "idiomas" && !$("#lg-lesson") && !$("#alb-ovl") && !$("#sh-ovl") && typeof renderLingo === "function") renderLingo(); if ($("#lgs-ovl") && typeof lgShopRender === "function") lgShopRender() };
/* ---------- ganhar Enzola Coins ----------
   Tudo passa por ganhaMoedas: o servidor confere o limite do jogo e o teto do dia (moedas.sql) e soma os pontos do grupo.
   Se a internet cair no fim da partida, as moedas ficam numa fila neste aparelho e entram quando a conexão volta (a ref impede pagar duas vezes). */
function grpLog(pts) { try { if (sb && user && pts > 0) sb.rpc("group_log", { p_points: Math.min(100, Math.round(pts)) }).then(() => { if (typeof fr !== "undefined" && fr) fr.gloaded = false }, () => {}) } catch (e) {} }
const FILA_K = () => "w-fila:" + user.id, filaLe = () => { const f = lsGet(FILA_K()); return Array.isArray(f) ? f : [] };
const semRede = e => navigator.onLine === false || /failed to fetch|networkerror|network request|load failed|fetch failed|timeout|aborted/i.test((e && e.message) || "");
const limAviso = (source, lim) => { const k = "w-lim:" + user.id, d = new Date().toLocaleDateString("sv-SE"), o = lsGet(k) || {}, id = lim === "teto" ? "teto" : source; if (o.d !== d) { o.d = d; o.v = [] } if (o.v.includes(id)) return; o.v.push(id); lsSet(k, o); toast(lim === "teto" ? "Você chegou ao teto de moedas de hoje. Amanhã tem mais!" : `Limite de hoje atingido${typeof moNome === "function" && moNome(source) ? ` em ${moNome(source)}` : " neste jogo"}. Os outros jogos continuam dando moedas.`) };
async function ganhaMoedas(source, n, o = {}) {
  n = Math.round(n || 0); if (!user || !sb || n <= 0) return null; const dono = user.id, ref = String(o.ref || source + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
  let r; try { r = await sb.rpc("wallet_earn", { p_source: source, p_coins: n, p_ref: ref }) } catch (e) { r = { error: e } }
  if (!user || user.id !== dono) return null;
  if (r.error) {
    if (semRede(r.error) && !o.semFila) { const f = filaLe(); if (!f.some(x => x.r === ref && x.s === source)) { f.push({ s: source, n, r: ref, t: Date.now(), g: o.group !== false }); lsSet(FILA_K(), f.slice(-60)) } toast(`Sem internet: ${n} moedas guardadas. Elas entram quando a conexão voltar.`); return { fila: true, got: 0 } }
    if (/does not exist|Could not find the function|schema cache/i.test(r.error.message || "")) W.missing = true;
    return null;
  }
  const d = r.data || {}; if (d.wallet) walletApply(d.wallet);
  if (d.grp) { if (typeof fr !== "undefined" && fr && d.got > 0) fr.gloaded = false } else if (o.group !== false && d.got > 0) grpLog(d.got);   // sem o moedas.sql, os pontos do grupo ainda saem daqui
  if (!o.quieto && d.lim && d.lim !== "ja") limAviso(source, d.lim); if (typeof moMudou === "function") moMudou();
  return d;
}
let filaVai = false;
async function filaPaga() {
  if (filaVai || !user || !sb || navigator.onLine === false || !filaLe().length) return; filaVai = true; let tot = 0; const dono = user.id;
  try {
    for (const x of filaLe()) {
      if (!user || user.id !== dono) break;
      if (Date.now() - x.t < 7 * 864e5) { const { data, error } = await sb.rpc("wallet_earn", { p_source: x.s, p_coins: x.n, p_ref: x.r }); if (error && semRede(error)) break; if (data) { tot += data.got || 0; if (data.wallet) walletApply(data.wallet); if (!data.grp && x.g && data.got > 0) grpLog(data.got) } }
      if (user && user.id === dono) lsSet(FILA_K(), filaLe().filter(y => y.r !== x.r || y.s !== x.s));
    }
  } catch (e) { } filaVai = false; if (tot) { toast(`Entraram ${tot} moedas que estavam guardadas.`); walletRefresh() }
}
addEventListener("online", () => setTimeout(filaPaga, 1500)); setInterval(() => { if (!document.hidden) filaPaga() }, 60e3);
function lgAward(n, source = "lingo", opts = {}) {
  if (!user || !n || n < 0) return 0;
  lg = lg || lgLoad();
  if (W.missing) { if (opts.group !== false) grpLog(n); lg.goiabas = (lg.goiabas || 0) + n; lgSave(true); return n }   // banco ainda sem a carteira
  lgSave(true);   // salva as estatísticas do jogo; o saldo só muda quando o servidor confirma
  ganhaMoedas(source, n, opts).then(d => {
    if (!d) { walletLoad(true).then(walletRefresh); return } if (d.fila) return;
    if (d.got > n) { const k = "x2:" + new Date().toDateString(); if (!lsGet(k)) { lsSet(k, 1); toast(`🪙 Fim de semana em dobro: entraram ${d.got} moedas.`) } }
    walletRefresh();
  });
  return n;
}

let lgsTab = "hip";
function lgShopBox() { let b = $("#lgs-ovl"); if (!b) { b = document.createElement("div"); b.id = "lgs-ovl"; b.className = "lgs-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Loja de skins"); document.body.append(b); document.documentElement.classList.add("lg-open") } return b }
function lgShopClose() { if (corProva) { corProva = ""; corPinta(corAtual()) } const b = $("#lgs-ovl"); if (b) b.remove(); document.documentElement.classList.remove("lg-open"); if (tab === "idiomas") renderLingo() }
function lgShopRender() {
  lg = lg || lgLoad(); skinSync(); const bal = lg.goiabas || 0;
  const IT = { ico: "Ícones", ban: "Banners", cor: "Cores do site" }, avulso = lgsTab in IT, list = avulso ? [] : LG_SKINS.filter(s => s.kind === lgsTab), rol = $("#lgs-ovl .lgs"), top = rol ? rol.scrollTop : 0;
  lgShopBox().innerHTML = `<div class="lgs"><button class="iconbtn lgs-x" data-lgs-close aria-label="Fechar a loja">${ic("x")}</button>
    <header class="lgs-h"><div class="lgs-t"><h2>${ic("store")}Loja</h2><p class="muted">Skins, ícones, banners e cores para o site.</p></div>
      <div class="lgs-bal" aria-label="Seu saldo">${gbI("big")}<b>${preco(bal)}</b></div></header>
    ${lgPrev()}
    ${typeof metaHTML === "function" ? metaHTML(1) : ""}
    <div class="lgs-ev">${typeof seCard === "function" ? seCard() : ""}</div>
    ${typeof chestShopHTML === "function" ? chestShopHTML(bal) : ""}
    <div class="lgs-tabs" role="tablist"><button role="tab" aria-selected="${lgsTab === "hip"}" data-lgs-tab="hip">🦛 Hipopótamo</button><button role="tab" aria-selected="${lgsTab === "chr"}" data-lgs-tab="chr">🫧 Personagens</button>${Object.entries(IT).map(([k, n]) => `<button role="tab" aria-selected="${lgsTab === k}" data-lgs-tab="${k}">${n}</button>`).join("")}</div>
    ${avulso ? lgItens(bal) : ""}
    ${avulso ? "" : `<p class="muted lgs-how">Cada skin é um pacote de foto e banner para o seu perfil. O mascote dos jogos acompanha.</p>`}<div class="lgs-grid"${avulso ? " hidden" : ""}>${list.map(sk => {
      const own = skinHas(sk.id), on = noPerfil(sk.id), can = bal >= sk.price;
      const [rk, rn] = skinRar(sk);
      return `<div class="lgs-card r-${rk}${on ? " on" : ""}${own ? " own" : ""}"><div class="lgs-img${sk.kind === "chr" ? " chr" : ""}">${!own && !sk.group && typeof metaBt === "function" ? metaBt(sk.id) : ""}<span class="lgs-rar r-${rk}">${rn}</span><img src="${sk.img}" alt="" loading="lazy"></div><b>${esc(sk.name)}</b>
        <div class="lgs-pack" title="O pacote inclui skin, avatar e banner"><img src="${skinAvatarSrc(sk.id)}" alt="" class="pk-av"><img src="loja/b-${sk.id}.webp" alt="" class="pk-ban" loading="lazy"></div>
        ${on ? `<span class="lgs-eq">${ic("check")}Equipado</span>` : own ? `<button class="btn sm" data-lgs-equip="${sk.id}">Equipar</button>` : sk.group ? `<span class="lgs-lock">🔒 ${esc(sk.lock || "Conquista especial")}</span>` : `<button class="btn sm lgs-buy${can ? "" : " lack"}" data-lgs-buy="${sk.id}" aria-label="Comprar ${esc(sk.name)} por ${sk.price} Enzola Coins">${gbI()}${preco(sk.price)}</button>`}
        ${sk.price > 0 && !sk.group && typeof xfStart === "function" ? `<button class="btn ghost sm lgs-gift" data-xf="giftskin:${sk.id}" aria-label="Presentear um amigo com ${esc(sk.name)}">🎁 Presentear</button>` : ""}</div>`;
    }).join("")}</div>
    <p class="muted lgs-how">Como ganhar Enzola Coins: missões e partidas dos minigames, lições e desafio de 60 s do Enzolingo, Show do Enzolão, missões do dia e baús. Cada jogo tem um limite por dia e há um teto geral, que dobra em fins de semana e feriados. <button class="link" data-mo="abre">Ver moedas de hoje</button></p></div>`;
  const nv = $("#lgs-ovl .lgs"); if (nv && top) nv.scrollTop = top;
}
function lgItens(bal) {
  const L = LG_ITENS.filter(x => x.kind === lgsTab), at = corAtual(), pv = profile || {};
  return `<p class="muted lgs-how">${{ ico: "O ícone vira a sua foto de perfil.", ban: "O banner fica no topo do seu perfil.", cor: "Troca o azul do site inteiro, no tema claro e no escuro. Só você vê, em todos os seus aparelhos. Dá para experimentar antes de comprar." }[lgsTab]}</p>
    ${corProva ? `<div class="lgs-prova"><span>Experimentando a cor <b>${esc(itemOf("t-" + corProva).name)}</b>. Ela sai quando você fechar a loja.</span><button class="btn ghost sm" data-cor-prova="">Parar</button></div>` : ""}
    <div class="lgs-grid${lgsTab === "ban" ? " ban" : ""}">${L.map(x => {
      const own = skinHas(x.id), v = "skin:" + x.id, on = x.kind === "ico" ? pv.avatar === v : x.kind === "ban" ? pv.banner === v : at === x.id.slice(2), [rk, rn] = skinRar(x);
      return `<div class="lgs-card r-${rk}${on ? " on" : ""}${own ? " own" : ""}">${x.kind === "cor" ? `<div class="lgs-img lgs-cor" style="--c0:${x.c[0]};--c1:${x.c[1]};--c2:${x.c[2]}">${!own && typeof metaBt === "function" ? metaBt(x.id) : ""}<i></i><span><i></i><i></i></span></div>` : `<div class="lgs-img ${x.kind}">${!own && typeof metaBt === "function" ? metaBt(x.id) : ""}<span class="lgs-rar r-${rk}">${rn}</span><img src="loja/${x.kind === "ico" ? "a" : "b"}-${x.id}.webp" alt="" loading="lazy"></div>`}<b>${esc(x.name)}</b>
        ${on ? `<span class="lgs-eq">${ic("check")}Em uso</span>${x.kind === "cor" ? `<button class="btn ghost sm" data-cor-usa="">Voltar ao azul</button>` : ""}` : own ? `<button class="btn sm" data-lgs-usa="${x.id}">Usar</button>` : `<button class="btn sm lgs-buy${bal >= x.price ? "" : " lack"}" data-lgs-item="${x.id}" aria-label="Comprar ${esc(x.name)} por ${x.price} Enzola Coins">${gbI()}${preco(x.price)}</button>${x.kind === "cor" && corProva !== x.id.slice(2) ? `<button class="btn ghost sm" data-cor-prova="${x.id.slice(2)}">Experimentar</button>` : ""}`}</div>`;
    }).join("")}</div>`;
}
async function lgItemUsa(id) { const x = itemOf(id); if (!x || !skinHas(id) || !profile) return; if (x.kind === "cor") return corUsa(id.slice(2)); if (await saveProfile({ [x.kind === "ico" ? "avatar" : "banner"]: "skin:" + id })) { toast(x.kind === "ico" ? "Ícone aplicado no perfil." : "Banner aplicado no perfil."); lgShopRender() } }
async function lgItemCompra(id) {
  const x = itemOf(id); if (!x || skinHas(id) || lgBuy.busy) return; lgBuy.busy = true;
  const art = x.kind === "cor" ? `<span style="display:block;width:64px;height:64px;border-radius:50%;background:${x.c[1]}"></span>` : `<img src="loja/${x.kind === "ico" ? "a" : "b"}-${id}.webp" alt="">`;
  try {
    const go = await buyConfirm({ title: { ico: "Comprar ícone", ban: "Comprar banner", cor: "Comprar cor do site" }[x.kind], name: x.name, art, price: x.price, note: "É seu para sempre." }); if (!go) return;
    const { data, error } = await sb.rpc("wallet_buy_item", { p_id: id }); if (error) return toast(/does not exist|Could not find the function|schema cache/i.test(error.message || "") ? "Falta rodar o loja-eventos.sql no Supabase." : walletMsg(error));
    walletApply(data); if (typeof lgBeep === "function") lgBeep("ok"); lgShopRender();
    const q = await equipPerg({ novo: true, name: x.name, art, texto: { ico: "Vira a sua foto de perfil.", ban: "Vai para o topo do seu perfil.", cor: "Troca a cor do site inteiro, só para você." }[x.kind] });
    if (q) await lgItemUsa(id); else toast(`“${x.name}” é seu! Para usar depois, toque em Usar aqui na loja.`);
  } finally { lgBuy.busy = false }
}
function lgShopOpen() { if (!user || !loaded) return; lg = lg || lgLoad(); lgShopRender() }
/* confirmação antes de gastar Enzola Coins: mostra o item, o preço, o saldo agora e o saldo depois.
   Devolve true se a pessoa confirmou. Esc / clicar fora / Cancelar = false. */
function buyConfirm({ title, name, art, price, note }) {
  return new Promise(res => {
    const bal = (W && W.data && typeof W.data.coins === "number") ? W.data.coins : ((lg && lg.goiabas) || 0), after = bal - price, coin = `<img class="gb-i" src="loja/coin.webp" alt="">`;
    const prev = document.activeElement, d = document.createElement("div"); d.className = "buyc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "buyc-t");
    d.innerHTML = `<div class="buyc-box"><h3 id="buyc-t">${esc(title || "Confirmar compra")}</h3>
      <div class="buyc-item"><div class="buyc-art">${art || ""}</div><div><b>${esc(name)}</b>${note ? `<small>${esc(note)}</small>` : ""}<span class="buyc-price">${coin}${preco(price)}</span></div></div>
      <div class="buyc-bal"><span>Seu saldo</span><b>${coin}${preco(bal)}</b><span>Depois da compra</span><b class="${after < 0 ? "neg" : ""}">${coin}${preco(after)}</b></div>
      ${after < 0 ? `<p class="buyc-err">Faltam ${preco(-after)} Enzola Coins. Jogue os minigames para ganhar mais!</p>` : ""}
      <div class="buyc-acts"><button class="btn ghost" data-buyc="0">Cancelar</button><button class="btn" data-buyc="1"${after < 0 ? " disabled" : ""}>Confirmar compra</button></div></div>`;
    document.body.appendChild(d);
    const btns = [...d.querySelectorAll("button")], ok = d.querySelector('[data-buyc="1"]');
    const done = v => { document.removeEventListener("keydown", key, true); d.classList.add("out"); setTimeout(() => d.remove(), 200); try { prev && prev.focus && prev.focus({ preventScroll: true }) } catch (e) { } res(v) };
    const key = e => { if (e.key === "Escape") { e.stopPropagation(); done(false) } else if (e.key === "Tab") { const i = btns.indexOf(document.activeElement), en = btns.filter(b => !b.disabled); if (!en.length) return; e.preventDefault(); const j = (en.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + en.length) % en.length; en[j].focus() } };
    document.addEventListener("keydown", key, true);
    d.addEventListener("click", e => { if (e.target === d) return done(false); const b = e.target.closest("[data-buyc]"); if (!b || b.disabled) return; if (b.dataset.buyc === "1") { b.disabled = true; b.textContent = "Comprando…" } done(b.dataset.buyc === "1") });
    (after < 0 ? btns[0] : ok).focus({ preventScroll: true });
  });
}
async function lgBuy(id) {
  const sk = skinOf(id); lg = lg || lgLoad();
  if (skinHas(id) || sk.group || lgBuy.busy) return;
  lgBuy.busy = true;
  const go = await buyConfirm({ title: "Comprar skin", name: sk.name, art: `<img src="${sk.img}" alt="">`, price: sk.price, note: "Pacote com foto e banner do perfil. É seu para sempre." });
  lgBuy.busy = false; if (!go) return;
  if (!W.missing) {
    if ((lg.goiabas || 0) < sk.price) { toast(`Faltam ${sk.price - (lg.goiabas || 0)} Enzola Coins para essa skin.`); return }
    lgBuy.busy = true; const d = await walletCall("wallet_buy_skin", { p_id: id }); lgBuy.busy = false; if (!d) return;
    if (typeof lgBeep === "function") lgBeep("ok"); lgShopRender(); return lgEquip(id, true);
  }
  if ((lg.goiabas || 0) < sk.price) { toast(`Faltam ${sk.price - (lg.goiabas || 0)} Enzola Coins para essa skin.`); return }
  lg.goiabas -= sk.price; lg.skins = { ...(lg.skins || {}), [id]: true }; lgSave(true);
  if (typeof lgBeep === "function") lgBeep("ok"); lgShopRender(); return lgEquip(id, true);
}
/* pergunta se quer equipar (logo depois da compra ou pelo botão Equipar). Devolve true ou false */
function equipPerg({ novo, name, art, texto }) {
  return new Promise(res => {
    const prev = document.activeElement, d = document.createElement("div"); d.className = "buyc"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "eqp-t");
    d.innerHTML = `<div class="buyc-box"><h3 id="eqp-t">${novo ? "Compra feita! Quer equipar agora?" : "Equipar"}</h3>
      <div class="buyc-item"><div class="buyc-art">${art || ""}</div><div><b>${esc(name)}</b><small>${esc(texto)}</small></div></div>
      <div class="buyc-acts"><button class="btn ghost" data-buyc="0">${novo ? "Agora não" : "Cancelar"}</button><button class="btn" data-buyc="1">Equipar</button></div></div>`;
    document.body.appendChild(d); const foco = [...d.querySelectorAll("button")];
    const done = v => { document.removeEventListener("keydown", key, true); d.classList.add("out"); setTimeout(() => d.remove(), 200); try { prev && prev.isConnected && prev.focus({ preventScroll: true }) } catch (e) { } res(v) };
    const key = e => { if (e.key === "Escape") { e.stopPropagation(); done(false) } else if (e.key === "Tab") { e.preventDefault(); foco[(foco.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + foco.length) % foco.length].focus() } };
    document.addEventListener("keydown", key, true);
    d.addEventListener("click", e => { if (e.target === d) return done(false); const b = e.target.closest("[data-buyc]"); if (b) done(b.dataset.buyc === "1") });
    d.querySelector('[data-buyc="1"]').focus({ preventScroll: true });
  });
}
/* o perfil é quem manda: equipado = está na foto do perfil. O mascote dos jogos só acompanha */
const noPerfil = id => !!profile && profile.avatar === "skin:" + id;
const skinPerfil = () => { const m = /^skin:(.+)$/.exec((profile && profile.avatar) || ""); return m && LG_SKINS.some(s => s.id === m[1]) ? m[1] : "classico" };   // sem skin na foto, os jogos usam o Enzola normal
function skinSync() { if (!profile || typeof lg === "undefined" || !lg) return; const id = skinPerfil(); if ((lg.skin || "classico") !== id) { lg.skin = id; lgSave() } }
function lgPrev() {
  const m = /^skin:(.+)$/.exec((profile && profile.avatar) || ""), x = m && (LG_SKINS.find(s => s.id === m[1]) || itemOf(m[1])), ban = profile && profile.banner ? cssUrl(profile.banner) : "";
  return `<div class="lgs-prev" style="--ban:${ban ? `url('${esc(ban)}')` : "none"}"><div class="lgs-pv chr av">${avatar(profile && profile.avatar)}</div><div><small>${x ? "Equipado agora" : "Seu perfil"}</small><b>${x ? esc(x.name) : "Nenhuma skin equipada"}</b>${x ? `<span class="lgs-rar r-${skinRar(x)[0]}">${skinRar(x)[1]}</span>` : ""}</div></div>`;
}
async function lgEquip(id, novo) {
  if (!skinHas(id) || lgEquip.busy) return; const sk = skinOf(id); lgEquip.busy = true;
  try {
    const q = await equipPerg({ novo, name: sk.name, art: `<img src="${sk.img}" alt="">`, texto: "Troca a foto e o banner do seu perfil." });
    if (!q) { if (novo) toast(`“${sk.name}” é sua! Para usar depois, toque em Equipar aqui na loja.`); return }
    const era = { avatar: profile.avatar, banner: profile.banner }, masc = lg.skin; lg.skin = id; lgSave(); const ok = await saveProfile({ avatar: "skin:" + id, banner: "skin:" + id }); if (!ok) { profile = { ...profile, ...era }; lg.skin = masc; lgSave() } if ($("#lgs-ovl")) lgShopRender();
    if (ok) toast(`“${sk.name}” equipada no seu perfil!`);
  } finally { lgEquip.busy = false }
}
document.addEventListener("click", e => {
  const c = s => e.target.closest(s); let b;
  if (c("[data-lg-shop]")) { lgShopOpen(); return }
  if (b = c("[data-cor-usa]")) { corUsa(b.dataset.corUsa); return }
  if (!$("#lgs-ovl")) return;
  if (b = c("[data-lgs-item]")) { lgItemCompra(b.dataset.lgsItem); return }
  if (b = c("[data-lgs-usa]")) { lgItemUsa(b.dataset.lgsUsa); return }
  if (b = c("[data-cor-prova]")) { corProva = b.dataset.corProva; corPinta(corProva || corAtual()); lgShopRender(); return }
  if (c("[data-lgs-close]") || e.target.id === "lgs-ovl") { lgShopClose(); return }
  if (b = c("[data-lgs-tab]")) { lgsTab = b.dataset.lgsTab; lgShopRender(); return }
  if (b = c("[data-lgs-buy]")) { lgBuy(b.dataset.lgsBuy); return }
  if (b = c("[data-lgs-equip]")) { lgEquip(b.dataset.lgsEquip); return }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#lgs-ovl") && !$("#sh-ovl")) lgShopClose() });

/* editor de perfil: skins da loja como avatar */
function skinsHTML() {
  try { lg = lg || lgLoad() } catch (e) { return "" }
  const own = LG_SKINS.filter(s => skinHas(s.id));
  return `<div class="rw-box"><div class="fld" style="margin-bottom:6px">Pacotes de skin <span class="hint">· compre na loja do Enzolingo com Enzola Coins</span></div>
    <div class="sk-row">${own.map(s => `<button type="button" class="sk-b" data-equip-pack="avatar:${s.id}" title="Avatar: ${esc(s.name)}" aria-label="Usar o avatar ${esc(s.name)}"><img src="${skinAvatarSrc(s.id)}" alt="" width="52" height="52"></button>`).join("")}</div>
    <div class="sk-row sk-ban">${own.map(s => `<button type="button" class="sk-bn" data-equip-pack="banner:${s.id}" title="Banner: ${esc(s.name)}" aria-label="Usar o banner ${esc(s.name)}"><img src="loja/b-${s.id}.webp" alt="" loading="lazy"></button>`).join("")}</div>
    <div class="sk-row">${own.map(s => `<button type="button" class="btn ghost sm" data-equip-pack="both:${s.id}">Pacote ${esc(s.name)}</button>`).join("")}</div></div>`;
}
/* botão da Loja no topo do site */
document.addEventListener("click", e => { if (e.target.closest("#shop-btn")) { if (!user || !loaded) { toast("Entre na sua conta para abrir a loja."); return } lgShopOpen() } });
