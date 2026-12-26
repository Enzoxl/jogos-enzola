/* Jogos Enzola — stories (24 h): barra do Início, tela de ver, editor, figurinhas, melhores amigos e destaques do perfil.
   Banco: stories.sql. Sem ele continua valendo o básico (foto, vídeo, texto e música); o resto fica escondido.
   Cada texto ou figurinha é uma "camada" { t, px, py, s, r, … }: px e py são o centro em % do quadro 9:16, s o tamanho,
   r o giro. Tipos: tx texto, at menção, poll enquete, ask pergunta, post publicação do feed.
   Tudo é medido em relação ao quadro, então o editor e a tela de ver mostram a mesma coisa em qualquer aparelho. */
/* quanto tempo o story fica na tela, em segundos: o que a pessoa escolheu; senão 15 com música e 5,5 sem */
const stDur = s => s.dur ? Math.min(60, Math.max(3, +s.dur)) : s.music ? 15 : ST_MS / 1000;
const ST_RX = ["😂", "😮", "😍", "🔥", "👏", "😢"], ST_AR = 9 / 16, ST_MS = 5500, ST_MAX = 10;
const ST_COR = [["#FFFFFF", 0], ["#111827", 1], ["#FFD23F", 0], ["#FF5D5D", 0], ["#FF8A3D", 0], ["#3DDC84", 0], ["#4DA3FF", 0], ["#B98CFF", 0]];   // [cor, escura?]
const ST_FONT = ["Normal", "Título", "Clássica", "Máquina"];
hm.sl = {}; hm.sv2 = {}; hm.vt = {}; hm.hl = {}; hm.sq = {}; hm.visto = new Set(); hm.cap = null; hm.perto = null; hm.ed = null; hm.rasc = null;
/* o player de música (midia.js) mexe no story que está sendo editado: hm.sc é sempre o item aberto no editor */
Object.defineProperty(hm, "sc", { configurable: true, get() { return hm.ed ? hm.ed.items[hm.ed.i] : null }, set() { } });
const stFr = () => typeof frAccepted === "function" ? frAccepted().map(other) : [];
const stMudos = () => { const m = setting("smute", []); return Array.isArray(m) ? m : [] };
const stLay = s => Array.isArray(s.layers) ? s.layers.filter(l => l && l.t) : [];
const stTem = (s, t) => stLay(s).find(l => l.t === t);
const stNm = id => id === user.id ? "você" : pName(hmWho(id));
const stBt = (a, i, t, x = "", c = "iconbtn") => `<button class="${c}" data-st="${a}" aria-label="${t}" title="${t}"${x}>${i}</button>`;

/* ---------- carregar ---------- */
const stQuery = () => sb.from("stories").select("*").gt("expires_at", new Date().toISOString()).order("created_at", { ascending: true });
const stSeen = () => { const s = hmSeen(); hm.visto.forEach(x => s.add(x)); return s };
async function stSet(all) {
  const now = Date.now(), vence = x => new Date(x.expires_at).getTime() <= now;
  hm.stories = all.filter(x => !vence(x) && !hateCheck((x.caption || "") + " " + stLay(x).map(l => l.x || l.q || "").join(" ")));
  stLimpa();
  const ids = hm.stories.filter(x => x.user_id !== user.id).map(x => x.id);
  if (ids.length) try { const r = await sb.from("story_views").select("story_id").eq("user_id", user.id).in("story_id", ids); (r.data || []).forEach(x => hm.visto.add(x.story_id)) } catch (e) { }   // visto em outro aparelho
  if (hm.cap === null) stCap();
}
/* arquivo: o story vencido fica guardado para o dono por 90 dias (ou some logo, se a pessoa desligar). Quem está num destaque não é apagado */
const ST_ARQ = 90, stArqOn = () => setting("starq", true) !== false;
async function stLimpa(ja) {
  if (!user || !loaded || !ja && hm.limpou === user.id) return; hm.limpou = user.id;
  const ate = stArqOn() ? Date.now() - ST_ARQ * 864e5 : Date.now(), r = await sb.from("stories").select("id,image,video").eq("user_id", user.id).is("highlight", null).lt("expires_at", new Date(ate).toISOString()).limit(200);
  const old = r.data || []; if (r.error || !old.length) return;
  const x = await sb.from("stories").delete().in("id", old.map(o => o.id)).select("id"), ok = new Set((x.data || []).map(y => y.id)); for (const o of old) if (ok.has(o.id)) for (const u of [o.image, o.video]) if (u) await hmRemoveFile(u);
}
async function stArquivoVer() {
  if (!hm.sv && !hm.ed) hmOvl().innerHTML = ""; const b = stSheet(`<h4>Arquivo de stories</h4><p class="muted">Carregando…</p>${stFecha()}`, "Arquivo de stories");
  const r = await sb.from("stories").select("*").eq("user_id", user.id).lt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(300); if (!b.isConnected) return;
  const L = hm.arq = r.data || [], dia = s => new Date(s.created_at).toLocaleDateString("pt-BR", { day: "numeric", month: "short" }).replace(".", "");
  b.firstChild.innerHTML = `<h4>Arquivo de stories</h4><p class="muted">${r.error ? "Não foi possível abrir agora. Confira a internet." : "Só você vê. Depois de 24 h, os stories ficam aqui por 90 dias. Os que estão em destaques não somem."}</p>
    ${L.length ? `<div class="st-pk">${L.map((s, i) => `<button data-st="arqver:${i}" aria-label="Story de ${dia(s)}${s.highlight ? ", em destaque" : ""}">${stThumb(s)}<em>${dia(s)}${s.highlight ? " ★" : ""}</em></button>`).join("")}</div>` : r.error ? "" : `<p>Nada guardado ainda.</p>`}
    <button class="sv-mi" role="switch" aria-checked="${stArqOn()}" data-st="arqon"><span>Guardar meus stories no arquivo</span><i class="st-ck">${ic("check")}</i></button>${stFecha()}`;
}
/* do mais antigo para o mais novo, começando no que a pessoa tocou */
function stArqVer(i) { const L = [...(hm.arq || [])].reverse(), s = (hm.arq || [])[i]; if (s) stAbre({ uid: user.id, list: L, i: L.indexOf(s), order: null, hl: "", title: "Arquivo", arq: true }) }
async function stArqLiga() {
  const on = !stArqOn(); if (!on) { const b = document.querySelector('[data-st="arqon"]'); if (!b.dataset.ok) { b.dataset.ok = 1; b.querySelector("span").textContent = "Desligar apaga o que já está no arquivo. Toque de novo para confirmar"; return } }
  if (!(await saveProfile({ settings: { ...((profile && profile.settings) || {}), starq: on } }))) return; toast(on ? "Seus stories vão ficar no arquivo." : "Arquivo desligado."); if (!on) await stLimpa(true); stArquivoVer();
}
/* o SQL novo já foi rodado? */
async function stCap() { try { const r = await sb.from("stories").select("layers,audience,highlight").limit(1); hm.cap = !r.error; if (r.error && !/column|schema cache/i.test(r.error.message || "")) hm.cap = null } catch (e) { hm.cap = null } return hm.cap }
/* com o Início aberto, procura stories novos a cada minuto e tira os vencidos, sem redesenhar o resto da tela */
async function stRefresh() {
  if (!user || !sb || tab !== "inicio" || !hm.loaded || document.hidden || $("#hm-ovl") || hm.stBusy) return; hm.stBusy = true;
  try { const r = await stQuery(); if (!r.error) { const k = l => l.map(x => x.id).join(), a = k(hm.stories); await stSet(r.data || []); if (a !== k(hm.stories)) { await loadProfiles(stIds()); if (!$("#hm-ovl")) stBarPaint() } } } catch (e) { }
  hm.stBusy = false;
}
const stIds = () => hm.stories.flatMap(x => [x.user_id, ...(x.tags || []), x.via].filter(Boolean));
setInterval(stRefresh, 60e3); document.addEventListener("visibilitychange", () => { if (!document.hidden) stRefresh(); if (hm.sv) stPause("aba", document.hidden) });

/* ---------- barra do Início ---------- */
function stOrder() {
  const seen = stSeen(), mudo = new Set(stMudos()), by = {}; hm.stories.forEach(s => { if (new Date(s.expires_at) > Date.now()) (by[s.user_id] = by[s.user_id] || []).push(s) });
  const novo = id => by[id].some(s => !seen.has(s.id)), ids = Object.keys(by).filter(id => id !== user.id).sort((a, b) => mudo.has(a) - mudo.has(b) || novo(b) - novo(a) || new Date(by[b].at(-1).created_at) - new Date(by[a].at(-1).created_at));
  return { by, ids, novo, mudo };
}
function hmStoryBar() {
  const { by, ids, novo, mudo } = stOrder(), mine = by[user.id] || [], perto = id => by[id].some(s => s.audience === "close");
  const bub = id => `<button class="hm-st${novo(id) && !mudo.has(id) ? "" : " seen"}${perto(id) ? " perto" : ""}${mudo.has(id) ? " mudo" : ""}" data-hm="story" data-u="${id}" aria-label="Story de ${esc(pName(hmWho(id)))}${novo(id) ? ", novo" : ""}${perto(id) ? ", melhores amigos" : ""}"><span class="hm-ring">${hmAv(id, "md")}</span><span class="hm-sn">${esc(pName(hmWho(id)))}</span></button>`;
  return `<div class="hm-stories" aria-label="Stories">
    <div class="hm-st me"><button class="hm-ring${mine.length ? " has" : ""}" data-hm="${mine.length ? "story" : "newstory"}" data-u="${user.id}" aria-label="${mine.length ? "Ver seu story" : "Criar story"}">${hmAv(user.id, "md")}</button><button class="hm-plus" data-hm="newstory" aria-label="Novo story">${ic("plus")}</button><span class="hm-sn">Seu story</span></div>
    ${ids.map(bub).join("")}</div>`;
}
function stBarPaint() { const b = $("#inicio .hm-stories"); if (!b) return; const x = b.scrollLeft; b.outerHTML = hmStoryBar(); $("#inicio .hm-stories").scrollLeft = x }

/* ---------- camadas (iguais no editor e na tela de ver) ---------- */
function stLayer(l, i, s) {   // s: story aberto; sem s é o editor
  const eu = s && s.user_id === user.id, st = `left:${+l.px || 50}%;top:${+l.py || 50}%;--s:${Math.min(4, Math.max(.4, +l.s || 1))};--r:${+l.r || 0}deg`;
  let h = "";
  if (l.t === "tx") { const c = ST_COR[l.c | 0] || ST_COR[0]; h = `<p class="sv-tx f${l.f | 0} b${l.b | 0}" style="--c:${c[0]};--i:${c[1] ? "#fff" : "#111827"}">${esc(l.x || "")}</p>` }
  else if (l.t === "at") h = `<${s ? "button" : "span"} class="sv-at"${s ? ` data-st="perfil:${esc(l.id)}"` : ""}>@${esc(l.u || "")}</${s ? "button" : "span"}>`;
  else if (l.t === "poll") {
    const o = (Array.isArray(l.o) ? l.o : []).slice(0, 4), v = s && hm.vt[s.id], n = v && v.n, tot = n ? n.reduce((a, x) => a + x, 0) : 0;
    h = `<div class="sv-card">${l.q ? `<b>${esc(l.q)}</b>` : ""}${o.map((x, j) => { const p = n ? tot ? Math.round(n[j] / tot * 100) : 0 : null; return `<${s ? "button" : "span"} class="sv-op${v && v.meu === j ? " on" : ""}"${s ? ` data-st="vota:${j}"${eu ? " disabled" : ""}` : ""}>${p === null ? "" : `<i style="width:${p}%"></i>`}<span>${esc(x)}</span>${p === null ? "" : `<em>${p}%</em>`}</${s ? "button" : "span"}>` }).join("")}</div>`;
  }
  else if (l.t === "ask") h = `<div class="sv-card">${`<b>${esc(l.q || "Me pergunte algo")}</b>`}<${s ? "button" : "span"} class="sv-op ask"${s ? ` data-st="responde"${eu ? " disabled" : ""}` : ""}><span>${eu ? "As respostas ficam em Atividade" : "Escreva sua resposta…"}</span></${s ? "button" : "span"}></div>`;
  else if (l.t === "post") h = stPostCard(l.id, !!s);
  return h ? `<div class="sv-l ${l.t}" data-l="${i}" style="${st}">${h}</div>` : "";
}
function stPostCard(id, ver) {
  const p = hm.posts.find(x => x.id === id) || hm.sq["p" + id];
  if (p === undefined) { hm.sq["p" + id] = undefined; sb.from("posts").select("*").eq("id", id).maybeSingle().then(async r => { if (r.data) await loadProfiles([r.data.user_id]); hm.sq["p" + id] = r.data || null; document.querySelectorAll(`[data-stp="${CSS.escape(id)}"]`).forEach(e => e.outerHTML = stPostCard(id, ver)) }, () => { }) }
  if (!p) return `<div class="sv-card post" data-stp="${esc(id)}"><span class="sv-pb">${p === null ? "Esta publicação não está disponível para você." : "Carregando…"}</span></div>`;
  return `<${ver ? "button" : "div"} class="sv-card post"${ver ? ` data-st="post:${esc(id)}"` : ""}><span class="sv-ph">${hmAv(p.user_id, "xs")}<b>${esc(pName(hmWho(p.user_id)))}</b></span>${p.image ? `<img src="${esc(p.image)}" alt="">` : ""}${p.body && !hateCheck(p.body) ? `<span class="sv-pb">${esc(p.body.length > 140 ? p.body.slice(0, 138) + "…" : p.body)}</span>` : p.video ? `<span class="sv-pb">Vídeo</span>` : p.audio ? `<span class="sv-pb">Áudio</span>` : ""}</${ver ? "button" : "div"}>`;
}

/* ---------- janela de baixo, usada na tela de ver e no editor ---------- */
function stSheet(html, nome) {
  stSheetX(true); const b = document.createElement("div"); b.className = "hm-fwd"; b.innerHTML = `<div class="hm-fwdc" role="dialog" aria-modal="true" aria-label="${esc(nome)}">${html}</div>`;
  hmOvl().append(b); stPause("janela", true); const f = b.querySelector("input,textarea,button"); if (f && !/^(INPUT|TEXTAREA)$/.test(f.tagName)) f.focus({ preventScroll: true }); else if (f) f.focus(); return b;
}
function stSheetX(troca) { const b = document.querySelector(".hm-fwd"); if (!b) return false; b.remove(); if (hm.sc) { hm.sc.mopen = false; mdMusicStop(); if (!troca && typeof stEdUI === "function") stEdUI() } if (!troca) { if (!hm.sv && !hm.ed) hmCloseOvl(); else stPause("janela", false) } return true }
const stFecha = t => `<button class="btn ghost" data-st="x">${t || "Fechar"}</button>`;

/* ---------- ver ---------- */
function hmOpenStory(uid, id) {
  const o = stOrder(), list = o.by[uid]; if (!list) { toast("Este story não está mais disponível."); return }
  const seen = stSeen(); let i = id ? list.findIndex(s => s.id === id) : list.findIndex(s => !seen.has(s.id)); if (i < 0) i = 0;
  const eu = uid === user.id;
  stAbre({ uid, list, i, order: eu || o.mudo.has(uid) ? [uid] : o.ids.filter(x => !o.mudo.has(x)), soNovos: !eu && o.novo(uid) });
}
function stAbre(v) { if (hm.sv) stSolta(hm.sv); hm.sv = { ps: new Set(), ...v }; if (document.hidden) hm.sv.ps.add("aba"); if (typeof musicPause === "function" && typeof bgm !== "undefined" && bgm.el && !bgm.el.paused) { hm.sv.bgm = true; musicPause() } hmShowStory() }
function stSolta(v) { if (v.an) { v.an.onfinish = null; v.an.cancel(); v.an = null } clearTimeout(v.lt); clearTimeout(v.mt); v.esp = false; if (typeof mdMusicStop === "function") mdMusicStop() }
const stAt = () => hm.sv && hm.sv.list[hm.sv.i];
function hmShowStory() {
  const v = hm.sv, s = stAt(); if (!v) return; if (!s) return hmStoryNextUser(); stSolta(v); stSheetX(true); v.ps.delete("janela"); v.ps.delete("dedo"); v.ps.delete("texto"); v.ps.delete("tecla"); v.pronto = false;
  const eu = s.user_id === user.id, w = hmWho(s.user_id), L = stLay(s), temTx = L.some(l => l.t === "tx" || l.t === "at"), midia = s.image || s.video, via = s.via && s.via !== s.user_id ? s.via : "";
  const tg = (s.tags || []).filter(t => t !== s.user_id && !L.some(l => l.t === "at" && l.id === t)), sub = [via ? `Repostado de ${esc(pName(hmWho(via)))}` : "", tg.length ? `com ${tg.map(t => esc(stNm(t))).join(", ")}` : "", s.music && s.music.title ? `🎵 ${esc(s.music.title)}` : ""].filter(Boolean).join(" · ");
  const cap = s.caption && !temTx ? s.caption : "", t = cap.length > 200 ? 5 : cap.length > 110 ? 6 : 7.4;
  hmOvl().innerHTML = `<div class="hm-sv${v.ps.size ? " paused" : ""}"><div class="sv-md"><div class="sv-fr" id="sv-fr"><div class="sv-bg" style="background:${midia ? "#000" : HM_BG[s.bg % HM_BG.length]}">${s.image ? `<img alt="Foto do story de ${esc(pName(w))}" draggable="false">` : ""}${s.video ? `<video class="hm-svid" playsinline preload="auto"></video>` : ""}${cap && !midia ? `<p class="sv-cap" style="font-size:${t}cqw">${esc(cap)}</p>` : ""}</div>
      <button class="hm-prevz" data-hm="sprev" aria-label="Anterior" tabindex="-1"></button><button class="hm-nextz" data-hm="snext" aria-label="Próximo" tabindex="-1"></button>
      <div class="sv-ly">${L.map((l, i) => stLayer(l, i, s)).join("")}</div><i class="sv-load" hidden></i>
      <div class="sv-top"><div class="hm-bars">${v.list.map((_, j) => `<i class="${j < v.i ? "done" : ""}"><b></b></i>`).join("")}</div>
        <div class="hm-svh">${hmAv(s.user_id, "sm")}<div class="sv-n"><b>${esc(v.hl || v.arq ? v.title : pName(w))}</b><span>${rel(s.created_at)}${s.audience === "close" ? ` <em class="sv-pt">${ic("star")}Melhores amigos</em>` : ""}</span>${sub ? `<span class="sv-sub">${sub}</span>` : ""}</div>${stBt("pausa", ic("pause"), "Pausar", ` aria-pressed="false"`)}${stBt("mais", "⋯", "Mais opções")}<button class="iconbtn" data-hm="close" aria-label="Fechar">${ic("x")}</button></div></div></div>
      ${v.order && v.order.length > 1 || v.list.length > 1 ? `<button class="sv-ar a" data-hm="sprev" aria-label="Story anterior">${ic("back")}</button><button class="sv-ar b" data-hm="snext" aria-label="Próximo story">${ic("back")}</button>` : ""}</div>
    <div class="sv-ft">${cap && midia ? `<p class="sv-leg">${esc(cap)}</p>` : ""}${stFoot(s, eu)}</div></div>`;
  if (!eu || !v.hl) { hmMarkSeen(s.id); hm.visto.add(s.id) }
  hmStoryView(s); if (stTem(s, "poll")) stVoto(s, null); stMidia(v, s); stPreload(v);
}
function stFoot(s, eu) {
  if (eu) { const n = (hm.sv2[s.id] || []).length, k = (hm.sl[s.id] || []).length, r = (hm.sa || {})[s.id] || 0; return `<div class="sv-own"><button class="hm-svw" data-hm="sviews" data-id="${s.id}">${stAtiv(n, k, r)}</button></div>` }
  const liked = (hm.sl[s.id] || []).includes(user.id), rp = (s.tags || []).includes(user.id) && s.audience !== "close" ? `<button class="hm-rp" data-hm="srepost"${hmReposted(s) ? " disabled" : ""}>${hmReposted(s) ? "Repostado no seu story" : "🔁 Repostar no meu story"}</button>` : "";
  return `${rp}<div class="hm-rx" data-emo>${ST_RX.map(r => `<button data-hm="srx" data-r="${r}" aria-label="Reagir com ${r}">${r}</button>`).join("")}</div>
    <div class="sv-re"><form class="hm-svr" id="hm-svr"><input id="hm-svi" maxlength="500" autocomplete="off" placeholder="Responder…" aria-label="Responder a ${esc(pName(hmWho(s.user_id)))}"><button class="hm-svs" aria-label="Enviar resposta">${ic("send")}</button></form>
    <button class="hm-svl${liked ? " on" : ""}" data-hm="slike" aria-pressed="${liked}" aria-label="Curtir">${ic("heart")}</button>${s.audience === "close" ? "" : `<button class="hm-svsh" data-hm="sfwd" aria-label="Encaminhar para um amigo">${ic("share")}</button>`}</div>`;
}
const stAtiv = (n, k, r) => `👁 <b>${n}</b> ${n === 1 ? "visualização" : "visualizações"}${k ? `, <b>${k}</b> ${k === 1 ? "curtida" : "curtidas"}` : ""}${r ? `, <b>${r}</b> ${r === 1 ? "resposta" : "respostas"}` : ""}`;
/* o tempo só começa a correr quando a foto ou o vídeo já apareceu */
function stMidia(v, s) {
  const fr = $("#sv-fr"), img = fr.querySelector(".sv-bg img"), vid = fr.querySelector("video"), ld = fr.querySelector(".sv-load"), aqui = () => hm.sv === v && stAt() === s && fr.isConnected;
  /* com música, a barra (e o vídeo) espera o som sair; se em 5 s ele não vier, o story segue assim mesmo */
  const anda = () => { if (!aqui() || !v.esp) return; v.esp = false; clearTimeout(v.lt); clearTimeout(v.mt); ld.hidden = true; if (vid) vidToca(); if (!v.ps.size) v.an.play() };
  const vai = ms => {
    if (!aqui() || v.pronto) return; v.pronto = true; clearTimeout(v.lt); ld.hidden = true;
    const b = fr.querySelectorAll(".hm-bars i b")[v.i]; v.an = b.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, fill: "forwards" }); v.an.onfinish = () => { if (aqui()) hmStoryNext() };
    if (s.music) { v.esp = true; v.an.pause(); v.lt = setTimeout(() => { if (aqui() && v.esp) ld.hidden = false }, 300); v.mt = setTimeout(anda, 5000); mdMusicPlay(s.music, vid ? .45 : .85, anda) } else if (vid) vidToca();
    if (v.ps.size) { v.an.pause(); if (typeof mdStoryPause === "function") mdStoryPause(true) }
  };
  const vidToca = () => {
    if (!vid.readyState || v.ps.size) return;
    vid.play().catch(() => { if (!aqui()) return; vid.muted = true; vid.play().catch(() => { }); if (!fr.querySelector(".md-unmute")) { const u = document.createElement("button"); u.className = "md-unmute"; u.textContent = "🔇 Toque para ouvir"; u.onclick = () => { vid.muted = false; vid.play().catch(() => { }); u.remove() }; fr.append(u) } });
  };
  if (s.music) mdMusicPrep(s.music);   // carrega junto com a foto, para o som sair logo
  const erro = () => { if (!aqui()) return; ld.hidden = true; fr.querySelector(".sv-bg").innerHTML = `<p class="sv-err">${vid ? "O vídeo" : "A foto"} não carregou. Confira a internet.<button class="btn sm" data-st="denovo">Tentar de novo</button></p>`; vai(8000) };
  if (!img && !vid) return vai(s.dur || s.music ? stDur(s) * 1000 : Math.max(ST_MS, Math.min(12000, (s.caption || "").length * 60)));
  v.lt = setTimeout(() => { if (aqui()) ld.hidden = false }, 300);
  if (img) { img.onload = () => vai(stDur(s) * 1000); img.onerror = erro; img.src = s.image; return }
  vid.onloadeddata = () => { if (aqui()) vai(Math.min(60, isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 15) * 1000) };
  vid.onwaiting = () => { if (aqui() && v.an) { ld.hidden = false; v.an.pause() } }; vid.onplaying = () => { if (aqui()) { if (v.esp) return; ld.hidden = true; if (v.an && !v.ps.size) v.an.play() } };
  vid.onerror = erro; vid.src = s.video;
}
/* deixa pronta a foto seguinte (e a primeira da próxima pessoa) */
function stPreload(v) { const o = v.order ? v.order[v.order.indexOf(v.uid) + 1] : null, n = v.list[v.i + 1] || (o && stOrder().by[o] || [])[0]; if (n && n.image) { const i = new Image(); i.src = n.image; hm.pre = i }
  if (n && n.music) { if (n.music.url) { const a = new Audio(); a.preload = "auto"; a.src = n.music.url; hm.preM = a } else if (n.music.yt && typeof slYtApi === "function") slYtApi().catch(() => { }) } }
/* pausa por motivo: só volta quando nenhum motivo sobrou (dedo na tela, janela aberta, escrevendo, aba escondida) */
function stPause(m, on) {
  const v = hm.sv; if (!v) return; const era = v.ps.size > 0; on ? v.ps.add(m) : v.ps.delete(m); const ja = v.ps.size > 0; if (era === ja) return;
  const e = $(".hm-sv"); if (e) e.classList.toggle("paused", ja); if (v.an) ja ? v.an.pause() : v.esp || v.an.play(); if (v.pronto && typeof mdStoryPause === "function") mdStoryPause(ja); if (v.esp) { const x = $(".hm-svid"); if (x) x.pause() }
}
/* botão de pausar (e a tecla espaço): vale até a pessoa continuar ou trocar de story */
function stPausaBt() { const v = hm.sv; if (!v) return; const on = !v.ps.has("tecla"); stPause("tecla", on); const b = $('.hm-svh [data-st="pausa"]'); if (b) { b.innerHTML = ic(on ? "play" : "pause"); b.setAttribute("aria-pressed", on); b.title = on ? "Continuar" : "Pausar"; b.setAttribute("aria-label", b.title) } }
const hmStoryPause = on => stPause("fora", on);   // usado pela janela de denúncia
function hmStoryNext() { const v = hm.sv; if (!v) return; if (v.i + 1 < v.list.length) { v.i++; hmShowStory() } else hmStoryNextUser() }
function hmStoryNextUser(auto = true) {
  const v = hm.sv; if (!v) return; if (!v.order) return hmCloseOvl();
  const { by, novo } = stOrder(), resto = v.order.slice(v.order.indexOf(v.uid) + 1).filter(u => by[u]), u = auto && v.soNovos ? resto.find(novo) : resto[0]; if (!u) return hmCloseOvl();
  const seen = stSeen(), l = by[u]; v.uid = u; v.list = l; v.i = Math.max(0, l.findIndex(s => !seen.has(s.id))); hmShowStory();
}
function stPrevUser(fim) { const v = hm.sv; if (!v) return; const { by } = stOrder(), a = v.order ? v.order.slice(0, v.order.indexOf(v.uid)).filter(u => by[u]).pop() : null; if (!a) { v.i = 0; return hmShowStory() } v.uid = a; v.list = by[a]; v.i = fim ? v.list.length - 1 : 0; hmShowStory() }
function hmStoryPrev() { const v = hm.sv; if (!v) return; if (v.i > 0) { v.i--; hmShowStory() } else stPrevUser(true) }

/* dedo na tela: toque avança ou volta, segurar pausa, arrastar para o lado troca de pessoa, para baixo fecha, para cima responde */
let stG = null, stGFim = 0;
document.addEventListener("pointerdown", e => {
  const z = hm.sv && e.target.closest && e.target.closest(".hm-prevz,.hm-nextz"); if (!z || e.button) return;
  const i = $("#hm-svi"), foco = i && document.activeElement === i; if (foco) i.blur();   // escrevendo: o primeiro toque só fecha o teclado e guarda o texto
  stG = { x: e.clientX, y: e.clientY, foco, t: setTimeout(() => { if (stG) { stG.seg = true; stPause("dedo", true); const s = $(".hm-sv"); if (s) s.classList.add("segura") } }, 220) };
});
document.addEventListener("pointermove", e => { if (!stG) return; const dx = e.clientX - stG.x, dy = e.clientY - stG.y; if (Math.abs(dx) > 12 || Math.abs(dy) > 12) stG.mov = true });
function stGEnd(e) {
  if (!stG) return; const g = stG, dx = e.clientX - g.x, dy = e.clientY - g.y; stG = null; clearTimeout(g.t); const s = $(".hm-sv"); if (s) s.classList.remove("segura"); stPause("dedo", false);
  if (g.seg || g.mov || g.foco) stGFim = Date.now(); if (e.type === "pointercancel" || !g.mov) return;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3) dx < 0 ? hmStoryNextUser(false) : stPrevUser(false);
  else if (dy > 90 && dy > Math.abs(dx)) hmCloseOvl();
  else if (dy < -70 && -dy > Math.abs(dx)) { const i = $("#hm-svi"), a = $(".hm-svw"); if (i) i.focus(); else if (a) a.click() }
}
document.addEventListener("pointerup", stGEnd); document.addEventListener("pointercancel", stGEnd);
document.addEventListener("click", e => { if (Date.now() - stGFim < 350 && e.target.closest && e.target.closest(".hm-prevz,.hm-nextz")) { stGFim = 0; e.preventDefault(); e.stopPropagation() } }, true);
document.addEventListener("contextmenu", e => { if (hm.sv && e.target.closest && e.target.closest("#sv-fr")) e.preventDefault() });
/* teclado do celular: a tela do story acompanha a parte visível, para o campo não ficar escondido */
if (window.visualViewport) { const f = () => { const o = $("#hm-ovl"), q = window.visualViewport; if (!o) return; const k = (hm.sv || hm.ed) && innerHeight - q.height > 120; o.style.height = k ? q.height + "px" : ""; o.style.top = k ? q.offsetTop + "px" : ""; o.style.bottom = k ? "auto" : "" }; window.visualViewport.addEventListener("resize", f); window.visualViewport.addEventListener("scroll", f) }

/* ---------- curtir, responder, reagir, encaminhar ---------- */
async function hmStoryView(s) {
  if (s.user_id === user.id) { hmStoryStats([s.id]); return }
  if (hm.sv2["me:" + s.id]) return; hm.sv2["me:" + s.id] = 1;
  sb.from("story_views").insert({ story_id: s.id }).then(() => { }, () => { });
  const r = await sb.from("story_likes").select("story_id,user_id").eq("story_id", s.id);
  if (!r.error) { hm.sl[s.id] = (r.data || []).map(x => x.user_id); const b = $(".hm-svl"), a = stAt(); if (b && a && a.id === s.id) { const on = hm.sl[s.id].includes(user.id); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on) } }
}
async function hmStoryStats(ids) {
  const [v, l, a] = await Promise.all([sb.from("story_views").select("*").in("story_id", ids), sb.from("story_likes").select("story_id,user_id").in("story_id", ids), hm.cap ? sb.from("story_answers").select("*").in("story_id", ids).order("created_at") : { error: 1 }]);
  hm.sa = hm.sa || {}; hm.sar = hm.sar || {};
  for (const id of ids) { if (!v.error) hm.sv2[id] = (v.data || []).filter(x => x.story_id === id); if (!l.error) hm.sl[id] = (l.data || []).filter(x => x.story_id === id).map(x => x.user_id); if (!a.error) { hm.sar[id] = (a.data || []).filter(x => x.story_id === id); hm.sa[id] = hm.sar[id].length } }
  const b = $(".hm-svw"); if (b && ids.includes(b.dataset.id)) { const id = b.dataset.id; b.innerHTML = stAtiv((hm.sv2[id] || []).length, (hm.sl[id] || []).length, hm.sa[id] || 0) }
}
const stVoa = e => { const o = $("#sv-fr"); if (!o) return; const h = document.createElement("span"); h.className = "hm-heart"; h.dataset.emo = "1"; h.textContent = e; o.append(h); setTimeout(() => h.remove(), 900) };
async function hmStoryLike() {
  const s = stAt(); if (!s) return; const L = hm.sl[s.id] = hm.sl[s.id] || [], on = !L.includes(user.id), poe = x => { const i = L.indexOf(user.id); if (x && i < 0) L.push(user.id); if (!x && i >= 0) L.splice(i, 1); const b = $(".hm-svl"); if (b && stAt() === s) { b.classList.toggle("on", x); b.setAttribute("aria-pressed", x) } };
  poe(on); if (on) stVoa("❤️");
  const r = on ? await sb.from("story_likes").insert({ story_id: s.id }) : await sb.from("story_likes").delete().eq("story_id", s.id).eq("user_id", user.id);
  if (r.error && !/duplicate/i.test(r.error.message || "")) { poe(!on); toast("Não deu para curtir agora.") }
}
const hmStoryMark = (s, k) => `⟦story:${s.id}|${k}⟧`;
async function hmStorySend(to, s, text, kind) {
  const owner = pName(hmWho(s.user_id)), cap = (s.caption || "").slice(0, 60);
  const head = kind === "f" ? `📤 Te encaminhei um story de ${owner}${cap ? `: “${cap}”` : ""}` : kind === "t" ? `🏷️ Te marquei no meu story${cap ? ` (“${cap}”)` : ""}.${s.audience === "close" ? "" : " Abra para repostar!"}` : kind.startsWith("x:") ? `${kind.slice(2)} Reagiu ao seu story` : `↩️ Respondeu ao seu story${cap ? ` (“${cap}”)` : ""}`;
  const body = `${head}${text ? `\n${text}` : ""} ${hmStoryMark(s, kind)}`.slice(0, 1000);
  const { error } = await sb.from("messages").insert({ recipient: to, body });
  return !error;
}
async function hmStoryReply(text, kind = "r") {
  const s = stAt(); if (!s) return; if (hateCheck(text)) { toast(HATE_MSG); return false }
  const ok = await hmStorySend(s.user_id, s, text, kind); if (!ok) toast("Não foi possível enviar agora."); else toast(kind === "r" ? "Resposta enviada no chat." : "Reação enviada.");
  if (ok && kind !== "r" && hm.cap) sb.rpc("story_reagir", { p_story: s.id, p_rx: kind.slice(2) }).then(() => { }, () => { });
  return ok;
}
async function stVoto(s, opt) {
  try { const r = await sb.rpc("story_votar", { p_story: s.id, p_opt: opt }); if (r.error) { if (opt !== null) toast("Não foi possível votar agora."); return } hm.vt[s.id] = r.data } catch (e) { return }
  if (stAt() !== s) return; const L = stLay(s), i = L.findIndex(l => l.t === "poll"), e = document.querySelector(`#sv-fr [data-l="${i}"]`); if (e) e.outerHTML = stLayer(L[i], i, s);
}
const hmReposted = s => hm.stories.some(x => x.user_id === user.id && x.via === s.user_id && x.caption === s.caption && x.image === s.image && x.video === (s.video || null));
async function hmRepost() {
  const s = stAt(); if (!s || !(s.tags || []).includes(user.id) || hmReposted(s)) return; const b = $(".hm-rp"); if (b) { b.disabled = true; b.textContent = "Repostando…" }
  const { data, error } = await sb.from("stories").insert({ image: s.image, caption: s.caption, bg: s.bg, via: s.user_id, ...(s.video ? { video: s.video } : {}), ...(s.music ? { music: s.music } : {}), ...(s.layers ? { layers: s.layers } : {}), ...(s.dur ? { dur: s.dur } : {}) }).select().single();
  if (error) { if (b) { b.disabled = false; b.textContent = "🔁 Repostar no meu story" } toast("Não foi possível repostar. O story original pode ter vencido."); return }
  hm.stories.push(data); toast("Repostado no seu story por 24 horas."); if (b) b.textContent = "Repostado no seu story";
}
function hmStoryForward() {
  const s = stAt(); if (!s) return; const fs = stFr().filter(id => id !== s.user_id);
  stSheet(`<h4>Encaminhar para</h4>${fs.length ? `<div class="mg-inv">${fs.map(id => { const p = pOf(id); return `<button class="mg-inv-r" data-st="manda:${id}"><span class="av xs">${avatar(p.avatar)}</span><span>${esc(pName(p))}</span><b>Enviar</b></button>` }).join("")}</div>` : `<p class="muted">Você ainda não tem outros amigos para encaminhar.</p>`}${stFecha()}`, "Encaminhar story");
}
async function hmStoryViewers(id) {
  const s = stAt(), b = stSheet(`<p class="muted">Carregando…</p>${stFecha()}`, "Atividade do story"); await hmStoryStats([id]);
  const vw = hm.sv2[id] || [], lk = new Set(hm.sl[id] || []), an = (hm.sar || {})[id] || [], poll = s && stTem(s, "poll"); let vt = {};
  if (poll && hm.cap) try { const r = await sb.from("story_votes").select("user_id,opt").eq("story_id", id); (r.data || []).forEach(x => vt[x.user_id] = x.opt) } catch (e) { }
  await loadProfiles([...vw, ...an].map(x => x.user_id)); if (!b.isConnected) return;
  const nota = x => (x.rx ? 2 : 0) + (lk.has(x.user_id) ? 1 : 0), quem = (u, c, d) => `<div class="mg-inv-r"><span class="av xs">${avatar(hmWho(u).avatar)}</span><span class="sv-q"><b>${esc(pName(hmWho(u)))}</b><small>${c}</small></span><span class="sv-qr" data-emo>${d}</span></div>`;
  b.firstChild.innerHTML = `<h4>Atividade</h4><div class="mg-inv">${an.length ? `<h5>Respostas (${an.length})</h5>${an.map(a => quem(a.user_id, esc(a.body), "")).join("")}` : ""}<h5>Quem viu (${vw.length})</h5>${vw.length ? vw.sort((a, b) => nota(b) - nota(a) || new Date(b.created_at) - new Date(a.created_at)).map(x => quem(x.user_id, `${x.created_at ? rel(x.created_at) : ""}${vt[x.user_id] !== undefined && poll ? `, votou em ${esc(poll.o[vt[x.user_id]] || "")}` : ""}`, `${x.rx ? esc(x.rx) : ""}${lk.has(x.user_id) ? "❤️" : ""}`)).join("") : `<p class="muted">Ninguém viu ainda.</p>`}</div>${stFecha()}`;
}
/* menu ⋯ */
function stMais() {
  const v = hm.sv, s = stAt(); if (!s) return; const eu = s.user_id === user.id, L = (a, i, t, c = "") => `<button class="sv-mi ${c}" data-st="${a}">${ic(i)}<span>${t}</span></button>`;
  stSheet(`${eu && hm.cap ? s.highlight ? L("destira", "star", "Tirar do destaque") : L("destaque", "star", "Adicionar aos destaques") : ""}${eu && v.hl ? L("destedita:" + v.hl, "pencil", "Editar destaque") : ""}
    ${!eu && isFriend(s.user_id) ? L("perfil:" + s.user_id, "user", "Ver perfil") + L("mudo:" + s.user_id, "bell", stMudos().includes(s.user_id) ? `Voltar a mostrar os stories de ${esc(pName(hmWho(s.user_id)))}` : `Silenciar os stories de ${esc(pName(hmWho(s.user_id)))}`) : ""}
    ${eu ? "" : `<button class="sv-mi" data-rep="story" data-id="${s.id}">${ic("flag")}<span>Denunciar</span></button>`}${eu || hmAdm ? L("apaga", "trash", "Apagar story", "bad") : ""}${stFecha("Cancelar")}`, "Opções do story");
}
async function hmDelStory(b) {
  const v = hm.sv, s = stAt(); if (!s) return; if (b && !b.dataset.ok) { b.dataset.ok = 1; b.querySelector("span").textContent = "Toque de novo para apagar"; return } if (b) b.disabled = true;
  if (s.highlight && s.user_id === user.id) await sb.rpc("destaque_tirar", { p_story: s.id });
  const { data, error } = await sb.from("stories").delete().eq("id", s.id).select("id"); if (error || !data || !data.length) { toast("Não foi possível apagar."); stSheetX(); return }
  if (s.user_id === user.id) [s.image, s.video].forEach(u => { if (u) hmRemoveFile(u) }); hm.stories = hm.stories.filter(x => x.id !== s.id); delete hm.hl[s.user_id]; v.list = v.list.filter(x => x.id !== s.id); toast("Story apagado.");
  stSheetX(true); if (!v.list.length) hmCloseOvl(); else { v.i = Math.min(v.i, v.list.length - 1); hmShowStory() }
}
async function stMudo(id) {
  const m = stMudos(), on = !m.includes(id), l = on ? [...m, id] : m.filter(x => x !== id); if (profile) profile.settings = { ...(profile.settings || {}), smute: l }; try { await saveProfile({ settings: profile.settings }) } catch (e) { }
  toast(on ? "Os stories desta pessoa vão para o fim da barra e não passam sozinhos." : "Os stories desta pessoa voltaram ao normal."); on ? hmCloseOvl() : stSheetX();
}
/* cartão do story dentro do chat */
function hmStoryMsg(body, mine) {
  const m = /⟦story:([0-9a-z-]+)\|([^⟧]+)⟧/i.exec(body || ""); if (!m) return null; const id = m[1];
  const s = hm.stories.find(x => x.id === id) || hm.sq[id], txt = (typeof msgPlain === "function" ? msgPlain(body) : body).split("\n"), head = txt.shift(), rest = txt.join("\n");
  if (s === undefined) stBusca(id);
  const no = t => `<span class="hm-smth gone">${t}</span>`, thumb = s ? stThumb(s) : no(s === null ? "Story expirado" : "…");
  return `<button class="hm-smsg" data-smsg="${id}" ${s ? `data-st="msg:${id}"` : "disabled"}>${thumb}<span><small>${esc(head || "")}</small>${rest ? `<b>${esc(rest)}</b>` : ""}</span></button>`;
}
const stThumb = s => s.image ? `<img src="${esc(s.image)}" alt="" loading="lazy">` : s.video ? `<video src="${esc(s.video)}#t=0.3" muted playsinline preload="metadata"></video>` : `<span class="hm-smth" style="background:${HM_BG[(s.bg | 0) % HM_BG.length]}">${esc((s.caption || "").slice(0, 40))}</span>`;
/* o chat pode abrir antes do feed: busca no banco os stories citados e completa os cartões */
let stBq = null;
function stBusca(id) {
  if (stBq) { stBq.add(id); return } stBq = new Set([id]);
  setTimeout(async () => {
    const ids = [...stBq]; stBq = null; let r = { error: 1 }; try { r = await sb.from("stories").select("*").in("id", ids) } catch (e) { } if (r.error) return;
    for (const i of ids) { const s = (r.data || []).find(x => x.id === i) || null; hm.sq[i] = s && (s.highlight || new Date(s.expires_at) > Date.now()) ? s : null; document.querySelectorAll(`[data-smsg="${CSS.escape(i)}"]`).forEach(e => { const t = e.firstElementChild; if (hm.sq[i]) { e.disabled = false; e.dataset.st = "msg:" + i; t.outerHTML = stThumb(hm.sq[i]) } else t.textContent = "Story expirado" }) }
  }, 60);
}
function stMsg(id) { const s = hm.stories.find(x => x.id === id); if (s) return hmOpenStory(s.user_id, id); const q = hm.sq[id]; if (q) stAbre({ uid: q.user_id, list: [q], i: 0, order: null }) }

/* ---------- destaques do perfil ---------- */
const stHl = uid => `<div class="st-hl" data-sthl="${uid}"></div>`;
async function stHlFill() {
  for (const e of document.querySelectorAll("[data-sthl]")) {
    const uid = e.dataset.sthl, eu = uid === user.id; if (hm.cap === null) await stCap(); if (!hm.cap) return;
    let h = hm.hl[uid]; if (!h || Date.now() - h.at > 60e3) {
      const [a, b] = await Promise.all([sb.from("story_highlights").select("*").eq("user_id", uid).order("created_at"), sb.from("stories").select("*").eq("user_id", uid).order("created_at", { ascending: true })]); if (a.error || b.error) return;
      const all = b.data || []; h = hm.hl[uid] = { at: Date.now(), l: (a.data || []).map(x => ({ ...x, s: all.filter(y => y.highlight === x.id) })).filter(x => x.s.length || eu) };
    }
    const el = document.querySelector(`[data-sthl="${uid}"]`); if (!el || (!h.l.length && !eu)) continue;
    el.innerHTML = `<div class="hm-stories" aria-label="Destaques">${eu ? `<button class="hm-st" data-st="desnovo"><span class="hm-ring novo">${ic("plus")}</span><span class="hm-sn">Destaque</span></button>` : ""}${eu ? `<button class="hm-st" data-st="arquivo"><span class="hm-ring novo">${ic("clock")}</span><span class="hm-sn">Arquivo</span></button>` : ""}${h.l.map(x => `<button class="hm-st dst" data-st="desver:${x.id}|${uid}"><span class="hm-ring"><span class="st-cv">${x.s[0] ? stThumb(x.s[0]) : ""}</span></span><span class="hm-sn">${esc(x.title)}</span></button>`).join("")}</div>`;
  }
}
function stDesVer(id, uid) { const h = hm.hl[uid] && hm.hl[uid].l.find(x => x.id === id); if (!h) return; if (!h.s.length) return stDesEdita(id); stAbre({ uid, list: h.s, i: 0, order: null, hl: id, title: h.title }) }
/* criar ou editar: nome e quais stories entram (os do ar, os do arquivo e os que já estão no destaque) */
async function stDesEdita(id, pre) {
  delete hm.hl[user.id]; const [a, b] = await Promise.all([sb.from("story_highlights").select("*").eq("user_id", user.id).order("created_at"), sb.from("stories").select("*").eq("user_id", user.id).order("created_at", { ascending: false })]);
  if (a.error || b.error) { toast("Não foi possível abrir os destaques agora."); return } const h = id && (a.data || []).find(x => x.id === id), L = (b.data || []).filter(s => !s.highlight || (h && s.highlight === h.id)).slice(0, 80);
  if (!hm.sv && !hm.ed) hmOvl().innerHTML = "";
  if (!L.length) { stSheet(`<h4>Destaques</h4><p>Destaque mantém um story no seu perfil. Publique um story e volte aqui para escolher.</p><div class="sv-ac">${stFecha()}<button class="btn" data-hm="newstory">Criar story</button></div>`, "Destaques"); return }
  stSheet(`<h4>${h ? "Editar destaque" : "Novo destaque"}</h4><input type="text" id="st-dn" maxlength="24" placeholder="Nome (ex.: X4)" aria-label="Nome do destaque" value="${h ? esc(h.title) : ""}"><div class="st-pk">${L.map(s => { const on = h ? s.highlight === h.id : s.id === pre; return `<button data-st="desmarca" data-id="${s.id}" aria-pressed="${on}" aria-label="Story de ${rel(s.created_at)}">${stThumb(s)}<i>${ic("check")}</i></button>` }).join("")}</div>
    <div class="sv-ac">${h ? `<button class="btn danger" data-st="desapaga:${h.id}">Apagar</button>` : stFecha("Cancelar")}<button class="btn" data-st="dessalva:${h ? h.id : ""}">Salvar</button></div>`, "Destaque");
}
async function stDesSalva(id, b) {
  const t = $("#st-dn").value.trim(), ids = [...document.querySelectorAll('.st-pk [aria-pressed="true"]')].map(x => x.dataset.id); if (!t) { toast("Dê um nome ao destaque."); return } if (!ids.length) { toast("Escolha pelo menos um story."); return } if (hateCheck(t)) { toast(HATE_MSG); return }
  b.disabled = true; const { error } = await sb.rpc("destaque_salvar", { p_id: id || null, p_title: t, p_stories: ids }); if (error) { b.disabled = false; toast(/limite/.test(error.message || "") ? "Você já tem 20 destaques." : "Não foi possível salvar o destaque."); return }
  toast("Destaque salvo no seu perfil."); stDesFim();
}
async function stDesFim() { delete hm.hl[user.id]; if (hm.sv && hm.sv.arq) { const r = await sb.from("stories").select("id,highlight").in("id", hm.sv.list.map(x => x.id)); (r.data || []).forEach(x => { const y = hm.sv.list.find(z => z.id === x.id); if (y) y.highlight = x.highlight }); stSheetX() } else if (hm.sv && !hm.sv.hl) { const r = await stQuery(); if (!r.error) { const m = new Map((r.data || []).map(x => [x.id, x])); hm.stories.forEach(x => { if (m.has(x.id)) x.highlight = m.get(x.id).highlight }) } stSheetX() } else hmCloseOvl(); stHlFill() }
async function stDesUm(s) {   // pelo menu do story: escolher um destaque que já existe ou criar
  const r = await sb.from("story_highlights").select("*").eq("user_id", user.id).order("created_at"); if (r.error) { toast("Não foi possível abrir os destaques agora."); return } if (!(r.data || []).length) return stDesEdita(null, s.id);
  stSheet(`<h4>Adicionar ao destaque</h4><div class="mg-inv">${r.data.map(x => `<button class="mg-inv-r" data-st="despoe:${x.id}"><span>${esc(x.title)}</span></button>`).join("")}<button class="mg-inv-r" data-st="desnovo:${s.id}">${ic("plus")}<span>Novo destaque</span></button></div>${stFecha("Cancelar")}`, "Adicionar ao destaque");
}
async function stDesPoe(id) {
  const s = stAt(), r = await sb.from("stories").select("id").eq("highlight", id), t = await sb.from("story_highlights").select("title").eq("id", id).maybeSingle(); if (!s || r.error || !t.data) return;
  const { error } = await sb.rpc("destaque_salvar", { p_id: id, p_title: t.data.title, p_stories: [...(r.data || []).map(x => x.id), s.id] }); if (error) { toast("Não foi possível adicionar."); return } toast("Adicionado ao destaque."); stDesFim();
}

/* ---------- melhores amigos ---------- */
async function stPertoLoad() { if (hm.perto) return hm.perto; const r = await sb.from("close_friends").select("friend"); hm.perto = new Set(r.error ? [] : (r.data || []).map(x => x.friend)); return hm.perto }
async function stPertoUI() {
  await stPertoLoad(); const fs = stFr();
  stSheet(`<h4>Melhores amigos</h4><p class="muted">Só você vê esta lista. Ninguém é avisado quando entra ou sai.</p>${fs.length ? `<div class="mg-inv">${fs.map(id => `<button class="mg-inv-r" role="switch" data-st="perto:${id}" aria-checked="${hm.perto.has(id)}"><span class="av xs">${avatar(pOf(id).avatar)}</span><span>${esc(pName(pOf(id)))}</span><i class="st-ck">${ic("check")}</i></button>`).join("")}</div>` : `<p class="muted">Você ainda não tem amigos no site.</p>`}<button class="btn" data-st="pertook">Pronto</button>`, "Melhores amigos");
}
async function stPertoTog(id, b) {
  const on = !hm.perto.has(id); on ? hm.perto.add(id) : hm.perto.delete(id); b.setAttribute("aria-checked", on);
  const r = on ? await sb.from("close_friends").insert({ friend: id }) : await sb.from("close_friends").delete().eq("user_id", user.id).eq("friend", id);
  if (r.error && r.error.code !== "23505") { on ? hm.perto.delete(id) : hm.perto.add(id); b.setAttribute("aria-checked", !on); toast("Não foi possível salvar agora.") }
}
/* tocar numa reação ou em enviar não tira o foco do campo antes da hora (a faixa sumiria debaixo do dedo) */
document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest(".hm-rx button,.hm-svs")) e.preventDefault() });
document.addEventListener("mousedown", e => { if (e.target.closest && e.target.closest(".hm-rx button,.hm-svs")) e.preventDefault() });
