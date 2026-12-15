/* Jogos Enzola — Cinema Enzola: uma sala de voz especial em cada grupo (aba Grupos), com uma tela de cinema passando
   vídeos "ao vivo": a programação é a mesma para todo mundo e depende só do relógio, então quem entra cai no mesmo vídeo,
   no mesmo ponto, que os outros. A ordem é aleatória e nenhum vídeo repete até todos passarem (cada volta é um embaralhamento
   novo, sorteado com uma semente fixa, igual para todos). Quem está na chamada aparece sentado nas poltronas.
   CN.on: false (desligado) · "admin" (só administradores veem, para testar) · true (todo mundo).
   CN.videos: [{ src: "cinema/1.mp4", title: "Nome", dur: segundos }] — dur precisa ser a duração real do arquivo. */
const CN = {
  on: "admin",
  epoch: Date.UTC(2026, 11, 15, 3, 0, 0),   // 15/12/2026 00:00 (Brasília): início da programação
  videos: [],
};
function cnOn() { return CN.on === true || (CN.on === "admin" && typeof hmAdm !== "undefined" && !!hmAdm) }
/* ---------- programação ---------- */
function cnRand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const cnOrderCache = {};
function cnOrder(k) {   // ordem da volta k (todos os vídeos, sem repetir); evita repetir o último da volta anterior no começo
  if (cnOrderCache[k]) return cnOrderCache[k];
  const n = CN.videos.length, r = cnRand(k * 2654435761 + n * 97 + 12345), o = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[o[i], o[j]] = [o[j], o[i]] }
  if (n > 1 && k > 0) { const prev = cnOrderCache[k - 1] || cnOrder(k - 1); if (o[0] === prev[n - 1]) [o[0], o[1]] = [o[1], o[0]] }
  const keys = Object.keys(cnOrderCache); if (keys.length > 20) delete cnOrderCache[keys[0]];
  return cnOrderCache[k] = o;
}
function cnNow(t = Date.now()) {
  const V = CN.videos, total = V.reduce((s, v) => s + (v.dur || 0), 0); if (!V.length || !total) return null;
  const sec = Math.max(0, (t - CN.epoch) / 1000), k = Math.floor(sec / total); let off = sec - k * total;
  const o = cnOrder(k);
  for (let i = 0; i < o.length; i++) { const v = V[o[i]]; if (off < v.dur) { const nx = i + 1 < o.length ? V[o[i + 1]] : V[cnOrder(k + 1)[0]]; return { v, idx: o[i], off, left: v.dur - off, next: nx, pos: i + 1, n: o.length } } off -= v.dur }
  return null;
}
/* ---------- lista de canais ---------- */
function cnListHTML(gid, ro) {
  if (!cnOn()) return "";
  const ms = ro.cine || [], n = cnNow();
  return `<div class="sl-cat"><span>Cinema</span>${CN.on === "admin" ? `<i class="cn-beta" title="Só você (administrador) está vendo">TESTE</i>` : ""}</div>
    <div class="sl-cr"><button class="sl-c cn-c${sl.ch === "cine" ? " on" : ""}${sl.call && sl.call.gid === gid && sl.call.room === "cine" ? " live" : ""}" data-sl="ch:cine"><span class="sl-hash">🎬</span> Cinema Enzola${ms.length ? `<small>${ms.length}/${SL.max}</small>` : ""}</button></div>
    ${n ? `<p class="cn-mini">▶ ${esc(n.v.title)}</p>` : ""}
    ${ms.length ? `<ul class="sl-who">${ms.map(m => { const p = slP(m.uid); return `<li${sl.speak[m.uid] ? ' class="speaking"' : ""} data-uid="${m.uid}"><span class="av xs">${avatar(p.avatar)}</span><span>${esc(slName(p))}</span>${m.mic === false ? `<i title="Microfone desligado">🔇</i>` : ""}</li>` }).join("")}</ul>` : ""}`;
}
/* ---------- poltronas ---------- */
const CN_ROWS = [6, 7, 8];   // da frente para o fundo
function cnSeats(ms) {
  // cada um ganha sempre a mesma poltrona enquanto estiver na sala: ordem de chegada aproximada (id estável), do centro da frente para trás
  const order = []; CN_ROWS.forEach((n, r) => { const mid = (n - 1) / 2; [...Array(n).keys()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b).forEach(i => order.push([r, i])) });
  const people = [...ms].sort((a, b) => (a.t || 0) - (b.t || 0) || String(a.uid).localeCompare(String(b.uid)));
  const at = {}; people.forEach((m, i) => { if (order[i]) at[order[i].join(",")] = m });
  return CN_ROWS.map((n, r) => `<div class="cn-row" style="--r:${r}">${[...Array(n).keys()].map(i => { const m = at[r + "," + i]; if (!m) return `<div class="cn-seat"><i class="cn-chair"></i></div>`; const p = slP(m.uid), me = m.uid === user.id; return `<div class="cn-seat on${me ? " me" : ""}${sl.speak[m.uid] ? " speaking" : ""}" data-uid="${m.uid}"><i class="cn-chair"></i><span class="av cn-av">${avatar(p.avatar)}</span><b class="cn-nm">${esc(me ? "Você" : slName(p))}${m.mic === false ? " 🔇" : ""}</b></div>` }).join("")}</div>`).join("");
}
/* ---------- tela ---------- */
const cn = { t: 0, vol: (() => { try { const v = parseFloat(localStorage.getItem("cn-vol")); return isFinite(v) ? v : .8 } catch (e) { return .8 } })(), mute: false, cur: -1, blocked: false };
function cnInfo(n) {
  const el = $("#cn-now"); if (!el) return;
  if (!n) { el.innerHTML = `<b>🍿 Sessão em preparação</b><small>A programação do Cinema Enzola ainda vai ser carregada.</small>`; return }
  const p = Math.min(100, n.off / n.v.dur * 100), mm = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` };
  el.innerHTML = `<span class="cn-live">● AO VIVO</span><b>${esc(n.v.title)}</b><small>${mm(n.off)} / ${mm(n.v.dur)} · vídeo ${n.pos} de ${n.n} · a seguir: ${esc(n.next.title)}</small><div class="cn-pb"><i style="width:${p}%"></i></div>`;
}
function cnTick() {
  const v = $("#cn-v"); if (!v) { clearInterval(cn.t); cn.t = 0; return }
  const n = cnNow(), scr = $("#cn-screen"); cnInfo(n);
  if (scr) scr.classList.toggle("empty", !n);
  if (!n) { if (!v.paused) v.pause(); cn.cur = -1; return }
  v.volume = cn.vol; v.muted = cn.mute || !!(sl.call && sl.call.deaf);
  if (cn.cur !== n.idx || !v.src.endsWith(n.v.src)) {
    cn.cur = n.idx; v.src = n.v.src; v.dataset.want = n.off;
    v.onloadedmetadata = () => { const w = cnNow(); if (w && w.idx === cn.cur) v.currentTime = Math.min(w.off, (v.duration || w.v.dur) - .3); cnPlay(v) };
    return;
  }
  if (v.readyState >= 1 && Math.abs(v.currentTime - n.off) > 2.5 && n.off < (v.duration || n.v.dur) - .5) v.currentTime = n.off;   // ficou para trás (rede lenta) ou adiantou: volta para o "ao vivo"
  if (v.paused && !cn.blocked) cnPlay(v);
}
function cnPlay(v) {
  const p = v.play(); if (!p) return;
  p.then(() => { cn.blocked = false; const b = $("#cn-tap"); if (b) b.hidden = true }).catch(() => { cn.blocked = true; const b = $("#cn-tap"); if (b) b.hidden = false });
}
/* ---------- sala ---------- */
function cnVoice(box, inHere, ms) {
  const c = sl.call, k = inHere ? "cin" : "cout";
  if (box.dataset.k !== k) {
    box.dataset.k = k;
    box.innerHTML = `<div class="cn">
      <div class="cn-hallw"><div class="cn-ceil" aria-hidden="true">${"<i></i>".repeat(7)}</div>
        <div class="cn-stage"><div class="cn-curt l" aria-hidden="true"></div>
          <div class="cn-screen${inHere ? "" : " off"}" id="cn-screen">${inHere ? `<video id="cn-v" playsinline preload="auto"></video><button class="cn-tap" id="cn-tap" data-cn="tap" hidden>▶ Toque para assistir</button>` : ""}
            <div class="cn-idle"><span>🍿</span><b>Cinema Enzola</b><small>${inHere ? "A sessão começa em breve" : "Entre na sala para assistir junto com a galera"}</small></div></div>
          <div class="cn-curt r" aria-hidden="true"></div></div>
        <div class="cn-now" id="cn-now"></div>
        <div class="cn-seats" id="cn-seats"></div><div class="cn-floor" aria-hidden="true"></div></div>
      ${inHere ? `<div class="sl-snd" id="sl-snd"></div><div class="cn-bar"><label class="cn-vol" title="Volume do filme">🎬 <input type="range" min="0" max="100" value="${Math.round(cn.vol * 100)}" id="cn-vol" aria-label="Volume do filme"></label><button class="sl-b" data-cn="mute">${cn.mute ? "🔇" : "🔊"}<span>${cn.mute ? "Filme mudo" : "Som do filme"}</span></button><button class="sl-b" data-cn="fs">⛶<span>Tela cheia</span></button></div><div class="sl-ctl" id="sl-ctl" role="toolbar" aria-label="Controles da chamada"></div>`
        : `<div class="cn-join"><button class="btn" data-sl="join" ${ms.length >= SL.max || sl.joining ? "disabled" : ""}>🎟️ ${sl.call ? "Trocar para o cinema" : "Entrar no cinema"}</button><p class="muted sl-note">Vocês conversam pela chamada enquanto assistem. Precisa permitir o microfone (dá para ficar no mudo).</p></div>`}</div>`;
    if (inHere) { clearInterval(cn.t); cn.cur = -1; cn.t = setInterval(cnTick, 1000); cnTick() }
  }
  const seats = $("#cn-seats"); if (seats) seats.innerHTML = cnSeats(ms);
  if (!inHere) { cnInfo(cnNow()); return }
  $("#sl-snd").innerHTML = sl.blocked ? `<button class="btn" data-sl="sound">🔈 O navegador bloqueou o som. Toque aqui para ouvir</button>` : "";
  $("#sl-ctl").innerHTML = `<button class="sl-b${c.muted || c.deaf ? " off" : ""}" data-sl="mute" aria-pressed="${c.muted || c.deaf}">${c.muted || c.deaf ? "🔇" : "🎙"}<span>${c.muted || c.deaf ? "Mudo" : "Mic"}</span></button>
    <button class="sl-b${c.deaf ? " off" : ""}" data-sl="deaf" aria-pressed="${c.deaf}">${c.deaf ? "🔕" : "🎧"}<span>${c.deaf ? "Surdo" : "Áudio"}</span></button>
    <button class="sl-b" data-sl="cfg">⚙<span>Ajustes</span></button><button class="sl-b end" data-sl="leave">${SL_HANG}<span>Sair</span></button>
    <div class="sl-rxbar" role="group" aria-label="Reações">${SL_RX.map(e => `<button class="sl-rxb" data-sl="rx:${e}" aria-label="Reagir ${e}">${e}</button>`).join("")}</div>`;
}
if (typeof SL_RX !== "undefined" && !SL_RX.includes("🍿")) SL_RX.push("🍿");   // reação de pipoca
/* reações aparecem em cima da poltrona de quem mandou */
const _cnRx = typeof slRxShow === "function" ? slRxShow : null;
if (_cnRx) slRxShow = function (uid, emoji) {
  const s = document.querySelector(`.cn-seat[data-uid="${uid}"]`); if (!s) return _cnRx(uid, emoji);
  const b = document.createElement("span"); b.className = "cn-rx"; b.textContent = emoji; s.appendChild(b); setTimeout(() => b.remove(), 2200);
};
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-cn]"); if (!b) return; const a = b.dataset.cn, v = $("#cn-v");
  if (a === "tap" && v) { cn.blocked = false; cnPlay(v) }
  else if (a === "mute") { cn.mute = !cn.mute; b.innerHTML = `${cn.mute ? "🔇" : "🔊"}<span>${cn.mute ? "Filme mudo" : "Som do filme"}</span>`; if (v) v.muted = cn.mute }
  else if (a === "fs") { const s = $("#cn-screen"); if (s && s.requestFullscreen) s.requestFullscreen().catch(() => { }); else if (v && v.webkitEnterFullscreen) v.webkitEnterFullscreen() }
});
document.addEventListener("input", e => { if (e.target.id === "cn-vol") { cn.vol = +e.target.value / 100; try { localStorage.setItem("cn-vol", cn.vol) } catch (er) { } const v = $("#cn-v"); if (v) v.volume = cn.vol } });
