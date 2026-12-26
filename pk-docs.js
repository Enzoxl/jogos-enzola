/* Pacote Enzola — Enzola Docs: bloco de anotações com cara de Word.
   Os documentos ficam no aparelho (localStorage) e são sincronizados com o Enzola Drive (pasta interna .enzola/docs.json),
   então aparecem em qualquer aparelho logado. Exporta para Word (.doc), PDF (imprimir), HTML e texto; importa .docx, .txt e .html. */
(function () {
  const dc = { docs: [], cur: null, saveT: 0, synced: false, uid: "", q: "", pasta: "", lixo: false };
  const LK = () => "pk-docs:" + (user ? user.id : "anon");
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const live = () => dc.docs.filter(d => !d.del && !d.lx).sort((a, b) => b.at - a.at);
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
  const aviso = t => { const e = $("#dc-sync"); if (e) e.textContent = t };
  const N = PKU.nuvem({ arq: "docs.json", campo: "docs", itens: () => dc.docs, troca: L => { dc.docs = L }, local: saveLocal, aviso, mudou: () => { const el = $("#pk-root"); if (el && el.querySelector(".dc-home")) home(el) } });
  const push = () => N.empurra();
  /* depois de 30 dias na lixeira, some de vez */
  function limpaLixo() { const lim = Date.now() - 30 * 864e5; let m = 0; dc.docs.forEach(d => { if (d.lx && d.lx < lim && !d.del) { d.del = true; d.html = ""; d.vs = []; d.at = Date.now(); m = 1 } }); if (m) { saveLocal(); push() } }
  /* versões: uma foto do texto a cada 10 minutos de edição, até 12 por documento (sem as imagens, para não pesar) */
  const leve = h => h.replace(/(<img[^>]*src=")data:[^"]{2000,}"/g, '$1" data-fora="1"');
  function versao(d, ja) { const h = d.html || ""; d.vs = d.vs || []; const u = d.vs[0]; if (u && u.h === leve(h)) return; if (!ja && u && Date.now() - u.at < 6e5) return; d.vs = [{ at: Date.now(), t: d.title, h: leve(h) }, ...d.vs].slice(0, 12); while (d.vs.length > 2 && JSON.stringify(d.vs).length > 400000) d.vs.pop() }
  function touch() {
    const d = dc.cur; if (!d) return; const ed = $("#dc-ed"), t = $("#dc-title"); if (!ed) return;
    if (d.html !== ed.innerHTML) versao(d); d.html = ed.innerHTML; d.title = (t && t.value.trim()) || "Documento sem título"; d.at = Date.now();
    clearTimeout(dc.saveT); dc.saveT = setTimeout(() => { saveLocal(); push() }, 600);
    const st = $("#dc-sync"); if (st) st.textContent = "✏️ Editando…"; count();
  }
  function count() { const ed = $("#dc-ed"), c = $("#dc-count"); if (!ed || !c) return; const t = ed.innerText.trim(), w = t ? t.split(/\s+/).length : 0; c.textContent = `${w} palavra${w === 1 ? "" : "s"} · ${t.length} caracteres` }
  /* ---- lista ---- */
  function home(el) {
        el.innerHTML = `<div class="dc-home">
      <h3 class="pk-h3">Começar um documento</h3>
      <div class="dc-tpls">${Object.entries(TPL).map(([k, [n]]) => `<button class="dc-tpl" data-dc-new="${k}"><span class="dc-pg">${k === "branco" ? "<b>+</b>" : k === "curriculo" ? `<span class="dc-cv">👤</span><i></i><i></i><i></i>` : `<i></i><i></i><i></i><i></i>`}</span><small>${k === "branco" ? "Em branco" : esc(n)}</small></button>`).join("")}<button class="dc-tpl" data-dc="import"><span class="dc-pg"><b>⬆️</b></span><small>Abrir arquivo</small></button></div>
      <div class="dc-ach">${dc.lixo ? `<h3 class="pk-h3">Lixeira</h3><button class="btn ghost sm" data-dc="lixo">Voltar aos documentos</button>` : `<h3 class="pk-h3">Seus documentos</h3><label class="inp"><svg class="ic"><use href="#i-search"/></svg><input id="dc-q" placeholder="Buscar no título ou no texto" value="${esc(dc.q)}" autocomplete="off" aria-label="Buscar documento"></label>`}</div>
      <div id="dc-lista">${listaHTML()}</div></div>`; pkNav();
  }
  const pastas = () => [...new Set(live().map(d => d.p).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt"));
  const texto = h => (h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const quando = a => new Date(a).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  function listaHTML() {
    const lx = dc.docs.filter(d => d.lx && !d.del).sort((a, b) => b.lx - a.lx);
    if (dc.lixo) return lx.length ? `<p class="muted">Ficam aqui por 30 dias.</p><div class="dc-list">${lx.map(d => `<div class="dc-row"><span class="dc-ic">📝</span><span><b>${esc(d.title || "Documento sem título")}</b><small>Apagado em ${quando(d.lx)}</small></span><button class="btn ghost sm" data-dc-volta="${d.id}">Restaurar</button></div>`).join("")}</div>` : `<div class="dv-empty"><b>A lixeira está vazia</b></div>`;
    const P = pastas(), q = norm(dc.q); if (dc.pasta && !P.includes(dc.pasta)) dc.pasta = ""; const L = live().filter(d => (q || !dc.pasta || d.p === dc.pasta) && (!q || norm(d.title + " " + texto(d.html)).includes(q)));
    return `${P.length && !q ? `<div class="pk-seg pk-rol dc-pst"><button class="${dc.pasta ? "" : "on"}" data-dc-p="">Todos</button>${P.map(p => `<button class="${dc.pasta === p ? "on" : ""}" data-dc-p="${esc(p)}">${esc(p)}</button>`).join("")}</div>` : ""}
      ${L.length ? `<div class="dc-list">${L.map(d => `<div class="dc-row" data-dc-open="${d.id}" role="button" tabindex="0"><span class="dc-ic">📝</span><span><b>${esc(d.title || "Documento sem título")}</b><small>${quando(d.at)}${d.p ? " · " + esc(d.p) : ""}${texto(d.html) ? " · " + esc(texto(d.html).slice(0, 60)) : ""}</small></span><button class="iconbtn" data-dc-menu="${d.id}" aria-label="Opções do documento">⋯</button></div>`).join("")}</div>` : `<div class="dv-empty"><b>${q ? "Nada encontrado" : dc.synced ? "Nenhum documento ainda" : "Procurando seus documentos…"}</b>${q || !dc.synced ? "" : `<small>Escolha um modelo acima para começar.</small>`}</div>`}
      ${lx.length ? `<button class="btn ghost sm dc-lx" data-dc="lixo">Lixeira (${lx.length})</button>` : ""}`;
  }
  const relista = () => { const b = $("#dc-lista"); if (b) b.innerHTML = listaHTML() };
  function menuDoc(d) {
    modalShell(`<h2>${esc(d.title || "Documento sem título")}</h2><div class="tl-mn"><button data-dm="dup">Duplicar</button><button data-dm="pasta">Mover para uma pasta</button><button data-dm="env">Enviar para amigo ou grupo</button><button class="warn" data-dm="del">Apagar</button></div>`);
    document.querySelectorAll("[data-dm]").forEach(b => b.onclick = async () => {
      const a = b.dataset.dm; closeModal();
      if (a === "dup") { dc.docs.push({ id: uid(), title: (d.title || "Documento sem título") + " (cópia)", html: d.html, p: d.p, at: Date.now() }); saveLocal(); push(); relista(); toast("Documento duplicado.") }
      else if (a === "pasta") { const n = await pasta(d.p); if (n === null) return; d.p = n; d.at = Date.now(); saveLocal(); push(); relista() }
      else if (a === "env") envia(d);
      else { d.lx = Date.now(); d.at = Date.now(); saveLocal(); push(); relista(); PKU.undo("Documento na lixeira.", () => { delete d.lx; d.lx = 0; d.at = Date.now(); saveLocal(); push(); relista() }) }
    });
  }
  const pasta = at => new Promise(res => {
    const P = pastas(); modalShell(`<h2>Pasta</h2><div class="tl-mn">${at ? `<button data-ps="">Tirar da pasta</button>` : ""}${P.filter(p => p !== at).map(p => `<button data-ps="${esc(p)}">${esc(p)}</button>`).join("")}<button data-ps="+">Nova pasta…</button></div>`);
    let ok = false; document.querySelectorAll("[data-ps]").forEach(b => b.onclick = async () => { ok = true; const v = b.dataset.ps; closeModal(); res(v === "+" ? (((await pkAsk("Nova pasta", "", "Criar", "Ex.: Escola")) || "").slice(0, 30) || null) : v) });
    const o = new MutationObserver(() => { if (!document.querySelector("[data-ps]")) { o.disconnect(); if (!ok) res(null) } }); o.observe($("#modal"), { childList: true });
  });
  const envia = d => PKU.enviarArq("documento", () => PKU.pdf(d.html || "<p></p>", { titulo: d.title }), pkSafeName(d.title || "documento") + ".pdf");
  /* ---- editor ---- */
  const TB = [
    ["undo", "↶", "Desfazer", 1], ["redo", "↷", "Refazer"], "|",
    ["sel:block", 0, 0, 1], ["sel:font"], ["sel:size"], "|",
    ["bold", "<b>N</b>", "Negrito (Ctrl+B)", 1], ["italic", "<i>I</i>", "Itálico (Ctrl+I)", 1], ["underline", "<u>S</u>", "Sublinhado (Ctrl+U)", 1], ["strikeThrough", "<s>T</s>", "Tachado"],
    ["color:foreColor", "A", "Cor do texto"], ["color:hiliteColor", "🖍️", "Marca-texto"], "|",
    ["justifyLeft", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M4 12h10M4 18h13\"/></svg>", "Alinhar à esquerda"], ["justifyCenter", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M7 12h10M5.5 18h13\"/></svg>", "Centralizar"], ["justifyRight", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M10 12h10M7 18h13\"/></svg>", "Alinhar à direita"], ["justifyFull", "<svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M4 12h16M4 18h16\"/></svg>", "Justificar"], "|",
    ["insertUnorderedList", "• ―", "Lista", 1], ["insertOrderedList", "1.", "Lista numerada"], ["outdent", "⇤", "Diminuir recuo"], ["indent", "⇥", "Aumentar recuo"], "|",
    ["x:link", "🔗", "Link"], ["x:image", "🖼️", "Imagem", 1], ["x:table", "▦", "Tabela"], ["x:hr", "―", "Linha"], ["x:check", "☐", "Caixa de seleção"], ["x:date", "📅", "Data de hoje"], ["removeFormat", "⌫", "Limpar formatação"],
  ];
  function editor(el, d) {
    dc.cur = d;
    const tb = TB.map(b => {
      if (b === "|") return `<i class="dc-sep xt"></i>`;
      const [c, l, t, pr] = b, X = pr ? "" : " xt";
      if (c === "sel:block") return `<select data-dc-sel="formatBlock" title="Estilo"><option value="p">Texto normal</option><option value="h1">Título 1</option><option value="h2">Título 2</option><option value="h3">Título 3</option><option value="blockquote">Citação</option><option value="pre">Código</option></select>`;
      if (c === "sel:font") return `<select class="xt" data-dc-sel="fontName" title="Fonte"><option value="Inter, Arial, sans-serif">Inter</option><option value="Arial">Arial</option><option value="Calibri, Carlito, sans-serif">Calibri</option><option value="Times New Roman, Times, serif">Times New Roman</option><option value="Georgia, serif">Georgia</option><option value="Courier New, monospace">Courier New</option><option value="Comic Sans MS, Comic Neue, cursive">Comic Sans</option><option value="Verdana, sans-serif">Verdana</option></select>`;
      if (c === "sel:size") return `<select class="xt" data-dc-sel="fontSize" title="Tamanho"><option value="2">10</option><option value="3" selected>12</option><option value="4">14</option><option value="5">18</option><option value="6">24</option><option value="7">36</option><option value="1">8</option></select>`;
      if (c.startsWith("color:")) return `<label class="dc-b dc-col${X}" title="${t}"><span>${l}</span><input type="color" data-dc-color="${c.slice(6)}" value="${c === "color:foreColor" ? "#d11a2a" : "#fde047"}"></label>`;
      return `<button class="dc-b${X}" data-dc-cmd="${c}" title="${t}" aria-label="${t}">${l}</button>`;
    }).join("");
    el.innerHTML = `<div class="dc-wrap">
      <div class="dc-head"><input id="dc-title" class="dc-title" value="${esc(d.title || "")}" placeholder="Documento sem título" maxlength="120" aria-label="Título"><span class="dc-sync" id="dc-sync">☁️ Salvo</span>
        <div class="dc-menu"><button class="btn sm" data-dc="export">⬇️ Baixar</button><div class="dc-exp" id="dc-exp" hidden><button data-dc-exp="pdf">PDF</button><button data-dc-exp="docx">Word (.docx)</button><button data-dc-exp="txt">Texto (.txt)</button><button data-dc-exp="html">Página (.html)</button><button data-dc-exp="drive">Salvar no Drive</button><button data-dc-exp="imp">Imprimir</button></div></div><button class="btn ghost sm" data-dc="env">Enviar</button></div>
      <div class="dc-tb" role="toolbar" aria-label="Formatação">${tb}<button class="dc-b dc-mais" data-dc="mais" aria-label="Mais ferramentas" aria-expanded="false">⋯</button><i class="dc-sep"></i>${window.IAE ? `<button class="dc-b dc-ia" data-dc="ia" title="Ajuda da IA" aria-label="Ajuda da IA">IA</button>` : ""}<button class="dc-b" data-dc="achar" title="Localizar e substituir" aria-label="Localizar e substituir">🔎</button>${window.SpeechRecognition || window.webkitSpeechRecognition ? `<button class="dc-b" data-dc="voz" title="Ditar por voz" aria-label="Ditar por voz" aria-pressed="false">🎤</button>` : ""}<button class="dc-b" data-dc="vers" title="Versões anteriores" aria-label="Versões anteriores">🕒</button></div>
      <form class="dc-find" id="dc-find" hidden><input id="dc-fa" placeholder="Localizar" aria-label="Localizar" autocomplete="off"><input id="dc-fb" placeholder="Trocar por" aria-label="Trocar por" autocomplete="off"><small id="dc-fn" class="muted" role="status"></small><button class="btn ghost sm">Próximo</button><button type="button" class="btn ghost sm" data-dc="troca">Trocar</button><button type="button" class="btn ghost sm" data-dc="trocat">Trocar todos</button><button type="button" class="iconbtn" data-dc="achar" aria-label="Fechar">✕</button></form>
      <div class="dc-desk"><div class="dc-page"><div id="dc-ed" class="dc-ed" contenteditable="true" spellcheck="true" lang="pt-BR">${d.html || "<p><br></p>"}</div></div></div>
      <div class="dc-foot"><span id="dc-count"></span></div></div>`;
    try { document.execCommand("styleWithCSS", false, true); document.execCommand("defaultParagraphSeparator", false, "p") } catch (e) { }
    pkNav("Documentos", () => { calaVoz(); touch(); saveLocal(); if (dc.cur) versao(dc.cur, 1); push(); dc.cur = null; home($("#pk-root")); scrollTo(0, 0) }, "Enzola Docs");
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
    const full = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(d.title)}</title><style>${docCss}</style></head><body>${html}</body></html>`, faz = async (f, ok) => { toast("Preparando o arquivo…"); try { ok(await f()) } catch (e) { console.error(e); toast("Não deu para gerar o arquivo. Confira a internet.") } };
    if (kind === "docx") faz(() => PKU.docx(html, d.title), b => pkDownload(b, name + ".docx"));
    else if (kind === "drive") faz(() => PKU.docx(html, d.title), b => pkSaveDrive(b, name + ".docx", "Documentos"));
    else if (kind === "pdf") faz(() => PKU.pdf(html, { titulo: d.title }), b => pkDownload(b, name + ".pdf"));
    else if (kind === "html") pkDownload(new Blob([full], { type: "text/html" }), name + ".html");
    else if (kind === "txt") pkDownload(new Blob([$("#dc-ed").innerText], { type: "text/plain;charset=utf-8" }), name + ".txt");
    else if (kind === "imp") {
      const f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(f);
      f.contentDocument.open(); f.contentDocument.write(full.replace("</style>", "@page{margin:2cm}body{padding:0}</style>")); f.contentDocument.close();
      setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { toast("Não deu para abrir a impressão.") } setTimeout(() => f.remove(), 60000) }, 400);
    }
  }
  /* ---- localizar e substituir ---- */
  const chave = c => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const fd = { i: -1, L: [] };
  function acha() {
    const ed = $("#dc-ed"), q = [...(($("#dc-fa") || {}).value || "")].map(chave).join(""); fd.L = []; if (!ed || !q) return; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { let t = "", m = []; for (let i = 0; i < n.nodeValue.length; i++) { const k = chave(n.nodeValue[i]) || ""; for (let j = 0; j < k.length; j++) m.push(i); t += k } for (let k = t.indexOf(q); k >= 0; k = t.indexOf(q, k + q.length)) fd.L.push([n, m[k], m[k + q.length - 1] + 1]) }
  }
  function mostra(d) {
    acha(); const o = $("#dc-fn"); if (!fd.L.length) { fd.i = -1; if (o) o.textContent = ($("#dc-fa") || {}).value ? "Nada encontrado" : ""; if (window.CSS && CSS.highlights) CSS.highlights.delete("dc-ach"); return } fd.i = ((fd.i + d) % fd.L.length + fd.L.length) % fd.L.length; o.textContent = `${fd.i + 1} de ${fd.L.length}`;
    const [n, a, b] = fd.L[fd.i], r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); if (window.CSS && CSS.highlights) CSS.highlights.set("dc-ach", new Highlight(r)); else { const s = getSelection(); s.removeAllRanges(); s.addRange(r) } const y = r.getBoundingClientRect(); if (y.top < 170 || y.bottom > innerHeight - 90) scrollBy({ top: y.top - innerHeight / 2 });
  }
  function troca(todos) {
    const por = $("#dc-fb").value; acha(); if (!fd.L.length) return mostra(0); versao(dc.cur, 1); const ed = $("#dc-ed"), L = todos ? fd.L.slice().reverse() : [fd.L[Math.max(0, fd.i)]]; ed.focus();
    for (const [n, a, b] of L) { const r = document.createRange(), s = getSelection(); r.setStart(n, a); r.setEnd(n, b); s.removeAllRanges(); s.addRange(r); if (!por) document.execCommand("delete"); else document.execCommand("insertText", false, por) } touch(); if (todos) { toast(`${L.length} ${L.length === 1 ? "troca feita" : "trocas feitas"}.`); fd.i = -1 } else fd.i--; mostra(1);
  }
  /* ---- ditar por voz ---- */
  let voz = null;
  function calaVoz() { if (voz) { const v = voz; voz = null; try { v.stop() } catch (e) { } } const b = document.querySelector('[data-dc="voz"]'); if (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false") } }
  function dita() {
    if (voz) return calaVoz(); const SR = window.SpeechRecognition || window.webkitSpeechRecognition, v = new SR(); v.lang = "pt-BR"; v.continuous = true; v.interimResults = false;
    v.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) { let t = e.results[i][0].transcript.trim(); if (!t) continue; if (/^(nova linha|novo parágrafo)$/i.test(t)) { exec("insertParagraph"); continue } t = t.replace(/\s*\bponto final\b/gi, ".").replace(/\s*\bvírgula\b/gi, ",").replace(/\s*\bponto de interrogação\b/gi, "?").replace(/\s*\bponto de exclamação\b/gi, "!").replace(/\s*\bdois pontos\b/gi, ":"); exec("insertText", t + " ") } };
    v.onerror = e => { if (/not-allowed|service/.test(e.error)) { toast("Libere o microfone nas configurações do site para ditar."); calaVoz() } else if (e.error === "network") { toast("O ditado precisa de internet."); calaVoz() } }; v.onend = () => { if (voz === v) try { v.start() } catch (e) { calaVoz() } };
    try { v.start(); voz = v; const b = document.querySelector('[data-dc="voz"]'); b.classList.add("on"); b.setAttribute("aria-pressed", "true"); toast("Pode falar. Diga “vírgula”, “ponto final” ou “nova linha”.") } catch (e) { toast("Não deu para ligar o ditado.") }
  }
  function versoes() {
    const d = dc.cur; if (!d) return; const V = d.vs || []; modalShell(`<h2>Versões anteriores</h2>${V.length ? `<div class="dc-vs">${V.map((v, i) => `<div><span><b>${quando(v.at)}</b><small>${esc(texto(v.h).slice(0, 70) || "vazio")}</small></span><button class="btn ghost sm" data-vs="${i}">Voltar para esta</button></div>`).join("")}</div>` : `<p class="muted">As versões aparecem aqui conforme você edita.</p>`}`, true);
    document.querySelectorAll("[data-vs]").forEach(b => b.onclick = () => {
      const v = d.vs[+b.dataset.vs], a = d.html; versao(d, 1); const im = [...a.matchAll(/<img[^>]*src="(data:[^"]{2000,})"/g)].map(x => x[1]); let k = 0; const h = v.h.replace(/src="" data-fora="1"/g, () => `src="${im[k++] || ""}"`).replace(/<img[^>]*src=""[^>]*>/g, "");
      d.html = h; d.at = Date.now(); saveLocal(); push(); closeModal(); editor($("#pk-root"), d); PKU.undo("Versão restaurada.", () => { d.html = a; d.at = Date.now(); saveLocal(); push(); if (dc.cur === d) editor($("#pk-root"), d) })
    });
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
  /* ---------- ajuda da IA: corrige, resume, melhora. Trabalha no trecho selecionado ou no documento todo ---------- */
  const IA_M = [["corrigir", "Corrigir o português"], ["melhorar", "Deixar mais claro"], ["resumir", "Resumir"], ["continuar", "Continuar escrevendo"], ["formal", "Deixar mais formal"], ["simples", "Usar palavras simples"], ["ingles", "Traduzir para o inglês"], ["portugues", "Traduzir para o português"]];
  const paraHTML = t => window.IAE ? IAE.md(t) : t.split(/\n+/).map(x => `<p>${esc(x)}</p>`).join("");
  function iaMenu() {
    const ed = $("#dc-ed"); if (!ed || !window.IAE) return; const s = getSelection(), dentro = range && ed.contains(range.commonAncestorContainer) && !range.collapsed, sel = dentro ? range.toString().trim() : "", todo = ed.innerText.trim(), t = sel || todo;
    if (!t) return toast("Escreva alguma coisa primeiro."); if (t.length > 12000) return toast("Selecione um trecho menor, de até 12 mil letras.");
    modalShell(`<h2>Ajuda da IA</h2><p class="muted">${sel ? "No trecho selecionado." : "No documento todo. Para usar só uma parte, selecione o trecho antes."}</p><div class="tl-mn" id="dc-iam">${IA_M.map(([k, n]) => `<button data-dc-iam="${k}">${n}</button>`).join("")}</div>`);
    $("#dc-iam").onclick = async e => {
      const b = e.target.closest("[data-dc-iam]"); if (!b) return; const k = b.dataset.dcIam, cx = $("#modal .modal"); $("#dc-iam").innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Escrevendo…</div>`;
      let r; try { r = (await IAE.pede("texto", { modo: k, texto: t })).text } catch (er) { if ($("#dc-iam")) $("#dc-iam").innerHTML = `<p class="muted pk-err">${esc(er.message)}</p>`; return }
      if (!cx.isConnected || !$("#dc-iam")) return; const nv = k === "continuar" || k === "resumir";
      $("#dc-iam").innerHTML = `<div class="dc-iar">${paraHTML(r)}</div><div class="cg-menu-a"><button class="btn ghost" data-r="cop">Copiar</button>${nv ? "" : `<button class="btn ghost" data-r="fim">Pôr no fim</button>`}<button class="btn" data-r="${nv ? "fim" : "troca"}">${nv ? "Pôr no fim" : sel ? "Trocar o trecho" : "Trocar o texto todo"}</button></div>`;
      $("#dc-iam").onclick = ev => { const x = ev.target.closest("[data-r]"); if (!x) return; const q = x.dataset.r; if (q === "cop") { navigator.clipboard.writeText(r).then(() => toast("Copiado."), () => { }); return }
        closeModal(); if (dc.cur) { touch(); versao(dc.cur, 1) } if (q === "fim") { ed.insertAdjacentHTML("beforeend", paraHTML(r)); touch(); ed.lastElementChild.scrollIntoView({ block: "center" }) } else if (sel) exec("insertHTML", /\n/.test(r) ? paraHTML(r) : esc(r)); else { ed.innerHTML = paraHTML(r); touch() } saveLocal(); push(); toast("Pronto. A versão de antes está em Versões anteriores.") };
    };
  }
  function ia(a) { const el = $("#pk-root"), d = { id: uid(), title: String(a.t || "").slice(0, 120), html: paraHTML(String(a.texto || "").slice(0, 20000)), at: Date.now() }; dc.docs.push(d); saveLocal(); push(); editor(el, d); toast("Documento criado.") }
  async function mount(el) {
    if (!user) { el.innerHTML = `<p class="muted pk-err">Entre na sua conta para usar o Enzola Docs.</p>`; return }
    if (dc.uid !== user.id) { dc.uid = user.id; dc.synced = false; dc.q = dc.pasta = "" } dc.lixo = false; loadLocal(); home(el);
    N.puxa().then(() => { dc.synced = true; limpaLixo(); if ($("#pk-root") === el && el.querySelector(".dc-home")) relista() });
  }
  document.addEventListener("click", async e => {
    if (!$(".dc-home") && !$(".dc-wrap")) return; let b; const el = $("#pk-root");
    if ((b = e.target.closest("[data-dc-new]"))) { const [t, h] = TPL[b.dataset.dcNew]; const d = { id: uid(), title: t === "Documento sem título" ? "" : t, html: h, at: Date.now() }; dc.docs.push(d); saveLocal(); push(); editor(el, d); return }
    if ((b = e.target.closest("[data-dc-menu]"))) { e.stopPropagation(); const d = dc.docs.find(x => x.id === b.dataset.dcMenu); if (d) menuDoc(d); return }
    if ((b = e.target.closest("[data-dc-volta]"))) { const d = dc.docs.find(x => x.id === b.dataset.dcVolta); if (d) { d.lx = 0; d.at = Date.now(); saveLocal(); push(); relista(); toast("Documento de volta à lista.") } return }
    if ((b = e.target.closest("[data-dc-p]"))) { dc.pasta = b.dataset.dcP; return relista() }
    if ((b = e.target.closest("[data-dc-open]"))) { const d = dc.docs.find(x => x.id === b.dataset.dcOpen); if (d) editor(el, d); return }
    if ((b = e.target.closest("[data-dc-cmd]"))) { e.preventDefault(); exec(b.dataset.dcCmd); return }
    if ((b = e.target.closest("[data-dc-exp]"))) { $("#dc-exp").hidden = true; exp(b.dataset.dcExp); return }
    if ((b = e.target.closest("[data-dc]"))) {
      const a = b.dataset.dc; if (a === "ia") return iaMenu();
      if (a === "import") imp(); else if (a === "lixo") { dc.lixo = !dc.lixo; home(el) }
      else if (a === "mais") { const t = b.closest(".dc-tb"), v = t.classList.toggle("todos"); b.setAttribute("aria-expanded", v) }
      else if (a === "env") { touch(); envia(dc.cur) } else if (a === "voz") dita(); else if (a === "vers") { touch(); versoes() } else if (a === "troca" || a === "trocat") troca(a === "trocat")
      else if (a === "achar") { const f = $("#dc-find"); f.hidden = !f.hidden; fd.i = -1; if (!f.hidden) { const t = String(getSelection()).trim(); if (t && t.length < 60) $("#dc-fa").value = t; $("#dc-fa").focus(); mostra(1) } else if (window.CSS && CSS.highlights) CSS.highlights.delete("dc-ach") }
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
  document.addEventListener("input", e => { if (e.target.id === "dc-q") { dc.q = e.target.value; relista() } else if (e.target.id === "dc-fa") { fd.i = -1; mostra(1) } });
  document.addEventListener("submit", e => { if (e.target.id === "dc-find") { e.preventDefault(); mostra(1) } });
  // trocar ☐ ↔ ☑ com um toque
  document.addEventListener("click", e => {
    const ed = e.target.closest && e.target.closest("#dc-ed"); if (!ed) return;
    const s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return; const n = s.anchorNode, o = s.anchorOffset;
    if (n && n.nodeType === 3) { const t = n.textContent, i = t[o] === "☐" || t[o] === "☑" ? o : (t[o - 1] === "☐" || t[o - 1] === "☑") ? o - 1 : -1; if (i >= 0) { n.textContent = t.slice(0, i) + (t[i] === "☐" ? "☑" : "☐") + t.slice(i + 1); const r = document.createRange(); r.setStart(n, Math.min(i + 1, n.length)); s.removeAllRanges(); s.addRange(r); touch() } }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-dc-open]")) { e.preventDefault(); e.target.click() } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s" && $("#dc-ed")) { e.preventDefault(); touch(); saveLocal(); push(); toast("💾 Salvo.") } });
  PK.docs = { ia, mount, stop() { calaVoz(); if (window.CSS && CSS.highlights) CSS.highlights.delete("dc-ach"); if (dc.cur) { touch(); versao(dc.cur, 1); saveLocal(); push() } dc.cur = null } };
})();
