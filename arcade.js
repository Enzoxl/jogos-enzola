/* Jogos Enzola — aba "Outros jogos": lista de minigames. Primeiro: Cobra do Hipopótamo (estilo Snake). */
const AR_GAMES = [
  { id: "snake", emoji: "🍉", name: "Cobra do Hipopótamo", desc: "Guie o hipopótamo, coma melancias e cresça sem bater na parede nem em si mesmo." },
  { id: "cards", emoji: "🃏", name: "Duelo de Cartas", desc: "55 cartas de hipopótamos, personagens e skins. Escolha o atributo certo e vença a CPU em 5 rodadas." },
  { id: "race", emoji: "🏁", name: "Corrida de Hipopótamos", desc: "Escolha o hipopótamo vencedor, aposte Enzola Coins e receba o dobro se ele ganhar." },
  { id: "find", emoji: "🔎", name: "Cadê o Enzola?", desc: "Ache o hipopótamo escondido em cenários lotados de personagens, antes do tempo acabar." },
  { id: "puzzle", emoji: "🧩", name: "Quebra-cabeça de Hipopótamos", desc: "Monte as fotos do álbum: 3 tamanhos, dicas e moedas na primeira vez que completar cada foto." },
  { id: "draw", emoji: "🎨", name: "Desenha & Adivinha", desc: "Estilo Gartic, online com amigos: um desenha a palavra secreta, os outros adivinham no chat. Salas com código." },
  { id: "flappy", emoji: "🐤", name: "Flappy Enzola", desc: "O Enzola voa entre os canos! Toque para bater as asas e bata seu recorde." },
  { id: "angry", emoji: "🎯", name: "Enzola Furioso", desc: "Estilo Angry Birds: lance o Enzola no estilingue e derrube as máscaras do Free Fire. 5 fases com estrelas." },
  { id: "memory", emoji: "🧠", name: "Jogo da Memória", desc: "Encontre os pares de fotos de hipopótamos do álbum. 3 tamanhos e recorde por nível." },
  { id: "chess", emoji: "♟️", name: "Xadrez dos Personagens", desc: "Xadrez completo contra o computador ou em 2 jogadores, com os personagens da loja. O Enzola é o rei!" },
  { id: "bingo", emoji: "🎱", name: "Bingo em Grupo", desc: "Online com amigos: cada um com sua cartela, o anfitrião sorteia e o primeiro a fazer BINGO ganha. Salas com código." },
  { id: "soon2", emoji: "🎯", name: "Em breve", desc: "Mais um minigame chegando.", soon: true },
];
let arSel = null;
// a Cobra do Hipopótamo mora em cobra.js; estes nomes continuam aqui porque outras telas chamam ao trocar de jogo
const SN = { dayCap: 80, levels: [{ pts: 3, coins: 2 }, { pts: 8, coins: 5 }, { pts: 15, coins: 10 }, { pts: 25, coins: 16 }, { pts: 40, coins: 24 }, { pts: 60, coins: 35 }, { pts: 90, coins: 50 }] };
const snStop = () => { };
let arKeysBound = false;

function arcadeHTML() {
  if (typeof AR_EXT !== "undefined" && AR_EXT[arSel]) return `<div id="x-root" class="x-root"></div>`;   // jogos novos (hub.js)
  if (arSel === "cards") return `<div id="cg-root"></div>`;
  if (arSel === "race") return `<div id="rc-root"></div>`;
  if (arSel === "find") return `<div id="fh-root"></div>`;
  if (arSel === "puzzle") return `<div id="pz-root"></div>`;
  if (arSel === "draw") return `<div id="dg-root"></div>`;
  if (arSel === "angry") return `<div id="ab-root"></div>`;
  if (arSel === "memory") return `<div id="mm-root"></div>`;
  if (arSel === "chess") return `<div id="xd-root"></div>`;
  if (arSel === "bingo") return `<div id="bg-root"></div>`;
  return `<div class="sec-head"><div><h2 class="h">Outros jogos</h2><p class="muted">Escolha um minigame para jogar e ganhar Enzola Coins.</p></div></div>
    <div class="ar-grid">${AR_GAMES.map(g => g.soon ? `<div class="ar-card soon"><span class="ar-em" aria-hidden="true">${g.emoji}</span><b>${g.name}</b><small>${g.desc}</small></div>` : `<div class="ar-card"><span class="ar-em" aria-hidden="true">${g.emoji}</span><b>${g.name}</b><small>${g.desc}</small><div class="ar-cacts"><button class="btn sm" data-ar="${g.id}">Jogar ▶</button><button class="btn ghost sm" data-ar-how="${g.id}">❓ Como jogar</button></div></div>`).join("")}</div>`;
}
function arcadeMount() {
  if (typeof AR_EXT !== "undefined" && AR_EXT[arSel]) { snStop(); if (typeof dgLeave === "function" && dg.ch) dgLeave(); if (typeof bgLeave === "function" && bg.ch) bgLeave(); hub.cur = arSel; AR_EXT[arSel].mount($("#x-root")); return }
  arcadeMount0() }
function arcadeMount0() { if (arSel === "draw") { snStop(); if (typeof dgMount === "function") dgMount(); return } if (typeof dgLeave === "function" && dg.ch) dgLeave(); if (arSel === "bingo") { snStop(); if (typeof bgMount === "function") bgMount(); return } if (typeof bgLeave === "function" && bg.ch) bgLeave(); if (arSel === "angry") { snStop(); abMount(); return } if (arSel === "memory") { snStop(); mmMount(); return } if (arSel === "chess") { snStop(); xdMount(); return } { if (arSel === "cards" && typeof cgMount === "function") cgMount(); if (arSel === "race" && typeof rcMount === "function") rcMount(); if (arSel === "find" && typeof fhMount === "function") fhMount(); if (arSel === "puzzle" && typeof pzMount === "function") pzMount() } }

if (!arKeysBound) {
  arKeysBound = true;
  document.addEventListener("click", e => {
    let b;
    if (b = e.target.closest("[data-ar]")) { const v = b.dataset.ar; if (v === "back") { if (typeof hubStopExt === "function") hubStopExt(); arSel = null } else { arSel = v; if (v === "cards") cg.view = "menu"; if (v === "find") { fh.view = "menu" } if (v === "puzzle") { pz.view = "menu"; pz.state = "idle" } if (v === "race") { rc.view = "bet"; rc.runners = null; rc.res = null } } renderLingo(); return }
    if (b = e.target.closest("[data-ar-how]")) { window.dispatchEvent(new Event("ak-pausa")); arHow(b.dataset.arHow) }
  });
}

/* ---------- "Como jogar" (vale para todos os minigames) ---------- */
const AR_HELP = {
  flappy: { title: "Flappy Enzola", body: `<ol><li>Toque na tela (ou clique, ou aperte <b>espaço</b>/<b>↑</b>) para o Enzola bater as asas e subir.</li><li>Cada par de canos vale <b>1 ponto</b>. Passar <b>raspando</b> na borda vale +1.</li><li>A cada 10 canos muda o mundo: são 7, e tudo vai ficando mais rápido.</li><li>Bater num cano, no chão ou sair por cima termina o jogo.</li></ol><h3>Melancias e poderes</h3><ul><li>Melancias rendem Enzola Coins. A dourada vale 5.</li><li><b>Escudo:</b> aguenta uma batida. <b>Ímã:</b> puxa as melancias. <b>Mini-Enzola:</b> fica menor por alguns segundos.</li></ul><h3>Enzola Coins</h3><p>1 a cada 2 canos, mais as melancias: até 30 por partida e 80 por dia.</p>` },
  runner: { title: "Enzola Runner", body: `<ol><li><b>Toque</b> (ou espaço/↑) pula. Segure para pular mais alto e toque de novo no ar para o pulo duplo.</li><li><b>Deslize para baixo</b> (ou ↓) para abaixar das máscaras e dos pássaros.</li><li>Pule pedras, caixotes, troncos e buracos.</li></ol><h3>Fúria</h3><p>Cada melancia enche a barra; a dourada vale 5. Barra cheia, o Enzola atropela tudo por 5 segundos, e cada obstáculo vale +20.</p><h3>Pontos</h3><p>1 por metro, 10 por melancia. O cenário muda a cada 1.000 m: savana, cidade, praia e neve. As placas mostram o seu recorde de distância.</p><h3>Enzola Coins</h3><p>1 a cada 60 pontos: até 40 por partida e 80 por dia.</p>` },
  angry: { title: "Enzola Furioso", body: `<ol><li>Toque no <b>Enzola</b> no estilingue, arraste para trás e solte. A linha pontilhada mostra o caminho.</li><li>Derrube todas as <b>máscaras</b> (inimigos) batendo nelas ou derrubando as estruturas em cima delas.</li><li>Madeira, pedra e vidro quebram com o impacto; o vidro é o mais fraco e a pedra a mais forte.</li><li>Você tem poucas tentativas por fase. Quanto mais Enzolas sobrarem, mais <b>estrelas</b> e pontos.</li></ol>` },
  memory: { title: "Jogo da Memória", body: `<ol><li>Escolha o tamanho (6, 10 ou 15 pares) e toque em <b>Jogar</b>.</li><li>Vire <b>duas cartas</b> por vez. Se forem a mesma foto, ficam abertas.</li><li>Se forem diferentes, elas viram de novo: <b>decore</b> onde cada uma está.</li><li>Ache todos os pares com o menor número de jogadas e o menor tempo. Seu recorde fica salvo neste aparelho.</li></ol><p class="muted">As fotos são sorteadas do álbum de hipopótamos a cada partida.</p>` },
  chess: { title: "Xadrez dos Personagens", body: `<ol><li>Você joga com o <b>time branco</b> (embaixo). Toque numa peça para ver as jogadas possíveis e toque no destino.</li><li>Escolha o nível do computador (Fácil, Médio, Difícil) ou jogue em <b>2 jogadores</b> no mesmo aparelho.</li><li>Valem todas as regras: roque, en passant, promoção do peão, xeque, xeque-mate e empates.</li><li>O botão ↶ desfaz sua última jogada.</li></ol><h3>Quem é quem</h3><p><b>Time branco:</b> ♚ Enzola · ♛ Cavalo chique · ♜ Hulk Padre · ♝ Galo de casaco · ♞ Canguru Roger · ♟ Gatinho<br><b>Time preto:</b> ♚ Leão · ♛ CJ · ♜ Lata roxa · ♝ Pica-pau · ♞ Veadinho · ♟ Hamster</p>` },
  bingo: { title: "Bingo em Grupo", body: `<ol><li>Um jogador cria a sala e passa o <b>código de 5 letras</b> para os amigos.</li><li>O anfitrião escolhe se ganha com <b>uma linha</b> (horizontal, vertical ou diagonal) ou <b>cartela cheia</b> e toca em Começar.</li><li>Os números são sorteados sozinhos (B 1-15, I 16-30, N 31-45, G 46-60, O 61-75). <b>Toque</b> nos números da sua cartela que já saíram (eles ficam destacados).</li><li>Fechou a linha? Toque em <b>BINGO!</b>. O anfitrião confere na hora: se estiver certo, você ganha a rodada.</li></ol><p class="muted">Se o anfitrião sair, o próximo da fila assume o sorteio.</p>` },
  draw: { title: "Desenha & Adivinha", body: `<ol><li>Um jogador cria a sala e passa o <b>código de 5 letras</b> para os amigos (mínimo 2 pessoas).</li><li>A cada turno um jogador <b>escolhe uma palavra</b> e a desenha. Quem desenha não pode escrever nem falar.</li><li>Os outros digitam <b>palpites no chat</b>. Quanto mais rápido acertar, mais pontos (quem desenha também ganha).</li><li>Dicas com letras aparecem com o tempo. Todos desenham uma vez por rodada; vence quem tiver mais pontos no fim.</li><li>O anfitrião (👑) escolhe rodadas e tempo e pode remover jogadores.</li></ol>` },
  puzzle: { title: "Quebra-cabeça de Hipopótamos", body: `
    <h3>Objetivo</h3><p>Escolha uma foto do álbum e remonte a imagem. Ela é cortada em peças e embaralhada.</p>
    <h3>Como jogar</h3><ul><li>Toque numa peça e depois em outra para <b>trocar</b> as duas de lugar.</li><li>Peça no lugar certo fica <b>verde</b> e trava.</li><li><b>👁 Ver foto</b> mostra a imagem completa; <b>💡 Dica</b> (3 por partida) coloca uma peça no lugar.</li><li>Tamanhos: Fácil (3 colunas), Médio (5) e Difícil (7).</li></ul>
    <h3>Moedas</h3><ul><li>Você ganha Enzola Coins só na <b>primeira vez</b> que completa cada foto em cada tamanho: ${PZ.coins.facil}, ${PZ.coins.medio} e ${PZ.coins.dificil} 🪙.</li><li>Limite de ${PZ.dayCap} moedas por dia neste jogo. As estrelas ★ na miniatura mostram em quantos tamanhos você já montou a foto.</li></ul>` },
  find: { title: "Cadê o Enzola?", body: `
    <h3>Objetivo</h3><p>Em cada fase aparece um cenário diferente (praia, cidade, floresta, festa, espaço ou campo) cheio de figurinhas. Ache o <b>Enzola</b>, o hipopótamo clássico, sem fantasia, e toque nele.</p>
    <h3>Regras</h3><ul><li>São <b>${FH.rounds} fases</b>. A cada fase o tempo diminui, o cenário fica mais lotado e o Enzola fica menor.</li><li>Nas fases mais avançadas aparecem outros hipopótamos <b>com fantasia</b> e fotos de hipopótamos para confundir. Só o Enzola sem fantasia vale.</li><li>Cada toque errado custa <b>${FH.penalty} segundos</b>.</li><li>Você tem <b>1 dica por partida</b>: ela circula uma área grande onde o Enzola está e custa ${FH.hintCost} segundos.</li><li>Se o tempo acabar, a partida termina e o Enzola é mostrado.</li></ul>
    <h3>Enzola Coins</h3><p>Você ganha moedas pelo número de fases que achou. Limite de ${FH.dayCap} moedas por dia.</p>
    <table class="ar-tb"><tr><th>Fases achadas</th><th>Moedas</th></tr>${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<tr><td>${n}</td><td>${FH.coins[n]}</td></tr>`).join("")}</table>` },
  race: { title: "Corrida de Hipopótamos", body: `
    <h3>Objetivo</h3><p>Descubra qual hipopótamo vai cruzar a linha de chegada primeiro e aposte nele.</p>
    <h3>Como jogar</h3><ol><li>Cinco hipopótamos (skins da loja) entram na corrida. Toque no que você acha que vai ganhar.</li><li>Escolha o valor da aposta (de ${RC.min} a ${RC.max} Enzola Coins) e toque em <b>Largar!</b></li><li>Se o seu hipopótamo vencer, você recebe o <b>dobro</b> da aposta. Se perder, a aposta se vai.</li></ol>
    <h3>Forma e chance</h3><p>Cada hipopótamo tem uma <b>forma</b> de 1 a 5 estrelas e uma <b>chance</b> estimada de vitória. Quem tem mais estrelas corre mais, mas a corrida tem arrancadas e cansaço aleatórios, então até o mais fraco pode surpreender.</p>
    <h3>Dicas</h3><ul><li>Sem sorte, o prêmio de 2× não compensa sempre: com 5 corredores o favorito ganha em torno de 1 de cada 4 corridas. Aposte só o que você aceita perder.</li><li>Os ganhos da corrida não entram nos pontos de grupo.</li><li>Quer outros corredores? Toque em <b>Outros corredores</b> antes de largar.</li></ul>` },
  snake: { title: "Cobra do Hipopótamo", body: `
    <h3>Objetivo</h3><p>Guie o hipopótamo pelo tabuleiro, coma melancias e chegue o mais longe que puder sem bater.</p>
    <h3>Como jogar</h3><ul><li><b>Computador:</b> setas ou WASD. Espaço pausa e continua.</li><li><b>Celular:</b> deslize o dedo no tabuleiro ou use as setas (dá para esconder).</li></ul>
    <h3>Frutas</h3><ul><li><b>Melancia:</b> 1 ponto. <b>Dourada:</b> 3 pontos, mas some rápido.</li><li><b>Gelo:</b> anda mais devagar. <b>Pimenta:</b> anda mais rápido e dobra os pontos. <b>Estrela:</b> atravessa pedras e o próprio corpo.</li></ul>
    <h3>Modos</h3><ul><li><b>Clássico:</b> vale recorde, medalha e ranking. A cada nível aparecem pedras.</li><li><b>Sem paredes:</b> saiu de um lado, volta do outro.</li><li><b>Labirinto:</b> muros fixos desde o começo.</li></ul>
    <h3>Enzola Coins</h3><p>Você ganha as moedas do <b>maior nível</b> da partida (não soma). Limite de ${SN.dayCap} moedas por dia.</p>
    <table class="ar-tb"><tr><th>Nível</th><th>Pontos</th><th>Moedas</th></tr>${SN.levels.map((l, i) => `<tr><td>${i + 1}</td><td>${l.pts}+</td><td>${l.coins}</td></tr>`).join("")}</table>` },
  cards: { title: "Duelo de Cartas", body: `
    <h3>Objetivo</h3><p>Vença mais rodadas que a CPU em uma partida de <b>5 rodadas</b>. Quem ganhar mais rodadas vence a partida (3 rodadas já garantem a vitória).</p>
    <h3>As cartas</h3><ul><li>Cada carta tem 4 atributos de 0 a 100: <b>💪 Força</b>, <b>🥰 Fofura</b>, <b>🍀 Sorte</b> e <b>🧠 Esperteza</b>.</li><li>Raridades: Comum, Rara, Épica e Lendária. As raras costumam ter valores maiores, mas toda carta tem algum ponto forte.</li><li>Há ${CG_CARDS.length} cartas: personagens, bichos, fotos de hipopótamos do álbum e as skins de hipopótamo. Toque em “Ver as cartas” no menu para conferir todas.</li><li>O <b>Coringa</b> (o hipopótamo principal) vale <b>100 em todos os atributos</b>: ganha qualquer rodada. Só existe um no baralho e pode cair para você ou para a CPU.</li></ul>
    <h3>Como é uma partida</h3><ol><li>Você e a CPU recebem <b>5 cartas</b> sorteadas. Cada carta só pode ser jogada uma vez.</li><li><b>Rodadas 1, 3 e 5: você ataca.</b> Toque numa carta da sua mão e depois na barra do atributo que quer usar. A CPU responde com uma carta dela.</li><li><b>Rodadas 2 e 4: a CPU ataca.</b> Ela escolhe o atributo e joga uma carta virada para baixo. Você escolhe uma carta da sua mão e toca em “Jogar esta carta”.</li><li>As duas cartas viram e vence quem tiver o <b>maior valor naquele atributo</b>. Valores iguais empatam a rodada.</li></ol>
    <h3>Duelo com amigos</h3><p>Toque em <b>⚔️ Desafiar um amigo</b>: ele recebe uma notificação e, ao aceitar, vocês jogam as mesmas 5 rodadas, cada um com sua mão sorteada. As jogadas chegam em tempo real e você pode sair e voltar depois, o duelo continua. Quem desistir entrega a vitória. As moedas de duelo valem <b>×1,5</b> (derrota ou empate também rendem um pouco) e contam no mesmo limite diário.</p>
    <h3>Dicas</h3><ul><li>Ao atacar, escolha o atributo em que a carta é mais forte.</li><li>Ao defender, você só sabe o atributo: gaste cartas fracas nas rodadas que parecem perdidas e guarde as fortes.</li><li>Guarde o Coringa para uma rodada importante, mas não esqueça de usar.</li></ul>
    <h3>Dificuldade e Enzola Coins</h3><p>No modo Fácil a CPU joga quase ao acaso; no Normal ela escolhe bem o atributo; no Difícil ela guarda as melhores cartas para a hora certa. Só a vitória paga moedas, conforme o <b>nível da vitória</b>, multiplicado pela dificuldade (Fácil ×1, Normal ×1,5, Difícil ×2). Limite de ${CG_REWARD.dayCap} moedas por dia.</p>
    <table class="ar-tb"><tr><th>Nível</th><th>Rodadas ganhas</th><th>Moedas (×1)</th></tr><tr><td>1</td><td>3 (vitória apertada)</td><td>${CG_REWARD.levels[0]}</td></tr><tr><td>2</td><td>4</td><td>${CG_REWARD.levels[1]}</td></tr><tr><td>3</td><td>5 (vitória perfeita)</td><td>${CG_REWARD.levels[2]}</td></tr></table><p class="muted">Empate rende 2 moedas (×dificuldade).</p>` },
};
function arHow(id) { const h = AR_HELP[id]; if (!h) return; modalShell(`<h2>❓ ${h.title}</h2><p class="sub">Como jogar</p><div class="ar-help">${h.body}</div>`, false) }
