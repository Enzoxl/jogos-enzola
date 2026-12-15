/* Jogos Enzola — Ligação entre amigos (voz ou vídeo), estilo WhatsApp.
   Toca o telefone do amigo com a função ring_friend (vira aviso no sino e no celular) e conversa por WebRTC.
   Sinalização num canal privado do Supabase Realtime "dm:<id menor>:<id maior>" (só os dois amigos entram).
   Usa os servidores STUN/TURN das chamadas dos grupos (slLoadTurn / SL.ice). */
const LG2 = { st: "idle", peer: null, video: false, ch: null, pc: null, mic: null, cam: null, remote: null, t0: 0, tick: null, ringT: null, tone: null, muted: false, camOff: false, min: false, pend: [], ringAt: 0 };
const lgRoom = uid => "dm:" + [user.id, uid].sort().join(":");
const lgName = uid => typeof pName === "function" ? pName(pOf(uid)) : "Amigo";

function lgBusy() { return LG2.st !== "idle" }
async function lgCall(uid, video) {
  if (!user || !sb || !uid || uid === user.id) return;
  if (lgBusy()) { lgShow(); return toast("Você já está numa ligação.") }
  if (typeof sl !== "undefined" && sl.call) return toast("Saia da call do grupo antes de ligar.");
  if (!window.RTCPeerConnection || !navigator.mediaDevices) return toast("Este navegador não faz ligações.");
  lgMusic(false);
  Object.assign(LG2, { st: "calling", peer: uid, video: !!video, muted: false, camOff: false, min: false, pend: [] });
  lgShow();
  try { await lgMedia() } catch (e) { lgEnd(e && e.name === "NotAllowedError" ? "Permita o microfone" + (video ? " e a câmera" : "") + " no navegador para ligar." : "Não consegui abrir o microfone."); return }
  if (typeof slLoadTurn === "function") slLoadTurn();
  await lgJoin();
  const { error } = await sb.rpc("ring_friend", { p_to: uid, p_video: !!video });
  if (error) { lgEnd(String(error.message || "Não deu para ligar agora.").replace(/^.*?ERROR:\s*/, "")); return }
  lgTone("out"); lgPaint();
  // ainda chama a cada 4 s pelo canal (caso o amigo já esteja com o site aberto e tenha entrado depois)
  LG2.ringT = setInterval(() => lgSend("ring", { video: LG2.video }), 4000);
  setTimeout(() => { if (LG2.st === "calling") { lgSend("cancel", {}); lgEnd("Não atendeu.") } }, 40000);
}
async function lgMedia() {
  const a = typeof slAudioCons === "function" ? slAudioCons() : { echoCancellation: true, noiseSuppression: true };
  LG2.mic = await navigator.mediaDevices.getUserMedia({ audio: a, video: LG2.video ? { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" } : false });
}
function lgJoin() {
  return new Promise(res => {
    const ch = sb.channel(lgRoom(LG2.peer), { config: { private: true, broadcast: { self: false } } });
    ch.on("broadcast", { event: "ring" }, () => { })
      .on("broadcast", { event: "accept" }, () => lgAccepted())
      .on("broadcast", { event: "decline" }, () => lgEnd("Ligação recusada."))
      .on("broadcast", { event: "cancel" }, () => { if (LG2.st === "ringing") lgEnd("Ligação perdida.", true) })
      .on("broadcast", { event: "bye" }, () => lgEnd("Ligação encerrada."))
      .on("broadcast", { event: "sig" }, ({ payload }) => lgSig(payload))
      .on("broadcast", { event: "cam" }, ({ payload }) => { LG2.peerCamOff = !!(payload && payload.off); lgPaint() });
    let done = false; ch.subscribe(st => { if (!done && (st === "SUBSCRIBED" || st === "CHANNEL_ERROR" || st === "TIMED_OUT")) { done = true; res() } });
    LG2.ch = ch; setTimeout(() => { if (!done) { done = true; res() } }, 6000);
  });
}
const lgSend = (event, payload) => { try { LG2.ch && LG2.ch.send({ type: "broadcast", event, payload: { ...payload, from: user.id } }) } catch (e) { } };

/* ---------- quem recebe ---------- */
async function lgIncoming(from, video, at) {
  if (!user || !from || from === user.id) return;
  if (at && Date.now() - new Date(at).getTime() > 45000) return;
  if (lgBusy()) { if (LG2.peer !== from) return; return }
  if (typeof sl !== "undefined" && sl.call) toast(`📞 ${lgName(from)} está te ligando (você está numa call de grupo).`);
  if (typeof loadProfiles === "function") await loadProfiles([from]);
  lgMusic(false);
  Object.assign(LG2, { st: "ringing", peer: from, video: !!video, muted: false, camOff: false, min: false, pend: [], ringAt: Date.now() });
  await lgJoin(); lgShow(); lgTone("in");
  try { if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]) } catch (e) { }
  setTimeout(() => { if (LG2.st === "ringing" && Date.now() - LG2.ringAt >= 44000) lgEnd("Ligação perdida.", true) }, 45000);
}
async function lgAnswer() {
  if (LG2.st !== "ringing") return; lgTone(null);
  LG2.st = "connecting"; lgPaint();
  try { await lgMedia() } catch (e) { lgSend("decline", {}); lgEnd("Permita o microfone no navegador para atender."); return }
  if (typeof slLoadTurn === "function") await slLoadTurn();
  lgPc(); lgSend("accept", {});
}
function lgDecline() { lgSend("decline", {}); lgEnd("") }

/* ---------- conexão ---------- */
async function lgAccepted() {
  if (LG2.st !== "calling") return;
  clearInterval(LG2.ringT); lgTone(null); LG2.st = "connecting"; lgPaint();
  if (typeof slLoadTurn === "function") await slLoadTurn();
  const pc = lgPc();
  const o = await pc.createOffer(); await pc.setLocalDescription(o);
  lgSend("sig", { sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
}
function lgPc() {
  const cfg = typeof SL !== "undefined" && SL.ice ? SL.ice() : { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
  const pc = LG2.pc = new RTCPeerConnection(cfg);
  LG2.mic.getTracks().forEach(t => pc.addTrack(t, LG2.mic));
  pc.onicecandidate = e => { if (e.candidate) lgSend("sig", { cand: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }) };
  pc.ontrack = e => { LG2.remote = e.streams[0]; lgAttach() };
  pc.onconnectionstatechange = () => {
    const s = pc.connectionState;
    if (s === "connected" && LG2.st !== "in") { LG2.st = "in"; LG2.t0 = Date.now(); clearInterval(LG2.tick); LG2.tick = setInterval(lgTime, 1000); lgPaint() }
    else if (s === "failed") lgEnd("A conexão caiu. Tente ligar de novo.");
    else if (s === "disconnected") setTimeout(() => { if (LG2.pc === pc && pc.connectionState === "disconnected") lgEnd("A conexão caiu.") }, 8000);
  };
  return pc;
}
async function lgSig(p) {
  if (!p || p.from !== LG2.peer) return;
  const pc = LG2.pc; if (!pc) { LG2.pend.push(p); return }
  try {
    if (p.sdp) {
      await pc.setRemoteDescription(p.sdp);
      if (p.sdp.type === "offer") { const a = await pc.createAnswer(); await pc.setLocalDescription(a); lgSend("sig", { sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } }) }
      for (const c of LG2.pend.splice(0)) if (c.cand) await pc.addIceCandidate(c.cand).catch(() => { });
    } else if (p.cand) {
      if (pc.remoteDescription) await pc.addIceCandidate(p.cand).catch(() => { }); else LG2.pend.push(p);
    }
  } catch (e) { console.error(e) }
}

/* ---------- fim ---------- */
function lgHang() { if (LG2.st === "calling") lgSend("cancel", {}); else lgSend("bye", {}); lgEnd("") }
function lgEnd(msg, missed) {
  const peer = LG2.peer, dur = LG2.st === "in" && LG2.t0 ? Date.now() - LG2.t0 : 0;
  clearInterval(LG2.ringT); clearInterval(LG2.tick); lgTone(null);
  try { LG2.pc && LG2.pc.close() } catch (e) { }
  [LG2.mic].forEach(s => s && s.getTracks().forEach(t => t.stop()));
  try { LG2.ch && sb.removeChannel(LG2.ch) } catch (e) { }
  Object.assign(LG2, { st: "idle", pc: null, mic: null, remote: null, ch: null, t0: 0, peerCamOff: false });
  const o = $("#lg2"); if (o) o.remove(); const pill = $("#lg2-pill"); if (pill) pill.remove();
  document.documentElement.classList.remove("lg2-on");
  lgMusic(true);
  if (msg) toast(msg + (dur ? ` (${lgFmt(dur)})` : ""));
  if (missed && peer) toast(`📞 Ligação perdida de ${lgName(peer)}.`);
}
const lgFmt = ms => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` };
function lgTime() { const t = $("#lg2-t"); if (t && LG2.t0) t.textContent = lgFmt(Date.now() - LG2.t0); const p = $("#lg2-pill b"); if (p && LG2.t0) p.textContent = lgFmt(Date.now() - LG2.t0) }

/* ---------- controles ---------- */
function lgMute() { LG2.muted = !LG2.muted; LG2.mic && LG2.mic.getAudioTracks().forEach(t => t.enabled = !LG2.muted); lgPaint() }
function lgCam() { if (!LG2.video) return; LG2.camOff = !LG2.camOff; LG2.mic && LG2.mic.getVideoTracks().forEach(t => t.enabled = !LG2.camOff); lgSend("cam", { off: LG2.camOff }); lgPaint() }
async function lgFlip() {
  if (!LG2.video || !LG2.mic || !LG2.pc) return;
  const cur = LG2.mic.getVideoTracks()[0], face = (cur && cur.getSettings().facingMode) === "environment" ? "user" : "environment";
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face } }), nt = s.getVideoTracks()[0];
    const snd = LG2.pc.getSenders().find(x => x.track && x.track.kind === "video"); if (snd) await snd.replaceTrack(nt);
    if (cur) { LG2.mic.removeTrack(cur); cur.stop() } LG2.mic.addTrack(nt); lgAttach();
  } catch (e) { toast("Não deu para trocar a câmera.") }
}
function lgMin(on) { LG2.min = on; lgShow() }

/* ---------- tela ---------- */
function lgShow() {
  if (LG2.st === "idle") return;
  let o = $("#lg2"), pill = $("#lg2-pill");
  if (LG2.min) {
    if (o) o.remove(); document.documentElement.classList.remove("lg2-on");
    if (!pill) { pill = document.createElement("button"); pill.id = "lg2-pill"; pill.className = "lg2-pill"; pill.setAttribute("data-lg2", "max"); document.body.appendChild(pill) }
    pill.innerHTML = `<span class="lg2-dot"></span>${LG2.video ? "📹" : "📞"} ${esc(lgName(LG2.peer))} <b>${LG2.t0 ? lgFmt(Date.now() - LG2.t0) : "…"}</b>`;
    return;
  }
  if (pill) pill.remove();
  if (!o) { o = document.createElement("div"); o.id = "lg2"; o.className = "lg2"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Ligação"); document.body.appendChild(o) }
  document.documentElement.classList.add("lg2-on");
  lgPaint();
}
function lgPaint() {
  const o = $("#lg2"); if (!o) { const p = $("#lg2-pill"); if (p) lgShow(); return }
  const P = typeof pOf === "function" ? pOf(LG2.peer) : {}, st = LG2.st, vid = LG2.video && st === "in";
  const status = { calling: "Chamando…", ringing: LG2.video ? "Chamada de vídeo…" : "Está te ligando…", connecting: "Conectando…", in: "" }[st] || "";
  o.className = "lg2" + (vid ? " vid" : "");
  o.innerHTML = `${vid ? `<video id="lg2-rv" class="lg2-rv" autoplay playsinline></video>${LG2.peerCamOff ? `<div class="lg2-off">${esc(lgName(LG2.peer))} desligou a câmera</div>` : ""}<video id="lg2-lv" class="lg2-lv${LG2.camOff ? " off" : ""}" autoplay playsinline muted></video>` : `<audio id="lg2-ra" autoplay></audio>`}
    <div class="lg2-top">${st === "in" || st === "connecting" ? `<button class="lg2-sm" data-lg2="min" aria-label="Minimizar">⌄</button>` : "<span></span>"}<small>🔒 Jogos Enzola · ${LG2.video ? "vídeo" : "voz"}</small><span></span></div>
    ${vid ? "" : `<div class="lg2-who"><div class="lg2-av${st === "ringing" || st === "calling" ? " ring" : ""}"><span class="av xl">${avatar(P.avatar)}</span></div><b>${esc(lgName(LG2.peer))}</b><span id="lg2-t">${status || (LG2.t0 ? lgFmt(Date.now() - LG2.t0) : "")}</span></div>`}
    ${vid ? `<div class="lg2-vtag"><b>${esc(lgName(LG2.peer))}</b><span id="lg2-t">${LG2.t0 ? lgFmt(Date.now() - LG2.t0) : ""}</span></div>` : ""}
    <div class="lg2-bar">${st === "ringing" ? `<button class="lg2-b no" data-lg2="decline" aria-label="Recusar">📵<small>Recusar</small></button><button class="lg2-b yes" data-lg2="answer" aria-label="Atender">${LG2.video ? "📹" : "📞"}<small>Atender</small></button>`
      : `<button class="lg2-b${LG2.muted ? " on" : ""}" data-lg2="mute" aria-pressed="${LG2.muted}">${LG2.muted ? "🔇" : "🎙️"}<small>${LG2.muted ? "Mudo" : "Microfone"}</small></button>
         ${LG2.video ? `<button class="lg2-b${LG2.camOff ? " on" : ""}" data-lg2="cam" aria-pressed="${LG2.camOff}">${LG2.camOff ? "🚫" : "📷"}<small>Câmera</small></button><button class="lg2-b" data-lg2="flip">🔄<small>Virar</small></button>` : ""}
         <button class="lg2-b no" data-lg2="hang" aria-label="Desligar">📞<small>Desligar</small></button>`}</div>`;
  lgAttach();
}
function lgAttach() {
  const rv = $("#lg2-rv"), ra = $("#lg2-ra"), lv = $("#lg2-lv");
  if (LG2.remote) { if (rv && rv.srcObject !== LG2.remote) rv.srcObject = LG2.remote; if (ra && ra.srcObject !== LG2.remote) ra.srcObject = LG2.remote; if (!rv && !ra) { /* tela minimizada: mantém o áudio tocando */ let a = $("#lg2-bg"); if (!a) { a = document.createElement("audio"); a.id = "lg2-bg"; a.autoplay = true; a.hidden = true; document.body.appendChild(a) } a.srcObject = LG2.remote } }
  if (lv && LG2.mic && lv.srcObject !== LG2.mic) lv.srcObject = LG2.mic;
  if (rv || ra) { const b = $("#lg2-bg"); if (b) b.remove() }
  if (LG2.st === "idle") { const b = $("#lg2-bg"); if (b) b.remove() }
}
/* toque: chamando (tu... tu...) e recebendo (trim trim) */
function lgTone(kind) {
  if (LG2.tone) { clearInterval(LG2.tone.t); try { LG2.tone.ac.close() } catch (e) { } LG2.tone = null }
  if (!kind) return;
  let ac; try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return }
  const beep = (f, d, at = 0) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.setValueAtTime(0, ac.currentTime + at); g.gain.linearRampToValueAtTime(kind === "in" ? .18 : .08, ac.currentTime + at + .02); g.gain.setValueAtTime(kind === "in" ? .18 : .08, ac.currentTime + at + d - .03); g.gain.linearRampToValueAtTime(0, ac.currentTime + at + d); o.connect(g).connect(ac.destination); o.start(ac.currentTime + at); o.stop(ac.currentTime + at + d) };
  const play = () => kind === "in" ? [0, .25, .5, .75].forEach((t, i) => beep(i % 2 ? 784 : 988, .2, t)) : beep(425, 1);
  play(); LG2.tone = { ac, t: setInterval(play, kind === "in" ? 2200 : 3000) };
}

/* ---------- eventos ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-lg2],[data-ligar]"); if (!b) return;
  if (b.dataset.ligar) { e.preventDefault(); const [uid, v] = b.dataset.ligar.split(":"); if (typeof closeModal === "function" && $("#modal").innerHTML) closeModal(); lgCall(uid, v === "v"); return }
  const a = b.dataset.lg2;
  if (a === "answer") lgAnswer(); else if (a === "decline") lgDecline(); else if (a === "hang") lgHang();
  else if (a === "mute") lgMute(); else if (a === "cam") lgCam(); else if (a === "flip") lgFlip();
  else if (a === "min") lgMin(true); else if (a === "max") lgMin(false);
});
/* aviso no celular abre o site em #ligar/<id>: se ainda estiver tocando, mostra a tela de atender */
function lgRoute() {
  const m = location.hash.match(/^#ligar\/([0-9a-f-]{36})$/i); if (!m || !user) return;
  history.replaceState(null, "", "#inicio"); if (typeof show === "function") show("inicio");
  const uid = m[1], n = (fr.notifs || []).find(x => x.kind === "ring" && x.actor === uid && Date.now() - new Date(x.created_at).getTime() < 45000);
  if (n) lgIncoming(uid, n.payload && n.payload.video, n.created_at);
  else toast(`📞 Ligação perdida de ${lgName(uid)}. Ligue de volta pelo perfil dele.`);
}
window.addEventListener("hashchange", lgRoute);
window.addEventListener("pagehide", () => { if (LG2.st !== "idle") lgHang() });
(function lgBoot() { if (!/^#ligar\//i.test(location.hash)) return; if (typeof user !== "undefined" && user && typeof fr !== "undefined" && fr.loaded) lgRoute(); else setTimeout(lgBoot, 800) })();
/* música de fundo do site: para durante a ligação (inclusive tocando/chamando) e volta depois */
function lgMusic(on) {
  try {
    if (!on) { if (typeof musicPause === "function") musicPause(); return }
    if (typeof musicPlay === "function" && typeof bgm !== "undefined" && bgm.started && !bgm.userPaused) setTimeout(musicPlay, 400);
  } catch (e) { }
}
