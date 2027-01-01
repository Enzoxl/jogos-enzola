/* Jogos Enzola — Árvore do Enzola (Minigames): plante uma sementinha, cuide todo dia e colha os frutos.
   9 tipos de árvore e 8 quintais. Cada quintal tem uma árvore e abre com o nível; o XP vem de cuidar bem.
   O tempo passa de verdade: simula() refaz, de meia em meia hora, tudo o que aconteceu desde a última visita (igual em qualquer
   aparelho, porque os sorteios saem da hora e da semente da árvore). Sem cuidado nenhum, a árvore morre em uns 4 dias.
   Visual: pinturas em arvore/ (q = quintal, t = miniatura, a = árvore, s = muda, b = broto, f = fruto, m = semente na escolha). Medidas da cena: 720×850, com y de -90 a 760.
   Cesta: os frutos colhidos compram adubo especial e enfeites. Amigos: cada um rega a árvore do outro uma vez por dia (aprender-1.sql).
   S.pz é a hora em que alguma árvore vai precisar de cuidado: hub.js usa para avisar.
   Salvo no aparelho e na conta (game_saves, jogo "arvore"). Moedas: fonte "arvore" (arvore.sql). Sons e perguntas: jogos-base.js. */
(function () {
  const H = 36e5, ETAPA = [0, 6, 30, 78, 144], NE = ["Sementinha", "Broto", "Muda", "Árvore jovem", "Árvore adulta"], MADURO = 14, CAI = 86;
  /* ---------- tipos: copa (lugar dos frutos), cor das folhas e fruto ---------- */
  const TIPO = {
    hipo: { n: "Árvore de hipopótamo", f: "hipopótamo", fs: "hipopótamos", c: "#36A075", k: "hipo" },
    picanha: { n: "Árvore de picanha", f: "picanha", fs: "picanhas", c: "#C04A2C", k: "larga" },
    dinheiro: { n: "Árvore de dinheiro", f: "nota", fs: "notas", c: "#33A56C", k: "redonda" },
    maca: { n: "Árvore de maçã", f: "maçã", fs: "maçãs", c: "#4CA644", k: "redonda" },
    mp40: { n: "Árvore de MP40", f: "MP40", fs: "MP40s", c: "#5F7434", k: "larga" },
    pizza: { n: "Árvore de pizza", f: "pizza", fs: "pizzas", c: "#8DAF2E", k: "tri" },
    peixe: { n: "Árvore de peixe", f: "peixe", fs: "peixes", c: "#1FA5BE", k: "larga" },
    sapato: { n: "Árvore de sapato", f: "sapato", fs: "sapatos", c: "#7B58D3", k: "redonda" },
    ovo: { n: "Árvore de ovo", f: "ovo", fs: "ovos", c: "#DFA233", k: "tri" },
  };
  const COPA = {
    redonda: [[222, 262], [312, 176], [410, 168], [505, 262], [362, 262], [276, 352], [448, 352], [196, 316], [528, 322]],
    hipo: [[226, 250], [312, 172], [412, 172], [500, 250], [362, 266], [272, 350], [450, 350], [184, 306], [540, 306]],
    larga: [[156, 282], [236, 236], [322, 196], [410, 200], [486, 240], [560, 284], [286, 306], [364, 290], [440, 310]],
    tri: [[358, 118], [318, 190], [408, 196], [276, 262], [442, 266], [358, 268], [226, 340], [492, 340], [356, 352]],
  };
  /* ---------- quintais: nível que abre e luzes que acendem de noite [x, y, tamanho, cor] ---------- */
  const QUINTAL = [
    { n: "Quintal de casa", nv: 1, l: [[84, 445, 52, "#FFD27A"], [186, 445, 52, "#FFD27A"]] },
    { n: "Jardim florido", nv: 3, l: [[176, 372, 60, "#FFC2DC"]] },
    { n: "Fazendinha", nv: 5, l: [[592, 408, 50, "#FFD27A"]] },
    { n: "Praia", nv: 8, l: [[470, 416, 44, "#FFE3A6"]] },
    { n: "Montanha", nv: 12, l: [] },
    { n: "Savana", nv: 16, l: [] },
    { n: "Floresta encantada", nv: 20, vag: 1, l: [[548, 570, 110, "#FF8AB8"], [110, 612, 90, "#8AD0FF"], [652, 700, 80, "#FFE07A"]] },
    { n: "Jardim nas nuvens", nv: 25, vag: 1, l: [[560, 350, 90, "#FFE9A6"]] },
  ];
  const CLIMA = { sol: ["sol", "Dia de sol", "Clima ótimo para a árvore."], nub: ["nub", "Nublado", "Pouco sol natural hoje."], chuva: ["chuva", "Chuva", "A chuva ajuda a regar. Cuidado para não encharcar."], calor: ["calor", "Calorão", "A terra seca bem mais rápido."], vento: ["vento", "Ventania", "Proteja a árvore, senão ela se machuca."], frio: ["frio", "Frio forte", "Cubra a árvore, senão ela se machuca."] };
  const NOITE = { sol: ["lua", "Noite limpa", "De noite não tem sol natural: use a luz quente se precisar."], nub: ["nub", "Noite nublada", "De noite não tem sol natural."], calor: ["calor", "Noite quente", "A terra seca bem mais rápido."] };
  const ICN = "agua,sol,adubo,saude,regar,luz,praga,mato,seco,poda,prot,conv,nub,chuva,calor,vento,frio,lua,cesta,trava".split(","), ico = (k, c = "") => { const i = ICN.indexOf(k); return `<i class="arv-i ${c}" style="background-position:${i % 5 * 25}% ${Math.floor(i / 5) / 3 * 100}%" aria-hidden="true"></i>` };

  /* ---------- enfeites: [nome, lugar, preço em frutos, x, y, largura] (arvore/e-*.webp; um por lugar em cada quintal) ---------- */
  const ENF = {
    cogu: ["Cogumelos", "frente, à esquerda", 6, 16, 575, 128], catavento: ["Catavento", "fundo, à esquerda", 8, 24, 424, 108], flam: ["Flamingo", "frente, à esquerda", 10, 22, 522, 116], passaro: ["Casinha de pássaro", "fundo, à esquerda", 12, 34, 410, 96], banco: ["Banco de praça", "frente, à direita", 15, 540, 628, 170],
    poste: ["Lampião", "fundo, à esquerda", 18, 36, 384, 98], lago: ["Laguinho", "frente, à direita", 22, 508, 640, 206], luzes: ["Varal de luzes", "no alto", 26, 0, -6, 720], fonte: ["Fonte", "fundo, à direita", 32, 560, 448, 150], estatua: ["Estátua do Enzola", "fundo, à direita", 45, 568, 402, 142] };
  const ADE = 4, cestaN = () => Math.max(0, Object.values(S.tot).reduce((a, b) => a + b, 0) - (S.gas || 0));

  /* ---------- estado ---------- */
  const zero = () => ({ v: 1, ts: 0, xp: 0, q: QUINTAL.map(() => null), tot: {}, pend: 0, perd: 0, vis: 0, ob: {}, our: 0, cui: 0, plt: 0, adu: 0, jun: 0, gas: 0, enfT: {}, enf: {}, pz: 0 });
  let S = zero(), dono = null, el0 = null, at = 0, tela = "", tm = 0, sT = 0, lidoEm = 0, fxT = 0, fala = null, escolha = null, pagando = false;
  const K = () => "arvore:" + (user ? user.id : "x"), rnd = (a, b) => { let n = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296 };
  const arruma = d => { const z = zero(); if (!d || typeof d !== "object") return z; const r = { ...z, ...d }; r.q = QUINTAL.map((_, i) => { const t = Array.isArray(d.q) && d.q[i]; return t && TIPO[t.k] ? { fr: [], log: [], ...t } : null }); r.tot = d.tot && typeof d.tot === "object" ? d.tot : {}; for (const k of ["ob", "enfT", "enf"]) r[k] = d[k] && typeof d[k] === "object" ? d[k] : {}; return r };
  async function abre() {
    if (dono !== K()) { dono = K(); lidoEm = 0; let d = null; try { d = JSON.parse(localStorage.getItem(dono) || "null") } catch (e) { } S = arruma(d) }
    if (user && sb && Date.now() - lidoEm > 6e4 && !sT) { const k = dono; try { const r = await Promise.race([sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "arvore").maybeSingle(), new Promise(z => setTimeout(() => z({ error: 1 }), 3500))]); if (!r.error) { lidoEm = Date.now(); if (k === K() && r.data && r.data.data && (r.data.data.ts || 0) > (S.ts || 0)) S = arruma(r.data.data) } } catch (e) { } }
  }
  const nuvem = () => { clearTimeout(sT); sT = 0; if (user && sb && dono === K()) sb.from("game_saves").upsert({ user_id: user.id, game: "arvore", data: S, updated_at: new Date().toISOString() }).then(() => { }, () => { }) };
  const local = () => { prev(); try { localStorage.setItem(dono, JSON.stringify(S)) } catch (e) { } };
  const salva = () => { S.ts = Date.now(); prev(1); local(); clearTimeout(sT); sT = setTimeout(nuvem, 1500) };
  addEventListener("pagehide", () => { if (sT) nuvem() });

  /* quando alguma árvore vai precisar de cuidado, olhando até 4 dias para a frente */
  let prevT = 0; function prev(ja) {
    if (!ja && Date.now() - prevT < 3e4) return; prevT = Date.now(); const real = S, t0 = Date.now(); let pz = 0; S = { ...real, xp: 0, perd: 0 };
    try { for (const T0 of real.q) { if (!T0 || T0.morta) continue; const T = { ...T0, fr: T0.fr.map(f => [...f]), log: [] }; let t = t0, n = 0; while (!pede(T, t) && !T.morta && n++ < 96) { passo(T, 1, t); t += H } if (n <= 96 && (!pz || t < pz)) pz = t } } catch (e) { } S = real; S.pz = pz;
  }

  /* ---------- níveis ---------- */
  const custo = n => 60 + (n - 1) * 35, nivel = xp => { let n = 1, r = xp; while (r >= custo(n) && n < 99) { r -= custo(n); n++ } return { n, r: Math.floor(r), de: custo(n) } };
  const aberto = i => nivel(S.xp).n >= QUINTAL[i].nv;
  function ganha(x) { if (x <= 0) return; const a = nivel(S.xp).n; S.xp += x; avisaNivel(a) }
  function avisaNivel(a) { const b = nivel(S.xp).n; if (b <= a) return; const q = QUINTAL.find(z => z.nv > a && z.nv <= b); som("fim"); toast(q ? `Nível ${b}! Liberou: ${q.n}` : `Nível ${b}!`); try { if (q && typeof confetti === "function") confetti() } catch (e) { } }

  /* ---------- tempo ---------- */
  const clima = t => { const r = rnd(Math.floor((t - 3 * H) / 864e5), 77); return r < .4 ? "sol" : r < .58 ? "nub" : r < .76 ? "chuva" : r < .88 ? "calor" : r < .95 ? "vento" : "frio" };
  const noite = t => { const h = new Date(t).getHours(); return h < 6 || h >= 18 };
  const etapa = g => { let e = 0; while (e < 4 && g >= ETAPA[e + 1]) e++; return e };
  const anota = (T, t, m) => { T.log.unshift([t, m]); T.log.length = Math.min(T.log.length, 8) };
  const sat = (v, m) => Math.max(0, Math.min(1, v / m));
  const qual = T => Math.min(sat(T.agua, 35), .25 + .75 * sat(T.sol, 30)) * (.4 + .6 * sat(T.adubo, 25)) * (1 - .12 * T.praga) * (1 - .06 * T.mato) * (1 - .05 * T.galho) * (T.agua > 104 || T.sol > 104 || T.adubo > 104 ? .4 : 1);
  const semProt = (T, t) => { const c = clima(t); return (c === "vento" || c === "frio") && T.prot < t && etapa(T.g) > 0 ? c : "" };
  function passo(T, h, t) {   // h horas a partir de t
    const c = clima(t), dia = !noite(t), n = Math.floor(t / H), nova = n !== T.uh, e = etapa(T.g);
    T.agua -= h * (T.agua > 100 ? 4 : 2.3 * (c === "calor" ? 1.6 : 1)); if (c === "chuva" && T.agua < 100) T.agua = Math.min(100, T.agua + h * 3.4);
    T.sol -= h * (T.sol > 100 ? 5 : 1.6); if (dia && (c === "sol" || c === "calor") && T.sol < 100) T.sol = Math.min(100, T.sol + h * 1.5);
    T.adubo -= h * (T.adubo > 100 ? 4 : 1); T.agua = Math.max(0, T.agua); T.sol = Math.max(0, T.sol); T.adubo = Math.max(0, T.adubo);
    if (nova) { T.uh = n; const r = k => rnd(n + k * 9973, T.sem);
      if (e > 0 && T.praga < 4 && r(1) < .045) { T.praga++; anota(T, t, "Apareceu uma praga nas folhas.") }
      if (T.mato < 5 && r(2) < .05) T.mato++;
      if (e > 2 && T.galho < 3 && r(3) < .03) { T.galho++; anota(T, t, "Um galho secou.") }
      if (e === 4 && T.hp > 50 && T.fr.length < 9 && r(4) < (T.turbo > t ? .32 : .2) * qual(T)) { const liv = [...Array(9).keys()].filter(s => !T.fr.some(f => f[0] === s)); T.fr.push([liv[Math.floor(r(5) * liv.length)], t, r(6) < (T.turbo > t ? .15 : .05) ? 1 : 0]) }
      const n0 = T.fr.length; T.fr = T.fr.filter(f => t - f[1] < CAI * H); if (T.fr.length < n0) { S.perd += n0 - T.fr.length; anota(T, t, "Um fruto maduro caiu e se perdeu.") }
    }
    const D = [["sede", T.agua <= 0 ? 1.5 : T.agua < 12 ? .8 : 0], ["água demais", T.agua > 104 ? .9 : 0], ["falta de sol", T.sol < 10 ? .5 : 0], ["sol demais", T.sol > 104 ? .9 : 0], ["terra sem adubo", T.adubo <= 0 ? .3 : 0], ["adubo demais", T.adubo > 104 ? .9 : 0], ["pragas", T.praga * .15], ["mato em volta", T.mato * .05], ["galhos secos", T.galho * .05], [semProt(T, t) === "vento" ? "a ventania" : "o frio", semProt(T, t) ? .5 : 0]];
    const d = D.reduce((s, x) => s + x[1], 0), pior = D.reduce((a, b) => b[1] > a[1] ? b : a); T.hp = Math.max(0, Math.min(100, T.hp + h * (d > .12 ? -d : 1.6))); if (d > .12) T.causa = pior[0];
    if (T.hp <= 0) { T.morta = t; T.fr = []; anota(T, t, "A árvore morreu."); return }
    const q = qual(T); if (T.hp > 35) { T.g += h * q * (T.turbo > t ? 1.5 : 1); const e2 = etapa(T.g); if (e2 > e) { S.xp += 30; anota(T, t, `Virou ${NE[e2].toLowerCase()}!`) } } if (T.hp >= 80 && q > .8) S.xp += h * .9;
  }
  function roda(agora) { for (const T of S.q) { if (!T || T.morta) continue; if (agora < T.last) { T.last = agora; continue } let t = T.last, n = 0; while (t < agora && !T.morta && n++ < 6000) { const h = Math.min(.5, (agora - t) / H); passo(T, h, t); t += h * H } T.last = agora } }
  function simula(agora = Date.now()) {
    const a = nivel(S.xp).n; roda(agora); if (a !== nivel(S.xp).n) avisaNivel(a); local();
  }
  const planta = (k, nome) => ({ k, nome, sem: Math.floor(Math.random() * 1e9), nasc: Date.now(), last: Date.now(), uh: Math.floor(Date.now() / H), g: 0, agua: 25, sol: 45, adubo: 60, hp: 100, praga: 0, mato: 0, galho: 0, prot: 0, conv: 0, fr: [], log: [[Date.now(), "A sementinha foi plantada."]], cp: 0 });

  /* ---------- objetivos: [id, texto, meta, moedas, quanto já fez] ---------- */
  const colh = () => Object.values(S.tot).reduce((a, b) => a + b, 0), tipos = () => Object.keys(S.tot).filter(k => S.tot[k] > 0 && TIPO[k]).length;
  const OBJ = [["plt", "Plante a sua primeira árvore", 1, 5, () => S.plt], ["c5", "Colha 5 frutos", 5, 10, colh], ["cui", "Cuide das árvores 30 vezes", 30, 10, () => S.cui], ["adu", "Tenha uma árvore adulta", 1, 15, () => S.adu], ["our", "Colha um fruto dourado", 1, 15, () => S.our], ["n5", "Chegue ao nível 5", 5, 15, () => nivel(S.xp).n], ["jun", "Cuide de 3 árvores ao mesmo tempo", 3, 20, () => S.jun], ["c50", "Colha 50 frutos", 50, 25, colh], ["t4", "Colha 4 tipos de fruto", 4, 25, tipos], ["n12", "Chegue ao nível 12", 12, 30, () => nivel(S.xp).n], ["c200", "Colha 200 frutos", 200, 40, colh], ["t9", "Colha todos os 9 tipos de fruto", 9, 60, tipos]];
  function confere() { const t = colh(), V = S.q.filter(T => T && !T.morta); if (V.length || t) S.plt = Math.max(1, S.plt || 0); if (t || V.some(T => etapa(T.g) === 4)) S.adu = 1; S.jun = Math.max(S.jun || 0, V.length); let n = 0; for (const [id, x, m, c, f] of OBJ) if (!S.ob[id] && f() >= m) { S.ob[id] = 1; S.pend = Math.min(300, S.pend + c); n++; toast(`Objetivo cumprido: ${x}. +${c} moedas!`) } if (n) { som("fim"); return true } return false }
  const objLi = ([id, x, m, c, f]) => { const v = Math.min(m, f() || 0), ok = S.ob[id]; return `<li class="${ok ? "ok" : ""}"><span>${x}</span><b>${ok ? "Feito" : `${v}/${m}`}</b><i><u style="transform:scaleX(${ok ? 1 : v / m})"></u></i><small>${ok ? "" : `+${c} moedas`}</small></li>` };
  function objTela() { modalShell(`<h2>Objetivos do quintal</h2><p class="sub">${Object.keys(S.ob).length} de ${OBJ.length} cumpridos</p><ul class="arv-ob">${OBJ.map(objLi).join("")}</ul><p class="muted">As moedas entram até o limite de 60 por dia. O que passar fica guardado para o dia seguinte.</p>`, false) }

  /* ---------- desenho: camadas de imagem, para o balanço ficar leve no celular ---------- */
  const AR = "arvore/", px = x => (x / 7.2).toFixed(2) + "%", py = y => ((y + 90) / 8.5).toFixed(2) + "%", lado = (g, e) => (g - ETAPA[e]) / ((ETAPA[e + 1] || 1e9) - ETAPA[e]);
  const im = (src, x, y, w, cls = "", st = "") => `<img src="${AR}${src}.webp" alt="" decoding="sync" draggable="false" class="${cls}" style="left:${px(x)};top:${py(y)};width:${px(w)};${st}">`;
  const escala = (e, g) => e === 2 ? .62 + .4 * lado(g, 2) : e === 3 ? .58 + .24 * lado(g, 3) : e === 4 ? Math.min(1.05, .86 + (g - ETAPA[4]) / 2400) : .5;
  const emEsc = (s, x, y) => [360 + (x - 360) * s, 652 + (y - 652) * s], FLOR = `<svg viewBox="-20 -20 40 40" aria-hidden="true">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-10" rx="7" ry="10" fill="#fff" stroke="#F4B6CC" transform="rotate(${a})"/>`).join("")}<circle r="6" fill="#FFD24D"/></svg>`;
  function fruto(T, f, s, t) {
    const [sl, t0, ouro] = f, h = (t - t0) / H, m = h >= MADURO, [x, y] = emEsc(s, ...COPA[TIPO[T.k].k][sl]), w = 132 * s * (h < 4 ? .42 : m ? 1 : .4 + .55 * (h - 4) / 10), st = `left:${px(x)};top:${py(y)};width:${px(w)};--d:${-(sl * .43).toFixed(2)}s`;
    if (h < 4) return `<span class="arv-fr" style="${st}">${FLOR}</span>`; const g = `<img src="${AR}f-${T.k}.webp" alt="" draggable="false">`;
    return m ? `<button class="arv-fr pronto${ouro ? " ouro" : ""}" data-arv-fr="${sl}" style="${st}" aria-label="Colher ${TIPO[T.k].f}${ouro ? " dourado" : ""}">${g}</button>` : `<span class="arv-fr verde" style="${st}">${g}</span>`;
  }
  /* a planta em cada fase (T = árvore) */
  function planta2(T, t) {
    const e = etapa(T.g); if (T.morta) { if (e < 2) return im(e ? "b-" + T.k : "semente", e ? 290 : 334, e ? 560 : 612, e ? 140 : 52, "arv-seca"); const s = e === 2 ? .5 : escala(e, T.g); return im("seca", 360 - 300 * s, 652 - 652 * s, 600 * s) }
    if (e === 0) return im("semente", 328, 606 - T.g, 64); if (e === 1) { const w = 120 + 90 * lado(T.g, 1); return im("b-" + T.k, 360 - w / 2, 660 - w * .88, w) }
    const s = escala(e, T.g); return e === 2 ? im("s-" + T.k, 360 - 150 * s, 654 - 324 * s, 300 * s) : im("a-" + T.k, 360 - 300 * s, 655 - 655 * s, 600 * s) + T.fr.map(f => fruto(T, f, s, t)).join("");
  }
  const chuvisco = (n, cls) => `<div class="${cls}" aria-hidden="true">${Array.from({ length: n }, (_, j) => `<i style="left:${rnd(j, 8) * 100 | 0}%;animation-delay:${-(rnd(j, 9) * 3).toFixed(2)}s;--e:${(.6 + rnd(j, 14) * .8).toFixed(2)}"></i>`).join("")}</div>`;
  function cena(i, T, t, enf = S.enf[i] || []) {
    const Q = QUINTAL[i], c = clima(t), n = noite(t), e = T ? etapa(T.g) : 0, s = e < 2 ? .5 : escala(e, T ? T.g : 0), vivo = T && !T.morta, el = (x, y, r, cor, o) => `<span class="arv-luzinha" style="left:${px(x - r)};top:${py(y - r)};width:${px(2 * r)};--c:${cor};opacity:${o}"></span>`;
    const tq = (tp, k, x, y, w, ic2, l, st = "") => `<button class="arv-tq" data-arv-tq="${tp}" aria-label="${l}" style="left:${px(x)};top:${py(y)};--d:${-k * .3}s;--w:${w};${st}">${ico(ic2)}</button>`;
    let o = im("q" + i, 0, -90, 720, "arv-fundo") + (!n && (c === "sol" || c === "calor") ? `<span class="arv-solz" style="left:${px(620)};top:${py(104)}"></span>` : "");
    const N = [[90, 86, 210, 1], [500, 40, 250, 2], ...(c === "nub" || c === "chuva" ? [[250, 20, 330, 1], [560, 130, 230, 1], [-40, 170, 250, 2]] : [])]; if (i !== 6 || c === "chuva") o += N.map(([x, y, w, k], j) => im("n" + k, x, y, w, "arv-nuv", `animation-duration:${34 + j * 9}s;animation-delay:-${j * 7}s${n ? ";opacity:.35" : ""}`)).join("");
    if (c === "nub" || c === "chuva") o += `<div class="arv-veu ${c}"></div>`; else if (c === "calor" && !n) o += `<div class="arv-veu calor"></div>`; else if (c === "frio") o += `<div class="arv-veu frio"></div>`;
    if (n) o += `<div class="arv-noite"></div>${i === 6 ? "" : `<div class="arv-ceu" aria-hidden="true">${Array.from({ length: 34 }, (_, j) => `<i style="left:${rnd(j, 3) * 100 | 0}%;top:${rnd(j, 4) * 44 | 0}%;--e:${(.6 + rnd(j, 5)).toFixed(2)};animation-delay:-${(rnd(j, 6) * 4).toFixed(1)}s"></i>`).join("")}</div><span class="arv-lua" style="left:${px(110)};top:${py(96)}"></span>`}${Q.l.map(([x, y, r, k]) => el(x, y, r, k, .9)).join("")}`; else if (i === 6) o += Q.l.map(([x, y, r, k]) => el(x, y, r, k, .5)).join("");
    if (Q.vag) o += [[120, 380], [230, 440], [480, 400], [600, 330], [660, 470], [300, 250]].map(([x, y], j) => `<span class="arv-vag" style="left:${px(x)};top:${py(y)};animation-delay:-${j * .9}s"></span>`).join("");
    const E = enf.filter(k => ENF[k]); o += E.map(k => `${im("e-" + k, ENF[k][3], ENF[k][4], ENF[k][5], "arv-enf", n ? `filter:brightness(${k === "luzes" || k === "poste" ? .95 : .62})` : "")}${n && k === "poste" ? el(85, 436, 90, "#FFD27A", .95) : n && k === "luzes" ? [60, 180, 300, 420, 540, 660].map((x, j) => el(x, 84, 54, ["#FFE38A", "#FF9DB8", "#9BE8FF"][j % 3], .7)).join("") : ""}`).join("");
    if (!T) return o; const mo = Math.min(1, Math.max(0, T.agua / 70));
    o += `<span class="arv-molh" style="opacity:${(mo * .62).toFixed(2)}"></span>${T.agua > 104 ? `<span class="arv-poca"></span>` : ""}<span class="arv-somb" style="width:${px(e < 2 ? 90 : 420 * s)};opacity:${n ? .25 : .42}"></span>`;
    const f = [vivo && T.hp < 96 ? `saturate(${(.35 + .65 * T.hp / 100).toFixed(2)}) sepia(${(.5 - T.hp / 200).toFixed(2)})` : "", n ? "brightness(.66) saturate(.9)" : ""].filter(Boolean).join(" ");
    const prot = vivo && T.prot > t && e > 1 ? im("prot", 360 - 130 * s, 652 - 292 * s, 260 * s) : vivo && T.prot > t && e === 1 ? im("prot", 330, 560, 100) : "";
    o += `<div class="arv-bal${c === "vento" ? " forte" : ""}" style="${f ? `filter:${f};` : ""}animation-delay:-${(t / 1000 % 60).toFixed(1)}s">${planta2(T, t)}${prot}</div>`;
    if (vivo) {
      for (let j = 0; j < T.mato; j++) o += tq("mato", j, [214, 512, 262, 462, 178][j], [672, 676, 704, 706, 712][j], 12, "mato", "Arrancar mato");
      for (let j = 0; j < T.galho; j++) { const [x, y] = emEsc(s, [410, 316, 408][j], [500, 540, 584][j]); o += tq("galho", j, x, y, 13 * Math.max(.7, s), "seco", "Podar galho seco", j === 1 ? "--m:-1" : "") }
      for (let j = 0; j < T.praga; j++) { const [x, y] = e < 2 ? [[290, 640], [432, 640], [318, 590], [410, 588]][j] : e === 2 ? emEsc(s, ...[[330, 420], [430, 470], [292, 508], [390, 396]][j]) : emEsc(s, ...[[300, 230], [430, 300], [250, 320], [390, 170]][j]); o += tq("praga", j, x, y, 12, "praga", "Tirar praga") }
    }
    if (c === "chuva") o += chuvisco(44, "arv-chuva"); if (c === "frio") o += chuvisco(34, "arv-neve"); if (c === "vento") o += chuvisco(9, "arv-vento");
    return o + `<div id="arv-fx" aria-hidden="true"></div>`;
  }
  const iconeF = k => `<img src="${AR}f-${k}.webp" alt="" loading="lazy">`;

  /* ---------- telas ---------- */
  const som = k => { try { JB.som(k) } catch (e) { } }, dur = h => h < 1 ? "menos de 1 hora" : h < 24 ? `${Math.round(h)} h` : `${Math.round(h / 24)} dia${Math.round(h / 24) > 1 ? "s" : ""}`;
  const pede = (T, t) => T && !T.morta && (T.agua < 30 || T.sol < 22 || T.adubo < 15 || T.praga > 1 || T.hp < 55 || !!semProt(T, t) || T.agua > 104 || T.sol > 104 || T.adubo > 104), maduros = (T, t) => T ? T.fr.filter(f => t - f[1] >= MADURO * H).length : 0;
  function frase(T, t) {
    if (fala && Date.now() - fala.t < 4500) return fala.m; const e = etapa(T.g), sp = semProt(T, t);
    if (T.agua > 104) return "Glub glub… tem água demais aqui!"; if (T.sol > 104) return "Ai, tô ficando torrada!"; if (T.adubo > 104) return "Comi adubo demais, tô enjoada."; if (T.agua < 15) return "Água, por favor… tô secando!"; if (sp === "vento") return "Esse vento vai me derrubar!"; if (sp === "frio") return "Brrr! Me cobre, por favor!"; if (T.praga) return "Tem um bicho comendo as minhas folhas!"; if (T.sol < 22) return "Tá escuro aqui. Quero sol!"; if (T.agua < 35) return "Uma aguinha cairia bem."; if (T.galho) return "Esse galho seco tá me incomodando."; if (T.mato > 1) return "O mato tá roubando a minha comida!"; if (T.adubo < 22) return "Tô com fome de adubo.";
    if (maduros(T, t)) return `Olha que ${TIPO[T.k].fs}! Pode colher.`; return ["Quentinho aqui embaixo da terra.", "Olha as minhas folhinhas!", "Tô crescendo, viu?", "Logo logo eu dou fruto!", "Que dia bom para ser uma árvore."][e];
  }
  const barra = (n, v, i, ruim) => { const p = Math.min(100, v), c = v > 104 || v < 15 ? "#F0504F" : v < 35 ? "#F5A524" : ruim || "#35C46A"; return `<div class="arv-b" role="img" aria-label="${n}: ${Math.round(v)} por cento"><span>${i}</span><div><small>${n}<b>${v > 104 ? "demais!" : Math.round(p) + "%"}</b></small><i><u style="transform:scaleX(${p / 100});background:${c}"></u></i></div></div>` };
  const topo = () => { const L = nivel(S.xp), px = QUINTAL.find(q => q.nv > L.n); return `${JB.topo("hub", "Árvore do Enzola", `<button class="iconbtn" data-ar-how="arvore" aria-label="Como jogar">?</button><button class="iconbtn arv-bt" data-arv="cesta" aria-label="Minha cesta">${ico("cesta")}</button>`)}<div class="arv-at"><button data-arv="enfeites">Enfeites</button><button data-arv="amigos">Amigos${rec.length ? ` <b>${rec.length}</b>` : ""}</button><span>${ico("cesta")}<b>${cestaN()}</b> ${cestaN() === 1 ? "fruto" : "frutos"}</span></div><div class="arv-nv"><b>Nível ${L.n}</b><i><u style="transform:scaleX(${L.r / L.de})"></u></i><small>${L.r}/${L.de} XP${px ? ` · ${esc(px.n)} no nível ${px.nv}` : ""}</small></div>` };
  const nav = t => `<div class="arv-qs" role="tablist" aria-label="Quintais">${QUINTAL.map((q, i) => { const T = S.q[i], ok = aberto(i), av = !ok ? "trava" : !T ? "" : T.morta ? "seco" : maduros(T, t) ? "cesta" : pede(T, t) ? "alerta" : ""; return `<button role="tab" aria-selected="${i === at}" data-arv-q="${i}" class="${ok ? "" : "off"}"><em style="background-image:url(${AR}t${i}.webp)">${av === "alerta" ? `<b class="arv-al">!</b>` : av ? ico(av) : ""}</em><span>${esc(q.n)}<small>${!ok ? `Nível ${q.nv}` : T ? esc(T.nome) : "Vazio"}</small></span></button>` }).join("")}</div>`;
  function pinta(rola) {
    if (!el0 || !el0.isConnected) return; visto = null; const t = Date.now(), T = S.q[at], ok = aberto(at), Q = QUINTAL[at]; tela = "jogo";
    const qs = el0.querySelector(".arv-qs"), sx = qs ? qs.scrollLeft : 0; let b = "";
    if (!ok) b = `<div class="arv-cena arv-fechado"><div class="arv-tela">${cena(at, null, t)}</div><div class="arv-lock">${ico("trava", "g")}<h3>${esc(Q.n)}</h3><p>Abre no nível ${Q.nv}. Cuide bem das suas árvores para ganhar XP.</p></div></div>`;
    else if (!T) b = escolhe(Q);
    else {
      const e = etapa(T.g), cl = noite(t) && NOITE[clima(t)] || CLIMA[clima(t)], m = maduros(T, t), falta = e < 4 ? (ETAPA[e + 1] - T.g) : 0, pv = e < 4 ? (T.g - ETAPA[e]) / (ETAPA[e + 1] - ETAPA[e]) : 1, idade = Math.floor((t - T.nasc) / 864e5) + 1;
      b = `<div class="arv-cena"><div class="arv-tela" role="group" aria-label="${esc(T.nome)}, ${NE[e].toLowerCase()}">${cena(at, T, t)}</div><span class="arv-cl" title="${cl[2]}">${ico(cl[0])}${cl[1]}</span>${T.morta ? "" : `<p class="arv-fala" aria-live="polite">${esc(frase(T, t))}</p>`}</div>`;
      b += T.morta ? `<section class="arv-card arv-fim"><h3>${esc(T.nome)} morreu</h3><p>O que mais pesou foi: <b>${esc(T.causa || "falta de cuidado")}</b>. Ela viveu ${dur((T.morta - T.nasc) / H)}${T.cp ? ` e deu ${T.cp} ${T.cp === 1 ? TIPO[T.k].f : TIPO[T.k].fs}` : ""}.</p><p class="muted">Seu nível e sua cesta continuam com você.</p><button class="btn" data-arv="nova">Plantar de novo</button></section>`
        : `<section class="arv-card"><header><div><h3>${esc(T.nome)}</h3><small>${TIPO[T.k].n.replace("Árvore de ", "").replace(/^./, x => x.toUpperCase())} · ${NE[e].replace("Árvore ", "").toLowerCase()} · dia ${idade}</small></div>${m ? `<button class="btn sm" data-arv="colher">${ico("cesta")}Colher ${m}</button>` : ""}</header>
        <div class="arv-bs">${barra("Água", T.agua, ico("agua"))}${barra("Sol", T.sol, ico("sol"))}${barra("Adubo", T.adubo, ico("adubo"))}${barra("Saúde", T.hp, ico("saude"), "#F2618B")}</div>
        <div class="arv-cres"><i><u style="transform:scaleX(${pv})"></u></i><small>${e < 4 ? `Vira ${NE[e + 1].toLowerCase()} em ${dur(falta)}, se for bem cuidada` : T.fr.length ? `${T.fr.length} ${T.fr.length === 1 ? "fruto" : "frutos"} no pé${m ? `, ${m} no ponto` : ". Amadurece em umas 14 h"}` : "Bem cuidada, dá frutos ao longo do dia"}</small></div>
        <div class="arv-ac">${acoes(T, t).map(([id, i, n, s, x]) => `<button data-arv-do="${id}" class="${x || ""}">${ico(i)}<b>${n}</b><small>${s}</small></button>`).join("")}</div>
        ${obCard()}        ${T.log.length ? `<details class="arv-log"><summary>Diário da árvore</summary><ul>${T.log.map(([q, x]) => `<li>${esc(x)} <small>${rel(new Date(q).toISOString())}</small></li>`).join("")}</ul></details>` : ""}<button class="link arv-arr" data-arv="arrancar">Arrancar e plantar outra</button></section>`;
    }
    el0.innerHTML = `<div class="arv">${topo()}${nav(t)}<div class="arv-m">${b}</div>${user ? AK.strip("arvore") : ""}</div>`; const nq = el0.querySelector(".arv-qs"); nq.scrollLeft = sx; if (rola) { const s = nq.querySelector("[aria-selected=true]"); if (s) nq.scrollTo({ left: s.offsetLeft - nq.clientWidth / 2 + s.clientWidth / 2 }) }
  }
  const obCard = () => { const L = OBJ.filter(o => !S.ob[o[0]]).slice(0, 2); return `<section class="arv-obs"><header><b>Objetivos</b><button class="link" data-arv="obj">${Object.keys(S.ob).length}/${OBJ.length}, ver todos</button></header>${L.length ? `<ul class="arv-ob">${L.map(objLi).join("")}</ul>` : `<p class="muted">Você cumpriu todos. Parabéns!</p>`}</section>` };
  function acoes(T, t) {
    const n = v => v > 104 ? ["demais!", "nao"] : v >= 88 ? ["já está cheia", "ok"] : v < 35 ? ["precisa!", "quer"] : ["pode dar", ""], a = n(T.agua), s = n(T.sol), d = n(T.adubo), sp = semProt(T, t), cv = T.conv + 4 * H - t;
    const L = [["regar", "regar", "Regar", ...a], ["sol", noite(t) ? "luz" : "sol", noite(t) ? "Luz quente" : "Tomar sol", ...s], ["adubo", "adubo", "Adubar", ...d]]; s[0] === "já está cheia" && (L[1][3] = "já pegou bastante"); d[0] === "já está cheia" && (L[2][3] = "já tem bastante");
    L.push(["praga", "praga", "Tirar praga", T.praga ? `${T.praga} na planta` : "nenhuma", T.praga ? "quer" : "ok"], ["mato", "mato", "Arrancar mato", T.mato ? `${T.mato} em volta` : "nenhum", T.mato ? "quer" : "ok"], ["galho", "poda", "Podar", T.galho ? `${T.galho} seco${T.galho > 1 ? "s" : ""}` : etapa(T.g) < 3 ? "quando crescer" : "nenhum seco", T.galho ? "quer" : "ok"]);
    L.push(["prot", "prot", "Proteger", T.prot > t ? `por mais ${dur((T.prot - t) / H)}` : sp ? "precisa!" : "vento e frio", T.prot > t ? "ok" : sp ? "quer" : ""], ["conv", "conv", "Conversar", cv > 0 ? `daqui a ${dur(cv / H)}` : "ela gosta", cv > 0 ? "ok" : ""], ["especial", "adubo", "Adubo especial", T.turbo > t ? `por mais ${dur((T.turbo - t) / H)}` : `${ADE} frutos`, T.turbo > t ? "ok" : cestaN() >= ADE ? "esp" : ""]); return L;
  }
  function escolhe(Q) {
    const k = escolha; return `<section class="arv-card arv-esc"><h3>${k ? "Dê um nome" : "Escolha a sua sementinha"}</h3><p class="muted">${k ? `Vai nascer: ${TIPO[k].n.toLowerCase()}.` : `${esc(Q.n)}: cada quintal tem uma árvore. Ela leva uns 6 dias bem cuidada para dar frutos.`}</p>
      <div class="arv-tipos">${Object.keys(TIPO).map(x => `<button data-arv-k="${x}" aria-pressed="${k === x}"><img src="${AR}m-${x}.webp" alt="" loading="lazy"><b>${TIPO[x].n.replace("Árvore de ", "")}</b></button>`).join("")}</div>
      ${k ? `<div class="arv-nome"><input id="arv-nome" maxlength="20" placeholder="Nome da árvore" aria-label="Nome da árvore" autocomplete="off"><button class="btn" data-arv="plantar">Plantar</button></div>` : ""}</section>${S.plt ? `<section class="arv-card">${obCard()}</section>` : ""}`;
  }
  /* ---------- efeitos ---------- */
  const gotas = (n, f) => Array.from({ length: n }, (_, i) => `<i class="arv-gota" style="${f(i)}"></i>`).join("");
  const FX = {
    regar: `<div class="arv-reg">${ico("regar")}</div>${gotas(16, i => `left:${44 + i % 6 * 3.4}%;top:${36 + i % 3 * 3}%;animation-delay:${.25 + i * .06}s;--c:#7CCBFF`)}`,
    sol: `<div class="arv-raio"></div>`, adubo: `<div class="arv-reg">${ico("adubo")}</div>${gotas(18, i => `left:${40 + i * 1.6}%;top:${44 + i % 4 * 2}%;animation-delay:${.2 + i * .04}s;--c:${["#6B4326", "#A8713C", "#C9E06B"][i % 3]};border-radius:50%`)}`,
    prot: `<div class="arv-sobe" style="left:50%;top:58%">${ico("prot", "g")}</div>`, conv: [0, 1, 2, 3].map(i => `<div class="arv-sobe" style="left:${32 + i * 12}%;top:${56 - i % 2 * 6}%;animation-delay:${i * .12}s">${ico(i % 2 ? "saude" : "conv")}</div>`).join(""),
  };
  const mais = t => `<b class="arv-sobe xp" style="left:50%;top:50%">${t}</b>`;
  function fx(h) { const g = el0 && el0.querySelector("#arv-fx"); if (!g) return; const s = document.createElement("div"); s.innerHTML = h; g.append(s); fxT = Date.now() + 1500; setTimeout(() => s.remove(), 1700) }
  const diz = m => { fala = { m, t: Date.now() } };
  /* ---------- cuidar ---------- */
  function faz(a) {
    simula(); const T = S.q[at], t = Date.now(); if (!T || T.morta) return pinta(); let x = 0, f = FX[a] || "";
    const enche = (c, n, r) => { const v = T[c]; x = v < 85 ? Math.round((100 - v) * .12) + 1 : 0; T[c] = Math.min(135, v + n); if (T[c] > 104) { diz(r); som("nao") } else { diz(["Que delícia!", "Ahhh, obrigada!", "Bem na hora!"][Math.random() * 3 | 0]); som("parte") } };
    if (a === "regar") enche("agua", 30, "Chega! Vou me afogar!"); else if (a === "sol") enche("sol", 35, "Tá queimando! Chega de sol."); else if (a === "adubo") enche("adubo", 45, "Adubo demais queima a raiz!");
    else if (a === "praga" || a === "mato" || a === "galho") { if (!T[a]) { toast(a === "praga" ? "Nenhuma praga por aqui." : a === "mato" ? "Está limpinho em volta." : "Nenhum galho seco para podar."); return } T[a]--; x = { praga: 6, mato: 4, galho: 8 }[a]; diz({ praga: "Ufa, sai, bicho!", mato: "Agora respiro melhor.", galho: "Adorei o corte novo!" }[a]); som("poe") }
    else if (a === "prot") { const p = semProt(T, t); if (T.prot > t) { toast("Ela já está protegida."); return } T.prot = t + 24 * H; x = p ? 8 : 0; diz(p ? "Agora sim, segura firme!" : "Que cachecol bonito!"); som("poe") }
    else if (a === "conv") { if (T.conv + 4 * H > t) { toast("Ela está pensando no que você falou. Volte mais tarde."); return } T.conv = t; T.g += .5; x = 5; diz(["Você é a minha pessoa favorita.", "Conta mais! Plantas adoram fofoca.", "Se eu tivesse braços, te abraçava."][Math.random() * 3 | 0]); som("parte") }
    else if (a === "especial") { if (T.turbo > t) return toast("O adubo especial ainda está fazendo efeito."); if (cestaN() < ADE) return toast(`Você precisa de ${ADE} frutos na cesta.`); S.gas = (S.gas || 0) + ADE; T.turbo = t + 24 * H; T.adubo = Math.max(T.adubo, 90); x = 5; f = FX.adubo; anota(T, t, "Ganhou adubo especial."); diz("Uau! Que energia é essa?"); som("fim"); AK.add("esp") }
    S.cui = (S.cui || 0) + 1; AK.add("cui"); ganha(x); const ob = confere(); salva(); pinta(); fx(f + (x ? mais(`+${x} XP`) : "")); if (ob) paga();
  }
  function colhe(sl) {
    simula(); const T = S.q[at], t = Date.now(); if (!T || T.morta) return pinta(); const L = T.fr.filter(f => t - f[1] >= MADURO * H && (sl == null || f[0] === sl)); if (!L.length) return pinta(); AK.add("col", L.length); if (L.some(f => f[2])) AK.add("our");
    T.fr = T.fr.filter(f => !L.includes(f)); let m = 0; L.forEach(f => { m += f[2] ? 15 : 4; if (f[2]) S.our = (S.our || 0) + 1 }); T.cp += L.length; S.tot[T.k] = (S.tot[T.k] || 0) + L.length; S.pend = Math.min(300, S.pend + m); ganha(6 * L.length); confere(); som("acha"); diz(L.some(f => f[2]) ? "Era um fruto dourado!" : "Pode levar, eu faço mais!");
    if (typeof hubScore === "function") hubScore("arvore", colh()); AK.max("tip", tipos()); salva(); const E = L.map(f => el0.querySelector(`[data-arv-fr="${f[0]}"]`)).filter(Boolean).map(b => b.outerHTML.replace(/<(\/?)button/g, "<$1span").replace(/data-arv-fr="\d+"/, "").replace("pronto", "voa")).join(""); pinta(); fx(E + mais(`+${6 * L.length} XP`)); paga();
  }
  /* moedas: o que passar do limite do dia fica guardado para o próximo */
  async function paga() { if (pagando || !user || S.pend <= 0 || typeof mgEarn !== "function") return; pagando = true; const k = dono; try { for (let i = 0; i < 4 && S.pend > 0; i++) { const n = Math.min(20, S.pend), g = await mgEarn("arvore", n, "c" + Date.now() + i); if (k !== dono || !(g > 0)) break; S.pend -= Math.min(n, g); salva() } } catch (e) { } pagando = false }
  function cesta() { const n = Object.values(S.tot).reduce((a, b) => a + b, 0); modalShell(`<h2>Minha cesta</h2><p class="sub">${n ? `${n} ${n === 1 ? "fruto colhido" : "frutos colhidos"} até agora` : "Você ainda não colheu nada."}${S.gas ? `, ${cestaN()} para gastar` : ""}</p><div class="arv-ces">${Object.keys(TIPO).map(k => `<div class="${S.tot[k] ? "" : "off"}">${iconeF(k)}<b>${S.tot[k] || 0}</b><small>${TIPO[k].fs}</small></div>`).join("")}</div>${S.pend ? `<p class="muted">${S.pend} moedas esperando o limite de amanhã.</p>` : ""}<button class="btn ghost" data-arv-rk>Ranking de amigos</button>`, false) }

  /* ---------- enfeites ---------- */
  function enfeites() { const on = S.enf[at] || []; modalShell(`<h2>Enfeites</h2><p class="sub">${esc(QUINTAL[at].n)}. Você tem <b>${cestaN()}</b> ${cestaN() === 1 ? "fruto" : "frutos"} para gastar.</p><div class="arv-enfs">${Object.entries(ENF).map(([k, [n, l, p]]) => { const tem = S.enfT[k], us = on.includes(k); return `<button data-arv-enf="${k}" aria-pressed="${us}" class="${tem ? "" : cestaN() < p ? "caro" : "novo"}"><img src="${AR}e-${k}.webp" alt="" loading="lazy"><b>${n}</b><small>${us ? "No quintal" : tem ? "Guardado" : `${p} frutos`}</small><small>${l}</small></button>` }).join("")}</div><p class="muted">Comprou uma vez, pode usar em todos os quintais. Cabe um enfeite em cada lugar.</p>`, false) }
  function poeEnf(k) {
    const E = ENF[k]; if (!E || !aberto(at)) return toast("Este quintal ainda não abriu."); let L = S.enf[at] || [];
    if (!S.enfT[k]) { if (cestaN() < E[2]) { const f = E[2] - cestaN(); return toast(f === 1 ? "Falta 1 fruto para esse enfeite." : `Faltam ${f} frutos para esse enfeite.`) }; S.gas = (S.gas || 0) + E[2]; S.enfT[k] = 1; som("fim"); AK.add("enf") } else som("poe");
    L = L.includes(k) ? L.filter(x => x !== k) : [...L.filter(x => ENF[x] && ENF[x][1] !== E[1]), k]; S.enf = { ...S.enf, [at]: L }; salva(); pinta(); enfeites();
  }
  /* ---------- amigos: ver o quintal e regar uma vez por dia ---------- */
  let lista = null, visto = null, rec = [];
  const nomeA = id => esc(pName(pOf(id)));
  async function amigos() {
    tela = "amigos"; const cab = JB.topo("arv-volta", "Quintais dos amigos").replace(/data-[a-z-]+="?arv-volta"?/, 'data-arv="volta"'); el0.innerHTML = `<div class="arv">${cab}<div id="arv-ami"><p class="muted">Procurando os quintais…</p></div></div>`; const B = () => tela === "amigos" && el0 && el0.querySelector("#arv-ami");
    if (!user || !sb) { B().innerHTML = `<p class="muted">Entre na sua conta para visitar os amigos.</p>`; return } try { if (typeof fr !== "undefined" && !fr.loaded) await loadFriends(); const z = await sb.rpc("mimo_lista", { p_tipo: "arvore" }); if (z.error) throw 0; lista = (z.data || []).map(a => ({ ...a, S: copia(a) })).filter(a => a.S.q.some(Boolean)) } catch (e) { if (B()) B().innerHTML = `<p class="muted">As visitas ainda não estão ligadas. Tente mais tarde.</p>`; return }
    if (!B()) return; const t = Date.now(), R = [...new Set(rec.map(m => m.quem))]; B().innerHTML = `${R.length ? `<p class="arv-rec">${R.map(nomeA).join(", ")} ${R.length === 1 ? "regou" : "regaram"} a sua árvore.</p>` : ""}${lista.length ? `<div class="arv-ami">${lista.map(a => { const V = a.S.q.map((T, i) => [T, i]).filter(x => x[0]), P = V.filter(([T]) => pede(T, t)).length; return `<button data-arv-ve="${a.id}"><span class="av sm">${avatar(pOf(a.id).avatar)}</span><b>${nomeA(a.id)}<small>${V.length} ${V.length === 1 ? "árvore" : "árvores"}, nível ${nivel(a.S.xp).n}</small></b><span class="arv-mn">${V.slice(0, 4).map(([, i]) => `<img src="${AR}t${i}.webp" alt="" loading="lazy">`).join("")}</span><em class="${a.feito ? "ok" : P ? "quer" : ""}">${a.feito ? "Regada hoje" : P ? "Precisa de água" : "Visitar"}</em></button>` }).join("")}</div>` : `<div class="panel empty"><b>Nenhum quintal por aqui</b>Quando um amigo plantar uma árvore, ela aparece nesta lista.</div>`}`; rec = [];
  }
  /* a árvore do amigo, com o tempo que passou desde que ele abriu o jogo */
  function copia(a) { const real = S, c = S = arruma({ q: a.q, xp: a.xp || 0, enf: a.enf }); try { roda(Date.now()) } catch (e) { } S = real; return c }
  function visita(id, k) {
    const a = lista && lista.find(x => x.id === id); if (!a) return amigos(); tela = "visita"; const V = a.S.q.map((T, i) => i).filter(i => a.S.q[i]), i = V.includes(k) ? k : V[0], T = a.S.q[i], t = Date.now(), e = etapa(T.g); visto = { id, i };
    el0.innerHTML = `<div class="arv">${JB.topo("arv-volta", `Quintal de ${nomeA(id)}`).replace(/data-[a-z-]+="?arv-volta"?/, 'data-arv="amigos"')}${V.length > 1 ? `<div class="arv-qs" role="tablist">${V.map(j => `<button role="tab" aria-selected="${i === j}" data-arv-vq="${j}"><em style="background-image:url(${AR}t${j}.webp)"></em><span>${esc(QUINTAL[j].n)}<small>${esc(a.S.q[j].nome)}</small></span></button>`).join("")}</div>` : ""}
      <div class="arv-m"><div class="arv-cena arv-vis"><div class="arv-tela" role="img" aria-label="${esc(T.nome)}">${cena(i, T, t, a.S.enf[i] || [])}</div></div><section class="arv-card"><header><div><h3>${esc(T.nome)}</h3><small>${T.morta ? "morreu" : `${NE[e].replace("Árvore ", "").toLowerCase()}, dia ${Math.floor((t - T.nasc) / 864e5) + 1}`}</small></div></header>${T.morta ? `<p>Esta árvore morreu. Avise ${nomeA(id)} para plantar outra.</p>` : `<div class="arv-bs">${barra("Água", T.agua, ico("agua"))}${barra("Sol", T.sol, ico("sol"))}${barra("Adubo", T.adubo, ico("adubo"))}${barra("Saúde", T.hp, ico("saude"), "#F2618B")}</div><button class="btn" data-arv="regaami"${a.feito ? " disabled" : ""}>${ico("regar")}${a.feito ? "Você já regou hoje" : "Regar a árvore"}</button><p class="muted">Cada amigo pode regar uma vez por dia. Você ganha 10 XP.</p>`}</section></div></div>`;
  }
  async function regaAmigo() {
    const v = visto, a = v && lista.find(x => x.id === v.id); if (!a || a.feito) return; a.feito = true; const bt = el0.querySelector("[data-arv=regaami]"); if (bt) bt.disabled = true;
    try { const z = await sb.rpc("mimo_dar", { p_tipo: "arvore", p_dono: v.id, p_q: v.i }); if (z.error) throw z.error; if (!z.data) toast("Você já regou hoje.") } catch (e) { a.feito = false; if (bt) bt.disabled = false; return toast("Não consegui regar agora. Tente de novo.") }
    const T = a.S.q[v.i]; if (T.agua < 90) T.agua = Math.min(95, T.agua + 25); som("parte"); AK.add("reg"); ganha(10); salva(); if (tela === "visita") { visita(v.id, v.i); fx(FX.regar + mais("+10 XP")) }
  }
  /* água que os amigos deram desde a última vez */
  async function recebe() {
    if (!user || !sb) return; try { const z = await sb.rpc("mimo_pegar", { p_tipo: "arvore" }); if (z.error || !z.data || !z.data.length) return; rec = z.data; if (typeof fr !== "undefined" && !fr.loaded) await loadFriends(); simula(); const t = Date.now();
      for (const m of z.data) { const T = S.q[m.q] && !S.q[m.q].morta ? S.q[m.q] : S.q.find(x => x && !x.morta); if (!T) continue; if (T.agua < 90) T.agua = Math.min(95, T.agua + 25); anota(T, t, `${pName(pOf(m.quem))} regou a árvore.`) }
      const Q = [...new Set(rec.map(m => m.quem))]; ganha(5 * rec.length); salva(); toast(`${Q.slice(0, 2).map(q => pName(pOf(q))).join(" e ")}${Q.length > 2 ? ` e mais ${Q.length - 2}` : ""} ${Q.length === 1 ? "regou" : "regaram"} a sua árvore!`); if (tela === "jogo") pinta() } catch (e) { }
  }

  document.addEventListener("click", async e => {
    const ef = e.target.closest("[data-arv-enf]"); if (ef) return poeEnf(ef.dataset.arvEnf); if (e.target.closest("[data-arv-rk]")) return hubRanking("arvore"); if (!el0 || !el0.isConnected || !el0.contains(e.target)) return; let b;
    if ((b = e.target.closest("[data-arv-do]"))) return faz(b.dataset.arvDo); if ((b = e.target.closest("[data-arv-tq]"))) return faz(b.dataset.arvTq); if ((b = e.target.closest("[data-arv-fr]"))) return colhe(+b.dataset.arvFr);
    if ((b = e.target.closest("[data-arv-ve]"))) return visita(b.dataset.arvVe, 0); if ((b = e.target.closest("[data-arv-vq]"))) return visita(visto.id, +b.dataset.arvVq);
    if ((b = e.target.closest("[data-arv-q]"))) { at = +b.dataset.arvQ; escolha = null; fala = null; S.vis = at; local(); simula(); return pinta(true) }
    if ((b = e.target.closest("[data-arv-k]"))) { escolha = b.dataset.arvK; const v = $("#arv-nome") && $("#arv-nome").value; pinta(); const i = $("#arv-nome"); if (i) { i.value = v || ""; i.scrollIntoView({ block: "center", behavior: "smooth" }) } return }
    if (!(b = e.target.closest("[data-arv]"))) return; const a = b.dataset.arv;
    if (a === "enfeites") return enfeites(); if (a === "amigos") return amigos(); if (a === "volta") return pinta(true); if (a === "regaami") return regaAmigo();
    if (a === "colher") colhe(); else if (a === "cesta") cesta(); else if (a === "obj") objTela();
    else if (a === "plantar" && escolha && aberto(at) && !S.q[at]) { const n = $("#arv-nome").value.trim() || TIPO[escolha].n.replace("Árvore de ", "Pé de "); S.q[at] = planta(escolha, n.slice(0, 20)); escolha = null; diz("Oi! Me rega para eu acordar?"); som("acha"); if (confere()) paga(); salva(); pinta(); scrollTo({ top: 0, behavior: "smooth" }) }
    else if (a === "nova") { S.q[at] = null; escolha = null; salva(); pinta() }
    else if (a === "arrancar") { const i = at; if (await JB.pergunta(el0, "Arrancar esta árvore?", "Ela some de vez e o quintal volta para a sementinha. Seu nível e sua cesta continuam.", "Arrancar")) { S.q[i] = null; escolha = null; salva(); pinta() } }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && el0 && el0.contains(e.target) && e.target.matches && e.target.matches(".arv-nunca")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })) } else if (e.key === "Enter" && e.target.id === "arv-nome") { const b = el0 && el0.querySelector("[data-arv=plantar]"); if (b) b.click() } });
  const livre = () => el0 && el0.isConnected && !document.hidden && Date.now() > fxT && !el0.querySelector(".jb-perg,details[open]") && !/INPUT/.test((document.activeElement || {}).tagName || "");
  async function mount(el) {
    el0 = el; tela = "abre"; el.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Abrindo o quintal…</div>`;
    try { await hubNeed("jogos-base.js"); await abre() } catch (e) { el.innerHTML = `<p class="muted">Não consegui abrir o jogo. Confira a internet e tente de novo.</p>`; return }
    if (!el.isConnected || tela !== "abre" || el0 !== el) return; simula(); const t = Date.now(), p = S.q.findIndex(T => pede(T, t)); at = p >= 0 ? p : Math.min(S.vis || 0, QUINTAL.length - 1); if (!aberto(at)) at = 0; if (confere()) salva(); AK.carrega(); AK.start("arvore"); AK.max("niv", nivel(S.xp).n); AK.max("tip", tipos()); if (colh() > (hubBest("arvore") || 0)) hubScore("arvore", colh()); pinta(true); paga(); recebe();
    clearInterval(tm); tm = setInterval(() => { if (tela === "jogo" && S.q.some(Boolean) && livre() && S.q[at]) { simula(); pinta() } }, 20000);
  }
  AR_EXT.arvore = { mount, stop() { clearInterval(tm); AK.sair(); if (sT) nuvem(); el0 = null; tela = "" }, _t: { get S() { return S }, set S(v) { S = arruma(v) }, simula, planta, passo, etapa, clima, QUINTAL, TIPO, cena, pinta, confere, OBJ, nivel, zero, set at(v) { at = v }, H, ENF, recebe } };
})();
