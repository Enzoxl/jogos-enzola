/* Jogos Enzola — Jogos › Esportes.
   📊 Campeonatos: tabela, jogos, simulador e palpite da temporada (campeão) de cada campeonato.
   🎯 Palpites: placar dos jogos de futebol e pódio das corridas de F1 (fecham no início do jogo/corrida).
   👥 Bolão: ranking com amigos, geral e ligas com link de convite.
   Os dados vêm do servidor (tabelas sp_*, atualizadas pela função enzola-esportes a cada 30 min).
   Pontos: placar exato 10 · vencedor e saldo 7 · só o vencedor/empate 5 · F1: piloto na posição certa 10, no pódio 4, pódio perfeito 40.
   Temporada: campeão certo 60 (F1: + equipe campeã 40). Moedas: metade dos pontos (placar exato 10). Os palpites valem a partir de 2027. */
(function () {
  const START = Date.parse("2027-01-01T03:00:00Z"), SKIN_PTS = 300;
  const ZONES = {
    bra1: { top: [[4, "z1", "Libertadores"], [6, "z2", "Pré-Libertadores"], [12, "z3", "Sul-Americana"]], bot: [4, "Rebaixamento"] },
    eng1: { top: [[4, "z1", "Champions"], [5, "z3", "Europa League"], [6, "z2", "Conference"]], bot: [3, "Rebaixamento"] },
    esp1: { top: [[4, "z1", "Champions"], [5, "z3", "Europa League"], [6, "z2", "Conference"]], bot: [3, "Rebaixamento"] },
    ita1: { top: [[4, "z1", "Champions"], [5, "z3", "Europa League"], [6, "z2", "Conference"]], bot: [3, "Rebaixamento"] },
    ger1: { top: [[4, "z1", "Champions"], [5, "z3", "Europa League"], [6, "z2", "Conference"]], bot: [2, "Rebaixamento"] },
    fra1: { top: [[3, "z1", "Champions"], [4, "z2", "Pré-Champions"], [5, "z3", "Europa League"]], bot: [2, "Rebaixamento"] },
    ucl: { top: [[8, "z1", "Oitavas de final"], [24, "z3", "Playoffs"]], bot: [12, "Eliminado"] },
  };
  /* cores das equipes da F1 (usamos só a cor, sem as logos, que são marcas protegidas) */
  const F1C = { mercedes: "#27F4D2", ferrari: "#E8002D", red_bull: "#3671C6", mclaren: "#FF8000", aston_martin: "#229971", alpine: "#0093CC", williams: "#64C4FF", rb: "#6692FF", sauber: "#52E252", audi: "#BB0A30", haas: "#B6BABD", cadillac: "#C9A227" };
  const f1c = id => F1C[id] || "#94a3b8";
  /* logos das equipes enviadas pelo Enzola (só o símbolo, ajustado para o fundo escuro); sem logo, fica a faixa de cor */
  const F1L = ["alpine", "aston_martin", "audi", "cadillac", "ferrari", "haas", "mclaren", "mercedes", "rb", "red_bull", "williams"];
  const f1i = id => F1L.includes(id) ? `<img class="sp-f1l" src="esportes/f1/${id}.webp" alt="" loading="lazy">` : `<i style="background:${f1c(id)}"></i>`;
  const f1t = (id, name) => `<span class="sp-f1t">${f1i(id)}${esc(name || "")}</span>`;
  const cLogo = c => c.logo ? `<img class="sp-cl" src="${esc(c.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('${c.emoji}'))">` : c.emoji;
  const S = { tab: "camp", comp: lsGet("sp-comp") || "bra1", view: "tabela", f1v: "pil", comps: [], seasons: [], cache: {}, ev: {}, picks: {}, spicks: {}, me: null, rk: "amigos", rows: null, leagues: null, join: null, rd: null, simRd: null, loaded: false, busy: {} };
  let root = null;
  const now = () => Date.now();
  const comp = id => S.comps.find(c => c.id === id) || {};
  const fmtD = iso => { const d = new Date(iso); return d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }).replace(".", "") };
  const fmtH = iso => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const logo = (u, alt) => u ? `<img class="sp-lg" src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">` : `<span class="sp-lg sp-lg0">${esc((alt || "?").slice(0, 1))}</span>`;
  const left = iso => { const m = Math.round((Date.parse(iso) - now()) / 60000); return m < 60 ? `fecha em ${Math.max(1, m)} min` : m < 1440 ? `fecha em ${Math.round(m / 60)} h` : `fecha em ${Math.round(m / 1440)} d` };
  const err = e => toast(String((e && e.message) || e || "Erro").replace(/^.*?:\s*/, ""));

  /* ---------------- dados ---------------- */
  async function boot() {
    if (S.loaded) return; S.loaded = true;
    const [c, s] = await Promise.all([sb.from("sp_comps").select("*").eq("active", true).order("ord"), sb.from("sp_seasons").select("*")]);
    S.comps = c.data || []; S.seasons = s.data || [];
    if (!S.comps.some(x => x.id === S.comp) && S.comps[0]) S.comp = S.comps[0].id;
  }
  async function cacheGet(k) { if (S.cache[k] !== undefined) return S.cache[k]; const { data } = await sb.from("sp_cache").select("data,updated_at").eq("k", k).maybeSingle(); S.cache[k] = data ? { ...data.data, _at: data.updated_at } : null; return S.cache[k] }
  async function evComp(id, force) {
    if (S.ev[id] && !force) return S.ev[id];
    const from = new Date(now() - 10 * 864e5).toISOString(), to = new Date(now() + 30 * 864e5).toISOString();
    let q = sb.from("sp_events").select("*").eq("comp", id).order("starts_at");
    q = id === "f1" ? q.gte("starts_at", new Date(now() - 400 * 864e5).toISOString()) : q.gte("starts_at", from).lte("starts_at", to);
    const { data } = await q.limit(500); return S.ev[id] = data || [];
  }
  async function myPicks() {
    const [a, b] = await Promise.all([sb.from("sp_picks").select("*").eq("user_id", user.id), sb.from("sp_season_picks").select("*").eq("user_id", user.id)]);
    S.picks = {}; (a.data || []).forEach(p => S.picks[p.event_id] = p);
    S.spicks = {}; (b.data || []).forEach(p => S.spicks[p.comp + ":" + p.season] = p);
  }
  async function meLoad() { const { data } = await sb.rpc("sp_me", { p_year: null }); S.me = data || { pts: 0, exatos: 0, palpites: 0 } }

  /* ---------------- tela ---------------- */
  function shell(body) {
    const me = S.me || { pts: 0, exatos: 0 };
    return `<div class="spx">
      <div class="sp-head"><div><h2 class="h">⚽ Esportes</h2><p class="muted">Tabelas, simuladores e palpites que valem Enzola Coins.</p></div>
        <button class="sp-mebox" data-sp-tab="bolao"><b>${me.pts}</b><span>pontos${now() < START ? " (a partir de 2027)" : ""}</span><small>${me.exatos} placares exatos</small></button></div>
      <div class="pk-seg big sp-tabs">${[["camp", "📊 Campeonatos"], ["time", "⚽ Monte seu time"], ["tier", "🏅 Tier List"], ["palpites", "🎯 Palpites"], ["bolao", "👥 Bolão"]].map(([k, n]) => `<button class="${S.tab === k ? "on" : ""}" data-sp-tab="${k}">${n}</button>`).join("")}</div>
      <div class="sp-body">${body}</div></div>`;
  }
  async function render() {
    root = $("#esportes"); if (!root || !user || !sb) return;
    if (!S.loaded) root.innerHTML = typeof hippoLoad === "function" ? hippoLoad("Abrindo os campeonatos…") : "Carregando…";
    try { await boot(); if (!S.me) await Promise.all([meLoad(), myPicks()]) } catch (e) { root.innerHTML = `<div class="panel empty"><b>Não consegui carregar agora</b>Confira a internet e tente de novo.</div>`; S.loaded = false; return }
    let body = "";
    try { body = S.tab === "time" ? await timeHTML() : S.tab === "tier" ? await tierHTML() : S.tab === "palpites" ? await palpitesHTML() : S.tab === "bolao" ? await bolaoHTML() : await campHTML() } catch (e) { console.error(e); body = `<p class="muted">Algo deu errado ao carregar. Tente de novo.</p>` }
    if ($("#esportes") !== root) return;
    root.innerHTML = shell(body);
  }

  /* ---------- Campeonatos ---------- */
  async function campHTML() {
    const c = comp(S.comp);
    const chips = `<div class="sp-chips">${S.comps.map(x => `<button class="${x.id === S.comp ? "on" : ""}" data-sp-comp="${x.id}">${cLogo(x)} ${esc(x.name)}</button>`).join("")}</div>`;
    const views = [["tabela", "Tabela"], ["jogos", c.sport === "f1" ? "Corridas" : "Jogos"], ["sim", "Simulador"], ["temp", "Palpite da temporada"]];
    if (S.view === "mapa") S.view = "jogos";
    let body = "";
    if (S.view === "tabela") body = await tabelaHTML(c);
    else if (S.view === "jogos") body = await jogosHTML(c);
    else if (S.view === "sim") body = c.sport === "f1" ? await simF1HTML() : await simFutHTML(c);
    else body = await tempHTML(c);
    return `${chips}<div class="sp-views">${views.map(([k, n]) => `<button class="${S.view === k ? "on" : ""}" data-sp-view="${k}">${n}</button>`).join("")}</div>${body}`;
  }
  const noData = c => `<div class="sp-empty">📡 Os dados ${c.sport === "f1" ? "da F1" : "deste campeonato"} ainda não chegaram. O servidor atualiza a cada 30 minutos.</div>`;
  function zoneOf(cid, pos, n) {
    const z = ZONES[cid]; if (!z) return ["", ""];
    if (z.bot && pos > n - z.bot[0]) return ["zr", z.bot[1]];
    for (const [k, cls, nm] of z.top) if (pos <= k) return [cls, nm];
    return ["", ""];
  }
  function futTable(cid, rows, grp) {
    const n = rows.length, z = ZONES[cid], legend = z ? [...z.top.map(t => [t[1], t[2]]), ["zr", z.bot[1]]] : [];
    return `${grp ? `<h4 class="sp-h">${esc(grp)}</h4>` : ""}<div class="sp-tw"><table class="sp-tb"><thead><tr><th>#</th><th class="l">Time</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th class="hm">GP</th><th class="hm">GC</th><th>SG</th></tr></thead><tbody>
      ${rows.map((r, i) => { const pos = r.rk || i + 1, [zc, zn] = zoneOf(cid, pos, n); return `<tr class="${zc} sp-click" title="${esc(zn ? zn + " · " : "")}Toque para ver o elenco" data-sp-team="${esc(r.id)}" data-sp-cid="${cid}"><td><b>${pos}</b></td><td class="l"><span class="sp-tm">${logo(r.logo, r.s)}${esc(r.s || r.n)}</span></td><td><b>${r.p ?? 0}</b></td><td>${r.j ?? 0}</td><td>${r.v ?? 0}</td><td>${r.e ?? 0}</td><td>${r.d ?? 0}</td><td class="hm">${r.gp ?? 0}</td><td class="hm">${r.gc ?? 0}</td><td>${(r.sg ?? 0) > 0 ? "+" : ""}${r.sg ?? 0}</td></tr>` }).join("")}</tbody></table></div>
      ${legend.length ? `<div class="sp-leg">${legend.map(([k, n]) => `<span class="${k}"><i></i>${esc(n)}</span>`).join("")}</div>` : ""}`;
  }
  async function tabelaHTML(c) {
    if (c.sport === "f1") {
      const d = await cacheGet("st:f1"); if (!d || !(d.drivers || []).length) return noData(c);
      const tog = `<div class="sp-mini">${[["pil", "Pilotos"], ["eq", "Equipes"]].map(([k, n]) => `<button class="${S.f1v === k ? "on" : ""}" data-sp-f1v="${k}">${n}</button>`).join("")}</div>`;
      const t = S.f1v === "eq"
        ? `<table class="sp-tb"><thead><tr><th>#</th><th class="l">Equipe</th><th>Pontos</th><th>Vitórias</th></tr></thead><tbody>${d.teams.map(r => `<tr class="${r.pos === 1 ? "z1" : ""} sp-click" title="Toque para ver os pilotos" data-sp-f1team="${esc(r.id)}"><td><b>${r.pos}</b></td><td class="l">${f1t(r.id, r.name)}</td><td><b>${r.pts}</b></td><td>${r.wins}</td></tr>`).join("")}</tbody></table>`
        : `<table class="sp-tb"><thead><tr><th>#</th><th class="l">Piloto</th><th class="l hm">Equipe</th><th>Pontos</th><th>Vit.</th></tr></thead><tbody>${d.drivers.map(r => `<tr class="${r.pos === 1 ? "z1" : ""}"><td><b>${r.pos}</b></td><td class="l"><span class="sp-f1t">${f1i(r.team_id)}<b class="sp-code">${esc(r.code || "")}</b> ${esc(r.name)}</span></td><td class="l hm">${f1t(r.team_id, r.team)}</td><td><b>${r.pts}</b></td><td>${r.wins}</td></tr>`).join("")}</tbody></table>`;
      return `<p class="muted sp-sub">Temporada ${d.season} · depois da etapa ${d.round}</p>${tog}<div class="sp-tw">${t}</div>`;
    }
    const d = await cacheGet("st:" + c.id); if (!d || !(d.groups || []).length) return noData(c);
    return `<p class="muted sp-sub">Temporada ${esc(d.label || d.season || "")}${d.round ? ` · rodada ${d.round}` : ""}</p>${d.groups.map(g => futTable(c.id, g.rows, d.groups.length > 1 ? g.name : "")).join("")}`;
  }
  function evRow(e, pickable) {
    const live = e.status === "in", done = e.status === "post", p = S.picks[e.id];
    const sc = done || live ? `<b class="sp-sc${live ? " live" : ""}">${e.hs ?? "-"} <i>×</i> ${e.as_ ?? "-"}</b>` : `<span class="sp-hr">${fmtH(e.starts_at)}</span>`;
    return `<div class="sp-ev${live ? " live" : ""}"><span class="sp-t h">${esc(e.home)}${logo(e.home_logo, e.home)}</span>${sc}<span class="sp-t a">${logo(e.away_logo, e.away)}${esc(e.away)}</span>
      <small class="sp-ed">${live ? "🔴 Ao vivo" : done ? "Encerrado" : esc(e.detail || "")}${p ? ` · seu palpite ${p.pick.h}×${p.pick.a}${p.points != null ? ` (+${p.points})` : ""}` : ""}</small></div>`;
  }
  function byDate(list, fn) {
    const g = {}; list.forEach(e => { const k = new Date(e.starts_at).toDateString(); (g[k] = g[k] || []).push(e) });
    return Object.values(g).map(l => `<h4 class="sp-h">${fmtD(l[0].starts_at)}</h4><div class="sp-evs">${l.map(fn).join("")}</div>`).join("");
  }
  async function jogosHTML(c) {
    const ev = await evComp(c.id);
    if (c.sport === "f1") {
      if (!ev.length) return noData(c);
      const ss = Math.max(...ev.map(e => e.season)), list = ev.filter(e => e.season === ss);
      const [cal, pis] = await Promise.all([cacheGet("f1:cal:" + ss), pistas()]);
      return `<p class="muted sp-sub">Calendário ${ss}</p><div class="sp-evs">${list.map(e => { const pi = pistaDe(cal, pis, e); return `<div class="sp-race sp-click${e.status === "post" ? " done" : ""}" data-f1race="${e.season}-${(e.data && e.data.round) || ""}" role="button" tabindex="0" title="Toque para ver a classificação completa"><span class="sp-rd">${(e.data && e.data.round) || ""}</span>${pistaSVG(pi)}<div><b>${esc(e.home)}</b><small>${fmtD(e.starts_at)} · ${esc(e.detail || "")}</small>${pi ? `<small class="sp-circ">${esc(pi.name)}${pi.len ? ` · ${(pi.len / 1000).toFixed(3).replace(".", ",")} km` : ""}</small>` : ""}</div>
        ${e.status === "post" && e.data.top ? `<div class="sp-pod">${e.data.top.slice(0, 3).map((d, i) => `<span class="sp-f1t">${["🥇", "🥈", "🥉"][i]}${f1i(d.team_id)}${esc(d.code || d.name)}</span>`).join("")}</div>` : `<span class="muted">${e.status === "in" ? "aguardando resultado" : fmtH(e.starts_at)}</span>`}</div>` }).join("")}</div>`;
    }
    // futebol: por rodada (tocar no jogo abre os detalhes da partida)
    const all = await evSeason(c.id);
    if (!all.length) return noData(c);
    const rk = e => e.data && e.data.md ? "md" + e.data.md : "st" + ((e.data && e.data.stage) || "x");
    const keys = []; all.forEach(e => { const k = rk(e); if (!keys.includes(k)) keys.push(k) });
    keys.sort((a, b) => (a.startsWith("md") ? 0 : 1) - (b.startsWith("md") ? 0 : 1) || (a.startsWith("md") && b.startsWith("md") ? +a.slice(2) - +b.slice(2) : 0));
    const stName = { PLAYOFFS: "Playoffs", LAST_16: "Oitavas", QUARTER_FINALS: "Quartas", SEMI_FINALS: "Semis", FINAL: "Final", LEAGUE_STAGE: "Fase de liga" };
    const lab = k => k.startsWith("md") ? k.slice(2) + "ª" : (stName[k.slice(2)] || k.slice(2).toLowerCase());
    if (!S.rd || !S.rd[c.id] || !keys.includes(S.rd[c.id])) {
      S.rd = S.rd || {};
      const nx = all.find(e => e.status !== "post" && e.status !== "canc") || all[all.length - 1];
      S.rd[c.id] = rk(nx);
    }
    const cur = S.rd[c.id], list = all.filter(e => rk(e) === cur);
    setTimeout(() => { const box = document.getElementById("sp-rds"), o = box && box.querySelector(".on"); if (o) box.scrollLeft = o.offsetLeft - box.clientWidth / 2 + o.clientWidth / 2 }, 30);
    return `<div class="sp-rds" id="sp-rds">${keys.map(k => `<button class="${k === cur ? "on" : ""}" data-sp-rd="${k}">${lab(k)}</button>`).join("")}</div>
      <h3 class="sp-h2">${cur.startsWith("md") ? `Rodada ${cur.slice(2)}` : esc(lab(cur))}</h3>${byDate(list, e => `<div class="sp-click sp-evw" data-fdm="${esc(e.id)}" role="button" tabindex="0" title="Toque para ver os detalhes">${evRow(e)}</div>`)}`;
  }
  async function evSeason(cid) {
    S.evs = S.evs || {}; if (S.evs[cid]) return S.evs[cid];
    const st = await cacheGet("st:" + cid);
    let q = sb.from("sp_events").select("*").eq("comp", cid).order("starts_at");
    if (st && st.season) q = q.eq("season", st.season); else q = q.gte("starts_at", new Date(now() - 300 * 864e5).toISOString());
    const { data } = await q.limit(1000); return S.evs[cid] = data || [];
  }


  /* ---------- Desenho da pista em cada GP (traçados: github.com/bacinger/f1-circuits, licença MIT) ---------- */
  let PIS = null;
  function pistas() { return PIS || (PIS = fetch("esportes/pistas.json").then(r => r.ok ? r.json() : []).catch(() => [])) }
  function pistaDe(cal, pis, e) {
    if (!pis || !pis.length) return null;
    const r = cal && (cal.races || []).find(x => x.round === (e.data && e.data.round));
    if (!r || r.lat == null) return null;
    let best = null, bd = 1e9;
    for (const p of pis) { const dy = (p.lat - r.lat) * 111, dx = (p.lng - r.lng) * 111 * Math.cos(r.lat * Math.PI / 180), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = p } }
    return bd < 15 ? best : null;
  }
  function pistaSVG(p) {
    if (!p) return `<span class="sp-pista sp-pista0"></span>`;
    return `<span class="sp-pista" title="${esc(p.name)}${p.len ? ` · ${(p.len / 1000).toFixed(3).replace(".", ",")} km` : ""}"><svg viewBox="-6 -6 ${p.w + 12} ${p.h + 12}" aria-hidden="true"><path d="${p.d}" class="sp-pt-b"/><path d="${p.d}" class="sp-pt"/><circle cx="${p.s[0]}" cy="${p.s[1]}" r="3.4" class="sp-pt-s"/></svg></span>`;
  }

  /* ---------- Classificação completa de um GP (tocar no card da corrida) ---------- */
  const ST_PT = { Finished: "Terminou", Retired: "Abandonou", Accident: "Acidente", Collision: "Colisão", Disqualified: "Desclassificado", "Did not start": "Não largou", Withdrew: "Retirou-se", Engine: "Motor", Gearbox: "Câmbio", Hydraulics: "Hidráulica", Brakes: "Freios", Electrical: "Elétrica", Suspension: "Suspensão", "Power Unit": "Unidade de potência", "Spun off": "Rodou", Lapped: "Retardatário" };
  const stPt = s => { if (!s) return ""; if (/^\+\d+ Laps?$/.test(s)) return s.replace(/Laps?/, v => v === "Lap" ? "volta" : "voltas"); return ST_PT[s] || s };
  async function openRace(key) {
    const [ss, rd] = key.split("-").map(Number);
    const [cal, pis, evs] = await Promise.all([cacheGet("f1:cal:" + ss), pistas(), evComp("f1")]);
    const e = (evs || []).find(x => x.id === `f1:${key}`) || { data: { round: rd }, home: "GP", starts_at: null };
    const pi = pistaDe(cal, pis, e), r = cal && cal.races.find(x => x.round === rd);
    const head = `<div class="gp-head"><div class="gp-trk">${pi ? `<svg viewBox="-6 -6 ${pi.w + 12} ${pi.h + 12}"><path d="${pi.d}" class="sp-pt-b"/><path d="${pi.d}" class="sp-pt"/><circle cx="${pi.s[0]}" cy="${pi.s[1]}" r="3.4" class="sp-pt-s"/></svg>` : "🏁"}</div>
      <div><small class="gp-rd">Etapa ${rd} · ${ss}</small><h2>${esc(e.home || (r && r.name) || "GP")}</h2><p class="sub">${esc(pi ? pi.name : (r && r.circuit) || "")}${pi && pi.len ? ` · ${(pi.len / 1000).toFixed(3).replace(".", ",")} km` : ""}<br>${esc(r ? [r.city, r.country].filter(Boolean).join(", ") : e.detail || "")}${e.starts_at ? ` · ${fmtD(e.starts_at)} ${fmtH(e.starts_at)}` : ""}</p></div></div>`;
    if (e.status === "pre" || (e.starts_at && Date.parse(e.starts_at) > Date.now())) { modalShell(`${head}<div class="sq-empty">🏁 Essa corrida ainda não aconteceu. A classificação completa aparece aqui depois da bandeirada.</div>`, true); return }
    modalShell(`${head}<div class="sq-load">${typeof hippoLoad === "function" ? hippoLoad("Buscando a classificação…") : "Buscando a classificação…"}</div>`, true);
    let data, error;
    try { ({ data, error } = await Promise.race([sb.functions.invoke("enzola-esportes", { body: { race: key } }), new Promise(res => setTimeout(() => res({ error: { message: "tempo" } }), 20000))])) } catch (x) { error = x }
    const box = document.querySelector(".sq-load"); if (!box) return;
    if (error || !data || data.error || data.pending || !(data.rows || []).length) { box.outerHTML = `<div class="sq-empty">${data && data.pending ? "⏳ O resultado oficial ainda não saiu na fonte. Tente de novo daqui a pouco." : "Não consegui buscar a classificação agora. Tente de novo em instantes."}</div>`; return }
    const winT = data.rows[0] && data.rows[0].time;
    const h2 = document.querySelector(".gp-head h2"); if (h2 && data.name && (!e.home || e.home === "GP")) h2.textContent = data.name;
    box.outerHTML = `<div class="sp-tw"><table class="sp-tb gp-tb"><thead><tr><th>#</th><th class="l">Piloto</th><th class="l hm">Equipe</th><th class="hm">Larg.</th><th class="l">Tempo</th><th>Pts</th></tr></thead><tbody>${data.rows.map((x, i) => {
      const ganho = x.grid && x.pos ? x.grid - x.pos : null, dnf = !/^\d+$/.test(x.txt || "");
      return `<tr class="${i === 0 ? "z1" : i < 3 ? "z2" : ""}${dnf ? " gp-dnf" : ""}"><td><b>${dnf ? esc(x.txt === "R" ? "AB" : x.txt === "D" ? "DQ" : x.txt || "—") : x.pos}</b></td>
        <td class="l"><span class="sp-f1t">${f1i(x.team_id)}<b class="sp-code">${esc(x.code || "")}</b> ${esc(x.name)}${x.fl ? ` <span class="gp-fl" title="Volta mais rápida${typeof x.fl === "string" ? ": " + esc(x.fl) : ""}">⏱️</span>` : ""}</span></td>
        <td class="l hm">${esc(x.team || "")}</td>
        <td class="hm">${x.grid === 0 ? "Box" : x.grid ?? "—"}${ganho ? ` <small class="${ganho > 0 ? "gp-up" : "gp-dn"}">${ganho > 0 ? "▲" + ganho : "▼" + -ganho}</small>` : ""}</td>
        <td class="l gp-t">${x.time ? (i === 0 ? esc(x.time) : esc(x.time)) : esc(stPt(x.status))}</td><td><b>${x.pts || 0}</b></td></tr>` }).join("")}</tbody></table></div>
      <p class="muted sq-src">⏱️ = volta mais rápida · Larg. = posição de largada (▲ ganhou / ▼ perdeu posições) · AB = abandonou. Resultado oficial via Jolpica (Ergast)${winT ? "" : ""}.</p>`;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-f1race]"); if (!b || !root || !root.contains(b)) return;
    openRace(b.dataset.f1race);
  });
  document.addEventListener("keydown", e => { if (e.key !== "Enter") return; const b = e.target.closest && e.target.closest("[data-f1race]"); if (b) openRace(b.dataset.f1race) });

  /* ---------- Detalhes da partida (tocar no jogo da rodada) ---------- */
  async function openMatch(id) {
    const c = comp(S.comp), all = await evSeason(c.id), e = all.find(x => x.id === id); if (!e) return;
    const st = await cacheGet("st:" + c.id), rows = st ? st.groups.flatMap(g => g.rows) : [], pos = tid => rows.find(r => String(r.id) === String(tid));
    const ph = pos(e.home_id), pa = pos(e.away_id), done = e.status === "post", live = e.status === "in";
    const back = all.find(x => x.id !== e.id && x.home_id === e.away_id && x.away_id === e.home_id);
    const head = `<div class="mt-head"><small class="gp-rd">${esc(c.name)}${e.data && e.data.md ? ` · Rodada ${e.data.md}` : ""}</small>
      <div class="mt-sc"><div class="mt-tm">${logo(e.home_logo, e.home)}<b>${esc(e.home)}</b>${ph ? `<small>${ph.rk}º · ${ph.p} pts</small>` : ""}</div>
        <div class="mt-pl">${done || live ? `<strong>${e.hs ?? "-"} <i>×</i> ${e.as_ ?? "-"}</strong>` : `<strong class="mt-vs">${fmtH(e.starts_at)}</strong>`}<small>${live ? "🔴 Ao vivo" : done ? "Encerrado" : e.status === "canc" ? "Adiado/cancelado" : fmtD(e.starts_at)}</small><span id="mt-ht"></span></div>
        <div class="mt-tm">${logo(e.away_logo, e.away)}<b>${esc(e.away)}</b>${pa ? `<small>${pa.rk}º · ${pa.p} pts</small>` : ""}</div></div></div>`;
    modalShell(`${head}<div class="sq-load">${typeof hippoLoad === "function" ? hippoLoad("Buscando os detalhes…") : "Buscando…"}</div>`, true);
    const [res, sqh] = await Promise.all([
      Promise.race([sb.functions.invoke("enzola-esportes", { body: { match: id } }), new Promise(r => setTimeout(() => r({ error: { message: "tempo" } }), 20000))]).catch(x => ({ error: x })),
      e.home_id ? cacheGet("sq:" + e.home_id) : null]);
    const box = document.querySelector(".sq-load"); if (!box) return;
    const d = res && !res.error && res.data && !res.data.error ? res.data : null;
    const ht = d && d.score && d.score.ht && d.score.ht.home != null ? `Intervalo: ${d.score.ht.home} × ${d.score.ht.away}` : "";
    const htEl = document.getElementById("mt-ht"); if (htEl && ht && done) htEl.textContent = ht;
    const venue = (d && d.venue) || (sqh && sqh.venue), ref = d && d.refs && d.refs.find(r => r.type === "REFEREE");
    const goals = d && d.goals && d.goals.length ? d.goals : null, lu = d && d.home && d.home.lineup && d.home.lineup.length;
    const info = [
      ["📅", `${new Date(e.starts_at).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })} · ${fmtH(e.starts_at)}`],
      venue && ["🏟️", `${esc(venue)}${!(d && d.venue) ? ` <small class="muted">(estádio do ${esc(e.home)})</small>` : ""}`],
      ref && ["🧑‍⚖️", `Árbitro: ${esc(ref.n)}`],
      d && d.attendance && ["👥", `Público: ${Number(d.attendance).toLocaleString("pt-BR")}`],
      back && ["🔁", `${back.status === "post" ? "Turno" : "Returno"}: ${esc(back.home)} ${back.status === "post" ? `${back.hs} × ${back.as_}` : "×"} ${esc(back.away)}${back.status === "post" ? "" : ` · ${fmtD(back.starts_at)}`}`],
    ].filter(Boolean);
    const gl = goals ? `<h4 class="sp-h">⚽ Gols</h4><div class="mt-gl">${goals.map(g => `<div class="${g.team === e.home_id ? "h" : "a"}"><b>${g.min}'${g.inj ? "+" + g.inj : ""}</b> ${esc(g.n || "?")}${g.type === "PENALTY" ? " (pên.)" : g.type === "OWN" ? " (contra)" : ""}${g.a ? ` <small>assist. ${esc(g.a)}</small>` : ""}</div>`).join("")}</div>` : "";
    const lus = lu ? `<h4 class="sp-h">📋 Escalações</h4><div class="mt-lu">${[d.home, d.away].map(t => `<div><b>${esc(t.s)}${t.formation ? ` · ${esc(t.formation)}` : ""}</b>${t.lineup.map(p => `<span>${p.num != null ? `<i>${p.num}</i>` : ""}${esc(p.n)}</span>`).join("")}${t.coach ? `<small>Técnico: ${esc(t.coach)}</small>` : ""}</div>`).join("")}</div>` : "";
    box.outerHTML = `<div class="mt-info">${info.map(([i, t]) => `<div><span>${i}</span><p>${t}</p></div>`).join("")}</div>${gl}${lus}
      ${done && !goals && !lu ? `<p class="muted sq-src">Autores dos gols e escalações não vêm na fonte gratuita que o site usa (football-data.org). O placar, o intervalo, o árbitro e a data são oficiais.</p>` : ""}`;
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-fdm]"); if (b && root && root.contains(b)) return openMatch(b.dataset.fdm);
    const r = ev.target.closest && ev.target.closest("[data-sp-rd]"); if (r && root && root.contains(r)) { S.rd[S.comp] = r.dataset.spRd; render(); return }
  });

  /* ---------- Simulador de futebol ---------- */
  const simKey = (cid, s) => `sp-sim:${cid}:${s}`;
  function poisson(l) { let L = Math.exp(-l), k = 0, p = 1; do { k++; p *= Math.random() } while (p > L); return Math.min(k - 1, 7) }
  async function simFutHTML(c) {
    const d = await cacheGet("st:" + c.id); if (!d || !(d.groups || []).length) return noData(c);
    const season = d.season;
    if (!S.busy["sim" + c.id]) { const { data } = await sb.from("sp_events").select("*").eq("comp", c.id).eq("season", season).in("status", ["pre", "in"]).order("starts_at").limit(600); S.busy["sim" + c.id] = data || [] }
    const rest = S.busy["sim" + c.id].filter(e => !e.data || !e.data.stage || /LEAGUE|REGULAR|GROUP/.test(e.data.stage));
    if (!rest.length) return `<div class="sp-empty">🏁 Não sobrou jogo para simular nesta temporada (${esc(d.label || season)}). O simulador volta quando a próxima temporada começar.</div>`;
    const sim = lsGet(simKey(c.id, season)) || {};
    const rounds = [...new Set(rest.map(e => (e.data && e.data.md) || fmtD(e.starts_at)))];
    if (S.simRd == null || !rounds.includes(S.simRd)) S.simRd = rounds[0];
    const cur = rest.filter(e => ((e.data && e.data.md) || fmtD(e.starts_at)) === S.simRd);
    /* tabela projetada */
    const T = {}; d.groups.forEach(g => g.rows.forEach(r => T[r.id] = { ...r, p: r.p || 0, j: r.j || 0, v: r.v || 0, e: r.e || 0, d: r.d || 0, gp: r.gp || 0, gc: r.gc || 0, grp: g.name }));
    rest.forEach(e => { const s = sim[e.id]; if (!s || !T[e.home_id] || !T[e.away_id]) return; const [h, a] = s, H = T[e.home_id], A = T[e.away_id];
      H.j++; A.j++; H.gp += h; H.gc += a; A.gp += a; A.gc += h; if (h > a) { H.v++; A.d++; H.p += 3 } else if (a > h) { A.v++; H.d++; A.p += 3 } else { H.e++; A.e++; H.p++; A.p++ } });
    const groups = d.groups.map(g => ({ name: g.name, rows: Object.values(T).filter(r => r.grp === g.name).map(r => ({ ...r, sg: r.gp - r.gc })).sort((a, b) => b.p - a.p || b.v - a.v || b.sg - a.sg || b.gp - a.gp).map((r, i) => ({ ...r, rk: i + 1 })) }));
    const filled = rest.filter(e => sim[e.id]).length, champ = groups.length === 1 && filled === rest.length ? groups[0].rows[0] : null;
    return `<p class="muted sp-sub">Simule os ${rest.length} jogos que faltam e veja como a tabela fica. Fica salvo só neste aparelho.</p>
      <div class="sp-simbar"><button class="btn sm" data-sp-sim="auto">🎲 Simular o que falta</button><button class="btn ghost sm" data-sp-sim="clear">🧹 Limpar</button><span class="muted">${filled}/${rest.length} jogos</span></div>
      ${champ ? `<div class="sp-champ">🏆 Campeão na sua simulação: <b>${esc(champ.s || champ.n)}</b> com ${champ.p} pontos</div>` : ""}
      <div class="sp-rds">${rounds.map(r => `<button class="${r === S.simRd ? "on" : ""}" data-sp-simrd="${esc(String(r))}">${typeof r === "number" ? r + "ª" : esc(r)}</button>`).join("")}</div>
      <div class="sp-evs">${cur.map(e => { const s = sim[e.id] || ["", ""]; return `<div class="sp-ev sim"><span class="sp-t h">${esc(e.home)}${logo(e.home_logo, e.home)}</span><span class="sp-in"><input inputmode="numeric" maxlength="2" data-sp-s="${e.id}:0" value="${s[0]}" aria-label="Gols ${esc(e.home)}"><i>×</i><input inputmode="numeric" maxlength="2" data-sp-s="${e.id}:1" value="${s[1]}" aria-label="Gols ${esc(e.away)}"></span><span class="sp-t a">${logo(e.away_logo, e.away)}${esc(e.away)}</span><small class="sp-ed">${fmtD(e.starts_at)}</small></div>` }).join("")}</div>
      <h3 class="sp-h2">Tabela projetada</h3>${groups.map(g => futTable(c.id, g.rows, groups.length > 1 ? g.name : "")).join("")}`;
  }
  function simAuto(c) {
    const d = S.cache["st:" + c.id], list = S.busy["sim" + c.id] || []; if (!d) return;
    const T = {}; d.groups.forEach(g => g.rows.forEach(r => T[r.id] = r));
    const ppg = id => { const r = T[id]; return r && r.j ? r.p / r.j : 1.35 };
    const sim = lsGet(simKey(c.id, d.season)) || {};
    list.forEach(e => { if (sim[e.id]) return; const h = ppg(e.home_id), a = ppg(e.away_id), sh = (h + .2) / (h + a + .4);
      sim[e.id] = [poisson(2.7 * sh * 1.08), poisson(2.7 * (1 - sh) * .92)] });
    lsSet(simKey(c.id, d.season), sim);
  }

  /* ---------- Simulador da F1 ---------- */
  const PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  async function simF1HTML() {
    const d = await cacheGet("st:f1"), ev = await evComp("f1");
    if (!d || !(d.drivers || []).length) return noData({ sport: "f1" });
    const rest = ev.filter(e => e.season === d.season && e.status !== "post");
    if (!rest.length) return `<div class="sp-empty">🏁 A temporada ${d.season} da F1 acabou. O simulador da próxima abre quando o calendário for publicado e a primeira corrida acontecer.</div>
      <h3 class="sp-h2">Classificação final ${d.season}</h3><div class="sp-tw"><table class="sp-tb"><tbody>${d.drivers.slice(0, 10).map(r => `<tr class="${r.pos === 1 ? "z1" : ""}"><td><b>${r.pos}</b></td><td class="l">${esc(r.name)}</td><td><b>${r.pts}</b></td></tr>`).join("")}</tbody></table></div>`;
    const key = "sp-simf1:" + d.season, sim = lsGet(key) || {};
    const D = {}; d.drivers.forEach(r => D[r.id] = { ...r, sp: r.pts }); const Tm = {}; d.teams.forEach(t => Tm[t.id] = { ...t, sp: t.pts });
    rest.forEach(e => (sim[e.id] || []).forEach((id, i) => { if (id && D[id]) { D[id].sp += PTS[i] || 0; if (Tm[D[id].team_id]) Tm[D[id].team_id].sp += PTS[i] || 0 } }));
    const dr = Object.values(D).sort((a, b) => b.sp - a.sp), tm = Object.values(Tm).sort((a, b) => b.sp - a.sp);
    const opts = sel => `<option value="">—</option>` + d.drivers.map(r => `<option value="${r.id}"${r.id === sel ? " selected" : ""}>${esc(r.code || r.name)} · ${esc(r.name)}</option>`).join("");
    return `<p class="muted sp-sub">Escolha o top 3 (ou o top 10 inteiro com 🎲) das ${rest.length} corridas que faltam. Pontos: 25-18-15-12-10-8-6-4-2-1 (sem sprint).</p>
      <div class="sp-simbar"><button class="btn sm" data-sp-sim="f1auto">🎲 Simular o que falta</button><button class="btn ghost sm" data-sp-sim="f1clear">🧹 Limpar</button></div>
      <div class="sp-evs">${rest.map(e => { const s = sim[e.id] || []; return `<div class="sp-race sim"><span class="sp-rd">${e.data.round}</span><div><b>${esc(e.home)}</b><small>${fmtD(e.starts_at)}</small></div><div class="sp-f1s">${[0, 1, 2].map(i => `<label>${["🥇", "🥈", "🥉"][i]}<select data-sp-f1="${e.id}:${i}">${opts(s[i])}</select></label>`).join("")}</div></div>` }).join("")}</div>
      <div class="sp-two"><div><h3 class="sp-h2">Pilotos (projeção)</h3><div class="sp-tw"><table class="sp-tb"><tbody>${dr.slice(0, 12).map((r, i) => `<tr class="${i === 0 ? "z1" : ""}"><td><b>${i + 1}</b></td><td class="l">${f1t(r.team_id, r.name)}</td><td><b>${r.sp}</b></td><td class="muted">${r.sp > r.pts ? "+" + (r.sp - r.pts) : ""}</td></tr>`).join("")}</tbody></table></div></div>
        <div><h3 class="sp-h2">Equipes (projeção)</h3><div class="sp-tw"><table class="sp-tb"><tbody>${tm.map((r, i) => `<tr class="${i === 0 ? "z1" : ""}"><td><b>${i + 1}</b></td><td class="l">${f1t(r.id, r.name)}</td><td><b>${r.sp}</b></td></tr>`).join("")}</tbody></table></div></div></div>`;
  }
  function simF1Auto() {
    const d = S.cache["st:f1"], ev = S.ev.f1 || []; if (!d) return; const key = "sp-simf1:" + d.season, sim = lsGet(key) || {};
    ev.filter(e => e.season === d.season && e.status !== "post").forEach(e => {
      const cur = (sim[e.id] || []).slice(0, 3), pool = d.drivers.filter(r => !cur.includes(r.id)), out = cur.slice();
      while (out.length < 10 && pool.length) { const w = pool.map(r => Math.pow((r.pts || 0) + 15, 1.6)), t = w.reduce((a, b) => a + b, 0); let x = Math.random() * t, k = 0; while ((x -= w[k]) > 0 && k < w.length - 1) k++; for (let i = 0; i < 10; i++) if (!out[i]) { out[i] = pool[k].id; break } pool.splice(k, 1) }
      sim[e.id] = out;
    });
    lsSet(key, sim);
  }

  /* ---------- Palpite da temporada ---------- */
  async function tempHTML(c) {
    const ss = S.seasons.filter(s => s.comp === c.id).sort((a, b) => b.season - a.season);
    if (!ss.length) return `<div class="sp-empty">Sem palpite de temporada para este campeonato por enquanto.</div>`;
    let h = "";
    for (const s of ss) {
      const my = S.spicks[c.id + ":" + s.season], open = Date.parse(s.lock_at) > now() && !s.settled_at;
      let teams = [], drivers = [];
      if (c.sport === "f1") { const g = await cacheGet("f1:grid:" + s.season); drivers = g ? g.drivers : []; teams = g ? g.teams : [] }
      else { const d = await cacheGet("st:" + c.id); if (d && d.season === s.season) teams = d.groups.flatMap(g => g.rows).map(r => ({ id: r.id, name: r.s || r.n })) }
      teams.sort((a, b) => a.name.localeCompare(b.name));
      const sel = (k, list, cur) => `<select data-sp-tp="${k}">${`<option value="">Escolha…</option>` + list.map(x => `<option value="${esc(x.id)}" data-n="${esc(x.name)}"${x.id === cur ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select>`;
      const pts = c.sport === "f1" ? "Campeão de pilotos certo: 60 pontos · equipe campeã: 40 pontos" : "Campeão certo: 60 pontos e 30 Enzola Coins";
      h += `<div class="sp-card" data-sp-season="${c.id}:${s.season}"><h3>🏆 ${esc(c.name)} ${esc(s.label)}</h3><p class="muted">${pts}. ${open ? `Palpites até ${new Date(s.lock_at).toLocaleDateString("pt-BR")}.` : s.settled_at ? "Temporada encerrada." : "Palpites fechados."}</p>`;
      if (s.settled_at) h += `<p>Campeão: <b>${esc((s.winner && (s.winner.champ_n || s.winner.champ)) || "")}</b>${c.sport === "f1" && s.winner ? ` · Equipe: <b>${esc(s.winner.team_n || s.winner.team || "")}</b>` : ""}${my ? ` · seu palpite: ${esc(my.pick.champ_n || my.pick.champ)} (+${my.points || 0})` : ""}</p>`;
      else if (open && (c.sport === "f1" ? drivers.length : teams.length)) h += `<div class="sp-tform">${c.sport === "f1" ? `<label>Piloto campeão ${sel("champ", drivers.map(x => ({ id: x.id, name: x.name })), my && my.pick.champ)}</label><label>Equipe campeã ${sel("team", teams, my && my.pick.team)}</label>` : `<label>Time campeão ${sel("champ", teams, my && my.pick.champ)}</label>`}<button class="btn sm" data-sp="tsave">Salvar palpite</button></div>${my ? `<p class="sp-ok">✅ Seu palpite: <b>${esc(my.pick.champ_n || my.pick.champ)}</b>${my.pick.team ? ` e <b>${esc(my.pick.team_n || my.pick.team)}</b>` : ""}</p>` : ""}`;
      else if (open) h += `<p class="muted">📋 A lista de ${c.sport === "f1" ? "pilotos" : "times"} de ${esc(s.label)} ainda não saiu. O palpite abre assim que ela chegar.</p>`;
      else if (my) h += `<p>Seu palpite: <b>${esc(my.pick.champ_n || my.pick.champ)}</b>. Resultado quando a temporada acabar.</p>`;
      if (typeof hmAdm !== "undefined" && hmAdm && !s.settled_at && !open) h += `<div class="sp-adm"><small>Admin: encerrar a temporada</small>${c.sport === "f1" ? `${sel("wchamp", drivers.map(x => ({ id: x.id, name: x.name })))}${sel("wteam", teams)}` : sel("wchamp", teams)}<button class="btn ghost sm" data-sp="settle">Confirmar campeão</button></div>`;
      h += `</div>`;
    }
    return h;
  }

  /* ---------- Palpites ---------- */
  async function palpitesHTML() {
    const from = new Date(Math.max(now(), START)).toISOString(), to = new Date(Math.max(now(), START) + 14 * 864e5).toISOString();
    const [o, r] = await Promise.all([
      sb.from("sp_events").select("*").eq("status", "pre").gte("starts_at", from).lte("starts_at", to).order("starts_at").limit(300),
      sb.from("sp_events").select("*").in("id", Object.keys(S.picks).slice(-60).length ? Object.keys(S.picks).slice(-60) : ["-"]),
    ]);
    const open = (o.data || []).filter(e => Date.parse(e.starts_at) > now()), mine = (r.data || []).filter(e => e.status !== "pre").sort((a, b) => Date.parse(b.starts_at) - Date.parse(a.starts_at));
    const grid = {}; for (const e of open.filter(e => e.comp === "f1")) { const g = await cacheGet("f1:grid:" + e.season); grid[e.season] = g ? g.drivers : ((await cacheGet("st:f1")) || {}).drivers || [] }
    const me = S.me || { pts: 0 }, has = typeof skinHas === "function" && skinHas("esportista");
    const intro = `<div class="sp-rules"><div class="sp-skin"><img src="loja/h-esportista.webp" alt=""><div><b>Skin Enzola Esportista</b><small>${has ? "Você já tem! 🎉" : `Faça ${SKIN_PTS} pontos em palpites no ano.`}</small><i class="sp-bar"><b style="width:${Math.min(100, me.pts / SKIN_PTS * 100)}%"></b></i><small>${Math.min(me.pts, SKIN_PTS)}/${SKIN_PTS} pontos</small>${!has && me.pts >= SKIN_PTS ? `<button class="btn sm" data-sp="skin">🎁 Resgatar skin</button>` : ""}</div></div>
      <details><summary>Como funciona a pontuação</summary><ul><li>⚽ <b>Placar exato</b>: 10 pontos e 10 moedas · <b>vencedor e saldo de gols</b>: 7 pontos · <b>só o vencedor (ou empate)</b>: 5 pontos.</li><li>🏎️ <b>F1</b>: cada piloto na posição certa do pódio vale 10 pontos, no pódio mas fora de ordem vale 4. Pódio perfeito vale 40.</li><li>🏆 <b>Temporada</b>: campeão certo vale 60 pontos (na F1, a equipe campeã vale mais 40).</li><li>Os palpites fecham na hora do jogo e abrem até 14 dias antes. As moedas caem sozinhas quando o resultado sai.</li></ul></details></div>`;
    const pre = now() < START ? `<div class="sp-empty big">🗓️ <b>Os palpites começam na temporada 2027!</b><br>A partir de 1º de janeiro os jogos aparecem aqui conforme forem chegando perto. Enquanto isso, já dá pra fazer o <b>palpite da temporada</b> (em Campeonatos › Palpite da temporada), montar seu <b>Bolão</b> com os amigos e brincar no simulador.</div>` : "";
    const fut = open.filter(e => e.comp !== "f1"), f1 = open.filter(e => e.comp === "f1");
    const futH = fut.length ? byDate(fut, e => { const p = S.picks[e.id], c = comp(e.comp); return `<div class="sp-ev ppk"><small class="sp-cp">${c.emoji} ${esc(c.name)}</small><span class="sp-t h">${esc(e.home)}${logo(e.home_logo, e.home)}</span><span class="sp-in"><input inputmode="numeric" maxlength="2" data-sp-p="${e.id}:h" value="${p ? p.pick.h : ""}" aria-label="Gols ${esc(e.home)}"><i>×</i><input inputmode="numeric" maxlength="2" data-sp-p="${e.id}:a" value="${p ? p.pick.a : ""}" aria-label="Gols ${esc(e.away)}"></span><span class="sp-t a">${logo(e.away_logo, e.away)}${esc(e.away)}</span><small class="sp-ed">${fmtH(e.starts_at)} · ${left(e.starts_at)}${p ? " · ✅ salvo" : ""}</small></div>` }) : "";
    const f1H = f1.map(e => { const p = S.picks[e.id], g = grid[e.season] || [], o_ = cur => `<option value="">—</option>` + g.map(x => `<option value="${x.id}"${x.id === cur ? " selected" : ""}>${esc(x.code || "")} ${esc(x.name)}</option>`).join("");
      return `<div class="sp-race ppk"><span class="sp-rd">🏎️</span><div><b>${esc(e.home)}</b><small>${fmtD(e.starts_at)} ${fmtH(e.starts_at)} · ${left(e.starts_at)}${p ? " · ✅ salvo" : ""}</small></div><div class="sp-f1s">${[1, 2, 3].map(i => `<label>${["🥇", "🥈", "🥉"][i - 1]}<select data-sp-pf="${e.id}:${i}">${o_(p && p.pick["p" + i])}</select></label>`).join("")}</div></div>` }).join("");
    const minH = mine.length ? `<h3 class="sp-h2">Seus palpites recentes</h3><div class="sp-evs">${mine.slice(0, 20).map(e => { const p = S.picks[e.id]; return `<div class="sp-ev done"><small class="sp-cp">${comp(e.comp).emoji} ${fmtD(e.starts_at)}</small><span class="sp-t h">${esc(e.home)}</span><b class="sp-sc">${e.comp === "f1" ? "🏁" : `${e.hs ?? "-"} × ${e.as_ ?? "-"}`}</b><span class="sp-t a">${esc(e.away || "")}</span><small class="sp-ed">seu palpite: ${e.comp === "f1" ? "pódio" : `${p.pick.h}×${p.pick.a}`} · ${p.points == null ? "aguardando" : `<b class="${p.points ? "sp-g" : ""}">+${p.points} pts${p.coins ? ` · +${p.coins} 🪙` : ""}</b>`}</small></div>` }).join("")}</div>` : "";
    return `${intro}${pre}${futH || f1H ? `<h3 class="sp-h2">Abertos para palpite</h3>${f1H}${futH}` : now() >= START ? `<p class="muted">Nenhum jogo aberto para palpite agora. Os jogos aparecem até 14 dias antes.</p>` : ""}${minH}`;
  }

  /* ---------- Bolão ---------- */
  async function bolaoHTML() {
    if (S.leagues == null) { const { data } = await sb.rpc("sp_my_leagues"); S.leagues = data || [] }
    let join = "";
    if (S.join) {
      const { data } = await sb.rpc("sp_league_info", { p_code: S.join });
      join = data ? `<div class="sp-card sp-join"><h3>👥 Convite para o bolão <b>${esc(data.name)}</b></h3><p class="muted">${data.members} ${data.members === 1 ? "participante" : "participantes"}</p>${data.in ? `<p class="sp-ok">✅ Você já está nesse bolão.</p>` : `<button class="btn" data-sp="join" data-code="${esc(data.code)}">Entrar no bolão</button>`}</div>` : `<div class="sp-empty">Convite inválido ou bolão apagado.</div>`;
    }
    const scopes = [["amigos", "👫 Amigos"], ["geral", "🌎 Geral"], ...S.leagues.map(l => ["liga:" + l.id, "🏆 " + l.name])];
    if (!scopes.some(s => s[0] === S.rk)) S.rk = "amigos";
    const [sc, lid] = S.rk.split(":");
    const { data, error } = await sb.rpc("sp_rank", { p_scope: sc, p_league: lid || null, p_year: null });
    const rows = error ? [] : (data || []);
    if (typeof loadProfiles === "function") await loadProfiles(rows.map(r => r.user_id));
    const lg = lid && S.leagues.find(l => l.id === lid);
    const link = lg ? `${location.origin}${location.pathname}#esportes/liga/${lg.code}` : "";
    const table = rows.length ? `<div class="sp-tw"><table class="sp-tb sp-rk"><thead><tr><th>#</th><th class="l">Jogador</th><th>Pontos</th><th>Exatos</th><th class="hm">Palpites</th></tr></thead><tbody>${rows.map((r, i) => { const p = r.user_id === user.id ? { nickname: nick(), avatar: profile && profile.avatar } : (pOf(r.user_id) || {});
      return `<tr class="${r.user_id === user.id ? "me" : ""}"><td><b>${i < 3 && r.pts > 0 ? ["🥇", "🥈", "🥉"][i] : i + 1}</b></td><td class="l"><span class="sp-tm"><span class="av xs">${avatar(p.avatar)}</span>${esc(p.nickname || p.username || "jogador")}${r.user_id === user.id ? " (você)" : ""}</span></td><td><b>${r.pts}</b></td><td>${r.exatos}</td><td class="hm">${r.palpites}</td></tr>` }).join("")}</tbody></table></div>`
      : `<div class="sp-empty">${now() < START ? "O ranking começa em 2027, junto com os palpites. 🏁" : "Ninguém pontuou ainda. Faça seus palpites! 🎯"}</div>`;
    return `${join}<div class="sp-chips">${scopes.map(([k, n]) => `<button class="${S.rk === k ? "on" : ""}" data-sp-rk="${esc(k)}">${esc(n)}</button>`).join("")}</div>
      ${lg ? `<div class="sp-lgbar"><span>Código <b>${esc(lg.code)}</b> · ${lg.members} ${lg.members === 1 ? "participante" : "participantes"}</span><button class="btn sm" data-sp="share" data-link="${esc(link)}" data-name="${esc(lg.name)}">📤 Convidar</button><button class="btn ghost sm" data-sp="copy" data-link="${esc(link)}">📋 Copiar link</button><button class="btn ghost sm" data-sp="leave" data-id="${lg.id}">Sair</button></div>` : ""}
      ${table}
      <div class="sp-card"><h3>➕ Criar um bolão</h3><p class="muted">Dispute com a família, a turma da escola ou os amigos do grupo. Quem tiver o link entra.</p><div class="sp-new"><input id="sp-lgname" maxlength="40" placeholder="Nome do bolão (ex.: Bolão da Família)"><button class="btn" data-sp="create">Criar</button></div>
        <div class="sp-new"><input id="sp-lgcode" maxlength="6" placeholder="Tem um código? Ex.: A1B2C3" autocapitalize="characters"><button class="btn ghost" data-sp="code">Entrar</button></div></div>`;
  }

  /* ---------------- ações ---------------- */
  const pend = {};
  async function savePick(eid, pick, el) {
    clearTimeout(pend[eid]); pend[eid] = setTimeout(async () => {
      const { data, error } = await sb.rpc("sp_pick", { p_event: eid, p_pick: pick });
      if (error) return err(error);
      if (data) S.picks[eid] = { ...(S.picks[eid] || {}), event_id: eid, pick: data, points: null };
      const ed = el && el.closest(".sp-ev,.sp-race") && el.closest(".sp-ev,.sp-race").querySelector(".sp-ed,small"); if (ed && !/salvo/.test(ed.textContent)) ed.textContent += " · ✅ salvo";
      toast("✅ Palpite salvo");
    }, 500);
  }
  document.addEventListener("input", e => {
    const t = e.target; if (!root || !root.contains(t)) return;
    if (t.dataset.spP) {
      t.value = t.value.replace(/\D/g, "").slice(0, 2); const eid = t.dataset.spP.slice(0, t.dataset.spP.lastIndexOf(":")), box = t.closest(".sp-in"), [h, a] = [...box.querySelectorAll("input")].map(i => i.value);
      if (h !== "" && a !== "") savePick(eid, { h: +h, a: +a }, t);
      else if (t.value !== "") { const o = [...box.querySelectorAll("input")].find(i => i !== t && i.value === ""); if (o && t.value.length) o.focus() }
    } else if (t.dataset.spS) {
      t.value = t.value.replace(/\D/g, "").slice(0, 2); const eid = t.dataset.spS.slice(0, t.dataset.spS.lastIndexOf(":")), c = comp(S.comp), d = S.cache["st:" + c.id], key = simKey(c.id, d.season), sim = lsGet(key) || {};
      const box = t.closest(".sp-in"), [h, a] = [...box.querySelectorAll("input")].map(x => x.value);
      if (h !== "" && a !== "") sim[eid] = [+h, +a]; else delete sim[eid]; lsSet(key, sim);
      clearTimeout(pend.sim); pend.sim = setTimeout(() => { const f = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.spS; render().then(() => { if (f) { const x = root.querySelector(`[data-sp-s="${f}"]`); if (x) x.focus() } }) }, 900);
    }
  });
  document.addEventListener("change", e => {
    const t = e.target; if (!root || !root.contains(t)) return;
    if (t.dataset.spPf) { const eid = t.dataset.spPf.slice(0, t.dataset.spPf.lastIndexOf(":")), box = t.closest(".sp-f1s"), v = [...box.querySelectorAll("select")].map(s => s.value); if (v.every(Boolean)) { if (new Set(v).size < 3) return toast("Escolha 3 pilotos diferentes"); savePick(eid, { p1: v[0], p2: v[1], p3: v[2] }, t) } }
    else if (t.dataset.spF1) { const eid = t.dataset.spF1.slice(0, t.dataset.spF1.lastIndexOf(":")), i = t.dataset.spF1.slice(t.dataset.spF1.lastIndexOf(":") + 1), d = S.cache["st:f1"], key = "sp-simf1:" + d.season, sim = lsGet(key) || {}; const a = (sim[eid] || []).slice(0, 3); a[+i] = t.value; sim[eid] = a; lsSet(key, sim); render() }
  });
  document.addEventListener("click", async e => {
    if (!root || !document.body.contains(root)) return; let b;
    if ((b = e.target.closest("[data-sp-tab]"))) { S.tab = b.dataset.spTab; S.join = null; const h = S.tab === "camp" ? "esportes" : "esportes/" + S.tab; if (location.hash.slice(1) === h) render(); else location.hash = h; return }
    if (!root.contains(e.target)) return;
    if ((b = e.target.closest("[data-sp-comp]"))) { S.comp = b.dataset.spComp; lsSet("sp-comp", S.comp); S.simRd = null; return render() }
    if ((b = e.target.closest("[data-sp-view]"))) { S.view = b.dataset.spView; return render() }
    if ((b = e.target.closest("[data-sp-f1v]"))) { S.f1v = b.dataset.spF1v; return render() }
    if ((b = e.target.closest("[data-sp-simrd]"))) { const v = b.dataset.spSimrd; S.simRd = /^\d+$/.test(v) ? +v : v; return render() }
    if ((b = e.target.closest("[data-sp-rk]"))) { S.rk = b.dataset.spRk; return render() }
    if ((b = e.target.closest("[data-sp-sim]"))) {
      const a = b.dataset.spSim, c = comp(S.comp);
      if (a === "auto") simAuto(c); else if (a === "clear") { const d = S.cache["st:" + c.id]; if (d) lsSet(simKey(c.id, d.season), {}) }
      else if (a === "f1auto") simF1Auto(); else if (a === "f1clear") { const d = S.cache["st:f1"]; if (d) lsSet("sp-simf1:" + d.season, {}) }
      return render();
    }
    if ((b = e.target.closest("[data-sp]"))) {
      const a = b.dataset.sp;
      if (a === "tsave") {
        const card = b.closest("[data-sp-season]"), [cid, season] = card.dataset.spSeason.split(":"), g = k => card.querySelector(`[data-sp-tp="${k}"]`);
        const ch = g("champ"), tm = g("team"); if (!ch || !ch.value) return toast("Escolha o campeão"); if (tm && !tm.value) return toast("Escolha a equipe campeã");
        const pick = { champ: ch.value, champ_n: ch.selectedOptions[0].dataset.n }; if (tm) Object.assign(pick, { team: tm.value, team_n: tm.selectedOptions[0].dataset.n });
        const { data, error } = await sb.rpc("sp_season_pick", { p_comp: cid, p_season: +season, p_pick: pick }); if (error) return err(error);
        S.spicks[cid + ":" + season] = { comp: cid, season: +season, pick: data }; toast("🏆 Palpite da temporada salvo!"); return render();
      }
      if (a === "settle") {
        const card = b.closest("[data-sp-season]"), [cid, season] = card.dataset.spSeason.split(":"), ch = card.querySelector('[data-sp-tp="wchamp"]'), tm = card.querySelector('[data-sp-tp="wteam"]');
        if (!ch || !ch.value) return toast("Escolha o campeão");
        const w = { champ: ch.value, champ_n: ch.selectedOptions[0].dataset.n }; if (tm && tm.value) Object.assign(w, { team: tm.value, team_n: tm.selectedOptions[0].dataset.n });
        const { data, error } = await sb.rpc("sp_season_settle", { p_comp: cid, p_season: +season, p_winner: w }); if (error) return err(error);
        toast(`Temporada encerrada · ${data} palpites conferidos`); S.loaded = false; return render();
      }
      if (a === "create") { const n = ($("#sp-lgname") || {}).value || ""; const { data, error } = await sb.rpc("sp_league_create", { p_name: n.trim() }); if (error) return err(error); S.leagues = null; S.rk = "liga:" + data.id; toast("🏆 Bolão criado! Agora é só convidar."); return render() }
      if (a === "code") { const c = (($("#sp-lgcode") || {}).value || "").trim().toUpperCase(); if (c.length < 6) return toast("Digite o código de 6 letras"); location.hash = "esportes/liga/" + c; return }
      if (a === "join") { const { data, error } = await sb.rpc("sp_league_join", { p_code: b.dataset.code }); if (error) return err(error); S.leagues = null; S.join = null; S.rk = "liga:" + data.id; toast(`👥 Você entrou no bolão ${data.name}!`); location.hash = "esportes/bolao"; return }
      if (a === "leave") { if (!confirm("Sair deste bolão?")) return; const { error } = await sb.rpc("sp_league_leave", { p_id: b.dataset.id }); if (error) return err(error); S.leagues = null; S.rk = "amigos"; return render() }
      if (a === "copy") { navigator.clipboard && navigator.clipboard.writeText(b.dataset.link).then(() => toast("📋 Link copiado!"), () => toast(b.dataset.link)); return }
      if (a === "share") { const t = `Entra no meu bolão "${b.dataset.name}" no Jogos Enzola! ⚽🏎️ Palpites do Brasileirão, Champions e F1: ${b.dataset.link}`; if (navigator.share) navigator.share({ title: b.dataset.name, text: t }).catch(() => { }); else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); return }
      if (a === "skin") { const r = await walletCall("wallet_claim_skin", { p_id: "esportista" }); if (!r) return; try { lg = lg || lgLoad(); lg.skins = { ...(lg.skins || {}), esportista: true }; lsSet(lgKey(), lg) } catch (er) { } toast("🎉 Skin Enzola Esportista liberada! Equipe em Editar perfil › Pacotes."); return render() }
    }
  });

  /* ---------- Elenco do time (tocar no time da tabela) ---------- */
  const PG = [["gol", "🧤 Goleiros"], ["def", "🛡️ Defensores"], ["mei", "🎯 Meio-campistas"], ["ata", "⚡ Atacantes"], ["out", "Outros"]];
  const PAIS = { Brazil: "🇧🇷", Argentina: "🇦🇷", Uruguay: "🇺🇾", Colombia: "🇨🇴", Paraguay: "🇵🇾", Chile: "🇨🇱", Ecuador: "🇪🇨", Peru: "🇵🇪", Venezuela: "🇻🇪", England: "🏴", Spain: "🇪🇸", France: "🇫🇷", Germany: "🇩🇪", Italy: "🇮🇹", Portugal: "🇵🇹", Netherlands: "🇳🇱", Belgium: "🇧🇪", Croatia: "🇭🇷", Switzerland: "🇨🇭", Austria: "🇦🇹", Denmark: "🇩🇰", Norway: "🇳🇴", Sweden: "🇸🇪", Poland: "🇵🇱", Scotland: "🏴", Wales: "🏴", Ireland: "🇮🇪", "United States": "🇺🇸", Mexico: "🇲🇽", Canada: "🇨🇦", Japan: "🇯🇵", "Korea Republic": "🇰🇷", Morocco: "🇲🇦", Senegal: "🇸🇳", Nigeria: "🇳🇬", Ghana: "🇬🇭", "Côte d’Ivoire": "🇨🇮", "Ivory Coast": "🇨🇮", Cameroon: "🇨🇲", Egypt: "🇪🇬", Algeria: "🇩🇿", Turkey: "🇹🇷", Serbia: "🇷🇸", Ukraine: "🇺🇦", Georgia: "🇬🇪", Greece: "🇬🇷", "Czech Republic": "🇨🇿", Czechia: "🇨🇿", Slovakia: "🇸🇰", Slovenia: "🇸🇮", Hungary: "🇭🇺", Australia: "🇦🇺" };
  const idade = b => { if (!b) return ""; const d = new Date(b), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a > 0 && a < 60 ? a + " anos" : "" };
  async function teamRow(cid, id) { const d = await cacheGet("st:" + cid); for (const g of (d && d.groups) || []) for (const r of g.rows) if (String(r.id) === String(id)) return r; return null }
  async function openSquad(cid, id) {
    const r = await teamRow(cid, id) || { s: "Time" };
    const head = `<div class="sq-head">${logo(r.logo, r.s)}<div><h2>${esc(r.s || r.n)}</h2><p class="sub">${esc(r.n || "")}${r.rk ? ` · ${r.rk}º lugar · ${r.p ?? 0} pts` : ""}</p></div></div>`;
    modalShell(`${head}<div class="sq-load">${typeof hippoLoad === "function" ? hippoLoad("Buscando o elenco…") : "Buscando o elenco…"}</div>`);
    let data, error;
    try { ({ data, error } = await Promise.race([sb.functions.invoke("enzola-esportes", { body: { squad: String(id) } }), new Promise(res => setTimeout(() => res({ error: { message: "tempo" } }), 20000))])) } catch (e) { error = e }
    const box = document.querySelector(".sq-load"); if (!box) return;
    if (error || !data || data.error || !(data.players || []).length) {
      const busy = data && data.error && /ocupad/i.test(data.error) && !/403/.test(data.detail || "");
      box.outerHTML = `<div class="sq-empty">${busy ? "⏳ A fonte dos elencos está ocupada agora. Tente de novo em 1 minuto." : "📋 Elenco indisponível para este time na fonte gratuita."}</div>`;
      return;
    }
    const info = [data.founded && `Fundado em ${data.founded}`, data.venue && `🏟️ ${esc(data.venue)}`, data.coach && `Técnico: ${esc(data.coach.n)}`].filter(Boolean);
    box.outerHTML = `${info.length ? `<p class="sq-info">${info.join(" · ")}</p>` : ""}
      ${PG.map(([k, n]) => { const L = data.players.filter(p => p.pos === k); return L.length ? `<h4 class="sp-h">${n} · ${L.length}</h4><div class="sq-list">${L.map(p => `<div class="sq-p">${p.num != null ? `<b class="sq-n">${p.num}</b>` : ""}<span class="sq-nm">${esc(p.n)}</span><small>${PAIS[p.nat] || ""} ${esc(p.nat || "")}${idade(p.born) ? " · " + idade(p.born) : ""}</small></div>`).join("")}</div>` : "" }).join("")}
      <button class="btn sm" data-tm-go="${esc(cid)}|${esc(String(id))}">⚽ Escalar este time</button>
      <p class="muted sq-src">Elenco de football-data.org · atualizado ${new Date(data.at || Date.now()).toLocaleDateString("pt-BR")}. A fonte atualiza o elenco de tempos em tempos, então contratações muito recentes podem demorar a aparecer.</p>`;
  }
  async function openF1Team(id) {
    const d = await cacheGet("st:f1"); const t = (d && d.teams || []).find(x => x.id === id) || { name: id };
    const dr = (d && d.drivers || []).filter(x => x.team_id === id);
    modalShell(`<div class="sq-head">${f1i(id)}<div><h2>${esc(t.name)}</h2><p class="sub">${t.pos ? `${t.pos}º no campeonato de equipes · ${t.pts} pts` : ""}</p></div></div>
      <h4 class="sp-h">🏎️ Pilotos da temporada ${d ? d.season : ""}</h4><div class="sq-list">${dr.map(p => `<div class="sq-p"><b class="sq-n">${esc(p.code || "")}</b><span class="sq-nm">${esc(p.name)}</span><small>${esc(p.nat || "")} · ${p.pos}º · ${p.pts} pts${p.wins ? ` · ${p.wins} vitória${p.wins > 1 ? "s" : ""}` : ""}</small></div>`).join("") || `<div class="sq-empty">Sem pilotos nesta temporada.</div>`}</div>`);
  }
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-tm-go]");
    if (g) { const [c, t] = g.dataset.tmGo.split("|"); closeModal(); S.tab = "time"; S.comp = c; TM.mode = "time"; TM.team = t; return render() }
    if (!root || !root.contains(e.target)) return; let b;
    if ((b = e.target.closest("[data-sp-team]"))) return openSquad(b.dataset.spCid, b.dataset.spTeam);
    if ((b = e.target.closest("[data-sp-f1team]"))) return openF1Team(b.dataset.spF1team);
  });

  /* ---------- Monte seu time (seleção da liga) e Escale um time (só jogadores daquele time) ---------- */
  // posições: x/y em % do campo (y=0 é o gol adversário). g = grupos de jogador recomendados
  const FORM = {
    "4-3-3": [["GOL", 50, 90, "gol"], ["LD", 86, 68, "def"], ["ZAG", 62, 75, "def"], ["ZAG", 38, 75, "def"], ["LE", 14, 68, "def"], ["MEI", 72, 48, "mei"], ["VOL", 50, 56, "mei"], ["MEI", 28, 48, "mei"], ["PD", 82, 22, "ata"], ["ATA", 50, 15, "ata"], ["PE", 18, 22, "ata"]],
    "4-4-2": [["GOL", 50, 90, "gol"], ["LD", 86, 68, "def"], ["ZAG", 62, 75, "def"], ["ZAG", 38, 75, "def"], ["LE", 14, 68, "def"], ["MD", 85, 44, "mei"], ["VOL", 60, 52, "mei"], ["VOL", 40, 52, "mei"], ["ME", 15, 44, "mei"], ["ATA", 62, 18, "ata"], ["ATA", 38, 18, "ata"]],
    "4-2-3-1": [["GOL", 50, 90, "gol"], ["LD", 86, 68, "def"], ["ZAG", 62, 75, "def"], ["ZAG", 38, 75, "def"], ["LE", 14, 68, "def"], ["VOL", 62, 57, "mei"], ["VOL", 38, 57, "mei"], ["MD", 82, 36, "ata"], ["MEI", 50, 38, "mei"], ["ME", 18, 36, "ata"], ["ATA", 50, 15, "ata"]],
    "3-5-2": [["GOL", 50, 90, "gol"], ["ZAG", 74, 74, "def"], ["ZAG", 50, 77, "def"], ["ZAG", 26, 74, "def"], ["ALA", 89, 47, "def"], ["VOL", 62, 57, "mei"], ["VOL", 38, 57, "mei"], ["ALA", 11, 47, "def"], ["MEI", 50, 37, "mei"], ["ATA", 62, 17, "ata"], ["ATA", 38, 17, "ata"]],
    "5-3-2": [["GOL", 50, 90, "gol"], ["LD", 89, 62, "def"], ["ZAG", 70, 75, "def"], ["ZAG", 50, 78, "def"], ["ZAG", 30, 75, "def"], ["LE", 11, 62, "def"], ["MEI", 72, 46, "mei"], ["VOL", 50, 53, "mei"], ["MEI", 28, 46, "mei"], ["ATA", 62, 18, "ata"], ["ATA", 38, 18, "ata"]],
  };
  const TM = { mode: "liga", team: null, slot: null, q: "", all: false };
  let TMD = null, tmT = null;
  async function tmData() {
    if (TMD) return TMD;
    TMD = lsGet("sp-time:" + user.id) || {};
    try { const { data } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "sp-time").maybeSingle(); if (data && data.data && (data.data.ts || 0) > (TMD.ts || 0)) TMD = data.data } catch (e) { }
    return TMD;
  }
  function tmSave() {
    TMD.ts = Date.now(); lsSet("sp-time:" + user.id, TMD); clearTimeout(tmT);
    tmT = setTimeout(() => sb.from("game_saves").upsert({ user_id: user.id, game: "sp-time", data: TMD, updated_at: new Date().toISOString() }).then(() => { }, () => { }), 1200);
  }
  const tmKey = () => TM.mode === "liga" ? "L:" + S.comp : "T:" + TM.team;
  const tmCur = () => { const k = tmKey(); TMD[k] = TMD[k] || { f: "4-3-3", p: [] }; return TMD[k] };
  const pKey = (t, p) => t.id + "|" + p.n;
  function tmFind(sq, key) { if (!key) return null; const [tid, ...n] = key.split("|"), nm = n.join("|"); const t = sq.teams.find(x => x.id === tid); const p = t && t.players.find(x => x.n === nm); return p ? { t, p } : { t: t || { s: "?" }, p: { n: nm, pos: "out" } } }
  const sobrenome = n => { const w = String(n).split(" "); return w.length > 1 && w[w.length - 1].length > 2 ? w[w.length - 1] : n };
  async function timeHTML() {
    const fut = S.comps.filter(x => x.sport !== "f1"); if (!fut.some(x => x.id === S.comp)) S.comp = fut[0] && fut[0].id;
    const c = comp(S.comp);
    const chips = `<div class="sp-chips">${fut.map(x => `<button class="${x.id === S.comp ? "on" : ""}" data-sp-comp="${x.id}">${cLogo(x)} ${esc(x.name)}</button>`).join("")}</div>`;
    const modes = `<div class="sp-mini">${[["liga", "⭐ Seleção da liga"], ["time", "🛡️ Escale um time"]].map(([k, n]) => `<button class="${TM.mode === k ? "on" : ""}" data-tm-mode="${k}">${n}</button>`).join("")}</div>`;
    const [sq, d] = await Promise.all([cacheGet("sqc:" + c.id), tmData()]);
    if (!sq || !(sq.teams || []).length) return `${chips}${modes}<div class="sq-empty">📋 Os elencos desta liga ainda estão sendo baixados. Volte daqui a pouco!</div>`;
    if (TM.mode === "time" && !sq.teams.some(t => t.id === TM.team)) TM.team = sq.teams.slice().sort((a, b) => a.s.localeCompare(b.s))[0].id;
    const teamSel = TM.mode === "time" ? `<label class="tm-sel">Time <select data-tm-team>${sq.teams.slice().sort((a, b) => a.s.localeCompare(b.s)).map(t => `<option value="${t.id}"${t.id === TM.team ? " selected" : ""}>${esc(t.s)}</option>`).join("")}</select></label>` : "";
    const cur = tmCur(), F = FORM[cur.f] || FORM["4-3-3"];
    const filled = F.filter((_, i) => cur.p[i]).length;
    const team = TM.mode === "time" ? sq.teams.find(t => t.id === TM.team) : null;
    const pitch = F.map(([lab, x, y], i) => {
      const f = tmFind(sq, cur.p[i]);
      return `<button class="tm-slot${f ? " on" : ""}${TM.slot === i ? " sel" : ""}" style="left:${x}%;top:${y}%" data-tm-slot="${i}">${f ? `${TM.mode === "liga" ? logo(f.t.crest, f.t.s) : `<b class="tm-num">${f.p.num ?? lab}</b>`}<span>${esc(sobrenome(f.p.n))}</span>` : `<i>+</i><span>${lab}</span>`}</button>`;
    }).join("");
    return `${chips}${modes}<div class="tm-bar">${teamSel}<label class="tm-sel">Esquema <select data-tm-form>${Object.keys(FORM).map(k => `<option${k === cur.f ? " selected" : ""}>${k}</option>`).join("")}</select></label>
      <span class="muted">${filled}/11 escalados</span><div class="tm-acts"><button class="btn ghost sm" data-tm-a="auto">🎲 Completar</button><button class="btn ghost sm" data-tm-a="clear">🧹 Limpar</button><button class="btn ghost sm" data-tm-a="img">🖼️ Salvar imagem</button></div></div>
      <div class="tm-wrap"><div class="tm-pitch" id="tm-pitch"><div class="tm-lines"></div><div class="tm-title">${TM.mode === "liga" ? `${cLogo(c)} Seleção de ${esc(user && profile ? nick(profile) : "")}` : `${team ? logo(team.crest, team.s) : ""} ${esc(team ? team.s : "")}`} · ${cur.f}</div>${pitch}</div></div>
      <p class="muted tm-hint">Toque numa posição para escolher o jogador. ${TM.mode === "liga" ? "Vale qualquer jogador da liga." : "Só jogadores deste time."} Fica salvo na sua conta.</p>`;
  }
  function tmPicker(i) {
    cacheGet("sqc:" + S.comp).then(sq => {
      const cur = tmCur(), F = FORM[cur.f] || FORM["4-3-3"], [lab, , , grp] = F[i];
      const used = new Set(cur.p.filter(Boolean));
      const pool = (TM.mode === "time" ? sq.teams.filter(t => t.id === TM.team) : sq.teams).flatMap(t => t.players.map(p => ({ t, p })));
      const draw = () => {
        const q = TM.q.trim().toLowerCase();
        let L = pool.filter(({ p }) => (TM.all || q || p.pos === grp || (grp === "ata" && p.pos === "mei" && /M[DE]|PD|PE/.test(lab))) && (!q || p.n.toLowerCase().includes(q) || (TM.mode === "liga" && false)));
        if (q) L = pool.filter(({ t, p }) => p.n.toLowerCase().includes(q) || t.s.toLowerCase().includes(q));
        L = L.slice(0, 200);
        $("#tm-list").innerHTML = L.map(({ t, p }) => { const k = pKey(t, p), u = used.has(k) && cur.p[i] !== k; return `<button class="tm-pk${u ? " used" : ""}" data-tm-pick="${esc(k)}"${u ? " disabled" : ""}>${TM.mode === "liga" ? logo(t.crest, t.s) : `<b class="sq-n">${p.num ?? ""}</b>`}<span><b>${esc(p.n)}</b><small>${esc(t.s)} · ${{ gol: "Goleiro", def: "Defensor", mei: "Meio-campo", ata: "Atacante" }[p.pos] || "—"}${p.nat ? " · " + esc(p.nat) : ""}</small></span></button>` }).join("") || `<p class="muted" style="padding:12px">Nenhum jogador encontrado.</p>`;
      };
      modalShell(`<h2>Escolher ${lab}</h2><div class="tm-pkbar"><input id="tm-q" placeholder="Buscar jogador${TM.mode === "liga" ? " ou time" : ""}…" value="${esc(TM.q)}"><label><input type="checkbox" id="tm-all"${TM.all ? " checked" : ""}> Todas as posições</label></div>
        ${cur.p[i] ? `<button class="btn ghost sm" data-tm-pick="">✖ Tirar da posição</button>` : ""}<div id="tm-list" class="tm-list"></div>`);
      TM.slot = i; draw();
      $("#tm-q").addEventListener("input", e => { TM.q = e.target.value; draw() });
      $("#tm-all").addEventListener("change", e => { TM.all = e.target.checked; draw() });
    });
  }
  async function tmAction(a) {
    const cur = tmCur(), sq = await cacheGet("sqc:" + S.comp), F = FORM[cur.f];
    if (a === "clear") { cur.p = []; tmSave(); return render() }
    if (a === "auto") {
      const used = new Set(cur.p.filter(Boolean)), pool = (TM.mode === "time" ? sq.teams.filter(t => t.id === TM.team) : sq.teams).flatMap(t => t.players.map(p => ({ t, p })));
      F.forEach(([, , , g], i) => { if (cur.p[i]) return; const opts = pool.filter(({ t, p }) => p.pos === g && !used.has(pKey(t, p))); const o = opts[Math.floor(Math.random() * opts.length)]; if (o) { cur.p[i] = pKey(o.t, o.p); used.add(cur.p[i]) } });
      tmSave(); return render();
    }
    if (a === "img") {
      const W = 720, H = 960, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
      for (let k = 0; k < 10; k++) { x.fillStyle = k % 2 ? "#15803d" : "#166534"; x.fillRect(0, k * H / 10, W, H / 10) }
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 3; x.strokeRect(24, 24, W - 48, H - 48); x.beginPath(); x.moveTo(24, H / 2); x.lineTo(W - 24, H / 2); x.stroke(); x.beginPath(); x.arc(W / 2, H / 2, 80, 0, 7); x.stroke();
      x.strokeRect(W / 2 - 150, H - 24 - 130, 300, 130); x.strokeRect(W / 2 - 150, 24, 300, 130);
      x.fillStyle = "#fff"; x.font = "900 30px system-ui,sans-serif"; x.textAlign = "center"; x.fillText(($(".tm-title") || {}).textContent || "Meu time", W / 2, 70);
      F.forEach(([lab, px, py], i) => { const f = tmFind(sq, cur.p[i]), cx = px / 100 * W, cy = py / 100 * H + 20; x.fillStyle = f ? "#fff" : "rgba(255,255,255,.35)"; x.beginPath(); x.arc(cx, cy, 26, 0, 7); x.fill(); x.fillStyle = "#14532d"; x.font = "900 15px system-ui,sans-serif"; x.fillText(f && f.p.num != null && TM.mode === "time" ? f.p.num : lab, cx, cy + 5); x.fillStyle = "#fff"; x.font = "800 17px system-ui,sans-serif"; x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 4; x.fillText(f ? sobrenome(f.p.n) : "—", cx, cy + 50); x.shadowBlur = 0 });
      x.font = "700 14px system-ui,sans-serif"; x.fillStyle = "rgba(255,255,255,.8)"; x.fillText("jogos-enzola.vercel.app", W / 2, H - 36);
      const l = document.createElement("a"); l.download = "meu-time.png"; l.href = cv.toDataURL("image/png"); l.click();
    }
  }
  document.addEventListener("click", e => {
    let b;
    if ((b = e.target.closest("[data-tm-pick]"))) { const cur = tmCur(); cur.p[TM.slot] = b.dataset.tmPick || null; TM.q = ""; TM.slot = null; tmSave(); closeModal(); return render() }
    if (!root || !root.contains(e.target) || S.tab !== "time") return;
    if ((b = e.target.closest("[data-tm-mode]"))) { TM.mode = b.dataset.tmMode; return render() }
    if ((b = e.target.closest("[data-tm-slot]"))) return tmPicker(+b.dataset.tmSlot);
    if ((b = e.target.closest("[data-tm-a]"))) return tmAction(b.dataset.tmA);
  });
  document.addEventListener("change", e => {
    if (!root || !root.contains(e.target) || S.tab !== "time") return;
    if (e.target.matches("[data-tm-team]")) { TM.team = e.target.value; return render() }
    if (e.target.matches("[data-tm-form]")) { const cur = tmCur(); cur.f = e.target.value; cur.p = []; tmSave(); return render() }
  });

  /* ---------- Tier List dos times (uma por liga; salva no aparelho e na conta: game_saves "sp-tier") ---------- */
  const TRS = [["S", "#F28B82"], ["A", "#F6B26B"], ["B", "#F5DC78"], ["C", "#A8D5A2"], ["D", "#9CC0F5"]];
  let TL = null, tlT = null, tlSel = null, tlDrag = null;
  async function tlData() {
    if (TL) return TL;
    TL = lsGet("sp-tier:" + user.id) || {};
    try { const { data } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "sp-tier").maybeSingle(); if (data && data.data && (data.data.ts || 0) > (TL.ts || 0)) TL = data.data } catch (e) { }
    return TL;
  }
  function tlSave() {
    TL.ts = Date.now(); lsSet("sp-tier:" + user.id, TL); clearTimeout(tlT);
    tlT = setTimeout(() => sb.from("game_saves").upsert({ user_id: user.id, game: "sp-tier", data: TL, updated_at: new Date().toISOString() }).then(() => { }, () => { }), 1200);
  }
  async function tierTeams(c) {
    if (c.sport === "f1") { const d = await cacheGet("st:f1"); return d && d.teams ? d.teams.map(t => ({ k: t.id, n: t.name, f1: t.id })) : [] }
    const d = await cacheGet("st:" + c.id); if (!d || !d.groups) return [];
    const seen = new Set(), out = [];
    for (const g of d.groups) for (const r of g.rows) { const k = String(r.id || r.n); if (!seen.has(k)) { seen.add(k); out.push({ k, n: r.s || r.n, logo: r.logo }) } }
    return out;
  }
  const tTile = t => `<button class="spt-t${tlSel === t.k ? " on" : ""}" draggable="true" data-spt="${esc(t.k)}" title="${esc(t.n)}">${t.f1 ? f1i(t.f1) : logo(t.logo, t.n)}<span>${esc(t.n)}</span></button>`;
  async function tierHTML() {
    const c = comp(S.comp);
    const chips = `<div class="sp-chips">${S.comps.map(x => `<button class="${x.id === S.comp ? "on" : ""}" data-sp-comp="${x.id}">${cLogo(x)} ${esc(x.name)}</button>`).join("")}</div>`;
    const [teams, d] = await Promise.all([tierTeams(c), tlData()]);
    if (!teams.length) return chips + noData(c);
    const m = d[c.id] || {}, by = k => teams.filter(t => m[t.k] === k), pool = teams.filter(t => !TRS.some(([k]) => m[t.k] === k));
    return `${chips}<div class="spt-tools"><p class="muted">${c.sport === "f1" ? "Arraste as equipes" : "Arraste os times"} para as linhas. No celular, toque ${c.sport === "f1" ? "na equipe" : "no time"} e depois na linha.</p>
      <div><button class="btn ghost sm" data-spt-a="tab">📊 Montar pela tabela</button><button class="btn ghost sm" data-spt-a="clear">🧹 Zerar</button><button class="btn ghost sm" data-spt-a="img">🖼️ Salvar imagem</button></div></div>
      <div class="spt" id="spt-board"><div class="spt-title">${cLogo(c)} ${esc(c.name)}</div>${TRS.map(([k, col]) => `<div class="tier"><div class="lab" style="background:${col}"><span>${k}</span></div><div class="zone spt-z" data-spt-row="${k}">${by(k).map(tTile).join("") || `<span class="zhint">Solte aqui</span>`}</div></div>`).join("")}</div>
      <h4 class="sp-h">${c.sport === "f1" ? "Equipes" : "Times"} para classificar · ${pool.length}</h4><div class="panel zone spt-z spt-pool" data-spt-row="">${pool.map(tTile).join("") || `<span class="muted" style="padding:8px">Tudo classificado! 🎉</span>`}</div>`;
  }
  function tlPlace(k, row) { const c = S.comp; TL[c] = TL[c] || {}; if (row) TL[c][k] = row; else delete TL[c][k]; tlSel = null; tlSave(); render() }
  async function tlAction(a) {
    const c = comp(S.comp), teams = await tierTeams(c);
    if (a === "clear") { if (!confirm("Zerar a tier list desta liga?")) return; TL[c.id] = {}; tlSave(); return render() }
    if (a === "tab") { const n = teams.length, m = {}; teams.forEach((t, i) => m[t.k] = TRS[Math.min(4, Math.floor(i * 5 / n))][0]); TL[c.id] = m; tlSave(); toast("Montei pela posição na tabela. Agora é só ajustar!"); return render() }
    if (a === "img") {
      const el = $("#spt-board"); if (!el) return;
      const m = TL[c.id] || {}, W = 900, RH = 96, H = 70 + TRS.length * (RH + 8) + 20, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const x = cv.getContext("2d"); x.fillStyle = "#0f1530"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff"; x.font = "800 30px system-ui,sans-serif"; x.fillText(c.name + " · Tier List", 20, 46);
      const imgs = {}; await Promise.all(teams.map(t => new Promise(r => { const src = t.f1 ? (F1L.includes(t.f1) ? `esportes/f1/${t.f1}.webp` : null) : t.logo; if (!src) return r(); const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { imgs[t.k] = im; r() }; im.onerror = r; im.src = src; setTimeout(r, 4000) })));
      TRS.forEach(([k, col], i) => {
        const y = 66 + i * (RH + 8); x.fillStyle = col; x.fillRect(20, y, 80, RH); x.fillStyle = "#121a33"; x.font = "800 40px system-ui,sans-serif"; x.textAlign = "center"; x.fillText(k, 60, y + RH / 2 + 14); x.textAlign = "left";
        x.fillStyle = "#1a2142"; x.fillRect(104, y, W - 124, RH);
        teams.filter(t => m[t.k] === k).forEach((t, j) => { const px = 112 + j * 62; if (px > W - 70) return; const im = imgs[t.k]; if (im) x.drawImage(im, px, y + 8, 54, 54); else { x.fillStyle = "#334"; x.fillRect(px, y + 8, 54, 54) } x.fillStyle = "#cbd5e1"; x.font = "600 10px system-ui,sans-serif"; x.fillText(t.n.slice(0, 10), px, y + 80) });
      });
      try { const a = document.createElement("a"); a.download = `tier-${c.id}.png`; a.href = cv.toDataURL("image/png"); a.click() } catch (e) { toast("Não consegui gerar a imagem (algum escudo bloqueou). Tente um print!") }
    }
  }
  document.addEventListener("click", e => {
    if (!root || !root.contains(e.target) || S.tab !== "tier") return; let b;
    if ((b = e.target.closest("[data-spt-a]"))) return tlAction(b.dataset.sptA);
    if ((b = e.target.closest("[data-spt]"))) { tlSel = tlSel === b.dataset.spt ? null : b.dataset.spt; for (const t of root.querySelectorAll("[data-spt]")) t.classList.toggle("on", t.dataset.spt === tlSel); return }
    if ((b = e.target.closest("[data-spt-row]")) && tlSel) tlPlace(tlSel, b.dataset.sptRow);
  });
  document.addEventListener("dragstart", e => { const b = e.target.closest && e.target.closest("[data-spt]"); if (b) { tlDrag = b.dataset.spt; e.dataTransfer.setData("text/plain", tlDrag) } });
  document.addEventListener("dragover", e => { const z = e.target.closest && e.target.closest("[data-spt-row]"); if (z && tlDrag) e.preventDefault() });
  document.addEventListener("drop", e => { const z = e.target.closest && e.target.closest("[data-spt-row]"); if (!z || !tlDrag) return; e.preventDefault(); const k = tlDrag; tlDrag = null; tlPlace(k, z.dataset.sptRow) });

  window.spRender = function (arg) {
    arg = arg || ""; const [a, b] = arg.split("/");
    S.join = null;
    if (a === "liga" && b) { S.tab = "bolao"; S.join = b.toUpperCase() }
    else if (a === "palpites" || a === "bolao" || a === "tier" || a === "time") S.tab = a;
    else S.tab = "camp";
    render();
  };
})();
