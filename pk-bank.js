/* Pacote Enzola — Enzola Bank: saldo, extrato, EnzolaCripto, Pix de moedas e o cartão (só enfeite).
   Tudo passa pela carteira no servidor (funções bank_* e crypto_* do Supabase). */
(function () {
  const bk = { tab: "inicio", sum: null, st: [], stEnd: false, filt: "todos", cr: null, pixTo: null, pixQ: "", pixFound: null, confirm: null, busy: false, v: "", msg: "", mes: "", cob: null, cof: null, modo: "mandar", un: "" };
  let root = null;
  const TABS = [["inicio", "🏦", "Início"], ["extrato", "📄", "Extrato"], ["cripto", "📈", "Cripto"], ["pix", "💸", "Pix"], ["cofre", "🐷", "Cofrinho"], ["cartao", "💳", "Cartão"]];
  const SRC = { lingo: "Enzolingo", arcade: "Missões do Arcade", flappy: "Flappy Enzola", manager: "Enzola Manager", arvore: "Árvore do Enzola", lavajato: "Lava-Jato do Enzola", casa: "Casa do Enzola", show: "Show do Enzolão", snake: "Cobra", cards: "Duelo de Cartas", find: "Cadê o Enzola", puzzle: "Quebra-cabeça", destaque: "Destaque do dia", missao: "Missões do dia", estudo: "Matérias pra Estudo", cidade: "Prefeito de Enzópolis", damas: "Damas", eleicao: "Enzola Presidente", "eleicao-conq": "Conquistas do Presidente", silvio: "Show do Enzolão", ideia: "Sugestões", palpite: "Palpites (Esportes)", g2048: "2048", naval: "Batalha Naval", runner: "Enzola Runner", stop: "Stop", termo_mais: "Termo", torre: "Torre de Hipopótamos", truco: "Truco", chess: "Xadrez", group: "Metas de grupo", pix: "Pix recebidos", cripto: "EnzolaCripto", open: "Baús", race: "Corrida", corrida: "Corrida de Hipopótamos", memory: "Jogo da Memória", sequencia: "Sequência de dias", semana: "Baú da semana" };
  const RAR = { comum: "comum", raro: "raro", epico: "épico", lendario: "lendário" };
  const n0 = v => Math.round(Number(v) || 0).toLocaleString("pt-BR");
  const coin = `<img class="eb-c" src="loja/coin.webp" alt="moedas">`;
  const skinName = id => { const s = typeof LG_SKINS !== "undefined" && LG_SKINS.find(x => x.id === id); return s ? s.name : typeof itemNome === "function" ? itemNome(id) : id };
  const W_ = () => (typeof W !== "undefined" && W.data) || {};

  async function rpc(fn, args) { const { data, error } = await sb.rpc(fn, args || {}); if (error) throw error; return data }
  const errMsg = e => { const m = String((e && e.message) || ""); if (/failed to fetch|network|load failed|timeout/i.test(m) || (typeof navigator !== "undefined" && navigator.onLine === false)) return "Sem internet agora. Confira a conexão e tente de novo."; if (/not find the function|function .*not|schema cache|does not exist|PGRST|jwt/i.test(m) || !/[à-úÀ-Ú]|\b(moeda|saldo|voc|limite|faça|já|pix)/i.test(m)) return "O banco não respondeu agora. Tente de novo daqui a pouco."; return m.replace(/^.*?ERROR:\s*/, "") };
  const semSQL = e => /cofre_|cobranca_|function|schema cache|PGRST202/i.test((e && (e.message || "") + (e.code || "")) || "");
  const falhou = m => `<div class="eb-falha"><p>${esc(m)}</p><button class="btn ghost sm" data-bk-re>Tentar de novo</button></div>`;
  async function loadCob() { try { bk.cob = await rpc("cobranca_lista") } catch (e) { bk.cob = semSQL(e) ? "sem" : [] } }
  async function loadCof() { try { const r = await rpc("cofre_json"); bk.cof = r.cofres || [] } catch (e) { bk.cof = semSQL(e) ? "sem" : { err: errMsg(e) } } }

  async function loadSum() { try { bk.sum = await rpc("bank_summary"); if (bk.sum && bk.sum.wallet && typeof walletApply === "function") walletApply(bk.sum.wallet) } catch (e) { bk.sum = { err: errMsg(e) } } }
  async function loadCr() { try { bk.cr = await rpc("crypto_info"); if (bk.cr.wallet && typeof walletApply === "function") walletApply(bk.cr.wallet) } catch (e) { bk.cr = { err: errMsg(e) } } }
  async function loadSt(more) {
    try { const before = more && bk.st.length ? bk.st[bk.st.length - 1].id : null; const r = await rpc("bank_statement", { p_limit: 40, p_before: before }); bk.st = more ? bk.st.concat(r || []) : (r || []); bk.stEnd = (r || []).length < 40; bk.stErr = "" } catch (e) { bk.stErr = errMsg(e); bk.stEnd = bk.stEnd || !more }
  }

  function label(r) {
    const s = r.source, k = r.kind;
    switch (k) {
      case "earn": return ["🎮", SRC[s] || s || "Jogos", "Ganhou jogando"];
      case "bonus": return ["🔥", "Sequência de dias", `Dia ${r.item || ""} de 7`];
      case "buy_skin": return ["🛍️", "Skin " + skinName(r.item), "Compra na loja"];
      case "buy_chest": return ["🧰", "Baú " + (RAR[r.item] || r.item), "Compra na loja"];
      case "open": return ["🎁", "Abriu baú " + (RAR[r.item] || r.item || ""), r.coins ? "Moedas que vieram no baú" : "Fotos e skins"];
      case "free": return ["🎁", "Baú grátis do dia" + (RAR[r.item] ? ": " + RAR[r.item] : ""), "Presente diário"];
      case "chest_earn": return ["🧰", "Ganhou baú " + (RAR[r.item] || r.item || ""), SRC[s] || s || ""];
      case "race": return ["🏇", r.coins > 0 ? "Corrida: acertou o vencedor" : "Corrida: aposta", "Corrida de Hipopótamos"];
      case "xf_out": return ["🎁", "Presente / troca enviada", "Álbum"];
      case "xf_back": return ["↩️", "Proposta devolvida", "Álbum"];
      case "xf_in": case "xf_want_in": return ["📸", "Troca recebida", "Álbum"];
      case "claim": return ["🏆", "Conquista: " + skinName(r.item), "Skin de prêmio"];
      case "group": return ["👥", "Meta do grupo", "Grupos"];
      case "crypto_buy": return ["📈", "Investiu em EnzolaCripto", (Number(r.note) || 0).toLocaleString("pt-BR", { maximumFractionDigits: 4 }) + " ENZ"];
      case "crypto_sell": return ["📉", "Vendeu EnzolaCripto", (Number(r.note) || 0).toLocaleString("pt-BR", { maximumFractionDigits: 4 }) + " ENZ"];
      case "pix_out": return ["💸", "Pix para " + (r.other || "alguém"), r.note ? "“" + r.note + "”" : "Pix enviado"];
      case "pix_in": return ["💰", "Pix de " + (r.other || "alguém"), r.note ? "“" + r.note + "”" : "Pix recebido"];
      case "cofre_in": return ["🐷", "Guardou no cofrinho", (r.item || "") + (r.note ? " · " + n0(r.note) + " moedas" : "")];
      case "cofre_out": return ["🐷", "Tirou do cofrinho", (r.item || "") + (r.note ? " · " + n0(r.note) + " moedas" : "")];
      default: return ["•", "Movimentação", SRC[s] || ""];
    }
  }
  const dayLbl = iso => { const d = new Date(iso), t = new Date(), y = new Date(); y.setDate(t.getDate() - 1); const same = (a, b) => a.toDateString() === b.toDateString(); return same(d, t) ? "Hoje" : same(d, y) ? "Ontem" : d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" }) };

  /* ---------- telas ---------- */
  function head() {
    const w = W_(), p = bk.cr && bk.cr.price, cv = p ? Math.floor((w.crypto || 0) * p) : null;
    return `<header class="eb-top"><div class="eb-bal"><small>Saldo disponível</small><b>${coin}${n0(w.coins)}</b>${w.crypto > 0 ? `<span>+ ${cv != null ? n0(cv) : "…"} em EnzolaCripto</span>` : ""}</div></header>
      <nav class="eb-tabs" role="tablist">${TABS.map(([k, e, t]) => `<button role="tab" aria-selected="${bk.tab === k}" class="${bk.tab === k ? "on" : ""}" data-bk-tab="${k}"><span>${e}</span>${t}</button>`).join("")}</nav>`;
  }
  function vInicio() {
    const s = bk.sum; if (!s) return load();
    if (s.err) return falhou(s.err);
    const src = Object.entries(s.by_source || {}).sort((a, b) => b[1] - a[1]).slice(0, 6), max = Math.max(1, ...src.map(x => x[1]));
    const ab = Array.isArray(bk.cob) ? bk.cob.filter(c => !c.minha && c.st === "aberta") : [];
    return `${ab.length ? `<button class="eb-aviso" data-bk-tab="pix"><b>${ab.length === 1 ? `${esc(ab[0].n)} cobrou ${n0(ab[0].coins)} moedas` : `Você tem ${ab.length} cobranças abertas`}</b><span>Ver</span></button>` : ""}<div class="eb-atal"><button data-bk-tab="pix">💸<span>Pix</span></button><button data-bk-x="qr">🔳<span>Meu QR</span></button><button data-bk-tab="cofre">🐷<span>Guardar</span></button><button data-bk-tab="extrato">📄<span>Extrato</span></button></div><div class="eb-grid">
      <div class="eb-box in"><small>Entrou este mês</small><b>+${n0(s.month_in)}</b></div>
      <div class="eb-box out"><small>Saiu este mês</small><b>−${n0(s.month_out)}</b></div>
      <button class="eb-box" data-mo="abre"><small>Ganho hoje · ver limites</small><b>+${n0(s.today_in)}</b></button>
      <div class="eb-box"><small>Baús guardados</small><b>${Object.values((s.wallet || {}).chests || {}).reduce((a, b) => a + (+b || 0), 0)}</b></div></div>
      <h3 class="eb-h">De onde vieram suas moedas este mês</h3>
      ${src.length ? `<div class="eb-bars">${src.map(([k, v]) => `<div class="eb-bar"><span>${esc(SRC[k] || k)}</span><i><b style="width:${Math.round(v / max * 100)}%"></b></i><em>+${n0(v)}</em></div>`).join("")}</div>` : `<p class="muted">Ainda nada este mês. Jogue um minigame ou faça as missões do dia!</p>`}
      <h3 class="eb-h">Últimas movimentações</h3>${stList(bk.st.slice(0, 5))}`;
  }
  function stList(rows) {
    if (!rows.length) return `<p class="muted">Nenhuma movimentação ainda.</p>`;
    let last = ""; return `<div class="eb-st">${rows.map(r => { const [e, t, sub] = label(r), d = dayLbl(r.created_at), h = d !== last ? `<div class="eb-day">${d}</div>` : ""; last = d; const px = r.kind === "pix_in" || r.kind === "pix_out"; return `${h}<div class="eb-row${px ? " px" : ""}"${px ? ` data-bk-rec="${r.id}" role="button" tabindex="0" aria-label="Ver comprovante"` : ""}><span class="eb-ri">${e}</span><span class="eb-rt"><b>${esc(t)}</b><small>${esc(sub)} · ${new Date(r.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</small></span><span class="eb-rv ${r.coins > 0 ? "in" : r.coins < 0 ? "out" : ""}">${r.coins > 0 ? "+" : r.coins < 0 ? "−" : ""}${r.coins ? n0(Math.abs(r.coins)) : "—"}</span></div>` }).join("")}</div>`;
  }
  const TIPO = [["todos", "Tudo"], ["in", "Entradas"], ["out", "Saídas"], ["pix", "Pix"], ["jogos", "Jogos"], ["loja", "Loja"], ["cripto", "Cripto"]];
  const doTipo = (r, f) => f === "todos" || (f === "in" ? r.coins > 0 : f === "out" ? r.coins < 0 : f === "pix" ? /^pix/.test(r.kind) : f === "jogos" ? /^(earn|chest_earn|race|claim|group)$/.test(r.kind) : f === "loja" ? /^(buy_|open|free)/.test(r.kind) : /^crypto/.test(r.kind));
  const mesDe = iso => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` };
  /* o filtro vale para o mês inteiro: antes de mostrar, busca tudo o que falta daquele mês */
  async function carregaMes() { const m = bk.mes, my = ++bk.nMes || (bk.nMes = 1); if (!m) return render(); bk.buscando = true; render(); for (let i = 0; i < 25 && !bk.stEnd && !bk.stErr && bk.st.length && mesDe(bk.st[bk.st.length - 1].created_at) >= m; i++) { await loadSt(true); if (my !== bk.nMes) return } bk.buscando = false; render() }
  function vExtrato() {
    if (bk.stErr && !bk.st.length) return falhou(bk.stErr); const f = bk.filt, base = bk.mes ? bk.st.filter(r => mesDe(r.created_at) === bk.mes) : bk.st, rows = base.filter(r => doTipo(r, f)), ent = rows.reduce((a, r) => a + Math.max(0, r.coins), 0), sai = rows.reduce((a, r) => a + Math.min(0, r.coins), 0);
    const M = Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return [mesDe(d), d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })] });
    return `<div class="eb-fl"><select data-bk-mes aria-label="Mês"><option value="">Todos os meses</option>${M.map(([k, n]) => `<option value="${k}"${k === bk.mes ? " selected" : ""}>${n}</option>`).join("")}</select><select data-bk-f aria-label="Tipo">${TIPO.map(([k, n]) => `<option value="${k}"${k === f ? " selected" : ""}>${n}</option>`).join("")}</select></div>
      ${bk.mes && !bk.buscando ? `<div class="eb-grid"><div class="eb-box in"><small>Entrou</small><b>+${n0(ent)}</b></div><div class="eb-box out"><small>Saiu</small><b>−${n0(-sai)}</b></div></div>` : ""}
      ${bk.buscando ? load() : stList(rows)}${bk.stErr ? falhou(bk.stErr) : ""}${bk.stEnd || bk.mes ? "" : `<button class="btn ghost sm eb-more" data-bk-more>Carregar mais</button>`}`;
  }
  function chart(h) {
    if (!h || h.length < 2) return "";
    const W = 600, H = 170, P = 8, vs = h.map(x => +x[1]), mn = Math.min(...vs), mx = Math.max(...vs), sp = mx - mn || 1;
    const pts = vs.map((v, i) => [P + i * (W - 2 * P) / (vs.length - 1), H - P - (v - mn) / sp * (H - 2 * P)]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" "), up = vs[vs.length - 1] >= vs[0];
    return `<svg class="eb-chart ${up ? "up" : "down"}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Preço da EnzolaCripto nos últimos ${vs.length} dias"><defs><linearGradient id="bkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${d} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z" fill="url(#bkg)"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><circle cx="${pts[pts.length - 1][0]}" cy="${pts[pts.length - 1][1]}" r="5" fill="currentColor"/></svg>
      <div class="eb-cx"><span>${new Date(h[0][0] + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</span><span>mín ${mn.toFixed(2)} · máx ${mx.toFixed(2)}</span><span>hoje</span></div>`;
  }
  function vCripto() {
    const c = bk.cr; if (!c) return load();
    if (c.err) return falhou(c.err);
    const w = W_(), h = c.history || [], p = +c.price, prev = h.length > 1 ? +h[h.length - 2][1] : p, ch = (p - prev) / prev * 100;
    const val = Math.floor((w.crypto || 0) * p), inv = Math.max(0, +c.invested || 0), lucro = (w.crypto > 0) ? val - inv : 0;
    return `<div class="eb-cr"><div class="eb-crh"><span class="eb-crl">🪙</span><div><b>EnzolaCripto</b><small>ENZ · preço de hoje</small></div><div class="eb-crp"><b>${p.toFixed(2)}</b><span class="${ch >= 0 ? "in" : "out"}">${ch >= 0 ? "▲" : "▼"} ${Math.abs(ch).toFixed(1)}% desde ontem</span></div></div>
      ${chart(h)}</div>
      <div class="eb-grid">
        <div class="eb-box"><small>Você tem</small><b>${(w.crypto || 0).toLocaleString("pt-BR", { maximumFractionDigits: 4 })} ENZ</b></div>
        <div class="eb-box"><small>Vale hoje</small><b>${coin}${n0(val)}</b></div>
        ${w.crypto > 0 ? `<div class="eb-box ${lucro >= 0 ? "in" : "out"}"><small>${lucro >= 0 ? "Lucro" : "Prejuízo"} até agora</small><b>${lucro >= 0 ? "+" : "−"}${n0(Math.abs(lucro))}</b></div>` : ""}</div>
      <div class="eb-ops">
        <form class="eb-op" data-bk-buy><b>Investir</b><div class="eb-in">${coin}<input type="number" name="v" min="1" max="${w.coins || 0}" step="1" inputmode="numeric" placeholder="Quantas moedas?" required></div>
          <div class="eb-qk">${[10, 50, 100].filter(v => v <= (w.coins || 0)).map(v => `<button type="button" data-bk-qk="${v}">${v}</button>`).join("")}${w.coins ? `<button type="button" data-bk-qk="${w.coins}">Tudo</button>` : ""}</div>
          <button class="btn sm" ${bk.busy ? "disabled" : ""}>Comprar ENZ</button></form>
        <form class="eb-op" data-bk-sellf><b>Resgatar</b><div class="eb-in"><input type="text" name="u" inputmode="decimal" placeholder="Quanto ENZ?" value="${esc(bk.un)}" aria-label="Quantidade de ENZ" required></div>
          <div class="eb-qk">${w.crypto > 0 ? [[25, "25%"], [50, "Metade"], [100, "Tudo"]].map(([v, n]) => `<button type="button" data-bk-pc="${v}">${n}</button>`).join("") : ""}</div>
          <button class="btn ghost sm" ${w.crypto > 0 && !bk.busy ? "" : "disabled"}>Vender ENZ</button></form></div>
      <p class="eb-note">O preço muda <b>uma vez por dia</b>, por sorteio, e pode subir ou cair até uns 15%.</p>`;
  }
  const pessoas = (L, x) => `<div class="eb-fr">${L.map(p => `<button data-bk-to="${p.user_id}"${x ? ' data-bk-found="1"' : ""}><span class="av sm">${avatar(p.avatar)}</span><small>${esc(pName(p))}</small></button>`).join("")}</div>`;
  function vPix() {
    const w = W_(), s = bk.sum || {}, left = Math.max(0, 1000 - (+s.pix_today || 0)), cobra = bk.modo === "cobrar", temC = Array.isArray(bk.cob);
    const fl = (typeof frAccepted === "function" ? frAccepted() : []).map(f => pOf(other(f))), to = bk.pixTo;
    if (bk.confirm) { const c = bk.confirm; return `<div class="eb-conf"><div class="av lg">${avatar(c.to.avatar)}</div><p>${cobra ? "Cobrar" : "Enviar"} <b>${n0(c.v)} Enzola Coins</b> ${cobra ? "de" : "para"} <b>${esc(pName(c.to))}</b>?</p>${c.msg ? `<p class="muted">“${esc(c.msg)}”</p>` : ""}<div class="eb-act"><button class="btn ghost" data-bk-cx>Voltar</button><button class="btn" data-bk-send ${bk.busy ? "disabled" : ""}>${cobra ? "Enviar cobrança" : "Confirmar Pix"}</button></div></div>` }
    const C = temC ? bk.cob : [], rec = C.filter(c => !c.minha && c.st === "aberta"), env = C.filter(c => c.minha), ST = { aberta: "esperando", paga: "paga ✓", recusada: "recusada", cancelada: "cancelada" };
    return `${rec.length ? `<div class="eb-cob"><h3 class="eb-h">Cobranças para você</h3>${rec.map(c => `<div class="eb-cbr"><span class="av sm">${avatar(c.a)}</span><div><b>${esc(c.n)} · ${n0(c.coins)} moedas</b>${c.msg ? `<small>${esc(c.msg)}</small>` : ""}</div><button class="btn sm" data-bk-cp="${c.id}" ${bk.busy ? "disabled" : ""}>Pagar</button><button class="btn ghost sm" data-bk-cr="${c.id}">Recusar</button></div>`).join("")}</div>` : ""}
      <div class="eb-mod"><div class="pk-seg"><button class="${cobra ? "" : "on"}" data-bk-modo="mandar">Mandar</button><button class="${cobra ? "on" : ""}" data-bk-modo="cobrar">Cobrar</button></div><button class="btn ghost sm" data-bk-x="qr">Meu QR</button><button class="btn ghost sm" data-bk-x="ler">Ler QR</button></div>
      ${cobra && bk.cob === "sem" ? `<p class="muted">As cobranças ainda não foram ativadas no servidor.</p>` : `<h3 class="eb-h">${cobra ? "De quem?" : "Para quem?"}</h3>
      ${to ? `<div class="eb-to"><div class="av sm">${avatar(to.avatar)}</div><b>${esc(pName(to))}</b><small>@${esc(to.username || "")}</small><button class="btn ghost sm" data-bk-tox>Trocar</button></div>` : `${fl.length ? pessoas(fl) : cobra ? `<p class="muted">Você só pode cobrar amigos, e ainda não tem nenhum.</p>` : ""}
        ${cobra ? "" : `<form class="eb-find" data-bk-find><span class="inp">${ic("search")}<input name="q" placeholder="@usuário ou #ID" value="${esc(bk.pixQ)}" aria-label="Buscar pessoa"></span><button class="btn ghost sm">Buscar</button></form>${bk.pixFound ? (bk.pixFound.length ? pessoas(bk.pixFound, 1) : `<p class="muted">Ninguém encontrado.</p>`) : ""}`}`}
      <form class="eb-pixf" data-bk-pix><h3 class="eb-h">Quanto?</h3><div class="eb-in">${coin}<input type="number" name="v" min="1" max="500" step="1" inputmode="numeric" placeholder="Valor" value="${esc(bk.v)}" required></div>
        <input type="text" name="msg" maxlength="80" placeholder="Mensagem (opcional)" value="${esc(bk.msg)}">
        <button class="btn" ${to ? "" : "disabled"}>Continuar</button><small class="muted">${cobra ? "Até 500 moedas por cobrança. O amigo recebe um aviso." : `Até 500 por Pix. Hoje você ainda pode mandar ${n0(left)}.`}</small></form>`}
      ${cobra && env.length ? `<h3 class="eb-h">Suas cobranças</h3>${env.map(c => `<div class="eb-cbr"><span class="av sm">${avatar(c.a)}</span><div><b>${esc(c.n)} · ${n0(c.coins)} moedas</b><small>${ST[c.st] || ""}${c.msg ? " · " + esc(c.msg) : ""}</small></div>${c.st === "aberta" ? `<button class="btn ghost sm" data-bk-cr="${c.id}">Cancelar</button>` : ""}</div>`).join("")}` : ""}`;
  }
  /* ---------- cofrinho ---------- */
  function vCofre() {
    const L = bk.cof; if (!L) return load(); if (L === "sem") return `<p class="muted">O cofrinho ainda não foi ativado no servidor.</p>`; if (L.err) return falhou(L.err);
    const tot = L.reduce((a, c) => a + c.coins, 0);
    return `${tot ? `<div class="eb-grid"><div class="eb-box in"><small>Guardado</small><b>${coin}${n0(tot)}</b></div></div>` : ""}
      ${L.map(c => { const p = Math.min(100, Math.round(c.coins / c.meta * 100)); return `<div class="eb-cof${p >= 100 ? " ok" : ""}"><div class="eb-coft"><b>${esc(c.nome)}</b><span>${p}%</span></div><i class="eb-cofb"><b style="width:${p}%"></b></i><small>${n0(c.coins)} de ${n0(c.meta)} moedas${p >= 100 ? " · Meta batida! 🎉" : ""}</small><div class="eb-qk"><button data-bk-cof="${c.id}|1">Guardar</button><button data-bk-cof="${c.id}|-1" ${c.coins ? "" : "disabled"}>Tirar</button><button data-bk-cofx="${c.id}">Apagar</button></div></div>` }).join("")}
      ${L.length < 6 ? `<form class="eb-op" data-bk-cofn><b>${L.length ? "Novo cofrinho" : "Crie seu primeiro cofrinho"}</b><p class="muted">Separe moedas para não gastar sem querer. Dá para tirar quando quiser.</p><div class="eb-in"><input name="n" maxlength="40" placeholder="Para quê? Ex.: skin lendária" aria-label="Nome" required></div><div class="eb-in">${coin}<input type="number" name="m" min="1" max="1000000" inputmode="numeric" placeholder="Meta" aria-label="Meta em moedas" required></div><button class="btn sm" ${bk.busy ? "disabled" : ""}>Criar</button></form>` : ""}`;
  }
  /* ---------- QR e comprovante ---------- */
  const meuLink = v => `${location.origin}${location.pathname}#pacote/bank/pix/${user.id}${v ? "/" + v : ""}`;
  async function meuQR(v) {
    modalShell(`<h2>Receber por QR code</h2><div class="eb-qr" id="eb-qr"><div class="hub-load"><span class="hub-spin"></span></div></div><label class="fld"><span>Valor (opcional)</span><input type="number" id="eb-qrv" min="1" max="500" inputmode="numeric" value="${v || ""}" placeholder="Quem pagar escolhe"></label><div class="cg-menu-a"><button class="btn ghost" id="eb-qrs">Compartilhar</button></div>`);
    let cv = null, t = 0; const pinta = async () => { const n = parseInt($("#eb-qrv").value, 10); try { cv = await PKU.qr(meuLink(n > 0 && n <= 500 ? n : 0), { px: 520, cor: "#3b1d8f" }); const b = $("#eb-qr"); if (b) { b.innerHTML = ""; b.append(cv) } } catch (e) { const b = $("#eb-qr"); if (b) b.innerHTML = `<p class="muted">Não deu para gerar agora. Confira a internet.</p>` } };
    pinta(); $("#eb-qrv").oninput = () => { clearTimeout(t); t = setTimeout(pinta, 300) }; $("#eb-qrs").onclick = () => cv && cv.toBlob(b => shareOrDownload(b, "pix-enzola.png", "Meu QR do Enzola Bank"));
  }
  async function comprovante(r) {
    const c = document.createElement("canvas"), x = c.getContext("2d"), F = "Figtree,system-ui,sans-serif"; c.width = 1080; c.height = 1350; const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, "#3b1d8f"); g.addColorStop(1, "#12102e"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#fff"; x.beginPath(); x.roundRect ? x.roundRect(80, 150, 920, 1050, 48) : x.rect(80, 150, 920, 1050); x.fill(); x.textAlign = "left"; x.fillStyle = "#6d5bd0"; x.font = `700 40px ${F}`; x.fillText("Enzola Bank", 150, 260); x.fillStyle = "#17153a"; x.font = `800 62px ${F}`; x.fillText("Comprovante de Pix", 150, 345); x.font = `800 120px ${F}`; x.fillText(`${n0(Math.abs(r.coins))}`, 150, 510); x.font = `600 44px ${F}`; x.fillStyle = "#5b5a75"; x.fillText("Enzola Coins", 150, 570);
    const d = new Date(r.created_at), eu = typeof nick === "function" ? nick() : "", out = r.kind === "pix_out", L = [["De", out ? eu : r.other || "alguém"], ["Para", out ? r.other || "alguém" : eu], ["Quando", d.toLocaleString("pt-BR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })], ...(r.note ? [["Mensagem", r.note]] : []), ["Código", "EZ" + String(r.id).padStart(8, "0")]]; let y = 670;
    for (const [k, v] of L) { x.fillStyle = "#7c7b95"; x.font = `600 32px ${F}`; x.fillText(k, 150, y); x.fillStyle = "#17153a"; x.font = `700 42px ${F}`; let t = String(v); while (x.measureText(t).width > 780 && t.length > 4) t = t.slice(0, -2); x.fillText(t === String(v) ? t : t + "…", 150, y + 50); y += 108 } x.fillStyle = "rgba(255,255,255,.75)"; x.textAlign = "center"; x.font = `600 30px ${F}`; x.fillText("Moedas de brincadeira do site Jogos Enzola", 540, 1275);
    PKU.saida(await new Promise(ok => c.toBlob(ok, "image/png")), `comprovante-${r.id}.png`, "Comprovante");
  }
  /* cartão: só enfeite, montado com os dados do perfil */
  const CARD_COLORS = [["roxo", "#7c3aed", "#312e81"], ["oceano", "#0ea5e9", "#1e3a8a"], ["esmeralda", "#10b981", "#064e3b"], ["fogo", "#f97316", "#9f1239"], ["noite", "#334155", "#020617"], ["ouro", "#facc15", "#a16207"]];
  function cardNum() { const hx = user.id.replace(/\D/g, "") + "00000000000000"; return `EZ ${hx.slice(0, 4)} ${hx.slice(4, 8)} ${hx.slice(-4).padStart(4, "0")}` }
  function tier() { const w = W_(), p = bk.cr ? +bk.cr.price : 0, tot = (w.coins || 0) + (w.crypto || 0) * p; return tot >= 1500 ? ["Black", "♠"] : tot >= 600 ? ["Ouro", "★"] : tot >= 200 ? ["Prata", "◆"] : ["Bronze", "●"] }
  function vCartao() {
    const st = (profile && profile.settings && profile.settings.bankCard) || "roxo", col = CARD_COLORS.find(c => c[0] === st) || CARD_COLORS[0];
    const p = profile || {}, nm = (p.nickname || uname() || "").toUpperCase(), since = user.created_at ? new Date(user.created_at).toLocaleDateString("pt-BR", { month: "2-digit", year: "2-digit" }) : "--/--", [tn, ti] = tier();
    return `<div class="eb-card-w"><button class="eb-card${bk.flip ? " flip" : ""}" data-bk-flip style="--ca:${col[1]};--cb:${col[2]}" aria-label="Virar o cartão">
      <span class="eb-face front"><span class="eb-cl"><b>Enzola Bank</b><em>${ti} ${tn}</em></span><span class="eb-chip"></span><span class="eb-nfc">)))</span>
        <span class="eb-num">${cardNum()}</span><span class="eb-cb"><span><small>TITULAR</small>${esc(nm)}</span><span><small>MEMBRO DESDE</small>${since}</span><span class="eb-hip">🦛</span></span></span>
      <span class="eb-face back"><span class="eb-strip"></span><span class="eb-sig"><i>${esc(p.nickname || uname())}</i><b>🦛🦛🦛</b></span><span class="eb-bk"><span class="av md">${avatar(p.avatar)}</span><span>@${esc(uname())}${p.tag ? " #" + esc(p.tag) : ""}<small>Cartão de brincadeira · não vale fora do site 😄</small></span></span></span></button></div>
      <p class="muted eb-tip">Toque no cartão para virar. O nível sobe com o seu patrimônio: Bronze, Prata (200), Ouro (600) e Black (1.500 moedas).</p>
      <h3 class="eb-h">Cor do cartão</h3><div class="eb-colors">${CARD_COLORS.map(([k, a, b]) => `<button class="${k === st ? "on" : ""}" data-bk-col="${k}" style="background:linear-gradient(135deg,${a},${b})" aria-label="Cor ${k}"></button>`).join("")}</div>`;
  }
  const load = () => `<div class="hub-load"><span class="hub-spin"></span>Carregando…</div>`;

  function render() {
    if (!root || !root.isConnected) return;
    const v = { inicio: vInicio, extrato: vExtrato, cripto: vCripto, pix: vPix, cofre: vCofre, cartao: vCartao }[bk.tab] || vInicio;
    root.innerHTML = `<div class="eb">${head()}<section class="eb-body">${v()}</section></div>`;
  }
  async function refresh(what) {
    const jobs = []; if (!what || what.includes("sum")) jobs.push(loadSum()); if (!what || what.includes("st")) jobs.push(loadSt(false)); if (!what || what.includes("cr")) jobs.push(loadCr()); if (!what || what.includes("cob")) jobs.push(loadCob()); if (!what || what.includes("cof")) jobs.push(loadCof());
    await Promise.all(jobs); render();
  }
  async function act(fn, args, ok) {
    if (bk.busy) return; bk.busy = true; render(); let deu = false;
    try { const d = await rpc(fn, args); if (d && d.wallet && typeof walletApply === "function") walletApply(d.wallet); if (typeof walletRefresh === "function") walletRefresh(); toast(ok(d)); deu = true }
    catch (e) { toast(errMsg(e)) }
    bk.busy = false; await refresh(); return deu;
  }

  async function mount(el, sub) { root = el; bk.confirm = null; const [t, id, v] = String(sub || "").split("/"); if (TABS.some(x => x[0] === t)) bk.tab = t; render(); refresh();
    if (t === "pix" && /^[0-9a-f-]{36}$/.test(id || "") && user) {   // veio de um QR code: já deixa a pessoa e o valor prontos (só envia depois de confirmar)
      history.replaceState(null, "", "#pacote/bank/pix"); if (id === user.id) return toast("Este QR é o seu."); bk.modo = "mandar"; const n = parseInt(v, 10); bk.v = n > 0 && n <= 500 ? String(n) : ""; const r = await sb.rpc("profiles_of", { ids: [id] }).then(x => x, () => ({})), data = (r.data || [])[0]; if (data) { bk.pixTo = data; render() } else toast("Não achei a pessoa deste QR.");
    } }

  document.addEventListener("click", async e => {
    if (!root || !root.isConnected) return; const c = s => e.target.closest(s); let b;
    if ((b = c("[data-bk-tab]"))) { bk.tab = b.dataset.bkTab; bk.confirm = null; render(); scrollTo(0, 0); return }
    if (c("[data-bk-re]")) { bk.sum = bk.sum && bk.sum.err ? null : bk.sum; bk.cr = bk.cr && bk.cr.err ? null : bk.cr; bk.cof = null; bk.stErr = ""; render(); return refresh() }
    if ((b = c("[data-bk-x]"))) { if (b.dataset.bkX === "qr") return meuQR(); location.hash = "pacote/qr"; return }
    if ((b = c("[data-bk-modo]"))) { lePix(); bk.modo = b.dataset.bkModo; if (bk.modo === "cobrar" && bk.pixTo && !(typeof isFriend === "function" && isFriend(bk.pixTo.user_id))) bk.pixTo = null; render(); return }
    if ((b = c("[data-bk-rec]"))) { const r = bk.st.find(x => String(x.id) === b.dataset.bkRec); if (r) comprovante(r); return }
    if ((b = c("[data-bk-cp]"))) { const q = bk.cob.find(x => x.id === b.dataset.bkCp); if (!q) return; if (q.coins > (W_().coins || 0)) return toast("Saldo insuficiente."); if (await pkConfirm("Pagar cobrança?", `${n0(q.coins)} Enzola Coins para ${q.n}.`, "Pagar")) { if (await act("cobranca_resp", { p_id: q.id, p_ok: true }, () => "Cobrança paga! 💸") && typeof walletRefresh === "function") walletRefresh() } return }
    if ((b = c("[data-bk-cr]"))) { act("cobranca_resp", { p_id: b.dataset.bkCr, p_ok: false }, () => "Pronto."); return }
    if ((b = c("[data-bk-cof]"))) { const [id, s] = b.dataset.bkCof.split("|"), q = bk.cof.find(x => x.id === id); if (!q) return; const v = parseInt(await pkAsk(s === "1" ? `Guardar em “${q.nome}”` : `Tirar de “${q.nome}”`, "", s === "1" ? "Guardar" : "Tirar", s === "1" ? `Você tem ${n0(W_().coins)} moedas` : `Tem ${n0(q.coins)} guardadas`), 10); if (v > 0) act("cofre_mexer", { p_id: id, p_coins: v * +s }, () => s === "1" ? `${n0(v)} moedas guardadas 🐷` : `${n0(v)} moedas voltaram para o saldo.`); return }
    if ((b = c("[data-bk-cofx]"))) { const q = bk.cof.find(x => x.id === b.dataset.bkCofx); if (q && await pkConfirm("Apagar cofrinho?", q.coins ? `As ${n0(q.coins)} moedas voltam para o seu saldo.` : `“${q.nome}” será apagado.`, "Apagar")) act("cofre_apagar", { p_id: q.id }, () => "Cofrinho apagado."); return }
    if ((b = c("[data-bk-pc]"))) { const i = root.querySelector("[data-bk-sellf] input"), t = +(W_().crypto || 0), p = +b.dataset.bkPc; if (i) { bk.un = p === 100 ? "Tudo" : (Math.floor(t * p / 100 * 1e4) / 1e4).toLocaleString("pt-BR", { maximumFractionDigits: 4, useGrouping: false }); i.value = bk.un } return }
    if (c("[data-bk-more]")) { await loadSt(true); render(); return }
    if ((b = c("[data-bk-qk]"))) { const i = root.querySelector("[data-bk-buy] input"); if (i) i.value = b.dataset.bkQk; return }
    if ((b = c("[data-bk-to]"))) { lePix(); const id = b.dataset.bkTo; bk.pixTo = (bk.pixFound || []).find(p => p.user_id === id) || pOf(id); render(); return }
    if (c("[data-bk-tox]")) { lePix(); bk.pixTo = null; render(); return }
    if (c("[data-bk-cx]")) { bk.confirm = null; render(); return }
    if (c("[data-bk-send]")) {
      const cf = bk.confirm, cob = bk.modo === "cobrar"; bk.confirm = null;
      const ok = cob ? await act("cobranca_criar", { p_para: cf.to.user_id, p_coins: cf.v, p_msg: cf.msg || null }, () => `Cobrança enviada para ${pName(cf.to)}.`) : await act("bank_pix", { p_to: cf.to.user_id, p_coins: cf.v, p_msg: cf.msg || null }, () => `Pix enviado para ${pName(cf.to)}! 💸`);
      if (ok) { bk.pixTo = null; bk.v = bk.msg = ""; render(); if (!cob) { const r = bk.st.find(x => x.kind === "pix_out"); if (r && Math.abs(r.coins) === cf.v) comprovante(r) } } return;
    }
    if (c("[data-bk-flip]")) { bk.flip = !bk.flip; const k = root.querySelector(".eb-card"); if (k) k.classList.toggle("flip", bk.flip); return }
    if ((b = c("[data-bk-col]"))) { if (profile) { profile.settings = { ...(profile.settings || {}), bankCard: b.dataset.bkCol }; try { saveProfile({ settings: profile.settings }) } catch (er) { } } render(); return }
  });
  /* o que foi digitado no Pix não some ao trocar de pessoa ou voltar */
  function lePix() { const f = root && root.querySelector("[data-bk-pix]"); if (f) { bk.v = f.v.value; bk.msg = f.msg.value } }
  document.addEventListener("input", e => { if (root && root.isConnected && e.target.closest && e.target.closest("[data-bk-pix]")) lePix(); else if (root && e.target.closest && e.target.closest("[data-bk-sellf]")) bk.un = e.target.value });
  document.addEventListener("change", e => { if (!root || !root.contains(e.target)) return; if (e.target.matches("[data-bk-mes]")) { bk.mes = e.target.value; carregaMes() } else if (e.target.matches("[data-bk-f]")) { bk.filt = e.target.value; render() } });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-bk-rec]")) { e.preventDefault(); e.target.click() } });
  document.addEventListener("submit", async e => {
    if (!root || !root.isConnected) return; const f = e.target;
    if (f.matches("[data-bk-buy]")) { e.preventDefault(); const v = parseInt(f.v.value, 10); if (!(v > 0)) return; if (v > (W_().coins || 0)) return toast("Saldo insuficiente."); if (await pkConfirm("Investir em EnzolaCripto?", `${n0(v)} Enzola Coins viram ENZ pelo preço de hoje. O preço pode cair amanhã.`, "Investir")) act("crypto_buy", { p_coins: v }, d => `Você comprou ${Number(d.units).toLocaleString("pt-BR", { maximumFractionDigits: 4 })} ENZ`) }
    else if (f.matches("[data-bk-sellf]")) {
      e.preventDefault(); const tem = +(W_().crypto || 0), tudo = /^tudo$/i.test(f.u.value.trim()), u = tudo ? tem : parseFloat(f.u.value.replace(/\./g, "").replace(",", ".")); if (!(u > 0)) return toast("Digite quanto quer vender."); if (u > tem + 1e-9) return toast(`Você tem ${tem.toLocaleString("pt-BR", { maximumFractionDigits: 4 })} ENZ.`);
      const v = Math.floor(u * +bk.cr.price); if (v < 1) return toast("É muito pouco: não chega a 1 moeda."); if (await pkConfirm("Vender EnzolaCripto?", `${u.toLocaleString("pt-BR", { maximumFractionDigits: 4 })} ENZ por cerca de ${n0(v)} Enzola Coins.`, "Vender")) { if (await act("crypto_sell", { p_units: tudo || u >= tem ? null : u }, d => `Vendido! +${n0(d.coins)} Enzola Coins`)) { bk.un = ""; render() } }
    }
    else if (f.matches("[data-bk-cofn]")) { e.preventDefault(); act("cofre_criar", { p_nome: f.n.value.trim(), p_meta: parseInt(f.m.value, 10) }, () => "Cofrinho criado! 🐷") }
    else if (f.matches("[data-bk-find]")) {
      e.preventDefault(); lePix(); const q = f.q.value.trim().replace(/^@/, "").toLowerCase(); bk.pixQ = f.q.value; if (q.length < 2) return;
      const { data } = await sb.rpc("find_user2", { q }); bk.pixFound = (data || []).filter(p => p.user_id !== user.id); render();
    }
    else if (f.matches("[data-bk-pix]")) {
      e.preventDefault(); lePix(); const cob = bk.modo === "cobrar"; if (!bk.pixTo) return toast(cob ? "Escolha quem você vai cobrar." : "Escolha quem vai receber.");
      const v = parseInt(f.v.value, 10); if (!(v > 0)) return; if (v > 500) return toast("O máximo por vez é 500 moedas."); if (!cob && v > (W_().coins || 0)) return toast("Saldo insuficiente."); if (!cob && bk.sum && v > 1000 - (+bk.sum.pix_today || 0)) return toast("Passa do limite de hoje.");
      bk.confirm = { to: bk.pixTo, v, msg: f.msg.value.trim() }; render();
    }
  });
  PK.bank = { mount, stop() { root = null } };
})();
