// Preencha com os dados do seu projeto Supabase (Project Settings > API).
// A chave "anon" pode ficar aqui: quem protege os dados são as regras do banco (schema.sql + migracao.sql).
// NUNCA coloque a chave "service_role" neste arquivo.
window.APP_CONFIG = {
  SUPABASE_URL: "https://atijygnnmcnmrnaxilpi.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0aWp5Z25ubWNubXJuYXhpbHBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3Njg0NjksImV4cCI6MjExMDM0NDQ2OX0.gyyga0NGF5Jo64S4dRmUx9eeH8rx4iYVa0e110X1Pfc",
  // Chave gratuita em https://rawg.io/apidocs (deixe vazio para desligar a busca de jogos)
  RAWG_KEY: "56cfadacd55a4283a45ce415e7d346ab",
  // Chave gratuita do TMDB (themoviedb.org) para a aba Filmes e séries. Feita para uso no navegador.
  TMDB_KEY: "9be7d84c62ff249fc5fa3f609df621c6",

  // Função do servidor (pasta supabase/functions/enzola). Depois de publicar, escreva "enzola" aqui.
  // Ela ativa: sinopse e análises em português, preço da Steam Brasil,
  // preços em reais de lojas brasileiras (com o segredo ITAD_KEY), vídeos do YouTube (com YOUTUBE_KEY)
  // e "Excluir conta". Vazio = o site funciona, sem esses extras.
  FUNCTION: "enzola",

  // Opcional: chave do YouTube só para o navegador (restrinja ao domínio do site no Google Cloud).
  // Prefira colocar a chave como segredo YOUTUBE_KEY na função, que guarda os vídeos em cache para todos.
  YOUTUBE_KEY: ""
};

/* Músicas e vídeos podem vir de outro endereço (ex.: GitHub Pages) para não gastar a cota de transferência do Vercel.
   Vazio = usa os arquivos do próprio site. Se o outro endereço falhar, volta sozinho para o arquivo do site. */
window.MEDIA_HOST = "https://enzoxl.github.io/jogos-enzola/"; // GitHub Pages do próprio repositório
window.mediaSrc = function (el, path) {
  const h = window.MEDIA_HOST;
  if (!h) { el.src = path; return el }
  el.crossOrigin = "anonymous"; // precisa para o controle de volume (Web Audio) funcionar com arquivo de outro endereço
  el.addEventListener("error", function f() { el.removeEventListener("error", f); el.src = path; try { el.load() } catch (e) { } }, { once: true });
  el.src = h + path; return el;
};

