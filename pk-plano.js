/* Ferramentas — Planejamento: Hoje (rotina do dia, foco e humor), Tarefas, Hábitos, Treino, Dieta, Lembretes, Dinheiro (previsão do mês) e Metas do ano.
   Tudo salvo no aparelho e na conta (tabela game_saves, jogo "plano"). Só a própria pessoa vê. */
(function () {
  let root = null, D = null, saveT = null, tab = "hoje", ym = null, edit = null;
  const pad = n => String(n).padStart(2, "0");
  const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const mkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const brl = v => (+v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const dayType = (d = new Date()) => d.getDay() === 0 ? "dom" : d.getDay() === 6 ? "sab" : "semana";
  const TPL = {
    escola: ["Dia de escola", [["06:30", "⏰", "Acordar"], ["07:00", "🥣", "Café da manhã"], ["07:30", "🏫", "Escola"], ["12:30", "🍛", "Almoço"], ["14:00", "📚", "Lição e estudo"], ["16:00", "🎮", "Jogar / lazer"], ["18:00", "⚽", "Exercício"], ["19:30", "🍝", "Jantar"], ["21:00", "📱", "Tempo livre"], ["22:30", "😴", "Dormir"]]],
    trabalho: ["Dia de trabalho", [["06:30", "⏰", "Acordar"], ["07:00", "🚿", "Banho e café"], ["08:00", "💼", "Trabalho"], ["12:00", "🍛", "Almoço"], ["13:00", "💼", "Trabalho"], ["18:00", "🏋️", "Academia"], ["19:30", "🍝", "Jantar"], ["20:30", "📺", "Série / descanso"], ["23:00", "😴", "Dormir"]]],
    fds: ["Fim de semana", [["09:30", "⏰", "Acordar sem pressa"], ["10:00", "🥞", "Café caprichado"], ["11:00", "🧹", "Arrumar o quarto"], ["13:00", "🍖", "Almoço em família"], ["15:00", "🎮", "Jogar com os amigos"], ["18:00", "🚶", "Dar uma volta"], ["20:00", "🍕", "Pizza e filme"], ["00:00", "😴", "Dormir"]]],
  };
  const MOODS = [["😄", "Ótimo"], ["🙂", "Bem"], ["😐", "Normal"], ["😕", "Meh"], ["😢", "Triste"], ["😡", "Irritado"], ["😴", "Cansado"], ["🤩", "Animado"]];
  const CAT_OUT = [["🍔", "Comida"], ["🚌", "Transporte"], ["🎮", "Jogos e lazer"], ["🏠", "Casa e contas"], ["👕", "Roupas"], ["📚", "Estudo"], ["💊", "Saúde"], ["🎁", "Presentes"], ["📱", "Assinaturas"], ["📦", "Outros"]];
  const CAT_IN = [["💼", "Salário"], ["💸", "Mesada"], ["🛠️", "Bico / freela"], ["🎁", "Presente"], ["📈", "Rendimentos"], ["📦", "Outros"]];
  const GCAT = [["📚", "Estudo"], ["💪", "Saúde"], ["✈️", "Viagem"], ["💰", "Dinheiro"], ["🎮", "Lazer"], ["❤️", "Pessoal"], ["💼", "Carreira"]];
  const HAB_SUG = [["💧", "Beber 2 L de água"], ["📖", "Ler 10 páginas"], ["🏃", "Exercício"], ["🧘", "5 min de respiração"], ["📵", "Sem celular antes de dormir"], ["🦷", "Fio dental"], ["🗣️", "Praticar inglês"]];
  const PRIO = { 2: ["🔥", "Urgente"], 1: ["⭐", "Importante"], 0: ["•", "Normal"] };

  const blank = () => ({ rot: { semana: TPL.escola[1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })), sab: TPL.fds[1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })), dom: TPL.fds[1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })) }, done: {}, mood: {}, foco: {}, tasks: [], habits: [], money: {}, rec: [], cofres: [], goals: [], ts: 0 });
  async function load() {
    if (D && D._u === (user && user.id)) return;
    let d = null; try { d = JSON.parse(localStorage.getItem("plano:" + user.id) || "null") } catch (e) { }
    try { const { data } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "plano").maybeSingle(); if (data && data.data && (!d || (data.data.ts || 0) > (d.ts || 0))) d = data.data } catch (e) { }
    D = Object.assign(blank(), d || {}); D._u = user.id;
  }
  function save() {
    D.ts = Date.now(); const { _u, ...out } = D;
    try { localStorage.setItem("plano:" + user.id, JSON.stringify(out)) } catch (e) { }
    clearTimeout(saveT); saveT = setTimeout(() => sb.from("game_saves").upsert({ user_id: user.id, game: "plano", data: out, updated_at: new Date().toISOString() }).then(() => { }, () => { }), 1200);
    if (window.PLX) PLX.sync(C);
  }
  const C = { get D() { return D }, save: () => save(), render: () => render(), uid: () => uid(), dkey: d => dkey(d), esc: v => esc(v), confetti: () => confetti(), ring: (a, b, x) => ring(a, b, x) };
  function confetti() { const s = document.createElement("div"); s.className = "pl-conf"; s.innerHTML = Array.from({ length: 36 }, () => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .5}s;background:hsl(${Math.random() * 360} 90% 60%)"></i>`).join(""); document.body.appendChild(s); setTimeout(() => s.remove(), 2600) }
  const ring = (p, lab, sub) => `<div class="pl-ring" style="--p:${Math.round(p * 100)}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" class="bg"/><circle cx="18" cy="18" r="15.9" class="fg" pathLength="100"/></svg><b>${lab}</b><small>${sub}</small></div>`;

  /* ---------- HOJE ---------- */
  function hojeHTML() {
    const now = new Date(), k = dkey(), type = dayType(), R = (D.rot[type] || []).slice().sort((a, b) => a.h.localeCompare(b.h)), done = D.done[k] || [];
    const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    let cur = -1; R.forEach((r, i) => { if (r.h <= hm) cur = i });
    const pend = D.tasks.filter(t => !t.done), foco = (D.foco[k] || []).map(id => D.tasks.find(t => t.id === id)).filter(Boolean);
    const habDone = D.habits.filter(h => h.days && h.days[k]).length;
    const start = new Date(now.getFullYear(), 0, 1), dayN = Math.floor((now - start) / 864e5) + 1, yLen = (new Date(now.getFullYear() + 1, 0, 1) - start) / 864e5;
    const greet = now.getHours() < 12 ? "Bom dia" : now.getHours() < 18 ? "Boa tarde" : "Boa noite";
    const name = typeof nick === "function" ? nick() : "";
    return `<div class="pl-hero"><div><small>${cap(now.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" }))}</small><h3>${greet}${name ? ", " + esc(name) : ""}! ${now.getHours() < 12 ? "☀️" : now.getHours() < 18 ? "🌤️" : "🌙"}</h3>
        <p class="muted">Dia ${dayN} de ${yLen} · ${Math.round(dayN / yLen * 100)}% do ano já foi. Bora fazer valer!</p></div>
        <div class="pl-rings">${ring(R.length ? done.filter(id => R.some(r => r.id === id)).length / R.length : 0, `${done.filter(id => R.some(r => r.id === id)).length}/${R.length}`, "rotina")}${ring(D.habits.length ? habDone / D.habits.length : 0, `${habDone}/${D.habits.length}`, "hábitos")}${ring(D.goals.length ? D.goals.filter(g => g.done).length / D.goals.length : 0, `${D.goals.filter(g => g.done).length}/${D.goals.length}`, "metas")}</div></div>
      <div class="pl-cols"><div class="pl-card"><div class="pl-ch"><h4>🕒 Rotina de ${type === "semana" ? "dia de semana" : type === "sab" ? "sábado" : "domingo"}</h4><button class="btn ghost sm" data-pl="rot-edit">✏️ Editar</button></div>
        <div class="pl-tl">${R.map((r, i) => `<button class="pl-tli${done.includes(r.id) ? " ok" : ""}${i === cur ? " now" : ""}" data-pl-rd="${r.id}"><span class="pl-th">${r.h}</span><span class="pl-te">${r.e}</span><span class="pl-tt">${esc(r.t)}${i === cur ? ` <em>agora</em>` : ""}</span><span class="pl-tc">${D.nt && D.nt.on && D.nt.on["rot:" + r.id] ? `<small class="pl-nb" title="Notificação ligada">🔔</small>` : ""}${done.includes(r.id) ? "✅" : "○"}</span></button>`).join("") || `<p class="muted">Sem rotina. Toque em Editar.</p>`}</div></div>
        <div class="pl-side"><div class="pl-card"><h4>🎯 Foco de hoje <small>(até 3 tarefas)</small></h4>
          ${foco.length ? foco.map(t => taskRow(t, 1)).join("") : `<p class="muted">Escolha até 3 tarefas pra hoje.</p>`}
          ${pend.length && foco.length < 3 ? `<select class="pl-in" data-pl-foco><option value="">+ Adicionar ao foco…</option>${pend.filter(t => !foco.includes(t)).map(t => `<option value="${t.id}">${PRIO[t.p || 0][0]} ${esc(t.t)}</option>`).join("")}</select>` : !pend.length ? `<p class="muted">Sem tarefas pendentes. 🎉 Crie em Tarefas.</p>` : ""}</div>
          <div class="pl-card"><h4>💭 Como você está hoje?</h4><div class="pl-moods">${MOODS.map(([e, n]) => `<button class="${D.mood[k] === e ? "on" : ""}" data-pl-mood="${e}" title="${n}">${e}</button>`).join("")}</div>
            <div class="pl-mcal">${Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5), kk = dkey(d); return `<span title="${d.toLocaleDateString("pt-BR")}">${D.mood[kk] || "·"}<small>${d.getDate()}</small></span>` }).join("")}</div></div>
          <div class="pl-card"><h4>🔁 Hábitos de hoje</h4>${D.habits.length ? D.habits.map(h => `<button class="pl-hb${h.days && h.days[k] ? " ok" : ""}" data-pl-hab="${h.id}">${h.e} ${esc(h.n)} <b>${h.days && h.days[k] ? "✅" : "○"}</b></button>`).join("") : `<p class="muted">Nenhum hábito ainda. Crie na aba Hábitos.</p>`}</div></div></div>`;
  }
  function rotEditHTML() {
    const type = edit.type, R = (D.rot[type] || []).slice().sort((a, b) => a.h.localeCompare(b.h));
    return `<div class="pl-card"><div class="pl-ch"><h4>✏️ Editar rotina</h4><button class="btn sm" data-pl="rot-ok">Pronto</button></div>
      <div class="chips">${[["semana", "Seg a sex"], ["sab", "Sábado"], ["dom", "Domingo"]].map(([k, n]) => `<button class="chip" aria-pressed="${type === k}" data-pl-rtype="${k}">${n}</button>`).join("")}</div>
      <p class="muted">Usar modelo: ${Object.entries(TPL).map(([k, [n]]) => `<button class="btn ghost sm" data-pl-tpl="${k}">${n}</button>`).join(" ")}</p>
      <div class="pl-re">${R.map(r => `<div class="pl-rr"><input type="time" value="${r.h}" data-pl-rf="h" data-id="${r.id}" class="pl-in"><input value="${esc(r.e)}" maxlength="4" data-pl-rf="e" data-id="${r.id}" class="pl-in pl-em" aria-label="Emoji"><input value="${esc(r.t)}" maxlength="60" data-pl-rf="t" data-id="${r.id}" class="pl-in" aria-label="Atividade">${window.PLX ? PLX.bell(C, "rot:" + r.id, r.t) : ""}<button class="iconbtn" data-pl-rdel="${r.id}" aria-label="Apagar">✕</button></div>`).join("")}</div>
      <p class="muted">🔔 = me avisar nesse horário (ative as notificações na aba Lembretes).</p>
      <button class="btn ghost sm" data-pl="rot-add">+ Adicionar horário</button></div>`;
  }

  /* ---------- TAREFAS ---------- */
  function taskRow(t, foco) {
    const late = t.due && !t.done && t.due < dkey();
    return `<div class="pl-tk${t.done ? " ok" : ""}${late ? " late" : ""}"><button class="pl-ck" data-pl-tk="${t.id}" aria-label="Concluir">${t.done ? "✅" : "○"}</button><span class="pl-tkt"><b>${PRIO[t.p || 0][0] === "•" ? "" : PRIO[t.p || 0][0] + " "}${esc(t.t)}</b>${t.cat || t.due ? `<small>${t.cat ? esc(t.cat) : ""}${t.cat && t.due ? " · " : ""}${t.due ? (late ? "⚠️ atrasada · " : "📅 ") + new Date(t.due + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : ""}</small>` : ""}</span>${foco ? `<button class="iconbtn" data-pl-unfoco="${t.id}" aria-label="Tirar do foco">✕</button>` : `<button class="iconbtn" data-pl-tdel="${t.id}" aria-label="Apagar">🗑️</button>`}</div>`;
  }
  function tarefasHTML() {
    const pend = D.tasks.filter(t => !t.done).sort((a, b) => (b.p || 0) - (a.p || 0) || (a.due || "9").localeCompare(b.due || "9")), feitas = D.tasks.filter(t => t.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    return `<form class="pl-card pl-add" data-pl-form="task"><h4>➕ Nova tarefa</h4><input class="pl-in" name="t" maxlength="120" placeholder="O que precisa fazer?" required>
        <div class="pl-row"><select class="pl-in" name="p">${[0, 1, 2].map(p => `<option value="${p}">${PRIO[p][0]} ${PRIO[p][1]}</option>`).join("")}</select><input class="pl-in" type="date" name="due" aria-label="Prazo"><input class="pl-in" name="cat" maxlength="30" placeholder="Categoria (ex.: escola)" list="pl-cats"><datalist id="pl-cats">${[...new Set(D.tasks.map(t => t.cat).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join("")}</datalist><button class="btn">Adicionar</button></div></form>
      <div class="pl-card"><h4>📋 Pendentes <small>${pend.length}</small></h4>${pend.map(t => taskRow(t)).join("") || `<p class="muted">Nada pendente. Que paz! 😎</p>`}</div>
      ${feitas.length ? `<details class="pl-card"><summary><h4 style="display:inline">✅ Feitas <small>${feitas.length}</small></h4></summary>${feitas.slice(0, 50).map(t => taskRow(t)).join("")}<button class="btn ghost sm" data-pl="clear-done">Limpar feitas</button></details>` : ""}`;
  }

  /* ---------- HÁBITOS ---------- */
  function streak(h) { let n = 0; const d = new Date(); if (!(h.days || {})[dkey(d)]) d.setDate(d.getDate() - 1); while ((h.days || {})[dkey(d)]) { n++; d.setDate(d.getDate() - 1) } return n }
  function habitosHTML() {
    const days = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5));
    return `<form class="pl-card pl-add" data-pl-form="hab"><h4>➕ Novo hábito</h4><div class="pl-row"><input class="pl-in pl-em" name="e" maxlength="4" value="✨" aria-label="Emoji"><input class="pl-in" name="n" maxlength="50" placeholder="Ex.: ler 10 páginas" required><button class="btn">Criar</button></div>
        <p class="muted pl-sug">Ideias: ${HAB_SUG.filter(([, n]) => !D.habits.some(h => h.n === n)).map(([e, n]) => `<button type="button" class="chip" data-pl-hsug="${e}|${esc(n)}">${e} ${esc(n)}</button>`).join("")}</p></form>
      <div class="pl-card"><h4>🔁 Últimos 7 dias</h4>${D.habits.length ? `<div class="pl-hg"><span></span>${days.map(d => `<small>${["D", "S", "T", "Q", "Q", "S", "S"][d.getDay()]}<br>${d.getDate()}</small>`).join("")}<span></span>
        ${D.habits.map(h => `<b class="pl-hn">${h.e} ${esc(h.n)}<small>🔥 ${streak(h)} dia${streak(h) === 1 ? "" : "s"} seguidos</small></b>${days.map(d => { const k = dkey(d); return `<button class="pl-hd${(h.days || {})[k] ? " ok" : ""}" data-pl-hday="${h.id}|${k}" aria-label="${h.n} em ${d.toLocaleDateString("pt-BR")}">${(h.days || {})[k] ? "✓" : ""}</button>` }).join("")}<button class="iconbtn" data-pl-hdel="${h.id}" aria-label="Apagar hábito">🗑️</button>`).join("")}</div>` : `<p class="muted">Crie um hábito e marque todo dia. A corrente de dias seguidos 🔥 é o que motiva!</p>`}</div>`;
  }

  /* ---------- DINHEIRO ---------- */
  function monthItems(k) {
    const M = D.money[k] || { items: [], ok: {} };
    const rec = D.rec.map(r => ({ ...r, rec: 1, ok: !!(M.ok || {})[r.id] }));
    return rec.concat(M.items || []);
  }
  function dinheiroHTML() {
    const k = ym || mkey(), [Y, Mo] = k.split("-").map(Number), L = monthItems(k);
    const inn = L.filter(x => x.type === "in"), out = L.filter(x => x.type === "out");
    const sum = A => A.reduce((s, x) => s + (+x.v || 0), 0), si = sum(inn), so = sum(out), sald = si - so;
    const real = sum(inn.filter(x => x.ok)) - sum(out.filter(x => x.ok));
    const byCat = {}; out.forEach(x => byCat[x.cat || "📦 Outros"] = (byCat[x.cat || "📦 Outros"] || 0) + (+x.v || 0));
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]), mx = cats.length ? cats[0][1] : 1;
    const label = cap(new Date(Y, Mo - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }));
    const item = x => `<div class="pl-mi ${x.type}${x.ok ? " ok" : ""}"><button class="pl-ck" data-pl-mok="${x.id}|${x.rec ? 1 : 0}" title="${x.type === "in" ? "Recebido" : "Pago"}">${x.ok ? "✅" : "○"}</button><span><b>${esc(x.t)}</b><small>${esc(x.cat || "")}${x.rec ? " · 🔁 todo mês" : ""}</small></span><strong>${x.type === "in" ? "+" : "−"} ${brl(x.v)}</strong><button class="iconbtn" data-pl-mdel="${x.id}|${x.rec ? 1 : 0}" aria-label="Apagar">🗑️</button></div>`;
    return `<div class="pl-mh"><button class="iconbtn" data-pl-ym="-1" aria-label="Mês anterior">◀</button><h4>${label}</h4><button class="iconbtn" data-pl-ym="1" aria-label="Próximo mês">▶</button></div>
      <div class="pl-sum"><div class="in"><small>Vou receber</small><b>${brl(si)}</b></div><div class="out"><small>Vou gastar</small><b>${brl(so)}</b></div><div class="${sald >= 0 ? "pos" : "neg"}"><small>Vai sobrar</small><b>${brl(sald)}</b></div></div>
      ${si || so ? `<div class="pl-bar"><i class="out" style="width:${si ? Math.min(100, so / si * 100) : 100}%"></i></div><p class="muted pl-hint">${si ? `Você planeja gastar ${Math.round(so / si * 100)}% do que vai receber.` : "Sem receitas previstas neste mês."} ${sald < 0 ? "⚠️ Vai faltar dinheiro: corta alguma coisa ou busca uma renda extra." : si && so / si <= .7 ? "👏 Mandou bem, dá pra guardar uma parte!" : ""} · Já confirmado (✅): <b>${brl(real)}</b></p>` : ""}
      <form class="pl-card pl-add" data-pl-form="money"><h4>➕ Adicionar</h4><div class="pl-row"><select class="pl-in" name="type" data-pl-mtype><option value="out">💸 Gasto</option><option value="in">💰 Entrada</option></select><input class="pl-in" name="t" maxlength="60" placeholder="Descrição (ex.: lanche)" required><input class="pl-in" name="v" inputmode="decimal" placeholder="R$ 0,00" required></div>
        <div class="pl-row"><select class="pl-in" name="cat" data-pl-mcat>${CAT_OUT.map(([e, n]) => `<option>${e} ${n}</option>`).join("")}</select><label class="pl-chk"><input type="checkbox" name="rec"> 🔁 Repete todo mês</label><button class="btn">Adicionar</button></div></form>
      <div class="pl-cols"><div class="pl-card"><h4>💰 Entradas</h4>${inn.map(item).join("") || `<p class="muted">Nenhuma entrada prevista.</p>`}<h4 style="margin-top:12px">💸 Gastos</h4>${out.map(item).join("") || `<p class="muted">Nenhum gasto previsto.</p>`}</div>
        <div class="pl-side"><div class="pl-card"><h4>📊 Para onde vai o dinheiro</h4>${cats.map(([c, v]) => `<div class="pl-cb"><span>${esc(c)}</span><i style="--w:${v / mx * 100}%"></i><b>${brl(v)}</b></div>`).join("") || `<p class="muted">Adicione gastos para ver o gráfico.</p>`}</div>
          <div class="pl-card"><h4>🐷 Cofrinhos <small>(guardar pra algo)</small></h4>${D.cofres.map(c => `<div class="pl-cf"><div><b>${esc(c.e)} ${esc(c.n)}</b><small>${brl(c.s)} de ${brl(c.v)}</small></div><div class="pl-bar"><i style="width:${Math.min(100, c.s / c.v * 100)}%"></i></div><div class="pl-row"><button class="btn ghost sm" data-pl-cf="${c.id}|1">+ Guardar</button><button class="btn ghost sm" data-pl-cf="${c.id}|-1">− Tirar</button><button class="iconbtn" data-pl-cfdel="${c.id}" aria-label="Apagar">🗑️</button></div>${c.s >= c.v ? `<p class="pl-win">🎉 Meta batida!</p>` : ""}</div>`).join("")}
            <form class="pl-row" data-pl-form="cofre"><input class="pl-in pl-em" name="e" value="🎮" maxlength="4" aria-label="Emoji"><input class="pl-in" name="n" maxlength="40" placeholder="Ex.: PS5" required><input class="pl-in" name="v" inputmode="decimal" placeholder="Meta R$" required><button class="btn sm">Criar</button></form></div></div></div>`;
  }

  /* ---------- METAS DO ANO ---------- */
  function metasHTML() {
    const Y = new Date().getFullYear(), G = D.goals.filter(g => (g.y || Y) === Y), ok = G.filter(g => g.done).length;
    const start = new Date(Y, 0, 1), yp = (Date.now() - start) / (new Date(Y + 1, 0, 1) - start);
    return `<div class="pl-card pl-yr"><div><h4>🎯 Metas de ${Y}</h4><p class="muted">${ok} de ${G.length} concluídas · o ano está ${Math.round(yp * 100)}% completo</p></div>${ring(G.length ? ok / G.length : 0, `${G.length ? Math.round(ok / G.length * 100) : 0}%`, "feito")}</div>
      <form class="pl-card pl-add" data-pl-form="goal"><h4>➕ Nova meta</h4><div class="pl-row"><select class="pl-in" name="cat">${GCAT.map(([e, n]) => `<option>${e} ${n}</option>`).join("")}</select><input class="pl-in" name="t" maxlength="100" placeholder="Ex.: aprender a nadar" required><button class="btn">Adicionar</button></div></form>
      <div class="pl-goals">${G.map(g => { const st = g.steps || [], sd = st.filter(s => s.done).length; return `<div class="pl-goal${g.done ? " ok" : ""}"><div class="pl-gh"><button class="pl-ck big" data-pl-gok="${g.id}" aria-label="Concluir meta">${g.done ? "✅" : "○"}</button><div><small>${esc(g.cat || "")}</small><b>${esc(g.t)}</b>${g.done && g.doneAt ? `<small>Concluída em ${new Date(g.doneAt).toLocaleDateString("pt-BR")} 🎉</small>` : ""}</div><button class="iconbtn" data-pl-gdel="${g.id}" aria-label="Apagar">🗑️</button></div>
        ${st.length ? `<div class="pl-bar"><i style="width:${sd / st.length * 100}%"></i></div>` : ""}
        <div class="pl-steps">${st.map((s, i) => `<button class="${s.done ? "ok" : ""}" data-pl-step="${g.id}|${i}">${s.done ? "☑️" : "⬜"} ${esc(s.t)}</button>`).join("")}</div>
        <form class="pl-row" data-pl-form="step" data-g="${g.id}"><input class="pl-in" name="t" maxlength="80" placeholder="+ passo (ex.: fazer matrícula)"><button class="btn ghost sm">+</button></form></div>` }).join("") || `<p class="muted pl-emptyg">Escreva o que você quer conquistar em ${Y}. Divida cada meta em passos pequenos e vá marcando ✅.</p>`}</div>`;
  }

  /* ---------- tela ---------- */
  async function render() {
    if (!root) return;
    if (!D || !window.PLX) { root.innerHTML = typeof hippoLoad === "function" ? hippoLoad("Abrindo seu planejamento…") : "…"; await load(); if (!window.PLX) { try { await loadJs("pk-plano-fit.js") } catch (e) { } } if (window.PLX) { PLX._c = C; PLX.sync(C) } if (!root) return }
    const tabs = [["hoje", "☀️ Hoje"], ["tarefas", "✅ Tarefas"], ["habitos", "🔁 Hábitos"], ["treino", "🏋️ Treino"], ["dieta", "🥗 Dieta"], ["dinheiro", "💰 Dinheiro"], ["metas", "🎯 Metas do ano"], ["lembretes", "🔔 Lembretes"]];
    const X = window.PLX;
    const pendN = D.tasks.filter(t => !t.done).length;
    const body = edit ? rotEditHTML() : tab === "tarefas" ? tarefasHTML() : tab === "habitos" ? habitosHTML() : tab === "dinheiro" ? dinheiroHTML() : tab === "metas" ? metasHTML() : X && tab === "treino" ? X.treinoHTML(C) : X && tab === "dieta" ? X.dietaHTML(C) : X && tab === "lembretes" ? X.lembretesHTML(C) : hojeHTML();
    root.innerHTML = `<div class="pl"><nav class="pl-tabs" role="tablist">${tabs.map(([k, n]) => `<button role="tab" class="${tab === k ? "on" : ""}" aria-selected="${tab === k}" data-pl-tab="${k}">${n}${k === "tarefas" && pendN ? ` <i>${pendN}</i>` : ""}</button>`).join("")}</nav>${body}<p class="muted pl-priv">🔒 Só você vê o seu planejamento. Fica salvo na sua conta.</p></div>`;
  }
  const num = s => +String(s || "").replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".") || 0;
  document.addEventListener("submit", e => {
    const px = e.target.closest && e.target.closest("[data-px-form]"); if (px && root && root.contains(px) && window.PLX) { e.preventDefault(); return PLX.submit(C, px) }
    const f = e.target.closest && e.target.closest("[data-pl-form]"); if (!f || !root || !root.contains(f)) return; e.preventDefault();
    const fd = new FormData(f), g = k => String(fd.get(k) || "").trim(), kind = f.dataset.plForm;
    if (kind === "task") { if (!g("t")) return; D.tasks.push({ id: uid(), t: g("t"), p: +g("p") || 0, due: g("due") || null, cat: g("cat") || null, done: false }); toast("Tarefa adicionada!") }
    else if (kind === "hab") { if (!g("n")) return; D.habits.push({ id: uid(), e: g("e") || "✨", n: g("n"), days: {} }) }
    else if (kind === "money") { const v = num(g("v")); if (!g("t") || !v) return toast("Coloque descrição e valor."); const it = { id: uid(), type: g("type"), t: g("t"), v, cat: g("cat"), ok: false }; if (fd.get("rec")) D.rec.push(it); else { const k = ym || mkey(); D.money[k] = D.money[k] || { items: [], ok: {} }; D.money[k].items.push(it) } }
    else if (kind === "cofre") { const v = num(g("v")); if (!g("n") || !v) return; D.cofres.push({ id: uid(), e: g("e") || "🐷", n: g("n"), v, s: 0 }) }
    else if (kind === "goal") { if (!g("t")) return; D.goals.push({ id: uid(), y: new Date().getFullYear(), cat: g("cat"), t: g("t"), done: false, steps: [] }) }
    else if (kind === "step") { const G = D.goals.find(x => x.id === f.dataset.g); if (!G || !g("t")) return; (G.steps = G.steps || []).push({ t: g("t"), done: false }) }
    save(); render();
  });
  document.addEventListener("change", e => {
    if (!root || !root.contains(e.target)) return; const t = e.target;
    if (window.PLX && PLX.change(C, t)) return;
    if (t.matches("[data-pl-foco]") && t.value) { const k = dkey(); D.foco[k] = (D.foco[k] || []).concat(t.value).slice(0, 3); save(); render() }
    else if (t.matches("[data-pl-rf]")) { const r = D.rot[edit.type].find(x => x.id === t.dataset.id); if (r) { r[t.dataset.plRf] = t.value; save() } }
    else if (t.matches("[data-pl-mtype]")) { const c = root.querySelector("[data-pl-mcat]"); if (c) c.innerHTML = (t.value === "in" ? CAT_IN : CAT_OUT).map(([e, n]) => `<option>${e} ${n}</option>`).join("") }
  });
  document.addEventListener("click", e => {
    if (!root || !root.contains(e.target)) return; let b; const q = s => (b = e.target.closest(s));
    if (q("[data-pl-tab]")) { tab = b.dataset.plTab; edit = null; if (window.PLX) PLX.reset(); return render() }
    if (window.PLX && PLX.click(C, e)) return;
    if (q("[data-pl]")) {
      const a = b.dataset.pl;
      if (a === "rot-edit") edit = { type: dayType() }; else if (a === "rot-ok") edit = null;
      else if (a === "rot-add") D.rot[edit.type].push({ id: uid(), h: "12:00", e: "📌", t: "Nova atividade" });
      else if (a === "clear-done") D.tasks = D.tasks.filter(t => !t.done);
      save(); return render();
    }
    if (q("[data-pl-rtype]")) { edit.type = b.dataset.plRtype; return render() }
    if (q("[data-pl-tpl]")) { D.rot[edit.type] = TPL[b.dataset.plTpl][1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })); save(); return render() }
    if (q("[data-pl-rdel]")) { D.rot[edit.type] = D.rot[edit.type].filter(r => r.id !== b.dataset.plRdel); save(); return render() }
    if (q("[data-pl-rd]")) { const k = dkey(), L = D.done[k] = D.done[k] || [], id = b.dataset.plRd; if (L.includes(id)) D.done[k] = L.filter(x => x !== id); else { L.push(id); const R = D.rot[dayType()] || []; if (R.length && R.every(r => D.done[k].includes(r.id))) { confetti(); toast("Rotina do dia completa! 🏆") } } save(); return render() }
    if (q("[data-pl-mood]")) { const k = dkey(); D.mood[k] = D.mood[k] === b.dataset.plMood ? undefined : b.dataset.plMood; save(); return render() }
    if (q("[data-pl-hab]")) { const h = D.habits.find(x => x.id === b.dataset.plHab), k = dkey(); h.days = h.days || {}; if (h.days[k]) delete h.days[k]; else { h.days[k] = 1; if ([7, 30, 100].includes(streak(h))) { confetti(); toast(`🔥 ${streak(h)} dias seguidos de “${h.n}”!`) } } save(); return render() }
    if (q("[data-pl-hday]")) { const [id, k] = b.dataset.plHday.split("|"), h = D.habits.find(x => x.id === id); h.days = h.days || {}; if (h.days[k]) delete h.days[k]; else h.days[k] = 1; save(); return render() }
    if (q("[data-pl-hsug]")) { const [em, n] = b.dataset.plHsug.split("|"); D.habits.push({ id: uid(), e: em, n, days: {} }); save(); return render() }
    if (q("[data-pl-hdel]")) { if (!confirm("Apagar este hábito e o histórico dele?")) return; D.habits = D.habits.filter(h => h.id !== b.dataset.plHdel); save(); return render() }
    if (q("[data-pl-tk]")) { const t = D.tasks.find(x => x.id === b.dataset.plTk); t.done = !t.done; t.doneAt = t.done ? Date.now() : null; if (t.done) { confetti(); toast("Tarefa concluída! ✅") } save(); return render() }
    if (q("[data-pl-tdel]")) { D.tasks = D.tasks.filter(t => t.id !== b.dataset.plTdel); save(); return render() }
    if (q("[data-pl-unfoco]")) { const k = dkey(); D.foco[k] = (D.foco[k] || []).filter(x => x !== b.dataset.plUnfoco); save(); return render() }
    if (q("[data-pl-ym]")) { const [Y, M] = (ym || mkey()).split("-").map(Number); ym = mkey(new Date(Y, M - 1 + +b.dataset.plYm, 1)); return render() }
    if (q("[data-pl-mok]")) { const [id, rec] = b.dataset.plMok.split("|"), k = ym || mkey(); D.money[k] = D.money[k] || { items: [], ok: {} }; D.money[k].ok = D.money[k].ok || {}; if (rec === "1") D.money[k].ok[id] = !D.money[k].ok[id]; else { const it = D.money[k].items.find(x => x.id === id); if (it) it.ok = !it.ok } save(); return render() }
    if (q("[data-pl-mdel]")) { const [id, rec] = b.dataset.plMdel.split("|"), k = ym || mkey(); if (rec === "1") { if (!confirm("Esse item repete todo mês. Apagar de todos os meses?")) return; D.rec = D.rec.filter(x => x.id !== id) } else if (D.money[k]) D.money[k].items = D.money[k].items.filter(x => x.id !== id); save(); return render() }
    if (q("[data-pl-cf]")) { const [id, s] = b.dataset.plCf.split("|"), c = D.cofres.find(x => x.id === id), v = num(prompt(s === "1" ? "Quanto você vai guardar? (R$)" : "Quanto vai tirar? (R$)")); if (!v) return; const was = c.s >= c.v; c.s = Math.max(0, c.s + (s === "1" ? v : -v)); if (!was && c.s >= c.v) { confetti(); toast(`🎉 Cofrinho “${c.n}” completo!`) } save(); return render() }
    if (q("[data-pl-cfdel]")) { if (!confirm("Apagar este cofrinho?")) return; D.cofres = D.cofres.filter(c => c.id !== b.dataset.plCfdel); save(); return render() }
    if (q("[data-pl-gok]")) { const g = D.goals.find(x => x.id === b.dataset.plGok); g.done = !g.done; g.doneAt = g.done ? Date.now() : null; if (g.done) { confetti(); toast("META CONCLUÍDA! 🏆🎉") } save(); return render() }
    if (q("[data-pl-gdel]")) { if (!confirm("Apagar esta meta?")) return; D.goals = D.goals.filter(g => g.id !== b.dataset.plGdel); save(); return render() }
    if (q("[data-pl-step]")) { const [id, i] = b.dataset.plStep.split("|"), g = D.goals.find(x => x.id === id), s = g.steps[+i]; s.done = !s.done; if (g.steps.every(x => x.done) && !g.done) toast("Todos os passos feitos! Marque a meta como concluída ✅"); save(); return render() }
  });
  PK.plano = { mount(el, sub) { root = el; if (["hoje", "tarefas", "habitos", "treino", "dieta", "dinheiro", "metas", "lembretes"].includes(sub)) tab = sub; edit = null; render() }, stop() { root = null; edit = null } };
})();
