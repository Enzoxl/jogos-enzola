/* Jogos Enzola — Pacote Enzola (aba própria): ferramentas do dia a dia.
   Cada ferramenta fica num arquivo pk-*.js que só é baixado quando a pessoa abre (o site continua leve).
   Este arquivo tem a tela inicial do pacote, a abertura das ferramentas e funções comuns (baixar arquivo, salvar no Drive,
   carregar bibliotecas de fora). Rotas: #pacote e #pacote/<ferramenta>. */
/* em ordem alfabética: ferramenta nova entra no lugar certo sozinha. d = descrição curta da tela; k = palavras que a lupa encontra */
const PK_TOOLS = [
  { id: "calc", e: "🧮", n: "Calculadora", d: "Contas, juros e conversões", k: "Normal, científica, financeira (juros, financiamento, parcelado), conversor e porcentagens." },
  { id: "conv", e: "📄", n: "Conversor de arquivos", d: "PDF, Word e imagens", k: "PDF, Word e imagens: juntar, dividir, girar, comprimir e converter. Transforma partitura em PDF ou foto em MusicXML e MIDI." },
  { id: "camp", e: "🏆", n: "Criador de Campeonato", d: "Tabela, partidas e prints", k: "De qualquer jogo: pontuação do seu jeito, mata-mata, grupos ou pontos corridos, com moderadores, leitura de prints e desempenho de cada jogador. Tem também o acompanhamento da ranqueada de Wild Rift, com nota por função." },
  { id: "tierlist", e: "🥇", n: "Criador de Tier List", d: "Listas para postar", k: "Tier list de qualquer coisa, com modelos prontos, fotos, temas e imagem para postar." },
  { id: "entrevista", e: "💼", n: "Entrevista de Emprego", d: "Treino, notas e dicas", k: "Simulador de entrevista de emprego: banco de vagas (carregador de rolos, repositor de frios, telemarketing, administrativo, liderança, diretoria…), análise do currículo, perguntas da vaga, alternativas de resposta, dicas e nota no final." },
  { id: "bank", e: "🏦", n: "Enzola Bank", d: "Moedas, Pix e cartão", k: "Seu saldo, extrato, EnzolaCripto, Pix de moedas e o seu cartão." },
  { id: "docs", e: "📝", n: "Enzola Docs", d: "Textos e anotações", k: "Bloco de anotações com cara de Word: formatação, imagens, tabelas e exportar." },
  { id: "drive", e: "🗂️", n: "Enzola Drive", d: "Arquivos na nuvem", k: "Suas pastas e arquivos guardados na nuvem, em qualquer aparelho." },
  { id: "slides", e: "📊", n: "Enzola Slides", d: "Apresentações", k: "Apresentações com cara de PowerPoint: modelos, temas, modo apresentação e baixar em .pptx ou PDF." },
  { id: "pedia", e: "🔎", n: "Enzolapédia", d: "Pesquisa na internet", k: "Pesquise qualquer coisa: sites, vídeos, imagens, notícias e receitas." },
  { id: "editor", e: "🎬", n: "Estúdio de foto e vídeo", d: "Editar e cortar", k: "Filtros, cortes, textos, figurinhas e cortar vídeos." },
  { id: "qr", e: "🔳", n: "Leitor de QR code", d: "Ler e criar", k: "Leia QR codes pela câmera ou por foto (links, Wi-Fi, Pix, contatos) e crie os seus." },
  { id: "estudo", e: "📚", n: "Matérias pra Estudo", d: "Resumos e quiz", k: "Aulas do Enzola por nível e matéria, com resumo e quiz que dá moedas." },
  { id: "pc", e: "🖥️", n: "Montador de PC", d: "Peças, preço e FPS", k: "Monte seu PC peça por peça: preço, compatibilidade, FPS nos jogos e montagem passo a passo." },
  { id: "piano", e: "🎹", n: "Piano", d: "Toque e aprenda músicas", k: "Simulador de piano com 88 teclas, pedal e gravação. Adicione partituras da internet em MusicXML, MIDI ou PDF, veja as notas caindo ou na pauta e aprenda no seu ritmo. Aulas de piano do zero, para iniciante. Teclado, música, tocar." },
  { id: "plano", e: "🗓️", n: "Planejamento", d: "Rotina, gastos e metas", k: "Rotina do dia com lembretes, treino, dieta e água, tarefas com ✅, hábitos, previsão de gastos, cofrinhos e metas do ano." },
  { id: "sorteio", e: "🎲", n: "Sorteador", d: "Nomes, números e times", k: "Sorteie nomes, números, times, dado e moeda." },
  { id: "tradutor", e: "🌍", n: "Tradutor", d: "Texto, voz e foto", k: "Traduza textos, falas e fotos em mais de 30 idiomas, ouça a pronúncia e guarde as traduções. Também abre no Google Tradutor." },
  { id: "testes", e: "🧪", n: "Testes", d: "Quizzes e avaliações", k: "Quizzes de personalidade (qual personagem do Enzola, de videogame, qual figura histórica, que gamer você é…) e avaliações de triagem." },
].sort((a, b) => a.n.localeCompare(b.n, "pt-BR"));
/* desenho de cada ferramenta: só tons do azul do site, com um único detalhe dourado (a coroa do Enzola), que se mexe ao passar o mouse.
   classes: a = azul, b = azul claro de fundo, c = claro, t = traço azul, o = dourado, k = traço dourado */
const pkR = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`, pkL = (d, c = "t") => `<path d="${d}" class="${c}"/>`, pkO = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const PK_ART = {
  tradutor: pkR(8, 5, 46, 36, 8, "b") + pkL("M18 39v11l12-11z", "b") + pkL("M22 31l9-19 9 19M25.500 24.500h11") + `<g class="g">${pkR(42, 23, 46, 32, 8, "a")}${pkL("M78 53v9l-11-9z", "a")}${pkL("M54 32h22M65 28v4M72 32c-2 8-9 14-16 16M58 36c3 6 9 10 15 12", "k")}</g>`,
  calc: pkR(27, 3, 42, 58, 8, "b") + pkR(33, 9, 30, 11, 3, "c") + [0, 1, 2].map(l => [0, 1, 2].map(k => l === 2 && k === 2 ? "" : pkR(33 + k * 11, 26 + l * 11, 8, 8, 2.5, "a")).join("")).join("") + pkR(55, 48, 8, 8, 2.5, "o"),
  conv: pkR(12, 12, 30, 40, 5, "b") + pkL("M19 23h16M19 31h16M19 39h9") + pkR(56, 12, 30, 40, 5, "a") + pkL("M61 44l8-11 6 7 3-4 4 8z", "c") + pkL("M43 32h12M50 26l6 6-6 6", "k"),
  camp: pkR(8, 6, 22, 9, 3, "b") + pkR(8, 20, 22, 9, 3, "a") + pkR(8, 35, 22, 9, 3, "a") + pkR(8, 49, 22, 9, 3, "b") + pkL("M30 10.500h7v14h-7M30 39.500h7v14h-7M37 17.500h9v29h-9M46 32h8") + `<g class="g">${pkL("M60 18h20v9a10 10 0 0 1-20 0zM67.500 36h5v6h-5zM62 42h16v5H62z", "o")}${pkL("M60 21h-5c0 7 2 9 6 9M80 21h5c0 7-2 9-6 9", "k")}</g>`,
  tierlist: [["o", 3], ["a", 2], ["a", 1]].map(([c, n], i) => pkR(12, 5 + i * 19, 16, 16, 4, c) + pkR(31, 5 + i * 19, 53, 16, 4, "b") + Array.from({ length: n }, (_, k) => pkR(34 + k * 13, 8 + i * 19, 10, 10, 3, "c")).join("")).join(""),
  bank: `<g transform="rotate(-9 48 32)">${pkR(20, 6, 58, 37, 6, "b")}</g>` + pkR(17, 19, 60, 38, 6, "a") + pkR(17, 27, 60, 7, 0, "d") + pkR(23, 44, 20, 4, 2, "c") + `<g class="g">${pkO(74, 50, 11, "o")}${pkL("M74 44.500v11M70.500 47.500h5a2.300 2.300 0 0 1 0 4.500h-3.500a2.300 2.300 0 0 0 0 4.500", "e")}</g>`,
  entrevista: pkR(10, 8, 46, 30, 8, "b") + pkL("M20 38l-3 10 13-10z", "b") + pkL("M19 18h28M19 27h18") + pkR(44, 24, 42, 28, 8, "a") + pkL("M76 52l4 9-14-9z", "a") + pkR(52, 32, 20, 4, 2, "c") + pkR(52, 41, 13, 4, 2, "c") + `<g class="g">${pkO(78, 22, 11, "o")}${pkL("M73 22l3.5 3.8 6.5-7.5", "e")}</g>`,
  docs: pkR(22, 3, 44, 58, 6, "b") + pkR(29, 11, 20, 5, 2.5, "c") + pkL("M30 25h28M30 33h28M30 41h18") + `<g class="g">${pkL("M52 50l3-9 20-20 6 6-20 20z", "o")}</g>`,
  drive: pkL("M14 14a5 5 0 0 1 5-5h16l7 8h34a5 5 0 0 1 5 5v30H14z", "b") + `<g class="g">${pkR(27, 14, 40, 30, 4, "o")}</g>` + pkR(32, 8, 40, 30, 4, "c") + pkL("M12 27h72l-5 27a5 5 0 0 1-5 4H22a5 5 0 0 1-5-4z", "a"),
  slides: pkR(12, 5, 72, 44, 6, "b") + pkL("M48 49v6M36 60l12-6 12 6") + pkR(24, 29, 10, 13, 2, "a") + pkR(37, 22, 10, 20, 2, "a") + pkR(50, 26, 10, 16, 2, "a") + pkR(63, 13, 10, 29, 2, "o"),
  pedia: pkR(8, 8, 58, 48, 6, "b") + pkR(15, 15, 26, 5, 2.5, "c") + pkL("M16 29h16M16 38h12M16 47h20") + `<g class="g">${pkL("M68 45l13 13", "K")}${pkO(56, 33, 16, "m")}${pkO(56, 33, 16, "k")}${pkL("M47 32a9 9 0 0 1 8-8", "u")}</g>`,
  editor: pkR(14, 5, 68, 42, 6, "b") + pkL("M14 41l18-19 13 13 9-8 28 20H20a6 6 0 0 1-6-6z", "a") + pkO(68, 17, 5.5, "c") + pkR(14, 53, 68, 6, 3, "b") + pkR(14, 53, 34, 6, 3, "a") + `<g class="g">${pkO(48, 56, 6, "o")}</g>`,
  qr: [[25, 9], [55, 9], [25, 39]].map(([x, y]) => pkR(x, y, 16, 16, 4, "a") + pkR(x + 5, y + 5, 6, 6, 1.5, "c")).join("") + [[45, 12], [45, 20], [28, 29], [37, 29], [46, 30], [55, 29], [64, 30], [46, 40], [55, 40], [64, 47], [55, 50], [46, 50]].map(([x, y]) => pkR(x, y, 6, 6, 1.5, "b")).join("") + pkL("M16 14V6a4 4 0 0 1 4-4h8M68 2h8a4 4 0 0 1 4 4v8M80 50v8a4 4 0 0 1-4 4h-8M28 62h-8a4 4 0 0 1-4-4v-8") + `<g class="g">${pkL("M14 32h68", "k")}</g>`,
  estudo: pkL("M48 15C39 7 25 7 12 10v42c13-3 27-3 36 5z", "a") + pkL("M48 15c9-8 23-8 36-5v42c-13-3-27-3-36 5z", "b") + pkL("M20 21c7-1 13 0 20 4M20 31c7-1 13 0 20 4", "u") + pkL("M56 35c7-4 13-5 20-4M56 44c7-4 13-5 20-4") + `<g class="g">${pkL("M65 5h10v24l-5-5-5 5z", "o")}</g>`,
  pc: pkR(10, 9, 44, 32, 5, "b") + pkR(15, 14, 34, 22, 2, "a") + pkL("M20 29l7-7 5 5 9-8", "u") + pkL("M32 41v10M22 53h20") + pkR(60, 5, 27, 54, 5, "a") + pkO(73.5, 21, 8.5, "d") + `<g class="g f">${pkO(73.5, 21, 8.5, "k")}${pkL("M73.500 14v14M66.500 21h14", "k")}</g>` + pkO(73.5, 43, 8.5, "d") + pkO(73.5, 43, 3, "c"),
  piano: pkR(10, 8, 76, 50, 7, "b") + pkR(10, 8, 76, 15, 7, "a") + [0, 1, 2, 3, 4, 5].map(i => pkR(15 + i * 11.2, 25, 10, 28, 2.5, "c")).join("") + [0, 1, 3, 4].map(i => pkR(22.2 + i * 11.2, 25, 7, 17, 2, "d")).join("") + `<g class="g">${pkL("M62 16.500V4.500l13-2.500v12", "k")}${pkO(59, 16.500, 3.800, "o")}${pkO(72, 14, 3.800, "o")}</g>`,
  plano: pkR(17, 8, 62, 52, 7, "b") + pkL("M17 21v-6a7 7 0 0 1 7-7h48a7 7 0 0 1 7 7v6z", "a") + pkL("M31 3v9M65 3v9", "w") + [0, 1, 2, 3].map(k => [0, 1, 2].map(l => k === 2 && l === 1 ? "" : pkR(24 + k * 13, 26 + l * 11, 9, 8, 2, k + l < 2 ? "a" : "d")).join("")).join("") + `<g class="g">${pkO(54.5, 41, 9, "o")}${pkL("M50.500 41l3 3 5.500-6", "e")}</g>`,
  sorteio: `<g transform="rotate(12 65 38)">${pkR(48, 21, 34, 34, 8, "b")}${pkO(58, 31, 3, "a")}${pkO(72, 45, 3, "a")}${pkO(58, 45, 3, "a")}${pkO(72, 31, 3, "a")}</g><g class="g"><g transform="rotate(-12 31 31)">${pkR(13, 12, 37, 37, 9, "a")}${pkO(22, 21, 3.2, "c")}${pkO(41, 40, 3.2, "c")}${pkO(22, 40, 3.2, "c")}${pkO(41, 21, 3.2, "c")}${pkO(31.5, 30.5, 4.2, "o")}</g></g>`,
  testes: [0, 1, 2].map(i => pkR(12, 5 + i * 19, 72, 16, 8, i === 1 ? "a" : "b") + (i === 1 ? "" : pkO(21, 13 + i * 19, 4, "n")) + pkR(31, 11 + i * 19, [34, 42, 26][i], 4, 2, i === 1 ? "c" : "a")).join("") + `<g class="g">${pkO(21, 32, 6.5, "o")}${pkL("M18 32l2.200 2.300 4-4.500", "e")}</g>`,
};
const pkArt = id => `<svg class="pk-art" viewBox="0 0 96 64" aria-hidden="true" focusable="false">${PK_ART[id] || pkR(24, 8, 48, 48, 12, "a")}</svg>`;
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
  pkStop(); pk.n = (pk.n || 0) + 1;
  const rec = (lsGet("pk-recent") || []).map(pkTool).filter(Boolean).slice(0, 1);
  el.innerHTML = `<div class="pkt">
    <h2 class="h">Ferramentas</h2>
    ${rec.length ? `<a class="pk-cont" href="#pacote/${rec[0].id}"><span><small>Continuar em</small><b>${esc(rec[0].n)}</b></span>${pkArt(rec[0].id)}</a>` : ""}
    <div class="pk-list">${PK_TOOLS.map(t => `<a class="pk-tool" href="#pacote/${t.id}">${pkArt(t.id)}<span><b>${esc(t.n)}</b><small>${esc(t.d)}</small></span></a>`).join("")}</div></div>`;
}
/* barra do topo da ferramenta: um único "voltar". Dentro de um documento, lista etc., a ferramenta chama pkNav(rótulo, função, título) */
const pkBarHTML = t => `<a class="btn ghost sm" href="#pacote">← Ferramentas</a><b class="pk-title">${t.e} ${esc(t.n)}</b>${typeof $ === "function" && document.querySelector(".ia-fab") ? `<button class="pk-help" type="button" data-pk-help aria-label="Perguntar à IA do Enzola"><img src="ia-enzola.webp" alt="" width="34" height="34"></button>` : ""}`;
let pkBack = null;
function pkNav(label, fn, title) {
  const b = $("#pk-bar"), t = pkTool(pk.cur); if (!b || !t) return; pkBack = fn || null;
  b.innerHTML = pkBarHTML(t); if (!fn) return;
  b.firstElementChild.outerHTML = `<button class="btn ghost sm" type="button" data-pk-back>← ${esc(label)}</button>`; if (title) b.querySelector(".pk-title").textContent = title;
}
document.addEventListener("click", e => {
  if (!e.target.closest) return;
  if (e.target.closest("[data-pk-back]")) { const f = pkBack; if (f) f(); return }
  if (e.target.closest("[data-pk-help]")) { const f = document.querySelector(".ia-fab"); if (f) f.click() }
});
/* pedido confirmado na conversa com a IA: abre a ferramenta e entrega os dados para ela (PK.<ferramenta>.ia) */
function pkRecado(id, d) { if (pk.cur === id && PK[id] && PK[id].ia && $("#pk-root")) return PK[id].ia(d); pk.ia = { id, d }; if (location.hash === "#pacote/" + id) pkRender(id); else location.hash = "#pacote/" + id }
async function pkOpen(id, sub) {
  const el = $("#pacote"), t = pkTool(id); if (!el || !t) return;
  if (pk.cur && pk.cur !== id) pkStop(); pkBack = null; const my = pk.n = (pk.n || 0) + 1;
  const a = (lsGet("pk-recent") || []).filter(x => x !== id); a.unshift(id); lsSet("pk-recent", a.slice(0, 6));
  el.innerHTML = `<div class="pkt pk-in"><div class="pk-bar" id="pk-bar">${pkBarHTML(t)}</div><div id="pk-root" class="pk-root"><div class="hub-load"><span class="hub-spin"></span>Abrindo ${esc(t.n)}…</div></div></div>`;
  try { await pkNeed("util"); await pkNeed(id) } catch (e) { const r = $("#pk-root"); if (r) r.innerHTML = `<p class="muted pk-err">Não consegui abrir agora. Confira a internet e tente de novo.</p>`; return }
  const r = $("#pk-root"); if (!r || !PK[id] || my !== pk.n) return;
  pk.cur = id; r.innerHTML = "";
  try { await PK[id].mount(r, sub || ""); if (pk.ia && pk.ia.id === id) { const d = pk.ia.d; pk.ia = null; if (PK[id].ia) await PK[id].ia(d) } } catch (e) { console.error(e); r.innerHTML = `<p class="muted pk-err">Algo deu errado ao abrir esta ferramenta.</p>` }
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
/* envio com porcentagem: o cliente do Supabase não informa o progresso, então usa a mesma rota direto */
function pkSobe(path, blob, anda) {
  return new Promise(async res => {
    let tk = ""; try { tk = (await sb.auth.getSession()).data.session.access_token } catch (e) { } const base = sb.storage && sb.storage.url, key = sb.supabaseKey;
    if (!tk || !base || !key) return res(await sb.storage.from("drive").upload(path, blob, { contentType: blob.type || "application/octet-stream", upsert: false, cacheControl: "3600" }));
    const x = new XMLHttpRequest(); x.open("POST", `${base}/object/drive/${path.split("/").map(encodeURIComponent).join("/")}`); x.setRequestHeader("authorization", "Bearer " + tk); x.setRequestHeader("apikey", key); x.setRequestHeader("content-type", blob.type || "application/octet-stream"); x.setRequestHeader("cache-control", "max-age=3600"); x.setRequestHeader("x-upsert", "false");
    x.upload.onprogress = e => e.lengthComputable && anda(e.loaded / e.total); x.onerror = () => res({ error: { message: "Sem internet." } });
    x.onload = () => { if (x.status < 300) return res({ error: null }); let m = "erro " + x.status; try { const j = JSON.parse(x.responseText); m = j.message || j.error || m } catch (e) { } res({ error: { message: m, statusCode: String(x.status) } }) }; x.send(blob);
  });
}
async function pkDriveUp(blob, name, folder = "", anda) {
  if (!user || !sb) throw new Error("Entre na sua conta para usar o Drive.");
  if (blob.size > PK_MAXFILE) throw new Error(`O arquivo passa de ${pkSize(PK_MAXFILE)} (limite por arquivo).`);
  const base = `${user.id}${folder ? "/" + folder.split("/").filter(Boolean).map(pkKey).join("/") : ""}`;
  const nm = pkSafeName(name), dot = nm.lastIndexOf("."), stem = dot > 0 ? nm.slice(0, dot) : nm, ext = dot > 0 ? nm.slice(dot) : "";
  for (let i = 0; i < 30; i++) {
    const n2 = i ? `${stem} (${i})${ext}` : nm, path = `${base}/${pkKey(n2)}`;
    const r = anda ? await pkSobe(path, blob, anda) : await sb.storage.from("drive").upload(path, blob, { contentType: blob.type || "application/octet-stream", upsert: false, cacheControl: "3600" });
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
function pkConfirm(title, txt, ok = "Confirmar", bom) {
  return new Promise(res => {
    modalShell(`<h2>${esc(title)}</h2><p class="muted">${esc(txt)}</p><div class="cg-menu-a"><button class="btn ghost" data-pkc="0">Cancelar</button><button class="btn${bom ? "" : " pk-danger"}" data-pkc="1">${esc(ok)}</button></div>`);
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
