/* Jogos Enzola — Movimento, parte interativa: área do membro (carteirinha, missão do mês, missão da semana, moldura), mural,
   Enzola Day (9/11: bolo, parabéns, 9 velas), aniversário do Movimento (13/09: retrospectiva, quiz e selo do ano), contagem regressiva
   e o presente de aniversário de cada pessoa. Banco: movimento-2.sql, que confere tudo de novo na hora de dar o prêmio.
   A página em si fica em home.js (renderMovimento). Para ver uma data antes da hora: MVD.teste("2027-11-09"). */
window.MVD = (function () {
  let falso = "", A = null, at = 0, mural = null, quiz = null; const e = s => esc(s == null ? "" : s), num = n => Number(n || 0).toLocaleString("pt-BR"), pl = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`;
  const hoje = () => falso || spDay(0), ano = () => hoje().slice(0, 4), md = () => hoje().slice(5), faltam = d => Math.round((Date.parse(`${ano()}-${d}T12:00:00Z`) - Date.parse(hoje() + "T12:00:00Z")) / 864e5), mes = () => new Date(hoje() + "T12:00:00").toLocaleDateString("pt-BR", { month: "long" });
  const barra = (v, m, l) => `<div class="mvx-b" role="progressbar" aria-label="${l}" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${Math.min(v, m)}"><i style="transform:scaleX(${Math.min(1, v / Math.max(1, m))})"></i></div>`, $m = id => document.getElementById(id);
  const conta = () => user && !ehConv(), chave = { missao: () => "missao-" + hoje().slice(0, 7), semana: () => { const d = new Date(hoje() + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return "semana-" + d.toISOString().slice(0, 10) }, velas: () => "velas-" + ano(), selo: () => "selo-" + ano() }, pegou = k => !!(A && (A.pego || []).includes(chave[k]()));
  const SEM = [m => `Jogue ${m} partidas`, m => `Jogue ${m} jogos diferentes`, m => `Jogue em ${m} dias`];
  async function carrega(ja) { if (!sb) return; if (!ja && A && Date.now() - at < 3e4) return; const r = await sb.rpc("mov_area").then(x => x, () => ({ error: 1 })); if (!r.error && r.data) { A = r.data; at = Date.now() } }

  /* ---------- área do membro ---------- */
  const resgate = (k, ok, falta) => pegou(k) ? `<span class="mvx-ok">${ic("check")}Recebido</span>` : ok ? `<button class="mvx-bt" data-mv="premio:${k}">Resgatar</button>` : `<small>${falta}</small>`;
  function area() {
    const b = $m("mvp-area"); if (!b) return; if (!A || !A.missao) { b.hidden = true; return } const M = A.missao, eu = conta() && A.eu, S = A.semana, ok = M.v >= M.m; b.hidden = false;
    b.innerHTML = `${eu ? `<h2>Área do membro</h2><div class="mvx-ct"><canvas width="1012" height="638" role="img" aria-label="Carteirinha de ${e(eu.nome)}, ${movN4(eu.n)}"></canvas><div><button class="mvx-bt" data-mv="baixa">Baixar carteirinha</button>${navigator.share ? `<button class="mvx-bt l" data-mv="compartilha">Compartilhar</button>` : ""}</div></div>` : ""}
      <article class="mvx-cx"><header><h3>Missão de ${mes()}</h3><small>${pl(M.n, "membro", "membros")}</small></header><p>Os membros jogam <b>${num(M.m)} partidas</b> juntos até o fim do mês.</p>${barra(M.v, M.m, "Missão do Movimento")}<footer><span>${num(Math.min(M.v, M.m))} de ${num(M.m)}</span><span>100 moedas e baú raro</span>${eu ? resgate("missao", ok && M.eu >= 10, M.eu < 10 ? `faltam ${10 - M.eu} partidas suas` : "em andamento") : ""}</footer>${eu ? "" : `<p class="mvx-nt">Só quem é membro participa e recebe o prêmio.</p>`}</article>
      ${eu && S ? `<article class="mvx-cx"><header><h3>Sua missão da semana</h3><small>muda na segunda</small></header><p><b>${SEM[S.k](S.m)}</b></p>${barra(S.v, S.m, "Missão da semana")}<footer><span>${S.v} de ${S.m}</span><span>50 moedas e baú comum</span>${resgate("semana", S.v >= S.m, "em andamento")}</footer></article>
      <article class="mvx-cx mvx-mo"><span class="avm m-movimento">${avatar1(semEnf(profile && profile.avatar))}</span><div><h3>Moldura do Movimento</h3><p>Exclusiva para membros oficiais.</p>${A.moldura ? typeof enfDe === "function" && enfDe(profile && profile.avatar, "m") === "movimento" ? `<span class="mvx-ok">${ic("check")}Em uso</span>` : `<button class="mvx-bt" data-mv="usa">Usar na minha foto</button>` : `<button class="mvx-bt" data-mv="premio:moldura">Pegar moldura</button>`}</div></article>` : ""}`;
    if (eu) carteira(b.querySelector("canvas"));
  }
  const PR = { missao: "+100 Enzola Coins e um baú raro!", semana: "+50 Enzola Coins e um baú comum!", moldura: "A moldura é sua! Toque em Usar na minha foto.", velas: "+99 Enzola Coins e um baú épico!", selo: "+80 Enzola Coins, um baú raro e o selo do ano!" };
  async function rpc(nome, args, b) { if (b) b.disabled = true; const r = await sb.rpc(nome, args).then(x => x, () => ({ error: {} })); if (b) b.disabled = false; if (r.error) { toast(r.error.code === "P0001" ? r.error.message + "." : "Não consegui agora. Tente de novo."); return null } return r }
  const carteiraW = d => { if (!d) return; if (typeof walletApply === "function") walletApply(d); if (typeof walletRefresh === "function") walletRefresh() };
  async function premio(k, b, n) { const r = await rpc("mov_premio", { p_tipo: k, p_n: n || 0 }, b); if (!r) return false; carteiraW(r.data); toast(PR[k]); if (typeof lgBeep === "function") lgBeep("ok"); if (k === "selo") delete SL[user.id]; await carrega(true); area(); evento(); return true }

  /* ---------- carteirinha ---------- */
  const img = (src, cors) => new Promise(ok => { const i = new Image(); if (cors) i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src });
  function fotoSrc() { const a = semEnf(profile && profile.avatar) || ""; return /^skin:/.test(a) && typeof skinAvatarSrc === "function" ? skinAvatarSrc(a.slice(5)) : /^reward:/.test(a) && typeof REWARDS !== "undefined" && REWARDS[a.slice(7)] ? REWARDS[a.slice(7)].avatar : /^https?:/.test(a) ? a : "loja/a-classico.webp" }
  async function carteira(c) {
    const eu = A.eu, x = c.getContext("2d"), W = 1012, H = 638, N = "Newsreader, Georgia, serif", F = "Figtree, system-ui, sans-serif"; try { await Promise.all([document.fonts.load(`800 60px Newsreader`), document.fonts.load(`700 30px Figtree`)]) } catch (er) { }
    const src = fotoSrc(), [ft, logo, hip] = await Promise.all([img(src, /^https?:/.test(src)), img("logo.png"), img("hipopotamo.webp")]), foto = ft || await img("loja/a-classico.webp"); if (!c.isConnected) return;
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#1C6E55"); g.addColorStop(.55, "#0F4A38"); g.addColorStop(1, "#0A2A22"); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, W, H, 44); x.fill(); x.save(); x.clip();
    x.strokeStyle = "rgba(242,193,78,.16)"; x.lineWidth = 2; for (let k = 0; k < 36; k++) { x.save(); x.translate(800, 340); x.rotate(k * Math.PI / 18); x.beginPath(); x.ellipse(120, 0, 210, 92, 0, 0, 7); x.stroke(); x.restore() }
    if (hip) { const h = 400, w = h * hip.width / hip.height; x.globalAlpha = .96; x.drawImage(hip, W - w - 30, H - h - 40, w, h); x.globalAlpha = 1 }
    x.fillStyle = "#0A2A22"; x.fillRect(0, H - 74, W, 74); x.restore(); x.strokeStyle = "#F2C14E"; x.lineWidth = 6; x.beginPath(); x.roundRect(14, 14, W - 28, H - 28, 34); x.stroke();
    if (logo) x.drawImage(logo, 54, 46, 66, 66 * logo.height / logo.width); x.textBaseline = "alphabetic"; x.fillStyle = "#F6F3E8"; x.font = `800 46px ${N}`; x.fillText("Movimento Enzola", 142, 92); x.fillStyle = "#A9CDBD"; x.font = `600 24px ${F}`; x.fillText("Carteirinha de membro oficial", 144, 126);
    const cx = 170, cy = 312, R = 104; x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = "#F6F3E8"; x.fill(); x.clip(); if (foto) { const k = Math.max(2 * R / foto.width, 2 * R / foto.height); x.drawImage(foto, cx - foto.width * k / 2, cy - foto.height * k / 2, foto.width * k, foto.height * k) } x.restore(); x.lineWidth = 9; x.strokeStyle = "#F2C14E"; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
    const cabe = (t, max, ini, peso, f) => { let s = ini; do x.font = `${peso} ${s}px ${f}`; while (x.measureText(t).width > max && --s > 20); return s }; x.fillStyle = "#FFFFFF"; if (cabe(eu.nome, 390, 52, 800, N) >= 34) x.fillText(eu.nome, 306, 290); else { const P = eu.nome.split(" "); let a = P.shift(); while (P.length > 1 && (a + " " + P[0]).length <= eu.nome.length / 2 + 2) a += " " + P.shift(); const b = P.join(" "), m = a.length > b.length ? a : b; cabe(m, 390, 40, 800, N); x.fillText(a, 306, 246); if (b) x.fillText(b, 306, 290) } const cg = eu.cargo || "Membro oficial"; x.font = `700 27px ${F}`; const wc = x.measureText(cg).width + 44; x.fillStyle = "#F2C14E"; x.beginPath(); x.roundRect(306, 314, wc, 48, 24); x.fill(); x.fillStyle = "#10231C"; x.fillText(cg, 328, 348);
    const par = (t, v, px) => { x.fillStyle = "#A9CDBD"; x.font = `600 22px ${F}`; x.fillText(t, px, 468); x.fillStyle = "#F6F3E8"; x.font = `700 32px ${F}`; x.fillText(v, px, 508) }; par("Registro", movN4(eu.n), 66); par("Desde", new Date(eu.em).toLocaleDateString("pt-BR", { month: "2-digit", year: "numeric" }), 262); par("Usuário", "@" + uname().slice(0, 16), 440);
    x.fillStyle = "#F2C14E"; x.font = `600 22px ${F}`; x.fillText("Valorizando os hipopótamos desde 13 de setembro de 2023", 54, H - 32);
  }
  async function baixa(comp, b) {
    const c = document.querySelector("#mvp-area canvas"); if (!c) return; b.disabled = true; let bl = null; try { bl = await new Promise(r => c.toBlob(r, "image/png")) } catch (er) { } b.disabled = false; if (!bl) return toast("Não consegui criar a imagem agora.");
    const arq = new File([bl], "carteirinha-movimento-enzola.png", { type: "image/png" }); if (comp && navigator.canShare && navigator.canShare({ files: [arq] })) { try { await navigator.share({ files: [arq], title: "Movimento Enzola" }); return } catch (er) { if (er.name === "AbortError") return } }
    const u = URL.createObjectURL(bl), a = document.createElement("a"); a.href = u; a.download = arq.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }

  /* ---------- mural (o dos membros e o de parabéns usam as mesmas peças) ---------- */
  const evM = () => "enzoladay-" + ano(), abertoED = () => md() >= "11-08" && md() <= "11-11";
  const recado = r => `<li${r.oculto ? ' class="oc"' : ""}><span class="av sm">${avatar(r.avatar)}</span><div><b>${e(r.nome)}</b>${r.cargo ? `<em>${e(r.cargo)}</em>` : ""}<small>${rel(r.em)}${r.oculto ? ", escondido por denúncias" : ""}</small><p>${e(r.texto)}</p></div>${r.apaga ? `<button class="mvx-ic" data-mv="apaga:${r.id}" aria-label="Apagar recado">${ic("trash")}</button>` : conta() ? `<button class="mvx-ic" data-mv="denuncia:${r.id}" aria-label="Denunciar recado" title="Denunciar">${ic("flag")}</button>` : ""}</li>`;
  const forma = (ev, ph, bt) => `<form class="mvx-fm" data-mvf="${ev}"><input maxlength="160" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="mvx-bt">${bt}</button></form>`, lista = (L, vz) => L.length ? `<ul class="mvx-mu">${L.map(recado).join("")}</ul>` : `<p class="mvx-nt">${vz}</p>`;
  async function pintaMural() {
    const b = $m("mvp-mural"); if (!b) return; if (!conta()) { b.hidden = true; return } const r = await sb.rpc("mov_mural_lista", { p_ev: null }).then(x => x, () => ({ error: 1 })), m = $m("mvp-mural"); if (!m || r.error || !Array.isArray(r.data)) return; mural = r.data; m.hidden = false; const at = document.querySelector("[data-mvir=mvp-mural]"); if (at) at.hidden = false;
    const eu = A && A.eu, ja = mural.some(x => x.meu && new Date(x.em).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }) === hoje()); m.innerHTML = `<h2>Mural dos membros</h2>${eu ? ja ? `<p class="mvx-nt">Você já deixou o recado de hoje. Amanhã tem mais.</p>` : forma("", "Seu recado", "Publicar") : `<p class="mvx-nt">Só membros oficiais escrevem aqui.</p>`}${lista(mural, "Nenhum recado ainda. Comece você.")}`;
  }

  /* ---------- datas: contagem, Enzola Day e 13/09 ---------- */
  const fase = () => { const d = md(); return d >= "11-08" && d <= "11-11" ? "ed" : d >= "09-13" && d <= "09-15" ? "mv" : faltam("11-09") > 0 && faltam("11-09") <= 7 ? "ced" : faltam("09-13") > 0 && faltam("09-13") <= 7 ? "cmv" : "" };
  const nomeJogo = s => { const id = { corrida: "race", termo_mais: "termo", silvio: "show" }[s] || s; return ((typeof HUB !== "undefined" && HUB.find(x => x.id === id)) || {}).name || "" };
  const vela = on => `<svg viewBox="0 0 24 60" aria-hidden="true"><rect x="7" y="24" width="10" height="34" rx="3" fill="#F2568F"/><path d="M7 36l10-6M7 48l10-6" stroke="#fff" stroke-width="3" opacity=".7"/>${on ? `<path class="fg" d="M12 2c6 8 5 16 0 18-5-2-6-10 0-18z" fill="#F59E2C"/><path d="M12 10c3 4 2 8 0 9-2-1-3-5 0-9z" fill="#FFE27A"/>` : `<path d="M12 24v-6" stroke="#5b4a3a" stroke-width="2"/>`}</svg>`;
  async function evento() {
    const b = $m("mvp-ev"); if (!b) return; const f = fase(); b.hidden = !f; if (!f) return; b.className = "mvx-ev " + f;
    if (f === "ced" || f === "cmv") { const d = faltam(f === "ced" ? "11-09" : "09-13"); b.innerHTML = `<div class="mvx-cr"><b>${d}</b><span>${d === 1 ? "dia" : "dias"} para ${f === "ced" ? "o Enzola Day" : `o aniversário de ${+ano() - 2023} anos do Movimento`}</span></div><p>${f === "ced" ? "Dia 9 de novembro tem bolo, moedas em dobro, mural de parabéns e um desafio especial." : "Dia 13 de setembro tem retrospectiva, quiz e o selo do ano para o seu perfil."}</p>`; return }
    if (f === "ed") {
      const dia = md() === "11-09", h = Math.min(9, A && A.hoje || 0), depois = md() > "11-09", r = conta() ? await sb.rpc("mov_mural_lista", { p_ev: evM() }).then(x => x, () => ({ error: 1 })) : { data: [] }, B = $m("mvp-ev"), L = r.error ? [] : r.data || []; if (!B) return; const n = pegou("velas") ? 9 : dia ? h : 0;
      B.innerHTML = `<img src="movimento/bolo.webp" alt="Bolo de aniversário com o Enzola no topo" width="560" height="532"><h2>${dia ? "Feliz Enzola Day!" : depois ? "O Enzola Day foi uma festa" : "Amanhã é Enzola Day"}</h2><p>9 de novembro é o aniversário do Enzola, criador do Movimento e do site.${dia ? " Hoje as moedas das partidas valem em dobro." : ""}</p>
        ${conta() && (dia || md() === "11-10") ? `<article class="mvx-cx"><header><h3>Acenda as 9 velas</h3></header><p>${dia ? "Cada partida que dá moedas acende uma vela. Vale só hoje." : "As velas eram para o dia 9. Quem acendeu todas ainda pode resgatar hoje."}</p>${dia || pegou("velas") ? `<div class="mvx-ve" role="img" aria-label="${n} de 9 velas acesas">${Array.from({ length: 9 }, (_, i) => vela(i < n)).join("")}</div>` : ""}<footer><span>${dia ? `${n} de 9` : ""}</span><span>99 moedas e baú épico</span>${resgate("velas", dia ? h >= 9 : true, "em andamento")}</footer></article>` : ""}
        <article class="mvx-cx"><header><h3>Mural de parabéns</h3><small>${pl(L.length, "recado", "recados")}</small></header>${conta() && !L.some(x => x.meu) ? forma(evM(), "Seus parabéns", "Enviar") : ""}${lista(L, "Seja o primeiro a dar os parabéns.")}</article>`; return;
    }
    const r = conta() ? await sb.rpc("mov_retro").then(x => x, () => ({})) : {}, R = r && r.data, B = $m("mvp-ev"); if (!B) return; const a = +ano() - 2023, N = R ? [[R.partidas, "partidas jogadas"], [R.baus, "baús abertos"], [R.posts, "publicações"], [R.membros, "novos membros"]].filter(x => x[0] > 0) : [], jg = R && nomeJogo(R.jogo);
    B.innerHTML = `<img src="loja/h-gala.webp" alt="Enzola de Gala" width="300" height="352"><h2>${a} anos de Movimento Enzola</h2><p>Tudo começou em 13 de setembro de 2023. Obrigado por fazer parte desta história.</p>
      ${N.length ? `<article class="mvx-cx"><header><h3>O nosso último ano</h3></header><dl class="mvx-re">${N.map(([v, t]) => `<div><dd>${num(v)}</dd><dt>${t}</dt></div>`).join("")}</dl>${jg ? `<p>O jogo mais jogado foi <b>${e(jg)}</b>.</p>` : ""}${R.eu ? `<p>Você jogou <b>${pl(R.eu, "partida", "partidas")}</b>.</p>` : ""}</article>` : ""}
      ${conta() ? `<article class="mvx-cx"><header><h3>Quiz do Movimento</h3></header><p>10 perguntas. Com 7 acertos, você ganha 80 moedas, um baú raro e o <b>selo ${ano()}</b> no perfil.</p><footer><span></span>${pegou("selo") ? `<span class="mvx-ok">${ic("check")}Selo ${ano()} no perfil</span>` : `<button class="mvx-bt" data-mv="quiz">Começar o quiz</button>`}</footer></article>` : ""}`;
  }

  /* ---------- quiz ---------- */
  function comeca() { const mk = ([q, c, w]) => ({ q, c, o: shShuffle([c, ...w]) }); quiz = { L: shShuffle([...shPick(SH_MOV, 7), ...shPick(SH_HIPPO, 3)].map(mk)), i: 0, ok: 0, r: null }; pergunta() }
  function pergunta() {
    const z = quiz, q = z.L[z.i]; if (!q) { const ok = z.ok >= 7; modalShell(`<div class="mvx-qz"><h2>${ok ? "Você conhece o Movimento!" : "Quase lá"}</h2><p>${z.ok} de 10 acertos.${ok ? "" : " Precisa de 7. Pode tentar de novo."}</p><div class="acts"><button class="btn ghost" data-close>Fechar</button><button class="btn" data-mv="${ok ? "selo" : "quiz"}">${ok ? "Receber o selo" : "Tentar de novo"}</button></div></div>`); return }
    modalShell(`<div class="mvx-qz"><p class="sub">Pergunta ${z.i + 1} de 10, ${pl(z.ok, "acerto", "acertos")}</p><h2>${e(q.q)}</h2><div>${q.o.map((o, i) => `<button data-mv="resp:${i}" class="${z.r == null ? "" : o === q.c ? "ok" : i === z.r ? "no" : ""}"${z.r == null ? "" : " disabled"}>${e(o)}</button>`).join("")}</div>${z.r == null ? "" : `<div class="acts"><button class="btn" data-mv="prox">${z.i === 9 ? "Ver resultado" : "Próxima"}</button></div>`}</div>`);
  }

  /* ---------- selos no perfil ---------- */
  const SL = {};
  function selos(uid) {
    setTimeout(async () => { if (!sb || !user) return; if (!SL[uid]) SL[uid] = sb.rpc("mov_selos", { ids: [uid] }).then(r => ((r.data || [])[0] || {}).anos || [], () => []); const L = await SL[uid]; document.querySelectorAll(`[data-mvs="${uid}"]`).forEach(b => { b.hidden = !L.length; b.innerHTML = L.map(a => `<i class="mvx-selo" title="Aniversário do Movimento Enzola de ${a}">${a}</i>`).join("") }) }, 0); return `<span data-mvs="${uid}" hidden></span>`;
  }

  /* ---------- aniversário de cada pessoa ---------- */
  const KN = () => "niver:" + (user ? user.id : "x") + ":" + spDay(0).slice(0, 4), ehNiver = b => { if (!b) return false; const h = spDay(0).slice(5); return b === h || b === "02-29" && h === "02-28" && new Date(+spDay(0).slice(0, 4), 1, 29).getMonth() !== 1 }, meuNiver = () => conta() && profile && ehNiver(profile.birthday) && !lsGet(KN());
  async function presente(b) {
    b.disabled = true; const r = await sb.rpc("niver_resgata").then(x => x, () => ({ error: {} })); if (r.error) { b.disabled = false; const t = r.error.code === "P0001" ? r.error.message : ""; if (/já abriu/.test(t)) { lsSet(KN(), 1); pintaAv(); b.remove() } return toast(t ? t + "." : "Não consegui abrir agora. Tente de novo.") }
    lsSet(KN(), 1); carteiraW(r.data); pintaAv(); if (typeof agBalloons === "function") agBalloons(24); modalShell(`<div class="bday-m"><div class="bday-e">🎁</div><h2>Presente aberto!</h2><p>Você ganhou <b>200 Enzola Coins</b> e um <b>baú épico</b>.</p><p class="muted">O baú está no Álbum. A data do seu aniversário agora fica fixa.</p><button class="btn" data-close>Obrigado!</button></div>`);
  }
  const botaoPresente = () => meuNiver() ? `<button class="btn" data-mv="presente">Abrir meu presente</button>` : "";
  const parabens = (uid, b) => conta() && ehNiver(b) ? lsGet(KN() + uid) ? `<span class="mvx-pb ok">${ic("check")}Você deu os parabéns</span>` : `<button class="btn sm mvx-pb" data-mv="parab:${uid}">Dar parabéns</button>` : "";

  /* ---------- aviso no Início ---------- */
  function aviso() {
    if (!user) return ""; const k = md() === "11-09" ? "ed" : md() === "09-13" ? "mv" : "", id = k + ano(), fx = lsGet("mvx-av") === id, a = +ano() - 2023;
    return (meuNiver() ? `<div class="mvx-av nv"><span class="g">🎁</span><div><b>Feliz aniversário, ${e(nick())}!</b><small>Tem um presente esperando por você.</small></div>${botaoPresente()}</div>` : "") + (k && !fx ? `<div class="mvx-av ${k}"><img src="${k === "ed" ? "movimento/bolo.webp" : "loja/h-gala.webp"}" alt=""><div><b>${k === "ed" ? "Feliz Enzola Day!" : `O Movimento faz ${a} anos`}</b><small>${k === "ed" ? "Moedas em dobro, 9 velas para acender e o mural de parabéns." : "Retrospectiva, quiz e o selo do ano."}</small></div><a class="btn" href="#movimento">Ver a festa</a><button class="iconbtn" data-mv="fecha:${id}" aria-label="Fechar">${ic("x")}</button></div>` : "");
  }
  const pintaAv = () => { const b = $m("mvx-av"); if (b) b.innerHTML = aviso() };
  if (typeof hmToday === "function") { const o = hmToday; hmToday = function () { return `<div id="mvx-av">${aviso()}</div>` + o() } }

  /* ---------- entra na página do Movimento ---------- */
  const orig = renderMovimento; renderMovimento = function () {
    orig(); const t = document.querySelector("#movimento .mvp-t"), c = $m("mvp-c"); if (!t || !c) return; t.insertAdjacentHTML("afterend", `<section id="mvp-ev" hidden></section><section class="mvp-s" id="mvp-area" hidden></section>`); c.insertAdjacentHTML("afterend", `<section class="mvp-s" id="mvp-mural" hidden></section>`);
    const n = t.querySelector(".mvp-at [data-mvir=mvp-hip]"); if (n) n.insertAdjacentHTML("beforebegin", `<button data-mvir="mvp-mural" hidden>Mural</button>`); tudo().then(() => { if (location.hash === "#movimento/mural") { const m = $m("mvp-mural"); if (m) m.scrollIntoView() } });
  };
  async function tudo(ja) { await carrega(ja); area(); await Promise.all([evento(), pintaMural()]) }
  document.addEventListener("submit", async ev => {
    const f = ev.target.closest && ev.target.closest("[data-mvf]"); if (!f) return; ev.preventDefault(); const i = f.querySelector("input"), t = i.value.trim(); if (t.length < 2) return toast("Escreva um recado."); const r = await rpc("mov_recado", { p_texto: t, p_ev: f.dataset.mvf || null }, f.querySelector("button")); if (!r) return; toast(f.dataset.mvf ? "Parabéns enviados!" : "Recado publicado."); f.dataset.mvf ? evento() : pintaMural();
  });
  document.addEventListener("click", async ev => {
    const b = ev.target.closest && ev.target.closest("[data-mv]"); if (!b) return; const [a, v] = b.dataset.mv.split(":");
    if (a === "premio") premio(v, b); else if (a === "baixa" || a === "compartilha") baixa(a === "compartilha", b); else if (a === "usa") { b.disabled = true; if (await saveProfile({ avatar: comEnf(semEnf(profile.avatar), "m", "movimento") }, true)) toast("Moldura na sua foto."); area() }
    else if (a === "apaga" || a === "denuncia") { if (!b.dataset.ok) { b.dataset.ok = 1; b.classList.add("vai"); toast(a === "apaga" ? "Toque de novo para apagar." : "Toque de novo para denunciar."); setTimeout(() => { delete b.dataset.ok; b.classList.remove("vai") }, 4000); return } if (await rpc(a === "apaga" ? "mov_recado_apaga" : "mov_recado_denuncia", { p_id: +v }, b)) { toast(a === "apaga" ? "Recado apagado." : "Denúncia enviada. Obrigado por avisar."); if (a === "apaga") b.closest("#mvp-ev") ? evento() : pintaMural(); else b.remove() } }
    else if (a === "quiz") comeca(); else if (a === "resp") { const q = quiz.L[quiz.i]; if (quiz.r != null) return; quiz.r = +v; const ok = q.o[+v] === q.c; if (ok) quiz.ok++; if (typeof lgBeep === "function") lgBeep(ok ? "ok" : "bad"); pergunta() } else if (a === "prox") { quiz.i++; quiz.r = null; pergunta() } else if (a === "selo") { if (await premio("selo", b, quiz.ok)) closeModal() }
    else if (a === "presente") presente(b); else if (a === "parab") { const r = await rpc("niver_parabeniza", { p_uid: v }, b); if (!r) return; lsSet(KN() + v, 1); toast(r.data ? "Parabéns enviados!" : "Você já tinha dado os parabéns."); b.outerHTML = `<span class="mvx-pb ok">${ic("check")}Você deu os parabéns</span>` }
    else if (a === "fecha") { lsSet("mvx-av", v); pintaAv() }
  });
  return { selos, botaoPresente, parabens, teste(d) { falso = d || ""; A = null; if (tab === "movimento") renderMovimento(); pintaAv() }, get A() { return A } };
})();
