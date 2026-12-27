/* Jogos Enzola — Prefeito de Enzópolis (Minigames), estilo SimCity, mas sem construir: a cidade já está pronta e você só cuida dela.
   Os problemas aparecem em cima dos prédios e das ruas (incêndio, lixo, assalto, buraco, falta de luz, cano estourado,
   morador doente, engarrafamento, fumaça da fábrica, escola sem professor). Toque no problema para mandar o serviço certo
   (custa dinheiro). Problema esquecido piora: o incêndio se espalha e vira ruína; o resto derruba a felicidade.
   No Orçamento você escolhe o imposto e quanto investe em cada secretaria (mais investimento = menos problemas, mais gasto).
   A cada 15 dias chega um pedido na prefeitura (decisão com dois lados), e a cada mês sai o balanço.
   Objetivo: terminar 1 ano de mandato (360 dias) sem falir e com o povo feliz. O jogo fica salvo neste aparelho. */
(function () {
  const DAY = 3200;   // ms por dia na velocidade normal
  const MAP = [
    "HHAHRCCSPL",
    "HAHHRCCCPL",
    "HHEHRCGCPP",
    "RRRRRRRRRR",
    "HhHHRDCCAH",
    "AHHPRCCTTH",
    "RRRRRRRRRR",
    "HHFHRIIIUW",
    "HAHHRIIIIW",
    "PPHERIIPPL"];
  const N = 10;
  const TL = {
    H: { e: ["🏠", "🏡", "🏠"], s: "casa1 casa2 casa1", n: "Casa", c: "#86efac" }, A: { e: ["🏘️"], s: "predios", n: "Prédios residenciais", c: "#86efac" },
    C: { e: ["🏪", "🏬", "🏦"], s: "loja loja2 banco", n: "Comércio", c: "#93c5fd" }, S: { e: ["🛍️"], s: "shopping", n: "Shopping Enzola", c: "#93c5fd" },
    I: { e: ["🏭"], s: "industria", n: "Indústria", c: "#fcd34d" }, U: { e: ["⚡"], s: "usina", n: "Usina de energia", c: "#fcd34d" }, W: { e: ["🚰"], s: "agua", n: "Estação de água", c: "#a5f3fc" },
    P: { e: ["🌳", "🌲", "⛲"], s: "arvore pinheiro fonte", n: "Parque", c: "#4ade80" }, L: { e: ["⛵"], s: "barco", n: "Lagoa", c: "#38bdf8" },
    h: { e: ["🏥"], s: "hospital", n: "Hospital Municipal", c: "#fecaca" }, F: { e: ["🚒"], s: "bombeiro", n: "Corpo de Bombeiros", c: "#fecaca" }, D: { e: ["🚓"], s: "delegacia", n: "Delegacia", c: "#bfdbfe" },
    E: { e: ["🏫"], s: "escola", n: "Escola", c: "#fde68a" }, G: { e: ["🏛️"], s: "prefeitura", n: "Prefeitura", c: "#e9d5ff" }, T: { e: ["🏟️"], s: "estadio", n: "Estádio", c: "#bbf7d0" },
    R: { e: [""], n: "Rua", c: "#64748b" }, X: { e: ["🏚️"], s: "ruina", n: "Ruína", c: "#a8a29e" },
  };
  /* secretarias (orçamento de 1 a 5) */
  const DEP = { saude: ["🏥", "Saúde"], seg: ["🚓", "Segurança e Bombeiros"], limp: ["🧹", "Limpeza e Meio ambiente"], educ: ["📚", "Educação"], obra: ["🚧", "Obras, Luz, Água e Trânsito"] };
  /* problemas: em que tipo de lugar aparecem, quem resolve, quanto custa, quantos dias até piorar, quanto pesa na felicidade */
  const EV = {
    fogo: { e: "🔥", n: "Incêndio", srv: "🚒 Bombeiros", dep: "seg", cost: 220, on: "HACSIEhDTF", ttl: 7, w: .5, hap: 1.4 },
    lixo: { e: "🗑️", n: "Lixo acumulado", srv: "🚛 Coleta de lixo", dep: "limp", cost: 45, on: "HACSPT", ttl: 12, w: 1.4, hap: .5 },
    crime: { e: "🚨", n: "Assalto", srv: "🚓 Polícia", dep: "seg", cost: 120, on: "HACS", ttl: 8, w: 1, hap: 1 },
    buraco: { e: "🕳️", n: "Buraco na rua", srv: "🚧 Tapa-buraco", dep: "obra", cost: 80, on: "R", ttl: 14, w: .9, hap: .4 },
    luz: { e: "💡", n: "Falta de luz", srv: "⚡ Eletricistas", dep: "obra", cost: 150, on: "HACSEh", ttl: 9, w: .7, hap: .8 },
    agua: { e: "💦", n: "Cano estourado", srv: "🔧 Encanadores", dep: "obra", cost: 100, on: "HAR", ttl: 10, w: .7, hap: .6 },
    doente: { e: "🤒", n: "Morador doente", srv: "🚑 Ambulância", dep: "saude", cost: 90, on: "HA", ttl: 8, w: 1, hap: .9 },
    transito: { e: "🚗", n: "Engarrafamento", srv: "🦺 Agentes de trânsito", dep: "obra", cost: 55, on: "R", ttl: 6, w: 1, hap: .5 },
    fumaca: { e: "☁️", n: "Fumaça tóxica", srv: "🌿 Fiscal ambiental", dep: "limp", cost: 130, on: "IU", ttl: 10, w: .6, hap: .7 },
    aula: { e: "📚", n: "Escola sem professor", srv: "👩‍🏫 Professor substituto", dep: "educ", cost: 110, on: "E", ttl: 10, w: .6, hap: .7 },
    fila: { e: "⏳", n: "Fila enorme no hospital", srv: "🩺 Mutirão de médicos", dep: "saude", cost: 140, on: "h", ttl: 8, w: .5, hap: 1 },
  };
  const WORSE = { fogo: "o fogo se espalha e o prédio vira ruína", lixo: "o lixo pode deixar moradores doentes", buraco: "pode causar engarrafamento", agua: "pode causar engarrafamento" };
  const spot = i => TL[C.tiles[i].t].n + " · quadra " + "ABCDEFGHIJ"[i % N] + (Math.floor(i / N) + 1);
  /* pedidos que chegam na prefeitura: dois lados, cada um com efeitos (m dinheiro, h felicidade, p população %, lv secretaria, r ruínas reformadas) */
  const CARDS = [
    { q: "🏭 Uma fábrica de chocolate quer se instalar na cidade. Gera empregos, mas vai poluir o rio.", a: ["Aceitar a fábrica", { m: 4000, h: -4, p: 4, ev: "fumaca" }], b: ["Recusar", { h: 3 }] },
    { q: "🎉 Os moradores pedem uma festa junina gigante na praça.", a: ["Fazer a festa (R$ 2.000)", { m: -2000, h: 9 }], b: ["Não tem verba", { h: -4 }] },
    { q: "🚌 A empresa de ônibus quer aumentar a passagem.", a: ["Deixar aumentar", { m: 1500, h: -7 }], b: ["Prefeitura cobre a diferença", { m: -2500, h: 4 }] },
    { q: "⚽ O time da cidade subiu de divisão! Querem reformar o estádio.", a: ["Reformar (R$ 3.000)", { m: -3000, h: 8, p: 1 }], b: ["Só dar parabéns", { h: -2 }] },
    { q: "🌳 Uma construtora quer derrubar parte do parque para fazer prédios.", a: ["Vender o terreno", { m: 5000, h: -8, p: 2 }], b: ["O parque fica", { h: 5 }] },
    { q: "👩‍⚕️ Os médicos do hospital pedem aumento.", a: ["Dar aumento", { m: -1500, lv: ["saude", 1], h: 2 }], b: ["Negar", { h: -3, lv: ["saude", -1] }] },
    { q: "🚓 Os moradores pedem câmeras de segurança nas ruas.", a: ["Instalar (R$ 2.500)", { m: -2500, lv: ["seg", 1], h: 3 }], b: ["Fica para depois", { h: -2 }] },
    { q: "📱 Uma empresa de internet oferece Wi-Fi grátis nas praças, mas quer pôr propaganda em tudo.", a: ["Aceitar", { h: 4, m: 800 }], b: ["Recusar", { h: -1 }] },
    { q: "🦛 O Enzola quer fazer um show beneficente na cidade.", a: ["Liberar a praça", { h: 10, m: 1500 }], b: ["Não deixar", { h: -6 }] },
    { q: "🏗️ Um viaduto novo resolveria o trânsito do centro.", a: ["Construir (R$ 4.000)", { m: -4000, lv: ["obra", 1], h: 4 }], b: ["Não construir", { h: -2 }] },
    { q: "🎓 As escolas pedem tablets para os alunos.", a: ["Comprar (R$ 3.000)", { m: -3000, lv: ["educ", 1], h: 4 }], b: ["Usar o caderno mesmo", { h: -2 }] },
    { q: "♻️ Uma cooperativa quer fazer a reciclagem da cidade.", a: ["Contratar (R$ 1.500)", { m: -1500, lv: ["limp", 1], h: 3 }], b: ["Deixar como está", { h: -1 }] },
    { q: "💸 Um empresário oferece doar R$ 6.000 se você der o nome dele a uma rua.", a: ["Aceitar a doação", { m: 6000, h: -3 }], b: ["Recusar", { h: 2 }] },
    { q: "🐶 Protetores de animais pedem um abrigo municipal.", a: ["Abrir o abrigo (R$ 2.000)", { m: -2000, h: 6 }], b: ["Não dá agora", { h: -3 }] },
    { q: "🌧️ A previsão diz que vem uma tempestade forte.", a: ["Limpar bueiros antes (R$ 1.200)", { m: -1200, h: 2 }], b: ["Torcer para não chover", { storm: 1 }] },
    { q: "🏚️ Moradores pedem para reformar as casas que pegaram fogo.", a: ["Reformar tudo (R$ 1.200 cada)", { r: 1 }], b: ["Deixar como está", { h: -3 }] },
    { q: "🎡 Um parque de diversões quer passar um mês na cidade.", a: ["Liberar", { h: 6, m: 1000, ev: "transito" }], b: ["Não liberar", { h: -2 }] },
    { q: "🧾 Vereadores querem aumentar o próprio salário.", a: ["Aprovar", { m: -1500, h: -8 }], b: ["Vetar", { h: 6 }] },
  ];
  const KEY = () => "cidade:" + (user ? user.id : "x");
  const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  let C = null, timer = 0, last = 0, root = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const money = v => (v < 0 ? "-R$ " : "R$ ") + Math.abs(Math.round(v)).toLocaleString("pt-BR");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function fresh() {
    const tiles = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const t = MAP[y][x]; tiles.push({ t, o: t, v: Math.floor(Math.random() * TL[t].e.length) }) }
    C = { tiles, day: 0, t: 0, money: 12000, hap: 66, pop: 12000, tax: 10, lv: { saude: 3, seg: 3, limp: 3, educ: 3, obra: 3 }, ev: {}, buff: 0, st: "play", speed: 1, inc: 0, out: 0, fixed: 0, lost: 0, mInc: 0, mOut: 0, mFixed: 0, nextCard: 12, deck: [...CARDS.keys()].sort(() => Math.random() - .5), card: null, storm: 0, log: [] };
  }
  function save() { try { if (C && C.st !== "over") localStorage.setItem(KEY(), JSON.stringify({ ...C, card: null, st: C.st === "card" ? "play" : C.st })); else localStorage.removeItem(KEY()) } catch (e) { } }
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY()) || "null"); if (o && o.tiles && o.tiles.length === N * N) { C = o; C.card = null; if (C.st === "month") C.st = "play"; return true } } catch (e) { } return false }

  /* ---------- simulação ---------- */
  const evMul = d => 1.55 - C.lv[d] * .24;   // investimento 1 → 1,31×; 3 → 0,83×; 5 → 0,35×
  const deptCost = () => Object.values(C.lv).reduce((s, l) => s + l * 42, 0);
  const income = () => C.pop * C.tax * .0075;
  const ruins = () => C.tiles.filter(t => t.t === "X").length;
  function target() {
    let h = 72 - (C.tax - 10) * 2.6;
    for (const d in C.lv) h += (C.lv[d] - 3) * 1.8;
    for (const k in C.ev) { const e = C.ev[k], d = EV[e.k]; h -= d.hap * (2.2 + Math.min(3, e.age / d.ttl * 3)) }
    h -= ruins() * 3; h += C.buff; if (C.money < 0) h -= 8;
    return clamp(h, 0, 100);
  }
  function spawn() {
    const free = C.tiles.map((t, i) => i).filter(i => !C.ev[i] && C.tiles[i].t !== "X");
    const ks = Object.keys(EV), ws = ks.map(k => EV[k].w * evMul(EV[k].dep)), tot = ws.reduce((a, b) => a + b, 0);
    let r = Math.random() * tot, k = ks[0]; for (let i = 0; i < ks.length; i++) { r -= ws[i]; if (r <= 0) { k = ks[i]; break } }
    addEv(k, free);
  }
  function addEv(k, free) {
    free = free || C.tiles.map((t, i) => i).filter(i => !C.ev[i] && C.tiles[i].t !== "X");
    const spots = free.filter(i => EV[k].on.includes(C.tiles[i].t)); if (!spots.length) return;
    const i = pick(spots); C.ev[i] = { k, age: 0 }; drawEv(i, true); list();
  }
  function neighbors(i) { const x = i % N, y = Math.floor(i / N), o = []; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < N && b < N) o.push(b * N + a) } return o }
  function expire(i) {
    const e = C.ev[i], d = EV[e.k]; delete C.ev[i];
    if (e.k === "fogo") {
      C.tiles[i].t = "X"; drawTile(i); C.pop = Math.max(500, C.pop - 180); pop(i, "🏚️ Virou ruína", "bad");
      const nb = neighbors(i).filter(j => !C.ev[j] && EV.fogo.on.includes(C.tiles[j].t)); if (nb.length) { const j = pick(nb); C.ev[j] = { k: "fogo", age: 0 }; drawEv(j, true) }
    } else {
      C.buff -= d.hap * 2.2; pop(i, "😠 " + d.n + " sem solução", "bad");
      if (e.k === "lixo" && Math.random() < .5) addEv("doente");
      if (e.k === "buraco" || e.k === "agua") { if (Math.random() < .5) addEv("transito") }
    }
    C.lost++; drawEv(i); if (C.sel === i) sheet(); list();
  }
  function day() {
    C.day++;
    const inc = income(), out = deptCost(); C.money += inc - out; C.mInc += inc; C.mFixed += out;
    // eventos
    const want = .55 + C.pop / 38000 + Math.floor(C.day / 30) * .07 + (C.storm ? .9 : 0);
    let n = Math.floor(want); if (Math.random() < want - n) n++;
    for (let i = 0; i < n; i++) spawn();
    if (C.storm) { C.storm = 0; addEv("agua"); addEv("buraco"); addEv("luz"); toastIn("🌧️ A tempestade chegou e causou estragos!") }
    for (const k of Object.keys(C.ev)) { const e = C.ev[k]; e.age++; if (e.age >= EV[e.k].ttl) expire(+k) }
    // humor e população
    C.buff *= .93;
    C.hap += (target() - C.hap) * .14; C.hap = clamp(C.hap, 0, 100);
    C.pop = Math.round(C.pop * (1 + (C.hap - 50) / 50 * .0035));
    if (C.money < -4000) return end("falencia");
    if (C.hap < 12) return end("povo");
    if (C.day >= 360) return end("fim");
    if (C.day % 30 === 0) month()
    else if (C.day >= C.nextCard) cardOpen();
    list(); if (C.sel != null) sheet(); hud(); save();
  }
  function tick(now) {
    if (!root || !document.body.contains(root)) return stop();
    const dt = Math.min(500, now - last); last = now;
    if (C.st !== "play" || document.hidden) return;
    C.t += dt * C.speed;
    // envelhece os anéis de tempo
    if (C.t >= DAY) { C.t -= DAY; day() }
    rings();
  }

  /* ---------- tela ---------- */
  function iso() {
    return `<div class="cd-mapw" id="cd-mapw"><div class="cd-map" id="cd-map" style="--n:${N}">${C.tiles.map((t, i) => `<button class="cd-t" data-cd-t="${i}" id="cd-t${i}" aria-label="${TL[t.t].n}"></button>`).join("")}</div></div>`;
  }
  function drawTile(i) {
    const el = $("#cd-t" + i); if (!el) return; const t = C.tiles[i], d = TL[t.t];
    el.className = "cd-t k-" + (t.t === "h" ? "hh" : t.t); el.style.setProperty("--c", d.c);
    const x = i % N, y = Math.floor(i / N);
    let road = "";
    if (t.t === "R") { const r = (a, b) => a >= 0 && b >= 0 && a < N && b < N && C.tiles[b * N + a].t === "R"; road = (r(x - 1, y) || r(x + 1, y) ? " rh" : "") + (r(x, y - 1) || r(x, y + 1) ? " rv" : ""); el.className += road }
    el.setAttribute("aria-label", d.n);
    let b = el.querySelector(".cd-b"); const e = d.e[t.v % d.e.length] || "";
    if (e) { if (!b) { b = document.createElement("span"); b.className = "cd-b"; el.prepend(b) } const f = d.s.split(" "), src = `jogos/cidade/${f[t.v % f.length]}.webp`; if (b.dataset.s !== src) { b.dataset.s = src; b.innerHTML = `<img src="${src}" alt="" draggable="false" decoding="async">` } } else if (b) b.remove();
  }
  function drawEv(i, born) {
    const el = $("#cd-t" + i); if (!el) return; let b = el.querySelector(".cd-ev"); const e = C.ev[i];
    if (!e) { if (b) { b.classList.add("bye"); setTimeout(() => b.remove(), 350) } return }
    if (!b || b.classList.contains("bye")) { if (b) b.remove(); b = document.createElement("span"); b.className = "cd-ev" + (born ? " born" : ""); el.appendChild(b) }
    b.innerHTML = `<i>${EV[e.k].e}</i>`; b.dataset.k = e.k;
  }
  function rings() {
    for (const k in C.ev) { const el = document.querySelector(`#cd-t${k} .cd-ev`); if (!el) continue; const e = C.ev[k], p = Math.min(1, (e.age + C.t / DAY) / EV[e.k].ttl); el.style.setProperty("--p", p.toFixed(3)); el.classList.toggle("hot", p > .66) }
    for (const k in C.ev) { const r = document.querySelector(`#cd-r${k} .cd-rt i`); if (!r) continue; const e = C.ev[k], p = Math.min(1, (e.age + C.t / DAY) / EV[e.k].ttl); r.style.width = (100 - p * 100).toFixed(1) + "%"; r.parentElement.parentElement.parentElement.classList.toggle("hot", p > .66) }
  }
  function left(i) { const e = C.ev[i]; if (!e) return 0; return Math.max(0, EV[e.k].ttl - e.age - C.t / DAY) }
  function list() {
    const L = $("#cd-list"); if (!L) return;
    const ks = Object.keys(C.ev).map(Number).sort((a, b) => left(a) - left(b));
    if (!ks.length) { L.innerHTML = `<p class="cd-none">✨ Nenhum chamado agora. A cidade está tranquila!</p>`; return }
    L.innerHTML = ks.map(i => { const e = C.ev[i], d = EV[e.k], no = C.money < d.cost; return `<div class="cd-row${C.sel === i ? " sel" : ""}" id="cd-r${i}" data-cd-sel="${i}"><span class="cd-ri">${d.e}</span><div class="cd-rx"><b>${d.n}</b><small>${spot(i)}</small><span class="cd-rt"><i></i></span></div><button class="cd-go" data-cd-fix="${i}" ${no ? "disabled" : ""}><span>${d.srv.split(" ")[0]} Mandar</span><small>${no ? "Sem dinheiro" : money(d.cost)}</small></button></div>` }).join("");
    rings();
  }
  function sheet() {
    const S = $("#cd-sheet"); if (!S) return; $$(".cd-t.sel").forEach(t => t.classList.remove("sel"));
    const i = C.sel, e = i != null && C.ev[i]; if (!e) { S.hidden = true; C.sel = null; $$(".cd-row.sel").forEach(r => r.classList.remove("sel")); return }
    const d = EV[e.k], no = C.money < d.cost, t = $("#cd-t" + i); if (t) t.classList.add("sel");
    $$(".cd-row").forEach(r => r.classList.toggle("sel", r.id === "cd-r" + i));
    const dl = Math.ceil(left(i));
    S.innerHTML = `<button class="cd-x" data-cd="unsel" aria-label="Fechar">✕</button><span class="cd-si">${d.e}</span><div class="cd-sx"><b>${d.n}</b><small>📍 ${spot(i)}</small><small>⏱️ ${dl <= 1 ? "Último dia!" : "Faltam " + dl + " dias"} · se esquecer, ${WORSE[e.k] || "o povo fica bravo"}</small></div><button class="btn cd-sgo" data-cd-fix="${i}" ${no ? "disabled" : ""}>${no ? "💸 Sem dinheiro (" + money(d.cost) + ")" : `${d.srv} · ${money(d.cost)}`}</button>`;
    S.hidden = false;
  }
  function pop(i, txt, cls) {
    const el = $("#cd-t" + i); if (!el) return; const s = document.createElement("span"); s.className = "cd-pop " + (cls || ""); s.textContent = txt; el.appendChild(s); setTimeout(() => s.remove(), 1700);
  }
  function toastIn(t) { const b = $("#cd-msg"); if (!b) return; b.textContent = t; b.classList.remove("on"); void b.offsetWidth; b.classList.add("on") }
  const face = h => h >= 80 ? "😄" : h >= 60 ? "🙂" : h >= 40 ? "😐" : h >= 25 ? "😟" : "😡";
  function hud() {
    const set = (id, v) => { const e = $(id); if (e) e.textContent = v };
    set("#cd-m", money(C.money)); set("#cd-h", face(C.hap) + " " + Math.round(C.hap) + "%"); set("#cd-p", C.pop.toLocaleString("pt-BR"));
    const m = Math.min(11, Math.floor(C.day / 30)); set("#cd-d", `Dia ${C.day % 30 + 1} · ${MONTHS[m]}`);
    const hb = $("#cd-hb"); if (hb) { hb.style.width = C.hap + "%"; hb.style.background = C.hap >= 60 ? "#22c55e" : C.hap >= 35 ? "#f59e0b" : "#ef4444" }
    const yb = $("#cd-yb"); if (yb) yb.style.width = Math.min(100, C.day / 3.6) + "%";
    const nm = $("#cd-mn"); if (nm) nm.classList.toggle("neg", C.money < 0);
    const ch = $("#cd-ch"); if (ch) { const n = Object.keys(C.ev).length; ch.textContent = n ? `${n} chamado${n > 1 ? "s" : ""} aberto${n > 1 ? "s" : ""}` : "Cidade tranquila ✨"; ch.classList.toggle("warn", n >= 5) }
    const net = income() - deptCost(), nt = $("#cd-net"); if (nt) { nt.textContent = (net >= 0 ? "+" : "") + money(net).replace("R$ ", "R$ ") + "/dia"; nt.className = net >= 0 ? "pos" : "neg" }
    $$("[data-cd-sp]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.cdSp === (C.st === "play" ? C.speed : 0))));
  }
  function mount(el) {
    if (!load()) fresh();
    root = el;
    el.innerHTML = `<div class="ar-game cd">${mgHud("Prefeito de Enzópolis", [["Recorde", "cd-best", hubBest("cidade") || 0]])}
      <div class="cd-top">
        <div class="cd-st" id="cd-mn"><small>Caixa</small><b id="cd-m"></b><em id="cd-net"></em></div>
        <div class="cd-st"><small>Felicidade</small><b id="cd-h"></b><span class="cd-bar"><i id="cd-hb"></i></span></div>
        <div class="cd-st"><small>População</small><b id="cd-p"></b></div>
        <div class="cd-st"><small>Mandato</small><b id="cd-d"></b><span class="cd-bar y"><i id="cd-yb"></i></span></div>
      </div>
      <div class="cd-ctl">
        <div class="cd-sp" role="group" aria-label="Velocidade"><button data-cd-sp="0" aria-label="Pausar">⏸ <span>Pausar</span></button><button data-cd-sp="1" aria-label="Velocidade normal">▶ <span>Normal</span></button><button data-cd-sp="2" aria-label="Rápido">⏩ <span>Rápido</span></button></div>
        <button class="btn cd-orc" data-cd="orc">💼 Orçamento e impostos</button>
      </div>
      <div class="cd-main">
        <div class="cd-stage">${iso()}<div class="cd-msg" id="cd-msg" aria-live="polite"></div><div class="cd-sheet" id="cd-sheet" hidden></div></div>
        <div class="cd-calls"><div class="cd-calls-h"><b>📞 Chamados da cidade</b><span class="cd-ch" id="cd-ch"></span></div>
          <p class="cd-help">Toque em <b>Mandar</b> (ou na bolinha no mapa) para resolver. A barrinha mostra o tempo que falta: se acabar, o problema piora!</p>
          <div class="cd-list" id="cd-list"></div></div>
      </div><div class="cd-ov" id="cd-ov" hidden></div></div>`;
    C.tiles.forEach((t, i) => { drawTile(i); if (C.ev[i]) drawEv(i) });
    C.sel = null; hud(); list();
    if (C.st === "intro" || C.day === 0 && C.st === "play" && !C.seen) { C.st = "pause"; intro() }
    else if (C.st === "pause") { C.st = "play"; C.speed = C.speed || 1 }
    stop(); last = performance.now(); const loop = now => { tick(now); if (timer) timer = requestAnimationFrame(loop) }; timer = requestAnimationFrame(loop);
  }
  function stop() { if (timer) cancelAnimationFrame(timer); timer = 0; save() }

  /* ---------- painéis ---------- */
  function ov(html, cls) { const o = $("#cd-ov"); if (!o) return; o.className = "cd-ov " + (cls || ""); o.innerHTML = `<div class="cd-card">${html}</div>`; o.hidden = false }
  function ovClose() { const o = $("#cd-ov"); if (o) { o.hidden = true; o.innerHTML = "" } }
  function intro() {
    ov(`<span class="cd-big">🏛️</span><h3>Bem-vindo, prefeito(a)!</h3>
      <p>Enzópolis já está pronta: casas, comércio, fábricas, hospital, escola… Seu trabalho é <b>cuidar</b> dela por <b>1 ano</b>.</p>
      <ul class="cd-li"><li>🔥 Problemas aparecem como <b>bolinhas</b> em cima dos prédios e ruas, e também na lista <b>📞 Chamados</b>. Toque na bolinha ou em <b>Mandar</b> para resolver (custa dinheiro).</li>
      <li>⏱️ O anel da bolinha e a barrinha da lista mostram o tempo: se acabar, o problema piora (incêndio vira ruína e se espalha).</li>
      <li>💼 No <b>Orçamento</b>: imposto alto dá dinheiro mas deixa o povo bravo; investir nas secretarias diminui os problemas.</li>
      <li>📨 A cada 15 dias chega um pedido na prefeitura. Pense bem!</li>
      <li>🏆 Termine o ano sem falir e com o povo feliz.</li></ul>
      <button class="btn" data-cd="go">Começar o mandato</button>`);
  }
  function orc() {
    const prev = C.st; C.st = "pause"; C.prev = prev === "pause" ? "play" : prev; hud();
    const row = d => `<div class="cd-dep"><span>${DEP[d][0]}</span><div><b>${DEP[d][1]}</b><small>${money(C.lv[d] * 42)}/dia</small></div><div class="cd-lv" role="group" aria-label="${DEP[d][1]}">${[1, 2, 3, 4, 5].map(n => `<button data-cd-lv="${d}:${n}" aria-pressed="${C.lv[d] === n}" aria-label="Nível ${n}">${n}</button>`).join("")}</div></div>`;
    ov(`<h3>💼 Orçamento da cidade</h3>
      <div class="cd-tax"><div><b>Imposto: <span id="cd-tx">${C.tax}%</span></b><small>Mais imposto = mais dinheiro, menos felicidade</small></div><input type="range" min="4" max="22" value="${C.tax}" id="cd-tax" aria-label="Imposto"></div>
      <div class="cd-sum" id="cd-sum"></div>
      <p class="cd-sub">Investimento das secretarias (mais = menos problemas daquele tipo)</p>
      ${Object.keys(DEP).map(row).join("")}
      <button class="btn" data-cd="fecha">Pronto</button>`, "wide");
    sumUp();
  }
  function sumUp() { const s = $("#cd-sum"); if (!s) return; const i = income(), o = deptCost(); s.innerHTML = `<span>Arrecadação <b>${money(i)}</b>/dia</span><span>Secretarias <b>${money(o)}</b>/dia</span><span class="${i - o >= 0 ? "pos" : "neg"}">Saldo <b>${money(i - o)}</b>/dia</span>` }
  function cardOpen() {
    if (!C.deck.length) C.deck = [...CARDS.keys()].sort(() => Math.random() - .5);
    const ix = C.deck.pop(), c = CARDS[ix]; C.card = ix; C.nextCard = C.day + 15; C.st = "card"; hud();
    const fx = o => { const t = []; if (o.m) t.push((o.m > 0 ? "+" : "") + money(o.m)); if (o.h) t.push((o.h > 0 ? "😊 +" : "😠 ") + o.h); if (o.p) t.push("👥 +" + o.p + "%"); if (o.lv) t.push(DEP[o.lv[0]][0] + (o.lv[1] > 0 ? " +1" : " -1")); return t.join(" · ") };
    ov(`<span class="cd-big">📨</span><h3>Pedido na prefeitura</h3><p class="cd-q">${c.q}</p>
      <div class="cd-opts"><button class="cd-op" data-cd-op="a"><b>${c.a[0]}</b><small>${fx(c.a[1]) || "?"}</small></button><button class="cd-op" data-cd-op="b"><b>${c.b[0]}</b><small>${fx(c.b[1]) || "?"}</small></button></div>`);
  }
  function cardPick(w) {
    const c = CARDS[C.card]; if (!c) return; const o = (w === "a" ? c.a : c.b)[1];
    if (o.m) C.money += o.m; if (o.h) C.buff += o.h; if (o.p) C.pop = Math.round(C.pop * (1 + o.p / 100));
    if (o.lv) C.lv[o.lv[0]] = clamp(C.lv[o.lv[0]] + o.lv[1], 1, 5);
    if (o.ev) addEv(o.ev); if (o.storm) C.storm = 1;
    if (o.r) { C.tiles.forEach((t, i) => { if (t.t === "X") { t.t = t.o; C.money -= 1200; drawTile(i) } }) }
    C.card = null; C.st = "play"; ovClose(); hud(); save();
    toastIn((w === "a" ? c.a : c.b)[0] + " ✔");
  }
  function month() {
    const m = C.day / 30 - 1; C.st = "month"; hud();
    const res = C.mInc - C.mFixed - C.mOut;
    ov(`<span class="cd-big">📊</span><h3>Balanço de ${MONTHS[m]}</h3>
      <div class="cd-rep"><span>Impostos arrecadados</span><b class="pos">+${money(C.mInc)}</b><span>Secretarias</span><b class="neg">-${money(C.mFixed)}</b><span>Serviços chamados</span><b class="neg">-${money(C.mOut)}</b><span>Resultado do mês</span><b class="${res >= 0 ? "pos" : "neg"}">${money(res)}</b><span>Felicidade</span><b>${face(C.hap)} ${Math.round(C.hap)}%</b><span>População</span><b>${C.pop.toLocaleString("pt-BR")}</b></div>
      <p class="muted">${C.hap >= 70 ? "O povo está adorando o seu trabalho!" : C.hap >= 50 ? "A cidade vai bem, mas dá para melhorar." : C.hap >= 30 ? "O povo está reclamando bastante…" : "Cuidado: o povo está quase pedindo sua saída!"}</p>
      <button class="btn" data-cd="go">${m >= 11 ? "Ver resultado final" : "Continuar para " + MONTHS[m + 1]}</button>`);
    C.mInc = C.mOut = C.mFixed = 0;
  }
  function end(why) {
    C.st = "over"; stop();
    const score = why === "fim" ? Math.round(C.pop / 100 + C.hap * 6 + Math.max(0, C.money) / 150) : Math.round(C.day * 1.2);
    const best = hubScore("cidade", score); mgEarn("cidade", why === "fim" ? Math.min(40, 10 + Math.round(C.hap / 3)) : Math.min(10, Math.floor(C.day / 30) * 2), "c" + Date.now());
    const T = { fim: [C.hap >= 50 ? "🏆" : "😅", C.hap >= 70 ? "Prefeito(a) do ano!" : C.hap >= 50 ? "Mandato concluído!" : "Mandato concluído… por pouco", `Você cuidou de Enzópolis por um ano inteiro. ${C.hap >= 70 ? "A cidade quer você reeleito(a)!" : C.hap >= 50 ? "O povo aprovou o seu trabalho." : "O povo terminou o ano meio insatisfeito."}`],
      falencia: ["💸", "A prefeitura faliu!", "O dinheiro acabou e a cidade ficou sem serviços. Cuidado com o orçamento!"],
      povo: ["📢", "O povo pediu sua saída!", "A felicidade chegou no chão e os moradores foram às ruas. Tente resolver os problemas mais rápido."] }[why];
    ov(`<span class="cd-big">${T[0]}</span><h3>${T[1]}</h3><p>${T[2]}</p>
      <div class="cd-rep"><span>Dias de mandato</span><b>${C.day}</b><span>Felicidade final</span><b>${face(C.hap)} ${Math.round(C.hap)}%</b><span>População</span><b>${C.pop.toLocaleString("pt-BR")}</b><span>Caixa</span><b>${money(C.money)}</b><span>Problemas sem solução</span><b>${C.lost}</b></div>
      <p class="cd-score">${best ? "🏆 Novo recorde: " : "Pontuação: "}<b>${score}</b></p>
      <div class="cg-menu-a"><button class="btn" data-cd="novo">Novo mandato</button><button class="btn ghost" data-hub-rk="cidade">Ranking</button></div>`);
    try { localStorage.removeItem(KEY()) } catch (e) { }
    const b = $("#cd-best"); if (b) b.textContent = Math.max(hubBest("cidade") || 0, score);
  }
  function fix(i) {
    const e = C.ev[i]; if (!e) return; const d = EV[e.k];
    if (C.money < d.cost) { toastIn("💸 Sem dinheiro para chamar " + d.srv.replace(/^\S+ /, "")); return }
    C.money -= d.cost; C.mOut += d.cost; delete C.ev[i]; C.buff += d.hap * .6;
    drawEv(i); pop(i, d.srv.split(" ")[0] + " Resolvido!", "ok"); if (C.sel === i) { C.sel = null; sheet() } list(); hud(); save();
    if (navigator.vibrate) try { navigator.vibrate(8) } catch (er) { }
  }
  function tileTap(i) {
    if (C.st !== "play" && C.st !== "pause") return;
    if (C.ev[i]) { C.sel = i; sheet(); return }
    if (C.sel != null) { C.sel = null; sheet() }
    const t = C.tiles[i];
    if (t.t === "X") {
      if (C.money < 1500) { toastIn("🏚️ Reformar custa R$ 1.500. Falta dinheiro."); return }
      C.money -= 1500; C.mOut += 1500; t.t = t.o; drawTile(i); pop(i, "🏗️ Reformado!", "ok"); C.buff += 2; hud(); save(); return;
    }
    toastIn(TL[t.t].e[t.v % TL[t.t].e.length] + " " + TL[t.t].n + (t.t === "R" ? "" : " · tudo certo por aqui"));
  }
  /* ---------- toques ---------- */
  document.addEventListener("click", e => {
    if (!root || !document.body.contains(root)) return;
    let b;
    if ((b = e.target.closest("[data-cd-fix]"))) { if (C.st === "play" || C.st === "pause") fix(+b.dataset.cdFix); return }
    if ((b = e.target.closest("[data-cd-sel]"))) { if (C.ev[+b.dataset.cdSel]) { C.sel = +b.dataset.cdSel; sheet(); const st = $(".cd-stage"); if (st && window.innerWidth < 860) st.scrollIntoView({ behavior: "smooth", block: "center" }) } return }
    if ((b = e.target.closest("[data-cd-t]"))) { if (Date.now() - tapAt > 600) tileTap(+b.dataset.cdT); return }
    if ((b = e.target.closest("[data-cd-sp]"))) { const v = +b.dataset.cdSp; if (C.st === "play" || C.st === "pause") { if (v === 0) C.st = "pause"; else { C.st = "play"; C.speed = v } hud() } return }
    if ((b = e.target.closest("[data-cd-lv]"))) { const [d, n] = b.dataset.cdLv.split(":"); C.lv[d] = +n; b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); b.closest(".cd-dep").querySelector("small").textContent = money(+n * 42) + "/dia"; sumUp(); hud(); return }
    if ((b = e.target.closest("[data-cd-op]"))) return cardPick(b.dataset.cdOp);
    if ((b = e.target.closest("[data-cd]"))) {
      const a = b.dataset.cd;
      if (a === "unsel") { C.sel = null; sheet() }
      else if (a === "orc") { if (C.st === "play" || C.st === "pause") orc() }
      else if (a === "fecha") { ovClose(); C.st = C.prev || "play"; hud(); save() }
      else if (a === "go") { C.seen = 1; ovClose(); C.st = "play"; C.speed = C.speed || 1; if (C.day && C.day % 30 === 0 && C.day >= C.nextCard) cardOpen(); hud(); save() }
      else if (a === "novo") { fresh(); C.seen = 1; mount(root) }
    }
  });
  /* no mapa inclinado o toque é tratado já no "apertar" (o clique às vezes cai fora do quadradinho) */
  let tapAt = 0;
  document.addEventListener("pointerdown", e => {
    if (!root || !document.body.contains(root) || e.button > 0) return; const b = e.target.closest("[data-cd-t]"); if (!b) return;
    tapAt = Date.now(); tileTap(+b.dataset.cdT);
  });
  document.addEventListener("input", e => { if (e.target.id === "cd-tax" && C) { C.tax = +e.target.value; const t = $("#cd-tx"); if (t) t.textContent = C.tax + "%"; sumUp(); hud() } });
  document.addEventListener("keydown", e => { if (!root || !document.body.contains(root) || !C || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return; if (e.key === " ") { e.preventDefault(); if (C.st === "play") C.st = "pause"; else if (C.st === "pause") C.st = "play"; hud() } });
  document.addEventListener("visibilitychange", () => { if (document.hidden && C) save() });
  AR_EXT.cidade = { mount, stop };
})();
