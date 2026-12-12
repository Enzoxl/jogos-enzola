/* Jogos Enzola — minigames em tela cheia.
   Quando a pessoa abre um jogo da aba "Outros jogos", ele ocupa a tela inteira (fundo artístico próprio de cada jogo).
   A marcação fica em <body data-ar-game="id">; o CSS faz o resto. Esc volta para a lista. */
(function () {
  const sync = () => {
    const here = location.hash.replace("#", "").split("/")[0] === "idiomas", pet = typeof mgTab !== "undefined" && mgTab === "pet" && here;
    const on = pet || (typeof mgTab !== "undefined" && mgTab === "arcade" && typeof arSel !== "undefined" && arSel && here);
    if (on) document.body.dataset.arGame = pet ? "pet" : arSel; else delete document.body.dataset.arGame;
    fsBtn();
  };
  if (typeof renderLingo === "function") {
    const orig = renderLingo;
    renderLingo = function () { sync(); const r = orig.apply(this, arguments); sync(); return r };
  }
  /* botão para a tela cheia de verdade do navegador (some do jogo as barras do navegador); não existe no iPhone */
  const canFs = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function fsBtn() {
    let b = document.getElementById("ar-fs");
    if (!canFs) return;
    if (!b) { b = document.createElement("button"); b.id = "ar-fs"; b.type = "button"; b.addEventListener("click", () => { try { fsOn() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement) } catch (e) { } }); document.body.appendChild(b) }
    b.hidden = !document.body.dataset.arGame; b.textContent = fsOn() ? "🗗" : "⛶"; b.title = b.ariaLabel = fsOn() ? "Sair da tela cheia" : "Tela cheia";
  }
  document.addEventListener("fullscreenchange", fsBtn); document.addEventListener("webkitfullscreenchange", fsBtn);
  addEventListener("hashchange", sync);
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !document.body.dataset.arGame) return;
    if (document.querySelector(".modal:not([hidden]), .rc-modal, .mback")) return;
    const b = document.querySelector('[data-ar="back"], [data-pt="exit"]'); if (b) b.click();
  });
  window.arFullSync = sync;
})();
