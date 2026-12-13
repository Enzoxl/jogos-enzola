/* Jogos Enzola — Termo do Enzola (palavra do dia no feed)
   Adivinhe a palavra de 5 letras (ou o nome de um jogo) em 6 tentativas. Uma por dia, igual para todo mundo.
   Conta para a ofensiva individual (Enzolingo) e a do grupo; dá para publicar o resultado no feed com os quadradinhos. */
const TM_WORDS = "amigo abrir ainda aluno antes areia arroz artes assim atriz aviao balao banco barco bater beber beijo bicho bispo bolsa bomba bravo brisa bruxa burro busca cabra cacho caixa calor campo canal canto carne carro carta casal casco causa certo chave chuva cinto circo clara clima cobra colar comer conta corpo corte couro cravo creme crise cruel danca dados dente densa dever digno disco dores dupla durar elite entre errar estar etapa exato exame facil falar falha farol fatia favor feira feliz ferro festa fibra ficar filho final firme flora fluir folha fonte forca forma forno forte fosco fraco frase freio fruta fugir fundo furia gaita galho ganho garra gasto genro gesto girar globo golpe gosto graca grama grato grave grupo guiar gripe heroi honra hotel humor ideal idade igual irmao jarro jeito jogar jovem julho junto justo labor lagoa lanca lapis largo laser leite lento leque levar libra limao linda linha lista livre livro local longe lousa lugar lutar luvas macio magia magro maior manha mansa manto marca massa matar meigo melao menor mente mesmo metal meter metro milho mimar minha missa moeda molho monte morar morro mosca motor mudar mundo museu nariz navio negro nervo noite norte nossa notas nuvem ombro ontem opcao ordem ouvir pagar palco panda papel parar parte passo pasta patio pausa peito pedra pegar peixe pente perda perna pesar piano pilha pinto pista plano plena pobre poder poema polvo ponte porta posse pouco praca prado prata prazo preco preto prima prova pular punho quase queda quilo radio raiva ramal rampa rapaz razao reino resto risco ritmo roupa rumor sabao sabor sacar safra saida salto samba santo saude selva senha serio serie serra sinal sobra sogra solar solto sonho sopro sorte suave subir super tabua talco tampa tarde taxas tempo tenda tenro terra tesao tigre tinta tipos toque torre touro trapo trigo tripa troca trono tropa tumba turma ultra unhas urgir usina vacas vagas vales valor vapor vazio vento verbo verde vespa vidro vigor vinho virar visao visto vivaz volta votar zebra zumbi agudo ajuda album algas aliar altar amada ampla anexo anual apelo apoio arara arcos arder arena asilo astro atlas atomo atual audio autor bacia bagre baixa balsa bambu banda barba basta bazar beira belas bingo bloco boate bolha bonde borda bossa botao brasa brejo breve briga broto bruto cacau calda calma camas canoa capaz capim carga casas cavar cenas cerca cesta chama chefe cheio choro cifra cinco cinza cisne clube cobre coisa comum copos coral corar corda coroa cozer culpa cupom curso datas delta denso desde diabo dieta dique dogma doido dorso drama duelo enfim epoca erros faixa falsa farta fatos fauna fazer fecho feroz fezes finos fixar flaco fogao folga fraca fruto fusao gabar garfo garoa gemer genio gente gigas gorda gorro gotas gozar grade grito gruta guias harpa haste idoso impor itens jaula jejum jogos joias juros larva latim lavar lenha lesma letra lidar ligar lilas limbo lindo lirio lobos lojas lombo lotes lucro lunar lupas luxos macho madre mamae manga mapas matiz mecha medir meias memos mesas meses mexer migra mirar mitos modas molas monge morte mover mulas multa musas naipe natal ninho nobre nomes nunca obter olhar orgao otimo padre pagos palma panos pares parto patas pelos penas perto pesca piada picar pneus polos ponto porco porto potes praia prosa pulso punir regra remar renda retro rezar rival rocha rodas rolar rosas rosto rotas ruido rural saias secar sexta signo sobre sumir surdo tedio tocar todos tomar velho venda".split(" ");
const TM_GDB = [["Minecraft",2011,"Sandbox","Mojang","PC","1ª pessoa"],["Fortnite",2017,"Battle Royale","Epic Games","Vários","3D"],["Roblox",2006,"Sandbox","Roblox Corporation","PC","3D"],["Valorant",2020,"FPS","Riot Games","PC","1ª pessoa"],["Super Mario Bros",1985,"Plataforma","Nintendo","Nintendo","2D"],["Super Mario 64",1996,"Plataforma","Nintendo","Nintendo","3D"],["Sonic the Hedgehog",1991,"Plataforma","Sega","Sega","2D"],["Pokémon Red e Blue",1996,"RPG","Game Freak","Nintendo","2D"],["Terraria",2011,"Sandbox","Re-Logic","PC","2D"],["Celeste",2018,"Plataforma","Maddy Makes Games","Vários","2D"],["Hades",2020,"Roguelike","Supergiant Games","Vários","3D"],["Undertale",2015,"RPG","Toby Fox","PC","2D"],["Skyrim",2011,"RPG","Bethesda","Vários","1ª pessoa"],["Doom",1993,"FPS","id Software","PC","1ª pessoa"],["Quake",1996,"FPS","id Software","PC","1ª pessoa"],["Overwatch",2016,"FPS","Blizzard","Vários","1ª pessoa"],["Dota 2",2013,"MOBA","Valve","PC","3D"],["League of Legends",2009,"MOBA","Riot Games","PC","3D"],["Street Fighter II",1991,"Luta","Capcom","Arcade","2D"],["Mortal Kombat",1992,"Luta","Midway","Arcade","2D"],["Super Smash Bros",1999,"Luta","HAL Laboratory","Nintendo","3D"],["Metroid",1986,"Aventura","Nintendo","Nintendo","2D"],["Splatoon",2015,"Ação","Nintendo","Nintendo","3D"],["Cuphead",2017,"Ação","Studio MDHR","Vários","2D"],["Limbo",2010,"Puzzle","Playdead","Xbox","2D"],["Sekiro",2019,"Ação","FromSoftware","Vários","3D"],["Bloodborne",2015,"Ação","FromSoftware","PlayStation","3D"],["Dark Souls",2011,"RPG","FromSoftware","Vários","3D"],["Elden Ring",2022,"RPG","FromSoftware","Vários","3D"],["Cyberpunk 2077",2020,"RPG","CD Projekt","Vários","1ª pessoa"],["The Witcher 3",2015,"RPG","CD Projekt","Vários","3D"],["Diablo II",2000,"RPG","Blizzard","PC","2D"],["StarCraft",1998,"Estratégia","Blizzard","PC","2D"],["Warcraft III",2002,"Estratégia","Blizzard","PC","3D"],["Tetris",1984,"Puzzle","Alexey Pajitnov","PC","2D"],["Pac-Man",1980,"Arcade","Namco","Arcade","2D"],["Pong",1972,"Arcade","Atari","Arcade","2D"],["Space Invaders",1978,"Arcade","Taito","Arcade","2D"],["Contra",1987,"Ação","Konami","Arcade","2D"],["Mega Man",1987,"Plataforma","Capcom","Nintendo","2D"],["Uncharted: Drake's Fortune",2007,"Aventura","Naughty Dog","PlayStation","3D"],["BioShock",2007,"FPS","2K Boston","Vários","1ª pessoa"],["Portal",2007,"Puzzle","Valve","Vários","1ª pessoa"],["Half-Life",1998,"FPS","Valve","PC","1ª pessoa"],["Outlast",2013,"Terror","Red Barrels","PC","1ª pessoa"],["Subnautica",2018,"Sobrevivência","Unknown Worlds","PC","1ª pessoa"],["Valheim",2021,"Sobrevivência","Iron Gate","PC","3D"],["The Sims",2000,"Simulação","Maxis","PC","3D"],["PUBG",2017,"Battle Royale","PUBG Corporation","PC","3D"],["Genshin Impact",2020,"RPG","miHoYo","Vários","3D"],["Persona 5",2016,"RPG","Atlus","PlayStation","3D"],["Final Fantasy VII",1997,"RPG","Square","PlayStation","3D"],["Destiny",2014,"FPS","Bungie","Vários","1ª pessoa"],["Crash Bandicoot",1996,"Plataforma","Naughty Dog","PlayStation","3D"],["Spyro the Dragon",1998,"Plataforma","Insomniac Games","PlayStation","3D"],["Rayman",1995,"Plataforma","Ubisoft","Vários","2D"],["Balatro",2024,"Roguelike","LocalThunk","Vários","2D"],["Braid",2008,"Puzzle","Number None","Xbox","2D"],["Spelunky",2008,"Roguelike","Mossmouth","PC","2D"],["Tunic",2022,"Aventura","Andrew Shouldice","Vários","3D"],["Palworld",2024,"Sobrevivência","Pocketpair","PC","3D"],["Helldivers 2",2024,"Ação","Arrowhead","PlayStation","3D"],["Starfield",2023,"RPG","Bethesda","Xbox","1ª pessoa"],["Fable",2004,"RPG","Big Blue Box","Xbox","3D"],["Okami",2006,"Aventura","Clover Studio","PlayStation","3D"],["Horizon Zero Dawn",2017,"RPG","Guerrilla Games","PlayStation","3D"],["Stray",2022,"Aventura","BlueTwelve Studio","Vários","3D"],["Raft",2022,"Sobrevivência","Redbeet Interactive","PC","1ª pessoa"],["Free Fire",2017,"Battle Royale","Garena","Mobile","3D"],["Brawl Stars",2017,"Ação","Supercell","Mobile","3D"],["Clash Royale",2016,"Estratégia","Supercell","Mobile","3D"],["Clash of Clans",2012,"Estratégia","Supercell","Mobile","2D"],["Hay Day",2012,"Simulação","Supercell","Mobile","2D"],["Among Us",2018,"Party","InnerSloth","Mobile","2D"],["Rocket League",2015,"Esporte","Psyonix","Vários","3D"],["Fall Guys",2020,"Party","Mediatonic","Vários","3D"],["Animal Crossing: New Horizons",2020,"Simulação","Nintendo","Nintendo","3D"],["Stardew Valley",2016,"Simulação","ConcernedApe","PC","2D"],["Apex Legends",2019,"Battle Royale","Respawn","Vários","1ª pessoa"],["Call of Duty 4",2007,"FPS","Infinity Ward","Vários","1ª pessoa"],["Tomb Raider",1996,"Aventura","Core Design","Vários","3D"],["Metal Gear Solid",1998,"Ação","Konami","PlayStation","3D"],["Silent Hill",1999,"Terror","Konami","PlayStation","3D"],["Resident Evil",1996,"Terror","Capcom","PlayStation","3D"],["Dead Space",2008,"Terror","EA Redwood Shores","Vários","3D"],["Dying Light",2015,"Terror","Techland","Vários","1ª pessoa"],["Rainbow Six Siege",2015,"FPS","Ubisoft Montreal","Vários","1ª pessoa"],["Age of Empires II",1999,"Estratégia","Ensemble Studios","PC","2D"],["Kingdom Hearts",2002,"RPG","Square","PlayStation","3D"],["Cities: Skylines",2015,"Simulação","Colossal Order","PC","3D"],["Gran Turismo",1997,"Corrida","Polyphony Digital","PlayStation","3D"],["Death Stranding",2019,"Aventura","Kojima Productions","PlayStation","3D"],["Red Dead Redemption 2",2018,"Aventura","Rockstar Games","Vários","3D"],["GTA V",2013,"Ação","Rockstar North","Vários","3D"],["Shovel Knight",2014,"Plataforma","Yacht Club Games","Vários","2D"],["Hotline Miami",2012,"Ação","Dennaton Games","PC","2D"],["Hollow Knight",2017,"Aventura","Team Cherry","PC","2D"],["Dead Cells",2018,"Roguelike","Motion Twin","Vários","2D"],["Slay the Spire",2019,"Roguelike","Mega Crit","Vários","2D"],["Vampire Survivors",2022,"Roguelike","poncle","PC","2D"],["Lethal Company",2023,"Terror","Zeekerss","PC","1ª pessoa"],["Pikmin",2001,"Estratégia","Nintendo","Nintendo","3D"],["Ocarina of Time",1998,"Aventura","Nintendo","Nintendo","3D"],["Breath of the Wild",2017,"Aventura","Nintendo","Nintendo","3D"],["Pokémon GO",2016,"Aventura","Niantic","Mobile","3D"],["Counter-Strike",2000,"FPS","Valve","PC","1ª pessoa"],["Team Fortress 2",2007,"FPS","Valve","PC","1ª pessoa"],["Left 4 Dead",2008,"FPS","Valve","Vários","1ª pessoa"],["Gears of War",2006,"Ação","Epic Games","Xbox","3D"],["Halo: Combat Evolved",2001,"FPS","Bungie","Xbox","1ª pessoa"],["Mass Effect",2007,"RPG","BioWare","Xbox","3D"],["The Last of Us",2013,"Ação","Naughty Dog","PlayStation","3D"],["Bayonetta",2009,"Ação","PlatinumGames","Vários","3D"],["Dishonored",2012,"Ação","Arkane Studios","Vários","1ª pessoa"]]; // [nome, ano, gênero, estúdio, plataforma, visual]
const TM_ATTR = ["Ano", "Gênero", "Estúdio", "Plataforma", "Visual"];
const TM_ROWS = 6, TM_GROWS = 8, TM_EPOCH = Date.UTC(2026, 11, 13);
const tmMax = m => (m || (tm && tm.mode)) === "game" ? TM_GROWS : TM_ROWS;
const tmNorm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");
const tmNum = () => { const [y, m, d] = spDay(0).split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - TM_EPOCH) / 864e5) + 1 };
function tmOrder(list, seed) { const a = list.map((_, i) => i); let s = seed; const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
let tmOrd = null;
function tmAnswer(mode) {
  tmOrd = tmOrd || { word: tmOrder(TM_WORDS, 1812), game: tmOrder(TM_GDB, 2026) };
  const list = mode === "game" ? TM_GDB : TM_WORDS, i = tmOrd[mode][(tmNum() - 1 + list.length * 100) % list.length], it = list[i], show = mode === "game" ? it[0] : it;
  return { show, key: tmNorm(show), n: tmNorm(show).length, row: mode === "game" ? it : null };
}
function tmEval(guess, ans) {
  const g = guess.split(""), a = ans.split(""), res = Array(g.length).fill("x"), left = {};
  for (let i = 0; i < g.length; i++) if (g[i] === a[i]) res[i] = "g"; else left[a[i]] = (left[a[i]] || 0) + 1;
  for (let i = 0; i < g.length; i++) if (res[i] !== "g" && left[g[i]] > 0) { res[i] = "y"; left[g[i]]-- }
  return res.join("");
}
/* modo jogo: compara os 5 atributos do palpite com o do dia */
const tmFind = name => TM_GDB.find(r => r[0] === name);
function tmCmp(name, ans) {
  const g = tmFind(name) || [name, 0, "", "", "", ""], out = [];
  for (let k = 1; k <= 5; k++) {
    const v = g[k], same = v === ans[k]; let c = same ? "g" : "x", ar = "";
    if (k === 1 && !same) { ar = ans[1] > v ? "↑" : "↓"; if (Math.abs(ans[1] - v) <= 5) c = "y" }
    out.push({ v: String(v), c, ar });
  }
  return out;
}
const tmCodes = (name, ans) => tmCmp(name, ans).map(x => x.c).join("");
let tm = null;
const tmKey = () => "tm:" + (user ? user.id : "x") + ":" + spDay(0);
const tmBlank = () => ({ rows: [], done: false, won: false, posted: false });
function tmNormSrc(o) {   // aceita o formato antigo (um modo só) e o novo (um estado por modo)
  const m = { word: tmBlank(), game: tmBlank() }; if (!o) return m;
  const put = (k, v) => { if (v && m[k]) m[k] = { rows: v.rows || [], done: !!v.done, won: !!v.won, posted: !!v.posted } };
  if (o.m) { put("word", o.m.word); put("game", o.m.game) } else if (o.mode) put(o.mode, o);
  return m;
}
function tmLoad() {
  if (tm && tm.day === spDay(0) && tm.uid === (user && user.id)) return tm;
  let loc = null; try { loc = JSON.parse(localStorage.getItem(tmKey()) || "null") } catch (e) { }
  const st = profile && profile.settings && profile.settings.termo, rem = st && st.day === spDay(0) ? st : null;
  const A = tmNormSrc(loc), B = tmNormSrc(rem), m = {};
  for (const k of ["word", "game"]) { const x = A[k], y = B[k]; m[k] = (y.rows.length > x.rows.length || (y.done && !x.done)) ? { ...y, posted: x.posted || y.posted } : { ...x, posted: x.posted || y.posted } }
  const mode = (loc && loc.mode) || (rem && rem.mode) || "word";
  tm = { day: spDay(0), uid: user && user.id, m, mode, rows: [], cur: "", done: false, won: false, posted: false, open: false, busy: false, bump: -1 };
  tmUse(mode, true); return tm;
}
function tmSync() { tm.m[tm.mode] = { rows: tm.rows, done: tm.done, won: tm.won, posted: tm.posted } }
function tmUse(mode, noSync) {
  if (!noSync) tmSync(); const v = tm.m[mode] || tmBlank();
  tm.mode = mode; tm.rows = v.rows; tm.done = v.done; tm.won = v.won; tm.posted = v.posted; tm.cur = ""; tm.q = "";
}
function tmSave(remote) {
  tmSync(); const o = { mode: tm.mode, m: tm.m };
  try { localStorage.setItem(tmKey(), JSON.stringify(o)) } catch (e) { }
  if (remote) try { if (profile && typeof saveProfile === "function") saveProfile({ settings: { ...(profile.settings || {}), termo: { day: spDay(0), ...o } } }) } catch (e) { }
}
const tmStreak = () => { try { lg = lg || lgLoad(); return lg.streak || 0 } catch (e) { return 0 } };
const tmEmoji = { g: "🟩", y: "🟨", x: "⬛" };
function tmGrid() { const a = tmAnswer(tm.mode); return tm.rows.map(r => (tm.mode === "game" ? tmCodes(r, a.row) : tmEval(r, a.key)).split("").map(c => tmEmoji[c]).join("")).join("\n") }
function tmShareText() {
  const a = tm.won ? tm.rows.length : "X";
  return `joguei Termo do Enzola${tm.mode === "game" ? " 🎮" : ""} #${tmNum()} ${a}/${tmMax()} 🔥 ${tmStreak()}\n\n${tmGrid()}`;
}
/* ---------- cartão no feed ---------- */
function hmTermo() {
  if (!user) return "";
  const t = tmLoad(); tmSync(); const n = tmNum(), W_ = t.m.word, G = t.m.game, both = W_.done && G.done;
  const line = (ic_, v, mx) => `${ic_} ${v.done ? (v.won ? "✔ " + v.rows.length + "/" + mx : "✖") : v.rows.length ? v.rows.length + "/" + mx + "…" : "—"}`;
  const info = `${line("📝", W_, TM_ROWS)} · ${line("🎮", G, TM_GROWS)}`;
  const tx = both ? "Você fez os dois de hoje. Volta amanhã!" : (W_.done || G.done) ? "Falta só um! Jogue o outro e ganhe mais pontos." : "Adivinhe a palavra do dia e o jogo do dia. Conta para a ofensiva!";
  return `<div class="tm-card panel${both ? " done" : ""}"><div class="tm-ico" aria-hidden="true">${both ? "🏆" : "<i>T</i><i>E</i><i>R</i><i>M</i><i>O</i>"}</div><div class="tm-tx"><b>Termo do Enzola #${n}</b><span class="muted">${tx}</span><span class="muted">${info}</span></div>
    <div class="tm-btns"><button class="btn sm${both ? " ghost" : ""}" data-tm="open">${both ? "Ver" : (W_.rows.length || G.rows.length) ? "Continuar" : "Jogar"}</button></div></div>`;
}
/* ---------- tela do jogo ---------- */
function tmOpen() {
  if (!user) return; tmLoad(); tm.open = true; tm.cur = ""; tm.q = ""; tm.focusQ = false; if (tm.done) { const o = tm.mode === "word" ? "game" : "word"; if (!tm.m[o].done) tmUse(o) }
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
  const gaps = new Set(); if (false) { let c = 0; for (const ch of a.show) { if (/\s/.test(ch)) gaps.add(c); else if (/[A-Za-zÀ-ſ]/.test(ch)) c++ } }
  const sz = Math.max(30, Math.min(58, Math.floor((Math.min(innerWidth, 460) - 40 - gaps.size * 14) / n) - 6));
  const rowHTML = (i) => {
    const done = i < tm.rows.length, word = done ? tm.rows[i] : i === tm.rows.length ? tm.cur : "", ev = done ? tmEval(word, a.key) : "";
    let h = `<div class="tm-r${reveal === i ? " rv" : ""}${tm.bump === i ? " bump" : ""}">`;
    for (let k = 0; k < n; k++) h += `${gaps.has(k) ? '<span class="tm-gap"></span>' : ""}<span class="tm-t ${done ? ev[k] : word[k] ? "fill" : ""}${i === tm.rows.length && k === word.length && !tm.done ? " cur" : ""}" style="--d:${k * .22}s">${esc((word[k] || "").toUpperCase())}</span>`;
    return h + "</div>";
  };
  const game = tm.mode === "game", ks = game ? {} : tmKeysState(a), keyBtn = l => `<button class="tm-k ${ks[l] || ""}" data-tm="k" data-l="${l}">${l.toUpperCase()}</button>`;
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const over = tm.done;
  const gRow = (name, i, rv) => `<div class="tm-g${rv ? " rv" : ""}"><b class="tm-gn">${esc(name)}</b><div class="tm-ga">${tmCmp(name, a.row).map((x, k) => `<span class="tm-at ${x.c}" style="--d:${k * .2}s"><small>${TM_ATTR[k]}</small><em>${esc(x.v)}${x.ar ? " " + x.ar : ""}</em></span>`).join("")}</div></div>`;
  const gameBoard = () => tm.rows.map((r, i) => gRow(r, i, reveal === i)).join("") + (over && !tm.won ? `<p class="tm-ans muted">O jogo era:</p>${gRow(a.show, -1, false)}` : "") + (over ? "" : `<p class="tm-cnt muted">Tentativa ${tm.rows.length + 1} de ${TM_GROWS}</p>`);
  const gameSearch = () => `<div class="tm-sw"><input id="tm-q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Procurar jogo…" value="${esc(tm.q || "")}" aria-label="Procurar jogo"><div id="tm-sug" class="tm-sug"></div></div>`;
  const res = over ? `<div class="tm-res"><b>${tm.won ? "🎉 Você acertou em " + tm.rows.length + "/" + tmMax() + "!" : "A resposta era " + esc(a.show)}</b>
      <pre class="tm-pre">${esc(tmShareText())}</pre>
      <div class="tm-btns">${tm.posted ? `<span class="au-done">${ic("check")}Publicado no feed</span>` : `<button class="btn" data-tm="post"${tm.busy ? " disabled" : ""}>${ic("send")}Publicar no feed</button>`}<button class="btn ghost" data-tm="copy">Copiar</button></div>
      <p class="muted">🔥 Ofensiva: ${tmStreak()} dia${tmStreak() === 1 ? "" : "s"} · Novo desafio amanhã</p></div>` : "";
  ov.innerHTML = `<div class="tm-box" style="--tz:${sz}px"><div class="tm-hd"><button class="btn ghost sm" data-tm="close">← Voltar</button><b>Termo do Enzola #${tmNum()}</b><span class="tm-fire">🔥 ${tmStreak()}</span></div>
    <div class="tm-modes" role="group" aria-label="O que adivinhar"><button class="chip" aria-pressed="${tm.mode === "word"}" data-tm="mode:word">📝 Palavra${tm.mode !== "word" && tm.m.word.done ? " ✔" : ""}</button><button class="chip" aria-pressed="${tm.mode === "game"}" data-tm="mode:game">🎮 Jogo do dia${tm.mode !== "game" && tm.m.game.done ? " ✔" : ""}</button></div>
    <p class="tm-sub muted">${game ? "Procure um jogo na lista: mostro quais dos 5 atributos batem com o jogo do dia (🟩 igual, 🟨 ano próximo). Acertou todos, ganhou!" : "Adivinhe a palavra de 5 letras."}</p>
    <div class="tm-board">${game ? gameBoard() : Array.from({ length: TM_ROWS }, (_, i) => rowHTML(i)).join("")}</div>${res}
    ${over ? "" : game ? gameSearch() : `<div class="tm-kb">${rows.map((r, i) => `<div class="tm-kr">${i === 2 ? `<button class="tm-k wide" data-tm="enter">ENTER</button>` : ""}${r.split("").map(keyBtn).join("")}${i === 2 ? `<button class="tm-k wide" data-tm="del" aria-label="Apagar">⌫</button>` : ""}</div>`).join("")}</div>`}</div>`;
  tm.bump = -1;
  if (game && !over) { const q = $("#tm-q"); if (q) { q.addEventListener("input", () => { tm.q = q.value; tmSug() }); tmSug(); if (reveal === undefined && tm.focusQ) q.focus() } }
}
function tmSug() {
  const box = $("#tm-sug"); if (!box) return; const q = tmNorm(tm.q || ""); if (!q) { box.innerHTML = ""; return }
  const used = new Set(tm.rows), hit = TM_GDB.filter(r => !used.has(r[0]) && tmNorm(r[0]).includes(q)).sort((x, y) => (tmNorm(x[0]).startsWith(q) ? 0 : 1) - (tmNorm(y[0]).startsWith(q) ? 0 : 1)).slice(0, 8);
  box.innerHTML = hit.length ? hit.map(r => `<button type="button" class="tm-sg" data-tm="pick" data-n="${esc(r[0])}"><b>${esc(r[0])}</b><span class="muted">${r[1]} · ${esc(r[2])}</span></button>`).join("") : `<p class="muted tm-none">Nenhum jogo com esse nome.</p>`;
}
function tmPick(name) {
  if (!tm.open || tm.done || tm.mode !== "game" || tm.rows.includes(name) || !tmFind(name)) return;
  const a = tmAnswer("game"); tm.rows.push(name); tm.q = ""; tm.focusQ = true; const idx = tm.rows.length - 1;
  const win = name === a.show || tmCodes(name, a.row) === "ggggg"; tm.won = win; tm.done = win || tm.rows.length >= TM_GROWS;
  tmSave(false);
  if (tm.done) { const was = tm.done; tm.done = false; tmRender(idx); tm.done = was; tm.fin = true; setTimeout(() => { tm.fin = false; tmFinish(); tmRender() }, 1300) } else tmRender(idx);
}
function tmType(l) { if (!tm.open || tm.done || tm.mode === "game") return; const a = tmAnswer(tm.mode); if (tm.cur.length < a.n) { tm.cur += l; tmRender() } }
function tmDel() { if (!tm.open || tm.done || tm.mode === "game") return; tm.cur = tm.cur.slice(0, -1); tmRender() }
function tmEnter() {
  if (!tm.open || tm.done || tm.mode === "game") return; const a = tmAnswer(tm.mode);
  if (tm.cur.length < a.n) { tm.bump = tm.rows.length; tmRender(); toast("Faltam letras."); return }
  const g = tm.cur; tm.rows.push(g); tm.cur = ""; const idx = tm.rows.length - 1;
  const win = g === a.key; tm.done = win || tm.rows.length >= TM_ROWS; tm.won = win;
  tmSave(false);
  if (tm.done) {   // revela a última linha e só depois mostra o resultado
    const was = tm.done; tm.done = false; tmRender(idx); tm.done = was;
    tm.fin = true; setTimeout(() => { tm.fin = false; tmFinish(); tmRender() }, 1250);
  } else tmRender(idx);
}
function tmFinish() {
  try {   // conta para a ofensiva individual (Enzolingo) e para a do grupo
    lg = lg || lgLoad(); if (lg.last !== lgToday()) { lg.streak = (lg.streak || 0) + 1; lg.last = lgToday() } lgSave(true); if (typeof rewardsCheck === "function") rewardsCheck();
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
  else if (a === "pick") tmPick(b.dataset.n); else if (a === "k") tmType(b.dataset.l); else if (a === "del") tmDel(); else if (a === "enter") tmEnter();
  else if (a === "copy") { const t = tmShareText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast("Copiado!"), () => toast("Não deu para copiar.")) }
  else if (a.startsWith("mode:")) { if (tm.fin) return; tmUse(a.slice(5)); tm.focusQ = false; tmRender() }
});
document.addEventListener("keydown", e => {
  if (!tm || !tm.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape") { tmClose(); return }
  if (tm.mode === "game") return;
  if (e.key === "Enter") { e.preventDefault(); tmEnter(); return }
  if (e.key === "Backspace") { e.preventDefault(); tmDel(); return }
  const l = tmNorm(e.key); if (e.key.length === 1 && /^[a-z]$/.test(l)) { e.preventDefault(); tmType(l) }
});
