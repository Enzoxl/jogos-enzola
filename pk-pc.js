/* Ferramentas — Montador de PC (antes ficava em Jogos). Usa os mesmos arquivos pc.js, pc-arte.js e pc3d.js,
   desenhando dentro de um <div id="pc"> na área da ferramenta. */
(function () {
  PK.pc = {
    async mount(el, sub) {
      el.innerHTML = `<div id="pc"></div>`;
      try { for (const f of ["pc.js", "pc-arte.js", "pc3d.js"]) await loadJs(f) } catch (e) { el.innerHTML = `<p class="muted pk-err">Não consegui abrir agora. Confira a internet e tente de novo.</p>`; return }
      if (!$("#pc") || typeof pcRender !== "function") return; pcLoad(); pcB.passo = false; if (!["pecas", "desempenho", "gt", "orcamento", "montagem", "monts"].includes(pcB.tab)) pcB.tab = "pecas"; pcRender();
      const b = /^m\//.test(sub || "") ? pcDoLink(sub.slice(2)) : null; if (b) { history.replaceState(null, "", "#pacote/pc"); if (await pkConfirm("Abrir a montagem recebida?", `${pcBRL(pcTotal(b))}, nota ${pcScores(b).game} em jogos. A sua montagem atual vai para Minhas montagens.`, "Abrir")) { pcMLoad(); if (Object.keys(pcB.b).length) { pcM.L.unshift({ id: Math.random().toString(36).slice(2, 10), n: "Minha montagem anterior", b: { ...pcB.b }, at: Date.now() }); pcMSave() } pcB.b = b; pcB.tab = "pecas"; pcSave(); pcRender() } }
    },
    stop() { try { if (typeof pcaStop === "function") pcaStop(true) } catch (e) { } },
  };
})();
