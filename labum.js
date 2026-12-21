/* Jogos Enzola — anúncio do LABUM Awards (estilo anúncio de jogo online, como no Free Fire).
   Aparece logo depois de entrar no site (botão "Entrar" da tela de abertura ou login), no máximo 1 vez por dia
   em cada aparelho. Contagem regressiva antes de liberar o X; "Votar agora" abre o site da premiação.
   Para desligar ou trocar depois da premiação: mude LB_AD abaixo. */
const LB_AD = { on: false, url: "https://labumawards.vercel.app/", until: "2027-02-01", secs: 5, vote: "2026-12-19T00:00:00-03:00" };   // vote: começo do dia da votação (contagem regressiva)
function lbCount() {
  const ms = new Date(LB_AD.vote) - Date.now(), day = ms <= 0 && ms > -864e5;
  if (ms <= 0) return day ? `<div class="lbad-cd today"><b>🗳️ É HOJE!</b><span>A votação está aberta</span></div>` : "";
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60, p = n => String(n).padStart(2, "0");
  return `<div class="lbad-cd"><small>A votação começa dia 19/12 em</small><div class="lbad-cdn"><span><b>${d}</b><i>dia${d === 1 ? "" : "s"}</i></span><span><b>${p(h)}</b><i>horas</i></span><span><b>${p(m)}</b><i>min</i></span><span><b>${p(s)}</b><i>seg</i></span></div></div>`;
}
function lbAdMaybe() {
  if (!LB_AD.on || new Date() >= new Date(LB_AD.until)) return;
  if (typeof user === "undefined" || !user || document.getElementById("welcome") || document.getElementById("lbad")) return;
  if (document.getElementById("app") && document.getElementById("app").hidden) return;
  const k = "lbad:" + new Date().toLocaleDateString("sv-SE");
  try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1") } catch (e) { }
  lbAdShow();
}
function lbAdShow() {
  const d = document.createElement("div"); d.id = "lbad"; d.className = "lbad"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "lbad-t");
  const conf = Array.from({ length: 26 }, (_, i) => `<i style="--l:${(Math.random() * 100).toFixed(1)}%;--d:${(-Math.random() * 6).toFixed(2)}s;--t:${(4 + Math.random() * 4).toFixed(2)}s;--c:${["#facc15", "#fde68a", "#f59e0b", "#fff", "#eab308"][i % 5]};--r:${Math.round(Math.random() * 360)}deg"></i>`).join("");
  d.innerHTML = `<div class="lbad-card">
    <div class="lbad-fx" aria-hidden="true"><span class="lbad-rays"></span><span class="lbad-spot l"></span><span class="lbad-spot r"></span><div class="lbad-conf">${conf}</div></div>
    <span class="lbad-tag">ANÚNCIO</span>
    <button class="lbad-x" id="lbad-x" disabled aria-label="Fechar o anúncio (aguarde)"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" class="bg"/><circle cx="18" cy="18" r="15.5" class="fg" style="animation-duration:${LB_AD.secs}s"/></svg><b id="lbad-n">${LB_AD.secs}</b><i>✕</i></button>
    <div class="lbad-body">
      <div class="lbad-logo"><img src="patrocinadores/labum.png" alt="LABUM"></div>
      <p class="lbad-pre">A premiação oficial da turma</p>
      <h2 id="lbad-t"><span>LABUM</span><b>AWARDS</b><em>2026</em></h2>
      <div class="lbad-trophy" aria-hidden="true">🏆</div>
      <div id="lbad-cd">${lbCount()}</div>
      <ul class="lbad-list"><li>🗳️ <b>Votação dia 19/12</b> — escolha os melhores do ano</li><li>🎭 Categorias para todo mundo da turma</li><li>✨ Resultado revelado na grande noite</li></ul>
      <a class="lbad-cta" href="${LB_AD.url}" target="_blank" rel="noopener" id="lbad-go">Votar agora <span aria-hidden="true">→</span></a>
      <small class="lbad-url">labumawards.vercel.app</small>
    </div></div>`;
  document.body.appendChild(d); document.documentElement.classList.add("lbad-on");
  let n = LB_AD.secs; const x = d.querySelector("#lbad-x"), nn = d.querySelector("#lbad-n");
  const cdT = setInterval(() => { const c = d.querySelector("#lbad-cd"); if (c) c.innerHTML = lbCount() }, 1000);
  const t = setInterval(() => { n--; if (n > 0) { nn.textContent = n; return } clearInterval(t); x.disabled = false; x.classList.add("on"); x.setAttribute("aria-label", "Fechar o anúncio"); x.focus({ preventScroll: true }) }, 1000);
  const close = () => { clearInterval(t); clearInterval(cdT); d.classList.add("out"); document.documentElement.classList.remove("lbad-on"); setTimeout(() => d.remove(), 320); document.removeEventListener("keydown", key) };
  const key = e => { if (e.key === "Escape" && !x.disabled) close() };
  document.addEventListener("keydown", key);
  x.addEventListener("click", () => { if (!x.disabled) close() });
  d.querySelector("#lbad-go").addEventListener("click", () => setTimeout(close, 300));
  window.lbAdClose = force => { if (force || !x.disabled) close() };
}
