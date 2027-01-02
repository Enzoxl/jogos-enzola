/* Jogos Enzola — Acervo do perfil: fotos, vídeos, artes, desenhos, projetos, links, textos, conquistas,
   compras, escolaridade, certificados, empregos, eventos e momentos. O que tem data também entra na Linha do tempo.
   Só aparece no perfil (meu, de amigo ou público), separado do feed. Cada tipo tem o seu estilo de "post".
   Tabela public.acervo (RLS: dono edita; amigos veem; perfil público = qualquer um vê). Arquivos no bucket "social" (mesma cota do feed). */
(function () {
  const K = {
    foto: { e: "📸", n: "Foto", p: "Fotos", d: "Um momento seu", g: 1 },
    video: { e: "🎬", n: "Vídeo", p: "Vídeos", d: "Até 60 s ou link do YouTube" },
    arte: { e: "🎨", n: "Arte", p: "Artes", d: "Digital, pintura, edição…", g: 1 },
    desenho: { e: "✏️", n: "Desenho", p: "Desenhos", d: "Do seu caderno" },
    projeto: { e: "🚀", n: "Projeto", p: "Projetos", d: "Algo que você criou" },
    link: { e: "🔗", n: "Link", p: "Links", d: "Site, canal, perfil…" },
    texto: { e: "📝", n: "Texto", p: "Textos", d: "Poema, crônica, ideia" },
    conquista: { e: "🏆", n: "Conquista", p: "Conquistas", d: "Algo que você conquistou", g: 1 },
    compra: { e: "🛍️", n: "Compra", p: "Compras", d: "Algo que você comprou e se orgulha", g: 1 },
    escola: { e: "🎓", n: "Escolaridade", p: "Escolaridade", d: "Escola, curso técnico, faculdade", g: 1 },
    certificado: { e: "📜", n: "Certificado", p: "Certificados", d: "Cursos que você concluiu" },
    emprego: { e: "💼", n: "Emprego", p: "Empregos", d: "Onde trabalha ou trabalhou" },
    evento: { e: "🎉", n: "Evento", p: "Eventos", d: "Show, viagem, festa em família…" },
    marco: { e: "⭐", n: "Momento", p: "Momentos", d: "Um dia que marcou a sua vida" },
  };
  const VIDA = ["compra", "escola", "certificado", "emprego", "evento", "conquista", "marco"], CRIA = ["foto", "video", "arte", "desenho", "projeto", "link", "texto"];
  const NV = { fund: "Ensino fundamental", medio: "Ensino médio", tec: "Curso técnico", grad: "Graduação", pos: "Pós-graduação", mest: "Mestrado", dout: "Doutorado", outro: "Outro" };
  const SE = { cursando: "📖 Cursando", concluido: "✅ Concluído", pausado: "⏸️ Pausado" };
  const TE = { familia: ["👨‍👩‍👧", "Festa em família"], show: ["🎤", "Show"], viagem: ["✈️", "Viagem"], aniversario: ["🎂", "Aniversário"], casamento: ["💍", "Casamento"], formatura: ["🎓", "Formatura"], esporte: ["⚽", "Jogo ou esporte"], festival: ["🎪", "Festival ou feira"], amigos: ["🍻", "Rolê com amigos"], outro: ["🎉", "Outro"] };
  const MES = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
  const ST = { ideia: "💡 Ideia", andamento: "🛠️ Em andamento", pronto: "✅ Concluído" };
  const S = { el: null, uid: null, own: false, rows: [], f: "", err: false, busy: false };
  const e = v => esc(v == null ? "" : v);
  const ytId = u => { const m = String(u || "").match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/); return m ? m[1] : null };
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, "") } catch (x) { return "" } };
  const safeUrl = u => /^https?:\/\//i.test(String(u || "")) ? String(u) : "";
  const isVid = u => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(u || ""));
  const dt = s => { try { return new Date(s.length === 10 ? s + "T12:00" : s).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) } catch (x) { return "" } };

  // datas da vida: a pessoa pode saber só o ano ("2019"), mês e ano ("2019-03") ou o dia certo ("2019-03-15")
  const dv = s => { const [a, m, d] = String(s || "").split("-"); return !a ? "" : d ? `${+d} de ${MES[m - 1]} de ${a}` : m ? `${MES[m - 1]} de ${a}` : a };
  const per = m => { const i = dv(m.ini), f = m.atual || m.st === "cursando" ? "hoje" : dv(m.fim); return i && f ? (i === f ? i : `${i} até ${f}`) : i || (f && f !== "hoje" ? f : "") };
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` };
  function dField(n, label, val, dia) {
    const [a, m, d] = String(val || "").split("-");
    return `<fieldset class="acv-dt"><legend>${label}</legend>${dia ? `<select name="${n}_d" aria-label="Dia"><option value="">Dia</option>${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}"${+d === i + 1 ? " selected" : ""}>${i + 1}</option>`).join("")}</select>` : ""}<select name="${n}_m" aria-label="Mês"><option value="">Mês</option>${MES.map((x, i) => `<option value="${i + 1}"${+m === i + 1 ? " selected" : ""}>${x}</option>`).join("")}</select><input name="${n}_a" inputmode="numeric" maxlength="4" placeholder="Ano" aria-label="Ano" value="${e(a || "")}"></fieldset>`;
  }
  // devolve a data, "" se vazia ou null se inválida
  function dRead(g, n) {
    const a = g(n + "_a"), m = g(n + "_m"), d = g(n + "_d"); if (!a && !m && !d) return "";
    if (!/^(19|20)\d\d$/.test(a) || (d && !m)) return null; if (!m) return a;
    if (d) { const x = new Date(+a, m - 1, +d); if (x.getMonth() !== m - 1) return null }
    return `${a}-${m.padStart(2, "0")}${d ? "-" + d.padStart(2, "0") : ""}`;
  }

  /* ---------- linha do tempo ---------- */
  function linha() {
    const L = [], h = hoje(), ok = d => d && d <= h, add = (r, d, t) => ok(d) && L.push({ r, d, t });
    S.rows.forEach(r => {
      const m = r.meta || {};
      if (r.kind === "escola") { add(r, m.ini, "Começou a estudar"); if (m.st === "concluido") add(r, m.fim, "Concluiu") }
      else if (r.kind === "emprego") { add(r, m.ini, "Começou no emprego"); if (!m.atual) add(r, m.fim, "Saiu do emprego") }
      else add(r, m.data, r.kind === "evento" ? (TE[m.tipo] || TE.outro)[1] : r.kind === "compra" ? "Comprou" : r.kind === "certificado" ? "Tirou o certificado" : K[r.kind] ? K[r.kind].n : "");
    });
    // só o ano vem antes dos meses daquele ano
    L.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); return S.asc ? L : L.reverse();
  }
  const icone = r => { const m = r.meta || {}; return r.kind === "evento" ? (TE[m.tipo] || TE.outro)[0] : m.e || K[r.kind].e };
  function drawLinha(L) {
    const falta = S.own ? S.rows.filter(r => VIDA.includes(r.kind) && !(r.meta || {}).data && !(r.meta || {}).ini && !(r.meta || {}).fim).length : 0;
    if (!L.length) return `<div class="acv-hero"><b>🕰️ Linha do tempo</b><p>${S.own ? "Conte a sua história: tudo que tiver data aparece aqui, em ordem." : "Ainda não tem nada com data por aqui."}</p>${S.own ? `<div class="acv-kinds">${VIDA.map(kBtn).join("")}</div>` : ""}</div>`;
    let ano = "";
    return `<div class="acv-lt-top"><button class="btn ghost sm" data-acv-ord>${S.asc ? "⬆️ Do começo até hoje" : "⬇️ Do mais recente ao começo"}</button>${falta ? `<small class="muted">${falta} ${falta > 1 ? "itens sem data não aparecem" : "item sem data não aparece"} aqui</small>` : ""}</div><div class="acv-lt">${L.map(({ r, d, t }) => {
      const y = d.slice(0, 4), cab = y !== ano ? `<h4 class="acv-lt-y">${ano = y}</h4>` : "", m = r.meta || {}, img = (r.media || []).find(u => !isVid(u)), sub = m.inst || m.loja || m.local || "";
      return `${cab}<button class="acv-lt-i k-${r.kind}" data-acv-open="${r.id}"><span class="acv-lt-e">${e(icone(r))}</span><span class="acv-lt-b"><small>${d.length > 4 ? dv(d).replace(/ de \d{4}$/, "") + " · " : ""}${e(t)}</small><b>${e(r.title || K[r.kind].n)}</b>${sub ? `<span>${e(sub)}</span>` : ""}</span>${img ? `<img src="${e(img)}" alt="" loading="lazy">` : ""}</button>`;
    }).join("")}</div>`;
  }
  const kBtn = k => `<button data-acv-new="${k}"><span>${K[k].e}</span>${K[k].n}</button>`;

  async function load() {
    S.rows = []; S.err = false;
    if (typeof sb === "undefined" || !sb) { S.err = true; return }
    try {
      const { data, error } = await sb.from("acervo").select("*").eq("user_id", S.uid).order("pinned", { ascending: false }).order("created_at", { ascending: false }).limit(300);
      if (error) S.err = true; else S.rows = data || [];
    } catch (x) { S.err = true }
  }
  async function mount(el, uid, own) {
    const same = S.uid === uid && S.at && Date.now() - S.at < 90000 && !S.err;
    if (S.uid !== uid) S.f = "";
    S.el = el; S.uid = uid; S.own = !!own;
    if (same) return draw();
    el.innerHTML = `<div class="acv-load">${typeof hippoLoad === "function" ? hippoLoad("Abrindo o acervo…") : "…"}</div>`;
    await load(); S.at = Date.now(); if (S.el !== el) return; draw();
  }

  /* ---------- um "post" de cada tipo ---------- */
  function card(r) {
    const m = r.meta || {}, img = (r.media || []).find(u => !isVid(u)), more = (r.media || []).length > 1 ? `<span class="acv-n">+${r.media.length - 1}</span>` : "", pin = r.pinned ? `<span class="acv-pin" title="Fixado">📌</span>` : "";
    const open = `data-acv-open="${r.id}"`;
    switch (r.kind) {
      case "foto": return `<button class="acv-c acv-foto" ${open}>${pin}<span class="acv-ph">${img ? `<img src="${e(img)}" alt="" loading="lazy">` : ""}${more}</span>${r.title ? `<span class="acv-cap">${e(r.title)}</span>` : ""}${m.local ? `<small>📍 ${e(m.local)}</small>` : ""}</button>`;
      case "video": { const y = ytId(r.url), v = (r.media || []).find(isVid); return `<button class="acv-c acv-video" ${open}>${pin}<span class="acv-scr">${y ? `<img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="" loading="lazy">` : v ? `<video src="${e(v)}#t=0.5" muted playsinline preload="metadata"></video>` : ""}<i class="acv-play">▶</i></span><span class="acv-vt"><b>${e(r.title || "Vídeo")}</b>${y ? `<small>YouTube</small>` : ""}</span></button>` }
      case "arte": return `<button class="acv-c acv-arte" ${open}>${pin}<span class="acv-frame">${img ? `<img src="${e(img)}" alt="" loading="lazy">` : ""}${more}</span><span class="acv-plate"><b>${e(r.title || "Sem título")}</b><small>${e(m.tec || "Arte")} · ${new Date(r.created_at).getFullYear()}</small></span></button>`;
      case "desenho": return `<button class="acv-c acv-desenho" ${open}>${pin}<i class="acv-tape l"></i><i class="acv-tape r"></i><span class="acv-pp">${img ? `<img src="${e(img)}" alt="" loading="lazy">` : ""}${more}</span><span class="acv-hand">${e(r.title || "desenho")}${m.mat ? ` <small>· ${e(m.mat)}</small>` : ""}</span></button>`;
      case "projeto": return `<button class="acv-c acv-proj" ${open}>${pin}${img ? `<span class="acv-pc"><img src="${e(img)}" alt="" loading="lazy"></span>` : `<span class="acv-pc none">🚀</span>`}<span class="acv-pb"><span class="acv-st ${e(m.st || "andamento")}">${ST[m.st] || ST.andamento}</span><b>${e(r.title)}</b>${r.body ? `<small>${e(r.body.slice(0, 120))}${r.body.length > 120 ? "…" : ""}</small>` : ""}${(m.tags || []).length ? `<span class="acv-tags">${m.tags.slice(0, 4).map(t => `<i>${e(t)}</i>`).join("")}</span>` : ""}</span></button>`;
      case "link": { const h = host(r.url); return `<button class="acv-c acv-link" ${open}>${pin}<span class="acv-fav">${e((h[0] || "🔗").toUpperCase())}</span><span class="acv-lb"><small>${e(h)}</small><b>${e(r.title || h)}</b>${r.body ? `<span>${e(r.body.slice(0, 90))}</span>` : ""}</span><span class="acv-arr">↗</span></button>` }
      case "texto": return `<button class="acv-c acv-texto" ${open}>${pin}<b>${e(r.title)}</b><span class="acv-tx">${e(r.body.slice(0, 260))}${r.body.length > 260 ? "…" : ""}</span><small>Ler ${r.body.length > 260 ? "tudo" : ""} →</small></button>`;
      case "conquista": return `<button class="acv-c acv-conq" ${open}>${pin}<span class="acv-medal">${e(m.e || "🏆")}</span><b>${e(r.title)}</b>${r.body ? `<small>${e(r.body.slice(0, 100))}</small>` : ""}${m.data ? `<span class="acv-date">${dv(m.data)}</span>` : ""}</button>`;
      case "compra": return `<button class="acv-c acv-compra" ${open}>${pin}${img ? `<span class="acv-cimg"><img src="${e(img)}" alt="" loading="lazy">${more}</span>` : `<span class="acv-cimg none">🛍️</span>`}<b>${e(r.title)}</b>${m.loja ? `<small>${e(m.loja)}</small>` : ""}${m.data || m.valor ? `<span class="acv-tot"><span>${dv(m.data)}</span><b>${e(m.valor || "")}</b></span>` : ""}</button>`;
      case "escola": return `<button class="acv-c acv-escola" ${open}>${pin}<small>${e(NV[m.nv] || "Escolaridade")}</small><b>${e(r.title)}</b>${m.inst ? `<span>${e(m.inst)}</span>` : ""}<i>${SE[m.st] || ""}${per(m) ? ` · ${per(m)}` : ""}</i></button>`;
      case "certificado": return `<button class="acv-c acv-cert" ${open}>${pin}${img ? `<span class="acv-cimg"><img src="${e(img)}" alt="" loading="lazy">${more}</span>` : ""}<small>Certificado</small><b>${e(r.title)}</b>${m.inst ? `<span>${e(m.inst)}</span>` : ""}<i>${[m.horas ? `${e(m.horas)} horas` : "", dv(m.data)].filter(Boolean).join(" · ")}</i><span class="acv-selo">★</span></button>`;
      case "emprego": return `<button class="acv-c acv-emp" ${open}>${pin}<span class="acv-fenda"></span>${img ? `<img class="acv-elogo" src="${e(img)}" alt="" loading="lazy">` : `<span class="acv-elogo">💼</span>`}<b>${e(r.title)}</b>${m.inst ? `<span>${e(m.inst)}</span>` : ""}${per(m) ? `<small>${per(m)}</small>` : ""}${m.atual ? `<i>Emprego atual</i>` : ""}</button>`;
      case "evento": { const t = TE[m.tipo] || TE.outro; return `<button class="acv-c acv-evt" ${open}>${pin}${img ? `<span class="acv-cimg"><img src="${e(img)}" alt="" loading="lazy">${more}</span>` : ""}<span class="acv-eb"><small>${t[0]} ${t[1]}</small><b>${e(r.title)}</b>${m.local ? `<span>📍 ${e(m.local)}</span>` : ""}</span>${m.data ? `<span class="acv-canhoto">${dv(m.data)}</span>` : ""}</button>` }
      case "marco": return `<button class="acv-c acv-marco" ${open}>${pin}<span class="acv-me">${e(m.e || "⭐")}</span>${m.data ? `<small>${dv(m.data)}</small>` : ""}<b>${e(r.title)}</b>${r.body ? `<span>${e(r.body.slice(0, 120))}${r.body.length > 120 ? "…" : ""}</span>` : ""}${img ? `<span class="acv-cimg"><img src="${e(img)}" alt="" loading="lazy">${more}</span>` : ""}</button>`;
    }
    return "";
  }
  function draw() {
    const el = S.el; if (!el) return;
    if (S.err) { el.innerHTML = S.own ? `<div class="panel empty acv-empty"><b>Acervo quase pronto</b>Falta rodar o arquivo de SQL do acervo no Supabase.</div>` : `<div class="panel empty acv-empty"><b>Não consegui abrir o Acervo</b>Confira a internet e tente de novo.<br><button class="btn sm" data-acv-re style="margin-top:10px">Tentar de novo</button></div>`; return }
    if (S.f && S.f !== "linha" && !S.rows.some(r => r.kind === S.f)) S.f = "";
    const lt = S.rows.length ? linha() : []; if (S.f === "linha" && !S.own && !lt.length) S.f = "";
    const kinds = Object.keys(K).filter(k => S.rows.some(r => r.kind === k)), list = S.rows.filter(r => !S.f || r.kind === S.f);
    if (!S.rows.length) { el.innerHTML = S.own ? `<div class="acv-hero"><b>Seu acervo</b><p>Guarde aqui fotos, vídeos, projetos e momentos da sua vida.</p><details class="acv-nv"><summary class="btn">${typeof ic === "function" ? ic("plus") : ""}Adicionar</summary><div class="acv-kinds">${[...VIDA, ...CRIA].map(kBtn).join("")}</div></details></div>` : `<div class="panel empty acv-empty"><b>Acervo vazio</b>${typeof pName === "function" && pOf(S.uid).username ? esc(pName(pOf(S.uid))) + " ainda não colocou nada aqui." : "Ainda não tem nada por aqui."} Quando a pessoa adicionar fotos, vídeos ou momentos, eles aparecem nesta aba.</div>`; return }
    el.innerHTML = `<div class="acv-bar"><div class="acv-fil"><button class="${S.f ? "" : "on"}" data-acv-f="">Tudo <i>${S.rows.length}</i></button>${S.own || lt.length ? `<button class="${S.f === "linha" ? "on" : ""}" data-acv-f="linha">🕰️ Linha do tempo</button>` : ""}${kinds.map(k => `<button class="${S.f === k ? "on" : ""}" data-acv-f="${k}">${K[k].e} ${K[k].p} <i>${S.rows.filter(r => r.kind === k).length}</i></button>`).join("")}</div>${S.own ? `<button class="btn sm" data-acv-add>＋ Adicionar</button>` : ""}</div>
      ${S.f === "linha" ? drawLinha(lt) : `<div class="acv-grid">${list.map(card).join("")}</div>`}`;
  }

  /* ---------- ver um item ---------- */
  function view(id) {
    const r = S.rows.find(x => x.id === id); if (!r) return; const m = r.meta || {}, x = K[r.kind], imgs = (r.media || []).filter(u => !isVid(u)), vid = (r.media || []).find(isVid), y = ytId(r.url), u = safeUrl(r.url);
    let media = "";
    if (r.kind === "video") media = y ? `<div class="acv-vbox"><iframe src="https://www.youtube-nocookie.com/embed/${y}" title="${e(r.title)}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>` : vid ? `<video class="acv-vbig" src="${e(vid)}" controls playsinline></video>` : "";
    else if (imgs.length) media = `<div class="acv-gal${imgs.length > 1 ? " multi" : ""}">${imgs.map(s => `<img src="${e(s)}" alt="" loading="lazy">`).join("")}</div>`;
    const info = [r.kind === "arte" && m.tec ? `🖌️ ${e(m.tec)}` : "", r.kind === "desenho" && m.mat ? `✏️ ${e(m.mat)}` : "", r.kind === "foto" && m.local ? `📍 ${e(m.local)}` : "", r.kind === "projeto" ? ST[m.st] || ST.andamento : "", r.kind === "evento" ? (TE[m.tipo] || TE.outro).join(" ") : "", r.kind === "evento" && m.local ? `📍 ${e(m.local)}` : "", m.com ? `👥 Com ${e(m.com)}` : "", m.nv ? NV[m.nv] || "" : "", m.inst ? `🏛️ ${e(m.inst)}` : "", r.kind === "escola" ? SE[m.st] || "" : "", per(m) ? `📅 ${per(m)}` : "", m.horas ? `⏱️ ${e(m.horas)} horas` : "", m.loja ? `🏬 ${e(m.loja)}` : "", m.valor ? `💰 ${e(m.valor)}` : "", m.data ? `📅 ${dv(m.data)}` : "", `Adicionado em ${dt(r.created_at)}`].filter(Boolean);
    modalShell(`<div class="acv-view k-${r.kind}"><span class="acv-kind">${x.e} ${x.n}</span>${["conquista", "marco"].includes(r.kind) ? `<div class="acv-medal big">${e(icone(r))}</div>` : ""}<h2>${e(r.title || x.n)}</h2>
      ${media}${r.body ? `<div class="acv-body${r.kind === "texto" ? " txt" : ""}">${e(r.body).replace(/\n/g, "<br>")}</div>` : ""}
      ${(m.tags || []).length ? `<div class="acv-tags">${m.tags.map(t => `<i>${e(t)}</i>`).join("")}</div>` : ""}
      ${u && r.kind !== "video" ? `<a class="btn" href="${e(u)}" target="_blank" rel="noopener noreferrer">${r.kind === "projeto" ? "Ver projeto" : r.kind === "certificado" ? "Conferir certificado" : "Abrir link"} ↗ <small>${e(host(u))}</small></a>` : ""}
      ${u && r.kind === "video" && !y ? `<a class="btn ghost" href="${e(u)}" target="_blank" rel="noopener noreferrer">Abrir vídeo ↗</a>` : ""}
      <p class="muted acv-info">${info.join(" · ")}</p>
      ${S.own ? `<div class="pl-row acv-own"><button class="btn ghost sm" data-acv-pin="${r.id}">${r.pinned ? "Desafixar" : "📌 Fixar no topo"}</button><button class="btn ghost sm" data-acv-edit="${r.id}">✏️ Editar</button><button class="btn ghost sm danger" data-acv-del="${r.id}">🗑️ Apagar</button></div>` : ""}</div>`, true);
  }

  /* ---------- criar / editar ---------- */
  let F = null;
  function pickKind() {
    modalShell(`<h2>Adicionar ao acervo</h2><p class="sub">Fica só no seu perfil, separado do feed.</p>${[["Minha vida", VIDA], ["Criações e mídia", CRIA]].map(([t, ks]) => `<h3 class="acv-pt">${t}</h3><div class="acv-pick">${ks.map(k => `<button data-acv-new="${k}"><span>${K[k].e}</span><b>${K[k].n}</b><small>${K[k].d}</small></button>`).join("")}</div>`).join("")}`);
  }
  function form(kind, r) {
    F = { kind, id: r ? r.id : null, media: r ? (r.media || []).slice() : [], old: r ? (r.media || []).slice() : [] };
    const m = (r && r.meta) || {}, x = K[kind], v = k => e(r ? r[k] || "" : ""), needImg = ["foto", "arte", "desenho"].includes(kind);
    const opts = (o, cur) => Object.entries(o).map(([k, n]) => `<option value="${k}"${cur === k ? " selected" : ""}>${n}</option>`).join("");
    const fields = {
      foto: `<label>Legenda<input name="title" maxlength="100" value="${v("title")}" placeholder="Ex.: pôr do sol na praia"></label><label>Local (opcional)<input name="local" maxlength="60" value="${e(m.local || "")}"></label>${dField("data", "Quando foi (opcional, entra na linha do tempo)", m.data, 1)}`,
      video: `<label>Título<input name="title" maxlength="100" required value="${v("title")}"></label><label>Link do YouTube (ou envie um vídeo de até 60 s)<input name="url" type="url" maxlength="500" value="${v("url")}" placeholder="https://youtube.com/…"></label><label>Descrição<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      arte: `<label>Nome da obra<input name="title" maxlength="100" required value="${v("title")}"></label><label>Técnica<input name="tec" maxlength="40" value="${e(m.tec || "")}" placeholder="Ex.: arte digital, aquarela, edição" list="acv-tec"><datalist id="acv-tec"><option>Arte digital</option><option>Pintura</option><option>Aquarela</option><option>Edição de foto</option><option>Pixel art</option><option>3D</option><option>Colagem</option></datalist></label><label>Sobre a obra<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      desenho: `<label>Título<input name="title" maxlength="100" value="${v("title")}"></label><label>Material<input name="mat" maxlength="40" value="${e(m.mat || "")}" placeholder="Ex.: lápis, caneta, giz" list="acv-mat"><datalist id="acv-mat"><option>Lápis</option><option>Caneta</option><option>Lápis de cor</option><option>Marcador</option><option>Carvão</option><option>Tablet</option></datalist></label><label>Comentário<textarea name="body" maxlength="1000" rows="2">${v("body")}</textarea></label>`,
      projeto: `<label>Nome do projeto<input name="title" maxlength="100" required value="${v("title")}"></label><label>Situação<select name="st">${Object.entries(ST).map(([k, n]) => `<option value="${k}"${(m.st || "andamento") === k ? " selected" : ""}>${n}</option>`).join("")}</select></label><label>O que é<textarea name="body" maxlength="2000" rows="4">${v("body")}</textarea></label><label>Tags (separe por vírgula)<input name="tags" maxlength="120" value="${e((m.tags || []).join(", "))}" placeholder="Ex.: site, jogo, escola"></label><label>Link (opcional)<input name="url" type="url" maxlength="500" value="${v("url")}" placeholder="https://"></label>`,
      link: `<label>Endereço<input name="url" type="url" maxlength="500" required value="${v("url")}" placeholder="https://"></label><label>Título<input name="title" maxlength="100" value="${v("title")}" placeholder="Ex.: meu canal"></label><label>Por que vale a pena<textarea name="body" maxlength="500" rows="2">${v("body")}</textarea></label>`,
      texto: `<label>Título<input name="title" maxlength="100" required value="${v("title")}"></label><label>Texto<textarea name="body" maxlength="4000" rows="10" required>${v("body")}</textarea></label>`,
      conquista: `<div class="acv-erow"><label class="acv-em">Ícone<input name="e" maxlength="4" value="${e(m.e || "🏆")}"></label><label>Conquista<input name="title" maxlength="100" required value="${v("title")}" placeholder="Ex.: passei no vestibular"></label></div>${dField("data", "Quando", m.data, 1)}<div class="acv-emos">${["🏆", "🥇", "🎓", "📜", "⚽", "🎮", "🎸", "💪", "🚗", "✈️", "💼", "❤️"].map(x => `<button type="button" data-acv-emo="${x}">${x}</button>`).join("")}</div><label>Conte mais<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      compra: `<label>O que você comprou<input name="title" maxlength="100" required value="${v("title")}" placeholder="Ex.: meu primeiro carro"></label><label>Loja ou marca (opcional)<input name="loja" maxlength="60" value="${e(m.loja || "")}"></label><label>Valor (opcional, aparece para quem vê)<input name="valor" maxlength="20" value="${e(m.valor || "")}" placeholder="Ex.: R$ 2.500"></label>${dField("data", "Quando comprou", m.data, 1)}<label>Por que você se orgulha<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      escola: `<label>Nível<select name="nv">${opts(NV, m.nv || "medio")}</select></label><label>Curso ou etapa<input name="title" maxlength="100" required value="${v("title")}" placeholder="Ex.: Administração"></label><label>Instituição<input name="inst" maxlength="80" value="${e(m.inst || "")}"></label><label>Situação<select name="st">${opts(SE, m.st || "concluido")}</select></label>${dField("ini", "Começou em", m.ini)}${dField("fim", "Terminou em (ou previsão)", m.fim)}<label>Conte mais<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      certificado: `<label>Nome do curso<input name="title" maxlength="100" required value="${v("title")}"></label><label>Quem emitiu<input name="inst" maxlength="80" value="${e(m.inst || "")}" placeholder="Ex.: Senai, Udemy"></label><label>Carga horária (opcional)<input name="horas" inputmode="numeric" maxlength="5" value="${e(m.horas || "")}" placeholder="Ex.: 40"></label>${dField("data", "Concluído em", m.data, 1)}<label>Link para conferir (opcional)<input name="url" type="url" maxlength="500" value="${v("url")}" placeholder="https://"></label><label>O que aprendeu<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label><p class="muted acv-note">⚠️ Antes de enviar a imagem, cubra CPF, RG e outros documentos.</p>`,
      emprego: `<label>Cargo<input name="title" maxlength="100" required value="${v("title")}"></label><label>Empresa<input name="inst" maxlength="80" value="${e(m.inst || "")}"></label>${dField("ini", "Entrou em", m.ini)}<label class="acv-chk"><input type="checkbox" name="atual"${m.atual ? " checked" : ""}> Trabalho aqui atualmente</label>${dField("fim", "Saiu em", m.fim)}<label>O que você faz ou fazia<textarea name="body" maxlength="1000" rows="3">${v("body")}</textarea></label>`,
      evento: `<label>Tipo<select name="tipo">${Object.entries(TE).map(([k, t]) => `<option value="${k}"${(m.tipo || "familia") === k ? " selected" : ""}>${t[0]} ${t[1]}</option>`).join("")}</select></label><label>Nome do evento<input name="title" maxlength="100" required value="${v("title")}" placeholder="Ex.: Natal na casa da vó"></label><label>Local (opcional)<input name="local" maxlength="60" value="${e(m.local || "")}"></label><label>Com quem (opcional)<input name="com" maxlength="100" value="${e(m.com || "")}"></label>${dField("data", "Quando foi", m.data, 1)}<label>Como foi<textarea name="body" maxlength="2000" rows="4">${v("body")}</textarea></label>`,
      marco: `<div class="acv-erow"><label class="acv-em">Ícone<input name="e" maxlength="4" value="${e(m.e || "⭐")}"></label><label>O que aconteceu<input name="title" maxlength="100" required value="${v("title")}" placeholder="Ex.: mudei de cidade"></label></div><div class="acv-emos">${["⭐", "👶", "❤️", "💍", "🏠", "🐶", "🚗", "✈️", "🎓", "💪", "🙏", "🌎"].map(x => `<button type="button" data-acv-emo="${x}">${x}</button>`).join("")}</div>${dField("data", "Quando (pelo menos o ano)", m.data, 1)}<label>Conte essa história<textarea name="body" maxlength="2000" rows="4">${v("body")}</textarea></label>`,
    };
    const up = ["foto", "arte", "desenho", "projeto", "video", "compra", "escola", "certificado", "emprego", "evento", "marco"].includes(kind);
    modalShell(`<form class="acv-form" data-acv-form><h2>${x.e} ${r ? "Editar" : x.g ? "Nova" : "Novo"} ${x.n.toLowerCase()}</h2>
      ${up ? `<div class="acv-up" id="acv-up"></div><button type="button" class="btn ghost sm" data-acv-file>${kind === "video" ? "🎬 Escolher vídeo (até 60 s)" : kind === "projeto" ? "🖼️ Imagem de capa" : "🖼️ Escolher imagens (até 8)"}</button>${needImg ? `<small class="muted"> obrigatório</small>` : ""}` : ""}
      ${fields[kind]}<div class="pl-row"><button class="btn" type="submit">${r ? "Salvar" : "Adicionar ao acervo"}</button><button class="btn ghost" type="button" data-close>Cancelar</button></div>
      <p class="muted acv-note">Quem vê: você, seus amigos e, se o seu perfil for público, qualquer pessoa com o link. Só poste o que é seu ou que você tem direito de mostrar.</p></form>`);
    drawUp();
  }
  function drawUp() { const b = document.getElementById("acv-up"); if (!b || !F) return; b.innerHTML = F.media.map((u, i) => `<span>${isVid(u) || u.startsWith("blob:v") ? `<video src="${e(u)}" muted playsinline></video>` : `<img src="${e(u)}" alt="">`}<button type="button" data-acv-rm="${i}" aria-label="Tirar">✕</button></span>`).join("") }
  async function addFiles() {
    const kind = F.kind, i = document.createElement("input"); i.type = "file"; i.hidden = true;
    i.accept = kind === "video" ? "video/*" : "image/*"; if (!["video", "projeto"].includes(kind)) i.multiple = true;
    document.body.append(i);
    const files = await new Promise(res => { i.onchange = () => res([...i.files]); i.oncancel = () => res([]); i.click() }); i.remove();
    if (!files.length) return;
    try {
      if (kind === "video") {
        if (typeof mdPrepVideo !== "function") return toast("Envio de vídeo indisponível neste navegador.");
        const b = await mdPrepVideo(files[0], 60); if (!b) return; toast("Enviando vídeo…");
        F.media = [await hmUpload(b)];
      } else {
        const max = kind === "projeto" ? 1 : 8, room = max - F.media.length; if (room <= 0) return toast(`Máximo de ${max} imagem${max > 1 ? "s" : ""}.`);
        if (kind === "projeto") F.media = [];
        toast("Enviando…");
        for (const f of files.slice(0, kind === "projeto" ? 1 : room)) { const b = await hmResize(f, 1600); F.media.push(await hmUpload(b)) }
      }
      drawUp();
    } catch (x) { toast(x && x.message && /limite/.test(x.message) ? x.message : "Não consegui enviar. Tente de novo.") }
  }
  async function submit(f) {
    if (S.busy) return; const fd = new FormData(f), g = k => String(fd.get(k) || "").trim(), kind = F.kind;
    if (["foto", "arte", "desenho"].includes(kind) && !F.media.length) return toast("Escolha pelo menos uma imagem.");
    if (kind === "video" && !F.media.length && !ytId(g("url"))) return toast("Envie um vídeo ou cole um link do YouTube.");
    const url = g("url"); if (url && !/^https?:\/\//i.test(url)) return toast("O link precisa começar com https://");
    const meta = {};
    if (kind === "foto" && g("local")) meta.local = g("local").slice(0, 60);
    if (kind === "arte" && g("tec")) meta.tec = g("tec").slice(0, 40);
    if (kind === "desenho" && g("mat")) meta.mat = g("mat").slice(0, 40);
    if (kind === "projeto") { meta.st = ST[g("st")] ? g("st") : "andamento"; const t = g("tags").split(",").map(s => s.trim()).filter(Boolean).slice(0, 8).map(s => s.slice(0, 20)); if (t.length) meta.tags = t }
    if (kind === "conquista") { meta.e = (g("e") || "🏆").slice(0, 4) }
    if (["compra", "certificado", "evento", "marco", "conquista", "foto"].includes(kind)) {
      const d = dRead(g, "data"); if (d === null) return toast("Confira a data: coloque pelo menos o ano, com 4 números.");
      if (kind === "marco" && !d) return toast("Coloque pelo menos o ano desse momento."); if (d) meta.data = d;
    }
    if (kind === "escola" || kind === "emprego") {
      const i = dRead(g, "ini"), f = dRead(g, "fim"); if (i === null || f === null) return toast("Confira as datas: coloque pelo menos o ano, com 4 números.");
      if (kind === "emprego" && fd.get("atual")) meta.atual = true;
      if (i && f && !meta.atual && f.slice(0, Math.min(i.length, f.length)) < i.slice(0, Math.min(i.length, f.length))) return toast("A data de fim está antes do começo.");
      if (i) meta.ini = i; if (f && !meta.atual) meta.fim = f;
    }
    if (kind === "escola") { meta.nv = NV[g("nv")] ? g("nv") : "outro"; meta.st = SE[g("st")] ? g("st") : "concluido" }
    if (kind === "evento") meta.tipo = TE[g("tipo")] ? g("tipo") : "outro";
    if (kind === "marco") meta.e = (g("e") || "⭐").slice(0, 4);
    const txt = { compra: { loja: 60, valor: 20 }, escola: { inst: 80 }, certificado: { inst: 80, horas: 5 }, emprego: { inst: 80 }, evento: { local: 60, com: 100 } }[kind] || {};
    Object.entries(txt).forEach(([k, n]) => { if (g(k)) meta[k] = g(k).slice(0, n) });
    const row = { kind, title: g("title").slice(0, 100), body: g("body").slice(0, 4000), url: url || null, media: F.media, meta };
    if (!row.title && kind === "link") row.title = host(url);
    S.busy = true;
    try {
      if (F.id) { const { error } = await sb.from("acervo").update(row).eq("id", F.id); if (error) throw error; Object.assign(S.rows.find(r => r.id === F.id) || {}, row); F.old.filter(u => !F.media.includes(u)).forEach(u => typeof hmRemoveFile === "function" && hmRemoveFile(u)) }
      else { const { data, error } = await sb.from("acervo").insert(row).select().single(); if (error) throw error; S.rows.unshift(data); S.rows.sort((a, b) => (b.pinned - a.pinned) || 0) }
      closeModal(); draw(); toast(F.id ? "Salvo." : "Adicionado ao seu acervo! ✨"); F = null;
    } catch (x) { toast(/schema cache|does not exist/i.test(x.message || "") ? "Falta rodar o SQL do acervo no Supabase." : "Não consegui salvar. Tente de novo.") }
    S.busy = false;
  }

  document.addEventListener("click", async ev => {
    const t = ev.target; let b;
    if ((b = t.closest("[data-acv-f]")) && S.el && S.el.contains(b)) { S.f = b.dataset.acvF; return draw() }
    if (t.closest("[data-acv-ord]") && S.el && S.el.contains(t)) { S.asc = !S.asc; return draw() }
    if ((b = t.closest("[data-acv-open]"))) { return view(b.dataset.acvOpen) }
    if (t.closest("[data-acv-re]")) { S.at = 0; return mount(S.el, S.uid, S.own) }
    if (!S.own) return;
    if (t.closest("[data-acv-add]")) return pickKind();
    if ((b = t.closest("[data-acv-new]"))) return form(b.dataset.acvNew);
    if (t.closest("[data-acv-file]")) return addFiles();
    if ((b = t.closest("[data-acv-rm]")) && F) { F.media.splice(+b.dataset.acvRm, 1); return drawUp() }
    if ((b = t.closest("[data-acv-emo]"))) { const i = b.closest("form").querySelector("[name=e]"); if (i) i.value = b.dataset.acvEmo; return }
    if ((b = t.closest("[data-acv-edit]"))) { const r = S.rows.find(x => x.id === b.dataset.acvEdit); if (r) form(r.kind, r); return }
    if ((b = t.closest("[data-acv-pin]"))) { const r = S.rows.find(x => x.id === b.dataset.acvPin); if (!r) return; const { error } = await sb.from("acervo").update({ pinned: !r.pinned }).eq("id", r.id); if (error) return toast("Não consegui."); r.pinned = !r.pinned; S.rows.sort((a, c) => (c.pinned - a.pinned) || (new Date(c.created_at) - new Date(a.created_at))); closeModal(); draw(); return }
    if ((b = t.closest("[data-acv-del]"))) { if (!confirm("Apagar este item do acervo?")) return; const r = S.rows.find(x => x.id === b.dataset.acvDel); const { error } = await sb.from("acervo").delete().eq("id", r.id); if (error) return toast("Não consegui apagar."); (r.media || []).forEach(u => typeof hmRemoveFile === "function" && hmRemoveFile(u)); S.rows = S.rows.filter(x => x !== r); closeModal(); draw(); toast("Apagado."); return }
  });
  document.addEventListener("submit", ev => { const f = ev.target.closest && ev.target.closest("[data-acv-form]"); if (!f) return; ev.preventDefault(); submit(f) });
  window.ACV = { mount, K, _S: S };
})();
