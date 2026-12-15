/* Jogos Enzola — mídia do feed e dos stories:
   câmera (foto ou vídeo gravado na hora), gravador de áudio, conferência de vídeos enviados,
   música nos stories (mesma busca do DJ Enzola: YouTube, Audius ou prévia do iTunes) e o player dos stories com vídeo/música.
   Usado pelo home.js (feed e stories). */
const MD = { stream: null, rec: null, chunks: [], t0: 0, tick: 0, music: null, yt: null, ytBox: null };
const mdFmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const mdPick = list => { try { if (typeof MediaRecorder === "undefined") return ""; return list.find(t => MediaRecorder.isTypeSupported(t)) || "" } catch (e) { return "" } };
function mdStopStream() { if (MD.stream) { MD.stream.getTracks().forEach(t => t.stop()); MD.stream = null } clearInterval(MD.tick) }
function mdOv(id, html) { let o = document.getElementById(id); if (!o) { o = document.createElement("div"); o.id = id; o.className = "md-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); document.body.appendChild(o) } o.innerHTML = html; return o }

/* vídeo escolhido da galeria: tamanho e duração */
const MD_MAXMB = 8;   // limite por vídeo (para não lotar o armazenamento grátis do Supabase)
function mdCheckVideo(f, max) {
  return new Promise(res => {
    if (f.size > MD_MAXMB * 1024 * 1024) { toast(`Vídeo grande demais (${(f.size / 1048576).toFixed(1)} MB). O máximo é ${MD_MAXMB} MB: grave pela câmera do site, que já sai leve, ou corte o vídeo.`); return res(false) }
    const v = document.createElement("video"), u = URL.createObjectURL(f); v.preload = "metadata"; v.muted = true;
    const done = ok => { URL.revokeObjectURL(u); res(ok) };
    v.onloadedmetadata = () => { if (isFinite(v.duration) && v.duration > max + 1) { toast(`O vídeo pode ter no máximo ${max} segundos (esse tem ${Math.round(v.duration)} s).`); done(false) } else done(true) };
    v.onerror = () => { toast("Não consegui abrir esse vídeo. Tente outro formato (MP4)."); done(false) };
    setTimeout(() => done(true), 6000); v.src = u;
  });
}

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
      mdStopStream();
      try { MD.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 854 }, height: { ideal: 480 } }, audio: true }) }
      catch (e) { try { MD.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } }) } catch (e2) { o.remove(); toast("Não consegui usar a câmera. Vou abrir a câmera do celular."); fallback(); return false } }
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
        const c = document.createElement("canvas"), w = live.videoWidth || 720, h = live.videoHeight || 1280, k = Math.min(1, 1440 / Math.max(w, h));
        c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext("2d"); if (facing === "user") { x.translate(c.width, 0); x.scale(-1, 1) } x.drawImage(live, 0, 0, c.width, c.height);
        c.toBlob(bl => bl && review("image", bl), "image/jpeg", .88);
      } else if (a === "rec") {
        if (!recording) {
          const mime = mdPick(["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]);
          try { MD.rec = new MediaRecorder(MD.stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 900000, audioBitsPerSecond: 64000 }) } catch (er) { toast("Este navegador não grava vídeo. Use a câmera do celular."); finish(null); fallback(); return }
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
        try { MD.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) } catch (er) { toast("Libere o microfone no navegador para gravar."); return }
        const mime = mdPick(["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"]);
        MD.rec = new MediaRecorder(MD.stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: 48000 }); MD.chunks = [];
        MD.rec.ondataavailable = ev => { if (ev.data && ev.data.size) MD.chunks.push(ev.data) };
        MD.rec.onstop = () => {
          mdStopStream(); cancelAnimationFrame(MD.raf); const type = (MD.rec.mimeType || mime || "audio/webm").split(";")[0], bl = new Blob(MD.chunks, { type }); result = { kind: "audio", blob: bl };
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
    b.innerHTML = `<div class="md-mus"><span class="md-mi">🎵</span><div><b>${esc(s.music.title)}</b><small>Começar em: ${[0, 30, 60, 90].map(x => `<button class="md-st${st === x ? " on" : ""}" data-mst="${x}">${x ? mdFmt(x) : "início"}</button>`).join("")}</small></div><button class="iconbtn" data-mprev aria-label="Ouvir">${MD.music ? "⏸" : "▶"}</button><button class="iconbtn" data-hm="smusicx" aria-label="Tirar a música">✕</button></div>`;
  } else if (s.mopen) {
    b.innerHTML = `<form class="md-msr" id="md-msr"><input id="md-mq" placeholder="Nome da música ou link do YouTube" autocomplete="off" maxlength="200" aria-label="Buscar música"><button type="button" class="btn sm" data-msearch>${s.msearch ? "…" : "Buscar"}</button></form><small class="muted">Mesma busca do DJ Enzola: YouTube, Audius ou prévia de 30 s.</small>`;
    const q = document.getElementById("md-mq"); if (q) q.focus();
  } else b.innerHTML = "";
}
function mdMusicPick() { if (!hm.sc) return; hm.sc.mopen = !hm.sc.mopen || !!hm.sc.music; if (hm.sc.music) { hm.sc.mopen = true } mdMusicPaint() }
async function mdMusicSearch(q) {
  const s = hm.sc; if (!s || !q.trim() || s.msearch) return;
  if (typeof slBotResolve !== "function") { toast("A busca de música não carregou. Recarregue a página."); return }
  s.msearch = true; mdMusicPaint(); const inp = document.getElementById("md-mq"); if (inp) inp.value = q;
  let r = null; try { r = await slBotResolve(q.trim()) } catch (e) { }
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
async function mdMusicPlay(m, vol = .8) {
  mdMusicStop(); if (!m) return;
  const start = Math.max(0, m.start || 0);
  if (m.url) {
    const el = new Audio(); el.src = m.url; el.loop = true; el.volume = vol; MD.music = { el, m };
    el.addEventListener("loadedmetadata", () => { try { if (start && el.duration > start) el.currentTime = start } catch (e) { } }, { once: true });
    el.play().catch(() => { });
    return;
  }
  if (m.yt && typeof slYtApi === "function") {
    MD.music = { m }; const box = document.createElement("div"); box.className = "md-ytbox"; box.innerHTML = '<div id="md-ytp"></div>'; document.body.appendChild(box); MD.ytBox = box;
    try { await slYtApi() } catch (e) { return }
    if (!MD.music || MD.music.m !== m) return;
    MD.yt = new YT.Player("md-ytp", { width: 200, height: 200, videoId: m.yt, playerVars: { autoplay: 1, controls: 0, playsinline: 1, start, loop: 1, playlist: m.yt, origin: location.origin },
      events: { onReady: e => { try { e.target.setVolume(Math.round(vol * 100)); e.target.playVideo() } catch (er) { } } } });
  }
}
function mdMusicToggle() { if (MD.music) { mdMusicStop() } else if (hm.sc && hm.sc.music) mdMusicPlay(hm.sc.music); mdMusicPaint() }
document.addEventListener("submit", e => { if (e.target.id === "md-msr") { e.preventDefault(); mdMusicSearch((document.getElementById("md-mq") || {}).value || "") } });
document.addEventListener("keydown", e => { if (e.target && e.target.id === "md-mq" && e.key === "Enter") { e.preventDefault(); e.stopPropagation(); mdMusicSearch(e.target.value || "") } }, true);
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-msearch]")) mdMusicSearch((document.getElementById("md-mq") || {}).value || "") });
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-mst],[data-mprev]"); if (!t || !hm.sc || !hm.sc.music) return;
  if (t.dataset.mst != null) { hm.sc.music.start = +t.dataset.mst; mdMusicPlay(hm.sc.music) }
  else mdMusicToggle();
  mdMusicPaint();
});

/* ---------- ver story com vídeo/música ---------- */
function mdStoryMedia(s) {
  mdMusicStop();
  const v = hm.sv; if (!v) return;
  const vid = document.querySelector(".hm-svid");
  if (s.music) mdMusicPlay(s.music, vid ? .45 : .85);
  if (vid) {
    const setDur = () => {
      if (!hm.sv || hm.sv !== v || v.list[v.i] !== s) return;
      const d = Math.min(30, isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 15) * 1000;
      clearTimeout(v.t); v.st = Date.now(); v.left = d; v.t = setTimeout(hmStoryNext, d);
      const bar = document.querySelector(".hm-bars i.run b"); if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; bar.style.animationDuration = d + "ms" }
    };
    vid.addEventListener("loadedmetadata", setDur, { once: true }); if (vid.readyState >= 1) setDur();
    vid.play().catch(() => { vid.muted = true; vid.play().catch(() => { }); const b = document.querySelector(".hm-svb"); if (b && !b.querySelector(".md-unmute")) { const u = document.createElement("button"); u.className = "md-unmute"; u.textContent = "🔇 Toque para ouvir"; u.onclick = ev => { ev.stopPropagation(); vid.muted = false; vid.play().catch(() => { }); u.remove() }; b.appendChild(u) } });
  }
}
function mdStoryPause(on) {
  const vid = document.querySelector(".hm-svid"); if (vid) { try { on ? vid.pause() : vid.play() } catch (e) { } }
  if (MD.music) { if (MD.music.el) { try { on ? MD.music.el.pause() : MD.music.el.play() } catch (e) { } } else if (MD.yt && MD.yt.pauseVideo) { try { on ? MD.yt.pauseVideo() : MD.yt.playVideo() } catch (e) { } } }
}
