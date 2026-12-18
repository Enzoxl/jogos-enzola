/* Jogos Enzola — eventos sazonais e datas especiais.
   • Eventos (tabela season_events): na semana de cada data (Natal, Réveillon, Carnaval, Páscoa, Festa Junina, Dia das Crianças,
     Halloween) aparece um card no feed. Quem jogar N partidas de qualquer jogo durante o evento resgata a skin sazonal.
     Cada fim de partida (mgEarn ou hubScore) chama season_play no servidor (máx. 1 a cada 20 s); o servidor confere tudo no wallet_claim_skin.
   • Datas especiais (24–25/12 e 31/12–1/1): decoração no site (neve/luzinhas ou fogos) e uma mensagem do Enzola
     na primeira entrada do dia. As notificações de 25/12 e 1/1 saem do servidor (pg_cron → send_aviso). */
(function () {
  const SKIN = { noel: "Enzola Noel", reveillon: "Enzola Réveillon", folia: "Enzola Folião", coelho: "Enzola Coelho", caipira: "Enzola Caipira", crianca: "Enzola Criança", bruxo: "Enzola Bruxo" };
  const COR = { natal: ["#14532d", "#b91c1c"], reveillon: ["#0b1030", "#a16207"], carnaval: ["#4c1d95", "#db2777"], pascoa: ["#7c3aed", "#f472b6"], junina: ["#7c2d12", "#ea580c"], criancas: ["#0369a1", "#16a34a"], halloween: ["#1e1b4b", "#ea580c"] };
  const SE = { list: [], prog: null, at: 0, loading: null };
  /* data de hoje no horário de Brasília (o servidor usa o mesmo fuso) */
  const today = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const dd = s => { const [y, m, d] = s.split("-"); return `${d}/${m}` };
  const addD = (s, n) => new Date(Date.parse(s + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const daysTo = s => Math.round((Date.parse(s + "T12:00:00Z") - Date.parse(today() + "T12:00:00Z")) / 864e5);
  const cur = () => { const t = today(); return SE.list.find(e => t >= e.start_d && t <= addD(e.end_d, 2)) || null };
  const next = () => { const t = today(); return SE.list.find(e => e.start_d > t) || null };

  async function seLoad(force) {
    if (!user || !sb) return;
    if (SE.loading && !force) return SE.loading;
    if (!force && Date.now() - SE.at < 60e3) return;
    SE.loading = (async () => {
      try {
        if (!SE.list.length || force) { const { data } = await sb.from("season_events").select("*").gte("end_d", addD(today(), -3)).order("start_d").limit(4); SE.list = data || [] }
        const e = cur(); SE.prog = null;
        if (e) { const { data } = await sb.rpc("season_progress"); SE.prog = data && data.id === e.id ? data : null }
        SE.at = Date.now();
      } catch (e) { }
      SE.loading = null; paint();
    })();
    return SE.loading;
  }
  function cardHTML() {
    const e = cur();
    if (!e) {
      const n = next(); if (!n) return "";
      const d = daysTo(n.start_d); if (d > 10) return "";
      return `<div class="se-mini"><span>${n.emoji}</span><span>Evento de <b>${esc(n.name)}</b> começa ${d <= 1 ? "amanhã" : `em ${d} dias`} · skin <b>${esc(SKIN[n.skin] || n.skin)}</b></span></div>`;
    }
    const p = SE.prog || { count: 0, need: e.need, has: false }, c = Math.min(p.count, p.need), done = c >= p.need, ended = today() > e.end_d;
    const left = daysTo(e.end_d), [c1, c2] = COR[e.ev] || ["#334155", "#64748b"];
    return `<div class="se-card${p.has ? " got" : ""}" style="--c1:${c1};--c2:${c2}"><img class="se-skin" src="loja/h-${esc(e.skin)}.webp" alt="">
      <div class="se-info"><small>${e.emoji} Evento de ${esc(e.name)} · ${dd(e.start_d)} a ${dd(e.end_d)}</small>
        <b>${p.has ? `Você já tem a skin ${esc(SKIN[e.skin])}! 🎉` : `Ganhe a skin ${esc(SKIN[e.skin])}`}</b>
        ${p.has ? `<span>Equipe em Editar perfil › Pacotes.</span>` : `<span>Jogue ${p.need} partidas de qualquer jogo (minigames, Enzolingo, Show, cartas…) até ${dd(e.end_d)}.</span>
        <i class="se-bar"><b style="width:${c / p.need * 100}%"></b></i><span class="se-n">${c}/${p.need} partidas${ended ? " · evento encerrado, resgate até " + dd(addD(e.end_d, 2)) : left === 0 ? " · último dia!" : left === 1 ? " · termina amanhã" : ` · faltam ${left} dias`}</span>`}
        <div class="se-btns">${p.has ? `<button class="btn sm" data-se="equip">Equipar</button>` : done ? `<button class="btn sm se-go" data-se="claim">🎁 Resgatar skin</button>` : ended ? "" : `<button class="btn sm" data-go="minigames">🎮 Jogar agora</button>`}</div></div></div>`;
  }
  function paint() { const b = $("#se-box"); if (b) b.innerHTML = cardHTML() }
  /* card no topo do feed (dentro do "☀️ Hoje") */
  if (typeof hmToday === "function") {
    const orig = hmToday;
    hmToday = function () { seLoad(); return `<div id="se-box">${cardHTML()}</div>` + orig() };
  }
  /* cada partida de qualquer jogo conta para o evento (o servidor aceita no máximo 1 a cada 20 s) */
  let lastPlay = 0;
  function played(game) {
    if (!user || !cur() || (SE.prog && SE.prog.has) || Date.now() - lastPlay < 20000) return;
    lastPlay = Date.now();
    sb.rpc("season_play", { p_game: String(game || "jogo").slice(0, 40) }).then(async r => {
      if (!r || r.error || !r.data) return;
      const b = SE.prog ? SE.prog.count : 0; await seLoad(true); const p = SE.prog;
      if (p && !p.has && p.count > b) toast(p.count >= p.need ? "🎁 Missão do evento completa! Resgate sua skin no Início." : `🎄 Partida do evento: ${Math.min(p.count, p.need)}/${p.need}`);
    }, () => { });
  }
  if (typeof hubScore === "function") { const oh = hubScore; hubScore = function (id, ...r) { try { played(id) } catch (e) { } return oh.call(this, id, ...r) } }
  /* fim de partida com moedas também conta (mesma regra de 1 a cada 20 s) */
  if (typeof mgEarn === "function") {
    const orig = mgEarn;
    mgEarn = async function (...a) {
      try { played(a[0]) } catch (e) { }
      const got = await orig.apply(this, a);
      return got;
    };
  }
  async function claim(btn) {
    const e = cur(); if (!e) return; btn.disabled = true; btn.textContent = "Resgatando…";
    const r = await walletCall("wallet_claim_skin", { p_id: e.skin });
    if (!r) { btn.disabled = false; btn.textContent = "🎁 Resgatar skin"; return }
    try { lg = lg || lgLoad(); lg.skins = { ...(lg.skins || {}), [e.skin]: true }; lsSet(lgKey(), lg) } catch (er) { }
    if (typeof walletRefresh === "function") walletRefresh();
    await seLoad(true);
    modalShell(`<div class="se-win" style="--c1:${(COR[e.ev] || [])[0]};--c2:${(COR[e.ev] || [])[1]}"><img src="loja/h-${esc(e.skin)}.webp" alt="${esc(SKIN[e.skin])}"><h2>${e.emoji} Skin liberada!</h2><p>Você ganhou a skin <b>${esc(SKIN[e.skin])}</b> do evento de ${esc(e.name)}. Ela é sua para sempre.</p><div class="se-btns"><button class="btn" data-se="equip">Equipar agora</button><button class="btn ghost" data-close>Depois</button></div></div>`);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-se]"); if (!b) return;
    if (b.dataset.se === "claim") claim(b);
    else if (b.dataset.se === "equip") { if (typeof closeModal === "function") closeModal(); location.hash = "#perfil"; toast("Toque em Editar perfil › Pacotes › Prêmios para equipar 🎉") }
  });

  /* ---------------- datas especiais: decoração + mensagem do Enzola ---------------- */
  function holiday() {
    const t = today(), md = t.slice(5);
    if (md === "12-24" || md === "12-25") return { k: "natal", y: t.slice(0, 4) };
    if (md === "12-31") return { k: "ano", y: String(+t.slice(0, 4) + 1) };
    if (md === "01-01") return { k: "ano", y: t.slice(0, 4) };
    return null;
  }
  const RM = () => typeof reduceMotion === "function" ? reduceMotion() : matchMedia("(prefers-reduced-motion: reduce)").matches;
  function decorate(h) {
    if (document.getElementById("hd-deco")) return;
    document.body.classList.add("hd-" + h.k);
    const d = document.createElement("div"); d.id = "hd-deco"; d.setAttribute("aria-hidden", "true");
    if (h.k === "natal") {
      d.innerHTML = RM() ? "" : Array.from({ length: 34 }, () => `<i class="hd-snow" style="left:${Math.random() * 100}%;animation-duration:${8 + Math.random() * 10}s;animation-delay:-${Math.random() * 18}s;--s:${(.5 + Math.random()).toFixed(2)};--dx:${Math.round(Math.random() * 60 - 30)}px"></i>`).join("");
    } else {
      d.innerHTML = RM() ? "" : Array.from({ length: 6 }, (_, i) => `<i class="hd-fw" style="left:${8 + Math.random() * 84}%;top:${6 + Math.random() * 30}%;animation-delay:${(i * 1.3 + Math.random()).toFixed(2)}s;--c:hsl(${Math.round(Math.random() * 360)} 95% 62%)"></i>`).join("");
    }
    document.body.appendChild(d);
    /* luzinhas embaixo do cabeçalho */
    const top = document.querySelector("#app header.top") || document.querySelector("header.top:not([hidden])");
    if (top && !top.querySelector(".hd-lights")) { const l = document.createElement("div"); l.className = "hd-lights"; l.setAttribute("aria-hidden", "true"); l.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="--d:${(i % 4) * .35}s"></i>`).join(""); top.appendChild(l) }
  }
  function greet(h) {
    const k = "hd-greet:" + h.k + h.y + ":" + (user ? user.id : "x"); if (lsGet(k)) return; lsSet(k, 1);
    const nome = typeof profile !== "undefined" && profile ? esc(profile.nickname || profile.username || "") : "";
    const n = h.k === "natal"
      ? { img: "loja/h-noel.webp", t: "🎄 Feliz Natal!", p: `Ho ho ho${nome ? ", " + nome : ""}! Aqui é o Enzola passando pra te desejar um Natal cheio de alegria, comida boa e muita jogatina com quem você ama. Obrigado por fazer parte do Jogos Enzola! 🦛❤️`, c: ["#14532d", "#b91c1c"] }
      : { img: "loja/h-reveillon.webp", t: `🎆 Feliz ${h.y}!`, p: `${nome ? nome + ", o" : "O"} Enzola deseja um ano novo incrível: muita saúde, muitas vitórias e zero lag! Que ${h.y} seja o melhor ano até agora. Bora começar jogando? 🦛✨`, c: ["#0b1030", "#a16207"] };
    setTimeout(() => {
      if ($("#modal .ovl")) return;   // não atropela outra janela aberta (tour, ligação…)
      modalShell(`<div class="se-win hd-msg" style="--c1:${n.c[0]};--c2:${n.c[1]}"><img src="${n.img}" alt="Enzola"><h2>${n.t}</h2><p>${n.p}</p><div class="se-btns"><button class="btn" data-close>Valeu, Enzola! 🥳</button></div></div>`);
      if (typeof confetti === "function") try { confetti() } catch (e) { }
    }, 1500);
  }
  function holidayCheck() { const h = holiday(); if (!h) return; decorate(h); if (user) greet(h) }
  /* espera o login carregar */
  let tries = 0; const iv = setInterval(() => { tries++; if ((typeof user !== "undefined" && user && typeof profile !== "undefined" && profile) || tries > 40) { clearInterval(iv); holidayCheck() } }, 500);
  window.seLoad = seLoad;
})();
