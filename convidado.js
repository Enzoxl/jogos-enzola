/* Jogos Enzola — convidado: entrar só com um apelido, o que fica bloqueado e virar conta sem perder o progresso.
   Quem barra de verdade é o banco (contas.sql). Aqui o site só evita que a pessoa preencha algo à toa e explica o motivo.
   Convidado = sessão anônima do Supabase que ainda não tem usuário. */
const cv = { ok: null, busy: false, at: 0 };

/* ---------- botão na tela de entrada ---------- */
/* só aparece se o contas.sql já foi rodado e se "Anonymous sign-ins" está ligado no Supabase */
async function cvTem() {
  if (cv.ok !== null || !sb) return cvBotao();
  cv.ok = false;
  try {
    const r = await sb.rpc("convidado_ativo"); if (r.error) { if (!/PGRST202|42883/.test(r.error.code || "")) cv.ok = null; return }
    const s = await fetch(CFG.SUPABASE_URL + "/auth/v1/settings", { headers: { apikey: CFG.SUPABASE_ANON_KEY } }).then(x => x.ok ? x.json() : null, () => null);
    cv.ok = r.data === true && !(s && s.external && s.external.anonymous_users === false);
  } catch (e) { cv.ok = null }
  cvBotao();
}
function cvBotao() { const b = $("#a-guest"); if (b) b.hidden = cv.ok !== true || authMode === "signup" }
function cvEntrar() {
  const conv = (() => { try { return !!localStorage.getItem("sl-convite") } catch (e) { return false } })();
  modalShell(`<h2>Entrar como convidado</h2><p class="sub">${conv ? "Escolha um apelido e siga para o grupo." : "Escolha um apelido e comece a jogar. Não precisa de senha."}</p>
    <form class="f" id="cv-form"><label>Apelido<span class="inp">${ic("user")}<input type="text" id="cv-nick" maxlength="24" autocomplete="nickname" placeholder="Como quer ser chamado?"></span></label>
      <div class="auth-msg" id="cv-msg" role="status" aria-live="polite"></div>
      <div class="acts" style="margin-top:4px"><button type="button" class="btn ghost" data-close>Voltar</button><button class="btn" id="cv-go">Entrar</button></div></form>
    <p class="hint">O progresso fica só neste aparelho. Para não perder, crie uma conta quando quiser.</p>`);
  setTimeout(() => { const i = $("#cv-nick"); if (i) i.focus() }, 50);
}
async function cvEntra() {
  const n = $("#cv-nick").value.replace(/\s+/g, " ").trim(), m = $("#cv-msg"), b = $("#cv-go"); if (cv.busy) return;
  if (n.length < 2) { m.textContent = "Escreva um apelido com pelo menos 2 letras."; return }
  if (typeof hateCheck === "function" && hateCheck(n)) { m.textContent = "Escolha outro apelido."; return }
  cv.busy = true; b.disabled = true; m.textContent = "Entrando…";
  try {
    const a = new Uint32Array(6); crypto.getRandomValues(a); const id = [...a].map(x => "abcdefghijkmnpqrstuvwxyz23456789"[x % 32]).join("");
    cv.nick = n; const r = await sb.auth.signInAnonymously({ options: { data: { username: "convidado-" + id, nickname: n } } });
    if (r.error) { cv.nick = null; m.textContent = /rate|limit|429/i.test(r.error.message + r.error.status) ? "Muitos convidados entraram agora. Tente de novo em alguns minutos." : /disabled/i.test(r.error.message) ? "A entrada de convidados está desligada no momento." : "Não foi possível entrar agora. Confira a internet e tente de novo."; return }
    closeModal();
  } catch (e) { m.textContent = "Não foi possível entrar agora. Confira a internet e tente de novo." }
  finally { cv.busy = false; if (b.isConnected) b.disabled = false }
}

/* ---------- criar a conta mantendo o progresso ---------- */
function cvPede(motivo) {
  if (!ehConv()) return; cv.at = Date.now();
  modal2(`<h2>${motivo ? "Crie sua conta para continuar" : "Criar conta"}</h2><p class="sub">${motivo ? esc(motivo) + " " : ""}Escolha um usuário e uma senha. Seus recordes, moedas e jogos continuam com você.</p>
    <form class="f" id="cv-conta" autocomplete="on"><label>Usuário<span class="inp">${ic("user")}<input type="text" id="cv-user" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="seu_usuario"></span></label>
      <label>Senha${senhaCampo("cv-pass", "mínimo de 6 caracteres")}</label>
      <div class="auth-msg" id="cv-cmsg" role="status" aria-live="polite"></div>
      <div class="acts" style="margin-top:4px"><button type="button" class="btn ghost" data-close2>Agora não</button><button class="btn" id="cv-cgo">Criar conta</button></div></form>`);
  setTimeout(() => { const i = $("#cv-user"); if (i) i.focus() }, 50);
}
async function cvConta() {
  const u = $("#cv-user").value.trim().toLowerCase().replace(/^@/, ""), p = $("#cv-pass").value, m = $("#cv-cmsg"), b = $("#cv-cgo"); if (cv.busy) return;
  if (!/^[a-z0-9._-]{3,30}$/.test(u) || u.startsWith("convidado-")) { m.textContent = u.startsWith("convidado-") ? "Escolha outro usuário." : "Usuário com 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado."; return }
  if (p.length < 6) { m.textContent = "A senha precisa ter pelo menos 6 caracteres."; return }
  cv.busy = true; b.disabled = true; m.textContent = "Criando sua conta…";
  try {
    const uid = user.id, email = emailFor(u);
    const feita = cv.feita === u;   // a conta já foi criada numa tentativa anterior e só faltou entrar
    if (!feita) {
      const t = await sb.rpc("username_taken", { uname: u }); if (!t.error && t.data === true) { m.textContent = "Esse usuário já existe. Escolha outro."; return }
      if (await pwLeaked(p)) { m.textContent = PW_LEAK_MSG; return }
      try { await api("virar_conta", { username: u, password: p, email }) }
      catch (e) {
        if (/fetch|network|send a request|timeout/i.test(e.message)) cv.feita = u;   // a resposta se perdeu: pode ter dado certo, a próxima tentativa confere
        if (!/desconhecida|sem_funcao/i.test(e.message)) { m.textContent = /usuário|senha|convidado/i.test(e.message) ? e.message : "Não foi possível criar a conta agora. Tente de novo."; return }
        const r = await sb.auth.updateUser({ email, password: p, data: { username: u } });   // função "enzola" ainda não atualizada: o próprio Supabase faz a troca
        if (r.error) { m.textContent = /registered|exists/i.test(r.error.message) ? "Esse usuário já existe. Escolha outro." : "Não foi possível criar a conta agora. Tente de novo."; return }
      }
      cv.feita = u;
    }
    // a troca de senha encerra a sessão antiga: entra de novo, sem sair da tela
    const s = await sb.auth.signInWithPassword({ email, password: p });
    if (s.error && /invalid/i.test(s.error.message)) { cv.feita = null; m.textContent = "Não foi possível criar a conta agora. Tente de novo."; return }
    if (s.error) { m.textContent = "Sua conta foi criada, mas a conexão falhou na hora de entrar. Toque em Criar conta de novo."; return }
    cv.feita = null;
    user = s.data.user || user; if (user.id !== uid) return;
    await saveProfile({}); closeModal2(); cvMenu(); render(); if (typeof slRender === "function" && tab === "salas" && sl.open) slRender();
    toast("Conta criada!"); await offerRecoveryCode(true); if (typeof applyInvite === "function") applyInvite();
  } catch (e) { m.textContent = "Não foi possível criar a conta agora. Confira a internet e tente de novo." }
  finally { cv.busy = false; if (b.isConnected) b.disabled = false }
}

/* outra pessoa está como convidada? (o banco só dá esse usuário a convidados) */
const CV_TAG = `<i class="cv-tag">Convidado</i>`, cvEh = p => /^convidado-/.test((p && p.username) || "");

/* ---------- onde o convidado é avisado ---------- */
const CV_MOTIVO = [
  ["[data-hm=newstory],[data-hm=pstory],[data-hm=poststory],[data-hm=slike],[data-hm=srepost],[data-hm=srx]", "Stories são só para quem tem conta."],
  ["[data-ag=wx-story]", "Stories são só para quem tem conta."],
  ["[data-ag=wx-feed],[data-hm=post],[data-hm=cm],[data-hm=like],[data-hm=aurapost],[data-hm=cam],[data-hm=mic]", "Publicar, curtir e comentar é só para quem tem conta."],
  ["[data-fr=newgroup],[data-fr=gcreate],[data-sl=newgroup]", "Criar grupos é só para quem tem conta."],
  ["[data-fr=request],[data-fr=accept],[data-fr=search],[data-fr=chat],[data-fr=poke],[data-fr=suggest],[data-ligar],[data-um=add],[data-um=accept]", "Amigos e mensagens são só para quem tem conta."],
  ["[data-fr=duel],[data-fr=xfgift],[data-fr=xftrade]", "Desafios, presentes e trocas são só para quem tem conta."],
  ["[data-sl^=mrx],[data-sl^=mpick],[data-sl^=mrep],[data-sl=pic]", "No chat do grupo, o convidado só lê."],
  ["[data-act=quick-avatar],[data-act=quick-banner],[data-act=share-profile]", "Foto, banner e perfil público são só para quem tem conta."],
  ["[data-cpk=new],[data-cpk=create]", "Criar campeonatos é só para quem tem conta."],
];
document.addEventListener("click", e => {
  const t = e.target; if (!t.closest) return;
  if (t.closest("#a-guest")) { cvEntrar(); return }
  if (t.closest("[data-cv-conta]")) { e.preventDefault(); if (typeof closeMenus === "function") closeMenus(); cvPede(); return }
  if (t.closest("[data-cv-sair]")) { closeModal2(); pushLogout().catch(() => { }).then(() => sb.auth.signOut()).then(() => { location.hash = "" }); return }
  if (t.closest("[data-cv-link]")) { cvLink(); return }
  if (!ehConv()) return;
  if (t.closest("#logout")) { e.preventDefault(); e.stopImmediatePropagation(); closeMenus(); cvSair(); return }
  for (const [s, m] of CV_MOTIVO) if (t.closest(s)) { e.preventDefault(); e.stopImmediatePropagation(); cvPede(m); return }
}, true);
document.addEventListener("submit", e => { if (e.target.id === "cv-form") { e.preventDefault(); cvEntra() } else if (e.target.id === "cv-conta") { e.preventDefault(); cvConta() } });
function cvSair() {
  modal2(`<h2>Sair apaga seu progresso</h2><p class="sub">Você está como convidado: ao sair, não dá para voltar a esta sessão. Recordes, moedas e jogos são perdidos.</p>
    <div class="acts"><button class="btn ghost" data-cv-sair>Sair mesmo assim</button><button class="btn" data-cv-conta>Criar conta</button></div>`);
}
/* convite de grupo colado à mão (no app instalado, o link abre no navegador) */
function cvLink() {
  const i = $("#cv-link"), c = ((i && i.value) || "").toLowerCase().match(/[a-f0-9]{16}(?![a-f0-9])/); if (!c) { toast("Cole o link do convite do grupo."); return }
  slCvAbre(c[0]);
}
const cvLinkHTML = () => `<div class="panel cv-link"><b>Recebeu um convite de grupo?</b><div class="bar"><input type="text" class="grow" id="cv-link" placeholder="Cole o link aqui" aria-label="Link do convite" autocomplete="off"><button class="btn" data-cv-link>Abrir</button></div></div>`;
const cvFaixa = () => `<div class="cv-faixa"><span>Você está como convidado.</span><button class="link" data-cv-conta>Criar conta e guardar meu progresso</button></div>`;
const cvHome = () => `<div class="panel cv-home"><h2>Oi, ${esc(nick())}!</h2><p class="muted">Você está como convidado. Dá para jogar e entrar nas calls dos seus grupos.</p>
  <div class="cv-acts"><a class="btn" href="#idiomas">${ic("joy")}Jogar minigames</a><a class="btn ghost" href="#salas">${ic("headset")}Grupos e calls</a></div><button class="link" data-cv-conta>Criar conta e guardar meu progresso</button></div>`;
const cvConfig = () => `<section class="panel cfg-sec" id="cfg-conta"><h3>${ic("user")}Conta</h3><div class="cfg-row"><div class="cfg-t"><b>Você está como convidado</b><span>O progresso fica só neste aparelho e é apagado depois de 30 dias sem uso. Com uma conta, você entra de qualquer lugar.</span></div><div class="cfg-c"><button class="btn sm" data-cv-conta>Criar conta</button></div></div></section>`;
function cvMenu() { document.body.classList.toggle("convidado", ehConv()); const b = $("#menu [data-cv-conta]"); if (b) b.hidden = !ehConv() }

/* envio de arquivos: avisa antes de escolher a foto */
for (const f of ["pickAndUpload", "hmUpload", "pkDriveUp"]) {
  const f0 = window[f]; if (typeof f0 !== "function") continue;
  window[f] = async function () { if (!ehConv()) return f0.apply(this, arguments); cvPede("Enviar arquivos é só para quem tem conta."); if (f === "pickAndUpload") return null; throw new Error("Enviar arquivos é só para quem tem conta.") };
}
