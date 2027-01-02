/* Jogos Enzola — service worker: abre rápido, funciona com internet ruim e recebe notificações no celular.
   Só guarda os arquivos do próprio site; dados do Supabase e preços sempre vêm da rede. */
const CACHE = "jogos-enzola-v204-tradutor";
const MEDIA = "jogos-enzola-media-v2"; // imagens ficam guardadas entre as versões. Trocou uma imagem mantendo o nome? Suba este número (ou use ?v=2 no endereço).
const SHELL = ["./", "index.html", "styles.css", "icons.js", "app.js", "entrada.js", "moedas.js", "vitrine.js","provador.js","visual.js","figurinhas.js","perfil.js","movimento.js", "dupla.js", "jogo.js", "social.js", "lingo-banco.js","lingo-fr.js","lingo-it.js","lingo-de.js", "lingo.js", "loja.js","album.js","troca.js","cards.js","corrida.js","procure.js","quebra.js","salas.js","salas-chat.js","stories.js","stories-editor.js","tiers.js","desenho.js","agenda.js","memoria.js","flappy.js","angry.js","pet.js","quintal.js","car.js","arfull.js","ia-guia.js", "ia.js","ia-enzola.webp","termo.js","loja/ff-mascara.png","pecas/cavalo.webp","pecas/padre.webp","pecas/galo.webp","pecas/gato.webp","pecas/leao.webp","pecas/cj.webp","pecas/lata.webp","pecas/picapau.webp","pecas/hamster.webp","xadrez-motor.js","xadrez.js","bingo.js","arcade.js","polish.js", "janelas.js","show-banco.js", "show.js","home.js", "feed.js","denuncia.js","tour.js","missoes.js","busca.js","ligar.js","eventos.js","atividade.js","jogos-visual.js","midia.js", "abertura.js", "virada.js", "extras.js", "moderacao.js", "convidado.js", "hub.js", "arcade-base.js", "cobra.js", "online.js", "labum.js", "pc.js","pacote.js","pk-drive.js","pk-docs.js","pk-pedia.js","pk-conv.js","pk-editor.js","pk-sorteio.js","pk-pc.js","pk-tierlist.js","pk-testes.js","pk-plano.js","pk-ideologia.js","pk-plano-fit.js","acervo.js","pk-slides.js","pk-qr.js","car3d.js","esportes.js","filmes.js","pk-camp.js","pk-camp-card.js","pk-camp-wr.js","pk-camp-br.js","pk-util.js", "pk-calc.js","pc-arte.js","pc3d.js", "g2048.js", "runner.js", "torre.js", "jogos-base.js", "lavajato.js","arvore.js","manager-pos.js","manager.js", "casa.js", "termo-mais.js", "damas.js", "grupo-base.js","desenho-palavras.js","stop-palavras.js","termo-palavras.js","show-sala.js","pet-mais.js","pet/icones.webp","pet/kitchen.webp","pet/living.webp","termo-mundo.js","contexto-palavras.js","lingo-guia.js","lingo-historias.js","termo-duelo.js","stop.js", "mesa-base.js","truco.js", "naval.js", "jogos/enzola.webp", "patrocinadores/labum.png", "config.js", "logo.png", "hipopotamo.webp", "pet-diega.webp", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/favicon.png", "icons/notif.png", "icons/badge.png"];
const TROCADAS = ["capas/cadeiras.webp", "capas/domino.webp", "capas/story.webp", "story/heli.webp", "story/ovni.webp", "story/cadeira.webp", "story/caminhao.webp", "story/carro.webp", "story/balde.webp", "story/interruptor.webp", "story/terra.webp", "story/campo.webp", "story/cozinha.webp", "story/quarto.webp", "story/cabana.webp", "story/festa.webp", "loja/h-ff.webp", "loja/a-ff.webp", "loja/b-ff.webp", "loja/b-caramelo.webp", "loja/b-capivara.webp", "loja/h-cruzeirense.webp", "loja/a-cruzeirense.webp", "loja/b-cruzeirense.webp", "cards/bg-cruzeirense.webp", "capas/arvore.webp", "loja/b-c1.webp", "loja/b-c2.webp", "loja/b-c3.webp", "loja/b-c4.webp", "loja/b-c6.webp", "loja/b-c9.webp", "loja/b-c10.webp", "loja/b-c11.webp", "loja/b-c12.webp", "loja/b-c13.webp", "loja/b-c14.webp", "loja/b-c15.webp", "loja/b-c16.webp", "loja/b-c17.webp", "loja/b-x-pato.webp", "loja/b-x-hamster.webp", "loja/b-x-lagartixa.webp", "loja/b-x-padre.webp", "loja/b-lobo.webp", "loja/c-lobo.webp", "convite/c1.jpg", "convite/c2.jpg", "convite/c3.jpg", "convite/c4.jpg", "convite/c6.jpg", "convite/c9.jpg", "convite/c10.jpg", "convite/c11.jpg", "convite/c12.jpg", "convite/c13.jpg", "convite/c14.jpg", "convite/c15.jpg", "convite/c16.jpg", "convite/c17.jpg", "loja/a-abobora.webp", "loja/a-amigao.webp", "loja/a-bombeiro.webp", "loja/a-cientista.webp", "loja/a-detetive.webp", "loja/a-fantasma.webp", "loja/a-gladiador.webp", "loja/a-jardineiro.webp", "loja/a-medico.webp", "loja/a-motoqueiro.webp", "loja/a-parceiro.webp", "loja/a-robo.webp", "loja/a-sereia.webp", "loja/a-surfista.webp", "loja/a-vampiro.webp", "loja/a-viking.webp", "loja/b-abobora.webp", "loja/b-amigao.webp", "loja/b-bombeiro.webp", "loja/b-cientista.webp", "loja/b-coruja.webp", "loja/b-detetive.webp", "loja/b-f-amigos.webp", "loja/b-f-assombrada.webp", "loja/b-fantasma.webp", "loja/b-gladiador.webp", "loja/b-jacare.webp", "loja/b-jardineiro.webp", "loja/b-medico.webp", "loja/b-motoqueiro.webp", "loja/b-onca.webp", "loja/b-parceiro.webp", "loja/b-preguica.webp", "loja/b-robo.webp", "loja/b-sereia.webp", "loja/b-surfista.webp", "loja/b-tamandua.webp", "loja/b-tucano.webp", "loja/b-vampiro.webp", "loja/b-viking.webp", "loja/h-abobora.webp", "loja/h-amigao.webp", "loja/h-bombeiro.webp", "loja/h-cientista.webp", "loja/h-detetive.webp", "loja/h-fantasma.webp", "loja/h-gladiador.webp", "loja/h-jardineiro.webp", "loja/h-medico.webp", "loja/h-motoqueiro.webp", "loja/h-parceiro.webp", "loja/h-robo.webp", "loja/h-sereia.webp", "loja/h-surfista.webp", "loja/h-vampiro.webp", "loja/h-viking.webp"]; // imagens refeitas com o mesmo nome: apaga só a cópia antiga delas
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(f => c.add(f).catch(() => { })))).then(() => self.skipWaiting())) });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MEDIA).map(k => caches.delete(k)))).then(() => caches.open(MEDIA)).then(c => Promise.all(TROCADAS.map(f => c.delete(f, { ignoreSearch: true })))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  // música e outros arquivos de mídia: deixa o navegador cuidar (pedidos em partes / Range)
  if (r.headers.has("range") || /\.(mp3|m4a|ogg|mp4|webm|wav)$/i.test(u.pathname)) return;
  // imagens e fontes: usa a cópia guardada e só vai à internet se ainda não tiver (economiza a banda do site)
  if (/\.(webp|png|jpe?g|gif|svg|ico|woff2?)$/i.test(u.pathname)) {
    e.respondWith(caches.open(MEDIA).then(c => c.match(r).then(m => {
      const get = o => fetch(r, o).then(res => { if (res.ok && res.status === 200) return c.put(r, res.clone()).then(() => res, () => res); return res });
      // cópia com mais de 3 dias: mostra na hora e confere por trás se a imagem mudou (se não mudou, o servidor só responde "igual")
      if (m) { const d = Date.parse(m.headers.get("date") || ""); if (!d || Date.now() - d > 3 * 864e5) e.waitUntil(get({ cache: "no-cache" }).catch(() => { })); return m }
      return get({ cache: "no-cache" });
    })).catch(() => fetch(r)));
    return;
  }
  // sem internet: a página inicial só serve para navegação, nunca no lugar de um script
  e.respondWith(fetch(r).then(res => { if (res.ok && res.status === 200) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)) } return res })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});

/* ---------- notificações no celular ---------- */
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {} } catch (er) { d = { title: "Jogos Enzola", body: e.data ? e.data.text() : "" } }
  e.waitUntil((async () => {
    // se o site estiver aberto e na tela, o aviso já aparece lá dentro
    const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (cs.some(c => c.visibilityState === "visible" && c.focused)) return;
    await self.registration.showNotification(d.title || "Jogos Enzola", {
      body: d.body || "", icon: "icons/notif.png", badge: "icons/badge.png",
      tag: d.tag || "enzola", renotify: true, data: { url: d.url || "#perfil" }, vibrate: [90, 60, 90],
    });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  // ?n=1: abre direto na tela da notificação, sem a tela de abertura
  const target = new URL("./?n=1" + ((e.notification.data && e.notification.data.url) || ""), self.registration.scope).href;
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { await c.focus(); try { await c.navigate(target) } catch (er) { c.postMessage({ go: target }) } return }
    await self.clients.openWindow(target);
  })());
});
self.addEventListener("pushsubscriptionchange", e => {
  // o navegador trocou a assinatura: o site refaz o cadastro na próxima vez que abrir (pushSync)
});
