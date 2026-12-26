/* Pacote Enzola — Enzola Docs: bloco de anotações com cara de Word.
   Os documentos ficam no aparelho (localStorage) e são sincronizados com o Enzola Drive (pasta interna .enzola/docs.json),
   então aparecem em qualquer aparelho logado. Exporta para Word (.doc), PDF (imprimir), HTML e texto; importa .docx, .txt e .html. */
(function () {
  const dc = { docs: [], cur: null, saveT: 0, syncT: 0, synced: false };
  const LK = () => "pk-docs:" + (user ? user.id : "anon");
  const CLOUD = () => `${user.id}/.enzola/docs.json`;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const live = () => dc.docs.filter(d => !d.del).sort((a, b) => b.at - a.at);
  const TPL = {
    branco: ["Documento sem título", "<p><br></p>"],
    escola: ["Trabalho escolar", `<p style="text-align:center"><b>ESCOLA</b></p><p style="text-align:center">Nome do aluno · Turma</p><p><br></p><h1 style="text-align:center">Título do trabalho</h1><p style="text-align:center">Disciplina · Professor(a)</p><p><br></p><h2>1. Introdução</h2><p>Escreva aqui…</p><h2>2. Desenvolvimento</h2><p>…</p><h2>3. Conclusão</h2><p>…</p><h2>Referências</h2><ul><li>…</li></ul>`],
    tarefas: ["Lista de tarefas", `<h1>Lista de tarefas</h1><p>☐ Primeira tarefa</p><p>☐ Segunda tarefa</p><p>☐ Terceira tarefa</p><p><br></p><p><i>Dica: troque ☐ por ☑ quando terminar.</i></p>`],
    carta: ["Carta", `<p style="text-align:right">Cidade, ${new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}</p><p><br></p><p>Querido(a) …,</p><p><br></p><p>Escreva sua mensagem aqui.</p><p><br></p><p>Um abraço,</p><p>…</p>`],
    curriculo: ["Currículo", `<h1 style="margin-bottom:0">Seu Nome Completo</h1><p style="margin-top:4px;color:#475569"><b>Cargo ou área que você busca</b></p><p style="color:#475569">📍 Cidade – UF · 📱 (00) 00000-0000 · ✉️ seuemail@exemplo.com · 🔗 linkedin.com/in/seunome</p><hr><h2 style="color:#1d4ed8">Objetivo</h2><p>Uma frase dizendo a vaga ou área em que você quer trabalhar. Ex.: <i>Atuar como assistente administrativo, contribuindo com organização e bom atendimento.</i></p><h2 style="color:#1d4ed8">Resumo profissional</h2><p>Duas ou três linhas sobre quem você é: experiência, pontos fortes e o que você entrega. Ex.: <i>Estudante de Administração com experiência em atendimento ao cliente, facilidade com planilhas e boa comunicação.</i></p><h2 style="color:#1d4ed8">Experiência</h2><p><b>Cargo</b> · Nome da empresa · Cidade<br><span style="color:#64748b">mês/ano – mês/ano (ou “atual”)</span></p><ul><li>O que você fazia, começando com um verbo (atendia, organizava, vendia…).</li><li>Um resultado com número, se tiver. Ex.: <i>reduzi o tempo de atendimento em 20%</i>.</li></ul><p><b>Cargo</b> · Nome da empresa · Cidade<br><span style="color:#64748b">mês/ano – mês/ano</span></p><ul><li>…</li></ul><p><i>Primeiro emprego? Coloque aqui trabalhos voluntários, projetos da escola, bicos ou estágio.</i></p><h2 style="color:#1d4ed8">Formação</h2><p><b>Curso</b> · Instituição · Cidade<br><span style="color:#64748b">ano de início – ano de conclusão (ou “cursando”)</span></p><h2 style="color:#1d4ed8">Cursos e certificados</h2><ul><li><b>Nome do curso</b> · Instituição · carga horária · ano</li><li>…</li></ul><h2 style="color:#1d4ed8">Habilidades</h2><table><tbody><tr><td><b>Técnicas</b></td><td>Ex.: Excel, Word, atendimento, vendas, programação…</td></tr><tr><td><b>Comportamentais</b></td><td>Ex.: trabalho em equipe, pontualidade, comunicação…</td></tr></tbody></table><h2 style="color:#1d4ed8">Idiomas</h2><ul><li><b>Português</b> · nativo</li><li><b>Inglês</b> · básico / intermediário / avançado</li></ul><p><br></p><p style="color:#64748b"><i>Dicas: mantenha em 1 página, revise a ortografia, use um e-mail com seu nome e salve em PDF antes de enviar. Apague estas dicas no final.</i></p>`],
    resumo: ["Resumo de estudo", `<h1>Resumo: tema</h1><h2>📌 Ideias principais</h2><ul><li>…</li></ul><h2>📖 Conceitos</h2><table><tbody><tr><td><b>Termo</b></td><td><b>Significado</b></td></tr><tr><td>…</td><td>…</td></tr></tbody></table><h2>❓ Dúvidas</h2><p>…</p>`],
  };
  function clean(html) {   // tira scripts, eventos e coisas perigosas de HTML importado
    const d = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
    d.querySelectorAll("script,style,iframe,object,embed,link,meta,form,input,button,textarea,select").forEach(n => n.remove());
    d.querySelectorAll("*").forEach(n => { for (const a of [...n.attributes]) { const k = a.name.toLowerCase(), v = a.value.trim().toLowerCase(); if (k.startsWith("on") || ((k === "href" || k === "src") && (v.startsWith("javascript:") || (v.startsWith("data:") && !v.startsWith("data:image/")))) || k === "srcdoc") n.removeAttribute(a.name) } });
    d.querySelectorAll("a[href]").forEach(a => { a.target = "_blank"; a.rel = "noopener" });
    return d.body.innerHTML;
  }
  function loadLocal() { const v = lsGet(LK()); dc.docs = v && Array.isArray(v.docs) ? v.docs : [] }
  function saveLocal() { try { localStorage.setItem(LK(), JSON.stringify({ docs: dc.docs })) } catch (e) { toast("O aparelho está sem espaço para salvar. Tire algumas imagens grandes do documento.") } }
  async function pull() {
    if (!user || !sb) return;
    try {
      const r2 = await sb.storage.from("drive").download(CLOUD());
      if (r2.error || !r2.data) { dc.synced = true; return }
      const cloud = JSON.parse(await r2.data.text()); const map = new Map(dc.docs.map(d => [d.id, d]));
      for (const d of (cloud.docs || [])) { const m = map.get(d.id); if (!m || (d.at || 0) > (m.at || 0)) map.set(d.id, d) }
      dc.docs = [...map.values()]; dc.synced = true; saveLocal();
    } catch (e) { dc.synced = true }
  }
  function push() {
    if (!user || !sb) return; if (ehConv()) { const st = $("#dc-sync"); if (st) st.textContent = "💾 Salvo neste aparelho"; return } clearTimeout(dc.syncT);
    dc.syncT = setTimeout(async () => {
      const st = $("#dc-sync"); if (st) st.textContent = "☁️ Salvando…";
      const blob = new Blob([JSON.stringify({ docs: dc.docs.filter(d => !d.del || Date.now() - d.at < 30 * 864e5) })], { type: "application/json" });
      const r = await sb.storage.from("drive").upload(CLOUD(), blob, { upsert: true, contentType: "application/json", cacheControl: "0" });
      const s2 = $("#dc-sync"); if (s2) s2.textContent = r.error ? "⚠️ Salvo só neste aparelho" : "☁️ Salvo na nuvem";
    }, 2500);
  }
  function touch() {
    const d = dc.cur; if (!d) return; const ed = $("#dc-ed"), t = $("#dc-title"); if (!ed) return;
    d.html = ed.innerHTML; d.title = (t && t.value.trim()) || "Documento sem título"; d.at = Date.now();
    clearTimeout(dc.saveT); dc.saveT = setTimeout(() => { saveLocal(); push() }, 600);
    const st = $("#dc-sync"); if (st) st.textContent = "✏️ Editando…"; count();
  }
  function count() { const ed = $("#dc-ed"), c = $("#dc-count"); if (!ed || !c) return; const t = ed.innerText.trim(), w = t ? t.split(/\s+/).length : 0; c.textContent = `${w} palavra${w === 1 ? "" : "s"} · ${t.length} caracteres` }
  /* ---- lista ---- */
  function home(el) {
    const L = live(), when = a => new Date(a).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    el.innerHTML = `<div class="dc-home">
      <h3 class="pk-h3">Começar um documento</h3>
      <div class="dc-tpls">${Object.entries(TPL).map(([k, [n]]) => `<button class="dc-tpl" data-dc-new="${k}"><span class="dc-pg">${k === "branco" ? "<b>+</b>" : k === "curriculo" ? `<span class="dc-cv">👤</span><i></i><i></i><i></i>` : `<i></i><i></i><i></i><i></i>`}</span><small>${k === "branco" ? "Em branco" : esc(n)}</small></button>`).join("")}<button class="dc-tpl" data-dc="import"><span class="dc-pg"><b>⬆️</b></span><small>Abrir arquivo (.docx, .txt)</small></button></div>
      <h3 class="pk-h3">Seus documentos ${dc.synced ? "" : `<small class="muted">· sincronizando…</small>`}</h3>
      ${L.length ? `<div class="dc-list">${L.map(d => `<div class="dc-row" data-dc-open="${d.id}" role="button" tabindex="0"><span class="dc-ic">📝</span><span><b>${esc(d.title || "Documento sem título")}</b><small>Editado ${when(d.at)} · ${esc((d.html || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, 70))}</small></span><button class="iconbtn" data-dc-del="${d.id}" aria-label="Apagar documento">🗑️</button></div>`).join("")}</div>` : `<div class="dv-empty"><span>📝</span><b>Nenhum documento ainda</b><small>Escolha um modelo acima para começar.</small></div>`}
    </div>`;
  }
  /* ---- editor ---- */
  const TB = [
    ["undo", "↶", "Desfazer"], ["redo", "↷", "Refazer"], "|",
    ["sel:block"], ["sel:font"], ["sel:size"], "|",
    ["bold", "<b>N</b>", "Negrito (Ctrl+B)"], ["italic", "<i>I</i>", "Itálico (Ctrl+I)"], ["underline", "<u>S</u>", "Sublinhado (Ctrl+U)"], ["strikeThrough", "<s>T</s>", "Tachado"],
    ["color:foreColor", "A", "Cor do texto"], ["color:hiliteColor", "🖍️", "Marca-texto"], "|",
    ["justifyLeft", "⯇", "Alinhar à esquerda"], ["justifyCenter", "≡", "Centralizar"], ["justifyRight", "⯈", "Alinhar à direita"], ["justifyFull", "☰", "Justificar"], "|",
    ["insertUnorderedList", "• ―", "Lista"], ["insertOrderedList", "1.", "Lista numerada"], ["outdent", "⇤", "Diminuir recuo"], ["indent", "⇥", "Aumentar recuo"], "|",
    ["x:link", "🔗", "Link"], ["x:image", "🖼️", "Imagem"], ["x:table", "▦", "Tabela"], ["x:hr", "―", "Linha"], ["x:check", "☐", "Caixa de seleção"], ["x:date", "📅", "Data de hoje"], ["removeFormat", "⌫", "Limpar formatação"],
  ];
  function editor(el, d) {
    dc.cur = d;
    const tb = TB.map(b => {
      if (b === "|") return `<i class="dc-sep"></i>`;
      const [c, l, t] = b;
      if (c === "sel:block") return `<select data-dc-sel="formatBlock" title="Estilo"><option value="p">Texto normal</option><option value="h1">Título 1</option><option value="h2">Título 2</option><option value="h3">Título 3</option><option value="blockquote">Citação</option><option value="pre">Código</option></select>`;
      if (c === "sel:font") return `<select data-dc-sel="fontName" title="Fonte"><option value="Inter, Arial, sans-serif">Inter</option><option value="Arial">Arial</option><option value="Calibri, Carlito, sans-serif">Calibri</option><option value="Times New Roman, Times, serif">Times New Roman</option><option value="Georgia, serif">Georgia</option><option value="Courier New, monospace">Courier New</option><option value="Comic Sans MS, Comic Neue, cursive">Comic Sans</option><option value="Verdana, sans-serif">Verdana</option></select>`;
      if (c === "sel:size") return `<select data-dc-sel="fontSize" title="Tamanho"><option value="2">10</option><option value="3" selected>12</option><option value="4">14</option><option value="5">18</option><option value="6">24</option><option value="7">36</option><option value="1">8</option></select>`;
      if (c.startsWith("color:")) return `<label class="dc-b dc-col" title="${t}"><span>${l}</span><input type="color" data-dc-color="${c.slice(6)}" value="${c === "color:foreColor" ? "#d11a2a" : "#fde047"}"></label>`;
      return `<button class="dc-b" data-dc-cmd="${c}" title="${t}" aria-label="${t}">${l}</button>`;
    }).join("");
    el.innerHTML = `<div class="dc-wrap">
      <div class="dc-head"><button class="btn ghost sm" data-dc="home">← Documentos</button><input id="dc-title" class="dc-title" value="${esc(d.title || "")}" placeholder="Documento sem título" maxlength="120" aria-label="Título"><span class="dc-sync" id="dc-sync">☁️ Salvo</span>
        <div class="dc-menu"><button class="btn sm" data-dc="export">⬇️ Baixar</button><div class="dc-exp" id="dc-exp" hidden><button data-dc-exp="doc">📘 Word (.doc)</button><button data-dc-exp="pdf">📕 PDF (imprimir)</button><button data-dc-exp="html">🌐 Página (.html)</button><button data-dc-exp="txt">📄 Texto (.txt)</button><button data-dc-exp="drive">☁️ Salvar no Drive</button></div></div></div>
      <div class="dc-tb" role="toolbar" aria-label="Formatação">${tb}</div>
      <div class="dc-desk"><div class="dc-page"><div id="dc-ed" class="dc-ed" contenteditable="true" spellcheck="true" lang="pt-BR">${d.html || "<p><br></p>"}</div></div></div>
      <div class="dc-foot"><span id="dc-count"></span><span class="muted">Salva sozinho enquanto você escreve</span></div></div>`;
    try { document.execCommand("styleWithCSS", false, true); document.execCommand("defaultParagraphSeparator", false, "p") } catch (e) { }
    const ed = $("#dc-ed"); count();
    ed.addEventListener("input", touch); $("#dc-title").addEventListener("input", touch);
    ed.addEventListener("click", e => { if (e.target.tagName === "A" && (e.ctrlKey || e.metaKey)) window.open(e.target.href, "_blank", "noopener") });
    ed.addEventListener("paste", e => { const f = [...(e.clipboardData && e.clipboardData.files || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); img(f) } });
    ed.addEventListener("keyup", sync); ed.addEventListener("mouseup", sync);
    if (!d.html || d.html === "<p><br></p>") ed.focus();
  }
  let range = null;
  function keep() { const s = getSelection(); if (s.rangeCount && $("#dc-ed") && $("#dc-ed").contains(s.anchorNode)) range = s.getRangeAt(0) }
  function back() { const ed = $("#dc-ed"); if (!ed) return; ed.focus(); if (range) { const s = getSelection(); s.removeAllRanges(); s.addRange(range) } }
  function sync() { keep(); document.querySelectorAll("[data-dc-cmd]").forEach(b => { let on = false; try { on = document.queryCommandState(b.dataset.dcCmd) } catch (e) { } b.classList.toggle("on", on) }) }
  function exec(c, v) { back(); try { document.execCommand(c, false, v) } catch (e) { } touch(); sync() }
  async function img(f) {
    if (!f) { const fs = await pkPick("image/*"); f = fs[0]; if (!f) return }
    const u = await pkRead(f, "url"), im = new Image(); im.src = u; await im.decode().catch(() => { });
    const k = Math.min(1, 1100 / (im.naturalWidth || 1)), cv = document.createElement("canvas"); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
    cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
    exec("insertHTML", `<img src="${cv.toDataURL("image/jpeg", .82)}" alt="" style="max-width:100%">`);
  }
  async function table() {
    const v = await pkAsk("Inserir tabela", "3 x 3", "Inserir", "linhas x colunas"); if (!v) return;
    const [r, c] = v.split(/[^0-9]+/).filter(Boolean).map(n => Math.max(1, Math.min(20, +n))); if (!r || !c) return;
    exec("insertHTML", `<table><tbody>${Array.from({ length: r }, (_, i) => `<tr>${Array.from({ length: c }, () => i ? "<td><br></td>" : "<td><b>Título</b></td>").join("")}</tr>`).join("")}</tbody></table><p><br></p>`);
  }
  const docCss = `body{font-family:Inter,Arial,sans-serif;font-size:12pt;line-height:1.5;color:#111;max-width:800px;margin:0 auto;padding:24px}h1{font-size:22pt}h2{font-size:16pt}h3{font-size:13pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px;vertical-align:top}img{max-width:100%}blockquote{border-left:4px solid #ccc;margin:0;padding-left:12px;color:#444}pre{background:#f3f4f6;padding:10px;border-radius:6px;white-space:pre-wrap}`;
  function exp(kind) {
    const d = dc.cur; if (!d) return; touch(); const name = pkSafeName(d.title || "documento"), html = $("#dc-ed").innerHTML;
    const full = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.title)}</title><style>${docCss}</style></head><body>${html}</body></html>`;
    if (kind === "doc" || kind === "drive") {
      const w = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(d.title)}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>${docCss}@page{size:21cm 29.7cm;margin:2.5cm 2cm}</style></head><body>${html}</body></html>`;
      const b = new Blob(["﻿", w], { type: "application/msword" });
      if (kind === "drive") pkSaveDrive(b, name + ".doc", "Documentos"); else pkDownload(b, name + ".doc");
    }
    else if (kind === "html") pkDownload(new Blob([full], { type: "text/html" }), name + ".html");
    else if (kind === "txt") pkDownload(new Blob([$("#dc-ed").innerText], { type: "text/plain;charset=utf-8" }), name + ".txt");
    else if (kind === "pdf") {
      const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f);
      f.contentDocument.open(); f.contentDocument.write(full.replace("</style>", "@page{margin:2cm}body{padding:0}</style>")); f.contentDocument.close();
      setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { toast("Não deu para abrir a impressão.") } setTimeout(() => f.remove(), 60000) }, 400);
      toast("Na janela de impressão, escolha “Salvar como PDF”.");
    }
  }
  async function imp() {
    const [f] = await pkPick(".docx,.txt,.md,.html,.htm"); if (!f) return;
    let html = "", title = f.name.replace(/\.[^.]+$/, "");
    try {
      if (/\.docx$/i.test(f.name)) { toast("Abrindo o Word…"); const m = await pkLib("https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js", "mammoth"); html = (await m.convertToHtml({ arrayBuffer: await pkRead(f) }, { convertImage: m.images.imgElement(i => i.read("base64").then(b => ({ src: `data:${i.contentType};base64,${b}` }))) })).value }
      else if (/\.html?$/i.test(f.name)) html = (await pkRead(f, "text")).replace(/^[\s\S]*<body[^>]*>|<\/body>[\s\S]*$/gi, "");
      else html = (await pkRead(f, "text")).split(/\r?\n/).map(l => `<p>${esc(l) || "<br>"}</p>`).join("");
    } catch (e) { toast("Não consegui abrir esse arquivo."); return }
    const d = { id: uid(), title, html: clean(html), at: Date.now() }; dc.docs.push(d); saveLocal(); push(); editor($("#pk-root"), d); toast("📄 Documento aberto.");
  }
  async function mount(el) {
    if (!user) { el.innerHTML = `<p class="muted pk-err">Entre na sua conta para usar o Enzola Docs.</p>`; return }
    loadLocal(); home(el);
    if (!dc.synced) { await pull(); if ($("#pk-root") === el && !dc.cur) home(el) }
  }
  document.addEventListener("click", async e => {
    if (!$(".dc-home") && !$(".dc-wrap")) return; let b; const el = $("#pk-root");
    if ((b = e.target.closest("[data-dc-new]"))) { const [t, h] = TPL[b.dataset.dcNew]; const d = { id: uid(), title: t === "Documento sem título" ? "" : t, html: h, at: Date.now() }; dc.docs.push(d); saveLocal(); push(); editor(el, d); return }
    if ((b = e.target.closest("[data-dc-del]"))) { e.stopPropagation(); const d = dc.docs.find(x => x.id === b.dataset.dcDel); if (!d || !(await pkConfirm("Apagar documento?", `“${d.title || "Documento sem título"}” será apagado.`, "Apagar"))) return; d.del = true; d.html = ""; d.at = Date.now(); saveLocal(); push(); home(el); return }
    if ((b = e.target.closest("[data-dc-open]"))) { const d = dc.docs.find(x => x.id === b.dataset.dcOpen); if (d) editor(el, d); return }
    if ((b = e.target.closest("[data-dc-cmd]"))) { e.preventDefault(); exec(b.dataset.dcCmd); return }
    if ((b = e.target.closest("[data-dc-exp]"))) { $("#dc-exp").hidden = true; exp(b.dataset.dcExp); return }
    if ((b = e.target.closest("[data-dc]"))) {
      const a = b.dataset.dc;
      if (a === "home") { touch(); saveLocal(); dc.cur = null; home(el) }
      else if (a === "import") imp();
      else if (a === "export") { const x = $("#dc-exp"); x.hidden = !x.hidden }
      return;
    }
    const x = $("#dc-exp"); if (x && !x.hidden && !e.target.closest(".dc-menu")) x.hidden = true;
  });
  document.addEventListener("mousedown", e => { if (e.target.closest && e.target.closest(".dc-tb") && !e.target.closest("select,input")) e.preventDefault() });
  document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest(".dc-tb")) keep() }, true);
  document.addEventListener("change", e => {
    const s = e.target.closest && e.target.closest("[data-dc-sel]"); if (s) { const c = s.dataset.dcSel; exec(c, c === "formatBlock" ? `<${s.value}>` : s.value); return }
    const c = e.target.closest && e.target.closest("[data-dc-color]"); if (c) exec(c.dataset.dcColor, c.value);
  });
  // botões especiais (x:...) — tratados à parte para pedir dados antes
  const _exec = exec;
  exec = function (c, v) {
    if (c === "x:link") { keep(); pkAsk("Inserir link", "https://", "Inserir").then(u => { if (u && /^https?:\/\//i.test(u)) _exec("createLink", u) }); return }
    if (c === "x:image") { keep(); img(); return }
    if (c === "x:table") { keep(); table(); return }
    if (c === "x:hr") return _exec("insertHorizontalRule");
    if (c === "x:check") return _exec("insertText", "☐ ");
    if (c === "x:date") return _exec("insertText", new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
    return _exec(c, v);
  };
  // trocar ☐ ↔ ☑ com um toque
  document.addEventListener("click", e => {
    const ed = e.target.closest && e.target.closest("#dc-ed"); if (!ed) return;
    const s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return; const n = s.anchorNode, o = s.anchorOffset;
    if (n && n.nodeType === 3) { const t = n.textContent, i = t[o] === "☐" || t[o] === "☑" ? o : (t[o - 1] === "☐" || t[o - 1] === "☑") ? o - 1 : -1; if (i >= 0) { n.textContent = t.slice(0, i) + (t[i] === "☐" ? "☑" : "☐") + t.slice(i + 1); const r = document.createRange(); r.setStart(n, Math.min(i + 1, n.length)); s.removeAllRanges(); s.addRange(r); touch() } }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-dc-open]")) { e.preventDefault(); e.target.click() } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && $("#dc-ed")) { e.preventDefault(); touch(); saveLocal(); push(); toast("💾 Salvo.") } });
  PK.docs = { mount, stop() { if (dc.cur) { touch(); saveLocal(); push() } dc.cur = null } };
})();
