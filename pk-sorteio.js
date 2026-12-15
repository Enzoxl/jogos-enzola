/* Pacote Enzola — Sorteador: nomes (com ou sem repetir), números, times equilibrados no acaso, dado e moeda.
   Usa crypto.getRandomValues (sorteio justo). Guarda a última lista de nomes no aparelho. */
(function () {
  const so = { tab: "nomes", names: lsGet("pk-so-names") || "", qty: 1, rep: false, rem: false, hist: [], min: 1, max: 100, nq: 1, nrep: false, sort: true, teams: 2, dice: 1, faces: 6, spinning: false };
  const rnd = n => { const a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n; let x; do { crypto.getRandomValues(a); x = a[0] } while (x >= lim); return x % n };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]] } return a };
  const as = lsGet("pk-so-as") || { names: "", value: "", date: "", rules: "", res: null, seen: {} };
  const asSave = () => lsSet("pk-so-as", as);
  const asList = () => as.names.split(/\n|;/).map(s => s.trim()).filter(Boolean).filter((x, i, a) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
  /* amigo secreto: ninguém tira a si mesmo e respeita os "não pode tirar" (ex.: casais) */
  function asDraw() {
    const L = asList(); if (L.length < 3) { toast("Coloque pelo menos 3 participantes."); return }
    const ban = new Set(); as.rules.split(/\n/).forEach(l => { const p = l.split(/\s+(?:x|×|e)\s+|\s*[,-]\s*/i).map(s => s.trim().toLowerCase()).filter(Boolean); if (p.length === 2) { ban.add(p[0] + "|" + p[1]); ban.add(p[1] + "|" + p[0]) } });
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
  const list = () => so.names.split(/\n|;/).map(s => s.trim()).filter(Boolean);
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
    const q = Math.max(1, Math.min(so.rep ? 100 : L.length, so.qty | 0));
    if (!so.rep && q > L.length) { toast("Tem menos nomes do que a quantidade."); return }
    const res = so.rep ? Array.from({ length: q }, () => L[rnd(L.length)]) : shuffle(L).slice(0, q);
    spin(L, res, (r, fin) => fin ? `<p class="so-lbl">${res.length > 1 ? "Sorteados" : "Sorteado(a)"}</p>${chips(r, r.length === 1)}` : chips(r, true), () => {
      so.hist.unshift("🎯 " + res.join(", ")); paintHist();
      if (so.rem) { const left = [...L]; for (const r of res) { const i = left.indexOf(r); if (i >= 0) left.splice(i, 1) } so.names = left.join("\n"); lsSet("pk-so-names", so.names); const ta = $("#so-names"); if (ta) ta.value = so.names; count() }
    });
  }
  function drawNums() {
    let a = Math.ceil(+so.min), b = Math.floor(+so.max); if (!isFinite(a) || !isFinite(b)) { toast("Preencha o mínimo e o máximo."); return } if (a > b) [a, b] = [b, a];
    const span = b - a + 1, q = Math.max(1, Math.min(1000, so.nq | 0));
    if (!so.nrep && q > span) { toast(`Só existem ${span} números nesse intervalo.`); return }
    let res; if (so.nrep) res = Array.from({ length: q }, () => a + rnd(span)); else { const s = new Set(); while (s.size < q) s.add(a + rnd(span)); res = [...s] }
    if (so.sort) res.sort((x, y) => x - y);
    const pool = Array.from({ length: 30 }, () => a + rnd(span));
    spin(pool, res.map(String), (r, fin) => fin ? `<p class="so-lbl">${res.length > 1 ? "Números sorteados" : "Número sorteado"}</p>${chips(r, r.length === 1)}` : chips(r.map(String), true), () => { so.hist.unshift("🔢 " + res.join(", ")); paintHist() });
  }
  function drawTeams() {
    const L = shuffle(list()), n = Math.max(2, Math.min(20, so.teams | 0)); if (L.length < n) { toast("Coloque pelo menos um nome por time."); return }
    const T = Array.from({ length: n }, () => []); L.forEach((x, i) => T[i % n].push(x));
    const C = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#14b8a6", "#ec4899", "#64748b"];
    const out = $("#so-out"); out.innerHTML = `<div class="so-teams">${T.map((t, i) => `<div class="so-team" style="--c:${C[i % C.length]}"><b>Time ${i + 1}</b><ol>${t.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>`).join("")}</div>`;
    confetti(); so.hist.unshift("👥 " + T.map((t, i) => `T${i + 1}: ${t.join(", ")}`).join(" | ")); paintHist();
  }
  const DOT = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const die = v => v <= 6 ? `<span class="so-die">${Array.from({ length: 9 }, (_, i) => `<i${DOT[v].includes(i + 1) ? ' class="on"' : ""}></i>`).join("")}</span>` : `<span class="so-die num">${v}</span>`;
  function roll() {
    const n = Math.max(1, Math.min(10, so.dice | 0)), f = Math.max(2, Math.min(100, so.faces | 0)), out = $("#so-out"); if (so.spinning) return; so.spinning = true;
    let t = 0; const go = () => {
      const v = Array.from({ length: n }, () => 1 + rnd(f));
      out.innerHTML = `<div class="so-dice${t < 10 ? " shake" : ""}">${v.map(die).join("")}</div>${t >= 10 ? `<p class="so-lbl">Total: <b>${v.reduce((a, b) => a + b, 0)}</b></p>` : ""}`;
      if (t++ < 10) setTimeout(go, 70); else { so.spinning = false; so.hist.unshift(`🎲 ${v.join(" + ")}${n > 1 ? " = " + v.reduce((a, b) => a + b, 0) : ""}`); paintHist() }
    }; go();
  }
  function flip() {
    const out = $("#so-out"); if (so.spinning) return; so.spinning = true; const r = rnd(2) ? "Cara" : "Coroa";
    out.innerHTML = `<div class="so-coin flip ${r === "Cara" ? "h" : "t"}"><span class="f">🦛<small>CARA</small></span><span class="b">👑<small>COROA</small></span></div>`;
    setTimeout(() => { so.spinning = false; const o = $("#so-out"); if (o) o.insertAdjacentHTML("beforeend", `<p class="so-lbl big">${r}!</p>`); so.hist.unshift("🪙 " + r); paintHist() }, 1300);
  }
  function count() { const c = $("#so-cnt"); if (c) c.textContent = `${list().length} nome(s)` }
  function paintHist() { const h = $("#so-hist"); if (h) h.innerHTML = so.hist.length ? so.hist.slice(0, 20).map(x => `<li>${esc(x)}</li>`).join("") : `<li class="muted">Os resultados aparecem aqui.</li>` }
  function body() {
    if (so.tab === "nomes") return `<div class="so-form"><label class="so-ta"><span>Nomes (um por linha) <small id="so-cnt"></small></span><textarea id="so-names" rows="7" placeholder="Ana&#10;Bruno&#10;Carla&#10;Diego">${esc(so.names)}</textarea></label>
      <div class="so-opts"><label>Quantos? <input type="number" id="so-qty" min="1" value="${so.qty}"></label><label class="ck"><input type="checkbox" id="so-rep"${so.rep ? " checked" : ""}> Pode repetir</label><label class="ck"><input type="checkbox" id="so-rem"${so.rem ? " checked" : ""}> Tirar da lista quem sair</label>
      <button class="btn ghost sm" data-so="mix">🔀 Embaralhar lista</button></div><button class="btn so-go" data-so="names">🎯 Sortear</button></div>`;
    if (so.tab === "nums") return `<div class="so-form"><div class="so-opts"><label>De <input type="number" id="so-min" value="${so.min}"></label><label>até <input type="number" id="so-max" value="${so.max}"></label><label>Quantos? <input type="number" id="so-nq" min="1" value="${so.nq}"></label></div>
      <div class="so-opts"><label class="ck"><input type="checkbox" id="so-nrep"${so.nrep ? " checked" : ""}> Pode repetir</label><label class="ck"><input type="checkbox" id="so-sort"${so.sort ? " checked" : ""}> Em ordem</label>
      <button class="btn ghost sm" data-so="mega">🍀 Mega-Sena (6 de 60)</button><button class="btn ghost sm" data-so="loto">🍀 Lotofácil (15 de 25)</button></div><button class="btn so-go" data-so="nums">🔢 Sortear números</button></div>`;
    if (so.tab === "times") return `<div class="so-form"><label class="so-ta"><span>Jogadores (um por linha) <small id="so-cnt"></small></span><textarea id="so-names" rows="7" placeholder="Ana&#10;Bruno&#10;Carla&#10;Diego">${esc(so.names)}</textarea></label>
      <div class="so-opts"><label>Quantos times? <input type="number" id="so-teams" min="2" max="20" value="${so.teams}"></label></div><button class="btn so-go" data-so="teams">👥 Montar times</button></div>`;
    if (so.tab === "amigo") return `<div class="so-form"><label class="so-ta"><span>Participantes (um por linha) <small>${asList().length} pessoa(s)</small></span><textarea id="as-names" rows="7" placeholder="Ana&#10;Bruno&#10;Carla&#10;Diego">${esc(as.names)}</textarea></label>
      <div class="so-opts"><label>💰 Valor <input id="as-value" value="${esc(as.value)}" placeholder="R$ 50" style="width:110px"></label><label>📅 Dia da troca <input id="as-date" value="${esc(as.date)}" placeholder="24/12" style="width:110px"></label></div>
      <label class="so-ta"><span>Quem não pode tirar quem <small>(opcional, um par por linha: Ana x Bruno)</small></span><textarea id="as-rules" rows="2" placeholder="Ana x Bruno">${esc(as.rules)}</textarea></label>
      <button class="btn so-go" data-so="as">🎁 Sortear amigo secreto</button>${as.res ? `<button class="btn ghost sm" data-so="asclear">🗑️ Apagar sorteio</button>` : ""}</div>`;
    return `<div class="so-form"><div class="so-opts"><label>Dados <input type="number" id="so-dice" min="1" max="10" value="${so.dice}"></label><label>Lados <input type="number" id="so-faces" min="2" max="100" value="${so.faces}"></label></div>
      <div class="so-two"><button class="btn so-go" data-so="dice">🎲 Rolar dado</button><button class="btn so-go alt" data-so="coin">🪙 Cara ou coroa</button></div></div>`;
  }
  function render() {
    const el = $("#so-root"); if (!el) return;
    el.innerHTML = `<div class="pk-seg big">${[["nomes", "🎯 Nomes"], ["nums", "🔢 Números"], ["times", "👥 Times"], ["amigo", "🎁 Amigo secreto"], ["dado", "🎲 Dado e moeda"]].map(([k, n]) => `<button class="${so.tab === k ? "on" : ""}" data-so-tab="${k}">${n}</button>`).join("")}</div>
      <div class="so-grid"><div>${body()}</div><div class="so-stage"><div class="so-fx" id="so-fx"></div>${so.tab === "amigo" ? asStage() : `<div class="so-out" id="so-out"><p class="muted">O resultado aparece aqui ✨</p></div><h4 class="pk-h4">Histórico</h4><ol class="so-hist" id="so-hist"></ol>`}</div></div>`;
    count(); paintHist();
  }
  function asStage() {
    if (!as.res) return `<div class="so-out"><span style="font-size:54px">🎁</span><p class="muted">Escreva os nomes e toque em sortear. Depois cada um vê o seu em segredo: passando o celular ou recebendo no WhatsApp.</p></div>`;
    return `<div class="so-as"><p class="so-lbl">Sorteio feito! Cada um toca no próprio nome 🤫</p>${as.res.map(([n], i) => `<div class="so-as-row${as.seen[n] ? " seen" : ""}"><b>${esc(n)}</b><button class="btn sm" data-so-as="${i}">${as.seen[n] ? "👀 Ver de novo" : "🎁 Ver quem tirei"}</button><button class="iconbtn" data-so-msg="${i}" title="Mandar no WhatsApp (a mensagem mostra o nome)" aria-label="Mandar no WhatsApp">💬</button></div>`).join("")}<p class="muted so-as-note">💬 manda o resultado de cada um no WhatsApp. Quem manda consegue ler, então no modo surpresa use “Ver quem tirei” passando o celular.</p></div>`;
  }
  function mount(el) { el.innerHTML = `<div id="so-root"></div>`; render() }
  document.addEventListener("click", e => {
    if (!$("#so-root")) return; let b;
    if ((b = e.target.closest("[data-so-tab]"))) { so.tab = b.dataset.soTab; render(); return }
    if ((b = e.target.closest("[data-so-as]"))) { asReveal(+b.dataset.soAs); return }
    if ((b = e.target.closest("[data-so-msg]"))) { asMsg(+b.dataset.soMsg); return }
    if ((b = e.target.closest("[data-so]"))) {
      const a = b.dataset.so;
      if (a === "as") asDraw(); else if (a === "asclear") { as.res = null; as.seen = {}; asSave(); render() } else
      if (a === "names") drawNames(); else if (a === "nums") drawNums(); else if (a === "teams") drawTeams(); else if (a === "dice") roll(); else if (a === "coin") flip();
      else if (a === "mix") { so.names = shuffle(list()).join("\n"); lsSet("pk-so-names", so.names); $("#so-names").value = so.names }
      else if (a === "mega" || a === "loto") { Object.assign(so, a === "mega" ? { min: 1, max: 60, nq: 6 } : { min: 1, max: 25, nq: 15 }, { nrep: false, sort: true }); render(); drawNums() }
    }
  });
  document.addEventListener("input", e => {
    if (!$("#so-root")) return; const t = e.target, id = t.id;
    if (id === "as-names" || id === "as-value" || id === "as-date" || id === "as-rules") { as[id.slice(3)] = t.value; asSave(); return }
    if (id === "so-names") { so.names = t.value; lsSet("pk-so-names", so.names); count() }
    else if (id === "so-qty") so.qty = +t.value; else if (id === "so-min") so.min = t.value; else if (id === "so-max") so.max = t.value; else if (id === "so-nq") so.nq = +t.value;
    else if (id === "so-teams") so.teams = +t.value; else if (id === "so-dice") so.dice = +t.value; else if (id === "so-faces") so.faces = +t.value;
  });
  document.addEventListener("change", e => { if (!$("#so-root")) return; const id = e.target.id; if (id === "so-rep") so.rep = e.target.checked; else if (id === "so-rem") so.rem = e.target.checked; else if (id === "so-nrep") so.nrep = e.target.checked; else if (id === "so-sort") so.sort = e.target.checked });
  PK.sorteio = { mount, stop() { so.spinning = false } };
})();
