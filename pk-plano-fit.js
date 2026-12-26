/* Planejamento — Treino, Dieta e Lembretes (notificações por item da rotina).
   Usado por pk-plano.js: recebe o contexto c = { D, save, render, uid, dkey, esc, confetti, ring }. */
(function () {
  const pad = n => String(n).padStart(2, "0");
  const DOW = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const DOWL = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  /* ---------- biblioteca de exercícios: [emoji, nome, séries, repetições] ---------- */
  const LIB = {
    "Peito": [["🏋️", "Supino reto", 3, "10"], ["🏋️", "Supino inclinado com halteres", 3, "10"], ["🤸", "Flexão de braço", 3, "10"], ["🦋", "Crucifixo / voador", 3, "12"], ["⚙️", "Supino máquina", 3, "12"]],
    "Costas": [["🧗", "Puxada frente", 3, "12"], ["🚣", "Remada baixa", 3, "12"], ["🏋️", "Remada curvada", 3, "10"], ["💪", "Remada unilateral com halter", 3, "10"], ["🧗", "Barra fixa", 3, "máx."]],
    "Pernas": [["🦵", "Agachamento livre", 3, "12"], ["⚙️", "Leg press", 3, "12"], ["🚶", "Afundo / passada", 3, "10 cada"], ["⚙️", "Cadeira extensora", 3, "12"], ["⚙️", "Mesa flexora", 3, "12"], ["🍑", "Elevação de quadril", 3, "12"], ["🦶", "Panturrilha em pé", 4, "15"], ["🏋️", "Stiff", 3, "10"]],
    "Ombros": [["🙌", "Desenvolvimento com halteres", 3, "10"], ["⚙️", "Desenvolvimento máquina", 3, "12"], ["🪽", "Elevação lateral", 3, "12"], ["➡️", "Elevação frontal", 3, "12"], ["🦋", "Crucifixo invertido", 3, "12"]],
    "Braços": [["💪", "Rosca direta", 3, "12"], ["🔨", "Rosca martelo", 3, "12"], ["🪢", "Tríceps corda", 3, "12"], ["🙆", "Tríceps francês", 3, "12"], ["🪑", "Tríceps no banco", 3, "12"]],
    "Abdômen": [["🧱", "Prancha", 3, "30 s"], ["🔄", "Abdominal crunch", 3, "15"], ["🚲", "Abdominal bicicleta", 3, "20"], ["🦵", "Elevação de pernas", 3, "12"], ["↔️", "Prancha lateral", 3, "20 s cada"]],
    "Cardio": [["🏃", "Corrida", 1, "20 min"], ["🚶", "Caminhada rápida", 1, "30 min"], ["🚴", "Bike", 1, "20 min"], ["🪢", "Pular corda", 3, "1 min"], ["⭐", "Polichinelo", 3, "30 s"], ["🧗", "Escalador", 3, "30 s"], ["🔥", "Burpee", 3, "8"]],
    "Alongamento": [["🧘", "Alongamento geral", 1, "5 min"], ["🧘", "Mobilidade de quadril", 1, "3 min"], ["🧘", "Alongamento de ombros", 1, "3 min"]],
  };
  const ex = (e, n, s, r, g) => ({ e, n, s, r, g });
  const TR_TPL = {
    casa: ["🏠 Em casa, sem equipamento", "3x por semana, corpo todo", [["Corpo todo", "🏠", [ex("⭐", "Polichinelo", 3, "30 s", "Cardio"), ex("🦵", "Agachamento livre", 3, "15", "Pernas"), ex("🤸", "Flexão de braço (pode ser com joelho)", 3, "10", "Peito"), ex("🚶", "Afundo / passada", 3, "10 cada", "Pernas"), ex("🪑", "Tríceps no banco", 3, "12", "Braços"), ex("🍑", "Elevação de quadril", 3, "15", "Pernas"), ex("🧱", "Prancha", 3, "30 s", "Abdômen"), ex("🚲", "Abdominal bicicleta", 3, "20", "Abdômen")]]], { 1: 0, 3: 0, 5: 0 }],
    ini: ["🌱 Academia iniciante", "3x por semana, corpo todo", [["Corpo todo", "🌱", [ex("⚙️", "Leg press", 3, "12", "Pernas"), ex("⚙️", "Supino máquina", 3, "12", "Peito"), ex("🧗", "Puxada frente", 3, "12", "Costas"), ex("⚙️", "Desenvolvimento máquina", 3, "12", "Ombros"), ex("🚣", "Remada baixa", 3, "12", "Costas"), ex("💪", "Rosca direta", 3, "12", "Braços"), ex("🪢", "Tríceps corda", 3, "12", "Braços"), ex("🧱", "Prancha", 3, "30 s", "Abdômen")]]], { 1: 0, 3: 0, 5: 0 }],
    abc: ["🔤 ABC (academia)", "5x por semana, A/B/C", [
      ["A · Peito, ombro e tríceps", "🅰️", [ex("🏋️", "Supino reto", 4, "10", "Peito"), ex("🏋️", "Supino inclinado com halteres", 3, "10", "Peito"), ex("🦋", "Crucifixo / voador", 3, "12", "Peito"), ex("🙌", "Desenvolvimento com halteres", 3, "10", "Ombros"), ex("🪽", "Elevação lateral", 3, "12", "Ombros"), ex("🪢", "Tríceps corda", 3, "12", "Braços"), ex("🙆", "Tríceps francês", 3, "12", "Braços")]],
      ["B · Costas e bíceps", "🅱️", [ex("🧗", "Puxada frente", 4, "10", "Costas"), ex("🏋️", "Remada curvada", 3, "10", "Costas"), ex("💪", "Remada unilateral com halter", 3, "10", "Costas"), ex("🦋", "Crucifixo invertido", 3, "12", "Ombros"), ex("💪", "Rosca direta", 3, "12", "Braços"), ex("🔨", "Rosca martelo", 3, "12", "Braços"), ex("🔄", "Abdominal crunch", 3, "15", "Abdômen")]],
      ["C · Pernas", "©️", [ex("🦵", "Agachamento livre", 4, "10", "Pernas"), ex("⚙️", "Leg press", 3, "12", "Pernas"), ex("⚙️", "Cadeira extensora", 3, "12", "Pernas"), ex("⚙️", "Mesa flexora", 3, "12", "Pernas"), ex("🏋️", "Stiff", 3, "10", "Pernas"), ex("🦶", "Panturrilha em pé", 4, "15", "Pernas"), ex("🧱", "Prancha", 3, "40 s", "Abdômen")]]], { 1: 0, 2: 1, 3: 2, 4: 0, 5: 1 }],
    corrida: ["🏃 Começar a correr", "3x por semana, trote + caminhada", [["Trote intervalado", "🏃", [ex("🚶", "Caminhada de aquecimento", 1, "5 min", "Cardio"), ex("🏃", "1 min trotando + 2 min andando", 8, "vezes", "Cardio"), ex("🚶", "Caminhada leve", 1, "5 min", "Cardio"), ex("🧘", "Alongamento geral", 1, "5 min", "Alongamento")]]], { 2: 0, 4: 0, 6: 0 }],
  };
  /* ---------- modelos de cardápio (organização, não prescrição) ---------- */
  const DT_TPL = {
    eq: ["🍽️ Prato brasileiro equilibrado", [["07:00", "🥣", "Café da manhã", "Pão ou cuscuz, ovo ou queijo, fruta, café ou leite"], ["10:00", "🍎", "Lanche da manhã", "Fruta, iogurte"], ["12:30", "🍛", "Almoço", "Arroz e feijão, salada, legumes, frango/carne/peixe ou ovo"], ["16:00", "🥪", "Lanche da tarde", "Sanduíche natural ou tapioca, fruta"], ["19:30", "🍲", "Jantar", "Prato parecido com o almoço ou sopa com legumes"]]],
    veg: ["🥦 Vegetariano", [["07:00", "🥣", "Café da manhã", "Aveia com banana, pasta de amendoim, café ou leite"], ["10:00", "🍊", "Lanche da manhã", "Fruta, castanhas"], ["12:30", "🍛", "Almoço", "Arroz e feijão ou lentilha, ovo ou tofu, salada, legumes"], ["16:00", "🥪", "Lanche da tarde", "Pão integral com queijo ou homus, fruta"], ["19:30", "🍝", "Jantar", "Macarrão com grão-de-bico e legumes ou omelete com salada"]]],
    est: ["🎒 Rotina de estudante", [["06:45", "🥣", "Café antes da aula", "Pão com ovo ou queijo, fruta, leite ou suco"], ["09:30", "🍌", "Lanche do intervalo", "Fruta, sanduíche ou bolo simples, água"], ["13:00", "🍛", "Almoço", "Arroz, feijão, proteína, salada"], ["16:30", "🥛", "Lanche da tarde", "Iogurte ou vitamina, biscoito integral"], ["20:00", "🍲", "Jantar", "Comida de panela, legumes"]]],
    tr: ["🏋️ Dia de treino à tarde", [["07:00", "🥣", "Café da manhã", "Ovos, pão ou tapioca, fruta"], ["12:30", "🍛", "Almoço", "Arroz e feijão, proteína, salada"], ["16:30", "🍌", "Pré-treino", "Banana com aveia ou pão com pasta de amendoim"], ["19:30", "🍗", "Pós-treino / jantar", "Arroz ou batata, proteína, legumes"], ["22:00", "🥛", "Ceia (se tiver fome)", "Iogurte ou leite, fruta"]]],
  };
  const DICAS = ["🥗 Metade do prato com legumes e verduras, um quarto com arroz, batata ou macarrão, um quarto com feijão e proteína.", "🍎 Prefira comida de verdade: “descasque mais e desembale menos”.", "💧 Leve uma garrafinha. Sede também é sinal de que já faltou água.", "🍽️ Coma sem tela quando der: você percebe melhor quando está satisfeito.", "🛒 Planejar a semana e fazer lista de compras ajuda a comer melhor e gastar menos.", "🧂 Cuidado com o excesso de sal, açúcar e ultraprocessados (salgadinho, refrigerante, miojo).", "😴 Dormir bem também ajuda no apetite e no treino."];

  /* ---------- dados ---------- */
  function tr(c) { const D = c.D; D.tr = D.tr || { fichas: [], sem: {}, hora: "18:00", log: {} }; D.tr.sem = D.tr.sem || {}; D.tr.log = D.tr.log || {}; return D.tr }
  function dt(c) { const D = c.D; D.dt = D.dt || { meals: [], agua: 2000, copo: 250, al: {}, ml: {}, diario: {}, compras: [], kcal: false }; ["al", "ml", "diario"].forEach(k => D.dt[k] = D.dt[k] || {}); D.dt.compras = D.dt.compras || []; return D.dt }
  function nt(c) { c.D.nt = c.D.nt || { on: {} }; c.D.nt.on = c.D.nt.on || {}; return c.D.nt }
  const fichaHoje = (T, d = new Date()) => T.fichas.find(f => f.id === T.sem[d.getDay()]) || null;
  const bell = (c, k, lbl) => { const on = !!nt(c).on[k]; return `<button type="button" class="pl-bell${on ? " on" : ""}" data-px-bell="${k}" aria-pressed="${on}" title="${on ? "Notificação ligada" : "Notificação desligada"}" aria-label="${on ? "Desligar" : "Ligar"} notificação${lbl ? ": " + c.esc(lbl) : ""}">${on ? "🔔" : "🔕"}</button>` };

  /* ---------- TREINO ---------- */
  let trEdit = false, extraF = null, timer = null;
  function weekDone(T) { const d = new Date(), s = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()); let n = 0; for (let i = 0; i < 7; i++) { const x = new Date(s.getFullYear(), s.getMonth(), s.getDate() + i); const L = T.log[keyOf(x)]; if (L && L.done) n++ } return n }
  const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function treinoHTML(c) {
    const T = tr(c), esc = c.esc;
    if (!T.fichas.length) return `<div class="pl-card px-intro"><h4>🏋️ Monte sua rotina de treino</h4><p class="muted">Escolha um modelo para começar. Depois você muda exercícios, séries, cargas e os dias da semana do seu jeito.</p>
      <div class="px-tpls">${Object.entries(TR_TPL).map(([k, [n, d]]) => `<button class="px-tpl" data-px-trtpl="${k}"><b>${n}</b><small>${d}</small></button>`).join("")}<button class="px-tpl" data-px-trtpl="vazio"><b>✏️ Do zero</b><small>Monte suas fichas</small></button></div>
      <p class="muted px-safe">⚠️ Comece leve e priorize a técnica. Dor forte (diferente de cansaço) é sinal pra parar. Se você tem alguma condição de saúde, converse com um médico ou educador físico antes.</p></div>`;
    const now = new Date(), k = keyOf(now), F = extraF ? T.fichas.find(f => f.id === extraF) : fichaHoje(T), L = T.log[k] || {}, planned = Object.values(T.sem).filter(Boolean).length;
    const total = Object.values(T.log).filter(x => x.done).length;
    const pr = {}; Object.values(T.log).forEach(l => Object.entries(l.kg || {}).forEach(([id, v]) => { v = parseFloat(String(v).replace(",", ".")); if (v > (pr[id] || 0)) pr[id] = v }));
    const allEx = {}; T.fichas.forEach(f => f.ex.forEach(x => allEx[x.id] = x));
    const days28 = Array.from({ length: 28 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - 27 + i));
    let body;
    if (F) {
      const sets = L.sets || {}, nSets = F.ex.reduce((s, x) => s + (+x.s || 1), 0), nDone = F.ex.reduce((s, x) => s + Math.min(+x.s || 1, sets[x.id] || 0), 0);
      body = `<div class="pl-card px-today"><div class="pl-ch"><h4>${esc(F.e)} Treino de hoje: ${esc(F.n)}</h4>${L.done ? `<span class="px-ok">✅ Feito</span>` : `<span class="muted">${nDone}/${nSets} séries</span>`}</div>
        <div class="pl-bar"><i style="width:${nSets ? nDone / nSets * 100 : 0}%"></i></div>
        <div class="px-exs">${F.ex.map(x => { const dn = sets[x.id] || 0, S = +x.s || 1; return `<div class="px-ex${dn >= S ? " ok" : ""}"><span class="px-exe">${esc(x.e || "💪")}</span><div class="px-exm"><b>${esc(x.n)}</b><small>${S} × ${esc(String(x.r))}${pr[x.id] ? ` · recorde ${pr[x.id]} kg` : ""}</small>
          <div class="px-sets">${Array.from({ length: S }, (_, i) => `<button class="${i < dn ? "on" : ""}" data-px-set="${x.id}|${i}" aria-label="Série ${i + 1}">${i + 1}</button>`).join("")}<input class="pl-in px-kg" inputmode="decimal" placeholder="kg" value="${esc((L.kg || {})[x.id] || "")}" data-px-kg="${x.id}" aria-label="Carga em kg"></div></div></div>` }).join("")}</div>
        <div class="pl-row"><button class="btn ghost sm" data-px="timer|60">⏱️ Descanso 60 s</button><button class="btn ghost sm" data-px="timer|90">⏱️ 90 s</button>${L.done ? `<button class="btn ghost sm" data-px="tr-undo">Desfazer</button>` : `<button class="btn" data-px="tr-done">🏁 Concluir treino</button>`}</div></div>`;
    } else {
      body = `<div class="pl-card px-today rest"><h4>😴 Hoje é dia de descanso</h4><p class="muted">Descanso também faz parte: é quando o músculo se recupera. Quer treinar mesmo assim?</p>
        <div class="pl-row">${T.fichas.map(f => `<button class="btn ghost sm" data-px-extra="${f.id}">${esc(f.e)} ${esc(f.n)}</button>`).join("")}</div></div>`;
    }
    const week = `<div class="pl-card"><div class="pl-ch"><h4>📅 Semana</h4><span class="muted">${weekDone(T)} de ${planned} treinos · ${total} no total</span></div>
      <div class="px-week">${DOW.map((d, i) => { const f = T.fichas.find(x => x.id === T.sem[i]), dd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + i), lg = T.log[keyOf(dd)]; return `<label class="px-day${i === now.getDay() ? " now" : ""}${lg && lg.done ? " ok" : ""}"><small>${d}</small><span>${lg && lg.done ? "✅" : f ? esc(f.e) : "😴"}</span><select data-px-sem="${i}" aria-label="Treino de ${DOWL[i]}"><option value="">Descanso</option>${T.fichas.map(x => `<option value="${x.id}"${x.id === T.sem[i] ? " selected" : ""}>${esc(x.n)}</option>`).join("")}</select></label>` }).join("")}</div>
      <div class="px-hora">${bell(c, "tr", "treino")}<span>Lembrar do treino às</span><input type="time" class="pl-in" value="${T.hora || "18:00"}" data-px-hora></div></div>`;
    const fichas = `<div class="pl-card"><div class="pl-ch"><h4>📋 Minhas fichas</h4><button class="btn ghost sm" data-px="tr-edit">${trEdit ? "Pronto" : "✏️ Editar"}</button></div>
      ${T.fichas.map(f => `<details class="px-fi"${trEdit ? " open" : ""}><summary><b>${esc(f.e)} ${esc(f.n)}</b><small>${f.ex.length} exercícios</small></summary>
        ${trEdit ? `<div class="pl-row"><input class="pl-in pl-em" value="${esc(f.e)}" maxlength="4" data-px-ff="e|${f.id}" aria-label="Emoji"><input class="pl-in" value="${esc(f.n)}" maxlength="40" data-px-ff="n|${f.id}" aria-label="Nome da ficha"><button class="iconbtn" data-px-fdel="${f.id}" aria-label="Apagar ficha">🗑️</button></div>` : ""}
        ${f.ex.map(x => trEdit ? `<div class="px-er"><span>${esc(x.e || "💪")}</span><input class="pl-in" value="${esc(x.n)}" maxlength="60" data-px-ef="n|${f.id}|${x.id}" aria-label="Exercício"><input class="pl-in px-n" type="number" min="1" max="12" value="${+x.s || 1}" data-px-ef="s|${f.id}|${x.id}" aria-label="Séries"><input class="pl-in px-r" value="${esc(String(x.r))}" maxlength="14" data-px-ef="r|${f.id}|${x.id}" aria-label="Repetições"><button class="iconbtn" data-px-edel="${f.id}|${x.id}" aria-label="Tirar">✕</button></div>` : `<div class="px-el"><span>${esc(x.e || "💪")}</span><b>${esc(x.n)}</b><small>${+x.s || 1} × ${esc(String(x.r))}</small></div>`).join("")}
        ${trEdit ? `<select class="pl-in" data-px-addex="${f.id}"><option value="">+ Adicionar exercício…</option>${Object.entries(LIB).map(([g, L]) => `<optgroup label="${g}">${L.map((x, i) => `<option value="${g}|${i}">${x[0]} ${x[1]}</option>`).join("")}</optgroup>`).join("")}<option value="custom">✏️ Outro (escrever)…</option></select>` : ""}</details>`).join("")}
      ${trEdit ? `<div class="pl-row"><button class="btn ghost sm" data-px="tr-newf">+ Nova ficha</button><select class="pl-in" data-px-trtplsel><option value="">Trocar por um modelo…</option>${Object.entries(TR_TPL).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join("")}</select></div>` : ""}</div>`;
    const hist = `<div class="pl-card"><h4>📈 Últimas 4 semanas</h4><div class="px-cal">${days28.map(d => { const l = T.log[keyOf(d)]; return `<span class="${l && l.done ? "ok" : ""}${keyOf(d) === k ? " now" : ""}" title="${d.toLocaleDateString("pt-BR")}">${d.getDate()}</span>` }).join("")}</div>
      ${Object.keys(pr).length ? `<h4 style="margin-top:12px">🏆 Recordes de carga</h4>${Object.entries(pr).filter(([id]) => allEx[id]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, v]) => `<div class="px-pr"><span>${esc(allEx[id].e || "💪")} ${esc(allEx[id].n)}</span><b>${v} kg</b></div>`).join("")}` : `<p class="muted">Anote a carga (kg) nos exercícios para ver seus recordes aqui.</p>`}</div>`;
    return `${body}<div class="pl-cols"><div>${week}${fichas}</div><div class="pl-side">${hist}<p class="muted px-safe">⚠️ Comece leve e priorize a técnica. Dor forte (diferente de cansaço) é sinal pra parar. Com alguma condição de saúde, converse com um médico ou educador físico.</p></div></div>`;
  }
  function startTimer(s) {
    clearInterval(timer); let el = document.getElementById("px-timer"); if (!el) { el = document.createElement("button"); el.id = "px-timer"; el.className = "px-timer"; el.onclick = () => { clearInterval(timer); el.remove() }; document.body.appendChild(el) }
    const end = Date.now() + s * 1000; const tick = () => { const r = Math.max(0, Math.round((end - Date.now()) / 1000)); el.textContent = r ? `⏱️ ${Math.floor(r / 60)}:${pad(r % 60)} · toque para parar` : "✅ Bora pra próxima série!"; if (!r) { clearInterval(timer); try { navigator.vibrate && navigator.vibrate([200, 100, 200]) } catch (e) { } setTimeout(() => el.remove(), 4000) } }; tick(); timer = setInterval(tick, 500);
  }

  /* ---------- DIETA ---------- */
  let dtEdit = false;
  function dietaHTML(c) {
    const X = dt(c), esc = c.esc, k = c.dkey(), disc = `<p class="muted px-safe">🩺 Isto é para organizar suas refeições, não é uma dieta prescrita. Para emagrecer, ganhar massa, ou se tiver alguma condição de saúde, procure um(a) nutricionista. Não pule refeições nem corte grupos de alimentos por conta própria.</p>`;
    if (!X.meals.length) return `<div class="pl-card px-intro"><h4>🥗 Monte sua rotina de alimentação</h4><p class="muted">Escolha um modelo de cardápio. Depois ajuste horários e o que entra em cada refeição.</p>
      <div class="px-tpls">${Object.entries(DT_TPL).map(([kk, [n, M]]) => `<button class="px-tpl" data-px-dttpl="${kk}"><b>${n}</b><small>${M.length} refeições</small></button>`).join("")}<button class="px-tpl" data-px-dttpl="vazio"><b>✏️ Do zero</b><small>Crie suas refeições</small></button></div>${disc}</div>`;
    const M = X.meals.slice().sort((a, b) => a.h.localeCompare(b.h)), ate = X.ml[k] || [], agua = X.al[k] || 0, copos = Math.ceil(X.agua / X.copo), di = X.diario[k] || [];
    const hm = `${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`; let cur = -1; M.forEach((m, i) => { if (m.h <= hm) cur = i });
    const days7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d });
    const kcal = di.reduce((s, x) => s + (+x.kcal || 0), 0);
    const today = `<div class="pl-card"><div class="pl-ch"><h4>🍽️ Refeições de hoje</h4><span class="muted">${ate.filter(id => M.some(m => m.id === id)).length}/${M.length}</span></div>
      <div class="pl-tl">${M.map((m, i) => `<div class="px-meal${ate.includes(m.id) ? " ok" : ""}${i === cur ? " cur" : ""}"><button class="px-mb" data-px-ate="${m.id}"><span class="pl-th">${m.h}</span><span class="pl-te">${esc(m.e)}</span><span class="pl-tt"><b>${esc(m.n)}</b>${m.it ? `<small>${esc(m.it)}</small>` : ""}</span><span class="pl-tc">${ate.includes(m.id) ? "✅" : "○"}</span></button>${bell(c, "ml:" + m.id, m.n)}</div>`).join("")}</div>
      <button class="btn ghost sm" data-px="dt-edit">✏️ Editar cardápio</button></div>`;
    const water = `<div class="pl-card px-water"><div class="pl-ch"><h4>💧 Água</h4>${bell(c, "ag", "água")}</div><p><b>${(agua / 1000).toLocaleString("pt-BR")} L</b> de ${(X.agua / 1000).toLocaleString("pt-BR")} L</p>
      <div class="px-cups">${Array.from({ length: copos }, (_, i) => `<button class="${i < Math.round(agua / X.copo) ? "on" : ""}" data-px-cup="${i}" aria-label="Copo ${i + 1}">🥤</button>`).join("")}</div>
      <div class="pl-row"><button class="btn sm" data-px="agua|1">+ 1 copo (${X.copo} ml)</button><button class="btn ghost sm" data-px="agua|-1">− 1</button><select class="pl-in" data-px-ameta aria-label="Meta de água">${[1500, 2000, 2500, 3000].map(v => `<option value="${v}"${v === X.agua ? " selected" : ""}>Meta ${(v / 1000).toLocaleString("pt-BR")} L</option>`).join("")}</select></div>
      ${agua >= X.agua ? `<p class="pl-win">🎉 Meta de água batida!</p>` : ""}<p class="muted">🔔 ligado = lembrete a cada 2 h, das 9h às 21h.</p></div>`;
    const diario = `<div class="pl-card"><h4>📝 O que eu comi hoje</h4>${di.map((x, i) => `<div class="px-di"><span>${esc(x.m || "")}</span><b>${esc(x.t)}</b>${X.kcal && x.kcal ? `<small>${x.kcal} kcal</small>` : ""}<button class="iconbtn" data-px-didel="${i}" aria-label="Apagar">✕</button></div>`).join("") || `<p class="muted">Anote o que comeu fora do plano, se quiser. Sem culpa: é só pra você se conhecer melhor.</p>`}
      <form class="pl-row" data-px-form="diario"><select class="pl-in" name="m">${M.map(m => `<option>${esc(m.e)} ${esc(m.n)}</option>`).join("")}<option>🍿 Beliscada</option></select><input class="pl-in" name="t" maxlength="80" placeholder="Ex.: 2 pães de queijo" required>${X.kcal ? `<input class="pl-in px-n" name="kcal" type="number" min="0" max="3000" placeholder="kcal">` : ""}<button class="btn sm">Anotar</button></form>
      <label class="pl-chk"><input type="checkbox" data-px-kcal${X.kcal ? " checked" : ""}> Mostrar calorias (opcional)</label>${X.kcal && kcal ? `<p class="muted">Anotado hoje: <b>${kcal} kcal</b>. Número é só referência; não é meta.</p>` : ""}</div>`;
    const semana = `<div class="pl-card"><h4>📊 Últimos 7 dias</h4><div class="px-w7">${days7.map(d => { const kk = keyOf(d), a = (X.ml[kk] || []).filter(id => M.some(m => m.id === id)).length, w = X.al[kk] || 0; return `<div><i style="--h:${M.length ? a / M.length * 100 : 0}%"></i><i class="w" style="--h:${Math.min(100, w / X.agua * 100)}%"></i><small>${DOW[d.getDay()]}</small></div>` }).join("")}</div><p class="muted"><span class="px-lg a"></span> refeições feitas <span class="px-lg w"></span> água</p></div>`;
    const compras = `<div class="pl-card"><h4>🛒 Lista de compras</h4>${X.compras.map(x => `<div class="px-cp${x.ok ? " ok" : ""}"><button class="pl-ck" data-px-cpok="${x.id}">${x.ok ? "✅" : "○"}</button><span>${esc(x.t)}</span><button class="iconbtn" data-px-cpdel="${x.id}" aria-label="Apagar">✕</button></div>`).join("") || `<p class="muted">Nada na lista.</p>`}
      <form class="pl-row" data-px-form="compra"><input class="pl-in" name="t" maxlength="60" placeholder="Ex.: banana, aveia…" required><button class="btn sm">+</button></form>${X.compras.some(x => x.ok) ? `<button class="btn ghost sm" data-px="cp-clear">Limpar comprados</button>` : ""}</div>`;
    const dica = DICAS[new Date().getDate() % DICAS.length];
    const edit = `<div class="pl-card"><div class="pl-ch"><h4>✏️ Editar cardápio</h4><button class="btn sm" data-px="dt-edit">Pronto</button></div>
      <div class="pl-re">${M.map(m => `<div class="px-mr"><input type="time" class="pl-in" value="${m.h}" data-px-mf="h|${m.id}" aria-label="Horário"><input class="pl-in pl-em" value="${esc(m.e)}" maxlength="4" data-px-mf="e|${m.id}" aria-label="Emoji"><input class="pl-in" value="${esc(m.n)}" maxlength="40" data-px-mf="n|${m.id}" aria-label="Refeição"><input class="pl-in px-it" value="${esc(m.it || "")}" maxlength="160" placeholder="O que comer (ex.: arroz, feijão, salada)" data-px-mf="it|${m.id}" aria-label="Alimentos"><button class="iconbtn" data-px-mdel="${m.id}" aria-label="Apagar">✕</button></div>`).join("")}</div>
      <div class="pl-row"><button class="btn ghost sm" data-px="dt-add">+ Refeição</button><select class="pl-in" data-px-dttplsel><option value="">Trocar por um modelo…</option>${Object.entries(DT_TPL).map(([kk, [n]]) => `<option value="${kk}">${n}</option>`).join("")}</select></div></div>`;
    return `${dtEdit ? edit : ""}<div class="pl-cols"><div>${dtEdit ? "" : today}${diario}</div><div class="pl-side">${water}${semana}${compras}<div class="pl-card px-dica"><h4>💡 Dica do dia</h4><p>${dica}</p></div></div></div>${disc}`;
  }

  /* ---------- LEMBRETES ---------- */
  function list(c) {
    const D = c.D, on = nt(c).on, L = [], esc = s => String(s || "");
    const types = { semana: [1, 2, 3, 4, 5], sab: [6], dom: [0] };
    Object.entries(types).forEach(([t, dow]) => (D.rot[t] || []).forEach(r => { if (on["rot:" + r.id] && /^\d\d:\d\d$/.test(r.h)) L.push({ k: "rot:" + r.id, hm: r.h, dow, title: `${r.e} ${esc(r.t)}`, body: "Está na hora, segundo a sua rotina.", url: "#pacote/plano/hoje" }) }));
    const T = D.tr; if (T && on.tr && T.fichas && T.fichas.length) { const dow = Object.keys(T.sem || {}).filter(d => T.sem[d]).map(Number); if (dow.length) L.push({ k: "tr", hm: T.hora || "18:00", dow, title: "🏋️ Hora do treino!", body: "Bora? Seu treino de hoje está no Planejamento.", url: "#pacote/plano/treino" }) }
    const X = D.dt; if (X) { (X.meals || []).forEach(m => { if (on["ml:" + m.id] && /^\d\d:\d\d$/.test(m.h)) L.push({ k: "ml:" + m.id, hm: m.h, title: `${m.e} ${esc(m.n)}`, body: m.it ? esc(m.it).slice(0, 150) : "Hora de comer.", url: "#pacote/plano/dieta" }) }); if (on.ag) for (let h = 9; h <= 21; h += 2) L.push({ k: "ag:" + h, hm: `${pad(h)}:00`, title: "💧 Bebe uma água", body: "Um copo agora. Sua meta está no Planejamento.", url: "#pacote/plano/dieta" }) }
    if (on.tk) D.tasks.filter(t => !t.done && t.due && t.due >= c.dkey()).slice(0, 30).forEach(t => L.push({ k: "tk:" + t.id, hm: "09:00", dia: t.due, title: "📅 Prazo hoje", body: esc(t.t).slice(0, 150), url: "#pacote/plano/tarefas" }));
    return L.slice(0, 120);
  }
  let syncT = null, lastSync = "", srvOk = null;
  function sync(c) {
    if (typeof sb === "undefined" || !sb || !user) return;
    const L = list(c), sig = JSON.stringify(L); if (sig === lastSync) return;
    clearTimeout(syncT); syncT = setTimeout(async () => { try { const { error } = await sb.rpc("plano_lembretes_set", { p: L }); srvOk = !error; if (!error) lastSync = sig } catch (e) { srvOk = false } }, 1500);
  }
  function lembretesHTML(c) {
    const D = c.D, esc = c.esc, on = nt(c).on, ok = typeof pushOn === "function" && pushOn();
    const grp = (t, rows) => `<div class="pl-card"><h4>${t}</h4>${rows || `<p class="muted">Nada aqui ainda.</p>`}</div>`;
    const row = (k, e, t, sub) => `<div class="px-lr">${bell(c, k, t)}<span class="px-lre">${esc(e)}</span><span class="px-lrt"><b>${esc(t)}</b>${sub ? `<small>${sub}</small>` : ""}</span></div>`;
    const rotRows = t => (D.rot[t] || []).slice().sort((a, b) => a.h.localeCompare(b.h)).map(r => row("rot:" + r.id, r.e, r.t, r.h)).join("");
    const T = D.tr, X = D.dt, n = list(c).length;
    return `<div class="pl-card px-nh"><div><h4>🔔 Lembretes</h4><p class="muted">Escolha o que deve te avisar. A notificação chega no horário, mesmo com o site fechado.</p></div>
        ${ok ? `<span class="px-ok">✅ Notificações ligadas neste aparelho</span>` : `<button class="btn" data-px="push-on">Ativar notificações neste aparelho</button>`}
        <p class="muted">${n} lembrete${n === 1 ? "" : "s"} ligado${n === 1 ? "" : "s"}.${srvOk === false ? " ⚠️ O servidor de lembretes ainda não respondeu; eles ficam salvos e começam a chegar quando ele estiver ativo." : ""}</p>
        <div class="pl-row"><button class="btn ghost sm" data-px="nt-all|1">Ligar tudo</button><button class="btn ghost sm" data-px="nt-all|0">Desligar tudo</button></div></div>
      <div class="pl-cols"><div>${grp("🕒 Rotina · seg a sex", rotRows("semana"))}${grp("🕒 Rotina · sábado", rotRows("sab"))}${grp("🕒 Rotina · domingo", rotRows("dom"))}</div>
      <div class="pl-side">${grp("🏋️ Treino", T && T.fichas && T.fichas.length ? row("tr", "🏋️", "Hora do treino", `${T.hora || "18:00"} nos dias com treino`) : "")}
        ${grp("🥗 Alimentação", X && X.meals && X.meals.length ? X.meals.slice().sort((a, b) => a.h.localeCompare(b.h)).map(m => row("ml:" + m.id, m.e, m.n, m.h)).join("") + row("ag", "💧", "Beber água", "a cada 2 h, 9h–21h") : "")}
        ${grp("✅ Tarefas", row("tk", "📅", "Tarefas com prazo", "às 9h do dia do prazo"))}</div></div>`;
  }
  function allKeys(c) { const D = c.D, K = []; ["semana", "sab", "dom"].forEach(t => (D.rot[t] || []).forEach(r => K.push("rot:" + r.id))); if (D.tr && D.tr.fichas && D.tr.fichas.length) K.push("tr"); if (D.dt) { (D.dt.meals || []).forEach(m => K.push("ml:" + m.id)); if ((D.dt.meals || []).length) K.push("ag") } K.push("tk"); return K }

  /* ---------- eventos ---------- */
  function applyTrTpl(c, key) { const T = tr(c); if (key === "vazio") { T.fichas = [{ id: c.uid(), n: "Treino A", e: "💪", ex: [] }]; T.sem = { 1: T.fichas[0].id, 3: T.fichas[0].id, 5: T.fichas[0].id }; trEdit = true; return } const [, , F, S] = TR_TPL[key]; T.fichas = F.map(([n, e, L]) => ({ id: c.uid(), n, e, ex: L.map(x => ({ id: c.uid(), ...x })) })); T.sem = {}; Object.entries(S).forEach(([d, i]) => T.sem[d] = T.fichas[i].id) }
  function applyDtTpl(c, key) { const X = dt(c); X.meals = key === "vazio" ? [{ id: c.uid(), h: "12:00", e: "🍛", n: "Almoço", it: "" }] : DT_TPL[key][1].map(([h, e, n, it]) => ({ id: c.uid(), h, e, n, it })); if (key === "vazio") dtEdit = true }
  function click(c, e) {
    let b; const q = s => (b = e.target.closest(s)); const D = c.D, done = () => { c.save(); c.render(); return true };
    if (q("[data-px-bell]")) { const on = nt(c).on, k = b.dataset.pxBell; on[k] = !on[k]; if (!on[k]) delete on[k]; if (on[k] && typeof pushOn === "function" && !pushOn()) toast("Lembrete ligado. Ative as notificações em 🔔 Lembretes para ele chegar."); return done() }
    if (q("[data-px-trtpl]")) { applyTrTpl(c, b.dataset.pxTrtpl); toast("Rotina de treino criada! 💪"); return done() }
    if (q("[data-px-dttpl]")) { applyDtTpl(c, b.dataset.pxDttpl); toast("Cardápio criado! 🥗"); return done() }
    if (q("[data-px-extra]")) { extraF = b.dataset.pxExtra; c.render(); return true }
    if (q("[data-px-set]")) { const T = tr(c), k = c.dkey(), [id, i] = b.dataset.pxSet.split("|"), L = T.log[k] = T.log[k] || { sets: {}, kg: {} }; L.sets = L.sets || {}; if (extraF) L.f = extraF; L.sets[id] = (L.sets[id] || 0) > +i ? +i : +i + 1; return done() }
    if (q("[data-px-fdel]")) { const i = b.dataset.pxFdel; c.desfaz("Ficha apagada.", () => { const T = tr(c); T.fichas = T.fichas.filter(f => f.id !== i); Object.keys(T.sem).forEach(d => { if (T.sem[d] === i) delete T.sem[d] }) }); return true }
    if (q("[data-px-edel]")) { const [fid, id] = b.dataset.pxEdel.split("|"), f = tr(c).fichas.find(x => x.id === fid); f.ex = f.ex.filter(x => x.id !== id); return done() }
    if (q("[data-px-ate]")) { const X = dt(c), k = c.dkey(), L = X.ml[k] = X.ml[k] || [], id = b.dataset.pxAte; if (L.includes(id)) X.ml[k] = L.filter(x => x !== id); else { L.push(id); if (X.meals.every(m => X.ml[k].includes(m.id))) { c.confetti(); toast("Todas as refeições do dia! 🥗") } } return done() }
    if (q("[data-px-cup]")) { const X = dt(c), k = c.dkey(), i = +b.dataset.pxCup, cur = Math.round((X.al[k] || 0) / X.copo); X.al[k] = (i < cur ? i : i + 1) * X.copo; return done() }
    if (q("[data-px-mdel]")) { const i = b.dataset.pxMdel; c.desfaz("Refeição apagada.", () => { const X = dt(c); X.meals = X.meals.filter(m => m.id !== i) }); return true }
    if (q("[data-px-didel]")) { const X = dt(c), k = c.dkey(); (X.diario[k] || []).splice(+b.dataset.pxDidel, 1); return done() }
    if (q("[data-px-cpok]")) { const x = dt(c).compras.find(i => i.id === b.dataset.pxCpok); x.ok = !x.ok; return done() }
    if (q("[data-px-cpdel]")) { const X = dt(c); X.compras = X.compras.filter(i => i.id !== b.dataset.pxCpdel); return done() }
    if (q("[data-px]")) {
      const [a, v] = b.dataset.px.split("|"), T = tr(c), X = dt(c), k = c.dkey();
      if (a === "timer") { startTimer(+v); return true }
      if (a === "tr-done") { const L = T.log[k] = T.log[k] || { sets: {}, kg: {} }; L.done = Date.now(); L.f = L.f || (extraF || T.sem[new Date().getDay()]); c.confetti(); toast(`Treino concluído! 🏆 ${weekDone(T)} nesta semana.`) }
      else if (a === "tr-undo") { if (T.log[k]) delete T.log[k].done }
      else if (a === "tr-edit") trEdit = !trEdit;
      else if (a === "tr-newf") T.fichas.push({ id: c.uid(), n: `Treino ${String.fromCharCode(65 + T.fichas.length)}`, e: "💪", ex: [] });
      else if (a === "dt-edit") dtEdit = !dtEdit;
      else if (a === "dt-add") X.meals.push({ id: c.uid(), h: "15:00", e: "🍽️", n: "Nova refeição", it: "" });
      else if (a === "agua") { X.al[k] = Math.max(0, (X.al[k] || 0) + (+v) * X.copo); if (+v > 0 && X.al[k] >= X.agua && X.al[k] - X.copo < X.agua) { c.confetti(); toast("💧 Meta de água batida!") } }
      else if (a === "cp-clear") X.compras = X.compras.filter(i => !i.ok);
      else if (a === "push-on") { if (typeof enablePush === "function") enablePush().then(() => { lastSync = ""; sync(c); c.render() }); return true }
      else if (a === "nt-all") { const on = nt(c).on; allKeys(c).forEach(kk => { if (v === "1") on[kk] = true; else delete on[kk] }) }
      else return false;
      return done();
    }
    return false;
  }
  function change(c, t) {
    const T = tr(c), X = dt(c);
    if (t.matches("[data-px-sem]")) { const d = t.dataset.pxSem; if (t.value) T.sem[d] = t.value; else delete T.sem[d] }
    else if (t.matches("[data-px-hora]")) T.hora = t.value || "18:00";
    else if (t.matches("[data-px-kg]")) { const k = c.dkey(), L = T.log[k] = T.log[k] || { sets: {}, kg: {} }; L.kg = L.kg || {}; L.kg[t.dataset.pxKg] = t.value.slice(0, 6); c.save(); return true }
    else if (t.matches("[data-px-ff]")) { const [f, id] = t.dataset.pxFf.split("|"), F = T.fichas.find(x => x.id === id); if (F) F[f] = t.value; c.save(); return true }
    else if (t.matches("[data-px-ef]")) { const [f, fid, id] = t.dataset.pxEf.split("|"), x = (T.fichas.find(y => y.id === fid) || { ex: [] }).ex.find(y => y.id === id); if (x) x[f] = f === "s" ? Math.max(1, Math.min(12, +t.value || 1)) : t.value; c.save(); return true }
    else if (t.matches("[data-px-addex]")) { const f = T.fichas.find(x => x.id === t.dataset.pxAddex), v = t.value; if (!v) return true; if (v === "custom") { t.value = ""; pkAsk("Nome do exercício", "", "Adicionar").then(n => { if (n) { const F = tr(c).fichas.find(x => x.id === f.id); F.ex.push({ id: c.uid(), e: "💪", n: n.slice(0, 60), s: 3, r: "12" }); c.save(); c.render() } }); return true } else { const [g, i] = v.split("|"), x = LIB[g][+i]; f.ex.push({ id: c.uid(), e: x[0], n: x[1], s: x[2], r: x[3], g }) } }
    else if (t.matches("[data-px-trtplsel]")) { if (t.value) { const v = t.value; c.desfaz("Fichas trocadas. O histórico continua.", () => applyTrTpl(c, v)) } return true }
    else if (t.matches("[data-px-dttplsel]")) { if (t.value) { const v = t.value; c.desfaz("Cardápio trocado.", () => applyDtTpl(c, v)) } return true }
    else if (t.matches("[data-px-mf]")) { const [f, id] = t.dataset.pxMf.split("|"), m = X.meals.find(x => x.id === id); if (m) m[f] = t.value; c.save(); return true }
    else if (t.matches("[data-px-ameta]")) X.agua = Math.max(1000, Math.min(4000, +t.value || 2000));
    else if (t.matches("[data-px-kcal]")) X.kcal = t.checked;
    else return false;
    c.save(); c.render(); return true;
  }
  function submit(c, f) {
    const kind = f.dataset.pxForm; if (!kind) return false; const fd = new FormData(f), g = k => String(fd.get(k) || "").trim(), X = dt(c), k = c.dkey();
    if (kind === "diario" && g("t")) (X.diario[k] = X.diario[k] || []).push({ m: g("m"), t: g("t"), kcal: Math.max(0, Math.min(3000, +g("kcal") || 0)) || null });
    else if (kind === "compra" && g("t")) g("t").split(/[,;]/).map(s => s.trim()).filter(Boolean).slice(0, 20).forEach(t => X.compras.push({ id: c.uid(), t: t.slice(0, 60), ok: false }));
    c.save(); c.render(); return true;
  }
  /* com o site aberto e sem push no aparelho: avisa por toast no horário */
  let lastTick = "";
  setInterval(() => { const c = window.PLX && PLX._c; if (!c || !c.D || (typeof pushOn === "function" && pushOn())) return; const d = new Date(), hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`; if (hm === lastTick) return; lastTick = hm; list(c).filter(x => x.hm === hm && (x.dia ? x.dia === c.dkey() : !x.dow || x.dow.includes(d.getDay()))).forEach(x => toast(`${x.title} — ${x.body}`)) }, 20000);
  window.PLX = { treinoHTML, dietaHTML, lembretesHTML, click, change, submit, sync, bell, reset() { trEdit = false; dtEdit = false; extraF = null }, _c: null };
})();
