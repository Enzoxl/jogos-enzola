/* Jogos Enzola — IA do Enzola: conversa com o hipopótamo (função do servidor "enzola-ia").
   Outros arquivos usam: IAE.abrir(texto, { aula, enviar }) para abrir a conversa e IAE.pede(ação, dados) para pedidos avulsos. */
(function () {
  const $$1 = (s, r) => (r || document).querySelector(s), E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const I = k => typeof ic === "function" ? ic(k) : "", P = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const IC = { copia: P("M9 9h10v11H9zM5 15V4h10"), voz: P("M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4"), som: P("M5 10v4h3l4 4V6l-4 4zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"), manda: P("M12 19V5M6 11l6-6 6 6"), para: P("M8 8h8v8H8z"), foto: P("M4 6h16v13H4zM4 16l5-5 4 4 2-2 5 5M15.500 10a.5.5 0 1 0 0-.01"), rede: P("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"), mais: P("M12 5v14M5 12h14"), bom: P("M7 11v9H4v-9zM7 11l4-7c2 0 2.500 1.500 2 3l-1 3h6a2 2 0 0 1 2 2.400l-1.300 6A2 2 0 0 1 16.700 20H7"), ruim: P("M7 13V4H4v9zM7 13l4 7c2 0 2.500-1.500 2-3l-1-3h6a2 2 0 0 0 2-2.400l-1.300-6A2 2 0 0 0 16.700 4H7"), hist: P("M4 6h16M4 12h16M4 18h10"), nova: P("M12 5v14M5 12h14"), refaz: P("M20 11a8 8 0 1 0-2 6M20 5v6h-6"), envia: P("M12 15V4M8 8l4-4 4 4M5 13v7h14v-7") };
  const cel = () => matchMedia("(max-width:860px)").matches, dedo = () => matchMedia("(pointer:coarse)").matches;
  const semAc = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const eu = () => typeof user !== "undefined" && user ? user.id : "x", conv = () => typeof ehConv === "function" && ehConv();
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  /* personagens: [nome, foto, frase de abertura] */
  const elenco = n => { const c = typeof CAST !== "undefined" && CAST.find(x => semAc(x[1]).includes(n)); return c ? `convite/${c[0]}.jpg` : "hipopotamo.webp" };
  const JEITOS = {
    enzola: ["Enzola", () => "ia-enzola.webp", "Oi! Eu sou o Enzola. Pergunte qualquer coisa, do site ou da vida."],
    pato: ["Pato Josefo", () => "cards/x-pato.webp", "Que foi agora? Fala logo que eu te ajudo."],
    hulk: ["Hulk Padre", () => "cards/x-padre.webp", "Paz! Sente aí e me conte o que você precisa."],
    calango: ["Calango do Mica", () => "cards/x-lagartixa.webp", "Suave? Manda a dúvida que a gente resolve."],
    cao: ["Cão do zap", () => elenco("cao do zap"), "Opa, opa! Que bom que você apareceu! O que manda?"],
    gamer: ["Gamer de fone", () => elenco("gamer"), "Partida aberta. Qual é a missão de hoje?"],
  };
  const st = { on: false, dono: "", lista: [], cv: null, cfg: {}, ped: null, tela: "", foto: null, rede: false, nuv: false, aula: "", busca: "" };
  let root;

  /* ---------- guardar: no aparelho e, para quem quiser, na nuvem ---------- */
  const lk = k => `ia-${k}:${eu()}`, lsG = (k, d) => { try { return JSON.parse(localStorage.getItem(lk(k))) ?? d } catch (e) { return d } }, lsS = (k, v) => { try { localStorage.setItem(lk(k), JSON.stringify(v)) } catch (e) { } };
  const nova = () => ({ id: uid(), titulo: "", msgs: [], at: Date.now() });
  function carrega() {
    if (st.dono === eu()) return; cancela(true); st.dono = eu(); st.cfg = { jeito: "enzola", nuvem: true, dados: false, voz: false, ...lsG("cfg", {}) }; if (!JEITOS[st.cfg.jeito]) st.cfg.jeito = "enzola";
    st.lista = lsG("c", []).filter(c => c && c.id && Array.isArray(c.msgs)); st.nuv = false; st.foto = null; st.aula = "";
    const v = lsG("h", null); if (Array.isArray(v) && v.length) { const c = nova(); c.msgs = v.filter(m => m && m.content && !m.bot).map(m => ({ r: m.role === "assistant" ? "assistant" : "user", c: String(m.content) })); c.titulo = titulo(c); if (c.msgs.length) st.lista.unshift(c) } try { localStorage.removeItem(lk("h")); sessionStorage.removeItem("ia-h") } catch (e) { }
    const u = st.lista[0]; st.cv = u && Date.now() - u.at < 12 * 36e5 ? u : nova();   // conversa parada há mais de meio dia: começa outra
  }
  const titulo = c => { const m = c.msgs.find(x => x.r === "user"); return m ? m.c.replace(/\s+/g, " ").slice(0, 60) : "" };
  const enxuta = c => c.msgs.filter(m => m.c && !m.vai).slice(-60).map(m => { const o = { r: m.r, c: m.c.slice(0, 8000) };["f", "x", "erro", "nr", "ok", "img"].forEach(k => { if (m[k]) o[k] = m[k] }); return o });
  function guarda(c) {
    if (!c.msgs.length) return; c.at = Date.now(); if (!c.titulo) c.titulo = titulo(c); st.lista = [c, ...st.lista.filter(x => x.id !== c.id)].slice(0, 40);
    lsS("c", st.lista.map((x, i) => i < 12 || !x.n ? { ...x, msgs: enxuta(x) } : { id: x.id, titulo: x.titulo, at: x.at, n: 1, msgs: [], falta: 1 })); clearTimeout(st.tn); st.tn = setTimeout(() => sobe(c), 800);
  }
  const nuvem = () => st.cfg.nuvem && typeof sb !== "undefined" && sb && eu() !== "x" && !conv();
  async function sobe(c) { if (!nuvem() || c.falta) return; const d = eu(), r = await sb.from("ia_conversas").upsert({ id: c.id, user_id: d, titulo: c.titulo.slice(0, 80), msgs: enxuta(c), updated_at: new Date(c.at).toISOString() }).then(x => x, e => ({ error: e })); if (!r.error && d === eu()) c.n = 1 }
  async function puxa() {   // lista da nuvem: traz as de outros aparelhos e tira as que foram apagadas lá
    if (!nuvem() || st.nuv) return; const d = eu(), r = await sb.from("ia_conversas").select("id,titulo,updated_at").eq("user_id", d).order("updated_at", { ascending: false }).limit(40).then(x => x, e => ({ error: e }));
    if (r.error || !Array.isArray(r.data) || d !== eu()) return; st.nuv = true; const ids = new Set(r.data.map(x => x.id));
    st.lista = st.lista.filter(c => !c.n || ids.has(c.id)); r.data.forEach(x => { const c = st.lista.find(y => y.id === x.id), at = +new Date(x.updated_at); if (!c) st.lista.push({ id: x.id, titulo: x.titulo, at, n: 1, msgs: [], falta: 1 }); else if (at > c.at + 1500 && c !== st.cv) Object.assign(c, { at, falta: 1 }) }); st.lista.sort((a, b) => b.at - a.at); if (st.tela === "hist") pinta();
  }
  async function abreConv(id) {
    const c = st.lista.find(x => x.id === id); if (!c) return; cancela(); if (c.falta) { const r = await sb.from("ia_conversas").select("msgs").eq("id", id).maybeSingle().then(x => x, e => ({ error: e })); if (r.error || !r.data) { toast("Não consegui abrir essa conversa agora."); return } c.msgs = r.data.msgs || []; delete c.falta }
    st.cv = c; st.tela = ""; st.aula = ""; pinta(); fim();
  }
  async function apaga(id) { const c = st.lista.find(x => x.id === id); st.lista = st.lista.filter(x => x.id !== id); if (st.cv.id === id) { cancela(true); st.cv = nova() } lsS("c", st.lista); pinta(); if (c && typeof sb !== "undefined" && sb && eu() !== "x") await sb.from("ia_conversas").delete().eq("id", id).then(x => x, () => { }) }

  /* ---------- falar com o servidor ---------- */
  const ERRO = { login: "Entre na sua conta para conversar comigo.", calma: "Você mandou muitas mensagens em um minuto. Espere um pouquinho.", limite_dia: "Você usou todas as mensagens de hoje. Amanhã tem mais.", limite_site: "O grupo usou toda a IA grátis de hoje. Ela volta amanhã.", limite_foto: "Você já enviou 15 fotos hoje. Sem foto, a conversa continua.", sem_chave: "A IA ainda não foi ligada no servidor.", sem_foto: "A IA que lê fotos está fora do ar agora. Sem foto, a conversa continua.", foto: "Não consegui ler essa foto. Tente outra.", convidado: "Crie sua conta para usar esta opção.", rede: "Você está sem internet.", tempo: "A IA demorou demais para responder.", falha: "A IA não conseguiu responder agora.", grupo: "Você não participa deste grupo.", desligada: "O dono do grupo ainda não ligou a IA aqui.", pouco: "Tem pouca conversa nesse período para resumir.", mensagem: "Não achei essa mensagem.", velha: "A IA do servidor precisa ser atualizada para usar esta opção." };
  async function chama(corpo, sinal) {
    if (navigator.onLine === false) throw { code: "rede" }; if (typeof sb === "undefined" || !sb || eu() === "x") throw { code: "login" };
    const s = await sb.auth.getSession().catch(() => null), tk = s && s.data && s.data.session && s.data.session.access_token, C = window.APP_CONFIG || {}; if (!tk) throw { code: "login" };
    let r; try { r = await fetch(`${C.SUPABASE_URL}/functions/v1/enzola-ia`, { method: "POST", headers: { "content-type": "application/json", apikey: C.SUPABASE_ANON_KEY, authorization: "Bearer " + tk }, body: JSON.stringify(corpo), signal: sinal }) } catch (e) { throw { code: sinal && sinal.aborted ? "parou" : "rede" } }
    if (!r.ok) { let c = "falha"; try { c = (await r.json()).error || c } catch (e) { } throw { code: r.status === 401 ? "login" : r.status === 404 ? "sem_chave" : ERRO[c] ? c : corpo.action && r.status === 400 ? "velha" : "falha" } }
    return r;
  }
  async function pede(action, dados = {}, ms = 60000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await chama({ action, ...dados }, c.signal), j = await r.json(); if (j && j.resta != null) st.resta = j.resta; return j } catch (e) { const k = e && e.code === "parou" ? "tempo" : e && e.code || "falha"; throw Object.assign(new Error(ERRO[k] || ERRO.falha), { code: k }) } finally { clearTimeout(t) }
  }
  function cancela(calado) { const p = st.ped; if (!p) return; st.ped = null; p.c.abort(); clearTimeout(p.t); delete p.m.vai; if (!p.m.c) { p.cv.msgs = p.cv.msgs.filter(x => x !== p.m); p.u.nr = 1 } else p.m.x = 1; if (!calado && st.on) pinta() }

  /* ---------- o que existe no site: sai das próprias listas do site, então nunca fica velho ---------- */
  function lugares() {
    const o = []; if (typeof GS_PAGES !== "undefined") GS_PAGES.forEach(p => o.push([p[0], p[2], p[3]])); if (typeof PK_TOOLS !== "undefined") PK_TOOLS.forEach(t => o.push(["pacote/" + t.id, t.n, t.k || t.d])); if (typeof HUB !== "undefined") HUB.forEach(g => o.push(["minigames/" + g.id, g.name, g.d]));
    const v = new Set(); return o.filter(x => !v.has(x[0]) && v.add(x[0]));
  }
  const EXTRA = `Menu de baixo (celular) ou do topo (computador): Início, Diversão (catálogo, galeria, tier list de jogos, desejos, esportes), Minigames, Ferramentas e Grupos.
Início: feed com fotos, vídeo, música, enquete e etiqueta; stories de 24 h com texto, música, enquete, pergunta, melhores amigos e destaques no perfil; previsão do tempo e agenda no relógio do topo.
Grupos: chat com resposta, reação, foto, mensagens fixadas e busca; canais de voz com câmera, tela e DJ (comando /tocar nome da música); convite por link; silenciar. Problema na chamada: Ajustes de voz > Testar conexão.
Enzola Coins: moedas ganhas nos jogos e no estudo, com limite por dia; servem para roupas do bichinho, baús de figurinhas e Pix entre amigos no Enzola Bank.
Conta: quem entrou como convidado pode criar conta e manter o progresso. Senha esquecida: "Esqueci minha senha" na entrada, com o código de recuperação.`;
  const mapa = () => EXTRA + "\n" + lugares().map(([h, n, d]) => `${h}: ${n}. ${d}`).join("\n");
  function tela() { const h = location.hash.slice(1).split("/"), L = lugares(), x = L.find(l => l[0] === h.slice(0, 2).join("/")) || L.find(l => l[0] === h[0]); return x ? x[1] : { pacote: "Ferramentas", salas: "Grupos", inicio: "Início" }[h[0]] || "Início" }
  function sugestoes() {
    const h = location.hash.slice(1), S = { "pacote/estudo": ["Me explique frações com pizza", "Crie 5 perguntas sobre a Segunda Guerra", "Como estudar para uma prova amanhã?"], "pacote/plano": ["Monte uma rotina de estudos para a semana", "Crie a tarefa: comprar presente, sábado", "O que tenho para fazer hoje?"], "pacote/bank": ["Como ganho mais moedas?", "O que é o cofrinho?", "Quanto tenho de saldo?"], "pacote/camp": ["Qual formato combina com 8 times?", "Crie um campeonato com Ana, Bia, Caio e Davi", "Como está a tabela do meu campeonato?"], "pacote/pc": ["O que muda entre 16 e 32 GB de RAM?", "Como sei se a fonte aguenta?"], "pacote/tierlist": ["Crie uma tier list de salgadinhos", "Ideias de tier list para o grupo"], "pacote/docs": ["Escreva um convite de aniversário", "Me ajude a começar uma redação"], minigames: ["Qual minigame jogo com 4 amigos?", "Dicas para o Termo", "Como ganho moedas?"], salas: ["Ideias de jogos para a call", "Como coloco música na call?"], catalogo: ["O que eu jogo hoje?", "Jogos parecidos com Hades"], desejos: ["Vale comprar em promoção ou esperar?", "O que eu jogo hoje?"] };
    const k = Object.keys(S).find(x => h.startsWith(x)); return [...(k ? S[k] : ["O que eu jogo hoje?", "O que dá para fazer nas Ferramentas?", "Resuma as notícias de hoje"]), "Conte uma piada"].slice(0, 4);
  }
  /* sem IA: pelo menos mostra onde fica o que a pessoa procurou */
  function achaLugar(q) { const w = semAc(q).match(/[a-z0-9]{4,}/g) || [], fora = /^(como|onde|fica|qual|quais|para|site|quero|fazer|faco|posso|tenho|jogo|jogos|sobre|enzola|hoje|conta|mais|muito)$/; const K = w.filter(x => !fora.test(x)); if (!K.length) return []; return lugares().map(l => [K.filter(k => semAc(l[1]).includes(k)).length * 3 + K.filter(k => semAc(l[2]).includes(k)).length, l]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => ({ h: x[1][0], n: x[1][1] })) }

  /* ---------- conta exata, sem gastar mensagem: só quando a frase é só a conta ---------- */
  const brN = s => +s.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  function conta(q) {
    let t = semAc(q).trim().replace(/[?=!]+$/, "").replace(/^(quanto (e|eh|da|sao|fica)|calcul[ea]|resultado de)\s+/, "").replace(/r\$\s*/g, "").trim(), m;
    if ((m = /^([\d.,]+)\s*(?:%|por cento)\s*(?:de|do|da)\s*([\d.,]+)$/.exec(t))) return sai(brN(m[1]) / 100 * brN(m[2]));
    t = t.replace(/multiplicado por|vezes/g, "*").replace(/dividido por/g, "/").replace(/\bmais\b/g, "+").replace(/\bmenos\b/g, "-").replace(/(\d|\))\s*x\s*(?=[\d(])/g, "$1*").replace(/×/g, "*").replace(/÷/g, "/");
    if (!/^[\d.,+\-*/%() ]+$/.test(t) || !/[\d)%]\s*[+\-*/]\s*[\d(]/.test(t) || /^\s*\d+-\d+(-\d+)?\s*$/.test(t)) return "";   // 3-1 e datas não são conta
    const T = t.match(/[\d.,]+|[+\-*/%()]/g); let i = 0; const ler = () => T[i];
    const fator = () => { let v, k = T[i++]; if (k === "-") return -fator(); if (k === "+") return fator(); if (k === "(") { v = soma(); if (T[i++] !== ")") throw 0 } else { if (!/^\d/.test(k || "")) throw 0; v = brN(k); if (isNaN(v)) throw 0 } return v };
    const pct = () => { const v = fator(); if (ler() === "%") { i++; return { p: v / 100 } } return v }, num = v => typeof v === "object" ? v.p : v;
    const mult = () => { let a = pct(); while (ler() === "*" || ler() === "/") { const o = T[i++], b = num(pct()); a = o === "*" ? num(a) * b : num(a) / b } return a };
    const soma = () => { let a = num(mult()); while (ler() === "+" || ler() === "-") { const o = T[i++], b = mult(), v = typeof b === "object" ? a * b.p : b; a = o === "+" ? a + v : a - v } return a };
    try { const v = soma(); return i === T.length ? sai(v) : "" } catch (e) { return "" }
    function sai(v) { return isFinite(v) ? `**${(Math.round(v * 1e8) / 1e8).toLocaleString("pt-BR", { maximumFractionDigits: 8 })}**` : "" }
  }

  /* ---------- texto da IA → tela ---------- */
  const inl = t => E(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer nofollow">$1</a>').replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer nofollow">$2</a>');
  function md(s, F) {
    const L = String(s).replace(/\r/g, "").split("\n"); let h = "", i = 0; const c = l => inl(l).replace(/\[(\d)\]/g, (a, n) => F && F[n - 1] ? `<a class="ia-nf" href="${E(F[n - 1].u)}" target="_blank" rel="noopener noreferrer nofollow" title="${E(F[n - 1].t)}">${n}</a>` : a);
    while (i < L.length) {
      const l = L[i]; let m;
      if (/^\s*```/.test(l)) { const b = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) b.push(L[i++]); i++; h += `<div class="ia-cod"><button type="button" data-ia="codigo">Copiar</button><pre><code>${E(b.join("\n"))}</code></pre></div>`; continue }
      if ((m = /^\s*(#{1,6})\s+(.*)$/.exec(l))) { h += `<h4>${c(m[2])}</h4>`; i++; continue }
      if (/^\s*\|.*\|\s*$/.test(l) && /^\s*\|[\s:|-]+\|\s*$/.test(L[i + 1] || "")) { const cel = x => x.trim().replace(/^\||\|$/g, "").split("|").map(y => c(y.trim())), H = cel(l); i += 2; let b = ""; while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) b += `<tr>${cel(L[i++]).map(x => `<td>${x}</td>`).join("")}</tr>`; h += `<div class="ia-tab"><table><thead><tr>${H.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${b}</tbody></table></div>`; continue }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) { const n = /^\s*\d/.test(l), ini = n ? parseInt(l.trim()) : 1; let b = ""; while (i < L.length && (m = /^(\s*)(?:[-*•]|\d+[.)])\s+(.*)$/.exec(L[i])) && /^\s*\d/.test(L[i]) === n || i < L.length && m && m[1].length > 1) { b += `<li${m[1].length > 1 ? ' class="d"' : ""}>${c(m[2])}</li>`; i++ } h += n ? `<ol start="${ini}">${b}</ol>` : `<ul>${b}</ul>`; continue }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { h += "<hr>"; i++; continue } if (/^\s*>\s?/.test(l)) { h += `<blockquote>${c(l.replace(/^\s*>\s?/, ""))}</blockquote>`; i++; continue } if (!l.trim()) { i++; continue }
      const p = [c(l)]; i++; while (i < L.length && L[i].trim() && !/^\s*(```|#{1,6}\s|[-*•]\s|\d+[.)]\s|\||>|-{3,}\s*$)/.test(L[i])) p.push(c(L[i++])); h += `<p>${p.join("<br>")}</p>`;
    }
    return h;
  }
  /* separa os botões ([[abrir]], [[acao]], [[quiz]]) do texto; o que vier errado some */
  function parte(s) {
    let t = String(s), o = { abrir: [], acao: [], quiz: null }, k;
    while ((k = t.search(/\[\[(abrir|acao|quiz):/)) >= 0) {
      const tipo = /\[\[(\w+):/.exec(t.slice(k))[1], a = k + tipo.length + 3; let f = t.indexOf("]]", a), ok = false;
      for (; f >= 0; f = t.indexOf("]]", f + 1)) { const x = t.slice(a, f); if (tipo === "abrir") { const [h, n] = x.split("|"); o.abrir.push({ h: h.trim().replace(/^#/, ""), n: (n || "Abrir").trim().slice(0, 40) }); ok = true; break } try { const j = JSON.parse(x); if (tipo === "acao") o.acao.push(j); else if (Array.isArray(j)) o.quiz = j; ok = true; break } catch (e) { } }
      t = ok ? t.slice(0, k) + t.slice(f + 2) : t.slice(0, k);
    }
    o.abrir = o.abrir.filter(x => lugares().some(l => l[0] === x.h)).slice(0, 3); o.acao = o.acao.filter(rotulo).slice(0, 4);
    if (o.quiz) o.quiz = o.quiz.filter(q => q && typeof q.q === "string" && Array.isArray(q.o) && q.o.length > 1 && q.o.length < 7 && q.o[+q.a] != null).slice(0, 8);
    o.t = t.replace(/\n{3,}/g, "\n\n").trim(); return o;
  }
  const arr = (v, n) => Array.isArray(v) ? v.map(x => String(x).trim().slice(0, 40)).filter(Boolean).slice(0, n) : [], dt = d => /^\d{4}-\d\d-\d\d$/.test(d || "") && !isNaN(new Date(d)) ? new Date(d + "T12:00").toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" }) : "";
  const REP = { d: "todo dia", u: "dias úteis", w: "toda semana", m: "todo mês" }, din = v => (+v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  function rotulo(a) {   // [o que vai acontecer, detalhe]; null = pedido inválido
    if (!a || typeof a !== "object") return null; const t = String(a.t || "").trim().slice(0, 120);
    if (a.tipo === "tarefa" && t) return ["Criar tarefa", t + (dt(a.due) ? " · " + dt(a.due) : "") + (REP[a.rp] ? " · " + REP[a.rp] : "")];
    if ((a.tipo === "gasto" || a.tipo === "entrada") && t && +a.v > 0) return [a.tipo === "gasto" ? "Anotar gasto" : "Anotar entrada", `${t} · ${din(a.v)}`];
    if (a.tipo === "meta" && t) return ["Criar meta", t]; if (a.tipo === "habito" && t) return ["Criar hábito", t]; if (a.tipo === "doc" && a.texto) return ["Criar documento", t || "Documento"];
    if (a.tipo === "tierlist" && arr(a.itens, 80).length > 1) return ["Criar tier list", `${t || "Tier list"} · ${arr(a.itens, 80).length} itens`]; if (a.tipo === "sorteio" && arr(a.nomes, 100).length > 1) return ["Abrir sorteio", `${arr(a.nomes, 100).length} nomes`]; if (a.tipo === "campeonato" && arr(a.nomes, 64).length > 1) return ["Preparar campeonato", `${t || "Campeonato"} · ${arr(a.nomes, 64).length} participantes`]; return null;
  }
  const FERR = { tarefa: "plano", gasto: "plano", entrada: "plano", meta: "plano", habito: "plano", doc: "docs", tierlist: "tierlist", sorteio: "sorteio", campeonato: "camp" };
  function faz(a) { if (!rotulo(a) || eu() === "x") return; const id = FERR[a.tipo]; if (cel()) abre(false); pkRecado(id, { ...a, itens: arr(a.itens, 80), nomes: arr(a.nomes, 100) }) }

  /* ---------- ler dados da própria pessoa: só com permissão ---------- */
  const CATS = { agenda: ["suas tarefas, metas e agenda", /\b(minha|meu|meus|minhas|tenho|preciso)\b.*\b(tarefas?|agenda|compromissos?|metas?|habitos?|rotina|planejamento)\b|\bo que (eu )?tenho (para|pra) fazer\b/], gastos: ["seus gastos do mês", /\b(meus? gastos?|gastei|minhas? (contas?|despesas?|financas)|meu orcamento|sobra(r|ndo)? (do|no) mes)\b/], saldo: ["seu saldo no Enzola Bank", /\b(meu saldo|quant[ao]s? (moedas?|coins?|tenho de saldo)|meu dinheiro no bank)\b/], jogos: ["sua biblioteca de jogos", /\b(meus jogos|minha biblioteca|o que (eu )?(jogo|jogar)( hoje| agora)?\b|qual jogo (eu )?jogo|minhas notas de jogos|jogos que (eu )?(zerei|tenho))/], camp: ["a tabela do seu campeonato", /\b(meu campeonato|tabela do (meu )?campeonato|quem (esta|ta) (ganhando|em primeiro) (no|do) campeonato|classificacao do campeonato)\b/] };
  if (window.IAG) Object.assign(CATS, IAG.CATS);
  const quais = q => { const n = semAc(q); return Object.keys(CATS).filter(k => CATS[k][1].test(n)) };
  async function dados(cs, q) {
    const o = []; let pl = null; const plano = async () => { if (pl) return pl; try { pl = JSON.parse(localStorage.getItem("plano:" + eu())) } catch (e) { } if (!pl) { const r = await sb.from("game_saves").select("data").eq("user_id", eu()).eq("game", "plano").maybeSingle().then(x => x, () => ({})); pl = r.data && r.data.data } return pl = pl || {} };
    for (const c of cs) try {
      if (window.IAG && IAG.CATS[c]) { const x = await Promise.race([IAG.dados(c, q), new Promise(z => setTimeout(z, 6000, ""))]); if (x) o.push(x); continue }
      if (c === "agenda") { const p = await plano(), ag = typeof agAgenda === "function" ? agAgenda() : {}, h = new Date().toLocaleDateString("sv-SE"); o.push("TAREFAS PENDENTES:\n" + ((p.tasks || []).filter(t => !t.done).slice(0, 40).map(t => `- ${t.t}${t.due ? ` (até ${t.due})` : ""}`).join("\n") || "nenhuma") + "\nMETAS: " + ((p.goals || []).filter(g => !g.done).map(g => g.t).slice(0, 15).join("; ") || "nenhuma") + "\nHÁBITOS: " + ((p.habits || []).map(x => x.n).slice(0, 15).join("; ") || "nenhum") + "\nAGENDA: " + (Object.entries(ag).filter(([d]) => d >= h).sort().slice(0, 20).map(([d, l]) => `${d}: ${[].concat(l).join(", ")}`).join("; ") || "vazia")) }
      if (c === "gastos") { const p = await plano(), k = new Date().toLocaleDateString("sv-SE").slice(0, 7), I = [...((p.money || {})[k] || {}).items || [], ...(p.rec || []).filter(r => (!r.from || r.from <= k) && (!r.to || r.to >= k))]; o.push(`DINHEIRO DE ${k}:\n` + (I.slice(0, 60).map(i => `- ${i.type === "in" ? "entrada" : "gasto"}: ${i.t}, ${din(i.v)}, ${i.cat || ""}`).join("\n") || "nada anotado")) }
      if (c === "saldo") { const r = await sb.rpc("bank_summary"), w = r.data && r.data.wallet; if (w) o.push(`ENZOLA BANK: saldo ${w.coins} moedas; entrou no mês ${r.data.month_in}; saiu no mês ${r.data.month_out}; cripto ${w.crypto || 0} ENZ`) }
      if (c === "jogos") o.push("BIBLIOTECA (nome, situação, nota, horas):\n" + ((typeof games !== "undefined" ? games : []).slice(0, 150).map(g => `- ${g.name}, ${g.wishlist ? "desejo" : g.status}${g.rating ? `, nota ${g.rating}` : ""}${g.hours ? `, ${g.hours} h` : ""}${g.genre ? `, ${g.genre}` : ""}`).join("\n") || "vazia"));
      if (c === "camp") { await pkNeed("util"); await pkNeed("camp"); const x = PK.camp.resumoIA && PK.camp.resumoIA(); o.push(x || "CAMPEONATO: nenhum") }
    } catch (e) { }
    return o.join("\n\n").slice(0, 9000);
  }

  /* ---------- mandar ---------- */
  const TRISTE = /\b(me matar|suicid|quero morrer|nao quero mais viver|sumir de vez|me machucar|me cortar|automutila|acabar com (a minha vida|tudo)|sem vontade de viver)/;
  async function manda(q, op = {}) {
    q = String(q || "").trim(); const foto = op.foto || st.foto; if (!q && foto) q = "O que tem nesta foto?"; if (!q || st.ped) return; carrega(); const cv = st.cv, dono = eu();
    let u = op.de; if (u) { delete u.nr } else { u = { r: "user", c: q.slice(0, 4000) }; if (foto) u.img = 1; cv.msgs.push(u); st.foto = null }
    if (foto) u._foto = foto; st.tela = "";
    const c = !foto && !op.de && conta(q); if (c) { cv.msgs.push({ r: "assistant", c }); guarda(cv); pinta(); return sobePergunta() }
    const cs = foto || op.semDados ? [] : quais(q); if (cs.length && !st.cfg.dados && !op.dados && dono !== "x") { u.nr = 1; cv.msgs.push({ r: "assistant", c: "", pede: cs, u }); pinta(); return sobePergunta() }
    const m = { r: "assistant", c: "", vai: 1, j: st.cfg.jeito }, ctl = new AbortController(), ped = st.ped = { c: ctl, m, u, cv, t: 0 }; cv.msgs.push(m); pinta(); sobePergunta(); const vivo = () => st.ped === ped && dono === eu();
    let cod = "", mudo = false; const bate = ms => { clearTimeout(ped.t); ped.t = setTimeout(() => { mudo = true; ctl.abort() }, ms) }; bate(50000);
    try {
      const d = cs.length ? await dados(cs, q) : ""; if (!vivo()) return;
      const hist = cv.msgs.filter(x => x !== m && x.c && !x.erro && !x.pede && (!x.nr || x === u)).slice(-14).map(x => ({ role: x.r, content: parte(x.c).t || x.c }));
      const r = await chama({ messages: hist, v2: 1, aos_poucos: 1, mapa: mapa(), guia: window.IAG ? IAG.guia(q, (cv.msgs.filter(m => m.r === "user" && m !== u).pop() || {}).c) : undefined, jeito: st.cfg.jeito, nome: typeof profile !== "undefined" && profile && profile.nickname || "", tela: tela(), dados: d || undefined, aula: st.aula || undefined, foto: u._foto && u._foto.b64, pesquisar: op.rede || st.rede || undefined }, ctl.signal);
      if (/ndjson/.test(r.headers.get("content-type") || "")) {
        const rd = r.body.getReader(), dec = new TextDecoder(); let b = "";
        for (; ;) { const { done, value } = await rd.read(); if (!vivo()) return; bate(30000); b += done ? "" : dec.decode(value, { stream: true }); let i; while ((i = b.indexOf("\n")) >= 0) { const l = b.slice(0, i); b = b.slice(i + 1); if (!l) continue; const o = JSON.parse(l); if (o.t) { m.c += o.t; aosPoucos(m) } if (o.fim) { if (o.fontes && o.fontes.length) m.f = o.fontes; if (o.corte) m.x = 1; if (o.resta != null) st.resta = o.resta } } if (done) break }
      } else { const o = await r.json(); m.c = o.text || ""; if (o.fontes && o.fontes.length) m.f = o.fontes; if (o.corte) m.x = 1; if (o.resta != null) st.resta = o.resta }
      if (!m.c.trim()) cod = "falha";
    } catch (e) { cod = mudo ? "tempo" : e && e.code || (navigator.onLine === false ? "rede" : "falha") }
    if (!vivo()) return; clearTimeout(ped.t); st.ped = null; delete m.vai; delete u._foto; st.rede = false;
    if (cod) { if (m.c) m.x = 1; else { Object.assign(m, { c: ERRO[cod] || ERRO.falha, erro: cod }); u.nr = 1; if (["falha", "sem_chave", "rede", "tempo", "limite_dia", "limite_site"].includes(cod)) { const l = achaLugar(q); if (l.length) m.ac = l } } if (foto) m.foto = foto }
    if (TRISTE.test(semAc(q))) m.cvv = 1;
    guarda(cv); pinta(true); avisa(m); if (st.cfg.voz && !cod) fala(m);
  }
  function refaz() { const L = st.cv.msgs; if (st.ped) return; let i = L.length - 1; while (i >= 0 && L[i].r !== "user") i--; if (i < 0) return; const u = L[i], a = L[i + 1]; L.length = i + 1; manda(u.c, { de: u, foto: a && a.foto, dados: a && a.pode, semDados: a && a.sem }) }
  const avisa = m => { const l = $$1(".ia-aviso", root); if (l) l.textContent = m.erro ? m.c : `${JEITOS[st.cfg.jeito][0]} respondeu: ${limpo(m.c).slice(0, 400)}` };
  const limpo = s => parte(s).t.replace(/```[\s\S]*?```/g, " ").replace(/[*_#`>|]/g, "").replace(/\[(\d)\]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[ \t]+/g, " ").trim();
  function fala(m) { if (!window.speechSynthesis) return; const S = speechSynthesis; if (S.speaking) { S.cancel(); if (st.fala === m) { st.fala = null; return } } const f = new SpeechSynthesisUtterance(limpo(m.c).slice(0, 3000)); f.lang = "pt-BR"; const v = S.getVoices().find(x => /pt.BR/i.test(x.lang)); if (v) f.voice = v; f.onend = () => { st.fala = null }; st.fala = m; S.speak(f) }

  /* ---------- tela ---------- */
  function build() {
    root = document.createElement("div"); root.id = "ia-root";
    root.innerHTML = `<button class="ia-fab" type="button" aria-label="Conversar com a IA do Enzola" aria-expanded="false"><span class="ia-av"><img src="ia-enzola.webp" alt="" draggable="false"></span><span class="ia-tip">Precisa de ajuda?</span></button>
<section class="ia-pan" hidden role="dialog" aria-label="Conversa com a IA do Enzola"><header class="ia-top"></header><div class="ia-log" tabindex="-1"></div><div class="ia-baixo"></div><div class="ia-aviso" role="status" aria-live="polite"></div></section>`;
    document.body.appendChild(root); $$1(".ia-fab", root).onclick = () => abre(!st.on);
    root.addEventListener("click", clique); root.addEventListener("input", e => { if (e.target.id === "ia-in") cresce(); if (e.target.id === "ia-bq") { st.busca = e.target.value; const l = $$1(".ia-hl", root); if (l) l.innerHTML = listaHTML() } });
    root.addEventListener("change", e => { const t = e.target; if (t.dataset.iaCfg) { st.cfg[t.dataset.iaCfg] = t.checked; lsS("cfg", st.cfg); if (t.dataset.iaCfg === "nuvem" && t.checked) st.lista.forEach(c => { if (!c.n) sobe(c) }) } });
    root.addEventListener("submit", e => { e.preventDefault(); envia() });
    root.addEventListener("keydown", e => { if (e.target.id === "ia-in" && e.key === "Enter" && !e.shiftKey && !e.isComposing && !dedo()) { e.preventDefault(); envia() } });
    document.addEventListener("keydown", e => { if (e.key !== "Escape" || !st.on || document.body.classList.contains("noscroll")) return; if (st.tela) { st.tela = ""; pinta() } else abre(false) });
    addEventListener("hashchange", () => { if (st.on && cel()) abre(false) });
    const vv = window.visualViewport; if (vv) { const m = () => { if (!st.on || !cel()) { root.style.removeProperty("--ia-h"); root.style.removeProperty("--ia-t"); return } root.style.setProperty("--ia-h", vv.height + "px"); root.style.setProperty("--ia-t", vv.offsetTop + "px") }; vv.addEventListener("resize", m); vv.addEventListener("scroll", m); root._vv = m }
    // o balão "Precisa de ajuda?" aparece só nas primeiras visitas (e nunca por cima de um jogo)
    let seen = 0; try { seen = +localStorage.getItem("ia-tip") || 0 } catch (e) { }
    if (seen < 2) { try { localStorage.setItem("ia-tip", String(seen + 1)) } catch (e) { } setTimeout(() => { const ib = document.getElementById("install-bar"); if (!document.body.dataset.arGame && !(ib && !ib.hidden) && !document.body.classList.contains("noscroll")) root.classList.add("tip") }, 3000); setTimeout(() => root.classList.remove("tip"), 7500) }
  }
  function abre(v) {
    if (!root) return; st.on = v; const p = $$1(".ia-pan", root); p.hidden = !v; root.classList.toggle("on", v); document.documentElement.classList.toggle("ia-aberta", v); $$1(".ia-fab", root).setAttribute("aria-expanded", v); p.setAttribute("aria-modal", v && cel());
    if (!v) { if (window.speechSynthesis) speechSynthesis.cancel(); paraVoz(); if (root._vv) root._vv(); const f = st.volta; st.volta = null; if (f && f.isConnected) f.focus({ preventScroll: true }); return }
    st.volta = document.activeElement; carrega(); st.tela = ""; if (root._vv) root._vv(); pinta(); fim(); puxa(); try { localStorage.setItem("ia-tip", "9") } catch (e) { } if (!dedo()) setTimeout(() => { const i = $$1("#ia-in", root); if (i) i.focus({ preventScroll: true }) }, 50);
  }
  const fim = () => { const l = $$1(".ia-log", root); if (l) l.scrollTop = l.scrollHeight };
  /* a pergunta sobe para o topo e a resposta começa logo abaixo: dá para ler desde o começo */
  const sobePergunta = () => { const l = $$1(".ia-log", root), u = [...l.querySelectorAll(".ia-m.me")].pop(); if (u) l.scrollTop = u.offsetTop - 10 };
  function topo() {
    const j = JEITOS[st.cfg.jeito], T = { hist: "Conversas", cfg: "Personagem e opções" }[st.tela];
    $$1(".ia-top", root).innerHTML = T ? `<button type="button" class="ia-b" data-ia="volta" aria-label="Voltar para a conversa">${I("back")}</button><b class="ia-tt">${T}</b>` : `<button type="button" class="ia-quem" data-ia="cfg" aria-label="${E(j[0])}. Trocar personagem e opções"><span class="ia-av"><img src="${j[1]()}" alt=""></span><span><b>${E(j[0])}</b><small>${st.resta != null && st.resta <= 15 ? `Restam ${st.resta} hoje` : "IA do site"}</small></span></button><button type="button" class="ia-b" data-ia="hist" aria-label="Conversas anteriores" title="Conversas anteriores">${IC.hist}</button><button type="button" class="ia-b" data-ia="nova" aria-label="Nova conversa" title="Nova conversa">${IC.nova}</button>`;
    $$1(".ia-top", root).insertAdjacentHTML("beforeend", `<button type="button" class="ia-b" data-ia="fecha" aria-label="Fechar" title="Fechar">${I("x")}</button>`);
  }
  const listaHTML = () => { const n = semAc(st.busca), L = st.lista.filter(c => !n || semAc(c.titulo).includes(n) || c.msgs.some(m => semAc(m.c).includes(n))); return L.length ? L.map(c => `<div class="ia-hi${c === st.cv ? " on" : ""}"><button type="button" data-ia-cv="${c.id}"><b>${E(c.titulo || "Conversa")}</b><small>${new Date(c.at).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}</small></button><button type="button" class="ia-b" data-ia-del="${c.id}" aria-label="Apagar a conversa ${E(c.titulo)}">${I("trash")}</button></div>`).join("") : `<p class="ia-vz">${n ? "Nada encontrado." : "Suas conversas aparecem aqui."}</p>` };
  const sw = (k, t, d) => `<label class="ia-sw"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" role="switch" data-ia-cfg="${k}"${st.cfg[k] ? " checked" : ""}></label>`;
  function msgHTML(m, i, ult) {
    if (m.r === "user") return `<div class="ia-m me"><div class="ia-tx">${m.img ? `<span class="ia-ft">${IC.foto} Foto</span>` : ""}${E(m.c).replace(/\n/g, "<br>")}</div></div>`;
    if (m.pede) return `<div class="ia-m bot"><div class="ia-tx"><p>Para responder, preciso ler ${E(m.pede.map(k => CATS[k][0]).join(" e "))}. Esses dados vão para o serviço de IA só nesta pergunta.</p></div>${ult ? `<div class="ia-bts"><button type="button" class="btn sm" data-ia="pode">Permitir agora</button><button type="button" class="btn ghost sm" data-ia="podes">Permitir sempre</button><button type="button" class="btn ghost sm" data-ia="naopode">Responder sem ler</button></div>` : ""}</div>`;
    if (m.vai && !m.c) return `<div class="ia-m bot vai"><div class="ia-tx"><span class="ia-dots" role="img" aria-label="Pensando"><i></i><i></i><i></i></span></div></div>`;
    const o = parte(m.c), abrir = [...o.abrir, ...(m.ac || [])];
    return `<div class="ia-m bot${m.erro ? " erro" : ""}${m.vai ? " vai" : ""}" data-i="${i}"><div class="ia-tx">${md(o.t || (m.vai ? "" : "Pronto."), m.f)}</div>${m.cvv ? `<div class="ia-cvv"><b>Você não precisa passar por isso sem ajuda.</b><span>O CVV conversa com você de graça, 24 horas, no telefone 188. Em emergência, ligue 192.</span><a class="btn sm" href="tel:188">Ligar para o 188</a></div>` : ""}
      ${m.vai ? "" : `${m.f ? `<div class="ia-fo">${m.f.slice(0, 5).map((f, k) => `<a href="${/^https?:/.test(f.u) ? E(f.u) : "#"}" target="_blank" rel="noopener noreferrer nofollow"><i>${k + 1}</i>${E(f.t)}</a>`).join("")}</div>` : ""}
      ${o.acao.length ? o.acao.map((a, k) => { const r = rotulo(a), f = m.ok && m.ok.includes(k); return `<div class="ia-ac"><span><b>${r[0]}</b><small>${E(r[1])}</small></span>${f ? `<em>Enviado</em>` : `<button type="button" class="btn sm" data-ia-faz="${i}|${k}">Confirmar</button>`}</div>` }).join("") : ""}
      ${o.quiz && o.quiz.length ? `<div class="ia-qz">${o.quiz.map((q, k) => { const s = (m.qz || {})[k]; return `<div><b>${k + 1}. ${inl(q.q)}</b>${q.o.map((x, n) => `<button type="button" data-ia-qz="${i}|${k}|${n}"${s != null ? " disabled" : ""} class="${s != null ? n === +q.a ? "c" : n === s ? "e" : "" : ""}">${inl(x)}</button>`).join("")}${s != null ? `<p role="status">${s === +q.a ? "Certo!" : "Quase."} ${inl(q.w || "")}</p>` : ""}</div>` }).join("")}</div>` : ""}
      ${abrir.length ? `<div class="ia-bts">${abrir.map(x => `<button type="button" class="btn ghost sm" data-ia-ir="${E(x.h)}">${E(x.n)}</button>`).join("")}</div>` : ""}
      ${m.erro ? ult && !["login", "convidado", "limite_dia", "limite_site", "sem_chave"].includes(m.erro) ? `<div class="ia-bts"><button type="button" class="btn sm" data-ia="refaz">Tentar de novo</button></div>` : "" : `<div class="ia-fer${ult ? " on" : ""}">${m.x && ult ? `<button type="button" class="ia-cont" data-ia="continua">Continuar</button>` : ""}<button type="button" data-ia="copia" aria-label="Copiar" title="Copiar">${IC.copia}</button>${window.speechSynthesis ? `<button type="button" data-ia="ouve" aria-label="Ouvir" title="Ouvir">${IC.som}</button>` : ""}<button type="button" data-ia="leva" aria-label="Compartilhar" title="Compartilhar">${IC.envia}</button>${ult ? `<button type="button" data-ia="refaz" aria-label="Responder de novo" title="Responder de novo">${IC.refaz}</button>` : ""}<button type="button" data-ia="bom" class="${m.v === 1 ? "on" : ""}" aria-pressed="${m.v === 1}" aria-label="Gostei" title="Gostei">${IC.bom}</button><button type="button" data-ia="ruim" class="${m.v === 0 ? "on" : ""}" aria-pressed="${m.v === 0}" aria-label="Não gostei" title="Não gostei">${IC.ruim}</button></div>`}`}</div>`;
  }
  function pinta(fica) {
    if (!root || !st.on) return; topo(); const log = $$1(".ia-log", root), bx = $$1(".ia-baixo", root), y = log.scrollTop, j = JEITOS[st.cfg.jeito]; log.dataset.t = st.tela;
    if (st.tela === "hist") { log.innerHTML = `<label class="ia-bs">${I("search")}<input id="ia-bq" type="search" placeholder="Buscar nas conversas" value="${E(st.busca)}" aria-label="Buscar nas conversas"></label><div class="ia-hl">${listaHTML()}</div>`; bx.innerHTML = ""; return }
    if (st.tela === "cfg") { log.innerHTML = `<h3>Com quem conversar</h3><div class="ia-js">${Object.entries(JEITOS).map(([k, v]) => `<button type="button" data-ia-j="${k}" aria-pressed="${st.cfg.jeito === k}"><img src="${v[1]()}" alt="" loading="lazy"><span>${E(v[0])}</span></button>`).join("")}</div><h3>Opções</h3>${sw("dados", "Ler meus dados quando eu perguntar", "Tarefas, gastos, saldo, jogos, campeonato, skins, missões, ranking e carreira no Manager. Desligado, eu pergunto antes de cada vez.")}${sw("nuvem", "Guardar conversas na nuvem", "Para abrir em outro aparelho. Só você vê.")}${window.speechSynthesis ? sw("voz", "Falar as respostas", "Lê em voz alta assim que responde.") : ""}<h3>Privacidade</h3><p class="ia-pv">A IA usa serviços gratuitos de outras empresas, como o Google. Elas podem usar o que você escreve para melhorar os produtos delas. Não envie senhas, documentos nem dados de outras pessoas.</p>${st.lista.length ? `<button type="button" class="btn ghost sm" data-ia="limpa">Apagar todas as conversas</button>` : ""}`; bx.innerHTML = ""; return }
    const L = st.cv.msgs; log.innerHTML = L.length ? L.map((m, i) => msgHTML(m, i, i === L.length - 1)).join("") : `<div class="ia-oi"><span class="ia-av"><img src="${j[1]()}" alt=""></span><p>${E(j[2])}</p><div>${sugestoes().map(s => `<button type="button" data-ia-s="${E(s)}">${E(s)}</button>`).join("")}</div></div>`;
    if (fica) log.scrollTop = y;
    const v = $$1("#ia-in", root), t = v ? v.value : st.rasc || "", foc = v && document.activeElement === v; if (!v || bx.dataset.k !== chave()) { bx.dataset.k = chave(); bx.innerHTML = campo(t); if (foc) { const n = $$1("#ia-in", root); n.focus({ preventScroll: true }); n.setSelectionRange(t.length, t.length) } cresce() }
  }
  const chave = () => [st.ped ? 1 : 0, st.foto ? st.foto.url.length : 0, st.rede ? 1 : 0, st.ouvindo ? 1 : 0, st.aula ? 1 : 0].join(), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const campo = t => `${st.foto || st.rede || st.aula ? `<div class="ia-chs">${st.aula ? `<span>Aula aberta<button type="button" data-ia="xaula" aria-label="Tirar a aula">${I("x")}</button></span>` : ""}${st.foto ? `<span><img src="${st.foto.url}" alt="Foto escolhida">Foto<button type="button" data-ia="xfoto" aria-label="Tirar a foto">${I("x")}</button></span>` : ""}${st.rede ? `<span>Pesquisar na internet<button type="button" data-ia="rede" aria-label="Não pesquisar">${I("x")}</button></span>` : ""}</div>` : ""}<form class="ia-f"><details class="ia-ma"><summary aria-label="Foto e pesquisa" title="Foto e pesquisa">${IC.mais}</summary><div><button type="button" data-ia="foto">${IC.foto}Enviar foto</button><button type="button" data-ia="rede">${IC.rede}Pesquisar na internet</button></div></details><textarea id="ia-in" rows="1" maxlength="4000" placeholder="${st.ouvindo ? "Pode falar…" : "Pergunte algo"}" aria-label="Sua mensagem" enterkeyhint="${dedo() ? "enter" : "send"}">${E(t)}</textarea>${SR ? `<button type="button" class="ia-vz2${st.ouvindo ? " on" : ""}" data-ia="voz" aria-pressed="${!!st.ouvindo}" aria-label="Falar em vez de digitar" title="Falar">${IC.voz}</button>` : ""}${st.ped ? `<button type="button" class="ia-go" data-ia="para" aria-label="Parar a resposta" title="Parar">${IC.para}</button>` : `<button class="ia-go" aria-label="Enviar" title="Enviar">${IC.manda}</button>`}</form><p class="ia-nota">A IA pode errar. Não envie senhas nem dados pessoais.</p>`;
  function cresce() { const i = $$1("#ia-in", root); if (!i) return; st.rasc = i.value; i.style.height = "auto"; i.style.height = Math.min(150, i.scrollHeight) + "px" }
  let qd = 0; function aosPoucos(m) { if (qd) return; qd = requestAnimationFrame(() => { qd = 0; if (!st.on || st.tela || st.cv.msgs[st.cv.msgs.length - 1] !== m || !m.vai) return; const n = [...root.querySelectorAll(".ia-m.bot")].pop(); if (n) n.querySelector(".ia-tx").innerHTML = md(parte(m.c).t, m.f) || "…" }) }
  function envia() { const i = $$1("#ia-in", root); if (!i || st.ped) return; const t = i.value; if (!t.trim() && !st.foto) return; i.value = st.rasc = ""; paraVoz(); manda(t) }
  async function escolheFoto() {
    if (conv()) return toast(ERRO.convidado); const f = (await pkPick("image/*"))[0]; if (!f) return;
    try { const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); const d = c.toDataURL("image/jpeg", .8); st.foto = { url: d, b64: d.split(",")[1] }; pinta(true); const i = $$1("#ia-in", root); if (i) i.focus() } catch (e) { toast("Não consegui abrir essa foto.") }
  }
  function paraVoz() { if (st.ouvindo) { const r = st.ouvindo; st.ouvindo = null; try { r.stop() } catch (e) { } if (st.on) pinta(true) } }
  function ouve() {
    if (st.ouvindo) return paraVoz(); const r = new SR(), i0 = ($$1("#ia-in", root) || {}).value || ""; r.lang = "pt-BR"; r.interimResults = true; r.continuous = false; st.ouvindo = r;
    r.onresult = e => { const i = $$1("#ia-in", root); if (i && st.ouvindo === r) { i.value = (i0 ? i0 + " " : "") + [...e.results].map(x => x[0].transcript).join(""); cresce() } }; r.onend = () => { if (st.ouvindo === r) { st.ouvindo = null; if (st.on) pinta(true) } }; r.onerror = e => { if (/not-allowed|service/.test(e.error)) toast("Libere o microfone no navegador para falar.") }; try { r.start(); pinta(true) } catch (e) { st.ouvindo = null }
  }
  const copia = t => navigator.clipboard.writeText(t).then(() => toast("Copiado."), () => toast("Não consegui copiar."));
  async function leva(m) {
    const t = limpo(m.c), i = st.cv.msgs.indexOf(m), q = i > 0 ? st.cv.msgs[i - 1].c : "", L = [`${JEITOS[m.j || "enzola"][0]} (IA)`, q ? "“" + q.slice(0, 160) + "”" : "", t].filter(Boolean).join("\n\n");
    if (eu() === "x" || conv()) return copia(t); await pkNeed("util"); modalShell(`<h2>Compartilhar resposta</h2><div class="tl-mn"><button data-iav="feed">Postar no feed</button><button data-iav="env">Enviar para amigo ou grupo</button><button data-iav="cop">Copiar texto</button></div>`);
    $$1("#modal .tl-mn").onclick = e => { const b = e.target.closest("[data-iav]"); if (!b) return; const a = b.dataset.iav; if (a === "cop") { closeModal(); return copia(t) } if (a === "env") return PKU.enviarTexto("resposta", L); closeModal(); abre(false); hmComTexto(L) };
  }
  async function clique(e) {
    let b; const q = s => (b = e.target.closest(s)), M = () => { const n = e.target.closest("[data-i]"); return n ? st.cv.msgs[+n.dataset.i] : null }, dt0 = $$1(".ia-ma[open]", root); if (dt0 && !e.target.closest(".ia-ma")) dt0.open = false;
    if (q("[data-ia-s]")) return manda(b.dataset.iaS); if (q("[data-ia-cv]")) return abreConv(b.dataset.iaCv); if (q("[data-ia-del]")) return apaga(b.dataset.iaDel);
    if (q("[data-ia-j]")) { st.cfg.jeito = b.dataset.iaJ; lsS("cfg", st.cfg); if (st.cv.msgs.length) { cancela(true); st.cv = nova() } st.tela = ""; return pinta() }
    if (q("[data-ia-ir]")) { if (cel()) abre(false); location.hash = "#" + b.dataset.iaIr; return }
    if (q("[data-ia-faz]")) { const [i, k] = b.dataset.iaFaz.split("|").map(Number), m = st.cv.msgs[i], a = parte(m.c).acao[k]; m.ok = (m.ok || []).concat(k); guarda(st.cv); pinta(true); return faz(a) }
    if (q("[data-ia-qz]")) { const [i, k, n] = b.dataset.iaQz.split("|").map(Number), m = st.cv.msgs[i]; m.qz = { ...(m.qz || {}), [k]: n }; return pinta(true) }
    if (!q("[data-ia]")) return; const a = b.dataset.ia, m = M();
    if (a === "fecha") abre(false); else if (a === "volta") { st.tela = ""; pinta(); fim() } else if (a === "hist") { st.tela = "hist"; st.busca = ""; pinta(); puxa() } else if (a === "cfg") { st.tela = "cfg"; pinta() }
    else if (a === "nova") { cancela(true); st.cv = nova(); st.foto = null; st.aula = ""; st.rasc = ""; const i = $$1("#ia-in", root); if (i) i.value = ""; pinta(); if (!dedo() && $$1("#ia-in", root)) $$1("#ia-in", root).focus() }
    else if (a === "limpa") { if (b.dataset.s) { cancela(true); const L = st.lista; st.lista = []; st.cv = nova(); lsS("c", []); st.tela = ""; pinta(); toast("Conversas apagadas."); if (L.length && typeof sb !== "undefined" && sb) sb.from("ia_conversas").delete().eq("user_id", eu()).then(() => { }, () => { }) } else { b.dataset.s = 1; b.textContent = "Toque de novo para apagar tudo" } }
    else if (a === "para") cancela(); else if (a === "refaz") refaz(); else if (a === "continua") manda("Continue de onde parou."); else if (a === "foto") escolheFoto(); else if (a === "xfoto") { st.foto = null; pinta(true) } else if (a === "xaula") { st.aula = ""; pinta(true) } else if (a === "rede") { st.rede = !st.rede; pinta(true) } else if (a === "voz") ouve();
    else if (a === "codigo") copia(b.nextElementSibling.textContent); else if (a === "copia") copia(limpo(m.c)); else if (a === "ouve") fala(m); else if (a === "leva") leva(m);
    else if (a === "bom" || a === "ruim") { const v = a === "bom" ? 1 : 0; if (m.v === v) return; const n = m.v == null; m.v = v; pinta(true); if (n && typeof sb !== "undefined" && sb) sb.rpc("ia_voto", { p_bom: !!v }).then(() => { }, () => { }); toast("Valeu pelo retorno.") }
    else if (a === "pode" || a === "podes" || a === "naopode") { const L = st.cv.msgs, x = L.pop(); if (a === "podes") { st.cfg.dados = true; lsS("cfg", st.cfg) } manda(x.u.c, { de: x.u, dados: a !== "naopode", semDados: a === "naopode" }) }
  }
  window.IAE = {
    abrir(t, o = {}) { if (!root) return; if (!st.on) abre(true); if (o.nova || o.aula) { cancela(true); st.cv = nova() } st.aula = o.aula ? String(o.aula).slice(0, 7000) : ""; st.tela = ""; pinta(); if (!t) return; if (o.enviar) return manda(t, { semDados: true }); const i = $$1("#ia-in", root); if (i) { i.value = t; cresce(); i.focus() } },
    pede, md: s => md(s), teste: { conta, parte, md, quais, manda, st },
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
