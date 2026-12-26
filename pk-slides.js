/* Pacote Enzola — Enzola Slides: apresentações com cara de PowerPoint.
   Modelos, layouts (capa, tópicos, imagem, duas colunas, citação, números, final), temas, notas do apresentador,
   modo apresentação em tela cheia, baixar em PDF e em PowerPoint (.pptx).
   As apresentações ficam no aparelho e são sincronizadas com o Enzola Drive (pasta interna .enzola/slides.json). */
(function () {
  const S = { decks: [], cur: null, i: 0, saveT: 0, synced: false, uid: "", pres: null, hist: [], foco: "" };
  const LK = () => "pk-slides:" + (user ? user.id : "anon");
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const live = () => S.decks.filter(d => !d.del).sort((a, b) => b.at - a.at);
  const THEMES = {
    enzola: { n: "Enzola", bg: "linear-gradient(135deg,#1e1b4b,#0b1026 60%,#312e81)", fg: "#ffffff", mut: "#c7d2fe", acc: "#a78bfa", acc2: "#22d3ee", font: "'Chakra Petch',system-ui,sans-serif", pbg: "1E1B4B", pfg: "FFFFFF", pacc: "A78BFA" },
    claro: { n: "Claro", bg: "#ffffff", fg: "#0f172a", mut: "#475569", acc: "#2563eb", acc2: "#0ea5e9", font: "'Figtree',system-ui,sans-serif", pbg: "FFFFFF", pfg: "0F172A", pacc: "2563EB" },
    oceano: { n: "Oceano", bg: "linear-gradient(160deg,#0c4a6e,#082f49 55%,#0e7490)", fg: "#f0f9ff", mut: "#bae6fd", acc: "#38bdf8", acc2: "#5eead4", font: "'Figtree',system-ui,sans-serif", pbg: "0C4A6E", pfg: "F0F9FF", pacc: "38BDF8" },
    sol: { n: "Pôr do sol", bg: "linear-gradient(135deg,#7c2d12,#be123c 55%,#6d28d9)", fg: "#fff7ed", mut: "#fed7aa", acc: "#fbbf24", acc2: "#fb7185", font: "'Figtree',system-ui,sans-serif", pbg: "9F1239", pfg: "FFF7ED", pacc: "FBBF24" },
    floresta: { n: "Floresta", bg: "linear-gradient(160deg,#14532d,#052e16 60%,#166534)", fg: "#f0fdf4", mut: "#bbf7d0", acc: "#4ade80", acc2: "#facc15", font: "'Figtree',system-ui,sans-serif", pbg: "14532D", pfg: "F0FDF4", pacc: "4ADE80" },
    escola: { n: "Caderno", bg: "repeating-linear-gradient(#fffdf5 0 3.2cqw,#dbe4f3 3.2cqw calc(3.2cqw + 1px))", fg: "#1e293b", mut: "#475569", acc: "#dc2626", acc2: "#2563eb", font: "'Figtree',system-ui,sans-serif", pbg: "FFFDF5", pfg: "1E293B", pacc: "DC2626" },
    preto: { n: "Minimal", bg: "#0a0a0a", fg: "#fafafa", mut: "#a3a3a3", acc: "#fafafa", acc2: "#737373", font: "'Figtree',system-ui,sans-serif", pbg: "0A0A0A", pfg: "FAFAFA", pacc: "FAFAFA" },
  };
  const LAYOUTS = { capa: "Capa", topicos: "Título e tópicos", imagem: "Imagem", duas: "Duas colunas", citacao: "Citação", numeros: "Números", final: "Encerramento" };
  const sl = (l, t = "", s = "", b = "", b2 = "", extra = {}) => ({ id: uid(), l, t, s, b, b2, img: "", n: "", ...extra });
  const TPL = {
    branco: ["Apresentação sem título", "enzola", () => [sl("capa", "Título da apresentação", "Seu nome · data")]],
    escola: ["Trabalho escolar", "escola", () => [sl("capa", "Título do trabalho", "Nome do aluno · Turma · Professor(a)"), sl("topicos", "Introdução", "", "O que é o tema\nPor que ele é importante\nO que vamos apresentar"), sl("duas", "Pontos principais", "", "Primeiro ponto\nExplicação curta", "Segundo ponto\nExplicação curta"), sl("imagem", "Uma imagem que explica", "Legenda da imagem"), sl("topicos", "Conclusão", "", "O que aprendemos\nOpinião do grupo"), sl("topicos", "Referências", "", "Livro, site ou vídeo usado\nOutra fonte"), sl("final", "Obrigado!", "Perguntas?")]],
    projeto: ["Apresentação de projeto", "enzola", () => [sl("capa", "Nome do projeto", "Equipe · data"), sl("topicos", "O problema", "", "Qual é o problema\nQuem ele afeta\nPor que resolver agora"), sl("topicos", "A solução", "", "O que vamos fazer\nComo funciona\nO que tem de diferente"), sl("numeros", "Em números", "", "3x\nmais rápido", "500\npessoas atendidas", { b3: "R$ 0\npara começar" }), sl("duas", "Plano", "", "Agora\nPrimeiros passos", "Depois\nPróximas etapas"), sl("citacao", "“Uma frase que resume a ideia.”", "Nome de quem disse"), sl("final", "Vamos nessa?", "contato@exemplo.com")]],
    seminario: ["Seminário", "oceano", () => [sl("capa", "Tema do seminário", "Apresentado por …"), sl("topicos", "Roteiro", "", "Contexto\nConceitos\nExemplos\nDebate"), sl("topicos", "Contexto", "", "Quando e onde\nQuem estava envolvido"), sl("duas", "Comparação", "", "Lado A\nCaracterísticas", "Lado B\nCaracterísticas"), sl("imagem", "Exemplo", "Explique a imagem"), sl("topicos", "Para debater", "", "Pergunta 1\nPergunta 2"), sl("final", "Obrigado!", "Dúvidas?")]],
    pitch: ["Pitch de 1 minuto", "sol", () => [sl("capa", "Sua ideia em uma frase", "Seu nome"), sl("topicos", "Problema", "", "Uma dor real que muita gente tem"), sl("topicos", "Solução", "", "Como a sua ideia resolve"), sl("numeros", "Por que vai dar certo", "", "10 mil\nclientes possíveis", "2 meses\npara lançar", { b3: "1º\nna região" }), sl("final", "Me ajuda a tirar do papel?", "contato")]],
  };
  const nv = (n, i, L) => { TPL[n] = [i, L[0], L[1]] };
  nv("aniversario", "Aniversário", ["sol", () => [sl("capa", "Feliz aniversário, Nome!", "Data · com carinho da turma"), sl("imagem", "Nosso primeiro rolê", "Onde e quando foi"), sl("topicos", "O que a gente ama em você", "", "Primeira coisa\nSegunda coisa\nTerceira coisa"), sl("numeros", "Sua vida em números", "", "15\nanos", "3\nmelhores amigos", { b3: "∞\nrisadas" }), sl("citacao", "“Uma frase que só você fala.”", "Nome"), sl("final", "Parabéns!", "Que venham muitos outros")]]);
  nv("retro", "Retrospectiva", ["enzola", () => [sl("capa", "Retrospectiva " + new Date().getFullYear(), "Nome do grupo"), sl("numeros", "O ano em números", "", "120\njogos", "36\nrolês", { b3: "8\nviagens" }), sl("imagem", "O melhor momento", "Conte o que aconteceu"), sl("duas", "Deu certo e deu ruim", "", "Deu certo\nUma coisa boa", "Deu ruim\nUma história engraçada"), sl("topicos", "Prêmios do grupo", "", "Mais atrasado: Nome\nMais engraçado: Nome\nMelhor cozinheiro: Nome"), sl("final", "Até o ano que vem!", "")]]);
  nv("camp", "Campeonato", ["floresta", () => [sl("capa", "Nome do campeonato", "Data · local"), sl("topicos", "Regras", "", "Formato dos jogos\nQuanto vale cada resultado\nDesempate"), sl("duas", "Grupos", "", "Grupo A\nTime 1\nTime 2\nTime 3", "Grupo B\nTime 4\nTime 5\nTime 6"), sl("numeros", "Pódio", "", "1º\nCampeão", "2º\nVice", { b3: "3º\nTerceiro" }), sl("citacao", "“A frase da final.”", "Artilheiro"), sl("final", "Obrigado a todos!", "")]]);
  const T = d => THEMES[d.theme] || THEMES.enzola;
  const lines = s => String(s || "").split("\n").map(x => x.trim()).filter(Boolean);
  const nl = s => esc(s || "").replace(/\n/g, "<br>");

  /* ---------- um slide ---------- */
  function slideHTML(d, s, ed) {
    const th = T(d), ce = f => ed ? ` contenteditable="true" spellcheck="true" data-sf="${f}"` : "";
    const ph = { t: "Clique para escrever o título", s: "Subtítulo", b: "Um tópico por linha", b2: "Texto da coluna", b3: "Número\nlegenda" };
    const es = f => { const x = (s.st || {})[f]; return x ? ` style="${x.b ? "font-weight:800;" : ""}${x.i ? "font-style:italic;" : ""}${/^#[0-9a-f]{6}$/i.test(x.c || "") ? `color:${x.c};` : ""}${x.z ? `--z:${Math.max(.5, Math.min(2, +x.z || 1))};` : ""}"` : "" };
    const box = (tag, f, cls) => `<${tag} class="${cls}"${es(f)}${ce(f)} data-ph="${esc(ph[f] || "")}">${f.startsWith("b") && !ed && s.l === "topicos" ? "" : nl(s[f])}</${tag}>`;
    let inner = "";
    if (s.l === "capa") inner = `<div class="ss-cover"><i class="ss-bar"></i>${box("h1", "t", "ss-h1")}${box("p", "s", "ss-sub")}</div>`;
    else if (s.l === "topicos") inner = `${box("h2", "t", "ss-h2")}${ed ? box("div", "b", "ss-body ss-blist") : `<ul class="ss-ul"${es("b")}>${lines(s.b).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`}`;
    else if (s.l === "imagem") inner = `${box("h2", "t", "ss-h2")}<div class="ss-imgbox">${s.img ? `<img src="${esc(s.img)}" alt="">` : ed ? `<button class="ss-addimg" data-ss="img">🖼️ Escolher imagem</button>` : ""}</div>${box("p", "s", "ss-cap")}`;
    else if (s.l === "duas") inner = `${box("h2", "t", "ss-h2")}<div class="ss-cols"><div class="ss-col">${box("div", "b", "ss-body")}</div><div class="ss-col">${box("div", "b2", "ss-body")}</div></div>`;
    else if (s.l === "citacao") inner = `<div class="ss-quote"><span class="ss-qm">“</span>${box("blockquote", "t", "ss-q")}${box("p", "s", "ss-who")}</div>`;
    else if (s.l === "numeros") inner = `${box("h2", "t", "ss-h2")}<div class="ss-nums">${["b", "b2", "b3"].map(f => `<div class="ss-num"${ed ? "" : es(f)}>${ed ? box("div", f, "ss-body") : (() => { const [a, ...r] = lines(s[f]); return `<b>${esc(a || "")}</b><span>${esc(r.join(" "))}</span>` })()}</div>`).join("")}</div>`;
    else inner = `<div class="ss-end">${box("h1", "t", "ss-h1")}${box("p", "s", "ss-sub")}</div>`;
    if (s.l !== "imagem" && s.img) inner += `<div class="ss-lado"><img src="${esc(s.img)}" alt=""></div>`;
    return `<div class="ss ss-l-${s.l}${s.l !== "imagem" && s.img ? " comimg" : ""}" style="--bg:${th.bg};--fg:${th.fg};--mut:${th.mut};--acc:${th.acc};--acc2:${th.acc2};--ff:${th.font}">${inner}</div>`;
  }

  /* ---------- salvar ---------- */
  function loadLocal() { try { const j = JSON.parse(localStorage.getItem(LK()) || "null"); if (j && j.decks) S.decks = j.decks } catch (e) { } }
  function saveLocal() { try { localStorage.setItem(LK(), JSON.stringify({ decks: S.decks })) } catch (e) { toast("O aparelho está sem espaço. Use imagens menores nos slides.") } }
  const aviso = t => { const e = $("#ss-sync"); if (e) e.textContent = t };
  const N = PKU.nuvem({ arq: "slides.json", campo: "decks", itens: () => S.decks, troca: L => { S.decks = L }, local: saveLocal, aviso, mudou: () => { const el = $("#pk-root"); if (el && el.querySelector(".ss-home")) home(el) } });
  const push = () => N.empurra();
  /* desfazer: guarda a apresentação antes de cada mudança (as fotos são só referências) */
  function snap(k) { const d = S.cur; if (!d) return; const h = S.hist[S.hist.length - 1]; if (k && h && h.k === k && Date.now() - h.at < 1500) { h.at = Date.now(); return } S.hist = S.hist.concat([{ k, at: Date.now(), i: S.i, theme: d.theme, tr: d.tr, slides: d.slides.map(s => ({ ...s, st: s.st ? JSON.parse(JSON.stringify(s.st)) : undefined })) }]).slice(-40); const b = document.querySelector('[data-ss="undo"]'); if (b) b.disabled = false }
  function desfaz() { const h = S.hist.pop(), d = S.cur; if (!h || !d) return; Object.assign(d, { slides: h.slides, theme: h.theme, tr: h.tr }); S.i = Math.min(h.i, d.slides.length - 1); touch(); editor($("#pk-root")) }
  /* texto que passaria do slide diminui sozinho até caber */
  function cabe(raiz) { (raiz.classList && raiz.classList.contains("ss") ? [raiz] : [...raiz.querySelectorAll(".ss")]).forEach(n => { n.style.setProperty("--fit", 1); if (!n.clientHeight) return; let f = 1; const T = [...n.querySelectorAll(":scope > :not(.x-bola),.ss-body,.ss-ul,.ss-h1,.ss-h2,.ss-q,.ss-col")], sai = () => { const R = n.getBoundingClientRect(), e = R.height * .01 + 1; return T.some(x => { const r = x.getBoundingClientRect(); return r.height && (r.bottom > R.bottom + e || r.top < R.top - e || x.scrollWidth > x.clientWidth + 2 && x.clientWidth) }) }; while (f > .36 && sai()) { f -= .06; n.style.setProperty("--fit", f.toFixed(2)) } }) }
  function touch(re) { const d = S.cur; if (!d) return; d.at = Date.now(); clearTimeout(S.saveT); S.saveT = setTimeout(() => { saveLocal(); push() }, 600); const st = $("#ss-sync"); if (st) st.textContent = "✏️ Editando…"; if (re) thumbs() }

  /* ---------- telas ---------- */
  function home(el) {
    const L = live(), when = a => new Date(a).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    el.innerHTML = `<div class="ss-home">${window.IAE ? `<button class="btn ss-iab" data-ss-iaab>Montar com a IA</button>` : ""}<h3 class="pk-h3">Começar uma apresentação</h3>
      <div class="ss-tpls">${Object.entries(TPL).map(([k, [n, th, mk]]) => { const d = { theme: th }; return `<button class="ss-tpl" data-ss-new="${k}"><span class="ss-mini">${slideHTML(d, mk()[0], false)}</span><small>${k === "branco" ? "Em branco" : esc(n)}</small></button>` }).join("")}</div>
      <h3 class="pk-h3">Suas apresentações</h3>
      ${L.length ? `<div class="ss-list">${L.map(d => `<div class="ss-row" data-ss-open="${d.id}" role="button" tabindex="0"><span class="ss-mini sm">${slideHTML(d, d.slides[0] || sl("capa"), false)}</span><span><b>${esc(d.title || "Apresentação sem título")}</b><small class="muted">${d.slides.length} slide${d.slides.length === 1 ? "" : "s"} · ${when(d.at)}</small></span><button class="iconbtn" data-ss-del="${d.id}" aria-label="Apagar">🗑️</button></div>`).join("")}</div>`
        : `<div class="ss-empty"><b>Nenhuma apresentação ainda</b><small class="muted">Escolha um modelo acima para começar.</small></div>`}</div>`; pkNav(); cabe(el);
  }
  function editor(el) {
    const d = S.cur; if (!d) return home(el); S.i = Math.min(S.i, d.slides.length - 1);
    const s = d.slides[S.i];
    const F = S.foco && s[S.foco] !== undefined ? S.foco : "t", x = (s.st || {})[F] || {}, NM = { t: "Título", s: "Subtítulo", b: "Texto", b2: "Texto 2", b3: "Texto 3" };
    pkNav("Apresentações", () => { saveLocal(); push(); S.cur = null; S.hist = []; home($("#pk-root")); scrollTo(0, 0) }, "Enzola Slides");
    el.innerHTML = `<div class="ss-wrap">
      <div class="ss-top"><input id="ss-title" class="ss-title" value="${esc(d.title)}" placeholder="Apresentação sem título" maxlength="100" aria-label="Nome da apresentação"><span id="ss-sync" class="muted ss-sync"></span>
        <button class="btn sm" data-ss="present">▶ Apresentar</button><details class="ss-dl"><summary class="btn ghost sm" aria-label="Mais opções">⋯</summary><div class="ss-menu"><button data-ss="pdf">Baixar PDF</button><button data-ss="pptx">Baixar PowerPoint (.pptx)</button><button data-ss="drive">Salvar no Drive</button><button data-ss="env">Enviar para amigo ou grupo</button></div></details></div>
      <div class="ss-main"><div class="ss-rail" id="ss-rail"></div>
        <div class="ss-stage"><div class="ss-canvas" id="ss-canvas">${slideHTML(d, s, true)}</div>
          <div class="ss-tools"><button class="btn sm" data-ss="add">＋ Slide</button><button class="btn ghost sm" data-ss="undo" ${S.hist.length ? "" : "disabled"} aria-label="Desfazer" title="Desfazer">↶</button><button class="btn ghost sm" data-ss="dup">Duplicar</button><button class="btn ghost sm" data-ss="img">${s.img ? "Trocar imagem" : "Imagem"}</button>${s.img ? `<button class="btn ghost sm" data-ss="noimg">Tirar imagem</button>` : ""}<button class="btn ghost sm danger-text" data-ss="del" ${d.slides.length < 2 ? "disabled" : ""}>Apagar</button></div>
          <div class="ss-tx" role="toolbar" aria-label="Formatar texto"><b id="ss-fo">${NM[F]}</b><button data-ss-f="b" aria-pressed="${!!x.b}" aria-label="Negrito"><b>N</b></button><button data-ss-f="i" aria-pressed="${!!x.i}" aria-label="Itálico"><i>I</i></button><button data-ss-f="menos" aria-label="Diminuir letra">A−</button><button data-ss-f="mais" aria-label="Aumentar letra">A+</button><label class="ss-cor" title="Cor do texto"><input type="color" data-ss-cor value="${x.c || "#ffffff"}" aria-label="Cor do texto"></label><button data-ss-f="x">Limpar</button></div>
          <div class="ss-cfg"><label class="ss-sel">Layout <select data-ss-layout>${Object.entries(LAYOUTS).map(([k, n]) => `<option value="${k}"${s.l === k ? " selected" : ""}>${n}</option>`).join("")}</select></label><label class="ss-sel">Tema <select data-ss-theme>${Object.entries(THEMES).map(([k, t]) => `<option value="${k}"${d.theme === k ? " selected" : ""}>${t.n}</option>`).join("")}</select></label><label class="ss-sel">Transição <select data-ss-tr>${[["", "Nenhuma"], ["fade", "Suave"], ["slide", "Deslizar"], ["zoom", "Aproximar"]].map(([k, n]) => `<option value="${k}"${(d.tr || "") === k ? " selected" : ""}>${n}</option>`).join("")}</select></label></div>
          <label class="ss-notes">Notas (só você vê)<textarea id="ss-notes" maxlength="2000" rows="3" placeholder="O que falar neste slide…">${esc(s.n || "")}</textarea></label></div></div></div>`;
    thumbs(); cabe($("#ss-canvas"));
  }
  function thumbs() {
    const r = $("#ss-rail"), d = S.cur; if (!r || !d) return;
    r.innerHTML = d.slides.map((s, i) => `<button class="ss-th${i === S.i ? " on" : ""}" data-ss-go="${i}" aria-label="Slide ${i + 1}. Segure e arraste para mudar a ordem"><em>${i + 1}</em><span class="ss-mini">${slideHTML(d, s, false)}</span></button>`).join("") + `<button class="ss-th ss-thadd" data-ss="add" aria-label="Novo slide">＋</button>`; cabe(r); const on = r.querySelector(".on"); if (on && r.scrollWidth > r.clientWidth) r.scrollLeft = on.offsetLeft - r.offsetLeft - 60;
  }
  function pickLayout() {
    const d = S.cur;
    modalShell(`<h2>Novo slide</h2><div class="ss-lays">${Object.entries(LAYOUTS).map(([k, n]) => `<button class="ss-lay" data-ss-addl="${k}"><span class="ss-mini">${slideHTML(d, demo(k), false)}</span><small>${n}</small></button>`).join("")}</div>`, true); cabe($("#modal"));
  }
  const demo = l => ({ capa: sl("capa", "Título", "Subtítulo"), topicos: sl("topicos", "Título", "", "Tópico um\nTópico dois\nTópico três"), imagem: sl("imagem", "Título", "Legenda"), duas: sl("duas", "Título", "", "Coluna A\ntexto", "Coluna B\ntexto"), citacao: sl("citacao", "“Uma frase marcante.”", "Autor"), numeros: sl("numeros", "Em números", "", "10\nitem", "20\nitem", { b3: "30\nitem" }), final: sl("final", "Obrigado!", "Perguntas?") })[l];

  /* ---------- imagem (fica dentro da apresentação, reduzida) ---------- */
  async function chooseImg() {
    const [f] = await pkPick("image/*"); if (!f) return;
    try {
      const url = URL.createObjectURL(f), im = new Image(); await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = url });
      const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      snap(); S.cur.slides[S.i].img = c.toDataURL("image/jpeg", .8); touch(); editor($("#pk-root"));
    } catch (e) { toast("Não deu para abrir essa imagem.") }
  }

  /* ---------- apresentar ---------- */
  function present(from = 0) {
    const d = S.cur; if (!d) return; S.pres = { i: from, t0: Date.now(), tela: from };
    const o = document.createElement("div"); o.id = "ss-pres"; o.className = "ss-pres"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Apresentação"); document.body.appendChild(o);
    document.documentElement.classList.add("lg-open");
    try { const p = o.requestFullscreen && o.requestFullscreen(); if (p) p.then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock("landscape").catch(() => { }) : 0).then(() => setTimeout(gira, 150)).catch(() => { }) } catch (e) { }
    clearInterval(S.rel); S.rel = setInterval(() => { const t = $("#ss-rel"); if (t && S.pres) { const s = Math.floor((Date.now() - S.pres.t0) / 1000); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` } }, 500);
    addEventListener("resize", gira); presDraw(); dica();
  }
  /* celular em pé: o slide é girado para ocupar a tela toda, mesmo quando o aparelho não deixa virar sozinho */
  function gira() { const o = $("#ss-pres"); if (o) { o.classList.toggle("deitado", innerHeight > innerWidth * 1.15); cabe(o) } }
  function dica() { const o = $("#ss-pres"); if (!o) return; o.classList.add("mexeu"); clearTimeout(S.dt); S.dt = setTimeout(() => o.classList.remove("mexeu"), 2600) }
  function presDraw() {
    const o = $("#ss-pres"), d = S.cur; if (!o || !d) return; const i = S.pres.i, s = d.slides[i], vai = i >= S.pres.tela ? "ir" : "vir", mud = i !== S.pres.tela; S.pres.tela = i;
    o.innerHTML = `<div class="ss-giro"><div class="ss-pstage${d.tr && mud ? ` tr-${d.tr} ${vai}` : ""}">${slideHTML(d, s, false)}</div><div class="ss-pbar"><button data-ssp="prev" aria-label="Anterior">◀</button><span>${i + 1} / ${d.slides.length}</span><button data-ssp="next" aria-label="Próximo">▶</button><span id="ss-rel" aria-label="Tempo de apresentação">0:00</span><button data-ssp="notas" aria-label="Abrir as notas em outra janela, só para você">Notas</button><button data-ssp="x" aria-label="Sair">✕</button></div></div>`; gira(); notas();
  }
  /* as notas nunca aparecem na tela da apresentação: abrem numa janela separada (para o seu monitor) */
  function notas(abre) {
    if (abre) { if (S.win && !S.win.closed) S.win.close(); S.win = window.open("", "ss-notas", "width=460,height=560"); if (!S.win) return toast("O navegador bloqueou a janela das notas. Libere pop-ups para este site.") }
    const w = S.win, d = S.cur; if (!w || w.closed || !S.pres) return; const i = S.pres.i, p = d.slides[i + 1]; try { w.document.title = "Notas da apresentação"; w.document.body.style.cssText = "margin:0;padding:20px;background:#0b1026;color:#fff;font:20px/1.5 system-ui,sans-serif"; w.document.body.innerHTML = `<small style="opacity:.7">Slide ${i + 1} de ${d.slides.length}</small><h2 style="margin:4px 0 12px">${esc(d.slides[i].t || "")}</h2><p style="white-space:pre-wrap">${esc(d.slides[i].n || "Sem notas neste slide.")}</p>${p ? `<hr style="opacity:.3"><small style="opacity:.7">A seguir: ${esc(p.t || "")}</small>` : ""}` } catch (e) { }
  }
  function presGo(k) { const d = S.cur; if (!S.pres || !d) return; S.pres.i = Math.max(0, Math.min(d.slides.length - 1, S.pres.i + k)); presDraw() }
  function presEnd() { const o = $("#ss-pres"); if (o) o.remove(); clearInterval(S.rel); removeEventListener("resize", gira); if (S.win && !S.win.closed) S.win.close(); S.win = null; try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock() } catch (e) { } S.pres = null; document.documentElement.classList.remove("lg-open"); try { document.fullscreenElement && document.exitFullscreen() } catch (e) { } }

  /* ---------- baixar ---------- */
  /* cada slide é desenhado num canvas, igual ao que aparece na tela */
  function fundo(th) { return (x, W, H) => { if (/^repeating/.test(th.bg)) { x.fillStyle = "#fffdf5"; x.fillRect(0, 0, W, H); x.fillStyle = "#dbe4f3"; for (let y = W * .032; y < H; y += W * .032 + 1) x.fillRect(0, y, W, 1) } } }
  /* o que o CSS desenha sozinho (barra do título, marcador, travessão) vira elemento de verdade para sair na imagem */
  function real(h) {
    const el = (c, a, m) => { const i = document.createElement("i"); i.className = c; a[m || "append"](i) }, r = h.firstElementChild; if (/ss-l-(capa|final)/.test(r.className)) el("x-bola", r, "prepend"); h.querySelectorAll(".ss-h2").forEach(n => el("x-bar", n)); h.querySelectorAll(".ss-ul li").forEach(n => el("x-bul", n, "prepend")); h.querySelectorAll(".ss-who").forEach(n => { if (n.textContent.trim()) n.prepend("— ") });
    h.querySelectorAll(".ss-col .ss-body").forEach(n => { const b = n.innerHTML.split("<br>"); n.innerHTML = `<b class="x-1">${b[0]}</b>${b.length > 1 ? "<br>" + b.slice(1).join("<br>") : ""}` });
  }
  async function emPdf() {
    const d = S.cur; if (document.fonts && document.fonts.ready) await document.fonts.ready; const h = document.createElement("div"); h.className = "ss-foto"; h.setAttribute("aria-hidden", "true"); document.body.appendChild(h);
    try { return await PKU.pdfDeCanvas((async function* () { for (const s of d.slides) { h.innerHTML = slideHTML(d, s, false); real(h); await Promise.all([...h.querySelectorAll("img")].map(i => i.decode().catch(() => { }))); cabe(h); yield PKU.canvas(h.firstElementChild, 1920, fundo(T(d))) } })(), d.title) } finally { h.remove() }
  }
  async function pdf() { toast("Montando o PDF…"); try { pkDownload(await emPdf(), pkSafeName(S.cur.title || "Apresentação") + ".pdf") } catch (e) { console.error(e); toast("Não deu para gerar o PDF. Confira a internet.") } }
  async function pptx(toDrive) {
    const d = S.cur, th = T(d); toast("Montando o PowerPoint…");
    let P; try { P = await pkLib("https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js", "PptxGenJS") } catch (e) { return toast("Não deu para carregar o gerador de PowerPoint. Tente de novo com internet.") }
    const p = new P(); p.layout = "LAYOUT_WIDE"; p.title = d.title || "Apresentação"; p.author = (typeof nick === "function" && nick()) || "Jogos Enzola";
    const font = th.font.includes("Chakra") ? "Arial" : "Calibri", W = 13.333, H = 7.5, c = th.pfg, a = th.pacc;
    let at = null; const txt = (sd, t, o, f) => { if (!t) return; const e = (at.st || {})[f] || {}; sd.addText(t, { fontFace: font, color: c, fit: "shrink", ...o, ...(e.b ? { bold: true } : {}), ...(e.i ? { italic: true } : {}), ...(e.c ? { color: e.c.slice(1).toUpperCase() } : {}), fontSize: Math.round((o.fontSize || 20) * (e.z || 1)) }) };
    for (const s of d.slides) {
      at = s; const sd = p.addSlide(); sd.background = { color: th.pbg }; if (s.n) sd.addNotes(s.n); if (s.img && s.l !== "imagem") { const im = await PKU.foto(s.img), k = Math.min(4.4 / im.width, 5 / im.height); sd.addImage({ data: s.img, x: W - 0.5 - im.width * k, y: (H - im.height * k) / 2 + .3, w: im.width * k, h: im.height * k }) }
      if (s.l === "capa" || s.l === "final") { sd.addShape(p.ShapeType.rect, { x: 0.8, y: 2.6, w: 1.2, h: 0.12, fill: { color: a }, line: { color: a } }); txt(sd, s.t, { x: 0.8, y: 2.8, w: W - 1.6, h: 1.6, fontSize: 44, bold: true, align: s.l === "final" ? "center" : "left" }, "t"); txt(sd, s.s, { x: 0.8, y: 4.4, w: W - 1.6, h: 0.8, fontSize: 22, color: c, transparency: 25, align: s.l === "final" ? "center" : "left" }, "s") }
      else if (s.l === "citacao") { txt(sd, s.t, { x: 1.2, y: 1.8, w: W - 2.4, h: 2.8, fontSize: 34, italic: true, align: "center" }, "t"); txt(sd, s.s ? "— " + s.s : "", { x: 1.2, y: 4.8, w: W - 2.4, h: 0.7, fontSize: 20, color: a, align: "center" }, "s") }
      else {
        txt(sd, s.t, { x: 0.7, y: 0.45, w: W - 1.4, h: 1, fontSize: 32, bold: true }, "t"); sd.addShape(p.ShapeType.rect, { x: 0.7, y: 1.45, w: 1, h: 0.08, fill: { color: a }, line: { color: a } });
        if (s.l === "topicos") sd.addText(lines(s.b).map(x => ({ text: x, options: { bullet: true, breakLine: true } })), { x: 0.9, y: 1.8, w: W - 1.8, h: H - 2.4, fontSize: Math.round(24 * (((s.st || {}).b || {}).z || 1)), bold: !!((s.st || {}).b || {}).b, italic: !!((s.st || {}).b || {}).i, color: ((s.st || {}).b || {}).c ? s.st.b.c.slice(1).toUpperCase() : c, fontFace: font, valign: "top", paraSpaceAfter: 10, fit: "shrink" });
        else if (s.l === "duas") { txt(sd, s.b, { x: 0.7, y: 1.8, w: (W - 2) / 2, h: H - 2.4, fontSize: 22, valign: "top" }, "b"); txt(sd, s.b2, { x: W / 2 + 0.3, y: 1.8, w: (W - 2) / 2, h: H - 2.4, fontSize: 22, valign: "top" }, "b2") }
        else if (s.l === "numeros") ["b", "b2", "b3"].forEach((f, k) => { const [n, ...r] = lines(s[f]); const x = 0.7 + k * ((W - 1.4) / 3); txt(sd, n || "", { x, y: 2.4, w: (W - 1.4) / 3 - 0.2, h: 1.4, fontSize: 54, bold: true, color: a, align: "center" }); txt(sd, r.join(" "), { x, y: 3.9, w: (W - 1.4) / 3 - 0.2, h: 0.9, fontSize: 20, align: "center" }) });
        else if (s.l === "imagem") { if (s.img) { const im = await PKU.foto(s.img), k = Math.min((W - 3) / im.width, (H - 3) / im.height); sd.addImage({ data: s.img, x: (W - im.width * k) / 2, y: 1.7 + (H - 3 - im.height * k) / 2, w: im.width * k, h: im.height * k }) } txt(sd, s.s, { x: 0.7, y: H - 1.1, w: W - 1.4, h: 0.6, fontSize: 18, align: "center" }, "s") }
      }
    }
    const name = pkSafeName(d.title || "Apresentação") + ".pptx";
    try {
      const blob = await p.write({ outputType: "blob" });
      if (toDrive) pkSaveDrive(blob, name, "Documentos"); else pkDownload(blob, name);
    } catch (e) { toast("Não deu para gerar o PowerPoint.") }
  }

  /* ---------- montar com a IA ---------- */
  function iaAbre() {
    modalShell(`<h2>Montar com a IA</h2><p class="muted">Diga o assunto e para quem é. Depois você muda o que quiser.</p><form id="ss-ia" class="fld"><textarea id="ss-iat" rows="4" maxlength="1500" placeholder="Ex.: trabalho do 7º ano sobre a água, com dicas para economizar" required aria-label="Assunto"></textarea><label class="ss-ian">Quantos slides <input type="number" id="ss-ianq" min="3" max="12" value="7"></label><p class="muted pk-err" id="ss-iae" role="status" hidden></p><button class="btn">Montar</button></form>`); setTimeout(() => { const t = $("#ss-iat"); if (t) t.focus() }, 50);
    $("#ss-ia").onsubmit = async e => {
      e.preventDefault(); const t = $("#ss-iat").value.trim(), n = +$("#ss-ianq").value || 7, b = e.target.querySelector(".btn"); if (!t || b.disabled) return; b.disabled = true; b.textContent = "Montando…"; $("#ss-iae").hidden = true;
      try { const j = (await IAE.pede("slides", { tema: t, n }, 90000)).slides; if (!$("#ss-ia")) return; closeModal(); doIA(j) } catch (er) { const x = $("#ss-iae"); if (x) { x.textContent = er.message; x.hidden = false; b.disabled = false; b.textContent = "Montar" } }
    };
  }
  function doIA(j) {
    const s = v => String(v ?? "").slice(0, 700), L = (j.slides || []).filter(x => x && LAYOUTS[x.l] && x.l !== "imagem").slice(0, 14).map(x => sl(x.l, s(x.t), s(x.s), s(x.b), s(x.b2), { ...(x.b3 ? { b3: s(x.b3) } : {}), n: s(x.n) })); if (!L.length) return toast("Não consegui montar agora. Tente de novo.");
    const d = { id: uid(), title: s(j.titulo || L[0].t).slice(0, 80), theme: "enzola", slides: L, at: Date.now() }; S.decks.push(d); S.cur = d; S.i = 0; S.hist = []; saveLocal(); push(); editor($("#pk-root")); scrollTo(0, 0); toast("Pronto. Confira os dados antes de apresentar.");
  }
  /* ---------- eventos ---------- */
  async function mount(el) {
    if (!user) { el.innerHTML = `<p class="muted pk-err">Entre na sua conta para usar o Enzola Slides.</p>`; return }
    if (S.uid !== user.id) { S.uid = user.id; S.decks = [] } S.cur = null; S.hist = []; loadLocal(); home(el); N.puxa();
  }
  document.addEventListener("click", async e => {
    let b; const el = $("#pk-root");
    if ($("#ss-pres")) { if ((b = e.target.closest("[data-ssp]"))) { const a = b.dataset.ssp; return a === "x" ? presEnd() : a === "notas" ? notas(true) : presGo(a === "next" ? 1 : -1) } const pr = e.target.closest("#ss-pres"); if (!pr) return; const de = pr.classList.contains("deitado"), pos = de ? e.clientY / innerHeight : e.clientX / innerWidth; presGo(pos < 1 / 3 ? -1 : 1); return }
    if ((b = e.target.closest("[data-ss-addl]"))) { const d = S.cur; if (!d) return; snap(); const n = demo(b.dataset.ssAddl); n.id = uid(); d.slides.splice(S.i + 1, 0, n); S.i++; closeModal(); touch(); return editor(el) }
    if (!$(".ss-home") && !$(".ss-wrap")) return;
    if (e.target.closest("[data-ss-iaab]")) return iaAbre();
    if ((b = e.target.closest("[data-ss-new]"))) { const [t, th, mk] = TPL[b.dataset.ssNew]; const d = { id: uid(), title: b.dataset.ssNew === "branco" ? "" : t, theme: th, slides: mk(), at: Date.now() }; S.decks.push(d); S.cur = d; S.i = 0; S.hist = []; saveLocal(); push(); return editor(el) }
    if ((b = e.target.closest("[data-ss-del]"))) { e.stopPropagation(); const d = S.decks.find(x => x.id === b.dataset.ssDel); if (!d) return; d.del = true; d.at = Date.now(); saveLocal(); push(); home(el); PKU.undo("Apresentação apagada.", () => { d.del = false; d.at = Date.now(); saveLocal(); push(); if (!S.cur) home($("#pk-root")) }); return }
    if ((b = e.target.closest("[data-ss-open]"))) { S.cur = S.decks.find(x => x.id === b.dataset.ssOpen); S.i = 0; S.hist = []; return editor(el) }
    if ((b = e.target.closest("[data-ss-f]"))) {
      const d = S.cur, sd = d && d.slides[S.i]; if (!sd) return; const F = S.foco && sd[S.foco] !== undefined ? S.foco : "t", a = b.dataset.ssF; snap(); sd.st = sd.st || {}; const x = { ...(sd.st[F] || {}) };
      if (a === "b" || a === "i") x[a] = x[a] ? 0 : 1; else if (a === "mais" || a === "menos") x.z = Math.max(.5, Math.min(2, Math.round(((x.z || 1) + (a === "mais" ? .1 : -.1)) * 10) / 10)); if (a === "x") delete sd.st[F]; else sd.st[F] = x; touch(); return editor(el);
    }
    if ((b = e.target.closest("[data-ss-go]"))) { if (S.arr) return; S.foco = ""; S.i = +b.dataset.ssGo; return editor(el) }
    if ((b = e.target.closest("[data-ss]"))) {
      const a = b.dataset.ss, d = S.cur; if (b.closest(".ss-menu")) b.closest("details").open = false;
      if (!d) return;
      if (a === "add") return pickLayout(); if (a === "undo") return desfaz(); if (a === "env") return PKU.enviarArq("apresentação", emPdf, pkSafeName(d.title || "Apresentação") + ".pdf");
      if (/^(dup|del|noimg)$/.test(a)) snap();
      if (a === "dup") { const c = JSON.parse(JSON.stringify(d.slides[S.i])); c.id = uid(); d.slides.splice(S.i + 1, 0, c); S.i++ }
      else if (a === "del") { if (d.slides.length < 2) return; d.slides.splice(S.i, 1); S.i = Math.max(0, S.i - 1) }
      else if (a === "img") return chooseImg();
      else if (a === "noimg") d.slides[S.i].img = "";
      else if (a === "present") return present(S.i);
      else if (a === "pdf") return pdf();
      else if (a === "pptx") return pptx(false);
      else if (a === "drive") return pptx(true);
      else return;
      touch(); return editor(el);
    }
  });
  document.addEventListener("input", e => {
    const t = e.target; if (!S.cur) return;
    if (t.matches && t.matches("[data-sf]") && t.closest("#ss-canvas")) { snap("tx" + S.i + t.dataset.sf); S.cur.slides[S.i][t.dataset.sf] = t.innerText.replace(/\n{3,}/g, "\n\n").replace(/\n$/, ""); touch(); cabe($("#ss-canvas")); clearTimeout(S.thT); S.thT = setTimeout(thumbs, 500) }
    else if (t.id === "ss-notes") { S.cur.slides[S.i].n = t.value; touch() }
    else if (t.id === "ss-title") { S.cur.title = t.value.trim(); touch() }
  });
  document.addEventListener("change", e => {
    const t = e.target; if (!S.cur || !t.matches) return;
    if (t.matches("[data-ss-layout]")) { snap(); S.cur.slides[S.i].l = t.value; touch(); editor($("#pk-root")) }
    else if (t.matches("[data-ss-theme]")) { snap(); S.cur.theme = t.value; touch(); editor($("#pk-root")) }
    else if (t.matches("[data-ss-tr]")) { S.cur.tr = t.value; touch() }
    else if (t.matches("[data-ss-cor]")) { snap(); const s = S.cur.slides[S.i], F = S.foco && s[S.foco] !== undefined ? S.foco : "t"; s.st = s.st || {}; s.st[F] = { ...(s.st[F] || {}), c: t.value }; touch(); editor($("#pk-root")) }
  });
  document.addEventListener("paste", e => { const t = e.target; if (t.closest && t.closest("#ss-canvas [data-sf]")) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")) } });
  document.addEventListener("keydown", e => {
    if ($("#ss-pres")) { if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); presGo(1) } else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); presGo(-1) } else if (e.key === "Escape") presEnd(); return }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-ss-open]")) { e.preventDefault(); e.target.click() }
  });
  document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.closest && e.target.closest("#ss-canvas [data-sf]")) { e.preventDefault(); e.stopPropagation(); if (!document.execCommand("insertLineBreak")) document.execCommand("insertHTML", false, "<br><br>"); e.target.closest("[data-sf]").dispatchEvent(new Event("input", { bubbles: true })) } }, true);
  document.addEventListener("focusin", e => { const f = e.target.closest && e.target.closest("#ss-canvas [data-sf]"); if (!f || !S.cur) return; S.foco = f.dataset.sf; const x = (S.cur.slides[S.i].st || {})[S.foco] || {}, o = $("#ss-fo"); if (o) o.textContent = { t: "Título", s: "Subtítulo", b: "Texto", b2: "Texto 2", b3: "Texto 3" }[S.foco]; document.querySelectorAll('[data-ss-f="b"],[data-ss-f="i"]').forEach(b => b.setAttribute("aria-pressed", !!x[b.dataset.ssF])) });
  document.addEventListener("pointermove", () => { if (S.pres) dica() });
  /* segurar e arrastar a miniatura muda a ordem */
  (function () {
    let p = null; const fim = () => { if (!p) return; clearTimeout(p.t); document.querySelectorAll(".ss-th.leva,.ss-th.antes").forEach(x => x.classList.remove("leva", "antes")); p = null };
    document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".ss-rail [data-ss-go]"); if (!b || e.button) return; fim(); p = { de: +b.dataset.ssGo, x: e.clientX, y: e.clientY, toq: e.pointerType !== "mouse", b }; const lig = () => { if (p) { p.on = true; p.b.classList.add("leva") } }; p.lig = lig; if (p.toq) p.t = setTimeout(lig, 220) });
    document.addEventListener("pointermove", e => { if (!p) return; const d = Math.hypot(e.clientX - p.x, e.clientY - p.y); if (!p.on) { if (p.toq ? d > 9 : d > 6) { if (p.toq) return fim(); p.lig() } else return } const q = document.elementFromPoint(e.clientX, e.clientY), t = q && q.closest && q.closest(".ss-rail [data-ss-go]"); document.querySelectorAll(".ss-th.antes").forEach(x => x.classList.remove("antes")); if (t) { t.classList.add("antes"); p.para = +t.dataset.ssGo } });
    document.addEventListener("touchmove", e => { if (p && p.on) e.preventDefault() }, { passive: false });
    document.addEventListener("pointerup", () => { if (!p) return; const { on, de, para } = p; fim(); if (!on) return; S.arr = true; setTimeout(() => { S.arr = false }, 60); const d = S.cur; if (d && para != null && para !== de) { snap(); const [s] = d.slides.splice(de, 1); d.slides.splice(para, 0, s); S.i = para; touch(); editor($("#pk-root")) } }); document.addEventListener("pointercancel", fim);
  })();
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && $("#ss-pres") && S.pres && S.pres.fs) presEnd(); if (document.fullscreenElement && S.pres) S.pres.fs = true });
  PK.slides = { mount, stop() { if (S.cur) { saveLocal(); push() } presEnd(); S.cur = null } };
})();
