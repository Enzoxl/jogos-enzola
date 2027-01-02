/* Jogos Enzola — Loja: a tela. Destaques, categorias, busca, filtros, página do item, baús, prêmios e meus itens.
   Os itens e as regras de compra ficam em loja.js; os baús, em album.js; a meta, em moedas.js.
   Para um item novo: uma linha em LG_SKINS ou LG_ITENS (loja.js), as imagens em loja/ e o preço no banco (loja.sql). */
const VT_ABAS = [["destaques", "Destaques", "star"], ["provador", "Provador", "camera"], ["mascote", "Mascote e foto", "user"], ["perfil", "Meu perfil", "image"], ["conversa", "Conversas", "message"], ["site", "Visual do site", "sun"], ["baus", "Baús", "gift"], ["premios", "Prêmios", "trophy"], ["meus", "Meus itens", "check"]];
/* tipo: [nome, plural, seção, o que muda (frase), etiquetas, quem vê: 1 = todos, 0 = só a pessoa] */
const VT_TIPO = {
  hip: ["Mascote", "Mascotes", "mascote", "Troca a sua foto, o seu banner e o mascote que aparece nos jogos.", ["Foto", "Banner", "Mascote"], 1],
  chr: ["Personagem", "Personagens", "mascote", "Troca a sua foto e o seu banner. O mascote dos jogos continua o mesmo.", ["Foto", "Banner"], 1],
  ico: ["Ícone", "Ícones", "mascote", "Troca só a sua foto.", ["Foto"], 1],
  nom: ["Nome especial", "Nomes especiais", "perfil", "Pinta o seu nome no perfil, no feed, nas conversas dos grupos e nos rankings.", ["Nome"], 1],
  tpf: ["Tema do perfil", "Temas do perfil", "perfil", "Muda o fundo e as cores da página inteira do seu perfil.", ["Página do perfil"], 1],
  ban: ["Banner", "Banners", "perfil", "Troca só a imagem do topo do seu perfil.", ["Banner"], 1],
  mol: ["Moldura", "Molduras", "perfil", "Fica em volta da sua foto em todo o site: feed, grupos, conversas e rankings.", ["Em volta da foto"], 1],
  efx: ["Efeito", "Efeitos", "perfil", "Partículas em movimento sobre o banner do seu perfil.", ["Sobre o banner"], 1],
  tem: ["Tema de conversa", "Temas de conversa", "conversa", "Muda o fundo das suas conversas e dos grupos.", ["Fundo do chat"], 0],
  bal: ["Balão", "Balões de conversa", "conversa", "Muda o desenho das suas mensagens, nas conversas e nos grupos.", ["Suas mensagens"], 1],
  fig: ["Pacote de figurinhas", "Figurinhas", "conversa", "12 figurinhas para mandar nas conversas e nos grupos. O botão aparece ao lado do campo de mensagem.", ["Para enviar"], 1],
  cor: ["Cor do site", "Cores do site", "site", "Troca o azul do site inteiro, no tema claro e no escuro, em todos os seus aparelhos.", ["Cores"], 0],
  fun: ["Fundo animado", "Fundos animados", "site", "Coloca movimento atrás de tudo no site.", ["Fundo"], 0],
  mas: ["Mascote no rodapé", "Mascote no rodapé", "site", "O seu mascote anda no rodapé do site, com a skin que você usa na foto.", ["Rodapé"], 0],
  toq: ["Efeito de toque", "Efeitos de toque", "site", "Solta desenhos onde você toca ou clica.", ["Toque"], 0],
  pon: ["Ponteiro", "Ponteiros do mouse", "site", "Troca a setinha do mouse. Só aparece no computador.", ["Mouse"], 0],
  com: ["Comemoração", "Comemorações", "site", "Uma festa na tela quando você ganha moedas.", ["Ao ganhar moedas"], 0],
  abe: ["Abertura", "Telas de abertura", "site", "Troca a tela que aparece enquanto o site abre.", ["Ao abrir"], 0],
  som: ["Som dos botões", "Sons dos botões", "site", "Um som curto quando você toca em um botão.", ["Som"], 0],
  pac: ["Pacote", "Pacotes", "destaques", "Vários itens que combinam, com 20% de desconto. O que você já tem é descontado do preço.", [], 1],
};
const VT_SEC = { mascote: "A sua foto e o mascote que te acompanha nos jogos.", perfil: "O que as pessoas veem quando abrem o seu perfil.", conversa: "A aparência das suas conversas e dos grupos.", site: "Como o site aparece para você. Ninguém mais vê." };
/* onde cada tipo fica guardado: a = foto, b = banner (com a letra do enfeite), s = configurações da conta */
const VT_LUG = { mol: ["a", "m"], nom: ["a", "n"], efx: ["b", "e"], tpf: ["b", "h"], bal: ["a", "b"], tem: ["s", "conv"], cor: ["s", "cor"], fun: ["s", "fun"], mas: ["s", "mas"], toq: ["s", "toq"], pon: ["s", "pon"], com: ["s", "com"], abe: ["s", "abe"], som: ["s", "som"] };
const VT_VS = ["fun", "mas", "toq", "pon", "com", "abe", "som"];   // desenhados em visual.js
const VT_ORD = [["loja", "Ordem da loja"], ["menor", "Menor preço"], ["maior", "Maior preço"], ["rar", "Mais raros"], ["az", "Nome, de A a Z"]], VT_RAR = [["", "Todas as raridades"], ["co", "Comum"], ["ra", "Rara"], ["ep", "Épica"], ["le", "Lendária"]];
/* lançamentos: aparecem em "Novidades" por 30 dias; sem nada recente, fica o último */
const VT_LANC = [["2026-12-29", ["saci", "astronauta", "caramelo", "ninja", "capivara", "farao", "cangaceiro", "funkeiro"]], ["2026-12-31", ["p-casorio"]], ["2027-01-02", ["z-passeio", "t-pordosol", "a-mar", "j-fogos", "t-aurora", "q-melancia", "o-espaco", "c-varinha"]], ["2027-01-02", ["p-amigos", "robo", "vampiro", "viking", "sereia", "p-halloween", "n-ouro", "k-enzola", "onca", "m-arco", "h-galaxia", "b-neon", "f-pirata"]]];
const vtNovos = () => { const lim = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), R = VT_LANC.filter(x => x[0] >= lim); return [...(R.length ? R : VT_LANC.slice(-1))].reverse().flatMap(x => x[1]) };
const vt = { aba: "destaques", tipo: "", q: "", rar: "", ord: "loja", pode: false, falta: false, item: null, rol: 0, hoje: null, dia: "" };

/* ---------- catálogo ---------- */
const vtX = id => LG_SKINS.find(s => s.id === id) || itemOf(id) || LG_PACOTES.find(p => p.id === id) || (typeof REWARDS !== "undefined" && REWARDS[id] ? { id, kind: "hip", rew: true, group: true, price: 0, name: REWARDS[id].name, img: REWARDS[id].avatar, lock: "Acerte as 20 perguntas do Show do Enzolão" } : null);
const vtFaltam = p => p.itens.map(vtX).filter(y => y && !skinHas(y.id));
const vtTem = x => x.kind === "pac" ? !vtFaltam(x).length : x.rew ? typeof rewardsHas === "function" && rewardsHas(x.id) : skinHas(x.id);
const vtVal = x => (x.rew ? "reward:" : "skin:") + x.id;
const vtCod = x => x.id.slice(2), vtCfg = k => ((profile && profile.settings) || {})[k] || "";
const vtUsa = x => { const p = profile || {}, L = VT_LUG[x.kind]; return x.kind === "pac" ? false : x.kind === "cor" ? corAtual() === vtCod(x) : L ? (L[0] === "s" ? vtCfg(L[1]) : enfDe(L[0] === "a" ? p.avatar : p.banner, L[1])) === vtCod(x) : semEnf(x.kind === "ban" ? p.banner : p.avatar) === vtVal(x) };
const vtVenda = x => x.price > 0 && !x.group;
const vtTodos = () => [...LG_SKINS, ...LG_ITENS, ...(typeof REWARDS !== "undefined" ? Object.keys(REWARDS).map(vtX) : [])];
const vtBan = x => x.rew ? REWARDS[x.id].banner : `loja/b-${x.id}.webp`, vtAv = x => x.rew ? x.img : skinAvatarSrc(x.id);
const saldo = () => (W.data && typeof W.data.coins === "number") ? W.data.coins : ((lg && lg.goiabas) || 0);
/* preço de hoje: o do banco, com o desconto da oferta do dia */
const vtHoje = () => vt.hoje && vt.dia === moDia() ? vt.hoje : null;
function precoDe(x) { if (x && x.dupla) return 4000 * x.av.filter(a => !skinHas(a)).length; if (x && x.kind === "pac") return Math.round(vtFaltam(x).reduce((a, y) => a + y.price, 0) * .8); const h = vtHoje(); if (!x || !h) return x ? x.price : 0; return h.oferta === x.id ? h.preco : (h.precos && h.precos[x.id]) || x.price }
const emOferta = x => { const h = vtHoje(); return !!(h && x && h.oferta === x.id && h.preco < x.price) };
async function vtCarrega() { if (!sb || !user || vtHoje()) return; try { const { data, error } = await sb.rpc("loja_hoje"); if (error || !data) return; vt.hoje = data; vt.dia = moDia(); for (const [id, p] of Object.entries(data.precos || {})) { const x = LG_SKINS.find(s => s.id === id) || itemOf(id); if (x && !x.group) x.price = p } if ($("#lgs-ovl")) lgShopRender() } catch (e) { } }

/* prêmios: quanto falta e quando é o evento */
const VT_EV = { noel: "natal", reveillon: "ano", folia: "carnaval", coelho: "pascoa", caipira: "junina", crianca: "criancas", bruxo: "halloween", boia: "hipo", flores: "mulher", paixao: "namorados", gamer: "gamer", brasil: "brasil", aniversario: "enzoladay", gala: "movimento" };
function vtProg(x) {
  const l = lg || {}; let v = 0, m = 0, u = "";
  if (x.id === "dragao" && typeof AK !== "undefined") { for (const g of Object.keys(AK.G)) if (!["boneco", "namoro", "angry", "car", "cidade", "eleicao", "lavajato", "casa", "piano", "story", "manager", "truco", "naval", "chess", "damas", "cards", "stop", "termo-duelo", "draw", "bingo", "termo", "contexto", "lingo", "show", "arvore", "pet", "album", "zoo", "cadeiras", "domino", "blefe", "pistas", "soletra", "volei"].includes(g)) { v += Math.min(AK.G[g].mis.length, AK.gs(g).d.length); m += AK.G[g].mis.length } u = "missões" }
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
const VT_MASC = { Rara: "Raro", "Épica": "Épico", "Lendária": "Lendário", Exclusiva: "Exclusivo", "Clássica": "Clássico" }, vtRn = x => { const n = skinRar(x)[1]; return n === "Evento" ? "de evento" : ["cor", "mol", "com", "abe"].includes(x.kind) ? n : VT_MASC[n] || n }, vtTR = x => x.kind === "pac" ? `Pacote com ${x.itens.length} itens` : `${VT_TIPO[x.kind][0]} ${vtRn(x).toLowerCase()}`;

/* ---------- peças ---------- */
const vtChat = x => `<span class="vt-chat cv-${x.id.slice(2)}"><i></i><i></i><i></i></span>`;
const vtNova = x => x.kind === "mol" && /^m-(ondas|pulsar|radar|orbita|cromo|chamas|eletrica|arco|amizade|assombrada)$/.test(x.id);   // molduras animadas: feitas no CSS, sem imagem
const vtArteP = { nom: x => `<span class="vt-nm"><b class="nm nm-${vtCod(x)}">${esc(typeof nick === "function" ? nick() : "Enzola")}</b></span>`, tpf: x => `<span class="vt-tpf"><i class="tpf tpf-${vtCod(x)}"></i><b></b><u></u></span>`, bal: x => `<span class="vt-bal"><i class="bal-${vtCod(x)}"><p>Bora jogar?</p></i></span>`, fig: () => `<span class="vt-figs">${["oi", "kkk", "boa", "gg"].map(k => `<img src="figurinhas/${k}.webp" alt="" loading="lazy">`).join("")}</span>` };
const vtArte = x => vtArteP[x.kind] ? vtArteP[x.kind](x) : vtNova(x) ? `<span class="vt-mol"><span class="avm ${x.id}"><img src="loja/a-classico.webp" alt="" loading="lazy"></span></span>` : VT_VS.includes(x.kind) ? VS.arte(x) : x.kind === "pac" ? `<span class="vt-kit" style="background-image:url('${vtBan(vtX(x.itens[0]))}')">${x.itens.slice(1).map(vtX).map(y => `<i class="k-${y.kind}">${vtArte(y)}</i>`).join("")}</span>` : x.kind === "mol" ? `<span class="vt-mol"><img src="loja/a-classico.webp" alt="" loading="lazy"><img src="loja/${x.id}.webp" alt="" loading="lazy"></span>` : x.kind === "efx" ? `<span class="vt-ef">${efeitoHTML(x.id.slice(2))}</span>` : x.kind === "tem" ? vtChat(x) : x.kind === "cor" ? `<span class="vt-cor" style="--c0:${x.c[0]};--c1:${x.c[1]};--c2:${x.c[2]}"><i></i><b></b><b></b></span>` : `<img src="${x.kind === "ban" ? vtBan(x) : x.fig || x.img || vtAv(x)}" alt="" loading="lazy" decoding="async">`;
/* skins: o próprio banner, enquadrado no personagem, no lugar do fundo liso */
const vtCena = x => ["hip", "chr"].includes(x.kind) ? `<img class="vt-cena" src="${vtBan(x)}" alt="" loading="lazy" decoding="async">` : vtArte(x);
const vtPreco = x => `<span class="vt-pr">${gbI()}${x.kind === "pac" && !x.dupla ? `<s>${preco(vtFaltam(x).reduce((a, y) => a + y.price, 0))}</s>` : emOferta(x) ? `<s>${preco(x.price)}</s>` : ""}${preco(precoDe(x))}</span>`;
function vtCard(x, o = {}) {
  const rk = x.kind === "pac" ? "ep" : skinRar(x)[0], rn = x.kind === "pac" ? `${x.itens.length} itens` : vtRn(x), tem = vtTem(x), usa = tem && vtUsa(x), p = !tem && !vtVenda(x) ? vtProg(x) : null, meta = typeof metaAtual === "function" && (metaAtual() || {}).id === x.id;
  const pe = usa ? `<span class="vt-ok">${ic("check")}Em uso</span>` : tem ? `<span class="vt-tem">Você tem</span>` : vtVenda(x) ? vtPreco(x) : p ? `<span class="vt-pg"><i style="transform:scaleX(${(p.v / p.m).toFixed(3)})"></i></span><small>${preco(p.v)} de ${preco(p.m)} ${p.u}</small>` : x.season ? `<small>${vtData(x) ? `Evento em ${vtDiaBR(vtData(x))}` : "Skin de evento"}</small>` : `<small>${esc(x.lock || "Prêmio")}</small>`;
  return `<article class="vt-card k-${x.kind} r-${rk}${tem ? " tem" : ""}${!tem && vtVenda(x) && precoDe(x) > saldo() ? " caro" : ""}${!tem && !vtVenda(x) ? " tranca" : ""}">
    <button class="vt-abre" data-vt-item="${x.id}" aria-label="${esc(x.name)}, ${rn.toLowerCase()}${tem ? ", você tem" : vtVenda(x) ? `, ${precoDe(x)} moedas` : ""}"></button>
    <div class="vt-img">${vtCena(x)}${emOferta(x) ? `<em class="vt-sel of">Oferta</em>` : meta && !tem ? `<em class="vt-sel me">Meta</em>` : !tem && !vtVenda(x) ? `<em class="vt-sel lk">${ic("lock")}</em>` : ""}</div>
    <div class="vt-tx"><b>${esc(x.name)}</b><span class="vt-rar">${o.tipo ? vtTR(x) : rn[0].toUpperCase() + rn.slice(1)}</span>${o.tags && ["hip", "chr", "ico"].includes(x.kind) ? vtTags(x.kind) : ""}<div class="vt-pe">${pe}</div></div>
    ${o.usar && tem && !usa && x.kind !== "fig" ? `<button class="btn sm vt-usar" data-vt-usa="${x.id}">Usar</button>` : ""}</article>`;
}
/* o que muda e quem vê, em etiquetas */
const vtTags = (k, q) => `<span class="vt-tags">${VT_TIPO[k][4].map(t => `<i>${t}</i>`).join("")}${q ? `<i class="q${VT_TIPO[k][5] ? "" : " eu"}">${ic(VT_TIPO[k][5] ? "users" : "lock")}${VT_TIPO[k][5] ? "Todos veem" : "Só você vê"}</i>` : ""}</span>`;
/* desenho de onde o item aparece */
const vtOnde = k => `<span class="vt-on o-${k}" aria-hidden="true">${{ conversa: `<i class="c1"></i><i class="c2"></i><i class="c3"></i>`, site: `<i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i>` }[VT_TIPO[k][2]] || `<i class="b"></i><i class="a"></i><i class="n"></i>${k === "hip" ? `<img src="hipopotamo.webp" alt="">` : ""}`}</span>`;
const vtGrade = (L, o) => L.length ? `<div class="vt-grade${L.every(x => x.kind === "ban") ? " larga" : ""}">${L.map(x => vtCard(x, o)).join("")}</div>` : "";
const vtFila = (t, L, sub) => L.length ? `<section class="vt-sec"><div class="vt-sh"><h3>${t}</h3>${sub ? `<small>${sub}</small>` : ""}</div><div class="vt-fila">${L.map(x => vtCard(x, { tipo: 1 })).join("")}</div></section>` : "";

/* aplica uma escolha sobre o perfil atual: S = { foto, banner, mol, efx, cor… }, cada um com o id, "" para tirar. Devolve o que vai para saveProfile */
function vtVeste(S, p = profile || {}) {
  let a = p.avatar || "", b = p.banner || ""; const s = { ...(p.settings || {}) }, troca = (v, n) => Object.entries(enfs(v)).reduce((r, [t, k]) => comEnf(r, t, k), n);
  if ("foto" in S) a = troca(a, S.foto ? vtVal(vtX(S.foto)) : "preset:p1"); if ("banner" in S) b = troca(b, S.banner ? vtVal(vtX(S.banner)) : "");
  for (const k in VT_LUG) if (k in S) { const [o, t] = VT_LUG[k], c = S[k] ? S[k].slice(2) : ""; if (o === "a") a = comEnf(a || "preset:p1", t, c); else if (o === "b") b = comEnf(b, t, c); else s[t] = c }
  return { avatar: a || null, banner: b || null, settings: s };
}
const vtSlots = J => { const S = {}; for (const x of J) { if (["hip", "chr", "ico"].includes(x.kind)) S.foto = S.foto || x.id; if (["hip", "chr", "ban"].includes(x.kind) && (x.kind === "ban" || !S.banner)) S.banner = x.id; if (VT_LUG[x.kind]) S[x.kind] = x.id } return S };
function vtPerfilV(v) {
  const bu = semEnf(v.banner) ? cssUrl(v.banner) : "", tp = enfDe(v.banner, "h"); return `<div class="vt-perfil${tp ? " com-tpf" : ""}"${bu ? ` style="--ban:url('${esc(bu)}')"` : ""}>${tpfHTML(v.banner)}<div class="vt-pb">${efeitoHTML(enfDe(v.banner, "e"))}</div><div class="vt-pi"><span class="av">${avatar(v.avatar)}</span><div><b${nmCls(v.avatar)}>${esc(typeof nick === "function" ? nick() : "")}</b><small>@${esc(uname())}</small></div></div></div>`;
}
const vtPerfil = x => vtPerfilV(vtVeste(!x ? {} : vtSlots(x.kind === "pac" ? x.itens.map(vtX) : [x])));
const vtMini = x => `<div class="vt-mini" style="--c0:${x.c[0]};--c1:${x.c[1]};--c2:${x.c[2]}"><div class="vm-t"><i></i><span></span><span></span><b></b></div><div class="vm-h"></div><div class="vm-g"><i></i><i></i><i></i></div><div class="vm-b"></div></div>`;

/* ---------- filtros ---------- */
function vtFiltra(L) {
  const n = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), q = n(vt.q.trim());
  L = L.filter(x => (!q || n(`${x.name} ${VT_TIPO[x.kind].slice(0, 2).join(" ")} ${skinRar(x)[1]} ${vtRn(x)}`).includes(q)) && (!vt.tipo || q || x.kind === vt.tipo) && (!vt.rar || x.kind !== "pac" && vtRarSel(x, vt.rar)) && (!vt.falta || !vtTem(x)) && (!vt.pode || (!vtTem(x) && vtVenda(x) && precoDe(x) <= saldo())));
  const f = { menor: (a, b) => precoDe(a) - precoDe(b), maior: (a, b) => precoDe(b) - precoDe(a), rar: (a, b) => vtPeso(b) - vtPeso(a) || precoDe(b) - precoDe(a), az: (a, b) => a.name.localeCompare(b.name) }[vt.ord]; return f ? [...L].sort(f) : L;
}
function vtBarra(L, o = {}) {
  const tipos = [...new Set(L.map(x => x.kind))], sel = (id, ops, v, r) => `<label class="vt-s"><span class="sr-only">${r}</span><select data-vt-f="${id}" aria-label="${r}">${ops.map(([k, n]) => `<option value="${k}"${k === v ? " selected" : ""}>${n}</option>`).join("")}</select></label>`;
  return `<div class="vt-filt">${tipos.length > 1 && !vt.q && !o.sec ? `<div class="vt-chips" role="group" aria-label="Tipo">${[["", "Todos"], ...tipos.map(k => [k, VT_TIPO[k][1]])].map(([k, n]) => `<button aria-pressed="${vt.tipo === k}" data-vt-tipo="${k}">${n}</button>`).join("")}</div>` : ""}
    <div class="vt-sels">${sel("rar", VT_RAR, vt.rar, "Raridade")}${sel("ord", VT_ORD, vt.ord, "Ordem")}${o.meus ? "" : `<button class="vt-tg" aria-pressed="${vt.pode}" data-vt-tg="pode">Posso comprar</button><button class="vt-tg" aria-pressed="${vt.falta}" data-vt-tg="falta">Só os que faltam</button>`}</div></div>`;
}
const vtNada = t => `<div class="vt-nada"><img src="hipopotamo.webp" alt="" width="96"><b>${t}</b>${vt.rar || vt.pode || vt.falta || vt.tipo || vt.q ? `<button class="btn ghost sm" data-vt-limpa>Limpar filtros</button>` : ""}</div>`;
const vtLista = (L, o) => { const r = vtFiltra(L); return vtBarra(L, o) + (vtGrade(r, o) || vtNada("Nenhum item com esses filtros.")) };

/* ---------- páginas ---------- */
/* entrada da loja: o que cada seção muda */
const vtGuia = () => `<nav class="vt-guia" aria-label="O que você quer mudar?"><h3>O que você quer mudar?</h3><div>${[["mascote", "hip"], ["perfil", "ban"], ["conversa", "tem"], ["site", "cor"]].map(([a, k]) => `<button data-vt-aba="${a}">${vtOnde(k)}<span><b>${VT_ABAS.find(x => x[0] === a)[1]}</b><small>${VT_SEC[a]}</small></span></button>`).join("")}</div></nav>`;
const vtDeTipo = k => vtTodos().filter(x => x.kind === k && vtVenda(x));
const vtCab = (k, b = "") => `<header class="vt-cab">${vtOnde(k)}<div><h3>${VT_TIPO[k][1]}</h3><p>${VT_TIPO[k][3]}</p>${vtTags(k, 1)}</div>${b}</header>`;
/* uma seção: cada tipo com a explicação e uma amostra; "Ver os 23" abre o tipo inteiro, com filtros */
function vtSecao(a) {
  const K = Object.keys(VT_TIPO).filter(k => VT_TIPO[k][2] === a), L = k => vtDeTipo(k);
  if (vt.tipo && K.includes(vt.tipo)) return `<button class="vt-volta" data-vt-tipo="">${ic("back")}${VT_ABAS.find(x => x[0] === a)[1]}</button>${vtCab(vt.tipo)}${vtLista(L(vt.tipo), { sec: 1 })}`;
  return `<p class="vt-nota">${VT_SEC[a]}</p>${K.map(k => { const T = L(k), F = [...T.filter(x => !vtTem(x)), ...T.filter(vtTem)]; return T.length ? `<section class="vt-tp">${vtCab(k, `<button class="btn ghost sm" data-vt-tipo="${k}">Ver ${T.length === 1 ? "o item" : `os ${T.length}`}</button>`)}<div class="vt-fila${k === "ban" ? " larga" : ""}">${F.slice(0, 10).map(x => vtCard(x)).join("")}</div></section>` : "" }).join("")}`;
}
const vtFalta = () => { const s = Math.max(0, Math.floor((Date.parse(moDia() + "T23:59:59-03:00") - Date.now()) / 60000)); return s >= 60 ? `Termina em ${Math.floor(s / 60)} h` : `Termina em ${s} min` };
const VP = {
  destaques() {
    const h = vtHoje(), of = h && vtX(h.oferta), venda = vtTodos().filter(vtVenda), pode = venda.filter(x => !vtTem(x) && precoDe(x) <= saldo()).sort((a, b) => precoDe(b) - precoDe(a)).slice(0, 8), g = typeof freeLeft === "function" ? freeLeft() : 0, ev = typeof seCard === "function" ? seCard() : "";
    const fundo = of && (of.kind === "cor" ? `background:linear-gradient(120deg,${of.c[0]},${of.c[1]})` : ["hip", "chr", "ban"].includes(of.kind) ? `background-image:url('${vtBan(of)}')` : "");
    return `${of ? `<section class="vt-of r-${skinRar(of)[0]}"><div class="vt-of-f k-${of.kind}" style="${fundo}">${["ico", "mol", "efx", "tem"].includes(of.kind) ? vtArte(of) : ""}</div><div class="vt-of-t"><small>Oferta do dia · 25% de desconto</small><h3>${esc(of.name)}</h3><p>${vtTR(of)} · ${vtFalta()}</p><button class="btn" data-vt-item="${of.id}">${vtTem(of) ? "Você já tem" : `Ver por ${gbI()}${preco(h.preco)}`}</button></div></section>` : ""}
      ${vtGuia()}${typeof duplaDestaque === "function" ? duplaDestaque() : ""}
      ${typeof metaHTML === "function" ? metaHTML(1) : ""}
      ${g || (typeof chestTotal === "function" && chestTotal()) ? `<button class="vt-bau" data-vt-aba="baus">${chestSvg("sm", "comum")}<span><b>${g ? `${g} ${g === 1 ? "baú grátis" : "baús grátis"} para pegar hoje` : `Você tem ${chestTotal()} ${chestTotal() === 1 ? "baú" : "baús"} para abrir`}</b><small>Fotos, moedas e skins</small></span>${ic("chev")}</button>` : ""}
      ${ev ? `<div class="lgs-ev">${ev}</div>` : `<div class="lgs-ev"></div>`}
      ${vtFila("Novidades", vtNovos().map(vtX).filter(Boolean))}${vtFila("Pacotes", LG_PACOTES.filter(p => !vtTem(p)), "20% de desconto nos temáticos")}${vtFila("Sua lista de desejos", vontade().map(vtX).filter(x => x && !vtTem(x)))}${vtFila("Dá para comprar agora", pode, `${preco(saldo())} moedas`)}
      ${vtFila("Lendárias", venda.filter(x => skinRar(x)[0] === "le"), "As mais difíceis da loja")}
      <p class="vt-nota">As moedas vêm dos minigames, do Enzolingo, das missões e dos baús. <button class="link" data-mo="abre">Ver moedas de hoje</button></p>`;
  },
  provador: () => pvHTML(),
  mascote: () => vtSecao("mascote"), perfil: () => vtSecao("perfil"), conversa: () => vtSecao("conversa"), site: () => vtSecao("site"),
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
    return `${looksHTML()}<section class="vt-eu">${vtPerfil()}<div class="vt-col"><div><span>Coleção da loja <b>${tv} de ${V.length}</b></span><i class="mo-bar"><i style="transform:scaleX(${(tv / V.length).toFixed(3)})"></i></i></div><div><span>Prêmios <b>${pt} de ${P.length}</b></span><i class="mo-bar"><i style="transform:scaleX(${(pt / P.length).toFixed(3)})"></i></i></div>
      ${LG_ITENS.some(x => x.kind === "cor" && skinHas(x.id)) ? `<div><span>Cor do site <b>${c ? esc(itemOf("t-" + c).name) : "Azul original"}</b></span>${corEscolha()}</div>` : ""}</div></section>${vtLista(M, { meus: 1, usar: 1 })}`;
  },
};

/* ---------- página de um item ---------- */
const vtSaiu = { mol: "Tirar a moldura", efx: "Tirar o efeito", tem: "Voltar ao fundo normal", cor: "Voltar ao azul" };
function vtItem(x) {
  if (x.dupla && typeof duplaPagina === "function") return duplaPagina(x);
  const rk = x.kind === "pac" ? "ep" : skinRar(x)[0], pac = x.kind === "pac", tem = vtTem(x), usa = tem && vtUsa(x), v = vtVenda(x), pr = precoDe(x), b = saldo(), uso = VT_TIPO[x.kind][3], provavel = pac ? !x.dupla : x.kind !== "fig", pg = vtProg(x), meta = (metaAtual() || {}).id === x.id, skin = x.kind === "hip" || x.kind === "chr", prova = x.kind === "cor" && corProva === x.id.slice(2);
  const acoes = tem ? `${usa ? `<button class="btn" disabled>${ic("check")}Em uso</button>${vtSaiu[x.kind] ? `<button class="btn ghost" data-vt-tira="${x.kind}">${vtSaiu[x.kind]}</button>` : ""}` : x.kind === "fig" ? `<p class="vt-ofn">${ic("check")} É sua. Abra uma conversa e toque no botão de figurinhas.</p>` : `<button class="btn" data-vt-usa="${x.id}">${pac ? "Usar tudo" : skin ? x.kind === "hip" ? "Usar" : "Usar foto e banner" : "Usar"}</button>`}${skin && x.id !== "classico" ? `<div class="vt-2"><button class="btn ghost sm" data-vt-so="avatar:${x.id}">Só a foto</button><button class="btn ghost sm" data-vt-so="banner:${x.id}">Só o banner</button></div>` : ""}`
    : v ? `<button class="btn vt-compra" data-vt-compra="${x.id}"${b < pr ? " disabled" : ""}>${b < pr ? `Faltam ${gbI()}${preco(pr - b)}` : `Comprar por ${gbI()}${preco(pr)}`}</button>${x.kind === "cor" ? `<button class="btn ghost" data-cor-prova="${prova ? "" : x.id.slice(2)}">${prova ? "Parar de experimentar" : "Experimentar no site"}</button>` : ""}${provavel && x.kind !== "cor" ? `<button class="btn ghost" data-pv-com="${x.id}">${ic("camera")}Experimentar no provador</button>` : ""}${pac ? "" : `<button class="btn ghost sm vt-vt" data-vontade="${x.id}" aria-pressed="${vontade().includes(x.id)}">${ic("heart")}${vontade().includes(x.id) ? "Na lista de desejos" : "Guardar na lista de desejos"}</button><div class="vt-2"><button class="btn ghost sm" data-meta="${x.id}" aria-pressed="${meta}">${ic("flag")}${meta ? "Tirar da meta" : "Marcar como meta"}</button><button class="btn ghost sm" data-xf="giftskin:${x.id}"${b < pr ? " disabled" : ""}>${ic("gift")}Presentear</button></div>`}`
    : `<div class="vt-como"><b>Como conseguir</b>${x.so ? `<button class="btn" data-vt-item="${x.so}">Ver o pacote</button>` : ""}<p>${esc(x.lock || "")}${x.season && vtData(x) ? `. Próximo evento: ${vtDiaBR(vtData(x))}.` : "."}</p>${x.id === "dragao" && pg && pg.v >= pg.m ? `<button class="btn" data-vt-dragao>Pegar o prêmio</button>` : ""}${pg ? `<span class="mo-bar"><i style="transform:scaleX(${(pg.v / pg.m).toFixed(3)})"></i></span><small>${preco(pg.v)} de ${preco(pg.m)} ${pg.u}</small>` : ""}</div>`;
  const rel = vtTodos().filter(y => y.id !== x.id && (pac ? 0 : y.kind === x.kind) && !vtTem(y) && vtVenda(y)).sort((a, c) => Math.abs(precoDe(a) - pr) - Math.abs(precoDe(c) - pr)).slice(0, 6);
  return `<button class="vt-volta" data-vt-volta>${ic("back")}Voltar</button><div class="vt-item r-${rk}"><div class="vt-pv">${x.kind === "bal" ? `<div class="vt-conv pv-c"><p>Bora uma partida?</p><p class="eu bal-${vtCod(x)}">Já estou na sala!</p><p class="eu bal-${vtCod(x)}">Hoje eu ganho.</p></div><small>Assim os outros veem as suas mensagens</small>` : x.kind === "fig" ? `<div class="vt-figg">${Object.keys(FIGS).map(k => `<img src="figurinhas/${k}.webp" alt="${FIGS[k]}" loading="lazy">`).join("")}</div>` : VT_VS.includes(x.kind) ? VS.demo(x) : x.kind === "cor" ? vtMini(x) : x.kind === "tem" ? `<div class="vt-conv" data-conv-de="${x.id.slice(2)}"><p>Bora uma partida?</p><p class="eu">Já estou na sala!</p><p>Hoje eu ganho.</p><p class="eu">Duvido</p></div>` : `<div class="vt-pal k-${x.kind}">${vtCena(x)}</div>${vtPerfil(x)}<small>Assim fica no seu perfil</small>`}</div>
    <div class="vt-in"><span class="vt-et">${vtTR(x)}</span><h3 tabindex="-1">${esc(x.name)}</h3><p>${uso}</p>${pac ? "" : vtTags(x.kind, 1)}${pac ? `<ul class="vt-kl">${x.itens.map(vtX).map(y => `<li><button data-vt-item="${y.id}"><span class="vt-ki k-${y.kind}">${vtArte(y)}</span><span><b>${esc(y.name)}</b><small>${vtTR(y)}</small></span><em>${skinHas(y.id) ? "Você tem" : preco(y.price)}</em></button></li>`).join("")}</ul>` : ""}${emOferta(x) && !tem ? `<p class="vt-ofn">Oferta do dia: de ${preco(x.price)} por <b>${preco(pr)}</b>. ${vtFalta()}.</p>` : ""}<div class="vt-ac">${acoes}</div>${v && !tem ? `<small class="vt-sal">Seu saldo: ${preco(b)}${b >= pr ? `. Depois da compra: ${preco(b - pr)}` : ""}</small>` : ""}</div></div>${vtFila("Parecidos", rel)}`;
}

/* ---------- moldura da loja ---------- */
function lgShopBox() { let b = $("#lgs-ovl"); if (!b) { b = document.createElement("div"); b.id = "lgs-ovl"; b.className = "vt-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Loja"); document.body.append(b); document.documentElement.classList.add("lg-open") } return b }
function lgShopClose() { corProva = ""; const b = $("#lgs-ovl"); if (b) b.remove(); pv.S = {}; pv.auto = false; provaSync(); VS.sync(); vt.item = null; vt.q = ""; document.documentElement.classList.remove("lg-open"); if (tab === "idiomas") renderLingo() }
function lgShopRender(topo) {
  lg = lg || lgLoad(); skinSync(); const box = lgShopBox(); let c = box.querySelector(".vt-corpo");
  if (!c) { box.innerHTML = `<div class="vt"><header class="vt-h"><h2>${ic("store")}Loja</h2><label class="vt-q">${ic("search")}<input type="search" id="vt-q" placeholder="Buscar na loja" aria-label="Buscar na loja" autocomplete="off" enterkeyhint="search"></label><button class="vt-sd" data-mo="abre" title="Moedas de hoje"></button><button class="iconbtn" data-lgs-close aria-label="Fechar a loja">${ic("x")}</button></header>
      <nav class="vt-abas" role="tablist" aria-label="Seções da loja">${VT_ABAS.map(([k, n, i]) => `<button role="tab" data-vt-aba="${k}">${ic(i)}<span>${n}</span></button>`).join("")}</nav><div class="vt-prova" hidden></div><main class="vt-corpo" tabindex="-1"></main></div>`; c = box.querySelector(".vt-corpo"); $("#vt-q").value = vt.q; topo = true }
  box.querySelector(".vt").classList.toggle("prov", vt.aba === "provador" && !vt.item && !vt.q.trim()); const y = c.scrollTop, x = vt.item && vtX(vt.item); box.querySelector(".vt-sd").innerHTML = `${gbI()}<b>${preco(saldo())}</b>`; box.querySelector(".vt-sd").setAttribute("aria-label", `${preco(saldo())} moedas. Ver moedas de hoje`);
  for (const b of box.querySelectorAll("[role=tab]")) { const on = !vt.q && b.dataset.vtAba === vt.aba; b.setAttribute("aria-selected", String(on)); if (on && topo) { const n = b.parentElement; n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2 } }
  const fx = box.querySelector(".vt-prova"); fx.hidden = !corProva; if (corProva) fx.innerHTML = `<span>Experimentando a cor <b>${esc(itemOf("t-" + corProva).name)}</b>. Ela sai quando você fechar a loja.</span><button class="btn ghost sm" data-cor-prova="">Parar</button>`;
  c.innerHTML = x ? vtItem(x) : vt.q.trim() ? `<h3 class="vt-res">Resultados para “${esc(vt.q.trim())}”</h3>` + vtLista([...LG_PACOTES, ...vtTodos()], { tipo: 1 }) : VP[vt.aba]();
  c.scrollTop = topo ? 0 : y; provaSync(); VS.sync(); VS.pinta(c); pvVista();
}
/* aba antiga (hip, chr, ico, ban, cor) ou nova */
let lgsTab = "";
function lgShopOpen(aba, item) { if (!user || !loaded) return; lg = lg || lgLoad(); const M = { nom: "perfil", hip: "mascote", chr: "mascote", ico: "mascote", skins: "mascote", ban: "perfil", cor: "site", cores: "site" }, v = M[lgsTab] || M[aba] || aba; lgsTab = ""; vt.aba = VP[v] ? v : "destaques"; vt.tipo = ""; vt.item = item || null; vtCarrega(); if (typeof dpCarrega === "function") dpCarrega(); lgShopRender(true) }
const vtAbreItem = id => { const c = $(".vt-corpo"); if (!vt.item && c) vt.rol = c.scrollTop; vt.item = id; if (corProva && "t-" + corProva !== id) { corProva = ""; corPinta(corAtual()) } lgShopRender(true); const h = $(".vt-in h3"); if (h) h.focus({ preventScroll: true }) };
function vtFechaItem() { const id = vt.item; vt.item = null; lgShopRender(); const c = $(".vt-corpo"); c.scrollTop = vt.rol; const b = c.querySelector(`[data-vt-item="${id}"]`); if (b) b.focus({ preventScroll: true }) }

/* usar um item (ou um pacote): só a foto, só o banner ou tudo o que ele traz */
async function vtUsar(x, so) {
  if (!x || !vtTem(x) || !profile || vtUsar.busy) return; if (x.kind === "cor") return corUsa(vtCod(x)); vtUsar.busy = true;
  const J = x.kind === "pac" ? x.itens.map(vtX).filter(vtTem) : [x], S = vtSlots(J); if (so === "avatar") delete S.banner; if (so === "banner") delete S.foto;
  try { if (await vtAplica(S)) toast(x.kind === "pac" ? `Pacote ${x.name} no seu perfil!` : so === "avatar" || x.kind === "ico" ? `Foto de perfil: ${x.name}.` : so === "banner" || x.kind === "ban" ? `Banner do perfil: ${x.name}.` : `${VT_TIPO[x.kind][0]} ${x.name} em uso.`) } finally { vtUsar.busy = false } if ($("#lgs-ovl")) lgShopRender();
}
/* grava uma escolha de uma vez só e atualiza a cor, as conversas e o mascote */
async function vtAplica(S) {
  const v = vtVeste(S), n = {}; if (v.avatar !== (profile.avatar || null)) n.avatar = v.avatar; if (v.banner !== (profile.banner || null)) n.banner = v.banner; if (Object.keys(S).some(k => VT_LUG[k] && VT_LUG[k][0] === "s")) n.settings = v.settings;
  if (!Object.keys(n).length) return true; const ok = await saveProfile(n, true); if (ok) { skinSync(); corSync(); if (tab === "perfil") renderProfile() } return ok;
}
async function vtTira(k) { if (k === "cor") return corUsa(""); if (await vtAplica({ [k]: "" })) toast(`${VT_TIPO[k][0]} ${k === "mol" ? "retirada" : "retirado"}.`); if ($("#lgs-ovl")) lgShopRender() }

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
  if (b = c("[data-vt-tipo]")) { const sec = vt.aba !== "meus" && !vt.q; vt.tipo = b.dataset.vtTipo; lgShopRender(sec); return }
  if (b = c("[data-vt-tg]")) { vt[b.dataset.vtTg] = !vt[b.dataset.vtTg]; lgShopRender(); return }
  if (c("[data-vt-limpa]")) { Object.assign(vt, { tipo: "", rar: "", pode: false, falta: false, q: "" }); $("#vt-q").value = ""; lgShopRender(true); return }
  if (b = c("[data-vt-usa]")) { vtUsar(vtX(b.dataset.vtUsa)); return }
  if (b = c("[data-vt-so]")) { const [s, id] = b.dataset.vtSo.split(":"); vtUsar(vtX(id), s); return }
  if (b = c("[data-vt-tira]")) { vtTira(b.dataset.vtTira); return }
  if (b = c("[data-vt-dragao]")) { b.disabled = true; const r = await walletCall("wallet_claim_dragao"); if (r) toast("🐉 O Enzola Dragão é seu!"); if ($("#lgs-ovl")) lgShopRender(); return }
  if (b = c("[data-vt-compra]")) { comprar(b.dataset.vtCompra); return }
  if (b = c("[data-cor-prova]")) { corProva = b.dataset.corProva; lgShopRender(); return }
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
