/* Jogos Enzola — editor de stories. O quadro é o mesmo 9:16 da tela de ver (stories.js), então o que aparece aqui é o que sai.
   hm.ed = { items, i, aud }: cada item é um story (várias fotos de uma vez viram vários stories).
   Item: img/vid (arquivo), url/vurl (prévia), W/H (tamanho), fit { k, x, y, m }, bg, music, layers.
   fit: k = zoom (1 = foto inteira), x e y = deslocamento em fração do quadro, m = fundo ("blur", "preto" ou número da cor). */
const stItem = o => ({ img: null, url: "", vid: null, vurl: "", W: 0, H: 0, fit: { k: 1, x: 0, y: 0, m: "blur" }, bg: 0, dur: null, music: null, layers: [], ...o });
const stVazio = it => !it.img && !it.vid && !it.music && !it.layers.length;
const stEl = i => document.querySelector(`#sc-fr [data-l="${i}"]`);

/* abrir: fotos ou vídeos já prontos (card do campeonato, por exemplo) ou uma publicação do feed. Sem nada, volta o rascunho */
async function stNovo(blobs = [], o = {}) {
  if (hm.sv) { stSolta(hm.sv); hm.sv = null } stSheetX(true);
  if (hm.rasc && !blobs.length && !o.post) { hm.ed = hm.rasc; hm.rasc = null; hm.ed.volta = true }
  else hm.ed = { items: [stItem(o.post ? { bg: 4, layers: [{ t: "post", id: o.post, px: 50, py: 48, s: 1, r: 0 }] } : {})], i: 0, aud: "all", sel: -1, busy: false };
  stEd(); if (blobs.length) await stPoe(blobs); if (hm.cap === null) stCap().then(() => { if (hm.ed) stEdUI() });
}
const hmNewStory = () => stNovo();
function stEd() {
  hmOvl().innerHTML = `<div class="sc"><div class="sc-top" id="sc-top"></div><div class="sv-md"><div class="sv-fr sc-fr" id="sc-fr"><div class="sc-bgd" id="sc-bgd"></div><div class="sc-pic" id="sc-pic"></div><div class="sv-ly" id="sc-ly"></div><i class="sc-gv" hidden></i><i class="sc-gh" hidden></i><p class="sc-dica" id="sc-dica"></p></div></div>
    <div class="sc-ths" id="sc-ths"></div><div class="sc-bot" id="sc-bot"></div><input type="file" id="st-file" accept="image/*,video/*" multiple hidden></div>`;
  stEdUI(); stPinta();
}
/* barras de cima e de baixo */
function stEdUI() {
  const e = hm.ed, it = hm.sc, T = $("#sc-top"), B = $("#sc-bot"); if (!T || !it) return; const l = it.layers[e.sel], t = (a, i, n) => `<button class="sc-t" data-st="${a}">${i}<span>${n}</span></button>`;
  T.innerHTML = l ? `${l.t === "tx" || l.t === "poll" || l.t === "ask" ? t("edita", ic("pencil"), "Editar") : ""}${t("menos", "−", "Menor")}${t("mais1", "+", "Maior")}${t("tira", ic("trash"), "Tirar")}<span class="grow"></span>${t("solta", ic("check"), "Pronto")}`
    : `${t("fecha", ic("x"), "Fechar")}<span class="grow"></span>${t("texto", `<b class="sc-aa">Aa</b>`, "Texto")}${hm.cap === false ? "" : t("figura", "😀", "Figurinha")}${t("musica", ic("music"), "Música")}${it.vid ? "" : t("tempo", ic("clock"), Math.round(stDur(it)) + " s")}${it.img ? t("ajusta", ic("image"), "Ajustar") : it.vid ? "" : t("cor", `<i class="sc-cor" style="background:${HM_BG[it.bg]}"></i>`, "Fundo")}`;
  B.innerHTML = `<label class="sc-t" for="st-file" tabindex="0" role="button">${ic("image")}<span>Galeria</span></label>${t("camera", ic("camera"), "Câmera")}<button class="sc-aud${e.aud === "close" ? " perto" : ""}" data-st="aud"${hm.cap === false ? " hidden" : ""}>${ic(e.aud === "close" ? "star" : "users")}<span>${e.aud === "close" ? "Melhores amigos" : "Amigos"}</span></button><button class="btn" data-hm="poststory" id="hm-sgo"${e.busy ? " disabled" : ""}>${e.busy ? esc(e.busy) : e.items.length > 1 ? `Publicar ${e.items.length}` : "Publicar"}</button>`;
  const H = $("#sc-ths"); H.hidden = e.items.length < 2; H.innerHTML = e.items.length < 2 ? "" : e.items.map((x, i) => `<div class="sc-th${i === e.i ? " on" : ""}"><button data-st="item:${i}" aria-label="Story ${i + 1}" aria-pressed="${i === e.i}">${x.url ? `<img src="${x.url}" alt="">` : x.vurl ? `<video src="${x.vurl}#t=0.1" muted preload="metadata"></video>` : `<i style="background:${HM_BG[x.bg]}"></i>`}</button><button class="sc-tx1" data-st="itemx:${i}" aria-label="Tirar story ${i + 1}">${ic("x")}</button></div>`).join("");
  const d = $("#sc-dica"); d.textContent = stVazio(it) && !e.txt ? "Toque para escrever" : ""; if (e.volta && !stVazio(it)) { e.volta = false; toast("Seu rascunho voltou. Para começar do zero, feche e escolha Descartar.") }
}
/* medidas da foto em fração do quadro */
function stBox(it) { const ar = (it.W || 9) / (it.H || 16), w = ar > ST_AR ? 1 : ar / ST_AR, h = ar > ST_AR ? ST_AR / ar : 1; return { w: w * it.fit.k, h: h * it.fit.k, cobre: Math.max(1 / w, 1 / h) } }
const stFundo = it => it.fit.m === "preto" ? "#000" : it.fit.m === "blur" ? "#000" : HM_BG[it.fit.m] || "#000";
/* fundo desfocado sem depender de filtro: a foto reduzida a poucos pontos e esticada */
function stMini(im, W, H) { const c = document.createElement("canvas"); c.width = 18; c.height = 32; const x = c.getContext("2d"), k = Math.max(18 / W, 32 / H); x.drawImage(im, (18 - W * k) / 2, (32 - H * k) / 2, W * k, H * k); x.fillStyle = "rgba(0,0,0,.28)"; x.fillRect(0, 0, 18, 32); return c }
function stPinta() {
  const it = hm.sc, P = $("#sc-pic"), G = $("#sc-bgd"), L = $("#sc-ly"); if (!it || !P) return;
  G.innerHTML = ""; G.style.background = it.img ? stFundo(it) : it.vid ? "#000" : HM_BG[it.bg]; if (it.img && it.fit.m === "blur" && it.mini) { G.append(it.mini) }
  if (it.img) { let g = P.querySelector("img"); if (!g || g.dataset.u !== it.url) { P.innerHTML = `<img src="${it.url}" data-u="${it.url}" alt="Sua foto" draggable="false">`; g = P.firstChild } const b = stBox(it); g.style.cssText = `width:${b.w * 100}%;height:${b.h * 100}%;left:${50 + it.fit.x * 100}%;top:${50 + it.fit.y * 100}%` }
  else if (it.vid) { const v = P.querySelector("video"); if (!v || v.dataset.u !== it.vurl) { P.innerHTML = `<video src="${it.vurl}" data-u="${it.vurl}" muted loop playsinline autoplay></video><button class="hm-scsnd" data-st="som">🔇 Ouvir</button>`; P.firstChild.play().catch(() => { }) } }
  else P.innerHTML = "";
  L.innerHTML = it.layers.map((l, i) => stLayer(l, i)).join(""); const s = stEl(hm.ed.sel); if (s) s.classList.add("sel");
}
function stMove(i) { const l = hm.sc.layers[i], e = stEl(i); if (!e) return; e.style.left = l.px + "%"; e.style.top = l.py + "%"; e.style.setProperty("--s", l.s); e.style.setProperty("--r", l.r + "deg") }
function stSel(i) { hm.ed.sel = i; document.querySelectorAll("#sc-ly .sv-l").forEach((e, j) => e.classList.toggle("sel", +e.dataset.l === i)); stEdUI() }

/* ---------- fotos e vídeos ---------- */
const stImg = b => new Promise((ok, no) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => ok([i, u]); i.onerror = () => { URL.revokeObjectURL(u); no(new Error("img")) }; i.src = u });
/* a primeira ocupa o story aberto se ele ainda não tem foto; as outras viram stories novos */
async function stPoe(files) {
  const ed = hm.ed; let ruim = 0, cheio = false;
  for (const f of files) {
    if (hm.ed !== ed) return; const it = hm.sc, usa = !it.img && !it.vid; if (!usa && ed.items.length >= ST_MAX) { cheio = true; break } let o;
    if (mdIsVideo(f)) { const v = await mdPrepVideo(f, 60); if (!v) continue; o = { vid: v, vurl: URL.createObjectURL(v) } }
    else { try { const [im, u] = await stImg(f), W = im.naturalWidth, H = im.naturalHeight; if (!W) throw 0; o = { img: f, url: u, W, H, mini: stMini(im, W, H) } } catch (e) { ruim++; continue } }
    if (hm.ed !== ed) return; if (usa) Object.assign(hm.sc, o); else { ed.items.push(stItem(o)); ed.i = ed.items.length - 1 } ed.sel = -1; stEdUI(); stPinta();
  }
  if (cheio) toast(`São no máximo ${ST_MAX} stories por vez.`); else if (ruim) toast(ruim > 1 ? `${ruim} arquivos não abriram.` : "Não foi possível abrir essa imagem.");
}
/* o arquivo que vai para o servidor: se a foto já preenche o quadro sem ajuste, vai como está; senão é montada em 1080 × 1920 */
async function stArquivo(it) {
  const b = stBox(it), f = it.fit; if (f.k === 1 && !f.x && !f.y && b.w > .985 && b.h > .985) return it.img.type === "image/jpeg" && it.W <= 1080 && it.img.size < 9e5 ? it.img : hmResize(it.img, 1920);
  const [im, u] = await stImg(it.img), W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high";
  if (f.m === "blur") x.drawImage(stMini(im, it.W, it.H), 0, 0, W, H);
  else if (f.m !== "preto") { const m = /#\w{6}.*(#\w{6})/.exec(HM_BG[f.m] || ""), a = (HM_BG[f.m] || "").match(/#\w{6}/g) || ["#000000", "#000000"], g = x.createLinearGradient(W * .3, 0, W * .7, H); g.addColorStop(0, a[0]); g.addColorStop(1, m ? m[1] : a[0]); x.fillStyle = g; x.fillRect(0, 0, W, H) }
  x.drawImage(im, W * (.5 + f.x - b.w / 2), H * (.5 + f.y - b.h / 2), W * b.w, H * b.h); URL.revokeObjectURL(u);
  return new Promise((ok, no) => c.toBlob(z => z ? ok(z) : no(new Error("img")), "image/jpeg", .88));
}

/* ---------- arrastar, aumentar e girar ---------- */
let stE = null; const stPt = new Map();
document.addEventListener("pointerdown", e => {
  const fr = hm.ed && !hm.ed.txt && e.target.closest && e.target.closest("#sc-fr"); if (!fr || e.button || e.target.closest("[data-st=som]")) return;
  stPt.set(e.pointerId, [e.clientX, e.clientY]); const it = hm.sc, a = e.target.closest(".sv-l"), i = a ? +a.dataset.l : -1;
  if (stPt.size === 1) stE = { i, fr: fr.getBoundingClientRect(), mov: false, x: e.clientX, y: e.clientY };
  else if (stE) { stE.mov = true; if (stE.i < 0 && hm.ed.sel >= 0) stE.i = hm.ed.sel }
  if (stE) stBase(); try { fr.setPointerCapture(e.pointerId) } catch (er) { } if (it) e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
});
function stBase() { const p = [...stPt.values()], t = stE.i >= 0 ? hm.sc.layers[stE.i] : hm.sc.img ? hm.sc.fit : null; stE.p = p.map(x => [...x]); stE.o = t ? { ...t } : null }
document.addEventListener("pointermove", e => {
  if (!stE || !stPt.has(e.pointerId)) return; stPt.set(e.pointerId, [e.clientX, e.clientY]); if (!stE.mov && Math.hypot(e.clientX - stE.x, e.clientY - stE.y) < 6) return; stE.mov = true;
  const p = [...stPt.values()], b = stE.p, o = stE.o, R = stE.fr; if (!o || b.length !== p.length) return; const c = q => [q.reduce((a, x) => a + x[0], 0) / q.length, q.reduce((a, x) => a + x[1], 0) / q.length], [ax, ay] = c(b), [bx, by] = c(p); let dx = (bx - ax) / R.width, dy = (by - ay) / R.height, k = 1, g = 0;
  if (p.length > 1) { const d = q => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1, n = q => Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]) * 180 / Math.PI; k = d(p) / d(b); g = n(p) - n(b) }
  if (stE.i >= 0) {
    const l = hm.sc.layers[stE.i]; l.px = Math.min(97, Math.max(3, o.px + dx * 100)); l.py = Math.min(97, Math.max(3, o.py + dy * 100)); l.s = Math.min(4, Math.max(.4, o.s * k)); l.r = Math.round(o.r + g); if (Math.abs(l.r % 90) < 4) l.r = Math.round(l.r / 90) * 90;
    const v = Math.abs(l.px - 50) < 1.6, h = Math.abs(l.py - 50) < 1.2; if (v) l.px = 50; if (h) l.py = 50; $(".sc-gv").hidden = !v; $(".sc-gh").hidden = !h; stMove(stE.i);
  } else stFit({ k: o.k * k, x: o.x + dx, y: o.y + dy });
});
function stFit(n) { const it = hm.sc, f = it.fit; f.k = Math.min(6, Math.max(.4, n.k)); const b = stBox(it), lim = (v, t) => { const m = Math.max(0, (t - 1) / 2) + (t < 1 ? (1 - t) / 2 : 0) + .15; return Math.abs(v) < .012 ? 0 : Math.min(m, Math.max(-m, v)) }; f.x = lim(n.x, b.w); f.y = lim(n.y, b.h); if (Math.abs(f.k - 1) < .02) f.k = 1; stPinta(); const z = $("#st-zoom"); if (z) z.value = Math.round(f.k * 100) }
function stSoltaDedo(e) {
  if (!stPt.delete(e.pointerId) || !stE) return; if (stPt.size) { stBase(); return } const g = stE; stE = null; for (const x of document.querySelectorAll(".sc-gv,.sc-gh")) x.hidden = true; if (!hm.ed) return; if (g.mov || e.type === "pointercancel") { if (g.i >= 0 && hm.ed.sel !== g.i) stSel(g.i); return }
  if (g.i >= 0) { if (hm.ed.sel === g.i && hm.sc.layers[g.i].t === "tx") stTexto(g.i); else stSel(g.i) } else if (hm.ed.sel >= 0) stSel(-1); else stTexto(-1);
}
document.addEventListener("pointerup", stSoltaDedo); document.addEventListener("pointercancel", stSoltaDedo);
document.addEventListener("wheel", e => { if (!hm.ed || hm.ed.txt || !e.target.closest || !e.target.closest("#sc-fr")) return; e.preventDefault(); const k = e.deltaY < 0 ? 1.06 : 1 / 1.06, i = hm.ed.sel; if (i >= 0) stTam(k); else if (hm.sc.img) stFit({ ...hm.sc.fit, k: hm.sc.fit.k * k }) }, { passive: false });
function stTam(k) { const i = hm.ed.sel, l = hm.sc.layers[i]; if (!l) return; l.s = Math.min(4, Math.max(.4, l.s * k)); stMove(i) }
function stTiraL() { const e = hm.ed; if (e.sel < 0) return; hm.sc.layers.splice(e.sel, 1); e.sel = -1; stEdUI(); stPinta() }
function stAdd(l) { const it = hm.sc; if (it.layers.length >= 20) { toast("Este story já tem muitos itens."); return } const n = it.layers.length; it.layers.push({ px: 50, py: Math.min(80, 42 + n % 5 * 8), s: 1, r: 0, ...l }); hm.ed.sel = n; stEdUI(); stPinta() }

/* ---------- texto ---------- */
function stTexto(i) {
  const e = hm.ed, l = i >= 0 ? hm.sc.layers[i] : { x: "", f: e.f | 0, c: e.c | 0, b: e.b | 0 }; e.txt = { i, l: { ...l } }; e.sel = -1; stEdUI(); const h = stEl(i); if (h) h.style.visibility = "hidden";
  const d = document.createElement("div"); d.className = "sc-txt"; d.innerHTML = `<textarea id="hm-sct" maxlength="300" rows="1" placeholder="Escreva algo…" aria-label="Texto do story">${esc(l.x)}</textarea><div class="sc-txb" id="sc-txb"></div>`; $(".sc").append(d); stTxUI(); const a = $("#hm-sct"); a.focus(); a.setSelectionRange(a.value.length, a.value.length);
}
function stTxUI() {
  const l = hm.ed.txt.l, a = $("#hm-sct"), c = ST_COR[l.c]; a.className = `sv-tx f${l.f} b${l.b}`; a.style.setProperty("--c", c[0]); a.style.setProperty("--i", c[1] ? "#fff" : "#111827"); a.style.height = "auto"; a.style.height = Math.min(a.scrollHeight, innerHeight * .4) + "px";
  $("#sc-txb").innerHTML = `<div class="sc-fs">${ST_FONT.map((n, i) => `<button class="f${i}" data-st="fonte:${i}" aria-pressed="${l.f === i}">${n}</button>`).join("")}<button data-st="fundotx" aria-pressed="${l.b > 0}">${["Sem fundo", "Fundo cheio", "Fundo suave"][l.b]}</button></div>
    <div class="sc-cs">${ST_COR.map(([h], i) => `<button data-st="cortx:${i}" aria-pressed="${l.c === i}" aria-label="Cor ${i + 1}" style="background:${h}"></button>`).join("")}</div><button class="btn" data-st="txok">Pronto</button>`;
}
function stTxOk() {
  const e = hm.ed, t = e.txt; if (!t) return; const x = $("#hm-sct").value.trim(), d = $(".sc-txt"); if (hateCheck(x)) { toast(HATE_MSG); return } if (d) d.remove(); e.txt = null; Object.assign(e, { f: t.l.f, c: t.l.c, b: t.l.b });
  if (t.i >= 0) { if (x) Object.assign(hm.sc.layers[t.i], { x, f: t.l.f, c: t.l.c, b: t.l.b }); else hm.sc.layers.splice(t.i, 1); stEdUI(); stPinta() } else if (x) stAdd({ t: "tx", x, f: t.l.f, c: t.l.c, b: t.l.b }); else { stEdUI(); stPinta() }
}

/* ---------- figurinhas, fundo, ajuste e música ---------- */
function stFigura() {
  const it = hm.sc, tem = t => it.layers.some(l => l.t === t), b = (a, i, t, d) => `<button class="sv-mi" data-st="${a}">${ic(i)}<span>${t}<small>${d}</small></span></button>`;
  stSheet(`<h4>Figurinhas</h4>${tem("poll") ? "" : b("enquete", "chart", "Enquete", "Duas a quatro opções")}${tem("ask") ? "" : b("pergunta", "message", "Pergunta", "Só você lê as respostas")}${b("mencao", "userplus", "Mencionar amigo", "A pessoa recebe um aviso e pode repostar")}${stFecha("Cancelar")}`, "Figurinhas");
}
function stEnquete(l) { const o = l ? l.o : ["", ""]; stSheet(`<h4>Enquete</h4><input type="text" id="st-pq" maxlength="80" placeholder="Pergunta (opcional)" aria-label="Pergunta" value="${l ? esc(l.q) : ""}">${[0, 1, 2, 3].map(i => `<input type="text" class="st-po" maxlength="28" placeholder="Opção ${i + 1}${i > 1 ? " (opcional)" : ""}" aria-label="Opção ${i + 1}" value="${esc(o[i] || "")}">`).join("")}<div class="sv-ac">${stFecha("Cancelar")}<button class="btn" data-st="enqueteok">${l ? "Salvar" : "Adicionar"}</button></div>`, "Enquete") }
function stPergunta(l) { stSheet(`<h4>Pergunta</h4><input type="text" id="st-aq" maxlength="80" placeholder="Me pergunte algo" aria-label="Texto da pergunta" value="${l ? esc(l.q) : ""}"><div class="sv-ac">${stFecha("Cancelar")}<button class="btn" data-st="perguntaok">${l ? "Salvar" : "Adicionar"}</button></div>`, "Pergunta") }
function stGrava(l) { const e = hm.ed, i = e.sel; stSheetX(); if (i >= 0 && hm.sc.layers[i].t === l.t) { Object.assign(hm.sc.layers[i], l); stPinta() } else stAdd(l) }
function stMencao() { const ja = new Set(hm.sc.layers.filter(l => l.t === "at").map(l => l.id)), fs = stFr().filter(id => !ja.has(id)); if (ja.size >= 10) { toast("São no máximo 10 menções."); return } stSheet(`<h4>Mencionar amigo</h4>${fs.length ? `<div class="mg-inv">${fs.map(id => `<button class="mg-inv-r" data-st="mencaook:${id}"><span class="av xs">${avatar(pOf(id).avatar)}</span><span>${esc(pName(pOf(id)))}</span></button>`).join("")}</div>` : `<p class="muted">Adicione amigos para poder mencioná-los.</p>`}${stFecha("Cancelar")}`, "Mencionar amigo") }
const stCores = (a, at) => HM_BG.map((b, i) => `<button class="hm-bg${at === i ? " on" : ""}" style="background:${b}" data-st="${a}:${i}" aria-label="Cor ${i + 1}" aria-pressed="${at === i}"></button>`).join("");
function stAjusta() {
  const it = hm.sc, f = it.fit; stSheet(`<h4>Ajustar a foto</h4><label class="sc-zl"><span>Zoom</span><input type="range" id="st-zoom" min="40" max="400" value="${Math.round(f.k * 100)}"></label><div class="sv-ac"><button class="btn ghost" data-st="inteira">Foto inteira</button><button class="btn ghost" data-st="preenche">Preencher a tela</button></div>
    <span class="muted">Fundo</span><div class="hm-bgs"><button class="btn ghost sm" data-st="fundo:blur" aria-pressed="${f.m === "blur"}">Desfocado</button><button class="btn ghost sm" data-st="fundo:preto" aria-pressed="${f.m === "preto"}">Preto</button>${stCores("fundo", f.m)}</div><p class="muted">Você também pode arrastar a foto e usar dois dedos (ou a roda do mouse).</p><button class="btn" data-st="x">Pronto</button>`, "Ajustar a foto").classList.add("claro");
}
/* duração: de 3 a 60 segundos. Vídeo dura o tempo dele */
function stTempo() {
  const it = hm.sc, v = Math.round(stDur(it)), n = hm.ed.items.filter(x => !x.vid).length;
  stSheet(`<h4>Duração</h4><label class="sc-zl"><input type="range" id="st-dur" min="3" max="60" step="1" value="${v}" aria-label="Duração em segundos"><output id="st-duo">${v} s</output></label><div class="sc-fs">${[5, 10, 15, 30, 60].map(x => `<button data-st="tempov:${x}" aria-pressed="${x === v}">${x === 60 ? "1 min" : x + " s"}</button>`).join("")}</div>${n > 1 ? `<button class="btn ghost" data-st="tempotodos">Usar nos ${n} stories</button>` : ""}<button class="btn" data-st="x">Pronto</button>`, "Duração do story");
}
function stTempoV(v) { hm.sc.dur = Math.min(60, Math.max(3, +v || 5)); const r = $("#st-dur"), o = $("#st-duo"); if (r) r.value = hm.sc.dur; if (o) o.textContent = hm.sc.dur + " s"; document.querySelectorAll('[data-st^="tempov"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.st === "tempov:" + hm.sc.dur)); stEdUI() }
function stMusica() { hm.sc.mopen = !hm.sc.music; stSheet(`<h4>Música</h4><div class="hm-smus" id="hm-smus"></div>${stFecha("Pronto")}`, "Música"); mdMusicPaint() }
async function stAud() {
  const e = hm.ed, op = (k, i, t, d) => `<button class="sv-mi" role="radio" aria-checked="${e.aud === k}" data-st="audok:${k}">${ic(i)}<span>${t}<small>${d}</small></span></button>`; await stPertoLoad();
  stSheet(`<h4>Quem pode ver</h4>${op("all", "users", "Amigos", "Todos os seus amigos no site")}${op("close", "star", "Melhores amigos", hm.perto.size ? `${hm.perto.size} ${hm.perto.size === 1 ? "pessoa" : "pessoas"} na sua lista` : "Sua lista está vazia")}<button class="btn ghost" data-st="pertoui">Editar a lista de melhores amigos</button>${stFecha()}`, "Quem pode ver");
}

/* ---------- publicar ---------- */
async function hmPostStory() {
  const e = hm.ed; if (!e || e.busy) return; if (e.txt) { stTxOk(); if (e.txt) return }
  const itens = e.items.filter(x => !stVazio(x)); if (!itens.length) { toast("Escolha uma foto, um vídeo ou escreva algo."); return }
  if (e.aud === "close") { await stPertoLoad(); if (!hm.perto.size) { toast("Sua lista de melhores amigos está vazia."); stPertoUI(); return } }
  if (hm.cap === null) await stCap(); const total = itens.length; let ok = 0, erro = null; mdMusicStop(); stSheetX(true); e.sel = -1; stEdUI(); stPinta();
  for (const it of itens) {
    e.busy = total > 1 ? `Enviando ${ok + 1} de ${total}…` : "Enviando…"; if (hm.ed === e) stEdUI(); let image = null, video = null;
    try {
      const L = it.layers.map(l => ({ ...l, px: +l.px.toFixed(1), py: +l.py.toFixed(1), s: +l.s.toFixed(2) })), at = [...new Set(L.filter(l => l.t === "at").map(l => l.id))], tags = e.aud === "close" ? at.filter(id => hm.perto.has(id)) : at;
      if (it.img) image = await hmUpload(await stArquivo(it)); if (it.vid) video = await hmUpload(it.vid);
      const row = { image, caption: L.filter(l => l.t === "tx").map(l => l.x).join(" ").slice(0, 300), bg: it.bg, ...(video ? { video } : {}), ...(it.music ? { music: it.music } : {}), ...(it.dur && !it.vid ? { dur: it.dur } : {}), ...(tags.length ? { tags } : {}), ...(L.length ? { layers: L } : {}), ...(e.aud === "close" ? { audience: "close" } : {}) };
      let r = await sb.from("stories").insert(row).select().single();
      // sem o SQL novo o texto ainda sai, como legenda; story restrito nunca é publicado para todos
      if (r.error && row.dur && /'dur'|"dur"|stories\.dur|column "?dur/i.test(r.error.message || "")) { delete row.dur; r = await sb.from("stories").insert(row).select().single() }   // contas.sql ainda não rodado: sai com a duração padrão
      if (r.error && /layers|schema cache|column/i.test(r.error.message || "") && e.aud === "all" && (row.caption || image || video || row.music)) { hm.cap = false; delete row.layers; r = await sb.from("stories").insert(row).select().single() }
      if (r.error) throw r.error; hm.stories.push(r.data); ok++; e.items = e.items.filter(x => x !== it); if (tags.length) loadProfiles(tags).then(() => tags.forEach(t => hmStorySend(t, r.data, "", "t")));
    } catch (er) { [image, video].forEach(u => { if (u) hmRemoveFile(u) }); erro = er; break }
  }
  e.busy = false;
  if (erro) {
    e.i = 0; if (!e.items.length) e.items = [stItem()]; if (hm.ed === e) { stEdUI(); stPinta() } else hm.rasc = e;
    toast((ok ? `${ok} de ${total} ${ok === 1 ? "foi publicado" : "foram publicados"}. ` : "") + (isHateErr(erro) ? HATE_MSG : erro.message === HM_COTA ? HM_COTA : /audience/.test(erro.message || "") ? "Melhores amigos ainda não está disponível." : "Não foi possível publicar agora. Tente de novo.")); return;
  }
  toast(total > 1 ? `${total} stories publicados por 24 horas.` : e.aud === "close" ? "Story publicado para os melhores amigos." : "Story publicado por 24 horas."); if (hm.ed === e) { hm.ed = null; hmCloseOvl() } else if (tab === "inicio") stBarPaint();
}
/* fechar com algo feito: guardar ou descartar */
function stSair() {
  const e = hm.ed; if (e.busy) { hmCloseOvl(); toast("O story continua sendo enviado."); return } if (e.items.every(stVazio)) return hmCloseOvl();
  stSheet(`<h4>Sair sem publicar?</h4><p class="muted">O rascunho fica guardado até você fechar o site.</p><button class="btn" data-st="guarda">Guardar rascunho</button><button class="btn ghost danger-text" data-st="descarta">Descartar</button>${stFecha("Continuar editando")}`, "Sair do editor");
}

/* ---------- toques ---------- */
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("[data-st]"); if (!b || !user) { if (e.target.classList && e.target.classList.contains("hm-fwd")) stSheetX(); return } const [a, v] = [b.dataset.st.split(":")[0], b.dataset.st.slice(b.dataset.st.indexOf(":") + 1)], E = hm.ed, it = hm.sc;
  // tela de ver
  if (a === "x") stSheetX(); else if (a === "pausa") stPausaBt(); else if (a === "arquivo") stArquivoVer(); else if (a === "arqver") stArqVer(+v); else if (a === "arqon") stArqLiga(); else if (a === "mais") stMais(); else if (a === "denovo") hmShowStory(); else if (a === "msg") stMsg(v);
  else if (a === "perfil") { if (v === user.id || !isFriend(v)) return; hmCloseOvl(); location.hash = "amigo/" + v }
  else if (a === "post") { hmCloseOvl(); location.hash = "post/" + v }
  else if (a === "vota") { const s = stAt(); if (s) stVoto(s, +v) }
  else if (a === "responde") { const s = stAt(), l = s && stTem(s, "ask"); if (l) stSheet(`<h4>${esc(l.q || "Me pergunte algo")}</h4><textarea id="st-ra" rows="3" maxlength="200" placeholder="Escreva sua resposta" aria-label="Sua resposta"></textarea><p class="muted">Só ${esc(pName(hmWho(s.user_id)))} vai ler.</p><div class="sv-ac">${stFecha("Cancelar")}<button class="btn" data-st="respondeok">Enviar</button></div>`, "Responder") }
  else if (a === "respondeok") { const s = stAt(), t = $("#st-ra").value.trim(); if (!t) return; if (hateCheck(t)) { toast(HATE_MSG); return } b.disabled = true; const { error } = await sb.rpc("story_responder", { p_story: s.id, p_body: t }); if (error) { b.disabled = false; toast(/limite/.test(error.message || "") ? "Você já respondeu 3 vezes." : isHateErr(error) ? HATE_MSG : "Não foi possível enviar."); return } stSheetX(); toast("Resposta enviada.") }
  else if (a === "manda") { b.disabled = true; const n = b.querySelector("b"); n.textContent = "Enviando…"; n.textContent = await hmStorySend(v, stAt(), "", "f") ? "Enviado" : "Não deu" }
  else if (a === "mudo") stMudo(v); else if (a === "apaga") hmDelStory(b);
  // destaques e melhores amigos
  else if (a === "destaque") stDesUm(stAt()); else if (a === "desnovo") stDesEdita(null, v); else if (a === "desver") { const [id, u] = v.split("|"); stDesVer(id, u) } else if (a === "destedita") stDesEdita(v);
  else if (a === "desmarca") b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); else if (a === "dessalva") stDesSalva(v, b); else if (a === "despoe") { b.disabled = true; stDesPoe(v) }
  else if (a === "destira") { const s = stAt(), { error } = await sb.rpc("destaque_tirar", { p_story: s.id }); if (error) { toast("Não foi possível tirar do destaque."); return } s.highlight = null; toast("Saiu do destaque."); delete hm.hl[user.id]; if (hm.sv && hm.sv.hl) { hmCloseOvl(); stHlFill() } else stSheetX() }
  else if (a === "desapaga") { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = "Confirmar"; return } const { error } = await sb.rpc("destaque_apagar", { p_id: v }); if (error) { toast("Não foi possível apagar."); return } toast("Destaque apagado."); hm.sv = null; delete hm.hl[user.id]; hmCloseOvl(); stHlFill() }
  else if (a === "pertoui") stPertoUI(); else if (a === "perto") stPertoTog(v, b); else if (a === "pertook") { if (hm.ed) stAud(); else stSheetX() }
  if (!E || !it) return;
  // editor
  if (a === "fecha") stSair(); else if (a === "guarda") { hm.rasc = E; hm.ed = null; hmCloseOvl(); toast("Rascunho guardado.") } else if (a === "descarta") { hm.ed = null; hm.rasc = null; hmCloseOvl() }
  else if (a === "texto") stTexto(-1); else if (a === "txok") stTxOk(); else if (a === "fonte") { E.txt.l.f = +v; stTxUI() } else if (a === "cortx") { E.txt.l.c = +v; stTxUI() } else if (a === "fundotx") { E.txt.l.b = (E.txt.l.b + 1) % 3; stTxUI() }
  else if (a === "edita") { const l = it.layers[E.sel]; if (l.t === "tx") stTexto(E.sel); else if (l.t === "poll") stEnquete(l); else stPergunta(l) }
  else if (a === "menos") stTam(1 / 1.12); else if (a === "mais1") stTam(1.12); else if (a === "tira") stTiraL(); else if (a === "solta") stSel(-1);
  else if (a === "figura") stFigura(); else if (a === "enquete") stEnquete(); else if (a === "pergunta") stPergunta(); else if (a === "mencao") stMencao();
  else if (a === "enqueteok") { const o = [...document.querySelectorAll(".st-po")].map(x => x.value.trim()).filter(Boolean), q = $("#st-pq").value.trim(); if (o.length < 2) { toast("Escreva pelo menos duas opções."); return } if (hateCheck([q, ...o].join(" "))) { toast(HATE_MSG); return } stGrava({ t: "poll", q, o }) }
  else if (a === "perguntaok") { const q = $("#st-aq").value.trim(); if (hateCheck(q)) { toast(HATE_MSG); return } stGrava({ t: "ask", q }) }
  else if (a === "mencaook") { stSheetX(); E.sel = -1; stAdd({ t: "at", id: v, u: pOf(v).username || pName(pOf(v)) }) }
  else if (a === "cor") stSheet(`<h4>Cor do fundo</h4><div class="hm-bgs">${stCores("corok", it.bg)}</div>${stFecha("Pronto")}`, "Cor do fundo").classList.add("claro"); else if (a === "corok") { it.bg = +v; document.querySelectorAll('[data-st^="corok"]').forEach((x, i) => { x.classList.toggle("on", i === it.bg); x.setAttribute("aria-pressed", i === it.bg) }); stEdUI(); stPinta() }
  else if (a === "ajusta") stAjusta(); else if (a === "inteira") { it.fit.x = it.fit.y = 0; stFit({ k: 1, x: 0, y: 0 }) } else if (a === "preenche") { it.fit.k = 1; stFit({ k: stBox(it).cobre, x: 0, y: 0 }) }
  else if (a === "fundo") { it.fit.m = /^\d+$/.test(v) ? +v : v; stPinta(); document.querySelectorAll('[data-st^="fundo:"]').forEach(x => { const on = x.dataset.st === "fundo:" + it.fit.m; x.setAttribute("aria-pressed", on); x.classList.toggle("on", on) }) }
  else if (a === "tempo") stTempo(); else if (a === "tempov") stTempoV(v); else if (a === "tempotodos") { const d = Math.round(stDur(it)); E.items.forEach(x => { if (!x.vid) x.dur = d }); stSheetX(); toast(`Todos com ${d} segundos.`); stEdUI() }
  else if (a === "musica") stMusica(); else if (a === "aud") stAud(); else if (a === "audok") { E.aud = v; if (v === "close" && !hm.perto.size) stPertoUI(); else stSheetX(); stEdUI() }
  else if (a === "camera") mdCamera({ max: 60 }).then(r => { if (r && hm.ed === E) stPoe([r.blob]) });
  else if (a === "item") { E.i = +v; E.sel = -1; mdMusicStop(); stEdUI(); stPinta() } else if (a === "itemx") { const [x] = E.items.splice(+v, 1); [x.url, x.vurl].forEach(u => { if (u) URL.revokeObjectURL(u) }); E.i = Math.min(E.i > +v ? E.i - 1 : E.i, E.items.length - 1); E.sel = -1; stEdUI(); stPinta() }
  else if (a === "som") { const x = $("#sc-pic video"); x.muted = !x.muted; b.textContent = x.muted ? "🔇 Ouvir" : "🔊 Som ligado"; if (!x.muted) x.play().catch(() => { }) }
});
document.addEventListener("input", e => { if (e.target.id === "hm-sct" && hm.ed && hm.ed.txt) { const a = e.target; a.style.height = "auto"; a.style.height = Math.min(a.scrollHeight, innerHeight * .4) + "px" } else if (e.target.id === "st-dur") stTempoV(e.target.value); else if (e.target.id === "st-zoom") stFit({ ...hm.sc.fit, k: +e.target.value / 100 }) });
document.addEventListener("change", e => { if (e.target.id !== "st-file") return; const f = [...e.target.files]; e.target.value = ""; if (f.length && hm.ed) stPoe(f) });
document.addEventListener("paste", e => { if (!hm.ed || hm.ed.txt || !e.clipboardData) return; const f = [...e.clipboardData.files].filter(x => /^image\//.test(x.type)); if (f.length) { e.preventDefault(); stPoe(f) } });
/* teclado: na tela de ver, setas e espaço; no editor, mover, aumentar e tirar o item escolhido */
document.addEventListener("keydown", e => {
  if (!$("#hm-ovl") || e.defaultPrevented) return; const campo = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || "");
  if (e.key === "Escape") { e.preventDefault(); if (document.getElementById("rep-ovl") || document.querySelector(".md-ov")) return; if (stSheetX()) return; if (hm.ed && hm.ed.txt) return stTxOk(); if (hm.sv && campo) { e.target.blur(); return } if (hm.ed) return hm.ed.sel >= 0 ? stSel(-1) : stSair(); return hmCloseOvl() }
  if (campo || document.querySelector(".hm-fwd")) return;
  if (hm.sv) { if (e.key === "ArrowRight") hmStoryNext(); else if (e.key === "ArrowLeft") hmStoryPrev(); else if (e.key === " " && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); stPausaBt() } return }
  const i = hm.ed && !hm.ed.txt ? hm.ed.sel : -1, l = i >= 0 && hm.sc.layers[i], m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!l) return;
  if (m) { e.preventDefault(); l.px = Math.min(97, Math.max(3, l.px + m[0])); l.py = Math.min(97, Math.max(3, l.py + m[1])); stMove(i) } else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); stTiraL() } else if (e.key === "+" || e.key === "=") stTam(1.1); else if (e.key === "-") stTam(1 / 1.1);
});
