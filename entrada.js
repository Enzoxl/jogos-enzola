/* Jogos Enzola — tela de entrada: entrar, criar conta e "bem-vindo de volta".
   Convidado fica em convidado.js; recuperar a senha, em extras.js; o enfeite das datas comemorativas, em eventos.js. */
const PW_LEAK_MSG = "Essa senha é muito comum e já apareceu em vazamentos na internet. Escolha outra.";
const USER_RE = /^[a-z0-9._-]{3,30}$/, USER_MSG = "Use de 3 a 30 letras, números, ponto, hífen ou sublinhado.";
let authMode = "login", authBusy = false, availT = 0, newSignup = false;

/* arruma o usuário enquanto a pessoa digita: "João Silva" vira "joao.silva" */
const userLimpa = s => s.trimStart().replace(/^@/, "").split("@")[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, ".").replace(/[^a-z0-9._-]/g, "").replace(/\.{2,}/g, ".").slice(0, 30);
const userLido = () => userLimpa($("#a-email").value.trim());

/* ---------- mensagens: o erro aparece embaixo do campo errado; o resto, em cima do botão ---------- */
function authMsg(t, campo, tipo) {
  for (const [i, e] of [["#a-email", "#e-user"], ["#a-pass", "#e-pass"], ["#a-pass2", "#e-pass2"]]) { const aqui = campo === i; $(e).textContent = aqui ? t : ""; $(e).hidden = !aqui; $(i).closest(".inp").classList.toggle("bad", aqui); if (aqui) $(i).setAttribute("aria-invalid", "true"); else $(i).removeAttribute("aria-invalid") }
  const m = $("#auth-msg"); m.className = "auth-msg" + (tipo ? " " + tipo : ""); m.textContent = campo ? "" : t || "";
  if (campo) { if (campo === "#a-email") $("#a-avail").hidden = true; $(campo).focus() }
}
/* o que aconteceu de verdade: sem internet, tentativas demais, servidor fora do ar… (nunca o texto técnico) */
function authErro(e) {
  const t = String((e && e.message) || e || ""), s = (e && e.status) || 0;
  if (navigator.onLine === false || /failed to fetch|networkerror|network request|load failed|fetch failed|timeout|aborted/i.test(t)) return "Sem conexão agora. Confira a internet e tente de novo.";
  if (s === 429 || /rate limit|too many|security purposes/i.test(t)) return "Foram muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
  if (/signups? not allowed|signup.*disabled|not confirmed/i.test(t)) return "A criação de contas está pausada no momento. Avise o @movimento.enzola no Instagram.";
  if (/banned/i.test(t)) return "Esta conta está suspensa.";
  return "O site não respondeu agora. Tente de novo em alguns instantes.";
}
const authInvalida = e => /invalid login|invalid_credentials|invalid grant/i.test(((e && e.message) || "") + ((e && e.code) || ""));

/* ---------- entrar ou criar conta ---------- */
function setAuthMode(mode, foco) {
  authMode = mode === "signup" ? "signup" : "login"; const s = authMode === "signup";
  for (const b of $$("[data-auth-tab]")) b.setAttribute("aria-selected", String(b.dataset.authTab === authMode));
  $("#auth-form").dataset.mode = authMode; $("#a-login").textContent = s ? "Criar minha conta" : "Entrar";
  $("#f-pass2").hidden = !s; $("#a-forca").hidden = true; $("#a-forgot").hidden = s; $("#a-fine").hidden = !s;
  $("#a-pass").autocomplete = s ? "new-password" : "current-password"; $("#a-pass").placeholder = s ? "mínimo de 6 caracteres" : "sua senha"; $("#a-pass2").value = "";
  authMsg(""); const av = $("#a-avail"); av.hidden = true; av.textContent = "";
  if (typeof cvBotao === "function") cvBotao(); voltaMostra(); if (s) { forca(); checkAvail() }
  if (foco && matchMedia("(pointer:fine)").matches) $(s || !$("#a-email").value ? "#a-email" : "#a-pass").focus({ preventScroll: true });   // no celular o teclado só abre quando a pessoa toca no campo
}
function checkAvail() {
  clearTimeout(availT); const av = $("#a-avail"); if (authMode !== "signup" || !sb) return;
  const u = userLido(); if (!u) { av.hidden = true; return }
  av.hidden = false;
  if (!USER_RE.test(u)) { av.className = "avail bad"; av.textContent = USER_MSG; return }
  if (u.startsWith("convidado-")) { av.className = "avail bad"; av.textContent = "Nomes com “convidado-” são reservados. Escolha outro."; return }
  av.className = "avail"; av.textContent = "Verificando…";
  availT = setTimeout(async () => {
    let t; try { t = await sb.rpc("username_taken", { uname: u }) } catch (e) { t = { error: e } }
    if (userLido() !== u || authMode !== "signup") return;
    if (t.error) { av.hidden = true; return }
    av.className = "avail " + (t.data ? "bad" : "bom"); av.textContent = t.data ? `@${u} já existe. Escolha outro.` : `@${u} está disponível.`;
  }, 400);
}
function forca() {
  const v = $("#a-pass").value, b = $("#a-forca"); b.hidden = authMode !== "signup" || !v; if (b.hidden || typeof pwScore !== "function") return;
  const s = v.length < 6 ? 0 : Math.max(1, pwScore(v)); b.querySelector(".pwmeter").className = "pwmeter s" + s;
  b.querySelector("small").textContent = v.length < 6 ? `Faltam ${6 - v.length} ${v.length === 5 ? "caractere" : "caracteres"}` : ["", "Senha fraca", "Senha razoável", "Senha boa", "Senha forte"][s];
}
async function signInUser(u, pass) {
  let r = await sb.auth.signInWithPassword({ email: emailFor(u), password: pass });
  const antigo = u + "@gmail.com"; if (!r.error || !authInvalida(r.error) || emailFor(u) === antigo) return r;
  // conta das antigas? pergunta antes, para uma senha errada não contar como duas tentativas
  const a = await sb.rpc("conta_antiga", { uname: u }).then(x => x, () => ({ error: 1 })); if (!a.error && a.data === false) return r;
  return sb.auth.signInWithPassword({ email: antigo, password: pass });
}
async function doAuth(signup) {
  if (authBusy) return;
  if (!sb) { authMsg("O site não terminou de carregar. Confira a internet: vamos tentar de novo."); setTimeout(() => location.reload(), 1600); return }
  const u = userLido(), pass = $("#a-pass").value; $("#a-email").value = u; $("#a-pass").type = $("#a-pass2").type = "password"; $$("#auth-form [data-ver]").forEach(b => { b.textContent = "Mostrar"; b.setAttribute("aria-pressed", "false") });
  if (!u) return authMsg("Digite o seu usuário.", "#a-email");
  if (!USER_RE.test(u)) return authMsg(USER_MSG, "#a-email");
  if (signup && u.startsWith("convidado-")) return authMsg("Nomes com “convidado-” são reservados. Escolha outro.", "#a-email");
  if (!pass) return authMsg("Digite a sua senha.", "#a-pass");
  if (signup && pass.length < 6) return authMsg("A senha precisa ter pelo menos 6 caracteres.", "#a-pass");
  if (signup && pass !== $("#a-pass2").value) return authMsg("As duas senhas não são iguais.", "#a-pass2");
  authBusy = true; const b = $("#a-login"), txt = b.textContent; b.disabled = true; b.textContent = signup ? "Criando sua conta…" : "Entrando…"; authMsg("");
  try {
    if (signup) {
      const t = await sb.rpc("username_taken", { uname: u });
      if (!t.error && t.data === true) return authMsg("Esse usuário já existe. Escolha outro.", "#a-email");
      if (await pwLeaked(pass)) return authMsg(PW_LEAK_MSG, "#a-pass");
      newSignup = true; const r = await sb.auth.signUp({ email: emailFor(u), password: pass });
      if (r.error) { newSignup = false; if (/registered|exists/i.test(r.error.message)) return authMsg("Esse usuário já existe. Escolha outro.", "#a-email"); if (/password/i.test(r.error.message)) return authMsg("Essa senha não foi aceita. Escolha uma mais forte.", "#a-pass"); return authMsg(authErro(r.error)) }
      if (!r.data.session) { newSignup = false; return authMsg("Sua conta foi criada, mas não conseguimos entrar agora. Avise o @movimento.enzola no Instagram.") }
      return;
    }
    const r = await signInUser(u, pass); if (!r.error) return;
    if (!authInvalida(r.error)) return authMsg(authErro(r.error));
    const t = await sb.rpc("username_taken", { uname: u });
    if (!t.error && t.data === false) return authMsg("Não encontramos esse usuário. Confira ou toque em Criar conta.", "#a-email");
    authMsg("Senha incorreta. Tente de novo ou toque em Esqueci minha senha.", "#a-pass"); $("#a-pass").select();
  } catch (e) { newSignup = false; authMsg(authErro(e)) }
  finally { authBusy = false; b.disabled = false; b.textContent = txt }
}

/* ---------- "bem-vindo de volta": o último usuário deste aparelho (nunca a senha) ---------- */
const voltaLe = () => { const v = lsGet("ult-user"); return v && USER_RE.test(v.u || "") ? v : null };
function voltaGuarda() { if (user && profile && !(typeof ehConv === "function" && ehConv())) lsSet("ult-user", { u: uname(), n: String(profile.nickname || "").slice(0, 40), a: profile.avatar || "" }) }
function voltaMostra() {
  const v = authMode === "login" ? voltaLe() : null, b = $("#a-volta"); b.hidden = !v; $("#f-user").hidden = !!v; if (!v) return;
  $("#a-email").value = v.u; b.innerHTML = `<span class="av">${avatar(v.a)}</span><span class="a-vt"><small>Bem-vindo de volta</small><b>${esc(v.n || v.u)}</b><small>@${esc(v.u)}</small></span><button type="button" class="link" data-auth-outra>Trocar de conta</button>`;
}
/* a página de entrada não abriu porque a biblioteca do banco não carregou: oferece tentar de novo */
function authSemBanco() { showAuth(true, "Não foi possível carregar o site. Confira a internet e toque em Entrar para tentar de novo.") }

$("#auth-form").addEventListener("submit", e => { e.preventDefault(); doAuth(authMode === "signup") });
$("#auth-form").addEventListener("click", e => {
  const t = e.target.closest("[data-auth-tab]"); if (t) { if (t.dataset.authTab !== authMode && !authBusy) setAuthMode(t.dataset.authTab, true); return }
  if (e.target.closest("[data-auth-outra]")) { try { localStorage.removeItem("ult-user") } catch (er) { } $("#a-email").value = $("#a-pass").value = ""; voltaMostra(); authMsg(""); $("#a-email").focus() }
});
$(".a-tabs").addEventListener("keydown", e => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; setAuthMode(authMode === "login" ? "signup" : "login"); $(`[data-auth-tab="${authMode}"]`).focus() });
$("#a-email").addEventListener("input", e => {
  const i = e.target; if (!e.isComposing) { const n = userLimpa(i.value); if (n !== i.value) { const p = userLimpa(i.value.slice(0, i.selectionStart)).length; i.value = n; try { i.setSelectionRange(p, p) } catch (er) { } } }
  if (i.hasAttribute("aria-invalid")) authMsg(""); checkAvail();
});
for (const id of ["#a-pass", "#a-pass2"]) {
  $(id).addEventListener("input", () => { if ($(id).hasAttribute("aria-invalid")) authMsg(""); if (id === "#a-pass") forca() });
  for (const ev of ["keydown", "keyup"]) $(id).addEventListener(ev, e => { if (e.getModifierState) $("#a-caps").hidden = !e.getModifierState("CapsLock") });
  $(id).addEventListener("blur", () => { $("#a-caps").hidden = true });
}
voltaMostra();
