# Jogos Enzola 4.0 — como publicar

## ⭐ Novidades de dezembro de 2026 — o que fazer para publicar (nesta ordem)
1. **Banco:** Supabase > SQL Editor > New query > cole o `migracao-dez-2026.sql` inteiro > Run (depois do `migracao.sql`,
   que continua igual). Pode rodar de novo sem problema. Ele cria o ranking dos minigames, as curtidas/visualizações
   dos stories, as moedas dos jogos novos e libera as salas online (Stop, Truco, Batalha Naval, Damas, Xadrez, Termo Duelo).
2. **Arquivos:** suba todos os arquivos (inclusive a pasta nova `jogos/`). A Vercel publica sozinha.
3. **IA do Enzola (grátis):** Supabase > Edge Functions > **enzola-ia** > Code > cole `supabase/functions/enzola-ia/index.ts` > Deploy.
   Depois, em Edge Functions > Secrets, crie **`GEMINI_API_KEY`** (chave grátis em aistudio.google.com > *Get API key*,
   sem cartão). Opcional, como reserva: `GROQ_API_KEY` (console.groq.com) e/ou `OPENROUTER_API_KEY` (openrouter.ai).
   A mesma chave do Gemini liga o minigame **Contexto do Enzola**. Limite padrão: 120 mensagens por pessoa por dia
   (mude com o segredo `IA_LIMITE_DIA`). Aviso: no plano grátis o Google pode usar o texto das conversas para treinar modelos.
4. **Chamadas (importante):** confira se os segredos do TURN existem na função **enzola** (seção 9 abaixo). Sem eles,
   quem usa 4G ou rede com firewall **não conecta de jeito nenhum**. Agora o próprio site avisa: em Salas > ⚙ Ajustes >
   **Testar conexão** aparece "Servidor de apoio (TURN): não configurado" quando falta.

5. **Leitor de prints do Criador de Campeonato (mudou: publique de novo):** Supabase > Edge Functions > **enzola-prints** > Code >
   cole `supabase/functions/enzola-prints/index.ts` > Deploy. Usa a mesma `GEMINI_API_KEY`. Cada partida de Free Fire são 3 prints,
   lidos por dois modelos diferentes; o site só lança sozinho se as duas leituras forem iguais e as contas da tela baterem.
   Opcionais: `GEMINI_VISION_MODEL` e `GEMINI_VISION_MODEL_2` (nomes dos modelos, separados por vírgula) e `PRINTS_LIMITE_DIA`
   (padrão 60 leituras por pessoa por dia; 1 leitura = 1 partida). Nicks da turma: lista `TURMA` no `pk-camp.js`.

6. **Link público do campeonato (opcional):** Supabase > SQL Editor > cole o `campeonato-publico.sql` > Run (depois do
   `campeonatos-moderadores.sql`). Depois, em Ajustes > Link público, o dono ou um moderador cria o endereço (`campeonato.html?c=...`), só leitura.
   As fotos dos jogadores ficam em `jogadores/`; para trocar ou incluir alguém, veja `FOTO` e `TURMA` no `pk-camp.js`.
7. **Histórico de alterações e aviso no sininho (opcional):** SQL Editor > cole o `campeonatos-historico.sql` > Run (depois do
   `campeonatos-moderadores.sql`). Sem ele o resto funciona; o histórico mostra só o que foi feito em cada aparelho.
8. **Grupos (chat novo, convite por link e moderação da call):** SQL Editor > cole o `grupos-chat.sql` > Run, antes de publicar
   os arquivos. Sem ele o chat funciona como antes: só ficam escondidos responder, editar, reagir, foto, menção e convite.
9. **Stories (figurinhas, melhores amigos, destaques e prazo garantido):** SQL Editor > cole o `stories.sql` > Run, antes de publicar os
   arquivos. Sem ele dá para postar foto, vídeo, texto e música; ficam escondidos enquete, pergunta, menção, melhores amigos e destaques.
10. **Convidados, senha, stories e grupos (fixar, silenciar, foto e áudio na conversa)**, nesta ordem:
    a) SQL Editor > cole o `contas.sql` > Run (depois do `stories.sql` e do `grupos-chat.sql`);
    b) Authentication > Sign In / Providers > ligue **Allow anonymous sign-ins** (é o que cria a sessão do convidado);
    c) Edge Functions > **enzola** > Code > cole `supabase/functions/enzola/index.ts` > Deploy;
    d) suba os arquivos. O botão "Entrar como convidado" só aparece com (a) e (b) feitos. Para desligar, desfaça só o (b).
11. **Feed (várias fotos, enquete, música, editar, responder, salvar, etiqueta, mais curtidas)**: SQL Editor > cole o `feed.sql` > Run (depois do `contas.sql`). Sem ele o feed funciona, só que essas novidades ficam escondidas.
12. **Lava-Jato do Enzola e Casa do Enzola**: SQL Editor > cole o `jogos-novos.sql` > Run. Sem ele os jogos funcionam, só que as Enzola Coins ganhas ficam na fila até você rodar.

O que mudou (resumo):
- **Menu de cima:** Início · Jogos · Minigames · Grupos. "Jogos" junta Catálogo, Galeria, Tier List, Lista de desejos,
  Resumo e o novo **Montador de PC**. Endereços antigos (#galeria, #tier…) continuam funcionando; novos: #jogos, #minigames, #grupos.
- **Minigames:** tela única com todos os 31 jogos, destaque do dia, "Continuar jogando", busca, categorias, recordes e
  ranking entre amigos. Jogos novos: Runner, 2048 dos Hipopótamos, Torre, Damas, Truco, Batalha Naval, Stop, Termo Dueto,
  Quarteto, Treino, em Inglês, em Espanhol, da Turma, Duelo (online) e Contexto. Xadrez ganhou modo online.
  Os arquivos dos jogos só são baixados quando a pessoa abre o jogo (o site abre mais rápido).
- **Anúncio do LABUM Awards** logo depois de entrar (1 vez por dia, X liberado após 5 s). Para desligar ou trocar o
  link/data: edite `LB_AD` no topo de `labum.js`.
- **Montador de PC:** os preços de referência ficam em `PC_DB` no topo de `pc.js` (atualize quando quiser).
- **Stories:** editor em tela cheia (texto, figurinhas, zoom, várias fotos), curtir, responder, reagir, encaminhar, enquete, pergunta,
  melhores amigos e destaques no perfil. A tela de ver fica em `stories.js` e o editor em `stories-editor.js`.
- **Lojas:** toda compra com Enzola Coins pede confirmação (item, preço, saldo agora e depois).
- **Chamadas:** reconecta sozinha quando a internet oscila ou a aba fica em segundo plano; F5 mantém na chamada
  (inclusive mudo/ensurdecido); limite de **10 pessoas por sala** (mude em `SL.max` no `salas.js`).
- **Previsão do tempo:** a cidade escolhida fica fixa (📌), mesmo depois de atualizar o site.
- **Enzola Furioso:** puxe de qualquer lugar da tela; barra de força; estica até o máximo no celular.
- **Hipopótamo dos jogos:** versão com luz de dia e contorno (`jogos/enzola.webp`), sombra no chão e animações.

---

Faça na ordem. **O passo 1 vem antes do 2**: o banco precisa estar pronto quando o site novo entrar no ar
(ele importa as Enzola Coins, skins, fotos e baús de cada um para a carteira no servidor).

## 1. Banco (obrigatório)
Supabase > SQL Editor > New query > cole o `migracao.sql` inteiro > Run.
Pode rodar de novo quantas vezes quiser: nada é apagado nem duplicado (o arquivo inteiro roda como uma coisa só;
se der erro, nada é aplicado pela metade).

Se aparecer erro em `pg_net`: Database > Extensions > procure **pg_net** > Enable, e rode o SQL de novo.

O que ele mantém/cria (resumo):
- jogos, perfil público, ID de 4 dígitos, notificações, mensagens, notificações no celular, feed e stories;
- **Salas**: tabela `group_messages` e as regras do canal privado das chamadas (`realtime.messages`);
- **Carteira no servidor** (`wallets`): Enzola Coins, skins, fotos do álbum e baús. Só as funções do banco mexem
  no saldo, com limite por jogada e por dia (`earn_rules`, `chest_rules`). Preços e chances ficam em
  `shop_skins`, `shop_chests` e `album_photos`. Baús são abertos e a Corrida é sorteada no servidor;
- trocas e presentes passam a mover os itens pelo servidor (`wallet_xf_reserve`, `wallet_xf_respond`, `wallet_xf_settle`).

Para mudar um preço ou limite depois: edite a linha na tabela (Table Editor) — o site lê do banco.

## 2. Arquivos (GitHub)
Suba todos os arquivos do repositório. A Vercel publica sozinha.
Novos nesta versão: `lingo-banco.js` (frases do Enzolingo) e `show-banco.js` (perguntas gerais do Show do Enzolão).

## 3. Função do servidor (publique de novo — ela mudou)
Supabase > Edge Functions > **enzola** > Code > cole o `supabase/functions/enzola/index.ts` > Deploy.
(Se ainda não existir: Deploy a new function > nome **enzola**.)

Ela faz: busca na Steam, sinopses e preços, vídeos, notificações no celular, recuperação de senha com código,
excluir conta (agora apaga também as fotos enviadas), painel do administrador e o **TURN das chamadas** (seção 9).

Segredos opcionais (Edge Functions > Secrets): `ITAD_KEY` (preços em reais), `YOUTUBE_KEY` (vídeos), `YOUTUBE_CHANNELS`,
`CF_TURN_KEY_ID` + `CF_TURN_API_TOKEN` (chamadas, seção 9).

## 4. Conta: usuário, senha e código de recuperação
- Entrar e criar conta usam **usuário e senha**.
- Em Configurações > Conta e segurança cada um gera um **código de recuperação**. Com ele, "Esqueci minha senha"
  troca a senha sem e-mail (a função confere o código; 5 tentativas erradas bloqueiam por 15 minutos).
- O código novo tem 8 caracteres (os antigos, de 16, continuam valendo). Cada um vale uma vez; ao usar, o site já entrega outro.
- Quem perdeu o código: painel do administrador > **Nova senha** gera um código de 30 minutos para enviar no WhatsApp.
- **Convidado**: joga, usa as ferramentas do aparelho, entra em grupos por convite e nas calls. Não publica, não escreve no chat, não faz Pix/trocas e não envia arquivos (regra no banco, `contas.sql`). Sem uso por 30 dias, é apagado.

## 5. Notificações no celular — o que cada um precisa fazer
- **Android e computador**: Configurações > Notificações > "Notificações no celular" (ou o convite no sininho) > permitir.
- **iPhone (iOS 16.4 ou mais novo)**: primeiro instalar o app (Safari > Compartilhar > Adicionar à Tela de Início),
  abrir pelo ícone e ativar por lá. A Apple não deixa sites mandarem notificação fora do app instalado.
- Ao sair da conta, o aparelho para de receber as notificações dela.

## 6. Tela de abertura, carregamento e música
- **Abertura**: o hipopótamo com o elenco, balões e fogos, com o áudio `musica/entrada.mp3`. Os navegadores só
  liberam som depois do primeiro toque ("Toque para ouvir"). Quem abre pelo toque numa notificação vai direto.
- **Carregamento**: o filhote nadando na nossa direção, com a linha d'água no queixo (água translúcida na frente do
  corpo), ondulações, rastro e bolhas. Respeita "Reduzir animações".
- **Playlist**: músicas em `musica/`, em ordem aleatória. Para incluir: coloque o MP3 em `musica/` e acrescente o nome
  na lista `PLAYLIST` do `extras.js` (as do Pou levam `"pou"` no fim). Cada pessoa escolhe Silvio Santos, Pou ou misturar. Religar ou mudar o volume: Configurações > Aparência > Música de fundo.

## 7. Patrocinadores
As logos ficam em `patrocinadores/` (PNG sem fundo, em uma cor só; o site pinta na cor do tema).
Para incluir outro, adicione um item na lista `.sp-list` do `index.html`, mantendo a ordem alfabética.

## 8. Minigames
- **Enzolingo**: 14 unidades (A1 → B2) com 4 lições cada, em inglês e espanhol — 301 frases e 168 palavras.
  A dificuldade sobe aos poucos: no começo, mais escolha e montar frase com poucos blocos; depois, 4 alternativas
  parecidas, blocos "quase iguais" (was/were, es/está…), mais digitação e ditado. Cada lição revisa frases das
  unidades anteriores e prioriza as que você viu menos. Para incluir frases: `lingo-banco.js` (use `|` para aceitar
  mais de uma tradução certa; a primeira é a que aparece). Não mude a ordem das unidades: o progresso usa a posição.
- **Show do Enzolão**: mesma divisão de temas (5 dos seus jogos, 3 gerais, 3 inglês, 2 espanhol, 3 hipopótamos,
  2 Movimento Enzola, 2 finais). 192 perguntas gerais em `show-banco.js`, e o show escolhe primeiro as que você
  não vê há mais tempo.
- **Cadê o Enzola**: os cenários passam pelos 6 temas antes de repetir.
- **Corrida**: corredores e vencedor sorteados no servidor; o prêmio já está garantido quando a largada acontece.

## 9. Salas (chat e chamadas por grupo)
1. **Banco**: já vem no `migracao.sql`. No Supabase, em Realtime > Settings, deixe desligado "Allow public access".
2. **TURN (recomendado)**: sem ele, chamadas entre pessoas no 4G ou em redes com firewall podem não conectar.
   - Cloudflare: painel da Cloudflare > Realtime > TURN Server > Create. Copie o *Token ID* e o *API Token* e crie os
     segredos `CF_TURN_KEY_ID` e `CF_TURN_API_TOKEN` na função.
   - Ou outro provedor com usuário e senha fixos: segredos `TURN_URLS` (separadas por vírgula), `TURN_USERNAME` e `TURN_CREDENTIAL`.
   Nenhuma chave fica no GitHub: o site pede as credenciais à função na hora de entrar na sala.
3. **Celular**: os navegadores do Android e do iPhone não deixam sites transmitirem a tela (limitação do sistema).
   No celular o botão "Tela" explica isso e oferece a **câmera** (frontal ou traseira).
4. Entrar numa sala em outro aparelho encerra a chamada no aparelho anterior (igual ao Discord).

## 10. Mais de um aparelho
O progresso (XP, lições, recordes, configurações) é mesclado: o que cada aparelho fez desde a última sincronização
é somado, em vez de um sobrescrever o outro. Ao voltar para o site, ele busca o que o outro aparelho fez.
Moedas, skins, fotos e baús ficam só no servidor, então são sempre os mesmos em todos os aparelhos.

## 11. Abas
Lista de desejos e Resumo ficam dentro do Catálogo (sub-abas no topo). Os links antigos (`#desejos`, `#resumo`)
continuam funcionando. No celular, "Tier List" e "Minigames" aparecem como "Tier" e "Jogar" para caberem as 7 abas.

## 12. Se a busca disser que a chave da RAWG foi recusada
A chave grátis da RAWG tem limite mensal. Crie outra em https://rawg.io/apidocs e troque `RAWG_KEY` no `config.js`.
Com a função publicada, a busca continua achando jogos pela Steam mesmo com a RAWG fora.
