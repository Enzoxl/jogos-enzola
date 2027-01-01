/* Jogos Enzola — eventos sazonais e datas especiais.
   • Eventos (tabela season_events): na semana de cada data aparece um card no feed e na loja. Quem terminar N partidas de qualquer jogo
     durante o evento resgata a skin sazonal. Cada fim de partida (sePlay) chama season_play no servidor (intervalo mínimo de 5 s, com fila
     no aparelho); o servidor confere tudo no wallet_claim_skin. O card tem um X: fechado, some do feed até o próximo evento e continua na loja.
   • Datas comemorativas (DATAS, logo abaixo): um calendário só. Cada data tem dias principais (enfeite no topo, partículas e mensagem do Enzola
     na primeira entrada) e alguns dias antes só com o enfeite do topo. Para criar uma data nova, basta uma linha em DATAS.
     Quem não quiser desliga em Configurações > Aparência.
   • Fim de semana em dobro: primeiro sábado do mês e o domingo seguinte; o banco (w_bonus) dobra as moedas das partidas.
   As notificações de 25/12 e 1/1 saem do servidor (pg_cron → send_aviso). */
(function () {
  const SKIN = { noel: "Enzola Noel", reveillon: "Enzola Réveillon", folia: "Enzola Folião", coelho: "Enzola Coelho", caipira: "Enzola Caipira", crianca: "Enzola Criança", bruxo: "Enzola Bruxo", boia: "Enzola na Boia", flores: "Enzola das Flores", paixao: "Enzola Apaixonado", gamer: "Enzola Gamer", brasil: "Enzola do Brasil", aniversario: "Enzola Aniversariante", gala: "Enzola de Gala" };
  const COR = { natal: ["#14532d", "#b91c1c"], reveillon: ["#0b1030", "#a16207"], carnaval: ["#4c1d95", "#db2777"], pascoa: ["#7c3aed", "#f472b6"], junina: ["#7c2d12", "#ea580c"], criancas: ["#0369a1", "#16a34a"], halloween: ["#1e1b4b", "#ea580c"], hipo: ["#075985", "#0891b2"], mulher: ["#831843", "#db2777"], namorados: ["#881337", "#e11d48"], gamer: ["#312e81", "#7c3aed"], independencia: ["#065f46", "#a16207"], enzoladay: ["#4c1d95", "#9333ea"], movimento: ["#3b0764", "#a16207"] };
  const deN = n => /^(Dia|Enzola|Anivers)/.test(n) ? "do" : /^Indep/.test(n) ? "da" : "de";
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
        if (!SE.list.length || force) { const { data, error } = await sb.from("season_events").select("*").gte("end_d", addD(today(), -3)).order("start_d").limit(4); if (error) throw error; SE.list = data || [] }
        const e = cur(); if (!e) SE.prog = null;
        if (e) { const { data, error } = await sb.rpc("season_progress"); if (error) throw error; SE.prog = data && data.id === e.id ? data : null }
        SE.at = Date.now();
      } catch (e) { }
      SE.loading = null; paint();
    })();
    return SE.loading;
  }
  /* avisos fechados no X: só neste aparelho, um por evento */
  const OFF = () => { const o = lsGet("se-off"); return Array.isArray(o) ? o : [] }, xis = id => `<button class="se-x" data-se="fecha:${esc(id)}" aria-label="Fechar este aviso" title="Fechar">${ic("x")}</button>`;
  /* primeiro sábado do mês e o domingo seguinte (a mesma conta do w_bonus no banco) */
  function dobro() { const t = today(); if (t.slice(5) === "11-09") return t; const w = new Date(t + "T12:00:00Z").getUTCDay(); if (w !== 6 && w !== 0) return ""; const sab = w === 6 ? t : addD(t, -1); return +sab.slice(8) <= 7 ? sab : "" }
  const dobroHTML = () => { const d = dobro(), id = "x2-" + d; return !d || OFF().includes(id) ? "" : `<div class="se-mini"><span>🪙</span><span><b>${d.slice(5) === "11-09" ? "Enzola Day em dobro" : "Fim de semana em dobro"}:</b> as moedas das partidas valem 2x ${d.slice(5) === "11-09" ? "hoje" : "até domingo"}.</span>${xis(id)}</div>` };
  const feedHTML = () => { const e = cur(), n = e ? null : next(), id = e ? e.id : n ? "antes-" + n.id : ""; return dobroHTML() + (id && OFF().includes(id) ? "" : cardHTML(true)) };
  /* resumo dos eventos para a IA do site */
  window.seInfo = () => { seLoad(); const f = e => e && { nome: e.name, de: dd(e.start_d), ate: dd(e.end_d), need: e.need, skin: SKIN[e.skin] || e.skin }, t = today(); return { atual: f(SE.list.find(e => t >= e.start_d && t <= e.end_d)), lista: SE.list.filter(e => e.end_d >= t).map(f), prog: SE.prog, dobro: !!dobro() } };
  window.seCard = () => { seLoad(); return cur() ? cardHTML() : "" };
  function cardHTML(x) {
    const e = cur();
    if (!e) {
      const n = next(); if (!n) return "";
      const d = daysTo(n.start_d); if (d > 10) return "";
      return `<div class="se-mini"><span>${n.emoji}</span><span>Evento ${deN(n.name)} <b>${esc(n.name)}</b> começa ${d <= 1 ? "amanhã" : `em ${d} dias`} · skin <b>${esc(SKIN[n.skin] || n.skin)}</b></span>${x ? xis("antes-" + n.id) : ""}</div>`;
    }
    const p = SE.prog || { count: 0, need: e.need, has: false }, c = Math.min(p.count, p.need), done = c >= p.need, ended = today() > e.end_d;
    const left = daysTo(e.end_d), [c1, c2] = COR[e.ev] || ["#334155", "#64748b"];
    return `<div class="se-card${p.has ? " got" : ""}" style="--c1:${c1};--c2:${c2}">${x ? xis(e.id) : ""}<img class="se-skin" src="loja/h-${esc(e.skin)}.webp" alt="">
      <div class="se-info"><small>${e.emoji} Evento ${deN(e.name)} ${esc(e.name)} · ${dd(e.start_d)} a ${dd(e.end_d)}</small>
        <b>${p.has ? `Você já tem a skin ${esc(SKIN[e.skin])}! 🎉` : `Ganhe a skin ${esc(SKIN[e.skin])}`}</b>
        ${p.has ? `<span>Ela é sua para sempre.</span>` : `<span>Termine ${p.need} partidas de qualquer jogo, ganhando ou perdendo (minigames, Enzolingo, Show, cartas…) até ${dd(e.end_d)}.</span>
        <i class="se-bar"><b style="width:${c / p.need * 100}%"></b></i><span class="se-n">${c}/${p.need} partidas${ended ? " · evento encerrado, resgate até " + dd(addD(e.end_d, 2)) : left === 0 ? " · último dia!" : left === 1 ? " · termina amanhã" : ` · faltam ${left} dias`}</span>`}
        <div class="se-btns">${p.has ? `<button class="btn sm" data-se="equip">Equipar</button>` : done ? `<button class="btn sm se-go" data-se="claim">🎁 Resgatar skin</button>` : ended ? "" : `<button class="btn sm" data-go="minigames">🎮 Jogar agora</button>`}</div></div></div>`;
  }
  function paint() { const b = $("#se-box"); if (b) b.innerHTML = feedHTML(); const l = $(".lgs-ev"); if (l) l.innerHTML = cur() ? cardHTML() : "" }
  /* card no topo do feed (dentro do "☀️ Hoje") */
  if (typeof hmToday === "function") {
    const orig = hmToday;
    hmToday = function () { seLoad(); return `<div id="se-box">${feedHTML()}</div>` + orig() };
  }
  /* Cada partida terminada de qualquer jogo conta para o evento, ganhando ou perdendo.
     Os jogos chamam sePlay("id", chave opcional) no fim da partida; hubScore e mgEarn também avisam (é a mesma partida, conta uma vez).
     As partidas entram numa fila salva no aparelho: partida curta, feed que não abriu ou internet caída não fazem perder nenhuma. */
  const NOT = /^(missao|eleicao-conq|elei-voto|elei-aprov|destaque|palpite)/, seen = new Set();
  const QK = () => "se-q:" + user.id, qGet = () => { try { const q = JSON.parse(localStorage.getItem(QK()) || "[]"); return Array.isArray(q) ? q : [] } catch (e) { return [] } }, qSet = q => { try { localStorage.setItem(QK(), JSON.stringify(q.slice(-40))) } catch (e) { } };
  let lastPlay = 0, pumping = false, retry = 0;
  function played(game, key) {
    if (!user || !sb || NOT.test(game || "")) return;
    if (key) { if (seen.has(key)) return; seen.add(key) }
    if (Date.now() - lastPlay < 1500) return; lastPlay = Date.now();
    if (SE.list.length && (!cur() || today() > cur().end_d)) return; if (SE.prog && SE.prog.has) return;
    qSet(qGet().concat(String(game || "jogo").slice(0, 40))); pump();
  }
  async function pump() {
    if (pumping || !user || !sb || !qGet().length) return; pumping = true; clearTimeout(retry); let sent = 0, wait = 0; const uid = user.id;
    try {
      await seLoad();
      if (!SE.at) wait = 20000;
      else if (!cur() || (SE.prog && SE.prog.has)) qSet([]);
      while (!wait && user && user.id === uid) {
        const q = qGet(); if (!q.length) break;
        const { data, error } = await sb.rpc("season_play", { p_game: q[0] });
        if (error) wait = 30000;
        else if (data === -1) wait = 5500;                       // o servidor pede um intervalo curto entre duas partidas
        else { qSet(qGet().slice(1)); if (data) sent++ }
      }
      if (sent) { await seLoad(true); const p = SE.prog; if (p && !p.has) toast(p.count >= p.need ? "🎁 Missão do evento completa! Resgate sua skin no Início." : `${(cur() || {}).emoji || "🎁"} Partida do evento: ${Math.min(p.count, p.need)}/${p.need}`) }
    } catch (e) { wait = 30000 }
    pumping = false; if (wait) retry = setTimeout(pump, wait); else if (user && qGet().length) retry = setTimeout(pump, 1000);
  }
  window.sePlay = (id, key) => { try { played(id, key) } catch (e) { } };
  window.addEventListener("online", () => { try { pump() } catch (e) { } });
  setInterval(() => { try { if (user && !SE.at && !document.hidden) seLoad().then(pump) } catch (e) { } }, 6000);   // carrega o evento mesmo sem passar pelo feed
  if (typeof hubScore === "function") { const oh = hubScore; hubScore = function (id, ...r) { sePlay(id); return oh.call(this, id, ...r) } }
  if (typeof mgEarn === "function") { const orig = mgEarn; mgEarn = function (...a) { sePlay(a[0]); return orig.apply(this, a) } }
  /* veste a skin do evento na foto e no banner */
  async function equipa(b) {
    const e = cur(); if (!e || b.disabled) return; b.disabled = true; const v = "skin:" + e.skin, p = profile || {}, M = typeof comEnf === "function";
    const ok = await saveProfile({ avatar: M ? comEnf(v, "m", enfDe(p.avatar, "m")) : v, banner: M ? comEnf(v, "e", enfDe(p.banner, "e")) : v }); b.disabled = false; if (!ok) return; if (typeof closeModal === "function") closeModal(); toast(`${SKIN[e.skin]} na sua foto e no seu banner.`);
  }
  async function claim(btn) {
    const e = cur(); if (!e) return; btn.disabled = true; btn.textContent = "Resgatando…";
    const r = await walletCall("wallet_claim_skin", { p_id: e.skin });
    if (!r) { btn.disabled = false; btn.textContent = "🎁 Resgatar skin"; return }
    try { lg = lg || lgLoad(); lg.skins = { ...(lg.skins || {}), [e.skin]: true }; lsSet(lgKey(), lg) } catch (er) { }
    if (typeof walletRefresh === "function") walletRefresh();
    await seLoad(true);
    modalShell(`<div class="se-win" style="--c1:${(COR[e.ev] || [])[0]};--c2:${(COR[e.ev] || [])[1]}"><img src="loja/h-${esc(e.skin)}.webp" alt="${esc(SKIN[e.skin])}"><h2>${e.emoji} Skin liberada!</h2><p>Você ganhou a skin <b>${esc(SKIN[e.skin])}</b> do evento ${deN(e.name)} ${esc(e.name)}. Ela é sua para sempre.</p><div class="se-btns"><button class="btn" data-se="equip">Equipar agora</button><button class="btn ghost" data-close>Depois</button></div></div>`);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-se]"); if (!b) return;
    if (b.dataset.se.startsWith("fecha:")) { lsSet("se-off", OFF().concat(b.dataset.se.slice(6)).slice(-20)); paint(); if (cur() && b.dataset.se.slice(6) === cur().id) toast("Aviso fechado. O evento continua na Loja.") }
    else if (b.dataset.se === "claim") claim(b);
    else if (b.dataset.se === "equip") equipa(b)
  });

  /* ---------------- datas comemorativas do Brasil ---------------- */
  const iso = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 12)).toISOString().slice(0, 10);
  function pascoa(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, x = h + l - 7 * m + 114; return iso(y, x / 31 | 0, x % 31 + 1) }
  const domingo = (y, m, n) => { const w = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return iso(y, m, 1 + (7 - w) % 7 + 7 * (n - 1)) };   // n-ésimo domingo do mês
  /* k: chave | de, ate: dias principais | antes: dias só com o enfeite do topo | luz: cores | band: bandeirinhas no lugar das luzes
     fx: neve, fogos, confete, petala, coracao, ovo, balao, morcego, brasa ou "" | fc: cores das partículas (padrão: luz) | img, t, p: mensagem | festa: 0 = sem confete */
  const DATAS = y => { const pa = pascoa(y), D = (m, d) => iso(y, m, d); return [
    { k: "ano", de: D(12, 31), ate: iso(y + 1, 1, 1), antes: 2, luz: ["#fde047", "#ffffff", "#fde047", "#c4b5fd"], fx: "fogos", cor: ["#0b1030", "#a16207"], img: "h-reveillon", t: `🎆 Feliz ${y + 1}!`, p: `Que ${y + 1} venha com muita saúde, muitas vitórias e zero lag. Bora começar jogando?` },
    { k: "hipo", de: D(2, 15), ate: D(2, 15), antes: 2, luz: ["#22d3ee", "#fde047", "#38bdf8", "#ffffff"], fx: "balao", cor: ["#075985", "#0891b2"], img: "h-boia", t: "🦛 Dia Mundial do Hipopótamo!", p: "Hoje é o meu dia! Obrigado por fazer parte do Jogos Enzola. Presente? Pode ser uma goiaba." },
    { k: "carnaval", de: addD(pa, -50), ate: addD(pa, -47), antes: 3, luz: ["#f472b6", "#facc15", "#22d3ee", "#a78bfa"], fx: "confete", cor: ["#4c1d95", "#db2777"], img: "h-folia", t: "🎭 É Carnaval!", p: "Muita alegria, água e protetor solar. E uma partidinha entre um bloco e outro." },
    { k: "mulher", de: D(3, 8), ate: D(3, 8), antes: 0, luz: ["#f9a8d4", "#ffffff", "#c084fc", "#f472b6"], fx: "petala", cor: ["#831843", "#db2777"], img: "h-flores", festa: 0, t: "Dia Internacional da Mulher", p: "O nosso respeito e carinho a todas as mulheres do Movimento Enzola, hoje e em todos os dias do ano." },
    { k: "pascoa", de: pa, ate: pa, antes: 5, luz: ["#c4b5fd", "#f9a8d4", "#fde68a", "#86efac"], fx: "ovo", cor: ["#6d28d9", "#db2777"], img: "h-coelho", t: "🐰 Feliz Páscoa!", p: "Que o seu dia tenha paz, família reunida e bastante chocolate." },
    { k: "maes", de: domingo(y, 5, 2), ate: domingo(y, 5, 2), antes: 0, luz: ["#f9a8d4", "#ffffff", "#fb7185", "#fde68a"], fx: "coracao", cor: ["#9d174d", "#e11d48"], img: "h-flores", t: "Feliz Dia das Mães!", p: "Um abraço apertado em todas as mães. Já mandou mensagem para a sua hoje?" },
    { k: "namorados", de: D(6, 12), ate: D(6, 12), antes: 2, luz: ["#fb7185", "#ffffff", "#f43f5e", "#f9a8d4"], fx: "coracao", cor: ["#881337", "#e11d48"], img: "h-paixao", t: "❤️ Feliz Dia dos Namorados!", p: "Para quem está junto e para quem está com o player 2 ainda carregando." },
    { k: "junina", de: D(6, 23), ate: D(6, 24), antes: 5, band: 1, luz: ["#ef4444", "#facc15", "#3b82f6", "#22c55e"], fx: "brasa", fc: ["#fb923c", "#fde047", "#f97316"], cor: ["#7c2d12", "#c2410c"], img: "h-caipira", t: "🔥 Viva São João!", p: "Olha a pamonha, olha a quadrilha, olha a fogueira! Anarriê e boa festa." },
    { k: "amigo", de: D(7, 20), ate: D(7, 20), antes: 0, luz: ["#38bdf8", "#facc15", "#4ade80", "#f472b6"], fx: "balao", cor: ["#075985", "#15803d"], img: "h-festeiro", t: "Feliz Dia do Amigo!", p: "Sem os amigos, isto aqui seria só um site. Chama a galera para uma partida." },
    { k: "pais", de: domingo(y, 8, 2), ate: domingo(y, 8, 2), antes: 0, luz: ["#60a5fa", "#ffffff", "#facc15", "#38bdf8"], fx: "balao", cor: ["#1e3a8a", "#0369a1"], img: "h-heroi", t: "Feliz Dia dos Pais!", p: "Um abraço em todos os pais, os heróis sem capa. Já falou com o seu hoje?" },
    { k: "gamer", de: D(8, 29), ate: D(8, 29), antes: 2, luz: ["#a78bfa", "#22d3ee", "#f472b6", "#4ade80"], fx: "confete", cor: ["#312e81", "#7c3aed"], img: "h-gamer", t: "🎮 Feliz Dia do Gamer!", p: "Hoje pode falar “só mais uma” sem culpa." },
    { k: "brasil", de: D(9, 7), ate: D(9, 7), antes: 2, band: 1, luz: ["#22c55e", "#facc15", "#3b82f6", "#ffffff"], fx: "confete", cor: ["#065f46", "#a16207"], img: "h-brasil", t: "Feliz 7 de Setembro!", p: "Dia da Independência do Brasil. Bom feriado para você e para a família." },
    { k: "movimento", de: D(9, 13), ate: D(9, 13), antes: 3, luz: ["#a855f7", "#facc15", "#ffffff", "#facc15"], fx: "balao", cor: ["#3b0764", "#a16207"], img: "h-gala", t: "Aniversário do Movimento Enzola!", p: "O Movimento nasceu em 13 de setembro de 2023. Obrigado por fazer parte dessa história!" },
    { k: "criancas", de: D(10, 12), ate: D(10, 12), antes: 4, luz: ["#ef4444", "#facc15", "#3b82f6", "#22c55e"], fx: "balao", cor: ["#0369a1", "#16a34a"], img: "h-crianca", t: "🍭 Feliz Dia das Crianças!", p: "Para as crianças de hoje e para as que cresceram mas continuam jogando." },
    { k: "halloween", de: D(10, 31), ate: D(10, 31), antes: 4, luz: ["#f97316", "#a855f7", "#fb923c", "#4ade80"], fx: "morcego", fc: ["#4c1d95", "#1e1b4b", "#7c2d12"], cor: ["#1e1b4b", "#c2410c"], img: "h-bruxo", t: "🎃 Doces ou travessuras?", p: "Cuidado com quem aparece na sua próxima partida. Feliz Halloween!" },
    { k: "enzoladay", de: D(11, 9), ate: D(11, 9), antes: 3, band: 1, luz: ["#a855f7", "#facc15", "#22c55e", "#f472b6"], fx: "balao", cor: ["#4c1d95", "#9333ea"], img: "h-aniversario", t: "Feliz Enzola Day!", p: "Hoje é o aniversário do Enzola, o criador do Movimento e do site. Passa lá e deixa os parabéns!" },
    { k: "negra", de: D(11, 20), ate: D(11, 20), antes: 0, luz: ["#dc2626", "#facc15", "#16a34a", "#facc15"], fx: "", cor: ["#1c1917", "#92400e"], img: "", festa: 0, t: "Dia da Consciência Negra", p: "Dia de lembrar Zumbi e Dandara dos Palmares e de valorizar a história e a cultura do povo negro no Brasil. Respeito é todo dia." },
    { k: "natal", de: D(12, 24), ate: D(12, 25), antes: 7, luz: ["#ef4444", "#22c55e", "#facc15", "#3b82f6"], fx: "neve", cor: ["#14532d", "#b91c1c"], img: "h-noel", t: "🎄 Feliz Natal!", p: "Ho ho ho! Um Natal cheio de alegria, comida boa e muita jogatina com quem você ama. Obrigado por fazer parte do Jogos Enzola!" } ] };
  function dataDe(t = today()) {
    const y = +t.slice(0, 4), L = [...DATAS(y - 1), ...DATAS(y)].map(d => ({ ...d, y: d.de.slice(0, 4) })), h = L.find(d => t >= d.de && t <= d.ate); if (h) return { ...h, forte: 1 };
    return L.filter(d => d.antes && t >= addD(d.de, -d.antes) && t < d.de).sort((a, b) => a.de < b.de ? -1 : 1)[0] || null;
  }
  const RM = () => typeof reduceMotion === "function" ? reduceMotion() : matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SOBE = { coracao: 1, balao: 1, brasa: 1 }, rnd = (a, b) => a + Math.random() * (b - a);
  function limpaData() { const d = document.getElementById("hd-deco"); if (d) d.remove(); document.querySelectorAll(".hd-lights").forEach(x => x.remove()); document.body.classList.remove("hd-luz", "hd-band") }
  const particulas = h => { const F = h.fc || h.luz; return h.fx === "neve" ? Array.from({ length: 12 }, () => `<i class="hd-snow" style="left:${rnd(0, 100)}%;animation-duration:${rnd(8, 18)}s;animation-delay:-${rnd(0, 18)}s;--s:${rnd(.5, 1.5).toFixed(2)};--dx:${Math.round(rnd(-30, 30))}px"></i>`).join("")
      : h.fx === "fogos" ? Array.from({ length: 6 }, (_, i) => `<i class="hd-fw" style="left:${rnd(8, 92)}%;top:${rnd(6, 36)}%;animation-delay:${(i * 1.3 + Math.random()).toFixed(2)}s;--c:hsl(${Math.round(rnd(0, 360))} 95% 62%)"></i>`).join("")
      : Array.from({ length: h.fx === "morcego" || h.fx === "balao" ? 8 : 13 }, (_, i) => `<i class="hd-p ${h.fx}${SOBE[h.fx] ? " sobe" : ""}" style="left:${rnd(0, 98)}%;animation-duration:${rnd(11, 22)}s;animation-delay:-${rnd(0, 22)}s;--s:${rnd(.6, 1.2).toFixed(2)};--dx:${Math.round(rnd(-60, 60))}px;--r:${Math.round(h.fx === "morcego" ? rnd(-20, 20) : rnd(200, 700))}deg;--c:${F[i % F.length]}"></i>`).join("") };
  function decorate(h) {
    if (document.getElementById("hd-deco")) return; const B = document.body; B.classList.add("hd-luz"); B.classList.toggle("hd-band", !!h.band); h.luz.forEach((c, i) => B.style.setProperty("--l" + (i + 1), c));
    const d = document.createElement("div"); d.id = "hd-deco"; d.dataset.k = h.k; d.setAttribute("aria-hidden", "true");
    if (h.forte && h.fx && !RM()) d.innerHTML = particulas(h);
    document.body.appendChild(d);
    const top = document.querySelector("#app header.top") || document.querySelector("header.top:not([hidden])");
    if (top && !top.querySelector(".hd-lights")) { const l = document.createElement("div"); l.className = "hd-lights"; l.setAttribute("aria-hidden", "true"); l.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="--d:${(i % 4) * .35}s"></i>`).join(""); top.appendChild(l) }
  }
  /* tela de entrada: nas datas, a parte de cima ganha as cores, as partículas e o Enzola da vez */
  function entrada() {
    const hero = document.querySelector(".auth-hero"); if (!hero) return; hero.querySelectorAll(".a-data,.a-datafx").forEach(x => x.remove()); hero.classList.remove("a-tema");
    const h = lsGet("pref-datas") === false ? null : dataDe(); if (!h) return;
    hero.classList.add("a-tema"); hero.style.setProperty("--d1", h.cor[0]); hero.style.setProperty("--d2", h.cor[1]);
    if (h.forte && h.fx && !RM()) { const f = document.createElement("div"); f.className = "a-datafx"; f.setAttribute("aria-hidden", "true"); f.innerHTML = particulas(h); hero.prepend(f) }
    if (h.forte) { const d = document.createElement("div"); d.className = "a-data"; d.innerHTML = `${h.img ? `<img src="loja/${h.img}.webp" alt="">` : ""}<b>${h.t}</b>`; hero.querySelector(".auth-copy").append(d) }
  }
  function greet(h) {
    const k = "hd-greet:" + h.k + h.y + ":" + (user ? user.id : "x"); if (lsGet(k)) return;
    const nome = typeof profile !== "undefined" && profile ? esc(profile.nickname || profile.username || "") : "", serio = h.festa === 0;
    setTimeout(() => {
      if ($("#modal .ovl")) return; lsSet(k, 1); if (h.k === "ano" && window.VIRADA && VIRADA.visto()) return;   // já viu a festa da virada   // outra janela aberta (tour, ligação…): tenta na próxima entrada
      modalShell(`<div class="se-win hd-msg" style="--c1:${h.cor[0]};--c2:${h.cor[1]}">${h.img ? `<img src="loja/${h.img}.webp" alt="Enzola">` : ""}<h2>${h.t}</h2><p>${nome && !serio ? `${nome}, ` : ""}${nome && !serio ? h.p[0].toLowerCase() + h.p.slice(1) : h.p}</p><div class="se-btns"><button class="btn" data-close>${serio ? "Fechar" : "Valeu, Enzola!"}</button></div></div>`);
      if (!serio && h.fx && typeof confetti === "function" && !RM()) try { confetti() } catch (e) { }
    }, 1500);
  }
  function holidayCheck() { limpaData(); if (lsGet("pref-datas") === false) return; const h = dataDe(); if (!h) return; decorate(h); if (user && h.forte) greet(h) }
  window.jeDatas = { entrada, de: dataDe, lista: DATAS, aplica: holidayCheck, mostra(t) { limpaData(); const h = dataDe(t); if (h) decorate(h); return h } };
  document.addEventListener("change", e => { if (e.target.matches && e.target.matches("[data-datas]")) { lsSet("pref-datas", e.target.checked); holidayCheck(); toast(e.target.checked ? "Datas comemorativas ligadas." : "Datas comemorativas desligadas neste aparelho.") } });
  document.addEventListener("change", e => { if (e.target.matches && e.target.matches("[data-efeitos]")) { lsSet("pref-efeitos", e.target.checked); toast(e.target.checked ? "Efeitos nos perfis ligados." : "Efeitos nos perfis desligados neste aparelho.") } });
  document.addEventListener("click", e => { if (e.target.closest("[data-cor-loja]")) { lgsTab = "cor"; lgShopOpen() } });
  /* espera o login carregar */
  let tries = 0; const iv = setInterval(() => { tries++; if ((typeof user !== "undefined" && user && typeof profile !== "undefined" && profile) || tries > 40) { clearInterval(iv); holidayCheck() } }, 500);
  entrada();
  window.seLoad = seLoad;
})();
