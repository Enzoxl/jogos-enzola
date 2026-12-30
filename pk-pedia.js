/* Pacote Enzola — Enzolapédia: pesquisa estilo Google.
   Tudo (resumo da Wikipédia + sites), Vídeos (YouTube, assiste aqui mesmo), Imagens (Wikimedia Commons), Notícias (Google Notícias)
   e Receitas. Sites, vídeos e notícias passam pela função do servidor "enzola-pedia"; Wikipédia e imagens vêm direto do navegador. */
(function () {
  const pd = { q: "", tab: "tudo", hist: lsGet("pk-pd-hist") || [], salv: lsGet("pk-pd-salv") || [], seq: 0 };
  const TABS = [["tudo", "Tudo"], ["videos", "Vídeos"], ["imagens", "Imagens"], ["noticias", "Notícias"], ["receitas", "Receitas"]];
  const SUG = ["Receita de bolo de cenoura", "Como fazer slime", "Sistema solar", "Minecraft dicas", "Capitais do Brasil", "Como desenhar um hipopótamo"];
  /* filtro de conteúdo adulto: vale para o que se pesquisa e para o que aparece */
  const ADU = /\b(porn\w*|xvideos|xnxx|xhamster|redtube|youporn|hentai|onlyfans|privacy\.com|camgirls?|nudes?|pelad[ao]s?|sexo (explicito|anal|oral|gratis)|videos? de sexo|putaria|boquete|punheta|siririca|buceta|xoxota|gozada|milf|bdsm|erotic[ao]s?|eroticos?|swing|garotas? de programa|acompanhantes? de luxo|nsfw|sex ?shop|sex tape)\b/, SAD = /(porn|xvideos|xnxx|xhamster|redtube|youporn|hentai|onlyfans|brasileirinhas|cameraprive|camerahot|fatalmodel|spankbang|chaturbate|stripchat|rule34|xxx)/i;
  const ruim = t => ADU.test(String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")), limpo = L => (L || []).filter(i => !ruim(`${i.title || ""} ${i.snippet || ""} ${i.channel || ""}`) && !SAD.test(i.url || ""));
  async function fn(type, q) {
    if (!sb || !user) throw new Error("login");
    const r = await Promise.race([sb.functions.invoke("enzola-pedia", { body: { type, q } }), new Promise(res => setTimeout(() => res({ error: { message: "tempo" } }), 15000))]);
    if (r.error) throw new Error(r.error.message || "erro");
    return limpo(r.data && r.data.items);
  }
  const getJ = async u => { const r = await fetch(u); if (!r.ok) throw new Error("http"); return r.json() };
  async function wiki(q) {
    const s = await getJ(`https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=1&format=json&origin=*`);
    const t = s.query && s.query.search && s.query.search[0]; if (!t) return null;
    const d = await getJ(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.title.replace(/ /g, "_"))}`);
    if (!d || d.type === "disambiguation" || !d.extract) return null;
    if (ruim(d.title + " " + d.extract)) return null; return { title: d.title, text: d.extract, img: d.thumbnail && d.thumbnail.source, url: d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page };
  }
  async function images(q) {
    const j = await getJ(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q + " filetype:bitmap")}&gsrnamespace=6&gsrlimit=40&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=360&format=json&origin=*`);
    return Object.values((j.query && j.query.pages) || {}).sort((a, b) => a.index - b.index).map(p => p.imageinfo && p.imageinfo[0]).filter(i => i && !ruim(decodeURIComponent(i.url || "").replace(/[_-]/g, " ")) && i.thumburl && /image\/(jpe?g|png|webp|gif)/.test(i.mime)).map(i => ({ th: i.thumburl, full: i.url, page: i.descriptionurl, w: i.thumbwidth, h: i.thumbheight }));
  }
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, "") } catch (e) { return "" } };
  const fav = u => `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(host(u))}`;
  const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  const fallback = q => `<div class="pd-fb"><p class="muted">Não consegui buscar agora. Você pode abrir direto:</p><div class="cg-menu-a">${ext("https://www.google.com/search?q=" + encodeURIComponent(q), "🔎 Google")}${ext("https://www.youtube.com/results?search_query=" + encodeURIComponent(q), "▶️ YouTube")}${ext("https://pt.wikipedia.org/w/index.php?search=" + encodeURIComponent(q), "📚 Wikipédia")}</div></div>`;
  const webList = items => `<div class="pd-web">${items.map(i => `<article class="pd-r"><div class="pd-src"><img src="${fav(i.url)}" alt="" width="16" height="16" loading="lazy">${esc(host(i.url))}</div>${ext(i.url, `<h3>${esc(i.title || host(i.url))}</h3>`)}${i.snippet ? `<p>${esc(i.snippet)}</p>` : ""}</article>`).join("")}</div>`;
  const vidGrid = items => `<div class="pd-vids">${items.map(v => `<button class="pd-v" data-pd-v="${esc(v.id)}" data-pd-t="${esc(v.title)}"><span class="pd-vt"><img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy">${v.len ? `<em>${esc(v.len)}</em>` : ""}<i>▶</i></span><b>${esc(v.title)}</b><small>${esc(v.channel || "")}${v.views ? " · " + esc(v.views) : ""}</small></button>`).join("")}</div>`;
  const when = d => { try { const t = new Date(d), m = (Date.now() - t) / 60000; return m < 60 ? `há ${Math.max(1, Math.round(m))} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : t.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) } catch (e) { return "" } };
  async function run() {
    const q = pd.q.trim(), box = $("#pd-res"); if (!box) return;
    if (!q) { box.innerHTML = `<div class="pd-sug">${pd.salv.length ? `<h3 class="pk-h3">Salvas</h3><div class="pd-ln">${pd.salv.map(x => `<span class="pd-sv"><button data-pd-q="${esc(x)}">${esc(x)}</button><button data-pd-un="${esc(x)}" aria-label="Tirar ${esc(x)} das salvas">✕</button></span>`).join("")}</div>` : ""}${pd.hist.length ? `<h3 class="pk-h3">Recentes <button class="link" data-pd="clear">Limpar</button></h3><div class="pd-ln">${pd.hist.slice(0, 6).map(x => `<button class="pk-chip" data-pd-q="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : ""}<h3 class="pk-h3">Ideias</h3><div class="pd-ln">${SUG.map(s => `<button class="pk-chip" data-pd-q="${esc(s)}">${esc(s)}</button>`).join("")}</div></div>`; return }
    if (ruim(q)) { pd.seq++; box.innerHTML = `<p class="muted pk-err">A Enzolapédia não mostra conteúdo adulto. Tente outra pesquisa.</p>`; return }
    const my = ++pd.seq; box.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Pesquisando “${esc(q)}”…</div>`;
    const done = h => { if (my === pd.seq && $("#pd-res")) $("#pd-res").innerHTML = h };
    try {
      if (pd.tab === "tudo") {
        const [w, web, vids] = await Promise.all([wiki(q).catch(() => null), fn("web", q).catch(() => null), fn("videos", q).catch(() => [])]);
        if (!w && !web) { done(fallback(q)); return }
        /* resposta rápida: as duas primeiras frases da Wikipédia ou, sem ela, o trecho do primeiro site */
        const fr2 = t => (t.match(/[^.!?]+[.!?]+(\s|$)/g) || [t]).reduce((a, f) => a.length < 60 || (a.length + f.length < 260 && a.split(/[.!?]\s/).length < 3) ? a + f : a, "").trim(), w0 = !w && web && web.find(i => i.snippet && i.snippet.length > 60), rs = w ? fr2(w.text) : w0 ? fr2(w0.snippet) : "";
        done(`${rs ? `<article class="pd-wiki">${w && w.img ? `<img src="${esc(w.img)}" alt="">` : ""}<div><small>Resposta rápida</small><h3>${esc(w ? w.title : q)}</h3><p>${esc(rs)}</p>${w && w.text.length > rs.length + 20 ? `<details><summary>Ler mais</summary><p>${esc(w.text)}</p></details>` : ""}${w && w.url ? ext(w.url, "Fonte: Wikipédia") : w0 ? ext(w0.url, "Fonte: " + esc(host(w0.url))) : ""}</div></article>` : ""}
          ${vids && vids.length ? `<h4 class="pk-h4">▶️ Vídeos</h4>${vidGrid(vids.slice(0, 4))}<button class="btn ghost sm" data-pd-tab="videos">Ver mais vídeos</button>` : ""}
          ${web && web.length ? `<h4 class="pk-h4">🌐 Sites</h4>${webList(web)}` : web ? "" : `<p class="muted">A busca em sites não respondeu agora. ${ext("https://www.google.com/search?q=" + encodeURIComponent(q), "Abrir no Google")}</p>`}`);
      } else if (pd.tab === "videos") { const v = await fn("videos", q); done(v.length ? vidGrid(v) : fallback(q)) }
      else if (pd.tab === "imagens") { const im = await images(q); done(im.length ? `<div class="pd-imgs">${im.map((i, n) => `<button class="pd-im" data-pd-im="${n}" style="aspect-ratio:${i.w}/${i.h}"><img src="${esc(i.th)}" alt="" loading="lazy"></button>`).join("")}</div><p class="muted pd-note">Imagens livres do Wikimedia Commons. ${ext("https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(q), "Ver no Google Imagens")}</p>` : `<p class="muted">Nenhuma imagem livre encontrada. ${ext("https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(q), "Ver no Google Imagens")}</p>`); pd.imgs = im }
      else if (pd.tab === "noticias") { const n = await fn("noticias", q); done(n.length ? `<div class="pd-news">${n.map(i => ext(i.url, `<article><b>${esc(i.title)}</b><small>${esc(i.source || host(i.url))} · ${when(i.date)}</small></article>`)).join("")}</div>` : `<p class="muted">Nenhuma notícia sobre isso.</p>`) }
      else if (pd.tab === "receitas") {
        const qq = /receita/i.test(q) ? q : "receita de " + q;
        const [web, vids] = await Promise.all([fn("web", qq).catch(() => null), fn("videos", qq).catch(() => [])]);
        if (!web) { done(fallback(qq)); return }
        const good = /tudogostoso|receitas|panelinha|receiteria|cybercook|nestle|guiadacozinha|anamaria|mdemulher|comidaereceitas|receitadevovo|culinaria|cozinha/i;
        const list = [...web.filter(i => good.test(i.url)), ...web.filter(i => !good.test(i.url))];
        done(`${vids.length ? `<h4 class="pk-h4">▶️ Vídeo-receitas</h4>${vidGrid(vids.slice(0, 4))}` : ""}<h4 class="pk-h4">🍳 Receitas</h4>${webList(list)}`);
      }
    } catch (e) { done(e.message === "login" ? `<p class="muted pk-err">Entre na sua conta para pesquisar.</p>` : fallback(q)) }
  }
  function search(q) {
    pd.q = q.trim(); const i = $("#pd-q"); if (i && i.value !== pd.q) i.value = pd.q;
    if (pd.q) { pd.hist = [pd.q, ...pd.hist.filter(x => x.toLowerCase() !== pd.q.toLowerCase())].slice(0, 12); lsSet("pk-pd-hist", pd.hist) }
    if (pd.q) pkNav("Início", () => { search("") }, "Enzolapédia"); else pkNav(); paintTabs(); run();
  }
  function paintTabs() {
    const t = $("#pd-tabs"); if (t) t.innerHTML = TABS.map(([k, n]) => `<button class="${pd.tab === k ? "on" : ""}" data-pd-tab="${k}">${n}</button>`).join("");
    const b = $("#pd-sal"); if (b) { const on = pd.salv.includes(pd.q); b.hidden = !pd.q; b.textContent = on ? "★ Salva" : "☆ Salvar pesquisa"; b.setAttribute("aria-pressed", on) }
    const w = $(".pd"); if (w) w.classList.toggle("has", !!pd.q);
  }
  function mount(el, sub) {
    el.innerHTML = `<div class="pd${pd.q ? " has" : ""}"><h2 class="pd-logo" aria-label="Enzolapédia"><span>E</span><span>n</span><span>z</span><span>o</span><span>l</span><span>a</span><span>pédia</span></h2>
      <form class="pd-bar" id="pd-form" role="search"><svg class="ic"><use href="#i-search"/></svg><input id="pd-q" type="search" placeholder="Pesquisar na Enzolapédia" value="${esc(pd.q)}" autocomplete="off" enterkeyhint="search" aria-label="Pesquisar"><button class="btn">Pesquisar</button></form>
      <div class="pd-abas"><div class="pk-seg pk-rol pd-tabs" id="pd-tabs"></div><button class="btn ghost sm" id="pd-sal" data-pd="salva" hidden></button></div><div id="pd-res" class="pd-res"></div></div>`;
    $("#pd-form").addEventListener("submit", e => { e.preventDefault(); search($("#pd-q").value) });
    if (sub) search(decodeURIComponent(sub)); else { if (pd.q) pkNav("Início", () => { search("") }, "Enzolapédia"); paintTabs(); run(); setTimeout(() => { const i = $("#pd-q"); if (i && innerWidth > 700) i.focus() }, 50) }
  }
  document.addEventListener("click", e => {
    if (!$(".pd") && !e.target.closest("[data-pd-img-close]")) return; let b;
    if ((b = e.target.closest("[data-pd-q]"))) { search(b.dataset.pdQ); return }
    if ((b = e.target.closest("[data-pd-tab]"))) { pd.tab = b.dataset.pdTab; paintTabs(); run(); window.scrollTo({ top: 0, behavior: "smooth" }); return }
    if ((b = e.target.closest("[data-pd-un]"))) { pd.salv = pd.salv.filter(x => x !== b.dataset.pdUn); lsSet("pk-pd-salv", pd.salv); return run() }
    if ((b = e.target.closest("[data-pd]"))) { if (b.dataset.pd === "salva") { pd.salv = pd.salv.includes(pd.q) ? pd.salv.filter(x => x !== pd.q) : [pd.q, ...pd.salv].slice(0, 30); lsSet("pk-pd-salv", pd.salv); return paintTabs() } if (b.dataset.pd === "inicio") { pd.q = ""; $("#pd-q").value = ""; paintTabs(); return run() } pd.hist = []; lsSet("pk-pd-hist", []); return run() }
    if ((b = e.target.closest("[data-pd-v]"))) { const id = b.dataset.pdV; if (!/^[\w-]{11}$/.test(id)) return; modalShell(`<h2 class="pd-mt">${esc(b.dataset.pdT)}</h2><div class="pd-player"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Vídeo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><div class="cg-menu-a">${ext("https://www.youtube.com/watch?v=" + id, "Abrir no YouTube ↗")}</div>`, true); return }
    if ((b = e.target.closest("[data-pd-im]"))) { const i = (pd.imgs || [])[+b.dataset.pdIm]; if (!i) return; modalShell(`<img src="${esc(i.full)}" alt="" class="dv-pv"><div class="cg-menu-a">${ext(i.page, "Ver origem e licença ↗")}<button class="btn" data-pd-save="${b.dataset.pdIm}">☁️ Salvar no Drive</button></div>`, true); return }
  });
  document.addEventListener("click", async e => {
    const b = e.target.closest && e.target.closest("[data-pd-save]"); if (!b) return; const i = (pd.imgs || [])[+b.dataset.pdSave]; if (!i) return;
    try { const r = await fetch(i.full); const bl = await r.blob(); pkSaveDrive(bl, decodeURIComponent(i.full.split("/").pop()).slice(0, 80), "Imagens") } catch (er) { toast("Não deu para salvar essa imagem.") }
  });
  PK.pedia = { mount, stop() { pd.seq++ } };
})();
