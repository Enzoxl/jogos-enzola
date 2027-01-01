/* Jogos Enzola — Atividade do perfil: junta jogos, filmes, minigames, posts, acervo, loja, campeonatos e amizades.
   No perfil de um amigo entra só o que o banco já deixa amigo ver (filmes, recordes, posts, acervo e jogos).
   Pix, cripto e saldo ficam de fora de propósito. */
(function () {
  const S = {}, NOW = () => Date.now(), F = [["", "Tudo"], ["jogos", "Jogos"], ["filmes", "Filmes e séries"], ["mini", "Minigames"], ["posts", "Posts e acervo"], ["mais", "Outras"]];
  const RAR = { comum: "comum", raro: "raro", epico: "épico", lendario: "lendário" };
  const GN = { snake: "Cobra", flappy: "Flappy Enzola", angry: "Angry Enzola", car: "Enzola Car", torre: "Torre", boneco: "Boneco de Pancada", manager: "Enzola Manager", arvore: "Árvore do Enzola", lavajato: "Lava-Jato do Enzola", casa: "Casa do Enzola", g2048: "2048", runner: "Enzola Runner", cidade: "Prefeito de Enzópolis", eleicao: "Enzola Presidente", "eleicao-c": "Enzola Presidente (carreira)", lingo: "Enzolingo", show: "Show do Enzolão", cards: "Duelo de Cartas", find: "Cadê o Enzola", puzzle: "Quebra-cabeça", damas: "Damas", naval: "Batalha Naval", stop: "Stop", truco: "Truco", chess: "Xadrez", termo_mais: "Termo", estudo: "Matérias pra Estudo", race: "Corrida de Hipopótamos", corrida: "Corrida de Hipopótamos", memory: "Jogo da Memória" };
  const GO = { termo_mais: "termo", estudo: "", "eleicao-c": "eleicao" };
  const hub = g => { const id = g in GO ? GO[g] : g; return id ? "#minigames/" + id : "#minigames" };
  const gname = g => GN[g] || ((typeof HUB !== "undefined" && HUB.find(x => x.id === g)) || {}).name;
  const cut = (t, n = 70) => { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n).trimEnd() + "…" : t };
  const skin = id => { const s = typeof LG_SKINS !== "undefined" && LG_SKINS.find(x => x.id === id); return s ? s.name : typeof itemNome === "function" ? itemNome(id) : id };
  const diaL = t => new Date(t).toLocaleDateString("sv", { timeZone: "America/Sao_Paulo" });
  const q = async p => { try { const { data, error } = await p; return error || !data ? [] : data } catch (e) { return [] } };
  /* cada item: {t: data, f: filtro, i: ícone, c: cor, h: html já escapado, go: endereço} */
  function dosJogos(gs) {
    const L = []; for (const g of gs) { const b = `<b>${esc(g.name)}</b>`, add = (t, i, c, h) => t && L.push({ t, f: "jogos", i, c, h, g });
      add(g.created_at, "plus", "add", (g.wishlist ? "Colocou na lista de desejos " : "Adicionou ") + b); add(g.finished_at, "trophy", "fin", "Zerou " + b); add(g.rated_at, "star", "rate", `Avaliou ${b}${g.rating != null ? " com nota " + rateTxt(g) : ""}`) } return L;
  }
  async function busca(uid, own) {
    const [fi, sc, po, ac, ti, gm, bk] = await Promise.all([
      q(sb.from("filmes").select("title,kind,status,nota,created_at,updated_at,visto_em").eq("user_id", uid).order("updated_at", { ascending: false }).limit(60)),
      q(sb.from("game_scores").select("game,score,updated_at").eq("user_id", uid).not("game", "like", "mis-%").not("game", "like", "d______-%").order("updated_at", { ascending: false }).limit(90)),
      q(sb.from("posts").select("id,body,image,video,audio,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(40)),
      q(sb.from("acervo").select("kind,title,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(40)),
      own ? q(sb.from("custom_tiers").select("title,updated_at").eq("user_id", uid).order("updated_at", { ascending: false }).limit(20)) : [],
      own ? q(sb.from("group_members").select("group_id,created_at").eq("user_id", uid)) : [],
      own ? q(sb.rpc("bank_statement", { p_limit: 150, p_before: null })) : []]);
    const L = [];
    fi.forEach(x => { const b = `<b>${esc(x.title)}</b>`, V = { visto: "Assistiu ", assistindo: "Está assistindo ", quero: "Quer ver ", largado: "Largou " }[x.status]; if (V) L.push({ t: x.status === "quero" ? x.created_at : x.updated_at || x.created_at, f: "filmes", i: x.status === "quero" ? "bookmark" : "play", c: x.status === "visto" ? "fin" : "rate", h: V + b + (x.nota && x.status !== "quero" ? ` e deu nota ${String(x.nota).replace(".", ",")}` : ""), go: "#filmes" }) });
    sc.forEach(x => { const n = gname(x.game); if (n && x.score > 0) L.push({ t: x.updated_at, f: "mini", i: "trophy", c: "rate", h: `Bateu o próprio recorde em <b>${esc(n)}</b>: ${Number(x.score).toLocaleString("pt-BR")}`, go: hub(x.game) }) });
    po.forEach(x => L.push({ t: x.created_at, f: "posts", i: x.video ? "play" : x.image ? "image" : "message", c: "add", h: (x.video ? "Postou um vídeo" : x.image ? "Postou uma foto" : x.audio ? "Postou um áudio" : "Postou no feed") + (x.body ? `: <b>${esc(cut(x.body))}</b>` : ""), go: "#inicio" }));
    const AK = { foto: "uma foto", video: "um vídeo", arte: "uma arte", desenho: "um desenho", projeto: "um projeto", link: "um link", texto: "um texto", conquista: "uma conquista", compra: "uma compra", escola: "uma escolaridade", certificado: "um certificado", emprego: "um emprego", evento: "um evento", marco: "um momento da vida" }; ac.forEach(x => L.push({ t: x.created_at, f: "posts", i: "image", c: "add", h: `Colocou ${AK[x.kind] || "um item"} no acervo${x.title ? `: <b>${esc(cut(x.title))}</b>` : ""}`, tab: "acervo" }));
    ti.forEach(x => L.push({ t: x.updated_at, f: "mais", i: "layers", c: "rate", h: `Mexeu na tier list <b>${esc(cut(x.title))}</b>`, go: "#pacote/tierlist" }));
    const visto = new Set(); (Array.isArray(bk) ? bk : []).forEach(r => {
      const p = (f, i, c, h, go) => L.push({ t: r.created_at, f, i, c, h, go });
      if (r.kind === "open") p("mais", "gift", "add", `Abriu um baú <b>${esc(RAR[r.item] || r.item || "")}</b>`, "#minigames/album");
      else if (r.kind === "buy_skin") p("mais", "store", "rate", `Comprou a skin <b>${esc(skin(r.item))}</b>`);
      else if (r.kind === "claim") p("mais", "trophy", "fin", `Ganhou a skin <b>${esc(skin(r.item))}</b>`);
      else if (r.kind === "group") p("mais", "users", "fin", "Resgatou uma <b>meta do grupo</b>", "#grupos");
      else if (r.kind === "earn" || r.kind === "race") {   // no máximo uma linha por jogo por dia
        const s = r.kind === "race" ? "race" : r.source, k = s + diaL(r.created_at); if (visto.has(k)) return; visto.add(k);
        if (s === "missao") p("mini", "check", "fin", "Cumpriu <b>missões do dia</b>", "#minigames"); else if (s === "eleicao-conq") p("mini", "trophy", "fin", "Desbloqueou conquista em <b>Enzola Presidente</b>", hub("eleicao")); else if (s === "palpite") p("mini", "check", "fin", "Acertou <b>palpites de esportes</b>", "#esportes"); else if (gname(s)) p("mini", "gamepad", "add", `Jogou <b>${esc(gname(s))}</b>`, hub(s));
      }
    });
    if (own) {
      gm.forEach(m => { const g = ((typeof fr !== "undefined" && fr.groups) || []).find(x => x.id === m.group_id); if (g) L.push({ t: m.created_at, f: "mais", i: "users", c: "add", h: `${g.owner === uid ? "Criou o grupo" : "Entrou no grupo"} <b>${esc(g.name)}</b>`, go: "#grupos" }) });
      if (typeof frAccepted === "function" && typeof fr !== "undefined" && fr.loaded) frAccepted().forEach(r => { const o = r.requester === uid ? r.addressee : r.requester; L.push({ t: r.created_at, f: "mais", i: "userplus", c: "add", h: `Fez amizade com <b>${esc(pName(pOf(o)))}</b>`, go: "#amigos" }) });
      try { (JSON.parse(localStorage.getItem("pk-camp:" + uid) || "{}").list || []).forEach(c => c.created && L.push({ t: new Date(c.created).toISOString(), f: "mais", i: "trophy", c: "rate", h: `Criou o campeonato <b>${esc(c.name)}</b>`, go: "#pacote/camp" })) } catch (e) { }
    }
    return L;
  }
  const junta = (s, gs) => dosJogos(gs).concat(s.L || []).filter(e => e.t && !isNaN(new Date(e.t))).sort((a, b) => new Date(b.t) - new Date(a.t));
  function pinta(box) {
    const s = S[box.dataset.atv]; if (!s) return; const A = junta(s, s.gs()), tem = new Set(A.map(e => e.f)); if (s.f && !tem.has(s.f)) s.f = "";
    const L = A.filter(e => !s.f || e.f === s.f), n = s.n;
    box.innerHTML = `${s.mini || tem.size < 2 ? "" : `<div class="chips atv-f">${F.filter(([k]) => !k || tem.has(k)).map(([k, l]) => `<button class="chip" data-atv-f="${k}" aria-pressed="${s.f === k}">${l}</button>`).join("")}</div>`}<div class="panel act pf-act">${L.length ? L.slice(0, n).map((e, i) => {
      const x = `<span class="dot ${e.c}">${ic(e.i)}</span><span class="tx">${e.h}<span class="tm">${rel(e.t)}</span></span>`, at = !s.own ? "" : e.g ? `data-open="${e.g.id}"` : e.tab ? `data-pf-tab="${e.tab}"` : e.go ? `data-atv-go="${e.go}"` : "";
      return at ? `<button ${at}>${x}</button>` : `<div class="actrow">${x}</div>` }).join("") : `<div class="empty" style="padding:24px 12px">${s.L ? "<b>Sem atividade</b>Tudo o que você fizer no site aparece aqui." : "Carregando…"}</div>`}</div>${L.length > n && !s.mini ? `<button class="btn ghost atv-m" data-atv-m>Ver mais</button>` : ""}`;
    if (!s.own) box.querySelectorAll(".empty").forEach(e => { if (s.L) e.textContent = "Sem atividade ainda." });
  }
  function mount(box, uid, o) {
    if (!box) return; const s = S[uid] = S[uid] || { f: "", at: 0 }; Object.assign(s, { own: !!o.own, mini: !!o.mini, gs: o.gs, n: s.n || (o.mini ? 10 : 25) }); box.dataset.atv = uid; pinta(box);
    if (sb && NOW() - s.at > 60000) { s.at = NOW(); busca(uid, s.own).then(L => { s.L = L; const b = document.querySelector(`[data-atv="${uid}"]`); if (b) pinta(b) }) }
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-atv-f],[data-atv-m],[data-atv-go]"); if (!b) return; const box = b.closest("[data-atv]"), s = box && S[box.dataset.atv]; if (!s) return;
    if (b.dataset.atvGo) { location.hash = b.dataset.atvGo; return } if ("atvM" in b.dataset) s.n += 25; else { s.f = b.dataset.atvF; s.n = 25 } pinta(box);
  });
  window.ATV = { mount };
})();
