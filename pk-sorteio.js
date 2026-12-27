/* Pacote Enzola — Sorteador: nomes (com ou sem repetir), números, times equilibrados no acaso, dado e moeda.
   Usa crypto.getRandomValues (sorteio justo). Guarda a última lista de nomes no aparelho. */
(function () {
  const so = { tab: "nomes", names: lsGet("pk-so-names") || "", qty: 1, rep: false, rem: false, hist: lsGet("pk-so-hist") || [], res: {}, modo: "roleta", niv: lsGet("pk-so-niv") || {}, min: 1, max: 100, nq: 1, nrep: false, sort: true, teams: 2, dice: 1, faces: 6, spinning: false };
  const rnd = n => { const a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; let x; do { crypto.getRandomValues(a); x = a[0] } while (x >= lim); return x % n };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a };
  const as = lsGet("pk-so-as") || { names: "", value: "", date: "", rules: "", res: null, seen: {} };
  const asSave = () => lsSet("pk-so-as", as);
  const asList = () => as.names.split(/\n|;/).map(s => s.trim()).filter(Boolean).filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
  /* amigo secreto: ninguém tira a si mesmo e respeita os "não pode tirar" (ex.: casais) */
  function asDraw() {
    const L = asList(); if (L.length < 3) { toast("Coloque pelo menos 3 participantes."); return }
    const dp = dupes(as.names.split(/\n|;/).map(s => s.trim()).filter(Boolean)); if (dp.length) { toast(`“${dp[0]}” aparece mais de uma vez. Coloque um sobrenome ou apague o repetido.`); return }
    const ban = new Set(); 
    const q = pares(as.rules, L); if (q.ruim.length) { toast(`Não entendi a regra “${q.ruim[0]}”. Escreva os nomes iguais aos da lista: Ana x Bruno.`); const t = $("#as-rules"); if (t) t.focus(); return } q.ok.forEach(p => { ban.add(p[0] + "|" + p[1]); ban.add(p[1] + "|" + p[0]) });
    for (let tries = 0; tries < 5000; tries++) {
      const t = shuffle(L); if (L.every((n, i) => n !== t[i] && !ban.has(n.toLowerCase() + "|" + t[i].toLowerCase()))) { as.res = L.map((n, i) => [n, t[i]]); as.seen = {}; asSave(); confetti(); render(); return }
    }
    toast("Não dá para sortear com essas restrições. Tire alguma regra.");
  }
  function asReveal(i) {
    const [n, t] = as.res[i];
    modalShell(`<div class="so-as-rv"><p class="muted">Só <b>${esc(n)}</b> pode ver! Os outros, olhem para o lado 🙈</p><div class="so-gift" id="so-gift" role="button" tabindex="0"><span>🎁</span><small>Toque para abrir</small></div><div class="so-as-name" id="so-as-name" hidden><small>${esc(n)}, você tirou:</small><b>${esc(t)}</b>${as.value ? `<span>💰 Valor: ${esc(as.value)}</span>` : ""}${as.date ? `<span>📅 Troca: ${esc(as.date)}</span>` : ""}</div><button class="btn" data-close>Pronto, fechar e esconder</button></div>`);
    const g = $("#so-gift"); g.addEventListener("click", () => { g.classList.add("open"); setTimeout(() => { g.hidden = true; $("#so-as-name").hidden = false; confetti() }, 450); as.seen[n] = 1; asSave(); render() });
  }
  function asMsg(i) {
    const [n, t] = as.res[i], txt = `🎁 Amigo secreto${as.date ? " · " + as.date : ""}\n\nOi, ${n}! Você tirou: *${t}* 🤫${as.value ? "\nValor combinado: " + as.value : ""}\n\nNão conta pra ninguém!\n(sorteado no Jogos Enzola)`;
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
  }
  /* ---------- amigo secreto pela internet: cada um se inscreve pelo link (amigo.html) com o próprio número ---------- */
  const on = { L: null, err: "", busy: false, cur: "" }, onSent = lsGet("pk-so-sent") || {};
  const onLink = c => `${location.origin}${location.pathname.replace(/[^/]*$/, "")}amigo.html?s=${c}`;
  const fone = p => p.startsWith("55") && p.length >= 12 ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : "+" + p;
  const onErr = e => e && e.code === "P0001" ? e.message : "Não consegui agora. Tente de novo.";
  async function onLoad() {
    if (!user || !sb) return; const { data, error } = await sb.rpc("as_mine"); if (error) on.err = "Não consegui carregar agora."; else { on.err = ""; on.L = data || [] }
    if (so.tab === "amigo" && as.on) { const f = document.activeElement; if (!(f && f.closest && f.closest("#so-on") && /INPUT|TEXTAREA/.test(f.tagName))) render() }
  }
  async function onDo(f, a, ok) { if (on.busy) return; on.busy = true; render(); const { data, error } = await sb.rpc(f, a); on.busy = false; if (error) toast(onErr(error)); else if (ok) ok(data); await onLoad(); render() }
  function onHTML() {
    if (!user) return `<div class="so-form"><p class="muted">Entre na sua conta para criar o link de inscrição.</p></div>`;
    const r = on.L && on.L.find(x => x.code === on.cur);
    if (!r) return `<div class="so-form" id="so-on"><label class="so-ta"><span>Nome do amigo secreto</span><input id="on-name" maxlength="40" placeholder="Família, Labum, trabalho…"></label>
      <div class="so-opts"><label>💰 Valor <input id="on-price" maxlength="20" placeholder="R$ 50" style="width:110px"></label><label>📅 Dia da troca <input id="on-day" maxlength="20" placeholder="24/12" style="width:110px"></label></div>
      <button class="btn so-go" data-on="new" ${on.busy ? "disabled" : ""}>Criar link de inscrição</button></div>`;
    const n = r.people.length;
    return `<div class="so-form" id="so-on"><button class="btn ghost sm" data-on="back" style="justify-self:start">← Todos</button><h4 class="pk-h4" style="margin:0">${esc(r.name)}</h4>
      ${r.drawn ? `<p class="muted">Sorteio feito! Toque em <b>Avisar</b> em cada pessoa: o WhatsApp abre na conversa dela com a mensagem pronta, e você só envia. A mensagem não mostra quem ela tirou.</p>` : `<p class="muted">Mande o link no grupo. Cada um coloca o próprio nome e número. Se você também vai participar, inscreva-se pelo link.</p>
      <div class="so-two"><button class="btn" data-on="share">Enviar link</button><button class="btn ghost" data-on="copy">Copiar link</button></div>
      <label class="so-ta"><span>Quem não pode tirar quem <small>(opcional, um par por linha: Ana x Bruno)</small></span><textarea id="as-rules" rows="2" placeholder="Ana x Bruno">${esc(as.rules)}</textarea></label>
      <button class="btn so-go" data-on="draw" ${n < 3 || on.busy ? "disabled" : ""}>${n < 3 ? `Faltam ${3 - n} para sortear` : `🎁 Sortear ${n} pessoas`}</button>`}
      <button class="btn ghost sm" data-on="del">Apagar este amigo secreto</button></div>`;
  }
  function onStage() {
    if (!user) return `<div class="so-out"><span style="font-size:54px">🎁</span></div>`; if (on.err) return `<div class="so-out"><p class="muted">${on.err}</p></div>`; if (!on.L) return `<div class="so-out"><p class="muted">Carregando…</p></div>`;
    const r = on.L.find(x => x.code === on.cur);
    if (!r) return on.L.length ? `<div class="so-as"><p class="so-lbl">Seus amigos secretos</p>${on.L.map(x => `<div class="so-as-row"><b>${esc(x.name)}<br><small class="muted">${x.people.length} ${x.people.length === 1 ? "inscrito" : "inscritos"} · ${x.drawn ? "sorteado" : "inscrições abertas"}</small></b><button class="btn sm" data-on-open="${x.code}">Abrir</button></div>`).join("")}</div>` : `<div class="so-out"><span style="font-size:54px">🎁</span><p class="muted">Crie o link, mande no grupo e cada um se inscreve com o próprio número. Depois do sorteio você avisa todo mundo pelo WhatsApp.</p></div>`;
    if (!r.people.length) return `<div class="so-out"><p class="muted">Ninguém se inscreveu ainda. A lista atualiza sozinha.</p></div>`;
    const S = onSent[r.code] || {}; return `<div class="so-as"><p class="so-lbl">${r.drawn ? `${r.people.filter(p => p.seen).length} de ${r.people.length} já viram` : `${r.people.length} ${r.people.length === 1 ? "inscrito" : "inscritos"}`}</p>${r.people.map(p => `<div class="so-as-row"><b>${esc(p.name)}<br><small class="muted">${esc(fone(p.phone))}${r.drawn ? p.seen ? " · já viu ✅" : S[p.id] ? " · avisado" : "" : ""}</small></b>${r.drawn ? `<button class="btn sm${S[p.id] ? " ghost" : ""}" data-on-msg="${p.id}">${S[p.id] ? "Avisar de novo" : "Avisar"}</button>` : `<button class="iconbtn" data-on-rm="${p.id}" aria-label="Remover ${esc(p.name)}" title="Remover">${ic("x")}</button>`}</div>`).join("")}</div>`;
  }
  function onClick(e) {
    let b; const r = on.L && on.L.find(x => x.code === on.cur);
    if ((b = e.target.closest("[data-on-mode]"))) { as.on = b.dataset.onMode === "1"; asSave(); render(); if (as.on) onLoad(); return true }
    if ((b = e.target.closest("[data-on-open]"))) { on.cur = b.dataset.onOpen; render(); return true }
    if ((b = e.target.closest("[data-on-rm]"))) { const p = r && r.people.find(x => x.id === b.dataset.onRm); if (p) pkConfirm("Remover participante?", `${p.name} sai deste amigo secreto.`, "Remover").then(v => v && onDo("as_remove", { p_code: r.code, p_id: p.id })); return true }
    if ((b = e.target.closest("[data-on-msg]"))) {
      const p = r && r.people.find(x => x.id === b.dataset.onMsg); if (!p) return true;
      const t = `🎁 *Amigo secreto: ${r.name}*\n\nOi, ${p.name}! O sorteio saiu.\nAbra o link para ver quem você tirou. Se pedir, escolha o seu nome e digite o seu código de 4 números:\n${onLink(r.code)}${r.price ? `\n\nValor: ${r.price}` : ""}${r.day ? `\nDia da troca: ${r.day}` : ""}\n\nNão conta pra ninguém 🤫`;
      window.open(`https://wa.me/${p.phone}?text=${encodeURIComponent(t)}`, "_blank", "noopener"); (onSent[r.code] = onSent[r.code] || {})[p.id] = 1; lsSet("pk-so-sent", onSent); render(); return true;
    }
    if (!(b = e.target.closest("[data-on]"))) return false; const a = b.dataset.on;
    if (a === "back") { on.cur = ""; render() }
    else if (a === "new") { const v = i => $("#on-" + i).value.trim(); if (v("name").length < 2) { toast("Dê um nome para o amigo secreto."); return true } onDo("as_create", { p_name: v("name"), p_day: v("day"), p_price: v("price") }, c => { on.cur = c }) }
    else if (a === "copy" && r) navigator.clipboard.writeText(onLink(r.code)).then(() => toast("Link copiado!"), () => pkAsk("Copie o link", onLink(r.code), "Fechar"));
    else if (a === "share" && r) window.open("https://wa.me/?text=" + encodeURIComponent(`🎁 Amigo secreto: *${r.name}*\n\nEntre no link, coloque o seu nome e o seu número para participar:\n${onLink(r.code)}`), "_blank", "noopener");
    else if (a === "draw" && r) { const q = pares(as.rules, r.people.map(p => p.name)); if (q.ruim.length) { toast(`Não entendi a regra “${q.ruim[0]}”. Escreva os nomes iguais aos da lista.`); return true } pkConfirm("Sortear agora?", `São ${r.people.length} pessoas. Depois do sorteio ninguém mais entra.`, "Sortear").then(v => v && onDo("as_draw", { p_code: r.code, p_bans: q.ok }, () => { toast("🎁 Sorteio feito! Agora avise cada um."); confetti() })) }
    else if (a === "del" && r) { pkConfirm("Apagar este amigo secreto?", "Os números e o sorteio somem, e ninguém mais consegue ver quem tirou.", "Apagar").then(v => v && onDo("as_delete", { p_code: r.code }, () => { on.cur = "" })) }
    return true;
  }
  const list = () => so.names.split(/\n|;/).map(s => s.trim()).filter(Boolean);
  /* guarda no histórico e deixa o resultado na aba, mesmo trocando de aba ou fechando */
  /* no celular o resultado fica abaixo dos campos: leva a pessoa até ele */
  const mostraRes = () => setTimeout(() => { const o = $("#so-out"); if (o && o.getBoundingClientRect().bottom > innerHeight - 90) (o.closest(".so-stage") || o).scrollIntoView({ behavior: "smooth", block: "center" }) }, 60);
  function anota(t) { so.hist = [{ t, at: Date.now() }, ...so.hist].slice(0, 40); lsSet("pk-so-hist", so.hist); so.txt = so.txt || {}; so.txt[so.tab] = t; const o = $("#so-out"); if (o) so.res[so.tab] = o.innerHTML; paintHist(); acoes() }
  function acoes() { const a = $("#so-ac"); if (a) a.hidden = !(so.res[so.tab] && so.txt && so.txt[so.tab]) }
  const erroSo = t => { const e = $("#so-err"); if (e) { e.textContent = t; e.hidden = !t } else if (t) toast(t) };
  /* pares "não pode tirar": aceita "Ana x Bruno", e nomes com hífen ou "e" quando existem na lista */
  function pares(txt, nomes) {
    const N = nomes.map(n => n.toLowerCase()), ok = [], ruim = [];
    txt.split(/\n/).map(l => l.trim()).filter(Boolean).forEach(l => {
      const t = l.toLowerCase(); let p = t.split(/\s+[x×]\s+/); if (p.length !== 2) p = [...t.matchAll(/\s+e\s+|\s*,\s*|\s+-\s+/g)].map(m => [t.slice(0, m.index), t.slice(m.index + m[0].length)]).find(q => N.includes(q[0].trim()) && N.includes(q[1].trim())) || p;
      p = p.map(x => x.trim()); if (p.length === 2 && p[0] !== p[1] && N.includes(p[0]) && N.includes(p[1])) ok.push(p); else ruim.push(l);
    }); return { ok, ruim };
  }
  const dupes = L => { const v = {}, r = []; L.forEach(n => { const k = n.toLowerCase(); if (v[k] && !r.includes(n)) r.push(n); v[k] = 1 }); return r };
  function confetti() {
    const box = $("#so-fx"); if (!box) return;
    for (let i = 0; i < 40; i++) { const s = document.createElement("i"); s.style.left = Math.random() * 100 + "%"; s.style.background = `hsl(${Math.random() * 360},90%,60%)`; s.style.animationDelay = Math.random() * .3 + "s"; s.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(s); setTimeout(() => s.remove(), 1800) }
  }
  /* animação de "roleta" mostrando nomes até parar no resultado */
  function spin(pool, result, show, done) {
    const out = $("#so-out"); if (!out || so.spinning) return; so.spinning = true;
    let t = 0; const steps = 18;
    const tick = () => {
      if (!$("#so-out")) { so.spinning = false; return }
      if (t >= steps) { so.spinning = false; out.classList.remove("rolling"); out.innerHTML = show(result, true); confetti(); if (done) done(); return }
      out.classList.add("rolling"); out.innerHTML = show(pool.length ? [pool[rnd(pool.length)]] : ["…"], false);
      t++; setTimeout(tick, 40 + t * t * 1.4);
    };
    tick();
  }
  const chips = (arr, big) => `<div class="so-res${big ? " big" : ""}">${arr.map((x, i) => `<span style="--d:${i * .06}s">${esc(x)}</span>`).join("")}</div>`;
  function drawNames() {
    const L = list(); if (!L.length) { toast("Escreva os nomes primeiro (um por linha)."); return }
    const q = Math.max(1, Math.min(100, so.qty | 0)); erroSo("");
    if (!so.rep && q > L.length) { erroSo(`Você pediu ${q}, mas a lista tem ${L.length} ${L.length === 1 ? "nome" : "nomes"}. Diminua a quantidade ou marque “Pode repetir”.`); return }
    const res = so.rep ? Array.from({ length: q }, () => L[rnd(L.length)]) : shuffle(L).slice(0, q);
    if (q === 1 && so.modo === "roleta" && L.length > 1 && L.length <= 60) return roda(L, res[0]);
    spin(L, res, (r, fin) => fin ? `<p class="so-lbl">${res.length > 1 ? "Sorteados" : "Sorteado(a)"}</p>${chips(r, r.length === 1)}` : chips(r, true), () => {
      anota("Sorteio: " + res.join(", "));
      tiraDaLista(L, res);
    });
  }
  function tiraDaLista(L, res) { if (!so.rem) return; const left = [...L]; for (const r of res) { const i = left.indexOf(r); if (i >= 0) left.splice(i, 1) } so.names = left.join("\n"); lsSet("pk-so-names", so.names); const ta = $("#so-names"); if (ta) ta.value = so.names; count() }
  /* roleta: para exatamente no nome que já foi sorteado (o sorteio é feito antes, com crypto) */
  function roda(L, g) {
    const out = $("#so-out"); if (!out || so.spinning) return; so.spinning = true; const n = L.length, W = 640, c = document.createElement("canvas"); c.width = c.height = W; out.innerHTML = `<div class="so-rol"><i></i></div><p class="so-lbl big" id="so-rn" role="status">&nbsp;</p>`; out.firstElementChild.append(c); const x = c.getContext("2d"), R = W / 2, A = Math.PI * 2 / n, C = ["#3b5bdb", "#12b886", "#f08c00", "#e64980", "#7048e8", "#1098ad", "#e8590c", "#2f9e44"];
    const d = document.createElement("canvas"); d.width = d.height = W; const y = d.getContext("2d"); y.translate(R, R); L.forEach((t, i) => { y.beginPath(); y.moveTo(0, 0); y.arc(0, 0, R - 6, i * A, (i + 1) * A); y.closePath(); y.fillStyle = C[(i === n - 1 && n % C.length === 1 ? 3 : i) % C.length]; y.fill(); y.save(); y.rotate((i + .5) * A); y.fillStyle = "#fff"; y.textAlign = "right"; y.textBaseline = "middle"; y.font = `700 ${Math.max(12, Math.min(34, 420 / n + 8))}px Figtree,system-ui,sans-serif`; let s = t; while (y.measureText(s).width > R - 110 && s.length > 2) s = s.slice(0, -2); y.fillText(s === t ? t : s + "…", R - 24, 0); y.restore() }); y.beginPath(); y.arc(0, 0, 44, 0, 7); y.fillStyle = "#fff"; y.fill();
    const alvo = L.indexOf(g), folga = (rnd(1000) / 1000 - .5) * .7, fim = Math.PI * 2 * 6 - ((alvo + .5 + folga) * A) - Math.PI / 2, dur = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 4600, t0 = performance.now(); let ult = -1; const lab = $("#so-rn");
    const q = t => { if (!c.isConnected) { so.spinning = false; return } const p = Math.min(1, (t - t0) / dur), a = fim * (1 - Math.pow(1 - p, 4)); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, W); x.translate(R, R); x.rotate(a); x.drawImage(d, -R, -R); const k = Math.floor((((-Math.PI / 2 - a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) / A) % n; if (k !== ult) { ult = k; lab.textContent = L[k] } if (p < 1) return requestAnimationFrame(q); so.spinning = false; lab.textContent = g; out.innerHTML = `<p class="so-lbl">Sorteado(a)</p>${chips([g], true)}`; confetti(); anota("Sorteio: " + g); tiraDaLista(L, [g]) }; requestAnimationFrame(q);
  }
  function drawNums() {
    let a = Math.ceil(+so.min), b = Math.floor(+so.max); if (!isFinite(a) || !isFinite(b)) { toast("Preencha o mínimo e o máximo."); return } if (a > b) [a, b] = [b, a];
    const span = b - a + 1, q = Math.max(1, Math.min(1000, so.nq | 0));
    if (!so.nrep && q > span) { toast(`Só existem ${span} números nesse intervalo.`); return }
    let res; if (so.nrep) res = Array.from({ length: q }, () => a + rnd(span)); else { const s = new Set(); while (s.size < q) s.add(a + rnd(span)); res = [...s] }
    if (so.sort) res.sort((x, y) => x - y);
    const pool = Array.from({ length: 30 }, () => a + rnd(span));
    spin(pool, res.map(String), (r, fin) => fin ? `<p class="so-lbl">${res.length > 1 ? "Números sorteados" : "Número sorteado"}</p>${chips(r, r.length === 1)}` : chips(r.map(String), true), () => { anota("Números: " + res.join(", ")) });
  }
  const nivel = n => so.niv[n.toLowerCase()] || 2;
  const CT = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#14b8a6", "#ec4899", "#64748b"];
  function drawTeams() {
    const N = list(), n = Math.max(2, Math.min(20, so.teams | 0)); erroSo(""); if (N.length < n) { erroSo(`Para ${n} times, coloque pelo menos ${n} nomes.`); return }
    /* sorteia várias vezes e fica com a divisão mais equilibrada; entre as iguais, escolhe ao acaso */
    const monta = () => { const L = shuffle(N), T = Array.from({ length: n }, () => []); if (so.eq) { L.sort((a, b) => nivel(b) - nivel(a)); let i = 0; while (i < L.length) { const v = shuffle(L.slice(i, i + n)), o = T.map((t, k) => [k, t.reduce((a, x) => a + nivel(x), 0), t.length]).sort((a, b) => a[2] - b[2] || a[1] - b[1]); v.sort((a, b) => nivel(b) - nivel(a)).forEach((x, k) => T[o[k][0]].push(x)); i += n } } else L.forEach((x, i) => T[i % n].push(x)); return T }, soma = t => t.reduce((a, x) => a + nivel(x), 0), dif = T => { const S = T.map(soma); return Math.max(...S) - Math.min(...S) };
    let T = monta(); if (so.eq) for (let k = 0; k < 60; k++) { const o = monta(); if (dif(o) < dif(T)) T = o }
    const out = $("#so-out"); out.innerHTML = `<div class="so-teams">${T.map((t, i) => `<div class="so-team" style="--c:${CT[i % CT.length]}"><b>Time ${i + 1}</b>${so.eq ? `<small>${soma(t)} ★</small>` : ""}<ol>${t.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>`).join("")}</div>`;
    confetti(); anota(T.map((t, i) => `Time ${i + 1}: ${t.join(", ")}`).join("\n"));
  }
  /* ordem de quem começa e confrontos */
  function drawOrdem(conf) {
    const L = shuffle(list()); erroSo(""); if (L.length < 2) { erroSo("Coloque pelo menos 2 nomes."); return } const out = $("#so-out");
    if (!conf) { out.innerHTML = `<ol class="so-ord">${L.map((x, i) => `<li style="--d:${i * .06}s"><i>${i + 1}</i>${esc(x)}</li>`).join("")}</ol>`; confetti(); return anota("Ordem:\n" + L.map((x, i) => `${i + 1}. ${x}`).join("\n")) }
    const J = []; for (let i = 0; i + 1 < L.length; i += 2) J.push([L[i], L[i + 1]]); const f = L.length % 2 ? L[L.length - 1] : "";
    out.innerHTML = `<div class="so-conf">${J.map(([a, b], i) => `<div style="--d:${i * .08}s"><b>${esc(a)}</b><i>x</i><b>${esc(b)}</b></div>`).join("")}</div>${f ? `<p class="so-lbl">${esc(f)} fica de fora desta vez</p>` : ""}`; confetti(); anota("Confrontos:\n" + J.map(p => p.join(" x ")).join("\n") + (f ? `\n${f} fica de fora` : ""));
  }
  /* puxar nomes dos amigos ou de um grupo */
  function puxa(id) {
    const G = (typeof fr !== "undefined" && fr.groups) || [], A = (typeof frAccepted === "function" ? frAccepted() : []).map(f => pName(pOf(other(f)))), M = g => ((fr.members || []).filter(m => m.group_id === g.id).map(m => m.user_id === (user && user.id) ? (typeof nick === "function" ? nick() : "Eu") : pName(pOf(m.user_id)))); if (!A.length && !G.length) return toast(user ? "Você ainda não tem amigos nem grupos." : "Entre na sua conta para puxar os nomes.");
    modalShell(`<h2>Colocar nomes</h2><div class="tl-mn">${A.length ? `<button data-pux="a">Meus amigos (${A.length})</button>` : ""}${G.map(g => `<button data-pux="${g.id}">${esc(g.name)} (${M(g).length})</button>`).join("")}</div>`);
    document.querySelectorAll("[data-pux]").forEach(b => b.onclick = () => { const L = b.dataset.pux === "a" ? A : M(G.find(g => String(g.id) === b.dataset.pux)), ta = $("#" + id); if (!ta) return closeModal(); const at = ta.value.split(/\n/).map(x => x.trim()).filter(Boolean), t = new Set(at.map(x => x.toLowerCase())); L.forEach(x => { if (!t.has(x.toLowerCase())) { at.push(x); t.add(x.toLowerCase()) } }); ta.value = at.join("\n"); ta.dispatchEvent(new Event("input", { bubbles: true })); closeModal() });
  }
  function pintaNiv() { const b = $("#so-niv"); if (b) b.innerHTML = so.eq ? list().map(n => `<div><span>${esc(n)}</span><span class="so-st">${[1, 2, 3].map(k => `<button data-so-nv="${k}" data-n="${esc(n)}" class="${nivel(n) >= k ? "on" : ""}" aria-label="${esc(n)}: nível ${k}">★</button>`).join("")}</span></div>`).join("") : "" }
  const DOT = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const die = v => v <= 6 ? `<span class="so-die">${Array.from({ length: 9 }, (_, i) => `<i${DOT[v].includes(i + 1) ? ' class="on"' : ""}></i>`).join("")}</span>` : `<span class="so-die num">${v}</span>`;
  function roll() {
    const n = Math.max(1, Math.min(10, so.dice | 0)), f = Math.max(2, Math.min(100, so.faces | 0)), out = $("#so-out"); if (so.spinning) return; so.spinning = true;
    let t = 0; const go = () => {
      const v = Array.from({ length: n }, () => 1 + rnd(f));
      out.innerHTML = `<div class="so-dice${t < 10 ? " shake" : ""}">${v.map(die).join("")}</div>${t >= 10 ? `<p class="so-lbl">Total: <b>${v.reduce((a, b) => a + b, 0)}</b></p>` : ""}`;
      if (t++ < 10) setTimeout(go, 70); else { so.spinning = false; anota(`Dado: ${v.join(" + ")}${n > 1 ? " = " + v.reduce((a, b) => a + b, 0) : ""}`) }
    }; go();
  }
  function flip() {
    const out = $("#so-out"); if (so.spinning) return; so.spinning = true; const r = rnd(2) ? "Cara" : "Coroa";
    out.innerHTML = `<div class="so-coin flip ${r === "Cara" ? "h" : "t"}"><span class="f">🦛<small>CARA</small></span><span class="b">👑<small>COROA</small></span></div>`;
    setTimeout(() => { so.spinning = false; const o = $("#so-out"); if (o) o.insertAdjacentHTML("beforeend", `<p class="so-lbl big">${r}!</p>`); anota("Moeda: " + r) }, 1300);
  }
  function count() { const c = $("#so-cnt"); if (!c) return; const L = list(), d = dupes(L); c.textContent = `${L.length} ${L.length === 1 ? "nome" : "nomes"}${d.length ? ` · repetido: ${d.join(", ")}` : ""}`; c.classList.toggle("rep", !!d.length); pintaNiv() }
  function paintHist() { const h = $("#so-hist"); if (h) h.innerHTML = so.hist.length ? so.hist.slice(0, 20).map(x => typeof x === "string" ? { t: x } : x).map(x => `<li>${esc(x.t).replace(/\n/g, " · ")}${x.at ? ` <small>${new Date(x.at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</small>` : ""}</li>`).join("") : `<li class="muted">Os resultados aparecem aqui.</li>` }
  function body() {
    const err = `<p class="so-err" id="so-err" role="alert" hidden></p>`;
    if (so.tab === "nomes") return `<div class="so-form"><label class="so-ta"><span>Nomes <small id="so-cnt"></small></span><textarea id="so-names" rows="6" placeholder="Um por linha&#10;Ana&#10;Bruno&#10;Carla">${esc(so.names)}</textarea></label><button class="btn ghost sm so-px" data-so="puxa">Puxar dos amigos ou do grupo</button>
      <div class="so-opts"><label>Quantos <input type="number" id="so-qty" min="1" value="${so.qty}"></label><label>Mostrar <select id="so-modo"><option value="roleta"${so.modo === "roleta" ? " selected" : ""}>Roleta</option><option value="nome"${so.modo === "nome" ? " selected" : ""}>Só o nome</option></select></label><label class="ck"><input type="checkbox" id="so-rep"${so.rep ? " checked" : ""}> Pode repetir</label><label class="ck"><input type="checkbox" id="so-rem"${so.rem ? " checked" : ""}> Tirar da lista quem sair</label></div>${err}<button class="btn so-go" data-so="names">Sortear</button></div>`;
    if (so.tab === "ordem") return `<div class="so-form"><label class="so-ta"><span>Nomes <small id="so-cnt"></small></span><textarea id="so-names" rows="6" placeholder="Um por linha&#10;Ana&#10;Bruno&#10;Carla">${esc(so.names)}</textarea></label><button class="btn ghost sm so-px" data-so="puxa">Puxar dos amigos ou do grupo</button>${err}<div class="so-two"><button class="btn so-go" data-so="ordem">Sortear a ordem</button><button class="btn ghost so-go" data-so="conf">Sortear confrontos</button></div></div>`;
    if (so.tab === "nums") return `<div class="so-form"><div class="so-opts"><label>De <input type="number" id="so-min" value="${so.min}"></label><label>até <input type="number" id="so-max" value="${so.max}"></label><label>Quantos? <input type="number" id="so-nq" min="1" value="${so.nq}"></label></div>
      <div class="so-opts"><label class="ck"><input type="checkbox" id="so-nrep"${so.nrep ? " checked" : ""}> Pode repetir</label><label class="ck"><input type="checkbox" id="so-sort"${so.sort ? " checked" : ""}> Em ordem</label>
      <button class="btn ghost sm" data-so="mega">🍀 Mega-Sena (6 de 60)</button><button class="btn ghost sm" data-so="loto">🍀 Lotofácil (15 de 25)</button></div><button class="btn so-go" data-so="nums">🔢 Sortear números</button></div>`;
    if (so.tab === "times") return `<div class="so-form"><label class="so-ta"><span>Jogadores <small id="so-cnt"></small></span><textarea id="so-names" rows="6" placeholder="Um por linha&#10;Ana&#10;Bruno&#10;Carla">${esc(so.names)}</textarea></label><button class="btn ghost sm so-px" data-so="puxa">Puxar dos amigos ou do grupo</button>
      <div class="so-opts"><label>Quantos times <input type="number" id="so-teams" min="2" max="20" value="${so.teams}"></label><label class="ck"><input type="checkbox" id="so-eq"${so.eq ? " checked" : ""}> Equilibrar por nível</label></div><div class="so-niv" id="so-niv"></div>${err}<button class="btn so-go" data-so="teams">Montar times</button></div>`;
    if (so.tab === "amigo") return `<div class="pk-seg so-md"><button class="${as.on ? "" : "on"}" data-on-mode="0">Neste celular</button><button class="${as.on ? "on" : ""}" data-on-mode="1">Por link, com WhatsApp</button></div>` + (as.on ? onHTML() : `<div class="so-form"><label class="so-ta"><span>Participantes</span><textarea id="as-names" rows="6" placeholder="Um por linha&#10;Ana&#10;Bruno&#10;Carla">${esc(as.names)}</textarea></label><button class="btn ghost sm so-px" data-so="puxaas">Puxar dos amigos ou do grupo</button>
      <div class="so-opts"><label>💰 Valor <input id="as-value" value="${esc(as.value)}" placeholder="R$ 50" style="width:110px"></label><label>📅 Dia da troca <input id="as-date" value="${esc(as.date)}" placeholder="24/12" style="width:110px"></label></div>
      <label class="so-ta"><span>Quem não pode tirar quem <small>(opcional, um par por linha: Ana x Bruno)</small></span><textarea id="as-rules" rows="2" placeholder="Ana x Bruno">${esc(as.rules)}</textarea></label>
      <button class="btn so-go" data-so="as">🎁 Sortear amigo secreto</button>${as.res ? `<button class="btn ghost sm" data-so="asclear">🗑️ Apagar sorteio</button>` : ""}</div>`);
    return `<div class="so-form"><div class="so-opts"><label>Dados <input type="number" id="so-dice" min="1" max="10" value="${so.dice}"></label><label>Lados <input type="number" id="so-faces" min="2" max="100" value="${so.faces}"></label></div>
      <div class="so-two"><button class="btn so-go" data-so="dice">🎲 Rolar dado</button><button class="btn so-go alt" data-so="coin">🪙 Cara ou coroa</button></div></div>`;
  }
  function render() {
    const el = $("#so-root"); if (!el) return;
    el.innerHTML = `<div class="pk-seg big pk-rol">${[["nomes", "Nomes"], ["times", "Times"], ["ordem", "Ordem e confrontos"], ["amigo", "Amigo secreto"], ["nums", "Números"], ["dado", "Dado e moeda"]].map(([k, n]) => `<button class="${so.tab === k ? "on" : ""}" data-so-tab="${k}">${n}</button>`).join("")}</div>
      <div class="so-grid"><div>${body()}</div><div class="so-stage"><div class="so-fx" id="so-fx"></div>${so.tab === "amigo" ? asStage() : `<div class="so-out" id="so-out">${so.res[so.tab] || `<p class="muted">O resultado aparece aqui</p>`}</div><div class="so-ac" id="so-ac" hidden><button class="btn ghost sm" data-so="zap">Compartilhar</button><button class="btn ghost sm" data-so="copia">Copiar</button></div><details class="so-hd"><summary>Histórico</summary><ol class="so-hist" id="so-hist"></ol><button class="btn ghost sm" data-so="limpa">Limpar histórico</button></details>`}</div></div>`;
    count(); paintHist(); acoes();
  }
  function asStage() {
    if (as.on) return onStage();
    if (!as.res) return `<div class="so-out"><span style="font-size:54px">🎁</span><p class="muted">Escreva os nomes e toque em sortear. Depois cada um vê o seu em segredo: passando o celular ou recebendo no WhatsApp.</p></div>`;
    return `<div class="so-as"><p class="so-lbl">Sorteio feito! Cada um toca no próprio nome 🤫</p>${as.res.map(([n], i) => `<div class="so-as-row${as.seen[n] ? " seen" : ""}"><b>${esc(n)}</b><button class="btn sm" data-so-as="${i}">${as.seen[n] ? "👀 Ver de novo" : "🎁 Ver quem tirei"}</button><button class="iconbtn" data-so-msg="${i}" title="Mandar no WhatsApp (a mensagem mostra o nome)" aria-label="Mandar no WhatsApp">💬</button></div>`).join("")}<p class="muted so-as-note">💬 manda o resultado de cada um no WhatsApp. Quem manda consegue ler, então no modo surpresa use “Ver quem tirei” passando o celular.</p></div>`;
  }
  let onT = 0;
  function mount(el) { el.innerHTML = `<div id="so-root"></div>`; render(); if (so.tab === "amigo" && as.on) onLoad(); clearInterval(onT); onT = setInterval(() => { if ($("#so-root") && !document.hidden && so.tab === "amigo" && as.on && on.cur && !on.busy) onLoad() }, 15000) }
  document.addEventListener("click", e => {
    if (!$("#so-root")) return; let b;
    if ((b = e.target.closest("[data-so-tab]"))) { if (so.spinning) return; so.tab = b.dataset.soTab; render(); if (so.tab === "amigo" && as.on) onLoad(); return }
    if (onClick(e)) return;
    if ((b = e.target.closest("[data-so-nv]"))) { so.niv[b.dataset.n.toLowerCase()] = +b.dataset.soNv; lsSet("pk-so-niv", so.niv); pintaNiv(); return }
    if ((b = e.target.closest("[data-so-as]"))) { asReveal(+b.dataset.soAs); return }
    if ((b = e.target.closest("[data-so-msg]"))) { asMsg(+b.dataset.soMsg); return }
    if ((b = e.target.closest("[data-so]"))) { if (["names", "teams", "ordem", "conf", "nums", "dice", "coin"].includes(b.dataset.so)) mostraRes();
      const a = b.dataset.so;
      if (a === "as") asDraw(); else if (a === "asclear") { as.res = null; as.seen = {}; asSave(); render() } else
      if (a === "names") drawNames(); else if (a === "nums") drawNums(); else if (a === "teams") drawTeams(); else if (a === "ordem" || a === "conf") drawOrdem(a === "conf"); else if (a === "puxa") puxa("so-names"); else if (a === "puxaas") puxa("as-names");
      else if (a === "zap" || a === "copia") { const t = so.txt && so.txt[so.tab]; if (!t) return; if (a === "zap" && navigator.share) navigator.share({ text: t + "\n\nSorteado no Jogos Enzola" }).catch(() => { }); else if (a === "zap") window.open("https://wa.me/?text=" + encodeURIComponent(t + "\n\nSorteado no Jogos Enzola"), "_blank", "noopener"); else navigator.clipboard.writeText(t).then(() => toast("Copiado."), () => toast("Não deu para copiar.")) }
      else if (a === "limpa") { const h = so.hist; so.hist = []; lsSet("pk-so-hist", []); paintHist(); PKU.undo("Histórico limpo.", () => { so.hist = h; lsSet("pk-so-hist", h); paintHist() }) } else if (a === "dice") roll(); else if (a === "coin") flip();
      else if (a === "mega" || a === "loto") { Object.assign(so, a === "mega" ? { min: 1, max: 60, nq: 6 } : { min: 1, max: 25, nq: 15 }, { nrep: false, sort: true }); render(); drawNums() }
    }
  });
  document.addEventListener("input", e => {
    if (!$("#so-root")) return; const t = e.target, id = t.id;
    if (id === "as-names" || id === "as-value" || id === "as-date" || id === "as-rules") { as[id.slice(3)] = t.value; asSave(); return }
    erroSo(""); if (id === "so-names") { so.names = t.value; lsSet("pk-so-names", so.names); count() }
    else if (id === "so-qty") so.qty = +t.value; else if (id === "so-min") so.min = t.value; else if (id === "so-max") so.max = t.value; else if (id === "so-nq") so.nq = +t.value;
    else if (id === "so-teams") so.teams = +t.value; else if (id === "so-dice") so.dice = +t.value; else if (id === "so-faces") so.faces = +t.value;
  });
  document.addEventListener("change", e => { if (!$("#so-root")) return; const id = e.target.id; if (id === "so-modo") so.modo = e.target.value; else if (id === "so-eq") { so.eq = e.target.checked; pintaNiv() } else if (id === "so-rep") { so.rep = e.target.checked; erroSo("") } else if (id === "so-rem") so.rem = e.target.checked; else if (id === "so-nrep") so.nrep = e.target.checked; else if (id === "so-sort") so.sort = e.target.checked });
  PK.sorteio = { ia(a) { so.tab = "nomes"; so.names = a.nomes.join("\n"); so.qty = Math.max(1, Math.min(a.nomes.length, +a.q || 1)); lsSet("pk-so-names", so.names); render(); toast("Nomes prontos. Toque em Sortear.") }, mount, stop() { so.spinning = false; clearInterval(onT) }, pares };
})();
