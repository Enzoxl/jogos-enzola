/* Jogos Enzola — capa (hero) da aba Jogos: mosaico das capas da biblioteca, resumo da coleção e "jogando agora".
   No modo Esportes vira um estádio. Só visual: os dados vêm de `games` (app.js). */
(function () {
  let last = "";
  function vgHTML() {
    const list = (typeof games !== "undefined" && games) || [], withCover = list.filter(g => g.cover_url);
    const fin = list.filter(g => g.status === "Finalizado").length, play = list.filter(g => g.status === "Jogando");
    const hrs = Math.round(list.reduce((a, g) => a + (+g.hours || 0), 0));
    const pic = (withCover.length ? withCover : []).slice(0, 18);
    const bg = pic.length ? pic.concat(pic).slice(0, 18).map(g => `<img src="${esc(g.cover_url)}" alt="" referrerpolicy="no-referrer" decoding="async">`).join("") : "";
    const fan = (play.length ? play : list.filter(g => g.status === "Finalizado")).filter(g => g.cover_url).slice(0, 3);
    const name = typeof nick === "function" ? nick() : "";
    return {
      bg, cls: "vg",
      in: `<div class="jgh-txt"><small>Minha coleção</small><h2>${name ? `E aí, ${esc(name)}!` : "Sua coleção"} <span class="jgh-wave">🎮</span></h2>
        <div class="jgh-stats"><span><b>${list.length}</b> ${list.length === 1 ? "jogo" : "jogos"}</span><span><b>${fin}</b> zerados</span><span><b>${hrs >= 1000 ? (hrs / 1000).toFixed(1).replace(".", ",") + " mil" : hrs}</b> horas</span>${play.length ? `<span><b>${play.length}</b> jogando</span>` : ""}</div></div>
        ${fan.length ? `<div class="jgh-fan" aria-label="Jogando agora"><small>${play.length ? "Jogando agora" : "Zerados"}</small><div>${fan.map((g, i) => `<button class="jgh-cv" style="--i:${i - (fan.length - 1) / 2}" data-open="${g.id}" title="${esc(g.name)}"><img src="${esc(g.cover_url)}" alt="${esc(g.name)}" referrerpolicy="no-referrer"></button>`).join("")}</div></div>` : ""}`,
    };
  }
  function spHTML() {
    return {
      bg: `<i class="jgh-pitch"></i><i class="jgh-lights"></i><i class="jgh-lights r"></i>`, cls: "sp",
      in: `<div class="jgh-txt"><small>Arena Enzola</small><h2>Esportes <span class="jgh-wave">🏆</span></h2>
        <div class="jgh-stats"><span>⚽ Futebol</span><span>🏎️ Fórmula 1</span><span>🎯 Palpites valendo moedas</span></div></div>
        <div class="jgh-ball" aria-hidden="true">⚽</div>`,
    };
  }
  window.jgHero = function (tab) {
    const h = $("#jg-hero"), bg = $("#jgh-bg"), inn = $("#jgh-in"); if (!h || !bg || !inn) return;
    const d = tab === "esportes" ? spHTML() : vgHTML();
    h.classList.toggle("sp", d.cls === "sp"); h.classList.toggle("vg", d.cls === "vg");
    const sig = d.cls + "|" + d.bg.length + "|" + d.in;
    if (sig === last) return; last = sig;
    bg.innerHTML = d.bg; inn.innerHTML = d.in;
  };
  /* quando a biblioteca carrega ou muda, atualiza a capa */
  if (typeof renderCatalog === "function") { const o = renderCatalog; renderCatalog = function () { const r = o.apply(this, arguments); const h = $("#jg-hero"); if (h && !h.hidden && !h.classList.contains("sp")) jgHero("catalogo"); return r } }
})();
