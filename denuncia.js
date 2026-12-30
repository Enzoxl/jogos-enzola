/* ===== Denúncias de posts, stories e comentários + fila do admin ===== */
const REP_MOTIVOS = [["ofensa", "😡 Ofensivo ou discurso de ódio"], ["improprio", "🔞 Conteúdo impróprio"], ["spam", "📢 Spam ou golpe"], ["pessoal", "🔒 Expõe dados de alguém"], ["outro", "✏️ Outro motivo"]];
const rep = { open: null, list: [], busy: false };

function repOvl(html) {
  let b = $("#rep-ovl"); if (!b) { b = document.createElement("div"); b.id = "rep-ovl"; b.className = "rep-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); document.body.append(b) }
  b.innerHTML = `<div class="rep-box panel"><button class="iconbtn rep-x" data-repx aria-label="Fechar">${ic("x")}</button>${html}</div>`; return b;
}
function repClose() { const b = $("#rep-ovl"); if (b) b.remove(); if (rep.wasStory && typeof hmStoryPause === "function") hmStoryPause(false); rep.wasStory = false }

function repTarget(kind, id, pid) {
  if (kind === "post") { const p = hmP(id); return p && { owner: p.user_id, preview: { body: (p.body || "").slice(0, 600), image: p.image || null, video: p.video || null, audio: p.audio || null } } }
  if (kind === "comment") { const c = ((hm.comments || {})[pid] || []).find(x => x.id === id); return c && { owner: c.user_id, preview: { body: (c.body || "").slice(0, 600), post_id: pid } } }
  if (kind === "story") { const s = (hm.stories || []).find(x => x.id === id) || (hm.sv && hm.sv.list.find(x => x.id === id)); return s && { owner: s.user_id || (hm.sv && hm.sv.uid), preview: { caption: (s.caption || "").slice(0, 600), image: s.image || null, video: s.video || null } } }
}

function repOpen(kind, id, pid) {
  const t = repTarget(kind, id, pid); if (!t) { toast("Não achei esse conteúdo."); return }
  if (kind === "story" && hm.sv) { hmStoryPause(true); rep.wasStory = true }
  rep.open = { kind, id, pid, ...t };
  const nome = { post: "publicação", story: "story", comment: "comentário" }[kind];
  repOvl(`<h3>🚩 Denunciar ${nome}</h3><p class="muted">A denúncia é anônima para quem postou. Só o administrador vê quem denunciou.</p>
    <div class="rep-mot">${REP_MOTIVOS.map(([k, l], i) => `<label class="rep-op"><input type="radio" name="rep-m" value="${k}" ${i ? "" : "checked"}><span>${l}</span></label>`).join("")}</div>
    <textarea id="rep-txt" rows="2" maxlength="250" placeholder="Conte o que aconteceu (opcional)"></textarea>
    <div class="rep-act"><button class="btn ghost" data-repx>Cancelar</button><button class="btn" data-repsend>Enviar denúncia</button></div>`);
}

async function repSend() {
  const o = rep.open; if (!o || rep.busy) return;
  const m = ($("#rep-ovl input[name=rep-m]:checked") || {}).value || "outro", txt = ($("#rep-txt") || {}).value || "";
  const reason = (REP_MOTIVOS.find(x => x[0] === m) || ["", "Outro"])[1].replace(/^\S+\s/, "") + (txt.trim() ? ": " + txt.trim() : "");
  rep.busy = true;
  const { error } = await sb.from("reports").insert({ kind: o.kind, target: o.id, owner: o.owner, reason: reason.slice(0, 300), preview: o.preview });
  rep.busy = false;
  if (error && !/duplicate|unique/i.test(error.message || "")) { toast("Não deu para enviar a denúncia."); return }
  repClose(); toast(error ? "Você já tinha denunciado isso. Obrigado!" : "Denúncia enviada. Obrigado por avisar!");
}

/* ---------- fila do admin ---------- */
async function repLoad() {
  if (!hmAdm || !sb) return;
  const { data, error } = await sb.from("reports").select("*").eq("status", "aberto").order("created_at", { ascending: false }).limit(100);
  if (error) return; rep.list = data || [];
  const n = $("#rep-ban-n"); if (n && rep.list.length) n.textContent = rep.list.length; else if (n) n.closest(".rep-ban").remove(); else if (rep.list.length && tab === "inicio") renderHome();
  if ($("#rep-ovl .rep-q")) repQueue();
}
function repBanner() {
  if (!hmAdm) return "";
  if (!rep.loadedAt || Date.now() - rep.loadedAt > 60000) { rep.loadedAt = Date.now(); setTimeout(repLoad, 50) }
  if (!rep.list.length) return "";
  return `<button class="rep-ban panel" data-repq>🚩 <b><span id="rep-ban-n">${rep.list.length}</span> denúncia${rep.list.length > 1 ? "s" : ""} esperando você</b><span class="muted">Toque para revisar</span></button>`;
}
function repPrev(r) {
  const p = r.preview || {}, who = typeof pName === "function" && typeof hmWho === "function" ? pName(hmWho(r.owner)) : "alguém";
  const by = typeof pName === "function" && typeof hmWho === "function" ? pName(hmWho(r.reporter)) : "";
  const kind = { post: "Publicação", story: "Story", comment: "Comentário", message: "Mensagem" }[r.kind] || r.kind;
  return `<div class="rep-it" data-rid="${r.id}"><div class="rep-h"><b>${kind}</b> de <b>${esc(who)}</b><span class="muted"> · ${typeof rel === "function" ? rel(r.created_at) : ""}</span></div>
    <p class="rep-why">🚩 ${esc(r.reason)}${by ? `<span class="muted"> — denunciado por ${esc(by)}</span>` : ""}</p>
    <div class="rep-pv">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ""}${p.video ? `<video src="${esc(p.video)}" controls preload="metadata"></video>` : ""}${p.audio ? `<audio src="${esc(p.audio)}" controls preload="none"></audio>` : ""}${p.body || p.caption ? `<p>${esc(p.body || p.caption)}</p>` : ""}</div>
    <div class="rep-act"><button class="btn ghost sm" data-repign="${r.id}">Ignorar</button><button class="btn danger sm" data-repdel="${r.id}">${ic("trash")}Apagar conteúdo</button></div></div>`;
}
function repQueue() {
  repOvl(`<h3>🚩 Denúncias abertas</h3><div class="rep-q">${rep.list.length ? rep.list.map(repPrev).join("") : `<p class="muted">Nenhuma denúncia aberta. Tudo em paz por aqui. 🦛</p>`}</div>`);
}
async function repResolve(id, apagar) {
  const r = rep.list.find(x => x.id === id); if (!r || rep.busy) return; rep.busy = true;
  try {
    if (apagar) {
      const tb = { post: "posts", story: "stories", comment: "post_comments" }[r.kind];
      if (tb) { const { error } = await sb.from(tb).delete().eq("id", r.target); if (error) { toast("Não consegui apagar: " + error.message); return } }
      if (r.kind === "post" && hm.posts) hm.posts = hm.posts.filter(x => x.id !== r.target);
      if (r.kind === "story" && hm.stories) hm.stories = hm.stories.filter(x => x.id !== r.target);
      if (r.kind === "comment" && hm.comments) Object.keys(hm.comments).forEach(k => hm.comments[k] = hm.comments[k].filter(c => c.id !== r.target));
    }
    // fecha todas as denúncias do mesmo conteúdo
    await sb.from("reports").update({ status: apagar ? "apagado" : "ignorado" }).eq("kind", r.kind).eq("target", r.target).eq("status", "aberto");
    rep.list = rep.list.filter(x => !(x.kind === r.kind && x.target === r.target));
    toast(apagar ? "Conteúdo apagado." : "Denúncia ignorada."); if ($("#rep-ovl .rep-q")) repQueue(); if (typeof mzDen === "function" && tab === "moderacao") mzDen(); if (tab === "inicio") renderHome();
  } finally { rep.busy = false }
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-rep],[data-repx],[data-repsend],[data-repq],[data-repign],[data-repdel]"); if (!b || !user) return;
  if (b.dataset.rep) { e.preventDefault(); e.stopPropagation(); repOpen(b.dataset.rep, b.dataset.id, b.dataset.p) }
  else if (b.hasAttribute("data-repx")) repClose();
  else if (b.hasAttribute("data-repsend")) repSend();
  else if (b.hasAttribute("data-repq")) location.hash = "moderacao/denuncias";
  else if (b.dataset.repign) repResolve(b.dataset.repign, false);
  else if (b.dataset.repdel) repResolve(b.dataset.repdel, true);
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#rep-ovl")) { e.stopPropagation(); repClose() } }, true);
