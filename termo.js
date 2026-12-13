/* Jogos Enzola — Termo do Enzola (palavra do dia no feed)
   Adivinhe a palavra de 5 letras (ou o nome de um jogo) em 6 tentativas. Uma por dia, igual para todo mundo.
   Conta para a ofensiva individual (Enzolingo) e a do grupo; dá para publicar o resultado no feed com os quadradinhos. */
const TM_WORDS = "amigo abrir ainda aluno antes areia arroz artes assim atriz aviao balao banco barco bater beber beijo bicho bispo bolsa bomba bravo brisa bruxa burro busca cabra cacho caixa calor campo canal canto carne carro carta casal casco causa certo chave chuva cinto circo clara clima cobra colar comer conta corpo corte couro cravo creme crise cruel danca dados dente densa dever digno disco dores dupla durar elite entre errar estar etapa exato exame facil falar falha farol fatia favor feira feliz ferro festa fibra ficar filho final firme flora fluir folha fonte forca forma forno forte fosco fraco frase freio fruta fugir fundo furia gaita galho ganho garra gasto genro gesto girar globo golpe gosto graca grama grato grave grupo guiar gripe heroi honra hotel humor ideal idade igual irmao jarro jeito jogar jovem julho junto justo labor lagoa lanca lapis largo laser leite lento leque levar libra limao linda linha lista livre livro local longe lousa lugar lutar luvas macio magia magro maior manha mansa manto marca massa matar meigo melao menor mente mesmo metal meter metro milho mimar minha missa moeda molho monte morar morro mosca motor mudar mundo museu nariz navio negro nervo noite norte nossa notas nuvem ombro ontem opcao ordem ouvir pagar palco panda papel parar parte passo pasta patio pausa peito pedra pegar peixe pente perda perna pesar piano pilha pinto pista plano plena pobre poder poema polvo ponte porta posse pouco praca prado prata prazo preco preto prima prova pular punho quase queda quilo radio raiva ramal rampa rapaz razao reino resto risco ritmo roupa rumor sabao sabor sacar safra saida salto samba santo saude selva senha serio serie serra sinal sobra sogra solar solto sonho sopro sorte suave subir super tabua talco tampa tarde taxas tempo tenda tenro terra tesao tigre tinta tipos toque torre touro trapo trigo tripa troca trono tropa tumba turma ultra unhas urgir usina vacas vagas vales valor vapor vazio vento verbo verde vespa vidro vigor vinho virar visao visto vivaz volta votar zebra zumbi agudo ajuda album algas aliar altar amada ampla anexo anual apelo apoio arara arcos arder arena asilo astro atlas atomo atual audio autor bacia bagre baixa balsa bambu banda barba basta bazar beira belas bingo bloco boate bolha bonde borda bossa botao brasa brejo breve briga broto bruto cacau calda calma camas canoa capaz capim carga casas cavar cenas cerca cesta chama chefe cheio choro cifra cinco cinza cisne clube cobre coisa comum copos coral corar corda coroa cozer culpa cupom curso datas delta denso desde diabo dieta dique dogma doido dorso drama duelo enfim epoca erros faixa falsa farta fatos fauna fazer fecho feroz fezes finos fixar flaco fogao folga fraca fruto fusao gabar garfo garoa gemer genio gente gigas gorda gorro gotas gozar grade grito gruta guias harpa haste idoso impor itens jaula jejum jogos joias juros larva latim lavar lenha lesma letra lidar ligar lilas limbo lindo lirio lobos lojas lombo lotes lucro lunar lupas luxos macho madre mamae manga mapas matiz mecha medir meias memos mesas meses mexer migra mirar mitos modas molas monge morte mover mulas multa musas naipe natal ninho nobre nomes nunca obter olhar orgao otimo padre pagos palma panos pares parto patas pelos penas perto pesca piada picar pneus polos ponto porco porto potes praia prosa pulso punir regra remar renda retro rezar rival rocha rodas rolar rosas rosto rotas ruido rural saias secar sexta signo sobre sumir surdo tedio tocar todos tomar velho venda".split(" ");
const TM_GAMES = ["Minecraft", "Fortnite", "Roblox", "Valorant", "Zelda", "Pokémon", "Terraria", "Celeste", "Hades", "Undertale", "Skyrim", "Fallout", "Doom", "Quake", "Overwatch", "Warzone", "Dota", "Paladins", "Tekken", "Fifa", "Forza", "Mario", "Sonic", "Kirby", "Metroid", "Pikmin", "Splatoon", "Cuphead", "Limbo", "Sekiro", "Bloodborne", "Cyberpunk", "Witcher", "Diablo", "Starcraft", "Warcraft", "Tetris", "Pacman", "Pong", "Asteroids", "Galaga", "Frogger", "Bomberman", "Contra", "Megaman", "Kratos", "Uncharted", "Hitman", "Bioshock", "Portal", "Outlast", "Subnautica", "Valheim", "Factorio", "Spore", "PUBG", "Genshin", "Persona", "Yakuza", "Prey", "Dishonored", "Destiny", "Anthem", "Titanfall", "Crysis", "Rayman", "Spyro", "Balatro", "Braid", "Spelunky", "Tunic", "Palworld", "Helldivers", "Starfield", "Fable", "Unreal", "Burnout", "Trackmania", "Xenoblade", "Octopath", "Bayonetta", "Okami", "Horizon", "Nioh", "Stray", "Grounded", "Raft", "Teardown", "Overcooked", "Sifu", "Ultrakill", "Free Fire", "Brawl Stars", "Clash Royale", "Clash of Clans", "Among Us", "Rocket League", "Fall Guys", "Elden Ring", "Dark Souls", "Resident Evil", "Mario Kart", "Dead Cells", "Hollow Knight", "Mass Effect", "Dragon Age", "Gran Turismo", "Sea of Thieves", "Hay Day", "Gartic Phone", "Apex Legends", "Call of Duty", "Tomb Raider", "Metal Gear", "Silent Hill", "Dead Space", "Dying Light", "Rainbow Six", "Age of Empires", "Mortal Kombat", "Final Fantasy", "Need for Speed", "God of War", "Red Dead", "The Sims", "Slay the Spire", "Hotline Miami", "Shovel Knight"];
const TM_ROWS = 6, TM_EPOCH = Date.UTC(2026, 11, 13);
const tmNorm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");
const tmNum = () => { const [y, m, d] = spDay(0).split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - TM_EPOCH) / 864e5) + 1 };
function tmOrder(list, seed) { const a = list.map((_, i) => i); let s = seed; const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
let tmOrd = null;
function tmAnswer(mode) {
  tmOrd = tmOrd || { word: tmOrder(TM_WORDS, 1812), game: tmOrder(TM_GAMES, 2026) };
  const list = mode === "game" ? TM_GAMES : TM_WORDS, i = tmOrd[mode][(tmNum() - 1 + list.length * 100) % list.length], show = list[i];
  return { show, key: tmNorm(show), n: tmNorm(show).length };
}
function tmEval(guess, ans) {
  const g = guess.split(""), a = ans.split(""), res = Array(g.length).fill("x"), left = {};
  for (let i = 0; i < g.length; i++) if (g[i] === a[i]) res[i] = "g"; else left[a[i]] = (left[a[i]] || 0) + 1;
  for (let i = 0; i < g.length; i++) if (res[i] !== "g" && left[g[i]] > 0) { res[i] = "y"; left[g[i]]-- }
  return res.join("");
}
let tm = null;
const tmKey = () => "tm:" + (user ? user.id : "x") + ":" + spDay(0);
function tmLoad() {
  if (tm && tm.day === spDay(0) && tm.uid === (user && user.id)) return tm;
  let loc = null; try { loc = JSON.parse(localStorage.getItem(tmKey()) || "null") } catch (e) { }
  const st = profile && profile.settings && profile.settings.termo, rem = st && st.day === spDay(0) ? st : null;
  const src = [loc, rem].filter(Boolean).sort((a, b) => (b.rows || []).length - (a.rows || []).length || (b.done ? 1 : 0) - (a.done ? 1 : 0))[0] || {};
  tm = { day: spDay(0), uid: user && user.id, mode: src.mode || "word", rows: src.rows || [], cur: "", done: !!src.done, won: !!src.won, posted: !!(loc && loc.posted) || !!(rem && rem.posted), open: false, busy: false, bump: -1 };
  return tm;
}
function tmSave(remote) {
  const o = { mode: tm.mode, rows: tm.rows, done: tm.done, won: tm.won, posted: tm.posted };
  try { localStorage.setItem(tmKey(), JSON.stringify(o)) } catch (e) { }
  if (remote) try { if (profile && typeof saveProfile === "function") saveProfile({ settings: { ...(profile.settings || {}), termo: { day: spDay(0), ...o } } }) } catch (e) { }
}
const tmStreak = () => { try { lg = lg || lgLoad(); return lg.streak || 0 } catch (e) { return 0 } };
const tmEmoji = { g: "🟩", y: "🟨", x: "⬛" };
function tmGrid() { const a = tmAnswer(tm.mode); return tm.rows.map(r => tmEval(r, a.key).split("").map(c => tmEmoji[c]).join("")).join("\n") }
function tmShareText() {
  const a = tm.won ? tm.rows.length : "X";
  return `joguei Termo do Enzola${tm.mode === "game" ? " 🎮" : ""} #${tmNum()} ${a}/${TM_ROWS} 🔥 ${tmStreak()}\n\n${tmGrid()}`;
}
/* ---------- cartão no feed ---------- */
function hmTermo() {
  if (!user) return "";
  const t = tmLoad(), n = tmNum();
  if (t.done) return `<div class="tm-card panel done"><div class="tm-ico" aria-hidden="true">${t.won ? "🏆" : "😅"}</div><div class="tm-tx"><b>Termo do Enzola #${n}</b><span class="muted">${t.won ? `Você acertou em ${t.rows.length}/${TM_ROWS}!` : "Não foi dessa vez. A resposta era " + esc(tmAnswer(t.mode).show) + "."} Volta amanhã!</span></div>
    <div class="tm-btns"><button class="btn sm ghost" data-tm="open">Ver</button>${t.posted ? `<span class="au-done">${ic("check")}Publicado</span>` : `<button class="btn sm" data-tm="post">${ic("send")}Publicar</button>`}</div></div>`;
  return `<div class="tm-card panel"><div class="tm-ico" aria-hidden="true"><i>T</i><i>E</i><i>R</i><i>M</i><i>O</i></div><div class="tm-tx"><b>Termo do Enzola #${n}</b><span class="muted">${t.rows.length ? `Você está na tentativa ${t.rows.length + 1} de ${TM_ROWS}.` : "Adivinhe a palavra do dia ou o nome de um jogo. Conta para a ofensiva!"}</span></div>
    <div class="tm-btns"><button class="btn sm" data-tm="open">${t.rows.length ? "Continuar" : "Jogar"}</button></div></div>`;
}
/* ---------- tela do jogo ---------- */
function tmOpen() {
  if (!user) return; tmLoad(); tm.open = true; tm.cur = "";
  let ov = $("#tm-ov"); if (!ov) { ov = document.createElement("div"); ov.id = "tm-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Termo do Enzola"); document.body.appendChild(ov) }
  document.body.classList.add("tm-on"); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); tmRender();
}
function tmClose() { tm.open = false; const ov = $("#tm-ov"); if (ov) ov.remove(); document.body.classList.remove("tm-on"); if (typeof renderHome === "function") try { renderHome() } catch (e) { } }
function tmKeysState(a) {
  const st = {}, rank = { x: 1, y: 2, g: 3 };
  for (const r of tm.rows) tmEval(r, a.key).split("").forEach((c, i) => { const l = r[i]; if (!st[l] || rank[c] > rank[st[l]]) st[l] = c });
  return st;
}
function tmRender(reveal) {
  const ov = $("#tm-ov"); if (!ov) return; const a = tmAnswer(tm.mode), n = a.n;
  // onde ficam os espaços do nome do jogo
  const gaps = new Set(); if (tm.mode === "game") { let c = 0; for (const ch of a.show) { if (/\s/.test(ch)) gaps.add(c); else if (/[A-Za-zÀ-ſ]/.test(ch)) c++ } }
  const sz = Math.max(30, Math.min(58, Math.floor((Math.min(innerWidth, 460) - 40 - gaps.size * 14) / n) - 6));
  const rowHTML = (i) => {
    const done = i < tm.rows.length, word = done ? tm.rows[i] : i === tm.rows.length ? tm.cur : "", ev = done ? tmEval(word, a.key) : "";
    let h = `<div class="tm-r${reveal === i ? " rv" : ""}${tm.bump === i ? " bump" : ""}">`;
    for (let k = 0; k < n; k++) h += `${gaps.has(k) ? '<span class="tm-gap"></span>' : ""}<span class="tm-t ${done ? ev[k] : word[k] ? "fill" : ""}${i === tm.rows.length && k === word.length && !tm.done ? " cur" : ""}" style="--d:${k * .22}s">${esc((word[k] || "").toUpperCase())}</span>`;
    return h + "</div>";
  };
  const ks = tmKeysState(a), keyBtn = l => `<button class="tm-k ${ks[l] || ""}" data-tm="k" data-l="${l}">${l.toUpperCase()}</button>`;
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const over = tm.done;
  const res = over ? `<div class="tm-res"><b>${tm.won ? "🎉 Você acertou em " + tm.rows.length + "/" + TM_ROWS + "!" : "A resposta era " + esc(a.show)}</b>
      <pre class="tm-pre">${esc(tmShareText())}</pre>
      <div class="tm-btns">${tm.posted ? `<span class="au-done">${ic("check")}Publicado no feed</span>` : `<button class="btn" data-tm="post"${tm.busy ? " disabled" : ""}>${ic("send")}Publicar no feed</button>`}<button class="btn ghost" data-tm="copy">Copiar</button></div>
      <p class="muted">🔥 Ofensiva: ${tmStreak()} dia${tmStreak() === 1 ? "" : "s"} · Palavra nova amanhã</p></div>` : "";
  ov.innerHTML = `<div class="tm-box" style="--tz:${sz}px"><div class="tm-hd"><button class="btn ghost sm" data-tm="close">← Voltar</button><b>Termo do Enzola #${tmNum()}</b><span class="tm-fire">🔥 ${tmStreak()}</span></div>
    <div class="tm-modes" role="group" aria-label="O que adivinhar"><button class="chip" aria-pressed="${tm.mode === "word"}" data-tm="mode:word"${tm.rows.length ? " disabled" : ""}>📝 Palavra</button><button class="chip" aria-pressed="${tm.mode === "game"}" data-tm="mode:game"${tm.rows.length ? " disabled" : ""}>🎮 Nome de jogo</button></div>
    <p class="tm-sub muted">${tm.mode === "game" ? `Adivinhe o jogo (${n} letras${gaps.size ? ", espaços não contam" : ""}).` : "Adivinhe a palavra de 5 letras."} ${tm.rows.length ? "" : "Escolha uma opção: depois da primeira tentativa não dá para trocar."}</p>
    <div class="tm-board">${Array.from({ length: TM_ROWS }, (_, i) => rowHTML(i)).join("")}</div>${res}
    ${over ? "" : `<div class="tm-kb">${rows.map((r, i) => `<div class="tm-kr">${i === 2 ? `<button class="tm-k wide" data-tm="enter">ENTER</button>` : ""}${r.split("").map(keyBtn).join("")}${i === 2 ? `<button class="tm-k wide" data-tm="del" aria-label="Apagar">⌫</button>` : ""}</div>`).join("")}</div>`}</div>`;
  tm.bump = -1;
}
function tmType(l) { if (!tm.open || tm.done) return; const a = tmAnswer(tm.mode); if (tm.cur.length < a.n) { tm.cur += l; tmRender() } }
function tmDel() { if (!tm.open || tm.done) return; tm.cur = tm.cur.slice(0, -1); tmRender() }
function tmEnter() {
  if (!tm.open || tm.done) return; const a = tmAnswer(tm.mode);
  if (tm.cur.length < a.n) { tm.bump = tm.rows.length; tmRender(); toast("Faltam letras."); return }
  const g = tm.cur; tm.rows.push(g); tm.cur = ""; const idx = tm.rows.length - 1;
  const win = g === a.key; tm.done = win || tm.rows.length >= TM_ROWS; tm.won = win;
  tmSave(false);
  if (tm.done) {   // revela a última linha e só depois mostra o resultado
    const was = tm.done; tm.done = false; tmRender(idx); tm.done = was;
    setTimeout(() => { tmFinish(); tmRender() }, 1250);
  } else tmRender(idx);
}
function tmFinish() {
  try {   // conta para a ofensiva individual (Enzolingo) e para a do grupo
    lg = lg || lgLoad(); if (lg.last !== lgToday()) { lg.streak = (lg.streak || 0) + 1; lg.last = lgToday() } lgSave(true);
    if (typeof grpLog === "function") grpLog(tm.won ? 10 : 5);
  } catch (e) { }
  tmSave(true);
}
async function tmPost() {
  const t = tmLoad(); if (!t.done || t.posted || t.busy || !sb) return;
  t.busy = true; if (t.open) tmRender();
  try {
    const { data, error } = await sb.from("posts").insert({ body: tmShareText(), image: null, tags: [] }).select().single();
    if (error) throw error;
    if (typeof hm !== "undefined" && hm.posts) hm.posts.unshift(data);
    t.posted = true; tmSave(true); toast("Resultado publicado para seus amigos!");
  } catch (e) { toast("Não foi possível publicar agora.") }
  t.busy = false; if (t.open) tmRender(); if (typeof renderHome === "function") try { renderHome() } catch (e) { }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-tm]"); if (!b) return; const a = b.dataset.tm;
  if (a === "open") tmOpen(); else if (a === "close") tmClose(); else if (a === "post") tmPost();
  else if (a === "k") tmType(b.dataset.l); else if (a === "del") tmDel(); else if (a === "enter") tmEnter();
  else if (a === "copy") { const t = tmShareText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copiado!"), () => toast("Não deu para copiar.")) }
  else if (a.startsWith("mode:")) { if (!tm.rows.length) { tm.mode = a.slice(5); tm.cur = ""; tmRender() } }
});
document.addEventListener("keydown", e => {
  if (!tm || !tm.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape") { tmClose(); return }
  if (e.key === "Enter") { e.preventDefault(); tmEnter(); return }
  if (e.key === "Backspace") { e.preventDefault(); tmDel(); return }
  const l = tmNorm(e.key); if (e.key.length === 1 && /^[a-z]$/.test(l)) { e.preventDefault(); tmType(l) }
});
