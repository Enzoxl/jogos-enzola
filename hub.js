/* Jogos Enzola — aba "Minigames": tela única de seleção de TODOS os jogos (Enzolingo, Bichinho, Álbum, Termo e variações,
   arcade, tabuleiro e jogos online com amigos), com destaque do dia, "Continuar jogando", busca, categorias, recordes
   e ranking entre amigos.
   Também guarda o registro dos jogos novos (AR_EXT): cada um diz como montar (mount) e como parar (stop), e o arquivo do
   jogo só é baixado quando a pessoa abre (hubNeed) — o site abre mais rápido. */
const AR_EXT = {};   // id -> { mount(el), stop(), src }
const HUB_CATS = [
  { id: "dia", name: "Diários", icon: "📅", sub: "Desafios de todo dia e a Mega de sábado, iguais para todo mundo." },
  { id: "aprender", name: "Aprender e colecionar", icon: "🎓", sub: "Idiomas, quiz, bichinho e álbum." },
  { id: "amigos", name: "Com amigos online", icon: "🌐", sub: "Crie uma sala, mande o código e jogue junto." },
  { id: "arcade", name: "Arcade", icon: "🕹️", sub: "Partidas rápidas para bater recorde." },
  { id: "mesa", name: "Tabuleiro e cartas", icon: "♟️", sub: "Clássicos contra o computador ou um amigo." },
  { id: "palavras", name: "Palavras", icon: "🔤", sub: "Termo do Enzola e todas as variações." },
];
/* c1/c2: cores da capa · tag: selo · rank: tem ranking (maior é melhor; low = menor é melhor) */
const HUB = [
  { id: "mega", cat: "dia", e: "🎱", name: "Mega do Enzola", d: "Escolha 6 números e espere o sorteio de sábado, às 20h. Só com Enzola Coins.", c1: "#2f6bea", c2: "#6a25c4", tag: "Todo sábado", src: "mega.js" },
  { id: "termo", cat: "dia", e: "🟩", name: "Termo do Enzola", d: "Palavra do dia e jogo do dia. Vale ofensiva e moedas.", c1: "#16a34a", c2: "#065f46", tag: "Diário", rank: 1 },
  { id: "contexto", cat: "dia", e: "🧭", name: "Contexto do Enzola", d: "Ache a palavra secreta pelo sentido. Com dicas e os dias anteriores.", c1: "#f97316", c2: "#9a3412", tag: "Novo", rank: 1, src: "termo-mais.js" },
  { id: "pet", cat: "aprender", e: "🐣", name: "Meu Bichinho", d: "Cuide dele, vista 43 roupas, jogue os minijogos e visite os amigos.", c1: "#f59e0b", c2: "#b45309", rank: 1 },
  { id: "manager", cat: "mesa", e: "⚽", name: "Enzola Manager", d: "Seja o técnico: escale, treine, compre, venda e dispute a liga sozinho ou com amigos.", c1: "#22c55e", c2: "#14532d", tag: "Novo", rank: 1, src: "manager.js" },
  { id: "arvore", cat: "aprender", e: "🌳", name: "Árvore do Enzola", d: "Plante, colha, enfeite 8 quintais e regue a árvore dos amigos.", c1: "#4ade80", c2: "#166534", tag: "Novo", rank: 1, src: "arvore.js" },
  { id: "lingo", cat: "aprender", e: "🦛", name: "Enzolingo", d: "Lições de 2 minutos em 5 idiomas, com histórias, gramática e teste de nível.", c1: "#22c55e", c2: "#15803d", rank: 1 },
  { id: "show", cat: "aprender", e: "🎤", name: "Show do Enzolão", d: "20 perguntas, três ajudas e um prêmio que cresce. Sozinho ou com amigos.", c1: "#eab308", c2: "#a16207", tag: "Online", rank: 1, src: "show-sala.js" },
  { id: "album", cat: "aprender", e: "📖", name: "Álbum de Figurinhas", d: "Abra baús, ache as raras, complete páginas e troque com amigos.", c1: "#ec4899", c2: "#9d174d", rank: 1 },
  { id: "dueto", cat: "palavras", e: "2️⃣", name: "Termo Dueto", d: "Duas palavras ao mesmo tempo, 7 tentativas.", c1: "#0ea5e9", c2: "#1e40af", tag: "Novo", src: "termo-mais.js" },
  { id: "quarteto", cat: "palavras", e: "4️⃣", name: "Termo Quarteto", d: "Quatro palavras ao mesmo tempo, 9 tentativas.", c1: "#6366f1", c2: "#3730a3", tag: "Novo", src: "termo-mais.js" },
  { id: "treino", cat: "palavras", e: "♾️", name: "Termo Treino", d: "Partidas sem limite, fora da palavra do dia.", c1: "#14b8a6", c2: "#115e59", tag: "Novo", src: "termo-mais.js" },
  { id: "termo-en", cat: "palavras", e: "🇺🇸", name: "Termo em Inglês", d: "Inglês, francês, italiano e alemão, com a tradução no fim.", c1: "#3b82f6", c2: "#1e3a8a", tag: "Novo", src: "termo-mais.js" },
  { id: "termo-es", cat: "palavras", e: "🇪🇸", name: "Termo em Espanhol", d: "Palavras de 5 letras em espanhol.", c1: "#ef4444", c2: "#a16207", tag: "Novo", src: "termo-mais.js" },
  { id: "termo-turma", cat: "palavras", e: "🦛", name: "Termo Labum", d: "Palavras do universo do Enzola, hipopótamos e jogos.", c1: "#8b5cf6", c2: "#581c87", tag: "Novo", src: "termo-mais.js" },
  { id: "clash", cat: "amigos", e: "👑", name: "Clash Enzola", d: "Solte hipopótamos e derrube as torres. 1x1 com amigo, campanha de 15 fases e 24 cartas.", c1: "#2f6be8", c2: "#1b2a6b", tag: "Online", src: "clash.js" },
  { id: "pistas", cat: "amigos", e: "🔎", name: "As 3 Pistas do Enzola", d: "Adivinhe a palavra com até três pistas, contra um amigo online ou contra um robô.", c1: "#3b6fe8", c2: "#5a1fb0", tag: "Online", rank: 1, src: "pistas.js" },
  { id: "termo-duelo", cat: "amigos", e: "⚔️", name: "Termo Duelo", d: "De 2 a 6 pessoas na mesma palavra, ao vivo. Quem acerta primeiro leva a rodada.", c1: "#e11d48", c2: "#7f1d1d", tag: "Online", rank: 1, src: "termo-duelo.js" },
  { id: "draw", cat: "amigos", e: "🎨", name: "Desenha & Adivinha", d: "Um desenha, a turma adivinha. No fim, vocês escolhem o melhor desenho.", c1: "#f43f5e", c2: "#9f1239", tag: "Online", rank: 1, src: "desenho.js" },
  { id: "bingo", cat: "amigos", e: "🎱", name: "Bingo em Grupo", d: "Cartelas com números ou personagens e cinco jeitos de ganhar. Dá para jogar sozinho.", c1: "#a855f7", c2: "#6b21a8", tag: "Online", rank: 1, src: "bingo.js" },
  { id: "stop", cat: "amigos", e: "✋", name: "Stop (Adedanha)", d: "Uma letra, várias categorias e a turma conferindo tudo. Dá para treinar sozinho.", c1: "#06b6d4", c2: "#155e75", tag: "Online", rank: 1, src: "stop.js" },
  { id: "truco", cat: "mesa", e: "🃏", name: "Truco do Enzola", d: "Truco paulista um contra um ou em duplas, com blefe e três adversários.", c1: "#dc2626", c2: "#14532d", tag: "Online", rank: 1, src: "truco.js" },
  { id: "naval", cat: "mesa", e: "🚢", name: "Batalha Naval", d: "Esconda sua frota, use radar e bomba e afunde a do adversário.", c1: "#0284c7", c2: "#0c4a6e", tag: "Online", rank: 1, src: "naval.js" },
  { id: "chess", cat: "mesa", e: "♟️", name: "Xadrez dos Personagens", d: "5 adversários, problemas de mate, relógio e partidas com amigos.", c1: "#475569", c2: "#0f172a", tag: "Online", rank: 1, src: "xadrez.js" },
  { id: "damas", cat: "mesa", e: "⚪", name: "Damas do Enzola", d: "Regras brasileiras, 40 desafios e partidas com amigos.", c1: "#b45309", c2: "#451a03", tag: "Online", rank: 1, src: "damas.js" },
  { id: "cards", cat: "mesa", e: "🎴", name: "Duelo de Cartas", d: "87 cartas: monte seu baralho e vença a campanha.", c1: "#7c3aed", c2: "#312e81", rank: 1, src: "mesa-base.js" },
  { id: "lavajato", cat: "arcade", e: "💦", name: "Lava-Jato do Enzola", d: "Limpe 20 lugares no jato d'água, relaxando ou contra o relógio.", c1: "#38bdf8", c2: "#1e3a8a", tag: "Novo", rank: 1, src: "lavajato.js" },
  { id: "casa", cat: "arcade", e: "🛋️", name: "Casa do Enzola", d: "Decore para o grupo, monte a sua casa e visite a dos amigos.", c1: "#fbbf24", c2: "#7c3aed", tag: "Novo", rank: 1, src: "casa.js" },
  { id: "flappy", cat: "arcade", e: "🐤", name: "Flappy Enzola", d: "7 mundos, poderes e canos para raspar.", c1: "#38bdf8", c2: "#0369a1", rank: 1 , src: "flappy.js" },
  { id: "angry", cat: "arcade", e: "🎯", name: "Enzola Furioso", d: "Estilingue, 5 Enzolas com poder, 40 fases e 5 chefões.", c1: "#fb923c", c2: "#9a3412", rank: 1 , src: "angry.js" },
  { id: "car", cat: "arcade", e: "🚗", name: "Enzola Car", d: "6 pistas, manobras, corrida contra o tempo e fantasmas dos amigos.", c1: "#f97316", c2: "#9a3412", tag: "Novo", rank: 1, src: "car.js" },
  { id: "runner", cat: "arcade", e: "🏃", name: "Enzola Runner", d: "Corra, encha a Fúria e atropele tudo.", c1: "#22d3ee", c2: "#4338ca", tag: "Novo", rank: 1, src: "runner.js" },
  { id: "g2048", cat: "arcade", e: "🔢", name: "2048 dos Hipopótamos", d: "Junte os filhotes até virar o Enzola Presidente.", c1: "#f59e0b", c2: "#7c2d12", tag: "Novo", rank: 1, src: "g2048.js" },
  { id: "volei", cat: "arcade", e: "🏐", name: "Vôlei do Enzola", d: "Torneio na praia contra 8 personagens, ou 2 jogadores no mesmo aparelho.", c1: "#0ea5e9", c2: "#0c4a8f", tag: "Novo", rank: 1, src: "volei.js" },
  { id: "cadeiras", cat: "arcade", e: "🪑", name: "Dança das Cadeiras", d: "A música parou? Corra para uma cadeira antes dos outros personagens.", c1: "#e0447c", c2: "#5b1a9e", tag: "Novo", rank: 1, src: "cadeiras.js" },
  { id: "domino", cat: "mesa", e: "🁫", name: "Dominó do Enzola", d: "Em duplas ou um contra um, com carroça, lá e ló e cruzada.", c1: "#22a06b", c2: "#14532d", tag: "Novo", rank: 1, src: "domino.js" },
  { id: "blefe", cat: "mesa", e: "🎭", name: "Mesa do Mentiroso", d: "Jogue as cartas viradas, minta e descubra quem mente. Quem erra arrisca levar torta na cara.", c1: "#b0376f", c2: "#3b1452", tag: "Novo", rank: 1, src: "blefe.js" },
  { id: "soletra", cat: "palavras", e: "🔤", name: "Soletrando", d: "Ouça a palavra e soletre certinho, com acento. Desafio ou mata-mata.", c1: "#14a085", c2: "#133a7c", tag: "Novo", rank: 1, src: "soletra.js" },
  { id: "piano", cat: "arcade", e: "🎹", name: "Piano do Enzola", d: "41 músicas do site no ritmo, com música completa, modo sem fim e ranking por música.", c1: "#a855f7", c2: "#3b0d6b", tag: "Novo", rank: 1, src: "piano.js" },
  { id: "story", cat: "arcade", e: "🎬", name: "Enzola Story", d: "As 22 historinhas do Instagram, agora jogáveis, com Maratona, minijogos e álbum de cenas.", c1: "#ff7a3c", c2: "#5b1d6b", tag: "Novo", rank: 1, src: "story.js" },
  { id: "namoro", cat: "arcade", e: "💘", name: "Conquiste o Enzola", d: "Simulador de namoro cômico: encontros, escolhas, minijogos e 19 finais.", c1: "#ff6f9f", c2: "#4a1a5c", tag: "Novo", rank: 1, src: "namoro.js" },
  { id: "boneco", cat: "arcade", e: "🥊", name: "Boneco de Pancada", d: "Soque, arremesse, congele e molhe bonecos que merecem. Alivie o estresse!", c1: "#f87171", c2: "#4c1d95", tag: "Novo", rank: 1, src: "boneco.js" },
  { id: "torre", cat: "arcade", e: "🗼", name: "Torre de Hipopótamos", d: "Empilhe no tempo certo e suba até o espaço.", c1: "#a3e635", c2: "#3f6212", tag: "Novo", rank: 1, src: "torre.js" },
  { id: "eleicao", cat: "arcade", e: "🗳️", name: "Enzola Presidente", d: "Modo rápido ou completo: campanha pelo Brasil, debate, 2º turno, Congresso, crises e reeleição.", c1: "#16a34a", c2: "#1e3a8a", tag: "Novo", rank: 1, src: "eleicao.js" },
  { id: "zoo", cat: "arcade", e: "🦁", name: "Zoológico do Enzola", d: "Monte áreas, compre 31 animais, receba visitantes e faça o zoológico crescer.", c1: "#2f8f3c", c2: "#14532d", tag: "Novo", rank: 1, src: "zoo.js" },
  { id: "cidade", cat: "arcade", e: "🏙️", name: "Prefeito de Enzópolis", d: "Governe uma cidade em 3D: construa, resolva problemas e agrade o povo.", c1: "#0ea5e9", c2: "#14532d", tag: "Novo", rank: 1, src: "cidade.js" },
  { id: "snake", cat: "arcade", e: "🍉", name: "Cobra do Hipopótamo", d: "3 modos, frutas especiais e muita melancia.", c1: "#4ade80", c2: "#166534", rank: 1, src: "cobra.js" },
  { id: "memory", cat: "arcade", e: "🧠", name: "Jogo da Memória", d: "3 modos, dois baralhos e pares especiais.", c1: "#c084fc", c2: "#6d28d9", rank: 1, src: "memoria.js" },
  { id: "find", cat: "arcade", e: "🔎", name: "Cadê o Enzola?", d: "30 fases para achar quem se esconde na multidão.", rank: 1, c1: "#facc15", c2: "#854d0e" },
  { id: "puzzle", cat: "arcade", e: "🧩", name: "Quebra-cabeça", d: "Encaixe, troque ou deslize: 30 fases e todas as fotos.", rank: 1, c1: "#2dd4bf", c2: "#134e4a" },
  { id: "race", cat: "arcade", e: "🏁", name: "Corrida de Hipopótamos", d: "Pule, use o turbo e vença as 4 copas.", rank: 1, c1: "#f87171", c2: "#7f1d1d" },
];
const HUB_ARCADE = new Set(["snake", "cards", "race", "find", "puzzle", "draw", "flappy", "memory", "chess", "bingo"]);
const hubGame = id => HUB.find(g => g.id === id);
const hub = { q: "", cat: "todos", cur: null };

/* ---------- recordes (local + ranking entre amigos no servidor) ---------- */
const hubBestKey = id => "hub-best:" + id + ":" + (user ? user.id : "x");
function hubBest(id) { const v = lsGet(hubBestKey(id)); return typeof v === "number" ? v : null }
/* chamado pelos jogos ao terminar uma partida. Devolve true se for recorde pessoal. */
function hubScore(id, score, opts = {}) {
  if (!user || typeof score !== "number" || !isFinite(score)) return false;
  const old = hubBest(id), better = old == null || (opts.low ? score < old : score > old);
  if (better) lsSet(hubBestKey(id), score);
  if (better && sb) sb.rpc("score_submit", { p_game: id, p_score: Math.round(score), p_low: !!opts.low }).then(() => { }, () => { });
  return better;
}
async function hubRanking(id) {
  const g = hubGame(id); if (!g) return;
  modalShell(`<h2>🏆 Ranking · ${esc(g.name)}</h2><p class="sub">Você e seus amigos</p><div class="hub-rk" id="hub-rk"><div class="muted">Carregando…</div></div>`, false);
  const ids = [user.id, ...(typeof frAccepted === "function" ? frAccepted().map(other) : [])];
  let rows = [];
  const r = await sb.from("game_scores").select("*").eq("game", id).in("user_id", ids);
  if (!r.error) rows = r.data || [];
  const mine = hubBest(id); if (mine != null && !rows.some(x => x.user_id === user.id)) rows.push({ user_id: user.id, score: mine });
  rows.sort((a, b) => b.score - a.score);
  const box = $("#hub-rk"); if (!box) return;
  if (!rows.length) { box.innerHTML = `<div class="hub-rk-empty">Ninguém jogou ainda. Seja o primeiro! 🦛</div>`; return }
  box.innerHTML = rows.slice(0, 30).map((x, i) => { const p = x.user_id === user.id ? { nickname: nick(), avatar: profile && profile.avatar } : (typeof pOf === "function" ? pOf(x.user_id) : {}) || {};
    return `<div class="hub-rk-r${x.user_id === user.id ? " me" : ""}"><b class="hub-rk-n">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</b><span class="av xs">${avatar(p.avatar)}</span><span>${nmHTML(p, p.nickname || p.username || "amigo")}${x.user_id === user.id ? " (você)" : ""}</span><b>${x.score}</b></div>` }).join("")
    + (r.error ? `<p class="muted" style="margin-top:10px;font-size:13px">O ranking entre amigos aparece quando o banco estiver atualizado (migracao-dez-2026.sql). Por enquanto, este é o seu recorde neste aparelho.</p>` : "");
}

/* ---------- carregar o arquivo do jogo só quando abrir ---------- */
const hubLoaded = {}, HUB_PRE = { "clash.js": "grupo-base.js", "turma.js": "mesa-base.js", "zoo.js": ["turma.js", "zoo-dados.js"], "mega.js": "turma.js", "cadeiras.js": "turma.js", "domino.js": "turma.js", "blefe.js": "turma.js", "pistas.js": ["turma.js", "grupo-base.js"], "soletra.js": "turma.js", "volei.js": "turma.js", "lavajato.js": "lavajato-mais.js", "casa.js": "casa-mais.js", "eleicao.js": "eleicao-mais.js", "cidade.js": "cidade-dados.js", "angry.js": "angry-fases.js", "angry-fases.js": "matter.min.js", "namoro.js": "namoro-falas.js", "manager.js": "manager-pos.js", "piano.js": "piano-notas.js", "truco.js": "mesa-base.js", "naval.js": "mesa-base.js", "damas.js": "mesa-base.js", "xadrez.js": "xadrez-motor.js", "xadrez-motor.js": "mesa-base.js", "grupo-base.js": "mesa-base.js", "stop-palavras.js": "grupo-base.js", "stop.js": "stop-palavras.js", "termo-duelo.js": ["termo-palavras.js", "grupo-base.js"], "termo-mais.js": ["termo-palavras.js", "termo-mundo.js"], "desenho-palavras.js": "grupo-base.js", "desenho.js": "desenho-palavras.js", "bingo.js": "grupo-base.js", "show-sala.js": "grupo-base.js" };   // arquivo que precisa vir antes
function hubNeed(src) {
  if (!src) return Promise.resolve();
  if (hubLoaded[src]) return hubLoaded[src];
  const falta = [].concat(HUB_PRE[src] || []).filter(x => !hubReady[x]); if (falta.length) return Promise.all(falta.map(hubNeed)).then(() => hubNeed(src));
  return hubLoaded[src] = new Promise((res, rej) => { const s = document.createElement("script"); s.src = src + "?v=" + (window.APP_V || "1"); s.onload = () => { hubReady[src] = 1; res() }; s.onerror = () => { delete hubLoaded[src]; rej(new Error("load")) }; document.head.appendChild(s) });
}

/* se algum caminho abrir um jogo cujo arquivo ainda não foi baixado, baixa e desenha de novo */
const hubReady = {};
function hubLazy(id) {
  const g = hubGame(id); if (!g || !g.src || hubReady[g.src]) return false;
  const el = $("#idiomas"); if (el) el.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Abrindo ${esc(g.name)}…</div>`;
  hubNeed(g.src).then(() => { hubReady[g.src] = 1; if (mgTab === "arcade" && arSel === id) renderLingo() }, () => { toast("Não consegui abrir o jogo. Confira a internet."); hubHome() });
  return true;
}
/* ---------- abrir / voltar ---------- */
function hubRecent(id) { const a = (lsGet("hub-recent") || []).filter(x => x !== id); a.unshift(id); lsSet("hub-recent", a.slice(0, 8)) }
function hubStopExt() { const c = hub.cur; if (c && AR_EXT[c] && AR_EXT[c].stop) try { AR_EXT[c].stop() } catch (e) { console.error(e) } hub.cur = null }
async function hubGo(id, fromRoute) {
  const g = hubGame(id); if (!g) return;
  if (id !== "termo" && typeof lateOk === "function" && !lateOk()) { try { await window.jeLate.go() } catch (e) { toast("Não consegui abrir o jogo. Confira a internet e tente de novo."); return } }
  hubRecent(id);
  if (id === "termo") { if (typeof tmOpen === "function") tmOpen(); return }
  hubStopExt();
  if (g.src) {
    try { await hubNeed(g.src) } catch (e) { toast("Não consegui abrir o jogo. Confira a internet e tente de novo."); return }
  }
  if (id === "lingo") mgTab = "game";
  else if (id === "pet") mgTab = "pet";
  else if (id === "album") mgTab = "album";
  else {
    mgTab = "arcade"; arSel = id; hub.cur = AR_EXT[id] ? id : null;
    if (id === "cards" && typeof cg !== "undefined") cg.view = "menu";
    if (AR_EXT[id] && AR_EXT[id].mode) AR_EXT[id].mode(id);
  }
  if (fromRoute) return;
  if (location.hash.replace("#", "").split("/")[0] !== "idiomas") location.hash = "#idiomas"; else renderLingo();
  window.scrollTo({ top: 0 });
}
function hubHome() {
  hubStopExt();
  if (typeof snStop === "function") snStop();
  if (typeof ptListenStop === "function") ptListenStop();
  mgTab = "hub"; if (typeof arSel !== "undefined") arSel = null;
  if (location.hash.replace("#", "").split("/")[0] !== "idiomas") location.hash = "#idiomas"; else renderLingo();
  window.scrollTo({ top: 0 });
}
addEventListener("hashchange", () => { if (location.hash.replace("#", "").split("/")[0] !== "idiomas") hubStopExt() });

/* ---------- desenho da tela ---------- */
/* destaque do dia: só entram jogos que dão moedas; a primeira vez do dia que você ganha moedas nele rende um bônus de ouro */
const HUB_SRC = { zoo: "zoo", clash: "clash", cadeiras: "cadeiras", domino: "domino", blefe: "blefe", pistas: "pistas", soletra: "soletra", volei: "volei", cidade: "cidade", eleicao: "eleicao", angry: "angry", car: "car", snake: "snake", flappy: "flappy", cards: "cards", manager: "manager", find: "find", puzzle: "puzzle", truco: "truco", naval: "naval", chess: "chess", damas: "damas", g2048: "g2048", runner: "runner", torre: "torre", memory: "memory", race: "corrida", lavajato: "lavajato", casa: "casa", boneco: "boneco", namoro: "namoro", piano: "piano", story: "story", dueto: "termo_mais", quarteto: "termo_mais", treino: "termo_mais" };
const HUB_BONUS = 40;
const hubBonusKey = () => "hub-bonus:" + (user ? user.id : "anon"), hubDay = () => typeof spDay === "function" ? spDay(0) : new Date().toISOString().slice(0, 10);
const hubBonusGot = () => lsGet(hubBonusKey()) === hubDay();
function hubBonus(source) {
  if (!user || hubBonusGot() || typeof lgAward !== "function") return;
  const d = hubDaily(); if (!d || HUB_SRC[d.id] !== source) return;
  lsSet(hubBonusKey(), hubDay()); lgAward(HUB_BONUS, "destaque", { group: false });
  toast(`⭐ Bônus do destaque do dia: +${HUB_BONUS} Enzola Coins 🪙`);
  try { if (typeof renderLingo === "function" && tab === "idiomas" && mgTab === "hub") renderLingo() } catch (e) { }
}
/* um jogo está montado na tela: redesenhar a aba agora reiniciaria a partida */
const hubJogando = () => mgTab === "arcade" && !!hub.cur && !!AR_EXT[hub.cur];
const hubDaily = () => { const pool = HUB.filter(g => HUB_SRC[g.id]); const d = typeof spDay === "function" ? spDay(0) : new Date().toISOString().slice(0, 10); let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; return pool[h % pool.length] };
/* capas ilustradas (pasta capas/, uma por jogo). Se faltar a imagem, fica o emoji no gradiente. */
const HUB_ART = new Set(["zoo", "mega", "clash", "cadeiras", "domino", "blefe", "pistas", "soletra", "volei", "manager", "arvore", "lavajato", "casa", "album", "angry", "bingo", "boneco", "namoro", "story", "piano", "car", "cards", "chess", "cidade", "contexto", "damas", "draw", "dueto", "eleicao", "find", "flappy", "g2048", "lingo", "memory", "naval", "pet", "puzzle", "quarteto", "race", "runner", "show", "snake", "stop", "termo-duelo", "termo-en", "termo-es", "termo-turma", "termo", "torre", "treino", "truco"]);
function hubCover(g, big) {
  if (HUB_ART.has(g.id)) return `<div class="hub-cv art" style="--c1:${g.c1};--c2:${g.c2}" aria-hidden="true"><img src="capas/${g.id}.webp" alt="" loading="lazy" decoding="async"></div>`;
  return `<div class="hub-cv" style="--c1:${g.c1};--c2:${g.c2}" aria-hidden="true"><i class="hub-cv-p"></i><span class="hub-cv-e${big ? " big" : ""}">${g.e}</span></div>`;
}
function hubCard(g) {
  const best = g.rank ? hubBest(g.id) : null;
  return `<article class="hub-card" data-hub="${g.id}">
    ${hubCover(g)}<button type="button" class="hub-open" aria-label="Jogar ${esc(g.name)}"></button><button class="hub-fav${hubFavs().includes(g.id) ? " on" : ""}" data-hub-fav="${g.id}" aria-pressed="${hubFavs().includes(g.id)}" aria-label="${hubFavs().includes(g.id) ? "Tirar dos favoritos" : "Favoritar"} ${esc(g.name)}" title="Favoritar">${hubFavs().includes(g.id) ? "★" : "☆"}</button>${g.id === "arvore" && arvPede() ? `<em class="hub-tag t-av">Precisa de você</em>` : g.tag ? `<em class="hub-tag t-${g.tag === "Online" ? "on" : g.tag === "Diário" ? "dia" : "new"}">${g.tag}</em>` : ""}
    <div class="hub-ct"><b>${esc(g.name)}</b><small>${esc(g.d)}</small>
      <div class="hub-meta">${best != null ? `<span class="hub-best">${AK.G[g.id] ? AK.medSvg(AK.gs(g.id).m || AK.medalha(g.id, best), 20) : "🏆"} ${best}</span>` : ""}${g.rank ? `<button class="hub-mini" data-hub-rk="${g.id}" aria-label="Ranking de ${esc(g.name)}" title="Ranking entre amigos">Ranking</button>` : ""}${HUB_ARCADE.has(g.id) || AR_HELP_X(g.id) ? `<button class="hub-mini" data-hub-how="${g.id}" aria-label="Como jogar ${esc(g.name)}">Como jogar</button>` : ""}</div></div>
  </article>`;
}
/* jogos favoritos: estrela em cada card, seção "Favoritos" no topo e filtro próprio. Ficam salvos na conta (e no aparelho). */
function hubFavs() { const a = (profile && profile.settings && Array.isArray(profile.settings.favs)) ? profile.settings.favs : (lsGet("hub-fav:" + (user ? user.id : "x")) || []); return a.filter(id => hubGame(id)) }
function hubFavToggle(id) {
  const a = hubFavs(), on = a.includes(id), n = on ? a.filter(x => x !== id) : [id, ...a];
  lsSet("hub-fav:" + (user ? user.id : "x"), n);
  if (profile) { profile.settings = { ...(profile.settings || {}), favs: n }; try { if (typeof saveProfile === "function" && sb) saveProfile({ settings: profile.settings }) } catch (e) { } }
  toast(on ? "Tirado dos favoritos." : "⭐ Adicionado aos favoritos!");
  return !on;
}
function hubFavSec() { const f = hubFavs(); return f.length ? `<section class="hub-sec hub-favs"><div class="hub-sh"><h3>⭐ Seus favoritos</h3><small>Toque na estrela de um jogo para tirar ou colocar aqui.</small></div><div class="hub-row">${f.map(hubGame).map(hubCard).join("")}</div></section>` : "" }
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-hub-fav]"); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const id = b.dataset.hubFav, on = hubFavToggle(id);
  if (hub.cat === "fav") { renderLingo(); return }
  $$(`[data-hub-fav="${id}"]`).forEach(x => { x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); x.textContent = on ? "★" : "☆" });
  b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  // atualiza a seção de favoritos sem pular a página
  const old = $(".hub-favs"), anchor = old || $(".hub-tools"); if (!anchor || hub.cat !== "todos" || hub.q.trim()) return;
  const y0 = b.getBoundingClientRect().top, html = hubFavSec();
  if (old) { if (html) old.outerHTML = html; else old.remove() } else if (html) anchor.insertAdjacentHTML("afterend", html);
  const nb = [...$$(`[data-hub-fav="${id}"]`)].find(x => !x.closest(".hub-favs")) || $(`[data-hub-fav="${id}"]`);
  if (nb && !b.isConnected) window.scrollBy(0, nb.getBoundingClientRect().top - y0); else if (b.isConnected) window.scrollBy(0, b.getBoundingClientRect().top - y0);
  const c = $('[data-hub-cat="fav"]'); if (c) c.innerHTML = `⭐ Favoritos${hubFavs().length ? ` <small>${hubFavs().length}</small>` : ""}`;
}, true);
/* a Árvore deixa marcada a hora em que vai precisar de cuidado (S.pz, em arvore.js) */
function arvPede() { try { const s = user && JSON.parse(localStorage.getItem("arvore:" + user.id) || "null"); return !!(s && s.pz && Date.now() > s.pz) } catch (e) { return false } }
const arvAviso = () => { if (!user || document.hidden || !arvPede() || AK.aberto() || document.body.dataset.arGame || lsGet("arv-av") === hubDay()) return; lsSet("arv-av", hubDay()); toast("Sua árvore precisa de cuidado. Passe nos Minigames.") };
setTimeout(arvAviso, 9000); setInterval(arvAviso, 6e5);
const AR_HELP_X = id => typeof AR_HELP !== "undefined" && !!AR_HELP[id];
function hubRender(el) {
  const coins = (typeof W !== "undefined" && W.data && typeof W.data.coins === "number") ? W.data.coins : (typeof lg !== "undefined" && lg ? lg.goiabas || 0 : 0);
  const q = hub.q.trim().toLowerCase(), norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const favs = hubFavs(), list = (hub.cat === "fav" ? favs.map(hubGame) : HUB).filter(g => (hub.cat === "todos" || hub.cat === "fav" || g.cat === hub.cat) && (!q || norm(g.name + " " + g.d).includes(norm(q))));
  const rec = (lsGet("hub-recent") || []).map(hubGame).filter(Boolean).slice(0, 6);
  const day = hubDaily(), tm = typeof tmLoad === "function" && user ? tmLoad() : null;
  const tmDone = tm && tm.m && tm.m.word.done && tm.m.game.done;
  let lgXp = 0; try { lg = lg || lgLoad(); lgXp = lg.dayXp || 0 } catch (e) { } const lgDone = lgXp >= (typeof LG_GOAL !== "undefined" ? LG_GOAL : 30);
  const sections = hub.cat === "todos" && !q
    ? (() => { const sec = c => { const gs = list.filter(g => g.cat === c.id); return gs.length ? `<section class="hub-sec s-${c.id}"><div class="hub-sh"><h3>${c.icon} ${c.name}</h3><small>${c.sub}</small></div>${c.id === "arcade" && user ? AK.hubBox() : ""}<div class="hub-row">${gs.map(hubCard).join("")}</div></section>` : "" }; return HUB_CATS.map(sec).join("") })()
    : `<section class="hub-sec"><div class="hub-grid">${list.map(hubCard).join("") || `<div class="hub-none">Nenhum jogo encontrado para “${esc(hub.q)}”.</div>`}</div></section>`;
  el.innerHTML = `<div class="hub">
    <div class="hub-head"><div><h2 class="h">Minigames</h2><p class="muted">${HUB.length} jogos para jogar sozinho ou com o grupo.</p></div>
      <div class="hub-cs">${typeof moChip === "function" ? moChip() : ""}<button class="hub-coins" data-hub="shop" title="Suas Enzola Coins · abrir a loja"><img src="loja/coin.webp" alt="" width="22" height="22"><b>${preco(coins)}</b><span>Enzola Coins</span></button></div></div>
    ${!q && hub.cat === "todos" && arvPede() ? `<button class="hub-av" data-hub="arvore"><img src="arvore/t0.webp" alt="" width="40" height="40"><span><b>Sua árvore precisa de cuidado</b>Passe lá antes que ela adoeça.</span><em>Cuidar</em></button>` : ""}
    ${!q && hub.cat === "todos" ? `<div class="hub-hero">
      <article class="hub-feat" data-hub="${day.id}" style="--c1:${day.c1};--c2:${day.c2}" role="button" tabindex="0" aria-label="Destaque do dia: ${esc(day.name)}">
        <i class="hub-cv-p"></i><div class="hub-feat-t"><em>⭐ Destaque do dia</em><b>${esc(day.name)}</b><p>${esc(day.d)}</p><span class="hub-gold${hubBonusGot() ? " got" : ""}">${hubBonusGot() ? "✔ Bônus de hoje recebido" : "🪙 +" + HUB_BONUS + " de bônus no 1º ganho de moedas hoje"}</span><span class="btn hub-play">Jogar agora ▶</span></div>${HUB_ART.has(day.id) ? `<img class="hub-feat-img" src="capas/${day.id}.webp" alt="" aria-hidden="true">` : `<span class="hub-feat-e" aria-hidden="true">${day.e}</span>`}</article>
      <div class="hub-col">
      <div class="hub-car" data-i="${hub.slide || 0}" aria-roledescription="carrossel" aria-label="Termo e Enzolingo">
        <article class="hub-feat tm hub-sl" data-hub="termo" role="button" tabindex="0" aria-label="Termo do Enzola">
          <div class="hub-tm" aria-hidden="true">${"TERMO".split("").map((l, i) => `<i class="${["g", "y", "x", "g", "y"][i]}">${l}</i>`).join("")}</div>
          <div class="hub-feat-t"><em>📅 Termo de hoje #${typeof tmNum === "function" ? tmNum() : ""}</em><b>${tmDone ? "Feito! Volte amanhã" : "Palavra e jogo do dia"}</b><p>${tmDone ? "Que tal o Dueto ou o Quarteto?" : "Mantenha sua ofensiva acertando hoje."}</p><span class="btn hub-play">${tmDone ? "Ver resultado" : "Jogar"} ▶</span></div>
        </article>
        <article class="hub-feat lgs hub-sl" data-hub="lingo" role="button" tabindex="0" aria-label="Enzolingo">
          <span class="hub-feat-e" aria-hidden="true">🦛</span>
          <div class="hub-feat-t"><em>🌎 Enzolingo</em><b>${lgDone ? "Meta de hoje batida!" : "Lição de 2 minutos"}</b><p>${lgDone ? "Continue treinando e mantenha a ofensiva 🔥" : `Meta de hoje: ${lgXp}/${typeof LG_GOAL !== "undefined" ? LG_GOAL : 30} XP · inglês e espanhol.`}</p><span class="btn hub-play">${lgDone ? "Treinar mais" : "Estudar"} ▶</span></div>
        </article>
        <button class="hub-ar l" data-hub-car="-1" aria-label="Anterior">‹</button><button class="hub-ar r" data-hub-car="1" aria-label="Próximo">›</button>
        <div class="hub-dots" aria-hidden="true"><i></i><i></i></div>
      </div>
      ${hubAlbumBox()}
      </div>
    </div>` : ""}
    ${rec.length && !q && hub.cat === "todos" ? `<section class="hub-sec"><div class="hub-sh"><h3>⏯️ Continuar jogando</h3></div><div class="hub-rec">${rec.map(g => `<button class="hub-rc" data-hub="${g.id}" style="--c1:${g.c1};--c2:${g.c2}"><span>${g.e}</span><b>${esc(g.name)}</b></button>`).join("")}</div></section>` : ""}
    <div class="hub-tools"><label class="inp hub-q"><svg class="ic"><use href="#i-search"/></svg><input type="search" id="hub-q" placeholder="Procurar um jogo" value="${esc(hub.q)}" aria-label="Procurar um jogo" autocomplete="off"></label>
      <div class="hub-cats" role="tablist" aria-label="Categorias"><button role="tab" aria-selected="${hub.cat === "todos"}" data-hub-cat="todos">Todos</button><button role="tab" aria-selected="${hub.cat === "fav"}" data-hub-cat="fav">⭐ Favoritos${favs.length ? ` <small>${favs.length}</small>` : ""}</button>${HUB_CATS.map(c => `<button role="tab" aria-selected="${hub.cat === c.id}" data-hub-cat="${c.id}">${c.icon} ${c.name.split(" ")[0] === "Com" ? "Online" : c.name.split(" e ")[0]}</button>`).join("")}</div></div>
    ${hub.cat === "todos" && !q ? hubFavSec() : ""}
    ${hub.cat === "fav" && !list.length ? `<div class="hub-none">⭐ Você ainda não tem favoritos.<br>Toque na estrela <b>☆</b> no canto de qualquer jogo para ele aparecer aqui.</div>` : sections}
  </div>`;
  hubCarStart();
  if (hub.focusQ) { const i = $("#hub-q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length) } hub.focusQ = false }
}
/* caixa pequena: complete seu álbum */
function hubAlbumBox() {
  let own = 0, tot = 0, chests = 0; try { own = typeof albumOwned === "function" ? albumOwned() : 0; tot = typeof ALBUM !== "undefined" ? ALBUM.length : 0; lg = lg || lgLoad(); chests = lg.chests || 0 } catch (e) { }
  if (!tot) return "";
  const pct = Math.round(own / tot * 100), done = own >= tot;
  return `<article class="hub-alb" data-hub="album" role="button" tabindex="0" aria-label="Complete seu álbum: ${own} de ${tot} figurinhas"><span class="hub-alb-e" aria-hidden="true">📖</span>
    <div class="hub-alb-t"><b>${done ? "Álbum completo! 🏆" : "Complete seu álbum"}</b><div class="hub-alb-b" role="meter" aria-label="Figurinhas do álbum" aria-valuemin="0" aria-valuemax="${tot}" aria-valuenow="${own}"><i style="width:${pct}%"></i></div><small>${own}/${tot} figurinhas${chests ? ` · 🎁 ${chests} baú${chests > 1 ? "s" : ""} para abrir` : ""}</small></div><span class="hub-alb-go" aria-hidden="true">›</span></article>`;
}
/* cartão Termo / Enzolingo: setinhas e troca automática */
hub.slide = 0;
function hubCarSet(i) { hub.slide = (i + 2) % 2; const c = $(".hub-car"); if (c) c.dataset.i = hub.slide }
function hubCarStart() {
  clearInterval(hub.carT); hub.carT = 0; if (!$(".hub-car") || mgReduce()) return;
  hub.carT = setInterval(() => { const c = $(".hub-car"); if (!c || tab !== "idiomas") { clearInterval(hub.carT); hub.carT = 0; return } if (c.matches(":hover") || document.hidden) return; hubCarSet(hub.slide + 1) }, 5000);
}
/* barra fina de volta nas telas que não têm HUD próprio (Enzolingo, Álbum) */
function hubBar(title) { return `<div class="hub-bar"><button class="btn ghost sm" data-hub-home>← Minigames</button><b>${esc(title)}</b></div>` }

document.addEventListener("click", e => {
  const t = e.target; let b;
  if ((b = t.closest("[data-hub-car]"))) { e.stopPropagation(); hubCarSet(hub.slide + (+b.dataset.hubCar)); hubCarStart(); return }
  if ((b = t.closest("[data-hub-rk]"))) { e.stopPropagation(); hubRanking(b.dataset.hubRk); return }
  if ((b = t.closest("[data-hub-how]"))) { e.stopPropagation(); if (typeof arHow === "function") arHow(b.dataset.hubHow); return }
  if ((b = t.closest("[data-hub-cat]"))) { hub.cat = b.dataset.hubCat; renderLingo(); return }
  if ((b = t.closest("[data-hub-home]"))) { hubHome(); return }
  if ((b = t.closest("[data-hub]"))) { if (b.dataset.hub === "shop") { if (typeof lgShopOpen === "function") lgShopOpen(); return } hubGo(b.dataset.hub); return }
});
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-hub][role=button]")) { e.preventDefault(); hubGo(e.target.dataset.hub) } });
document.addEventListener("input", e => { if (e.target.id === "hub-q") { hub.q = e.target.value; hub.focusQ = true; renderLingo() } });

/* ---------- ajudantes dos jogos novos ---------- */
/* moedas por partida (limite por jogada e por dia no servidor: earn_rules) */
const MG_FILA = new Set(["arvore", "lavajato", "casa"]);   // estes guardam as próprias moedas e tentam de novo sozinhos
async function mgEarn(source, coins, ref) {
  coins = Math.round(coins || 0); if (coins <= 0 || typeof ganhaMoedas !== "function" || !user) return 0;
  try { hubBonus(source) } catch (e) { }
  // sem a carteira no servidor, as moedas ficam na conta pelo mesmo caminho das lições (lgAward)
  const antigo = () => { const n = lgAward(coins, source); if (n > 0) toast(`+${n} Enzola Coins 🪙`); return n };
  if (typeof W !== "undefined" && W.missing) return antigo();
  const r = await ganhaMoedas(source, coins, { ref, semFila: MG_FILA.has(source) });
  if (!r && W.missing) return antigo();
  const got = (r && r.got) || 0; if (got > 0) toast(`+${got} Enzola Coins 🪙`); return got;
}
const mgImgs = {};
function mgImg(src) { let i = mgImgs[src]; if (!i) { i = mgImgs[src] = new Image(); i.decoding = "async"; i.src = src } return i }
const mgReduce = () => typeof reduceMotion === "function" ? reduceMotion() : matchMedia("(prefers-reduced-motion: reduce)").matches;
/* cabeçalho padrão dos jogos novos */
function mgHud(title, stats, extra) {
  return `<div class="ar-hud"><button class="btn ghost sm" data-ar="back" aria-label="Voltar aos minigames">← Minigames</button><b class="cg-ttl">${title}</b>${(stats || []).map(([k, id, v]) => `<div class="ar-sc"><span>${k}</span><b id="${id}">${v}</b></div>`).join("")}${extra || ""}</div>`;
}
/* laço de animação com passo fixo (fluido em 60 e 120 Hz) que para sozinho quando o canvas sai da tela */
/* imagem já reduzida para o tamanho em que aparece: desenhar a foto inteira a cada quadro pesa no celular e serrilha a borda */
const mgSprs = new WeakMap();
function mgSprite(im, px) {
  if (!(im && im.complete && im.naturalWidth && px > 0)) return im; const w = Math.ceil(px / 16) * 16; if (w * 1.15 >= im.naturalWidth) return im;
  let m = mgSprs.get(im); if (!m) mgSprs.set(im, m = {}); if (m[w]) return m[w];
  let c = im, cw = im.naturalWidth, ch = im.naturalHeight; const h = Math.round(ch * w / cw);
  while (cw / 2 > w) { cw = Math.round(cw / 2); ch = Math.round(ch / 2); const t = document.createElement("canvas"); t.width = cw; t.height = ch; t.getContext("2d").drawImage(c, 0, 0, cw, ch); c = t }
  const f = document.createElement("canvas"); f.width = w; f.height = h; const x = f.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, w, h); return m[w] = f;
}
function mgLoop(cv, step, draw, hz = 120) {
  let raf = 0, last = 0, acc = 0, alive = true; const dt = 1 / hz;
  const f = now => {
    if (!alive || !cv.isConnected) { alive = false; return }
    raf = requestAnimationFrame(f);
    if (document.hidden) { last = now; return }
    const el = Math.min(.1, ((now - (last || now)) / 1000) || 0); last = now; acc += el;
    while (acc >= dt) { step(dt); acc -= dt }
    draw(acc / dt);
  };
  raf = requestAnimationFrame(f);
  return () => { alive = false; cancelAnimationFrame(raf) };
}
/* canvas nítido em qualquer tela (usa a densidade de pixels do aparelho) */
function mgFitCanvas(cv, w, h) {
  const dpr = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const cx = cv.getContext("2d"); cx.setTransform(dpr, 0, 0, dpr, 0, 0); return cx;
}
