/* Jogos Enzola — minigames em tela cheia.
   Quando a pessoa abre um jogo da aba "Outros jogos", ele ocupa a tela inteira (fundo artístico próprio de cada jogo).
   A marcação fica em <body data-ar-game="id">; o CSS faz o resto. Esc volta para a lista. */
(function () {
  const sync = () => {
    const on = typeof mgTab !== "undefined" && mgTab === "arcade" && typeof arSel !== "undefined" && arSel && location.hash.replace("#", "").split("/")[0] === "idiomas";
    if (on) document.body.dataset.arGame = arSel; else delete document.body.dataset.arGame;
  };
  if (typeof renderLingo === "function") {
    const orig = renderLingo;
    renderLingo = function () { sync(); const r = orig.apply(this, arguments); sync(); return r };
  }
  addEventListener("hashchange", sync);
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !document.body.dataset.arGame) return;
    if (document.querySelector(".modal:not([hidden]), .rc-modal, .mback")) return;
    const b = document.querySelector('[data-ar="back"]'); if (b) b.click();
  });
  window.arFullSync = sync;
})();
