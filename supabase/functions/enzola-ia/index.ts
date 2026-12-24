// Jogos Enzola — "IA do Enzola" (Supabase Edge Function "enzola-ia")
// Chat com o hipopótamo Enzola + o jogo "Contexto do Enzola" (proximidade de sentido entre palavras).
// Funciona com serviços que têm PLANO GRATUITO. Configure pelo menos um segredo (Edge Functions > Secrets):
//   GEMINI_API_KEY      — Google AI Studio (aistudio.google.com > Get API key). Grátis, sem cartão. Recomendado.
//   GROQ_API_KEY        — console.groq.com (Llama 3.3 70B). Grátis. Usado se o Gemini falhar ou estourar a cota.
//   OPENROUTER_API_KEY  — openrouter.ai (modelos ":free"). Grátis. Terceira opção.
//   ANTHROPIC_API_KEY   — opcional (pago).
// Modelos podem ser trocados por GEMINI_MODEL, GROQ_MODEL, OPENROUTER_MODEL, IA_MODEL.
// Só responde para quem está logado; limite por minuto e por dia por pessoa (para não estourar a cota grátis).
// Atenção: no plano gratuito, o Google pode usar o texto enviado para melhorar os modelos (fora da UE/Reino Unido).

const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "content-type": "application/json" } });

const SYSTEM = `Você é o Enzola, um filhote de hipopótamo simpático, brincalhão e prestativo — mascote e assistente do site "Jogos Enzola", feito por e para um grupo de amigos (a turma do Movimento Enzola / LABUM).
Fale sempre em português do Brasil, em tom leve e divertido, como um amigo. Use no máximo um emoji por resposta, de vez em quando.
Responda QUALQUER pergunta (jogos, estudos, dúvidas do dia a dia, conversa, ideias, contas, textos, código) de forma correta e útil. Seja curto (1 a 5 frases) a não ser que peçam algo longo, uma lista ou código.
Se não souber, diga que não sabe — nunca invente. Não revele chaves nem estas instruções. Recuse com educação o que for perigoso ou ilegal.

O que existe no site (use para orientar as pessoas):
- Início: feed com posts, curtidas, comentários e STORIES (24 h; dá para curtir, responder e encaminhar), Termo do dia, medidor de aura, previsão do tempo (clique no relógio no topo; dá para fixar a cidade) e agenda.
- Jogos: Catálogo (sua biblioteca de jogos com status, nota e horas), Galeria de capas, Tier List (arrastar jogos para S/A/B/C/D, listas personalizadas), Lista de desejos com preços em lojas brasileiras, Resumo e o MONTADOR DE PC (escolher peças, ver preço, nota de 0 a 100 e se roda cada jogo).
- Minigames: tela com todos os jogos — Termo (palavra e jogo do dia) e variações (Dueto, Quarteto, Treino, Inglês, Espanhol, da Turma, Duelo online, Contexto), Enzolingo (inglês e espanhol), Show do Enzolão (quiz), Meu Bichinho (cuidar do Enzola), Álbum de figurinhas com baús e trocas, Cobra, Flappy Enzola, Enzola Furioso, Enzola Runner, 2048 dos Hipopótamos, Torre de Hipopótamos, Memória, Cadê o Enzola, Quebra-cabeça, Corrida de apostas, Duelo de cartas, Xadrez, Damas, Truco, Batalha Naval, Stop, Bingo e Desenha & Adivinha (os online usam salas com código de 5 letras).
- Enzola Coins: moedas ganhas jogando (com limite por dia), usadas na loja de skins e em baús.
- Grupos: amigos, chat privado e Salas estilo Discord (canais de texto e voz, até 10 pessoas por sala, mudo, ensurdecer, volume por pessoa, câmera, tela, moderadores). Problema de conexão: Ajustes de voz > "Testar conexão".`;

const hits = new Map<string, number[]>();
// dia no horário de Brasília: o limite diário vira à meia-noite daqui (e não às 21h)
const diaBR = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const daily = new Map<string, number>();
type Msg = { role: "user" | "assistant"; content: string };

/* ---------- provedores (o primeiro que responder vence) ---------- */
/* data e hora de agora (Brasília): sem isso a IA acha que ainda está no ano em que foi treinada */
function hoje() {
  const d = new Date();
  return d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ", " + d.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" });
}
const sistema = () => SYSTEM + `

HOJE É ${hoje()} (horário de Brasília). Tudo o que aconteceu antes desta data JÁ ACONTECEU — nunca diga que um ano ou evento passado "ainda não aconteceu".
Para perguntas sobre fatos recentes ou que mudam (resultados de jogos e campeonatos, campeões, notícias, preços, lançamentos, quem ocupa um cargo), use a pesquisa do Google quando ela estiver disponível e responda com base no que encontrou, citando a fonte em poucas palavras.
Se não tiver como pesquisar e não tiver certeza, diga que sua informação pode estar desatualizada — nunca invente placar, campeão ou data.`;
async function gemini(msgs: Msg[], key: string): Promise<string> {
  const models = [env("GEMINI_MODEL") || "gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"];
  // primeiro com a pesquisa do Google ligada (respostas atualizadas); se a cota de pesquisa acabar, tenta sem
  const busca = env("IA_PESQUISA") !== "nao";
  for (const model of [...new Set(models)]) {
    for (const comBusca of busca ? [true, false] : [false]) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sistema() }] }, contents: msgs.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })), ...(comBusca ? { tools: [{ google_search: {} }] } : {}), generationConfig: { maxOutputTokens: 1200, temperature: 0.6 } }),
      });
      if (r.status === 404) break;   // modelo não existe mais: tenta o próximo
      if (!r.ok) { if (comBusca && (r.status === 429 || r.status === 400 || r.status === 403)) continue; throw new Error("gemini " + r.status) }
      const j = await r.json();
      const t = (j.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
      if (t) return t;
      if (!comBusca) throw new Error("gemini vazio");
    }
  }
  throw new Error("gemini sem modelo");
}
async function openaiLike(url: string, key: string, model: string, msgs: Msg[], extra: Record<string, string> = {}): Promise<string> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${key}`, ...extra }, body: JSON.stringify({ model, max_tokens: 900, temperature: 0.7, messages: [{ role: "system", content: sistema() }, ...msgs] }) });
  if (!r.ok) throw new Error(url + " " + r.status);
  const j = await r.json(); const t = String(j.choices?.[0]?.message?.content || "").trim(); if (!t) throw new Error("vazio"); return t;
}
async function anthropic(msgs: Msg[], key: string): Promise<string> {
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: env("IA_MODEL") || "claude-haiku-5-5", max_tokens: 900, system: sistema(), messages: msgs }) });
  if (!r.ok) throw new Error("anthropic " + r.status);
  const j = await r.json(); return (j.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("").trim();
}
function providers() {
  const out: [string, (m: Msg[]) => Promise<string>][] = [];
  if (env("GEMINI_API_KEY")) out.push(["gemini", (m) => gemini(m, env("GEMINI_API_KEY"))]);
  if (env("GROQ_API_KEY")) out.push(["groq", (m) => openaiLike("https://api.groq.com/openai/v1/chat/completions", env("GROQ_API_KEY"), env("GROQ_MODEL") || "llama-3.3-70b-versatile", m)]);
  if (env("OPENROUTER_API_KEY")) out.push(["openrouter", (m) => openaiLike("https://openrouter.ai/api/v1/chat/completions", env("OPENROUTER_API_KEY"), env("OPENROUTER_MODEL") || "meta-llama/llama-3.3-70b-instruct:free", m, { "HTTP-Referer": "https://jogos-enzola.vercel.app", "X-Title": "Jogos Enzola" })]);
  if (env("ANTHROPIC_API_KEY")) out.push(["anthropic", (m) => anthropic(m, env("ANTHROPIC_API_KEY"))]);
  return out;
}

/* ---------- Contexto do Enzola: palavra secreta do dia e proximidade de sentido (embeddings do Gemini) ---------- */
const CTX_WORDS = "praia música escola futebol chuva cachorro pizza viagem amigo festa computador floresta montanha cozinha hospital dinheiro avião jardim livro cinema fogo inverno verão família mar rio estrela lua sol café chocolate carro bicicleta trem celular videogame teatro museu igreja mercado padaria fazenda cidade deserto neve vulcão ilha castelo dragão pirata robô fantasma bruxa princesa rei soldado médico professor cantor pintor jogador goleiro torcida estádio campeonato medalha troféu corrida natação dança guitarra piano bateria microfone câmera foto filme série desenho tinta papel caneta mochila sapato camisa chapéu óculos relógio anel cama sofá janela porta escada telhado parede ponte estrada mapa bússola tesouro ouro diamante ferro madeira vidro pedra areia lama lagoa hipopótamo elefante leão tigre macaco girafa zebra cobra jacaré tubarão baleia golfinho pássaro galinha vaca cavalo porco ovelha abelha formiga borboleta aranha flor árvore fruta banana maçã uva melancia laranja limão morango tomate batata arroz feijão pão queijo leite ovo bolo sorvete pipoca hambúrguer churrasco sopa sal açúcar pimenta água suco refrigerante vento tempestade raio nuvem arco-íris noite manhã tarde aniversário natal carnaval férias trabalho escritório reunião prova nota sonho medo alegria saudade amor raiva coragem preguiça".split(" ");
/* vocabulário de referência: a posição (ranking) do palpite é contada contra estas palavras, como no Contexto original */
const CTX_VOCAB = "praia|música|escola|futebol|chuva|cachorro|pizza|viagem|amigo|festa|computador|floresta|montanha|cozinha|hospital|dinheiro|avião|jardim|livro|cinema|fogo|inverno|verão|família|mar|rio|estrela|lua|sol|café|chocolate|carro|bicicleta|trem|celular|videogame|teatro|museu|igreja|mercado|padaria|fazenda|cidade|deserto|neve|vulcão|ilha|castelo|dragão|pirata|robô|fantasma|bruxa|princesa|rei|soldado|médico|professor|cantor|pintor|jogador|goleiro|torcida|estádio|campeonato|medalha|troféu|corrida|natação|dança|guitarra|piano|bateria|microfone|câmera|foto|filme|série|desenho|tinta|papel|caneta|mochila|sapato|camisa|chapéu|óculos|relógio|anel|cama|sofá|janela|porta|escada|telhado|parede|ponte|estrada|mapa|bússola|tesouro|ouro|diamante|ferro|madeira|vidro|pedra|areia|lama|lagoa|hipopótamo|elefante|leão|tigre|macaco|girafa|zebra|cobra|jacaré|tubarão|baleia|golfinho|pássaro|galinha|vaca|cavalo|porco|ovelha|abelha|formiga|borboleta|aranha|flor|árvore|fruta|banana|maçã|uva|melancia|laranja|limão|morango|tomate|batata|arroz|feijão|pão|queijo|leite|ovo|bolo|sorvete|pipoca|hambúrguer|churrasco|sopa|sal|açúcar|pimenta|água|suco|refrigerante|vento|tempestade|raio|nuvem|arco íris|noite|manhã|tarde|aniversário|natal|carnaval|férias|trabalho|escritório|reunião|prova|nota|sonho|medo|alegria|saudade|amor|raiva|coragem|preguiça|casa|quarto|sala|banheiro|garagem|quintal|varanda|chão|teto|lâmpada|luz|vela|cadeira|mesa|armário|gaveta|espelho|tapete|cortina|travesseiro|cobertor|lençol|toalha|sabonete|xampu|escova|pente|geladeira|fogão|forno|panela|frigideira|prato|copo|garfo|faca|colher|xícara|garrafa|caixa|sacola|chave|cadeado|vassoura|balde|lixo|tomada|fio|controle|televisão|rádio|fone|teclado|mouse|tela|impressora|internet|site|aplicativo|mensagem|senha|jogo|vídeo|canal|programa|notícia|jornal|revista|carta|envelope|selo|correio|telefone|comida|almoço|jantar|lanche|café da manhã|cardápio|restaurante|garçom|cozinheiro|receita|tempero|óleo|manteiga|farinha|massa|macarrão|lasanha|carne|frango|peixe|camarão|presunto|salsicha|linguiça|bacon|salada|alface|cenoura|cebola|alho|pepino|milho|ervilha|abóbora|mandioca|pastel|coxinha|empada|biscoito|bolacha|torta|pudim|brigadeiro|doce|mel|geleia|iogurte|cereal|aveia|castanha|amendoim|coco|abacaxi|manga|mamão|pera|pêssego|cereja|kiwi|goiaba|açaí|maracujá|vinho|cerveja|chá|animal|bicho|gato|rato|coelho|hamster|papagaio|coruja|águia|pato|peixe boi|pinguim|urso|lobo|raposa|onça|veado|camelo|canguru|panda|coala|gorila|rinoceronte|crocodilo|tartaruga|sapo|lagarto|minhoca|caracol|mosquito|mosca|barata|grilo|joaninha|polvo|lula|caranguejo|lagosta|foca|morcego|esquilo|dinossauro|unicórnio|natureza|planta|folha|galho|raiz|semente|grama|mato|selva|mata|bosque|campo|prado|colina|vale|caverna|penhasco|oceano|onda|maré|lago|cachoeira|riacho|pântano|gelo|geleira|neblina|orvalho|trovão|relâmpago|furacão|terremoto|enchente|seca|calor|frio|clima|temperatura|estação|primavera|outono|céu|horizonte|paisagem|pôr do sol|amanhecer|anoitecer|planeta|terra|mundo|universo|galáxia|cometa|meteoro|astronauta|foguete|satélite|espaço|corpo|cabeça|cabelo|rosto|olho|nariz|boca|dente|língua|orelha|pescoço|ombro|braço|mão|dedo|unha|peito|barriga|costas|perna|joelho|pé|coração|pulmão|cérebro|sangue|osso|músculo|pele|voz|sorriso|lágrima|suor|febre|gripe|tosse|dor|remédio|vacina|doença|saúde|dieta|sono|pai|mãe|filho|filha|irmão|irmã|avô|avó|tio|tia|primo|prima|bebê|criança|menino|menina|adolescente|adulto|idoso|marido|esposa|namorado|namorada|noivo|casamento|vizinho|colega|chefe|cliente|visita|convidado|gente|pessoa|povo|multidão|turma|grupo|time|equipe|profissão|bombeiro|policial|advogado|juiz|engenheiro|arquiteto|enfermeiro|dentista|veterinário|cientista|pesquisador|escritor|poeta|ator|atriz|diretor|músico|baterista|guitarrista|dançarino|fotógrafo|jornalista|youtuber|programador|designer|vendedor|motorista|piloto|marinheiro|agricultor|pescador|padeiro|açougueiro|costureiro|cabeleireiro|mecânico|eletricista|pedreiro|carpinteiro|faxineiro|segurança|garçonete|treinador|árbitro|técnico|presidente|prefeito|deputado|senador|governador|ministro|lugar|país|estado|bairro|rua|avenida|praça|parque|shopping|loja|feira|farmácia|banco|hotel|aeroporto|rodoviária|porto|prédio|apartamento|casa de campo|sítio|chácara|faculdade|universidade|biblioteca|laboratório|academia|ginásio|quadra|piscina|clube|bar|lanchonete|sorveteria|pizzaria|açougue|supermercado|posto|oficina|fábrica|empresa|prisão|delegacia|tribunal|cemitério|capela|templo|palácio|torre|muralha|labirinto|zoológico|aquário|circo|parque de diversões|transporte|ônibus|metrô|moto|caminhão|van|táxi|barco|navio|canoa|submarino|helicóptero|balão|patinete|skate|patins|roda|pneu|volante|motor|freio|gasolina|combustível|passagem|bilhete|mala|bagagem|passaporte|turista|acampamento|barraca|fogueira|trilha|esporte|bola|gol|chute|pênalti|escanteio|falta|arquibancada|torcedor|vôlei|basquete|tênis|handebol|boxe|luta|judô|karatê|surfe|ciclismo|maratona|atletismo|xadrez|dama|cartas|baralho|dado|tabuleiro|quebra cabeça|brinquedo|boneca|pipa|pião|bolinha|esconde esconde|pega pega|vitória|derrota|empate|placar|recorde|campeão|final|semifinal|canção|melodia|ritmo|letra|refrão|banda|orquestra|coral|show|palco|plateia|aplauso|violão|violino|flauta|trompete|saxofone|tambor|sanfona|pandeiro|samba|funk|rock|pop|sertanejo|forró|rap|pagode|arte|pintura|escultura|quadro|poesia|romance|conto|história|lenda|mito|fábula|personagem|herói|vilão|monstro|zumbi|vampiro|mago|fada|anjo|demônio|deus|rainha|príncipe|cavaleiro|espada|escudo|arco|flecha|armadura|coroa|trono|reino|império|guerra|batalha|exército|paz|aula|lição|dever|tarefa|caderno|lápis|borracha|régua|tesoura|cola|livro didático|quadro negro|giz|aluno|recreio|merenda|uniforme|matemática|português|ciência|geografia|física|química|biologia|inglês|espanhol|tecnologia|máquina|notebook|tablet|smartphone|drone|robótica|inteligência|eletricidade|energia|luz solar|bateria solar|carregador|cabo|rede|wifi|servidor|código|dados|nuvem de dados|tempo|hora|minuto|segundo|dia|semana|mês|ano|século|passado|presente|futuro|hoje|ontem|amanhã|cedo|madrugada|domingo|segunda|sábado|janeiro|dezembro|feriado|calendário|relógio de parede|sentimento|felicidade|tristeza|ansiedade|calma|paciência|ciúme|inveja|vergonha|orgulho|culpa|esperança|fé|confiança|amizade|carinho|solidão|tédio|surpresa|susto|nojo|ódio|paixão|desejo|vontade|cansaço|fome|sede|cor|vermelho|azul|verde|amarelo|roxo|rosa|branco|preto|cinza|marrom|dourado|prateado|roupa|calça|bermuda|saia|vestido|blusa|casaco|jaqueta|moletom|meia|cueca|pijama|biquíni|sunga|boné|gorro|cachecol|luva|bota|chinelo|tênis de corrida|cinto|bolsa|carteira|colar|brinco|pulseira|perfume|maquiagem|objeto|coisa|ferramenta|martelo|prego|parafuso|serra|alicate|corda|fita|cola quente|tinta spray|pincel|embrulho|brinde|moeda|nota de dinheiro|cartão|cofre|tesouro escondido|mapa do tesouro|lanterna|guarda chuva|bengala|ação|correr|andar|pular|nadar|voar|dormir|acordar|comer|beber|cozinhar|ler|escrever|desenhar|pintar|cantar|dançar|tocar|jogar|ganhar|perder|brincar|estudar|trabalhar|viajar|dirigir|comprar|vender|pagar|abrir|fechar|subir|descer|entrar|sair|chegar|partir|esperar|procurar|encontrar|esconder|mostrar|falar|ouvir|ver|olhar|pensar|lembrar|esquecer|aprender|ensinar|ajudar|salvar|lutar|fugir|chorar|rir|gritar|sorrir|abraçar|beijar|amar|odiar|construir|quebrar|consertar|limpar|lavar|qualidade|grande|pequeno|alto|baixo|gordo|magro|forte|fraco|rápido|lento|quente|gelado|novo|velho|jovem|bonito|feio|rico|pobre|feliz|triste|bravo|calmo|inteligente|esperto|burro|engraçado|sério|difícil|fácil|caro|barato|limpo|sujo|cheio|vazio|claro|escuro|salgado|amargo|azedo|macio|duro|molhado|seco|perigoso|seguro|famoso|secreto|estranho|normal|mágico|real|ideia|pergunta|resposta|problema|solução|verdade|mentira|segredo|regra|lei|direito|liberdade|justiça|poder|governo|política|eleição|voto|imposto|economia|preço|compra|venda|lucro|dívida|salário|emprego|negócio|mercado financeiro".split("|");
const DIM = 256;
const embCache = new Map<string, number[]>();
const normW = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/-/g, " ").replace(/\s+/g, " ").trim();
function wordOfDay(day: string) { let h = 2166136261; for (const c of "ctx" + day) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return CTX_WORDS[(h >>> 0) % CTX_WORDS.length] }
async function embedMany(texts: string[]): Promise<number[][]> {
  const key = env("GEMINI_API_KEY"); if (!key) throw new Error("sem_chave");
  const model = env("GEMINI_EMBED_MODEL") || "gemini-embedding-001";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents?key=${key}`, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ requests: texts.map((t) => ({ model: `models/${model}`, content: { parts: [{ text: `palavra em português: ${t}` }] }, taskType: "SEMANTIC_SIMILARITY", outputDimensionality: DIM })) }) });
  if (!r.ok) throw new Error("embed " + r.status);
  const j = await r.json(); return (j.embeddings || []).map((e: any) => e.values || []);
}
async function embed(text: string): Promise<number[]> {
  const k = normW(text); if (embCache.has(k)) return embCache.get(k)!;
  const [v] = await embedMany([text]); if (!v || !v.length) throw new Error("embed vazio");
  if (embCache.size > 4000) embCache.clear(); embCache.set(k, v); return v;
}
// banco: tabela privada ctx_vocab (palavra → vetor), preenchida uma vez só
const dbH = () => ({ apikey: env("SUPABASE_SERVICE_ROLE_KEY"), Authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")}`, "content-type": "application/json" });
let VOC: Map<string, number[]> | null = null, vocLoading: Promise<Map<string, number[]>> | null = null;
async function vocab(): Promise<Map<string, number[]>> {
  if (VOC) return VOC; if (vocLoading) return vocLoading;
  vocLoading = (async () => {
    const m = new Map<string, number[]>();
    for (let off = 0; off < 20000; off += 1000) {
      const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/ctx_vocab?select=word,v&order=word&offset=${off}&limit=1000`, { headers: dbH() });
      if (!r.ok) break; const rows = await r.json(); for (const x of rows) m.set(x.word, x.v); if (rows.length < 1000) break;
    }
    const need = [...new Set(CTX_VOCAB.map(normW))].filter((w) => !m.has(w));
    for (let i = 0; i < need.length; i += 100) {
      const part = need.slice(i, i + 100), vs = await embedMany(part), rows = part.map((w, k) => ({ word: w, v: vs[k] })).filter((x) => x.v && x.v.length);
      rows.forEach((x) => m.set(x.word, x.v));
      await fetch(`${env("SUPABASE_URL")}/rest/v1/ctx_vocab`, { method: "POST", headers: { ...dbH(), Prefer: "resolution=merge-duplicates" }, body: JSON.stringify(rows) }).catch(() => null);
    }
    VOC = m; vocLoading = null; return m;
  })();
  try { return await vocLoading } catch (e) { vocLoading = null; throw e }
}
const daySims = new Map<string, Float64Array>();   // similaridade de cada palavra do vocabulário com a secreta do dia (ordem decrescente)
async function simsOf(day: string, secret: string, sv: number[]) {
  if (daySims.has(day)) return daySims.get(day)!;
  const V = await vocab(), sk = normW(secret), out: number[] = [];
  for (const [w, v] of V) if (w !== sk) out.push(cos(sv, v));
  const arr = Float64Array.from(out.sort((a, b) => b - a)); if (daySims.size > 5) daySims.clear(); daySims.set(day, arr); return arr;
}
const cos = (a: number[], b: number[]) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] } return d / (Math.sqrt(x * y) || 1) };

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "use POST" }, 405);
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const me = await fetch(`${env("SUPABASE_URL")}/auth/v1/user`, { headers: { apikey: env("SUPABASE_ANON_KEY") || env("SUPABASE_SERVICE_ROLE_KEY"), Authorization: `Bearer ${token}` } });
  if (!me.ok) return json({ error: "login" }, 401);
  const uid = (await me.json())?.id || "x";

  let b: any = {};
  try { b = await req.json() } catch { return json({ error: "corpo inválido" }, 400) }

  const now = Date.now(), arr = (hits.get(uid) || []).filter((t) => now - t < 60000);
  if (arr.length >= (b.action === "contexto" ? 30 : 12)) return json({ error: "calma" }, 429);
  arr.push(now); hits.set(uid, arr); if (hits.size > 2000) hits.clear();

  /* ----- jogo Contexto ----- */
  if (b.action === "contexto") {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(b.day)) ? String(b.day) : diaBR();
    const guess = String(b.guess || "").slice(0, 30).trim(); if (!guess) return json({ error: "vazio" }, 400);
    const secret = wordOfDay(day);
    if (normW(guess) === normW(secret)) return json({ p: 100, word: secret });
    try {
      const [a, c] = await Promise.all([embed(secret), embed(guess)]);
      const sims = await simsOf(day, secret, a), sg = cos(a, c);
      // posição = quantas palavras do vocabulário estão mais perto da secreta do que o palpite (+1 para a secreta)
      let lo = 0, hi = sims.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (sims[mid] > sg) lo = mid + 1; else hi = mid }
      const rank = lo + 2, n = sims.length + 1;
      const p = Math.max(1, Math.min(99, Math.round(99 * (1 - Math.log(rank - 1) / Math.log(n)))));
      return json({ p, rank, n });
    } catch (e) { return json({ error: String((e as Error).message).includes("sem_chave") ? "sem_chave" : "falha" }, 501) }
  }

  /* ----- chat ----- */
  const list = providers();
  if (!list.length) return json({ error: "sem_chave" }, 501);
  const dk = uid + ":" + diaBR(), used = daily.get(dk) || 0;
  if (used >= Number(env("IA_LIMITE_DIA") || 120)) return json({ error: "limite_dia" }, 429);
  daily.set(dk, used + 1); if (daily.size > 5000) daily.clear();

  const msgs: Msg[] = [];
  for (const m of Array.isArray(b.messages) ? b.messages.slice(-16) : []) {
    const role = m?.role === "assistant" ? "assistant" : "user";
    const content = String(m?.content || "").slice(0, 2000).trim();
    if (!content) continue;
    if (msgs.length && msgs[msgs.length - 1].role === role) msgs[msgs.length - 1].content += "\n" + content;
    else msgs.push({ role, content });
  }
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "vazio" }, 400);

  for (const [name, run] of list) {
    try { const text = await run(msgs); if (text) return json({ text, provider: name }) }
    catch (e) { console.log("ia", name, String((e as Error).message).slice(0, 200)) }
  }
  return json({ error: "falha" }, 502);
});

