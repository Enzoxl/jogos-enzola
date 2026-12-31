/* Enzola Bank — Pix: página, passo a passo de mandar e cobrar, dividir a conta, histórico por pessoa, QR e comprovante.
   Quem usa é o pk-bank.js. Tudo o que mexe em moedas acontece no servidor (pix.sql). */
window.PIXB = function (C) {
  const bk = C.bk, n0 = v => Math.round(Number(v) || 0).toLocaleString("pt-BR"), coin = `<img class="eb-c" src="loja/coin.webp" alt="moedas">`;
  const P = { v: "home", modo: "mandar", para: [], valor: "", msg: "", cart: -1, eu: true, q: "", ach: null, gente: null, fav: [], pes: null, hist: null, rec: null, feito: null, busy: false, erro: "", cobAb: "" };
  const CART = [["🎂", "Feliz aniversário!", "aniversario", "Aniversário"], ["💐", "Valeu!", "flores", "Valeu"], ["🎉", "Parabéns!", "festeiro", "Parabéns"], ["🏆", "Paguei a aposta", "dourado", "Aposta paga"]];
  const cartDe = m => CART.find(c => String(m || "").startsWith(c[0])), semCart = m => { const c = cartDe(m); return c ? String(m).slice(c[0].length).trim() : String(m || "") };
  const cartHTML = (m, ex = "") => { const c = cartDe(m); return c ? `<div class="px-cart ${ex}" style="background-image:url(loja/b-${c[2]}.webp)"><b>${esc(semCart(m) || c[1])}</b></div>` : m ? `<p class="px-msg">“${esc(m)}”</p>` : "" };
  const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { mandar: sv('<path d="M7 17 17 7M9 7h8v8"/>'), cobrar: sv('<path d="M17 7 7 17M15 17H7V9"/>'), qr: sv('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v6h-6v-2M18 17h2"/>'), ler: sv('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>') };
  const amigos = () => (typeof frAccepted === "function" ? frAccepted() : []).map(f => pOf(other(f))), amigo = id => amigos().some(p => p.user_id === id);
  const todos = () => { const m = new Map(); for (const p of [...(P.ach || []), ...(P.gente || []), ...amigos()]) m.set(p.user_id, { ...m.get(p.user_id), ...p }); return m };
  const pess = id => todos().get(id) || (P.para.find(p => p.user_id === id)) || pOf(id);
  const falta = () => Math.max(0, 1000 - (+(bk.sum || {}).pix_today || 0)), saldo = () => +(C.W_().coins || 0);
  const sd = v => bk.oc ? "••••" : n0(v);
  const val = () => parseInt(String(P.valor).replace(/\D/g, ""), 10) || 0;
  const nome = p => esc(pName(p)), arr = p => p.username && p.username !== "usuário" ? "@" + esc(p.username) : "";
  const semac = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const semFn = e => /PGRST202|schema cache|could not find the function|function .*does not exist/i.test((e && (e.message || "") + " " + (e.code || "")) || "");
  const rede = e => /failed to fetch|network|load failed|timeout|abort/i.test(String((e && e.message) || "")) || navigator.onLine === false;

  /* ---------- quem já trocou Pix com você e os favoritos ---------- */
  async function carrega() {
    try { const r = await C.rpc("pix_pessoas"); P.gente = r.gente || []; P.fav = r.fav || []; P.novo = true } catch (e) { P.gente = P.gente || []; P.novo = !semFn(e) }
  }
  const redor = (p, x = "") => `<span class="av sm">${avatar(p.avatar)}</span><span class="px-pn"><b>${nome(p)}</b><small>${arr(p)}${x}</small></span>`;

  /* ---------- página do Pix ---------- */
  function vHome() {
    const L = Array.isArray(bk.cob) ? bk.cob : [], rec = L.filter(c => !c.minha && c.st === "aberta");
    const fav = P.fav.map(id => pess(id)), rc = (P.gente || []).filter(p => p.n && !P.fav.includes(p.user_id)), gente = [...fav, ...rc].slice(0, 12), lista = gente.length ? gente : amigos().slice(0, 12), ult = bk.st.filter(r => /^pix_/.test(r.kind)).slice(0, 4);
    return `${rec.length ? `<section class="px-sec"><h3 class="eb-h">Para pagar</h3>${rec.map(c => `<div class="eb-cbr"><span class="av sm">${avatar(c.a)}</span><div><b>${esc(c.n)} cobrou ${n0(c.coins)}</b><small>${c.msg ? esc(c.msg) + " · " : ""}${vence(c.at)}</small></div><span class="px-2"><button class="btn sm" data-px="pagar" data-v="${c.id}" ${P.busy ? "disabled" : ""}>Pagar</button><button class="btn ghost sm" data-px="recusa" data-v="${c.id}">Recusar</button></span></div>`).join("")}</section>` : ""}
      <div class="px-ac">${[["mandar", "Mandar"], ["cobrar", "Cobrar"], ["qr", "Receber"], ["ler", "Ler QR"]].map(([k, t]) => `<button data-px="${k}"><i>${I[k]}</i><span>${t}</span></button>`).join("")}</div>
      ${lista.length ? `<section class="px-sec"><h3 class="eb-h">${gente.length ? "Favoritos e recentes" : "Seus amigos"}</h3><div class="px-gente">${lista.map(p => `<button data-px="pessoa" data-v="${p.user_id}"><span class="av${P.fav.includes(p.user_id) ? " fav" : ""}">${avatar(p.avatar)}</span><small>${nome(p)}</small></button>`).join("")}</div></section>` : ""}
      ${minhas(L.filter(c => c.minha))}
      ${ult.length ? `<section class="px-sec"><div class="px-hl"><h3 class="eb-h">Últimos Pix</h3><button class="px-lk" data-px="extrato">Ver todos</button></div>${C.stList(ult)}</section>` : ""}`;
  }
  const vence = at => { const d = 7 - Math.floor((Date.now() - new Date(at)) / 864e5); return d <= 1 ? "vence hoje" : `vence em ${d} dias` };
  const ST = { aberta: "Esperando", paga: "Pagou", recusada: "Recusou", cancelada: "Cancelada", vencida: "Venceu" };
  function minhas(L) {
    if (bk.cob === "sem" || !L.length) return ""; const G = new Map(); for (const c of L) { const k = c.grupo || c.id; G.has(k) ? G.get(k).push(c) : G.set(k, [c]) }
    const lin = c => `<div class="px-cl"><span class="av sm">${avatar(c.a)}</span><span class="px-pn"><b>${esc(c.n)}</b><small class="st-${c.st}">${ST[c.st] || ""}${c.st === "aberta" ? " · " + vence(c.at) : ""}</small></span><b class="px-cv">${n0(c.coins)}</b>${c.st === "aberta" ? `<span class="px-2">${c.lembrar ? `<button class="btn ghost sm" data-px="lembrar" data-v="${c.id}">Lembrar</button>` : ""}<button class="btn ghost sm" data-px="recusa" data-v="${c.id}">Cancelar</button></span>` : ""}</div>`;
    return `<section class="px-sec"><h3 class="eb-h">Suas cobranças</h3>${[...G].slice(0, 8).map(([k, g]) => {
      if (g.length === 1) return `<div class="px-cob">${g[0].msg ? `<small class="px-ct">${esc(g[0].msg)}</small>` : ""}${lin(g[0])}</div>`;
      const ok = g.filter(c => c.st === "paga"), t = g.reduce((a, c) => a + c.coins, 0), rv = ok.reduce((a, c) => a + c.coins, 0), ab = P.cobAb === k;
      return `<div class="px-cob"><button class="px-gr" data-px="abre" data-v="${k}" aria-expanded="${ab}"><span class="px-pn"><b>${esc(g[0].msg || "Conta dividida")}</b><small>${ok.length} de ${g.length} pagaram · ${n0(rv)} de ${n0(t)} moedas</small></span>${ic("chev")}</button><i class="px-bar"><b style="width:${Math.round(rv / t * 100)}%"></b></i>${ab ? g.map(lin).join("") : ""}</div>`;
    }).join("")}</section>`;
  }

  /* ---------- passo a passo ---------- */
  const PASSO = { quem: 1, quanto: 2, revisa: 3 };
  const topo = (t, n) => `<header class="px-ft"><button class="px-bk" data-px="volta" aria-label="Voltar">${ic("back")}</button><h2>${t}</h2>${n ? `<small>${n} de 3</small>` : ""}</header>${n ? `<i class="px-bar" aria-hidden="true"><b style="width:${n * 33.4}%"></b></i>` : ""}`;
  const cob = () => P.modo === "cobrar";
  function vQuem() {
    return `${topo(cob() ? "Cobrar de quem?" : "Mandar para quem?", 1)}<label class="inp px-busca">${ic("search")}<input type="text" id="px-q" value="${esc(P.q)}" placeholder="${cob() ? "Buscar amigo" : "Nome, @usuário ou #ID"}" autocomplete="off" aria-label="Buscar pessoa"></label><div id="px-l">${listaQuem()}</div>${cob() ? `<div class="px-pe" id="px-pe">${peQuem()}</div>` : ""}`;
  }
  const peQuem = () => `<button class="btn" data-px="segue" ${P.para.length ? "" : "disabled"}>${P.para.length > 1 ? `Dividir entre ${P.para.length} amigos` : "Continuar"}</button>`;
  function listaQuem() {
    const q = semac(P.q).trim().replace(/^[@#]/, ""), ok = p => !q || semac(p.nickname).includes(q) || semac(p.username).includes(q), am = amigos().sort((a, b) => pName(a).localeCompare(pName(b), "pt-BR"));
    const lin = p => { const s = P.para.some(x => x.user_id === p.user_id), f = P.fav.includes(p.user_id); return `<div class="px-p${cob() && s ? " on" : ""}"><button data-px="escolhe" data-v="${p.user_id}"${cob() ? ` role="checkbox" aria-checked="${s}"` : ""}>${redor(p)}${cob() ? `<i class="px-ck">${s ? ic("check") : ""}</i>` : ""}</button>${!cob() && P.novo ? `<button class="px-st${f ? " on" : ""}" data-px="fav" data-v="${p.user_id}" aria-pressed="${f}" aria-label="${f ? "Tirar dos" : "Pôr nos"} favoritos">${ic("star")}</button>` : ""}</div>` };
    const sec = (t, L) => L.length ? `<h3 class="eb-h">${t}</h3><div class="px-lista">${L.map(lin).join("")}</div>` : "", visto = new Set(), so = L => L.filter(p => p.user_id !== user.id && !visto.has(p.user_id) && ok(p) && visto.add(p.user_id));
    if (cob()) { const L = so(am); return sec(q ? "Amigos" : "Marque um ou mais amigos", L) || `<p class="muted px-vz">${am.length ? "Nenhum amigo com esse nome." : "Você só pode cobrar amigos, e ainda não tem nenhum."}</p>` }
    const h = sec("Favoritos", so(P.fav.map(pess))) + sec("Recentes", so((P.gente || []).filter(p => p.n).slice(0, q ? 60 : 6))) + sec("Amigos", so(am)), fora = (P.ach || []).filter(p => p.user_id !== user.id && !visto.has(p.user_id));
    return h + (fora.length ? `<h3 class="eb-h">Outras pessoas do site</h3><div class="px-lista">${fora.map(lin).join("")}</div>` : "") || `<p class="muted px-vz">${P.procura ? "Procurando…" : q ? "Ninguém encontrado. Confira o @usuário ou o #ID." : "Digite o @usuário ou o #ID de quem vai receber."}</p>`;
  }
  function vQuanto() {
    const varios = cob() && P.para.length > 1, p = P.para[0], mx = varios ? 5000 : 500;
    return `${topo(cob() ? "Quanto cobrar?" : "Quanto mandar?", 2)}<div class="px-para">${varios ? `<span class="px-pilha">${P.para.slice(0, 5).map(x => `<span class="av sm">${avatar(x.avatar)}</span>`).join("")}</span><span class="px-pn"><b>${P.para.length} amigos</b><small>${P.para.map(nome).join(", ")}</small></span>` : redor(p)}<button class="btn ghost sm" data-px="troca">Trocar</button></div>
      <form data-px-f><label class="px-valor"><span>${varios ? "Valor total" : "Valor"}</span><span class="px-vl">${coin}<input type="text" id="px-v" inputmode="numeric" autocomplete="off" maxlength="5" value="${esc(P.valor)}" placeholder="0" style="width:${Math.max(1, String(P.valor).length) + .6}ch" aria-describedby="px-av"></span></label>
      <div class="px-chips">${(varios ? [50, 100, 500, 1000] : [10, 50, 100, 500]).map(v => `<button type="button" data-px="chip" data-v="${v}">${n0(v)}</button>`).join("")}</div>
      ${varios ? `<label class="px-eu"><input type="checkbox" id="px-eu" ${P.eu ? "checked" : ""}><span>Eu também entro na divisão</span></label>` : ""}
      <p class="px-av" id="px-av" role="status">${avisoV(mx)}</p>
      ${cob() ? "" : `<h3 class="eb-h">Cartão</h3><div class="px-carts" role="radiogroup" aria-label="Cartão">${`<button type="button" role="radio" aria-checked="${P.cart < 0}" class="${P.cart < 0 ? "on" : ""}" data-px="cart" data-v="-1"><i></i><span>Sem cartão</span></button>` + CART.map((c, i) => `<button type="button" role="radio" aria-checked="${P.cart === i}" class="${P.cart === i ? "on" : ""}" data-px="cart" data-v="${i}"><i style="background-image:url(loja/b-${c[2]}.webp)"></i><span>${c[3]}</span></button>`).join("")}</div>`}
      <label class="fld"><span>${cob() ? "Motivo" : "Mensagem"} (opcional)</span><input type="text" id="px-m" maxlength="70" value="${esc(P.msg)}" placeholder="${cob() ? "Ex.: pizza de sexta" : P.cart >= 0 ? CART[P.cart][1] : "Escreva um recado"}" autocomplete="off"></label>
      <div class="px-pe"><button class="btn" id="px-ok" ${erroV() || !val() ? "disabled" : ""}>Continuar</button></div></form>`;
  }
  function erroV() {
    const v = val(), varios = cob() && P.para.length > 1, n = P.para.length + (P.eu ? 1 : 0); if (!v) return "";
    if (varios) return v < n ? `Precisa dar pelo menos 1 moeda para cada um: use ${n} ou mais.` : v > 5000 ? "O máximo para dividir é 5.000." : Math.ceil(v / n) > 500 ? "Passa de 500 moedas por pessoa." : "";
    if (v > 500) return "O máximo por vez é 500 moedas."; if (cob()) return ""; if (v > saldo()) return `Seu saldo é de ${sd(saldo())} moedas.`; return v > falta() ? `Hoje você ainda pode mandar ${n0(falta())}.` : "";
  }
  function avisoV() {
    const e = erroV(), v = val(); if (e) return `<span class="ruim">${e}</span>`;
    if (cob() && P.para.length > 1) { const n = P.para.length + (P.eu ? 1 : 0), b = Math.floor(v / n), r = v % n; return v ? `Cada um paga <b>${n0(b)}</b>${r ? ` (${r === 1 ? "1 pessoa paga" : `${Math.min(r, P.para.length)} pessoas pagam`} 1 a mais)` : ""}.` : "O valor é repartido em partes iguais." }
    if (cob()) return "Até 500 moedas. O amigo recebe um aviso e tem 7 dias para pagar.";
    return v ? `Seu saldo fica em <b>${sd(saldo() - v)}</b>.` : `Seu saldo é de <b>${sd(saldo())}</b>. Hoje você ainda pode mandar ${n0(falta())}.`;
  }
  const msgFinal = () => { const t = P.msg.trim(); return !cob() && P.cart >= 0 ? `${CART[P.cart][0]} ${t || CART[P.cart][1]}` : t };
  function vRevisa() {
    const v = val(), p = P.para[0], varios = cob() && P.para.length > 1, n = P.para.length + (P.eu ? 1 : 0), m = msgFinal();
    return `${topo(cob() ? "Confira a cobrança" : "Confira o Pix", 3)}<div class="px-rev">${varios ? `<span class="px-pilha g">${P.para.slice(0, 5).map(x => `<span class="av">${avatar(x.avatar)}</span>`).join("")}</span>` : `<span class="av lg">${avatar(p.avatar)}</span>`}
      <p>${cob() ? "Cobrar de" : "Para"}</p><h3>${varios ? `${P.para.length} amigos` : nome(p)}</h3><small>${varios ? P.para.map(nome).join(", ") : arr(p)}</small>
      <div class="px-tot">${coin}<b>${n0(v)}</b></div>${cartHTML(m)}</div>
      <dl class="px-dl">${varios ? `<div><dt>Cada um paga</dt><dd>${n0(Math.floor(v / n))}${v % n ? ` ou ${n0(Math.floor(v / n) + 1)}` : ""}</dd></div>${P.eu ? `<div><dt>Sua parte</dt><dd>${n0(Math.floor(v / n) + (v % n > P.para.length ? 1 : 0))}</dd></div>` : ""}` : ""}${cob() ? `<div><dt>Prazo</dt><dd>7 dias</dd></div>` : `<div><dt>Saldo agora</dt><dd>${sd(saldo())}</dd></div><div><dt>Saldo depois</dt><dd>${sd(saldo() - v)}</dd></div>`}</dl>
      ${!cob() && !amigo(p.user_id) ? `<p class="px-alerta">Vocês não são amigos no site. Confira o ${arr(p) || "nome"} antes de mandar.</p>` : ""}${P.erro ? `<p class="px-alerta ruim" role="alert">${esc(P.erro)}</p>` : ""}
      <div class="px-pe"><button class="btn" data-px="envia" ${P.busy ? "disabled" : ""}>${P.busy ? "Enviando…" : P.erro ? "Tentar de novo" : cob() ? "Enviar cobrança" : `Mandar ${n0(v)} moedas`}</button></div>`;
  }
  function vFeito() {
    const f = P.feito, r = f.r, eu = (profile || {}).avatar, varios = f.para.length > 1;
    return `<div class="px-feito"><div class="px-voo${f.cob ? " px-sv" : ""}" aria-hidden="true"><span class="av lg">${avatar(eu)}</span><span class="px-tri">${f.cob ? "" : [0, 1, 2].map(i => `<img src="loja/coin.webp" alt="" style="--i:${i}">`).join("")}<i>${ic("check")}</i></span><span class="av lg">${avatar(f.para[0].avatar)}</span></div>
      <h2 tabindex="-1" id="px-ok2">${f.cob ? varios ? "Cobranças enviadas" : "Cobrança enviada" : f.pago ? "Cobrança paga" : "Pix enviado"}</h2><div class="px-tot">${coin}<b>${n0(f.v)}</b></div><p>${f.cob ? "de" : "para"} <b>${varios ? `${f.para.length} amigos` : nome(f.para[0])}</b></p>${cartHTML(f.m)}
      <div class="px-fa">${r ? `<button class="btn" data-px="recibo">Ver comprovante</button>` : ""}<button class="btn ${r ? "ghost" : ""}" data-px="fim">Concluir</button>${f.cob || f.pago ? "" : `<button class="btn ghost" data-px="denovo">Mandar de novo</button>`}</div></div>`;
  }
  /* ---------- histórico com uma pessoa ---------- */
  function vPessoa() {
    const p = pess(P.pes), H = P.hist, f = P.fav.includes(P.pes), s = k => H.filter(r => r.kind === k).reduce((a, r) => a + Math.abs(r.coins), 0), g = (P.gente || []).find(x => x.user_id === P.pes);
    return `${topo("Pix com " + nome(p))}<div class="px-cab"><span class="av lg">${avatar(p.avatar)}</span><span class="px-pn"><b>${nome(p)}</b><small>${arr(p)}</small></span>${P.novo ? `<button class="px-st${f ? " on" : ""}" data-px="fav" data-v="${P.pes}" aria-pressed="${f}" aria-label="${f ? "Tirar dos" : "Pôr nos"} favoritos">${ic("star")}</button>` : ""}</div>
      <div class="px-2 px-cheio"><button class="btn" data-px="paraesta">Mandar</button>${amigo(P.pes) ? `<button class="btn ghost" data-px="cobraesta">Cobrar</button>` : ""}</div>
      ${H && H.err ? C.falhou(H.err) : !H ? C.load() : `<div class="eb-grid px-g2"><div class="eb-box"><small>Você mandou</small><b>${n0(g ? g.mandou : s("pix_out"))}</b></div><div class="eb-box"><small>Você recebeu</small><b>${n0(g ? g.recebeu : s("pix_in"))}</b></div></div>${H.length ? C.stList(H) : `<p class="muted px-vz">Vocês ainda não trocaram nenhum Pix.</p>`}`}`;
  }
  async function abrePessoa(id) {
    P.v = "pessoa"; P.pes = id; P.hist = null; pinta(true);
    let h; try { h = await C.rpc("pix_com", { p_user: id }) } catch (e) { h = semFn(e) ? bk.st.filter(r => /^pix_/.test(r.kind) && r.item === id) : { err: C.errMsg(e) } } if (P.v === "pessoa" && P.pes === id) { P.hist = h; pinta() }
  }

  /* ---------- enviar ---------- */
  /* cada envio leva um código só dele. Se a internet cair, repetir usa o mesmo código e o banco não cobra de novo */
  const KP = () => "bk-pix:" + (user ? user.id : "");
  function chave(sig) { const a = lsGet(KP()); if (a && a.s === sig && Date.now() - a.t < 9e5) return a.k; const k = crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)); lsSet(KP(), { s: sig, k, t: Date.now() }); return k }
  async function envia() {
    if (P.busy) return; P.busy = true; P.erro = ""; pinta(); const v = val(), m = msgFinal() || null, L = P.para; let r = null, w = null;
    try {
      if (cob()) { bk.cob = L.length > 1 ? await C.rpc("cobranca_dividir", { p_para: L.map(p => p.user_id), p_total: v, p_eu: P.eu, p_msg: m }) : await C.rpc("cobranca_criar", { p_para: L[0].user_id, p_coins: v, p_msg: m }) }
      else {
        const a = { p_to: L[0].user_id, p_coins: v, p_msg: m }; let d;
        try { d = await C.rpc("bank_pix", { ...a, p_key: chave([a.p_to, v, m].join("|")) }) } catch (e) { if (!semFn(e)) throw e; d = await C.rpc("bank_pix", a) }   // banco ainda sem o pix.sql
        r = d.recibo || null; w = d.wallet; lsSet(KP(), null);
      }
      if (w && typeof walletApply === "function") walletApply(w); if (typeof walletRefresh === "function") walletRefresh();
      P.feito = { cob: cob(), v, m, para: L, r }; P.v = "feito"; P.busy = false; pinta(true); try { if (lsGet("pref-vibrate") !== false && navigator.vibrate) navigator.vibrate(30) } catch (e) { } const t = document.getElementById("px-ok2"); if (t) t.focus({ preventScroll: true });
      await Promise.all([C.refresh(["sum", "st", ...(cob() ? [] : ["cob"])]), carrega()]);
      if (!P.feito) return; if (!cob() && !P.feito.r) { P.feito.r = bk.st.find(x => x.kind === "pix_out" && Math.abs(x.coins) === v) || null; if (P.v === "feito") pinta() }
    } catch (e) { P.busy = false; P.erro = rede(e) ? cob() ? "A internet caiu no meio. Veja em “Suas cobranças” se ela já foi enviada antes de tentar de novo." : "A internet caiu no meio do envio. Tente de novo: se o Pix já saiu, ele não é cobrado outra vez." : semFn(e) ? "O banco ainda não foi atualizado para isso." : C.errMsg(e); if (P.v !== "revisa") toast(P.erro); pinta(); const b = document.querySelector('#pacote [data-px="envia"]'); if (b) b.scrollIntoView({ block: "center" }) }
  }
  async function pagar(id) {
    const q = (bk.cob || []).find(x => x.id === id); if (!q || P.busy) return; if (q.coins > saldo()) return toast("Saldo insuficiente.");
    if (!await pkConfirm(`Pagar ${n0(q.coins)} moedas?`, `Para ${q.n}${q.msg ? ": " + q.msg : ""}. Seu saldo fica em ${sd(saldo() - q.coins)}.`, "Pagar", true)) return; P.busy = true; pinta();
    try { const d = await C.rpc("cobranca_resp", { p_id: id, p_ok: true }); if (d.wallet && typeof walletApply === "function") walletApply(d.wallet); if (typeof walletRefresh === "function") walletRefresh(); P.feito = { pago: true, v: q.coins, m: q.msg, para: [{ user_id: q.u, nickname: q.n, username: q.user, avatar: q.a }], r: d.recibo || null }; P.v = "feito" } catch (e) { toast(rede(e) ? "A internet caiu. Tente de novo: se já foi paga, não cobra outra vez." : C.errMsg(e)) }
    P.busy = false; pinta(true); C.refresh(["sum", "st", "cob"]);
  }

  /* ---------- receber por QR ---------- */
  const link = v => `${location.origin}${location.pathname}#pacote/bank/pix/${user.id}${v ? "/" + v : ""}`;
  const img = s => new Promise(ok => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s });
  const fotoDe = a => { const d = document.createElement("div"); d.innerHTML = avatar(typeof semEnf === "function" ? semEnf(a) : a); const i = d.querySelector("img"); return i ? img(i.getAttribute("src")) : Promise.resolve(null) };
  const F = "Figtree,system-ui,sans-serif", cabe = (x, t, w) => { t = String(t); if (x.measureText(t).width <= w) return t; while (t.length > 3 && x.measureText(t + "…").width > w) t = t.slice(0, -1); return t + "…" };
  const caixa = (x, a, b, c, d, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, c, d, r) : x.rect(a, b, c, d) };
  async function qr(v) {
    if (ehConv()) return toast("Crie uma conta para receber Pix.");
    modalShell(`<h2>Receber Pix</h2><div class="px-qr"><div class="px-qh"><span class="av">${avatar((profile || {}).avatar)}</span><span class="px-pn"><b>${esc(nick())}</b><small>@${esc(uname())}</small></span></div><div id="eb-qr"></div></div><label class="fld"><span>Valor (opcional)</span><input type="text" id="eb-qrv" maxlength="3" inputmode="numeric" value="${v || ""}" placeholder="Quem pagar escolhe"></label><div class="px-2 px-cheio"><button class="btn" id="eb-qrs">Compartilhar</button><button class="btn ghost" id="eb-qrc">Copiar link</button></div>`);
    let cv = null, t = 0; const n = () => { const k = parseInt($("#eb-qrv").value, 10); return k > 0 && k <= 500 ? k : 0 }, hip = await img("hipopotamo.webp");
    const p = async () => { try { cv = await PKU.qr(link(n()), { px: 560, cor: "#2a1470", logo: hip }); const b = $("#eb-qr"); if (b) { b.innerHTML = ""; b.append(cv) } } catch (e) { const b = $("#eb-qr"); if (b) b.innerHTML = `<p>Não deu para gerar agora. Confira a internet.</p>` } };
    if (!$("#eb-qrv")) return; p(); $("#eb-qrv").oninput = e => { e.target.value = e.target.value.replace(/\D/g, ""); clearTimeout(t); t = setTimeout(p, 250) };
    $("#eb-qrc").onclick = () => navigator.clipboard.writeText(link(n())).then(() => toast("Link copiado."), () => toast("Não deu para copiar."));
    $("#eb-qrs").onclick = async () => {
      if (!cv) return; const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = 1080; c.height = 1350; fundo(x); x.fillStyle = "#fff"; caixa(x, 110, 250, 860, 920, 56); x.fill(); x.drawImage(cv, 190, 400, 700, 700);
      const ft = await fotoDe((profile || {}).avatar) || hip; if (ft) { x.save(); x.beginPath(); x.arc(540, 250, 96, 0, 7); x.fillStyle = "#fff"; x.fill(); x.beginPath(); x.arc(540, 250, 84, 0, 7); x.clip(); const k = Math.max(168 / ft.width, 168 / ft.height); x.drawImage(ft, 540 - ft.width * k / 2, 250 - ft.height * k / 2, ft.width * k, ft.height * k); x.restore() }
      x.textAlign = "center"; x.fillStyle = "#17153a"; x.font = `800 50px ${F}`; x.fillText(cabe(x, nick(), 760), 540, 396); x.fillStyle = "#fff"; x.font = `800 46px ${F}`; x.fillText(n() ? `Pague ${n0(n())} Enzola Coins` : "Me mande um Pix", 540, 110); x.font = `600 34px ${F}`; x.fillStyle = "rgba(255,255,255,.8)"; x.fillText(`@${uname()} · Enzola Bank`, 540, 1250);
      let bl = null; try { bl = await new Promise(ok => c.toBlob(ok, "image/png")) } catch (e) { bl = await new Promise(ok => cv.toBlob(ok)) } if (bl) shareOrDownload(bl, "pix-enzola.png", "Meu Pix do Enzola Bank");
    };
  }
  /* ---------- comprovante ---------- */
  function fundo(x) { const g = x.createLinearGradient(0, 0, 700, 1350); g.addColorStop(0, "#6a3bea"); g.addColorStop(.5, "#3a1f9e"); g.addColorStop(1, "#130d3a"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); x.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(940, 160, 130 + i * 120, 0, 7); x.arc(940, 160, 70 + i * 120, 0, 7, true); x.fill() } }
  async function recibo(r) {
    const [hip, mo] = await Promise.all([img("hipopotamo.webp"), img("loja/coin.webp"), document.fonts ? document.fonts.load(`800 60px Figtree`).catch(() => 0) : 0]), ct = cartDe(r.note), ci = ct ? await img(`loja/b-${ct[2]}.webp`) : null;
    const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = 1080; c.height = 1350; fundo(x); const T = 300, B = 1262, X = 70, L = 940;
    if (hip) x.drawImage(hip, 660, 52, 300, 351);
    x.save(); x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = 50; x.shadowOffsetY = 18; x.fillStyle = "#fff"; x.beginPath(); const R = 44, y0 = 640, k = 26;   // papel com os recortes dos lados
    x.moveTo(X + R, T); x.lineTo(X + L - R, T); x.arcTo(X + L, T, X + L, T + R, R); x.lineTo(X + L, y0 - k); x.arc(X + L, y0, k, -Math.PI / 2, Math.PI / 2, true); x.lineTo(X + L, B - R); x.arcTo(X + L, B, X + L - R, B, R); x.lineTo(X + R, B); x.arcTo(X, B, X, B - R, R); x.lineTo(X, y0 + k); x.arc(X, y0, k, Math.PI / 2, -Math.PI / 2, true); x.lineTo(X, T + R); x.arcTo(X, T, X + R, T, R); x.closePath(); x.fill(); x.restore();
    x.textAlign = "left"; x.fillStyle = "#fff"; x.font = `800 58px ${F}`; x.fillText("Enzola Bank", 74, 150); x.font = `600 36px ${F}`; x.fillStyle = "rgba(255,255,255,.82)"; x.fillText("Comprovante de Pix", 74, 208);
    if (mo) x.drawImage(mo, 130, 392, 120, 120); x.fillStyle = "#17153a"; x.font = `800 132px ${F}`; x.fillText(n0(Math.abs(r.coins)), 276, 498); x.font = `600 38px ${F}`; x.fillStyle = "#5b5a75"; x.fillText(Math.abs(r.coins) === 1 ? "Enzola Coin" : "Enzola Coins", 280, 560);
    x.strokeStyle = "#cfcbe6"; x.lineWidth = 4; x.setLineDash([14, 14]); x.beginPath(); x.moveTo(X + 52, y0); x.lineTo(X + L - 52, y0); x.stroke(); x.setLineDash([]);
    const out = r.kind === "pix_out", eu = [nick(), uname()], el = [r.other || "Alguém", r.other_u], d = new Date(r.created_at); let y = 716;
    const par = (a, [n, u], px, w) => { x.fillStyle = "#6b6a86"; x.font = `600 30px ${F}`; x.fillText(a, px, y); x.fillStyle = "#17153a"; x.font = `800 42px ${F}`; x.fillText(cabe(x, n, w), px, y + 50); if (u) { x.fillStyle = "#5b45c9"; x.font = `600 32px ${F}`; x.fillText(cabe(x, u, w), px, y + 92) } };
    par("De", out ? [eu[0], "@" + eu[1]] : [el[0], el[1] && "@" + el[1]], 130, 380); par("Para", out ? [el[0], el[1] && "@" + el[1]] : [eu[0], "@" + eu[1]], 560, 390); y = 876;
    par("Data", [d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }), d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })], 130, 380); par("Código", ["EZ" + String(r.id).padStart(8, "0")], 560, 390);
    if (r.note) { const t = ct ? semCart(r.note) || ct[1] : r.note; x.save(); caixa(x, 122, 1014, 836, 196, 30); x.clip(); if (ci) { x.fillStyle = "#1a1240"; x.fillRect(122, 1014, 836, 196); const h = 262, w = ci.width * h / ci.height; x.drawImage(ci, 958 - w + 145, 990, w, h); const g = x.createLinearGradient(258, 0, 760, 0); g.addColorStop(0, "#1a1240"); g.addColorStop(.35, "rgba(16,10,44,.7)"); g.addColorStop(1, "rgba(16,10,44,0)"); x.fillStyle = g } else x.fillStyle = "#f1eefb"; x.fillRect(122, 1014, 836, 196); x.restore();
      x.fillStyle = ci ? "#fff" : "#17153a"; x.font = `700 40px ${F}`; const W = ci ? 460 : 760, ls = [""]; for (const p of t.split(/\s+/)) { const q = (ls[ls.length - 1] + " " + p).trim(); x.measureText(q).width > W && ls[ls.length - 1] ? ls.push(p) : ls[ls.length - 1] = q } const M = ls.slice(0, 3); if (ls.length > 3) M[2] += "…"; M.forEach((s, i) => x.fillText(cabe(x, s, W), 160, 1112 + 14 + (i - (M.length - 1) / 2) * 50)) }
    x.textAlign = "center"; x.fillStyle = "rgba(255,255,255,.75)"; x.font = `600 28px ${F}`; x.fillText("Moedas de brincadeira do site Jogos Enzola", 540, 1314);
    PKU.saida(await new Promise(ok => c.toBlob(ok, "image/png")), `comprovante-${r.id}.png`, "Comprovante");
    if (r.kind === "pix_in" && r.ref && !r.thx) { const o = document.querySelector("#modal .pk-outs"); if (o) { const b = document.createElement("button"); b.className = "btn px-ag"; b.textContent = "Agradecer"; b.onclick = async () => { b.disabled = true; try { await C.rpc("pix_agradecer", { p_ref: r.ref }); r.thx = true; b.textContent = "Agradecimento enviado" } catch (e) { b.disabled = false; toast(C.errMsg(e)) } }; o.before(b) } }
  }

  /* ---------- tela ---------- */
  const TELA = { home: vHome, quem: vQuem, quanto: vQuanto, revisa: vRevisa, feito: vFeito, pessoa: vPessoa };
  const pinta = topoP => { C.render(); if (topoP) scrollTo(0, 0) };
  function comeca(modo, para, v) {
    if (ehConv()) return toast(modo === "cobrar" ? "Crie uma conta para cobrar." : "Crie uma conta para mandar Pix.");
    if (modo === "cobrar" && bk.cob === "sem") return toast("As cobranças ainda não foram ativadas no servidor.");
    Object.assign(P, { modo, para: para ? [para] : [], valor: v ? String(v) : "", msg: "", cart: -1, q: "", ach: null, erro: "", feito: null, v: para ? "quanto" : "quem", dir: !!para }); bk.tab = "pix"; pinta(true);
  }
  function volta() { P.erro = ""; P.v = P.v === "revisa" ? "quanto" : P.v === "quanto" && !P.dir ? "quem" : P.v === "quanto" && P.pes ? "pessoa" : "home"; if (P.v === "home") P.pes = null; pinta(true) }
  const vivo = () => { const r = C.root(); return r && r.isConnected && bk.tab === "pix" };
  async function favorito(id) { const on = !P.fav.includes(id), a = P.fav; P.fav = on ? [...a, id] : a.filter(x => x !== id); if (on && !(P.gente || []).some(p => p.user_id === id)) P.gente = [...(P.gente || []), { ...pess(id), n: 0 }]; P.v === "quem" ? relista() : pinta(); try { P.fav = await C.rpc("pix_favorito", { p_user: id, p_on: on }) } catch (e) { P.fav = a; toast(C.errMsg(e)); P.v === "quem" ? relista() : pinta() } }
  const relista = () => { const l = document.getElementById("px-l"); if (l) l.innerHTML = listaQuem(); const p = document.getElementById("px-pe"); if (p) p.innerHTML = peQuem() };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-px]"); if (!b || !vivo() || !C.root().contains(b)) return; const a = b.dataset.px, v = b.dataset.v;
    if (a === "mandar" || a === "cobrar") { P.pes = null; return comeca(a) } if (a === "qr") return qr(); if (a === "ler") { location.hash = "pacote/qr"; return } if (a === "extrato") { bk.filt = "pix"; bk.mes = ""; bk.tab = "extrato"; return pinta(true) }
    if (a === "pessoa") return abrePessoa(v); if (a === "pagar") return pagar(v); if (a === "recusa") return resp(v); if (a === "lembrar") return lembra(v); if (a === "abre") { P.cobAb = P.cobAb === v ? "" : v; return pinta() }
    if (a === "volta") return volta(); if (a === "troca") { P.dir = false; P.v = "quem"; return pinta(true) } if (a === "fav") return favorito(v);
    if (a === "escolhe") { const p = pess(v); if (!cob()) { P.para = [p]; P.v = "quanto"; P.dir = false; pinta(true); return foca() } P.para = P.para.some(x => x.user_id === v) ? P.para.filter(x => x.user_id !== v) : P.para.length >= 10 ? (toast("Dá para dividir com até 10 amigos."), P.para) : [...P.para, p]; return relista() }
    if (a === "segue") { P.v = "quanto"; P.dir = false; pinta(true); return foca() }
    if (a === "chip") { P.valor = v; const i = document.getElementById("px-v"); i.value = v; return mudou() }
    if (a === "cart") { P.cart = +v; document.querySelectorAll(".px-carts button").forEach(x => { const on = x.dataset.v === v; x.classList.toggle("on", on); x.setAttribute("aria-checked", on) }); const m = document.getElementById("px-m"); if (m) m.placeholder = P.cart >= 0 ? CART[P.cart][1] : "Escreva um recado"; return }
    if (a === "envia") return envia(); if (a === "recibo") return recibo(P.feito.r); if (a === "fim") { P.v = "home"; P.feito = null; P.pes = null; return pinta(true) } if (a === "denovo") return comeca("mandar", P.feito.para[0]);
    if (a === "paraesta") return comeca("mandar", pess(P.pes)); if (a === "cobraesta") return comeca("cobrar", pess(P.pes));
  });
  const foca = () => { if (matchMedia("(hover:hover)").matches) { const i = document.getElementById("px-v"); if (i) i.focus() } };
  async function resp(id) { const q = (bk.cob || []).find(x => x.id === id); if (!q) return; if (!await pkConfirm(q.minha ? "Cancelar a cobrança?" : "Recusar a cobrança?", q.minha ? `${q.n} não vai mais precisar pagar ${n0(q.coins)} moedas.` : `${q.n} recebe um aviso de que você recusou.`, q.minha ? "Cancelar cobrança" : "Recusar")) return; try { await C.rpc("cobranca_resp", { p_id: id, p_ok: false }); toast(q.minha ? "Cobrança cancelada." : "Cobrança recusada.") } catch (e) { toast(C.errMsg(e)) } C.refresh(["cob"]) }
  async function lembra(id) { try { bk.cob = await C.rpc("cobranca_lembrar", { p_id: id }); toast("Lembrete enviado.") } catch (e) { toast(C.errMsg(e)) } pinta() }
  function mudou() { const i = document.getElementById("px-v"); if (i) i.style.width = Math.max(1, i.value.length) + .6 + "ch"; const a = document.getElementById("px-av"); if (a) a.innerHTML = avisoV(); const o = document.getElementById("px-ok"); if (o) o.disabled = !val() || !!erroV() }
  let tq = 0, nq = 0;
  document.addEventListener("input", e => {
    if (!vivo()) return; const i = e.target;
    if (i.id === "px-v") { i.value = i.value.replace(/\D/g, "").replace(/^0+/, ""); P.valor = i.value; mudou() } else if (i.id === "px-m") P.msg = i.value; else if (i.id === "px-eu") { P.eu = i.checked; mudou() }
    else if (i.id === "px-q") { P.q = i.value; const q = i.value.trim().replace(/^@/, "").toLowerCase(), my = ++nq; P.ach = null; P.procura = !cob() && q.length >= 2; relista(); clearTimeout(tq); if (P.procura) tq = setTimeout(async () => { let d = []; try { d = (await sb.rpc("find_user2", { q })).data || [] } catch (er) { } if (my === nq) { P.ach = d; P.procura = false; relista() } }, 350) }
  });
  document.addEventListener("submit", e => { if (!vivo() || !e.target.matches("[data-px-f]")) return; e.preventDefault(); if (!val() || erroV()) return; P.erro = ""; P.v = "revisa"; pinta(true) });
  return {
    leve() { if (P.v === "quem") { relista(); return true } if (P.v === "quanto") { mudou(); return true } return P.v === "feito" || P.v === "revisa" },   // atualização de fundo: não apaga o que está sendo digitado
    view: () => TELA[P.v](), cheio: () => !["home"].includes(P.v), carrega, recibo, qr, comeca, casa() { if (!P.busy) { P.v = "home"; P.pes = null; P.feito = null } }, acha: id => (Array.isArray(P.hist) ? P.hist : []).find(r => String(r.id) === id),
    async doQR(id, v) { if (id === user.id) return toast("Este QR é o seu."); const r = await sb.rpc("profiles_of", { ids: [id] }).then(x => x, () => ({})), p = (r.data || [])[0]; if (!p) return toast("Não achei a pessoa deste QR."); comeca("mandar", p, v > 0 && v <= 500 ? v : 0) }
  };
};
