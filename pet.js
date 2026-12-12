/* Jogos Enzola — Meu Bichinho Enzola (aba "Bichinho" dos Minigames), bichinho virtual no estilo Pou / Talking Tom.
   Cômodos: Cozinha (comer), Banheiro (sabonete e chuveiro), Sala (brincar, repetir a voz, atalho dos minigames),
   Quarto (dormir e trocar de roupa) e Loja (roupas novas ao subir de nível; as roupas são as skins do Enzola, sem o banner).
   O estado fica no aparelho e é sincronizado no perfil (settings.pet). Não usa moedas. */
const PT_ROOMS = [["kitchen", "🍳", "Cozinha"], ["bath", "🛁", "Banheiro"], ["living", "🛋️", "Sala"], ["bed", "🛏️", "Quarto"], ["shop", "👕", "Loja"]];
const PT_FOODS = [
  { id: "apple", e: "🍎", n: "Maçã", f: 18, fun: 0, hy: 0 }, { id: "carrot", e: "🥕", n: "Cenoura", f: 16, fun: 0, hy: 0 },
  { id: "melon", e: "🍉", n: "Melancia", f: 24, fun: 4, hy: 0 }, { id: "milk", e: "🥛", n: "Leite", f: 10, fun: 0, hy: 0 },
  { id: "burger", e: "🍔", n: "Hambúrguer", f: 34, fun: 6, hy: -6 }, { id: "pizza", e: "🍕", n: "Pizza", f: 30, fun: 8, hy: -5 },
  { id: "ice", e: "🍦", n: "Sorvete", f: 12, fun: 14, hy: -3 }, { id: "cake", e: "🍰", n: "Bolo", f: 20, fun: 14, hy: -6 },
];
/* nível em que cada roupa (skin) aparece na loja */
const PT_LV = { festeiro: 2, chef: 3, fone: 4, pirata: 5, cauboi: 6, mago: 8, cavalheiro: 10, heroi: 12, cruzeirense: 14, rei: 17, dourado: 20 };
const PT_DECAY = { fome: 6, hig: 3, fun: 5, en: 4 };   // pontos perdidos por hora acordado
const PT_BAR = [["fome", "🍎", "Fome"], ["hig", "🫧", "Limpeza"], ["fun", "🎾", "Diversão"], ["en", "💤", "Energia"]];
let pt = null, ptRoom = "kitchen", ptTool = "soap", ptTimer = 0, ptMic = null, ptSayT = 0, ptSaveT = 0;

const ptKey = () => "pet:" + (user ? user.id : "anon");
const ptClamp = v => Math.max(0, Math.min(100, v));
const ptNeed = L => { let n = 0; for (let k = 1; k <= L; k++) n += 30 + 20 * k; return n };   // xp total para passar do nível L
function ptLevel(xp) { let L = 1; while (xp >= ptNeed(L)) L++; const base = L === 1 ? 0 : ptNeed(L - 1); return { lv: L, cur: xp - base, need: ptNeed(L) - base } }
const ptOutfits = () => (typeof LG_SKINS !== "undefined" ? LG_SKINS : []).filter(s => s.kind === "hip" && PT_LV[s.id]).sort((a, b) => PT_LV[a.id] - PT_LV[b.id]);
function ptImg(id) {
  if (!id || id === "classico") return "hipopotamo.webp";
  const s = (typeof LG_SKINS !== "undefined" ? LG_SKINS : []).find(x => x.id === id); return s ? s.img : "hipopotamo.webp";
}
/* roupas que a pessoa pode vestir: a clássica, as que pegou na loja e as skins de conquista que ganhou */
function ptWardrobe() {
  const ids = ["classico", ...ptOutfits().filter(o => pt.got[o.id]).map(o => o.id)];
  try { const lgo = typeof lgLoad === "function" ? lgLoad() : null; for (const s of (typeof LG_SKINS !== "undefined" ? LG_SKINS : [])) if (s.group && lgo && lgo.skins && lgo.skins[s.id] && !ids.includes(s.id)) ids.push(s.id) } catch (e) { }
  return ids;
}

function ptTick(s, now) {
  const dt = Math.max(0, Math.min(24, (now - s.t) / 3.6e6)); s.t = now; if (!dt) return;
  if (s.sleep) { s.en = ptClamp(s.en + 25 * dt); s.fome = Math.max(5, s.fome - 3 * dt); s.hig = Math.max(5, s.hig - 1 * dt); s.fun = Math.max(5, s.fun - 2 * dt) }
  else { s.fome = Math.max(5, s.fome - PT_DECAY.fome * dt); s.hig = Math.max(5, s.hig - PT_DECAY.hig * dt); s.fun = Math.max(5, s.fun - PT_DECAY.fun * dt); s.en = Math.max(5, s.en - PT_DECAY.en * dt) }
}
function ptLoad() {
  const base = { name: "", xp: 0, fome: 80, hig: 80, fun: 80, en: 80, t: Date.now(), sleep: false, wear: "classico", got: {}, rev: 0 };
  const local = lsGet(ptKey()) || {}, remote = (profile && profile.settings && profile.settings.pet) || {};
  const s = { ...base, ...((remote.rev || 0) > (local.rev || 0) ? remote : local) }; s.got = { ...(s.got || {}) };
  ptTick(s, Date.now()); return s;
}
function ptSave(sync) {
  pt.rev = (pt.rev || 0) + 1; lsSet(ptKey(), pt);
  if (user && profile) profile.settings = { ...(profile.settings || {}), pet: { ...pt } };
  if (sync !== false && user && profile && typeof caps !== "undefined" && caps.v3 && typeof saveProfile === "function") { clearTimeout(ptSaveT); ptSaveT = setTimeout(() => saveProfile({}), 1500) }
}
function ptGain(xp) {
  const a = ptLevel(pt.xp).lv; pt.xp += xp; const b = ptLevel(pt.xp).lv;
  if (b > a) {
    const novas = ptOutfits().filter(o => PT_LV[o.id] > a && PT_LV[o.id] <= b);
    toast(`🎉 ${pt.name || "O Enzola"} subiu para o nível ${b}!${novas.length ? " Tem roupa nova na loja!" : ""}`);
    ptSay(`Nível ${b}! 🎉`, 2600); const h = $("#pt-hip"); if (h) { h.classList.remove("jump"); void h.offsetWidth; h.classList.add("jump") }
  }
}
function ptSay(txt, ms = 1800) { const b = $("#pt-say"); if (!b) return; b.textContent = txt; b.classList.add("on"); clearTimeout(ptSayT); ptSayT = setTimeout(() => { const x = $("#pt-say"); if (x) x.classList.remove("on"); ptThought() }, ms) }
function ptThought() {   // balãozinho do que ele precisa
  const b = $("#pt-say"); if (!b || b.classList.contains("on")) return;
  const w = pt.sleep ? "" : pt.fome < 30 ? "🍎" : pt.hig < 30 ? "🫧" : pt.fun < 30 ? "🎾" : pt.en < 25 ? "💤" : "";
  b.dataset.need = w; b.textContent = w; b.classList.toggle("need", !!w);
}
function ptMood() { const m = (pt.fome + pt.hig + pt.fun + pt.en) / 4; return m > 66 ? "happy" : m > 33 ? "ok" : "sad" }
function ptBars() {
  for (const [k] of PT_BAR) { const f = $("#pt-b-" + k); if (f) { f.style.width = Math.round(pt[k]) + "%"; f.parentElement.classList.toggle("low", pt[k] < 30) } }
  const L = ptLevel(pt.xp), x = $("#pt-xp"); if (x) x.style.width = Math.round(L.cur / L.need * 100) + "%";
  const lv = $("#pt-lv"); if (lv) lv.textContent = "Nível " + L.lv;
  const h = $("#pt-hip"); if (h) { h.classList.remove("happy", "ok", "sad"); h.classList.add(ptMood()); h.classList.toggle("sleep", !!pt.sleep) }
  const d = $("#pt-dark"); if (d) d.classList.toggle("on", !!pt.sleep);
  ptThought();
  const sd = $("#pt-shop-dot"); if (sd) sd.hidden = !ptOutfits().some(o => PT_LV[o.id] <= ptLevel(pt.xp).lv && !pt.got[o.id]);
}

/* ---------- telas ---------- */
function ptHTML() {
  if (!user) return `<div class="pet"><p class="muted" style="padding:20px;text-align:center">Entre na sua conta para adotar o seu bichinho. 🦛</p></div>`;
  const dot = ptOutfits().some(o => PT_LV[o.id] <= ptLevel(pt.xp).lv && !pt.got[o.id]);
  return `<div class="pet" id="pt-wrap">
    <div class="pt-top"><div class="pt-name"><b>${esc(pt.name || "Meu bichinho")}</b><button class="iconbtn" data-pt="rename" aria-label="Mudar o nome" title="Mudar o nome">✏️</button><span id="pt-lv" class="pt-lv"></span></div>
      <div class="pt-xpb" title="Experiência"><i id="pt-xp"></i></div>
      <div class="pt-bars">${PT_BAR.map(([k, e, n]) => `<div class="pt-bar" title="${n}"><span>${e}</span><div><i id="pt-b-${k}"></i></div></div>`).join("")}</div></div>
    <div class="pt-stage pt-${ptRoom}" id="pt-stage">${ptScene()}</div>
    <div class="pt-tray" id="pt-tray">${ptTray()}</div>
    <nav class="pt-rooms" aria-label="Cômodos">${PT_ROOMS.map(([id, e, n]) => `<button class="${ptRoom === id ? "on" : ""}" data-pt="room:${id}" aria-label="${n}"><span>${e}</span><small>${n}</small>${id === "shop" ? `<em class="pt-dot" id="pt-shop-dot" ${dot ? "" : "hidden"}></em>` : ""}</button>`).join("")}</nav></div>`;
}
function ptScene() {
  const deco = { kitchen: `<div class="pt-d fridge">🧊</div><div class="pt-d stove">🍳</div><div class="pt-counter"></div>`, bath: `<div class="pt-d shower">🚿</div><div class="pt-tub"></div><div class="pt-d duck">🦆</div>`,
    living: `<div class="pt-win"></div><div class="pt-couch"></div><div class="pt-d plant">🪴</div><div class="pt-d tv">📺</div>`, bed: `<div class="pt-win night"><i>🌙</i></div><div class="pt-bedf"></div><div class="pt-d lamp">🛋️</div>`, shop: `<div class="pt-rack"><i>👗</i><i>🎩</i><i>🧥</i><i>👒</i></div><div class="pt-d sign">👕 Loja</div>` }[ptRoom];
  return `${deco}<div class="pt-hipw"><div class="pt-say" id="pt-say"></div><div class="pt-hip ${ptMood()}${pt.sleep ? " sleep" : ""}" id="pt-hip"><img src="${ptImg(pt.wear)}" alt="${esc(pt.name || "Enzola")}" draggable="false"><div class="pt-foam" id="pt-foam"></div><span class="pt-zzz">💤</span></div></div>
    <div class="pt-dark${pt.sleep ? " on" : ""}" id="pt-dark"></div><div class="pt-fx" id="pt-fx"></div>`;
}
function ptTray() {
  if (ptRoom === "kitchen") return `<p class="pt-hint">Arraste a comida até o Enzola (ou toque nela).</p><div class="pt-foods">${PT_FOODS.map(f => `<button class="pt-food" data-food="${f.id}" aria-label="${f.n}"><span>${f.e}</span><small>${f.n}</small></button>`).join("")}</div>`;
  if (ptRoom === "bath") return `<p class="pt-hint">${ptTool === "soap" ? "Esfregue o sabonete no Enzola para fazer espuma." : "Passe o chuveiro para enxaguar a espuma."}</p>
    <div class="pt-tools"><button class="${ptTool === "soap" ? "on" : ""}" data-pt="tool:soap">🧼 Sabonete</button><button class="${ptTool === "shower" ? "on" : ""}" data-pt="tool:shower">🚿 Chuveiro</button></div>`;
  if (ptRoom === "living") return `<p class="pt-hint">${ptMic ? "🎤 Estou ouvindo! Fale algo e o Enzola repete com voz de bichinho." : "Toque nele para fazer cócegas, brinque de bola ou fale no microfone."}</p>
    <div class="pt-tools"><button class="${ptMic ? "on" : ""}" data-pt="mic">${ptMic ? "⏹ Parar de ouvir" : "🎤 Falar com ele"}</button><button data-pt="ball">🎾 Brincar de bola</button><button data-pt="games">🎮 Minigames</button></div>
    ${ptMic ? `<div class="pt-meter"><i id="pt-meter"></i></div>` : ""}`;
  if (ptRoom === "bed") return `<div class="pt-tools"><button class="${pt.sleep ? "on" : ""}" data-pt="sleep">${pt.sleep ? "☀️ Acordar" : "🌙 Apagar a luz e dormir"}</button></div>
    <p class="pt-hint">${pt.sleep ? "Shhh… o Enzola está recuperando a energia. 😴" : "Trocar de roupa:"}</p>
    <div class="pt-wardrobe">${ptWardrobe().map(id => `<button class="pt-cloth${pt.wear === id ? " on" : ""}" data-pt="wear:${id}" aria-label="${esc(ptName(id))}"><img src="${ptImg(id)}" alt="" loading="lazy"><small>${esc(ptName(id))}</small></button>`).join("")}</div>`;
  const lv = ptLevel(pt.xp).lv, nxt = ptOutfits().find(o => PT_LV[o.id] > lv);
  return `<p class="pt-hint">Cuide dele para subir de nível e ganhar roupas novas.${nxt ? ` Próxima: <b>${esc(nxt.name)}</b> no nível ${PT_LV[nxt.id]}.` : " Você já desbloqueou todas! 👑"}</p>
    <div class="pt-wardrobe shop">${ptOutfits().map(o => { const ok = PT_LV[o.id] <= lv, got = !!pt.got[o.id]; return `<div class="pt-cloth${ok ? "" : " lock"}"><img src="${o.img}" alt="" loading="lazy"><small>${esc(o.name)}</small>${!ok ? `<b>🔒 Nível ${PT_LV[o.id]}</b>` : got ? `<button class="btn sm ${pt.wear === o.id ? "" : "ghost"}" data-pt="wear:${o.id}">${pt.wear === o.id ? "Vestindo" : "Vestir"}</button>` : `<button class="btn sm" data-pt="get:${o.id}">🎁 Pegar</button>`}</div>` }).join("")}</div>`;
}
const ptName = id => id === "classico" ? "Clássico" : ((typeof LG_SKINS !== "undefined" ? LG_SKINS : []).find(s => s.id === id) || { name: id }).name;
function ptRender() {
  const r = $("#pt-root"); if (!r) return; r.innerHTML = ptHTML(); if (user) { ptBars(); ptFoamSync() }
  if (user && !pt.name) ptAskName(true);
}
function ptMount() {
  if (!user) { ptRender(); return }
  pt = ptLoad(); if (!pt.got) pt.got = {}; ptRender();
  clearInterval(ptTimer); ptTimer = setInterval(() => {
    if (!$("#pt-root")) { clearInterval(ptTimer); ptTimer = 0; ptListenStop(); return }
    ptTick(pt, Date.now()); if (pt.sleep && pt.en >= 100) { /* já descansou: continua dormindo até a pessoa acordar */ } ptBars(); ptSave(false);
  }, 5000);
}
function ptAskName(first) {
  const st = $("#pt-wrap"); if (!st || $("#pt-nm")) return;
  const o = document.createElement("div"); o.className = "pt-nm"; o.id = "pt-nm";
  o.innerHTML = `<div class="pt-nmc"><h3>${first ? "Dê um nome ao seu bichinho 🦛" : "Novo nome"}</h3><p class="muted">Você vai cuidar dele: dar comida, banho, brincar e colocar para dormir.</p><input class="inp" id="pt-nm-i" maxlength="14" placeholder="Ex.: Enzolinha" value="${esc(pt.name || "")}" autocomplete="off"><div class="cg-menu-a"><button class="btn" data-pt="name-ok">${first ? "Adotar" : "Salvar"}</button>${first ? "" : `<button class="btn ghost" data-pt="name-x">Cancelar</button>`}</div></div>`;
  st.appendChild(o); setTimeout(() => { const i = $("#pt-nm-i"); if (i) i.focus() }, 60);
}
/* ---------- ações ---------- */
function ptFx(txt, cls = "") { const f = $("#pt-fx"); if (!f) return; const s = document.createElement("span"); s.className = "pt-pop " + cls; s.textContent = txt; s.style.left = (38 + Math.random() * 24) + "%"; f.appendChild(s); setTimeout(() => s.remove(), 1300) }
function ptAnim(cls, ms) { const h = $("#pt-hip"); if (!h) return; h.classList.remove(cls); void h.offsetWidth; h.classList.add(cls); setTimeout(() => { const x = $("#pt-hip"); if (x) x.classList.remove(cls) }, ms) }
function ptAwake() { if (pt.sleep) { ptSay("Zzz… 😴", 1400); toast("O Enzola está dormindo. Acorde-o no quarto."); return false } return true }
function ptEat(f) {
  if (!ptAwake()) return;
  if (pt.fome >= 96) { ptSay("Tô cheio! 😅", 1600); ptAnim("shake", 500); return }
  const hungry = pt.fome < 90;
  pt.fome = ptClamp(pt.fome + f.f); pt.fun = ptClamp(pt.fun + f.fun); pt.hig = ptClamp(pt.hig + f.hy);
  ptFx(f.e, "eat"); ptAnim("chew", 1000); ptSay(["Nham nham! 😋", "Delícia!", "Gostei!"][Math.floor(Math.random() * 3)], 1500);
  if (hungry) ptGain(3); ptSave(); ptBars();
}
function ptHipRect() { const i = document.querySelector("#pt-hip img"); return i ? i.getBoundingClientRect() : null }
function ptOver(x, y, pad = 0) { const r = ptHipRect(); return !!r && x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad }
/* arrastar comida até o Enzola (um toque rápido também vale) */
function ptFoodDrag(e, btn) {
  if (e.button > 0) return; const f = PT_FOODS.find(x => x.id === btn.dataset.food); if (!f) return;
  const sx = e.clientX, sy = e.clientY; let g = null, moved = false;
  const mv = ev => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { moved = true; g = document.createElement("div"); g.className = "pt-ghost"; g.textContent = f.e; document.body.appendChild(g) }
    if (g) { g.style.left = ev.clientX + "px"; g.style.top = ev.clientY + "px"; const o = ptOver(ev.clientX, ev.clientY, 20), h = $("#pt-hip"); if (h) h.classList.toggle("open", o) }
  };
  const up = ev => {
    document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
    if (g) g.remove(); const h = $("#pt-hip"); if (h) h.classList.remove("open");
    if (!moved || (ev.type === "pointerup" && ptOver(ev.clientX, ev.clientY, 20))) ptEat(f);
  };
  document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
}
/* banho: sabonete faz espuma, chuveiro enxágua */
function ptFoamSync() {
  const fm = $("#pt-foam"); if (!fm) return; const n = Math.round((pt.foam || 0) / 100 * 36);
  while (fm.children.length < n) { const b = document.createElement("i"); b.style.left = (8 + Math.random() * 78) + "%"; b.style.top = (14 + Math.random() * 76) + "%"; const s = 10 + Math.random() * 22; b.style.width = b.style.height = s + "px"; fm.appendChild(b) }
  while (fm.children.length > n) fm.lastChild.remove();
}
function ptBathMove(e, st) {
  if (ptRoom !== "bath" || !st.on) return;
  const d = Math.hypot(e.clientX - st.x, e.clientY - st.y); st.x = e.clientX; st.y = e.clientY;
  const tl = $("#pt-tool"); if (tl) { const r = $("#pt-stage").getBoundingClientRect(); tl.style.left = (e.clientX - r.left) + "px"; tl.style.top = (e.clientY - r.top) + "px" }
  if (!ptOver(e.clientX, e.clientY, 10) || !ptAwake()) return;
  if (ptTool === "soap") {
    if (pt.hig >= 92 && !pt.soaped) { if (!st.warned) { st.warned = 1; ptSay("Já tô limpinho! ✨", 1600) } return }
    pt.foam = Math.min(100, (pt.foam || 0) + d / 5); pt.soaped = pt.soaped || pt.foam > 25; ptFoamSync(); if (Math.random() < .08) ptFx("🫧", "up");
  } else {
    if ((pt.foam || 0) > 0) { pt.foam = Math.max(0, pt.foam - d / 4); ptFoamSync(); if (Math.random() < .3) ptFx("💧", "up"); ptAnim("shake", 300) }
    if (pt.soaped && pt.foam <= 0) { pt.soaped = false; pt.hig = ptClamp(pt.hig + 60); ptGain(6); ptFx("✨", "up"); ptSay("Cheirosinho! ✨", 2000); ptSave(); ptBars() }
  }
}
/* sala: bola, cócegas, microfone */
function ptBall() {
  if (!ptAwake() || pt.busyBall) return;
  if (pt.en < 12) { ptSay("Tô cansado… 💤", 1600); return }
  pt.busyBall = true; setTimeout(() => { pt.busyBall = false }, 1500);
  ptFx("🎾", "ball"); ptAnim("jump", 900); ptSay("Eba! 🎉", 1400);
  pt.fun = ptClamp(pt.fun + 12); pt.en = ptClamp(pt.en - 6); pt.fome = ptClamp(pt.fome - 2); if (pt.fun < 92) ptGain(2); ptSave(); ptBars();
}
function ptTickle() {
  if (!ptAwake()) return; ptAnim("giggle", 600); ptFx("😆", "up"); ptSay(["Hihi!", "Cócegas! 😂", "Ahahah!"][Math.floor(Math.random() * 3)], 1000);
  if (pt.fun < 98) { pt.fun = ptClamp(pt.fun + 1.5); ptBars(); ptSave() }
}
async function ptListenStart() {
  if (ptMic || !ptAwake()) return;
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { toast("Seu navegador não deixa usar o microfone aqui."); return }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }) } catch (e) { toast("Não consegui usar o microfone. Libere a permissão no navegador."); return }
  if (!$("#pt-root") || ptRoom !== "living") { stream.getTracks().forEach(t => t.stop()); return }
  const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); try { await ac.resume() } catch (e) { }
  const src = ac.createMediaStreamSource(stream), proc = ac.createScriptProcessor(2048, 1, 1), mute = ac.createGain(); mute.gain.value = 0;
  src.connect(proc); proc.connect(mute); mute.connect(ac.destination);
  const m = ptMic = { stream, ac, src, proc, mute, pre: [], rec: null, quiet: 0, busy: false, lvl: 0, floor: .01, len: 0 };
  proc.onaudioprocess = e => {
    const d = new Float32Array(e.inputBuffer.getChannelData(0)); let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; const rms = Math.sqrt(s / d.length); m.lvl = rms;
    if (m.busy) return;
    const thr = Math.max(.03, m.floor * 3.2);
    if (!m.rec) { m.floor = m.floor * .97 + rms * .03; m.pre.push(d); if (m.pre.length > 4) m.pre.shift(); if (rms > thr) { m.rec = { ch: [...m.pre], loud: 1 }; m.len = m.pre.length * 2048; m.quiet = 0; m.pre = []; const h = $("#pt-hip"); if (h) h.classList.add("listen") } }
    else { m.rec.ch.push(d); m.len += d.length; if (rms > thr) { m.quiet = 0; m.rec.loud++ } else m.quiet += d.length / ac.sampleRate; if (m.quiet > .75 || m.len > 6 * ac.sampleRate) ptVoiceDone() }
  };
  ptRoomTray(); const meter = setInterval(() => { const mm = $("#pt-meter"); if (!ptMic || !mm) { clearInterval(meter); return } mm.style.width = Math.min(100, ptMic.lvl * 500) + "%" }, 80);
}
function ptVoiceDone() {
  const m = ptMic; if (!m || !m.rec) return; const r = m.rec; m.rec = null; m.busy = true; const h = $("#pt-hip"); if (h) h.classList.remove("listen");
  if (r.loud < 3) { m.busy = false; return }
  const n = r.ch.reduce((a, c) => a + c.length, 0), buf = m.ac.createBuffer(1, n, m.ac.sampleRate), ch = buf.getChannelData(0); let o = 0; for (const c of r.ch) { ch.set(c, o); o += c.length }
  const s = m.ac.createBufferSource(); s.buffer = buf; s.playbackRate.value = 1.75;   // voz mais aguda, de bichinho
  const g = m.ac.createGain(); g.gain.value = 1.5; s.connect(g); g.connect(m.ac.destination);
  ptAnim("talk", Math.ceil(n / m.ac.sampleRate / 1.75 * 1000) + 200);
  s.onended = () => { try { s.disconnect(); g.disconnect() } catch (e) { } setTimeout(() => { if (ptMic === m) { m.busy = false; m.pre = []; m.quiet = 0 } }, 350) };
  s.start();
  const now = Date.now(); if (!pt.lastTalk || now - pt.lastTalk > 15000) { pt.lastTalk = now; pt.fun = ptClamp(pt.fun + 4); if (pt.fun < 95) ptGain(2); ptSave(); ptBars() }
}
function ptListenStop() {
  const m = ptMic; if (!m) return; ptMic = null;
  try { m.proc.onaudioprocess = null; m.src.disconnect(); m.proc.disconnect(); m.mute.disconnect() } catch (e) { }
  try { m.stream.getTracks().forEach(t => t.stop()) } catch (e) { } try { m.ac.close() } catch (e) { }
  const h = $("#pt-hip"); if (h) h.classList.remove("listen");
}
function ptRoomTray() { const t = $("#pt-tray"); if (t) t.innerHTML = ptTray() }
function ptSleep() {
  if (pt.sleep) { pt.sleep = false; ptTick(pt, Date.now()); if (pt.en > 40) ptGain(4); ptSay("Bom dia! ☀️", 1800); ptSave(); ptBars(); ptRoomTray(); return }
  if (pt.en >= 96) { ptSay("Não tô com sono! 😄", 1600); return }
  ptListenStop(); pt.sleep = true; ptTick(pt, Date.now()); ptSave(); ptBars(); ptRoomTray();
}
function ptGoRoom(r) {
  if (r === ptRoom) return; if (ptMic) ptListenStop(); ptRoom = r;
  const st = $("#pt-stage"); if (st) { st.className = "pt-stage pt-" + r; st.innerHTML = ptScene() }
  ptRoomTray(); document.querySelectorAll(".pt-rooms button").forEach(b => b.classList.toggle("on", b.dataset.pt === "room:" + r)); ptBars(); ptFoamSync();
}
/* ---------- eventos ---------- */
document.addEventListener("click", e => {
  const root = $("#pt-root"); if (!root || !pt) return; const b = e.target.closest("[data-pt]"); if (!b || !root.contains(b)) { const h = e.target.closest("#pt-hip"); if (h && ptRoom === "living") ptTickle(); return }
  const [a, v] = b.dataset.pt.split(":");
  if (a === "room") ptGoRoom(v);
  else if (a === "rename") ptAskName(false);
  else if (a === "name-x") { const n = $("#pt-nm"); if (n) n.remove() }
  else if (a === "name-ok") { const i = $("#pt-nm-i"), t = i ? i.value.replace(/\s+/g, " ").trim().slice(0, 14) : ""; if (!t) { toast("Escolha um nome para ele."); return } const first = !pt.name; pt.name = t; ptSave(); const n = $("#pt-nm"); if (n) n.remove(); ptRender(); ptSay(first ? `Oi! Eu sou ${t}! 🦛` : `Gostei de ${t}!`, 2400) }
  else if (a === "tool") { ptTool = v; ptRoomTray(); const tl = $("#pt-tool"); if (tl) tl.textContent = v === "soap" ? "🧼" : "🚿" }
  else if (a === "mic") { ptMic ? (ptListenStop(), ptRoomTray()) : ptListenStart() }
  else if (a === "ball") ptBall();
  else if (a === "games") { ptListenStop(); mgTab = "arcade"; if (typeof arSel !== "undefined") arSel = null; renderLingo() }
  else if (a === "sleep") ptSleep();
  else if (a === "wear") { if (pt.wear === v) return; pt.wear = v; ptSave(); const i = document.querySelector("#pt-hip img"); if (i) i.src = ptImg(v); ptAnim("jump", 900); ptSay("Que estilo! 😎", 1500); ptRoomTray() }
  else if (a === "get") {
    const o = ptOutfits().find(x => x.id === v); if (!o || PT_LV[v] > ptLevel(pt.xp).lv || pt.got[v]) return;
    pt.got[v] = 1; pt.wear = v; ptSave(); toast(`👕 Roupa nova: ${o.name}!`); const i = document.querySelector("#pt-hip img"); if (i) i.src = ptImg(v); ptAnim("jump", 900); ptSay("Uau, roupa nova! 🎁", 2000); ptRoomTray(); ptBars();
  }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "pt-nm-i") { const b = document.querySelector('[data-pt="name-ok"]'); if (b) b.click() } });
document.addEventListener("pointerdown", e => {
  if (!pt || !$("#pt-root")) return;
  const food = e.target.closest(".pt-food"); if (food) { e.preventDefault(); ptFoodDrag(e, food); return }
  const st = $("#pt-stage"); if (ptRoom === "bath" && st && st.contains(e.target) && !e.target.closest("button")) {
    e.preventDefault(); const s = { on: true, x: e.clientX, y: e.clientY }; let tl = $("#pt-tool"); if (!tl) { tl = document.createElement("div"); tl.id = "pt-tool"; tl.className = "pt-tool"; st.appendChild(tl) } tl.textContent = ptTool === "soap" ? "🧼" : "🚿";
    const r = st.getBoundingClientRect(); tl.style.left = (e.clientX - r.left) + "px"; tl.style.top = (e.clientY - r.top) + "px"; ptBathMove(e, s);
    const mv = ev => ptBathMove(ev, s), up = () => { s.on = false; document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); const t2 = $("#pt-tool"); if (t2) t2.remove(); ptSave() };
    document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  }
});
