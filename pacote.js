/* Jogos Enzola — Pacote Enzola (aba própria): ferramentas do dia a dia.
   Cada ferramenta fica num arquivo pk-*.js que só é baixado quando a pessoa abre (o site continua leve).
   Este arquivo tem a tela inicial do pacote, a abertura das ferramentas e funções comuns (baixar arquivo, salvar no Drive,
   carregar bibliotecas de fora). Rotas: #pacote e #pacote/<ferramenta>. */
/* em ordem alfabética: ferramenta nova entra no lugar certo sozinha */
const PK_TOOLS = [
  { id: "calc", e: "🧮", n: "Calculadora", d: "Normal, científica, financeira (juros, financiamento, parcelado), conversor e porcentagens.", c1: "#64748b", c2: "#334155" },
  { id: "conv", e: "📄", n: "Conversor de arquivos", d: "PDF, Word e imagens: juntar, dividir, girar, comprimir e converter.", c1: "#ef4444", c2: "#991b1b" },
  { id: "camp", e: "🏆", n: "Criador de Campeonato", d: "De qualquer jogo: pontuação do seu jeito, mata-mata, grupos ou pontos corridos, com moderadores, leitura de prints e desempenho de cada jogador.", c1: "#eab308", c2: "#15803d" },
  { id: "tierlist", e: "🥇", n: "Criador de Tier List", d: "Tier list de qualquer coisa, com modelos prontos, fotos, temas e imagem para postar.", c1: "#f43f5e", c2: "#f59e0b" },
  { id: "bank", e: "🏦", n: "Enzola Bank", d: "Seu saldo, extrato, EnzolaCripto, Pix de moedas e o seu cartão.", c1: "#7c3aed", c2: "#1e1b4b" },
  { id: "docs", e: "📝", n: "Enzola Docs", d: "Bloco de anotações com cara de Word: formatação, imagens, tabelas e exportar.", c1: "#2563eb", c2: "#0ea5e9" },
  { id: "drive", e: "🗂️", n: "Enzola Drive", d: "Suas pastas e arquivos guardados na nuvem, em qualquer aparelho.", c1: "#3b82f6", c2: "#1e3a8a" },
  { id: "slides", e: "📊", n: "Enzola Slides", d: "Apresentações com cara de PowerPoint: modelos, temas, modo apresentação e baixar em .pptx ou PDF.", c1: "#f97316", c2: "#db2777" },
  { id: "pedia", e: "🔎", n: "Enzolapédia", d: "Pesquise qualquer coisa: sites, vídeos, imagens, notícias e receitas.", c1: "#f59e0b", c2: "#ea580c" },
  { id: "editor", e: "🎬", n: "Estúdio de foto e vídeo", d: "Filtros, cortes, textos, figurinhas e cortar vídeos.", c1: "#a855f7", c2: "#6d28d9" },
  { id: "qr", e: "🔳", n: "Leitor de QR code", d: "Leia QR codes pela câmera ou por foto (links, Wi-Fi, Pix, contatos) e crie os seus.", c1: "#111827", c2: "#4f46e5" },
  { id: "estudo", e: "📚", n: "Matérias pra Estudo", d: "Aulas do Enzola por nível e matéria, com resumo e quiz que dá moedas.", c1: "#0ea5e9", c2: "#4338ca" },
  { id: "pc", e: "🖥️", n: "Montador de PC", d: "Monte seu PC peça por peça: preço, compatibilidade, FPS nos jogos e montagem passo a passo.", c1: "#06b6d4", c2: "#1e3a8a" },
  { id: "plano", e: "🗓️", n: "Planejamento", d: "Rotina do dia com lembretes, treino, dieta e água, tarefas com ✅, hábitos, previsão de gastos, cofrinhos e metas do ano.", c1: "#14b8a6", c2: "#6366f1" },
  { id: "sorteio", e: "🎲", n: "Sorteador", d: "Sorteie nomes, números, times, dado e moeda.", c1: "#10b981", c2: "#047857" },
  { id: "testes", e: "🧪", n: "Testes", d: "Quizzes de personalidade (qual personagem do Enzola, de videogame, qual figura histórica, que gamer você é…) e avaliações de triagem.", c1: "#0ea5e9", c2: "#a855f7" },
].sort((a, b) => a.n.localeCompare(b.n, "pt-BR"));
const PK = {};                       // cada pk-*.js registra aqui: PK.calc = { mount(el, arg), stop() }
const pk = { cur: null, loaded: {}, libs: {} };
const pkTool = id => PK_TOOLS.find(t => t.id === id);
function pkNeed(id) {
  if (pk.loaded[id]) return pk.loaded[id];
  return pk.loaded[id] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = `pk-${id}.js?v=${window.APP_V || "1"}`; s.onload = res; s.onerror = () => { delete pk.loaded[id]; rej(new Error("load")) }; document.head.appendChild(s) });
}
/* bibliotecas de fora (pdf-lib, pdf.js, mammoth, jszip), baixadas só quando precisa */
function pkLib(url, global) {
  if (global && window[global]) return Promise.resolve(window[global]);
  if (pk.libs[url]) return pk.libs[url];
  return pk.libs[url] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = url; s.onload = () => res(global ? window[global] : true); s.onerror = () => { delete pk.libs[url]; rej(new Error("Não consegui baixar uma parte da ferramenta. Confira a internet.")) }; document.head.appendChild(s) });
}
function pkStop() { const c = pk.cur && PK[pk.cur]; if (c && c.stop) try { c.stop() } catch (e) { console.error(e) } pk.cur = null }
function pkRender(arg) {
  const el = $("#pacote"); if (!el) return;
  const id = (arg || "").split("/")[0];
  if (id === "aq10") { pkOpen("testes", "aq10"); return }   // endereço antigo do teste de traços autistas
  if (id && pkTool(id)) { pkOpen(id, (arg || "").split("/").slice(1).join("/")); return }
  pkStop();
  const rec = (lsGet("pk-recent") || []).map(pkTool).filter(Boolean).slice(0, 3);
  el.innerHTML = `<div class="pkt">
    <header class="pk-hero"><div><h2 class="h">Ferramentas</h2><p class="muted">Tudo o que você precisa para estudar, trabalhar e criar, sem sair do site.</p></div><img src="ia-enzola.webp" alt="" class="pk-mascot" width="96" height="96"></header>
    ${rec.length ? `<div class="pk-rec"><span>Usados por último:</span>${rec.map(t => `<a href="#pacote/${t.id}" class="pk-chip">${t.e} ${esc(t.n)}</a>`).join("")}</div>` : ""}
    <div class="pk-grid">${PK_TOOLS.map(t => `<a class="pk-card" href="#pacote/${t.id}" style="--c1:${t.c1};--c2:${t.c2}"><span class="pk-ico">${t.e}</span><span class="pk-big" aria-hidden="true">${t.e}</span><b>${esc(t.n)}</b><small>${esc(t.d)}</small><span class="pk-go">Abrir →</span></a>`).join("")}</div></div>`;
}
async function pkOpen(id, sub) {
  const el = $("#pacote"), t = pkTool(id); if (!el || !t) return;
  if (pk.cur && pk.cur !== id) pkStop();
  const a = (lsGet("pk-recent") || []).filter(x => x !== id); a.unshift(id); lsSet("pk-recent", a.slice(0, 6));
  el.innerHTML = `<div class="pkt pk-in"><div class="pk-bar"><a class="btn ghost sm" href="#pacote">← Ferramentas</a><b class="pk-title">${t.e} ${esc(t.n)}</b></div><div id="pk-root" class="pk-root"><div class="hub-load"><span class="hub-spin"></span>Abrindo ${esc(t.n)}…</div></div></div>`;
  try { await pkNeed(id) } catch (e) { const r = $("#pk-root"); if (r) r.innerHTML = `<p class="muted pk-err">Não consegui abrir agora. Confira a internet e tente de novo.</p>`; return }
  const r = $("#pk-root"); if (!r || !PK[id]) return;
  pk.cur = id; r.innerHTML = "";
  try { PK[id].mount(r, sub || "") } catch (e) { console.error(e); r.innerHTML = `<p class="muted pk-err">Algo deu errado ao abrir esta ferramenta.</p>` }
}

/* ---------- comuns ---------- */
function pkDownload(blob, name) {
  const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
const pkSize = n => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + " KB" : n < 1073741824 ? (n / 1048576).toFixed(1).replace(".0", "") + " MB" : (n / 1073741824).toFixed(2) + " GB";
const pkSafeName = s => String(s || "arquivo").normalize("NFC").replace(/[\\/:*?"<>|#%\u0000-\u001f]/g, "-").replace(/\s+/g, " ").trim().slice(0, 120) || "arquivo";
/* nomes no armazenamento: sem acento/espaço (o Supabase recusa alguns caracteres); o nome bonito vai codificado */
const pkKey = s => encodeURIComponent(pkSafeName(s)).replace(/%20/g, "+").replace(/[!'()*~]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%/g, "@");
const pkUnkey = s => { try { return decodeURIComponent(String(s).replace(/@/g, "%").replace(/\+/g, " ")) } catch (e) { return s } };
const PK_QUOTA = 200 * 1048576, PK_MAXFILE = 25 * 1048576;
/* sobe um arquivo para o Enzola Drive (pasta "folder", ex.: "Documentos/Escola"). Devolve o caminho. */
async function pkDriveUp(blob, name, folder = "") {
  if (!user || !sb) throw new Error("Entre na sua conta para usar o Drive.");
  if (blob.size > PK_MAXFILE) throw new Error(`O arquivo passa de ${pkSize(PK_MAXFILE)} (limite por arquivo).`);
  const base = `${user.id}${folder ? "/" + folder.split("/").filter(Boolean).map(pkKey).join("/") : ""}`;
  const nm = pkSafeName(name), dot = nm.lastIndexOf("."), stem = dot > 0 ? nm.slice(0, dot) : nm, ext = dot > 0 ? nm.slice(dot) : "";
  for (let i = 0; i < 30; i++) {
    const n2 = i ? `${stem} (${i})${ext}` : nm, path = `${base}/${pkKey(n2)}`;
    const r = await sb.storage.from("drive").upload(path, blob, { contentType: blob.type || "application/octet-stream", upsert: false, cacheControl: "3600" });
    if (!r.error) return path;
    if (!/exist|duplicate|409/i.test(r.error.message || r.error.statusCode || "")) throw new Error(/bucket|not found/i.test(r.error.message) ? "O Drive ainda não está pronto no servidor." : "Não deu para enviar: " + r.error.message);
  }
  throw new Error("Já existem muitos arquivos com esse nome.");
}
/* botão "Salvar no Drive" padrão: pede a pasta e envia */
async function pkSaveDrive(blob, name, folder = "Ferramentas") {
  try { toast("☁️ Enviando para o Drive…"); await pkDriveUp(blob, name, folder); toast(`✅ Salvo no Drive em “${folder}”.`) } catch (e) { toast(e.message || "Não deu para salvar no Drive.") }
}
/* lê um arquivo escolhido como ArrayBuffer / DataURL / texto */
const pkRead = (f, how = "buf") => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); how === "url" ? r.readAsDataURL(f) : how === "text" ? r.readAsText(f) : r.readAsArrayBuffer(f) });
/* escolher arquivo(s) do aparelho OU do Drive */
function pkPick(accept, multiple) {
  return new Promise(res => { const i = document.createElement("input"); i.type = "file"; if (accept) i.accept = accept; i.multiple = !!multiple; i.onchange = () => res([...i.files]); i.click() });
}
/* pergunta com campo de texto (janela do próprio site) */
function pkAsk(title, value = "", ok = "Salvar", ph = "") {
  return new Promise(res => {
    modalShell(`<h2>${esc(title)}</h2><form id="pk-ask" class="pk-ask"><label class="inp"><input id="pk-ask-i" value="${esc(value)}" placeholder="${esc(ph)}" autocomplete="off" maxlength="120"></label><div class="cg-menu-a"><button type="button" class="btn ghost" data-pkask="x">Cancelar</button><button class="btn">${esc(ok)}</button></div></form>`);
    const i = $("#pk-ask-i"); setTimeout(() => { i.focus(); const d = value.lastIndexOf("."); i.setSelectionRange(0, d > 0 ? d : value.length) }, 30);
    let done = false; const fin = v => { if (done) return; done = true; obs.disconnect(); closeModal(); res(v) };
    $("#pk-ask").addEventListener("submit", e => { e.preventDefault(); fin(i.value.trim() || null) });
    $("[data-pkask]").addEventListener("click", () => fin(null));
    const obs = new MutationObserver(() => { if (!$("#pk-ask")) { if (!done) { done = true; obs.disconnect(); res(null) } } }); obs.observe($("#modal"), { childList: true });
  });
}
function pkConfirm(title, txt, ok = "Confirmar") {
  return new Promise(res => {
    modalShell(`<h2>${esc(title)}</h2><p class="muted">${esc(txt)}</p><div class="cg-menu-a"><button class="btn ghost" data-pkc="0">Cancelar</button><button class="btn pk-danger" data-pkc="1">${esc(ok)}</button></div>`);
    let done = false; const fin = v => { if (done) return; done = true; obs.disconnect(); closeModal(); res(v) };
    document.querySelectorAll("[data-pkc]").forEach(b => b.addEventListener("click", () => fin(b.dataset.pkc === "1")));
    const obs = new MutationObserver(() => { if (!document.querySelector("[data-pkc]") && !done) { done = true; obs.disconnect(); res(false) } }); obs.observe($("#modal"), { childList: true });
  });
}
/* apaga todos os arquivos do Drive da pessoa (usado antes de excluir a conta) */
async function pkDriveWipe() {
  if (!user || !sb) return; const B = sb.storage.from("drive"), all = [];
  const walk = async (p, d) => { const r = await B.list(p, { limit: 1000 }); if (r.error) return; for (const o of r.data) { const q = `${p}/${o.name}`; if (o.id) all.push(q); else if (d < 12) await walk(q, d + 1) } };
  await walk(user.id, 0); for (let i = 0; i < all.length; i += 100) await B.remove(all.slice(i, i + 100));
}
