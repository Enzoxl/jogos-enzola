/* ===== Editar perfil: pacotes (avatar + banner) da loja, personagens e prêmios, tudo num lugar só ===== */
const PK_TABS = [["todos", "Todos"], ["hip", "Hipopótamos"], ["chr", "Personagens"], ["ico", "Ícones"], ["ban", "Banners"], ["premios", "Prêmios"]];
function packList() {
  try { lg = lg || lgLoad() } catch (e) { }
  const out = [];
  if (typeof REWARDS !== "undefined") for (const [k, R] of Object.entries(REWARDS)) {
    const has = typeof rewardsHas === "function" && rewardsHas(k);
    out.push({ t: "reward", id: k, name: R.name, av: R.avatar, ban: R.banner, cat: "premios", has, how: "Acerte as 20 no Show do Enzolão" });
  }
  if (typeof LG_SKINS !== "undefined") for (const s of LG_SKINS) {
    const has = typeof skinHas === "function" && skinHas(s.id), cat = s.kind === "chr" ? "chr" : s.group ? "premios" : "hip";
    out.push({ t: "skin", id: s.id, name: s.name, av: skinAvatarSrc(s.id), ban: `loja/b-${s.id}.webp`, cat, has, how: s.group ? s.lock : s.price ? `${preco(s.price)} moedas na Loja` : "" });
  }
  if (typeof LG_ITENS !== "undefined") for (const x of LG_ITENS) if (x.kind === "ico" || x.kind === "ban") out.push({ t: "skin", id: x.id, name: x.name, so: x.kind, av: x.kind === "ico" ? `loja/a-${x.id}.webp` : "", ban: x.kind === "ban" ? `loja/b-${x.id}.webp` : "", cat: x.kind, has: skinHas(x.id), how: `${preco(x.price)} moedas na Loja` });
  return out;
}
const packVal = p => (p.t === "reward" ? "reward:" : "skin:") + p.id;
function packsBody() {
  const tab = (t => t === "loja" ? "hip" : t || "todos")(lsGet("pk-tab")), all = packList(), mine = !!lsGet("pk-mine");
  let l = all.filter(p => tab === "todos" || p.cat === tab); if (mine) l = l.filter(p => p.has);
  l.sort((a, b) => (b.has - a.has));
  const nOwn = c => all.filter(p => p.has && (c === "todos" || p.cat === c)).length;
  const cur = typeof pe !== "undefined" && pe ? pe : {};
  return `<div class="pkp-tabs" role="tablist">${PK_TABS.map(([k, n]) => `<button type="button" role="tab" class="pkp-tab${k === tab ? " on" : ""}" aria-selected="${k === tab}" data-pkp-tab="${k}">${n}<i>${nOwn(k)}</i></button>`).join("")}
      <label class="pkp-mine"><input type="checkbox" data-pkp-mine ${mine ? "checked" : ""}>Só os meus</label></div>
    <div class="pkp-grid">${l.map(p => {
      const v = packVal(p), onA = cur.avatar === v, onB = cur.banner === v, full = p.so === "ico" ? onA : p.so === "ban" ? onB : onA && onB;
      return `<div class="pkp${p.has ? "" : " locked"}${full ? " eq" : ""}">
        <div class="pkp-ban" ${p.ban ? `style="background-image:url('${esc(p.ban)}')"` : ""}>${p.av ? `<img class="pkp-av" src="${esc(p.av)}" alt="" loading="lazy">` : ""}${full ? `<span class="pkp-on">✓ Equipado</span>` : ""}${p.has ? "" : `<span class="pkp-lock">🔒</span>`}</div>
        <div class="pkp-b"><b>${esc(p.name)}</b><small>${p.cat === "premios" ? "Prêmio" : p.cat === "chr" ? "Personagem" : p.so === "ico" ? "Ícone" : p.so === "ban" ? "Banner" : "Hipopótamo"}</small>
        ${p.has ? `<button type="button" class="btn sm pkp-all" data-pkp="${p.so === "ico" ? "avatar" : p.so === "ban" ? "banner" : "both"}:${v}"${full ? " disabled" : ""}>${full ? "Em uso" : p.so ? "Usar" : "Equipar pacote"}</button>${p.so ? "" : `
          <div class="pkp-one"><button type="button" class="btn ghost sm${onA ? " on" : ""}" data-pkp="avatar:${v}">Avatar</button><button type="button" class="btn ghost sm${onB ? " on" : ""}" data-pkp="banner:${v}">Banner</button></div>`}`
        : `<span class="pkp-how">${esc(p.how || "Bloqueado")}</span>`}</div></div>`;
    }).join("") || `<p class="muted pkp-none">Nenhum pacote aqui ainda. Ganhe moedas nos minigames e compre na Loja!</p>`}</div>`;
}
function packsHTML() {
  return `<div class="rw-box pkp-box"><div class="fld" style="margin-bottom:8px">Pacotes <span class="hint">· avatar e banner combinando. Compre na loja ou ganhe como prêmio.</span></div><div id="pkp-body">${packsBody()}</div></div>`;
}
function packsPaint() { const b = $("#pkp-body"); if (b) b.innerHTML = packsBody() }
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-pkp-tab],[data-pkp]"); if (!t) return;
  if (t.dataset.pkpTab) { lsSet("pk-tab", t.dataset.pkpTab); packsPaint(); return }
  if (typeof pe === "undefined" || !pe) return;
  const [kind, type, id] = t.dataset.pkp.split(":"), v = type + ":" + id;
  const ok = type === "reward" ? (typeof rewardsHas === "function" && rewardsHas(id)) : (typeof skinHas === "function" && skinHas(id)); if (!ok) return;
  if (kind !== "banner") { pe.avatar = v; const a = $("#pe-av"); if (a) a.innerHTML = avatar(pe.avatar) + `<span class="av-cam">${ic("camera")}</span>`; for (const x of $$("#pe-presets button")) x.setAttribute("aria-pressed", "false") }
  if (kind !== "avatar") { pe.banner = v; const b = $("#pe-ban"); if (b) b.style.backgroundImage = `url('${cssUrl(pe.banner)}')` }
  packsPaint(); toast(kind === "both" ? "Pacote equipado. Clique em Salvar perfil." : "Equipado. Clique em Salvar perfil.");
});
document.addEventListener("change", e => { if (e.target.matches && e.target.matches("[data-pkp-mine]")) { lsSet("pk-mine", e.target.checked); packsPaint() } });
