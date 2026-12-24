/* IA do Enzola — botão flutuante de ajuda + chat com o hipopótamo (função "enzola-ia") */
(function () {
  const HIPPO = `<img src="ia-enzola.webp" alt="" draggable="false">`;
  const OI = "Oi! Eu sou o Enzola 🦛 Me pergunte do site, dos jogos e do bichinho, ou peça uma piada!";
  let open = false, busy = false, hist = [], root;
  // a conversa fica guardada no aparelho (por conta) e volta quando o app é aberto de novo
  const HK = () => "ia-h:" + (typeof user !== "undefined" && user ? user.id : "x");
  const loadH = () => { try { hist = JSON.parse(localStorage.getItem(HK()) || sessionStorage.getItem("ia-h") || "[]").slice(-30) } catch (e) { hist = [] } };
  loadH();
  const save = () => { try { localStorage.setItem(HK(), JSON.stringify(hist.slice(-30))) } catch (e) { } };
  const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = s => E(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>");


  /* ---------- bot grátis (respostas prontas) — usado quando a IA de verdade não está ligada ---------- */
  const norm = t => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+\-*/().,% ]/g, " ").replace(/\s+/g, " ").trim();
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const KB = [
    [/\b(oi|ola|eai|e ai|opa|fala|salve|bom dia|boa tarde|boa noite|hello|hey)\b/, ["Oi! Eu sou o Enzola 🦛 Quer saber dos jogos, do bichinho ou dos minigames?", "Fala! Tô aqui. Me pergunta sobre o site ou pede uma piada!"]],
    [/(tudo bem|como (voce )?(vai|esta|ta)|td bem|beleza)/, ["Tô ótimo, mergulhado na lama e feliz 🦛 E você?", "Tudo certo por aqui! Hipopótamo bem alimentado é hipopótamo feliz."]],
    [/(quem (e|eh) voce|quem e vc|seu nome|o que (voce|vc) (e|faz)|quem te fez|quem criou)/, ["Sou o Enzola, o hipopótamo mascote do Jogos Enzola! Respondo dúvidas sobre o site, conto piadas e dou dicas de jogos 🦛"]],
    [/(piada|engracad|me faz rir|conta uma)/, ["Por que o hipopótamo não usa o computador? Porque ele já tem um hipo-tálamo cheio de abas abertas! 😄", "O que o hipopótamo disse pro amigo que chegou atrasado? \"Hipo-pótamo esperar!\" 🦛", "Qual o jogo favorito do hipopótamo? Hipo-Poker, claro!", "Sabe por que o hipopótamo é ótimo no xadrez? Porque ele nunca perde a calma… nem o peso das peças."]],
    [/(curiosidade|fato|sabia que)/, ["Hipopótamos passam até 16 horas por dia dentro d'água. Um sonho! 🌊", "O suor do hipopótamo é uma secreção avermelhada que funciona como protetor solar natural.", "Apesar do tamanho, um hipopótamo corre mais rápido que um humano em distâncias curtas — uns 30 km/h!"]],
    [/(catalogo|biblioteca|adicionar jogo|meus jogos|zerei)/, ["Na aba **Catálogo** você busca jogos, abre a ficha (sinopse, requisitos, preço em reais) e marca como jogando, zerado ou na lista de desejos."]],
    [/(galeria|capas)/, ["A **Galeria** mostra as capas dos jogos que você já zerou. Marque jogos como zerados no Catálogo e eles aparecem lá."]],
    [/(tier|ranking|tierlist|tier list)/, ["Na aba **Tier list** você monta seu ranking arrastando os jogos entre S, A, B… e pode compartilhar como imagem!"]],
    [/(amigo|grupo|chamada|call|voz|sala|salas)/, ["Na aba **Grupos** você adiciona amigos, conversa, faz chamadas de voz e até tem o DJ Enzola (bot de música) na call. Se a call ficar 'reconectando', espere uns segundos ou saia e entre de novo."]],
    [/(bichinho|pet|alimentar|comida|fome|dormir)/, ["O **Bichinho** fica em Minigames → 🐣 Bichinho. Dê nome, alimente na cozinha, dê banho, brinque na sala (fale no microfone que ele repete!) e deixe dormir no quarto. Subindo de nível você libera roupas na loja!"]],
    [/(roupa|skin|loja|vestir)/, ["As roupas do bichinho ficam na **Loja** dele (🛍️). Cada uma libera num nível: festeiro no 2, chef no 3 e por aí vai até o dourado no 20. Cuide bem dele pra subir de nível!"]],
    [/(moeda|coin|goiaba|dinheiro|ganhar)/, ["As **Enzola Coins** vêm de estudar no Enzolingo, de metas diárias e de alguns minigames. Dá pra gastar na loja de skins."]],
    [/(enzolingo|idioma|ingles|estudar|aprender)/, ["O **Enzolingo** (Minigames → Enzolingo) é pra estudar idiomas com lições curtas, meta diária e moedas de recompensa!"]],
    [/(minigame|mini game|arcade|jogos do site|o que tem pra jogar)/, ["Temos: Cobra do Hipopótamo, Duelo de Cartas, Corrida de Hipopótamos, Cadê o Enzola?, Quebra-cabeça, Desenha & Adivinha, Flappy Enzola, Enzola Furioso, Jogo da Memória, Xadrez e Bingo em Grupo! Tudo em Minigames → Arcade."]],
    [/(corrida|hipopotamo.*aposta|apostar)/, ["Na **Corrida de Hipopótamos** você aposta moedas no seu favorito. Se ele ganhar, leva o prêmio; se perder, perde a aposta. Aposte com juízo! 🏁"]],
    [/(flappy)/, ["No **Flappy Enzola** toque, clique ou aperte espaço pra bater as asas e passe pelos canos. Seu recorde fica salvo!"]],
    [/(furioso|angry|estilingue)/, ["No **Enzola Furioso** você puxa e solta o Enzola pra derrubar as estruturas e acertar os inimigos. São 5 fases com madeira, pedra e vidro!"]],
    [/(xadrez)/, ["O **Xadrez dos Personagens** é xadrez normal, mas com os personagens do Enzola nas peças. Esc sai da tela cheia."]],
    [/(bingo|desenha|adivinha)/, ["O **Bingo em Grupo** e o **Desenha & Adivinha** são multijogador: chame amigos pra mesma sala e joguem juntos!"]],
    [/(tela cheia|fullscreen)/, ["Os minigames abrem em tela cheia. Use o botão ⛶ pra tela cheia do navegador e Esc pra voltar."]],
    [/(senha|esqueci|recuperar|login|entrar|conta|cadastr)/, ["Esqueceu a senha? Na tela de login use **Esqueci minha senha** com o código de recuperação que você recebeu ao criar a conta."]],
    [/(celular|instalar|app|baixar)/, ["Dá pra instalar o site como app: no celular abra o menu do navegador e escolha **Adicionar à tela inicial**."]],
    [/(dica|recomend|sugest|que jogo|qual jogo|jogar hoje)/, ["Dicas: pra relaxar, **Cobra do Hipopótamo**; pra desafio, **Enzola Furioso**; com amigos, **Bingo em Grupo** ou **Desenha & Adivinha**; sozinho e rápido, **Flappy Enzola**. E nos jogos de PC/console, veja o Catálogo!"]],
    [/(obrigad|valeu|vlw|brigad)/, ["De nada! 🦛", "Tamo junto!"]],
    [/(tchau|ate mais|flw|falou|adeus)/, ["Até mais! Volta quando quiser 🦛"]],
    [/(te amo|gosto de voce|fofo|lindo)/, ["Aww, vou até corar (mais rosa do que já sou) 🥰"]],
    [/(burro|idiota|inutil|lixo)/, ["Ei, sem maldade! Sou só um hipopótamo tentando ajudar 🦛 Me pergunta de outro jeito?"]],
  ];
  function calc(t) {
    const m = t.replace(/,/g, ".").replace(/x/g, "*").replace(/vezes|multiplicado por/g, "*").replace(/mais/g, "+").replace(/menos/g, "-").replace(/dividido por|dividido/g, "/").match(/(?:quanto (?:e|eh|da)\s*)?([\d.]+(?:\s*[-+*/%]\s*[\d.()]+)+)/);
    if (!m || /[^\d+\-*/%(). ]/.test(m[1])) return null;
    try { const v = Function('"use strict";return (' + m[1].replace(/%/g, "/100*") + ")")(); return isFinite(v) ? "Dá " + (Math.round(v * 1e6) / 1e6).toLocaleString("pt-BR") + " 🧮" : null } catch (e) { return null }
  }
  function localBot(q) {
    const t = norm(q), c = calc(t); if (c) return c;
    if (/(que horas|horas sao|hora e)/.test(t)) return "Agora são " + new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + " ⏰";
    if (/(que dia|data de hoje|dia e hoje|dia da semana)/.test(t)) return "Hoje é " + new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " 📅";
    for (const [re, ans] of KB) if (re.test(t)) return pick(ans);
    return pick(["Hmm, essa eu não sei responder 🤔 Meu cérebro de hipopótamo só entende de jogos, do bichinho e do site. Tenta perguntar sobre isso, ou peça uma piada ou curiosidade!", "Não entendi essa 😅 Sei falar dos jogos do site, do Bichinho, dos minigames, das chamadas… e contar piadas! O que você quer saber?"]);
  }

  let noAI = false;
  function build() {
    root = document.createElement("div"); root.id = "ia-root";
    root.innerHTML = `<button class="ia-fab" type="button" aria-label="Falar com a IA do Enzola"><span class="ia-av">${HIPPO}</span><span class="ia-tip">Precisa de ajuda?</span></button>
<section class="ia-pan" hidden role="dialog" aria-label="Chat com a IA do Enzola"><header><span class="ia-av">${HIPPO}</span><div><b>IA do Enzola</b><small>pergunte qualquer coisa</small></div><button type="button" class="ia-new" aria-label="Nova conversa" title="Nova conversa">🧹</button><button type="button" class="ia-x" aria-label="Fechar">✕</button></header>
<div class="ia-log"></div><form class="ia-f"><input maxlength="500" placeholder="Escreva aqui…" autocomplete="off"><button type="submit" aria-label="Enviar">➤</button></form></section>`;
    document.body.appendChild(root);
    const fab = root.querySelector(".ia-fab"), pan = root.querySelector(".ia-pan"), f = root.querySelector("form"), inp = f.querySelector("input");
    const toggle = v => {
      open = v; pan.hidden = !v; root.classList.toggle("on", v);
      if (v) { const k = HK(); if (k !== root.dataset.k) { root.dataset.k = k; loadH() } paint(); setTimeout(() => inp.focus({ preventScroll: true }), 50); try { localStorage.setItem("ia-tip", "9") } catch (e) { } }
    };
    fab.onclick = () => toggle(!open);
    root.querySelector(".ia-x").onclick = () => toggle(false);
    root.querySelector(".ia-new").onclick = () => { hist = []; save(); paint(); inp.focus() };
    document.addEventListener("keydown", e => { if (e.key === "Escape" && open) toggle(false) });
    const send = async () => {
      const t = inp.value.trim(); if (!t || busy) return;
      inp.value = ""; hist.push({ role: "user", content: t }); save(); paint(); await ask();
    };
    f.onsubmit = e => { e.preventDefault(); send() };
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); send() } });
    f.querySelector("button").onclick = e => { e.preventDefault(); send() };
    // o balão "Precisa de ajuda?" aparece só nas primeiras visitas (e nunca por cima de um jogo)
    let seen = 0; try { seen = +localStorage.getItem("ia-tip") || 0 } catch (e) { }
    if (seen < 2) { try { localStorage.setItem("ia-tip", String(seen + 1)) } catch (e) { } setTimeout(() => { const ib = document.getElementById("install-bar"); if (!document.body.dataset.arGame && !(ib && !ib.hidden) && !document.body.classList.contains("noscroll")) root.classList.add("tip") }, 3000); setTimeout(() => root.classList.remove("tip"), 7500) }
  }
  function paint() {
    const log = root.querySelector(".ia-log");
    let h = `<div class="ia-m bot"><span class="ia-av s">${HIPPO}</span><p>${OI}</p></div>`;
    for (const m of hist) h += m.role === "user" ? `<div class="ia-m me"><p>${fmt(m.content)}</p></div>` : `<div class="ia-m bot"><span class="ia-av s">${HIPPO}</span><p>${fmt(m.content)}</p></div>`;
    if (busy) h += `<div class="ia-m bot"><span class="ia-av s">${HIPPO}</span><p class="ia-dots"><i></i><i></i><i></i></p></div>`;
    log.innerHTML = h; log.scrollTop = log.scrollHeight;
  }
  async function ask() {
    busy = true; paint();
    let out;
    const last = hist[hist.length - 1].content;
    if (!noAI) {
      try {
        if (typeof user === "undefined" || !user || typeof sb === "undefined" || !sb) throw { code: "login" };
        const { data, error } = await sb.functions.invoke("enzola-ia", { body: { messages: hist.filter(m => !m.bot).slice(-12) } });
        if (error) { let c = "falha"; try { c = (await error.context.json()).error || c } catch (e) { } throw { code: c } }
        out = data && data.text || "…";
      } catch (e) {
        const c = e && e.code;
        if (c === "sem_chave" || c === "chave_invalida") noAI = true;
        if (c === "calma") out = "Calma, tô lendo suas mensagens! Espera uns segundinhos e manda de novo.";
        if (c === "limite_dia") out = "Hoje eu já conversei demais e preciso descansar na lama 🦛 Volta amanhã que eu te respondo!";
      }
    }
    await new Promise(r => setTimeout(r, 350 + Math.random() * 450));
    if (!out) { out = localBot(last); hist.push({ role: "assistant", content: out, bot: 1 }) }
    else hist.push({ role: "assistant", content: out });
    busy = false; save(); paint();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
