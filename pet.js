/* Jogos Enzola — Meu Bichinho Enzola (aba "Bichinho" dos Minigames), bichinho virtual no estilo Pou / Talking Tom.
   Cômodos: Cozinha (comer), Banheiro (sabonete e chuveiro), Sala (brincar, repetir a voz, carinho na cachorra DiegaP, atalho dos minigames),
   Quarto (dormir e trocar de roupa) e Loja (roupas novas ao subir de nível; as roupas são as skins do Enzola, sem o banner).
   Minijogos, cuidados do dia (moedas) e visitas aos amigos: pet-mais.js.
   O estado fica no aparelho e é sincronizado no perfil (settings.pet). Não gasta moedas. */
const PT_ROOMS = [["kitchen", "🍳", "Cozinha"], ["bath", "🛁", "Banheiro"], ["living", "🛋️", "Sala"], ["bed", "🛏️", "Quarto"], ["shop", "👕", "Loja"]];
const PT_FOODS = [
  { id: "apple", i: "arvore/f-maca.webp", n: "Maçã", f: 18, fun: 0, hy: 0 }, { id: "carrot", i: "pet/c-cenoura.webp", n: "Cenoura", f: 16, fun: 0, hy: 0 },
  { id: "melon", i: "pet/c-melancia.webp", n: "Melancia", f: 24, fun: 4, hy: 0 }, { id: "milk", i: "pet/c-leite.webp", n: "Leite", f: 10, fun: 0, hy: 0 },
  { id: "fish", i: "arvore/f-peixe.webp", n: "Peixe", f: 26, fun: 2, hy: -2 }, { id: "meat", i: "arvore/f-picanha.webp", n: "Picanha", f: 36, fun: 8, hy: -5 },
  { id: "burger", i: "pet/c-burger.webp", n: "Hambúrguer", f: 34, fun: 6, hy: -6 }, { id: "pizza", i: "arvore/f-pizza.webp", n: "Pizza", f: 30, fun: 8, hy: -5 },
  { id: "ice", i: "pet/c-sorvete.webp", n: "Sorvete", f: 12, fun: 14, hy: -3 }, { id: "cake", i: "pet/c-bolo.webp", n: "Bolo", f: 20, fun: 14, hy: -6 },
];
/* nível em que cada roupa (skin) aparece na loja. Quem já tem a skin no site (comprada ou de conquista) pode vestir em qualquer nível */
const PT_LV = { festeiro: 2, chef: 3, fone: 4, pirata: 5, cauboi: 6, caramelo: 7, mago: 8, capivara: 9, cavalheiro: 10, funkeiro: 11, heroi: 12, ninja: 13, cruzeirense: 14, astronauta: 15, cangaceiro: 16, rei: 17, saci: 18, farao: 19, dourado: 20 };
const PT_ICO = ["kitchen", "bath", "living", "yard", "garage", "bed", "shop", "amor", "fome", "hig", "fun", "en"], ptIco = (k, c = "") => `<i class="pt-i ${c}" style="background-position:${PT_ICO.indexOf(k) / 11 * 100}% 0" aria-hidden="true"></i>`;
const PT_DECAY = { fome: 6, hig: 3, fun: 5, en: 4 };   // pontos perdidos por hora acordado
const PT_BAR = [["fome", "🍎", "Comida"], ["hig", "🫧", "Limpeza"], ["fun", "🎾", "Diversão"], ["en", "💤", "Energia"]];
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
/* skins do site que a pessoa tem (compradas ou de conquista) */
const ptSite = id => { try { const l = typeof lgLoad === "function" ? lgLoad() : null; return !!(l && l.skins && l.skins[id]) } catch (e) { return false } };
const ptHips = () => (typeof LG_SKINS !== "undefined" ? LG_SKINS : []).filter(s => s.kind === "hip" && s.img && s.id !== "classico"), ptTem = id => id === "classico" || !!pt.got[id] || ptSite(id);
const ptWardrobe = () => ["classico", ...ptHips().filter(o => ptTem(o.id)).map(o => o.id)];

function ptTick(s, now) {
  const dt = Math.max(0, Math.min(24, (now - s.t) / 3.6e6)); s.t = now; if (!dt) return;
  if (s.sleep) { s.en = ptClamp(s.en + 25 * dt); s.fome = Math.max(5, s.fome - 3 * dt); s.hig = Math.max(5, s.hig - 1 * dt); s.fun = Math.max(5, s.fun - 2 * dt) }
  else { s.fome = Math.max(5, s.fome - PT_DECAY.fome * dt); s.hig = Math.max(5, s.hig - PT_DECAY.hig * dt); s.fun = Math.max(5, s.fun - PT_DECAY.fun * dt); s.en = Math.max(5, s.en - PT_DECAY.en * dt) }
}
let ptBase = null, ptBola = false;   // ptBase: o último estado igual ao da conta
function ptLoad() {
  const base = { name: "", xp: 0, fome: 80, hig: 80, fun: 80, en: 80, t: Date.now(), sleep: false, wear: "classico", got: {}, rev: 0 };
  const local = lsGet(ptKey()) || {}, remote = (profile && profile.settings && profile.settings.pet) || {};
  const s = { ...base, ...((remote.rev || 0) > (local.rev || 0) ? remote : local) }; s.got = { ...(s.got || {}) }; delete s.busyBall;
  ptBase = JSON.parse(JSON.stringify((remote.rev || 0) > 0 ? remote : s)); ptTick(s, Date.now()); return s;
}
const ptLocal = () => lsSet(ptKey(), pt);   // só o tempo passando: não conta como mudança, para não apagar o que foi feito em outro aparelho
function ptSave() {
  pt.rev = (pt.rev || 0) + 1; ptLocal();
  if (user && profile) profile.settings = { ...(profile.settings || {}), pet: { ...pt } };
  if (user && profile && typeof caps !== "undefined" && caps.v3 && typeof saveProfile === "function") { clearTimeout(ptSaveT); ptSaveT = setTimeout(ptEnvia, 1500) }
}
/* junta o que foi feito aqui com o que já está na conta: XP e moedas do carro somam, roupas se juntam, o resto fica com quem mexeu */
function ptJunta(b, eu, la) {
  const o = { ...la, ...eu }; for (const k of Object.keys(la)) if (JSON.stringify(eu[k]) === JSON.stringify(b[k])) o[k] = la[k];
  o.xp = Math.max(0, (la.xp || 0) + (eu.xp || 0) - (b.xp || 0)); o.got = { ...(la.got || {}), ...(eu.got || {}) }; for (const k of ["qyBest", "pcBest", "esBest"]) if (eu[k] || la[k]) o[k] = Math.max(eu[k] || 0, la[k] || 0);
  if (eu.car && la.car) { const c = (b.car && b.car.coins) || 0; o.car = { ...(JSON.stringify(eu.car) === JSON.stringify(b.car) ? la.car : eu.car), own: { ...(la.car.own || {}), ...(eu.car.own || {}) }, coins: Math.max(0, (la.car.coins || 0) + (eu.car.coins || 0) - c) } }
  if (eu.dia && la.dia && eu.dia.d === la.dia.d) o.dia = { ...la.dia, ...eu.dia }; o.rev = Math.max(la.rev || 0, eu.rev || 0) + 1; return o;
}
async function ptEnvia() {
  if (!pt || !user || !profile) return; const dono = ptKey();
  try { const q = await sb.from("profiles").select("settings->pet").eq("user_id", user.id).maybeSingle(), la = !q.error && q.data && q.data.pet; if (dono !== ptKey()) return; if (la && ptBase && (la.rev || 0) > (ptBase.rev || 0)) { Object.assign(pt, ptJunta(ptBase, pt, la)); ptLocal(); if ($("#pt-root")) ptBars() } } catch (e) { }
  profile.settings = { ...(profile.settings || {}), pet: { ...pt } }; ptBase = JSON.parse(JSON.stringify(pt)); saveProfile({});
}
/* outro aparelho mexeu e este está só olhando: usa o de lá */
function ptAdota() {
  const la = profile && profile.settings && profile.settings.pet; if (!la || !pt || !ptBase || (la.rev || 0) <= (pt.rev || 0)) return; const t = { ...la }; delete t.busyBall; for (const k of Object.keys(pt)) delete pt[k]; Object.assign(pt, t, { got: { ...(t.got || {}) } }); ptBase = JSON.parse(JSON.stringify(la)); ptTick(pt, Date.now()); ptLocal(); if (!document.querySelector(".pt-jogo,.pt-nm")) ptRender();
}
function ptGain(xp) {
  const a = ptLevel(pt.xp).lv; pt.xp += xp; const b = ptLevel(pt.xp).lv;
  if (b > a) {
    const novas = ptOutfits().filter(o => PT_LV[o.id] > a && PT_LV[o.id] <= b);
    toast(`${pt.name || "O Enzola"} subiu para o nível ${b}!${novas.length ? " Tem roupa nova na loja!" : ""}`);
    if ($("#pt-root") && typeof AK !== "undefined") { AK.max("niv", b); hubScore("pet", b) } ptSay(`Nível ${b}!`, 2600); const h = $("#pt-hip"); if (h) { h.classList.remove("jump"); void h.offsetWidth; h.classList.add("jump") }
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
  if (!user) return `<div class="pet"><p class="muted" style="padding:20px;text-align:center">Entre na sua conta para adotar o seu bichinho.</p></div>`;
  const dot = ptOutfits().some(o => PT_LV[o.id] <= ptLevel(pt.xp).lv && !pt.got[o.id]);
  return `<div class="pet" id="pt-wrap">
    <div class="pt-top"><div class="pt-name"><button class="iconbtn pt-exit" data-pt="exit" aria-label="Voltar aos minigames">${ic("back")}</button><b>${esc(pt.name || "Meu bichinho")}</b><button class="iconbtn pt-ed" data-pt="rename" aria-label="Mudar o nome" title="Mudar o nome">${ic("pencil")}</button>
      <div class="pt-nvx"><span id="pt-lv" class="pt-lv"></span><div class="pt-xpb" title="Experiência"><i id="pt-xp"></i></div></div><button class="btn ghost sm pt-am" data-pt="amigos" aria-label="Amigos">${ptIco("amor")}<span>Amigos</span></button><button class="iconbtn" data-ar-how="pet" aria-label="Como jogar">?</button></div>
      <div class="pt-bars">${PT_BAR.map(([k, , n]) => `<div class="pt-bar" title="${n}">${ptIco(k)}<div><small>${n}</small><span><i id="pt-b-${k}"></i></span></div></div>`).join("")}</div></div>
    <div class="pt-stage pt-${ptRoom}" id="pt-stage">${ptScene()}</div>
    <nav class="pt-rooms" aria-label="Cômodos">${PT_ROOMS.map(([id, , n]) => `<button class="${ptRoom === id ? "on" : ""}" data-pt="room:${id}" aria-label="${n}">${ptIco(id)}<small>${n}</small>${id === "shop" ? `<em class="pt-dot" id="pt-shop-dot" ${dot ? "" : "hidden"}></em>` : ""}</button>`).join("")}</nav>
    <div class="pt-baixo"><div class="pt-tray" id="pt-tray">${ptTray()}</div><div id="pt-dia">${typeof ptDiaHTML === "function" ? ptDiaHTML() : ""}</div></div>${typeof AK !== "undefined" ? AK.strip("pet") : ""}</div>`;
}

/* ---------- arte dos cômodos ---------- */

const PT_SVG = {}, PT_ART = ["kitchen", "bath", "living", "bed", "shop"];   // pinturas em pet/<cômodo>.webp; quintal e garagem são desenhados em quintal.js
const ptBg = r => PT_ART.includes(r) ? `<img class="pt-bg" src="pet/${r}.webp" alt="" draggable="false">` : `<svg class="pt-bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
 <linearGradient id="pf-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".35" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
 <linearGradient id="pw-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
 <radialGradient id="pvig" cx="50%" cy="55%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
 <radialGradient id="pshadow"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
 ${PT_SVG[r] || ""}<rect width="400" height="192" fill="url(#pw-shade)"/><rect y="184" width="400" height="10" fill="#000" opacity=".12"/><ellipse cx="200" cy="284" rx="86" ry="11" fill="url(#pshadow)"/><rect width="400" height="300" fill="url(#pvig)"/></svg>`;
function ptScene() {
  return `${ptBg(ptRoom)}<div class="pt-hipw"><div class="pt-say" id="pt-say"></div><div class="pt-hip ${ptMood()}${pt.sleep ? " sleep" : ""}" id="pt-hip"><img src="${ptImg(pt.wear)}" alt="${esc(pt.name || "Enzola")}" draggable="false"><div class="pt-foam" id="pt-foam"></div><span class="pt-zzz" aria-hidden="true">Zzz</span><div class="pt-somb" aria-hidden="true"></div></div></div>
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
  ptCuida("carinho"); ptDogSay(["Au au! 🐶", "Mais carinho! 🥰", "Que delícia! 💕", "*abana o rabo*", "Hehe 🐾"][Math.floor(Math.random() * 5)]);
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
  o.innerHTML = `<div class="pt-nmc"><h3>Nome da cachorra</h3><p class="muted">Ela mora na sala com o seu bichinho.</p><input class="inp" id="pt-dog-i" maxlength="14" placeholder="Ex.: DiegaP" value="${esc(ptDogName())}" autocomplete="off"><div class="cg-menu-a"><button class="btn" data-pt="dog-ok">Salvar</button><button class="btn ghost" data-pt="name-x">Cancelar</button></div></div>`;
  st.appendChild(o); const i = $("#pt-dog-i"); if (i) { i.focus(); i.select() }
}
function ptTray() {
  if (ptRoom === "kitchen") return `<p class="pt-hint">Arraste a comida até ${esc(pt.name || "o Enzola")} ou toque nela.</p><div class="pt-foods">${PT_FOODS.map(f => `<button class="pt-food" data-food="${f.id}" aria-label="${f.n}"><img src="${f.i}" alt="" draggable="false"><small>${f.n}</small></button>`).join("")}</div>`;
  if (ptRoom === "bath") return `<p class="pt-hint">${ptTool === "soap" ? "Esfregue o sabonete nele para fazer espuma." : "Passe o chuveiro para tirar a espuma."}</p>
    <div class="pt-tools"><button class="${ptTool === "soap" ? "on" : ""}" data-pt="tool:soap">Sabonete</button><button class="${ptTool === "shower" ? "on" : ""}" data-pt="tool:shower">Chuveiro</button></div>`;
  if (ptRoom === "living") return `<p class="pt-hint">${ptMic ? "Estou ouvindo! Fale algo e ele repete com voz de bichinho." : `Toque nele para fazer cócegas ou faça carinho em ${esc(ptDogName())}.`}</p>
    <div class="pt-tools"><button data-pt="ball">Brincar de bola</button><button data-pt="jogo:comida">Pegar comida${pt.pcBest ? `<small>recorde ${pt.pcBest}</small>` : ""}</button><button data-pt="jogo:esconde">Esconde-esconde${pt.esBest ? `<small>recorde ${pt.esBest}</small>` : ""}</button><button class="${ptMic ? "on" : ""}" data-pt="mic">${ptMic ? "Parar de ouvir" : "Falar com ele"}</button></div>
    ${ptMic ? `<div class="pt-meter"><i id="pt-meter"></i></div>` : ""}`;
  if (ptRoom === "bed") return `<div class="pt-tools"><button class="${pt.sleep ? "on" : ""}" data-pt="sleep">${pt.sleep ? "Acordar" : "Apagar a luz e dormir"}</button></div>
    <p class="pt-hint">${pt.sleep ? "Silêncio, ele está recuperando a energia." : "Trocar de roupa:"}</p>
    <div class="pt-wardrobe">${ptWardrobe().map(id => `<button class="pt-cloth${pt.wear === id ? " on" : ""}" data-pt="wear:${id}" aria-pressed="${pt.wear === id}" aria-label="${esc(ptName(id))}"><img src="${ptImg(id)}" alt="" loading="lazy"><small>${esc(ptName(id))}</small></button>`).join("")}</div>`;
  const lv = ptLevel(pt.xp).lv, nxt = ptOutfits().find(o => PT_LV[o.id] > lv), H = ptHips(), card = o => { const n = PT_LV[o.id], tem = ptTem(o.id), da = n && n <= lv; return `<div class="pt-cloth${tem || da ? "" : " lock"}"><img src="${o.img}" alt="" loading="lazy"><small>${esc(o.name)}</small>${tem ? `<button class="btn sm ${pt.wear === o.id ? "" : "ghost"}" data-pt="wear:${o.id}">${pt.wear === o.id ? "Vestindo" : "Vestir"}</button>` : da ? `<button class="btn sm" data-pt="get:${o.id}">Pegar</button>` : n ? `<b>Nível ${n}</b>` : `<b title="${esc(o.lock || "")}">${esc(o.lock || "Na loja do site")}</b>`}</div>` };
  return `<p class="pt-hint">Você tem ${H.filter(o => ptTem(o.id)).length} de ${H.length} roupas.${nxt ? ` Próxima: <b>${esc(nxt.name)}</b>, no nível ${PT_LV[nxt.id]}.` : ""}</p>
    <h4 class="pt-h">Ganhe subindo de nível</h4><div class="pt-wardrobe shop">${ptOutfits().map(card).join("")}</div><h4 class="pt-h">Conquistas do site</h4><div class="pt-wardrobe shop">${H.filter(o => !PT_LV[o.id]).map(card).join("")}</div>`;
}
const ptName = id => id === "classico" ? "Clássico" : ((typeof LG_SKINS !== "undefined" ? LG_SKINS : []).find(s => s.id === id) || { name: id }).name;
function ptRender() {
  const r = $("#pt-root"); if (!r) return; r.innerHTML = ptHTML(); if (user) { ptBars(); ptFoamSync() }
  if (user && !pt.name && ptRoom !== "garage") ptAskName(true);
}
function ptMount() {
  if (!user) { ptRender(); return }
  pt = ptLoad(); if (!pt.got) pt.got = {}; if (typeof AK !== "undefined") { AK.carrega(); AK.start("pet"); AK.max("niv", ptLevel(pt.xp).lv); if (ptLevel(pt.xp).lv > 1 && ptLevel(pt.xp).lv > (hubBest("pet") || 0)) hubScore("pet", ptLevel(pt.xp).lv) } ptRender(); if (typeof ptRecebe === "function") ptRecebe();
  clearInterval(ptTimer); ptTimer = setInterval(() => {
    if (!$("#pt-root")) { clearInterval(ptTimer); ptTimer = 0; ptListenStop(); if (typeof AK !== "undefined") AK.sair(); return } ptAdota();
    ptTick(pt, Date.now()); if (pt.sleep && pt.en >= 100) { /* já descansou: continua dormindo até a pessoa acordar */ } ptBars(); ptLocal();
  }, 5000);
}
function ptAskName(first) {
  const st = $("#pt-wrap"); if (!st || $("#pt-nm")) return;
  const o = document.createElement("div"); o.className = "pt-nm"; o.id = "pt-nm";
  o.innerHTML = `<div class="pt-nmc"><h3>${first ? "Dê um nome ao seu bichinho" : "Novo nome"}</h3><p class="muted">Você vai cuidar dele: dar comida, banho, brincar e colocar para dormir.</p><input class="inp" id="pt-nm-i" maxlength="14" placeholder="Ex.: Enzolinha" value="${esc(pt.name || "")}" autocomplete="off"><div class="cg-menu-a"><button class="btn" data-pt="name-ok">${first ? "Adotar" : "Salvar"}</button>${first ? "" : `<button class="btn ghost" data-pt="name-x">Cancelar</button>`}</div></div>`;
  st.appendChild(o); setTimeout(() => { const i = $("#pt-nm-i"); if (i) i.focus() }, 60);
}
/* ---------- ações ---------- */
function ptFx(txt, cls = "") { const f = $("#pt-fx"); if (!f) return; const s = document.createElement("span"); s.className = "pt-pop " + cls; if (txt[0] === "<") s.innerHTML = txt; else s.textContent = txt; s.style.left = (38 + Math.random() * 24) + "%"; f.appendChild(s); setTimeout(() => s.remove(), 1300) }
function ptAnim(cls, ms) { const h = $("#pt-hip"); if (!h) return; h.classList.remove(cls); void h.offsetWidth; h.classList.add(cls); setTimeout(() => { const x = $("#pt-hip"); if (x) x.classList.remove(cls) }, ms) }
function ptAwake() { if (pt.sleep) { ptSay("Zzz… 😴", 1400); toast("O Enzola está dormindo. Acorde-o no quarto."); return false } return true }
function ptEat(f) {
  if (!ptAwake()) return;
  if (pt.fome >= 96) { ptSay("Tô cheio! 😅", 1600); ptAnim("shake", 500); return }
  const hungry = pt.fome < 90;
  pt.fome = ptClamp(pt.fome + f.f); pt.fun = ptClamp(pt.fun + f.fun); pt.hig = ptClamp(pt.hig + f.hy);
  ptFx(`<img src="${f.i}" alt="">`, "eat"); ptCuida("comer"); ptAnim("chew", 1000); ptSay(["Nham nham! 😋", "Delícia!", "Gostei!"][Math.floor(Math.random() * 3)], 1500);
  if (hungry) ptGain(3); ptSave(); ptBars();
}
function ptHipRect() { const i = document.querySelector("#pt-hip img"); return i ? i.getBoundingClientRect() : null }
function ptOver(x, y, pad = 0) { const r = ptHipRect(); return !!r && x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad }
/* arrastar comida até o Enzola (um toque rápido também vale) */
function ptFoodDrag(e, btn) {
  if (e.button > 0) return; const f = PT_FOODS.find(x => x.id === btn.dataset.food); if (!f) return;
  const sx = e.clientX, sy = e.clientY; let g = null, moved = false;
  const mv = ev => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { moved = true; g = document.createElement("div"); g.className = "pt-ghost"; g.innerHTML = `<img src="${f.i}" alt="">`; document.body.appendChild(g) }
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
    if (pt.soaped && pt.foam <= 0) { pt.soaped = false; pt.hig = ptClamp(pt.hig + 60); ptGain(6); ptCuida("banho"); ptFx("✨", "up"); ptSay("Cheirosinho! ✨", 2000); ptSave(); ptBars() }
  }
}
/* sala: bola, cócegas, microfone */
function ptBall() {
  if (!ptAwake() || ptBola) return;
  if (pt.en < 12) { ptSay("Tô cansado… 💤", 1600); return }
  ptBola = true; setTimeout(() => { ptBola = false }, 1500); ptCuida("bola");
  ptFx("🎾", "ball"); ptAnim("jump", 900); ptSay("Eba! 🎉", 1400);
  pt.fun = ptClamp(pt.fun + 12); pt.en = ptClamp(pt.en - 6); pt.fome = ptClamp(pt.fome - 2); if (pt.fun < 92) ptGain(2); ptSave(); ptBars();
}
function ptTickle() {
  if (!ptAwake()) return; ptCuida("carinho"); ptAnim("giggle", 600); ptFx("😆", "up"); ptSay(["Hihi!", "Cócegas! 😂", "Ahahah!"][Math.floor(Math.random() * 3)], 1000);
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
  if (pt.sleep) { pt.sleep = false; ptTick(pt, Date.now()); if (pt.en > 40) ptGain(4); ptCuida("dormir"); ptSay("Bom dia! ☀️", 1800); ptSave(); ptBars(); ptRoomTray(); return }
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
  if (a === "exit") { ptListenStop(); hubHome() }
  else if (a === "amigos") ptAmigos(); else if (a === "jogo") { if (!ptAwake()) return; ptListenStop(); v === "comida" ? ptPegar() : ptEsconde() }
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
  else if (a === "wear") { if (pt.wear === v) return; pt.wear = v; ptSave(); const i = document.querySelector("#pt-hip img"); if (i) i.src = ptImg(v); ptAnim("jump", 900); AK.add("rou"); ptSay("Que estilo!", 1500); ptRoomTray() }
  else if (a === "get") {
    const o = ptOutfits().find(x => x.id === v); if (!o || PT_LV[v] > ptLevel(pt.xp).lv || pt.got[v]) return;
    pt.got[v] = 1; pt.wear = v; ptSave(); AK.add("rou"); toast(`Roupa nova: ${o.name}!`); const i = document.querySelector("#pt-hip img"); if (i) i.src = ptImg(v); ptAnim("jump", 900); ptSay("Uau, roupa nova! 🎁", 2000); ptRoomTray(); ptBars();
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
