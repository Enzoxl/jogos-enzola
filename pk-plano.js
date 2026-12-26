/* Ferramentas — Planejamento: Hoje (rotina do dia, foco e humor), Tarefas, Hábitos, Treino, Dieta, Lembretes, Dinheiro (previsão do mês) e Metas do ano.
   Tudo salvo no aparelho e na conta (tabela game_saves, jogo "plano"). Só a própria pessoa vê. */
(function () {
  let root = null, D = null, saveT = null, tab = "hoje", ym = null, edit = null, gy = 0, cal = null, dSel = "";
  /* horários da madrugada (até 3h59) fecham o dia, em vez de abrir */
  const ord = h => (h < "04:00" ? "2" : "1") + h, porHora = (a, b) => ord(a.h).localeCompare(ord(b.h)), anoM = g => g.y || new Date().getFullYear();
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

  const blank = () => ({ rot: { semana: TPL.escola[1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })), sab: TPL.fds[1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })), dom: TPL.fds[1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })) }, done: {}, mood: {}, foco: {}, tasks: [], habits: [], money: {}, rec: [], cofres: [], goals: [], lim: {}, ts: 0 });
  async function daNuvem() { const { data, error } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "plano").maybeSingle(); if (error) throw error; return data && data.data || null }
  async function load() {
    if (D && D._u === (user && user.id)) return;
    let d = null, ok = false, ct = 0; try { d = JSON.parse(localStorage.getItem("plano:" + user.id) || "null") } catch (e) { }
    try { const n = await daNuvem(); ok = true; ct = n ? n.ts || 0 : 0; if (n && (!d || ct > (d.ts || 0))) d = n } catch (e) { }
    D = Object.assign(blank(), d || {}); D._u = user.id; D._ok = ok; D._ct = ct; D._novo = !d;
  }
  /* junta dois planejamentos quando outro aparelho (ou uma abertura sem internet) mudou a nuvem: nada é perdido */
  function junta(a, b) {   // a = mais novo
    const o = { ...b, ...a }, id = k => { const m = new Map((b[k] || []).map(x => [x.id, x])); (a[k] || []).forEach(x => m.set(x.id, x)); o[k] = [...m.values()] }; ["tasks", "habits", "rec", "cofres", "goals"].forEach(id);
    o.habits = o.habits.map(h => { const v = (b.habits || []).find(x => x.id === h.id); return v ? { ...h, days: { ...(v.days || {}), ...(h.days || {}) } } : h });
    ["done", "mood", "foco", "lim"].forEach(k => o[k] = { ...(b[k] || {}), ...(a[k] || {}) }); o.money = { ...(b.money || {}) }; Object.entries(a.money || {}).forEach(([k, m]) => { const v = o.money[k]; if (!v) { o.money[k] = m; return } const t = new Map((v.items || []).map(x => [x.id, x])); (m.items || []).forEach(x => t.set(x.id, x)); o.money[k] = { items: [...t.values()], ok: { ...(v.ok || {}), ...(m.ok || {}) } } });
    if (a._novo) { o.rot = b.rot || a.rot; ["tr", "dt", "nt"].forEach(k => o[k] = b[k] || a[k]) } else { ["tr", "dt"].forEach(k => { if (a[k] && b[k]) { o[k] = { ...b[k], ...a[k] }; ["log", "al", "ml", "diario"].forEach(q => { if (a[k][q] || b[k][q]) o[k][q] = { ...(b[k][q] || {}), ...(a[k][q] || {}) } }) } }) } return o;
  }
  const soDados = () => { const o = { ...D }; Object.keys(o).forEach(k => { if (k[0] === "_") delete o[k] }); return o };
  const local = () => { try { localStorage.setItem("plano:" + user.id, JSON.stringify(soDados())) } catch (e) { } };
  async function sobe() {
    const u = user && user.id; if (!u || !D || D._u !== u) return;
    try {
      const n = await daNuvem(); if (!user || user.id !== u) return; if (n && (n.ts || 0) > (D._ct || 0)) { const x = { _u: u, _ok: true }; D = Object.assign(blank(), junta(D, n), x); D.ts = Date.now(); local(); if (root && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) render() }
      const out = soDados(), r = await sb.from("game_saves").upsert({ user_id: u, game: "plano", data: out, updated_at: new Date().toISOString() }); if (r && r.error) throw r.error; D._ct = out.ts; D._ok = true; D._novo = false; D._t = 0;
    } catch (e) { if (D) { D._t = Math.min(8, (D._t || 0) + 1); clearTimeout(saveT); saveT = setTimeout(sobe, 15000 * D._t) } }
  }
  function save() {
    D.ts = Date.now(); local(); clearTimeout(saveT); saveT = setTimeout(sobe, 1200);
    if (window.PLX) PLX.sync(C);
  }
  addEventListener("online", () => { if (D && D._t) sobe() });
  /* faz a mudança e deixa desfazer por alguns segundos */
  function comDesfazer(msg, fn) { const a = JSON.stringify(soDados()); fn(); save(); render(); PKU.undo(msg, () => { const k = { _u: D._u, _ok: D._ok, _ct: D._ct, _novo: D._novo }; D = Object.assign(JSON.parse(a), k); save(); render() }) }
  const C = { get D() { return D }, save: () => save(), render: () => render(), uid: () => uid(), dkey: d => dkey(d), esc: v => esc(v), confetti: () => confetti(), ring: (a, b, x) => ring(a, b, x), desfaz: (m, f) => comDesfazer(m, f) };
  function confetti() { const s = document.createElement("div"); s.className = "pl-conf"; s.innerHTML = Array.from({ length: 36 }, () => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .5}s;background:hsl(${Math.random() * 360} 90% 60%)"></i>`).join(""); document.body.appendChild(s); setTimeout(() => s.remove(), 2600) }
  const ring = (p, lab, sub) => `<div class="pl-ring" style="--p:${Math.round(p * 100)}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" class="bg"/><circle cx="18" cy="18" r="15.9" class="fg" pathLength="100"/></svg><b>${lab}</b><small>${sub}</small></div>`;

  /* ---------- HOJE ---------- */
  function hojeHTML() {
    const now = new Date(), k = dkey(), type = dayType(), R = (D.rot[type] || []).slice().sort(porHora), done = D.done[k] || [];
    const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    let cur = -1; R.forEach((r, i) => { if (ord(r.h) <= ord(hm)) cur = i }); const GA = D.goals.filter(g => anoM(g) === now.getFullYear());
    const pend = D.tasks.filter(t => !t.done), foco = (D.foco[k] || []).map(id => D.tasks.find(t => t.id === id)).filter(Boolean);
    const habDone = D.habits.filter(h => h.days && h.days[k]).length;
    const start = new Date(now.getFullYear(), 0, 1), dayN = Math.floor((now - start) / 864e5) + 1, yLen = (new Date(now.getFullYear() + 1, 0, 1) - start) / 864e5;
    const greet = now.getHours() < 12 ? "Bom dia" : now.getHours() < 18 ? "Boa tarde" : "Boa noite";
    const name = typeof nick === "function" ? nick() : "";
    return `<div class="pl-hero"><div><small>${cap(now.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" }))}</small><h3>${greet}${name ? ", " + esc(name) : ""}! ${now.getHours() < 12 ? "☀️" : now.getHours() < 18 ? "🌤️" : "🌙"}</h3>
        </div>
        <div class="pl-rings">${ring(R.length ? done.filter(id => R.some(r => r.id === id)).length / R.length : 0, `${done.filter(id => R.some(r => r.id === id)).length}/${R.length}`, "rotina")}${ring(D.habits.length ? habDone / D.habits.length : 0, `${habDone}/${D.habits.length}`, "hábitos")}${ring(GA.length ? GA.filter(g => g.done).length / GA.length : 0, `${GA.filter(g => g.done).length}/${GA.length}`, "metas")}</div></div>
      <div class="pl-cols"><div class="pl-card"><div class="pl-ch"><h4>🕒 Rotina de ${type === "semana" ? "dia de semana" : type === "sab" ? "sábado" : "domingo"}</h4><button class="btn ghost sm" data-pl="rot-edit">✏️ Editar</button></div>
        <div class="pl-tl">${R.map((r, i) => `<button class="pl-tli${done.includes(r.id) ? " ok" : ""}${i === cur ? " now" : ""}" data-pl-rd="${r.id}"><span class="pl-th">${r.h}</span><span class="pl-te">${r.e}</span><span class="pl-tt">${esc(r.t)}${i === cur ? ` <em>agora</em>` : ""}</span><span class="pl-tc">${D.nt && D.nt.on && D.nt.on["rot:" + r.id] ? `<small class="pl-nb" title="Notificação ligada">🔔</small>` : ""}${done.includes(r.id) ? "✅" : "○"}</span></button>`).join("") || `<p class="muted">Sem rotina. Toque em Editar.</p>`}</div></div>
        <div class="pl-side"><div class="pl-card"><h4>🎯 Foco de hoje <small>(até 3 tarefas)</small></h4>
          ${foco.length ? foco.map(t => taskRow(t, 1)).join("") : `<p class="muted">Escolha até 3 tarefas pra hoje.</p>`}
          ${pend.length && foco.length < 3 ? `<select class="pl-in" data-pl-foco><option value="">+ Adicionar ao foco…</option>${pend.filter(t => !foco.includes(t)).map(t => `<option value="${t.id}">${PRIO[t.p || 0][0]} ${esc(t.t)}</option>`).join("")}</select>` : !pend.length ? `<p class="muted">Sem tarefas pendentes. Crie em Organizar.</p>` : ""}</div>
          <div class="pl-card"><h4>💭 Como você está hoje?</h4><div class="pl-moods">${MOODS.map(([e, n]) => `<button class="${D.mood[k] === e ? "on" : ""}" data-pl-mood="${e}" title="${n}">${e}</button>`).join("")}</div>
            <div class="pl-mcal">${Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5), kk = dkey(d); return `<span title="${d.toLocaleDateString("pt-BR")}">${D.mood[kk] || "·"}<small>${d.getDate()}</small></span>` }).join("")}</div></div>
          <div class="pl-card"><h4>🔁 Hábitos de hoje</h4>${D.habits.length ? D.habits.map(h => `<button class="pl-hb${h.days && h.days[k] ? " ok" : ""}" data-pl-hab="${h.id}">${h.e} ${esc(h.n)} <b>${h.days && h.days[k] ? "✅" : "○"}</b></button>`).join("") : `<p class="muted">Nenhum hábito ainda. Crie em Organizar.</p>`}</div>${semanaHTML()}</div></div>`;
  }
  /* resumo dos últimos 7 dias */
  function semanaHTML() {
    const K = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - i * 864e5)), kk = K.map(d => dkey(d)), lim = new Date(); lim.setDate(lim.getDate() - 6); lim.setHours(0, 0, 0, 0);
    const tf = D.tasks.filter(t => t.done && t.doneAt >= +lim).length, hb = D.habits.length ? Math.round(D.habits.reduce((a, h) => a + kk.filter(k => (h.days || {})[k]).length, 0) / (D.habits.length * 7) * 100) : null, tr = D.tr && D.tr.log ? kk.filter(k => D.tr.log[k] && D.tr.log[k].done).length : 0, ag = D.dt && D.dt.al ? kk.filter(k => (D.dt.al[k] || 0) >= D.dt.agua).length : 0;
    const rt = K.map(d => { const R = D.rot[dayType(d)] || [], f = D.done[dkey(d)] || []; return R.length ? R.filter(r => f.includes(r.id)).length / R.length : 0 }), rp = Math.round(rt.reduce((a, b) => a + b, 0) / 7 * 100), hm = {}; kk.forEach(k => { if (D.mood[k]) hm[D.mood[k]] = (hm[D.mood[k]] || 0) + 1 }); const mo = Object.entries(hm).sort((a, b) => b[1] - a[1])[0];
    const L = [[tf, tf === 1 ? "tarefa feita" : "tarefas feitas"], hb != null && [hb + "%", "dos hábitos"], rp && [rp + "%", "da rotina"], tr && [tr, tr === 1 ? "treino" : "treinos"], ag && [ag, ag === 1 ? "dia com água em dia" : "dias com água em dia"], mo && [mo[0], (MOODS.find(m => m[0] === mo[0]) || [, ""])[1].toLowerCase() + ", quase sempre"]].filter(Boolean);
    return `<div class="pl-card"><h4>Sua semana</h4><div class="pl-sem">${L.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join("")}</div></div>`;
  }
  function rotEditHTML() {
    const type = edit.type, R = (D.rot[type] || []).slice().sort(porHora);
    return `<div class="pl-card"><div class="pl-ch"><h4>✏️ Editar rotina</h4><button class="btn sm" data-pl="rot-ok">Pronto</button></div>
      <div class="chips">${[["semana", "Seg a sex"], ["sab", "Sábado"], ["dom", "Domingo"]].map(([k, n]) => `<button class="chip" aria-pressed="${type === k}" data-pl-rtype="${k}">${n}</button>`).join("")}</div>
      <p class="muted">Usar modelo: ${Object.entries(TPL).map(([k, [n]]) => `<button class="btn ghost sm" data-pl-tpl="${k}">${n}</button>`).join(" ")}</p>
      <div class="pl-re">${R.map(r => `<div class="pl-rr"><input type="time" value="${r.h}" data-pl-rf="h" data-id="${r.id}" class="pl-in"><input value="${esc(r.e)}" maxlength="4" data-pl-rf="e" data-id="${r.id}" class="pl-in pl-em" aria-label="Emoji"><input value="${esc(r.t)}" maxlength="60" data-pl-rf="t" data-id="${r.id}" class="pl-in" aria-label="Atividade">${window.PLX ? PLX.bell(C, "rot:" + r.id, r.t) : ""}<button class="iconbtn" data-pl-rdel="${r.id}" aria-label="Apagar">✕</button></div>`).join("")}</div>
      <p class="muted">🔔 = me avisar nesse horário (ative em Organizar › Lembretes).</p>
      <button class="btn ghost sm" data-pl="rot-add">+ Adicionar horário</button></div>`;
  }

  /* ---------- TAREFAS ---------- */
  const RP = { d: "Todo dia", u: "Dias úteis", s: "Toda semana", m: "Todo mês" };
  function proxima(t) { const d = new Date((t.due || dkey()) + "T12:00"), hj = dkey(); do { if (t.rp === "d") d.setDate(d.getDate() + 1); else if (t.rp === "u") do d.setDate(d.getDate() + 1); while (!d.getDay() || d.getDay() === 6); else if (t.rp === "s") d.setDate(d.getDate() + 7); else { const q = t.dm || d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(q, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())) } } while (dkey(d) <= hj && t.rp !== "d"); return dkey(d) <= hj ? dkey(new Date(Date.now() + 864e5)) : dkey(d) }
  function conclui(t) {
    t.done = !t.done; t.doneAt = t.done ? Date.now() : null;
    if (t.done && t.rp) { if (t.rp === "m" && !t.dm) t.dm = +(t.due || dkey()).slice(8); const n = { id: uid(), t: t.t, p: t.p, cat: t.cat, rp: t.rp, dm: t.dm, due: proxima(t), done: false }; t.nx = n.id; D.tasks.push(n) } else if (!t.done && t.nx) { D.tasks = D.tasks.filter(x => x.id !== t.nx || x.done); delete t.nx }
  }
  const campos = (t = {}) => `<div class="pl-row"><select class="pl-in" name="p" aria-label="Prioridade">${[0, 1, 2].map(p => `<option value="${p}"${(t.p || 0) === p ? " selected" : ""}>${PRIO[p][1]}</option>`).join("")}</select><input class="pl-in" type="date" name="due" aria-label="Prazo" value="${t.due || ""}"><select class="pl-in" name="rp" aria-label="Repetir"><option value="">Não repete</option>${Object.entries(RP).map(([k, n]) => `<option value="${k}"${t.rp === k ? " selected" : ""}>${n}</option>`).join("")}</select><input class="pl-in" name="cat" maxlength="30" placeholder="Categoria" list="pl-cats" value="${esc(t.cat || "")}" aria-label="Categoria"></div>`;
  function taskRow(t, foco) {
    const late = t.due && !t.done && t.due < dkey();
    return `<div class="pl-tk${t.done ? " ok" : ""}${late ? " late" : ""}"><button class="pl-ck" data-pl-tk="${t.id}" aria-label="Concluir">${t.done ? "✅" : "○"}</button><span class="pl-tkt"><b>${PRIO[t.p || 0][0] === "•" ? "" : PRIO[t.p || 0][0] + " "}${esc(t.t)}</b>${t.cat || t.due || t.rp ? `<small>${t.cat ? esc(t.cat) : ""}${t.cat && t.due ? " · " : ""}${t.due ? (late ? "⚠️ atrasada · " : "📅 ") + new Date(t.due + "T12:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : ""}${t.rp ? ` · 🔁 ${RP[t.rp].toLowerCase()}` : ""}</small>` : ""}</span>${foco ? `<button class="iconbtn" data-pl-unfoco="${t.id}" aria-label="Tirar do foco">✕</button>` : `<button class="iconbtn" data-pl-ed="task|${t.id}" aria-label="Editar tarefa">✏️</button><button class="iconbtn" data-pl-tdel="${t.id}" aria-label="Apagar">🗑️</button>`}</div>`;
  }
  function tarefasHTML() {
    const pend = D.tasks.filter(t => !t.done).sort((a, b) => (b.p || 0) - (a.p || 0) || (a.due || "9").localeCompare(b.due || "9")), feitas = D.tasks.filter(t => t.done).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
    return `<form class="pl-card pl-add" data-pl-form="task"><h4>➕ Nova tarefa</h4><input class="pl-in" name="t" maxlength="120" placeholder="O que precisa fazer?" required>
        ${campos()}<datalist id="pl-cats">${[...new Set(D.tasks.map(t => t.cat).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join("")}</datalist><button class="btn">Adicionar</button></form>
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
        ${D.habits.map(h => `<b class="pl-hn" data-pl-ed="hab|${h.id}" role="button" tabindex="0" title="Editar">${h.e} ${esc(h.n)}<small>🔥 ${streak(h)} dia${streak(h) === 1 ? "" : "s"} seguidos</small></b>${days.map(d => { const k = dkey(d); return `<button class="pl-hd${(h.days || {})[k] ? " ok" : ""}" data-pl-hday="${h.id}|${k}" aria-label="${h.n} em ${d.toLocaleDateString("pt-BR")}">${(h.days || {})[k] ? "✓" : ""}</button>` }).join("")}<button class="iconbtn" data-pl-hdel="${h.id}" aria-label="Apagar hábito">🗑️</button>`).join("")}</div>` : `<p class="muted">Crie um hábito e marque todo dia. A corrente de dias seguidos 🔥 é o que motiva!</p>`}</div>`;
  }

  /* ---------- DINHEIRO ---------- */
  function monthItems(k) {
    const M = D.money[k] || { items: [], ok: {} };
    const rec = D.rec.filter(r => (!r.from || k >= r.from) && (!r.to || k < r.to)).map(r => ({ ...r, rec: 1, ok: !!(M.ok || {})[r.id] }));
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
    const item = x => `<div class="pl-mi ${x.type}${x.ok ? " ok" : ""}"><button class="pl-ck" data-pl-mok="${x.id}|${x.rec ? 1 : 0}" title="${x.type === "in" ? "Recebido" : "Pago"}">${x.ok ? "✅" : "○"}</button><span><b>${esc(x.t)}</b><small>${esc(x.cat || "")}${x.rec ? " · 🔁 todo mês" : ""}</small></span><strong>${x.type === "in" ? "+" : "−"} ${brl(x.v)}</strong><button class="iconbtn" data-pl-ed="money|${x.id}|${x.rec ? 1 : 0}" aria-label="Editar">✏️</button><button class="iconbtn" data-pl-mdel="${x.id}|${x.rec ? 1 : 0}" aria-label="Apagar">🗑️</button></div>`;
    return `<div class="pl-mh"><button class="iconbtn" data-pl-ym="-1" aria-label="Mês anterior">◀</button><h4>${label}</h4><button class="iconbtn" data-pl-ym="1" aria-label="Próximo mês">▶</button></div>
      <div class="pl-sum"><div class="in"><small>Vou receber</small><b>${brl(si)}</b></div><div class="out"><small>Vou gastar</small><b>${brl(so)}</b></div><div class="${sald >= 0 ? "pos" : "neg"}"><small>Vai sobrar</small><b>${brl(sald)}</b></div></div>
      ${si || so ? `<div class="pl-bar"><i class="out" style="width:${si ? Math.min(100, so / si * 100) : 100}%"></i></div><p class="muted pl-hint">${si ? `Você planeja gastar ${Math.round(so / si * 100)}% do que vai receber.` : "Sem receitas previstas neste mês."} ${sald < 0 ? "⚠️ Vai faltar dinheiro: corta alguma coisa ou busca uma renda extra." : si && so / si <= .7 ? "👏 Mandou bem, dá pra guardar uma parte!" : ""} · Já confirmado (✅): <b>${brl(real)}</b></p>` : ""}
      <form class="pl-card pl-add" data-pl-form="money"><h4>➕ Adicionar</h4><div class="pl-row"><select class="pl-in" name="type" data-pl-mtype><option value="out">💸 Gasto</option><option value="in">💰 Entrada</option></select><input class="pl-in" name="t" maxlength="60" placeholder="Descrição (ex.: lanche)" required><input class="pl-in" name="v" inputmode="decimal" placeholder="R$ 0,00" required></div>
        <div class="pl-row"><select class="pl-in" name="cat" data-pl-mcat>${CAT_OUT.map(([e, n]) => `<option>${e} ${n}</option>`).join("")}</select><label class="pl-chk"><input type="checkbox" name="rec"> 🔁 Repete todo mês</label><button class="btn">Adicionar</button></div></form>
      <div class="pl-cols"><div class="pl-card"><h4>💰 Entradas</h4>${inn.map(item).join("") || `<p class="muted">Nenhuma entrada prevista.</p>`}<h4 style="margin-top:12px">💸 Gastos</h4>${out.map(item).join("") || `<p class="muted">Nenhum gasto previsto.</p>`}</div>
        <div class="pl-side"><div class="pl-card"><div class="pl-ch"><h4>📊 Para onde vai o dinheiro</h4><button class="btn ghost sm" data-pl="lim">Limites</button></div>${[...cats, ...Object.keys(D.lim || {}).filter(c => D.lim[c] && !byCat[c]).map(c => [c, 0])].map(([c, v]) => { const l = +(D.lim || {})[c] || 0, w = l ? v / l * 100 : v / mx * 100; return `<div class="pl-cb${l && v > l ? " passou" : ""}"><span>${esc(c)}</span><i style="--w:${Math.min(100, w)}%"></i><b>${brl(v)}${l ? `<small>de ${brl(l)}</small>` : ""}</b></div>${l && v > l ? `<p class="pl-passou">Passou ${brl(v - l)} do limite</p>` : ""}` }).join("") || `<p class="muted">Adicione gastos para ver o gráfico.</p>`}</div>
          <div class="pl-card"><h4>🐷 Cofrinhos <small>(guardar pra algo)</small></h4>${D.cofres.map(c => `<div class="pl-cf"><div><b>${esc(c.e)} ${esc(c.n)}</b><small>${brl(c.s)} de ${brl(c.v)}</small></div><div class="pl-bar"><i style="width:${Math.min(100, c.s / c.v * 100)}%"></i></div><div class="pl-row"><button class="btn ghost sm" data-pl-cf="${c.id}|1">+ Guardar</button><button class="btn ghost sm" data-pl-cf="${c.id}|-1">− Tirar</button><button class="iconbtn" data-pl-ed="cofre|${c.id}" aria-label="Editar cofrinho">✏️</button><button class="iconbtn" data-pl-cfdel="${c.id}" aria-label="Apagar">🗑️</button></div>${c.s >= c.v ? `<p class="pl-win">🎉 Meta batida!</p>` : ""}</div>`).join("")}
            <form class="pl-row" data-pl-form="cofre"><input class="pl-in pl-em" name="e" value="🎮" maxlength="4" aria-label="Emoji"><input class="pl-in" name="n" maxlength="40" placeholder="Ex.: PS5" required><input class="pl-in" name="v" inputmode="decimal" placeholder="Meta R$" required><button class="btn sm">Criar</button></form></div></div></div>`;
  }

  /* ---------- METAS DO ANO ---------- */
  function metasHTML() {
    const YA = new Date().getFullYear(), Y = gy || YA, G = D.goals.filter(g => anoM(g) === Y), AN = [...new Set([...D.goals.map(anoM), YA, ...(new Date().getMonth() >= 10 ? [YA + 1] : []), Y])].sort(), falt = G.filter(g => !g.done), ok = G.filter(g => g.done).length;
    const start = new Date(Y, 0, 1), yp = Math.max(0, Math.min(1, (Date.now() - start) / (new Date(Y + 1, 0, 1) - start)));
    return `${AN.length > 1 ? `<div class="pk-seg">${AN.map(a => `<button class="${a === Y ? "on" : ""}" data-pl-ano="${a}">${a}</button>`).join("")}</div>` : ""}<div class="pl-card pl-yr"><div><h4>🎯 Metas de ${Y}</h4><p class="muted">${ok} de ${G.length} concluídas${yp ? ` · ${Math.round(yp * 100)}% do ano já passou` : ""}</p>${falt.length && Y <= YA && (Y < YA || new Date().getMonth() >= 10) ? `<button class="btn ghost sm" data-pl-leva="${Y}">Levar ${falt.length === 1 ? "a que falta" : `as ${falt.length} que faltam`} para ${Y + 1}</button>` : ""}</div>${ring(G.length ? ok / G.length : 0, `${G.length ? Math.round(ok / G.length * 100) : 0}%`, "feito")}</div>
      <form class="pl-card pl-add" data-pl-form="goal"><h4>➕ Nova meta</h4><div class="pl-row"><select class="pl-in" name="cat">${GCAT.map(([e, n]) => `<option>${e} ${n}</option>`).join("")}</select><input class="pl-in" name="t" maxlength="100" placeholder="Ex.: aprender a nadar" required><button class="btn">Adicionar</button></div></form>
      <div class="pl-goals">${G.map(g => { const st = g.steps || [], sd = st.filter(s => s.done).length; return `<div class="pl-goal${g.done ? " ok" : ""}"><div class="pl-gh"><button class="pl-ck big" data-pl-gok="${g.id}" aria-label="Concluir meta">${g.done ? "✅" : "○"}</button><div><small>${esc(g.cat || "")}</small><b>${esc(g.t)}</b>${g.done && g.doneAt ? `<small>Concluída em ${new Date(g.doneAt).toLocaleDateString("pt-BR")} 🎉</small>` : ""}</div><button class="iconbtn" data-pl-ed="goal|${g.id}" aria-label="Editar meta">✏️</button><button class="iconbtn" data-pl-gdel="${g.id}" aria-label="Apagar">🗑️</button></div>
        ${st.length ? `<div class="pl-bar"><i style="width:${sd / st.length * 100}%"></i></div>` : ""}
        <div class="pl-steps">${st.map((s, i) => `<button class="${s.done ? "ok" : ""}" data-pl-step="${g.id}|${i}">${s.done ? "☑️" : "⬜"} ${esc(s.t)}</button>`).join("")}</div>
        <form class="pl-row" data-pl-form="step" data-g="${g.id}"><input class="pl-in" name="t" maxlength="80" placeholder="+ passo (ex.: fazer matrícula)"><button class="btn ghost sm">+</button></form></div>` }).join("") || `<p class="muted pl-emptyg">Escreva o que você quer conquistar em ${Y}. Divida cada meta em passos pequenos e vá marcando ✅.</p>`}</div>`;
  }

  /* ---------- calendário do mês ---------- */
  function calHTML() {
    const k = cal || mkey(), [Y, M] = k.split("-").map(Number), n = new Date(Y, M, 0).getDate(), ini = new Date(Y, M - 1, 1).getDay(), hj = dkey(), S = dSel && dSel.startsWith(k) ? dSel : k === mkey() ? hj : `${k}-01`;
    const T = {}; D.tasks.forEach(t => { if (t.due) (T[t.due] = T[t.due] || []).push(t) }); const HD = d => D.habits.filter(h => (h.days || {})[d]).length, TR = d => D.tr && D.tr.log && D.tr.log[d] && D.tr.log[d].done;
    const L = T[S] || [], sd = new Date(S + "T12:00");
    return `<div class="pl-mh"><button class="iconbtn" data-pl-cm="-1" aria-label="Mês anterior">◀</button><h4>${cap(new Date(Y, M - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }))}</h4><button class="iconbtn" data-pl-cm="1" aria-label="Próximo mês">▶</button></div>
      <div class="pl-cal" role="grid">${["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map(d => `<small>${d}</small>`).join("")}${"<span></span>".repeat(ini)}${Array.from({ length: n }, (_, i) => { const d = `${k}-${pad(i + 1)}`, t = T[d] || [], p = t.filter(x => !x.done).length; return `<button class="${d === hj ? "hj " : ""}${d === S ? "on" : ""}" data-pl-cd="${d}" aria-label="${i + 1}${p ? `, ${p} tarefas` : ""}" aria-pressed="${d === S}">${i + 1}<i>${p ? `<b class="t${d < hj ? " at" : ""}"></b>` : t.length ? '<b class="f"></b>' : ""}${HD(d) ? '<b class="h"></b>' : ""}${TR(d) ? '<b class="r"></b>' : ""}</i></button>` }).join("")}</div>
      <p class="muted pl-leg"><b class="t"></b> tarefa <b class="h"></b> hábito <b class="r"></b> treino</p>
      <div class="pl-card"><h4>${cap(sd.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }))} ${D.mood[S] || ""}</h4>${L.map(t => taskRow(t)).join("") || `<p class="muted">Nenhuma tarefa neste dia.</p>`}${HD(S) ? `<p class="muted">${HD(S)} ${HD(S) === 1 ? "hábito feito" : "hábitos feitos"}: ${D.habits.filter(h => (h.days || {})[S]).map(h => esc(h.n)).join(", ")}</p>` : ""}
        <form class="pl-row" data-pl-form="caltask"><input type="hidden" name="due" value="${S}"><input class="pl-in" name="t" maxlength="120" placeholder="Nova tarefa para este dia" required><button class="btn sm">Adicionar</button></form></div>`;
  }
  /* ---------- editar em uma janela ---------- */
  function edita(kind, id, rec) {
    const k = ym || mkey(), X = { task: () => D.tasks, hab: () => D.habits, cofre: () => D.cofres, goal: () => D.goals, money: () => rec === "1" ? D.rec : (D.money[k] || { items: [] }).items }[kind](), x = X.find(i => i.id === id); if (!x) return;
    const inp = (n, l, v, o = "") => `<label class="fld"><span>${l}</span><input class="pl-in" name="${n}" value="${esc(v)}" ${o} required></label>`, em = v => `<label class="fld"><span>Emoji</span><input class="pl-in pl-em" name="e" maxlength="8" value="${esc(v || "")}"></label>`, din = v => String((+v || 0).toFixed(2)).replace(".", ",");
    const C2 = x.type === "in" ? CAT_IN : CAT_OUT, B = { task: () => inp("t", "Tarefa", x.t, 'maxlength="120"') + campos(x), hab: () => em(x.e) + inp("n", "Hábito", x.n, 'maxlength="50"'), cofre: () => em(x.e) + inp("n", "Nome", x.n, 'maxlength="40"') + inp("v", "Meta (R$)", din(x.v), 'inputmode="decimal"'), goal: () => inp("t", "Meta", x.t, 'maxlength="100"') + `<label class="fld"><span>Categoria</span><select class="pl-in" name="cat">${GCAT.map(([e, n]) => `<option${x.cat === `${e} ${n}` ? " selected" : ""}>${e} ${n}</option>`).join("")}</select></label>`, money: () => inp("t", "Descrição", x.t, 'maxlength="60"') + inp("v", "Valor (R$)", din(x.v), 'inputmode="decimal"') + `<label class="fld"><span>Categoria</span><select class="pl-in" name="cat">${C2.map(([e, n]) => `<option${x.cat === `${e} ${n}` ? " selected" : ""}>${e} ${n}</option>`).join("")}</select></label>${rec === "1" ? `<p class="muted">Muda deste mês em diante. Os meses anteriores ficam como estavam.</p>` : ""}` }[kind]();
    modalShell(`<h2>Editar</h2><form id="pl-edf" class="pl-edf">${B}<div class="cg-menu-a"><button class="btn">Salvar</button></div></form>`);
    $("#pl-edf").onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target), g = n => String(f.get(n) || "").trim(); if (f.has("v") && !num(g("v"))) return toast("Confira o valor.");
      if (kind === "money" && rec === "1" && (!x.from || x.from < k)) { const n = { ...x, id: uid(), t: g("t"), v: num(g("v")), cat: g("cat"), from: k }; delete n.ok; if (x.to) n.to = x.to; x.to = k; D.rec.push(n); const m = D.money[k]; if (m && m.ok && m.ok[id]) { m.ok[n.id] = true; delete m.ok[id] } }
      else { for (const n of ["t", "n", "e", "cat"]) if (f.has(n) && (g(n) || n === "cat")) x[n] = g(n); if (f.has("v")) x.v = num(g("v")); if (kind === "task") { x.p = +g("p") || 0; x.due = g("due") || null; x.rp = g("rp") || ""; x.dm = 0; if (x.rp && !x.due) x.due = dkey() } }
      save(); closeModal(); render();
    };
  }
  function limites() { const L = D.lim = D.lim || {}; modalShell(`<h2>Limite por categoria</h2><p class="muted">Quanto você quer gastar por mês, no máximo. Deixe vazio para não ter limite.</p><form id="pl-limf" class="pl-limf">${CAT_OUT.map(([e, n]) => { const c = `${e} ${n}`; return `<label><span>${c}</span><input class="pl-in" data-c="${esc(c)}" inputmode="decimal" value="${L[c] ? String(L[c]).replace(".", ",") : ""}" placeholder="R$"></label>` }).join("")}<div class="cg-menu-a"><button class="btn">Salvar</button></div></form>`); $("#pl-limf").onsubmit = e => { e.preventDefault(); e.target.querySelectorAll("[data-c]").forEach(i => { const v = num(i.value); if (v > 0) L[i.dataset.c] = v; else delete L[i.dataset.c] }); save(); closeModal(); render() } }
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("b[data-pl-ed]")) { e.preventDefault(); e.target.click() } });

  /* ---------- tela ---------- */
  const ult = {}, GRUPO = { hoje: ["hoje"], org: ["tarefas", "cal", "habitos", "metas", "lembretes"], saude: ["treino", "dieta"], dinheiro: ["dinheiro"] }, NOMES = { tarefas: "Tarefas", cal: "Calendário", habitos: "Hábitos", metas: "Metas", lembretes: "Lembretes", treino: "Treino", dieta: "Alimentação" };
  async function render() {
    if (!root) return;
    if (!D || !window.PLX) { root.innerHTML = typeof hippoLoad === "function" ? hippoLoad("Abrindo seu planejamento…") : "…"; await load(); if (!window.PLX) { try { await loadJs("pk-plano-fit.js") } catch (e) { } } if (window.PLX) { PLX._c = C; PLX.sync(C) } if (!root) return }
    const gr = Object.keys(GRUPO).find(g => GRUPO[g].includes(tab)) || "hoje", tabs = [["hoje", "Hoje"], ["org", "Organizar"], ["saude", "Saúde"], ["dinheiro", "Dinheiro"]];
    const X = window.PLX;
    const pendN = D.tasks.filter(t => !t.done).length;
    const body = edit ? rotEditHTML() : tab === "tarefas" ? tarefasHTML() : tab === "habitos" ? habitosHTML() : tab === "dinheiro" ? dinheiroHTML() : tab === "metas" ? metasHTML() : tab === "cal" ? calHTML() : X && tab === "treino" ? X.treinoHTML(C) : X && tab === "dieta" ? X.dietaHTML(C) : X && tab === "lembretes" ? X.lembretesHTML(C) : hojeHTML();
    root.innerHTML = `<div class="pl"><nav class="pl-tabs quatro" role="tablist">${tabs.map(([k, n]) => `<button role="tab" class="${gr === k ? "on" : ""}" aria-selected="${gr === k}" data-pl-gr="${k}">${n}</button>`).join("")}</nav>${GRUPO[gr].length > 1 && !edit ? `<div class="pk-seg pk-rol big">${GRUPO[gr].map(k => `<button class="${tab === k ? "on" : ""}" data-pl-tab="${k}">${NOMES[k]}${k === "tarefas" && pendN ? ` (${pendN})` : ""}</button>`).join("")}</div>` : ""}${body}</div>`;
  }
  const num = s => +String(s || "").replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".") || 0;
  document.addEventListener("submit", e => {
    const px = e.target.closest && e.target.closest("[data-px-form]"); if (px && root && root.contains(px) && window.PLX) { e.preventDefault(); return PLX.submit(C, px) }
    const f = e.target.closest && e.target.closest("[data-pl-form]"); if (!f || !root || !root.contains(f)) return; e.preventDefault();
    const fd = new FormData(f), g = k => String(fd.get(k) || "").trim(), kind = f.dataset.plForm;
    if (kind === "task") { if (!g("t")) return; D.tasks.push({ id: uid(), t: g("t"), p: +g("p") || 0, due: g("due") || (g("rp") ? dkey() : null), cat: g("cat") || null, rp: g("rp"), done: false }) }
    else if (kind === "caltask") { if (!g("t")) return; D.tasks.push({ id: uid(), t: g("t"), p: 0, due: g("due"), cat: null, done: false }) }
    else if (kind === "hab") { if (!g("n")) return; D.habits.push({ id: uid(), e: g("e") || "✨", n: g("n"), days: {} }) }
    else if (kind === "money") { const v = num(g("v")); if (!g("t") || !v) return toast("Coloque descrição e valor."); const it = { id: uid(), type: g("type"), t: g("t"), v, cat: g("cat"), ok: false }; if (fd.get("rec")) { it.from = ym || mkey(); D.rec.push(it) } else { const k = ym || mkey(); D.money[k] = D.money[k] || { items: [], ok: {} }; D.money[k].items.push(it) } }
    else if (kind === "cofre") { const v = num(g("v")); if (!g("n") || !v) return; D.cofres.push({ id: uid(), e: g("e") || "🐷", n: g("n"), v, s: 0 }) }
    else if (kind === "goal") { if (!g("t")) return; D.goals.push({ id: uid(), y: gy || new Date().getFullYear(), cat: g("cat"), t: g("t"), done: false, steps: [] }) }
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
  document.addEventListener("click", async e => {
    if (!root || !root.contains(e.target)) return; let b; const q = s => (b = e.target.closest(s));
    if (q("[data-pl-gr]")) { const g = b.dataset.plGr; tab = GRUPO[g].includes(tab) ? tab : (ult[g] || GRUPO[g][0]); edit = null; if (window.PLX) PLX.reset(); return render() }
    if (q("[data-pl-ed]")) { const [a, i, r] = b.dataset.plEd.split("|"); return edita(a, i, r) }
    if (q("[data-pl-ano]")) { gy = +b.dataset.plAno; return render() }
    if (q("[data-pl-leva]")) { const y = +b.dataset.plLeva; return comDesfazer(`Metas levadas para ${y + 1}.`, () => { D.goals.forEach(g => { if (anoM(g) === y && !g.done) g.y = y + 1 }); gy = y + 1 }) }
    if (q("[data-pl-cm]")) { const [Y, M] = (cal || mkey()).split("-").map(Number); cal = mkey(new Date(Y, M - 1 + +b.dataset.plCm, 1)); return render() }
    if (q("[data-pl-cd]")) { dSel = b.dataset.plCd; return render() }
    if (q("[data-pl-tab]")) { ult[Object.keys(GRUPO).find(g => GRUPO[g].includes(b.dataset.plTab))] = b.dataset.plTab; tab = b.dataset.plTab; edit = null; if (window.PLX) PLX.reset(); return render() }
    if (window.PLX && PLX.click(C, e)) return;
    if (q("[data-pl]")) {
      const a = b.dataset.pl;
      if (a === "lim") return limites();
      if (a === "clear-done") return comDesfazer("Tarefas feitas apagadas.", () => { D.tasks = D.tasks.filter(t => !t.done) });
      if (a === "rot-edit") edit = { type: dayType() }; else if (a === "rot-ok") edit = null;
      else if (a === "rot-add") D.rot[edit.type].push({ id: uid(), h: "12:00", e: "📌", t: "Nova atividade" });
      save(); return render();
    }
    if (q("[data-pl-rtype]")) { edit.type = b.dataset.plRtype; return render() }
    if (q("[data-pl-tpl]")) { const t = edit.type, m = b.dataset.plTpl; return comDesfazer("Modelo aplicado.", () => { D.rot[t] = TPL[m][1].map(r => ({ id: uid(), h: r[0], e: r[1], t: r[2] })) }) }
    if (q("[data-pl-rdel]")) { const t = edit.type, i = b.dataset.plRdel; return comDesfazer("Horário apagado.", () => { D.rot[t] = D.rot[t].filter(r => r.id !== i) }) }
    if (q("[data-pl-rd]")) { const k = dkey(), L = D.done[k] = D.done[k] || [], id = b.dataset.plRd; if (L.includes(id)) D.done[k] = L.filter(x => x !== id); else { L.push(id); const R = D.rot[dayType()] || []; if (R.length && R.every(r => D.done[k].includes(r.id))) { confetti(); toast("Rotina do dia completa! 🏆") } } save(); return render() }
    if (q("[data-pl-mood]")) { const k = dkey(); D.mood[k] = D.mood[k] === b.dataset.plMood ? undefined : b.dataset.plMood; save(); return render() }
    if (q("[data-pl-hab]")) { const h = D.habits.find(x => x.id === b.dataset.plHab), k = dkey(); h.days = h.days || {}; if (h.days[k]) delete h.days[k]; else { h.days[k] = 1; if ([7, 30, 100].includes(streak(h))) { confetti(); toast(`🔥 ${streak(h)} dias seguidos de “${h.n}”!`) } } save(); return render() }
    if (q("[data-pl-hday]")) { const [id, k] = b.dataset.plHday.split("|"), h = D.habits.find(x => x.id === id); h.days = h.days || {}; if (h.days[k]) delete h.days[k]; else h.days[k] = 1; save(); return render() }
    if (q("[data-pl-hsug]")) { const [em, n] = b.dataset.plHsug.split("|"); D.habits.push({ id: uid(), e: em, n, days: {} }); save(); return render() }
    if (q("[data-pl-hdel]")) { const i = b.dataset.plHdel; return comDesfazer("Hábito apagado.", () => { D.habits = D.habits.filter(h => h.id !== i) }) }
    if (q("[data-pl-tk]")) { const t = D.tasks.find(x => x.id === b.dataset.plTk); conclui(t); if (t.done) { confetti(); if (t.rp) { const n = D.tasks.find(x => x.id === t.nx); toast(`Feita! A próxima é em ${new Date(n.due + "T12:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}.`) } } save(); return render() }
    if (q("[data-pl-tdel]")) { const i = b.dataset.plTdel; return comDesfazer("Tarefa apagada.", () => { D.tasks = D.tasks.filter(t => t.id !== i) }) }
    if (q("[data-pl-unfoco]")) { const k = dkey(); D.foco[k] = (D.foco[k] || []).filter(x => x !== b.dataset.plUnfoco); save(); return render() }
    if (q("[data-pl-ym]")) { const [Y, M] = (ym || mkey()).split("-").map(Number); ym = mkey(new Date(Y, M - 1 + +b.dataset.plYm, 1)); return render() }
    if (q("[data-pl-mok]")) { const [id, rec] = b.dataset.plMok.split("|"), k = ym || mkey(); D.money[k] = D.money[k] || { items: [], ok: {} }; D.money[k].ok = D.money[k].ok || {}; if (rec === "1") D.money[k].ok[id] = !D.money[k].ok[id]; else { const it = D.money[k].items.find(x => x.id === id); if (it) it.ok = !it.ok } save(); return render() }
    if (q("[data-pl-mdel]")) { const [id, rec] = b.dataset.plMdel.split("|"), k = ym || mkey(); if (rec === "1") { const x = D.rec.find(r => r.id === id); if (!x) return; return comDesfazer(x.from === k ? "Item apagado." : "Apagado deste mês em diante.", () => { if (x.from === k) D.rec = D.rec.filter(r => r !== x); else x.to = k }) } return comDesfazer("Item apagado.", () => { if (D.money[k]) D.money[k].items = D.money[k].items.filter(x => x.id !== id) }) }
    if (q("[data-pl-cf]")) { const [id, s] = b.dataset.plCf.split("|"), c = D.cofres.find(x => x.id === id), v = num(await pkAsk(s === "1" ? `Guardar em “${c.n}”` : `Tirar de “${c.n}”`, "", s === "1" ? "Guardar" : "Tirar", "R$ 0,00")); if (!v) return; const was = c.s >= c.v; c.s = Math.max(0, c.s + (s === "1" ? v : -v)); if (!was && c.s >= c.v) { confetti(); toast(`🎉 Cofrinho “${c.n}” completo!`) } save(); return render() }
    if (q("[data-pl-cfdel]")) { const i = b.dataset.plCfdel; return comDesfazer("Cofrinho apagado.", () => { D.cofres = D.cofres.filter(c => c.id !== i) }) }
    if (q("[data-pl-gok]")) { const g = D.goals.find(x => x.id === b.dataset.plGok); g.done = !g.done; g.doneAt = g.done ? Date.now() : null; if (g.done) { confetti(); toast("META CONCLUÍDA! 🏆🎉") } save(); return render() }
    if (q("[data-pl-gdel]")) { const i = b.dataset.plGdel; return comDesfazer("Meta apagada.", () => { D.goals = D.goals.filter(g => g.id !== i) }) }
    if (q("[data-pl-step]")) { const [id, i] = b.dataset.plStep.split("|"), g = D.goals.find(x => x.id === id), s = g.steps[+i]; s.done = !s.done; if (g.steps.every(x => x.done) && !g.done) toast("Todos os passos feitos! Marque a meta como concluída ✅"); save(); return render() }
  });
  /* pedido da IA, já confirmado pela pessoa */
  async function ia(a) {
    for (let i = 0; i < 60 && !(D && D._u === (user && user.id)); i++) await new Promise(r => setTimeout(r, 100)); if (!D || !root) return; const t = String(a.t || "").slice(0, 200);
    if (a.tipo === "tarefa") { tab = "tarefas"; const rp = ["d", "u", "w", "m"].includes(a.rp) ? a.rp : "", due = /^\d{4}-\d\d-\d\d$/.test(a.due || "") ? a.due : rp ? dkey() : null; comDesfazer("Tarefa criada.", () => D.tasks.push({ id: uid(), t, p: 0, due, cat: null, rp, done: false })) }
    else if (a.tipo === "meta") { tab = "metas"; comDesfazer("Meta criada.", () => D.goals.push({ id: uid(), y: new Date().getFullYear(), cat: "❤️ Pessoal", t, done: false, steps: [] })) }
    else if (a.tipo === "habito") { tab = "habitos"; comDesfazer("Hábito criado.", () => D.habits.push({ id: uid(), e: "✨", n: t, days: {} })) }
    else { tab = "dinheiro"; ym = null; const k = mkey(), v = Math.round(+a.v * 100) / 100; comDesfazer(a.tipo === "entrada" ? "Entrada anotada." : "Gasto anotado.", () => { D.money[k] = D.money[k] || { items: [], ok: {} }; D.money[k].items.push({ id: uid(), type: a.tipo === "entrada" ? "in" : "out", t, v, cat: "📦 Outros", ok: false }) }) }
  }
  PK.plano = { ia, mount(el, sub) { root = el; if (["hoje", "cal", "tarefas", "habitos", "treino", "dieta", "dinheiro", "metas", "lembretes"].includes(sub)) tab = sub; edit = null; render() }, stop() { root = null; edit = null } };
})();
