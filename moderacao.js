/* ===== Moderação: a tela do administrador (#moderacao). O banco e a função enzola conferem o cargo em cada pedido; aqui é só a tela ===== */
const MZ = [["", "Resumo", "chart"], ["contas", "Contas", "users"], ["denuncias", "Denúncias", "flag"], ["movimento", "Movimento Enzola", "heart"], ["ia", "Uso da IA", "cpu"], ["pedidos", "Pedidos de aula", "file"]];
const mz = { s: "", us: null, etq: {}, q: "", f: "", o: "novo", ab: "", ped: null, fech: null, posts: null };
const mzConv = u => /^convidado-/.test(u.username || ""), mzFmt = d => d ? new Date(d).toLocaleDateString("pt-BR") : "sem registro", mz7 = d => !!d && Date.now() - new Date(d) < 7 * 864e5;
const mzVazio = (t, x) => `<div class="mz-vz"><b>${t}</b><p>${x}</p></div>`, mzErro = `<div class="mz-vz"><b>Não consegui carregar</b><p>Confira a internet e tente de novo.</p><button class="btn sm" data-mz="denovo">Tentar de novo</button></div>`, mzCarrega = `<div class="sk" style="height:180px;border-radius:14px"></div>`;

async function mzRender(sec) {
  const el = $("#moderacao"); await hmAdmInit(); if (tab !== "moderacao") return; el.dataset.lz = 1;
  if (!hmAdm) { el.innerHTML = `<div class="panel empty"><b>Área da administração</b>Só o administrador do site entra aqui.<br><a class="btn sm" href="#inicio" style="margin-top:12px">Ir para o início</a></div>`; return }
  mz.s = MZ.some(x => x[0] === sec) ? sec : "";
  el.innerHTML = `<div class="mz"><header class="mz-h"><h1>Moderação</h1><p>Só você vê esta área.</p></header>
    <nav class="mz-n" aria-label="Seções da moderação">${MZ.map(([k, t, i]) => `<a href="#moderacao${k ? "/" + k : ""}" ${mz.s === k ? `aria-current="page"` : ""}>${ic(i)}<span>${t}</span><i data-mzn="${k}" hidden></i></a>`).join("")}</nav>
    <div class="mz-c" id="mz-c">${mzCarrega}</div></div>`;
  const on = el.querySelector(".mz-n [aria-current]"); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
  mzConta(); ({ "": mzResumo, contas: mzContas, denuncias: mzDen, movimento: mzMov, ia: mzIA, pedidos: mzPed })[mz.s]();
}
const mzEm = s => tab === "moderacao" && mz.s === s ? $("#mz-c") : null;
/* bolinhas com o que está esperando resposta */
function mzConta() { for (const [k, n] of [["denuncias", rep.list.length], ["pedidos", (mz.ped || []).length]]) { const e = document.querySelector(`[data-mzn="${k}"]`); if (e) { e.hidden = !n; e.textContent = n } } }
async function mzUsers(f) { if (mz.us && !f) return true; try { const r = await api("admin_list"); mz.us = r.users || [] } catch (e) { return !!mz.us } const t = await sb.rpc("adm_etiquetas").then(x => x, () => ({})); if (!t.error && t.data) { mz.etq = {}; t.data.forEach(x => mz.etq[x.user_id] = x.frase) } return true }
async function mzPedL() { const r = await sb.from("lesson_requests").select("id,level,subject,topic,created_at").order("created_at", { ascending: false }).limit(100).then(x => x, () => ({ error: 1 })); if (r.error) return false; mz.ped = r.data || []; return true }

/* ---------- resumo ---------- */
async function mzResumo() {
  const post = sb.from("posts").select("id", { count: "exact", head: true }).gt("created_at", new Date(Date.now() - 7 * 864e5).toISOString()).then(x => x.error ? null : x.count, () => null);
  const [ok, , , pn] = await Promise.all([mzUsers(true), repLoad(), mzPedL(), post, movCarrega()]), c = mzEm(""); mzConta(); if (!c) return; if (!ok) { c.innerHTML = mzErro; return }
  const G = mz.us.filter(u => !mzConv(u)), P = [[rep.list.length, "denúncia aberta", "denúncias abertas", "denuncias"], [(mz.ped || []).length, "pedido de aula", "pedidos de aula", "pedidos"], [(movL || []).filter(x => mz7(x.em)).length, "inscrição no Movimento nesta semana", "inscrições no Movimento nesta semana", "movimento"]].filter(x => x[0]);
  const N = [[G.length, "contas", "contas"], [G.filter(u => mz7(u.created)).length, "contas novas em 7 dias", "contas"], [G.filter(u => mz7(u.last)).length, "fizeram login em 7 dias", "contas"], [pn, "publicações em 7 dias", ""], [(movL || []).length, "membros do Movimento", "movimento"], [mz.us.filter(u => u.banned).length, "contas banidas", "contas"]].filter(x => x[0] != null);
  c.innerHTML = `<section><h2>Para olhar agora</h2>${P.length ? `<div class="mz-p">${P.map(([n, a, b, k]) => `<a href="#moderacao/${k}"><b>${n}</b><span>${n === 1 ? a : b}</span>${ic("chev")}</a>`).join("")}</div>` : `<p class="mz-ok">Nada esperando você. Nenhuma denúncia aberta, nenhum pedido de aula.</p>`}</section>
    <section><h2>O site em números</h2><dl class="mz-nu">${N.map(([n, t]) => `<div><dd>${n.toLocaleString("pt-BR")}</dd><dt>${t}</dt></div>`).join("")}</dl></section>
    <section><h2>Últimas contas criadas</h2><ul class="mz-ul">${[...G].sort((a, b) => String(b.created || "").localeCompare(String(a.created || ""))).slice(0, 5).map(u => `<li><button data-mz="abre" data-u="${esc(u.username)}" data-id="${u.user_id}"><b>@${esc(u.username)}</b><small>${mzFmt(u.created)}</small></button></li>`).join("")}</ul></section>`;
}

/* ---------- contas ---------- */
const MZ_F = [["", "Todas", u => !mzConv(u)], ["novas", "Novas", u => !mzConv(u) && mz7(u.created)], ["etq", "Com etiqueta", u => mz.etq[u.user_id]], ["ban", "Banidas", u => u.banned], ["conv", "Convidados", mzConv]];
async function mzContas() {
  const c = mzEm("contas"); if (mz.us) mzContasTela(c); if (!(await mzUsers(true))) { if (mzEm("contas")) mzEm("contas").innerHTML = mzErro; return } if (!mzEm("contas")) return; if ($("#mz-l")) mzLista(); else mzContasTela(mzEm("contas"));
}
function mzContasTela(c) {
  c.innerHTML = `<div class="mz-b"><label class="inp">${ic("search")}<input type="text" id="mz-q" placeholder="Buscar conta" aria-label="Buscar conta" autocapitalize="none" spellcheck="false" value="${esc(mz.q)}"></label><span class="mz-se"><select id="mz-o" aria-label="Ordem das contas">${[["novo", "Mais novas"], ["login", "Login mais recente"], ["nome", "Nome de A a Z"]].map(([k, t]) => `<option value="${k}" ${mz.o === k ? "selected" : ""}>${t}</option>`).join("")}</select>${ic("chev")}</span></div><div class="mov-f" id="mz-f"></div><div class="mz-l" id="mz-l"></div>`; mzLista();
}
function mzLista() {
  const l = $("#mz-l"); if (!l) return; const q = mz.q.trim().toLowerCase().replace(/^@/, ""), f = MZ_F.find(x => x[0] === mz.f)[2], T = (a, b) => String(b || "").localeCompare(String(a || ""));
  $("#mz-f").innerHTML = MZ_F.map(([k, t, fn]) => `<button class="btn sm ${mz.f === k ? "" : "ghost"}" data-mz="f" data-k="${k}" aria-pressed="${mz.f === k}">${t} (${mz.us.filter(fn).length})</button>`).join("");
  const L = mz.us.filter(u => q ? (u.username || "").includes(q) || (u.nickname || "").toLowerCase().includes(q) || (u.tag || "") === q.replace(/^#/, "") : f(u)).sort((a, b) => mz.o === "nome" ? String(a.username).localeCompare(b.username) : mz.o === "login" ? T(a.last, b.last) : T(a.created, b.created));
  l.innerHTML = L.map(u => { const id = u.user_id, eu = u.admin || id === user.id, t = mz.etq[id];
    return `<details data-uid="${id}" ${mz.ab === id ? "open" : ""}><summary><span><b>${esc(u.nickname || u.username)}</b>${u.admin ? `<em>Administrador</em>` : ""}${u.banned ? `<em class="bad">Banida</em>` : ""}</span><small>@${esc(u.username)}${u.tag ? " #" + esc(u.tag) : ""}</small></summary>
      <dl class="mz-d"><div><dt>Conta criada</dt><dd>${mzFmt(u.created)}</dd></div><div><dt>Último login</dt><dd>${mzFmt(u.last)}</dd></div>${u.reason ? `<div><dt>Motivo do banimento</dt><dd>${esc(u.reason)}</dd></div>` : ""}</dl>
      ${t ? `<div class="mov-bl"><h3>Etiqueta que a pessoa escreveu</h3><div class="mov-lin"><span>${esc(t)}</span><button class="btn ghost sm" data-mz="etq">Tirar</button></div></div>` : ""}
      <div class="mz-a"><a class="btn ghost sm" href="${id === user.id ? "#perfil" : "#amigo/" + id}">Ver perfil</a>${eu || mzConv(u) || u.banned ? "" : `<button class="btn ghost sm" data-mz="cod">Código de nova senha</button>`}${u.banned ? `<button class="btn sm" data-mz="unban">Desbanir</button>` : ""}</div>
      ${eu || u.banned ? "" : `<div class="mov-bl"><h3>Banir a conta</h3><p class="muted">Bloqueia o login. Os jogos ficam guardados e dá para desfazer.</p><form class="mov-in" data-mzform="ban"><input type="text" maxlength="200" aria-label="Motivo do banimento" placeholder="Motivo (opcional, só você vê)"><button class="btn danger sm">Banir</button></form></div>`}</details>` }).join("") || mzVazio("Nenhuma conta aqui", q ? "Confira se o nome está certo." : "Ninguém neste filtro por enquanto.");
}

/* ---------- denúncias ---------- */
async function mzDen() {
  const [, f] = await Promise.all([repLoad(), sb.from("reports").select("*").neq("status", "aberto").order("created_at", { ascending: false }).limit(20).then(x => x, () => ({}))]); mz.fech = f.data || [];
  await loadProfiles([...new Set([...rep.list, ...mz.fech].flatMap(r => [r.owner, r.reporter]).filter(Boolean))]).catch(() => { }); mzDenPinta();
}
function mzDenPinta() {
  mzConta(); const c = mzEm("denuncias"); if (!c) return; const K = { post: "Publicação", story: "Story", comment: "Comentário", message: "Mensagem" };
  c.innerHTML = `<section><h2>Abertas</h2>${rep.list.length ? `<div class="rep-q">${rep.list.map(repPrev).join("")}</div>` : `<p class="mz-ok">Nenhuma denúncia aberta.</p>`}</section>${mz.fech && mz.fech.length ? `<section><h2>Já resolvidas</h2><ul class="mz-ul">${mz.fech.map(r => `<li><div><span><b>${K[r.kind] || esc(r.kind)} de ${esc(pName(hmWho(r.owner)))}</b><small>${esc(r.reason)}</small></span><small>${r.status === "apagado" ? "Apagado" : "Ignorada"}</small></div></li>`).join("")}</ul></section>` : ""}`;
}

/* ---------- uso da IA ---------- */
async function mzIA() {
  const { data: d, error } = await sb.rpc("ia_painel").then(x => x, e => ({ error: e })), b = mzEm("ia"); if (!b) return; if (error || !d) { b.innerHTML = mzErro; return }
  const N = { gemini: "Gemini", groq: "Groq", openrouter: "OpenRouter", anthropic: "Claude" }, V = d.provs.find(p => p.prov === "voto"), dia = x => new Date(x + "T12:00").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }), mx = Math.max(1, ...d.dias.map(x => x.n || 0)), nada = `<p class="muted">Nenhum uso ainda.</p>`;
  b.innerHTML = `<section><h2>Mensagens por dia</h2>${d.dias.map(x => `<div class="adm-il"><b>${dia(x.dia)}</b><i><u style="width:${Math.round((x.n || 0) / mx * 100)}%"></u></i><span>${x.pessoas || 0} pessoa${x.pessoas === 1 ? "" : "s"}, ${x.n || 0} mensage${x.n === 1 ? "m" : "ns"}${x.fotos ? `, ${x.fotos} foto${x.fotos === 1 ? "" : "s"}` : ""}</span></div>`).join("") || nada}</section>
    <section><h2>Qual IA respondeu nos últimos 7 dias</h2>${d.provs.filter(p => p.prov !== "voto").map(p => `<div class="adm-il"><b>${esc(N[p.prov] || p.prov)}</b><span>${p.ok} resposta${p.ok === 1 ? "" : "s"}${p.ms ? `, ${(p.ms / 1000).toFixed(1).replace(".", ",")} s para começar` : ""}</span><span class="${p.falha > p.ok ? "bad" : ""}">${p.falha} falha${p.falha === 1 ? "" : "s"}</span></div>`).join("") || nada}${V ? `<p class="muted">Avaliações: ${V.ok} gostei, ${V.falha} não gostei.</p>` : ""}</section>
    ${d.hoje.length ? `<section><h2>Quem mais usou hoje</h2><ul class="mz-ul">${d.hoje.map(x => `<li><div><b>${esc(x.nome)}</b><small>${x.n} mensage${x.n === 1 ? "m" : "ns"}</small></div></li>`).join("")}</ul></section>` : ""}`;
}

/* ---------- pedidos de aula ---------- */
async function mzPed() { const ok = await mzPedL(), c = mzEm("pedidos"); mzConta(); if (!c) return; if (!ok) { c.innerHTML = mzErro; return } c.innerHTML = mz.ped.length ? `<section><h2>Temas que pediram</h2><ul class="mz-ul">${mz.ped.map(r => `<li><div><span><b>${esc(r.topic)}</b><small>${esc(r.level)}, ${esc(r.subject)}, ${rel(r.created_at)}</small></span><button class="btn ghost sm" data-mz="ped" data-id="${r.id}">Concluir</button></div></li>`).join("")}</ul></section>` : mzVazio("Nenhum pedido de aula", "Quando alguém pedir um tema na área de Estudos, ele aparece aqui.") }

/* ---------- eventos ---------- */
function mzSeguro(b, t, volta) { if (b.dataset.ok) return true; b.dataset.ok = 1; b.textContent = t; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.ok; b.textContent = volta } }, 4000); return false }
async function mzBan(id, on, reason, b) { const u = mz.us.find(x => x.user_id === id); if (!u) return; b.disabled = true; try { await api(on ? "admin_ban" : "admin_unban", { user_id: id, ...(reason ? { reason } : {}) }); toast(`@${u.username} foi ${on ? "banido" : "liberado"}.`); mz.ab = id; await mzUsers(true); mzLista() } catch (er) { toast(er.message || "Não deu certo."); b.disabled = false } }
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("[data-mz]"); if (!b) return; const a = b.dataset.mz, d = b.closest("[data-uid]"), id = d ? d.dataset.uid : b.dataset.id, u = mz.us && mz.us.find(x => x.user_id === id);
  if (a === "denovo") mzRender(mz.s); else if (a === "f") { mz.f = b.dataset.k; mz.q = ""; const q = $("#mz-q"); if (q) q.value = ""; mzLista() }
  else if (a === "abre") { mz.q = b.dataset.u; mz.ab = id; mz.f = ""; location.hash = "moderacao/contas" }
  else if (a === "unban") mzBan(id, false, "", b);
  else if (a === "etq") { if (!mzSeguro(b, "Confirmar", "Tirar")) return; b.disabled = true; const r = await sb.rpc("adm_etiqueta", { p_uid: id, p_qual: "frase", p_on: false }).then(x => x, () => ({ error: 1 })); if (r.error) { b.disabled = false; return toast("Não consegui tirar a etiqueta agora.") } delete mz.etq[id]; hm.lab[id] = ""; mz.ab = id; mzLista(); toast(`Etiqueta de @${u.username} tirada.`) }
  else if (a === "ped") { b.disabled = true; const r = await sb.from("lesson_requests").delete().eq("id", id).then(x => x, () => ({ error: 1 })); if (r.error) { b.disabled = false; return toast("Não consegui concluir agora.") } mzPed() }
  else if (a === "cod") {
    b.disabled = true;
    try {
      const r = await api("admin_codigo", { user_id: id }), code = fmtCode(r.code), txt = `Seu código para trocar a senha do Jogos Enzola: ${code}\n\nAbra ${location.origin + location.pathname}, toque em "Esqueci minha senha" e use o usuário ${r.username}. Vale por 30 minutos.`;
      modal2(`<h2>Código para @${esc(r.username)}</h2><p class="sub">Vale por 30 minutos e uma vez só. Confirme que é mesmo a pessoa antes de enviar.</p><div class="rcode">${code}</div>
        <div class="acts"><button class="btn ghost" data-close2>Fechar</button><button class="btn ghost" data-rc="copy">Copiar</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Enviar no WhatsApp</a></div>`); modal2.code = txt;
    } catch (er) { toast(er.message || "Não deu certo.") }
    b.disabled = false;
  }
});
document.addEventListener("submit", e => { const f = e.target.closest("[data-mzform]"); if (!f) return; e.preventDefault(); const b = f.querySelector("button"); if (mzSeguro(b, "Confirmar", "Banir")) mzBan(f.closest("[data-uid]").dataset.uid, true, f.querySelector("input").value.trim(), b) });
document.addEventListener("input", e => { if (e.target.id === "mz-q") { mz.q = e.target.value; mzLista() } else if (e.target.id === "mz-o") { mz.o = e.target.value; mzLista() } });
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.uid && d.open) { mz.ab = d.dataset.uid; document.querySelectorAll("[data-uid][open]").forEach(x => { if (x !== d) x.open = false }) } }, true);

/* ---------- Movimento Enzola ---------- */
const MOV_CARGOS = ["Presidente", "Vice-presidente", "Ministro", "Conselheiro", "Diretor", "Secretário", "Embaixador", "Sócio"];
let movL = null, movF = { k: "", q: "", ab: "" };
async function movCarrega() { if (!user || !sb) return false; const r = await sb.rpc("mov_lista").then(x => x, () => ({})); if (r.error || !r.data) return false; movL = r.data; return true }
const MOV_FS = [["", "Todos", () => true], ["cargo", "Com cargo", x => x.cargo], ["membro", "Já faziam parte", x => x.tipo === "membro"], ["novo", "Novos", x => x.tipo === "novo"], ["sem", "Sem etiqueta", x => x.oculta || !x.uid]];
function movLista() {
  const ms = $("#mov-ms"); if (!ms) return; const nota = movL.map(x => (x.r.find(y => /^De 0 a 10/.test(y.p)) || {}).r).filter(x => x != null).map(Number), q = movF.q.toLowerCase().replace(/^@/, "").trim(), f = MOV_FS.find(x => x[0] === movF.k)[2];
  $("#mov-res").textContent = `${movL.length} ${movL.length === 1 ? "membro" : "membros"}, ${movL.filter(x => x.cargo).length} com cargo.${nota.length ? ` Nota média do Movimento: ${(nota.reduce((a, b) => a + b, 0) / nota.length).toFixed(1).replace(".", ",")}.` : ""}`;
  $("#mov-f").innerHTML = MOV_FS.map(([k, t, fn]) => `<button class="btn sm ${movF.k === k ? "" : "ghost"}" data-mov="f" data-k="${k}" aria-pressed="${movF.k === k}">${t} (${movL.filter(fn).length})</button>`).join("");
  const L = movL.filter(f).filter(x => !q || [x.nome, x.user, x.cargo, x.insta].some(y => (y || "").toLowerCase().includes(q)));
  ms.innerHTML = L.map(x => `<details data-mid="${x.id}" ${movF.ab === x.id ? "open" : ""}><summary><span><b>${esc(x.nome)}</b>${x.cargo ? `<em>${esc(x.cargo)}</em>` : ""}</span><small>${movN4(x.n)}${x.user ? ", @" + esc(x.user) : ", sem conta ligada"}${x.oculta ? ", etiqueta tirada" : ""}</small></summary>
    <div class="mov-bl"><h3>Cargo</h3><div class="mov-cg">${MOV_CARGOS.map(c => `<button class="btn sm ${x.cargo === c ? "" : "ghost"}" data-mov="cargo" data-c="${c}" aria-pressed="${x.cargo === c}">${c}</button>`).join("")}</div><form class="mov-in" data-movform="cargo"><input type="text" maxlength="30" aria-label="Outro cargo" placeholder="Ou escreva outro cargo" value="${esc(MOV_CARGOS.includes(x.cargo) ? "" : x.cargo || "")}"><button class="btn sm">Salvar</button></form>${x.cargo ? `<button class="link" data-mov="cargo" data-c="">Tirar o cargo</button>` : ""}</div>
    <div class="mov-bl"><h3>Etiqueta no perfil</h3>${x.uid ? `<div class="mov-lin"><span>${x.oculta ? "Tirada do perfil" : "Aparece no perfil"} de @${esc(x.user || "")}</span><button class="btn ghost sm" data-mov="etq" data-on="${x.oculta ? 1 : 0}">${x.oculta ? "Devolver" : "Tirar"}</button></div>` : `<p class="muted">${x.disse ? `Disse que é @${esc(x.disse)}, mas a conta ainda não confirmou. Se você tiver certeza, ligue aqui.` : x.manual ? "Registrado sem conta. Se você souber o usuário, ligue aqui." : "A pessoa fez o formulário sem entrar na conta. Se você souber o usuário, ligue aqui."}</p><form class="mov-in" data-movform="user"><input type="text" maxlength="30" aria-label="Usuário do site" placeholder="@usuario" autocapitalize="none" spellcheck="false" value="${esc(x.disse ? "@" + x.disse : "")}"><button class="btn sm">Ligar</button></form>`}</div>
    <details class="mov-rs"><summary>Respostas do formulário</summary><p class="muted">${x.manual ? "Registrado" : "Enviado"} em ${new Date(x.em).toLocaleDateString("pt-BR")}. ${x.manual ? "Registrado por você, sem formulário." : x.tipo === "novo" ? "Entrou pelo formulário." : "Já fazia parte."}${x.insta ? ` Instagram: @${esc(x.insta)}` : ""}</p><dl>${x.r.map(y => `<dt>${esc(y.p)}</dt><dd>${esc(y.r)}</dd>`).join("")}</dl></details>
    <button class="btn danger sm" data-mov="apaga">Excluir membro</button></details>`).join("") || `<p class="muted">Ninguém por aqui.</p>`;
}
async function movMuda(id, m, msg) {
  const x = movL.find(y => y.id === id); if (!x) return; movF.ab = id; const r = await sb.rpc("mov_muda", { p_id: id, ...m }).then(y => y, () => ({ error: {} })); if (r.error) { toast(r.error.code === "P0001" ? r.error.message : "Não consegui mudar agora."); return }
  await movCarrega(); movLista(); const u = (movL.find(y => y.id === id) || {}).uid; if (u) { delete mvN[u]; document.querySelectorAll(`[data-movt="${u}"]`).forEach(e => e.hidden = true); movTagLoad(u) } toast(msg);
}
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.mid && d.open) { movF.ab = d.dataset.mid; document.querySelectorAll("[data-mid][open]").forEach(x => { if (x !== d) x.open = false }) } }, true);
document.addEventListener("input", e => { if (e.target.id === "mov-q") { movF.q = e.target.value; movLista() } });
document.addEventListener("submit", e => {
  const f = e.target.closest("[data-movform]"); if (!f) return; e.preventDefault(); const id = f.closest("[data-mid]").dataset.mid, v = f.querySelector("input").value.trim(); if (!v) return;
  if (f.dataset.movform === "cargo") movMuda(id, { p_cargo: v }, "Cargo salvo: " + v + "."); else movMuda(id, { p_user: v }, "Conta ligada. A etiqueta já aparece no perfil.");
});
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest("[data-mov]"); if (!b) return; const a = b.dataset.mov, d = b.closest("[data-mid]"), id = d && d.dataset.mid;
  if (a === "f") { movF.k = b.dataset.k; movLista() }
  else if (a === "cargo") movMuda(id, { p_cargo: b.dataset.c }, b.dataset.c ? "Cargo salvo: " + b.dataset.c + "." : "Cargo tirado.");
  else if (a === "etq") movMuda(id, { p_etq: b.dataset.on === "1" }, b.dataset.on === "1" ? "Etiqueta devolvida." : "Etiqueta tirada do perfil.");
  else if (a === "apaga") {
    if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = "Toque de novo para excluir"; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.ok; b.textContent = "Excluir membro" } }, 4000); return }
    b.disabled = true; const x = movL.find(y => y.id === id), r = await sb.rpc("mov_apaga", { p_id: id }).then(y => y, () => ({ error: 1 })); if (r.error) { b.disabled = false; return toast("Não consegui excluir agora.") }
    movL = movL.filter(y => y.id !== id); if (x && x.uid) { mvN[x.uid] = 0; document.querySelectorAll(`[data-movt="${x.uid}"]`).forEach(z => z.hidden = true) } movLista(); toast(`${x ? x.nome : "Membro"} saiu do Movimento.`);
  }
});

async function mzMov() {
  if (!(await movCarrega())) { const c = mzEm("movimento"); if (c) c.innerHTML = mzErro; return } const c = mzEm("movimento"); if (!c) return;
  c.innerHTML = `<div class="mov-l"><div class="mz-mv"><p id="mov-res"></p><div class="mov-f"><a class="btn ghost sm" href="#movimento">Página do Movimento</a><a class="btn ghost sm" href="junte-se.html" target="_blank" rel="noopener">Formulário</a></div></div>
    <details class="mov-novo" id="mov-novo"><summary>${ic("plus")}Registrar membro</summary><form data-movnovo><p class="muted">Para quem já é do Movimento e não vai fazer o formulário. A pessoa ganha a etiqueta e o certificado, e recebe um aviso no site.</p>
      <label>Usuário no site<input type="text" name="user" list="mov-us" maxlength="31" placeholder="@usuario" autocapitalize="none" autocomplete="off" spellcheck="false"></label><datalist id="mov-us"></datalist>
      <label>Nome no certificado<input type="text" name="nome" maxlength="40" placeholder="Em branco, usa o nome do perfil" autocomplete="off"></label>
      <label>Cargo (opcional)<input type="text" name="cargo" list="mov-cs" maxlength="30" placeholder="Ex.: Ministro" autocomplete="off"></label><datalist id="mov-cs">${MOV_CARGOS.map(c => `<option value="${c}">`).join("")}</datalist>
      <label>Há quanto tempo faz parte<select name="tempo"><option value="">Não sei</option><option>Desde o começo, em 2023</option><option>Mais de um ano</option><option>Alguns meses</option><option>Acabei de chegar</option></select></label>
      <button class="btn">Registrar</button><small class="muted">Se a pessoa não tem conta no site, preencha só o nome. Dá para ligar a conta depois.</small></form></details><label class="inp">${ic("search")}<input type="text" id="mov-q" placeholder="Buscar por nome, usuário ou cargo" aria-label="Buscar membro" autocapitalize="none" spellcheck="false" value="${esc(movF.q)}"></label><div class="mov-f" id="mov-f"></div><div class="mov-ms" id="mov-ms"></div></div>`; movLista(); await mzUsers(); movSug();
}
const movSug = () => { const d = $("#mov-us"); if (d) d.innerHTML = (mz.us || []).filter(u => !mzConv(u) && !u.banned && !movL.some(x => x.uid === u.user_id)).map(u => `<option value="@${esc(u.username)}">${esc(u.nickname || "")}</option>`).join("") };
document.addEventListener("submit", async e => {
  const f = e.target.closest("[data-movnovo]"); if (!f) return; e.preventDefault(); const g = k => f.elements[k].value.trim(), b = f.querySelector("button"); if (!g("user") && !g("nome")) return toast("Coloque o usuário ou o nome da pessoa."); b.disabled = true;
  const r = await sb.rpc("mov_registra", { p_user: g("user"), p_nome: g("nome"), p_cargo: g("cargo"), p_tempo: g("tempo") }).then(x => x, () => ({ error: {} })); b.disabled = false; if (r.error) return toast(r.error.code === "P0001" ? r.error.message : "Não consegui registrar agora.");
  await movCarrega(); const x = movL.find(y => y.n === r.data); f.reset(); f.closest("details").open = false; if (x && x.uid) { delete mvN[x.uid]; movTagLoad(x.uid) } movF.k = ""; movF.q = ""; const q = $("#mov-q"); if (q) q.value = ""; movLista(); movSug(); toast(`${x ? x.nome : "Membro"} foi registrado com o ${movN4(r.data)}.`);
});
