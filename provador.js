/* Jogos Enzola — Loja: provador (monta o visual inteiro e mostra como fica antes de comprar), Meus visuais (combinações salvas,
   em profiles.settings.looks) e lista de desejos (profiles.settings.vont). Os tipos e as peças ficam em vitrine.js. */
const PV_LUGAR = { foto: ["Foto", ["hip", "chr", "ico"], 1], banner: ["Banner", ["ban", "hip", "chr"], 1] };
const pvLugares = () => [...Object.entries(PV_LUGAR).map(([k, x]) => [k, ...x]), ...Object.keys(VT_LUG).map(k => [k, VT_TIPO[k][0], [k], VT_TIPO[k][5]])].sort((a, b) => b[3] - a[3]);
const pv = { S: {}, l: "foto", auto: false };
const pvVazio = { nom: "Nome normal", tpf: "Página normal", bal: "Balão normal", mol: "Sem moldura", efx: "Sem efeito", tem: "Fundo normal", cor: "Azul original", banner: "Sem banner", fun: "Fundo parado", mas: "Sem mascote", toq: "Sem efeito", pon: "Setinha normal", com: "Sem festa", abe: "Abertura normal", som: "Sem som" };

/* o que está em uso agora em cada lugar */
function pvAtual(l) { const p = profile || {}, id = v => { const m = /^(?:skin|reward):(.+)$/.exec(semEnf(v)); return m ? m[1] : semEnf(v) ? "*" : "" }; if (l === "foto") return id(p.avatar); if (l === "banner") return id(p.banner); const [o, t] = VT_LUG[l], c = o === "s" ? vtCfg(t) : enfDe(o === "a" ? p.avatar : p.banner, t); if (!c) return ""; const x = LG_ITENS.find(y => y.kind === l && vtCod(y) === c); return x ? x.id : "" }
const pvEsc = l => l in pv.S ? pv.S[l] : pvAtual(l);
const pvFalta = () => [...new Set(Object.values(pv.S))].filter(Boolean).map(vtX).filter(x => x && !vtTem(x));
const pvMudou = () => Object.keys(pv.S).some(l => pv.S[l] !== pvAtual(l));
/* o que o site mostra agora: a prova de um item, o visual do provador (só enquanto ele está aberto) ou o que está em uso */
function provaSync() { const P = !!$("#lgs-ovl") && vt.aba === "provador" && !vt.item && !vt.q.trim() && "cor" in pv.S; corPinta(corProva || (P ? pv.S.cor.slice(2) : corAtual())) }

function pvHTML() {
  const Ls = pvLugares(), l = Ls.find(x => x[0] === pv.l) || Ls[0], at = pvEsc(l[0]), v = vtVeste(pv.S), conv = v.settings.conv, F = pvFalta(), tot = F.reduce((a, x) => a + precoDe(x), 0), b = saldo();
  const todos = vtTodos().filter(x => l[2].includes(x.kind) && (vtTem(x) || vtVenda(x))), L = [...todos.filter(vtTem), ...todos.filter(x => !vtTem(x)).sort((a, c) => precoDe(a) - precoDe(c))];
  return `<div class="pv"><div class="pv-v">${vtPerfilV(v)}<div class="vt-conv pv-c"${conv ? ` data-conv-de="${esc(conv)}"` : ""}><p>Bora uma partida?</p><p class="eu${enfDe(v.avatar, "b") ? ` bal-${esc(enfDe(v.avatar, "b"))}` : ""}">Já estou na sala!</p></div>${VS.provaSite()}</div>
    <div class="pv-e"><div class="pv-l" role="tablist" aria-label="O que trocar">${Ls.map(x => { const s = pvEsc(x[0]), y = s && s !== "*" && vtX(s); return `<button role="tab" aria-selected="${x[0] === l[0]}" data-pv-l="${x[0]}"${x[0] in pv.S && pv.S[x[0]] !== pvAtual(x[0]) ? ` class="mu"` : ""}><b>${x[1]}</b><small>${y ? esc(y.name) : s === "*" ? "Sua imagem" : "Padrão"}</small></button>` }).join("")}</div>
      <p class="pv-q">${ic(l[3] ? "users" : "lock")}${l[3] ? "Todos veem" : "Só você vê"}</p>
      <div class="pv-g">${pvVazio[l[0]] ? `<button class="pv-i nada" data-pv-i="" aria-pressed="${at === ""}"><span>${ic("x")}</span><b>${pvVazio[l[0]]}</b></button>` : ""}${L.map(x => `<button class="pv-i k-${x.kind} r-${skinRar(x)[0]}" data-pv-i="${x.id}" aria-pressed="${at === x.id}"><span>${l[0] === "banner" ? `<img src="${vtBan(x)}" alt="" loading="lazy" class="ba">` : l[0] === "foto" ? `<img src="${vtAv(x)}" alt="" loading="lazy" class="fo">` : vtArte(x)}</span><b>${esc(x.name)}</b>${vtTem(x) ? `<small>${vtUsa(x) && !(l[0] in pv.S) ? "Em uso" : "Você tem"}</small>` : vtPreco(x)}</button>`).join("")}</div></div>
    <div class="pv-pe">${F.length ? `<div><b>${F.length === 1 ? "1 item" : `${F.length} itens`} para comprar: ${gbI()}${preco(tot)}</b><small>${b >= tot ? F.map(x => esc(x.name)).join(", ") : `Faltam ${preco(tot - b)} moedas`}</small></div>` : `<div><b>${pvMudou() ? "Você já tem tudo deste visual" : "Este é o seu visual atual"}</b><small>${pvMudou() ? "É só usar." : "Toque nos itens para experimentar."}</small></div>`}
      <span>${pvMudou() ? `<button class="btn ghost" data-pv="limpa">Desfazer</button>` : ""}${F.length ? `<button class="btn" data-pv="compra"${b < tot ? " disabled" : ""}>Comprar e usar</button>` : pvMudou() ? `<button class="btn" data-pv="usa">Usar</button>` : `<button class="btn ghost" data-pv="salva">Salvar em Meus visuais</button>`}</span></div></div>`;
}
/* celular: a prévia passa para a parte que está sendo trocada (perfil, conversa ou site) */
function pvVista() { const v = $(".pv-v"); if (!v || v.scrollWidth <= v.clientWidth + 4) return; const s = VT_LUG[pv.l] ? VT_TIPO[pv.l][2] : "perfil"; v.scrollLeft = v.clientWidth * ({ conversa: 1, site: 2 }[s] || 0) * 1.03 }
function pvEscolhe(id) {
  const l = pv.l, x = id && vtX(id); pv.S[l] = id; if (x && l === "com") VS.festa(vtCod(x), 1); if (x && l === "som") VS.som(vtCod(x));
  if (l === "foto") { if (x && x.kind !== "ico" && (!("banner" in pv.S) || pv.auto)) { pv.S.banner = id; pv.auto = true } else if (x && x.kind === "ico" && pv.auto) { delete pv.S.banner; pv.auto = false } }   // mascote e personagem já trazem o banner
  if (l === "banner") pv.auto = false; for (const k in pv.S) if (pv.S[k] === pvAtual(k)) delete pv.S[k];
  const g = $(".pv-g"), y = g ? g.scrollLeft : 0, r = $(".pv-l"), z = r ? r.scrollLeft : 0; lgShopRender(); if ($(".pv-g")) $(".pv-g").scrollLeft = y; if ($(".pv-l")) $(".pv-l").scrollLeft = z;
}
async function pvCompra(b) {
  const F = pvFalta(), tot = F.reduce((a, x) => a + precoDe(x), 0); if (!F.length || pvCompra.busy) return; pvCompra.busy = true;
  try {
    if (!await buyConfirm({ title: F.length === 1 ? "Comprar item" : `Comprar ${F.length} itens`, name: F.length === 1 ? F[0].name : "Seu visual novo", art: vtArte(F[0]), price: tot, note: F.map(x => x.name).join(", ") + ". É seu para sempre." })) return; if (b) b.disabled = true; let n = 0;
    for (const x of F) { const { data, error } = await sb.rpc(x.kind === "hip" || x.kind === "chr" ? "wallet_buy_skin" : "wallet_buy_item", { p_id: x.id }); if (error) { toast(`${n ? `${n} de ${F.length} comprados. ` : ""}${semRede(error) ? "Sem conexão agora." : walletMsg(error)}`); return } walletApply(data); n++ }
    if (typeof lgBeep === "function") lgBeep("ok"); await pvUsa(F.length === 1 ? "Comprado e em uso!" : "Comprados e em uso!");
  } catch (e) { toast("Não deu certo agora. Tente de novo.") } finally { pvCompra.busy = false; if ($("#lgs-ovl")) lgShopRender() }
}
async function pvUsa(m) { if (pvFalta().length) return; if (await vtAplica(pv.S)) { pv.S = {}; pv.auto = false; corProva = ""; toast(m || "Visual em uso.") } if ($("#lgs-ovl")) lgShopRender() }
/* abre o provador, já com um item (ou um pacote inteiro) vestido */
function pvAbre(id) {
  const x = id && vtX(id); pv.S = {}; pv.auto = false; if (x) { pv.S = vtSlots(x.kind === "pac" ? x.itens.map(vtX) : [x]); const k = Object.keys(pv.S)[0]; pv.l = k || "foto"; pv.auto = x.kind === "hip" || x.kind === "chr"; for (const q in pv.S) if (pv.S[q] === pvAtual(q)) delete pv.S[q] }
  if (!$("#lgs-ovl")) lgShopOpen("provador"); else { vt.aba = "provador"; vt.item = null; vt.q = ""; $("#vt-q").value = ""; vt.tipo = ""; lgShopRender(true) }
}

/* ---------- Meus visuais ---------- */
const looks = () => { const L = profile && profile.settings && profile.settings.looks; return Array.isArray(L) ? L.filter(x => x && typeof x.n === "string").slice(0, 8) : [] };
const lkGrava = async L => saveProfile({ settings: { ...((profile && profile.settings) || {}), looks: L } });
const lkChaves = () => Object.values(VT_LUG).filter(x => x[0] === "s").map(x => x[1]);
function looksHTML() {
  const L = looks(), p = profile || {}, on = x => x.a === (p.avatar || "") && x.b === (p.banner || "") && lkChaves().every(k => ((x.s || {})[k] || "") === vtCfg(k));
  return `<section class="vt-sec lk"><div class="vt-sh"><h3>Meus visuais</h3><small>${L.length ? `${L.length} de 8` : "Salve combinações e troque com um toque"}</small></div><div class="lk-l">${L.map((x, i) => { const bu = semEnf(x.b) ? cssUrl(x.b) : ""; return `<article class="lk-c${on(x) ? " on" : ""}"><button data-lk="usa:${i}" aria-label="Usar o visual ${esc(x.n)}"><span class="lk-b"${bu ? ` style="background-image:url('${esc(bu)}')"` : ""}></span><span class="av">${avatar(x.a)}</span><b>${esc(x.n)}</b><small>${on(x) ? "Em uso" : "Tocar para usar"}</small></button><button class="iconbtn" data-lk="tira:${i}" aria-label="Apagar o visual ${esc(x.n)}">${ic("x")}</button></article>` }).join("")}${L.length < 8 && !L.some(on) ? `<button class="lk-n" data-lk="novo">${ic("plus")}<span>Salvar o visual de agora</span></button>` : ""}</div></section>`;
}
async function lkNovo() {
  const L = looks(); if (L.length >= 8) return toast("Cabem 8 visuais. Apague um antes."); const p = profile || {}, f = pvAtual("foto"), x = f && f !== "*" && vtX(f), base = x ? x.name : "Visual", n = L.some(y => y.n === base) ? `${base} ${L.length + 1}` : base;
  const s = {}; for (const k of lkChaves()) if (vtCfg(k)) s[k] = vtCfg(k);
  if (await lkGrava([...L, { n, a: p.avatar || "", b: p.banner || "", s }])) toast(`Salvo como “${n}”.`); if ($("#lgs-ovl")) { if (vt.aba === "provador") vt.aba = "meus"; lgShopRender(true) }
}
async function lkUsa(i) {
  const x = looks()[i]; if (!x) return; const s = { ...((profile && profile.settings) || {}) }; for (const k of lkChaves()) s[k] = (x.s || {})[k] || "";
  if (await saveProfile({ avatar: x.a || null, banner: x.b || null, settings: s }, true)) { skinSync(); corSync(); if (tab === "perfil") renderProfile(); toast(`Visual “${x.n}” em uso.`) } if ($("#lgs-ovl")) lgShopRender();
}
async function lkTira(i) { const L = looks(), x = L[i]; if (!x) return; if (await lkGrava(L.filter((_, k) => k !== i))) toast(`Visual “${x.n}” apagado. Os itens continuam seus.`); if ($("#lgs-ovl")) lgShopRender() }

/* ---------- lista de desejos ---------- */
const vontade = () => { const L = profile && profile.settings && profile.settings.vont; return Array.isArray(L) ? L.filter(x => typeof x === "string") : [] };
async function vontTroca(id) { const L = vontade(), on = L.includes(id); if (!on && L.length >= 30) return toast("A lista cabe 30 itens."); if (await saveProfile({ settings: { ...((profile && profile.settings) || {}), vont: on ? L.filter(x => x !== id) : [id, ...L] } })) toast(on ? "Tirado da lista de desejos." : "Guardado na lista de desejos."); if ($("#lgs-ovl")) lgShopRender() }

document.addEventListener("click", e => {
  const c = s => e.target.closest && e.target.closest(s); let b;
  if (c("[data-provador]")) { if (!user || !loaded) return; if ($("#modal") && !$("#modal").hidden && typeof closeModal === "function") closeModal(); pvAbre(c("[data-provador]").dataset.provador); return }
  if (!$("#lgs-ovl")) return;
  if (b = c("[data-pv-com]")) return pvAbre(b.dataset.pvCom); if (b = c("[data-vontade]")) return void vontTroca(b.dataset.vontade);
  if (b = c("[data-pv-l]")) { pv.l = b.dataset.pvL; const r = $(".pv-l"), z = r.scrollLeft; lgShopRender(); $(".pv-l").scrollLeft = z; const n = $(`[data-pv-l="${pv.l}"]`); if (n) n.focus({ preventScroll: true }); return }
  if (b = c("[data-pv-i]")) { const id = b.dataset.pvI; pvEscolhe(id); const n = $(`[data-pv-i="${id}"]`); if (n) n.focus({ preventScroll: true }); return }
  if (b = c("[data-pv]")) { const a = b.dataset.pv; if (a === "limpa") { pv.S = {}; pv.auto = false; lgShopRender() } else if (a === "compra") pvCompra(b); else if (a === "usa") pvUsa(); else if (a === "salva") lkNovo(); return }
  if (b = c("[data-lk]")) { const [a, i] = b.dataset.lk.split(":"); if (a === "novo") lkNovo(); else if (a === "usa") lkUsa(+i); else lkTira(+i) }
});
