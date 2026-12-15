/* ===== Lupa: além de jogos, acha minigames, ferramentas, pessoas e partes do site ===== */
const GS_PAGES = [
  ["inicio", "🏠", "Feed / Início", "publicações stories aura termo missões"], ["catalogo", "🎮", "Meu catálogo", "jogos zerados biblioteca nota"],
  ["desejos", "💸", "Lista de desejos", "preços promoção comprar"], ["tier", "🏆", "Tier list", "ranking s a b c d"], ["galeria", "🖼️", "Galeria", "capas imagem"],
  ["minigames", "🕹️", "Minigames", "jogos moedas arcade"], ["grupos", "💬", "Grupos e chamadas", "amigos chat call voz música"],
  ["ferramentas", "🧰", "Ferramentas", "drive docs editor conversor calculadora"], ["pc", "🖥️", "Montador de PC", "peças fps placa de vídeo processador"],
  ["perfil", "👤", "Meu perfil", "avatar bio favoritos"], ["config", "⚙️", "Configurações", "senha tema privacidade notificações trailer tour"],
  ["trocas", "🔁", "Trocas do álbum", "figurinhas presente"],
];
function gsSite(q) {
  const n = norm(q), has = x => x && norm(x).includes(n);
  const rank = (list, name, extra, k) => list.map(x => [has(name(x)) ? (norm(name(x)).startsWith(n) ? 0 : 1) : extra(x).some(has) ? 2 : 9, x]).filter(r => r[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, k).map(r => r[1]);
  const out = [];
  if (typeof fr !== "undefined" && fr.profs) rank(Object.values(fr.profs).filter(p => p && p.user_id), p => p.nickname || p.username, p => [p.username], 3).forEach(p => out.push(["amigo/" + p.user_id, null, pName(p), "@" + (p.username || "") + (typeof isFriend === "function" && isFriend(p.user_id) ? " · amigo" : ""), p.avatar || null]));
  if (typeof HUB !== "undefined") rank(HUB, g => g.name, g => [g.d, g.id], 4).forEach(g => out.push(["minigames/" + g.id, g.e, g.name, "Minigame"]));
  if (typeof PK_TOOLS !== "undefined") rank(PK_TOOLS, t => t.n, t => [t.d, t.id], 2).forEach(t => out.push(["pacote/" + t.id, t.e, t.n, "Ferramenta"]));
  rank(GS_PAGES, p => p[2], p => [p[3]], 2).forEach(p => out.push([p[0], p[1], p[2], "Parte do site"]));
  return out;
}
function gsSiteHTML(q) {
  const l = gsSite(q); if (!l.length) return "";
  return `<p class="gs-h">No site</p>${l.map(([go, e, t, m, av]) => `<button class="gs-item" data-gs-go="${esc(go)}" role="option"><span class="gs-img gs-emo">${av !== undefined ? `<span class="av xs">${avatar(av)}</span>` : e}</span><span class="gs-t"><b>${esc(t)}</b><small>${esc(m)}</small></span></button>`).join("")}`;
}
(function () {
  const o = window.runGlobalSearch; if (typeof o !== "function") return;
  window.runGlobalSearch = function (q) {
    const p = o.apply(this, arguments);
    const box = $("#gs-res"); if (box && !box.querySelector(".gs-site")) { const d = document.createElement("div"); d.className = "gs-site"; d.innerHTML = gsSiteHTML(q); if (d.innerHTML) box.prepend(d) }
    Promise.resolve(p).then(() => { gsItems = $$("#gs-res .gs-item") }, () => { });
    return p;
  };
  const oo = window.openGlobalSearch;
  if (typeof oo === "function") window.openGlobalSearch = function () { const r = oo.apply(this, arguments); const i = $("#gs-q"); if (i) i.placeholder = "Jogos, minigames, pessoas, ferramentas…"; const t = $("#gs-res .gs-tip"); if (t) t.textContent = "Busque um jogo, um minigame, um amigo ou uma parte do site."; return r };
})();
