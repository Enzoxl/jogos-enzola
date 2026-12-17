/* Ferramentas — Montador de PC (antes ficava em Jogos). Usa os mesmos arquivos pc.js, pc-arte.js e pc3d.js,
   desenhando dentro de um <div id="pc"> na área da ferramenta. */
(function () {
  PK.pc = {
    async mount(el) {
      el.innerHTML = `<div id="pc"></div>`;
      try { for (const f of ["pc.js", "pc-arte.js", "pc3d.js"]) await loadJs(f) } catch (e) { el.innerHTML = `<p class="muted pk-err">Não consegui abrir agora. Confira a internet e tente de novo.</p>`; return }
      if ($("#pc") && typeof pcRender === "function") pcRender();
    },
    stop() { try { if (typeof pcaStop === "function") pcaStop(true) } catch (e) { } },
  };
})();
