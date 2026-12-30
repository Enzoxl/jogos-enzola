/* Jogos Enzola — configurações, senha e recuperação, instalar app, recorte de imagem, PDF da lista de desejos */

/* ---------- preferências do aparelho (tema, animações) ---------- */
const themePref = () => { try { return localStorage.getItem("theme") || "dark" } catch (e) { return "dark" } };
const sysLight = () => matchMedia("(prefers-color-scheme: light)").matches;
/* O aparelho (Windows/Android/iOS) pode estar com "reduzir movimento" ligado e isso apagava as animações do site só ali.
   Por padrão o site respeita o aparelho. Quem quiser ver as animações mesmo assim desliga "Seguir o sistema" em Configurações. */
const osMotion = () => lsGet("pref-os-motion") !== false;
const reduceMotion = () => document.documentElement.classList.contains("calm") || (osMotion() && matchMedia("(prefers-reduced-motion: reduce)").matches);
function motionRules() {
  const follow = osMotion();
  for (const sh of document.styleSheets) {
    let rules; try { rules = sh.cssRules } catch (e) { continue }
    for (const r of rules) if (r.type === 4 && /prefers-reduced-motion/.test(r.media.mediaText + (r.conditionText || ""))) { try { r.media.mediaText = follow ? "(prefers-reduced-motion: reduce)" : "not all" } catch (e) { } }
  }
}
function applyLocalPrefs() {
  const t = themePref(), light = t === "light" || (t === "auto" && sysLight());
  if (light) document.documentElement.dataset.theme = "light"; else delete document.documentElement.dataset.theme;
  document.documentElement.classList.toggle("calm", !!lsGet("pref-calm"));
  motionRules();
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || (light ? "#EDF0F8" : "#0B1129");
  const b = $("#theme-btn"); if (b) b.innerHTML = `${ic(light ? "moon" : "sun")}<span>${light ? "Usar tema escuro" : "Usar tema claro"}</span>`;
}
function setTheme(t) { try { localStorage.setItem("theme", t) } catch (e) { } applyLocalPrefs(); if (tab === "config") renderConfig() }
const curTheme = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";
matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", () => { if (themePref() === "auto") applyLocalPrefs() });

/* ---------- configurações ---------- */
let cfgRecovery = null;
async function saveSettings(patch) {
  const settings = { ...((profile && profile.settings) || {}), ...patch };
  if (!caps.v3) { profile.settings = settings; render(); toast("Salvo só neste aparelho. Rode a migracao.sql para guardar na conta."); return }
  if (await saveProfile({ settings })) toast("Configuração salva.");
}
const sw = (attr, on, label) => `<label class="sw"><input type="checkbox" ${attr}${on ? " checked" : ""} aria-label="${esc(label)}"><span></span></label>`;
const row = (t, d, ctrl, id = "") => `<div class="cfg-row"${id ? ` id="${id}"` : ""}><div class="cfg-t"><b>${t}</b>${d ? `<span>${d}</span>` : ""}</div><div class="cfg-c">${ctrl}</div></div>`;
let cfgCota = null;
function cfgCotaLoad() { if (!sb || !user || cfgCota === "…") return; cfgCota = "…"; sb.rpc("social_usado").then(r => { cfgCota = r.error ? null : Number(r.data) || 0; if (tab === "config") renderConfig() }, () => { cfgCota = null }) }
function renderConfig() {
  const el = $("#config"); if (!el || tab !== "config") return;
  if (!loaded) { el.innerHTML = hippoLoad("Carregando suas configurações…"); return }
  const p = profile || {}, t = themePref(), v3 = caps.v3;
  if (v3 && cfgRecovery === null) { cfgRecovery = "…"; sb.rpc("has_recovery").then(r => { cfgRecovery = r.error ? "?" : !!r.data; renderConfig() }) }
  const standaloneNow = standalone();
  if (cfgCota === null && sb) cfgCotaLoad();
  const keep = ["pw-cur", "pw-new", "pw-new2"].map(id => [id, $("#" + id) ? $("#" + id).value : ""]), act = document.activeElement && document.activeElement.id;
  el.innerHTML = `<div class="sec-head"><div><h2 class="h">Configurações</h2><p class="muted">Conta, aparência, privacidade e dados.</p></div></div>
  <div class="cfg">
    <nav class="cfg-nav" aria-label="Seções das configurações">${[["conta", "user", ehConv() ? "Conta" : "Conta e segurança"], ...(ehConv() ? [] : [["convite", "userplus", "Convidar amigos"]]), ["aparencia", "sun", "Aparência"], ["privacidade", "shield", "Privacidade"], ["notificacoes", "bell", "Notificações"], ["precos", "tag", "Preços e lojas"], ["dados", "file", "Seus dados"], ["app", "phone", "App"]].map(([id, i, l]) => `<a href="#config" data-cfg-jump="${id}">${ic(i)}${l}</a>`).join("")}</nav>
    <div class="cfg-body">
    ${ehConv() ? cvConfig() : `<section class="panel cfg-sec" id="cfg-conta"><h3>${ic("user")}Conta e segurança</h3>
      ${row("Seu usuário", "Seus amigos podem te achar pelo usuário ou pelo ID.", `<span class="idtag big">@${esc(uname())}${p.tag ? " #" + esc(p.tag) : ""}</span>${p.tag ? `<button class="btn ghost sm" data-act="copy-id">Copiar</button>` : ""}<button class="btn ghost sm" data-cfg-act="usuario">Trocar usuário</button>`)}
      <form class="cfg-pw" id="pw-form" autocomplete="on"><b>Alterar senha</b>
        <input type="text" autocomplete="username" value="${esc(uname())}" hidden>
        <div class="f2"><label>Senha atual<span class="inp">${ic("lock")}<input type="password" id="pw-cur" autocomplete="current-password"></span></label><span></span></div>
        <div class="f2"><label>Nova senha<span class="inp">${ic("key")}<input type="password" id="pw-new" autocomplete="new-password" minlength="6"></span><span class="pwmeter" id="pw-meter"><i></i></span><span class="hint" id="pw-hint">Use 8 ou mais caracteres, misturando letras e números.</span></label>
          <label>Repita a nova senha<span class="inp">${ic("key")}<input type="password" id="pw-new2" autocomplete="new-password"></span></label></div>
        <div><button class="btn" id="pw-save">Salvar nova senha</button></div></form>
      ${v3 ? row("Código de recuperação", cfgRecovery === true ? "Você tem um código ativo. Ele serve para trocar a senha se você esquecer." : cfgRecovery === false ? "<b class='warn-t'>Você ainda não tem um código.</b> Sem ele, para recuperar a senha você vai precisar pedir ao administrador." : "Serve para trocar a senha se você esquecer.", `<button class="btn ${cfgRecovery === false ? "" : "ghost "}sm" data-cfg-act="recovery">${ic("key")}${cfgRecovery === true ? "Gerar novo código" : "Gerar código"}</button>`) : ""}
      ${row("Sair de todos os aparelhos", "Encerra a sessão no celular, no computador e onde mais você tiver entrado.", `<button class="btn ghost sm" data-cfg-act="logout-all">${ic("logout")}Sair de todos</button>`)}
      ${FN() ? row("Excluir conta", "Apaga para sempre sua biblioteca, amigos, mensagens e o seu usuário.", `<button class="btn danger sm" data-cfg-act="delete">${ic("trash")}Excluir minha conta</button>`) : ""}
    </section>
    <section class="panel cfg-sec" id="cfg-convite"><h3>${ic("userplus")}Convidar amigos</h3>
      <p class="hint" style="margin:0 0 10px">Mande este link para quem você quer por aqui. Quando a pessoa criar a conta (ou entrar), ela já envia um pedido de amizade para você.</p>
      <span class="bar" style="margin:0"><input type="text" readonly value="${esc(inviteUrl(uname()))}" class="grow" id="inv-link" aria-label="Link de convite"><button class="btn sm" data-cfg-act="inv-copy">${ic("file")}Copiar link</button></span>
      <div class="inv-acts"><button class="btn ghost sm" data-cfg-act="inv-share">${ic("share")}Compartilhar</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("🦛🎮 Bora jogar comigo no Jogos Enzola! Tem minigames, palpites de futebol e F1, filmes e séries, grupos com a galera e um monte de ferramentas. Entra pelo meu convite que a gente já vira amigo:" + " " + inviteUrl(uname()))}">WhatsApp</a></div>
    </section>`}
    <section class="panel cfg-sec" id="cfg-aparencia"><h3>${ic("sun")}Aparência</h3>
      ${typeof corEscolha === "function" ? row("Cor do site", "As cores são compradas na loja, na aba Cores do site.", `${corEscolha()}<button class="btn ghost sm" data-cor-loja>Ver cores</button>`) : ""}
      ${row("Datas comemorativas", "Enfeites e mensagem do Enzola no Natal, na Páscoa, no São João e em outras datas.", sw("data-datas", lsGet("pref-datas") !== false, "Datas comemorativas"))}
      ${row("Tema", "“Automático” segue o tema do seu celular ou computador.", `<div class="seg sm" role="radiogroup">${[["auto", "Automático"], ["light", "Claro"], ["dark", "Escuro"]].map(([v, l]) => `<button role="radio" aria-checked="${t === v}" data-cfg-theme="${v}">${l}</button>`).join("")}</div>`)}
      ${row("Música de fundo", "Tocando baixinho, em ordem aleatória. Ligada, aparece um botão discreto no canto da tela com anterior, pausa e próxima.", `<input type="range" id="music-vol" min="5" max="80" step="5" value="${Math.round(musicVol() * 100)}" aria-label="Volume da música"${musicOn() ? "" : " disabled"}>` + sw(`data-cfg-local="pref-music" data-default="1"`, musicOn(), "Música de fundo"))}
      ${row("Playlist", "Só Silvio Santos, só Pou ou as duas misturadas.", `<select data-mpl aria-label="Playlist da música de fundo">${LISTAS.map(([k, n]) => `<option value="${k}"${k === musicList() ? " selected" : ""}>${k === "mix" ? "Misturar as duas" : n}</option>`).join("")}</select>`)}
      ${row("Seguir o sistema nas animações", "Se o seu aparelho estiver com \"reduzir movimento\" ligado, o site também reduz. Desligue para ver as animações mesmo assim.", sw(`data-cfg-local="pref-os-motion"`, osMotion(), "Seguir o sistema nas animações"))}
      ${row("Reduzir animações", "Desliga brilhos, flutuações e transições. Bom para aparelhos mais simples.", sw(`data-cfg-local="pref-calm"`, !!lsGet("pref-calm"), "Reduzir animações"))}
      ${row("Confete ao zerar um jogo", "", sw(`data-cfg="confetti"`, setting("confetti", true), "Confete ao zerar um jogo"))}
    </section>
    <section class="panel cfg-sec" id="cfg-privacidade"><h3>${ic("shield")}Privacidade</h3>
      ${caps.pub && !ehConv() ? row("Perfil público", `Qualquer pessoa com o link vê seu perfil, favoritos, tier list e zerados. Lista de desejos e observações nunca aparecem.${p.is_public ? `<br><button class="link" data-act="share-profile">Copiar link do perfil</button>` : ""}`, sw(`data-cfg-pub`, !!p.is_public, "Perfil público")) : ""}
      ${v3 ? row("Receber cutucadas", "Amigos podem te cutucar (no máximo uma vez por minuto).", sw(`data-cfg="allow_poke"`, setting("allow_poke", true), "Receber cutucadas")) +
        row("Receber sugestões de jogos", "", sw(`data-cfg="allow_suggest"`, setting("allow_suggest", true), "Receber sugestões")) +
        row("Avisar quando alguém entrar numa call", "Quando alguém dos seus grupos entra numa call, você recebe um aviso.", sw(`data-cfg="allow_call"`, setting("allow_call", true), "Avisos de call")) +
        row("Avisar quando mencionarem você", "Quando alguém escreve @ e o seu usuário no chat de um grupo.", sw(`data-cfg="allow_mention"`, setting("allow_mention", true), "Avisos de menção")) +
        row("Receber mensagens", "Só amigos podem te mandar mensagem.", sw(`data-cfg="allow_message"`, setting("allow_message", true), "Receber mensagens")) : `<p class="hint">Rode a migracao.sql para ativar mensagens, cutucadas e sugestões.</p>`}
    </section>
    <section class="panel cfg-sec" id="cfg-notificacoes"><h3>${ic("bell")}Notificações</h3>
      ${row("Notificações no celular", pushHint(), pushSupported() || "Notification" in window ? sw(`data-cfg-push`, pushOn(), "Notificações no celular") : `<span class="hint">Este navegador não permite.</span>`, "cfg-push-row")}
      ${row("Vibrar ao ser cutucado", "Só em celulares.", sw(`data-cfg-local="pref-vibrate" data-default="1"`, lsGet("pref-vibrate") !== false, "Vibrar ao ser cutucado"))}
    </section>
    <section class="panel cfg-sec" id="cfg-precos"><h3>${ic("tag")}Preços e lojas</h3>
      ${row("Plataforma principal", "Usada como padrão na busca e na página dos jogos.", `<select data-cfg-select="platform" aria-label="Plataforma principal">${["PC", "PlayStation", "Xbox", "Switch"].map(x => `<option${setting("platform", "PC") === x ? " selected" : ""}>${x}</option>`).join("")}</select>`)}
      ${row("Incluir revendas autorizadas", "Nuuvem, Humble, Fanatical, Green Man Gaming, Gamesplanet e GamersGate. Desligado, só aparecem lojas oficiais (Steam, Epic, GOG, Microsoft, Ubisoft, EA, Battle.net).", sw(`data-cfg="resellers"`, setting("resellers", true), "Incluir revendas autorizadas"))}
      <p class="hint">Valores em dólar são convertidos para reais pela cotação do dia${usdRate ? ` (hoje: US$ 1 = ${money(usdRate, "BRL")})` : ""}. O preço final pode variar com IOF e impostos.</p>
    </section>
    <section class="panel cfg-sec" id="cfg-dados"><h3>${ic("file")}Seus dados</h3>
      ${row("Biblioteca em planilha", "Baixe tudo em CSV (abre no Excel e no Google Planilhas) ou importe jogos de uma planilha.", `<button class="btn ghost sm" data-cfg-act="csv-out">${ic("download")}Exportar</button><button class="btn ghost sm" data-cfg-act="csv-in">${ic("upload")}Importar</button>`)}
      ${row("Lista de desejos em PDF", "Com capas, preços e links para comprar.", `<button class="btn ghost sm" data-cfg-act="pdf">${ic("pdf")}Exportar PDF</button>`)}
      ${row("Espaço das suas publicações", `<span id="cfg-cota">${typeof cfgCota !== "number" ? "Calculando…" : `Você usa <b>${(cfgCota / 1048576).toFixed(1)} MB</b> de 100 MB com fotos, vídeos e áudios do feed e dos stories.`}</span><span class="cfg-cbar"><i style="width:${typeof cfgCota !== "number" ? 0 : Math.min(100, cfgCota / 1048576)}%"></i></span>`, "")}
      ${row("Limpar dados deste aparelho", "Apaga o cache de preços e da cotação. Sua conta não é afetada.", `<button class="btn ghost sm" data-cfg-act="clear">Limpar</button>`)}
    </section>
    <section class="panel cfg-sec" id="cfg-app"><h3>${ic("phone")}App</h3>
      ${row("Instalar o app Jogos Enzola", standaloneNow ? "Você já está usando o app instalado." : "Abre em tela cheia, com ícone na tela inicial do celular ou do computador.", standaloneNow ? `<span class="kchip oficial">Instalado</span>` : `<button class="btn sm" data-act="install">${ic("phone")}Instalar</button>`)}
      ${row("Trailer do Jogos Enzola", "Um vídeo de 40 segundos mostrando tudo o que dá para fazer no site. Bom para mostrar para quem você vai convidar.", `<button class="btn sm" data-trailer>▶ Assistir</button>`)}
      ${row("Tour de boas-vindas", "Os 5 passos rápidos que aparecem para quem acabou de entrar.", `<button class="btn ghost sm" data-tour>🦛 Rever o tour</button>`)}
      ${row("Créditos", "Os sites e serviços que o Jogos Enzola usa para jogos, preços, filmes, esportes, música e mais.", `<button class="btn ghost sm" data-creditos>${ic("file")}Ver créditos</button>`)}
      ${row("Sobre", `Jogos Enzola ${VERSION} · Movimento Enzola.`, `<a class="btn ghost sm" href="https://www.instagram.com/movimento.enzola/" target="_blank" rel="noopener">${ic("insta")}Instagram</a>`)}
    </section>
    </div>
  </div>`;
  for (const [id, v] of keep) if (v && $("#" + id)) $("#" + id).value = v;
  if (act && $("#" + act) && /^pw-/.test(act)) $("#" + act).focus();
}
/* ---------- créditos: serviços e fontes que o site usa (Configurações > App) ---------- */
document.addEventListener("click", e => {
  if (!e.target.closest || !e.target.closest("[data-creditos]")) return;
  modal2(`<h2>Créditos</h2><p class="sub">Serviços e fontes que o site usa.</p><div class="creditos"><ul><li>Jogos: <a href="https://rawg.io" target="_blank" rel="noopener">RAWG</a>, <a href="https://store.steampowered.com" target="_blank" rel="noopener">Steam</a></li><li>Preços e câmbio: <a href="https://www.cheapshark.com" target="_blank" rel="noopener">CheapShark</a>, <a href="https://isthereanydeal.com" target="_blank" rel="noopener">IsThereAnyDeal</a>, <a href="https://frankfurter.dev" target="_blank" rel="noopener">Frankfurter</a></li><li>Filmes e séries: <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB</a></li><li>Esportes: <a href="https://www.football-data.org" target="_blank" rel="noopener">football-data.org</a>, <a href="https://github.com/jolpica/jolpica-f1" target="_blank" rel="noopener">Jolpica F1</a></li><li>League of Legends: <a href="https://developer.riotgames.com/docs/lol" target="_blank" rel="noopener">Riot Data Dragon</a></li><li>Vídeos e música: <a href="https://www.youtube.com" target="_blank" rel="noopener">YouTube</a>, <a href="https://audius.co" target="_blank" rel="noopener">Audius</a>, <a href="https://www.apple.com/itunes/" target="_blank" rel="noopener">Apple iTunes</a></li><li>Pesquisa e notícias: <a href="https://pt.wikipedia.org" target="_blank" rel="noopener">Wikipédia</a>, <a href="https://duckduckgo.com" target="_blank" rel="noopener">DuckDuckGo</a>, <a href="https://www.bing.com" target="_blank" rel="noopener">Bing</a>, <a href="https://news.google.com" target="_blank" rel="noopener">Google Notícias</a></li><li>Imagens e ícones: <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>, <a href="https://pixabay.com" target="_blank" rel="noopener">Pixabay</a>, <a href="https://wsrv.nl" target="_blank" rel="noopener">wsrv.nl</a>, <a href="https://phosphoricons.com" target="_blank" rel="noopener">Phosphor</a>, <a href="https://lucide.dev" target="_blank" rel="noopener">Lucide</a></li><li>Previsão do tempo: <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a></li><li>Inteligência artificial: <a href="https://ai.google.dev" target="_blank" rel="noopener">Google Gemini</a></li><li>Segurança de senhas: <a href="https://haveibeenpwned.com" target="_blank" rel="noopener">Have I Been Pwned</a></li><li>Banco de dados e hospedagem: <a href="https://supabase.com" target="_blank" rel="noopener">Supabase</a>, <a href="https://vercel.com" target="_blank" rel="noopener">Vercel</a>, <a href="https://github.com" target="_blank" rel="noopener">GitHub</a></li></ul><p>Este site usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.</p></div><div class="acts"><button class="btn" data-close2>Fechar</button></div>`);
});
/* ---------- trocar o usuário (uma vez a cada 14 dias; quem confere é o banco: usuario.sql) ---------- */
const US_OK = u => /^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(u) && u.length >= 3 && u.length <= 30, usLe = () => $("#us-novo").value.trim().toLowerCase().replace(/^@/, "");
let usT = 0;
async function usAbre() {
  modal2(`<h2>Trocar usuário</h2><div id="us-c"><p class="muted">Carregando…</p></div>`); const r = await sb.rpc("usuario_info"), c = $("#us-c"); if (!c) return;
  if (r.error) { c.innerHTML = `<p class="sub">${/usuario_info|schema cache|does not exist/i.test(r.error.message || "") ? "A troca de usuário ainda não foi ativada no banco." : "Não consegui verificar agora. Confira a internet e tente de novo."}</p>`; return }
  const px = r.data && r.data.proxima;
  if (px) { c.innerHTML = `<p class="sub">Você já trocou há pouco tempo. Dá para trocar de novo em <b>${new Date(px).toLocaleDateString("pt-BR", { day: "numeric", month: "long" })}, às ${new Date(px).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</b>.</p><div class="acts"><button class="btn" data-close2>Entendi</button></div>`; return }
  c.innerHTML = `<p class="sub">Seu usuário atual é <b>@${esc(uname())}</b>.</p><form class="f" id="us-form" autocomplete="off"><label>Novo usuário<span class="inp">${ic("user")}<input type="text" id="us-novo" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="30" placeholder="novo_usuario"></span></label><div class="avail" id="us-av" role="status" aria-live="polite" hidden></div>
    <p class="hint" style="margin:0">Você passa a entrar no site com o novo usuário e a mesma senha. Depois de trocar, só dá para mudar de novo em 14 dias. Seu ID, amigos, moedas e jogos continuam iguais.</p><div class="auth-msg" id="us-msg" role="alert"></div><div class="acts" style="margin-top:4px"><button type="button" class="btn ghost" data-close2>Cancelar</button><button class="btn" id="us-go" disabled>Trocar usuário</button></div></form>`;
  $("#us-novo").focus({ preventScroll: true });
}
document.addEventListener("input", e => {
  if (e.target.id !== "us-novo") return; clearTimeout(usT); const u = usLe(), av = $("#us-av"), b = $("#us-go"); b.disabled = true; $("#us-msg").textContent = ""; av.hidden = !u; if (!u) return;
  const diz = (k, t) => { av.className = "avail " + k; av.textContent = t };
  if (u === uname()) return diz("bad", "Esse já é o seu usuário."); if (!US_OK(u)) return diz("bad", "Use 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado."); diz("", "Verificando…");
  usT = setTimeout(async () => { const t = await sb.rpc("username_taken", { uname: u }); if (!$("#us-novo") || usLe() !== u) return; if (t.error) { av.hidden = true; b.disabled = false; return } diz(t.data ? "bad" : "ok", t.data ? `@${u} já existe. Escolha outro.` : `@${u} está disponível.`); b.disabled = !!t.data }, 400);
});
document.addEventListener("submit", async e => {
  if (e.target.id !== "us-form") return; e.preventDefault(); const u = usLe(), b = $("#us-go"), m = $("#us-msg"); if (b.disabled || !US_OK(u)) return; b.disabled = true; b.textContent = "Trocando…"; m.textContent = "";
  const r = await sb.rpc("trocar_usuario", { p_novo: u }).then(x => x, () => ({ error: {} }));
  if (r.error) { if ($("#us-go")) { b.disabled = false; b.textContent = "Trocar usuário"; m.textContent = r.error.code === "P0001" ? r.error.message : "Não consegui trocar agora. Confira a internet e tente de novo." } return }
  profile = { ...profile, username: r.data.username }; closeModal2(); render(); toast(`Pronto! Agora você é @${r.data.username}. Use esse usuário para entrar.`); sb.auth.refreshSession().catch(() => { });   // o login guardado neste aparelho passa a ter o nome novo
});
function pwScore(s) { let n = 0; if (s.length >= 8) n++; if (s.length >= 12) n++; if (/[a-z]/.test(s) && /[A-Z]/.test(s)) n++; if (/\d/.test(s)) n++; if (/[^A-Za-z0-9]/.test(s)) n++; return Math.min(4, n) }
async function changePassword() {
  const cur = $("#pw-cur").value, n1 = $("#pw-new").value, n2 = $("#pw-new2").value;
  if (!cur) return toast("Digite sua senha atual.");
  if (n1.length < 6) return toast("A nova senha precisa ter pelo menos 6 caracteres.");
  if (n1 !== n2) return toast("As duas senhas novas não são iguais.");
  if (n1 === cur) return toast("A nova senha precisa ser diferente da atual.");
  const b = $("#pw-save"); b.disabled = true; b.textContent = "Salvando…";
  try {
    const chk = await signInUser(uname(), cur);
    if (chk.error) return toast("Senha atual incorreta.");
    if (await pwLeaked(n1)) return toast(PW_LEAK_MSG);
    const r = await sb.auth.updateUser({ password: n1 });
    if (r.error) return toast("Não foi possível trocar a senha: " + r.error.message);
    $("#pw-form").reset(); $("#pw-meter").className = "pwmeter"; toast("Senha alterada.");
  } finally { b.disabled = false; b.textContent = "Salvar nova senha" }
}

/* ---------- código de recuperação ---------- */
const RC_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function genCode(n = 8) { const a = new Uint32Array(n); crypto.getRandomValues(a); return [...a].map(x => RC_ALPHA[x % 32]).join("") }
const fmtCode = c => c.match(/.{4}/g).join("-");
async function sha256hex(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("") }
/* o código curto (8) só é gerado se a função "enzola" publicada já souber ler; senão, continua o de 16 */
let rcN = 0;
async function rcTam() { if (!rcN) try { const r = await api("ping"); rcN = r && r.rec === 8 ? 8 : 16 } catch (e) { return 16 } return rcN }
/* campo de senha com o botão de mostrar */
const senhaCampo = (id, ph = "") => `<span class="inp">${ic("lock")}<input type="password" id="${id}" autocomplete="new-password" maxlength="72" placeholder="${ph}"><button type="button" class="link pw-ver" data-ver="${id}" aria-pressed="false">Mostrar</button></span>`;
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ver]"); if (!b) return; const i = $("#" + b.dataset.ver), v = i.type === "password"; i.type = v ? "text" : "password"; b.textContent = v ? "Ocultar" : "Mostrar"; b.setAttribute("aria-pressed", v); i.focus() });
/* modo: true = conta nova, "troca" = acabou de usar o código, false = pediu em Configurações */
async function offerRecoveryCode(modo) {
  if (ehConv()) return;
  if (!caps.v3) { if (!modo) toast("Rode a migracao.sql para usar o código de recuperação."); return }
  if (!(window.crypto && crypto.subtle)) { toast("Abra o site com https para gerar o código."); return }
  const code = genCode(await rcTam());
  const { error } = await sb.rpc("set_recovery_hash", { h: await sha256hex(`${user.id}:${code}`) });
  if (error) { if (modo !== true) toast("Não foi possível gerar o código agora."); return }
  cfgRecovery = true; document.querySelectorAll(".rc-lembra").forEach(x => x.remove());
  modal2(`<h2>${modo === true ? "Conta criada! Guarde seu código" : modo ? "Senha trocada! Guarde o novo código" : "Seu novo código de recuperação"}</h2>
    <p class="sub">Se esquecer a senha, é com ele que você entra de novo. Ele aparece só agora.${modo === true ? "" : " O anterior não vale mais."}</p>
    <div class="rcode" aria-label="Código de recuperação">${fmtCode(code)}</div>
    <div class="rc-acts"><button class="btn sm" data-rc="img">${ic("download")}Salvar imagem</button><button class="btn ghost sm" data-rc="copy">${ic("file")}Copiar</button></div>
    <label class="tg" style="margin-top:16px"><input type="checkbox" id="rc-ok">Guardei meu código</label>
    <div class="acts"><button class="btn" id="rc-done" disabled>Concluir</button></div>`);
  modal2.code = fmtCode(code);
  if (tab === "config") renderConfig();
}
async function rcImagem() {
  const c = document.createElement("canvas"), x = c.getContext("2d"), f = getComputedStyle(document.body).fontFamily; c.width = 1080; c.height = 720;
  x.fillStyle = "#15101f"; x.fillRect(0, 0, 1080, 720); x.strokeStyle = "#8b5cf6"; x.lineWidth = 4; x.setLineDash([18, 12]); x.strokeRect(90, 270, 900, 190);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = `700 52px ${f}`; x.fillText("Jogos Enzola", 540, 120); x.fillStyle = "#c9c2d9"; x.font = `500 34px ${f}`; x.fillText("Código de recuperação de @" + uname(), 540, 190, 960);
  x.fillStyle = "#fff"; x.font = `700 ${modal2.code.length > 10 ? 72 : 104}px ${f}`; x.fillText(modal2.code, 540, modal2.code.length > 10 ? 390 : 402, 860);
  x.fillStyle = "#c9c2d9"; x.font = `500 30px ${f}`; x.fillText("Use em “Esqueci minha senha”. Vale uma vez.", 540, 550); x.fillText("Não mostre para ninguém.", 540, 600);
  const b = await new Promise(r => c.toBlob(r, "image/png")); shareOrDownload(b, "codigo-jogos-enzola.png", "Código de recuperação");
}
/* lembrete no Início para quem ainda não tem código; "Agora não" some por 14 dias */
async function rcConfere() {
  if (!user || ehConv() || !caps.v3 || cfgRecovery !== null || !FN()) return; const id = user.id; cfgRecovery = "…";
  const r = await sb.rpc("has_recovery"); if (!user || user.id !== id) return; cfgRecovery = r.error ? "?" : !!r.data; if (cfgRecovery === false && tab === "inicio") renderHome(); if (tab === "config") renderConfig();
}
function rcLembra() {
  if (cfgRecovery !== false || ehConv() || Date.now() - (lsGet("rc-depois:" + user.id) || 0) < 14 * 864e5) return "";
  return `<div class="np-push rc-lembra">${ic("key")}<span><b>Guarde um código para não perder a conta</b>Sem ele, se esquecer a senha, só o administrador consegue ajudar.</span><div class="np-push-a"><button class="btn sm" data-rc="gera">Gerar código</button><button class="link" data-rc="depois">Agora não</button></div></div>`;
}

/* ---------- esqueci minha senha: usuário → código → nova senha ---------- */
const fg = { p: 1, u: "", c: "", busy: false };
function openForgot() { fg.p = 1; fg.u = $("#a-email").value.trim().toLowerCase().replace(/^@/, ""); fg.c = ""; fgTela() }
function fgTela() {
  if (!FN()) { modalShell(`<h2>Recuperar acesso</h2><p class="sub">A recuperação automática ainda não foi ativada neste site.</p>`); return }
  const P = [null,
    ["Qual é o seu usuário?", `<label>Usuário<span class="inp">${ic("user")}<input type="text" id="fg-user" value="${esc(fg.u)}" autocomplete="username" autocapitalize="none" spellcheck="false"></span></label>`, "Continuar"],
    ["Digite o seu código", `<label>Código de recuperação<span class="inp">${ic("key")}<input type="text" id="fg-code" value="${esc(fg.c)}" placeholder="XXXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="19"></span></label>`, "Continuar"],
    ["Crie uma nova senha", `<input type="text" autocomplete="username" value="${esc(fg.u)}" hidden><label>Nova senha${senhaCampo("fg-pass", "mínimo de 6 caracteres")}</label>`, "Trocar senha e entrar"]][fg.p];
  modalShell(`<p class="muted fg-n">Recuperar senha, passo ${fg.p} de 3</p><h2>${P[0]}</h2><form class="f" id="fg-form">${P[1]}<div class="auth-msg" id="fg-msg" role="status" aria-live="polite"></div>
    <div class="acts" style="margin-top:4px">${fg.p > 1 ? `<button type="button" class="btn ghost" data-fg="volta">Voltar</button>` : `<button type="button" class="btn ghost" data-close>Cancelar</button>`}<button class="btn" id="fg-go">${P[2]}</button></div></form>
    ${fg.p === 2 ? `<div class="fg-help">${ic("message")}<p><b>Não tem o código?</b> Peça ao administrador um código temporário, que vale 30 minutos: <a href="https://www.instagram.com/movimento.enzola/" target="_blank" rel="noopener">@movimento.enzola</a> no Instagram.</p></div>` : ""}`);
  setTimeout(() => { const i = $("#fg-user,#fg-code,#fg-pass"); if (i) i.focus() }, 50);
}
async function doForgot() {
  const m = $("#fg-msg"), b = $("#fg-go"); if (fg.busy || !m) return; const diz = t => { if (m.isConnected) { m.className = "auth-msg"; m.textContent = t } };
  if (fg.p === 1) { fg.u = $("#fg-user").value.trim().toLowerCase().replace(/^@/, ""); if (!/^[a-z0-9._-]{3,30}$/.test(fg.u)) return diz("Confira o usuário.") }
  if (fg.p === 2) { fg.c = $("#fg-code").value; if (![8, 16].includes(fg.c.replace(/[^A-Za-z0-9]/g, "").length)) return diz("Confira o código: são 8 letras e números (os antigos têm 16).") }
  const p = fg.p === 3 ? $("#fg-pass").value : ""; if (fg.p === 3 && p.length < 6) return diz("A senha precisa ter pelo menos 6 caracteres.");
  fg.busy = true; b.disabled = true; diz("Verificando…");
  try {
    if (fg.p === 1) { const t = await sb.rpc("username_taken", { uname: fg.u }); if (!t.error && t.data === false) return diz("Não encontramos esse usuário."); fg.p = 2; if (m.isConnected) fgTela(); return }
    if (fg.p === 2) {
      try { await api("recuperar", { username: fg.u, code: fg.c, conferir: true }) } catch (e) { if (!/senha precisa/i.test(e.message)) throw e }   // função antiga não confere antes: segue e confere no fim
      fg.p = 3; if (m.isConnected) fgTela(); return;
    }
    if (await pwLeaked(p)) return diz(PW_LEAK_MSG);
    const r = await api("recuperar", { username: fg.u, code: fg.c, password: p });
    if (!r || !r.ok) throw new Error("Usuário ou código inválido.");
    m.className = "auth-msg ok"; m.textContent = "Senha trocada! Entrando…"; afterRecovery = true;
    const s = await sb.auth.signInWithPassword({ email: r.email, password: p });
    if (s.error) { afterRecovery = false; return diz("Senha trocada. Entre com a nova senha.") }
    closeModal();
  } catch (e) { diz(/tentativas/.test(e.message) ? e.message : /inválid/.test(e.message) ? "Código inválido ou vencido. Confira e tente de novo." : "Não foi possível continuar agora. Tente de novo.") }
  finally { fg.busy = false; if (b.isConnected) b.disabled = false }
}
let afterRecovery = false;
document.addEventListener("submit", e => { if (e.target.id === "fg-form") { e.preventDefault(); doForgot() } if (e.target.id === "pw-form") { e.preventDefault(); changePassword() } });

/* ---------- instalar o app ---------- */
let deferredPrompt = null;
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isAndroid = () => /android/i.test(navigator.userAgent);
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; updateInstallUI() });
window.addEventListener("appinstalled", () => { deferredPrompt = null; $("#install-bar").hidden = true; updateInstallUI(); toast("App instalado! Procure o ícone Jogos Enzola.") });
function updateInstallUI() { const show = !standalone(); $$('[data-act="install"]').forEach(b => b.hidden = !show) }
async function installApp() {
  $("#install-bar").hidden = true;
  if (standalone()) return toast("Você já está usando o app.");
  if (deferredPrompt) { deferredPrompt.prompt(); const { outcome } = await deferredPrompt.userChoice; deferredPrompt = null; if (outcome === "accepted") toast("Instalando o Jogos Enzola…"); return }
  showInstallHelp();
}
function showInstallHelp() {
  const dev = isIOS() ? "ios" : isAndroid() ? "android" : "pc";
  const shareIc = `<svg class="ic" viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 11v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9"/></svg>`;
  const steps = {
    ios: [`Abra este site no <b>Safari</b> (no iPhone, só o Safari instala apps).`, `Toque em <b>Compartilhar</b> ${shareIc} na barra de baixo.`, `Role e toque em <b>Adicionar à Tela de Início</b>.`, `Confirme em <b>Adicionar</b>. O ícone Jogos Enzola aparece na tela inicial.`],
    android: [`Abra este site no <b>Chrome</b>.`, `Toque no menu <b>⋮</b> no canto de cima.`, `Toque em <b>Instalar app</b> (ou <b>Adicionar à tela inicial</b>).`, `Confirme. O ícone Jogos Enzola aparece com seus apps.`],
    pc: [`Use o <b>Chrome</b> ou o <b>Edge</b>.`, `Clique no ícone de instalar ${ic("download")} no fim da barra de endereço, ou abra o menu do navegador.`, `Escolha <b>Instalar Jogos Enzola</b>.`, `O app abre em uma janela própria e fica no menu Iniciar ou no Dock.`],
  };
  modal2(`<div class="inst-head"><img src="icons/icon-192.png" alt="" width="64" height="64"><div><h2>Instalar o Jogos Enzola</h2><p class="sub" style="margin:0">Ícone na tela inicial, tela cheia e abertura rápida.</p></div></div>
    <div class="seg sm inst-tabs" role="tablist">${[["ios", "iPhone e iPad"], ["android", "Android"], ["pc", "Computador"]].map(([k, l]) => `<button role="tab" aria-checked="${k === dev}" data-inst="${k}">${l}</button>`).join("")}</div>
    ${Object.entries(steps).map(([k, s]) => `<ol class="inst-steps" data-inst-panel="${k}"${k === dev ? "" : " hidden"}>${s.map(x => `<li>${x}</li>`).join("")}</ol>`).join("")}
    <div class="acts"><button class="btn" data-close2>Entendi</button></div>`);
}
function maybeShowInstallBar() {
  if (standalone() || lsGet("install-dismissed") || !matchMedia("(max-width: 860px)").matches) return;
  setTimeout(() => {
    if (standalone() || !user) return;
    if (tab !== "inicio" || document.body.classList.contains("noscroll") || document.body.dataset.arGame || $("#modal .ovl,#tm-ov,#sh-ovl,#welcome,#tour-ovl")) { maybeShowInstallBar(); return }   // espera a pessoa estar no Início, sem nada por cima
    const b = $("#install-bar");
    b.innerHTML = `<img src="icons/icon-192.png" alt="" width="40" height="40"><div><b>Instale o app Jogos Enzola</b><span>Abre em tela cheia, direto da tela inicial.</span></div><button class="btn sm" data-act="install">Instalar</button><button class="iconbtn" data-ib="close" aria-label="Agora não">${ic("x")}</button>`;
    b.hidden = false; const off = () => { if (location.hash.slice(1).split("/")[0] !== "inicio" && location.hash.length > 1) { b.hidden = true; removeEventListener("hashchange", off) } }; addEventListener("hashchange", off);   // saiu do Início: some até a próxima visita
  }, 4000);
}

/* ---------- escolher imagem da galeria e recortar ---------- */
function pickImage() {
  return new Promise(res => {
    const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.hidden = true; i.id = "pick-image";
    i.addEventListener("change", () => { res(i.files[0] || null); i.remove() });
    i.addEventListener("cancel", () => { res(null); i.remove() });
    document.body.append(i); i.click();
  });
}
async function loadFileImage(file) {
  if (window.createImageBitmap) { try { return await createImageBitmap(file, { imageOrientation: "from-image" }) } catch (e) { } }
  return new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u });
}
const CROP = { avatar: [320, 320, "Ajustar foto", true], group: [320, 320, "Foto do grupo", false], banner: [1400, 460, "Ajustar banner", false], cover: [480, 720, "Ajustar capa", false] };
function openCropper(file, kind) {
  return new Promise(async res => {
    if (file.size > 25 * 1024 * 1024) { toast("Imagem muito grande. Escolha uma de até 25 MB."); return res(null) }
    let img; try { img = await loadFileImage(file) } catch (e) { toast("Não consegui abrir essa imagem. Use JPG, PNG, WebP ou HEIC."); return res(null) }
    const [W, H, title, round] = CROP[kind], iw = img.width, ih = img.height;
    const maxW = Math.min(kind === "banner" ? 600 : kind === "cover" ? 260 : 300, innerWidth - 72);
    const fw = Math.round(maxW), fh = Math.round(fw * H / W), dpr = Math.min(2, devicePixelRatio || 1);
    modal2(`<h2>${title}</h2><p class="sub">Arraste para posicionar. Use o controle ou a roda do mouse para aproximar.</p>
      <div class="crop${round ? " round" : ""}" style="width:${fw}px;height:${fh}px"><canvas id="cr-c" width="${fw * dpr}" height="${fh * dpr}" style="width:${fw}px;height:${fh}px"></canvas></div>
      <label class="zoom">${ic("image")}<input type="range" id="cr-z" min="1" max="4" step="0.01" value="1" aria-label="Aproximar"></label>
      <div class="acts"><button class="btn ghost" data-cr="cancel">Cancelar</button><button class="btn" data-cr="ok">${ic("check")}Usar imagem</button></div>`, "crop-modal");
    const cv = $("#cr-c"), x = cv.getContext("2d"), base = Math.max(fw / iw, fh / ih);
    let z = 1, ox = 0, oy = 0, drag = null, done = false;
    const clamp = () => { const s = base * z, mx = Math.max(0, (iw * s - fw) / 2), my = Math.max(0, (ih * s - fh) / 2); ox = Math.max(-mx, Math.min(mx, ox)); oy = Math.max(-my, Math.min(my, oy)) };
    const geo = (k = 1) => { const s = base * z; return [((fw - iw * s) / 2 + ox) * k, ((fh - ih * s) / 2 + oy) * k, iw * s * k, ih * s * k] };
    const draw = () => { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, fw, fh); x.imageSmoothingQuality = "high"; x.drawImage(img, ...geo()) };
    draw();
    cv.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY, ox, oy]; cv.setPointerCapture(e.pointerId) });
    cv.addEventListener("pointermove", e => { if (!drag) return; ox = drag[2] + e.clientX - drag[0]; oy = drag[3] + e.clientY - drag[1]; clamp(); draw() });
    cv.addEventListener("pointerup", () => drag = null); cv.addEventListener("pointercancel", () => drag = null);
    cv.addEventListener("wheel", e => { e.preventDefault(); z = Math.max(1, Math.min(4, z * (e.deltaY < 0 ? 1.08 : 0.93))); $("#cr-z").value = z; clamp(); draw() }, { passive: false });
    $("#cr-z").addEventListener("input", e => { z = +e.target.value; clamp(); draw() });
    const finish = v => { if (done) return; done = true; closeModal2(); res(v) };
    $("#modal2").addEventListener("click", function h(e) {
      const b = e.target.closest("[data-cr]"); const out = e.target.hasAttribute && e.target.hasAttribute("data-ovl2");
      if (!b && !out) return;
      $("#modal2").removeEventListener("click", h, true);
      if (out || b.dataset.cr === "cancel") return finish(null);
      const oc = document.createElement("canvas"); oc.width = W; oc.height = H;
      const o = oc.getContext("2d"); o.fillStyle = "#0B1129"; o.fillRect(0, 0, W, H); o.imageSmoothingQuality = "high"; o.drawImage(img, ...geo(W / fw));
      oc.toBlob(bl => finish(bl), "image/jpeg", 0.88);
    }, true);
    new MutationObserver((_, ob) => { if (!$("#cr-c")) { ob.disconnect(); if (!done) { done = true; res(null) } } }).observe($("#modal2"), { childList: true });
  });
}

/* ---------- PDF da lista de desejos (gerador próprio, sem bibliotecas) ---------- */
const WIN = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "™": 153 };
function pdfStr(s) {
  let o = "";
  for (const ch of String(s)) {
    let c = ch.charCodeAt(0);
    if (WIN[ch]) c = WIN[ch]; else if (c > 255 || (c >= 128 && c < 160)) c = 63;
    const k = String.fromCharCode(c);
    o += k === "(" || k === ")" || k === "\\" ? "\\" + k : k;
  }
  return "(" + o + ")";
}
const bin = s => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a };
const hex2rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
async function jpegOf(draw, w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); await draw(x);
  const b = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85)); return { w, h, bytes: new Uint8Array(await b.arrayBuffer()) };
}
function makePDF(pages, images) {
  // pages: [{ops:string, links:[{x,y,w,h,url}]}]  images: [{w,h,bytes}]
  const objs = []; const add = o => (objs.push(o), objs.length);
  const catalog = add(null), pagesId = add(null);
  const f1 = add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`);
  const f2 = add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`);
  const imIds = images.map(im => add({ head: `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>`, data: im.bytes }));
  const xo = imIds.map((id, i) => `/Im${i} ${id} 0 R`).join(" ");
  const pageIds = pages.map(pg => {
    const content = add({ head: `<< /Length ${pg.ops.length} >>`, data: bin(pg.ops) });
    const annots = pg.links.map(l => add(`<< /Type /Annot /Subtype /Link /Rect [${l.x.toFixed(1)} ${(842 - l.y - l.h).toFixed(1)} ${(l.x + l.w).toFixed(1)} ${(842 - l.y).toFixed(1)}] /Border [0 0 0] /A << /S /URI /URI ${pdfStr(l.url)} >> >>`));
    return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> /XObject << ${xo} >> >> /Contents ${content} 0 R${annots.length ? ` /Annots [${annots.map(a => a + " 0 R").join(" ")}]` : ""} >>`);
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R /Lang (pt-BR) >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(i => i + " 0 R").join(" ")}] /Count ${pageIds.length} >>`;
  const info = add(`<< /Title ${pdfStr("Lista de desejos - Jogos Enzola")} /Producer (Jogos Enzola) /CreationDate (D:${new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)}) >>`);
  const parts = [bin("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")]; let off = parts[0].length; const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(off);
    const chunk = typeof o === "string" ? [bin(`${i + 1} 0 obj\n${o}\nendobj\n`)] : [bin(`${i + 1} 0 obj\n${o.head}\nstream\n`), o.data, bin(`\nendstream\nendobj\n`)];
    for (const c of chunk) { parts.push(c); off += c.length }
  });
  const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${off}\n%%EOF`;
  parts.push(bin(xref));
  return new Blob(parts, { type: "application/pdf" });
}
async function exportWishlistPDF() {
  const list = sorted(wishlist(), wlSort === "n" ? "price" : wlSort);
  if (!list.length) return toast("Sua lista de desejos está vazia.");
  const btn = $("#wl-pdf"), old = btn && btn.innerHTML; if (btn) { btn.disabled = true; btn.innerHTML = `${ic("pdf")}Gerando…` }
  try {
    await getRate();
    const mc = document.createElement("canvas").getContext("2d");
    const tw = (t, size, bold) => { mc.font = `${bold ? "bold " : ""}${size}px Helvetica, Arial, sans-serif`; return mc.measureText(t).width };
    const fit = (t, size, bold, w) => { t = String(t); if (tw(t, size, bold) <= w) return t; while (t.length > 1 && tw(t + "...", size, bold) > w) t = t.slice(0, -1); return t.trimEnd() + "..." };
    const logo = await loadImg("logo.png");
    const images = [await jpegOf(x => { x.fillStyle = "#0B1129"; x.fillRect(0, 0, 297, 388); if (logo) x.drawImage(logo, 0, 0, 297, 388) }, 297, 388)];
    const covIdx = [];
    for (const g of list) {
      const im = await loadImg(g.cover_url, true);
      images.push(await jpegOf(x => drawCover(x, im, g, 0, 0, 160, 240, 22), 160, 240)); covIdx.push(images.length - 1);
    }
    const C = { navy: "#0B1129", ink: "#121A33", muted: "#5D6889", card: "#F3F5FB", line: "#DDE3F0", accent: "#3A63E0", green: "#13895D", greenbg: "#DDF4EA", white: "#FFFFFF", soft: "#C3CFEE" };
    const priced = list.filter(bestOf), total = priced.reduce((a, g) => a + (brl(bestOf(g)) || 0), 0);
    const pages = []; let ops = "", links = [], y = 0;
    const rect = (x0, y0, w, h, col) => ops += `${hex2rgb(col)} rg ${x0} ${842 - y0 - h} ${w} ${h} re f\n`;
    const rrect = (x0, y0, w, h, r, col) => { const Y = 842 - y0 - h, k = r * 0.5523; ops += `${hex2rgb(col)} rg ${x0 + r} ${Y} m ${x0 + w - r} ${Y} l ${x0 + w - r + k} ${Y} ${x0 + w} ${Y + r - k} ${x0 + w} ${Y + r} c ${x0 + w} ${Y + h - r} l ${x0 + w} ${Y + h - r + k} ${x0 + w - r + k} ${Y + h} ${x0 + w - r} ${Y + h} c ${x0 + r} ${Y + h} l ${x0 + r - k} ${Y + h} ${x0} ${Y + h - r + k} ${x0} ${Y + h - r} c ${x0} ${Y + r} l ${x0} ${Y + r - k} ${x0 + r - k} ${Y} ${x0 + r} ${Y} c f\n` };
    const text = (t, x0, y0, size, col, bold, align) => { const w = tw(t, size, bold); const X = align === "r" ? x0 - w : x0; ops += `BT /${bold ? "F2" : "F1"} ${size} Tf ${hex2rgb(col)} rg ${X.toFixed(1)} ${(842 - y0).toFixed(1)} Td ${pdfStr(t)} Tj ET\n`; return w };
    const image = (i, x0, y0, w, h) => ops += `q ${w} 0 0 ${h} ${x0} ${842 - y0 - h} cm /Im${i} Do Q\n`;
    const newPage = first => {
      if (ops) pages.push({ ops, links });
      ops = ""; links = [];
      if (first) {
        rect(0, 0, 595, 132, C.navy);
        image(0, 40, 24, 64, 84);
        text("Lista de desejos", 120, 62, 24, C.white, true);
        text(`${nick()} · @${uname()}${myTag() ? " " + myTag() : ""}`, 120, 84, 11, C.soft);
        text(`Gerada em ${new Date().toLocaleDateString("pt-BR")} no Jogos Enzola`, 120, 100, 9, C.soft);
        text(priced.length ? money(total, "BRL") : "-", 555, 64, 20, C.white, true, "r");
        text("total no menor preço", 555, 80, 9, C.soft, false, "r");
        const sum = `${list.length} ${list.length === 1 ? "jogo" : "jogos"} · ${priced.length} com preço · ${priced.filter(g => bestOf(g).cut > 0).length} em promoção${usdRate ? ` · cotação US$ 1 = ${money(usdRate, "BRL")} (${new Date().toLocaleDateString("pt-BR")})` : ""}`;
        text(sum, 40, 156, 9.5, C.muted);
        y = 172;
      } else {
        image(0, 40, 26, 22, 29); text("Lista de desejos", 70, 40, 13, C.ink, true); text(`${nick()} · continuação`, 70, 54, 9, C.muted);
        rect(40, 66, 515, 0.8, C.line); y = 80;
      }
    };
    newPage(true);
    list.forEach((g, i) => {
      const H = 92; if (y + H > 800) newPage(false);
      rrect(40, y, 515, H - 8, 10, C.card);
      image(covIdx[i], 52, y + 8, 46, 69);
      text(fit(g.name, 13, true, 290), 112, y + 26, 13, C.ink, true);
      const b = bestOf(g);
      text([g.platform || "Plataforma não informada", b ? `${b.shop} (${b.kind === "oficial" ? "loja oficial" : "revenda autorizada"})` : ""].filter(Boolean).join(" · "), 112, y + 42, 9.5, C.muted);
      if (g.target_price != null) { const hit = b && brl(b) != null && brl(b) <= g.target_price; text(`Preço-alvo: ${money(g.target_price, "BRL")}${hit ? "  ·  abaixo do alvo!" : ""}`, 112, y + 57, 9, hit ? C.green : C.muted, hit) }
      let url = null, label = "";
      if (isConsole(g.platform)) {
        const [store, u] = g.price && g.price.url ? [g.price.store, g.price.url] : storeSearch(g.name, g.platform);
        text("Preço na loja oficial", 543, y + 30, 11, C.ink, true, "r"); url = u; label = `Abrir ${store}`;
      } else if (b) {
        const v = brl(b);
        text(v != null ? money(v, "BRL") : money(b.amount, b.currency), 543, y + 30, 16, C.ink, true, "r");
        if (b.currency === "USD") text(`(${money(b.amount, "USD")})`, 543, y + 44, 9, C.muted, false, "r");
        if (b.cut > 0) { const t = `-${b.cut}%`, w = tw(t, 9, true) + 10; rrect(543 - w - (b.currency === "USD" ? tw(`(${money(b.amount, "USD")})`, 9) + 8 : 0), y + 35, w, 13, 4, C.greenbg); text(t, 543 - 5 - (b.currency === "USD" ? tw(`(${money(b.amount, "USD")})`, 9) + 8 : 0), y + 45, 9, C.green, true, "r") }
        url = b.url; label = "Comprar";
      } else text("Sem oferta no momento", 543, y + 30, 10, C.muted, false, "r");
      if (url) { const w = text(label, 543, y + 70, 10, C.accent, true, "r"); links.push({ x: 543 - w - 4, y: y + 58, w: w + 8, h: 16, url }); ops += `${hex2rgb(C.accent)} RG 0.6 w ${543 - w} ${842 - y - 72} m 543 ${842 - y - 72} l S\n` }
      if (gameHref(g)) links.push({ x: 112, y: y + 12, w: Math.min(290, tw(g.name, 13, true)), h: 18, url: location.origin + location.pathname + "#" + gameHref(g) });
      y += H;
    });
    pages.push({ ops, links });
    pages.forEach((pg, i) => { const t = `Página ${i + 1} de ${pages.length}`; pg.ops += `BT /F1 8.5 Tf ${hex2rgb(C.muted)} rg 40 22 Td ${pdfStr("Jogos Enzola · Movimento Enzola · Preços de lojas oficiais e revendas autorizadas, sujeitos a mudança.")} Tj ET\nBT /F1 8.5 Tf ${hex2rgb(C.muted)} rg ${(555 - tw(t, 8.5)).toFixed(1)} 22 Td ${pdfStr(t)} Tj ET\n` });
    const blob = makePDF(pages, images);
    if (!(await shareOrDownload(blob, `lista-de-desejos-${uname()}.pdf`, "Minha lista de desejos"))) toast("PDF da lista de desejos salvo.");
  } catch (e) { console.warn(e); toast("Não foi possível gerar o PDF.") }
  finally { if (btn) { btn.disabled = false; btn.innerHTML = old } }
}

/* ---------- eventos ---------- */
document.addEventListener("click", async e => {
  const c = s => e.target.closest(s); let b;
  if (c("#a-forgot")) { openForgot(); return }
  if (c("[data-close2]")) { closeModal2(); return }
  if (b = c("[data-inst]")) { $$("[data-inst]").forEach(x => x.setAttribute("aria-checked", x === b)); $$("[data-inst-panel]").forEach(p => p.hidden = p.dataset.instPanel !== b.dataset.inst); return }
  if (c("[data-ib='close']")) { $("#install-bar").hidden = true; lsSet("install-dismissed", true); return }
  if (b = c("[data-fg=volta]")) { if (!fg.busy) { fg.p--; fgTela() } return }
  if (b = c("[data-rc]")) { const a = b.dataset.rc; if (a === "copy") copyText(modal2.code, "Código copiado."); else if (a === "img") rcImagem(); else if (a === "gera") offerRecoveryCode(false); else if (a === "depois") { lsSet("rc-depois:" + user.id, Date.now()); document.querySelectorAll(".rc-lembra").forEach(x => x.remove()) } return }
  if (c("#rc-done")) { closeModal2(); return }
  if (c("[data-cfg-act=usuario]")) { usAbre(); return }
  if (b = c("[data-cfg-act=inv-copy]")) { copyText(inviteUrl(uname()), "Link de convite copiado."); return }
  if (b = c("[data-cfg-act=inv-share]")) { const url = inviteUrl(uname()), text = "🦛🎮 Bora jogar comigo no Jogos Enzola! Tem minigames, palpites de futebol e F1, filmes e séries, grupos com a galera e um monte de ferramentas. Entra pelo meu convite que a gente já vira amigo:";
    if (navigator.share) { try { await navigator.share({ title: "Jogos Enzola", text, url }) } catch (er) { if (er.name !== "AbortError") copyText(url, "Link de convite copiado.") } } else copyText(url, "Link de convite copiado."); return }
  if (b = c("[data-cfg-jump]")) { e.preventDefault(); const s = $("#cfg-" + b.dataset.cfgJump); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); return }
  if (b = c("[data-cfg-theme]")) { setTheme(b.dataset.cfgTheme); return }
  if (b = c("[data-cfg-act]")) {
    const a = b.dataset.cfgAct;
    if (a === "recovery") offerRecoveryCode(false);
    else if (a === "logout-all") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmar"; return } await sb.auth.signOut({ scope: "global" }); location.hash = "" }
    else if (a === "csv-out") exportCSV();
    else if (a === "csv-in") $("#csv-file").click();
    else if (a === "pdf") exportWishlistPDF();
    else if (a === "clear") { for (const k of ["cs-stores", "usdbrl"]) try { localStorage.removeItem(k) } catch (er) { } try { Object.keys(localStorage).filter(k => k.startsWith("yt-")).forEach(k => localStorage.removeItem(k)) } catch (er) { } toast("Cache deste aparelho limpo.") }
    else if (a === "delete") openDeleteAccount();
    return;
  }
  if (c("#pw-save")) { e.preventDefault(); changePassword(); return }
  if (c("#del-go")) { doDeleteAccount(); return }
});
document.addEventListener("change", async e => {
  const t = e.target;
  if (t.id === "rc-ok") { $("#rc-done").disabled = !t.checked; return }
  if (t.dataset.cfg) return saveSettings({ [t.dataset.cfg]: t.checked });
  if (t.dataset.cfgSelect) return saveSettings({ [t.dataset.cfgSelect]: t.value });
  if (t.matches("select[data-mpl]")) { musicSetList(t.value); return }
  if (t.dataset.cfgLocal === "pref-music") { musicToggle(t.checked); const v = $("#music-vol"); if (v) v.disabled = !t.checked; return }
  if (t.dataset.cfgLocal) { lsSet(t.dataset.cfgLocal, t.checked); applyLocalPrefs(); toast("Configuração salva neste aparelho."); return }
  if (t.hasAttribute("data-cfg-pub")) { if (await saveProfile({ is_public: t.checked })) toast(t.checked ? "Seu perfil agora é público." : "Seu perfil agora é privado."); return }
  if (t.hasAttribute("data-cfg-push")) {
    t.disabled = true;
    const ok = t.checked ? await enablePush() : (await disablePush(), false);
    t.disabled = false; t.checked = ok;
  }
});
document.addEventListener("input", e => {
  if (e.target.id === "pw-new") { const s = pwScore(e.target.value); $("#pw-meter").className = "pwmeter s" + s; $("#pw-hint").textContent = ["Muito fraca", "Fraca", "Razoável", "Boa", "Forte"][s] + (s < 3 ? ". Use 8 ou mais caracteres, misturando letras e números." : ".") }
  if (e.target.id === "fg-code") { const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16); e.target.value = v.match(/.{1,4}/g)?.join("-") || "" }
});
function openDeleteAccount() {
  modalShell(`<h2>Excluir conta</h2><p class="sub">Isso apaga para sempre sua biblioteca, tier list, lista de desejos, amigos, grupos e mensagens. Não dá para desfazer.</p>
    <div class="f"><label>Para confirmar, digite seu usuário (${esc(uname())})<input type="text" id="del-user" autocomplete="off" autocapitalize="none"></label></div>
    <div class="acts"><button class="btn ghost" data-close>Cancelar</button><button class="btn danger" id="del-go">${ic("trash")}Excluir para sempre</button></div>`);
}
async function doDeleteAccount() {
  if ($("#del-user").value.trim().toLowerCase() !== uname()) return toast("O usuário digitado não confere.");
  const b = $("#del-go"); b.disabled = true; b.textContent = "Excluindo…";
  try { if (typeof pkDriveWipe === "function") await pkDriveWipe().catch(() => { }); await api("excluir_conta"); closeModal(); await sb.auth.signOut(); location.hash = ""; toast("Sua conta foi excluída.") }
  catch (e) { toast("Não foi possível excluir agora. Tente de novo."); b.disabled = false; b.textContent = "Excluir para sempre" }
}


/* ---------- convite por link (?convite=usuario) ---------- */
const inviteUrl = u => location.origin + location.pathname + "?convite=" + encodeURIComponent(u);
(function captureInvite() {
  try {
    const q = new URLSearchParams(location.search), u = (q.get("convite") || "").trim().toLowerCase().replace(/^@/, "");
    if (!/^[a-z0-9._-]{3,30}$/.test(u)) return;
    lsSet("invite", u);
    if (typeof setAuthMode === "function") setAuthMode("signup");
    q.delete("convite"); const rest = q.toString();
    history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
    const msg = document.getElementById("auth-msg");
    if (msg && !document.getElementById("invite-note")) {
      const n = document.createElement("div"); n.id = "invite-note"; n.className = "invite-note";
      n.innerHTML = `<img src="ia-enzola.webp" alt="" width="64" height="64"><div><small>CONVITE ESPECIAL 🎉</small><b>@${esc(u)} te chamou para o Jogos Enzola!</b><span>Crie sua conta em 10 segundos e vocês já viram amigos para jogar, conversar e entrar em chamada juntos.</span><ul><li>🎮 Minigames</li><li>⚽ Esportes</li><li>🎬 Filmes</li><li>🧰 Ferramentas</li><li>👥 Grupos</li></ul></div>`;
      msg.parentNode.insertBefore(n, msg);
    }
  } catch (er) { }
})();
async function applyInvite() {
  const u = lsGet("invite"); if (!u || !user || ehConv()) return;
  try { localStorage.removeItem("invite") } catch (er) { }
  if (u === uname()) return;
  let state = "none";
  if (caps.v3) {
    const r = await sb.rpc("find_user2", { q: u }), f = (r.data || []).find(x => x.username === u);
    if (f) {
      if (fr.rows.some(x => other(x) === f.user_id)) state = "already";
      else { const { error } = await sb.from("friendships").insert({ addressee: f.user_id }); if (!error) { state = "sent"; loadFriends() } }
    }
  }
  if (state === "sent") toast(`Pedido de amizade enviado para @${u}, que te convidou.`);
  else if (state === "already") toast(`Você e @${u} já são amigos por aqui.`);
}

/* ---------- notificações no celular (Web Push) ----------
   Cutucadas, sugestões e mensagens chegam como notificação do sistema, mesmo com o site fechado.
   Android/computador: funciona no navegador. iPhone: só com o app instalado na tela de início (iOS 16.4+). */
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && /^https:|^http:\/\/localhost/.test(location.href);
const pushOn = () => !!lsGet("pref-push") && "Notification" in window && Notification.permission === "granted";
function pushHint() {
  if (isIOS() && !standalone()) return "Cutucadas, mensagens e sugestões chegam como notificação. No iPhone, primeiro instale o app (Compartilhar → Adicionar à Tela de Início) e ative aqui dentro dele.";
  if ("Notification" in window && Notification.permission === "denied") return "As notificações estão bloqueadas neste navegador. Libere nas configurações do site (cadeado ao lado do endereço) e ative de novo.";
  return "Cutucadas, mensagens e sugestões chegam como notificação do sistema, mesmo com o site fechado.";
}
function u8key(b) { b = b.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; return Uint8Array.from(atob(b), c => c.charCodeAt(0)) }
async function savePushSub(sub) {
  const j = sub.toJSON();
  const { error } = await sb.from("push_subscriptions").upsert({ user_id: user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }, { onConflict: "endpoint" });
  if (error) throw error;
}
async function enablePush() {
  if (!("Notification" in window)) { toast("Este navegador não mostra notificações."); return false }
  if (isIOS() && !standalone()) { toast("No iPhone, instale o app na tela de início e ative as notificações por lá."); return false }
  const perm = await Notification.requestPermission();
  if (perm !== "granted") { toast("Permissão negada. Libere as notificações nas configurações do navegador."); return false }
  if (!pushSupported() || !FN()) { lsSet("pref-sysnotif", true); toast(FN() ? "Avisos ativados enquanto o site estiver aberto." : "Avisos ativados com o site aberto. Para chegar com o site fechado, publique a função “enzola”."); return true }
  try {
    const { key } = await api("push_key");
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options && sub.options.applicationServerKey) {
      const cur = btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      if (cur !== key) { await sub.unsubscribe(); sub = null }
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8key(key) });
    await savePushSub(sub);
    lsSet("pref-push", true); lsSet("pref-sysnotif", false);
    toast("Pronto! Cutucadas, mensagens e sugestões vão chegar como notificação neste aparelho.");
    return true;
  } catch (e) {
    console.warn("push", e);
    toast(/push_subscriptions|relation|schema cache/i.test(e.message || "") ? "Rode a migracao.sql nova no Supabase para ativar as notificações." : "Não foi possível ativar as notificações agora. Tente de novo.");
    return false;
  }
}
async function disablePush(silent) {
  lsSet("pref-push", false); lsSet("pref-sysnotif", false);
  try {
    const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : null;
    const sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null;
    if (sub) { if (user) await sb.from("push_subscriptions").delete().eq("endpoint", sub.endpoint); await sub.unsubscribe() }
  } catch (e) { }
  if (!silent) toast("Notificações desativadas neste aparelho.");
}
// ao entrar: mantém a assinatura do aparelho em dia (o navegador pode trocá-la)
async function pushSync() {
  if (!user || !pushOn() || !pushSupported() || !FN()) return;
  try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await savePushSub(sub); else { lsSet("pref-push", false); await enablePush() } } catch (e) { }
}
// ao sair: este aparelho para de receber as notificações dessa conta
async function pushLogout() {
  if (!lsGet("pref-push")) return;
  try { const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (sub) { await sb.from("push_subscriptions").delete().eq("endpoint", sub.endpoint); await sub.unsubscribe() } } catch (e) { }
  lsSet("pref-push", false);
}

/* ---------- música de fundo: playlist do Silvio Santos ----------
   Navegadores só deixam tocar som depois do primeiro toque/clique, então ela começa aí
   (o botão "Entrar" da tela de abertura já conta). O volume passa por Web Audio porque no
   iPhone o volume do <audio> é ignorado. */
const PLAYLIST = [
  ["a-pipa-do-vovo", "A Pipa do Vovô"], ["batendo-palmas", "Batendo Palmas"], ["coracao-corinthiano", "Coração Corinthiano"],
  ["cosa-nostra", "Cosa Nostra"], ["e-hora-de-brincar", "É Hora de Brincar"], ["hino-das-torcidas", "Hino das Torcidas"],
  ["mandioca", "Mandioca"], ["marcha-do-barrigudinho", "Marcha do Barrigudinho"], ["marchinhas-carnaval-94", "Marchinhas do Carnaval 94"],
  ["muito-bem", "Muito Bem"], ["o-bom-menino", "O Bom Menino"], ["ritmo-de-festa", "Ritmo de Festa"], ["shalom", "Shalom"],
  ["show-de-alegria", "Show de Alegria"], ["silvio-santos-vem-ai", "Silvio Santos Vem Aí"], ["sorria", "Sorria"],
  /* Pou: o 3º item diz a playlist (sem ele, é a do Silvio Santos) */
  ["pou-beach-volley", "Beach Volley", "pou"], ["pou-color-match", "Color Match e Sad Tap", "pou"], ["pou-connect", "Connect, Cliff Jump, Cliff Dash e Jet Pou", "pou"],
  ["pou-find-pou", "Find Pou e Memory", "pou"], ["pou-food-drop", "Food Drop", "pou"], ["pou-food-swap", "Food Swap", "pou"],
  ["pou-free-fall", "Free Fall, Cloud Pass e Tumble", "pou"], ["pou-hill-drive", "Hill Drive e Pet Walk", "pou"], ["pou-match-tap", "Match Tap e Color Tap", "pou"],
  ["pou-pou-popper", "Pou Popper e Hoops", "pou"], ["pou-pou-words", "Pou Words e Sudoku", "pou"], ["pou-sky-jump", "Sky Jump", "pou"],
  ["pou-water-hop", "Water Hop e Sky Hop", "pou"],
];
const LISTAS = [["silvio", "Silvio Santos"], ["pou", "Pou"], ["mix", "Misturar"]];
const musicList = () => { const v = lsGet("pref-music-list"); return LISTAS.some(x => x[0] === v) ? v : "mix" };
const daLista = t => t[2] || "silvio";
const bgm = { el: null, ctx: null, gain: null, started: false, order: [], pos: 0 };
const musicOn = () => lsGet("pref-music") !== false;
const musicVol = () => { const v = lsGet("pref-music-vol"); return typeof v === "number" ? v : 0.3 };
function musicShuffle() {   // ordem aleatória a cada visita, sem repetir até acabar a lista escolhida
  const l = musicList(), o = PLAYLIST.map((_, i) => i).filter(i => l === "mix" || daLista(PLAYLIST[i]) === l);
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] }
  bgm.order = o; bgm.pos = 0;
}
musicShuffle();
/* troca de playlist: se a música que está tocando também é da lista nova, ela continua; senão entra outra na hora */
function musicSetList(l) {
  if (l === musicList()) return; const at = bgm.order[bgm.pos]; lsSet("pref-music-list", l); musicShuffle();
  const i = bgm.order.indexOf(at); if (i >= 0) { bgm.order.splice(i, 1); bgm.order.unshift(at) } else if (bgm.el) { if (bgm.userPaused || !bgm.started) mediaSrc(bgm.el, `musica/${curTrack()[0]}.mp3`); else musicSkip(0) }
  document.querySelectorAll("[data-mpl]").forEach(b => { if (b.tagName === "SELECT") b.value = l; else b.setAttribute("aria-pressed", b.dataset.mpl === l) }); musicUI(); mediaSession();
}
const curTrack = () => PLAYLIST[bgm.order[bgm.pos]];
function audioCtx() {
  if (bgm.ctx !== null) return bgm.ctx;
  try { const AC = window.AudioContext || window.webkitAudioContext; bgm.ctx = AC ? new AC() : false } catch (e) { bgm.ctx = false }
  return bgm.ctx;
}
// liga um <audio> num volume próprio (Web Audio quando dá; senão, volume do elemento)
function wire(a, vol) {
  const ctx = audioCtx();
  if (ctx) { try { const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(a).connect(g).connect(ctx.destination); a.volume = 1; return g } catch (e) { } }
  a.volume = vol; return null;
}
function fade(g, el, to, ms) {
  const ctx = bgm.ctx;
  if (g && ctx) { const p = g.gain, t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(to, t + ms / 1000) }
  else if (el) el.volume = Math.max(0, Math.min(1, to));
}
function resumeCtx() { try { if (bgm.ctx && bgm.ctx.state !== "running") bgm.ctx.resume().catch(() => { }) } catch (e) { } }
function bgmInit() {
  if (bgm.el) return bgm.el;
  const a = new Audio(); a.preload = "auto"; a.setAttribute("playsinline", "");
  mediaSrc(a, `musica/${curTrack()[0]}.mp3`);
  bgm.el = a; bgm.gain = wire(a, musicVol());
  a.addEventListener("ended", () => musicSkip(1));
  // arquivo que não carregou: pula para a próxima (no máximo 3 seguidas, para não ficar em looping sem internet)
  a.addEventListener("error", () => { bgm.fails = (bgm.fails || 0) + 1; if (bgm.fails <= 3 && musicOn()) setTimeout(() => musicSkip(1), 800) });
  a.addEventListener("playing", () => { bgm.fails = 0 });
  ["playing", "pause"].forEach(ev => a.addEventListener(ev, musicUI));
  return a;
}
/* microfone aberto em algum lugar do site: a música de fundo para na hora (senão sai na gravação) e volta quando ele fecha */
bgm.mic = new Set();
function musicMic(who, on) {
  if (on) { bgm.mic.add(who); musicPause(false); return }
  if (bgm.mic.delete(who)) setTimeout(() => { if (!bgm.mic.size && bgm.started && !bgm.userPaused && bgm.el && bgm.el.paused) musicPlay() }, 400);
}
function blocked() { return bgm.mic.size > 0 || !musicOn() || (typeof sl !== "undefined" && !!sl.call) || (typeof LG2 !== "undefined" && LG2.st !== "idle") || document.hidden || bgm.videoPaused || splashOpen() || !!document.getElementById("sh-ovl") }
async function musicPlay() {
  if (blocked()) return;
  const a = bgmInit();
  const pr = a.play();          // play() e resume() na mesma hora do toque (o iPhone exige)
  resumeCtx();
  try { await pr; bgm.started = true; fade(bgm.gain, a, musicVol(), 1200) } catch (e) { /* aguardando o primeiro toque */ }
  musicUI(); mediaSession();
}
function musicPause(smooth = true) {
  const a = bgm.el; if (!a || a.paused) return;
  if (smooth && bgm.gain) { fade(bgm.gain, a, 0, 400); setTimeout(() => { if (bgm.el && blocked()) bgm.el.pause() }, 420) } else a.pause();
}
function musicSkip(dir) {
  const a = bgmInit();
  if (dir < 0 && a.currentTime > 6) { a.currentTime = 0; return }   // como nos players: volta ao começo antes de voltar faixa
  bgm.pos = (bgm.pos + dir + bgm.order.length) % bgm.order.length;
  mediaSrc(a, `musica/${curTrack()[0]}.mp3`);
  if (!blocked()) { const pr = a.play(); resumeCtx(); pr.then(() => { bgm.started = true; fade(bgm.gain, a, musicVol(), 300) }).catch(() => { }) }
  musicUI(); mediaSession();
}
function mediaSession() {
  if (!("mediaSession" in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: curTrack()[1], artist: daLista(curTrack()) === "pou" ? "Pou" : "Silvio Santos", album: "Jogos Enzola", artwork: [{ src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }] });
    navigator.mediaSession.setActionHandler("nexttrack", () => musicSkip(1));
    navigator.mediaSession.setActionHandler("previoustrack", () => musicSkip(-1));
    navigator.mediaSession.setActionHandler("play", () => musicPlay());
    navigator.mediaSession.setActionHandler("pause", () => musicPause(false));
  } catch (e) { }
}
function musicUI() {
  const b = $("#music-btn"); if (!b) return;
  const playing = !!(bgm.el && !bgm.el.paused);
  b.hidden = !musicOn() || splashOpen();
  b.classList.toggle("on", playing);
  b.setAttribute("aria-expanded", String(!!$("#music-pop")));
  b.title = playing ? `Tocando: ${curTrack()[1]}` : "Música de fundo";
  const p = $("#music-pop");
  if (p && p.querySelector(".mp-t")) {
    p.querySelector(".mp-t").textContent = curTrack()[1];
    p.querySelector(".mp-s").textContent = playing ? `Tocando agora, ${daLista(curTrack()) === "pou" ? "Pou" : "Silvio Santos"}` : bgm.started ? "Pausada" : "Toque na página para começar";
    const pp = p.querySelector("[data-mp=toggle]"); pp.innerHTML = ic(playing ? "pause" : "play"); pp.setAttribute("aria-label", playing ? "Pausar" : "Tocar");
  }
}
function musicPopClose() { const p = $("#music-pop"); if (p) p.remove(); musicUI() }
function musicPopOpen(confirm) {
  musicPopClose();
  const p = document.createElement("div"); p.id = "music-pop"; p.className = "music-pop"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "Música de fundo");
  p.innerHTML = confirm
    ? `<p class="mp-q"><b>Desativar a música?</b>Ela para de tocar e o botão sai da tela. Dá para ligar de novo em Configurações &gt; Aparência.</p>
       <div class="mp-a"><button class="btn ghost sm" data-mp="cancel">Cancelar</button><button class="btn danger sm" data-mp="off">Desativar</button></div>`
    : `<div class="mp-info"><span class="mp-s"></span><b class="mp-t"></b></div>
       <div class="mp-ctl"><button class="iconbtn" data-mp="prev" aria-label="Música anterior">${ic("prev")}</button><button class="iconbtn mp-main" data-mp="toggle"></button><button class="iconbtn" data-mp="next" aria-label="Próxima música">${ic("next")}</button></div>
       <div class="mp-l" role="group" aria-label="Playlist">${LISTAS.map(([k, n]) => `<button data-mpl="${k}" aria-pressed="${k === musicList()}">${n}</button>`).join("")}</div>
       <button class="link mp-off" data-mp="ask">Desativar música</button>`;
  document.body.append(p);
  const r = $("#music-btn") && $("#music-btn").getBoundingClientRect();   // abre logo acima do botão, onde ele estiver
  if (r && r.width) { p.style.left = Math.max(8, r.left) + "px"; p.style.bottom = Math.max(8, innerHeight - r.top + 8) + "px" }
  musicUI();
  (p.querySelector(confirm ? "[data-mp=cancel]" : "[data-mp=next]")).focus({ preventScroll: true });
}
function musicToggle(force) {
  const on = typeof force === "boolean" ? force : !musicOn();
  lsSet("pref-music", on);
  if (on) musicPlay(); else { musicPause(); musicPopClose() }
  musicUI();
}
function musicSetVol(v) { lsSet("pref-music-vol", v); if (bgm.el && !bgm.el.paused) fade(bgm.gain, bgm.el, v, 150) }
document.addEventListener("click", e => {
  let b;
  if (e.target.closest("#music-btn")) { e.preventDefault(); if (bgm.dragged) { bgm.dragged = false; return } $("#music-pop") ? musicPopClose() : musicPopOpen(false); return }
  if ((b = e.target.closest("button[data-mpl]"))) { musicSetList(b.dataset.mpl); return }
  if (b = e.target.closest("[data-mp]")) {
    const a = b.dataset.mp;
    if (a === "prev") musicSkip(-1); else if (a === "next") musicSkip(1);
    else if (a === "toggle") { if (bgm.el && !bgm.el.paused) { bgm.userPaused = true; musicPause(false) } else { bgm.userPaused = false; musicPlay() } }
    else if (a === "ask") musicPopOpen(true);
    else if (a === "cancel") musicPopOpen(false);
    else if (a === "off") { musicToggle(false); toast("Música desativada. Para ligar de novo: Configurações > Aparência > Música de fundo.") }
    return;
  }
  if ($("#music-pop") && !e.target.closest("#music-pop")) musicPopClose();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#music-pop")) { musicPopClose(); $("#music-btn") && $("#music-btn").focus() } });
// arrastar o botão para baixo (ou para o lado) pergunta se quer desativar
(() => {
  let sx = 0, sy = 0, on = false;
  document.addEventListener("pointerdown", e => { const b = e.target.closest("#music-btn"); if (!b) return; on = true; sx = e.clientX; sy = e.clientY; bgm.dragged = false });
  document.addEventListener("pointermove", e => {
    if (!on) return; const b = $("#music-btn"), dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) > 8) bgm.dragged = true;
    if (!bgm.dragged || !b) return;
    b.classList.add("dragging"); b.style.transform = `translate(${Math.min(0, dx)}px,${Math.max(0, dy)}px)`;
  });
  const end = e => {
    if (!on) return; on = false; const b = $("#music-btn"); if (!b) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    b.classList.remove("dragging"); b.style.transform = "";
    if (bgm.dragged && (dy > 50 || dx < -50)) musicPopOpen(true);
  };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
})();
// primeiro toque/clique/tecla em qualquer lugar liberam o som
["pointerdown", "keydown", "touchend"].forEach(ev => document.addEventListener(ev, e => {
  if (e.target && e.target.closest && e.target.closest("#music-btn,#music-pop,[data-cfg-local='pref-music'],#w-sound,[data-w]")) return;
  if (splashOpen()) { splashSound(); return }
  if (!bgm.started && !bgm.userPaused && musicOn()) musicPlay();
}, { capture: true, passive: true }));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { musicPause(false); if (splash.el) splash.el.pause() }
  else if (splashOpen()) { if (splash.started && splashSom()) splash.el.play().catch(() => { }) }
  else if (bgm.started && !bgm.userPaused) musicPlay();
});
// pausa a música enquanto um vídeo (trailer) estiver tocando
document.addEventListener("play", e => { if (e.target.tagName === "VIDEO") { bgm.videoPaused = true; musicPause() } }, true);
["pause", "ended"].forEach(ev => document.addEventListener(ev, e => { if (e.target.tagName === "VIDEO") { bgm.videoPaused = false; if (bgm.started && !bgm.userPaused) musicPlay() } }, true));
document.addEventListener("input", e => { if (e.target.id === "music-vol") musicSetVol(+e.target.value / 100) });

// notificação tocada com o site aberto: o service worker pede para ir à tela certa
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.go) location.href = e.data.go });
// recarregou no meio de uma chamada de voz: sem a introdução e sem música, para a chamada voltar logo e sem tropeços
const savedCall = (() => { try { const r = JSON.parse(sessionStorage.getItem("sl-call") || "null"); return !!(r && Date.now() - r.at < 10 * 60e3) } catch (e) { return false } })();
if (!/[?&]n=1/.test(location.search)) { if (!window.__noSplash && !savedCall && splashDeve()) showSplash() }   // quem toca numa notificação vai direto para a tela certa
else history.replaceState(null, "", location.pathname + location.hash);
musicUI(); if (!savedCall) musicPlay();


/* ---------- painel do administrador (oculto: toque no nome "Enzola" nos créditos) ---------- */
const admConv = u => /^convidado-/.test(u.username || "");
const admFmt = d => d ? new Date(d).toLocaleDateString("pt-BR") : "—";
async function openAdmin() {
  if (!user || !FN()) return;
  try { const me = await api("admin_me"); if (!me || !me.admin) return } catch (e) { return }
  modalShell(`<h2>Administração</h2><p class="sub">Contas do site. Banir bloqueia o login; os jogos da pessoa ficam guardados e dá para desbanir.</p>
    <label class="fld"><span class="inp">${ic("search")}<input type="text" id="adm-q" placeholder="Buscar usuário" autocapitalize="none" spellcheck="false"></span></label>
    <details class="adm-ia" id="adm-ia"><summary>Uso da IA</summary><div class="adm-iab"></div></details><div id="adm-list" class="adm-list"><div class="sk" style="height:120px;border-radius:14px"></div></div>`, true);
  $("#adm-ia").addEventListener("toggle", admIA, { once: true });
  admLoad();
}
async function admIA() {
  const b = $("#adm-ia .adm-iab"); if (!b) return; b.innerHTML = `<p class="muted">Carregando…</p>`; const { data: d, error } = await sb.rpc("ia_painel").then(x => x, e => ({ error: e }));
  if (error || !d) { b.innerHTML = `<p class="muted">Rode o arquivo ia.sql no Supabase para ver o uso.</p>`; return }
  const N = { gemini: "Gemini", groq: "Groq", openrouter: "OpenRouter", anthropic: "Claude" }, V = d.provs.find(p => p.prov === "voto"), dia = x => new Date(x + "T12:00").toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }), mx = Math.max(1, ...d.dias.map(x => x.n || 0));
  b.innerHTML = `<h3>Quem respondeu nos últimos 7 dias</h3>${d.provs.filter(p => p.prov !== "voto").map(p => `<div class="adm-il"><b>${esc(N[p.prov] || p.prov)}</b><span>${p.ok} respostas${p.ms ? `, ${(p.ms / 1000).toFixed(1).replace(".", ",")} s até começar` : ""}</span><span class="${p.falha > p.ok ? "bad" : ""}">${p.falha} falha${p.falha === 1 ? "" : "s"}</span></div>`).join("") || `<p class="muted">Nenhum uso ainda.</p>`}${V ? `<p class="muted">Avaliações: ${V.ok} gostei, ${V.falha} não gostei.</p>` : ""}
    <h3>Mensagens por dia</h3>${d.dias.map(x => `<div class="adm-il"><b>${dia(x.dia)}</b><i><u style="width:${Math.round((x.n || 0) / mx * 100)}%"></u></i><span>${x.n || 0} de ${x.pessoas || 0} pessoa${x.pessoas === 1 ? "" : "s"}${x.fotos ? `, ${x.fotos} fotos` : ""}</span></div>`).join("") || `<p class="muted">Nenhum uso ainda.</p>`}
    ${d.hoje.length ? `<h3>Quem mais usou hoje</h3><p>${d.hoje.map(x => `${esc(x.nome)} (${x.n})`).join(", ")}</p>` : ""}`;
}
let admUsers = [], admEtq = {};
/* etiquetas no painel: a frase que a pessoa escreve e a de Membro oficial */
async function admEtqLoad() { const r = await sb.rpc("adm_etiquetas").then(x => x, () => ({ error: 1 })); if (r.error) return; admEtq = {}; (r.data || []).forEach(x => admEtq[x.user_id] = x) }
const admEtqHTML = id => {
  const t = admEtq[id]; if (!t || !t.frase && !t.membro) return ""; const B = (q, on, tx) => `<button class="btn ghost sm" data-adm="etq" data-id="${id}" data-q="${q}" data-on="${on}">${tx}</button>`;
  return `<div class="adm-etq">${t.frase ? `<div><span>Etiqueta: <b>${esc(t.frase)}</b></span>${B("frase", 0, "Tirar")}</div>` : ""}${t.membro ? `<div><span>Membro oficial nº ${String(t.membro).padStart(4, "0")}${t.oculta ? " (tirada)" : ""}</span>${t.oculta ? B("membro", 1, "Devolver") : B("membro", 0, "Tirar")}</div>` : ""}</div>`;
};
async function admLoad() {
  try { const r = await api("admin_list"); admUsers = r.users || []; await admEtqLoad() } catch (e) { const l = $("#adm-list"); if (l) l.innerHTML = `<p class="muted">Não foi possível carregar agora.</p>`; return }
  admRender();
}
function admRender() {
  const l = $("#adm-list"); if (!l) return;
  const q = (($("#adm-q") || {}).value || "").trim().toLowerCase();
  const us = admUsers.filter(u => !q || (u.username || "").includes(q) || (u.nickname || "").toLowerCase().includes(q)).filter(u => q || !admConv(u)), nc = q ? 0 : admUsers.filter(admConv).length;
  l.innerHTML = us.length ? us.map(u => `<div class="adm-row${u.banned ? " banned" : ""}">
    <div class="adm-i"><b>@${esc(u.username)}${u.tag ? " #" + esc(u.tag) : ""}</b>${u.admin ? ` <span class="chipinfo">admin</span>` : ""}${u.banned ? ` <span class="chipinfo bad">banido</span>` : ""}
      <small class="muted">Criada em ${admFmt(u.created)} · último acesso ${admFmt(u.last)}${u.reason ? " · " + esc(u.reason) : ""}</small></div>
    ${u.admin || u.user_id === user.id ? "" : u.banned
      ? `<button class="btn ghost sm" data-adm="unban" data-id="${u.user_id}">Desbanir</button>`
      : `<span class="adm-b">${admConv(u) ? "" : `<button class="btn ghost sm" data-adm="cod" data-id="${u.user_id}" title="Gera um código de 30 minutos para a pessoa trocar a senha">Nova senha</button>`}<button class="btn danger sm" data-adm="ban" data-id="${u.user_id}">Banir</button></span>`}${admEtqHTML(u.user_id)}</div>`).join("") + (nc ? `<p class="muted">Mais ${nc} convidado${nc === 1 ? "" : "s"}. Busque por “convidado” para ver.</p>` : "") : `<p class="muted">Nenhuma conta encontrada.</p>`;
}
document.addEventListener("click", async e => {
  if (e.target.closest("#adm-key")) { openAdmin(); return }
  const b = e.target.closest("[data-adm]"); if (!b) return;
  const id = b.dataset.id, u = admUsers.find(x => x.user_id === id); if (!u) return;
  if (b.dataset.adm === "etq") {
    const q = b.dataset.q, on = b.dataset.on === "1"; if (!on && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmar"; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "Tirar" } }, 4000); return }
    b.disabled = true; const r = await sb.rpc("adm_etiqueta", { p_uid: id, p_qual: q, p_on: on }).then(x => x, () => ({ error: 1 })); if (r.error) { b.disabled = false; toast("Não consegui mudar a etiqueta agora."); return }
    if (q === "frase") { admEtq[id].frase = null; hm.lab[id] = ""; document.querySelectorAll(`[data-lab="${id}"]`).forEach(x => x.textContent = "") } else { admEtq[id].oculta = !on; delete mvN[id]; document.querySelectorAll(`[data-movt="${id}"]`).forEach(x => x.hidden = !on) }
    admRender(); toast(on ? `Etiqueta devolvida para @${u.username}.` : `Etiqueta de @${u.username} tirada.`); return;
  }
  if (b.dataset.adm === "cod") {
    b.disabled = true;
    try {
      const r = await api("admin_codigo", { user_id: id }), code = fmtCode(r.code), txt = `Seu código para trocar a senha do Jogos Enzola: ${code}\n\nAbra ${location.origin + location.pathname}, toque em "Esqueci minha senha" e use o usuário ${r.username}. Vale por 30 minutos.`;
      modal2(`<h2>Código para @${esc(r.username)}</h2><p class="sub">Vale por 30 minutos e uma vez só. Confirme que é mesmo a pessoa antes de enviar.</p><div class="rcode">${code}</div>
        <div class="acts"><button class="btn ghost" data-close2>Fechar</button><button class="btn ghost" data-rc="copy">Copiar</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Enviar no WhatsApp</a></div>`); modal2.code = txt;
    } catch (er) { toast(/desconhecida/.test(er.message) ? "Atualize a função enzola no Supabase para usar esta opção." : er.message || "Não deu certo.") }
    b.disabled = false; return;
  }
  if (b.dataset.adm === "ban" && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Confirmar banimento"; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "Banir" } }, 4000); return }
  b.disabled = true;
  try { await api(b.dataset.adm === "ban" ? "admin_ban" : "admin_unban", { user_id: id }); toast(b.dataset.adm === "ban" ? `@${u.username} foi banido.` : `@${u.username} foi liberado.`); await admLoad() }
  catch (er) { toast(er.message || "Não deu certo."); b.disabled = false }
});
document.addEventListener("input", e => { if (e.target.id === "adm-q") admRender() });
