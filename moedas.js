/* Jogos Enzola — Moedas de hoje: teto do dia, limite de cada jogo, sequência de dias, baú da semana e meta de compra.
   Os números vêm do banco (moedas_hoje, em moedas.sql). Quem paga e confere é sempre o servidor. */
const MO_JOGO = { corrida: "race", termo_mais: "dueto" }, MO_NOME = { termo_mais: "Termos e Contexto", estudo: "Matérias pra Estudo", destaque: "Destaque do dia", missao: "Missões do dia", arcade: "Missões do Arcade", "eleicao-conq": "Conquistas do Presidente" }, MO_SEQ = [10, 15, 20, 25, 30, 40, 50];
const mo = { d: null, at: 0, busy: false, falta: false, uid: "" };
const moHub = s => typeof HUB !== "undefined" ? HUB.find(g => g.id === (MO_JOGO[s] || s)) : null, moNome = s => MO_NOME[s] || (moHub(s) || {}).name || "";
const moDia = () => typeof spDay === "function" ? spDay(0) : new Date().toLocaleDateString("sv-SE");
const moBarra = (v, m) => `<span class="mo-bar"><i style="transform:scaleX(${m > 0 ? Math.min(1, v / m).toFixed(3) : 0})"></i></span>`;

async function moCarrega() {
  if (!user || !sb) return null; const dono = user.id;
  try { const { data, error } = await sb.rpc("moedas_hoje"); if (!user || user.id !== dono) return null; if (error) { mo.falta = /does not exist|could not find the function|schema cache/i.test(error.message || ""); return null } mo.d = data; mo.uid = dono; mo.dia = moDia(); mo.falta = false; if (data && data.wallet) walletApply(data.wallet); moPinta(); return data } catch (e) { return null }
}
/* ganhou moedas: atualiza sem pesar (no máximo uma consulta a cada poucos segundos) */
let moT = 0; function moMudou() { clearTimeout(moT); moT = setTimeout(moCarrega, 2500) }
const moVale = () => mo.d && user && mo.uid === user.id && mo.dia === moDia();
function moChip() { if (!user || !moVale()) return ""; const d = mo.d; return `<button class="hub-hoje" data-mo="abre" aria-label="Moedas de hoje: ${preco(d.usado)} de ${preco(d.teto)}"><span>Hoje <b>${preco(d.usado)}</b> de ${preco(d.teto)}</span>${moBarra(d.usado, d.teto)}</button>` }
function moPinta() {
  const c = $(".hub-cs"); if (c) { const v = c.querySelector(".hub-hoje"), h = moChip(); if (v) v.outerHTML = h; else if (h) c.insertAdjacentHTML("afterbegin", h) }
  const p = $("#mo-painel"); if (p) p.innerHTML = moHTML();
}

/* ---------- painel ---------- */
function moHTML() {
  if (!moVale()) return mo.falta ? `<p class="muted">Esta parte começa a funcionar assim que o banco do site for atualizado.</p>` : typeof hippoLoad === "function" ? hippoLoad("Contando moedas…") : `<p class="muted">Carregando…</p>`;
  const d = mo.d, L = Object.entries(d.jogos || {}).filter(([s, x]) => !x.livre && s !== "destaque" && moNome(s)).map(([s, x]) => ({ s, u: x.u, m: x.m, f: x.u >= x.m })).sort((a, b) => a.f - b.f || b.m - b.u - (a.m - a.u)), cheio = d.usado >= d.teto;
  const li = x => { const h = moHub(x.s), k = MO_JOGO[x.s] || x.s, url = x.s === "estudo" ? "#pacote/estudo" : "#minigames/" + k; return `<li class="${x.f ? "fim" : ""}">${h ? `<img src="capas/${h.id}.webp" alt="" loading="lazy">` : `<span class="mo-ic">📚</span>`}<div><span><b>${esc(moNome(x.s))}</b><em>${x.u} de ${x.m}</em></span>${moBarra(x.u, x.m)}</div>${x.f ? `<em class="muted">Completo</em>` : `<a class="btn ghost sm" href="${url}" data-mo="ir">Jogar</a>`}</li>` };
  const seq = d.seq || {}, w = d.semana || {}, por = d.x2 ? "Fim de semana em dobro: teto maior e partidas valendo 2x" : d.feriado ? `Feriado (${d.feriado}): limites em dobro` : d.lim > 1 ? "Fim de semana: limites em dobro" : "";
  return `<div class="mo-top">${por ? `<span class="mo-tag">${esc(por)}</span>` : ""}<b><img src="loja/coin.webp" alt="">${preco(d.usado)} <small>de ${preco(d.teto)} moedas hoje</small></b>${moBarra(d.usado, d.teto)}
      <p>${cheio ? "Você chegou ao teto de hoje. Ainda dá para ganhar com missões, conquistas e baús." : `Ainda dá para ganhar <strong>${preco(d.teto - d.usado)}</strong> jogando. Renova à meia-noite.`}</p></div>
    ${metaHTML()}
    <section class="mo-sec"><h3>Sequência de dias <small>${seq.hoje ? "Bônus de hoje recebido" : "Entre todo dia"}</small></h3><ol class="mo-seq">${MO_SEQ.map((v, i) => `<li class="${i < seq.n ? "ok" : ""}${seq.hoje && i === seq.n - 1 ? " hoje" : ""}"><span>Dia ${i + 1}</span><b>+${v}</b></li>`).join("")}</ol></section>
    <section class="mo-sec"><h3>Baú da semana <small>até domingo</small></h3><div class="mo-w">
      <label>Partidas com moedas<span>${Math.min(w.p, w.mp)} de ${w.mp}</span>${moBarra(w.p, w.mp)}</label><label>Jogos diferentes<span>${Math.min(w.j, w.mj)} de ${w.mj}</span>${moBarra(w.j, w.mj)}</label>
      ${w.ok ? `<p>Baú raro desta semana já pego. Segunda tem outro!</p>` : w.p >= w.mp && w.j >= w.mj ? `<button class="btn sm" data-mo="bau">Pegar o baú raro</button>` : `<p>Complete os dois e ganhe um baú raro.</p>`}</div></section>
    <section class="mo-sec"><h3>Limite de cada jogo <small>${L.filter(x => x.f).length} de ${L.length} completos</small></h3><ul class="mo-l">${L.map(li).join("")}</ul></section>`;
}
function moAbre() { if (!user) return; if (typeof lgShopClose === "function" && $("#lgs-ovl")) lgShopClose(); modalShell(`<h2>Moedas de hoje</h2><div id="mo-painel">${moHTML()}</div>`); moCarrega().then(d => { if (!d) { const p = $("#mo-painel"); if (p && !moVale() && !mo.falta) p.innerHTML = `<p class="muted">Não foi possível carregar agora. Confira a internet e tente de novo.</p><button class="btn sm" data-mo="abre">Tentar de novo</button>`; else moPinta() } }) }

/* ---------- meta de compra: um item da loja para juntar moedas (settings.meta, vale em todos os aparelhos) ---------- */
const metaItem = id => { const s = LG_SKINS.find(x => x.id === id && !x.group && x.price > 0); return s || itemOf(id) };
const metaAtual = () => { const id = profile && profile.settings && profile.settings.meta, x = id && !skinHas(id) && metaItem(id); return x || null };
const metaBt = id => { const on = (metaAtual() || {}).id === id; return `<button class="lgs-alvo" data-meta="${id}" aria-pressed="${on}" aria-label="${on ? "Tirar da meta" : "Juntar moedas para este item"}" title="${on ? "Tirar da meta" : "Juntar para este"}"><span><svg class="ic"><use href="#i-flag"/></svg></span></button>` };
function metaHTML(loja) {
  const x = metaAtual(); if (!x) return ""; const c = (W.data && W.data.coins) || 0, f = Math.max(0, x.price - c), src = x.kind === "cor" ? "" : x.kind === "ban" ? `loja/b-${x.id}.webp` : skinAvatarSrc(x.id);
  return `<section class="${loja ? "lgs-meta" : "mo-sec"}"><div class="mo-meta">${src ? `<img src="${src}" alt="">` : `<span class="mo-cor" style="background:${x.c[1]}"></span>`}<div><small>Sua meta</small><b>${esc(x.name)}</b>${moBarra(c, x.price)}<small>${f ? `Faltam ${preco(f)} de ${preco(x.price)} moedas` : "Você já tem moedas para comprar!"}</small></div>${f ? "" : `<button class="btn sm" data-meta-compra="${x.id}">Comprar</button>`}</div></section>`;
}
async function metaTroca(id) {
  if (!profile || metaTroca.busy) return; metaTroca.busy = true; const on = (metaAtual() || {}).id === id, settings = { ...(profile.settings || {}), meta: on ? "" : id };
  try { if (await saveProfile({ settings })) toast(on ? "Meta retirada." : `Meta marcada: ${metaItem(id).name}.`) } finally { metaTroca.busy = false }
  if ($("#lgs-ovl")) lgShopRender();
}

/* ---------- ao entrar: paga a sequência, traz as missões de outro aparelho e o que ficou na fila ---------- */
async function moEntra() {
  if (!user || !sb) return; const dono = user.id, k = "mo-dia:" + dono; filaPaga(); if (typeof misTraz === "function") misTraz();
  if (lsGet(k) !== moDia()) { try { const { data, error } = await sb.rpc("wallet_dia"); if (!user || user.id !== dono) return; if (!error && data) { lsSet(k, moDia()); if (data.wallet) walletApply(data.wallet); if (data.got) setTimeout(() => toast(`🔥 Dia ${data.n} de 7 da sua sequência: +${data.got} Enzola Coins`), 2500) } } catch (e) { } }
  await moCarrega();
}
/* ficou aberto depois da meia-noite: ao voltar para o site, já conta o dia novo */
document.addEventListener("visibilitychange", () => { if (!document.hidden && user && loaded && mo.dia && mo.dia !== moDia()) moEntra() });
document.addEventListener("click", async e => {
  const t = e.target.closest && e.target.closest("[data-mo],[data-meta],[data-meta-compra]"); if (!t) return;
  if (t.dataset.meta) { e.preventDefault(); e.stopPropagation(); metaTroca(t.dataset.meta); return }
  if (t.dataset.metaCompra) { const id = t.dataset.metaCompra; if ($("#mo-painel")) closeModal(); if (!$("#lgs-ovl")) lgShopOpen(); if (itemOf(id)) lgItemCompra(id); else lgBuy(id); return }
  const a = t.dataset.mo; if (a === "abre") moAbre(); else if (a === "ir") closeModal();
  else if (a === "bau" && !mo.busy) { mo.busy = t.disabled = true; const r = await walletCall("wallet_semana"); mo.busy = false; if (r) { toast("🎁 Baú raro na sua coleção! Abra em Minigames › Álbum."); walletRefresh() } moCarrega() }
});
