/* Jogos Enzola — Loja: a tela. Destaques, categorias, busca, filtros, página do item, baús, prêmios e meus itens.
   Os itens e as regras de compra ficam em loja.js; os baús, em album.js; a meta, em moedas.js.
   Para um item novo: uma linha em LG_SKINS ou LG_ITENS (loja.js), as imagens em loja/ e o preço no banco (loja.sql). */
const VT_ABAS = [["destaques", "Destaques", "star"], ["skins", "Skins", "user"], ["perfil", "Perfil", "image"], ["cores", "Cores e temas", "sun"], ["baus", "Baús", "gift"], ["premios", "Prêmios", "trophy"], ["meus", "Meus itens", "check"]];
/* tipo: [nome, plural, aba, como se usa] */
const VT_TIPO = {
  hip: ["Hipopótamo", "Hipopótamos", "skins", "Vem com foto e banner para o seu perfil. O mascote dos jogos também veste a skin."],
  chr: ["Personagem", "Personagens", "skins", "Vem com foto e banner para o seu perfil."],
  ico: ["Ícone", "Ícones", "perfil", "Vira a sua foto de perfil."],
  ban: ["Banner", "Banners", "perfil", "Fica no topo do seu perfil."],
  mol: ["Moldura", "Molduras", "perfil", "Fica em volta da sua foto em todo o site: feed, grupos, conversas e rankings."],
  efx: ["Efeito", "Efeitos", "perfil", "Aparece em movimento sobre o banner do seu perfil."],
  tem: ["Tema de conversa", "Temas de conversa", "cores", "Muda o fundo das suas conversas e dos grupos. Só você vê."],
  pac: ["Pacote", "Pacotes", "destaques", "Vários itens que combinam, com 20% de desconto. O que você já tem é descontado do preço."],
  cor: ["Cor do site", "Cores do site", "cores", "Troca o azul do site inteiro, no tema claro e no escuro. Só você vê, em todos os seus aparelhos."],
};
const VT_ORD = [["loja", "Ordem da loja"], ["menor", "Menor preço"], ["maior", "Maior preço"], ["rar", "Mais raros"], ["az", "Nome, de A a Z"]], VT_RAR = [["", "Todas as raridades"], ["co", "Comum"], ["ra", "Rara"], ["ep", "Épica"], ["le", "Lendária"]];
const VT_NOVOS = ["saci", "astronauta", "caramelo", "ninja", "capivara", "farao", "cangaceiro", "funkeiro"];   // vitrine "Novidades"
const vt = { aba: "destaques", tipo: "", q: "", rar: "", ord: "loja", pode: false, falta: false, item: null, rol: 0, hoje: null, dia: "" };

/* ---------- catálogo ---------- */
const vtX = id => LG_SKINS.find(s => s.id === id) || itemOf(id) || LG_PACOTES.find(p => p.id === id) || (typeof REWARDS !== "undefined" && REWARDS[id] ? { id, kind: "hip", rew: true, group: true, price: 0, name: REWARDS[id].name, img: REWARDS[id].avatar, lock: "Acerte as 20 perguntas do Show do Enzolão" } : null);
const vtFaltam = p => p.itens.map(vtX).filter(y => y && !skinHas(y.id));
const vtTem = x => x.kind === "pac" ? !vtFaltam(x).length : x.rew ? typeof rewardsHas === "function" && rewardsHas(x.id) : skinHas(x.id);
const vtVal = x => (x.rew ? "reward:" : "skin:") + x.id;
const vtUsa = x => { const p = profile || {}, k = x.id.slice(2); return x.kind === "pac" ? false : x.kind === "cor" ? corAtual() === k : x.kind === "tem" ? convAtual() === k : x.kind === "mol" ? enfDe(p.avatar, "m") === k : x.kind === "efx" ? enfDe(p.banner, "e") === k : semEnf(x.kind === "ban" ? p.banner : p.avatar) === vtVal(x) };
const vtVenda = x => x.price > 0 && !x.group;
const vtTodos = () => [...LG_SKINS, ...LG_ITENS, ...(typeof REWARDS !== "undefined" ? Object.keys(REWARDS).map(vtX) : [])];
const vtBan = x => x.rew ? REWARDS[x.id].banner : `loja/b-${x.id}.webp`, vtAv = x => x.rew ? x.img : skinAvatarSrc(x.id);
const saldo = () => (W.data && typeof W.data.coins === "number") ? W.data.coins : ((lg && lg.goiabas) || 0);
/* preço de hoje: o do banco, com o desconto da oferta do dia */
const vtHoje = () => vt.hoje && vt.dia === moDia() ? vt.hoje : null;
function precoDe(x) { if (x && x.dupla) return 4000 * ["noiva", "noivo"].filter(a => !skinHas(a)).length; if (x && x.kind === "pac") return Math.round(vtFaltam(x).reduce((a, y) => a + y.price, 0) * .8); const h = vtHoje(); if (!x || !h) return x ? x.price : 0; return h.oferta === x.id ? h.preco : (h.precos && h.precos[x.id]) || x.price }
const emOferta = x => { const h = vtHoje(); return !!(h && x && h.oferta === x.id && h.preco < x.price) };
async function vtCarrega() { if (!sb || !user || vtHoje()) return; try { const { data, error } = await sb.rpc("loja_hoje"); if (error || !data) return; vt.hoje = data; vt.dia = moDia(); for (const [id, p] of Object.entries(data.precos || {})) { const x = LG_SKINS.find(s => s.id === id) || itemOf(id); if (x && !x.group) x.price = p } if ($("#lgs-ovl")) lgShopRender() } catch (e) { } }

/* prêmios: quanto falta e quando é o evento */
const VT_EV = { noel: "natal", reveillon: "ano", folia: "carnaval", coelho: "pascoa", caipira: "junina", crianca: "criancas", bruxo: "halloween", boia: "hipo", flores: "mulher", paixao: "namorados", gamer: "gamer", brasil: "brasil", aniversario: "enzoladay", gala: "movimento" };
function vtProg(x) {
  const l = lg || {}; let v = 0, m = 0, u = "";
  if (x.id === "dragao" && typeof AK !== "undefined") { for (const g of Object.keys(AK.G)) if (!["boneco", "namoro", "angry", "car", "cidade", "eleicao", "lavajato", "casa", "piano", "story", "manager", "truco", "naval", "chess", "damas", "cards", "stop", "termo-duelo", "draw", "bingo", "termo", "contexto", "lingo", "show", "arvore", "pet", "album", "cadeiras", "domino", "blefe", "pistas", "soletra", "volei"].includes(g)) { v += Math.min(AK.G[g].mis.length, AK.gs(g).d.length); m += AK.G[g].mis.length } u = "missões" }
  if (x.id === "ave") { [v, m] = lgDoneCount(); u = "lições" }
  else if (x.id === "colecionador" && typeof albumOwned === "function") { v = albumOwned(); m = ALBUM.length; u = "fotos" }
  else if (x.id === "cineasta") { v = Object.values((typeof lsGet === "function" && user && lsGet("ez-story:" + user.id)) || {}).filter(n => n > 0).length; m = 22; u = "histórias" }
  else if (x.id === "palhaco") { v = l.streak || 0; m = 7; u = "dias" }
  else if (x.id === "ff" && typeof gStats === "function" && fr && fr.loaded) { v = Math.max(0, ...(fr.groups || []).map(g => gStats(g.id).total || 0)); m = 1000; u = "pontos do grupo" }
  return m ? { v: Math.min(v, m), m, u } : null;
}
function vtData(x) { try { const t = moDia(), y = +t.slice(0, 4), k = VT_EV[x.id], d = [y - 1, y, y + 1].flatMap(a => jeDatas.lista(a)).find(e => e.k === k && e.ate >= t); return d ? d.de : "" } catch (e) { return "" } }
const vtDiaBR = s => s ? new Date(s + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" }) : "";
const vtRarSel = (x, r) => skinRar(x)[0] === r, vtPeso = x => ({ le: 5, ep: 4, ra: 3, co: 2, ex: 1, ev: 1, cl: 0 })[skinRar(x)[0]];

/* "Banner lendário", mas "Cor lendária" */
const VT_MASC = { Rara: "Raro", "Épica": "Épico", "Lendária": "Lendário", Exclusiva: "Exclusivo", "Clássica": "Clássico" }, vtRn = x => { const n = skinRar(x)[1]; return n === "Evento" ? "de evento" : x.kind === "cor" || x.kind === "mol" ? n : VT_MASC[n] || n }, vtTR = x => x.kind === "pac" ? `Pacote com ${x.itens.length} itens` : `${VT_TIPO[x.kind][0]} ${vtRn(x).toLowerCase()}`;

/* ---------- peças ---------- */
const vtChat = x => `<span class="vt-chat cv-${x.id.slice(2)}"><i></i><i></i><i></i></span>`;
const vtArte = x => x.kind === "pac" ? `<span class="vt-kit" style="background-image:url('${vtBan(vtX(x.itens[0]))}')">${x.itens.slice(1).map(vtX).map(y => `<i class="k-${y.kind}">${vtArte(y)}</i>`).join("")}</span>` : x.kind === "mol" ? `<span class="vt-mol"><img src="loja/a-classico.webp" alt="" loading="lazy"><img src="loja/${x.id}.webp" alt="" loading="lazy"></span>` : x.kind === "efx" ? `<span class="vt-ef">${efeitoHTML(x.id.slice(2))}</span>` : x.kind === "tem" ? vtChat(x) : x.kind === "cor" ? `<span class="vt-cor" style="--c0:${x.c[0]};--c1:${x.c[1]};--c2:${x.c[2]}"><i></i><b></b><b></b></span>` : `<img src="${x.kind === "ban" ? vtBan(x) : x.fig || x.img || vtAv(x)}" alt="" loading="lazy" decoding="async">`;
/* skins: o próprio banner, enquadrado no personagem, no lugar do fundo liso */
const vtCena = x => ["hip", "chr"].includes(x.kind) ? `<img class="vt-cena" src="${vtBan(x)}" alt="" loading="lazy" decoding="async">` : vtArte(x);
const vtPreco = x => `<span class="vt-pr">${gbI()}${x.kind === "pac" && !x.dupla ? `<s>${preco(vtFaltam(x).reduce((a, y) => a + y.price, 0))}</s>` : emOferta(x) ? `<s>${preco(x.price)}</s>` : ""}${preco(precoDe(x))}</span>`;
function vtCard(x, o = {}) {
  const rk = x.kind === "pac" ? "ep" : skinRar(x)[0], rn = x.kind === "pac" ? `${x.itens.length} itens` : vtRn(x), tem = vtTem(x), usa = tem && vtUsa(x), p = !tem && !vtVenda(x) ? vtProg(x) : null, meta = typeof metaAtual === "function" && (metaAtual() || {}).id === x.id;
  const pe = usa ? `<span class="vt-ok">${ic("check")}Em uso</span>` : tem ? `<span class="vt-tem">Você tem</span>` : vtVenda(x) ? vtPreco(x) : p ? `<span class="vt-pg"><i style="transform:scaleX(${(p.v / p.m).toFixed(3)})"></i></span><small>${preco(p.v)} de ${preco(p.m)} ${p.u}</small>` : x.season ? `<small>${vtData(x) ? `Evento em ${vtDiaBR(vtData(x))}` : "Skin de evento"}</small>` : `<small>${esc(x.lock || "Prêmio")}</small>`;
  return `<article class="vt-card k-${x.kind} r-${rk}${tem ? " tem" : ""}${!tem && vtVenda(x) && precoDe(x) > saldo() ? " caro" : ""}${!tem && !vtVenda(x) ? " tranca" : ""}">
    <button class="vt-abre" data-vt-item="${x.id}" aria-label="${esc(x.name)}, ${rn.toLowerCase()}${tem ? ", você tem" : vtVenda(x) ? `, ${precoDe(x)} moedas` : ""}"></button>
    <div class="vt-img">${vtCena(x)}${emOferta(x) ? `<em class="vt-sel of">Oferta</em>` : meta && !tem ? `<em class="vt-sel me">Meta</em>` : !tem && !vtVenda(x) ? `<em class="vt-sel lk">${ic("lock")}</em>` : ""}</div>
    <div class="vt-tx"><b>${esc(x.name)}</b><span class="vt-rar">${o.tipo ? vtTR(x) : rn[0].toUpperCase() + rn.slice(1)}</span><div class="vt-pe">${pe}</div></div>
    ${o.usar && tem && !usa ? `<button class="btn sm vt-usar" data-vt-usa="${x.id}">Usar</button>` : ""}</article>`;
}
const vtGrade = (L, o) => L.length ? `<div class="vt-grade${L.every(x => x.kind === "ban") ? " larga" : ""}">${L.map(x => vtCard(x, o)).join("")}</div>` : "";
const vtFila = (t, L, sub, aba) => L.length ? `<section class="vt-sec"><div class="vt-sh"><h3>${t}</h3>${aba ? `<button class="link" data-vt-aba="${aba}">Ver tudo</button>` : sub ? `<small>${sub}</small>` : ""}</div><div class="vt-fila">${L.map(x => vtCard(x, { tipo: 1 })).join("")}</div></section>` : "";

/* perfil de exemplo: a foto e o banner do item no lugar dos seus */
function vtPerfil(x) {
  const p = profile || {}, J = !x ? [] : x.kind === "pac" ? x.itens.map(vtX) : [x], um = (...k) => J.find(y => k.includes(y.kind)), f = um("ico", "hip", "chr"), bn = um("ban") || um("hip", "chr"), mo = um("mol"), ef = um("efx");
  const val = comEnf(f ? vtVal(f) : semEnf(p.avatar), "m", mo ? mo.id.slice(2) : enfDe(p.avatar, "m")), av = avatar(val), bu = bn ? vtBan(bn) : semEnf(p.banner) ? cssUrl(p.banner) : "", fx = efeitoHTML(ef ? ef.id.slice(2) : enfDe(p.banner, "e"));
  return `<div class="vt-perfil"${bu ? ` style="--ban:url('${esc(bu)}')"` : ""}><div class="vt-pb">${fx}</div><div class="vt-pi"><span class="av">${av}</span><div><b>${esc(typeof nick === "function" ? nick() : "")}</b><small>@${esc(uname())}</small></div></div></div>`;
}
const vtMini = x => `<div class="vt-mini" style="--c0:${x.c[0]};--c1:${x.c[1]};--c2:${x.c[2]}"><div class="vm-t"><i></i><span></span><span></span><b></b></div><div class="vm-h"></div><div class="vm-g"><i></i><i></i><i></i></div><div class="vm-b"></div></div>`;

/* ---------- filtros ---------- */
function vtFiltra(L) {
  const n = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), q = n(vt.q.trim());
  L = L.filter(x => (!q || n(`${x.name} ${VT_TIPO[x.kind].slice(0, 2).join(" ")} ${skinRar(x)[1]} ${vtRn(x)}`).includes(q)) && (!vt.tipo || q || x.kind === vt.tipo) && (!vt.rar || x.kind !== "pac" && vtRarSel(x, vt.rar)) && (!vt.falta || !vtTem(x)) && (!vt.pode || (!vtTem(x) && vtVenda(x) && precoDe(x) <= saldo())));
  const f = { menor: (a, b) => precoDe(a) - precoDe(b), maior: (a, b) => precoDe(b) - precoDe(a), rar: (a, b) => vtPeso(b) - vtPeso(a) || precoDe(b) - precoDe(a), az: (a, b) => a.name.localeCompare(b.name) }[vt.ord]; return f ? [...L].sort(f) : L;
}
function vtBarra(L, o = {}) {
  const tipos = [...new Set(L.map(x => x.kind))], sel = (id, ops, v, r) => `<label class="vt-s"><span class="sr-only">${r}</span><select data-vt-f="${id}" aria-label="${r}">${ops.map(([k, n]) => `<option value="${k}"${k === v ? " selected" : ""}>${n}</option>`).join("")}</select></label>`;
  return `<div class="vt-filt">${tipos.length > 1 && !vt.q ? `<div class="vt-chips" role="group" aria-label="Tipo">${[["", "Todos"], ...tipos.map(k => [k, VT_TIPO[k][1]])].map(([k, n]) => `<button aria-pressed="${vt.tipo === k}" data-vt-tipo="${k}">${n}</button>`).join("")}</div>` : ""}
    <div class="vt-sels">${sel("rar", VT_RAR, vt.rar, "Raridade")}${sel("ord", VT_ORD, vt.ord, "Ordem")}${o.meus ? "" : `<button class="vt-tg" aria-pressed="${vt.pode}" data-vt-tg="pode">Posso comprar</button><button class="vt-tg" aria-pressed="${vt.falta}" data-vt-tg="falta">Só os que faltam</button>`}</div></div>`;
}
const vtNada = t => `<div class="vt-nada"><img src="hipopotamo.webp" alt="" width="96"><b>${t}</b>${vt.rar || vt.pode || vt.falta || vt.tipo || vt.q ? `<button class="btn ghost sm" data-vt-limpa>Limpar filtros</button>` : ""}</div>`;
const vtLista = (L, o) => { const r = vtFiltra(L); return vtBarra(L, o) + (vtGrade(r, o) || vtNada("Nenhum item com esses filtros.")) };

/* ---------- páginas ---------- */
const vtFalta = () => { const s = Math.max(0, Math.floor((Date.parse(moDia() + "T23:59:59-03:00") - Date.now()) / 60000)); return s >= 60 ? `Termina em ${Math.floor(s / 60)} h` : `Termina em ${s} min` };
const VP = {
  destaques() {
    const h = vtHoje(), of = h && vtX(h.oferta), venda = vtTodos().filter(vtVenda), pode = venda.filter(x => !vtTem(x) && precoDe(x) <= saldo()).sort((a, b) => precoDe(b) - precoDe(a)).slice(0, 8), g = typeof freeLeft === "function" ? freeLeft() : 0, ev = typeof seCard === "function" ? seCard() : "";
    const fundo = of && (of.kind === "cor" ? `background:linear-gradient(120deg,${of.c[0]},${of.c[1]})` : ["hip", "chr", "ban"].includes(of.kind) ? `background-image:url('${vtBan(of)}')` : "");
    return `${of ? `<section class="vt-of r-${skinRar(of)[0]}"><div class="vt-of-f k-${of.kind}" style="${fundo}">${["ico", "mol", "efx", "tem"].includes(of.kind) ? vtArte(of) : ""}</div><div class="vt-of-t"><small>Oferta do dia · 25% de desconto</small><h3>${esc(of.name)}</h3><p>${vtTR(of)} · ${vtFalta()}</p><button class="btn" data-vt-item="${of.id}">${vtTem(of) ? "Você já tem" : `Ver por ${gbI()}${preco(h.preco)}`}</button></div></section>` : ""}
      ${typeof duplaDestaque === "function" ? duplaDestaque() : ""}
      ${typeof metaHTML === "function" ? metaHTML(1) : ""}
      ${g || (typeof chestTotal === "function" && chestTotal()) ? `<button class="vt-bau" data-vt-aba="baus">${chestSvg("sm", "comum")}<span><b>${g ? `${g} ${g === 1 ? "baú grátis" : "baús grátis"} para pegar hoje` : `Você tem ${chestTotal()} ${chestTotal() === 1 ? "baú" : "baús"} para abrir`}</b><small>Fotos, moedas e skins</small></span>${ic("chev")}</button>` : ""}
      ${ev ? `<div class="lgs-ev">${ev}</div>` : `<div class="lgs-ev"></div>`}
      ${vtFila("Pacotes", LG_PACOTES.filter(p => !p.dupla && !vtTem(p)), "20% de desconto")}${vtFila("Novidades", VT_NOVOS.map(vtX).filter(Boolean), "", "skins")}${vtFila("Dá para comprar agora", pode, `${preco(saldo())} moedas`)}
      ${vtFila("Lendárias", venda.filter(x => skinRar(x)[0] === "le"), "As mais difíceis da loja")}
      <p class="vt-nota">As moedas vêm dos minigames, do Enzolingo, das missões e dos baús. <button class="link" data-mo="abre">Ver moedas de hoje</button></p>`;
  },
  skins: () => vtLista(LG_SKINS.filter(vtVenda)),
  perfil: () => vtLista(LG_ITENS.filter(x => VT_TIPO[x.kind][2] === "perfil")),
  cores: () => vtLista(LG_ITENS.filter(x => VT_TIPO[x.kind][2] === "cores")),
  baus() {
    const g = freeLeft(), b = saldo();
    return `<section class="vt-gratis"><div><b>${g ? `${g} de ${FREE_PER_DAY} baús grátis para pegar` : "Baús grátis de hoje já pegos"}</b><small>${g ? FREE_ODDS.map(([r, p]) => `${chR(r).name.replace("Baú ", "").toLowerCase()} ${String(p).replace(".", ",")}%`).join(", ") : "Voltam à meia-noite"}</small></div><button class="btn sm" data-vt-gratis${g ? "" : " disabled"}>${g ? "Pegar baú" : "Volte amanhã"}</button></section>
      <div class="vt-baus">${CH_ORDER.map(r => { const K = chR(r), n = chestCount(r); return `<article class="vt-ch" style="--rc:${K.col}"><div class="vt-ch-i">${chestSvg("", r)}${n ? `<em>${n}</em>` : ""}</div><h3>${K.name}</h3><ul><li>${K.draws} prêmios${K.guaranteeSkin ? ", 1 skin garantida" : ""}</li><li>Skin em ${K.odds[2]}% dos prêmios</li><li>${r === "lendario" ? "Pode vir skin lendária" : `Skins até ${{ comum: "comuns", raro: "raras", epico: "épicas" }[r]}`}</li></ul>
        <div class="vt-ch-b"><button class="btn${n ? "" : " ghost"}" data-alb-open="${r}"${n ? "" : " disabled"}>Abrir${n ? ` (${n})` : ""}</button><button class="btn ghost${b >= K.price ? "" : " caro"}" data-lgs-buy-chest="${r}" aria-label="Comprar ${K.name} por ${K.price} moedas">${gbI()}${preco(K.price)}</button></div></article>` }).join("")}</div>
      <p class="vt-nota">Se você já tiver todas as skins que o baú pode dar, vêm moedas no lugar. As fotos vão para o seu Álbum.</p>`;
  },
  premios() {
    const P = vtTodos().filter(x => x.group && !x.so), C = P.filter(x => !x.season), E = P.filter(x => x.season).map(x => [vtData(x) || "9", x]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]), ev = typeof seCard === "function" ? seCard() : "";
    return `<p class="vt-nota">Estes não se compram: vêm de conquistas e de eventos.</p>${ev ? `<div class="lgs-ev">${ev}</div>` : ""}<section class="vt-sec"><div class="vt-sh"><h3>Conquistas</h3><small>${C.filter(vtTem).length} de ${C.length}</small></div>${vtGrade(C)}</section><section class="vt-sec"><div class="vt-sh"><h3>Eventos</h3><small>${E.filter(vtTem).length} de ${E.length}, na ordem das próximas datas</small></div>${vtGrade(E)}</section>`;
  },
  meus() {
    const T = vtTodos(), M = T.filter(x => vtTem(x)), V = T.filter(vtVenda), tv = V.filter(vtTem).length, P = T.filter(x => x.group && !x.so), pt = P.filter(vtTem).length, c = corAtual();
    return `<section class="vt-eu">${vtPerfil()}<div class="vt-col"><div><span>Coleção da loja <b>${tv} de ${V.length}</b></span><i class="mo-bar"><i style="transform:scaleX(${(tv / V.length).toFixed(3)})"></i></i></div><div><span>Prêmios <b>${pt} de ${P.length}</b></span><i class="mo-bar"><i style="transform:scaleX(${(pt / P.length).toFixed(3)})"></i></i></div>
      ${LG_ITENS.some(x => x.kind === "cor" && skinHas(x.id)) ? `<div><span>Cor do site <b>${c ? esc(itemOf("t-" + c).name) : "Azul original"}</b></span>${corEscolha()}</div>` : ""}</div></section>${vtLista(M, { meus: 1, usar: 1 })}`;
  },
};

/* ---------- página de um item ---------- */
const vtSaiu = { mol: "Tirar a moldura", efx: "Tirar o efeito", tem: "Voltar ao fundo normal", cor: "Voltar ao azul" };
function vtItem(x) {
  if (x.dupla && typeof duplaPagina === "function") return duplaPagina(x);
  const rk = x.kind === "pac" ? "ep" : skinRar(x)[0], pac = x.kind === "pac", tem = vtTem(x), usa = tem && vtUsa(x), v = vtVenda(x), pr = precoDe(x), b = saldo(), uso = VT_TIPO[x.kind][3], pg = vtProg(x), meta = (metaAtual() || {}).id === x.id, skin = x.kind === "hip" || x.kind === "chr", prova = x.kind === "cor" && corProva === x.id.slice(2);
  const acoes = tem ? `${usa ? `<button class="btn" disabled>${ic("check")}Em uso</button>${vtSaiu[x.kind] ? `<button class="btn ghost" data-vt-tira="${x.kind}">${vtSaiu[x.kind]}</button>` : ""}` : `<button class="btn" data-vt-usa="${x.id}">${pac ? "Usar tudo" : skin ? "Usar foto e banner" : "Usar"}</button>`}${skin && x.id !== "classico" ? `<div class="vt-2"><button class="btn ghost sm" data-vt-so="avatar:${x.id}">Só a foto</button><button class="btn ghost sm" data-vt-so="banner:${x.id}">Só o banner</button></div>` : ""}`
    : v ? `<button class="btn vt-compra" data-vt-compra="${x.id}"${b < pr ? " disabled" : ""}>${b < pr ? `Faltam ${gbI()}${preco(pr - b)}` : `Comprar por ${gbI()}${preco(pr)}`}</button>${x.kind === "cor" ? `<button class="btn ghost" data-cor-prova="${prova ? "" : x.id.slice(2)}">${prova ? "Parar de experimentar" : "Experimentar no site"}</button>` : ""}${pac ? "" : `<div class="vt-2"><button class="btn ghost sm" data-meta="${x.id}" aria-pressed="${meta}">${ic("flag")}${meta ? "Tirar da meta" : "Marcar como meta"}</button><button class="btn ghost sm" data-xf="giftskin:${x.id}"${b < pr ? " disabled" : ""}>${ic("gift")}Presentear</button></div>`}`
    : `<div class="vt-como"><b>Como conseguir</b>${x.so ? `<button class="btn" data-vt-item="${x.so}">Ver o pacote</button>` : ""}<p>${esc(x.lock || "")}${x.season && vtData(x) ? `. Próximo evento: ${vtDiaBR(vtData(x))}.` : "."}</p>${x.id === "dragao" && pg && pg.v >= pg.m ? `<button class="btn" data-vt-dragao>Pegar o prêmio</button>` : ""}${pg ? `<span class="mo-bar"><i style="transform:scaleX(${(pg.v / pg.m).toFixed(3)})"></i></span><small>${preco(pg.v)} de ${preco(pg.m)} ${pg.u}</small>` : ""}</div>`;
  const rel = vtTodos().filter(y => y.id !== x.id && (pac ? 0 : y.kind === x.kind) && !vtTem(y) && vtVenda(y)).sort((a, c) => Math.abs(precoDe(a) - pr) - Math.abs(precoDe(c) - pr)).slice(0, 6);
  return `<button class="vt-volta" data-vt-volta>${ic("back")}Voltar</button><div class="vt-item r-${rk}"><div class="vt-pv">${x.kind === "cor" ? vtMini(x) : x.kind === "tem" ? `<div class="vt-conv" data-conv-de="${x.id.slice(2)}"><p>Bora uma partida?</p><p class="eu">Já estou na sala!</p><p>Hoje eu ganho.</p><p class="eu">Duvido</p></div>` : `<div class="vt-pal k-${x.kind}">${vtCena(x)}</div>${vtPerfil(x)}<small>${x.kind === "ban" || x.kind === "ico" ? "Assim fica" : "Assim ficam a foto e o banner"} no seu perfil</small>`}</div>
    <div class="vt-in"><span class="vt-et">${vtTR(x)}</span><h3 tabindex="-1">${esc(x.name)}</h3><p>${uso}</p>${pac ? `<ul class="vt-kl">${x.itens.map(vtX).map(y => `<li><button data-vt-item="${y.id}"><span class="vt-ki k-${y.kind}">${vtArte(y)}</span><span><b>${esc(y.name)}</b><small>${vtTR(y)}</small></span><em>${skinHas(y.id) ? "Você tem" : preco(y.price)}</em></button></li>`).join("")}</ul>` : ""}${emOferta(x) && !tem ? `<p class="vt-ofn">Oferta do dia: de ${preco(x.price)} por <b>${preco(pr)}</b>. ${vtFalta()}.</p>` : ""}<div class="vt-ac">${acoes}</div>${v && !tem ? `<small class="vt-sal">Seu saldo: ${preco(b)}${b >= pr ? `. Depois da compra: ${preco(b - pr)}` : ""}</small>` : ""}</div></div>${vtFila("Parecidos", rel)}`;
}

/* ---------- moldura da loja ---------- */
function lgShopBox() { let b = $("#lgs-ovl"); if (!b) { b = document.createElement("div"); b.id = "lgs-ovl"; b.className = "vt-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Loja"); document.body.append(b); document.documentElement.classList.add("lg-open") } return b }
function lgShopClose() { if (corProva) { corProva = ""; corPinta(corAtual()) } const b = $("#lgs-ovl"); if (b) b.remove(); vt.item = null; vt.q = ""; document.documentElement.classList.remove("lg-open"); if (tab === "idiomas") renderLingo() }
function lgShopRender(topo) {
  lg = lg || lgLoad(); skinSync(); const box = lgShopBox(); let c = box.querySelector(".vt-corpo");
  if (!c) { box.innerHTML = `<div class="vt"><header class="vt-h"><h2>${ic("store")}Loja</h2><label class="vt-q">${ic("search")}<input type="search" id="vt-q" placeholder="Buscar na loja" aria-label="Buscar na loja" autocomplete="off" enterkeyhint="search"></label><button class="vt-sd" data-mo="abre" title="Moedas de hoje"></button><button class="iconbtn" data-lgs-close aria-label="Fechar a loja">${ic("x")}</button></header>
      <nav class="vt-abas" role="tablist" aria-label="Seções da loja">${VT_ABAS.map(([k, n, i]) => `<button role="tab" data-vt-aba="${k}">${ic(i)}<span>${n}</span></button>`).join("")}</nav><div class="vt-prova" hidden></div><main class="vt-corpo" tabindex="-1"></main></div>`; c = box.querySelector(".vt-corpo"); $("#vt-q").value = vt.q; topo = true }
  const y = c.scrollTop, x = vt.item && vtX(vt.item); box.querySelector(".vt-sd").innerHTML = `${gbI()}<b>${preco(saldo())}</b>`; box.querySelector(".vt-sd").setAttribute("aria-label", `${preco(saldo())} moedas. Ver moedas de hoje`);
  for (const b of box.querySelectorAll("[role=tab]")) { const on = !vt.q && b.dataset.vtAba === vt.aba; b.setAttribute("aria-selected", String(on)); if (on && topo) { const n = b.parentElement; n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2 } }
  const pv = box.querySelector(".vt-prova"); pv.hidden = !corProva; if (corProva) pv.innerHTML = `<span>Experimentando a cor <b>${esc(itemOf("t-" + corProva).name)}</b>. Ela sai quando você fechar a loja.</span><button class="btn ghost sm" data-cor-prova="">Parar</button>`;
  c.innerHTML = x ? vtItem(x) : vt.q.trim() ? `<h3 class="vt-res">Resultados para “${esc(vt.q.trim())}”</h3>` + vtLista([...LG_PACOTES, ...vtTodos()], { tipo: 1 }) : VP[vt.aba]();
  c.scrollTop = topo ? 0 : y;
}
/* aba antiga (hip, chr, ico, ban, cor) ou nova */
let lgsTab = "";
function lgShopOpen(aba, item) { if (!user || !loaded) return; lg = lg || lgLoad(); const v = { hip: "skins", chr: "skins", ico: "perfil", ban: "perfil", cor: "cores" }[lgsTab] || aba; lgsTab = ""; vt.aba = VP[v] ? v : "destaques"; vt.tipo = ""; vt.item = item || null; vtCarrega(); if (typeof dpCarrega === "function") dpCarrega(); lgShopRender(true) }
const vtAbreItem = id => { const c = $(".vt-corpo"); if (!vt.item && c) vt.rol = c.scrollTop; vt.item = id; if (corProva && "t-" + corProva !== id) { corProva = ""; corPinta(corAtual()) } lgShopRender(true); const h = $(".vt-in h3"); if (h) h.focus({ preventScroll: true }) };
function vtFechaItem() { const id = vt.item; vt.item = null; lgShopRender(); const c = $(".vt-corpo"); c.scrollTop = vt.rol; const b = c.querySelector(`[data-vt-item="${id}"]`); if (b) b.focus({ preventScroll: true }) }

/* usar um item: foto e banner, só a foto ou só o banner */
async function vtUsar(x, so) {
  if (!x || !vtTem(x) || !profile || vtUsar.busy) return; if (x.kind === "cor") return corUsa(x.id.slice(2)); const p = profile, cod = x.id.slice(2);
  if (x.kind === "tem") { if (await saveProfile({ settings: { ...(p.settings || {}), conv: cod } })) { convSync(); toast(`Conversas com o tema ${x.name}.`) } if ($("#lgs-ovl")) lgShopRender(); return }
  vtUsar.busy = true;
  if (x.kind === "mol" || x.kind === "efx" || x.kind === "pac") {
    const J = x.kind === "pac" ? x.itens.map(vtX) : [x], um = (...k) => J.find(y => k.includes(y.kind)), f = um("ico", "hip", "chr"), bn = um("ban") || um("hip", "chr"), mo = um("mol"), ef = um("efx"), te = um("tem"), co = um("cor"), n = {};
    if (f || mo) n.avatar = comEnf(f ? vtVal(f) : semEnf(p.avatar), "m", mo ? mo.id.slice(2) : enfDe(p.avatar, "m"));
    if (bn || ef) n.banner = comEnf(bn ? vtVal(bn) : semEnf(p.banner), "e", ef ? ef.id.slice(2) : enfDe(p.banner, "e"));
    if (te || co) n.settings = { ...(p.settings || {}), ...(te ? { conv: te.id.slice(2) } : {}), ...(co ? { cor: co.id.slice(2) } : {}) };
    try { if (await saveProfile(n, true)) { skinSync(); corSync(); toast(x.kind === "mol" ? `Moldura ${x.name} na sua foto.` : x.kind === "efx" ? `Efeito ${x.name} no seu perfil.` : `Pacote ${x.name} no seu perfil!`) } } finally { vtUsar.busy = false } if ($("#lgs-ovl")) lgShopRender(); return;
  }
  const v = vtVal(x), n = x.kind === "ico" || so === "avatar" ? { avatar: v } : x.kind === "ban" || so === "banner" ? { banner: v } : { avatar: v, banner: v };
  try { if (await saveProfile(n)) { skinSync(); toast(x.kind === "ico" || so === "avatar" ? `Foto de perfil: ${x.name}.` : x.kind === "ban" || so === "banner" ? `Banner do perfil: ${x.name}.` : `“${x.name}” no seu perfil!`) } } finally { vtUsar.busy = false } if ($("#lgs-ovl")) lgShopRender();
}

async function vtTira(k) {
  if (k === "cor") return corUsa(""); const p = profile || {}, n = k === "mol" ? { avatar: semEnf(p.avatar) || "preset:p1" } : k === "efx" ? { banner: semEnf(p.banner) || null } : { settings: { ...(p.settings || {}), conv: "" } };
  if (await saveProfile(n, true)) { convSync(); toast({ mol: "Moldura retirada.", efx: "Efeito retirado.", tem: "Conversas com o fundo normal." }[k]) } if ($("#lgs-ovl")) lgShopRender();
}

/* ---------- toques ---------- */
document.addEventListener("click", async e => {
  const c = s => e.target.closest && e.target.closest(s); let b;
  if (c("[data-lg-shop]")) { const a = !!c(".alb-buy"); if (typeof albumClose === "function" && $("#alb-ovl")) albumClose(); lgShopOpen(a ? "baus" : ""); return }
  if (b = c("[data-cor-usa]")) { corProva = ""; corUsa(b.dataset.corUsa); return }
  if (!$("#lgs-ovl")) return;
  if (c("[data-lgs-close]") || e.target.id === "lgs-ovl") { lgShopClose(); return }
  if (c("[data-vt-volta]")) { vtFechaItem(); return }
  if (b = c("[data-vt-aba]")) { vt.aba = b.dataset.vtAba; vt.item = null; vt.q = ""; $("#vt-q").value = ""; vt.tipo = ""; lgShopRender(true); return }
  if (b = c("[data-vt-item]")) { vtAbreItem(b.dataset.vtItem); return }
  if (b = c("[data-vt-tipo]")) { vt.tipo = b.dataset.vtTipo; lgShopRender(); return }
  if (b = c("[data-vt-tg]")) { vt[b.dataset.vtTg] = !vt[b.dataset.vtTg]; lgShopRender(); return }
  if (c("[data-vt-limpa]")) { Object.assign(vt, { tipo: "", rar: "", pode: false, falta: false, q: "" }); $("#vt-q").value = ""; lgShopRender(true); return }
  if (b = c("[data-vt-usa]")) { vtUsar(vtX(b.dataset.vtUsa)); return }
  if (b = c("[data-vt-so]")) { const [s, id] = b.dataset.vtSo.split(":"); vtUsar(vtX(id), s); return }
  if (b = c("[data-vt-tira]")) { vtTira(b.dataset.vtTira); return }
  if (b = c("[data-vt-dragao]")) { b.disabled = true; const r = await walletCall("wallet_claim_dragao"); if (r) toast("🐉 O Enzola Dragão é seu!"); if ($("#lgs-ovl")) lgShopRender(); return }
  if (b = c("[data-vt-compra]")) { comprar(b.dataset.vtCompra); return }
  if (b = c("[data-cor-prova]")) { corProva = b.dataset.corProva; corPinta(corProva || corAtual()); lgShopRender(); return }
  if (c("[data-vt-gratis]")) { await chestFree(); if ($("#lgs-ovl")) lgShopRender() }
});
document.addEventListener("change", e => { const f = e.target.dataset && e.target.dataset.vtF; if (f && $("#lgs-ovl")) { vt[f] = e.target.value; lgShopRender() } });
let vtT = 0; document.addEventListener("input", e => { if (e.target.id !== "vt-q") return; clearTimeout(vtT); vtT = setTimeout(() => { vt.q = e.target.value; vt.item = null; vt.tipo = ""; if ($("#lgs-ovl")) lgShopRender(true) }, 180) });
document.addEventListener("keydown", e => {
  if (!$("#lgs-ovl") || $("#sh-ovl") || $("#alb-ovl") || $("#xf-ovl") || $(".buyc")) return;
  if (e.key === "Escape") { if (vt.item) vtFechaItem(); else lgShopClose(); return }
  if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.matches && e.target.matches(".vt-abas button")) { const L = VT_ABAS.map(a => a[0]), i = (L.indexOf(vt.aba) + (e.key === "ArrowRight" ? 1 : -1) + L.length) % L.length; vt.aba = L[i]; vt.item = null; lgShopRender(true); $(`.vt-abas [data-vt-aba="${L[i]}"]`).focus() }
});
document.addEventListener("click", e => { if (e.target.closest("#shop-btn")) { if (!user || !loaded) { toast("Entre na sua conta para abrir a loja."); return } lgShopOpen() } });
