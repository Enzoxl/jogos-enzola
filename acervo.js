/* Jogos Enzola — Acervo do perfil: fotos, vídeos, artes, desenhos, projetos, links, textos e conquistas.
   Só aparece no perfil (meu, de amigo ou público), separado do feed. Cada tipo tem o seu estilo de "post".
   Tabela public.acervo (RLS: dono edita; amigos veem; perfil público = qualquer um vê). Arquivos no bucket "social" (mesma cota do feed). */
(function () {
  const K = {
    foto: { e: "📸", n: "Foto", p: "Fotos", d: "Um momento seu" },
    video: { e: "🎬", n: "Vídeo", p: "Vídeos", d: "Até 60 s ou link do YouTube" },
    arte: { e: "🎨", n: "Arte", p: "Artes", d: "Digital, pintura, edição…" },
    desenho: { e: "✏️", n: "Desenho", p: "Desenhos", d: "Do seu caderno" },
    projeto: { e: "🚀", n: "Projeto", p: "Projetos", d: "Algo que você criou" },
    link: { e: "🔗", n: "Link", p: "Links", d: "Site, canal, perfil…" },
    texto: { e: "📝", n: "Texto", p: "Textos", d: "Poema, crônica, ideia" },
    conquista: { e: "🏆", n: "Conquista", p: "Conquistas", d: "Algo que você conquistou" },
  };
  const ST = { ideia: "💡 Ideia", andamento: "🛠️ Em andamento", pronto: "✅ Concluído" };
  const S = { el: null, uid: null, own: false, rows: [], f: "", err: false, busy: false };
  const e = v => esc(v == null ? "" : v);
  const ytId = u => { const m = String(u || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/); return m ? m[1] : null };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, "") } catch (x) { return "" } };
  const safeUrl = u => /^https?:\/\//i.test(String(u || "")) ? String(u) : "";
  const isVid = u => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(u || ""));
  const dt = s => { try { return new Date(s.length === 10 ? s + "T12:00" : s).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) } catch (x) { return "" } };

  async function load() {
    S.rows = []; S.err = false;
    if (typeof sb === "undefined" || !sb) { S.err = true; return }
    try {
      const { data, error } = await sb.from("acervo").select("*").eq("user_id", S.uid).order("pinned", { ascending: false }).order("created_at", { ascending: false }).limit(300);
      if (error) S.err = true; else S.rows = data || [];
    } catch (x) { S.err = true }
  }
  async function mount(el, uid, own) {
    const same = S.uid === uid && S.at && Date.now() - S.at < 90000 && !S.err;
    if (S.uid !== uid) S.f = "";
    S.el = el; S.uid = uid; S.own = !!own;
    if (same) return draw();
    el.innerHTML = `<div class="acv-load">${typeof hippoLoad === "function" ? hippoLoad("Abrindo o acervo…") : "…"}</div>`;
    await load(); S.at = Date.now(); if (S.el !== el) return; draw();
  }

  /* ---------- um "post" de cada tipo ---------- */
  function card(r) {
    const m = r.meta || {}, img = (r.media || []).find(u => !isVid(u)), more = (r.media || []).length > 1 ? `<span class="acv-n">+${r.media.length - 1}</span>` : "", pin = r.pinned ? `<span class="acv-pin" title="Fixado">📌</span>` : "";
    const open = `data-acv-open="${r.id}"`;
    switch (r.kind) {
      case "foto": return `<button class="acv-c acv-foto" ${open}>${pin}<span class="acv-ph">${img ? `<img src="${e(img)}" alt="" loading="lazy">` : ""}${more}</span>${r.title ? `<span class="acv-cap">${e(r.title)}</span>` : ""}${m.local ? `<small>📍 ${e(m.local)}</small>` : ""}</button>`;
      case "video": { const y = ytId(r.url), v = (r.media || []).find(isVid); return `<button class="acv-c acv-video" ${open}>${pin}<span class="acv-scr">${y ? `<img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="" loading="lazy">` : v ? `<video src="${e(v)}#t=0.5" muted playsinline preload="metadata"></video>` : ""}<i class="acv-play">▶</i></span><span class="acv-vt"><b>${e(r.title || "Vídeo")}</b>${y ? `<small>YouTube</small>` : ""}</span></button>` }
      case "arte": return `<button class="acv-c acv-arte" ${open}>${pin}<span class="acv-frame">${img ? `<img src="${e(img)}" alt="" loading="lazy">` : ""}${more}</span><span class="acv-plate"><b>${e(r.title || "Sem título")}</b><small>${e(m.tec || "Arte")} · ${new Date(r.created_at).getFullYear()}</small></span></button>`;
      case "desenho": return `<button class="acv-c acv-desenho" ${open}>${pin}<i class="acv-tape l"></i><i class="acv-tape r"></i><span class="acv-pp">${img ? `<img src="${e(img)}" alt="" loading="lazy">` : ""}${more}</span><span class="acv-hand">${e(r.title || "desenho")}${m.mat ? ` <small>· ${e(m.mat)}</small>` : ""}</span></button>`;
      case "projeto": return `<button class="acv-c acv-proj" ${open}>${pin}${img ? `<span class="acv-pc"><img src="${e(img)}" alt="" loading="lazy"></span>` : `<span class="acv-pc none">🚀</span>`}<span class="acv-pb"><span class="acv-st ${e(m.st || "andamento")}">${ST[m.st] || ST.andamento}</span><b>${e(r.title)}</b>${r.body ? `<small>${e(r.body.slice(0, 120))}${r.body.length > 120 ? "…" : ""}</small>` : ""}${(m.tags || []).length ? `<span class="acv-tags">${m.tags.slice(0, 4).map(t => `<i>${e(t)}</i>`).join("")}</span>` : ""}</span></button>`;
      case "link": { const h = host(r.url); return `<button class="acv-c acv-link" ${open}>${pin}<span class="acv-fav">${e((h[0] || "🔗").toUpperCase())}</span><span class="acv-lb"><small>${e(h)}</small><b>${e(r.title || h)}</b>${r.body ? `<span>${e(r.body.slice(0, 90))}</span>` : ""}</span><span class="acv-arr">↗</span></button>` }
      case "texto": return `<button class="acv-c acv-texto" ${open}>${pin}<b>${e(r.title)}</b><span class="acv-tx">${e(r.body.slice(0, 260))}${r.body.length > 260 ? "…" : ""}</span><small>Ler ${r.body.length > 260 ? "tudo" : ""} →</small></button>`;
      case "conquista": return `<button class="acv-c acv-conq" ${open}>${pin}<span class="acv-medal">${e(m.e || "🏆")}</span><b>${e(r.title)}</b>${r.body ? `<small>${e(r.body.slice(0, 100))}</small>` : ""}${m.data ? `<span class="acv-date">${dt(m.data)}</span>` : ""}</button>`;
    }
    return "";
  }
  function draw() {
    const el = S.el; if (!el) return;
    if (S.err) { el.innerHTML = S.own ? `<div class="panel empty acv-empty"><b>Acervo quase pronto</b>Falta rodar o arquivo de SQL do acervo no Supabase.</div>` : ""; return }
    const kinds = Object.keys(K).filter(k => S.rows.some(r => r.kind === k)), list = S.rows.filter(r => !S.f || r.kind === S.f);
    if (!S.rows.length) { el.innerHTML = S.own ? `<div class="acv-hero"><b>Seu acervo</b><p>Um cantinho só seu no perfil, fora do feed: fotos, vídeos, artes, desenhos, projetos, links, textos e conquistas.</p><div class="acv-kinds">${Object.entries(K).map(([k, x]) => `<button data-acv-new="${k}"><span>${x.e}</span>${x.n}</button>`).join("")}</div></div>` : `<div class="panel empty acv-empty"><b>Acervo vazio</b>Ainda não tem nada por aqui.</div>`; return }
    el.innerHTML = `<div class="acv-bar"><div class="acv-fil"><button class="${S.f ? "" : "on"}" data-acv-f="">Tudo <i>${S.rows.length}</i></button>${kinds.map(k => `<button class="${S.f === k ? "on" : ""}" data-acv-f="${k}">${K[k].e} ${K[k].p} <i>${S.rows.filter(r => r.kind === k).length}</i></button>`).join("")}</div>${S.own ? `<button class="btn sm" data-acv-add>＋ Adicionar</button>` : ""}</div>
      <div class="acv-grid">${list.map(card).join("")}</div>`;
  }

  /* ---------- ver um item ---------- */
  function view(id) {
    const r = S.rows.find(x => x.id === id); if (!r) return; const m = r.meta || {}, x = K[r.kind], imgs = (r.media || []).filter(u => !isVid(u)), vid = (r.media || []).find(isVid), y = ytId(r.url), u = safeUrl(r.url);
    let media = "";
    if (r.kind === "video") media = y ? `<div class="acv-vbox"><iframe src="https://www.youtube-nocookie.com/embed/${y}" title="${e(r.title)}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>` : vid ? `<video class="acv-vbig" src="${e(vid)}" controls playsinline></video>` : "";
    else if (imgs.length) media = `<div class="acv-gal${imgs.length > 1 ? " multi" : ""}">${imgs.map(s => `<img src="${e(s)}" alt="" loading="lazy">`).join("")}</div>`;
    const info = [r.kind === "arte" && m.tec ? `🖌️ ${e(m.tec)}` : "", r.kind === "desenho" && m.mat ? `✏️ ${e(m.mat)}` : "", r.kind === "foto" && m.local ? `📍 ${e(m.local)}` : "", r.kind === "projeto" ? ST[m.st] || ST.andamento : "", r.kind === "conquista" && m.data ? `📅 ${dt(m.data)}` : "", `Adicionado em ${dt(r.created_at)}`].filter(Boolean);
    modalShell(`<div class="acv-view k-${r.kind}"><span class="acv-kind">${x.e} ${x.n}</span>${r.kind === "conquista" ? `<div class="acv-medal big">${e(m.e || "🏆")}</div>` : ""}<h2>${e(r.title || x.n)}</h2>
      ${media}${r.body ? `<div class="acv-body${r.kind === "texto" ? " txt" : ""}">${e(r.body).replace(/\n/g, "<br>")}</div>` : ""}
      ${(m.tags || []).length ? `<div class="acv-tags">${m.tags.map(t => `<i>${e(t)}</i>`).join("")}</div>` : ""}
      ${u && r.kind !== "video" ? `<a class="btn" href="${e(u)}" target="_blank" rel="noopener noreferrer">${r.kind === "projeto" ? "Ver projeto" : "Abrir link"} ↗ <small>${e(host(u))}</small></a>` : ""}
      ${u && r.kind === "video" && !y ? `<a class="btn ghost" href="${e(u)}" target="_blank" rel="noopener noreferrer">Abrir vídeo ↗</a>` : ""}
      <p class="muted acv-info">${info.join(" · ")}</p>
      ${S.own ? `<div class="pl-row acv-own"><button class="btn ghost sm" data-acv-pin="${r.id}">${r.pinned ? "Desafixar" : "📌 Fixar no topo"}</button><button class="btn ghost sm" data-acv-edit="${r.id}">✏️ Editar</button><button class="btn ghost sm danger" data-acv-del="${r.id}">🗑️ Apagar</button></div>` : ""}</div>`, true);
  }

  /* ---------- criar / editar ---------- */
  let F = null;
  function pickKind() {
    modalShell(`<h2>Adicionar ao acervo</h2><p class="sub">Fica só no seu perfil, separado do feed.</p><div class="acv-pick">${Object.entries(K).map(([k, x]) => `<button data-acv-new="${k}"><span>${x.e}</span><b>${x.n}</b><small>${x.d}</small></button>`).join("")}</div>`);
  }
  function form(kind, r) {
    F = { kind, id: r ? r.id : null, media: r ? (r.media || []).slice() : [], old: r ? (r.media || []).slice() : [] };
    const m = (r && r.meta) || {}, x = K[kind], v = k => e(r ? r[k] || "" : ""), needImg = ["foto", "arte", "desenho"].includes(kind);
    const fields = {
      foto: `<label>Legenda<input name="title" maxlength="100" value="${v("title")}" placeholder="Ex.: pôr do sol na praia"></label><label>Local (opcional)<input name="local" maxlength="60" value="${e(m.local || "")}"></label>`,
      video: `<label>Título<input name="title" maxlength="100" required value="${v("title")}"></label><label>Link do YouTube (ou envie um vídeo de até 60 s)<input name="url" type="url" maxlength="500" value="${v("url")}" placeholder="https://youtube.com/…"></label><label>Descrição<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      arte: `<label>Nome da obra<input name="title" maxlength="100" required value="${v("title")}"></label><label>Técnica<input name="tec" maxlength="40" value="${e(m.tec || "")}" placeholder="Ex.: arte digital, aquarela, edição" list="acv-tec"><datalist id="acv-tec"><option>Arte digital</option><option>Pintura</option><option>Aquarela</option><option>Edição de foto</option><option>Pixel art</option><option>3D</option><option>Colagem</option></datalist></label><label>Sobre a obra<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      desenho: `<label>Título<input name="title" maxlength="100" value="${v("title")}"></label><label>Material<input name="mat" maxlength="40" value="${e(m.mat || "")}" placeholder="Ex.: lápis, caneta, giz" list="acv-mat"><datalist id="acv-mat"><option>Lápis</option><option>Caneta</option><option>Lápis de cor</option><option>Marcador</option><option>Carvão</option><option>Tablet</option></datalist></label><label>Comentário<textarea name="body" maxlength="1000" rows="2">${v("body")}</textarea></label>`,
      projeto: `<label>Nome do projeto<input name="title" maxlength="100" required value="${v("title")}"></label><label>Situação<select name="st">${Object.entries(ST).map(([k, n]) => `<option value="${k}"${(m.st || "andamento") === k ? " selected" : ""}>${n}</option>`).join("")}</select></label><label>O que é<textarea name="body" maxlength="2000" rows="4">${v("body")}</textarea></label><label>Tags (separe por vírgula)<input name="tags" maxlength="120" value="${e((m.tags || []).join(", "))}" placeholder="Ex.: site, jogo, escola"></label><label>Link (opcional)<input name="url" type="url" maxlength="500" value="${v("url")}" placeholder="https://"></label>`,
      link: `<label>Endereço<input name="url" type="url" maxlength="500" required value="${v("url")}" placeholder="https://"></label><label>Título<input name="title" maxlength="100" value="${v("title")}" placeholder="Ex.: meu canal"></label><label>Por que vale a pena<textarea name="body" maxlength="500" rows="2">${v("body")}</textarea></label>`,
      texto: `<label>Título<input name="title" maxlength="100" required value="${v("title")}"></label><label>Texto<textarea name="body" maxlength="4000" rows="10" required>${v("body")}</textarea></label>`,
      conquista: `<div class="acv-erow"><label class="acv-em">Ícone<input name="e" maxlength="4" value="${e(m.e || "🏆")}"></label><label>Conquista<input name="title" maxlength="100" required value="${v("title")}" placeholder="Ex.: passei no vestibular"></label></div><div class="acv-erow"><label>Quando<input name="data" type="date" value="${e(m.data || "")}"></label></div><div class="acv-emos">${["🏆", "🥇", "🎓", "📜", "⚽", "🎮", "🎸", "💪", "🚗", "✈️", "💼", "❤️"].map(x => `<button type="button" data-acv-emo="${x}">${x}</button>`).join("")}</div><label>Conte mais<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
    };
    const up = ["foto", "arte", "desenho", "projeto", "video"].includes(kind);
    modalShell(`<form class="acv-form" data-acv-form><h2>${x.e} ${r ? "Editar" : ["video", "desenho", "projeto", "link", "texto"].includes(kind) ? "Novo" : "Nova"} ${x.n.toLowerCase()}</h2>
      ${up ? `<div class="acv-up" id="acv-up"></div><button type="button" class="btn ghost sm" data-acv-file>${kind === "video" ? "🎬 Escolher vídeo (até 60 s)" : kind === "projeto" ? "🖼️ Imagem de capa" : "🖼️ Escolher imagens (até 8)"}</button>${needImg ? `<small class="muted"> obrigatório</small>` : ""}` : ""}
      ${fields[kind]}<div class="pl-row"><button class="btn" type="submit">${r ? "Salvar" : "Adicionar ao acervo"}</button><button class="btn ghost" type="button" data-close>Cancelar</button></div>
      <p class="muted acv-note">Quem vê: você, seus amigos e, se o seu perfil for público, qualquer pessoa com o link. Só poste o que é seu ou que você tem direito de mostrar.</p></form>`);
    drawUp();
  }
  function drawUp() { const b = document.getElementById("acv-up"); if (!b || !F) return; b.innerHTML = F.media.map((u, i) => `<span>${isVid(u) || u.startsWith("blob:v") ? `<video src="${e(u)}" muted playsinline></video>` : `<img src="${e(u)}" alt="">`}<button type="button" data-acv-rm="${i}" aria-label="Tirar">✕</button></span>`).join("") }
  async function addFiles() {
    const kind = F.kind, i = document.createElement("input"); i.type = "file"; i.hidden = true;
    i.accept = kind === "video" ? "video/*" : "image/*"; if (!["video", "projeto"].includes(kind)) i.multiple = true;
    document.body.append(i);
    const files = await new Promise(res => { i.onchange = () => res([...i.files]); i.oncancel = () => res([]); i.click() }); i.remove();
    if (!files.length) return;
    try {
      if (kind === "video") {
        if (typeof mdPrepVideo !== "function") return toast("Envio de vídeo indisponível neste navegador.");
        const b = await mdPrepVideo(files[0], 60); if (!b) return; toast("Enviando vídeo…");
        F.media = [await hmUpload(b)];
      } else {
        const max = kind === "projeto" ? 1 : 8, room = max - F.media.length; if (room <= 0) return toast(`Máximo de ${max} imagem${max > 1 ? "s" : ""}.`);
        if (kind === "projeto") F.media = [];
        toast("Enviando…");
        for (const f of files.slice(0, kind === "projeto" ? 1 : room)) { const b = await hmResize(f, 1600); F.media.push(await hmUpload(b)) }
      }
      drawUp();
    } catch (x) { toast(x && x.message && /limite/.test(x.message) ? x.message : "Não consegui enviar. Tente de novo.") }
  }
  async function submit(f) {
    if (S.busy) return; const fd = new FormData(f), g = k => String(fd.get(k) || "").trim(), kind = F.kind;
    if (["foto", "arte", "desenho"].includes(kind) && !F.media.length) return toast("Escolha pelo menos uma imagem.");
    if (kind === "video" && !F.media.length && !ytId(g("url"))) return toast("Envie um vídeo ou cole um link do YouTube.");
    const url = g("url"); if (url && !/^https?:\/\//i.test(url)) return toast("O link precisa começar com https://");
    const meta = {};
    if (kind === "foto" && g("local")) meta.local = g("local").slice(0, 60);
    if (kind === "arte" && g("tec")) meta.tec = g("tec").slice(0, 40);
    if (kind === "desenho" && g("mat")) meta.mat = g("mat").slice(0, 40);
    if (kind === "projeto") { meta.st = ST[g("st")] ? g("st") : "andamento"; const t = g("tags").split(",").map(s => s.trim()).filter(Boolean).slice(0, 8).map(s => s.slice(0, 20)); if (t.length) meta.tags = t }
    if (kind === "conquista") { meta.e = (g("e") || "🏆").slice(0, 4); if (/^\d{4}-\d{2}-\d{2}$/.test(g("data"))) meta.data = g("data") }
    const row = { kind, title: g("title").slice(0, 100), body: g("body").slice(0, 4000), url: url || null, media: F.media, meta };
    if (!row.title && kind === "link") row.title = host(url);
    S.busy = true;
    try {
      if (F.id) { const { error } = await sb.from("acervo").update(row).eq("id", F.id); if (error) throw error; Object.assign(S.rows.find(r => r.id === F.id) || {}, row); F.old.filter(u => !F.media.includes(u)).forEach(u => typeof hmRemoveFile === "function" && hmRemoveFile(u)) }
      else { const { data, error } = await sb.from("acervo").insert(row).select().single(); if (error) throw error; S.rows.unshift(data); S.rows.sort((a, b) => (b.pinned - a.pinned) || 0) }
      closeModal(); draw(); toast(F.id ? "Salvo." : "Adicionado ao seu acervo! ✨"); F = null;
    } catch (x) { toast(/schema cache|does not exist/i.test(x.message || "") ? "Falta rodar o SQL do acervo no Supabase." : "Não consegui salvar. Tente de novo.") }
    S.busy = false;
  }

  document.addEventListener("click", async ev => {
    const t = ev.target; let b;
    if ((b = t.closest("[data-acv-f]")) && S.el && S.el.contains(b)) { S.f = b.dataset.acvF; return draw() }
    if ((b = t.closest("[data-acv-open]"))) { return view(b.dataset.acvOpen) }
    if (!S.own) return;
    if (t.closest("[data-acv-add]")) return pickKind();
    if ((b = t.closest("[data-acv-new]"))) return form(b.dataset.acvNew);
    if (t.closest("[data-acv-file]")) return addFiles();
    if ((b = t.closest("[data-acv-rm]")) && F) { F.media.splice(+b.dataset.acvRm, 1); return drawUp() }
    if ((b = t.closest("[data-acv-emo]"))) { const i = b.closest("form").querySelector("[name=e]"); if (i) i.value = b.dataset.acvEmo; return }
    if ((b = t.closest("[data-acv-edit]"))) { const r = S.rows.find(x => x.id === b.dataset.acvEdit); if (r) form(r.kind, r); return }
    if ((b = t.closest("[data-acv-pin]"))) { const r = S.rows.find(x => x.id === b.dataset.acvPin); if (!r) return; const { error } = await sb.from("acervo").update({ pinned: !r.pinned }).eq("id", r.id); if (error) return toast("Não consegui."); r.pinned = !r.pinned; S.rows.sort((a, c) => (c.pinned - a.pinned) || (new Date(c.created_at) - new Date(a.created_at))); closeModal(); draw(); return }
    if ((b = t.closest("[data-acv-del]"))) { if (!confirm("Apagar este item do acervo?")) return; const r = S.rows.find(x => x.id === b.dataset.acvDel); const { error } = await sb.from("acervo").delete().eq("id", r.id); if (error) return toast("Não consegui apagar."); (r.media || []).forEach(u => typeof hmRemoveFile === "function" && hmRemoveFile(u)); S.rows = S.rows.filter(x => x !== r); closeModal(); draw(); toast("Apagado."); return }
  });
  document.addEventListener("submit", ev => { const f = ev.target.closest && ev.target.closest("[data-acv-form]"); if (!f) return; ev.preventDefault(); submit(f) });
  window.ACV = { mount, K, _S: S };
})();
