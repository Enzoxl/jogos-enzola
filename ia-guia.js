/* Jogos Enzola — o que a IA sabe do site, além do mapa das telas.
   IAG.guia(pergunta, tela): devolve só as partes que têm a ver com a pergunta (texto curto = resposta rápida).
   Skins, eventos, missões, história do Movimento e as regras do "Como jogar" saem das próprias listas do site e se atualizam sozinhas.
   O que está escrito à mão fica em FIXO e NOVO: ao mudar uma regra do site, mude aqui também.
   IAG.CATS / IAG.dados: dados da própria pessoa. A ia.js só chama depois que ela permite. */
(function () {
  const sem = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), tira = h => String(h || "").replace(/<\/t[dh]>\s*(?=<t)/g, " | ").replace(/<\/(li|h3|p|tr)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").replace(/\n\s*\n/g, "\n").trim();
  const NOVO = [["30/12/2026", "Enzola Manager: posições reais dos jogadores e escalação por posição"], ["30/12/2026", "página do Movimento Enzola, com história, curiosidades e formulário para se registrar"], ["30/12/2026", "skin Enzola Aniversariante, do evento do Enzola Day"], ["12/2026", "Enzola Manager, com ligas entre amigos"]];
  /* [o que na pergunta puxa este texto, texto ou função] */
  const FIXO = [
    [/\bmoedas?\b|\bcoins?\b|\bganh(ar|o) dinheiro\b|\bfim de semana em dobro\b|\blimite\b/, `MOEDAS (Enzola Coins): vêm das partidas dos minigames, do Enzolingo, das Matérias pra Estudo e das missões do dia. Há um teto de 1.000 moedas por dia (2.000 em fins de semana e feriados nacionais), e cada jogo tem o seu limite: jogos rápidos 60 (Cobra, Flappy, Torre, Memória, Quebra-cabeça, Cadê o Enzola, Corrida, Runner, Stop, Árvore), médios 80 (Cartas, 2048, Batalha Naval, Damas, Truco, Xadrez, Termos, Lava-Jato, Casa) e longos 120 (Enzolingo, Show, Estudo, Presidente, Prefeito, Manager). Em fins de semana e feriados esses limites dobram. Missões, conquistas, baús e Pix não contam no teto. Entrar todo dia dá um bônus de sequência: 10, 15, 20, 25, 30, 40 e 50 no sétimo dia, depois recomeça. Baú da semana: 20 partidas com moedas em 6 jogos diferentes, de segunda a domingo, valem um baú raro. O painel Moedas de hoje (Minigames ou Loja) mostra quanto falta. No primeiro sábado do mês e no domingo seguinte as moedas das partidas valem em dobro. Na loja dá para marcar um item como meta e acompanhar quanto falta. Ninguém compra moedas com dinheiro de verdade.`],
    [/\bbaus?\b|\bfigurinhas?\b|\balbum\b/, `BAÚS E ÁLBUM: todo dia dá para pegar 3 baús grátis. Na loja: Comum 300 moedas (3 prêmios), Raro 800 (3 prêmios), Épico 2.000 (4 prêmios), Lendário 6.000 (5 prêmios, com uma skin garantida enquanto faltar alguma da loja). Skin lendária só sai no baú lendário. Cada prêmio é figurinha, moedas ou skin. Figurinhas repetidas podem ser trocadas com amigos em Trocas do álbum. Completar o álbum libera a skin Colecionador.`],
    [/\bskins?\b|\bpacotes?\b|\bequipar\b|\broupa\b|\bloja\b/, () => { const L = typeof LG_SKINS !== "undefined" ? LG_SKINS : []; return `SKINS: para equipar, Editar perfil › Pacotes. A skin equipada também aparece nos jogos.\nDa loja (preço em moedas): ${L.filter(s => s.price).map(s => `${s.name} ${s.price}`).join(", ")}.\nQue se ganham: ${L.filter(s => s.lock).map(s => `${s.name} (${s.lock})`).join("; ")}.` }],
    [/\bevento|\bnatal\b|\breveillon\b|\bcarnaval\b|\bpascoa\b|\bhalloween\b|\benzola ?day\b|\bskins? (do|de) (evento|natal)|\bfesta junina\b/, () => { const L = typeof seInfo === "function" ? seInfo().lista : []; return `EVENTOS: na semana do evento, terminar o número pedido de partidas de qualquer minigame (ganhando ou perdendo) libera uma skin exclusiva. O card do evento fica no Início e na Loja, e dá para resgatar até 2 dias depois do fim. ${L.length ? "Este e os próximos: " + L.map(e => `${e.nome}, de ${e.de} a ${e.ate}, ${e.need} partidas, skin ${e.skin}`).join("; ") + "." : ""} O Enzola Day é 13 de setembro, aniversário do Movimento Enzola.` }],
    [/\bmissao\b|\bmissoes\b/, () => `MISSÕES DO DIA: 3 por dia, no Início, e mudam à meia-noite. Podem ser: ${typeof MIS !== "undefined" ? Object.values(MIS).map(m => `${m.t(m.n)} (${m.c} moedas)`).join("; ") : "jogar, curtir, comentar"}. Fazer as 3 dá um bônus de ${typeof MIS_ALL !== "undefined" ? MIS_ALL : 25} moedas. Os minigames também têm missões próprias, medalhas e desafio do dia.`],
    [/\bmanager\b|\btecnico\b|\bescalac|\bescalar\b|\bmeu time\b|\bliga (de|com|dos) amigos\b|\bformacao\b/, `ENZOLA MANAGER (minigame de técnico de futebol): 6 campeonatos com times e elencos reais (Brasileirão, Inglaterra, Espanha, Itália, Alemanha e França).
Sozinho: escolha o time, escale, defina formação, postura e estilo, treine, compre e venda, e jogue cada rodada. Dá para mexer no time durante a partida.
Escalação: cada jogador tem posição (GOL, LD, LE, ZAG, VOL, MEI, PD, PE, ATA). Fora de posição ele rende menos e aparece o aviso. "Escalar os melhores" arruma tudo. Energia baixa piora o rendimento, então vale girar o elenco.
Mercado: faça uma oferta; o clube aceita, recusa ou faz contraproposta. Um jogador muito melhor que o seu time pode não querer vir.
Com amigos: crie uma liga ou abra o seu campeonato, e passe o código. Quem entra assume um time, e robôs cuidam dos livres. As rodadas são todo dia às 20h (se todos derem pronto antes, ela é adiantada e não há jogo às 20h), ou no prazo que o dono escolher. Em liga criada dá para mudar turnos, dinheiro inicial, mercado, lesões e suspensões.
As forças dos jogadores são estimativas do próprio jogo, não são dados oficiais.`],
    [/\bmovimento\b|\bfiliad|\bcertificado\b|\bjunt(e|ar)\b|\bmembros?\b|\bministerios?\b|\besports\b|\bhistoria do enzola\b|\bquem (e|criou|foi) o? ?enzola\b|\betiqueta\b/, () => `MOVIMENTO ENZOLA: criado por Enzola em 13 de setembro de 2023, nasceu da adoração pelos hipopótamos. Missão: ${typeof MOV_MISSAO !== "undefined" ? MOV_MISSAO.map(m => m[0].toLowerCase()).join("; ") : "valorizar os hipopótamos"}.
História: ${typeof MOV_HIST !== "undefined" ? MOV_HIST.map(h => h.join(": ")).join(" ") : ""}
Como fazer parte: Início › card Movimento Enzola › "Junte-se a nós". Responda ao formulário e receba um certificado com número. Quem está logado fica com o registro ligado à conta e pode ver o certificado de novo. Quem já era membro também se registra ali e informa desde quando participa. Redes: Instagram @movimento.enzola.`],
    [/\bhipopotamos?\b|\bhipos?\b/, () => `CURIOSIDADES SOBRE HIPOPÓTAMOS (da página do Movimento): ${typeof MOV_PAG !== "undefined" ? MOV_PAG.join(" ") : ""} O parente vivo mais próximo do hipopótamo é a baleia, e a espécie é vulnerável à extinção.`],
    [/\bentrevista\b|\bemprego\b|\bcurr[ií]culo\b|\bvaga\b/, `ENTREVISTA DE EMPREGO (Ferramentas): simulador com banco de vagas (de carregador de rolos, repositor de frios e telemarketing até gerente e diretor) e opção de criar a vaga colando o anúncio. Compara o currículo com a vaga, faz perguntas da função, avalia cada resposta, mostra alternativas e dicas e dá nota no final com o que melhorar. O currículo fica só no aparelho.`],
    [/conquist|namor|\bdating\b/, `CONQUISTE O ENZOLA (Minigames): simulador de namoro cômico em 5 dias, com encontros em 9 lugares, presentes, minijogos, ajuda dos amigos e 19 finais para descobrir. Tem também o encontro rápido.`],
    [/\bfurioso\b|\bestilingue\b|angry/, `ENZOLA FURIOSO (Minigames): lance o Enzola no estilingue e derrube as máscaras. São 40 fases em 5 mundos, com um chefão no fim de cada um. Há 5 Enzolas com poder (toque durante o voo): grito, veloz, trio, bomba e gigante.`],
    [/enzola car\b|\bfantasma|\bladeira/, `ENZOLA CAR (Minigames): 6 pistas (Savana, Neve, Deserto, Cidade, Vulcão e Lua), que abrem conforme os metros somados. Modos: distância e contra o tempo (500 m), com o fantasma do seu recorde ou de um amigo. Manobras valem pontos e turbo. As moedas da pista melhoram o carro na Garagem.`],
    [/\bboneco\b|\bpancada\b/, `BONECO DE PANCADA (Minigames): bater, arremessar, congelar e molhar bonecos (Zé Estopa, PRESIDA, Boleto Vencido e outros), com ferramentas compradas com o algodão do próprio jogo. Tem jogo livre e 60 segundos, que vale recorde.`],
    [/\bbank\b|\bbanco\b|\bpix\b|\bcripto\b|\bextrato\b/, `ENZOLA BANK (Ferramentas): saldo e extrato das Enzola Coins, Pix de moedas para amigos (mandar, cobrar, dividir a conta e receber por QR code) e a cripto ENZ. É tudo de brincadeira, com moedas do site, sem dinheiro de verdade.`],
    [/\bofensiva\b|\btermo\b/, `OFENSIVA: dias seguidos jogando o Termo (qualquer versão, inclusive Dueto, Quarteto e Contexto) ou fazendo o Enzolingo. Com 7 dias seguidos, libera a skin Enzola Palhaço. O Termo do Enzola tem uma palavra e um jogo por dia.`],
    [/\bcampeonato\b|\bcamps?\b|\bprints?\b|\btorneio\b/, `CRIADOR DE CAMPEONATO (Ferramentas): liga, mata-mata ou grupos, para qualquer jogo. Em alguns jogos, como Free Fire e Wild Rift, dá para enviar o print do resultado: a IA lê os números e a pessoa confere antes de salvar.`],
    [/\bperfil\b|\bacervo\b|\bprivad[oa]\b|\bprivacidade\b|\bcapa\b|\bbio\b/, `PERFIL E ACERVO: em Editar perfil dá para mudar foto, capa, bio, favoritos e pacote. O Acervo guarda momentos, certificados e linha do tempo. O dos perfis públicos pode ser visto por todos; quem não quer isso deixa o perfil privado em Configurações.`],
  ];
  /* regras do "Como jogar" dos minigames */
  function regras(nq) {
    if (typeof AR_HELP === "undefined" || typeof HUB === "undefined") return []; const aqui = (location.hash.match(/minigames\/([\w-]+)/) || [])[1], deste = /\b(esse|este|desse|neste|nesse) jogo\b|\bcomo (se )?joga( isso| aqui)?\??$/.test(nq);
    return HUB.filter(g => AR_HELP[g.id] && (acha(g, nq) || deste && g.id === aqui)).slice(0, 2).map(g => `COMO JOGAR ${g.name}:\n${tira(AR_HELP[g.id].body).slice(0, 1300)}`);
  }
  const VAZIAS = /^(enzola|jogo|jogos|do|da|de|dos|das|o|a|em|grupo|termo|hipopotamos?|personagens|meu)$/;
  function acha(g, nq) { const n = sem(g.name).replace(/[^a-z0-9 ]/g, ""); if (nq.includes(n)) return true; const P = n.split(/\s+/).filter(w => w.length > 3 && !VAZIAS.test(w)); return P.some(w => new RegExp("\\b" + w + "\\b").test(nq)) }
  const jogo = q => { const nq = sem(q).replace(/[^a-z0-9 ]/g, " "); return typeof HUB === "undefined" ? null : HUB.find(g => g.rank && nq.includes(sem(g.name))) || HUB.find(g => g.rank && acha(g, nq)) || HUB.find(g => g.rank && location.hash.includes("minigames/" + g.id)) || null };
  function agora() {
    const x = typeof seInfo === "function" ? seInfo() : null, L = []; if (!x) return "";
    if (x.atual) L.push(`evento ${x.atual.nome} no ar até ${x.atual.ate}: ${x.atual.need} partidas liberam a skin ${x.atual.skin}`); else if (x.lista[0]) L.push(`nenhum evento no ar; o próximo é ${x.lista[0].nome}, a partir de ${x.lista[0].de}`);
    if (x.dobro) L.push("fim de semana de moedas em dobro"); return L.length ? "AGORA NO SITE: " + L.join("; ") + "." : "";
  }
  function guia(q, antes) {
    let nq = sem(q); if (nq.length < 45 && antes && /^(e |mas |como|onde|quanto|qual|por ?que|isso|ele|ela)/.test(nq)) nq += " " + sem(antes);   // "e quanto custa?" continua o assunto anterior
    const o = [agora()]; if (/\bnovidades?\b|\bo que (tem|ha|mudou) de novo\b|\bo que mudou\b|\batualizac/.test(nq)) o.push("NOVIDADES DO SITE: " + NOVO.map(n => n.join(": ")).join("; ") + ".");
    const R = regras(nq); o.push(...R); for (const [r, t] of FIXO) if (r.test(nq) && !(R.length && r.source.includes("hipos?"))) try { o.push(typeof t === "function" ? t() : t) } catch (e) { }
    let s = ""; for (const x of o.filter(Boolean)) if (s.length + x.length < 7000) s += (s ? "\n\n" : "") + x; return s;
  }

  /* ---------- dados da própria pessoa (só com permissão) ---------- */
  const noMgr = () => /minigames\/manager/.test(location.hash);
  const CATS = {
    manager: ["sua carreira no Enzola Manager", { test: n => (/\bmanager\b/.test(n) || noMgr()) && /\b(meu|minha|meus|minhas|estou|to|tou|eu)\b|\bquem (escalar|vender|comprar)\b/.test(n) }],
    skins: ["suas moedas, skins e baús, e seu progresso no evento", /\bminhas? skins?\b|\bskins? (que )?(eu )?(tenho|ja tenho|me falta|falta)|\b(tenho|faltam?) (quantas )?skins?\b|\bmeus? baus?\b|\bquantos baus (eu )?tenho\b|\bquantas partidas (faltam|falta|eu)\b|\bquanto falta (para|pra) (a )?skin\b/],
    missoes: ["suas missões de hoje", /\bminhas? miss(ao|oes)\b|\bmiss(ao|oes) (de|do|da) (hoje|dia)\b.*\b(falta|fiz|quais|qual)\b|\b(falta|quais|qual)\b.*\bmiss(ao|oes)\b/],
    ranking: ["o ranking entre você e seus amigos", { test: n => /\branking\b|\bmeu recorde\b|\bquem (esta|ta|e) (ganhando|na frente|em primeiro|o melhor)\b/.test(n) && !/\b(como funciona|campeonato|tier|fifa|mundial)\b/.test(n) && !!jogo(n) }],
  };
  async function dados(c, q) {
    if (c === "manager") { await hubNeed("manager.js"); const r = await AR_EXT.manager.resumoIA(); return r || "ENZOLA MANAGER: ainda não começou uma carreira." }
    if (c === "skins") {
      if (typeof walletLoad === "function") await walletLoad(); const w = typeof W !== "undefined" && W.data; if (!w) return ""; const L = LG_SKINS, T = L.filter(s => (w.skins || {})[s.id]), F = L.filter(s => s.id !== "classico" && !(w.skins || {})[s.id]), x = typeof seInfo === "function" ? seInfo() : {};
      return `CARTEIRA: ${w.coins} moedas; baús grátis que ainda pode pegar hoje: ${w.free_left ?? "?"}; baús guardados: ${Object.entries(w.chests || {}).filter(b => b[1] > 0).map(b => b[1] + " " + b[0]).join(", ") || "nenhum"}.\nSKINS QUE TEM: ${T.map(s => s.name).join(", ") || "só a clássica"}.\nSKINS QUE FALTAM: ${F.map(s => `${s.name} (${s.price ? s.price + " moedas" : s.lock})`).join("; ") || "nenhuma"}.${x.atual ? `\nEVENTO ${x.atual.nome}: ${x.prog ? x.prog.has ? "já resgatou a skin" : `fez ${x.prog.count} de ${x.prog.need} partidas` : "progresso não carregado"}.` : ""}`;
    }
    if (c === "missoes") { const L = misToday(), s = misState(); return "MISSÕES DE HOJE: " + L.map(k => `${MIS[k].t(MIS[k].n)}: ${s.got.includes(k) ? "feita" : `${Math.min(MIS[k].n, s.p[k] || 0)} de ${MIS[k].n}`} (${MIS[k].c} moedas)`).join("; ") }
    if (c === "ranking") { const g = jogo(q); if (!g) return ""; const ids = [user.id, ...(typeof frAccepted === "function" ? frAccepted().map(other) : [])], r = await sb.from("game_scores").select("user_id,score").eq("game", g.id).in("user_id", ids).order("score", { ascending: false }).limit(15); return `RANKING DE ${g.name} (a pessoa e os amigos dela): ` + ((r.data || []).map((x, i) => `${i + 1}º ${x.user_id === user.id ? "VOCÊ" : typeof pName === "function" ? pName(pOf(x.user_id) || {}) : "amigo"} ${x.score}`).join("; ") || "ninguém jogou ainda") }
    return "";
  }
  window.IAG = { guia, CATS, dados };
})();
