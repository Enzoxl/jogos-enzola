/* ===== Lupa: além de jogos, acha minigames, ferramentas, pessoas e partes do site ===== */
const GS_PAGES = [
  ["inicio", "🏠", "Feed / Início", "publicações stories aura termo missões"], ["catalogo", "🎮", "Meu catálogo", "jogos zerados biblioteca nota"],
  ["desejos", "💸", "Lista de desejos", "preços promoção comprar"], ["tier", "🏆", "Tier list", "ranking s a b c d"], ["galeria", "🖼️", "Galeria", "capas imagem"],
  ["minigames", "🕹️", "Minigames", "jogos moedas arcade"], ["grupos", "💬", "Grupos e chamadas", "amigos chat call voz música"],
  ["ferramentas", "🧰", "Ferramentas", "drive docs editor conversor calculadora"], ["pacote/bank", "🏦", "Enzola Bank", "banco moedas saldo extrato pix cripto cartão investir"], ["pacote/estudo", "📚", "Matérias pra Estudo", "aulas escola estudar matemática português história geografia ciências inglês enem"], ["pacote/pc", "🖥️", "Montador de PC", "peças fps placa de vídeo processador computador"], ["esportes", "⚽", "Esportes", "futebol brasileirão champions f1 fórmula 1 nba palpites tabela classificação liga"],
  ["perfil", "👤", "Meu perfil", "avatar bio favoritos"], ["config", "⚙️", "Configurações", "senha tema privacidade notificações trailer tour"],
  ["movimento", "🦛", "Movimento Enzola", "história missão curiosidades hipopótamos junte-se certificado membros"],
  ["trocas", "🔁", "Trocas do álbum", "figurinhas presente"],
];
function gsSite(q, big) {
  const K = big ? 2 : 1;
  const n = norm(q), has = x => x && norm(x).includes(n);
  const rank = (list, name, extra, k) => list.map(x => [has(name(x)) ? (norm(name(x)).startsWith(n) ? 0 : 1) : extra(x).some(has) ? 2 : 9, x]).filter(r => r[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, k).map(r => r[1]);
  const out = [];
  if (typeof fr !== "undefined" && fr.profs) rank(Object.values(fr.profs).filter(p => p && p.user_id), p => p.nickname || p.username, p => [p.username], 3 * K).forEach(p => out.push(["amigo/" + p.user_id, null, pName(p), "@" + (p.username || "") + (typeof isFriend === "function" && isFriend(p.user_id) ? " · amigo" : ""), p.avatar || null]));
  if (typeof HUB !== "undefined") rank(HUB, g => g.name, g => [g.d, g.id], 4 * K).forEach(g => out.push(["minigames/" + g.id, g.e, g.name, "Minigame"]));
  if (typeof PK_TOOLS !== "undefined") rank(PK_TOOLS, t => t.n, t => [t.d, t.k, t.id], 3 * K).forEach(t => out.push(["pacote/" + t.id, t.e, t.n, "Ferramenta"]));
  rank(GS_PAGES, p => p[2], p => [p[3]], 3 * K).forEach(p => out.push([p[0], p[1], p[2], "Parte do site"]));
  return out;
}
function gsSiteHTML(q, big) {
  const l = gsSite(q, big); if (!l.length) return "";
  return `<p class="gs-h">No site</p>${l.map(([go, e, t, m, av]) => `<button class="gs-item" data-gs-go="${esc(go)}" role="option"><span class="gs-img gs-emo">${av !== undefined ? `<span class="av xs">${avatar(av)}</span>` : e}</span><span class="gs-t"><b>${esc(t)}</b><small>${esc(m)}</small></span></button>`).join("")}`;
}
/* lupa do topo: só funções do site */
function gsOpenSite() {
  const el = $("#gsearch"); el.hidden = false;
  el.innerHTML = `<div class="gs-box" role="dialog" aria-modal="true" aria-label="Pesquisar no site">
    <div class="gs-in">${ic("search")}<input id="gs-q" type="search" placeholder="Minigames, ferramentas, amigos, configurações…" autocomplete="off" enterkeyhint="search" aria-controls="gs-res"><button class="iconbtn" data-gs-close aria-label="Fechar">${ic("x")}</button></div>
    <div class="gs-res" id="gs-res" role="listbox"></div></div>`;
  document.body.classList.add("noscroll"); gsRunSite("");
  setTimeout(() => $("#gs-q") && $("#gs-q").focus(), 30);
}
function gsRunSite(q) {
  const box = $("#gs-res"); if (!box) return;
  if (!q) {
    box.innerHTML = `<p class="gs-h">Atalhos</p>${GS_PAGES.slice(0, 8).map(p => `<button class="gs-item" data-gs-go="${p[0]}" role="option"><span class="gs-img gs-emo">${p[1]}</span><span class="gs-t"><b>${esc(p[2])}</b><small>Parte do site</small></span></button>`).join("")}<p class="gs-tip">Para procurar um jogo, use a lupa dentro de Jogos › Catálogo.</p>`;
  } else {
    const h = gsSiteHTML(q, true);
    box.innerHTML = h || `<p class="gs-tip">Nada encontrado com “${esc(q)}”.<br>Procurando um jogo? <button class="btn ghost sm" data-cat-search>${ic("search")}Pesquisar jogos</button></p>`;
  }
  gsItems = $$("#gs-res .gs-item"); gsIdx = -1;
}
