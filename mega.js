/* Jogos Enzola — Mega do Enzola (Minigames): loteria semanal só com Enzola Coins. 6 números de 1 a 30.
   O sorteio é do servidor (mega.sql), todo sábado às 20h de Brasília; aqui só se escolhe a cartela e se vê as bolas saindo.
   A animação é igual para todos: quem abre durante o sorteio pega no ponto em que ele está. */
(function () {
  const COR = ["#ff5c8a", "#3aa9e8", "#ffb02e", "#33b36b", "#8a5cf0", "#ff7a45"], cor = n => COR[(n - 1) % 6], W = 720, H = 484, GX = 452, GY = 236, GR_ = 148, PASSO = 3200, COMECO = 3600, FR = [["Terno", 3, "30 moedas"], ["Quadra", 4, "300 moedas"], ["Quina", 5, "1.500 moedas"], ["Sena", 6, "Acumulado"]];
  let raiz = null, D = null, dif = 0, sel = [], erro = "", jogando = false, S = null, tq = 0, T = [], buscando = false, verLista = false, bolas = [], giro = .25;
  const num = n => Number(n || 0).toLocaleString("pt-BR"), agora = () => Date.now() + dif, K = () => "mega-visto:" + (user ? user.id : "x"), visto = () => lsGet(K()) || 0, moedas = n => `${num(n)} ${n === 1 ? "moeda" : "moedas"}`;
  const depois = (f, ms) => T.push(setTimeout(() => { if (raiz) f() }, ms)), limpa = () => { T.forEach(clearTimeout); T = [] };
  const quando = s => { const d = new Date(s), o = { timeZone: "America/Sao_Paulo" }; return `${d.toLocaleDateString("pt-BR", { ...o, weekday: "long" })}, ${d.toLocaleDateString("pt-BR", { ...o, day: "2-digit", month: "2-digit" })}, às ${d.toLocaleTimeString("pt-BR", { ...o, hour: "2-digit", minute: "2-digit" }).replace(/^0/, "").replace(":00", "h").replace(":", "h")}` };
  const dataC = s => new Date(s).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit" });
  const bola = (n, x = "") => `<i class="mga-b ${x}" style="--c:${cor(n)}"><b>${n}</b></i>`;
  const cartela = (nums, s, x = "") => `<div class="mga-ct ${x}">${nums.map(n => bola(n, s ? s.includes(n) ? "ok" : "no" : "")).join("")}</div>`;
  const falta = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), p = n => String(n).padStart(2, "0"); return d ? `${d} ${d === 1 ? "dia" : "dias"} e ${h}h` : h ? `${h}h ${p(m)}min` : `${p(m)}:${p(s % 60)}` };

  /* ---------- dados ---------- */
  function recebe(d) { D = d; dif = Date.parse(d.agora) - Date.now() }
  async function carrega(quieto) {
    if (buscando || !raiz) return; buscando = true; let r; try { r = await sb.rpc("mega_get") } catch (e) { r = { error: e } } buscando = false; if (!raiz) return;
    if (r.error || !r.data) { if (!quieto || !D) { erro = /does not exist|could not find the function|schema cache/i.test((r.error && r.error.message) || "") ? "A Mega ainda não foi ligada no servidor." : "Não consegui abrir a Mega. Confira a internet."; pinta() } return }
    erro = ""; const n = D && D.atual && D.atual.n; recebe(r.data); const u = D.ult[0]; if (n && D.atual && D.atual.n !== n) { sel = []; walletLoad(true) }
    if (u && !S && visto() < u.n && agora() - Date.parse(u.em) < 9e4) return mostra(u, agora() - Date.parse(u.em)); if (!S) pinta()
  }
  async function joga() {
    if (jogando || sel.length !== 6) return; if (lg && (lg.goiabas | 0) < D.preco) return toast(`Faltam ${D.preco - (lg.goiabas | 0)} Enzola Coins. Jogue outros minigames para ganhar.`);
    jogando = true; pinta(); const d = await walletCall("mega_joga", { p_nums: [sel.slice().sort((a, b) => a - b)] }); jogando = false; if (!raiz) return; if (d) { recebe(d); sel = []; TJ.fx("caixa", .6); AK.vib(20); toast("Cartela registrada. Boa sorte!") } pinta()
  }

  /* ---------- globo ---------- */
  function enche(fora = []) { bolas = []; for (let n = 1; n <= 30; n++) if (!fora.includes(n)) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (GR_ - 32); bolas.push({ n, x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, r: 0 }) } }
  function passo(dt) {
    const R = GR_ - 12, rb = 23; for (const b of bolas) {
      b.vy += 620 * dt; if (giro > .1) { const k = giro; b.vx += (-b.y * 7 * k + (Math.random() - .5) * 2600 * k) * dt; b.vy += (b.x * 7 * k - 420 * k + (Math.random() - .5) * 2600 * k) * dt; if (b.y > R * .55 && Math.random() < dt * 9 * k) b.vy -= 560 * k + 120 }
      const at = Math.pow(.55, dt); b.vx *= at; b.vy *= at; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vx * dt / rb
    }
    for (let v = 0; v < 2; v++) { for (let i = 0; i < bolas.length; i++) for (let j = i + 1; j < bolas.length; j++) { const a = bolas[i], b = bolas[j], dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy, m = rb * 1.84; if (q < m * m && q > .01) { const l = Math.sqrt(q), nx = dx / l, ny = dy / l, s = (m - l) / 2; a.x -= nx * s; a.y -= ny * s; b.x += nx * s; b.y += ny * s; const w = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (w > 0) { const f = w * .8; a.vx -= f * nx; a.vy -= f * ny; b.vx += f * nx; b.vy += f * ny } } }
      for (const b of bolas) { const l = Math.hypot(b.x, b.y), m = R - rb; if (l > m) { const nx = b.x / l, ny = b.y / l, w = b.vx * nx + b.vy * ny; b.x = nx * m; b.y = ny * m; if (w > 0) { b.vx -= 1.55 * w * nx; b.vy -= 1.55 * w * ny } } } }
  }
  function umaBola(c, n, x, y, r, g = 0) { c.save(); c.translate(x, y); c.fillStyle = cor(n); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.save(); c.rotate(g); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, r * .6, 0, 7); c.fill(); c.fillStyle = "#20104d"; c.font = `800 ${r * .76}px ${TJ.FH}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(n, 0, r * .05); c.restore(); const b = c.createRadialGradient(-r * .35, -r * .45, r * .05, 0, 0, r); b.addColorStop(0, "rgba(255,255,255,.6)"); b.addColorStop(.4, "rgba(255,255,255,0)"); b.addColorStop(1, "rgba(0,0,0,.3)"); c.fillStyle = b; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore() }
  function desenha(c) {
    TJ.fundo(c, "mega/palco.webp", W, H, 0); const t = performance.now() / 1000, sk = TJ.eu(), pul = S && S.pulo > agora() ? Math.abs(Math.sin(t * 9)) * 22 : Math.sin(t * 2) * 3, e = c.getTransform().a;
    const im = sk && sk.id !== "classico" ? null : mgImg("loja/h-dourado.webp"); if (im) { if (im.complete && im.naturalWidth) { const h = 290, w = h * im.naturalWidth / im.naturalHeight; c.drawImage(mgSprite(im, w * e), 156 - w / 2, 478 - h - pul, w, h) } } else TJ.pessoa(c, { eu: 1 }, 156, 478 - pul, 300, e);
    const s = GR_ / 100, ba = mgImg("mega/base.webp"), vi = mgImg("mega/vidro.webp"); if (ba.complete && ba.naturalWidth) c.drawImage(ba, GX - 120 * s, GY - 112 * s, 240 * s, 270 * s);
    c.fillStyle = "rgba(27,13,74,.55)"; c.beginPath(); c.arc(GX, GY, GR_ - 3, 0, 7); c.fill(); for (const b of bolas) umaBola(c, b.n, GX + b.x, GY + b.y, 23, b.r); if (vi.complete && vi.naturalWidth) c.drawImage(vi, GX - 120 * s, GY - 120 * s, 240 * s, 240 * s);
    if (S && S.sai) { const k = TJ.clamp((agora() - S.sai.t) / 900, 0, 1), q = 1 - Math.pow(1 - k, 3), z = k >= 1 ? 1 + .04 * Math.sin(t * 6) : 1; c.fillStyle = `rgba(12,5,38,${.5 * q})`; c.fillRect(0, 0, W, H); umaBola(c, S.sai.n, GX + (W / 2 - GX) * q, GY + 80 + (H * .46 - GY - 80) * q, (23 + 97 * q) * z, (1 - q) * -5) }
  }

  /* ---------- ver o sorteio ---------- */
  function mostra(u, ja = 0) {
    limpa(); TJ.abre(); TJ.prepara(["tambor", "pop", "sino", "palmas", "j-vitoria", "j-ok", "ah"]); const t0 = agora() - Math.max(0, ja), E = S = { u, saiu: [], sai: null, fim: false, pulo: 0 }; enche(); giro = 1; pinta(); window.scrollTo({ top: 0 }); TJ.fx("tambor", .7);
    const em = (ms, f) => { const r = t0 + ms - agora(); r <= 0 ? f(1) : depois(() => { if (S === E) f(0) }, r) };
    u.nums.forEach((n, i) => {
      em(COMECO + i * PASSO, seco => { S.sai = seco ? null : { n, t: agora() }; bolas = bolas.filter(b => b.n !== n); if (!seco) { TJ.fx("pop", .9); TJ.fala(String(n), .95); AK.vib(25) } });
      em(COMECO + i * PASSO + 1750, seco => { S.sai = null; S.saiu.push(n); if (!seco) { const tem = u.minhas.some(k => k.nums.includes(n)); TJ.fx(tem ? "j-ok" : "sino", .5); if (tem) S.pulo = agora() + 1000 } resultado() })
    }); em(COMECO + 6 * PASSO + 300, () => acaba())
  }
  function acaba() { if (!S) return; limpa(); S.sai = null; S.saiu = S.u.nums.slice(); S.fim = true; bolas = bolas.filter(b => !S.saiu.includes(b.n)); giro = .25; if (S.u.n > visto()) lsSet(K(), S.u.n); const g = S.u.minhas.reduce((a, k) => a + k.p, 0); if (S.u.minhas.length) TJ.fx(g ? "j-vitoria" : "ah", .7); if (g) { S.pulo = agora() + 4000; if (typeof confetti === "function" && !mgReduce()) confetti() } resultado(); walletLoad(true).then(() => saldo()) }

  /* ---------- telas ---------- */
  const saldo = () => { const e = raiz && raiz.querySelector("[data-mga-s]"); if (e) e.textContent = num(lg ? lg.goiabas : 0) };
  function placar(u) {
    const g = u.minhas.reduce((a, k) => a + k.p, 0); return `<p class="mga-rs${g ? " bom" : ""}">${!u.minhas.length ? "Você não jogou neste concurso." : g ? `Você ganhou <b>${moedas(g)}</b>!` : `Não foi dessa vez. Seu melhor jogo teve ${Math.max(...u.minhas.map(k => k.a))} ${Math.max(...u.minhas.map(k => k.a)) === 1 ? "acerto" : "acertos"}.`}</p>
      <p class="mga-pq">${u.resumo.sena ? `<b>Saiu a sena!</b> O prêmio de ${moedas(u.pote)} foi pago. ` : ""}${u.pago ? `O prêmio da semana, de ${moedas(u.semana)}, saiu com ${u.resumo.max} ${u.resumo.max === 1 ? "acerto" : "acertos"}${u.resumo.g > 1 ? ` e foi dividido entre ${u.resumo.g} cartelas` : ""}.` : "Ninguém levou o prêmio da semana."}${u.resumo.sena ? "" : " A sena acumulou."}</p>
      ${u.quem.length ? `<ul class="mga-gn">${u.quem.map(q => `<li><b>${esc(q.nome)}</b><span>${q.a} ${q.a === 1 ? "acerto" : "acertos"}</span><em>${moedas(q.p)}</em></li>`).join("")}</ul>` : ""}`;
  }
  function resultado() {
    const e = raiz && raiz.querySelector(".mga-so"); if (!e || !S) return; const u = S.u, q = S.saiu;
    e.innerHTML = `<div class="mga-tr" aria-live="polite">${[0, 1, 2, 3, 4, 5].map(i => q[i] ? bola(q[i], "gr" + (i === q.length - 1 && !S.fim ? " nova" : "")) : `<i class="mga-b gr vz"></i>`).join("")}</div>
      ${S.fim ? placar(u) : `<p class="mga-rs">${q.length ? q.length === 6 ? "Conferindo as cartelas…" : `Faltam ${6 - q.length} ${6 - q.length === 1 ? "bola" : "bolas"}` : "O globo está girando…"}</p>`}
      ${u.minhas.length ? `<h4>Suas cartelas</h4><div class="mga-cs">${u.minhas.map(k => `<div class="mga-ln">${cartela(k.nums, q)}<span>${k.nums.filter(n => q.includes(n)).length}${S.fim && k.p ? `<em>+${num(k.p)}</em>` : ""}</span></div>`).join("")}</div>` : ""}
      <button class="btn${S.fim ? "" : " ghost"}" data-mga="${S.fim ? "fecha" : "pula"}">${S.fim ? "Voltar para a Mega" : "Pular para o resultado"}</button>`
  }
  const cab = () => mgHud("Mega do Enzola", [], `<span class="mga-sd"><img src="loja/coin.webp" alt="Saldo:"><b data-mga-s>${num(lg ? lg.goiabas : 0)}</b></span>`);
  function pinta() {
    if (!raiz) return; if (!D || erro) { raiz.innerHTML = `<div class="ar-game tj mga">${cab()}<section class="mga-cx"><p class="mga-rs" role="${erro ? "alert" : "status"}">${erro || "Abrindo a Mega…"}</p>${erro ? `<button class="btn" data-mga="tenta">Tentar de novo</button>` : ""}</section></div>`; return }
    const a = D.atual, ms = a ? Date.parse(a.fecha) - agora() : 0, foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.mgaN : null, u = D.ult[0], cheio = D.minhas.length >= D.max, escondido = u && u.minhas.length && visto() < u.n;
    const meio = S ? `<section class="mga-cx mga-so"></section>` : `
      <div class="mga-g"><section class="mga-cx"><h3>Monte sua cartela</h3>${cheio ? `<p class="mga-rs">Você já fez as ${D.max} cartelas deste concurso. Agora é torcer.</p>` : `<div class="mga-nm" role="group" aria-label="Escolha 6 números">${Array.from({ length: 30 }, (_, i) => i + 1).map(n => `<button data-mga-n="${n}" aria-pressed="${sel.includes(n)}" style="--c:${cor(n)}">${n}</button>`).join("")}</div>
        <div class="mga-ac"><button class="btn ghost" data-mga="surpresa">Surpresinha</button><button class="btn ghost" data-mga="limpa"${sel.length ? "" : " disabled"}>Limpar</button></div>
        <button class="btn mga-go" data-mga="joga"${sel.length === 6 && !jogando ? "" : " disabled"}>${jogando ? "Registrando…" : sel.length === 6 ? `Jogar por ${D.preco} moedas` : sel.length ? `Faltam ${6 - sel.length} ${6 - sel.length === 1 ? "número" : "números"}` : "Escolha 6 números"}</button>`}</section>
      <div class="mga-l"><section class="mga-cx"><h3>Suas cartelas <small>${D.minhas.length} de ${D.max}</small></h3>${D.minhas.length ? `<div class="mga-cs">${D.minhas.map(k => cartela(k)).join("")}</div>` : `<p class="mga-pq">Nenhuma ainda no concurso ${a ? a.n : ""}.</p>`}</section>
      ${u ? `<section class="mga-cx"><h3>Último sorteio <small>Concurso ${u.n}, ${dataC(u.fecha)}</small></h3>${escondido ? `<p class="mga-rs">Já saiu! Quer ver as bolas caindo?</p>` : `<div class="mga-ct">${u.nums.slice().sort((x, y) => x - y).map(n => bola(n)).join("")}</div>${placar(u)}`}<button class="btn${escondido ? "" : " ghost"}" data-mga="ver:${u.n}">${escondido ? "Ver o sorteio" : "Ver de novo"}</button></section>` : ""}
      <section class="mga-cx"><h3>Prêmios</h3><table class="mga-tb"><thead><tr><th>Acertos</th><th>Prêmio</th><th>Chance</th></tr></thead><tbody><tr class="pp"><td>Mais acertos<small>da semana</small></td><td>${num(a ? a.semana : 3000)} moedas</td><td>Todo sábado</td></tr>${FR.map(([nm, n, p], i) => `<tr><td>${nm}<small>${n} acertos</small></td><td>${p}</td><td>1 em ${["15", "143", "4.123", "593.775"][i]}</td></tr>`).join("")}</tbody></table><p class="mga-pq">Toda semana a cartela com <b>mais acertos</b> leva o prêmio garantido, mesmo sem fazer os 6. Se empatar, divide. Os outros prêmios somam com ele. A sena acumula mais 1.000 por semana, e toda moeda apostada entra nela.</p></section>
      ${D.ult.length > 1 ? `<section class="mga-cx"><button class="mga-mais" data-mga="lista" aria-expanded="${verLista}">Sorteios anteriores</button>${verLista ? D.ult.slice(1).map(c => `<div class="mga-an"><span>Concurso ${c.n}, ${dataC(c.fecha)}</span>${cartela(c.nums.slice().sort((x, y) => x - y))}</div>`).join("") : ""}</section>` : ""}</div></div>`;
    const topo = S ? `<h2>Concurso ${S.u.n}</h2>` : `<div class="mga-pt${a && a.especial ? " esp" : ""}">${a && a.especial ? `<em>Sorteio especial</em>` : ""}<span>Prêmio da sena (6 acertos)</span><b>${num(a ? a.pote : 0)}</b><small>Enzola Coins</small><strong>+ ${moedas(a ? a.semana : 0)} para quem acertar mais</strong></div>`;
    const base = S ? "" : `<div class="mga-re"><span>${a ? `Concurso ${a.n}: ${quando(a.fecha)}` : ""}</span><b data-mga-t>${ms > 0 ? "Faltam " + falta(ms) : "Sorteando…"}</b>${a && a.pessoas ? `<small>${a.pessoas} ${a.pessoas === 1 ? "pessoa jogou" : "pessoas jogaram"}, ${a.vendidas} ${a.vendidas === 1 ? "cartela" : "cartelas"}</small>` : ""}</div>`;
    const q = raiz.querySelector(".mga"); if (q && q.querySelector("canvas")) { q.classList.toggle("vendo", !!S); q.querySelector(".mga-tp").innerHTML = topo; q.querySelector(".mga-bs").innerHTML = base; q.querySelector(".mga-me").innerHTML = meio; saldo() }
    else { raiz.innerHTML = `<div class="ar-game tj mga${S ? " vendo" : ""}">${cab()}<div class="mga-pc"><canvas aria-hidden="true"></canvas><div class="mga-tp">${topo}</div></div><div class="mga-bs">${base}</div><div class="mga-me">${meio}</div></div>`; const cv = raiz.querySelector("canvas"); medir(cv); if (!bolas.length) enche(); mgLoop(cv, dt => { if (!mgReduce() || S) passo(dt) }, () => { const c = cv.getContext("2d"); c.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0); desenha(c) }, 60) }
    resultado(); if (foco) { const b = raiz.querySelector(`[data-mga-n="${foco}"]`); if (b) b.focus({ preventScroll: true }) }
  }
  function medir(cv) { if (!cv) return; const w = cv.clientWidth || 360, d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(w * d * H / W) }
  let ultB = 0;
  function tique() { if (!raiz || !D || !D.atual || S) return; const ms = Date.parse(D.atual.fecha) - agora(), e = raiz.querySelector("[data-mga-t]"); if (e) { const t = ms > 0 ? "Faltam " + falta(ms) : "Sorteando…"; if (e.textContent !== t) e.textContent = t; giro = ms < 1e4 ? 1 : .25 } if (ms <= -1200 && Date.now() - ultB > 3000 && !document.hidden) { ultB = Date.now(); carrega(true) } }
  const volta = () => { if (!document.hidden && raiz && !S) carrega(true) }, redim = () => { if (raiz) medir(raiz.querySelector(".mga canvas")) };
  function mount(el) { raiz = el; S = null; D = null; erro = ""; sel = []; limpa(); pinta(); AK.carrega(); carrega(); clearInterval(tq); tq = setInterval(tique, 500); document.addEventListener("visibilitychange", volta); addEventListener("resize", redim) }
  document.addEventListener("click", e => {
    if (!raiz || !e.target.closest) return; let b = e.target.closest("[data-mga-n]"); if (b) { const n = +b.dataset.mgaN; if (sel.includes(n)) sel = sel.filter(x => x !== n); else if (sel.length < 6) sel.push(n); else return toast("Já são 6 números. Tire um para trocar."); TJ.fx("clic", .5); return pinta() }
    if (!(b = e.target.closest("[data-mga]"))) return; const [a, v] = b.dataset.mga.split(":");
    if (a === "surpresa") { sel = TJ.mistura(Array.from({ length: 30 }, (_, i) => i + 1)).slice(0, 6); TJ.fx("pop", .6); pinta() } else if (a === "limpa") { sel = []; pinta() } else if (a === "joga") joga(); else if (a === "tenta") { erro = ""; D = null; pinta(); carrega() } else if (a === "lista") { verLista = !verLista; pinta() }
    else if (a === "ver") { const u = D.ult.find(x => x.n === +v); if (u) mostra(u) } else if (a === "pula") acaba(); else if (a === "fecha") { limpa(); S = null; enche(); TJ.calado(); pinta(); carrega(true) }
  });
  AR_EXT.mega = { mount, stop() { limpa(); clearInterval(tq); document.removeEventListener("visibilitychange", volta); removeEventListener("resize", redim); S = null; raiz = null; TJ.fecha() }, get dbg() { return { D, S, sel, bolas } } };
})();
