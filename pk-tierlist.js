/* Ferramentas — Criador de Tier List: as mesmas tier lists personalizadas da aba Jogos › Tier List
   (modelos prontos, fotos, temas, salvar imagem). Usa tiers.js; as listas são as mesmas da conta, nos dois lugares. */
(function () {
  let root = null;
  function render() {
    if (!root || !document.body.contains(root)) return;
    if (tl.uid !== (user && user.id)) tl = { loaded: false, loading: false, lists: [], cur: null, sel: null, drag: null, timer: null, busy: false, uid: user && user.id };
    if (!tl.loaded) { tlLoad(); root.innerHTML = typeof hippoLoad === "function" ? hippoLoad("Abrindo suas tier lists…") : "Carregando…"; return }
    const cur = tl.cur && tlList();
    if (!cur) tl.cur = null;
    root.innerHTML = `<div class="tlx">
      <div class="tlx-head"><div>${cur ? `<h3 class="h3">${esc(cur.title)}</h3>` : ""}<p class="muted">${cur ? "Toque num item e depois na linha (ou arraste). Tudo é salvo sozinho na sua conta." : "Monte uma tier list de qualquer coisa: comidas, animais, personagens, matérias… com fotos suas ou modelos prontos."}</p></div>
        <button class="btn" data-tl="new">${ic("plus")}Nova tier list</button></div>
      ${tl.lists.length ? `<div class="chips tl-bar">${cur ? `<button class="chip" data-tlx="home">← Minhas tier lists</button>` : ""}${tl.lists.map(l => `<button class="chip" data-tl="go:${l.id}" aria-pressed="${l.id === tl.cur}">${esc(l.title)}</button>`).join("")}</div>` : ""}
      ${cur ? `<div class="tl-view" id="tlx-view"></div>` : home()}</div>`;
    if (cur) { tlHost.view = $("#tlx-view"); tlRender() }
  }
  function home() {
    const cards = tl.lists.map(l => { const d = l.d || {}, th = tlTheme(d), n = (d.items || []).length, done = (d.items || []).filter(i => i.row).length;
      return `<button class="tlx-card" data-tl="go:${l.id}" style="--bg:${th.bg};--fg:${th.fg}"><span class="tlx-rows">${(d.rows || []).slice(0, 5).map(r => `<i style="background:${esc(r.c)}">${esc(r.n)}</i>`).join("")}</span><b>${esc(l.title)}</b><small>${done}/${n} itens classificados</small></button>` }).join("");
    return `${cards ? `<h4 class="tlx-h">Suas tier lists</h4><div class="tlx-grid">${cards}</div>` : `<div class="tlx-empty">✨ Você ainda não tem tier lists. Crie a primeira!</div>`}
      <h4 class="tlx-h">Começar com um modelo</h4><div class="tlx-tpls">${TL_TPL.map(t => `<button class="tlx-tpl" data-tlx-tpl="${t.id}"><span>${t.i}</span><b>${esc(t.n)}</b><small>${t.items.split("|").length} itens prontos</small></button>`).join("")}<button class="tlx-tpl" data-tl="new"><span>✨</span><b>Em branco</b><small>Só suas fotos e itens</small></button></div>
      <p class="muted tlx-note">As tier lists ficam na sua conta e também aparecem em Jogos › Tier List.</p>`;
  }
  document.addEventListener("click", e => {
    if (!root || !root.contains(e.target)) return; let b;
    if ((b = e.target.closest("[data-tlx]"))) { tlSaveNow(); tl.cur = null; tl.sel = null; render() }
    else if ((b = e.target.closest("[data-tlx-tpl]"))) {
      tlNewOpen();
      setTimeout(() => { const t = TL_TPL.find(x => x.id === b.dataset.tlxTpl), r = document.querySelector(`#tl-new input[name=tpl][value="${b.dataset.tlxTpl}"]`), n = $("#tl-name"); if (r) r.checked = true; if (n && t && !n.value) n.value = t.n }, 60);
    }
  });
  PK.tierlist = {
    mount(el) { root = el; tlHost = { view: null, render }; render() },
    stop() { try { tlSaveNow() } catch (e) { } tlHost = null; root = null; tl.cur = null; tl.sel = null },
  };
})();
