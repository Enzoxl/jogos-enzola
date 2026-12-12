/* IA do Enzola — botão flutuante de ajuda + chat com o hipopótamo (função "enzola-ia") */
(function () {
  const HIPPO = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="iaB" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#b9a6f2"/><stop offset="1" stop-color="#7d62d6"/></radialGradient><radialGradient id="iaS" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#e9ddff"/><stop offset="1" stop-color="#bda7f0"/></radialGradient></defs>
<circle cx="50" cy="50" r="50" fill="#d9ccff"/>
<circle cx="24" cy="26" r="9" fill="url(#iaB)"/><circle cx="24" cy="26" r="4.5" fill="#f3b6d4"/><circle cx="76" cy="26" r="9" fill="url(#iaB)"/><circle cx="76" cy="26" r="4.5" fill="#f3b6d4"/>
<ellipse cx="50" cy="52" rx="35" ry="32" stroke="#4a3590" stroke-width="2" fill="url(#iaB)"/>
<ellipse cx="50" cy="66" rx="29" ry="21" fill="url(#iaS)"/>
<ellipse cx="40" cy="62" rx="3.6" ry="4.6" fill="#5a3fa8"/><ellipse cx="60" cy="62" rx="3.6" ry="4.6" fill="#5a3fa8"/>
<path d="M38 74q12 9 24 0" fill="none" stroke="#5a3fa8" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="35" cy="42" r="8" fill="#fff"/><circle cx="65" cy="42" r="8" fill="#fff"/>
<circle cx="36.5" cy="43" r="4.2" fill="#1c1440"/><circle cx="63.5" cy="43" r="4.2" fill="#1c1440"/>
<circle cx="38" cy="41" r="1.5" fill="#fff"/><circle cx="65" cy="41" r="1.5" fill="#fff"/>
<ellipse cx="27" cy="58" rx="5" ry="3" fill="#f59cc2" opacity=".55"/><ellipse cx="73" cy="58" rx="5" ry="3" fill="#f59cc2" opacity=".55"/></svg>`;
  const OI = "Oi! Eu sou o Enzola 🦛 Pode me perguntar ou falar o que quiser!";
  let open = false, busy = false, hist = [], root;
  try { hist = JSON.parse(sessionStorage.getItem("ia-h") || "[]").slice(-14) } catch (e) { }
  const save = () => { try { sessionStorage.setItem("ia-h", JSON.stringify(hist.slice(-14))) } catch (e) { } };
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = s => E(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>");

  function build() {
    root = document.createElement("div"); root.id = "ia-root";
    root.innerHTML = `<button class="ia-fab" type="button" aria-label="Falar com a IA do Enzola"><span class="ia-av">${HIPPO}</span><span class="ia-tip">Precisa de ajuda?</span></button>
<section class="ia-pan" hidden role="dialog" aria-label="Chat com a IA do Enzola"><header><span class="ia-av">${HIPPO}</span><div><b>IA do Enzola</b><small>pergunte qualquer coisa</small></div><button type="button" class="ia-x" aria-label="Fechar">✕</button></header>
<div class="ia-log"></div><form class="ia-f"><input maxlength="500" placeholder="Escreva aqui…" autocomplete="off"><button type="submit" aria-label="Enviar">➤</button></form></section>`;
    document.body.appendChild(root);
    const fab = root.querySelector(".ia-fab"), pan = root.querySelector(".ia-pan"), f = root.querySelector("form"), inp = f.querySelector("input");
    const toggle = v => {
      open = v; pan.hidden = !v; root.classList.toggle("on", v);
      if (v) { paint(); setTimeout(() => inp.focus({ preventScroll: true }), 50) }
    };
    fab.onclick = () => toggle(!open);
    root.querySelector(".ia-x").onclick = () => toggle(false);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && open) toggle(false) });
    const send = async () => {
      const t = inp.value.trim(); if (!t || busy) return;
      inp.value = ""; hist.push({ role: "user", content: t }); save(); paint(); await ask();
    };
    f.onsubmit = e => { e.preventDefault(); send() };
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); send() } });
    f.querySelector("button").onclick = e => { e.preventDefault(); send() };
    setTimeout(() => root.classList.add("tip"), 2500); setTimeout(() => root.classList.remove("tip"), 9000);
  }
  function paint() {
    const log = root.querySelector(".ia-log");
    let h = `<div class="ia-m bot"><span class="ia-av s">${HIPPO}</span><p>${OI}</p></div>`;
    for (const m of hist) h += m.role === "user" ? `<div class="ia-m me"><p>${fmt(m.content)}</p></div>` : `<div class="ia-m bot"><span class="ia-av s">${HIPPO}</span><p>${fmt(m.content)}</p></div>`;
    if (busy) h += `<div class="ia-m bot"><span class="ia-av s">${HIPPO}</span><p class="ia-dots"><i></i><i></i><i></i></p></div>`;
    log.innerHTML = h; log.scrollTop = log.scrollHeight;
  }
  async function ask() {
    busy = true; paint();
    let out;
    try {
      if (typeof user === "undefined" || !user || typeof sb === "undefined" || !sb) throw { code: "login" };
      const { data, error } = await sb.functions.invoke("enzola-ia", { body: { messages: hist.filter(m => !m.err).slice(-12) } });
      if (error) { let c = "falha"; try { c = (await error.context.json()).error || c } catch (e) { } throw { code: c } }
      out = data && data.text || "…";
    } catch (e) {
      const c = e && e.code;
      out = c === "login" ? "Entra na sua conta pra a gente conversar 🦛"
        : c === "sem_chave" || c === "chave_invalida" ? "Zzz… ainda estou dormindo 😴🦛 A IA do Enzola ainda não foi ligada, mas já já eu acordo e a gente conversa. Volta aqui em breve!"
        : c === "calma" ? "Calma, tô lendo suas mensagens! Espera uns segundinhos e manda de novo."
        : "Deu um tilt aqui e não consegui responder. Tenta de novo daqui a pouco.";
      busy = false; hist = hist.filter(m => !m.err); hist.push({ role: "assistant", content: out, err: 1 }); paint();
      return;
    }
    busy = false; hist.push({ role: "assistant", content: out }); save(); paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
