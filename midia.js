/* Jogos Enzola — mídia do feed e dos stories:
   câmera (foto ou vídeo gravado na hora), gravador de áudio, conferência de vídeos enviados,
   música nos stories (mesma busca do DJ Enzola: YouTube, Audius ou prévia do iTunes) e o player dos stories com vídeo/música.
   Usado pelo home.js (feed e stories). */
const MD = { stream: null, rec: null, chunks: [], t0: 0, tick: 0, music: null, yt: null, ytBox: null };
const mdFmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const mdPick = list => { try { if (typeof MediaRecorder === "undefined") return ""; return list.find(t => MediaRecorder.isTypeSupported(t)) || "" } catch (e) { return "" } };
function mdStopStream() { if (MD.stream) { MD.stream.getTracks().forEach(t => t.stop()); MD.stream = null } clearInterval(MD.tick); musicMic("md", false) }
function mdOv(id, html) { let o = document.getElementById(id); if (!o) { o = document.createElement("div"); o.id = id; o.className = "md-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); document.body.appendChild(o) } o.innerHTML = html; return o }

/* vídeo escolhido da galeria: tamanho e duração */
const MD_MAXMB = 8;   // limite por vídeo (para não lotar o armazenamento grátis do Supabase)
const mdIsVideo = f => f && (/^video\//.test(f.type) || /\.(mp4|mov|m4v|webm|3gp|mkv)$/i.test(f.name || ""));
/* deixa o vídeo pronto para postar: se for leve e curto, usa como está; senão comprime no próprio aparelho
   (720p, até "max" segundos) gravando de novo com o MediaRecorder. Mostra o progresso numa caixinha. */
function mdPrepVideo(f, max) {
  return new Promise(async res => {
    const u = URL.createObjectURL(f), v = document.createElement("video");
    v.preload = "auto"; v.playsInline = true; v.muted = true; v.src = u;
    const meta = await new Promise(r => { v.onloadedmetadata = () => r(true); v.onerror = () => r(false); setTimeout(() => r(v.readyState >= 1), 8000) });
    if (!meta) { URL.revokeObjectURL(u); toast("Não consegui abrir esse vídeo. Tente outro (MP4)."); return res(null) }
    if (!v.videoWidth) { URL.revokeObjectURL(u); toast("Este aparelho não consegue ler o formato desse vídeo (ex.: HEVC do iPhone). Grave pela câmera do site ou envie em MP4."); return res(null) }
    const dur = isFinite(v.duration) ? v.duration : 0;
    if (f.size <= MD_MAXMB * 1048576 && dur && dur <= max + .5 && /mp4|webm/.test(f.type || "")) { URL.revokeObjectURL(u); return res(f) }
    if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) { URL.revokeObjectURL(u); toast(`Vídeo grande demais (máximo ${MD_MAXMB} MB) e este navegador não consegue diminuir. Grave pela câmera do site.`); return res(null) }
    const len = Math.min(dur || max, max), sc = Math.min(1, 1280 / Math.max(v.videoWidth || 854, v.videoHeight || 480));
    const W = Math.max(2, Math.round((v.videoWidth || 854) * sc / 2) * 2), H = Math.max(2, Math.round((v.videoHeight || 480) * sc / 2) * 2);
    const box = mdOv("md-prep", `<div class="md-mic"><b>🎬 Preparando o vídeo…</b><small class="muted">Deixando leve para postar${dur > max + .5 ? ` (só os primeiros ${max} s)` : ""}</small><div class="md-pbar"><i id="md-pb"></i></div><span id="md-pp">0%</span><button class="btn ghost sm" data-prep-x>Cancelar</button></div>`);
    let cancel = false; box.querySelector("[data-prep-x]").onclick = () => { cancel = true };
    // o vídeo precisa estar na página (mesmo invisível): fora dela, celulares não desenham os quadros e o resultado sai preto
    v.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1"; document.body.appendChild(v);
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const stream = c.captureStream(30);
    let ac = null;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); try { await ac.resume() } catch (e) { } const src = ac.createMediaElementSource(v), dst = ac.createMediaStreamDestination(); src.connect(dst); dst.stream.getAudioTracks().forEach(t => stream.addTrack(t)); v.muted = false; v.volume = 1 } catch (e) { ac = null }
    if (!ac && v.captureStream) { try { v.muted = false; v.captureStream().getAudioTracks().forEach(t => stream.addTrack(t)) } catch (e) { } }
    const mime = mdPick(["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp8,opus", "video/webm"]);
    let rec; try { rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: Math.min(2000000, Math.floor((MD_MAXMB * 8e6 * .85) / len) - 64000), audioBitsPerSecond: 64000 }) } catch (e) { box.remove(); v.remove(); URL.revokeObjectURL(u); toast("Não consegui preparar o vídeo neste navegador."); return res(null) }
    const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data) };
    const done = () => new Promise(r => { rec.onstop = r; try { rec.stop() } catch (e) { r() } });
    v.currentTime = 0; await new Promise(r => { v.onseeked = r; setTimeout(r, 1500) });
    try { await v.play() } catch (e) { v.muted = true; try { await v.play() } catch (e2) { } }
    // espera o primeiro quadro de verdade antes de começar a gravar (senão o começo sai preto)
    await new Promise(r => { const ok = () => v.readyState >= 2 && v.currentTime > 0; if (ok()) return r(); const t0 = Date.now(); const w = () => ok() || Date.now() - t0 > 4000 ? r() : requestAnimationFrame(w); w() });
    x.drawImage(v, 0, 0, W, H);
    rec.start(500);
    await new Promise(r => {
      const step = () => {
        if (cancel || v.ended || v.currentTime >= len) return r();
        if (v.readyState >= 2) x.drawImage(v, 0, 0, W, H);
        const p = Math.min(100, Math.round(v.currentTime / len * 100)), b = document.getElementById("md-pb"), t = document.getElementById("md-pp"); if (b) b.style.width = p + "%"; if (t) t.textContent = p + "%";
        (v.requestVideoFrameCallback ? v.requestVideoFrameCallback.bind(v) : requestAnimationFrame)(step);
      };
      step(); setTimeout(r, (len + 15) * 1000);
    });
    v.pause(); await done(); stream.getTracks().forEach(t => t.stop()); try { ac && ac.close() } catch (e) { }
    URL.revokeObjectURL(u); box.remove(); v.remove();
    if (cancel) return res(null);
    const type = (rec.mimeType || mime || "video/webm").split(";")[0], out = new Blob(chunks, { type });
    if (!out.size) { toast("Não consegui preparar o vídeo. Tente gravar pela câmera do site."); return res(null) }
    if (out.size > MD_MAXMB * 1048576) { toast(`Mesmo diminuído, o vídeo ficou com ${(out.size / 1048576).toFixed(1)} MB. Tente um mais curto.`); return res(null) }
    res(out);
  });
}
function mdCheckVideo(f, max) { return mdPrepVideo(f, max).then(r => r) }

/* ---------- câmera: foto ou vídeo ---------- */
function mdCamera({ max = 60 } = {}) {
  return new Promise(async resolve => {
    let facing = "user", recording = false, result = null;
    const finish = r => { mdStopStream(); if (MD.rec && MD.rec.state !== "inactive") try { MD.rec.stop() } catch (e) { } MD.rec = null; const o = document.getElementById("md-cam"); if (o) o.remove(); resolve(r) };
    const fallback = () => { // sem acesso direto à câmera: usa a câmera do próprio celular
      const i = document.createElement("input"); i.type = "file"; i.accept = "image/*,video/*"; i.setAttribute("capture", "environment");
      i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return resolve(null); if (/^video\//.test(f.type)) { if (!(await mdCheckVideo(f, max))) return resolve(null); resolve({ kind: "video", blob: f }) } else resolve({ kind: "image", blob: typeof hmResize === "function" ? await hmResize(f) : f }) };
      i.click();
    };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { fallback(); return }
    const o = mdOv("md-cam", `<div class="md-cam"><video class="md-live" playsinline muted autoplay></video><div class="md-top"><button class="md-b" data-md="x" aria-label="Fechar">✕</button><span class="md-time" hidden>● 0:00</span><button class="md-b" data-md="flip" aria-label="Trocar câmera">🔄</button></div>
      <div class="md-bot"><button class="md-b sm" data-md="photo" aria-label="Tirar foto">📸<small>Foto</small></button><button class="md-rec" data-md="rec" aria-label="Gravar vídeo"><i></i></button><span class="md-hint">Toque no botão vermelho para gravar (até ${max} s)</span></div></div>`);
    const live = o.querySelector(".md-live");
    const start = async () => {
      mdStopStream(); musicMic("md", true);
      try { MD.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: true }) }
      catch (e) { try { MD.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } }) } catch (e2) { musicMic("md", false); o.remove(); toast("Não consegui usar a câmera. Vou abrir a câmera do celular."); fallback(); return false } }
      live.srcObject = MD.stream; live.classList.toggle("mirror", facing === "user"); try { await live.play() } catch (e) { } return true;
    };
    if (!(await start())) return;
    const review = (kind, blob) => {
      result = { kind, blob }; mdStopStream(); const u = URL.createObjectURL(blob);
      o.querySelector(".md-cam").innerHTML = `${kind === "image" ? `<img class="md-live" src="${u}" alt="Foto">` : `<video class="md-live" src="${u}" playsinline controls autoplay loop></video>`}<div class="md-bot rev"><button class="btn ghost" data-md="again">↺ Refazer</button><button class="btn" data-md="use">✔ Usar</button></div>`;
    };
    o.addEventListener("click", async e => {
      const b = e.target.closest("[data-md]"); if (!b) return; const a = b.dataset.md;
      if (a === "x") finish(null);
      else if (a === "use") finish(result);
      else if (a === "again") { result = null; o.remove(); resolve(await mdCamera({ max })) }
      else if (a === "flip" && !recording) { facing = facing === "user" ? "environment" : "user"; await start() }
      else if (a === "photo" && !recording) {
        const c = document.createElement("canvas"), w = live.videoWidth || 720, h = live.videoHeight || 1280, k = Math.min(1, 1920 / Math.max(w, h));
        c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext("2d"); if (facing === "user") { x.translate(c.width, 0); x.scale(-1, 1) } x.drawImage(live, 0, 0, c.width, c.height);
        c.toBlob(bl => bl && review("image", bl), "image/jpeg", .88);
      } else if (a === "rec") {
        if (!recording) {
          const mime = mdPick(["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]);
          // a câmera abre em alta para as fotos; para gravar desce para 720p, senão o vídeo passa do limite de tamanho
          try { await MD.stream.getVideoTracks()[0].applyConstraints({ facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }) } catch (er) { } if (!MD.stream) return;
          try { MD.rec = new MediaRecorder(MD.stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: Math.min(2000000, Math.floor(MD_MAXMB * 8e6 * .8 / max) - 64000), audioBitsPerSecond: 64000 }) } catch (er) { toast("Este navegador não grava vídeo. Use a câmera do celular."); finish(null); fallback(); return }
          MD.chunks = []; MD.rec.ondataavailable = ev => { if (ev.data && ev.data.size) MD.chunks.push(ev.data) };
          MD.rec.onstop = () => { const type = (MD.rec && MD.rec.mimeType || mime || "video/webm").split(";")[0]; const bl = new Blob(MD.chunks, { type }); if (bl.size) review("video", bl) };
          MD.rec.start(500); recording = true; MD.t0 = Date.now(); b.classList.add("on"); o.querySelector(".md-time").hidden = false; o.querySelector(".md-hint").textContent = "Gravando… toque de novo para parar";
          MD.tick = setInterval(() => { const s = (Date.now() - MD.t0) / 1000, t = o.querySelector(".md-time"); if (t) t.textContent = "● " + mdFmt(s) + " / " + mdFmt(max); if (s >= max) { o.querySelector("[data-md=rec]").click() } }, 250);
        } else { recording = false; clearInterval(MD.tick); b.classList.remove("on"); try { MD.rec.stop() } catch (er) { } }
      }
    });
  });
}

/* ---------- gravador de áudio (post) ---------- */
function mdMic() {
  return new Promise(async resolve => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") { toast("Este navegador não grava áudio."); return resolve(null) }
    let result = null;
    const o = mdOv("md-mic", `<div class="md-mic"><b>🎤 Gravar áudio</b><span class="md-mt" id="md-mt">0:00</span><div class="md-wave" id="md-wave">${"<i></i>".repeat(24)}</div><button class="md-rec big" data-mm="rec" aria-label="Gravar"><i></i></button><small class="muted" id="md-mh">Toque para começar (até 1 minuto)</small><div class="md-mr" id="md-mr"></div><button class="btn ghost sm" data-mm="x">Cancelar</button></div>`);
    const finish = r => { mdStopStream(); if (MD.rec && MD.rec.state !== "inactive") try { MD.rec.stop() } catch (e) { } MD.rec = null; cancelAnimationFrame(MD.raf); o.remove(); resolve(r) };
    let ac = null;
    o.addEventListener("click", async e => {
      const b = e.target.closest("[data-mm]"); if (!b) return; const a = b.dataset.mm;
      if (a === "x") finish(null);
      else if (a === "use") finish(result);
      else if (a === "rec") {
        if (MD.rec && MD.rec.state === "recording") { MD.rec.stop(); b.classList.remove("on"); clearInterval(MD.tick); return }
        musicMic("md", true); try { MD.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) } catch (er) { musicMic("md", false); toast("Libere o microfone no navegador para gravar."); return }
        const mime = mdPick(["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"]);
        MD.rec = new MediaRecorder(MD.stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: 48000 }); MD.chunks = [];
        MD.rec.ondataavailable = ev => { if (ev.data && ev.data.size) MD.chunks.push(ev.data) };
        MD.rec.onstop = () => {
          mdStopStream(); cancelAnimationFrame(MD.raf); const type = (MD.rec && MD.rec.mimeType || mime || "audio/webm").split(";")[0], bl = new Blob(MD.chunks, { type }); result = { kind: "audio", blob: bl };
          const r = document.getElementById("md-mr"); if (r) r.innerHTML = `<audio src="${URL.createObjectURL(bl)}" controls></audio><div class="cg-menu-a"><button class="btn ghost sm" data-mm="rec2">↺ Regravar</button><button class="btn sm" data-mm="use">✔ Usar</button></div>`;
          const h = document.getElementById("md-mh"); if (h) h.textContent = "Ouça e escolha";
        };
        MD.rec.start(500); MD.t0 = Date.now(); b.classList.add("on"); const h = document.getElementById("md-mh"); if (h) h.textContent = "Gravando… toque para parar"; const r = document.getElementById("md-mr"); if (r) r.innerHTML = "";
        MD.tick = setInterval(() => { const s = (Date.now() - MD.t0) / 1000, t = document.getElementById("md-mt"); if (t) t.textContent = mdFmt(s); if (s >= 60 && MD.rec && MD.rec.state === "recording") { MD.rec.stop(); b.classList.remove("on"); clearInterval(MD.tick) } }, 250);
        try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 64; ac.createMediaStreamSource(MD.stream).connect(an); const d = new Uint8Array(an.frequencyBinCount), bars = [...o.querySelectorAll("#md-wave i")];
          const loop = () => { an.getByteFrequencyData(d); bars.forEach((x, i) => x.style.height = Math.max(6, d[i % d.length] / 255 * 46) + "px"); MD.raf = requestAnimationFrame(loop) }; loop() } catch (er) { }
      } else if (a === "rec2") { result = null; o.querySelector("[data-mm=rec]").click() }
    });
  });
}

/* ---------- música nos stories (mesma busca do DJ Enzola) ---------- */
function mdMusicPaint() {
  const b = document.getElementById("hm-smus"), s = hm.sc; if (!b || !s) return;
  if (s.music) {
    const st = s.music.start || 0;
    b.innerHTML = `<div class="md-mus"><span class="md-mi">🎵</span><div><b>${esc(s.music.title)}</b><small id="md-tt"></small></div><button class="iconbtn" data-mprev aria-label="Ouvir">${MD.music ? "⏸" : "▶"}</button><button class="iconbtn" data-hm="smusicx" aria-label="Tirar a música">✕</button></div><input type="range" class="md-tr" id="md-tr" min="0" max="${st}" step="1" value="${st}" aria-label="Onde a música começa" hidden>`; mdTrecho();
  } else if (s.mopen) {
    b.innerHTML = `<form class="md-msr" id="md-msr"><input id="md-mq" placeholder="Nome da música ou link do YouTube" autocomplete="off" maxlength="200" aria-label="Buscar música"><button type="button" class="btn sm" data-msearch>${s.msearch ? "…" : "Buscar"}</button></form><small class="muted">Mesma busca do DJ Enzola: YouTube, Audius ou prévia de 30 s.${s.post ? "" : " Com música, o story dura 15 s; mude em Duração."}</small>`;
    const q = document.getElementById("md-mq"); if (q) q.focus();
  } else b.innerHTML = "";
}
/* trecho da música: a barra vai de 0 até o ponto em que ainda cabe o story inteiro; a prévia repete só o trecho escolhido */
const mdDur = () => { try { const d = MD.music && MD.music.el ? MD.music.el.duration : MD.yt.getDuration(); return isFinite(d) && d > 0 ? d : 0 } catch (e) { return 0 } };
const mdPos = () => { try { return MD.music && MD.music.el ? MD.music.el.currentTime : MD.yt.getCurrentTime() } catch (e) { return -1 } };
function mdIr(t) { try { if (MD.music.el) MD.music.el.currentTime = t; else MD.yt.seekTo(t, true) } catch (e) { } }
function mdTrecho() {
  const r = document.getElementById("md-tr"), t = document.getElementById("md-tt"), s = hm.sc; if (!r || !t || !s || !s.music) return;
  const d = mdDur() || s.mdur || 0, n = s.vid ? 15 : stDur(s), st = +r.dataset.v || s.music.start || 0; if (d) s.mdur = d;
  const max = Math.max(0, Math.floor(d - n)); r.hidden = !max; if (max) { r.max = max; if (!r.dataset.v) r.value = st }
  const h = max ? `Trecho: ${mdFmt(st)} a ${mdFmt(st + n)}` : d ? "Toca inteira" : MD.music ? "Carregando…" : "Toque em ▶ para escolher o trecho"; if (t.textContent !== h) t.textContent = h; r.setAttribute("aria-valuetext", h);
  if (!r.dataset.v && MD.music && max) { const p = mdPos(); if (p > st + n || p >= 0 && p < st - 1.5) mdIr(st) }
}
setInterval(() => { if (document.getElementById("md-tr")) mdTrecho() }, 500);
document.addEventListener("input", e => { if (e.target.id === "md-tr") { e.target.dataset.v = e.target.value; if (e.target.value === "0") e.target.dataset.v = "0.01"; mdTrecho() } });
document.addEventListener("change", e => { if (e.target.id !== "md-tr" || !hm.sc || !hm.sc.music) return; const v = +e.target.value; delete e.target.dataset.v; hm.sc.music.start = v; if (MD.music) mdIr(v); else mdMusicPlay(hm.sc.music), mdMusicPaint(); mdTrecho() });
function mdMusicPick() { if (!hm.sc) return; hm.sc.mopen = !hm.sc.mopen || !!hm.sc.music; if (hm.sc.music) { hm.sc.mopen = true } mdMusicPaint() }
async function mdMusicSearch(q) {
  const s = hm.sc; if (!s || !q.trim() || s.msearch) return;
  if (typeof slBotResolve !== "function") { toast("A busca de música não carregou. Recarregue a página."); return }
  s.msearch = true; mdMusicPaint(); const inp = document.getElementById("md-mq"); if (inp) inp.value = q;
  let r = null; try { r = await slBotResolve(q.trim()) } catch (e) { }
  if (r && r.ops) { r = await slBotEscolhe(q.trim(), r.ops); if (hm.sc !== s) return; if (!r) { s.msearch = false; mdMusicPaint(); const i = document.getElementById("md-mq"); if (i) i.value = q; return } }
  s.msearch = false;
  if (!r || r.err) { toast(r && r.err ? r.err : "Não achei essa música. Tente outro nome."); mdMusicPaint(); const i2 = document.getElementById("md-mq"); if (i2) i2.value = q; return }
  s.music = { ...(r.yt ? { yt: r.yt } : { url: r.url }), title: String(r.title || q).slice(0, 120), start: 0 }; s.mopen = false;
  mdMusicPaint(); mdMusicPlay(s.music); mdMusicPaint();
}
function mdMusicStop() {
  if (MD.music && MD.music.el) { try { MD.music.el.pause(); MD.music.el.removeAttribute("src"); MD.music.el.load() } catch (e) { } }
  if (MD.yt) { try { MD.yt.destroy() } catch (e) { } MD.yt = null }
  if (MD.ytBox) { MD.ytBox.remove(); MD.ytBox = null }
  MD.music = null;
}
/* toca a música. "comecou" é chamado quando o som sai de verdade (ou quando não vai sair: bloqueado, fora do ar), para o story esperar por ela.
   Com mdMusicPrep antes, o carregamento já vem adiantado e aqui é só dar o play. */
function mdMusicPrep(m) { mdMusicLoad(m, .8, true) }
function mdMusicPlay(m, vol = .8, comecou) {
  if (!MD.music || MD.music.m !== m || !MD.music.prep) mdMusicLoad(m, vol, false);
  const x = MD.music; if (!x) { if (comecou) comecou(); return }
  x.prep = false; x.vol = vol; x.comecou = comecou;
  if (x.falhou) mdSom(x); else if (x.el) { x.el.volume = vol; x.el.play().catch(e => { if (!e || e.name !== "AbortError") mdSom(x) }) } else if (x.pronto) mdYtToca(x);
}
function mdSom(x) { const f = x.comecou; x.comecou = null; if (f && MD.music === x) f() }
function mdYtToca(x) { try { MD.yt.setVolume(Math.round(x.vol * 100)); if (hm.sv && hm.sv.ps.size) MD.yt.pauseVideo(); else MD.yt.playVideo() } catch (e) { } }
async function mdMusicLoad(m, vol, prep) {
  mdMusicStop(); if (!m) return;
  const start = Math.max(0, m.start || 0), x = { m, vol, prep };
  if (m.url) {
    const el = x.el = new Audio(); el.preload = "auto"; el.src = m.url; el.loop = true; el.volume = vol; MD.music = x;
    el.addEventListener("loadedmetadata", () => { try { if (start && el.duration > start) el.currentTime = start } catch (e) { } }, { once: true });
    const saiu = () => { if (!el.paused && !el.seeking && el.currentTime > 0) mdSom(x) }; el.addEventListener("playing", saiu); el.addEventListener("timeupdate", saiu);
    el.addEventListener("error", () => { x.falhou = true; mdSom(x) });
    return;
  }
  if (m.yt && typeof slYtApi === "function") {
    MD.music = x; const falha = () => { x.falhou = true; mdSom(x) }, box = document.createElement("div"); box.className = "md-ytbox"; box.innerHTML = '<div id="md-ytp"></div>'; document.body.appendChild(box); MD.ytBox = box;
    try { await slYtApi() } catch (e) { return falha() }
    if (MD.music !== x) return;
    MD.yt = new YT.Player("md-ytp", { width: 200, height: 200, videoId: m.yt, playerVars: { autoplay: 0, controls: 0, playsinline: 1, start, loop: 1, playlist: m.yt, origin: location.origin },
      events: { onReady: () => { if (MD.music !== x) return; x.pronto = true; if (!x.prep) mdYtToca(x) }, onStateChange: e => { if (e.data === 1) mdSom(x) }, onError: falha, onAutoplayBlocked: () => mdSom(x) } });
  }
}
function mdMusicToggle() { if (MD.music) { mdMusicStop() } else if (hm.sc && hm.sc.music) mdMusicPlay(hm.sc.music); mdMusicPaint() }
document.addEventListener("submit", e => { if (e.target.id === "md-msr") { e.preventDefault(); mdMusicSearch((document.getElementById("md-mq") || {}).value || "") } });
document.addEventListener("keydown", e => { if (e.target && e.target.id === "md-mq" && e.key === "Enter") { e.preventDefault(); e.stopPropagation(); mdMusicSearch(e.target.value || "") } }, true);
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-msearch]")) mdMusicSearch((document.getElementById("md-mq") || {}).value || "") });
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-mprev]"); if (!t || !hm.sc || !hm.sc.music) return;
  mdMusicToggle();
  mdMusicPaint();
});

/* pausa o vídeo e a música do story aberto (o resto do player fica em stories.js) */
function mdStoryPause(on) {
  const vid = document.querySelector(".hm-svid"); if (vid) { try { on ? vid.pause() : vid.play() } catch (e) { } }
  if (MD.music) { if (MD.music.el) { try { on ? MD.music.el.pause() : MD.music.el.play() } catch (e) { } } else if (MD.yt && MD.yt.pauseVideo) { try { on ? MD.yt.pauseVideo() : MD.yt.playVideo() } catch (e) { } } }
}
