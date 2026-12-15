/* Pacote Enzola — Enzola Drive: pastas e arquivos na nuvem (Supabase Storage, bucket privado "drive", pasta de cada pessoa = id dela).
   Pastas vazias guardam um arquivo ".pasta". A pasta ".enzola" é interna (Enzola Docs) e fica escondida. Limite por pessoa: PK_QUOTA. */
(function () {
  const dv = { path: [], items: [], busy: false, view: lsGet("pk-dv-view") || "grid", sort: lsGet("pk-dv-sort") || "name", q: "", used: null, thumbs: {}, ups: [] };
  const B = () => sb.storage.from("drive");
  const pre = (p = dv.path) => [user.id, ...p.map(pkKey)].join("/");
  const ICON = (n, m) => { const e = (n.split(".").pop() || "").toLowerCase(); m = m || ""; return /^image/.test(m) || /^(png|jpe?g|gif|webp|svg|heic|bmp)$/.test(e) ? "🖼️" : /^video/.test(m) || /^(mp4|webm|mov|mkv|avi)$/.test(e) ? "🎞️" : /^audio/.test(m) || /^(mp3|wav|ogg|m4a|aac)$/.test(e) ? "🎵" : e === "pdf" ? "📕" : /^(docx?|odt|rtf)$/.test(e) ? "📘" : /^(xlsx?|ods|csv)$/.test(e) ? "📗" : /^(pptx?|odp)$/.test(e) ? "📙" : /^(zip|rar|7z)$/.test(e) ? "🗜️" : /^(txt|md|json|html?)$/.test(e) ? "📄" : "📎" };
  const kind = (n, m) => { const i = ICON(n, m); return i === "🖼️" ? "img" : i === "🎞️" ? "video" : i === "🎵" ? "audio" : i === "📕" ? "pdf" : i === "📄" ? "text" : "" };
  async function list(prefix) {
    const out = []; let off = 0;
    for (; ;) { const r = await B().list(prefix, { limit: 1000, offset: off, sortBy: { column: "name", order: "asc" } }); if (r.error) throw r.error; out.push(...r.data); if (r.data.length < 1000) break; off += 1000 }
    return out;
  }
  /* todos os arquivos dentro de uma pasta (para apagar/mover/somar) */
  async function walk(prefix, depth = 0, acc = []) {
    const l = await list(prefix);
    for (const o of l) { const p = `${prefix}/${o.name}`; if (o.id) acc.push({ path: p, size: (o.metadata && o.metadata.size) || 0, name: o.name, meta: o.metadata }); else if (depth < 12) await walk(p, depth + 1, acc) }
    return acc;
  }
  async function usage() { try { const a = await walk(user.id); dv.used = a.reduce((s, x) => s + x.size, 0); dv.all = a } catch (e) { dv.used = null } paintUse() }
  function paintUse() { const u = $("#dv-use"); if (!u) return; if (dv.used == null) { u.innerHTML = ""; return } const p = Math.min(100, dv.used / PK_QUOTA * 100); u.innerHTML = `<div class="dv-ub"><i style="width:${p}%"></i></div><small>${pkSize(dv.used)} de ${pkSize(PK_QUOTA)} usados</small>` }
  async function load() {
    const el = $("#dv-list"); if (!el) return;
    el.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Carregando…</div>`;
    try {
      const l = await list(pre());
      dv.items = l.filter(o => o.name !== ".pasta" && o.name !== ".emptyFolderPlaceholder" && !(dv.path.length === 0 && o.name === ".enzola")).map(o => ({ key: o.name, name: pkUnkey(o.name), folder: !o.id, size: (o.metadata && o.metadata.size) || 0, mime: (o.metadata && o.metadata.mimetype) || "", at: o.updated_at || o.created_at }));
      paint(); thumbs();
    } catch (e) { el.innerHTML = `<p class="muted pk-err">${/bucket|not found/i.test(e.message || "") ? "O Drive ainda não está ativado no servidor." : "Não consegui abrir a pasta: " + esc(e.message || e)}</p>` }
  }
  async function thumbs() {
    const imgs = dv.items.filter(i => !i.folder && kind(i.name, i.mime) === "img" && i.size < 4e6 && !dv.thumbs[pre() + "/" + i.key]).slice(0, 60);
    if (!imgs.length) return;
    const r = await B().createSignedUrls(imgs.map(i => pre() + "/" + i.key), 3600); if (r.error) return;
    r.data.forEach(d => { if (d.signedUrl) dv.thumbs[d.path] = d.signedUrl });
    paint();
  }
  function sorted() {
    const q = pkUnkey(dv.q).toLowerCase(), it = dv.items.filter(i => !q || i.name.toLowerCase().includes(q));
    const f = (a, b) => dv.sort === "size" ? b.size - a.size : dv.sort === "date" ? String(b.at).localeCompare(String(a.at)) : a.name.localeCompare(b.name, "pt", { numeric: true });
    return [...it.filter(i => i.folder).sort((a, b) => a.name.localeCompare(b.name, "pt")), ...it.filter(i => !i.folder).sort(f)];
  }
  const when = d => { try { return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) } catch (e) { return "" } };
  function paint() {
    const el = $("#dv-list"); if (!el) return;
    const it = sorted();
    if (!it.length) { el.innerHTML = `<div class="dv-empty"><span>📂</span><b>${dv.q ? "Nada encontrado aqui" : "Pasta vazia"}</b><small>${dv.q ? "Tente outro nome." : "Envie arquivos ou crie uma pasta. Dá para arrastar arquivos para cá."}</small></div>`; return }
    el.className = "dv-list " + dv.view;
    el.innerHTML = it.map((i, n) => { const full = pre() + "/" + i.key, th = dv.thumbs[full]; return `<div class="dv-it${i.folder ? " fd" : ""}" data-dv-open="${n}" role="button" tabindex="0">
      <span class="dv-th">${th ? `<img src="${esc(th)}" alt="" loading="lazy">` : i.folder ? "📁" : ICON(i.name, i.mime)}</span>
      <span class="dv-nm"><b title="${esc(i.name)}">${esc(i.name)}</b><small>${i.folder ? "Pasta" : pkSize(i.size) + (i.at ? " · " + when(i.at) : "")}</small></span>
      <button class="iconbtn dv-more" data-dv-menu="${n}" aria-label="Opções de ${esc(i.name)}">⋯</button></div>` }).join("");
    dv.shown = it;
  }
  function crumbs() {
    const c = $("#dv-crumbs"); if (!c) return;
    c.innerHTML = `<button data-dv-go="0">☁️ Meu Drive</button>${dv.path.map((p, i) => `<span>›</span><button data-dv-go="${i + 1}">${esc(p)}</button>`).join("")}`;
  }
  function go(path) { dv.path = path; dv.q = ""; const s = $("#dv-q"); if (s) s.value = ""; crumbs(); load() }
  /* ---- ações ---- */
  async function newFolder() {
    const n = await pkAsk("Nova pasta", "", "Criar", "Nome da pasta"); if (!n) return;
    const nm = pkSafeName(n); if (dv.items.some(i => i.folder && i.name.toLowerCase() === nm.toLowerCase())) { toast("Já existe uma pasta com esse nome."); return }
    const r = await B().upload(`${pre()}/${pkKey(nm)}/.pasta`, new Blob(["."], { type: "text/plain" }), { upsert: true });
    if (r.error) { toast("Não deu para criar a pasta: " + r.error.message); return }
    toast("📁 Pasta criada."); load();
  }
  async function upload(files) {
    files = [...files]; if (!files.length) return;
    if (dv.used == null) await usage();
    let room = PK_QUOTA - (dv.used || 0), ok = 0;
    const box = $("#dv-ups");
    for (const f of files) {
      if (f.size > PK_MAXFILE) { toast(`“${f.name}” passa de ${pkSize(PK_MAXFILE)}.`); continue }
      if (f.size > room) { toast("Seu Drive está cheio. Apague alguma coisa para liberar espaço."); break }
      const row = document.createElement("div"); row.className = "dv-up"; row.innerHTML = `<span class="hub-spin"></span><b>${esc(f.name)}</b><small>${pkSize(f.size)}</small>`; if (box) box.appendChild(row);
      try { await pkDriveUp(f, f.name, dv.path.join("/")); ok++; room -= f.size; row.innerHTML = `✅ <b>${esc(f.name)}</b><small>enviado</small>`; setTimeout(() => row.remove(), 2500) }
      catch (e) { row.innerHTML = `⚠️ <b>${esc(f.name)}</b><small>${esc(e.message)}</small>`; setTimeout(() => row.remove(), 6000) }
    }
    if (ok) { toast(`☁️ ${ok} arquivo${ok > 1 ? "s" : ""} enviado${ok > 1 ? "s" : ""}.`); dv.used = null; load(); usage() }
  }
  async function signed(i, dl, secs = 3600) { const r = await B().createSignedUrl(pre() + "/" + i.key, secs, dl ? { download: i.name } : undefined); if (r.error) throw r.error; return r.data.signedUrl }
  async function open(i) {
    if (i.folder) { go([...dv.path, i.name]); return }
    const k = kind(i.name, i.mime); let url; try { url = await signed(i) } catch (e) { toast("Não consegui abrir o arquivo."); return }
    let body = "";
    if (k === "img") body = `<img src="${esc(url)}" alt="" class="dv-pv">`;
    else if (k === "video") body = `<video src="${esc(url)}" controls playsinline class="dv-pv"></video>`;
    else if (k === "audio") body = `<audio src="${esc(url)}" controls class="dv-pa"></audio>`;
    else if (k === "pdf") body = `<iframe src="${esc(url)}" class="dv-pf" title="${esc(i.name)}"></iframe>`;
    else if (k === "text" && i.size < 400000) { try { const t = await (await fetch(url)).text(); body = `<pre class="dv-pt">${esc(t.slice(0, 200000))}</pre>` } catch (e) { } }
    if (!body) body = `<div class="dv-empty"><span>${ICON(i.name, i.mime)}</span><b>Sem prévia para este tipo</b><small>Baixe para abrir no aparelho.</small></div>`;
    modalShell(`<h2 class="dv-mt">${ICON(i.name, i.mime)} ${esc(i.name)}</h2><p class="muted">${pkSize(i.size)}${i.at ? " · " + when(i.at) : ""}</p>${body}
      <div class="cg-menu-a"><button class="btn ghost" data-dv-act="share">🔗 Link</button><button class="btn ghost" data-dv-act="rename">✏️ Renomear</button><button class="btn" data-dv-act="dl">⬇️ Baixar</button></div>`, true);
    dv.modal = i;
  }
  async function download(i) { try { const u = await signed(i, true, 120); const a = document.createElement("a"); a.href = u; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove() } catch (e) { toast("Não deu para baixar.") } }
  async function share(i) {
    try { const u = await signed(i, false, 7 * 86400); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast("🔗 Link copiado! Vale por 7 dias."), () => pkAsk("Link (vale 7 dias)", u, "Fechar")) } catch (e) { toast("Não deu para criar o link.") }
  }
  async function moveAll(from, to) {   // move um arquivo ou tudo dentro de uma pasta
    const files = await walk(from); if (!files.length) { const r = await B().move(from, to); if (r.error) throw r.error; return }
    for (const f of files) { const r = await B().move(f.path, to + f.path.slice(from.length)); if (r.error) throw r.error }
  }
  async function rename(i) {
    const n = await pkAsk(i.folder ? "Renomear pasta" : "Renomear arquivo", i.name); if (!n || n === i.name) return;
    const nm = pkSafeName(n); if (dv.items.some(x => x !== i && x.name.toLowerCase() === nm.toLowerCase())) { toast("Já existe um item com esse nome aqui."); return }
    try { toast("✏️ Renomeando…"); if (i.folder) await moveAll(pre() + "/" + i.key, pre() + "/" + pkKey(nm)); else { const r = await B().move(pre() + "/" + i.key, pre() + "/" + pkKey(nm)); if (r.error) throw r.error } toast("Pronto."); closeModal(); load() } catch (e) { toast("Não deu para renomear: " + (e.message || e)) }
  }
  async function folders() {   // lista de todas as pastas (para mover)
    const out = [[]], rec = async (p, d) => { const l = await list([user.id, ...p.map(pkKey)].join("/")); for (const o of l) if (!o.id && !(p.length === 0 && o.name === ".enzola")) { const np = [...p, pkUnkey(o.name)]; out.push(np); if (d < 6) await rec(np, d + 1) } };
    await rec([], 0); return out;
  }
  async function move(i) {
    modalShell(`<h2>Mover “${esc(i.name)}”</h2><div id="dv-mv" class="dv-mv"><div class="hub-load"><span class="hub-spin"></span>Carregando pastas…</div></div>`);
    let fs; try { fs = await folders() } catch (e) { toast("Não consegui listar as pastas."); return }
    const src = [...dv.path, i.name].join("/");
    fs = fs.filter(p => { const s = p.join("/"); return !(i.folder && (s === src || s.startsWith(src + "/"))) && s !== dv.path.join("/") });
    const box = $("#dv-mv"); if (!box) return;
    box.innerHTML = fs.length ? fs.map((p, n) => `<button class="dv-mvo" data-dv-mv="${n}" style="padding-left:${12 + p.length * 14}px">${p.length ? "📁 " + esc(p[p.length - 1]) : "☁️ Meu Drive"}</button>`).join("") : `<p class="muted">Não há outra pasta. Crie uma primeiro.</p>`;
    box.onclick = async e => {
      const b = e.target.closest("[data-dv-mv]"); if (!b) return; const dest = fs[+b.dataset.dvMv];
      const to = [user.id, ...dest.map(pkKey), i.key].join("/");
      try { toast("📦 Movendo…"); await moveAll(pre() + "/" + i.key, to); closeModal(); toast("Movido para " + (dest.length ? dest[dest.length - 1] : "Meu Drive") + "."); load() } catch (er) { toast(/exist/i.test(er.message || "") ? "Já existe um item com esse nome lá." : "Não deu para mover.") }
    };
  }
  async function del(i) {
    if (!(await pkConfirm(i.folder ? "Apagar pasta?" : "Apagar arquivo?", i.folder ? `A pasta “${i.name}” e tudo o que está dentro dela serão apagados para sempre.` : `“${i.name}” será apagado para sempre.`, "Apagar"))) return;
    try {
      const paths = i.folder ? (await walk(pre() + "/" + i.key)).map(f => f.path) : [pre() + "/" + i.key];
      for (let k = 0; k < paths.length; k += 100) { const r = await B().remove(paths.slice(k, k + 100)); if (r.error) throw r.error }
      toast("🗑️ Apagado."); dv.used = null; load(); usage();
    } catch (e) { toast("Não deu para apagar.") }
  }
  function menu(i, btn) {
    document.querySelectorAll(".dv-pop").forEach(x => x.remove());
    const m = document.createElement("div"); m.className = "dv-pop"; m.innerHTML = `${i.folder ? `<button data-dvm="open">📂 Abrir</button>` : `<button data-dvm="open">👁️ Ver</button><button data-dvm="dl">⬇️ Baixar</button><button data-dvm="share">🔗 Copiar link</button>`}<button data-dvm="rename">✏️ Renomear</button><button data-dvm="move">📦 Mover</button><button data-dvm="del" class="dng">🗑️ Apagar</button>`;
    document.body.appendChild(m); const r = btn.getBoundingClientRect(); m.style.top = Math.min(innerHeight - m.offsetHeight - 8, r.bottom + 4) + "px"; m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + "px";
    m.onclick = e => { const b = e.target.closest("[data-dvm]"); if (!b) return; m.remove(); ({ open, dl: download, share, rename, move, del })[b.dataset.dvm](i) };
    setTimeout(() => document.addEventListener("pointerdown", function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener("pointerdown", h) } }), 0);
  }
  /* ---- tela ---- */
  function mount(el) {
    if (!user || !sb) { el.innerHTML = `<p class="muted pk-err">Entre na sua conta para usar o Drive.</p>`; return }
    el.innerHTML = `<div class="dv">
      <div class="dv-top"><div class="dv-crumbs" id="dv-crumbs"></div><div class="dv-use" id="dv-use"></div></div>
      <div class="dv-tools"><button class="btn" data-dv="up">⬆️ Enviar arquivos</button><button class="btn ghost" data-dv="folder">📁 Nova pasta</button>
        <label class="inp dv-q"><svg class="ic"><use href="#i-search"/></svg><input id="dv-q" placeholder="Procurar nesta pasta" autocomplete="off"></label>
        <select id="dv-sort" aria-label="Ordenar"><option value="name">Nome</option><option value="date">Mais recentes</option><option value="size">Maiores</option></select>
        <button class="iconbtn" data-dv="view" title="Mudar visualização" aria-label="Mudar visualização">${dv.view === "grid" ? "☰" : "▦"}</button></div>
      <div class="dv-ups" id="dv-ups"></div>
      <div class="dv-drop" id="dv-drop"><div id="dv-list" class="dv-list ${dv.view}"></div><div class="dv-dz">Solte os arquivos para enviar ☁️</div></div>
      <p class="muted dv-note">Seus arquivos ficam guardados na sua conta e só você vê (a não ser que você copie um link). Até ${pkSize(PK_MAXFILE)} por arquivo.</p></div>`;
    $("#dv-sort").value = dv.sort; crumbs(); load(); usage();
    const dz = $("#dv-drop");
    dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("on") });
    dz.addEventListener("dragleave", e => { if (!dz.contains(e.relatedTarget)) dz.classList.remove("on") });
    dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("on"); if (e.dataTransfer.files.length) upload(e.dataTransfer.files) });
  }
  document.addEventListener("click", async e => {
    if (!$(".dv") && !dv.modal) return;
    let b;
    if ((b = e.target.closest("[data-dv-menu]"))) { e.stopPropagation(); const i = dv.shown[+b.dataset.dvMenu]; if (i) menu(i, b); return }
    if ((b = e.target.closest("[data-dv-open]"))) { const i = dv.shown[+b.dataset.dvOpen]; if (i) open(i); return }
    if ((b = e.target.closest("[data-dv-go]"))) { go(dv.path.slice(0, +b.dataset.dvGo)); return }
    if ((b = e.target.closest("[data-dv-act]")) && dv.modal) { const i = dv.modal, a = b.dataset.dvAct; if (a === "dl") download(i); else if (a === "share") share(i); else if (a === "rename") rename(i); return }
    if ((b = e.target.closest("[data-dv]"))) {
      const a = b.dataset.dv;
      if (a === "up") upload(await pkPick("", true));
      else if (a === "folder") newFolder();
      else if (a === "view") { dv.view = dv.view === "grid" ? "list" : "grid"; lsSet("pk-dv-view", dv.view); b.textContent = dv.view === "grid" ? "☰" : "▦"; paint() }
    }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-dv-open]")) { e.preventDefault(); e.target.click() } });
  document.addEventListener("input", e => { if (e.target.id === "dv-q") { dv.q = e.target.value; paint() } });
  document.addEventListener("change", e => { if (e.target.id === "dv-sort") { dv.sort = e.target.value; lsSet("pk-dv-sort", dv.sort); paint() } });
  PK.drive = { mount, stop() { dv.modal = null; document.querySelectorAll(".dv-pop").forEach(x => x.remove()) }, walk };
})();
