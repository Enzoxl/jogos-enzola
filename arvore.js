/* Jogos Enzola — Árvore do Enzola (Minigames): plante uma sementinha, cuide todo dia e colha os frutos.
   8 tipos de árvore e 8 quintais. Cada quintal tem uma árvore e abre com o nível; o XP vem de cuidar bem.
   O tempo passa de verdade: simula() refaz, de meia em meia hora, tudo o que aconteceu desde a última visita (igual em qualquer
   aparelho, porque os sorteios saem da hora e da semente da árvore). Sem cuidado nenhum, a árvore morre em uns 4 dias.
   Salvo no aparelho e na conta (game_saves, jogo "arvore"). Moedas: fonte "arvore" (arvore.sql). Sons e perguntas: jogos-base.js. */
(function () {
  const H = 36e5, ETAPA = [0, 6, 30, 78, 144], NE = ["Sementinha", "Broto", "Muda", "Árvore jovem", "Árvore adulta"], MADURO = 14, CAI = 86, ENZ = "jogos/enzola.webp";
  /* ---------- tipos: folhas [escura, média, clara], copa e fruto ---------- */
  const TIPO = {
    hipo: { n: "Árvore de hipopótamo", f: "hipopótamo", fs: "hipopótamos", c: ["#2C7A5A", "#43A372", "#86D9A6"], k: "hipo" },
    picanha: { n: "Árvore de picanha", f: "picanha", fs: "picanhas", c: ["#7D2B1E", "#AE432C", "#DE7A4C"], k: "larga" },
    dinheiro: { n: "Árvore de dinheiro", f: "nota", fs: "notas", c: ["#1C6B45", "#2C9A63", "#7BE0A6"], k: "redonda", nota: 1 },
    maca: { n: "Árvore de maçã", f: "maçã", fs: "maçãs", c: ["#2D8A3B", "#4DB24E", "#9BE282"], k: "redonda" },
    pizza: { n: "Árvore de pizza", f: "pizza", fs: "pizzas", c: ["#557A1C", "#86AE34", "#D2DC62"], k: "tri" },
    peixe: { n: "Árvore de peixe", f: "peixe", fs: "peixes", c: ["#126A8A", "#1E9DBB", "#83E4EA"], k: "larga" },
    sapato: { n: "Árvore de sapato", f: "sapato", fs: "sapatos", c: ["#53389A", "#7A58CE", "#B9A2F6"], k: "redonda" },
    ovo: { n: "Árvore de ovo", f: "ovo", fs: "ovos", c: ["#B07B22", "#DCA73C", "#F8DE93"], k: "tri" },
  };
  const COPA = {
    redonda: { b: [[360, 190, 118], [250, 250, 100], [470, 250, 100], [300, 320, 92], [425, 320, 92], [360, 280, 110]], s: [[222, 262], [312, 176], [410, 168], [505, 262], [362, 262], [276, 352], [448, 352], [196, 316], [528, 322]] },
    hipo: { b: [[228, 112, 50], [492, 112, 50], [360, 200, 142], [240, 262, 104], [480, 262, 104], [306, 328, 88], [416, 328, 88]], s: [[226, 250], [312, 172], [412, 172], [500, 250], [362, 266], [272, 350], [450, 350], [184, 306], [540, 306]] },
    larga: { b: [[360, 210, 96], [240, 246, 92], [480, 246, 92], [158, 282, 62], [562, 282, 62], [360, 272, 98], [280, 300, 70], [444, 300, 70]], s: [[156, 282], [236, 236], [322, 196], [410, 200], [486, 240], [560, 284], [286, 306], [364, 290], [440, 310]] },
    tri: { b: [[360, 104, 58], [326, 178, 72], [398, 178, 72], [288, 260, 84], [434, 260, 84], [360, 250, 90], [242, 330, 72], [478, 330, 72], [360, 334, 84]], s: [[358, 118], [318, 190], [408, 196], [276, 262], [442, 266], [358, 268], [226, 340], [492, 340], [356, 352]] },
  };
  /* ---------- quintais: nível que abre, céu de dia, morros, chão e enfeites ---------- */
  const flor = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v26" stroke="#3F8F45" stroke-width="4"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="6" ry="9" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="5" fill="#FFE27A"/></g>`;
  const pinho = (x, y, s, c = "#2F6B57") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0h12v22h-12z" fill="#6B4A34"/><path d="M0 -110L34 -58H16L46 -8H-46L-16 -58H-34z" fill="${c}"/></g>`;
  const QUINTAL = [
    { n: "Quintal de casa", nv: 1, ceu: ["#7CC8F8", "#DFF3FF"], m: ["#9BD58A", "#7CC272"], ch: ["#6DB35F", "#569A4C"], p: `<g><path d="M40 400L140 322L240 400z" fill="#D9574A"/><path d="M62 398H218V520H62z" fill="#FFF0D6"/><path d="M118 440h44v80h-44z" fill="#8A5A3B"/><path d="M78 420h28v28H78zM174 420h28v28h-28z" fill="#8FD0F2"/></g><g fill="#fff">${Array.from({ length: 12 }, (_, i) => `<path d="M${262 + i * 40} 470l11-12 11 12v66h-22z"/>`).join("")}<path d="M256 488h470v9H256zM256 514h470v9H256z"/></g>` },
    { n: "Jardim florido", nv: 3, ceu: ["#FFC2DC", "#FFF3E3"], m: ["#B5DE8E", "#93CC7B"], ch: ["#7FBE67", "#64A553"], p: [60, 112, 168, 556, 610, 664].map((x, i) => flor(x, 512 + i % 3 * 12, ["#FF6B8E", "#A874F0", "#FFA63D"][i % 3], 1.25)).join("") + `<path d="M470 400q18-26 26 0q8-26 26 0q-6 20-26 14q-20 6-26-14z" fill="#FF8A5C"/><path d="M230 520V430Q230 372 180 372T130 430V520" fill="none" stroke="#fff" stroke-width="9"/>` },
    { n: "Fazendinha", nv: 5, ceu: ["#8AD0F5", "#FFF4D6"], m: ["#E7CB72", "#D4B257"], ch: ["#A9793F", "#8F6331"], p: `<path d="M500 420L590 350L680 420V540H500z" fill="#C8443F"/><path d="M556 460h68v80h-68zM556 460l68 80M624 460l-68 80" fill="#F6E3C8" stroke="#C8443F" stroke-width="6"/><path d="M432 400Q460 366 488 400V540H432z" fill="#B9C4D6"/>${[40, 78, 116, 154, 192].map(x => `<path d="M${x} 540V470M${x} 500q-18-8-18-26q18 4 18 26q0-22 18-26q0 18-18 26" stroke="#D9A72E" stroke-width="5" fill="#F0C64B"/>`).join("")}` },
    { n: "Praia", nv: 8, ceu: ["#5CC6F2", "#D8F6FF"], m: ["#2FA9CF", "#48C3DD"], ch: ["#F1D79B", "#DDBB74"], p: `<path d="M0 494q60-16 120 0t120 0t120 0t120 0t120 0t120 0v40H0z" fill="#7FE0EC"/><path d="M118 560V426" stroke="#fff" stroke-width="8"/><path d="M36 446Q118 356 200 446Q172 432 146 446Q118 432 90 446Q64 432 36 446z" fill="#F0504F"/><path d="M90 446Q100 400 118 392Q136 400 146 446Q118 432 90 446z" fill="#fff"/><path d="M560 486h110l-18 22h-76z" fill="#C8443F"/><path d="M612 400V484M618 404L662 476H618z" fill="#fff" stroke="#6B4A34" stroke-width="4"/>` },
    { n: "Montanha", nv: 12, ceu: ["#8FB8E8", "#EDF5FF"], m: ["#A9BEDC", "#C7D6EA"], ch: ["#F4F8FF", "#D5E1F2"], p: `<path d="M-20 520L130 270L280 520z" fill="#7C93B8"/><path d="M130 270L82 350L112 340L130 358L150 338L178 350z" fill="#fff"/><path d="M430 520L590 300L760 520z" fill="#6F86AC"/><path d="M590 300L540 368L572 360L592 380L614 358L642 368z" fill="#fff"/>${pinho(60, 530, .8)}${pinho(650, 536, .95)}${pinho(700, 526, .7)}` },
    { n: "Savana", nv: 16, ceu: ["#FF9E57", "#FFE3A6"], m: ["#D98A43", "#C97934"], ch: ["#CE9A4C", "#B27F36"], p: `<path d="M96 540Q104 470 92 420M92 440L60 404M94 430L132 396" stroke="#5B3B22" stroke-width="10" fill="none"/><path d="M16 402Q40 364 98 368Q168 360 184 400Q100 414 16 402z" fill="#6F8A35"/><path d="M548 540q0-52 44-56q8-26 34-22q44 2 48 40q24 6 24 38z" fill="#8C6A4A"/>` },
    { n: "Floresta encantada", nv: 20, ceu: ["#3D2A78", "#A55FC0"], m: ["#33306F", "#403A85"], ch: ["#37766B", "#285A58"], p: `${pinho(70, 536, 1.3, "#2A2560")}${pinho(168, 530, .9, "#38327A")}${pinho(640, 536, 1.35, "#2A2560")}<g><path d="M534 548V506h26v42z" fill="#F4E4D2"/><path d="M506 510Q510 466 547 464Q584 466 588 510z" fill="#E94F6B"/><circle cx="532" cy="492" r="6" fill="#fff"/><circle cx="560" cy="484" r="7" fill="#fff"/></g>${[[120, 380], [230, 440], [480, 420], [600, 360], [680, 440]].map(([x, y], i) => `<circle class="arv-vag" style="animation-delay:${i * .5}s" cx="${x}" cy="${y}" r="6" fill="#FFF2A6"/>`).join("")}` },
    { n: "Jardim nas nuvens", nv: 25, ceu: ["#79A7FF", "#FFE1F3"], m: ["#fff", "#F1F5FF"], ch: ["#FFFFFF", "#DCE6FB"], p: `${["#FF6B6B", "#FFB74A", "#FFE96B", "#7CDB7F", "#6BB8FF", "#B58CFF"].map((c, i) => `<path d="M${30 + i * 13} 540A${330 - i * 13} ${330 - i * 13} 0 0 1 ${690 - i * 13} 540" fill="none" stroke="${c}" stroke-width="13" opacity=".7"/>`).join("")}<g fill="#fff"><circle cx="70" cy="520" r="46"/><circle cx="130" cy="532" r="38"/><circle cx="620" cy="530" r="44"/><circle cx="680" cy="516" r="50"/></g>` },
  ];
  const CLIMA = { sol: ["☀️", "Dia de sol", "Clima ótimo para a árvore."], nub: ["⛅", "Nublado", "Pouco sol natural hoje."], chuva: ["🌧️", "Chuva", "A chuva ajuda a regar. Cuidado para não encharcar."], calor: ["🥵", "Calorão", "A terra seca bem mais rápido."], vento: ["💨", "Ventania", "Proteja a árvore, senão ela se machuca."], frio: ["🥶", "Frio forte", "Cubra a árvore, senão ela se machuca."] };

  const NOITE = { sol: ["🌙", "Noite limpa", "De noite não tem sol natural: use a luz quente se precisar."], nub: ["☁️", "Noite nublada", "De noite não tem sol natural."], calor: ["🥵", "Noite quente", "A terra seca bem mais rápido."] };

  /* ---------- estado ---------- */
  const zero = () => ({ v: 1, ts: 0, xp: 0, q: QUINTAL.map(() => null), tot: {}, pend: 0, perd: 0, vis: 0 });
  let S = zero(), dono = null, el0 = null, at = 0, tela = "", tm = 0, sT = 0, lidoEm = 0, fxT = 0, fala = null, escolha = null, pagando = false;
  const K = () => "arvore:" + (user ? user.id : "x"), rnd = (a, b) => { let n = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296 };
  const arruma = d => { const z = zero(); if (!d || typeof d !== "object") return z; const r = { ...z, ...d }; r.q = QUINTAL.map((_, i) => { const t = Array.isArray(d.q) && d.q[i]; return t && TIPO[t.k] ? { fr: [], log: [], ...t } : null }); r.tot = d.tot && typeof d.tot === "object" ? d.tot : {}; return r };
  async function abre() {
    if (dono !== K()) { dono = K(); lidoEm = 0; let d = null; try { d = JSON.parse(localStorage.getItem(dono) || "null") } catch (e) { } S = arruma(d) }
    if (user && sb && Date.now() - lidoEm > 6e4 && !sT) { const k = dono; try { const r = await Promise.race([sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "arvore").maybeSingle(), new Promise(z => setTimeout(() => z({ error: 1 }), 3500))]); if (!r.error) { lidoEm = Date.now(); if (k === K() && r.data && r.data.data && (r.data.data.ts || 0) > (S.ts || 0)) S = arruma(r.data.data) } } catch (e) { } }
  }
  const nuvem = () => { clearTimeout(sT); sT = 0; if (user && sb && dono === K()) sb.from("game_saves").upsert({ user_id: user.id, game: "arvore", data: S, updated_at: new Date().toISOString() }).then(() => { }, () => { }) };
  const local = () => { try { localStorage.setItem(dono, JSON.stringify(S)) } catch (e) { } };
  const salva = () => { S.ts = Date.now(); local(); clearTimeout(sT); sT = setTimeout(nuvem, 1500) };
  addEventListener("pagehide", () => { if (sT) nuvem() });

  /* ---------- níveis ---------- */
  const custo = n => 60 + (n - 1) * 35, nivel = xp => { let n = 1, r = xp; while (r >= custo(n) && n < 99) { r -= custo(n); n++ } return { n, r: Math.floor(r), de: custo(n) } };
  const aberto = i => nivel(S.xp).n >= QUINTAL[i].nv;
  function ganha(x) { if (x <= 0) return; const a = nivel(S.xp).n; S.xp += x; avisaNivel(a) }
  function avisaNivel(a) { const b = nivel(S.xp).n; if (b <= a) return; const q = QUINTAL.find(z => z.nv > a && z.nv <= b); som("fim"); toast(q ? `⭐ Nível ${b}! Liberou: ${q.n}` : `⭐ Nível ${b}!`); try { if (q && typeof confetti === "function") confetti() } catch (e) { } }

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
      if (e === 4 && T.hp > 50 && T.fr.length < 9 && r(4) < .2 * qual(T)) { const liv = [...Array(9).keys()].filter(s => !T.fr.some(f => f[0] === s)); T.fr.push([liv[Math.floor(r(5) * liv.length)], t, r(6) < .05 ? 1 : 0]) }
      const n0 = T.fr.length; T.fr = T.fr.filter(f => t - f[1] < CAI * H); if (T.fr.length < n0) { S.perd += n0 - T.fr.length; anota(T, t, "Um fruto maduro caiu e se perdeu.") }
    }
    const D = [["sede", T.agua <= 0 ? 1.5 : T.agua < 12 ? .8 : 0], ["água demais", T.agua > 104 ? .9 : 0], ["falta de sol", T.sol < 10 ? .5 : 0], ["sol demais", T.sol > 104 ? .9 : 0], ["terra sem adubo", T.adubo <= 0 ? .3 : 0], ["adubo demais", T.adubo > 104 ? .9 : 0], ["pragas", T.praga * .15], ["mato em volta", T.mato * .05], ["galhos secos", T.galho * .05], [semProt(T, t) === "vento" ? "a ventania" : "o frio", semProt(T, t) ? .5 : 0]];
    const d = D.reduce((s, x) => s + x[1], 0), pior = D.reduce((a, b) => b[1] > a[1] ? b : a); T.hp = Math.max(0, Math.min(100, T.hp + h * (d > .12 ? -d : 1.6))); if (d > .12) T.causa = pior[0];
    if (T.hp <= 0) { T.morta = t; T.fr = []; anota(T, t, "A árvore morreu."); return }
    const q = qual(T); if (T.hp > 35) { T.g += h * q; const e2 = etapa(T.g); if (e2 > e) { S.xp += 30; anota(T, t, `Virou ${NE[e2].toLowerCase()}!`) } } if (T.hp >= 80 && q > .8) S.xp += h * .9;
  }
  function simula(agora = Date.now()) {
    const a = nivel(S.xp).n; for (const T of S.q) { if (!T || T.morta) continue; if (agora < T.last) { T.last = agora; continue } let t = T.last, n = 0; while (t < agora && !T.morta && n++ < 6000) { const h = Math.min(.5, (agora - t) / H); passo(T, h, t); t += h * H } T.last = agora }
    if (a !== nivel(S.xp).n) avisaNivel(a); local();
  }
  const planta = (k, nome) => ({ k, nome, sem: Math.floor(Math.random() * 1e9), nasc: Date.now(), last: Date.now(), uh: Math.floor(Date.now() / H), g: 0, agua: 25, sol: 45, adubo: 60, hp: 100, praga: 0, mato: 0, galho: 0, prot: 0, conv: 0, fr: [], log: [[Date.now(), "A sementinha foi plantada."]], cp: 0 });

  /* ---------- desenho ---------- */
  const FRUTO = {
    maca: `<path d="M0-22C-34-38-46 4-26 26C-14 40-6 32 0 32S14 40 26 26C46 4 34-38 0-22z" fill="#E23B3B"/><path d="M-22-8Q-28 6-18 20" stroke="#FF9C92" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M4-26Q22-46 32-28Q18-16 4-26z" fill="#5DBB4F"/>`,
    picanha: `<path d="M-32-16Q-6-36 26-22Q44-10 32 14Q10 40-20 30Q-42 14-32-16z" fill="#8E2A25"/><path d="M-26-10Q-4-26 22-15Q34-6 25 11Q8 30-16 22Q-33 10-26-10z" fill="#D2534A"/><path d="M-34-14Q-8-40 28-26Q40-20 40-8Q8-28-30-4z" fill="#FFF0D2"/><path d="M-12 0Q0-8 14-2M-14 12Q0 4 12 10" stroke="#F2A79B" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    dinheiro: `<g transform="rotate(-8)"><rect x="-40" y="-21" width="80" height="44" rx="6" fill="#2F9E62"/><rect x="-34" y="-15" width="68" height="32" rx="4" fill="none" stroke="#BDF2CF" stroke-width="3"/><circle cy="1" r="12" fill="#BDF2CF"/><text y="6.500" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="14" fill="#1C6B45">E$</text></g>`,
    pizza: `<path d="M-32-22Q0-42 32-22L0 40z" fill="#FFC94D"/><path d="M-36-20Q0-44 36-20Q34-8 26-12Q0-28-26-12Q-34-8-36-20z" fill="#C9853B"/><circle cx="-9" cy="-4" r="7.500" fill="#D8433B"/><circle cx="11" cy="-2" r="7" fill="#D8433B"/><circle cx="1" cy="16" r="6" fill="#D8433B"/><path d="M-2-12q6-5 9 1M4 8q5-2 6 3" stroke="#4E9A43" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    peixe: `<g transform="rotate(90)"><path d="M-26 0L-46-18Q-40 0-46 18z" fill="#F0792E"/><path d="M-32 0Q-6-30 26-14Q42-4 42 0Q42 4 26 14Q-6 30-32 0z" fill="#FF9A44"/><path d="M-4-19Q4 0-4 19M10-19Q17 0 10 19" stroke="#fff" stroke-width="6" fill="none"/><circle cx="28" cy="-4" r="4.500" fill="#1B2340"/></g>`,
    sapato: `<path d="M-36-22Q-22-16-12-24Q-2-6 18-2Q40 2 40 16H-38Q-42-4-36-22z" fill="#F0504F"/><path d="M-39 14H41Q42 28 32 28H-32Q-41 28-39 14z" fill="#fff"/><path d="M-6-14L-14-6M4-7L-3 1M14-3L8 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-34-8Q-26 2-32 13" stroke="#FFC2BD" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    ovo: `<path d="M0-34C20-34 30-2 28 12C26 28 14 34 0 34S-26 28-28 12C-30-2-20-34 0-34z" fill="#FFF4E0"/><path d="M-14-12Q-20 2-17 14" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M12 28Q24 20 23 6" stroke="#E9CFA4" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="8" cy="-8" r="3" fill="#E3B877"/><circle cx="-4" cy="18" r="3" fill="#E3B877"/><circle cx="14" cy="10" r="2.500" fill="#E3B877"/>`,
    hipo: `<image href="${ENZ}" x="-46" y="-34" width="92" height="107"/>`,
  };
  const OURO = `<circle r="50" fill="#FFE27A" opacity=".45" class="arv-bri"/>`;
  function fruto(k, x, y, id, h, ouro, bt) {
    const m = h >= MADURO, s = h < 4 ? .5 : m ? 1 : .42 + .5 * (h - 4) / 10, c = TIPO[k];
    const corpo = h < 4 ? `<g>${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-15" rx="10" ry="15" fill="#FFF" transform="rotate(${a})"/>`).join("")}<circle r="9" fill="#FFD24D"/></g>` : `<path d="M0-46Q5-34 0-24" stroke="#5B3B22" stroke-width="5" fill="none" stroke-linecap="round"/>${FRUTO[k]}`;
    const g = `<g transform="translate(${x} ${y}) scale(${s})"><g class="arv-pend" style="animation-delay:${-(id * .37)}s">${m && ouro ? OURO : ""}<g${h >= 4 && !m ? ` class="arv-verde"` : m && ouro ? ` class="arv-ouro"` : ""}>${corpo}</g></g></g>`;
    return bt && m ? `<g class="arv-tq" data-arv-fr="${id}" role="button" tabindex="0" aria-label="Colher ${c.f}${ouro ? " dourado" : ""}">${g}<circle cx="${x}" cy="${y}" r="42" fill="transparent"/></g>` : g;
  }
  const TRONCO = "M318 652C338 560 340 500 326 440C316 398 282 372 238 350L250 330C298 346 330 368 344 398C346 356 344 330 338 290H380C374 336 374 366 378 402C394 370 428 346 470 330L482 350C438 370 406 398 398 440C386 500 390 560 410 652Q432 658 452 672H268Q292 658 318 652z";
  function copa(k, sem = 5) {
    const t = TIPO[k], C = COPA[t.k], [a, b, c] = t.c, R = i => rnd(i, sem), circ = (dx, dy, k2, f) => `<g fill="${f}">${C.b.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r * k2}"/>`).join("")}</g>`; let f = "";
    for (let i = 0; i < 46; i++) { const [x, y, r] = C.b[i % C.b.length], g = R(i) * 6.283, d = r * (.25 + .72 * Math.sqrt(R(i + 99))), X = (x + Math.cos(g) * d).toFixed(0), Y = (y + Math.sin(g) * d).toFixed(0), o = i % 3 ? c : a, w = Math.round(R(i + 50) * 180); f += t.nota ? `<rect x="-15" y="-8" width="30" height="16" rx="3" fill="${o}" opacity=".8" transform="translate(${X} ${Y}) rotate(${w})"/>` : `<path d="M-14 0Q0-11 14 0Q0 11-14 0z" fill="${o}" opacity=".75" transform="translate(${X} ${Y}) rotate(${w})"/>` }
    return circ(0, 14, 1.03, a) + circ(0, 0, 1, b) + `<g fill="${c}" opacity=".34">${C.b.map(([x, y, r]) => `<circle cx="${x - r * .2}" cy="${y - r * .26}" r="${r * .58}"/>`).join("")}</g>` + f;
  }
  const seca = `<g stroke="#6E6257" stroke-width="14" fill="none" stroke-linecap="round"><path d="M344 330Q330 250 282 214M352 300Q372 226 356 160M372 330Q408 262 452 232M250 342Q206 322 188 282M470 342Q512 318 524 272M300 232Q296 196 270 176M424 250Q438 214 430 186"/></g>`;
  const ESC = [0, 0, .36, .66, 1], escala = (e, g) => e < 4 ? ESC[e] : Math.min(1.07, 1 + (g - ETAPA[4]) / 7000);
  const emEsc = (s, x, y) => [360 + (x - 360) * s, 652 + (y - 652) * s];
  /* a planta em cada fase (T = árvore; bt = dá para tocar nos frutos) */
  function plantaSVG(T, t, bt) {
    const e = etapa(T.g), c = TIPO[T.k].c;
    if (T.morta) { const s = Math.max(.36, ESC[e] || .3); return e < 2 ? `<path d="M360 652Q356 620 336 610Q322 606 316 616" stroke="#8A7A62" stroke-width="8" fill="none" stroke-linecap="round"/>` : `<g transform="translate(360 652) scale(${s}) translate(-360 -652)"><path d="${TRONCO}" fill="#7A6E63"/>${seca}</g><g fill="#A98B5E">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M-12 0Q0-9 12 0Q0 9-12 0z" transform="translate(${220 + i * 46} ${668 + i % 3 * 9}) rotate(${i * 40})"/>`).join("")}</g>` }
    if (e === 0) return `<g><ellipse cx="360" cy="646" rx="17" ry="22" fill="#A8713C"/><path d="M352 634Q348 646 353 658" stroke="#D9A56B" stroke-width="5" fill="none" stroke-linecap="round"/>${T.g > 2 ? `<path d="M360 626q-2-14 8-22" stroke="#7CCB5E" stroke-width="6" fill="none" stroke-linecap="round"/>` : ""}</g>`;
    if (e === 1) { const k = .7 + .6 * (T.g - 6) / 24; return `<g class="arv-bal"><g transform="translate(360 656) scale(${k})"><path d="M0 0Q-5-40 0-78" stroke="#5DAA48" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0-70Q-52-104-66-62Q-34-40 0-70z" fill="${c[1]}"/><path d="M0-78Q44-122 66-82Q40-52 0-78z" fill="${c[2]}"/><path d="M0-34Q-30-52-40-28Q-18-16 0-34z" fill="${c[1]}"/></g></g>` }
    const s = escala(e, T.g), p = COPA[TIPO[T.k].k].s;
    return `<g class="arv-bal"><g transform="translate(360 652) scale(${s}) translate(-360 -652)"><path d="${TRONCO}" fill="#7A4F31"/><path d="M352 640Q362 540 352 430M384 640Q374 560 380 470" stroke="#5D3A22" stroke-width="7" fill="none" stroke-linecap="round" opacity=".6"/><g>${copa(T.k, T.sem % 1000)}</g>${T.fr.map(f => fruto(T.k, ...p[f[0]], f[0], (t - f[1]) / H, f[2], bt)).join("")}</g></g>`;
  }
  const LAG = `<g><path d="M-30 6q-4-18 14-16q4-12 18-4q12-10 20 4q16-2 12 16z" fill="#8BD14A"/><circle cx="24" cy="-4" r="3.500" fill="#1B2340"/><path d="M20-14l-4-10M28-14l4-10" stroke="#3E6B1C" stroke-width="3" stroke-linecap="round"/><path d="M-22 8h52" stroke="#5E9A2A" stroke-width="5" stroke-linecap="round"/></g>`;
  const MATO = `<path d="M0 0Q-22-22-26-46Q-8-30-4-10Q-4-40 4-60Q10-34 4-10Q14-32 30-40Q22-16 0 0z" fill="#3F7D34"/>`, GALHO = `<g stroke="#6E6257" stroke-width="9" fill="none" stroke-linecap="round"><path d="M0 0Q28-14 56-10M26-10Q34-30 50-36M40-12Q54 4 66 6"/></g>`;
  function cena(i, T, t, bt = true) {
    const Q = QUINTAL[i], c = clima(t), n = noite(t), e = T ? etapa(T.g) : 0, s = e < 2 ? .5 : escala(e, T ? T.g : 0), tq = (tp, k, x, y, sv, l) => `<g class="arv-tq" data-arv-tq="${tp}" role="button" tabindex="0" aria-label="${l}"><g transform="translate(${x} ${y})"><g class="arv-treme" style="animation-delay:${-k * .3}s">${sv}</g><circle r="36" cy="-8" fill="transparent"/></g></g>`;
    let o = `<defs><linearGradient id="arv-c${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${Q.ceu[0]}"/><stop offset="1" stop-color="${Q.ceu[1]}"/></linearGradient></defs><rect y="-90" width="720" height="850" fill="url(#arv-c${i})"/>`;
    const nuvens = `<g fill="#fff" opacity="${c === "nub" || c === "chuva" ? .95 : .7}">${[[110, 110, 1], [560, 80, 1.2], ...(c === "nub" || c === "chuva" ? [[320, 70, 1.4], [660, 170, .9]] : [])].map(([x, y, k], j) => `<g class="arv-nuv" style="animation-duration:${26 + j * 9}s"><path transform="translate(${x} ${y}) scale(${k})" d="M-60 20a26 26 0 0 1 8-50a38 38 0 0 1 70-6a30 30 0 0 1 40 56z"/></g>`).join("")}</g>`;
    if (!n && (c === "sol" || c === "calor")) o += `<g class="arv-gira" style="transform-origin:620px 110px">${[...Array(12)].map((_, j) => `<path d="M620 36v-22" stroke="#FFD24D" stroke-width="9" stroke-linecap="round" transform="rotate(${j * 30} 620 110)"/>`).join("")}</g><circle cx="620" cy="110" r="54" fill="#FFD24D"/><circle cx="620" cy="110" r="42" fill="#FFE68A"/>`;
    o += `<path d="M0 430Q160 350 330 430T720 400V760H0z" fill="${Q.m[0]}"/><path d="M0 480Q220 410 440 480T720 460V760H0z" fill="${Q.m[1]}"/>${Q.p}`;
    if (n) o += `<rect y="-90" width="720" height="850" fill="#0B1238" opacity=".56"/><g fill="#fff">${[...Array(26)].map((_, j) => `<circle cx="${rnd(j, 3) * 720 | 0}" cy="${rnd(j, 4) * 330 | 0}" r="${1.5 + rnd(j, 5) * 2}" opacity="${.5 + rnd(j, 6) / 2}"/>`).join("")}</g><circle cx="110" cy="110" r="46" fill="#F5F0D0"/><circle cx="128" cy="98" r="40" fill="${"#2B3566"}"/>`;
    o += nuvens + `<path d="M0 560Q180 522 360 540T720 548V760H0z" fill="${Q.ch[0]}"/><path d="M0 700Q200 664 420 690T720 680V760H0z" fill="${Q.ch[1]}"/>${n ? `<path d="M0 560Q180 522 360 540T720 548V760H0z" fill="#0B1238" opacity=".3"/>` : ""}<ellipse cx="360" cy="672" rx="150" ry="32" fill="#4E3220"/><ellipse cx="360" cy="664" rx="136" ry="25" fill="${T && T.agua > 45 ? "#6A4429" : "#94693F"}"/>`;
    if (!T) return o;
    if (T.agua > 104) o += `<ellipse cx="360" cy="670" rx="120" ry="16" fill="#6FB9E8" opacity=".75"/>`;
    const vivo = !T.morta, cinza = vivo ? `saturate(${(.35 + .65 * T.hp / 100).toFixed(2)}) sepia(${(.5 - T.hp / 200).toFixed(2)})` : "none";
    if (vivo && T.prot > t && e > 0) { const [, y] = emEsc(s, 360, 470); o += `<path d="M${360 + 88 * Math.max(.5, s)} 672V${y - 30}" stroke="#C99A5B" stroke-width="13" stroke-linecap="round"/><path d="M360 ${y}H${360 + 88 * Math.max(.5, s)}" stroke="#F4E4C8" stroke-width="8"/>` }
    o += `<g style="filter:${cinza}">${plantaSVG(T, t, bt)}</g>`;
    if (vivo && T.prot > t && e > 1) { const [x, y] = emEsc(s, 360, 560); o += `<path d="M${x - 44 * s} ${y - 40 * s}Q${x} ${y - 28 * s} ${x + 44 * s} ${y - 40 * s}V${y + 34 * s}Q${x} ${y + 48 * s} ${x - 44 * s} ${y + 34 * s}z" fill="#E5484D"/><path d="M${x - 44 * s} ${y - 8 * s}Q${x} ${y + 4 * s} ${x + 44 * s} ${y - 8 * s}" stroke="#fff" stroke-width="${10 * s}" fill="none"/>` }
    if (vivo && bt) {
      for (let j = 0; j < T.mato; j++) o += tq("mato", j, [226, 500, 272, 452, 190][j], [690, 694, 716, 718, 720][j], MATO, "Arrancar mato");
      for (let j = 0; j < T.galho; j++) { const [x, y] = emEsc(s, [392, 330, 396][j], [520, 556, 590][j]); o += tq("galho", j, x, y, j === 1 ? `<g transform="scale(-1 1)">${GALHO}</g>` : GALHO, "Podar galho seco") }
      for (let j = 0; j < T.praga; j++) { const [x, y] = e < 2 ? [[300, 640], [424, 636], [330, 600], [400, 596]][j] : emEsc(s, ...[[300, 230], [430, 300], [250, 320], [390, 150]][j]); o += tq("praga", j, x, y, LAG, "Tirar praga") }
    }
    if (c === "chuva") o += `<g stroke="#BFE4FF" stroke-width="4" stroke-linecap="round" opacity=".7" class="arv-chuva">${[...Array(34)].map((_, j) => `<path d="M${rnd(j, 8) * 740 | 0} ${rnd(j, 9) * 760 - 40 | 0}l-7 26"/>`).join("")}</g>`;
    if (c === "vento") o += `<g stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6" class="arv-vento"><path d="M40 260h150q26 0 26-20t-24-18M120 330h230M420 210h170q26 0 26 22t-24 18"/></g>`;
    if (c === "frio") o += `<g fill="#fff" class="arv-neve">${[...Array(30)].map((_, j) => `<circle cx="${rnd(j, 12) * 720 | 0}" cy="${rnd(j, 13) * 760 | 0}" r="${3 + rnd(j, 14) * 4}"/>`).join("")}</g>`;
    return o + `<g id="arv-fx"></g>`;
  }
  const mini = k => { const t = Date.now(), T = { k, g: 200, fr: [0, 2, 3, 4, 5, 6, 8].map((s, i) => [s, t - 20 * H, i === 1 && 0]), sem: 5, hp: 100 }; return `<svg viewBox="90 40 540 640" aria-hidden="true"><ellipse cx="360" cy="668" rx="150" ry="16" fill="#000" opacity=".2"/>${plantaSVG(T, t, false)}</svg>` };
  const iconeF = k => `<svg viewBox="${k === "hipo" ? "-50 -38 100 114" : "-50 -48 100 96"}" aria-hidden="true">${FRUTO[k]}</svg>`;

  /* ---------- telas ---------- */
  const som = k => { try { JB.som(k) } catch (e) { } }, dur = h => h < 1 ? "menos de 1 hora" : h < 24 ? `${Math.round(h)} h` : `${Math.round(h / 24)} dia${Math.round(h / 24) > 1 ? "s" : ""}`;
  const pede = (T, t) => T && !T.morta && (T.agua < 30 || T.sol < 22 || T.adubo < 15 || T.praga > 1 || T.hp < 55 || !!semProt(T, t) || T.agua > 104 || T.sol > 104 || T.adubo > 104), maduros = (T, t) => T ? T.fr.filter(f => t - f[1] >= MADURO * H).length : 0;
  function frase(T, t) {
    if (fala && Date.now() - fala.t < 4500) return fala.m; const e = etapa(T.g), sp = semProt(T, t);
    if (T.agua > 104) return "Glub glub… tem água demais aqui!"; if (T.sol > 104) return "Ai, tô ficando torrada!"; if (T.adubo > 104) return "Comi adubo demais, tô enjoada."; if (T.agua < 15) return "Água, por favor… tô secando!"; if (sp === "vento") return "Esse vento vai me derrubar!"; if (sp === "frio") return "Brrr! Me cobre, por favor!"; if (T.praga) return "Tem um bicho comendo as minhas folhas!"; if (T.sol < 22) return "Tá escuro aqui. Quero sol!"; if (T.agua < 35) return "Uma aguinha cairia bem."; if (T.galho) return "Esse galho seco tá me incomodando."; if (T.mato > 1) return "O mato tá roubando a minha comida!"; if (T.adubo < 22) return "Tô com fome de adubo.";
    if (maduros(T, t)) return `Olha que ${TIPO[T.k].fs}! Pode colher.`; return ["Quentinho aqui embaixo da terra.", "Olha as minhas folhinhas!", "Tô crescendo, viu?", "Logo logo eu dou fruto!", "Que dia bom para ser uma árvore."][e];
  }
  const barra = (n, v, i, ruim) => { const p = Math.min(100, v), c = v > 104 || v < 15 ? "#F0504F" : v < 35 ? "#F5A524" : ruim || "#35C46A"; return `<div class="arv-b" role="img" aria-label="${n}: ${Math.round(v)} por cento"><span>${i}</span><div><small>${n}<b>${v > 104 ? "demais!" : Math.round(p) + "%"}</b></small><i><u style="transform:scaleX(${p / 100});background:${c}"></u></i></div></div>` };
  const topo = () => { const L = nivel(S.xp), px = QUINTAL.find(q => q.nv > L.n); return `${JB.topo("hub", "Árvore do Enzola", `<button class="iconbtn" data-arv="cesta" aria-label="Minha cesta">🧺</button>`)}<div class="arv-nv"><b>Nível ${L.n}</b><i><u style="transform:scaleX(${L.r / L.de})"></u></i><small>${L.r}/${L.de} XP${px ? ` · ${esc(px.n)} no nível ${px.nv}` : ""}</small></div>` };
  const nav = t => `<div class="arv-qs" role="tablist" aria-label="Quintais">${QUINTAL.map((q, i) => { const T = S.q[i], ok = aberto(i); return `<button role="tab" aria-selected="${i === at}" data-arv-q="${i}" class="${ok ? "" : "off"}"><em>${!ok ? "🔒" : !T ? "🌱" : T.morta ? "🥀" : maduros(T, t) ? "🧺" : pede(T, t) ? "⚠️" : "🌳"}</em><span>${esc(q.n)}<small>${!ok ? `Nível ${q.nv}` : T ? esc(T.nome) : "Vazio"}</small></span></button>` }).join("")}</div>`;
  function pinta(rola) {
    if (!el0 || !el0.isConnected) return; const t = Date.now(), T = S.q[at], ok = aberto(at), Q = QUINTAL[at]; tela = "jogo";
    const qs = el0.querySelector(".arv-qs"), sx = qs ? qs.scrollLeft : 0; let b = "";
    if (!ok) b = `<div class="arv-cena arv-fechado"><svg viewBox="0 -90 720 850" aria-hidden="true">${cena(at, null, t)}</svg><div class="arv-lock"><span>🔒</span><h3>${esc(Q.n)}</h3><p>Abre no nível ${Q.nv}. Cuide bem das suas árvores para ganhar XP.</p></div></div>`;
    else if (!T) b = escolhe(Q);
    else {
      const e = etapa(T.g), cl = noite(t) && NOITE[clima(t)] || CLIMA[clima(t)], m = maduros(T, t), falta = e < 4 ? (ETAPA[e + 1] - T.g) : 0, pv = e < 4 ? (T.g - ETAPA[e]) / (ETAPA[e + 1] - ETAPA[e]) : 1, idade = Math.floor((t - T.nasc) / 864e5) + 1;
      b = `<div class="arv-cena"><svg viewBox="0 -90 720 850" role="group" aria-label="${esc(T.nome)}, ${NE[e].toLowerCase()}">${cena(at, T, t)}</svg><span class="arv-cl" title="${cl[2]}">${cl[0]} ${cl[1]}</span>${T.morta ? "" : `<p class="arv-fala" aria-live="polite">${esc(frase(T, t))}</p>`}</div>`;
      b += T.morta ? `<section class="arv-card arv-fim"><h3>${esc(T.nome)} morreu 🥀</h3><p>O que mais pesou foi: <b>${esc(T.causa || "falta de cuidado")}</b>. Ela viveu ${dur((T.morta - T.nasc) / H)}${T.cp ? ` e deu ${T.cp} ${T.cp === 1 ? TIPO[T.k].f : TIPO[T.k].fs}` : ""}.</p><p class="muted">Seu nível e sua cesta continuam com você.</p><button class="btn" data-arv="nova">🌱 Plantar de novo</button></section>`
        : `<section class="arv-card"><header><div><h3>${esc(T.nome)}</h3><small>${TIPO[T.k].n} · ${NE[e]} · dia ${idade}</small></div>${m ? `<button class="btn sm" data-arv="colher">🧺 Colher ${m}</button>` : ""}</header>
        <div class="arv-bs">${barra("Água", T.agua, "💧")}${barra("Sol", T.sol, "☀️")}${barra("Adubo", T.adubo, "🪱")}${barra("Saúde", T.hp, "❤️", "#F2618B")}</div>
        <div class="arv-cres"><i><u style="transform:scaleX(${pv})"></u></i><small>${e < 4 ? `Vira ${NE[e + 1].toLowerCase()} em ${dur(falta)}, se for bem cuidada` : T.fr.length ? `${T.fr.length} ${T.fr.length === 1 ? "fruto" : "frutos"} no pé${m ? `, ${m} no ponto` : ". Amadurece em umas 14 h"}` : "Bem cuidada, dá frutos ao longo do dia"}</small></div>
        <div class="arv-ac">${acoes(T, t).map(([id, i, n, s, x]) => `<button data-arv-do="${id}" class="${x || ""}"><em>${i}</em><b>${n}</b><small>${s}</small></button>`).join("")}</div>
        ${T.log.length ? `<details class="arv-log"><summary>Diário da árvore</summary><ul>${T.log.map(([q, x]) => `<li>${esc(x)} <small>${rel(new Date(q).toISOString())}</small></li>`).join("")}</ul></details>` : ""}<button class="link arv-arr" data-arv="arrancar">Arrancar e plantar outra</button></section>`;
    }
    el0.innerHTML = `<div class="arv">${topo()}${nav(t)}${b}</div>`; const nq = el0.querySelector(".arv-qs"); nq.scrollLeft = sx; if (rola) { const s = nq.querySelector("[aria-selected=true]"); if (s) nq.scrollTo({ left: s.offsetLeft - nq.clientWidth / 2 + s.clientWidth / 2 }) }
  }
  function acoes(T, t) {
    const n = v => v > 104 ? ["demais!", "nao"] : v >= 88 ? ["já está cheia", "ok"] : v < 35 ? ["precisa!", "quer"] : ["pode dar", ""], a = n(T.agua), s = n(T.sol), d = n(T.adubo), sp = semProt(T, t), cv = T.conv + 4 * H - t;
    const L = [["regar", "🚿", "Regar", ...a], ["sol", noite(t) ? "💡" : "🌞", noite(t) ? "Luz quente" : "Tomar sol", ...s], ["adubo", "🪱", "Adubar", ...d]]; s[0] === "já está cheia" && (L[1][3] = "já pegou bastante"); d[0] === "já está cheia" && (L[2][3] = "já tem bastante");
    L.push(["praga", "🐛", "Tirar praga", T.praga ? `${T.praga} na planta` : "nenhuma", T.praga ? "quer" : "ok"], ["mato", "🌿", "Arrancar mato", T.mato ? `${T.mato} em volta` : "nenhum", T.mato ? "quer" : "ok"], ["galho", "✂️", "Podar", T.galho ? `${T.galho} seco${T.galho > 1 ? "s" : ""}` : etapa(T.g) < 3 ? "quando crescer" : "nenhum seco", T.galho ? "quer" : "ok"]);
    L.push(["prot", "🧣", "Proteger", T.prot > t ? `por mais ${dur((T.prot - t) / H)}` : sp ? "precisa!" : "vento e frio", T.prot > t ? "ok" : sp ? "quer" : ""], ["conv", "💬", "Conversar", cv > 0 ? `daqui a ${dur(cv / H)}` : "ela gosta", cv > 0 ? "ok" : ""]); return L;
  }
  function escolhe(Q) {
    const k = escolha; return `<section class="arv-card arv-esc"><h3>${k ? "Dê um nome" : "Escolha a sua sementinha"}</h3><p class="muted">${k ? `Vai nascer: ${TIPO[k].n.toLowerCase()}.` : `${esc(Q.n)}: cada quintal tem uma árvore. Ela leva uns 6 dias bem cuidada para dar frutos.`}</p>
      <div class="arv-tipos">${Object.keys(TIPO).map(x => `<button data-arv-k="${x}" aria-pressed="${k === x}">${mini(x)}<b>${TIPO[x].n.replace("Árvore de ", "")}</b></button>`).join("")}</div>
      ${k ? `<div class="arv-nome"><input id="arv-nome" maxlength="20" placeholder="Nome da árvore" aria-label="Nome da árvore" autocomplete="off"><button class="btn" data-arv="plantar">🌱 Plantar</button></div>` : ""}</section>`;
  }
  /* ---------- efeitos ---------- */
  const FX = {
    regar: `<g class="arv-reg"><path d="M470 250h96v78h-96zM566 262q44 4 40 40q-4 22-40 20" fill="#3E8BE0" stroke="#2B66AE" stroke-width="7"/><path d="M472 312L416 266L402 284L470 334z" fill="#3E8BE0"/><path d="M420 254l-30 36" stroke="#2B66AE" stroke-width="12" stroke-linecap="round"/></g><g stroke="#7CCBFF" stroke-width="8" stroke-linecap="round">${[...Array(12)].map((_, i) => `<path class="arv-gota" style="animation-delay:${i * .07}s" d="M${330 + i % 6 * 14} ${310 + i % 3 * 16}v18"/>`).join("")}</g>`,
    sol: `<g class="arv-luz"><path d="M620 60L180 760H620z" fill="#FFE68A" opacity=".5"/><circle cx="620" cy="80" r="70" fill="#FFD24D"/></g>`,
    adubo: `<g>${[...Array(14)].map((_, i) => `<circle class="arv-gota" style="animation-delay:${i * .06}s" cx="${270 + i * 14}" cy="${420 + i % 4 * 18}" r="${6 + i % 3 * 2}" fill="${["#6B4326", "#A8713C", "#C9E06B"][i % 3]}"/>`).join("")}</g>`,
    prot: `<text class="arv-sobe" x="360" y="420" text-anchor="middle" font-size="90">🧣</text>`, conv: `<g>${[...Array(6)].map((_, i) => `<text class="arv-sobe" style="animation-delay:${i * .12}s" x="${230 + i * 52}" y="${420 - i % 2 * 50}" font-size="50">${["💚", "🎵", "💬"][i % 3]}</text>`).join("")}</g>`,
  };
  const mais = t => `<text class="arv-sobe" x="360" y="330" text-anchor="middle" font-size="44" font-weight="800" fill="#fff" stroke="#17214A" stroke-width="9" paint-order="stroke" font-family="var(--f-head)">${t}</text>`;
  function fx(h) { const g = el0 && el0.querySelector("#arv-fx"); if (!g) return; const s = document.createElementNS("http://www.w3.org/2000/svg", "g"); s.innerHTML = h; g.append(s); fxT = Date.now() + 1300; setTimeout(() => s.remove(), 1500) }
  const diz = m => { fala = { m, t: Date.now() } };
  /* ---------- cuidar ---------- */
  function faz(a) {
    simula(); const T = S.q[at], t = Date.now(); if (!T || T.morta) return pinta(); let x = 0, f = FX[a] || "";
    const enche = (c, n, r) => { const v = T[c]; x = v < 85 ? Math.round((100 - v) * .12) + 1 : 0; T[c] = Math.min(135, v + n); if (T[c] > 104) { diz(r); som("nao") } else { diz(["Que delícia!", "Ahhh, obrigada!", "Bem na hora!"][Math.random() * 3 | 0]); som("parte") } };
    if (a === "regar") enche("agua", 30, "Chega! Vou me afogar!"); else if (a === "sol") enche("sol", 35, "Tá queimando! Chega de sol."); else if (a === "adubo") enche("adubo", 45, "Adubo demais queima a raiz!");
    else if (a === "praga" || a === "mato" || a === "galho") { if (!T[a]) { toast(a === "praga" ? "Nenhuma praga por aqui." : a === "mato" ? "Está limpinho em volta." : "Nenhum galho seco para podar."); return } T[a]--; x = { praga: 6, mato: 4, galho: 8 }[a]; diz({ praga: "Ufa, sai, bicho!", mato: "Agora respiro melhor.", galho: "Adorei o corte novo!" }[a]); som("poe") }
    else if (a === "prot") { const p = semProt(T, t); if (T.prot > t) { toast("Ela já está protegida."); return } T.prot = t + 24 * H; x = p ? 8 : 0; diz(p ? "Agora sim, segura firme!" : "Que cachecol bonito!"); som("poe") }
    else if (a === "conv") { if (T.conv + 4 * H > t) { toast("Ela está pensando no que você falou. Volte mais tarde."); return } T.conv = t; T.g += .5; x = 5; diz(["Você é a minha pessoa favorita.", "Conta mais! Plantas adoram fofoca.", "Se eu tivesse braços, te abraçava."][Math.random() * 3 | 0]); som("parte") }
    ganha(x); salva(); pinta(); fx(f + (x ? mais(`+${x} XP`) : ""));
  }
  function colhe(sl) {
    simula(); const T = S.q[at], t = Date.now(); if (!T || T.morta) return pinta(); const L = T.fr.filter(f => t - f[1] >= MADURO * H && (sl == null || f[0] === sl)); if (!L.length) return pinta();
    T.fr = T.fr.filter(f => !L.includes(f)); let m = 0; L.forEach(f => { m += f[2] ? 15 : 4 }); T.cp += L.length; S.tot[T.k] = (S.tot[T.k] || 0) + L.length; S.pend = Math.min(300, S.pend + m); ganha(6 * L.length); som("acha"); diz(L.some(f => f[2]) ? "Era um fruto dourado!" : "Pode levar, eu faço mais!");
    if (typeof hubScore === "function") hubScore("arvore", Object.values(S.tot).reduce((a, b) => a + b, 0)); salva(); pinta(); fx(mais(`+${6 * L.length} XP`)); paga();
  }
  /* moedas: o que passar do limite do dia fica guardado para o próximo */
  async function paga() { if (pagando || !user || S.pend <= 0 || typeof mgEarn !== "function") return; pagando = true; const k = dono; try { for (let i = 0; i < 4 && S.pend > 0; i++) { const n = Math.min(20, S.pend), g = await mgEarn("arvore", n, "c" + Date.now() + i); if (k !== dono || !(g > 0)) break; S.pend -= Math.min(n, g); salva() } } catch (e) { } pagando = false }
  function cesta() { const n = Object.values(S.tot).reduce((a, b) => a + b, 0); modalShell(`<h2>🧺 Minha cesta</h2><p class="sub">${n ? `${n} ${n === 1 ? "fruto colhido" : "frutos colhidos"} até agora` : "Você ainda não colheu nada."}</p><div class="arv-ces">${Object.keys(TIPO).map(k => `<div class="${S.tot[k] ? "" : "off"}">${iconeF(k)}<b>${S.tot[k] || 0}</b><small>${TIPO[k].fs}</small></div>`).join("")}</div>${S.pend ? `<p class="muted">${S.pend} moedas esperando o limite de amanhã.</p>` : ""}<button class="btn ghost" data-arv-rk>🏆 Ranking de amigos</button>`, false) }

  document.addEventListener("click", async e => {
    if (e.target.closest("[data-arv-rk]")) return hubRanking("arvore"); if (!el0 || !el0.isConnected || !el0.contains(e.target)) return; let b;
    if ((b = e.target.closest("[data-arv-do]"))) return faz(b.dataset.arvDo); if ((b = e.target.closest("[data-arv-tq]"))) return faz(b.dataset.arvTq); if ((b = e.target.closest("[data-arv-fr]"))) return colhe(+b.dataset.arvFr);
    if ((b = e.target.closest("[data-arv-q]"))) { at = +b.dataset.arvQ; escolha = null; fala = null; S.vis = at; local(); simula(); return pinta(true) }
    if ((b = e.target.closest("[data-arv-k]"))) { escolha = b.dataset.arvK; const v = $("#arv-nome") && $("#arv-nome").value; pinta(); const i = $("#arv-nome"); if (i) { i.value = v || ""; i.scrollIntoView({ block: "center", behavior: "smooth" }) } return }
    if (!(b = e.target.closest("[data-arv]"))) return; const a = b.dataset.arv;
    if (a === "colher") colhe(); else if (a === "cesta") cesta();
    else if (a === "plantar" && escolha && aberto(at) && !S.q[at]) { const n = $("#arv-nome").value.trim() || TIPO[escolha].n.replace("Árvore de ", "Pé de "); S.q[at] = planta(escolha, n.slice(0, 20)); escolha = null; diz("Oi! Me rega para eu acordar?"); som("acha"); salva(); pinta(); scrollTo({ top: 0, behavior: "smooth" }) }
    else if (a === "nova") { S.q[at] = null; escolha = null; salva(); pinta() }
    else if (a === "arrancar") { const i = at; if (await JB.pergunta(el0, "Arrancar esta árvore?", "Ela some de vez e o quintal volta para a sementinha. Seu nível e sua cesta continuam.", "Arrancar")) { S.q[i] = null; escolha = null; salva(); pinta() } }
  });
  document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && el0 && el0.contains(e.target) && e.target.matches && e.target.matches(".arv-tq")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })) } else if (e.key === "Enter" && e.target.id === "arv-nome") { const b = el0 && el0.querySelector("[data-arv=plantar]"); if (b) b.click() } });
  const livre = () => el0 && el0.isConnected && !document.hidden && Date.now() > fxT && !el0.querySelector(".jb-perg,details[open]") && !/INPUT/.test((document.activeElement || {}).tagName || "");
  async function mount(el) {
    el0 = el; tela = "abre"; el.innerHTML = `<div class="hub-load"><span class="hub-spin"></span>Abrindo o quintal…</div>`;
    try { await hubNeed("jogos-base.js"); await abre() } catch (e) { el.innerHTML = `<p class="muted">Não consegui abrir o jogo. Confira a internet e tente de novo.</p>`; return }
    if (!el.isConnected || tela !== "abre" || el0 !== el) return; simula(); const t = Date.now(), p = S.q.findIndex(T => pede(T, t)); at = p >= 0 ? p : Math.min(S.vis || 0, QUINTAL.length - 1); if (!aberto(at)) at = 0; pinta(true); paga();
    clearInterval(tm); tm = setInterval(() => { if (S.q.some(Boolean) && livre() && S.q[at]) { simula(); pinta() } }, 20000);
  }
  AR_EXT.arvore = { mount, stop() { clearInterval(tm); if (sT) nuvem(); el0 = null; tela = "" }, _t: { get S() { return S }, set S(v) { S = arruma(v) }, simula, planta, passo, etapa, clima, QUINTAL, TIPO, cena, pinta, nivel, zero, set at(v) { at = v }, H } };
})();
