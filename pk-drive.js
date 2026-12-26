/* Pacote Enzola — Enzola Drive: pastas e arquivos na nuvem (Supabase Storage, bucket privado "drive", pasta de cada pessoa = id dela).
   Pastas vazias guardam um arquivo ".pasta". As pastas ".enzola" (Docs, Slides e miniaturas) e ".lixeira" são internas e ficam escondidas. Limite por pessoa: PK_QUOTA. */
(function () {
  const dv = { path: [], items: [], busy: false, view: lsGet("pk-dv-view") || "grid", sort: lsGet("pk-dv-sort") || "name", q: "", used: null, thumbs: {}, all: [], vista: "", tipo: "", sel: null, minis: null, uid: "" };
  const OCULTA = [".enzola", ".lixeira"], LX = () => `${user.id}/.lixeira`;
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
    for (const o of l) { const p = `${prefix}/${o.name}`; if (o.id) acc.push({ path: p, size: (o.metadata && o.metadata.size) || 0, name: o.name, meta: o.metadata, at: o.updated_at || o.created_at }); else if (depth < 12) await walk(p, depth + 1, acc) }
    return acc;
  }
  /* tudo o que há no Drive: serve para o espaço usado, a busca em todas as pastas e os recentes */
  async function usage() {
    const uid = user.id; try { const a = await walk(uid); if (!user || user.id !== uid) return; dv.used = a.reduce((s, x) => s + x.size, 0); dv.lixo = a.filter(x => x.path.startsWith(LX() + "/")); dv.all = a.filter(x => x.name !== ".pasta" && x.name !== ".emptyFolderPlaceholder" && !OCULTA.some(o => x.path.startsWith(`${uid}/${o}/`))).map(x => item(x.path, { id: 1, name: x.name, metadata: x.meta, updated_at: x.at })) } catch (e) { dv.used = null }
    paintUse(); limpaLixo(); if (dv.q || dv.vista) { paint(); thumbs() }
  }
  const item = (full, o) => ({ key: o.name, full, dir: full.split("/").slice(1, -1).map(pkUnkey), name: pkUnkey(o.name), folder: !o.id, size: (o.metadata && o.metadata.size) || 0, mime: (o.metadata && o.metadata.mimetype) || "", at: o.updated_at || o.created_at });
  function paintUse() { const u = $("#dv-use"); if (!u) return; if (dv.used == null) { u.innerHTML = ""; return } const p = Math.min(100, dv.used / PK_QUOTA * 100); u.innerHTML = `<div class="dv-ub"><i style="width:${p}%"></i></div><small>${pkSize(dv.used)} de ${pkSize(PK_QUOTA)} usados</small>`; const b = document.querySelector('[data-dv-v="lixo"]'); if (b) b.textContent = `Lixeira${dv.lixo && dv.lixo.length ? ` (${lixos().length})` : ""}` }
  async function load() {
    const el = $("#dv-list"); if (!el) return; const at = pre();
    el.className = "dv-list"; el.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Carregando…</div>`;
    try {
      const l = await list(at); if (at !== pre()) return;
      dv.items = l.filter(o => o.name !== ".pasta" && o.name !== ".emptyFolderPlaceholder" && !(dv.path.length === 0 && OCULTA.includes(o.name))).map(o => item(at + "/" + o.name, o));
      paint(); thumbs();
    } catch (e) { el.innerHTML = `<div class="dv-empty"><b>${/bucket|not found/i.test(e.message || "") ? "O Drive ainda não está ativado no servidor." : "Não consegui abrir a pasta."}</b><button class="btn ghost sm" data-dv="re">Tentar de novo</button></div>` }
  }
  /* favoritos: vão junto com a conta */
  const favs = () => (profile && profile.settings && profile.settings.dvFav) || lsGet("pk-dv-fav") || [];
  function favTroca(f) { const L = favs(), n = L.includes(f) ? L.filter(x => x !== f) : [f, ...L].slice(0, 60); lsSet("pk-dv-fav", n); if (profile) { profile.settings = { ...(profile.settings || {}), dvFav: n }; try { saveProfile({ settings: profile.settings }) } catch (e) { } } return n.includes(f) }
  function favMuda(de, para) { const L = favs(); if (!L.some(x => x === de || x.startsWith(de + "/"))) return; const n = L.map(x => x === de || x.startsWith(de + "/") ? (para ? para + x.slice(de.length) : "") : x).filter(Boolean); lsSet("pk-dv-fav", n); if (profile) { profile.settings = { ...(profile.settings || {}), dvFav: n }; try { saveProfile({ settings: profile.settings }) } catch (e) { } } }
  /* miniaturas: uma versão pequena de cada foto fica guardada em .enzola/mini, para não baixar a foto inteira toda vez */
  const hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) }, MINI = () => `${user.id}/.enzola/mini`, mini = i => hash(i.full + "|" + i.size) + ".jpg";
  async function encolhe(blob) { const u = URL.createObjectURL(blob); try { const im = await PKU.foto(u), k = Math.min(1, 280 / Math.min(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(r, "image/jpeg", .75)) } finally { URL.revokeObjectURL(u) } }
  async function guardaMini(i, blob) { try { const m = await encolhe(blob); if (!m) return; dv.thumbs[i.full] = URL.createObjectURL(m); const r = await B().upload(`${MINI()}/${mini(i)}`, m, { upsert: true, contentType: "image/jpeg", cacheControl: "31536000" }); if (!r.error && dv.minis) dv.minis.add(mini(i)) } catch (e) { } }
  const poeMini = i => { const u = dv.thumbs[i.full], n = [...document.querySelectorAll("[data-dv-f]")].find(x => x.dataset.dvF === i.full); if (u && n) n.querySelector(".dv-th").innerHTML = `<img src="${esc(u)}" alt="" loading="lazy">` };
  async function thumbs() {
    const my = dv.nT = (dv.nT || 0) + 1, imgs = (dv.shown || []).filter(i => !i.folder && kind(i.name, i.mime) === "img" && !dv.thumbs[i.full]).slice(0, 80); if (!imgs.length) return;
    try { if (!dv.minis) dv.minis = new Set((await list(MINI())).map(o => o.name)) } catch (e) { dv.minis = new Set() }
    const tem = imgs.filter(i => dv.minis.has(mini(i))), falta = imgs.filter(i => !dv.minis.has(mini(i)) && i.size < 12e6).slice(0, 24);
    if (tem.length) { const r = await B().createSignedUrls(tem.map(i => `${MINI()}/${mini(i)}`), 3600); if (!r.error) r.data.forEach((d, k) => { if (d.signedUrl) { dv.thumbs[tem[k].full] = d.signedUrl; poeMini(tem[k]) } }) }
    for (const i of falta) { if (my !== dv.nT || !$(".dv")) return; const r = await B().download(i.full).then(x => x, () => ({ error: 1 })); if (r.error || !r.data) continue; await guardaMini(i, r.data); poeMini(i) }   // só na primeira vez de cada foto
  }
  const DOCK = { img: "Fotos", video: "Vídeos", audio: "Áudios", doc: "Documentos", out: "Outros" }, tipoDe = i => { const k = kind(i.name, i.mime); return k === "img" || k === "video" || k === "audio" ? k : k || /\.(docx?|xlsx?|pptx?|odt|ods|odp|csv|rtf)$/i.test(i.name) ? "doc" : "out" };
  function sorted() {
    const q = norm(dv.q), F = favs(), todos = !!(q || dv.vista || dv.tipo); let it = dv.vista === "lixo" ? lixos() : todos ? [...(dv.vista === "fav" || q ? dv.items.filter(i => i.folder) : []), ...(dv.all || [])] : dv.items;
    if (dv.vista === "fav") { const P = F.filter(f => !(dv.all || []).some(i => i.full === f)).map(f => item(f, { name: f.split("/").pop() })); it = [...P, ...(dv.all || []).filter(i => F.includes(i.full))] }
    if (q) it = it.filter(i => norm(i.name).includes(q)); if (dv.tipo) it = it.filter(i => !i.folder && tipoDe(i) === dv.tipo);
    if (dv.vista === "rec") return it.filter(i => !i.folder).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 40); if (dv.vista === "lixo") return it;
    const f = (a, b) => dv.sort === "size" ? b.size - a.size : dv.sort === "date" ? String(b.at).localeCompare(String(a.at)) : a.name.localeCompare(b.name, "pt", { numeric: true });
    return [...it.filter(i => i.folder).sort((a, b) => a.name.localeCompare(b.name, "pt")), ...it.filter(i => !i.folder).sort(f)];
  }
  const when = d => { try { return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) } catch (e) { return "" } };
  function paint() {
    const el = $("#dv-list"); if (!el) return;
    const it = dv.shown = sorted(), S = dv.sel, F = favs(), fora = !!(dv.q || dv.vista || dv.tipo); barra();
    if (!it.length) { el.className = "dv-list"; const M = dv.q || dv.tipo ? ["Nada encontrado", "Procurei em todas as pastas."] : dv.vista === "fav" ? ["Nenhum favorito", "Toque em ⋯ num arquivo e escolha Favoritar."] : dv.vista === "rec" ? ["Nenhum arquivo ainda", ""] : dv.vista === "lixo" ? ["A lixeira está vazia", ""] : ["Pasta vazia", matchMedia("(pointer:coarse)").matches ? "Envie arquivos ou crie uma pasta." : "Envie arquivos, crie uma pasta ou arraste arquivos para cá."]; el.innerHTML = `<div class="dv-empty"><b>${M[0]}</b><small>${M[1]}</small></div>`; return }
    el.className = "dv-list " + dv.view + (S ? " selec" : "");
    el.innerHTML = it.map((i, n) => { const th = dv.thumbs[i.full], on = S && S.has(i.full), onde = fora && i.dir ? (i.dir.length ? i.dir.join(" › ") : "Meu Drive") + " · " : ""; return `<div class="dv-it${i.folder ? " fd" : ""}${on ? " on" : ""}" data-dv-open="${n}" data-dv-f="${esc(i.full)}" role="button" tabindex="0"${S ? ` aria-pressed="${on}"` : ""}>
      <span class="dv-th">${th ? `<img src="${esc(th)}" alt="" loading="lazy">` : i.folder ? "📁" : ICON(i.name, i.mime)}</span>
      <span class="dv-nm"><b title="${esc(i.name)}">${F.includes(i.full) ? "★ " : ""}${esc(i.name)}</b><small>${i.lx ? "Apagado em " + when(i.lx) : i.folder ? "Pasta" : onde + pkSize(i.size) + (i.at && !onde ? " · " + when(i.at) : "")}</small></span>
      ${S ? `<span class="dv-ck" aria-hidden="true">${on ? "✓" : ""}</span>` : i.lx ? `<button class="btn ghost sm" data-dv-volta="${n}">Restaurar</button>` : `<button class="iconbtn dv-more" data-dv-menu="${n}" aria-label="Opções de ${esc(i.name)}">⋯</button>`}</div>` }).join("");
  }
  /* barra da seleção */
  function barra() {
    const b = $("#dv-selb"); if (!b) return; const S = dv.sel; b.hidden = !S && dv.vista !== "lixo"; if (dv.vista === "lixo" && !S) { b.innerHTML = `<span>Ficam aqui por 30 dias.</span>${lixos().length ? `<button class="btn ghost sm" data-dv="esvazia">Esvaziar</button>` : ""}`; return }
    if (S) b.innerHTML = `<b>${S.size} ${S.size === 1 ? "selecionado" : "selecionados"}</b><button class="btn ghost sm" data-dv="stodos">Todos</button><button class="btn ghost sm" data-dv="smove" ${S.size ? "" : "disabled"}>Mover</button><button class="btn ghost sm" data-dv="sbaixa" ${S.size ? "" : "disabled"}>Baixar</button><button class="btn ghost sm" data-dv="sapaga" ${S.size ? "" : "disabled"}>Apagar</button><button class="iconbtn" data-dv="sel" aria-label="Sair da seleção">✕</button>`;
  }
  function crumbs() {
    const c = $("#dv-crumbs"); if (!c) return;
    c.innerHTML = `<button data-dv-go="0">Meu Drive</button>${dv.path.map((p, i) => `<span>›</span><button data-dv-go="${i + 1}">${esc(p)}</button>`).join("")}`;
  }
  function vistas() { document.querySelectorAll("[data-dv-v]").forEach(b => b.classList.toggle("on", b.dataset.dvV === dv.vista)); const t = $(".dv"); if (t) t.classList.toggle("fora", !!dv.vista) }
  /* ---- lixeira: o que é apagado vai para .lixeira/<quando>/<caminho original> e some depois de 30 dias ---- */
  function lixos() { const m = {}; (dv.lixo || []).forEach(x => { const r = x.path.slice(LX().length + 1).split("/"), at = +r[0]; if (!at) return; const nv = parseInt(r[1], 10) || 1, k = r.slice(0, 2 + nv).join("/"); (m[k] = m[k] || { full: `${LX()}/${k}`, lx: at, orig: r.slice(2, 2 + nv), size: 0, n: 0 }); m[k].size += x.size; m[k].n++; if (r.length > 2 + nv) m[k].folder = true }); return Object.values(m).map(x => ({ ...x, key: x.orig[x.orig.length - 1], name: pkUnkey(x.orig[x.orig.length - 1] || "arquivo"), dir: null, mime: "" })).sort((a, b) => b.lx - a.lx) }
  async function limpaLixo() { const lim = Date.now() - 30 * 864e5, v = (dv.lixo || []).filter(x => +x.path.slice(LX().length + 1).split("/")[0] < lim).map(x => x.path); if (!v.length) return; for (let k = 0; k < v.length; k += 100) await B().remove(v.slice(k, k + 100)).catch(() => { }); dv.lixo = dv.lixo.filter(x => !v.includes(x.path)); paintUse() }
  async function paraLixo(L) {
    const at = Date.now(), feito = []; try { for (const i of L) { const o = i.full.slice(user.id.length + 1), d = `${LX()}/${at}/${o.split("/").length}/${o}`; await moveAll(i.full, d); feito.push([d, i.full]) } } catch (e) { toast("Não deu para apagar tudo. Tente de novo.") }
    dv.sel = null; await load(); usage(); if (!feito.length) return; PKU.undo(feito.length === 1 ? `“${L[0].name}” foi para a lixeira.` : `${feito.length} itens foram para a lixeira.`, async () => { try { for (const [d, o] of feito) await moveAll(d, o); toast("De volta ao lugar.") } catch (e) { toast("Não deu para desfazer. O arquivo está na lixeira.") } load(); usage() });
  }
  function go(path) { dv.path = path; dv.q = ""; dv.vista = ""; dv.tipo = ""; dv.sel = null; const t = $("#dv-tipo"); if (t) t.value = ""; vistas(); const s = $("#dv-q"); if (s) s.value = ""; crumbs(); load() }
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
      const row = document.createElement("div"); row.className = "dv-up"; row.innerHTML = `<b>${esc(f.name)}</b><small>0%</small><i class="dv-ub"><i></i></i>`; if (box) box.appendChild(row); const pc = row.querySelector("small"), br = row.querySelector(".dv-ub i");
      try {
        const p = await pkDriveUp(f, f.name, dv.path.join("/"), v => { pc.textContent = Math.round(v * 100) + "%"; br.style.width = v * 100 + "%" }); ok++; room -= f.size; pc.textContent = "enviado ✓"; br.style.width = "100%"; setTimeout(() => row.remove(), 2000);
        if (kind(f.name, f.type) === "img") await guardaMini({ full: p, size: f.size }, f);
      } catch (e) { pc.textContent = e.message; row.classList.add("ruim"); setTimeout(() => row.remove(), 8000) }
    }
    if (ok) { toast(`☁️ ${ok} arquivo${ok > 1 ? "s" : ""} enviado${ok > 1 ? "s" : ""}.`); dv.used = null; load(); usage() }
  }
  async function signed(i, dl, secs = 3600) { const r = await B().createSignedUrl(i.full, secs, dl ? { download: i.name } : undefined); if (r.error) throw r.error; return r.data.signedUrl }
  async function open(i) {
    if (i.lx) return; if (i.folder) { go([...i.dir, i.name]); return }
    const k = kind(i.name, i.mime); let url; try { url = await signed(i) } catch (e) { toast("Não consegui abrir o arquivo."); return }
    let body = "";
    if (k === "img") body = `<img src="${esc(url)}" alt="" class="dv-pv">`;
    else if (k === "video") body = `<video src="${esc(url)}" controls playsinline class="dv-pv"></video>`;
    else if (k === "audio") body = `<audio src="${esc(url)}" controls class="dv-pa"></audio>`;
    else if (k === "pdf" && matchMedia("(pointer:coarse)").matches) body = `<div class="dv-empty"><b>Documento PDF</b><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Abrir PDF</a></div>`;
    else if (k === "pdf") body = `<iframe src="${esc(url)}" class="dv-pf" title="${esc(i.name)}"></iframe>`;
    else if (k === "text" && i.size < 400000) { try { const t = await (await fetch(url)).text(); body = `<pre class="dv-pt">${esc(t.slice(0, 200000))}</pre>` } catch (e) { } }
    if (!body) body = `<div class="dv-empty"><span>${ICON(i.name, i.mime)}</span><b>Sem prévia para este tipo</b><small>Baixe para abrir no aparelho.</small></div>`;
    modalShell(`<h2 class="dv-mt">${ICON(i.name, i.mime)} ${esc(i.name)}</h2><p class="muted">${pkSize(i.size)}${i.at ? " · " + when(i.at) : ""}</p>${body}
      <div class="cg-menu-a"><button class="btn ghost" data-dv-act="send">Enviar</button><button class="btn ghost" data-dv-act="share">Copiar link</button><button class="btn ghost" data-dv-act="rename">Renomear</button><button class="btn" data-dv-act="dl">Baixar</button></div>`, true);
    dv.modal = i;
  }
  async function download(i) { try { const u = await signed(i, true, 120); const a = document.createElement("a"); a.href = u; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove() } catch (e) { toast("Não deu para baixar.") } }
  async function share(i) {
    try { const u = await signed(i, false, 7 * 86400); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast("🔗 Link copiado! Vale por 7 dias."), () => pkAsk("Link (vale 7 dias)", u, "Fechar")) } catch (e) { toast("Não deu para criar o link.") }
  }
  const envia = i => PKU.enviar("arquivo", () => signed(i, false, 7 * 86400), `📎 ${i.name}`);
  async function moveAll(from, to) {   // move um arquivo ou tudo dentro de uma pasta
    const files = await walk(from); if (!files.length) { const r = await B().move(from, to); if (r.error) throw r.error; return }
    for (const f of files) { const r = await B().move(f.path, to + f.path.slice(from.length)); if (r.error) throw r.error }
  }
  async function rename(i) {
    const ext = i.folder ? "" : (i.name.match(/\.[a-z0-9]{1,8}$/i) || [""])[0], n = await pkAsk(i.folder ? "Renomear pasta" : "Renomear arquivo", ext ? i.name.slice(0, -ext.length) : i.name); if (!n) return;
    let nm = pkSafeName(n); if (ext && !nm.toLowerCase().endsWith(ext.toLowerCase())) nm += ext;   // o final (.png, .pdf…) fica sempre: sem ele o arquivo não abre
    if (nm === i.name) return; const up = i.full.slice(0, i.full.lastIndexOf("/")), to = up + "/" + pkKey(nm);
    try { const viz = await list(up); if (viz.some(x => x.name !== i.key && pkUnkey(x.name).toLowerCase() === nm.toLowerCase())) { toast("Já existe um item com esse nome aqui."); return } toast("Renomeando…"); if (i.folder) await moveAll(i.full, to); else { const r = await B().move(i.full, to); if (r.error) throw r.error } favMuda(i.full, to); toast("Pronto."); closeModal(); await load(); usage() } catch (e) { toast("Não deu para renomear.") }
  }
  async function folders() {   // lista de todas as pastas (para mover)
    const out = [[]], rec = async (p, d) => { const l = await list([user.id, ...p.map(pkKey)].join("/")); for (const o of l) if (!o.id && !(p.length === 0 && OCULTA.includes(o.name))) { const np = [...p, pkUnkey(o.name)]; out.push(np); if (d < 6) await rec(np, d + 1) } };
    await rec([], 0); return out;
  }
  async function move(i) {
    const L = Array.isArray(i) ? i : [i];
    modalShell(`<h2>Mover ${L.length === 1 ? `“${esc(L[0].name)}”` : `${L.length} itens`}</h2><div id="dv-mv" class="dv-mv"><div class="hub-load"><span class="hub-spin"></span>Carregando pastas…</div></div>`);
    let fs; try { fs = await folders() } catch (e) { closeModal(); toast("Não consegui listar as pastas."); return }
    const cam = x => [...x.dir, x.name].join("/"); fs = fs.filter(p => { const s = p.join("/"); return !L.some(x => x.folder && (s === cam(x) || s.startsWith(cam(x) + "/"))) && !(L.every(x => x.dir.join("/") === s)) });
    const box = $("#dv-mv"); if (!box) return;
    box.innerHTML = fs.length ? fs.map((p, n) => `<button class="dv-mvo" data-dv-mv="${n}" style="padding-left:${12 + p.length * 14}px">${p.length ? "📁 " + esc(p[p.length - 1]) : "Meu Drive"}</button>`).join("") : `<p class="muted">Não há outra pasta. Crie uma primeiro.</p>`;
    box.onclick = async e => {
      const b = e.target.closest("[data-dv-mv]"); if (!b) return; const dest = fs[+b.dataset.dvMv], D = [user.id, ...dest.map(pkKey)].join("/"); let ok = 0, dup = 0; closeModal(); toast("Movendo…");
      for (const x of L) { const to = `${D}/${x.key}`; if (to === x.full) continue; try { await moveAll(x.full, to); favMuda(x.full, to); ok++ } catch (er) { if (/exist|duplicate/i.test(er.message || "")) dup++ } }
      dv.sel = null; toast(dup ? `${dup} não ${dup === 1 ? "foi movido" : "foram movidos"}: já existe um item com esse nome lá.` : ok ? `Movido para ${dest.length ? dest[dest.length - 1] : "Meu Drive"}.` : "Não deu para mover."); await load(); usage();
    };
  }
  const del = i => paraLixo([i]);
  async function volta(i) { const o = i.orig.join("/"), alvo = `${user.id}/${o}`; try { let to = alvo; const up = alvo.slice(0, alvo.lastIndexOf("/")), viz = (await list(up)).map(x => x.name); if (viz.includes(i.key)) { const n = i.name.replace(/(\.[^.]+)?$/, " (restaurado)$1"); to = `${up}/${pkKey(n)}` } await moveAll(i.full, to); toast("Restaurado.") } catch (e) { toast("Não deu para restaurar.") } await usage(); load() }
  async function baixaSel() {
    const L = (dv.shown || []).filter(i => dv.sel.has(i.full)); if (L.length === 1 && !L[0].folder) return download(L[0]);
    try { toast("Preparando o arquivo…"); const Z = await PKU.libZip(), z = new Z(); let t = 0; for (const i of L) { const fs = i.folder ? (await walk(i.full)).filter(f => f.name !== ".pasta") : [{ path: i.full, size: i.size }]; for (const f of fs) { t += f.size; if (t > 180e6) return toast("É muita coisa de uma vez. Baixe em partes."); const r = await B().download(f.path); if (r.error) throw r.error; z.file(i.folder ? i.name + f.path.slice(i.full.length).split("/").map(pkUnkey).join("/") : i.name, r.data) } } pkDownload(await z.generateAsync({ type: "blob" }), "enzola-drive.zip"); dv.sel = null; paint() } catch (e) { toast("Não deu para baixar.") }
  }
  function menu(i, btn) {
    document.querySelectorAll(".dv-pop").forEach(x => x.remove());
    const m = document.createElement("div"); m.className = "dv-pop"; m.innerHTML = `${i.folder ? `<button data-dvm="open">Abrir</button>` : `<button data-dvm="open">Ver</button><button data-dvm="dl">Baixar</button><button data-dvm="send">Enviar para amigo ou grupo</button><button data-dvm="share">Copiar link</button>`}<button data-dvm="fav">${favs().includes(i.full) ? "Tirar dos favoritos" : "Favoritar"}</button><button data-dvm="rename">Renomear</button><button data-dvm="move">Mover</button><button data-dvm="sel">Selecionar</button><button data-dvm="del" class="dng">Apagar</button>`;
    document.body.appendChild(m); const r = btn.getBoundingClientRect(); m.style.top = Math.min(innerHeight - m.offsetHeight - 8, r.bottom + 4) + "px"; m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + "px";
    m.onclick = e => { const b = e.target.closest("[data-dvm]"); if (!b) return; m.remove(); ({ open, dl: download, share, rename, move, del, send: envia, fav: x => { toast(favTroca(x.full) ? "Nos favoritos." : "Tirado dos favoritos."); paint() }, sel: x => { dv.sel = new Set([x.full]); paint() } })[b.dataset.dvm](i) };
    setTimeout(() => document.addEventListener("pointerdown", function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener("pointerdown", h) } }), 0);
  }
  /* ---- tela ---- */
  function mount(el) {
    if (!user || !sb) { el.innerHTML = `<p class="muted pk-err">Entre na sua conta para usar o Drive.</p>`; return }
    if (dv.uid !== user.id) Object.assign(dv, { uid: user.id, path: [], items: [], all: [], lixo: [], thumbs: {}, minis: null, used: null }); Object.assign(dv, { q: "", vista: "", tipo: "", sel: null });
    el.innerHTML = `<div class="dv">
      <div class="dv-tools"><button class="btn" data-dv="up">Enviar arquivos</button><button class="btn ghost" data-dv="folder">Nova pasta</button><label class="inp dv-q"><svg class="ic"><use href="#i-search"/></svg><input id="dv-q" placeholder="Procurar em tudo" autocomplete="off" aria-label="Procurar em todas as pastas"></label></div>
      <div class="pk-seg pk-rol dv-vs"><button class="on" data-dv-v="">Pastas</button><button data-dv-v="rec">Recentes</button><button data-dv-v="fav">Favoritos</button><button data-dv-v="lixo">Lixeira</button></div>
      <div class="dv-top"><div class="dv-crumbs" id="dv-crumbs"></div><div class="dv-ord"><select id="dv-tipo" aria-label="Tipo de arquivo"><option value="">Todos os tipos</option>${Object.entries(DOCK).map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select>
        <select id="dv-sort" aria-label="Ordenar"><option value="name">Nome</option><option value="date">Mais recentes</option><option value="size">Maiores</option></select><button class="btn ghost sm" data-dv="sel">Selecionar</button>
        <button class="iconbtn" data-dv="view" title="Mudar visualização" aria-label="Mudar visualização">${dv.view === "grid" ? "☰" : "▦"}</button></div></div>
      <div class="dv-selb" id="dv-selb" hidden></div><div class="dv-ups" id="dv-ups"></div>
      <div class="dv-drop" id="dv-drop"><div id="dv-list" class="dv-list"></div><div class="dv-dz">Solte os arquivos para enviar</div></div>
      <div class="dv-use" id="dv-use"></div></div>`;
    $("#dv-sort").value = dv.sort; crumbs(); load(); usage();
    const dz = $("#dv-drop");
    dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("on") });
    dz.addEventListener("dragleave", e => { if (!dz.contains(e.relatedTarget)) dz.classList.remove("on") });
    dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("on"); if (e.dataTransfer.files.length) upload(e.dataTransfer.files) });
  }
  document.addEventListener("click", async e => {
    if (!$(".dv") && !dv.modal) return;
    let b;
    if ((b = e.target.closest("[data-dv-volta]"))) { e.stopPropagation(); const i = dv.shown[+b.dataset.dvVolta]; if (i) { b.disabled = true; PKU.undo(""); volta(i) } return }
    if ((b = e.target.closest("[data-dv-v]"))) { dv.vista = b.dataset.dvV; dv.sel = null; vistas(); paint(); thumbs(); return }
    if ((b = e.target.closest("[data-dv-menu]"))) { e.stopPropagation(); const i = dv.shown[+b.dataset.dvMenu]; if (i) menu(i, b); return }
    if ((b = e.target.closest("[data-dv-open]"))) { const i = dv.shown[+b.dataset.dvOpen]; if (!i) return; if (dv.sel) { dv.sel.has(i.full) ? dv.sel.delete(i.full) : dv.sel.add(i.full); return paint() } open(i); return }
    if ((b = e.target.closest("[data-dv-go]"))) { go(dv.path.slice(0, +b.dataset.dvGo)); return }
    if ((b = e.target.closest("[data-dv-act]")) && dv.modal) { const i = dv.modal, a = b.dataset.dvAct; if (a === "dl") download(i); else if (a === "share") share(i); else if (a === "send") envia(i); else if (a === "rename") rename(i); return }
    if ((b = e.target.closest("[data-dv]"))) {
      const a = b.dataset.dv;
      if (a === "up") upload(await pkPick("", true));
      else if (a === "folder") newFolder(); else if (a === "re") load();
      else if (a === "sel") { dv.sel = dv.sel ? null : new Set(); paint() } else if (a === "stodos") { const T = (dv.shown || []).map(i => i.full); dv.sel = dv.sel.size === T.length ? new Set() : new Set(T); paint() }
      else if (a === "smove") move(dv.shown.filter(i => dv.sel.has(i.full))); else if (a === "sbaixa") baixaSel(); else if (a === "sapaga") paraLixo(dv.shown.filter(i => dv.sel.has(i.full)))
      else if (a === "esvazia") { if (!(await pkConfirm("Esvaziar a lixeira?", "Os arquivos somem para sempre e o espaço é liberado.", "Esvaziar"))) return; const v = dv.lixo.map(x => x.path); for (let k = 0; k < v.length; k += 100) await B().remove(v.slice(k, k + 100)); await usage(); paint() }
      else if (a === "view") { dv.view = dv.view === "grid" ? "list" : "grid"; lsSet("pk-dv-view", dv.view); b.textContent = dv.view === "grid" ? "☰" : "▦"; paint() }
    }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-dv-open]")) { e.preventDefault(); e.target.click() } });
  document.addEventListener("input", e => { if (e.target.id === "dv-q") { dv.q = e.target.value; paint(); clearTimeout(dv.tq); dv.tq = setTimeout(thumbs, 400) } });
  document.addEventListener("change", e => { if (e.target.id === "dv-sort") { dv.sort = e.target.value; lsSet("pk-dv-sort", dv.sort); paint() } else if (e.target.id === "dv-tipo") { dv.tipo = e.target.value; paint(); thumbs() } });
  PK.drive = { mount, stop() { dv.modal = null; document.querySelectorAll(".dv-pop").forEach(x => x.remove()) }, walk };
})();
