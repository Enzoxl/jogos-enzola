/* Jogos Enzola — pacote de dupla da Loja: Casamento na Lagoa (Enzola Noiva + Canguru Noivo).
   Dá para comprar sozinho, dividir com um amigo (cada um paga metade e fica com um avatar), formar dupla pagando tudo
   ou dar o pacote inteiro de presente. Banco: dupla.sql (dupla_compra, dupla_convida, dupla_responde, dupla_cancela, dupla_lista).
   As moedas de quem convida ficam reservadas e voltam se o amigo recusar, se o convite for cancelado ou em 14 dias. */
/* cada pacote de dupla: avatares e itens em LG_PACOTES (loja.js); aqui, os textos e as cores. DUPLA.id é o que está aberto */
const DUPS = {
  "p-casorio": { ic: "i-aliancas", f: "f-casorio", frase: "Lado a lado, as duas fotos formam um coração só.", cor: "66,18,64", chapa: "#5a2450", n: ["noiva", "noivo"], foto: "c-noivo" },
  "p-amigos": { ic: "i-amizade", f: "f-amigos", frase: "O Enzola e o Caramelo de boné combinando. Juntas, as fotos formam um coração.", cor: "14,52,96", chapa: "#12406e", n: ["Amigão", "Parceiro"] },
  "p-halloween": { ic: "i-doces", f: "f-assombrada", frase: "A abóbora e o fantasma na mesma noite. Juntas, as fotos formam a lua cheia.", cor: "34,10,52", chapa: "#2a0f44", n: ["Abóbora", "Fantasma"] },
};
const DUPLA = { id: "p-casorio", preco: 4000, L: [], ok: false, st: null, get p() { return vtX(this.id) }, get av() { return this.p.av }, get nome() { return this.p.name }, get d() { return DUPS[this.id] } };
const dpDe = a => (LG_PACOTES.find(p => p.dupla && p.av.includes(a)) || {}).id, dpPac = c => DUPS[c.pack] ? c.pack : dpDe(c.av_de) || "p-casorio";
const dpOutro = a => { const p = LG_PACOTES.find(q => q.dupla && q.av.includes(a)); return p ? p.av.find(b => b !== a) : a }, dpFaltam = (p = DUPLA.p) => p.av.filter(a => !skinHas(a)), dpNome = a => skinOf(a).name, dpM = n => `<span class="dp-m">${gbI()}${preco(n)}</span>`;
const dpPar = (a = "", cls = "") => `<span class="dp-par ${cls}" role="img" aria-label="${DUPLA.av.map(dpNome).join(" e ")}, lado a lado">${DUPLA.av.map(x => `<img src="${skinAvatarSrc(x)}" alt=""${a === x ? ` class="on"` : ""}>`).join("")}</span>`;
/* pacote montado com um dos avatares, para usar tudo de uma vez */
const dpKit = a => { const p = vtX(dpDe(a) || DUPLA.id); return { ...p, itens: [a, ...p.itens.filter(i => !DUPLA.av.includes(i) && !i.startsWith("i-"))] } };
async function dpCarrega() {
  if (!sb || !user) return; const dono = user.id;
  try { const { data, error } = await sb.rpc("dupla_lista"); if (error || !user || user.id !== dono) return; DUPLA.L = Array.isArray(data) ? data : []; DUPLA.ok = true; if ($("#lgs-ovl") && (DUPS[vt.item] || (!vt.item && vt.aba === "destaques" && !vt.q))) lgShopRender() } catch (e) { }
}
const dpFrase = c => { const eu = c.meu, n = `<b>${esc(c.nome)}</b>`; return c.modo === "presente" ? eu ? `Você deu o pacote inteiro para ${n}.` : `${n} te deu o pacote inteiro.` : c.modo === "par" ? eu ? `Você pagou tudo e fica de ${dpNome(c.av_de)}. ${n} fica de ${dpNome(dpOutro(c.av_de))}.` : `${n} pagou tudo. Você fica de <b>${dpNome(dpOutro(c.av_de))}</b>.` : eu ? `Você fica de ${dpNome(c.av_de)} e ${n} fica de ${dpNome(dpOutro(c.av_de))}. Cada um paga ${dpM(c.valor_para)}.` : `${n} quer dividir. Você paga ${dpM(c.valor_para)} e fica de <b>${dpNome(dpOutro(c.av_de))}</b>.` };
const dpConvite = c => { const falta = c.meu ? 0 : Math.max(0, c.valor_para - saldo()), t = c.modo === "presente" ? c.meu ? "" : "Aceitar presente" : c.valor_para ? `Aceitar por ${dpM(c.valor_para)}` : "Aceitar"; return `<article class="dp-conv${c.meu ? "" : " novo"}"><span class="av md">${avatar(c.foto)}</span><div><p>${dpFrase(c)}</p>${c.msg ? `<q>${esc(c.msg)}</q>` : ""}<div class="dp-b">${c.meu ? `<small>Esperando a resposta. ${dpM(c.valor_de)} ${c.valor_de === 1 ? "reservada" : "reservadas"}.</small><button class="btn ghost sm" data-dp="cancela:${c.id}">Cancelar</button>` : `<button class="btn sm" data-dp="aceita:${c.id}"${falta ? " disabled" : ""}>${falta ? `Faltam ${dpM(falta)}` : t}</button><button class="btn ghost sm" data-dp="recusa:${c.id}">Recusar</button>`}</div></div></article>` };
/* destaque na entrada da loja */
function duplaDestaque() {
  const rec = DUPLA.L.filter(c => !c.meu), P = LG_PACOTES.filter(p => p.dupla), q = P.filter(p => dpFaltam(p).length), L = q.length ? q : P, out = new Date().getMonth() === 9 && P.find(p => p.id === "p-halloween");
  const p = rec.length ? vtX(dpPac(rec[0])) : out || L[Math.floor(Date.parse(moDia()) / 864e5) % L.length], D = DUPS[p.id], n = dpFaltam(p).length;   // troca a cada dia
  return `<section class="dp-of" style="--dc:${D.cor};--dch:${D.chapa};--df:url(loja/b-${D.f}.webp)"><div class="dp-of-t"><small>${rec.length ? "Você recebeu um convite" : "Pacote de dupla"}</small><h3>${esc(p.name)}</h3><p>${rec.length ? `${esc(rec[0].nome)} está esperando a sua resposta.` : "Dois avatares que se completam. Compre, divida com um amigo ou dê de presente."}</p><button class="btn" data-vt-item="${p.id}">${rec.length ? "Ver convite" : n ? `Ver por ${dpM(DUPLA.preco * n)}` : "Ver o pacote"}</button></div></section>`
}
/* página do pacote */
function duplaPagina(x) {
  DUPLA.id = x.id; const f = dpFaltam(), tenho = DUPLA.av.filter(a => skinHas(a)), b = saldo(), pr = f.length * DUPLA.preco, meus = DUPLA.L.filter(c => dpPac(c) === x.id), rec = meus.filter(c => !c.meu), env = meus.filter(c => c.meu), pode = (v, t, d, i, a) => `<button class="dp-op" data-dp="${a}"${b < v ? " disabled" : ""}><span class="dp-op-i">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span><em>${b < v ? `<small>Faltam</small>${dpM(v - b)}` : dpM(v)}</em></button>`;
  return `<button class="vt-volta" data-vt-volta>${ic("back")}Voltar</button><div class="dp"><div class="dp-capa"><img src="loja/b-${DUPLA.d.f}.webp" alt="${DUPLA.av.map(dpNome).join(" e ")}"></div>
    ${rec.map(dpConvite).join("")}${env.map(dpConvite).join("")}
    <div class="dp-tt"><div><span class="vt-et">Pacote de dupla com ${x.itens.length} itens</span><h3 tabindex="-1">${esc(x.name)}</h3><p>${DUPLA.d.frase}</p></div>${dpPar()}</div>
    ${tenho.length ? `<section class="dp-sec"><h4>Usar no seu perfil</h4><div class="dp-usa">${tenho.map(a => `<button class="btn" data-dp="usa:${a}">Usar tudo de ${DUPLA.d.n[DUPLA.av.indexOf(a)]}</button>`).join("")}</div></section>` : ""}
    <section class="dp-sec"><h4>${f.length ? "Como você quer comprar?" : "Dar para um amigo"}</h4><div class="dp-ops">
      ${f.length ? pode(pr, f.length === 2 ? "Só para mim" : `Completar com ${dpNome(f[0])}`, f.length === 2 ? "Os dois avatares e tudo do pacote." : "Você fica com os dois avatares.", "store", "compra") : ""}
      ${f.length === 2 ? pode(DUPLA.preco, "Dividir com um amigo", "Cada um paga metade, fica com um avatar e com todo o resto.", "users", "convida:dividir") : ""}
      ${f.length === 2 ? pode(DUPLA.preco * 2, "Formar dupla por minha conta", "Você paga tudo e cada um fica com um avatar.", "heart", "convida:par") : ""}
      ${pode(DUPLA.preco, "Dar de presente", `O pacote inteiro vai para o seu amigo. Custa ${preco(DUPLA.preco * 2)}, ou ${preco(DUPLA.preco)} se ele já tiver um dos avatares.`, "gift", "convida:presente").replace(/<em>.*<\/em>/, b < DUPLA.preco ? "$&" : b < DUPLA.preco * 2 ? `<em><small>só se ele já tiver um</small>${dpM(DUPLA.preco)}</em>` : `<em>${dpM(DUPLA.preco * 2)}</em>`)}
    </div><small class="vt-sal">Seu saldo: ${preco(b)}</small></section>
    <section class="dp-sec"><h4>O que vem no pacote</h4><ul class="vt-kl">${x.itens.map(vtX).map(y => `<li><button data-vt-item="${y.id}"><span class="vt-ki k-${y.kind}">${DUPLA.av.includes(y.id) ? `<img src="${skinAvatarSrc(y.id)}" alt="">` : vtArte(y)}</span><span><b>${esc(y.name)}</b><small>${DUPLA.av.includes(y.id) ? "Avatar, com foto e banner" : VT_TIPO[y.kind][0]}</small></span><em>${skinHas(y.id) ? "Você tem" : "Incluído"}</em></button></li>`).join("")}</ul></section></div>`;
}

/* ---------- janela do convite: escolher o amigo e o avatar ---------- */
const DPT = { dividir: "Dividir com um amigo", par: "Formar dupla", presente: "Dar de presente" };
function dpCaixa(h) { let b = $("#dp-ovl"); if (!b) { b = document.createElement("div"); b.id = "dp-ovl"; b.className = "alb-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); document.body.append(b); DUPLA.ant = document.activeElement } b.innerHTML = `<div class="alb-box xf dp-cx"><button class="iconbtn lgs-x" data-dp="fecha" aria-label="Fechar">${ic("x")}</button>${h}</div>`; const f = b.querySelector("h2"); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }) } }
function dpFecha() { const b = $("#dp-ovl"); if (b) b.remove(); DUPLA.st = null; try { if (DUPLA.ant && DUPLA.ant.isConnected) DUPLA.ant.focus({ preventScroll: true }) } catch (e) { } }
function dpTela() {
  const s = DUPLA.st; if (!s) return; const t = DPT[s.modo];
  if (!s.para) {
    const L = (typeof frAccepted === "function" ? frAccepted().map(f => pOf(other(f))) : []).filter(Boolean);
    return dpCaixa(`<h2>${t}</h2><p class="sub">Escolha o amigo.</p>${L.length ? `<div class="dp-am">${L.map(p => { const o = DUPLA.L.some(c => c.uid ? c.uid === p.user_id : c.nome === (p.nickname || p.username)); return `<button data-dp="para:${p.user_id}"${o ? " disabled" : ""}><span class="av md">${avatar(p.avatar)}</span><span><b>${esc(pName(p))}</b><small>${o ? "Já tem um convite em aberto" : "@" + esc(p.username || "")}</small></span></button>` }).join("")}</div>` : `<div class="panel empty"><b>Nenhum amigo ainda</b>Adicione amigos na aba Amigos para dividir ou presentear.</div>`}`)
  }
  const p = pOf(s.para), n = esc(pName(p)), v = s.modo === "dividir" ? DUPLA.preco : DUPLA.preco * 2;
  dpCaixa(`<h2>${t}</h2>${s.modo === "presente" ? `${dpPar("", "g")}<p class="sub">${n} recebe os dois avatares e tudo do pacote.</p>` : `<p class="sub">Qual avatar é o seu? O outro fica com ${n}.</p><div class="dp-esc" role="group" aria-label="Seu avatar">${DUPLA.av.map(a => `<button data-dp="av:${a}" aria-pressed="${s.av === a}"${skinHas(a) ? " disabled" : ""}><img src="${skinAvatarSrc(a)}" alt=""><b>${dpNome(a)}</b><small>${skinHas(a) ? "Você já tem" : s.av === a ? "Você" : n}</small></button>`).join("")}</div>`}
    <label class="dp-msg"><span>Recado (opcional)</span><input id="dp-msg" maxlength="80" autocomplete="off" value="${esc(s.msg || "")}" placeholder="${s.modo === "presente" ? "Feliz aniversário!" : "Bora combinar?"}"></label>
    <p class="muted dp-nt">${s.modo === "dividir" ? `Você paga ${dpM(v)} agora e ${n} paga ${dpM(v)} ao aceitar.` : s.modo === "par" ? `Você paga ${dpM(v)} agora. ${n} não paga nada.` : `Você paga ${dpM(v)} agora, ou ${dpM(DUPLA.preco)} se ${n} já tiver um dos avatares.`} Se ${n} recusar ou não responder em 14 dias, as suas moedas voltam.</p>
    <div class="acts"><button class="btn ghost" data-dp="volta">Voltar</button><button class="btn" data-dp="envia">${s.modo === "presente" ? "Enviar presente" : "Enviar convite"}</button></div>`)
}
const dpErro = e => toast(semRede(e) ? "Sem conexão agora. Nada foi cobrado." : walletMsg(e));
async function dpUsa(a) { if (!skinHas(a)) return; const k = dpKit(a); await vtUsar({ ...k, name: k.name }) }
async function dpPergunta(a, tit) { if (await equipPerg({ novo: true, name: dpNome(a), art: `<img src="${skinAvatarSrc(a)}" alt="">`, texto: "Coloca a foto, a moldura, o banner, o efeito, o tema das conversas e a cor do site de uma vez." })) await dpUsa(a); else toast(tit || "É seu! Fica em Loja › Meus itens.") }
async function dpAcao(a, v, el) {
  if (a === "fecha") return dpFecha(); if (a === "usa") return dpUsa(v);
  if (a === "convida") { if (typeof fr !== "undefined" && !fr.loaded && typeof loadFriends === "function") { el.disabled = true; try { await loadFriends() } catch (e) { } el.disabled = false } const f = dpFaltam(); DUPLA.st = { modo: v, para: null, av: f[0] || null, msg: "" }; return dpTela() }
  const s = DUPLA.st; if (a === "para") { s.para = v; return dpTela() } if (a === "volta") { s.msg = ($("#dp-msg") || {}).value || ""; s.para = null; return dpTela() } if (a === "av") { s.msg = ($("#dp-msg") || {}).value || ""; s.av = v; dpTela(); const b = $(`#dp-ovl [data-dp="av:${v}"]`); if (b) b.focus({ preventScroll: true }); return }
  if (dpAcao.busy) return; dpAcao.busy = true; if (el) el.disabled = true;
  try {
    if (a === "compra") {
      const f = dpFaltam(), pr = f.length * DUPLA.preco; if (!f.length || !await buyConfirm({ title: "Comprar pacote", name: DUPLA.nome, art: `<img src="loja/a-${DUPLA.d.ic}.webp" alt="">`, price: pr, note: f.length === 2 ? "Os dois avatares e todas as personalizações. É seu para sempre." : dpNome(f[0]) + ". É seu para sempre." })) return;
      const { data, error } = await sb.rpc("dupla_compra", DUPLA.id === "p-casorio" ? {} : { p_pack: DUPLA.id }); if (error) return dpErro(error); walletApply(data); if (typeof lgBeep === "function") lgBeep("ok"); if ($("#lgs-ovl")) lgShopRender(); await dpPergunta(f[0]);
    } else if (a === "envia") {
      const { data, error } = await sb.rpc("dupla_convida", { p_para: s.para, p_modo: s.modo, p_av: s.modo === "presente" ? null : s.av, p_msg: ($("#dp-msg") || {}).value || "", ...(DUPLA.id === "p-casorio" ? {} : { p_pack: DUPLA.id }) }); if (error) return dpErro(error);
      walletApply(data && data.wallet); const n = pName(pOf(s.para)); dpFecha(); toast(s.modo === "presente" ? `Presente enviado para ${n}!` : `Convite enviado para ${n}!`); await dpCarrega(); if ($("#lgs-ovl")) lgShopRender();
    } else if (a === "aceita" || a === "recusa") {
      const c = DUPLA.L.find(q => q.id === v), sim = a === "aceita"; if (!c) return; DUPLA.id = dpPac(c); if (sim && c.valor_para && !await buyConfirm({ title: "Dividir o pacote", name: vtX(dpPac(c)).name, art: `<img src="${skinAvatarSrc(dpOutro(c.av_de))}" alt="">`, price: c.valor_para, note: `Você fica de ${dpNome(dpOutro(c.av_de))}, com todo o resto do pacote.` })) return;
      const { data, error } = await sb.rpc("dupla_responde", { p_id: v, p_aceita: sim }); if (error) { dpErro(error); return dpCarrega() } walletApply(data && data.wallet); DUPLA.L = DUPLA.L.filter(q => q.id !== v); if ($("#lgs-ovl")) lgShopRender(); if (sim) { if (typeof lgBeep === "function") lgBeep("ok"); await dpPergunta(data.av) } else toast("Convite recusado. As moedas voltaram para o seu amigo.");
    } else if (a === "cancela") { const { data, error } = await sb.rpc("dupla_cancela", { p_id: v }); if (error) { dpErro(error); return dpCarrega() } walletApply(data); DUPLA.L = DUPLA.L.filter(q => q.id !== v); if ($("#lgs-ovl")) lgShopRender(); toast("Convite cancelado. As suas moedas voltaram.") }
  } catch (e) { toast("Não deu certo agora. Tente de novo.") } finally { dpAcao.busy = false; if (el && el.isConnected) el.disabled = false }
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-dp]"); if (b) { if (b.disabled || !user) return; const [a, v] = b.dataset.dp.split(":"); dpAcao(a, v, b); return } if (e.target.id === "dp-ovl") dpFecha() });
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#dp-ovl")) { e.stopImmediatePropagation(); dpFecha() } }, true);
/* link do aviso: #loja/p-casorio abre a loja no pacote */
function lojaLink(id) { const abre = n => { if (user && loaded) { const p = $("#npanel"); if (p) p.hidden = true; lgShopOpen("destaques", vtX(id) ? id : null); if (typeof walletLoad === "function") walletLoad(true).then(() => { if ($("#lgs-ovl")) lgShopRender() }); return } if (n < 60) setTimeout(() => abre(n + 1), 250) }; abre(0) }
