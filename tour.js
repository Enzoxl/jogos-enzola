/* ===== Tour de boas-vindas (5 telas com o hipopótamo) ===== */
const TOUR = [
  { e: "👋", t: "Bem-vindo ao Movimento Enzola!", d: "Aqui é a casa da Labum: feed, stories, jogos, grupos e muito mais. Em 5 passos você já sabe se virar.", go: "inicio", c: "#7c3aed" },
  { e: "🎮", t: "Seu catálogo de jogos", d: "Guarde o que você zerou, dê nota, monte tier lists e acompanhe a lista de desejos com preços.", go: "catalogo", c: "#2563eb" },
  { e: "🕹️", t: "Minigames e moedas", d: "Mais de 30 jogos para jogar sozinho ou com amigos. Ganhe moedas, complete o álbum de figurinhas e desbloqueie skins do Enzola.", go: "idiomas", c: "#db2777" },
  { e: "💬", t: "Grupos e chamadas", d: "Converse, entre em call, ouça música junto e veja quem está online. Adicione amigos pelo @usuário.", go: "salas", c: "#059669" },
  { e: "🧰", t: "Ferramentas e ajustes", d: "Editor de fotos, conversor, calculadora, Drive e mais. Em Configurações você muda tema, privacidade e notificações.", go: "pacote", c: "#d97706" },
];
const tour = { i: 0 };
function tourDone() {
  try { lsSet("tour-ok:" + (user ? user.id : "x"), 1) } catch (e) { }
  if (profile && !(profile.settings || {}).tour) { profile.settings = { ...(profile.settings || {}), tour: 1 }; try { if (typeof saveProfile === "function" && sb) saveProfile({ settings: profile.settings }) } catch (e) { } }
}
function tourClose(done) { const b = $("#tour-ovl"); if (b) b.remove(); document.documentElement.classList.remove("lg-open"); if (done) tourDone() }
function tourPaint() {
  const s = TOUR[tour.i], last = tour.i === TOUR.length - 1;
  let b = $("#tour-ovl"); if (!b) { b = document.createElement("div"); b.id = "tour-ovl"; b.className = "tour-ovl"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Tour de boas-vindas"); document.body.append(b); document.documentElement.classList.add("lg-open") }
  b.innerHTML = `<div class="tour-box" style="--tc:${s.c}">
    <button class="tour-skip" data-tourx>Pular</button>
    <div class="tour-art"><img src="hipopotamo.webp" alt="" class="tour-hippo"><span class="tour-e">${s.e}</span></div>
    <div class="tour-step">${tour.i + 1} de ${TOUR.length}</div>
    <h2>${esc(s.t)}</h2><p>${esc(s.d)}</p>
    <div class="tour-dots">${TOUR.map((_, j) => `<i class="${j === tour.i ? "on" : ""}"></i>`).join("")}</div>
    <div class="tour-act">${tour.i ? `<button class="btn ghost" data-tourb>Voltar</button>` : `<span></span>`}${last ? `<button class="btn" data-tourend>Bora! 🦛</button>` : `<button class="btn" data-tourn>Próximo</button>`}</div>
    ${last ? `<button class="tour-trl" data-tourtrl>▶ Ver o trailer de 48 s</button>` : ""}
  </div>`;
  const nb = b.querySelector("[data-tourn],[data-tourend]"); if (nb) nb.focus({ preventScroll: true });
}
function tourStart() { tour.i = 0; tourPaint() }
/* aparece uma vez para contas novas (até 14 dias) */
function tourMaybe() {
  if (!user || !loaded || $("#tour-ovl") || ehConv()) return;
  if ((profile && (profile.settings || {}).tour) || lsGet("tour-ok:" + user.id)) return;
  const age = user.created_at ? Date.now() - new Date(user.created_at).getTime() : 0;
  if (!user.created_at || age > 14 * 864e5) { tourDone(); return }
  tourStart();
}
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-tour],[data-tourx],[data-tourn],[data-tourb],[data-tourend],[data-tourtrl]"); if (!t) return;
  if (t.hasAttribute("data-tour")) { e.preventDefault(); tourStart() }
  else if (t.hasAttribute("data-tourx")) tourClose(true);
  else if (t.hasAttribute("data-tourn")) { tour.i = Math.min(TOUR.length - 1, tour.i + 1); tourPaint() }
  else if (t.hasAttribute("data-tourb")) { tour.i = Math.max(0, tour.i - 1); tourPaint() }
  else if (t.hasAttribute("data-tourend")) { tourClose(true); location.hash = "inicio" }
  else if (t.hasAttribute("data-tourtrl")) { tourClose(true); if (typeof trailerOpen === "function") trailerOpen() }
});
document.addEventListener("keydown", e => {
  if (!$("#tour-ovl")) return;
  if (e.key === "Escape") tourClose(true);
  else if (e.key === "ArrowRight" && tour.i < TOUR.length - 1) { tour.i++; tourPaint() }
  else if (e.key === "ArrowLeft" && tour.i > 0) { tour.i--; tourPaint() }
});
