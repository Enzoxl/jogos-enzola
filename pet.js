/* Jogos Enzola — Meu Bichinho Enzola (aba "Bichinho" dos Minigames), bichinho virtual no estilo Pou / Talking Tom.
   Cômodos: Cozinha (comer), Banheiro (sabonete e chuveiro), Sala (brincar, repetir a voz, carinho na cachorra DiegaP, atalho dos minigames),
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
    <div class="pt-top"><div class="pt-name"><button class="btn ghost sm pt-exit" data-pt="exit" aria-label="Voltar aos minigames">← Minigames</button><b>${esc(pt.name || "Meu bichinho")}</b><button class="iconbtn" data-pt="rename" aria-label="Mudar o nome" title="Mudar o nome">✏️</button><span id="pt-lv" class="pt-lv"></span></div>
      <div class="pt-xpb" title="Experiência"><i id="pt-xp"></i></div>
      <div class="pt-bars">${PT_BAR.map(([k, e, n]) => `<div class="pt-bar" title="${n}"><span>${e}</span><div><i id="pt-b-${k}"></i></div></div>`).join("")}</div></div>
    <div class="pt-stage pt-${ptRoom}" id="pt-stage">${ptScene()}</div>
    <div class="pt-tray" id="pt-tray">${ptTray()}</div>
    <nav class="pt-rooms" aria-label="Cômodos">${PT_ROOMS.map(([id, e, n]) => `<button class="${ptRoom === id ? "on" : ""}" data-pt="room:${id}" aria-label="${n}"><span>${e}</span><small>${n}</small>${id === "shop" ? `<em class="pt-dot" id="pt-shop-dot" ${dot ? "" : "hidden"}></em>` : ""}</button>`).join("")}</nav></div>`;
}

/* ---------- arte dos cômodos (SVG desenhado à mão; o chão começa em y=190 e o Enzola fica no centro) ---------- */

/* chão em perspectiva (linhas que fogem para o fundo) */
function ptFloor(c1, c2, mode) {
  const y0 = 100, yT = 192, yB = 300, N = 7, out = [];
  const ys = Array.from({ length: N + 1 }, (_, r) => yT + (yB - yT) * Math.pow(r / N, 1.35));
  const sc = y => (y - y0) / (yT - y0), X = (i, y) => 200 + (i - 8) * 40 * sc(y);
  out.push(`<rect y="${yT}" width="400" height="${yB - yT}" fill="${c1}"/>`);
  for (let r = 0; r < N; r++) for (let i = 0; i < 16; i++) {
    if (mode === "wood") { if ((i + (r % 2 ? 0 : 0)) % 2) continue }
    else if ((i + r) % 2) continue;
    const a = ys[r], b = ys[r + 1];
    out.push(`<path d="M${X(i, a).toFixed(1)} ${a.toFixed(1)}L${X(i + 1, a).toFixed(1)} ${a.toFixed(1)}L${X(i + 1, b).toFixed(1)} ${b.toFixed(1)}L${X(i, b).toFixed(1)} ${b.toFixed(1)}Z" fill="${c2}"/>`);
  }
  if (mode === "wood") for (let i = 0; i <= 16; i++) out.push(`<path d="M${X(i, yT).toFixed(1)} ${yT}L${X(i, yB).toFixed(1)} ${yB}" stroke="#000" stroke-opacity=".14" stroke-width="1.5"/>`);
  out.push(`<rect y="${yT}" width="400" height="${yB - yT}" fill="url(#pf-shade)"/>`);
  return out.join("");
}
const PT_SVG = {
kitchen: `<defs><linearGradient id="kw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset="1" stop-color="#ffe19a"/></linearGradient>
 <pattern id="kd" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2" fill="#ffd27a" opacity=".6"/><circle cx="16" cy="16" r="2" fill="#ffd27a" opacity=".6"/></pattern>
 <pattern id="kf" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f6efe0"/><rect width="20" height="20" fill="#e3d6b8"/><rect x="20" y="20" width="20" height="20" fill="#e3d6b8"/></pattern></defs>
 <rect width="400" height="300" fill="url(#kw)"/><rect width="400" height="190" fill="url(#kd)"/>
 <rect y="186" width="400" height="8" fill="#c99a5b"/>${ptFloor("#f6efe0","#dccdaa")}
 <g><rect x="150" y="38" width="100" height="84" rx="8" fill="#9ad8ff" stroke="#fff" stroke-width="8"/><path d="M150 100 Q175 82 200 96 T250 90 V122 H150Z" fill="#7dc46a"/><circle cx="226" cy="62" r="12" fill="#ffe066"/><path d="M200 38V122M150 80H250" stroke="#fff" stroke-width="5"/>
 <path d="M138 30 Q154 70 140 128 H126 V30Z" fill="#ff7b6b"/><path d="M262 30 Q246 70 260 128 H274 V30Z" fill="#ff7b6b"/><rect x="120" y="26" width="160" height="7" rx="3" fill="#8a5a2a"/></g>
 <g><rect x="290" y="30" width="96" height="62" rx="6" fill="#c98b4a" stroke="#8a5a2a" stroke-width="3"/><path d="M338 30V92" stroke="#8a5a2a" stroke-width="3"/><circle cx="330" cy="62" r="3" fill="#ffe3a6"/><circle cx="346" cy="62" r="3" fill="#ffe3a6"/></g>
 <g><rect x="12" y="50" width="92" height="138" rx="12" fill="#f4f7fb" stroke="#c4cfdc" stroke-width="3"/><path d="M12 98H104" stroke="#c4cfdc" stroke-width="3"/><rect x="88" y="62" width="5" height="26" rx="2.5" fill="#9aa8ba"/><rect x="88" y="108" width="5" height="40" rx="2.5" fill="#9aa8ba"/>
 <rect x="26" y="66" width="14" height="14" rx="3" fill="#ff6b6b"/><rect x="44" y="70" width="12" height="12" rx="3" fill="#4dabf7"/></g>
 <g><rect x="296" y="132" width="104" height="58" fill="#b98a52"/><rect x="290" y="124" width="110" height="12" rx="4" fill="#e6c48e"/><rect x="304" y="142" width="40" height="40" rx="4" fill="#a2763f" stroke="#8a5a2a"/><rect x="352" y="142" width="40" height="40" rx="4" fill="#a2763f" stroke="#8a5a2a"/>
 <rect x="312" y="100" width="62" height="26" rx="6" fill="#adb5bd"/><ellipse cx="343" cy="100" rx="31" ry="6" fill="#868e96"/><path d="M326 90Q330 80 326 72M344 90Q348 80 344 72M360 90Q364 80 360 72" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>
 <ellipse cx="200" cy="262" rx="128" ry="14" fill="#e66b6b" opacity=".75"/>`,
bath: `<defs><pattern id="bt" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#bfe7f2"/><rect x="1" y="1" width="34" height="34" rx="3" fill="#d6f2fa"/></pattern>
 <pattern id="bf" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#eef7fb"/><rect width="18" height="18" fill="#bcdcea"/><rect x="18" y="18" width="18" height="18" fill="#bcdcea"/></pattern>
 <linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9fbff"/><stop offset="1" stop-color="#bfe3f0"/></linearGradient></defs>
 <rect width="400" height="190" fill="url(#bt)"/><rect y="184" width="400" height="8" fill="#8fc2d6"/>${ptFloor("#eef7fb","#b3d6e6")}
 <g><rect x="28" y="44" width="74" height="92" rx="10" fill="#fff" stroke="#9ecbdc" stroke-width="5"/><rect x="36" y="52" width="58" height="76" rx="6" fill="url(#bw)"/><path d="M44 66L70 50M44 90L88 56" stroke="#fff" stroke-width="5" opacity=".7"/></g>
 <g><rect x="22" y="148" width="86" height="8" rx="4" fill="#8a5a2a"/><path d="M30 156V196M100 156V196" stroke="#8a5a2a" stroke-width="0"/><rect x="34" y="156" width="60" height="30" rx="4" fill="#ff9aa8"/><path d="M34 168H94M34 178H94" stroke="#ff7b8e" stroke-width="3"/></g>
 <g><rect x="238" y="40" width="130" height="14" rx="7" fill="#aab7c4"/><rect x="296" y="12" width="12" height="30" fill="#aab7c4"/><path d="M262 54 L282 90 H350 L370 54Z" fill="#9fd3ff" opacity=".5"/><ellipse cx="316" cy="92" rx="34" ry="8" fill="#9fd3ff" opacity=".35"/></g>
 <g><path d="M232 150 Q232 196 262 196 H376 Q392 196 392 150Z" fill="#fff" stroke="#b9d3df" stroke-width="4"/><rect x="226" y="142" width="172" height="12" rx="6" fill="#fff" stroke="#b9d3df" stroke-width="3"/><circle cx="262" cy="136" r="9" fill="#fff" stroke="#b9d3df" stroke-width="3"/><circle cx="286" cy="130" r="12" fill="#fff" stroke="#b9d3df" stroke-width="3"/><circle cx="312" cy="138" r="8" fill="#fff" stroke="#b9d3df" stroke-width="3"/><circle cx="340" cy="132" r="10" fill="#fff" stroke="#b9d3df" stroke-width="3"/></g>
 <ellipse cx="200" cy="266" rx="110" ry="12" fill="#ff8fb1" opacity=".7"/>`,
living: `<defs><pattern id="lw" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#d9c8f5"/><rect width="15" height="30" fill="#cfbcf0"/></pattern>
 <pattern id="lf" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#c58f58"/><path d="M0 0H60M0 15H60M30 0V15M0 15V30" stroke="#a8703e" stroke-width="2"/></pattern></defs>
 <rect width="400" height="190" fill="url(#lw)"/><rect y="184" width="400" height="8" fill="#8d5f33"/>${ptFloor("#c99158","#b57c46","wood")}
 <g><rect x="40" y="36" width="104" height="92" rx="6" fill="#8fd3ff" stroke="#fff" stroke-width="8"/><path d="M40 108 Q70 84 96 100 T144 92 V128 H40Z" fill="#78c26a"/><ellipse cx="76" cy="62" rx="20" ry="9" fill="#fff"/><ellipse cx="116" cy="74" rx="16" ry="7" fill="#fff"/><path d="M92 36V128M40 82H144" stroke="#fff" stroke-width="5"/>
 <path d="M28 28 Q48 76 32 134 H20 V28Z" fill="#f06595"/><path d="M156 28 Q136 76 152 134 H164 V28Z" fill="#f06595"/></g>
 <g><rect x="238" y="44" width="40" height="50" rx="3" fill="#fff" stroke="#8a5a2a" stroke-width="4"/><rect x="246" y="52" width="24" height="34" fill="#ffd8a8"/><circle cx="258" cy="66" r="6" fill="#868e96"/><rect x="290" y="56" width="34" height="30" rx="3" fill="#fff" stroke="#8a5a2a" stroke-width="4"/><path d="M296 80L306 66 314 76 318 70 320 80Z" fill="#74c69d"/></g>
 <g><rect x="326" y="92" width="64" height="98" fill="#a8703e"/><path d="M326 124H390M326 158H390" stroke="#7a4e22" stroke-width="3"/><rect x="332" y="100" width="8" height="24" fill="#ff6b6b"/><rect x="342" y="104" width="8" height="20" fill="#4dabf7"/><rect x="352" y="98" width="8" height="26" fill="#ffd43b"/><rect x="362" y="104" width="8" height="20" fill="#51cf66"/><rect x="334" y="134" width="22" height="24" rx="3" fill="#845ef7"/><rect x="362" y="140" width="20" height="18" rx="3" fill="#ff922b"/></g>
 <g><rect x="150" y="128" width="130" height="62" rx="16" fill="#e0568f"/><rect x="140" y="146" width="34" height="46" rx="12" fill="#c93c78"/><rect x="256" y="146" width="34" height="46" rx="12" fill="#c93c78"/><rect x="170" y="140" width="40" height="30" rx="8" fill="#ffc2dc"/><rect x="220" y="140" width="40" height="30" rx="8" fill="#ffe066"/></g>
 <g><rect x="14" y="140" width="36" height="46" rx="4" fill="#d9480f"/><path d="M32 140C16 118 12 98 22 84 30 96 30 108 32 124 34 106 44 92 56 90 54 110 46 126 32 140Z" fill="#40c057"/></g>
 <ellipse cx="200" cy="262" rx="130" ry="15" fill="#ff8787" opacity=".6"/><ellipse cx="200" cy="262" rx="100" ry="10" fill="#ffd8a8" opacity=".6"/>`,
bed: `<defs><pattern id="bw2" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#3a4a86"/><path d="M10 10l2 5 5 .5-4 3.5 1.2 5L10 21l-4.200 3 1.200-5-4-3.500 5-.5z" fill="#ffe27a" opacity=".55"/><circle cx="30" cy="28" r="1.6" fill="#fff" opacity=".7"/></pattern>
 <pattern id="bf2" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#8d6a46"/><path d="M0 0H60M0 15H60M30 0V15M0 15V30" stroke="#6e4f30" stroke-width="2"/></pattern></defs>
 <rect width="400" height="190" fill="url(#bw2)"/><rect y="184" width="400" height="8" fill="#5a3f26"/>${ptFloor("#8f6c47","#7d5b39","wood")}
 <g><rect x="140" y="34" width="86" height="88" rx="44" fill="#141c48" stroke="#a9b6ee" stroke-width="7"/><circle cx="192" cy="64" r="16" fill="#fff3b0"/><circle cx="198" cy="60" r="14" fill="#141c48"/><circle cx="162" cy="94" r="2" fill="#fff"/><circle cx="208" cy="100" r="2" fill="#fff"/><circle cx="178" cy="52" r="2" fill="#fff"/><path d="M183 34V122" stroke="#a9b6ee" stroke-width="4"/></g>
 <g><rect x="244" y="42" width="30" height="24" rx="3" fill="#fff"/><path d="M250 60L258 50 264 57 268 52 270 60Z" fill="#74c69d"/><rect x="284" y="54" width="26" height="30" rx="3" fill="#ffe3a6"/><circle cx="297" cy="69" r="7" fill="#ffa94d"/></g>
 <g><rect x="238" y="118" width="150" height="72" rx="8" fill="#7a5530"/><rect x="226" y="108" width="62" height="40" rx="14" fill="#fff"/><rect x="232" y="130" width="160" height="58" rx="6" fill="#4dabf7"/><path d="M232 146H392M232 162H392" stroke="#74c0fc" stroke-width="5"/><rect x="226" y="108" width="62" height="40" rx="14" fill="#f1f3f5"/><rect x="226" y="186" width="10" height="12" fill="#5a3f26"/><rect x="382" y="186" width="10" height="12" fill="#5a3f26"/></g>
 <g><rect x="22" y="132" width="64" height="58" rx="6" fill="#7a5530"/><path d="M22 160H86" stroke="#5a3f26" stroke-width="3"/><circle cx="54" cy="146" r="3" fill="#ffe3a6"/><circle cx="54" cy="174" r="3" fill="#ffe3a6"/><circle cx="54" cy="76" r="40" fill="#ffe066" opacity=".16"/><rect x="52" y="86" width="4" height="46" fill="#7a5530"/><ellipse cx="54" cy="132" rx="14" ry="4" fill="#5a3f26"/><path d="M42 86L37 60H71L66 86Z" fill="#ffd43b"/><path d="M37 60H71" stroke="#fff3b0" stroke-width="3"/></g>
 <ellipse cx="190" cy="262" rx="110" ry="13" fill="#5c7cfa" opacity=".6"/>`,
shop: `<defs><pattern id="sw" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#ffd9e8"/><circle cx="12" cy="12" r="2.5" fill="#ffb3d1"/></pattern>
 <pattern id="sf" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#fff"/><rect width="20" height="20" fill="#f1b9cf"/><rect x="20" y="20" width="20" height="20" fill="#f1b9cf"/></pattern>
 <pattern id="sa" width="40" height="28" patternUnits="userSpaceOnUse"><rect width="40" height="28" fill="#fff"/><rect width="20" height="28" fill="#ff6b9d"/></pattern></defs>
 <rect width="400" height="190" fill="url(#sw)"/><rect y="186" width="400" height="8" fill="#d68aa9"/>${ptFloor("#ffffff","#f1b9cf")}
 <rect width="400" height="30" fill="url(#sa)"/><path d="M0 30Q10 42 20 30T40 30T60 30T80 30T100 30T120 30T140 30T160 30T180 30T200 30T220 30T240 30T260 30T280 30T300 30T320 30T340 30T360 30T380 30T400 30V28H0Z" fill="#ff6b9d"/>
 <g><rect x="14" y="62" width="130" height="7" rx="3" fill="#8a5a2a"/><path d="M30 69L46 82H18Z M64 69L82 84H46Z" fill="none"/>
 <g transform="translate(32 69)"><path d="M0 0L12 10 24 0 36 6 36 44H-12V6Z" fill="#74c0fc"/></g><g transform="translate(74 69)"><path d="M0 0L12 10 24 0 36 6 36 44H-12V6Z" fill="#ffd43b"/></g><g transform="translate(112 69)"><path d="M0 0L10 8 20 0 30 6 30 40H-10V6Z" fill="#b197fc"/></g></g>
 <g><rect x="270" y="58" width="116" height="7" rx="3" fill="#8a5a2a"/><ellipse cx="298" cy="54" rx="22" ry="5" fill="#845ef7"/><rect x="288" y="36" width="20" height="18" rx="4" fill="#845ef7"/><rect x="288" y="48" width="20" height="4" fill="#ffd43b"/><path d="M332 56Q346 30 360 56Z" fill="#ff922b"/><rect x="332" y="54" width="28" height="4" rx="2" fill="#e8590c"/></g>
 <g><rect x="296" y="96" width="76" height="94" rx="6" fill="#fff" stroke="#e07aa8" stroke-width="5"/><rect x="304" y="104" width="60" height="78" fill="#d0ebff"/><path d="M312 168L336 112M330 176L356 118" stroke="#fff" stroke-width="5" opacity=".7"/></g>
 <g><rect x="18" y="122" width="100" height="6" rx="3" fill="#8a5a2a"/><rect x="26" y="128" width="4" height="62" fill="#8a5a2a"/><rect x="106" y="128" width="4" height="62" fill="#8a5a2a"/>
 <path d="M44 128L56 150 68 128" fill="none" stroke="#adb5bd" stroke-width="3"/><g transform="translate(56 140)"><path d="M-7 0L-4 -2 4 -2 7 0 15 46H-15Z" fill="#ff8787"/><path d="M-4 8H4" stroke="#fff" stroke-width="3"/></g><path d="M80 128L92 150 104 128" fill="none" stroke="#adb5bd" stroke-width="3"/><g transform="translate(92 140)"><path d="M-7 0L-4 -2 4 -2 7 0 15 46H-15Z" fill="#69db7c"/><path d="M-4 8H4" stroke="#fff" stroke-width="3"/></g></g>
 <ellipse cx="200" cy="262" rx="110" ry="13" fill="#ff6b9d" opacity=".45"/>`
};
const ptBg = r => `<svg class="pt-bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
 <linearGradient id="pf-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".35" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
 <linearGradient id="pw-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
 <radialGradient id="pvig" cx="50%" cy="55%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
 <radialGradient id="pshadow"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
 ${PT_SVG[r] || ""}<rect width="400" height="192" fill="url(#pw-shade)"/><rect y="184" width="400" height="10" fill="#000" opacity=".12"/><ellipse cx="200" cy="284" rx="86" ry="11" fill="url(#pshadow)"/><rect width="400" height="300" fill="url(#pvig)"/></svg>`;
function ptScene() {
  return `${ptBg(ptRoom)}<div class="pt-hipw"><div class="pt-say" id="pt-say"></div><div class="pt-hip ${ptMood()}${pt.sleep ? " sleep" : ""}" id="pt-hip"><img src="${ptImg(pt.wear)}" alt="${esc(pt.name || "Enzola")}" draggable="false"><div class="pt-foam" id="pt-foam"></div><span class="pt-zzz">💤</span></div></div>
    ${ptRoom === "living" ? ptDogHTML() : ""}<div class="pt-dark${pt.sleep ? " on" : ""}" id="pt-dark"></div><div class="pt-fx" id="pt-fx"></div>`;
}
/* cachorra de estimação que fica na sala: dá para fazer carinho e trocar o nome (padrão DiegaP) */
const ptDogName = () => (pt && pt.dog) || "DiegaP";
function ptDogHTML() {
  return `<div class="pt-dog" id="pt-dog"><div class="pt-dogn"><b id="pt-dogn">${esc(ptDogName())}</b><button class="iconbtn" data-pt="dogname" aria-label="Mudar o nome da cachorra" title="Mudar o nome">✏️</button></div>
    <div class="pt-dsay" id="pt-dsay"></div><div class="pt-dogi" id="pt-dogi" role="button" tabindex="0" aria-label="Fazer carinho em ${esc(ptDogName())}"><img src="pet-diega.webp" alt="${esc(ptDogName())}" draggable="false"></div></div>`;
}
let ptDogT = 0, ptDogSayT = 0;
function ptDogSay(t) { const b = $("#pt-dsay"); if (!b) return; b.textContent = t; b.classList.add("on"); clearTimeout(ptDogSayT); ptDogSayT = setTimeout(() => { const x = $("#pt-dsay"); if (x) x.classList.remove("on") }, 1500) }
function ptPet(x, y) {
  const d = $("#pt-dogi"), st = $("#pt-stage"), f = $("#pt-fx"); if (!d || !st || !f) return;
  d.classList.remove("wag"); void d.offsetWidth; d.classList.add("wag");
  const r = st.getBoundingClientRect(), s = document.createElement("span"); s.className = "pt-pop heart"; s.textContent = ["❤️", "💕", "🐾", "💖"][Math.floor(Math.random() * 4)];
  s.style.left = (x - r.left - 14) + "px"; s.style.top = (y - r.top - 30) + "px"; s.style.bottom = "auto"; f.appendChild(s); setTimeout(() => s.remove(), 1300);
  const now = Date.now(); if (now - ptDogT < 900) return; ptDogT = now;
  ptDogSay(["Au au! 🐶", "Mais carinho! 🥰", "Que delícia! 💕", "*abana o rabo*", "Hehe 🐾"][Math.floor(Math.random() * 5)]);
  if (pt.fun < 98) { pt.fun = ptClamp(pt.fun + 1); if (Math.random() < .25) ptGain(1); ptBars(); ptSave() }
}
function ptPetDrag(e) {
  e.preventDefault(); ptPet(e.clientX, e.clientY); let lx = e.clientX, ly = e.clientY, acc = 0;
  const mv = ev => { acc += Math.hypot(ev.clientX - lx, ev.clientY - ly); lx = ev.clientX; ly = ev.clientY; if (acc > 45) { acc = 0; ptPet(ev.clientX, ev.clientY) } },
    up = () => { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up) };
  document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
}
function ptAskDog() {
  const st = $("#pt-wrap"); if (!st || $("#pt-nm")) return;
  const o = document.createElement("div"); o.className = "pt-nm"; o.id = "pt-nm";
  o.innerHTML = `<div class="pt-nmc"><h3>Nome da cachorra 🐶</h3><p class="muted">Ela mora na sala com o seu bichinho.</p><input class="inp" id="pt-dog-i" maxlength="14" placeholder="Ex.: DiegaP" value="${esc(ptDogName())}" autocomplete="off"><div class="cg-menu-a"><button class="btn" data-pt="dog-ok">Salvar</button><button class="btn ghost" data-pt="name-x">Cancelar</button></div></div>`;
  st.appendChild(o); const i = $("#pt-dog-i"); if (i) { i.focus(); i.select() }
}
function ptTray() {
  if (ptRoom === "kitchen") return `<p class="pt-hint">Arraste a comida até o Enzola (ou toque nela).</p><div class="pt-foods">${PT_FOODS.map(f => `<button class="pt-food" data-food="${f.id}" aria-label="${f.n}"><span>${f.e}</span><small>${f.n}</small></button>`).join("")}</div>`;
  if (ptRoom === "bath") return `<p class="pt-hint">${ptTool === "soap" ? "Esfregue o sabonete no Enzola para fazer espuma." : "Passe o chuveiro para enxaguar a espuma."}</p>
    <div class="pt-tools"><button class="${ptTool === "soap" ? "on" : ""}" data-pt="tool:soap">🧼 Sabonete</button><button class="${ptTool === "shower" ? "on" : ""}" data-pt="tool:shower">🚿 Chuveiro</button></div>`;
  if (ptRoom === "living") return `<p class="pt-hint">${ptMic ? "🎤 Estou ouvindo! Fale algo e o Enzola repete com voz de bichinho." : `Toque nele para fazer cócegas, faça carinho em ${esc(ptDogName())} ou fale no microfone.`}</p>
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
  if (user && !pt.name && ptRoom !== "garage") ptAskName(true);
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
let ptMicAsk = false;
async function ptListenStart() {
  if (ptMic || !ptAwake()) return;
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { toast("Seu navegador não deixa usar o microfone aqui."); return }
  if (ptMicAsk) return; ptMicAsk = true; musicMic("pet", true);
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } }) /* sem o filtro de ruído do celular, que deixa a voz abafada: a limpeza é feita aqui depois */ } catch (e) { musicMic("pet", false); toast("Não consegui usar o microfone. Libere a permissão no navegador."); return } finally { ptMicAsk = false }
  if (!$("#pt-root") || ptRoom !== "living") { stream.getTracks().forEach(t => t.stop()); musicMic("pet", false); return }
  const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); try { await ac.resume() } catch (e) { }
  const src = ac.createMediaStreamSource(stream), proc = ac.createScriptProcessor(2048, 1, 1), mute = ac.createGain(); mute.gain.value = 0;
  src.connect(proc); proc.connect(mute); mute.connect(ac.destination);
  const m = ptMic = { stream, ac, src, proc, mute, pre: [], rec: null, quiet: 0, busy: false, lvl: 0, floor: .01, len: 0 };
  proc.onaudioprocess = e => {
    const d = new Float32Array(e.inputBuffer.getChannelData(0)); let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; const rms = Math.sqrt(s / d.length); m.lvl = rms;
    if (m.busy) return;
    const thr = Math.max(.012, m.floor * 3);
    if (!m.rec) { m.floor = m.floor * .97 + rms * .03; m.pre.push(d); if (m.pre.length > 4) m.pre.shift(); if (rms > thr) { m.rec = { ch: [...m.pre], loud: 1 }; m.len = m.pre.length * 2048; m.quiet = 0; m.pre = []; const h = $("#pt-hip"); if (h) h.classList.add("listen") } }
    else { m.rec.ch.push(d); m.len += d.length; if (rms > thr) { m.quiet = 0; m.rec.loud++ } else m.quiet += d.length / ac.sampleRate; if (m.quiet > .75 || m.len > 6 * ac.sampleRate) ptVoiceDone() }
  };
  ptRoomTray(); const meter = setInterval(() => { const mm = $("#pt-meter"); if (!ptMic || !mm) { clearInterval(meter); return } mm.style.width = Math.min(100, ptMic.lvl * 500) + "%" }, 80);
}
function ptVoiceDone() {
  const m = ptMic; if (!m || !m.rec) return; const r = m.rec; m.rec = null; m.busy = true; const h = $("#pt-hip"); if (h) h.classList.remove("listen");
  if (r.loud < 3) { m.busy = false; return }
  const n0 = r.ch.reduce((a, c) => a + c.length, 0), raw = new Float32Array(n0); let o = 0; for (const c of r.ch) { raw.set(c, o); o += c.length }
  const sr = m.ac.sampleRate, RATE = 1.7, voice = ptVoiceFix(raw, sr, m.floor, RATE); if (!voice) { m.busy = false; return }
  const n = voice.length, buf = m.ac.createBuffer(1, n, sr); buf.getChannelData(0).set(voice);
  const s = m.ac.createBufferSource(); s.buffer = buf; s.playbackRate.value = RATE;   // voz mais aguda, de bichinho
  // corta o ronco grave e o chiado agudo, e segura o volume sem estourar
  const hp = m.ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 170; hp.Q.value = .8;
  const pk = m.ac.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 3200; pk.Q.value = .8; pk.gain.value = 5;   // presença: deixa as palavras claras
  const sh = m.ac.createBiquadFilter(); sh.type = "highshelf"; sh.frequency.value = 6000; sh.gain.value = 4;   // brilho
  const lm = m.ac.createBiquadFilter(); lm.type = "peaking"; lm.frequency.value = 380; lm.Q.value = 1; lm.gain.value = -4;   // tira o "embolado" dos graves
  const lp = m.ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 12000;
  const cp = m.ac.createDynamicsCompressor(); cp.threshold.value = -20; cp.knee.value = 12; cp.ratio.value = 4; cp.attack.value = .004; cp.release.value = .15;
  const g = m.ac.createGain(); g.gain.value = 1.25;
  s.connect(hp); hp.connect(lm); lm.connect(pk); pk.connect(sh); sh.connect(lp); lp.connect(cp); cp.connect(g); g.connect(m.ac.destination);
  ptAnim("talk", Math.ceil(n / sr / RATE * 1000) + 200);
  s.onended = () => { try { s.disconnect(); hp.disconnect(); lm.disconnect(); pk.disconnect(); sh.disconnect(); lp.disconnect(); cp.disconnect(); g.disconnect() } catch (e) { } setTimeout(() => { if (ptMic === m) { m.busy = false; m.pre = []; m.quiet = 0 } }, 350) };
  s.start();
  const now = Date.now(); if (!pt.lastTalk || now - pt.lastTalk > 15000) { pt.lastTalk = now; pt.fun = ptClamp(pt.fun + 4); if (pt.fun < 95) ptGain(2); ptSave(); ptBars() }
}
/* limpa a gravação antes do bichinho repetir:
   tira o silêncio do começo e do fim, abaixa o ruído de fundo entre as palavras,
   estica a fala (sem mudar o tom) para ela não sair rápida demais quando fica aguda,
   iguala o volume e suaviza as pontas para não dar estalo */
function ptVoiceFix(x, sr, floor, rate) {
  const F = Math.round(sr * .01), nf = Math.floor(x.length / F); if (nf < 8) return null;
  const e = new Float32Array(nf); for (let i = 0; i < nf; i++) { let s = 0; for (let j = i * F; j < (i + 1) * F; j++) s += x[j] * x[j]; e[i] = Math.sqrt(s / F) }
  const sorted = Array.from(e).sort((a, b) => a - b), nz = Math.max(floor || 0, sorted[Math.floor(nf * .15)] || 0), pkE = sorted[nf - 1] || 0;
  const gate = Math.max(nz * 2.2, pkE * .06, .004);
  let a = 0, b = nf - 1; while (a < nf && e[a] < gate) a++; while (b > a && e[b] < gate) b--;
  if (b - a < 6) return null;
  a = Math.max(0, a - 4); b = Math.min(nf - 1, b + 8);
  // portão de ruído suave (por janelas de 10 ms, com transição gradual)
  let gl = 0; const y = new Float32Array((b - a + 1) * F);
  for (let i = a; i <= b; i++) { const t = e[i] >= gate ? 1 : Math.max(.25, (e[i] / gate) ** 1.5); for (let j = 0; j < F; j++) { gl += (t - gl) * (t > gl ? .02 : .0015); y[(i - a) * F + j] = x[i * F + j] * gl } }
  // estica o tempo (WSOLA simples): a fala fica só um pouco mais rápida que o normal depois de acelerar
  const st = Math.max(1, rate / 1.4), W = Math.round(sr * .04) & ~1, H = W / 2, Hin = H / st, tol = Math.round(sr * .006);
  const outN = Math.floor(y.length * st), out = new Float32Array(outN + W), win = new Float32Array(W); for (let i = 0; i < W; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / W);
  let prev = 0;
  for (let k = 0, po = 0; po + W < outN; k++, po += H) {
    const c = Math.round(k * Hin); let best = c;
    if (k > 0) { let bv = -1e9; const ref = prev + H; for (let d = -tol; d <= tol; d += 2) { const p = c + d; if (p < 0 || p + W >= y.length) continue; let v = 0; for (let i = 0; i < H; i += 4) v += y[p + i] * y[ref + i]; if (v > bv) { bv = v; best = p } } }
    if (best + W >= y.length) break;
    for (let i = 0; i < W; i++) out[po + i] += y[best + i] * win[i];
    prev = best;
  }
  const z = out.subarray(0, outN);
  // volume: normaliza o pico e limita suave
  let pmax = 0; for (let i = 0; i < z.length; i++) pmax = Math.max(pmax, Math.abs(z[i]));
  const gn = pmax > 0 ? Math.min(.85 / pmax, 12) : 1;
  for (let i = 0; i < z.length; i++) z[i] = Math.tanh(z[i] * gn * 1.15) * .92;
  const fd = Math.min(Math.round(sr * .02), z.length >> 2); for (let i = 0; i < fd; i++) { const f = i / fd; z[i] *= f; z[z.length - 1 - i] *= f }
  return z;
}
function ptListenStop() {
  const m = ptMic; if (!m) return; ptMic = null; musicMic("pet", false);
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
  if (a === "exit") { ptListenStop(); mgTab = "arcade"; if (typeof arSel !== "undefined") arSel = null; renderLingo() }
  else if (a === "room") ptGoRoom(v);
  else if (a === "rename") ptAskName(false);
  else if (a === "dogname") ptAskDog();
  else if (a === "dog-ok") { const i = $("#pt-dog-i"), t = i ? i.value.replace(/\s+/g, " ").trim().slice(0, 14) : ""; if (!t) { toast("Escolha um nome para ela."); return } pt.dog = t; ptSave(); const n = $("#pt-nm"); if (n) n.remove(); const st = $("#pt-stage"); if (st) st.innerHTML = ptScene(); ptRoomTray(); ptFoamSync(); ptDogSay(`Agora eu sou ${t}! 🐶`) }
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
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "pt-dog-i") { const b = document.querySelector('[data-pt="dog-ok"]'); if (b) b.click() } if ((e.key === "Enter" || e.key === " ") && e.target && e.target.id === "pt-dogi") { e.preventDefault(); const r = e.target.getBoundingClientRect(); ptPet(r.left + r.width / 2, r.top + r.height / 3) } if (e.key === "Enter" && e.target && e.target.id === "pt-nm-i") { const b = document.querySelector('[data-pt="name-ok"]'); if (b) b.click() } });
document.addEventListener("pointerdown", e => {
  if (!pt || !$("#pt-root")) return;
  const dg = e.target.closest("#pt-dogi"); if (dg && ptRoom === "living") { ptPetDrag(e); return }
  const food = e.target.closest(".pt-food"); if (food) { e.preventDefault(); ptFoodDrag(e, food); return }
  const st = $("#pt-stage"); if (ptRoom === "bath" && st && st.contains(e.target) && !e.target.closest("button")) {
    e.preventDefault(); const s = { on: true, x: e.clientX, y: e.clientY }; let tl = $("#pt-tool"); if (!tl) { tl = document.createElement("div"); tl.id = "pt-tool"; tl.className = "pt-tool"; st.appendChild(tl) } tl.textContent = ptTool === "soap" ? "🧼" : "🚿";
    const r = st.getBoundingClientRect(); tl.style.left = (e.clientX - r.left) + "px"; tl.style.top = (e.clientY - r.top) + "px"; ptBathMove(e, s);
    const mv = ev => ptBathMove(ev, s), up = () => { s.on = false; document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); const t2 = $("#pt-tool"); if (t2) t2.remove(); ptSave() };
    document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  }
});
