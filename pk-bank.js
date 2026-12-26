/* Pacote Enzola — Enzola Bank: saldo, extrato, EnzolaCripto, Pix de moedas e o cartão (só enfeite).
   Tudo passa pela carteira no servidor (funções bank_* e crypto_* do Supabase). */
(function () {
  const bk = { tab: "inicio", sum: null, st: [], stEnd: false, filt: "todos", cr: null, pixTo: null, pixQ: "", pixFound: null, confirm: null, busy: false };
  let root = null;
  const TABS = [["inicio", "🏦", "Início"], ["extrato", "📄", "Extrato"], ["cripto", "📈", "Cripto"], ["pix", "💸", "Pix"], ["cartao", "💳", "Cartão"]];
  const SRC = { lingo: "Enzolingo", lavajato: "Lava-Jato do Enzola", casa: "Casa do Enzola", show: "Show do Enzolão", snake: "Cobra", cards: "Duelo de Cartas", find: "Cadê o Enzola", puzzle: "Quebra-cabeça", destaque: "Destaque do dia", missao: "Missões do dia", estudo: "Matérias pra Estudo", cidade: "Prefeito de Enzópolis", damas: "Damas", eleicao: "Enzola Presidente", "eleicao-conq": "Conquistas do Presidente", palpite: "Palpites (Esportes)", g2048: "2048", naval: "Batalha Naval", runner: "Enzola Runner", stop: "Stop", termo_mais: "Termo", torre: "Torre de Hipopótamos", truco: "Truco", chess: "Xadrez", group: "Metas de grupo", pix: "Pix recebidos", cripto: "EnzolaCripto", open: "Baús", race: "Corrida" };
  const RAR = { comum: "comum", raro: "raro", epico: "épico", lendario: "lendário" };
  const n0 = v => Math.round(Number(v) || 0).toLocaleString("pt-BR");
  const coin = `<img class="eb-c" src="loja/coin.webp" alt="moedas">`;
  const skinName = id => { const s = typeof LG_SKINS !== "undefined" && LG_SKINS.find(x => x.id === id); return s ? s.name : id };
  const W_ = () => (typeof W !== "undefined" && W.data) || {};

  async function rpc(fn, args) { const { data, error } = await sb.rpc(fn, args || {}); if (error) throw error; return data }
  const errMsg = e => String((e && e.message) || "Não deu certo agora.").replace(/^.*?ERROR:\s*/, "");

  async function loadSum() { try { bk.sum = await rpc("bank_summary"); if (bk.sum && bk.sum.wallet && typeof walletApply === "function") walletApply(bk.sum.wallet) } catch (e) { bk.sum = { err: errMsg(e) } } }
  async function loadCr() { try { bk.cr = await rpc("crypto_info"); if (bk.cr.wallet && typeof walletApply === "function") walletApply(bk.cr.wallet) } catch (e) { bk.cr = { err: errMsg(e) } } }
  async function loadSt(more) {
    try { const before = more && bk.st.length ? bk.st[bk.st.length - 1].id : null; const r = await rpc("bank_statement", { p_limit: 40, p_before: before }); bk.st = more ? bk.st.concat(r || []) : (r || []); bk.stEnd = (r || []).length < 40 } catch (e) { bk.stErr = errMsg(e) }
  }

  function label(r) {
    const s = r.source, k = r.kind;
    switch (k) {
      case "earn": return ["🎮", SRC[s] || s || "Jogos", "Ganhou jogando"];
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
      default: return ["•", k, s || ""];
    }
  }
  const dayLbl = iso => { const d = new Date(iso), t = new Date(), y = new Date(); y.setDate(t.getDate() - 1); const same = (a, b) => a.toDateString() === b.toDateString(); return same(d, t) ? "Hoje" : same(d, y) ? "Ontem" : d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" }) };

  /* ---------- telas ---------- */
  function head() {
    const w = W_(), p = bk.cr && bk.cr.price, cv = p ? Math.floor((w.crypto || 0) * p) : null;
    return `<header class="eb-top"><div class="eb-brand"><span class="eb-logo">🦛</span><div><b>Enzola Bank</b><small>Olá, ${esc(typeof nick === "function" ? nick() : "")}!</small></div></div>
      <div class="eb-bal"><small>Saldo disponível</small><b>${coin}${n0(w.coins)}</b>${w.crypto > 0 ? `<span>+ ${cv != null ? n0(cv) : "…"} em EnzolaCripto</span>` : ""}</div></header>
      <nav class="eb-tabs" role="tablist">${TABS.map(([k, e, t]) => `<button role="tab" aria-selected="${bk.tab === k}" class="${bk.tab === k ? "on" : ""}" data-bk-tab="${k}"><span>${e}</span>${t}</button>`).join("")}</nav>`;
  }
  function vInicio() {
    const s = bk.sum; if (!s) return load();
    if (s.err) return `<p class="muted">${esc(s.err)}</p>`;
    const src = Object.entries(s.by_source || {}).sort((a, b) => b[1] - a[1]).slice(0, 6), max = Math.max(1, ...src.map(x => x[1]));
    return `<div class="eb-grid">
      <div class="eb-box in"><small>Entrou este mês</small><b>+${n0(s.month_in)}</b></div>
      <div class="eb-box out"><small>Saiu este mês</small><b>−${n0(s.month_out)}</b></div>
      <div class="eb-box"><small>Ganho hoje</small><b>+${n0(s.today_in)}</b></div>
      <div class="eb-box"><small>Baús guardados</small><b>${Object.values((s.wallet || {}).chests || {}).reduce((a, b) => a + (+b || 0), 0)}</b></div></div>
      <h3 class="eb-h">De onde vieram suas moedas este mês</h3>
      ${src.length ? `<div class="eb-bars">${src.map(([k, v]) => `<div class="eb-bar"><span>${esc(SRC[k] || k)}</span><i><b style="width:${Math.round(v / max * 100)}%"></b></i><em>+${n0(v)}</em></div>`).join("")}</div>` : `<p class="muted">Ainda nada este mês. Jogue um minigame ou faça as missões do dia!</p>`}
      <h3 class="eb-h">Últimas movimentações</h3>${stList(bk.st.slice(0, 5))}<button class="btn ghost sm" data-bk-tab="extrato">Ver extrato completo</button>`;
  }
  function stList(rows) {
    if (!rows.length) return `<p class="muted">Nenhuma movimentação ainda.</p>`;
    let last = ""; return `<div class="eb-st">${rows.map(r => { const [e, t, sub] = label(r), d = dayLbl(r.created_at), h = d !== last ? `<div class="eb-day">${d}</div>` : ""; last = d; return `${h}<div class="eb-row"><span class="eb-ri">${e}</span><span class="eb-rt"><b>${esc(t)}</b><small>${esc(sub)} · ${new Date(r.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</small></span><span class="eb-rv ${r.coins > 0 ? "in" : r.coins < 0 ? "out" : ""}">${r.coins > 0 ? "+" : r.coins < 0 ? "−" : ""}${r.coins ? n0(Math.abs(r.coins)) : "—"}</span></div>` }).join("")}</div>`;
  }
  function vExtrato() {
    const f = bk.filt, rows = bk.st.filter(r => f === "todos" || (f === "in" ? r.coins > 0 : r.coins < 0));
    return `<div class="eb-chips">${[["todos", "Tudo"], ["in", "Entradas"], ["out", "Saídas"]].map(([k, t]) => `<button class="${f === k ? "on" : ""}" data-bk-f="${k}">${t}</button>`).join("")}</div>
      ${stList(rows)}${bk.stEnd ? "" : `<button class="btn ghost sm eb-more" data-bk-more>Carregar mais</button>`}`;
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
    if (c.err) return `<p class="muted">${esc(c.err)}</p>`;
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
        <div class="eb-op"><b>Resgatar</b><p class="muted">Vende toda a sua EnzolaCripto pelo preço de hoje.</p><button class="btn ghost sm" data-bk-sell ${w.crypto > 0 && !bk.busy ? "" : "disabled"}>Vender tudo por ${n0(val)} moedas</button></div></div>
      <p class="eb-note">⚠️ É de brincadeira, mas o risco é de verdade: o preço muda <b>uma vez por dia</b>, sorteado pelo servidor, e pode subir ou cair até uns 15%. Investiu, só sabe amanhã!</p>`;
  }
  function vPix() {
    const w = W_(), s = bk.sum || {}, left = Math.max(0, 1000 - (+s.pix_today || 0));
    const fl = (typeof frAccepted === "function" ? frAccepted() : []).map(f => pOf(other(f)));
    const to = bk.pixTo;
    if (bk.confirm) { const c = bk.confirm; return `<div class="eb-conf"><div class="av lg">${avatar(c.to.avatar)}</div><p>Enviar <b>${n0(c.v)} Enzola Coins</b> para <b>${esc(pName(c.to))}</b>?</p>${c.msg ? `<p class="muted">“${esc(c.msg)}”</p>` : ""}<div class="eb-act"><button class="btn ghost" data-bk-cx>Voltar</button><button class="btn" data-bk-send ${bk.busy ? "disabled" : ""}>Confirmar Pix</button></div></div>` }
    return `<p class="muted">Mande moedas para qualquer pessoa do site. Limite: 500 por Pix e 1.000 por dia (hoje você ainda pode mandar <b>${n0(left)}</b>).</p>
      <h3 class="eb-h">1. Para quem?</h3>
      ${to ? `<div class="eb-to"><div class="av sm">${avatar(to.avatar)}</div><b>${esc(pName(to))}</b><small>@${esc(to.username || "")}</small><button class="btn ghost sm" data-bk-tox>Trocar</button></div>` : `
        ${fl.length ? `<div class="eb-fr">${fl.map(p => `<button data-bk-to="${p.user_id}"><span class="av sm">${avatar(p.avatar)}</span><small>${esc(pName(p))}</small></button>`).join("")}</div>` : ""}
        <form class="eb-find" data-bk-find><span class="inp">${ic("search")}<input name="q" placeholder="Ou busque pelo @usuário ou #ID" value="${esc(bk.pixQ)}"></span><button class="btn ghost sm">Buscar</button></form>
        ${bk.pixFound ? (bk.pixFound.length ? `<div class="eb-fr">${bk.pixFound.map(p => `<button data-bk-to="${p.user_id}" data-bk-found="1"><span class="av sm">${avatar(p.avatar)}</span><small>${esc(pName(p))}</small></button>`).join("")}</div>` : `<p class="muted">Ninguém encontrado.</p>`) : ""}`}
      <form class="eb-pixf" data-bk-pix><h3 class="eb-h">2. Quanto?</h3><div class="eb-in">${coin}<input type="number" name="v" min="1" max="${Math.min(500, w.coins || 0, left)}" step="1" inputmode="numeric" placeholder="Valor" required></div>
        <input type="text" name="msg" maxlength="80" placeholder="Mensagem (opcional) — ex.: valeu pela ajuda!">
        <button class="btn" ${to ? "" : "disabled"}>Continuar</button></form>`;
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
    const v = { inicio: vInicio, extrato: vExtrato, cripto: vCripto, pix: vPix, cartao: vCartao }[bk.tab] || vInicio;
    root.innerHTML = `<div class="eb">${head()}<section class="eb-body">${v()}</section></div>`;
  }
  async function refresh(what) {
    const jobs = []; if (!what || what.includes("sum")) jobs.push(loadSum()); if (!what || what.includes("st")) jobs.push(loadSt(false)); if (!what || what.includes("cr")) jobs.push(loadCr());
    await Promise.all(jobs); render();
  }
  async function act(fn, args, ok) {
    if (bk.busy) return; bk.busy = true; render();
    try { const d = await rpc(fn, args); if (d && d.wallet && typeof walletApply === "function") walletApply(d.wallet); if (typeof walletRefresh === "function") walletRefresh(); toast(ok(d)) }
    catch (e) { toast(errMsg(e)) }
    bk.busy = false; await refresh();
  }

  function mount(el, sub) { root = el; if (sub && TABS.some(t => t[0] === sub)) bk.tab = sub; render(); refresh() }

  document.addEventListener("click", async e => {
    if (!root || !root.isConnected) return; const c = s => e.target.closest(s); let b;
    if ((b = c("[data-bk-tab]"))) { bk.tab = b.dataset.bkTab; bk.confirm = null; render(); return }
    if ((b = c("[data-bk-f]"))) { bk.filt = b.dataset.bkF; render(); return }
    if (c("[data-bk-more]")) { await loadSt(true); render(); return }
    if ((b = c("[data-bk-qk]"))) { const i = root.querySelector("[data-bk-buy] input"); if (i) i.value = b.dataset.bkQk; return }
    if (c("[data-bk-sell]")) { act("crypto_sell", { p_units: null }, d => `Vendido! +${n0(d.coins)} Enzola Coins`); return }
    if ((b = c("[data-bk-to]"))) { const id = b.dataset.bkTo; bk.pixTo = (bk.pixFound || []).find(p => p.user_id === id) || pOf(id); render(); return }
    if (c("[data-bk-tox]")) { bk.pixTo = null; render(); return }
    if (c("[data-bk-cx]")) { bk.confirm = null; render(); return }
    if (c("[data-bk-send]")) { const cf = bk.confirm; bk.confirm = null; bk.pixTo = null; act("bank_pix", { p_to: cf.to.user_id, p_coins: cf.v, p_msg: cf.msg || null }, () => `Pix enviado para ${pName(cf.to)}! 💸`); return }
    if (c("[data-bk-flip]")) { bk.flip = !bk.flip; const k = root.querySelector(".eb-card"); if (k) k.classList.toggle("flip", bk.flip); return }
    if ((b = c("[data-bk-col]"))) { if (profile) { profile.settings = { ...(profile.settings || {}), bankCard: b.dataset.bkCol }; try { saveProfile({ settings: profile.settings }) } catch (er) { } } render(); return }
  });
  document.addEventListener("submit", async e => {
    if (!root || !root.isConnected) return; const f = e.target;
    if (f.matches("[data-bk-buy]")) { e.preventDefault(); const v = parseInt(f.v.value, 10); if (v > 0) act("crypto_buy", { p_coins: v }, d => `Você comprou ${Number(d.units).toLocaleString("pt-BR", { maximumFractionDigits: 4 })} ENZ`) }
    else if (f.matches("[data-bk-find]")) {
      e.preventDefault(); const q = f.q.value.trim().replace(/^@/, "").toLowerCase(); bk.pixQ = f.q.value; if (q.length < 2) return;
      const { data } = await sb.rpc("find_user2", { q }); bk.pixFound = (data || []).filter(p => p.user_id !== user.id); render();
    }
    else if (f.matches("[data-bk-pix]")) {
      e.preventDefault(); if (!bk.pixTo) return toast("Escolha quem vai receber.");
      const v = parseInt(f.v.value, 10); if (!(v > 0)) return; if (v > (W_().coins || 0)) return toast("Saldo insuficiente.");
      bk.confirm = { to: bk.pixTo, v, msg: f.msg.value.trim() }; render();
    }
  });
  PK.bank = { mount, stop() { root = null } };
})();
