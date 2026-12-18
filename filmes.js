/* Jogos Enzola — aba Filmes e séries (dentro de Diversão, ao lado de Jogos e Esportes).
   Subabas: Catálogo (busca no TMDB + sua lista com nota e avaliação), Biblioteca (pôsteres), Tier List e Próximos (quero ver).
   Dados dos filmes/séries: TMDB (themoviedb.org), chave em CFG.TMDB_KEY. Sua lista fica na tabela `filmes` (RLS: dono edita, amigos veem).
   Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB. */
(function () {
  const TM = "https://api.themoviedb.org/3", IMG = (p, w = "w342") => p ? `https://image.tmdb.org/t/p/${w}${p}` : "";
  const F = { tab: "catalogo", list: [], loaded: false, uid: null, q: "", res: null, fil: "todos", sort: "recentes", kind: "todos", sel: null, trend: null, soon: null };
  const ST = { visto: ["✅", "Visto"], assistindo: ["▶️", "Assistindo"], quero: ["📌", "Quero ver"], largado: ["⏸️", "Larguei"] };
  const ASP = [["historia", "História"], ["atuacao", "Atuação"], ["visual", "Visual"], ["trilha", "Trilha sonora"]];
  const TIERS = [["S", "#F28B82"], ["A", "#F6B26B"], ["B", "#F5DC78"], ["C", "#A8D5A2"], ["D", "#9CC0F5"]];
  let root = null, qT = null;
  window.fmList = () => F.list;

  /* ---------- TMDB ---------- */
  const tmCache = {};
  async function tm(path, params = {}) {
    const k = path + JSON.stringify(params); if (tmCache[k]) return tmCache[k];
    const u = new URL(TM + path); u.searchParams.set("api_key", (window.APP_CONFIG && APP_CONFIG.TMDB_KEY) || ""); u.searchParams.set("language", "pt-BR");
    for (const [a, b] of Object.entries(params)) u.searchParams.set(a, b);
    const r = await fetch(u); if (!r.ok) throw new Error("TMDB " + r.status);
    return tmCache[k] = await r.json();
  }
  const year = d => d ? +String(d).slice(0, 4) || null : null;
  const norm = x => ({ id: x.id, kind: x.media_type === "tv" || (!x.media_type && x.name && !x.title) ? "tv" : "movie", title: x.title || x.name || "?", poster: x.poster_path || null, year: year(x.release_date || x.first_air_date), date: x.release_date || x.first_air_date || null, vote: x.vote_average || 0 });

  /* ---------- dados ---------- */
  async function load() {
    if (!user) return;
    if (F.uid !== user.id) { F.loaded = false; F.list = []; F.uid = user.id }
    if (F.loaded) return;
    const { data, error } = await sb.from("filmes").select("*").eq("user_id", user.id).order("updated_at", { ascending: false });
    if (error) throw error;
    F.list = data || []; F.loaded = true;
  }
  const mine = (kind, id) => F.list.find(x => x.kind === kind && x.tmdb_id === +id);
  async function upsert(row) {
    const ex = mine(row.kind, row.tmdb_id);
    const body = { ...row, user_id: user.id, updated_at: new Date().toISOString() };
    const q = ex ? sb.from("filmes").update(body).eq("id", ex.id).select().single() : sb.from("filmes").insert(body).select().single();
    const { data, error } = await q; if (error) { toast("Não consegui salvar. Tente de novo."); throw error }
    F.list = [data, ...F.list.filter(x => x.id !== data.id)];
    return data;
  }
  async function remove(id) {
    const { error } = await sb.from("filmes").delete().eq("id", id); if (error) return toast("Não consegui remover.");
    F.list = F.list.filter(x => x.id !== id);
  }

  /* ---------- pedacinhos ---------- */
  const stars = (n, cls = "") => { if (!n) return ""; let s = ""; for (let i = 1; i <= 5; i++) s += n >= i ? "★" : n >= i - .5 ? "⯪" : "☆"; return `<span class="fm-stars ${cls}" title="${String(n).replace(".", ",")} de 5">${s}</span>` };
  const kindTag = k => `<span class="fm-kt ${k}">${k === "tv" ? "Série" : "Filme"}</span>`;
  const poster = (p, t, cls = "") => p ? `<img class="fm-po ${cls}" src="${IMG(p)}" alt="" loading="lazy" decoding="async">` : `<span class="fm-po fm-po0 ${cls}">🎬<small>${esc((t || "").slice(0, 28))}</small></span>`;
  const sub = () => `<nav class="fm-sub" role="tablist">${[["catalogo", "📋 Catálogo"], ["biblioteca", "🎞️ Biblioteca"], ["tier", "🏅 Tier List"], ["proximos", "📌 Próximos"]].map(([k, n]) => `<button role="tab" class="${F.tab === k ? "on" : ""}" aria-selected="${F.tab === k}" data-fm-tab="${k}">${n}</button>`).join("")}</nav>`;
  const credit = `<p class="muted fm-cred">Dados de filmes e séries: <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB</a>. Este site usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.</p>`;

  /* ---------- telas ---------- */
  function rowHTML(x) {
    return `<button class="fm-row" data-fm-open="${x.kind}:${x.tmdb_id}">${poster(x.poster, x.title, "sm")}<span class="fm-rt"><b>${esc(x.title)}${x.fav ? " <i class='fm-fav'>❤️</i>" : ""}</b><small>${kindTag(x.kind)} ${x.year || ""}${x.kind === "tv" && x.temporada ? ` · T${x.temporada}` : ""}</small>${x.review ? `<em>${x.spoiler ? "⚠️ Avaliação com spoiler" : "“" + esc(x.review.slice(0, 90)) + (x.review.length > 90 ? "…" : "") + "”"}</em>` : ""}</span>
      <span class="fm-rr">${stars(x.nota) || `<small class="muted">sem nota</small>`}<span class="fm-st ${x.status}">${ST[x.status][0]} ${ST[x.status][1]}</span></span></button>`;
  }
  function cardHTML(r) {
    const m = mine(r.kind, r.id);
    return `<button class="fm-card" data-fm-open="${r.kind}:${r.id}">${poster(r.poster, r.title)}${m ? `<span class="fm-in">${ST[m.status][0]}</span>` : ""}<b>${esc(r.title)}</b><small>${kindTag(r.kind)} ${r.year || ""}</small></button>`;
  }
  async function catalogoHTML() {
    const search = `<div class="fm-sbar"><label class="inp"><svg class="ic"><use href="#i-search"/></svg><input id="fm-q" placeholder="Buscar filme ou série para adicionar…" value="${esc(F.q)}" autocomplete="off" aria-label="Buscar filme ou série"></label></div>`;
    if (F.q.trim()) {
      const res = F.res;
      return `${search}<div id="fm-res">${!res ? hippoLoad("Procurando…") : res.err ? `<p class="muted">Não consegui buscar agora. Tente de novo.</p>` : res.items.length ? `<div class="fm-grid">${res.items.map(cardHTML).join("")}</div>` : `<p class="muted">Nada encontrado com esse nome.</p>`}</div>`;
    }
    let L = F.list.filter(x => x.status !== "quero");
    if (F.fil !== "todos") L = L.filter(x => x.status === F.fil);
    if (F.kind !== "todos") L = L.filter(x => x.kind === F.kind);
    L = L.slice().sort((a, b) => F.sort === "nota" ? (b.nota || 0) - (a.nota || 0) : F.sort === "titulo" ? a.title.localeCompare(b.title, "pt-BR") : F.sort === "ano" ? (b.year || 0) - (a.year || 0) : Date.parse(b.updated_at) - Date.parse(a.updated_at));
    const all = F.list.filter(x => x.status !== "quero"), vistos = all.filter(x => x.status === "visto"), med = vistos.filter(x => x.nota).reduce((s, x, _, A) => s + x.nota / A.length, 0);
    if (!F.trend) tm("/trending/all/week").then(j => { F.trend = (j.results || []).filter(x => x.media_type === "movie" || x.media_type === "tv").slice(0, 12).map(norm); if (F.tab === "catalogo" && !F.q.trim()) render() }).catch(() => { F.trend = [] });
    return `${search}
      <div class="fm-stats"><span><b>${vistos.length}</b> vistos</span><span><b>${all.filter(x => x.status === "assistindo").length}</b> assistindo</span><span><b>${med ? med.toFixed(1).replace(".", ",") : "–"}</b> nota média</span><span><b>${all.filter(x => x.fav).length}</b> favoritos</span></div>
      ${all.length ? `<div class="fm-fil"><div class="chips">${[["todos", "Todos"], ["visto", "✅ Vistos"], ["assistindo", "▶️ Assistindo"], ["largado", "⏸️ Larguei"]].map(([k, n]) => `<button class="chip" aria-pressed="${F.fil === k}" data-fm-fil="${k}">${n}</button>`).join("")}</div>
        <div class="fm-ord"><select data-fm-kind aria-label="Tipo"><option value="todos"${F.kind === "todos" ? " selected" : ""}>Filmes e séries</option><option value="movie"${F.kind === "movie" ? " selected" : ""}>Só filmes</option><option value="tv"${F.kind === "tv" ? " selected" : ""}>Só séries</option></select>
        <select data-fm-sort aria-label="Ordenar"><option value="recentes"${F.sort === "recentes" ? " selected" : ""}>Mais recentes</option><option value="nota"${F.sort === "nota" ? " selected" : ""}>Maior nota</option><option value="titulo"${F.sort === "titulo" ? " selected" : ""}>Título (A–Z)</option><option value="ano"${F.sort === "ano" ? " selected" : ""}>Ano de lançamento</option></select></div></div>
        <div class="fm-list">${L.map(rowHTML).join("") || `<p class="muted">Nada com esse filtro.</p>`}</div>`
      : `<div class="fm-empty">🍿 Seu catálogo está vazio. Busque um filme ou série aí em cima, ou comece pelos que estão em alta.</div>`}
      <h3 class="fm-h">🔥 Em alta esta semana</h3>${F.trend ? `<div class="fm-grid">${F.trend.map(cardHTML).join("")}</div>` : hippoLoad("Carregando…")}
      ${credit}`;
  }
  function bibliotecaHTML() {
    const L = F.list.filter(x => x.status === "visto" || x.status === "assistindo").filter(x => F.kind === "todos" || x.kind === F.kind).sort((a, b) => (b.fav - a.fav) || (b.nota || 0) - (a.nota || 0));
    return `<div class="fm-fil"><div class="chips">${[["todos", "Tudo"], ["movie", "🎬 Filmes"], ["tv", "📺 Séries"]].map(([k, n]) => `<button class="chip" aria-pressed="${F.kind === k}" data-fm-kindb="${k}">${n}</button>`).join("")}</div><span class="muted">${L.length} ${L.length === 1 ? "título" : "títulos"}</span></div>
      ${L.length ? `<div class="fm-gal">${L.map(x => `<button class="fm-gi" data-fm-open="${x.kind}:${x.tmdb_id}" title="${esc(x.title)}">${poster(x.poster, x.title)}${x.fav ? `<span class="fm-gf">❤️</span>` : ""}${x.status === "assistindo" ? `<span class="fm-ga">▶️ Assistindo</span>` : ""}<span class="fm-gs">${stars(x.nota) || "<small>sem nota</small>"}</span></button>`).join("")}</div>`
      : `<div class="fm-empty">🎞️ Os filmes e séries que você marcar como vistos aparecem aqui, em pôster.</div>`}${credit}`;
  }
  function tierHTML() {
    const L = F.list.filter(x => x.status === "visto" || x.status === "largado" || x.status === "assistindo");
    if (!L.length) return `<div class="fm-empty">🏅 Marque alguns filmes ou séries como vistos para montar sua tier list.</div>`;
    const tile = x => `<button class="fm-tt${F.sel === x.id ? " on" : ""}" draggable="true" data-fm-t="${x.id}" title="${esc(x.title)}">${poster(x.poster, x.title)}</button>`;
    return `<div class="spt-tools"><p class="muted">Arraste os pôsteres para as linhas. No celular, toque no pôster e depois na linha.</p><div><button class="btn ghost sm" data-fm-ta="nota">⭐ Montar pelas minhas notas</button><button class="btn ghost sm" data-fm-ta="clear">🧹 Zerar</button></div></div>
      <div class="fm-tiers">${TIERS.map(([k, c]) => `<div class="tier"><div class="lab" style="background:${c}"><span>${k}</span></div><div class="zone fm-tz" data-fm-row="${k}">${L.filter(x => x.tier === k).map(tile).join("") || `<span class="zhint">Solte aqui</span>`}</div></div>`).join("")}</div>
      <h4 class="sp-h">Para classificar · ${L.filter(x => !x.tier).length}</h4><div class="panel zone fm-tz fm-pool" data-fm-row="">${L.filter(x => !x.tier).map(tile).join("") || `<span class="muted" style="padding:8px">Tudo classificado! 🎉</span>`}</div>`;
  }
  async function proximosHTML() {
    const L = F.list.filter(x => x.status === "quero").sort((a, b) => b.prioridade - a.prioridade || Date.parse(a.created_at) - Date.parse(b.created_at));
    if (!F.soon) tm("/movie/upcoming", { region: "BR" }).then(j => { F.soon = (j.results || []).filter(x => x.release_date && Date.parse(x.release_date) > Date.now() - 864e5).sort((a, b) => Date.parse(a.release_date) - Date.parse(b.release_date)).slice(0, 12).map(x => ({ ...norm(x), kind: "movie" })); if (F.tab === "proximos") render() }).catch(() => { F.soon = [] });
    const dt = d => d ? new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : "";
    return `<h3 class="fm-h">📌 Quero ver <small>${L.length}</small></h3>
      ${L.length ? `<div class="fm-next">${L.map((x, i) => `<div class="fm-nx"><span class="fm-np">${i + 1}</span><button class="fm-nxo" data-fm-open="${x.kind}:${x.tmdb_id}">${poster(x.poster, x.title, "sm")}<span><b>${esc(x.title)}</b><small>${kindTag(x.kind)} ${x.year || ""}</small></span></button>
        <span class="fm-nxa"><button class="iconbtn" data-fm-up="${x.id}" title="Subir na fila" aria-label="Subir na fila">▲</button><button class="btn sm" data-fm-seen="${x.kind}:${x.tmdb_id}">✅ Já vi</button></span></div>`).join("")}</div>`
      : `<div class="fm-empty">📌 Nada na fila. Na ficha de qualquer filme ou série, toque em <b>Quero ver</b>.</div>`}
      <h3 class="fm-h">🍿 Estreias nos cinemas do Brasil</h3>${F.soon ? (F.soon.length ? `<div class="fm-grid">${F.soon.map(r => cardHTML(r).replace("</small></button>", ` · estreia ${dt(r.date)}</small></button>`)).join("")}</div>` : `<p class="muted">Sem estreias listadas agora.</p>`) : hippoLoad("Carregando…")}
      ${credit}`;
  }
  async function render() {
    if (!root) return;
    try { await load() } catch (e) { root.innerHTML = `${sub()}<div class="fm-empty">Não consegui carregar sua lista. ${/relation|does not exist/i.test(e.message || "") ? "(tabela ainda não criada)" : "Tente recarregar."}</div>`; return }
    const body = F.tab === "biblioteca" ? bibliotecaHTML() : F.tab === "tier" ? tierHTML() : F.tab === "proximos" ? await proximosHTML() : await catalogoHTML();
    const foc = document.activeElement && document.activeElement.id === "fm-q", pos = foc ? document.activeElement.selectionStart : 0;
    root.innerHTML = `<div class="fm">${sub()}<div class="fm-body">${body}</div></div>`;
    if (foc) { const i = $("#fm-q"); if (i) { i.focus(); try { i.setSelectionRange(pos, pos) } catch (e) { } } }
    if (typeof jgHero === "function") jgHero("filmes");
  }

  /* ---------- busca ---------- */
  function doSearch() {
    const q = F.q.trim(); F.res = null; render();
    if (!q) return;
    tm("/search/multi", { query: q, include_adult: "false" }).then(j => {
      if (F.q.trim() !== q) return;
      F.res = { items: (j.results || []).filter(x => x.media_type === "movie" || x.media_type === "tv").map(norm).slice(0, 24) };
      const box = $("#fm-res"); if (box) box.innerHTML = F.res.items.length ? `<div class="fm-grid">${F.res.items.map(cardHTML).join("")}</div>` : `<p class="muted">Nada encontrado com esse nome.</p>`;
    }).catch(() => { F.res = { err: 1, items: [] }; const box = $("#fm-res"); if (box) box.innerHTML = `<p class="muted">Não consegui buscar agora. Tente de novo.</p>` });
  }

  /* ---------- ficha ---------- */
  async function open(kind, id) {
    modalShell(`<div class="fm-fx">${hippoLoad("Abrindo a ficha…")}</div>`, true);
    let d;
    try { d = await tm(`/${kind}/${id}`, { append_to_response: "credits,videos,watch/providers" }) } catch (e) { const b = $(".fm-fx"); if (b) b.innerHTML = `<p class="muted">Não consegui abrir agora.</p>`; return }
    const box = $(".fm-fx"); if (!box) return;
    const m = mine(kind, id), t = d.title || d.name, y = year(d.release_date || d.first_air_date);
    const dur = kind === "movie" ? (d.runtime ? `${Math.floor(d.runtime / 60)}h${String(d.runtime % 60).padStart(2, "0")}` : "") : `${d.number_of_seasons || "?"} temporada${d.number_of_seasons === 1 ? "" : "s"} · ${d.number_of_episodes || "?"} episódios`;
    const dir = kind === "movie" ? ((d.credits && d.credits.crew) || []).filter(c => c.job === "Director").map(c => c.name) : (d.created_by || []).map(c => c.name);
    const cast = ((d.credits && d.credits.cast) || []).slice(0, 10);
    const br = d["watch/providers"] && d["watch/providers"].results && d["watch/providers"].results.BR;
    const prov = br ? [["flatrate", "Streaming"], ["rent", "Aluguel"], ["buy", "Compra"]].filter(([k]) => br[k] && br[k].length).map(([k, n]) => `<div class="fm-pv"><small>${n}</small>${br[k].slice(0, 6).map(p => `<img src="${IMG(p.logo_path, "w92")}" alt="${esc(p.provider_name)}" title="${esc(p.provider_name)}">`).join("")}</div>`).join("") : "";
    const vid = ((d.videos && d.videos.results) || []).find(v => v.site === "YouTube" && v.type === "Trailer");
    let vidLink = vid ? `https://www.youtube.com/watch?v=${encodeURIComponent(vid.key)}` : "";
    if (!vid) try { const en = await tm(`/${kind}/${id}/videos`, { language: "en-US" }); const v2 = (en.results || []).find(v => v.site === "YouTube" && v.type === "Trailer"); if (v2) vidLink = `https://www.youtube.com/watch?v=${encodeURIComponent(v2.key)}` } catch (e) { }
    const base = { tmdb_id: +id, kind, title: t, poster: d.poster_path || null, year: y, genres: (d.genres || []).map(g => g.name).slice(0, 5) };
    F.cur = base;
    // avaliações dos amigos
    let fr = [];
    try { const { data } = await sb.from("filmes").select("user_id,nota,review,spoiler,status,fav").eq("tmdb_id", +id).eq("kind", kind).neq("user_id", user.id).neq("status", "quero").limit(12); fr = data || []; if (fr.length && typeof loadProfiles === "function") await loadProfiles(fr.map(x => x.user_id)) } catch (e) { }
    box.innerHTML = `<div class="fm-fh"${d.backdrop_path ? ` style="--bd:url('${IMG(d.backdrop_path, "w780")}')"` : ""}><div class="fm-fhi">${poster(d.poster_path, t, "lg")}<div><small>${kindTag(kind)} ${y || ""}${dur ? " · " + dur : ""}</small><h2>${esc(t)}</h2>
        <p class="fm-gen">${(d.genres || []).map(g => `<span>${esc(g.name)}</span>`).join("")}</p>
        <p class="fm-tv">⭐ ${d.vote_average ? d.vote_average.toFixed(1).replace(".", ",") : "–"} <small>no TMDB (${(d.vote_count || 0).toLocaleString("pt-BR")} votos)</small></p>
        ${dir.length ? `<p class="fm-dir"><small>${kind === "movie" ? "Direção" : "Criação"}:</small> ${esc(dir.slice(0, 3).join(", "))}</p>` : ""}</div></div></div>
      <div class="fm-me">${m ? `<div class="fm-my"><span class="fm-st ${m.status}">${ST[m.status][0]} ${ST[m.status][1]}</span>${stars(m.nota, "big")}${m.fav ? " ❤️" : ""}${m.review ? `<p>${m.spoiler ? `<span class="fm-spo" data-fm-spo>⚠️ Tem spoiler, toque para ver</span><span hidden>“${esc(m.review)}”</span>` : `“${esc(m.review)}”`}</p>` : ""}
          <div class="fm-acts"><button class="btn" data-fm-rate>✏️ Editar avaliação</button><button class="btn ghost sm" data-fm-del="${m.id}">Remover da lista</button></div></div>`
        : `<div class="fm-acts"><button class="btn" data-fm-rate="visto">✅ Já vi, avaliar</button><button class="btn ghost" data-fm-quick="assistindo">▶️ Assistindo</button><button class="btn ghost" data-fm-quick="quero">📌 Quero ver</button></div>`}</div>
      ${d.overview ? `<h4 class="fm-h4">Sinopse</h4><p class="fm-ov">${esc(d.overview)}</p>` : ""}
      ${prov ? `<h4 class="fm-h4">Onde assistir no Brasil</h4><div class="fm-pvs">${prov}</div><p class="muted fm-small">Disponibilidade via JustWatch, pelo TMDB.</p>` : ""}
      ${vidLink ? `<a class="btn ghost sm fm-trailer" href="${vidLink}" target="_blank" rel="noopener">▶ Ver trailer no YouTube</a>` : ""}
      ${cast.length ? `<h4 class="fm-h4">Elenco</h4><div class="fm-cast">${cast.map(c => `<div>${c.profile_path ? `<img src="${IMG(c.profile_path, "w185")}" alt="" loading="lazy">` : `<span class="fm-ci">👤</span>`}<b>${esc(c.name)}</b><small>${esc(c.character || "")}</small></div>`).join("")}</div>` : ""}
      ${fr.length ? `<h4 class="fm-h4">O que seus amigos acharam</h4><div class="fm-frs">${fr.map(x => { const p = typeof pOf === "function" ? pOf(x.user_id) : {}; return `<div class="fm-fr"><span class="av sm">${avatar(p.avatar)}</span><div><b>${esc(p.nickname || p.username || "amigo")}</b> ${stars(x.nota)}${x.fav ? " ❤️" : ""}<small> · ${ST[x.status][1]}</small>${x.review ? `<p>${x.spoiler ? `<span class="fm-spo" data-fm-spo>⚠️ Spoiler, toque para ver</span><span hidden>“${esc(x.review)}”</span>` : `“${esc(x.review)}”`}</p>` : ""}</div></div>` }).join("")}</div>` : ""}
      ${credit}`;
  }

  /* ---------- avaliação ---------- */
  function rateForm(status) {
    const b = F.cur; if (!b) return; const m = mine(b.kind, b.tmdb_id) || {};
    const st = status || (m.status && m.status !== "quero" ? m.status : "visto"), n = m.nota || 0, ns = m.notas || {};
    const starIn = (name, v, big) => `<div class="fm-si${big ? " big" : ""}" data-fm-si="${name}" data-v="${v || 0}">${[1, 2, 3, 4, 5].map(i => `<span><button type="button" data-fm-sv="${i - .5}" aria-label="${String(i - .5).replace(".", ",")} estrelas"></button><button type="button" data-fm-sv="${i}" aria-label="${i} estrela${i > 1 ? "s" : ""}"></button><i>★</i></span>`).join("")}<em>${v ? String(v).replace(".", ",") : "–"}</em></div>`;
    modalShell(`<form class="fm-rate" id="fm-rate"><div class="fm-rh">${poster(b.poster, b.title, "sm")}<div><small>${kindTag(b.kind)} ${b.year || ""}</small><h2>${esc(b.title)}</h2></div></div>
      <label class="fm-l">Status</label><div class="chips">${["visto", "assistindo", "largado", "quero"].map(k => `<label class="chip fm-rad"><input type="radio" name="status" value="${k}"${st === k ? " checked" : ""}> ${ST[k][0]} ${ST[k][1]}</label>`).join("")}</div>
      ${b.kind === "tv" ? `<label class="fm-l">Até qual temporada você viu? <input type="number" name="temporada" min="0" max="200" value="${m.temporada ?? ""}" inputmode="numeric" class="fm-num"></label>` : ""}
      <label class="fm-l">Sua nota</label>${starIn("nota", n, 1)}
      <details class="fm-asp"${Object.keys(ns).length ? " open" : ""}><summary>Avaliar por partes (opcional)</summary>${ASP.map(([k, l]) => `<div class="fm-aspr"><span>${l}</span>${starIn("a_" + k, ns[k] || 0)}</div>`).join("")}</details>
      <label class="fm-l" for="fm-rv">Sua avaliação</label><textarea id="fm-rv" name="review" maxlength="3000" rows="4" placeholder="O que você achou? (opcional)">${esc(m.review || "")}</textarea>
      <div class="fm-checks"><label><input type="checkbox" name="spoiler"${m.spoiler ? " checked" : ""}> ⚠️ Tem spoiler</label><label><input type="checkbox" name="fav"${m.fav ? " checked" : ""}> ❤️ Favorito</label>
        <label>🔁 Veria de novo? <select name="rever"><option value=""${m.rever == null ? " selected" : ""}>—</option><option value="1"${m.rever === true ? " selected" : ""}>Sim</option><option value="0"${m.rever === false ? " selected" : ""}>Não</option></select></label>
        <label>📅 Quando viu <input type="date" name="visto_em" value="${m.visto_em || ""}"></label></div>
      <div class="fm-acts"><button class="btn">Salvar</button><button type="button" class="btn ghost" data-fm-back>Cancelar</button></div></form>`, true);
  }
  async function saveRate(f) {
    const b = F.cur, fd = new FormData(f), g = k => { const el = f.querySelector(`[data-fm-si="${k}"]`); const v = el ? +el.dataset.v : 0; return v || null };
    const notas = {}; for (const [k] of ASP) { const v = g("a_" + k); if (v) notas[k] = v }
    const rv = fd.get("rever"), tp = fd.get("temporada");
    const row = { ...b, status: fd.get("status") || "visto", nota: g("nota"), notas, review: String(fd.get("review") || "").trim() || null, spoiler: !!fd.get("spoiler"), fav: !!fd.get("fav"), rever: rv === "" || rv == null ? null : rv === "1", visto_em: fd.get("visto_em") || null, temporada: tp === "" || tp == null ? null : Math.max(0, Math.min(200, +tp)) };
    if (row.status === "quero") row.nota = null;
    try { await upsert(row) } catch (e) { return }
    closeModal(); toast(row.status === "visto" ? "Avaliação salva! 🍿" : "Salvo!"); render();
  }

  /* ---------- eventos ---------- */
  document.addEventListener("input", e => {
    if (e.target.id === "fm-q") { F.q = e.target.value; clearTimeout(qT); qT = setTimeout(doSearch, 380) }
  });
  document.addEventListener("change", e => {
    if (!root) return;
    if (e.target.matches("[data-fm-sort]")) { F.sort = e.target.value; render() }
    else if (e.target.matches("[data-fm-kind]")) { F.kind = e.target.value; render() }
  });
  document.addEventListener("submit", e => { if (e.target.id === "fm-rate") { e.preventDefault(); saveRate(e.target) } });
  document.addEventListener("click", async e => {
    let b;
    // modais (fora do root)
    if ((b = e.target.closest("[data-fm-sv]"))) { const w = b.closest("[data-fm-si]"); let v = +b.dataset.fmSv; if (+w.dataset.v === v) v = 0; w.dataset.v = v; w.querySelectorAll("span").forEach((s, i) => s.className = v >= i + 1 ? "f" : v >= i + .5 ? "h" : ""); w.querySelector("em").textContent = v ? String(v).replace(".", ",") : "–"; return }
    if ((b = e.target.closest("[data-fm-rate]"))) return rateForm(b.dataset.fmRate || "");
    if ((b = e.target.closest("[data-fm-back]"))) return F.cur && open(F.cur.kind, F.cur.tmdb_id);
    if ((b = e.target.closest("[data-fm-quick]"))) { const st = b.dataset.fmQuick; try { await upsert({ ...F.cur, status: st, prioridade: st === "quero" ? 0 : 0 }) } catch (x) { return } toast(st === "quero" ? "Adicionado aos Próximos 📌" : "Marcado como assistindo ▶️"); open(F.cur.kind, F.cur.tmdb_id); render(); return }
    if ((b = e.target.closest("[data-fm-del]"))) { if (!confirm("Remover da sua lista? A nota e a avaliação serão apagadas.")) return; await remove(b.dataset.fmDel); closeModal(); render(); return }
    if ((b = e.target.closest("[data-fm-spo]"))) { b.hidden = true; if (b.nextElementSibling) b.nextElementSibling.hidden = false; return }
    if ((b = e.target.closest("[data-fm-open]"))) { const [k, id] = b.dataset.fmOpen.split(":"); return open(k, id) }
    if (!root || !root.contains(e.target)) return;
    if ((b = e.target.closest("[data-fm-tab]"))) { F.tab = b.dataset.fmTab; F.sel = null; lsSet("fm-tab", F.tab); return render() }
    if ((b = e.target.closest("[data-fm-fil]"))) { F.fil = b.dataset.fmFil; return render() }
    if ((b = e.target.closest("[data-fm-kindb]"))) { F.kind = b.dataset.fmKindb; return render() }
    if ((b = e.target.closest("[data-fm-up]"))) {
      const L = F.list.filter(x => x.status === "quero").sort((a, c) => c.prioridade - a.prioridade || Date.parse(a.created_at) - Date.parse(c.created_at)), i = L.findIndex(x => x.id === b.dataset.fmUp); if (i <= 0) return;
      const top = L[i - 1].prioridade + 1; const { data } = await sb.from("filmes").update({ prioridade: top }).eq("id", L[i].id).select().single(); if (data) F.list = F.list.map(x => x.id === data.id ? data : x); return render();
    }
    if ((b = e.target.closest("[data-fm-seen]"))) { const [k, id] = b.dataset.fmSeen.split(":"), x = mine(k, id); F.cur = { tmdb_id: x.tmdb_id, kind: x.kind, title: x.title, poster: x.poster, year: x.year, genres: x.genres }; return rateForm("visto") }
    // tier list
    if ((b = e.target.closest("[data-fm-ta]"))) {
      const L = F.list.filter(x => x.status !== "quero");
      if (b.dataset.fmTa === "clear") { if (!confirm("Zerar a tier list?")) return; await Promise.all(L.filter(x => x.tier).map(x => sb.from("filmes").update({ tier: null }).eq("id", x.id))); L.forEach(x => x.tier = null); return render() }
      const tierOf = n => !n ? null : n >= 4.5 ? "S" : n >= 4 ? "A" : n >= 3 ? "B" : n >= 2 ? "C" : "D";
      await Promise.all(L.filter(x => x.nota && tierOf(x.nota) !== x.tier).map(x => { x.tier = tierOf(x.nota); return sb.from("filmes").update({ tier: x.tier }).eq("id", x.id) }));
      toast("Montei pelas suas notas. Agora é só ajustar!"); return render();
    }
    if ((b = e.target.closest("[data-fm-t]"))) { F.sel = F.sel === b.dataset.fmT ? null : b.dataset.fmT; root.querySelectorAll("[data-fm-t]").forEach(t => t.classList.toggle("on", t.dataset.fmT === F.sel)); return }
    if ((b = e.target.closest("[data-fm-row]")) && F.sel) return place(F.sel, b.dataset.fmRow);
  });
  async function place(id, row) {
    const x = F.list.find(y => y.id === id); if (!x) return; x.tier = row || null; F.sel = null; render();
    const { error } = await sb.from("filmes").update({ tier: x.tier }).eq("id", id); if (error) toast("Não consegui salvar a tier list.");
  }
  let drag = null;
  document.addEventListener("dragstart", e => { const b = e.target.closest && e.target.closest("[data-fm-t]"); if (b) { drag = b.dataset.fmT; e.dataTransfer.setData("text/plain", drag) } });
  document.addEventListener("dragover", e => { if (drag && e.target.closest && e.target.closest("[data-fm-row]")) e.preventDefault() });
  document.addEventListener("drop", e => { const z = e.target.closest && e.target.closest("[data-fm-row]"); if (!z || !drag) return; e.preventDefault(); const id = drag; drag = null; place(id, z.dataset.fmRow) });

  window.fmRender = function (arg) {
    root = $("#filmes"); if (!root) return;
    const want = String(arg || "").split("/")[0];
    if (["catalogo", "biblioteca", "tier", "proximos"].includes(want)) F.tab = want; else if (!fmRender.did) F.tab = lsGet("fm-tab") || "catalogo";
    fmRender.did = 1;
    if (!(window.APP_CONFIG && APP_CONFIG.TMDB_KEY)) { root.innerHTML = `<div class="fm-empty">Falta a chave do TMDB em config.js.</div>`; return }
    render();
  };
})();
