/* Ferramentas — Criador de Tier List: listas da conta, modelos prontos, e a tier list com os amigos (cada um monta a sua e sai a média).
   O motor (arrastar, linhas, imagem) está em tiers.js; a parte com amigos usa as funções tg_* de ferramentas.sql. */
(function () {
  let root = null, G = { id: "", d: null, ver: "eu", minhas: null, err: "" }, chT = 0;
  const semSQL = e => /tg_|function|schema cache|PGRST202|does not exist/i.test(((e && (e.message || "") + (e.code || "")) || "")), msg = e => e && e.code === "P0001" ? e.message : semSQL(e) ? "As listas com amigos ainda não foram ativadas no servidor." : "Não consegui agora. Confira a internet e tente de novo.";
  const lnk = id => `${location.origin}${location.pathname}#pacote/tierlist/g/${id}`;
  function render() {
    if (!root || !document.body.contains(root)) return;
    if (!user) { root.innerHTML = `<p class="muted pk-err">Entre na sua conta para criar tier lists.</p>`; return }
    if (tl.uid !== (user && user.id)) tl = { loaded: false, loading: false, lists: [], cur: null, sel: null, drag: null, timer: null, busy: false, uid: user && user.id };
    if (G.id) return grupoHTML();
    if (!tl.loaded) { tlLoad(); root.innerHTML = typeof hippoLoad === "function" ? hippoLoad("Abrindo suas tier lists…") : "Carregando…"; return }
    const cur = tl.cur && tlList(); if (!cur) tl.cur = null;
    if (cur) pkNav("Tier lists", volta, cur.title); else pkNav();
    root.innerHTML = `<div class="tlx">${cur ? `<div class="tl-view" id="tlx-view"></div>` : home()}</div>`;
    if (cur) { tlHost.view = $("#tlx-view"); tlRender() }
  }
  function volta() { tlSaveNow(); tl.cur = null; tl.sel = null; render(); scrollTo(0, 0) }
  function home() {
    const cards = tl.lists.map(l => { const d = l.d || {}, th = tlTheme(d), n = (d.items || []).length, done = (d.items || []).filter(i => i.row).length;
      return `<button class="tlx-card" data-tl="go:${l.id}" style="--bg:${th.bg};--fg:${th.fg}"><span class="tlx-rows">${(d.rows || []).slice(0, 5).map(r => `<i style="background:${esc(r.c)}">${esc(r.n)}</i>`).join("")}</span><b>${esc(l.title)}</b><small>${done} de ${n} itens classificados</small></button>` }).join("");
    const gs = (G.minhas || []).map(g => `<button class="tlx-card tlx-g" data-tlg="${g.id}"><b>${esc(g.title)}</b><small>${g.n} ${g.n === 1 ? "pessoa montou" : "pessoas montaram"}${g.dono ? " · criada por você" : ""}</small></button>`).join("");
    return `${cards ? `<h3 class="pk-h3">Suas tier lists</h3><div class="tlx-grid">${cards}</div>` : ""}${gs ? `<h3 class="pk-h3">Com os amigos</h3><div class="tlx-grid">${gs}</div>` : ""}
      <h3 class="pk-h3">${cards ? "Começar outra" : "Escolha um modelo para começar"}</h3><div class="tlx-tpls"><button class="tlx-tpl" data-tl="new"><span>✨</span><b>Em branco</b><small>Suas fotos e itens</small></button>${TL_TPL.map(t => `<button class="tlx-tpl" data-tlx-tpl="${t.id}"><span data-emo>${t.i}</span><b>${esc(t.n)}</b><small>${tlTplN(t)} itens</small></button>`).join("")}</div>`;
  }
  async function minhas() { if (!user || !sb) return; const { data, error } = await sb.rpc("tg_minhas").then(x => x, e => ({ error: e })); if (!error) { G.minhas = data || []; if (root && !tl.cur && !G.id && tl.loaded) render() } }

  /* ---------- com os amigos ---------- */
  async function grupo(l) {
    if (typeof ehConv === "function" && ehConv()) return toast("Crie uma conta para montar com os amigos.");
    if (l.d.items.length < 2) return toast("Coloque pelo menos 2 itens antes.");
    if (!(await pkConfirm("Montar com os amigos?", "Cada pessoa recebe a mesma lista vazia, monta do jeito dela, e o site mostra a média de todos. As linhas e os itens não mudam depois de criada.", "Criar"))) return;
    const d = { theme: l.d.theme, rows: l.d.rows, items: l.d.items.map(({ row, ...i }) => i) }, { data, error } = await sb.rpc("tg_criar", { p_title: l.title, p_data: d }).then(x => x, e => ({ error: e }));
    if (error) return toast(msg(error));
    const v = Object.fromEntries(l.d.items.map((i, k) => [i.id, i.row ? [i.row, k] : null]).filter(x => x[1])); if (Object.keys(v).length) await sb.rpc("tg_votar", { p_id: data, p_data: v });   // a sua já entra montada
    G.minhas = null; location.hash = "pacote/tierlist/g/" + data; setTimeout(convida, 900);
  }
  const convida = () => G.d && PKU.enviar("a tier list", async () => lnk(G.id), `Monte a sua tier list “${G.d.title}” e veja a média do grupo:`);
  async function abre(id) {
    if (tl.uid !== user.id) tl = { loaded: false, loading: false, lists: [], cur: null, sel: null, drag: null, timer: null, busy: false, uid: user.id };
    G.id = id; G.d = null; G.err = ""; G.ver = "eu"; grupoHTML(); await puxa(true); clearInterval(chT); chT = setInterval(() => { if (root && G.id && !document.hidden && G.ver !== "eu") puxa() }, 15000);
  }
  async function puxa(prim) {
    const id = G.id, { data, error } = await sb.rpc("tg_ver", { p_id: id }).then(x => x, e => ({ error: e })); if (G.id !== id || !root) return;
    if (error || !data) { if (prim) { G.err = error ? msg(error) : "Esta tier list não existe mais."; grupoHTML() } return }
    G.d = data; const gid = "g:" + id;
    if (prim) {
      const eu = data.votos.find(v => v.u === user.id), th = TL_THEMES[data.data.theme] ? data.data.theme : "escuro", ok = i => (i.t === "img" && tlImgOk(i.v)) || (i.t === "loc" && tlLocOk(i.v)) || i.t === "emoji" || i.t === "text";
      const l = { id: gid, g: id, title: data.title, meu: !!eu, d: { theme: th, tpl: "", rows: data.data.rows.slice(0, 12).map(r => ({ id: String(r.id), n: String(r.n).slice(0, 24), c: /^#[0-9a-f]{6}$/i.test(r.c) ? r.c : "#888888" })), items: data.data.items.filter(ok).map(i => ({ ...i, id: String(i.id), v: String(i.v), n: String(i.n || "").slice(0, 30), row: null })) } };
      if (eu) poe(l.d, eu.d); tl.lists = tl.lists.filter(x => !x.g).concat(l); tl.cur = gid; tl.sel = null; if (eu) G.ver = "media";
    }
    grupoHTML();
  }
  function poe(d, v) { d.items.forEach(i => { const p = v && v[i.id]; i.row = p && d.rows.some(r => r.id === p[0]) ? p[0] : null; i._o = p ? +p[1] || 0 : 999 }); d.items.sort((a, b) => a._o - b._o); d.items.forEach(i => delete i._o); return d }
  /* média: posição média de cada item entre quem classificou ele */
  function media(b) {
    const d = { ...b, items: b.items.map(i => ({ ...i })) }, ix = Object.fromEntries(d.rows.map((r, k) => [r.id, k]));
    d.items.forEach(i => { const n = G.d.votos.map(v => v.d && v.d[i.id]).filter(p => p && ix[p[0]] != null).map(p => ix[p[0]]); i.m = n.length ? n.reduce((a, c) => a + c, 0) / n.length : null; i.row = i.m == null ? null : d.rows[Math.round(i.m)].id }); d.items.sort((a, c) => (a.m == null ? 99 : a.m) - (c.m == null ? 99 : c.m)); return d;
  }
  function vista() { const b = tlList().d; if (G.ver === "media") return { t: `${G.d.title} · média do grupo`, d: media(b) }; const v = G.d.votos.find(x => x.u === G.ver); return { t: `${G.d.title} · ${v ? v.n : ""}`, d: poe({ ...b, items: b.items.map(i => ({ ...i })) }, v ? v.d : {}) } }
  function grupoHTML() {
    if (!root) return; pkNav("Tier lists", () => { tlSaveNow(); location.hash = "pacote/tierlist" }, G.d ? G.d.title : "Tier list com amigos");
    if (G.err) { root.innerHTML = `<p class="muted pk-err">${esc(G.err)}</p>`; return } if (!G.d) { root.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Abrindo a lista do grupo…</div>`; return }
    const V = G.d.votos, eu = G.ver === "eu", ab = (k, n) => `<button class="${G.ver === k ? "on" : ""}" data-tlgv="${k}">${n}</button>`;
    root.innerHTML = `<div class="tlx"><div class="pk-seg big pk-rol">${ab("eu", "A minha")}${V.length ? ab("media", `Média (${V.length})`) : ""}${V.filter(v => v.u !== user.id).map(v => ab(v.u, esc(v.n))).join("")}</div>
      <div class="tl-tools"><button class="btn ${eu ? "ghost" : ""}" data-tlgx="conv">Convidar</button>${eu ? "" : `<button class="btn ghost" data-tlgx="img">Salvar imagem</button>`}<button class="btn ghost" data-tlgx="sai">${G.d.dono ? "Apagar" : "Sair"}</button></div>
      ${eu ? `<div class="tl-view" id="tlx-view"></div>` : (() => { const x = vista(), th = tlTheme(x.d), f = x.d.items.filter(i => !i.row).length; return `<div class="tl-board" style="--tlbg:${th.bg};--tlzone:${th.zone};--tlfg:${th.fg}"><div class="tl-title">${esc(x.t)}</div>${tlLinhas(x.d, 0, true)}</div>${f ? `<p class="muted">${f} ${f === 1 ? "item ficou" : "itens ficaram"} sem classificar.</p>` : ""}` })()}</div>`;
    if (eu) { tlHost.view = $("#tlx-view"); tlRender() } else tlHost.view = null;
  }
  document.addEventListener("click", async e => {
    if (!root || !root.contains(e.target)) return; let b;
    if ((b = e.target.closest("[data-tlg]"))) { location.hash = "pacote/tierlist/g/" + b.dataset.tlg; return }
    if ((b = e.target.closest("[data-tlgv]"))) { if (G.ver === "eu") await tlSaveNow(); G.ver = b.dataset.tlgv; tl.sel = null; grupoHTML(); if (G.ver !== "eu") puxa(); return }
    if ((b = e.target.closest("[data-tlgx]"))) {
      const a = b.dataset.tlgx; if (a === "conv") return convida(); if (a === "img") { const x = vista(); b.disabled = true; try { await tlExport({ title: x.t, d: x.d }, `${G.d.votos.length} pessoas · Jogos Enzola`) } catch (er) { toast("Não consegui gerar a imagem.") } b.disabled = false; return }
      if (!(await pkConfirm(G.d.dono ? "Apagar para todos?" : "Sair desta lista?", G.d.dono ? "A lista do grupo e o que cada um montou somem." : "O que você montou aqui é apagado.", G.d.dono ? "Apagar" : "Sair"))) return; const { error } = await sb.rpc("tg_apagar", { p_id: G.id }); if (error) return toast(msg(error)); clearTimeout(tl.timer); tl.timer = null; tl.lists = tl.lists.filter(x => !x.g); tl.cur = null; G.minhas = null; location.hash = "pacote/tierlist"; return;
    }
    if ((b = e.target.closest("[data-tlx-tpl]"))) { const t = TL_TPL.find(x => x.id === b.dataset.tlxTpl); if (tl.lists.filter(x => !x.g).length >= TL_MAX_LISTS) return toast(`Você já tem ${TL_MAX_LISTS} tier lists. Apague uma antiga para criar outra.`); const n = await pkAsk("Nome da tier list", t.n, "Criar"); if (n) tlCreate(n.slice(0, 60), t.id) }
  });
  PK.tierlist = {
    mount(el, sub) {
      root = el; tlHost = { view: null, render }; clearInterval(chT); const m = String(sub || "").match(/^g\/([0-9a-f-]{36})$/);
      if (m && user) return abre(m[1]); if (G.id) { tl.lists = tl.lists.filter(x => !x.g); tl.cur = null } G.id = ""; render(); if (!G.minhas) minhas();
    },
    async ia(a) { for (let i = 0; i < 60 && !tl.loaded; i++) await new Promise(r => setTimeout(r, 100)); if (tl.lists.filter(x => !x.g).length >= TL_MAX_LISTS) return toast(`Você já tem ${TL_MAX_LISTS} tier lists. Apague uma antiga para criar outra.`); await tlCreate(String(a.t || "Tier list").slice(0, 60), "", a.itens) },
    stop() { try { tlSaveNow() } catch (e) { } clearInterval(chT); G.id = ""; tl.lists = tl.lists.filter(x => !x.g); tlHost = null; root = null; tl.cur = null; tl.sel = null },
    grupo,
  };
})();
