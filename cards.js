/* Jogos Enzola — Duelo de Cartas (Minigames)
   Cartas: personagens, bichos, fotos de hipopótamos do álbum, skins do Enzola e o Coringa. Modos: partida rápida (3 níveis,
   mão sorteada ou o seu baralho de 12 cartas), campanha com 12 adversários e duelo com amigos (tabela card_duels). */
const cgIc = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const CG_ATT = [{ k: "for", n: "Força", i: cgIc('<path d="M3 9v6M6 6.5v11M18 6.5v11M21 9v6M6 12h12"/>') }, { k: "fof", n: "Fofura", i: cgIc('<path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.300C20 15 12 20 12 20z" fill="currentColor"/>') }, { k: "sor", n: "Sorte", i: cgIc('<g fill="currentColor" stroke="none"><circle cx="8.2" cy="6.5" r="3.9"/><circle cx="15.8" cy="6.5" r="3.9"/><circle cx="8.2" cy="13.5" r="3.9"/><circle cx="15.8" cy="13.5" r="3.9"/></g><path d="M12 11c.5 4 1.5 7 4 10"/>') }, { k: "esp", n: "Esperteza", i: cgIc('<path d="M9 18h6M10 21h4M8.5 15C6.5 13.5 5.5 11.8 5.5 9.500a6.5 6.5 0 0 1 13 0c0 2.3-1 4-3 5.500z"/>') }];
const CG_RAR = ["", "Comum", "Rara", "Épica", "Lendária"];
const CG_BASE = [0, 34, 48, 62, 78];
const CG_REWARD = { hand: 5 };
// [id, nome, tipo, imagem, raridade, [atributos fortes]]
const CG_DEF = [
  ["c1", "Cão do zap", "chr", "convite/c1.jpg", 1, ["esp", "sor"]], ["c2", "Galo de casaco", "chr", "convite/c2.jpg", 2, ["fof", "sor"]],
  ["c3", "Leão", "chr", "convite/c3.jpg", 3, ["for"]], ["c4", "Canguru Roger", "chr", "convite/c4.jpg", 3, ["for"]],
  ["c5", "Gamer de fone", "chr", "convite/c5.jpg", 2, ["esp"]], ["c6", "Pica-pau", "chr", "convite/c6.jpg", 2, ["sor", "esp"]],
  ["c8", "Apresentador", "chr", "convite/c8.jpg", 3, ["sor", "esp"]], ["c9", "Cavalo chique", "chr", "convite/c9.jpg", 2, ["for", "fof"]],
  ["c10", "Zé goiaba", "chr", "convite/c10.jpg", 1, ["fof", "sor"]], ["c11", "Cachorro sábio", "chr", "convite/c11.jpg", 2, ["esp"]],
  ["c12", "paiN Alpha", "chr", "convite/c12.jpg", 2, ["sor"]], ["c13", "Vaca esperta", "chr", "convite/c13.jpg", 1, ["esp", "for"]],
  ["c14", "Lata roxa", "chr", "convite/c14.jpg", 1, ["sor"]], ["c15", "Veadinho", "chr", "convite/c15.jpg", 1, ["fof"]],
  ["c16", "CJ", "chr", "convite/c16.jpg", 3, ["for", "esp"]], ["c17", "Gatinho", "chr", "convite/c17.jpg", 1, ["fof"]],
  ["x-padre", "Hulk Padre", "chr", "cards/x-padre.webp", 3, ["for", "sor"]], ["x-pato", "Pato Josefo", "chr", "cards/x-pato.webp", 1, ["fof"]],
  ["x-hamster", "Hamster na câmera", "chr", "cards/x-hamster.webp", 2, ["fof", "sor"]], ["x-lagartixa", "Calango do Mica", "chr", "cards/x-lagartixa.webp", 2, ["esp", "fof"]],
  ["h42", "Hipo submerso", "pic", "cards/p-h42.webp", 2, ["esp"]], ["h02", "Hipo de perfil", "pic", "cards/p-h02.webp", 1, ["for"]],
  ["h07", "Hipo na plantação", "pic", "cards/p-h07.webp", 1, ["sor"]], ["h09", "Hipo turbo", "pic", "cards/p-h09.webp", 3, ["for", "sor"]],
  ["h08", "Bocão", "pic", "cards/p-h08.webp", 3, ["for"]], ["h46", "Bebê nadador", "pic", "cards/p-h46.webp", 2, ["fof"]],
  ["h15", "Hipo sorridente", "pic", "cards/p-h15.webp", 2, ["fof", "sor"]], ["h16", "Bocejo real", "pic", "cards/p-h16.webp", 3, ["for", "esp"]],
  ["h52", "Hipo do zoológico", "pic", "cards/p-h52.webp", 1, ["for"]], ["h53", "Bebê gordinho", "pic", "cards/p-h53.webp", 2, ["fof"]],
  ["h18", "Hipo imponente", "pic", "cards/p-h18.webp", 3, ["for", "esp"]], ["h19", "Hipo e os peixes", "pic", "cards/p-h19.webp", 2, ["esp", "fof"]],
  ["h38", "Hipo furacão", "pic", "cards/p-h38.webp", 3, ["for"]], ["h20", "Hipo curioso", "pic", "cards/p-h20.webp", 1, ["esp"]],
  ["h05", "Hipo do rio", "pic", "cards/p-h05.webp", 1, ["sor"]],
  ["h17", "Hipo sonolento", "pic", "cards/p-h17.webp", 1, ["sor"]], ["h14", "Hipo do lago verde", "pic", "cards/p-h14.webp", 2, ["fof", "sor"]],
  ["h13", "Bebê sentadinho", "pic", "cards/p-h13.webp", 2, ["fof"]], ["h04", "Hipo e o passarinho", "pic", "cards/p-h04.webp", 3, ["for", "esp"]],
  ["h44", "Hipo no gramado", "pic", "cards/p-h44.webp", 1, ["for"]],
  ["festeiro", "Festeiro", "skin", "", 2, ["fof", "sor"]], ["chef", "Chef", "skin", "", 2, ["esp", "fof"]], ["fone", "DJ de fone", "skin", "", 2, ["sor", "esp"]],
  ["pirata", "Pirata", "skin", "", 2, ["for", "sor"]], ["cauboi", "Caubói", "skin", "", 3, ["for", "sor"]], ["mago", "Mago", "skin", "", 3, ["esp"]],
  ["cavalheiro", "Cavalheiro", "skin", "", 3, ["esp", "fof"]], ["heroi", "Super-herói", "skin", "", 3, ["for"]], ["cruzeirense", "Enzola Cruzeirense", "skin", "", 3, ["for", "sor"]], ["rei", "Enzola King", "skin", "", 4, ["for", "esp"]],
  ["dourado", "Hipopótamo de ouro", "skin", "", 4, ["sor", "fof"]], ["ff", "Enzola Free Fire", "skin", "", 4, ["for", "sor"]],
  ["ave", "Enzola Pássaro", "skin", "", 4, ["esp", "fof"]], ["colecionador", "Colecionador", "skin", "", 4, ["sor", "esp"]],
  // cartas que chegaram depois: skins e personagens novos (arte: o retrato da loja)
  ["caramelo", "Caramelo", "av", "", 2, ["fof", "sor"]], ["capivara", "Capivara", "av", "", 2, ["fof", "esp"]], ["funkeiro", "Funkeiro", "av", "", 2, ["sor"]], ["ninja", "Ninja", "av", "", 3, ["for", "esp"]], ["astronauta", "Astronauta", "av", "", 3, ["esp"]],
  ["cangaceiro", "Cangaceiro", "av", "", 3, ["for"]], ["saci", "Saci", "av", "", 3, ["sor", "esp"]], ["farao", "Faraó", "av", "", 4, ["sor", "esp"]], ["dragao", "Enzola Dragão", "av", "", 4, ["for", "sor"]], ["presidente", "Enzola Presidente", "av", "", 3, ["esp", "sor"]],
  ["palhaco", "Enzola Palhaço", "av", "", 2, ["sor", "fof"]], ["formado", "Enzola Formado", "av", "", 3, ["esp"]], ["esportista", "Enzola Esportista", "av", "", 2, ["for"]], ["cineasta", "Enzola Cineasta", "av", "", 3, ["esp", "fof"]], ["noel", "Enzola Noel", "av", "", 3, ["fof", "sor"]],
  ["reveillon", "Enzola Réveillon", "av", "", 3, ["sor"]], ["folia", "Enzola Folião", "av", "", 2, ["fof", "sor"]], ["coelho", "Enzola Coelho", "av", "", 2, ["fof"]], ["caipira", "Enzola Caipira", "av", "", 2, ["for", "fof"]], ["crianca", "Enzola Criança", "av", "", 1, ["fof"]],
  ["bruxo", "Enzola Bruxo", "av", "", 3, ["esp", "sor"]], ["boia", "Enzola na Boia", "av", "", 1, ["fof", "sor"]], ["flores", "Enzola das Flores", "av", "", 2, ["fof"]], ["paixao", "Enzola Apaixonado", "av", "", 2, ["fof", "sor"]], ["gamer", "Enzola Gamer", "av", "", 2, ["esp"]],
  ["brasil", "Enzola do Brasil", "av", "", 3, ["for", "sor"]], ["aniversario", "Enzola Aniversariante", "av", "", 4, ["fof", "sor"]], ["gala", "Enzola de Gala", "av", "", 4, ["esp", "fof"]], ["noiva", "Enzola Noiva", "av", "", 4, ["fof", "esp"]],
  ["noivo", "Canguru Noivo", "chr", "loja/c-noivo.webp", 4, ["for", "fof"]], ["tigre", "Tigre Pensativo", "chr", "loja/c-tigre.webp", 3, ["esp", "for"]], ["lobo", "Lobo José", "chr", "loja/c-lobo.webp", 3, ["fof", "sor"]],
];
function cgRng(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19 } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 } }
const CG_CARDS = [{ id: "joker", name: "Coringa", type: "joker", rar: 5, img: "hipopotamo.webp", s: { for: 84, fof: 84, sor: 84, esp: 84 } }].concat(CG_DEF.map(([id, name, type, img, rar, focus]) => {
  const r = cgRng(id), s = {};
  for (const a of CG_ATT) s[a.k] = Math.max(8, Math.min(97, Math.round(CG_BASE[rar] + (r() - .5) * 22 + (focus.includes(a.k) ? 15 : 0))));
  return { id, name, type, img: type === "skin" ? `loja/h-${id}.webp` : type === "av" ? `loja/a-${id}.webp` : img, bg: type === "skin" ? `cards/bg-${id}.webp` : "", rar, s };
}));
/* o Coringa vale 84 em tudo: forte em qualquer atributo, mas uma boa carta no atributo certo ganha dele.
   Duelos criados antes da mudança continuam com a regra e o baralho antigos (100 em tudo, 55 cartas). */
const CG_JK = 84, CG_ANTIGAS = 55, CG_MUDOU = Date.parse("2027-01-02T12:00:00Z"), cgVelho = d => Date.parse(d.created_at || 0) < CG_MUDOU;
const cgVal = (c, k, velho) => c.type === "joker" ? (velho ? 100 : CG_JK) : c.s[k];
const cgById = id => CG_CARDS.find(c => c.id === id);

/* ---------- carta (HTML) ---------- */
function cgCardHTML(c, o = {}) {
  const rc = c.type === "joker" ? "rj" : "r" + c.rar;
  const art = c.type === "skin" ? `<div class="cg-art skin" style="background-image:url(${c.bg})"><img src="${c.img}" alt="" draggable="false" loading="lazy"></div>`
    : c.type === "joker" ? `<div class="cg-art joker"><img src="${c.img}" alt="" draggable="false"><span class="cg-jr">CORINGA</span></div>`
    : `<div class="cg-art ${c.type === "av" ? "pic" : c.type}"><img src="${c.img}" alt="" draggable="false" loading="lazy"></div>`;
  const rows = CG_ATT.map(a => {
    const v = Math.min(100, cgVal(c, a.k, o.velho) + ((o.bon || {})[a.k] || 0)), tag = o.pick && o.nao !== a.k ? "button" : "div", on = o.hl === a.k;
    return `<${tag} class="cg-st${on ? " hl" : ""}${o.nao === a.k ? " nao" : ""}"${o.pick && o.nao !== a.k ? ` data-cg="att:${a.k}"` : ""}><i>${a.i}</i><span>${a.n}</span><u><s style="width:${v}%"></s></u><b>${v}</b></${tag}>`;
  }).join("");
  return `<div class="cg-card ${rc} ${o.size || ""} ${o.cls || ""}" data-cid="${c.id}">${art}<div class="cg-top"><b>${esc(c.name)}</b><em>${c.type === "joker" ? "Coringa" : CG_RAR[c.rar]}</em></div><div class="cg-stats">${rows}</div></div>`;
}
const cgBackHTML = (cls = "") => `<div class="cg-card cg-bk ${cls}"><div class="cg-bkin"><img src="jogos/enzola.webp" alt="" draggable="false"><span>ENZOLA</span></div></div>`;

/* ---------- campanha: [carta do adversário, nome, nível, texto da regra, regra] ----------
   b: bônus do adversário · nao: atributo proibido · ini: ele ataca primeiro · inv: vence o menor · fim2: a última rodada vale 2 */
const CG_CAMP = [
  ["c17", "Gatinho", 0, "Sem regra especial. Bom para aquecer.", {}], ["x-pato", "Pato Josefo", 0, "Ele tem +8 de Fofura.", { b: { fof: 8 } }], ["c10", "Zé goiaba", 0, "Ele tem +12 de Sorte.", { b: { sor: 12 } }], ["c6", "Pica-pau", 1, "A última rodada vale 2.", { fim2: 1 }],
  ["c13", "Vaca esperta", 1, "Ela tem +10 de Esperteza.", { b: { esp: 10 } }], ["x-hamster", "Hamster na câmera", 1, "Tudo ao contrário: vence o MENOR valor.", { inv: 1 }], ["c4", "Canguru Roger", 1, "Ele ataca primeiro e tem +5 de Força.", { b: { for: 5 }, ini: 1 }], ["c16", "CJ", 2, "Ninguém pode usar Fofura.", { nao: "fof" }],
  ["x-lagartixa", "Calango do Mica", 2, "Vence o MENOR valor, e a última rodada vale 2.", { inv: 1, fim2: 1 }], ["lobo", "Lobo José", 2, "Ele ataca primeiro e tem +8 de Sorte.", { b: { sor: 8 }, ini: 1 }], ["c3", "Leão", 2, "Ele tem +12 de Força e de Esperteza.", { b: { for: 12, esp: 12 } }], ["rei", "Enzola King", 2, "Ele tem +6 em tudo, sempre vem com o Coringa, e a última rodada vale 2.", { b: { for: 6, fof: 6, sor: 6, esp: 6 }, fim2: 1, jk: 1 }]];
const CG_MUNDOS = [["Bairro", "#2f9e5b", 4], ["Cidade", "#c9851a", 4], ["Final", "#a83254", 4]], CG_RIV = [["x-pato", "Pato Josefo", "Fácil"], ["c11", "Cachorro sábio", "Normal"], ["c16", "CJ", "Difícil"]], CG_MU = [1, 1.5, 2], CG_MO = [8, 15, 24];
/* baralho: 12 cartas diferentes que custam no máximo 28 (Comum 1, Rara 2, Épica 3, Lendária 4, Coringa 5) */
const CG_BN = 12, CG_BC = 28, cgCusto = L => L.reduce((a, c) => a + c.rar, 0);
function cgAuto(rnd = Math.random, max = CG_BC, foco) {   // monta um baralho dentro do limite
  const P = CG_CARDS.filter(c => c.type !== "joker").map(c => [c, (foco ? Math.max(...foco.map(k => c.s[k])) : Math.max(...CG_ATT.map(a => c.s[a.k]))) - c.rar * 13 + rnd() * 14]).sort((a, b) => b[1] - a[1]).map(x => x[0]), L = [];
  for (const c of P) { if (L.length === CG_BN) break; if (cgCusto(L) + c.rar + (CG_BN - L.length - 1) <= max) L.push(c) } return L;
}

/* ---------- estado ---------- */
let cg = { view: "menu" };
const cgCfg = () => ({ nv: 1, mao: "s", aba: "r", ...(lsGet("cg-cfg") || {}) }), cgPoe = o => lsSet("cg-cfg", { ...cgCfg(), ...o });
const cgShuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const cgStats = () => { lg = lg || lgLoad(); const s = lg.cards = lg.cards || { plays: 0, wins: 0, best: 0, day: "", earned: 0 }; return s };
const cgDeckK = () => "cg-deck:" + (user ? user.id : "x"), cgDeck = () => { const L = (lsGet(cgDeckK()) || []).map(cgById).filter(Boolean); return L.length === CG_BN && cgCusto(L) <= CG_BC ? L : null };
/* valor da carta nesta partida: soma o bônus do adversário; no modo ao contrário, o computador enxerga invertido */
const cgV = (c, k, pc) => Math.min(100, cgVal(c, k) + (pc && cg.re.b && cg.re.b[k] || 0)), cgN = (c, k, pc) => cg.re.inv ? 100 - cgV(c, k, pc) : cgV(c, k, pc), cgAts = () => CG_ATT.map(a => a.k).filter(k => k !== cg.re.nao);
function cgNew(o = {}) {
  const c = cgCfg(), d = AK.dia, rnd = d ? AK.rnd() : Math.random, fase = o.fase || 0, F = fase && CG_CAMP[fase - 1], nv = d ? 1 : F ? F[2] : c.nv, re = F ? F[4] : {}, H = CG_REWARD.hand, meu = !d && c.mao === "b" && cgDeck(), jk = cgById("joker");
  const P = cgShuffle(CG_CARDS, rnd); let you, cpu, resto = [];
  if (meu) { const M = cgShuffle(meu); you = M.slice(0, H); resto = M.slice(H) } else you = P.slice(0, H);
  if (meu || F) { const foco = F ? (re.b ? Object.keys(re.b) : null) : null, B = re.inv ? cgShuffle(CG_CARDS.filter(x => x.rar < 4)) : cgAuto(Math.random, [22, 27, 31][nv], foco); cpu = cgShuffle(B.filter(x => !you.includes(x))).slice(0, H) } else cpu = P.slice(H, 2 * H);
  if (re.jk && !you.includes(jk)) cpu[0] = jk;
  cg = { view: "game", nv, fase, re, dia: d, meu: !!meu, you, cpu, resto, troca: meu ? [] : null, round: 1, sy: 0, sc: 0, mar: 0, sq: 0, phase: "pick", fx: "" }; AK.start("cards"); AK.snd("mundo"); cgStartRound(); cgSalva();
}
const cgNome = () => cg.fase ? CG_CAMP[cg.fase - 1][1] : CG_RIV[cg.nv][1];
/* guarda a partida pelo nome das cartas */
const cgSalva = () => { if (cg.view !== "game" || cg.phase === "end") return; const o = { ...cg, sel: null, res2: null }; for (const k of ["you", "cpu", "resto"]) o[k] = cg[k].map(c => c.id); for (const k of ["yc", "cc"]) o[k] = cg[k] && cg[k].id; cg.dia ? MZ.poeDia("cards", { st: o }) : MZ.guarda("cards", o) };
function cgVolta(o) { cg = { ...o, sel: null, fx: "" }; for (const k of ["you", "cpu", "resto"]) cg[k] = o[k].map(cgById); for (const k of ["yc", "cc"]) cg[k] = o[k] ? cgById(o[k]) : null; AK.start("cards"); cgRender() }
function cgStartRound() { const ini = cg.re.ini ? 1 : 0; cg.atk = (cg.round + ini) % 2 ? "you" : "cpu"; cg.sel = null; cg.att = null; cg.yc = null; cg.cc = null; cg.res = null; cg.phase = "pick"; if (cg.atk === "cpu") cgCpuAttack() }
const cgGuardaJ = h => { const usa = cg.round >= 4 || cg.sc < cg.sy, p = h.filter(c => c.type !== "joker" || usa); return p.length ? p : h };
function cgCpuAttack() {
  const h = cg.cpu, R = Math.random, A = cgAts(); let card, att;
  if (cg.nv === 0) { card = h[Math.floor(R() * h.length)]; att = R() < .5 ? A[Math.floor(R() * A.length)] : A.slice().sort((x, y) => cgN(card, y, 1) - cgN(card, x, 1))[0] }
  else {
    const op = []; for (const c of cgGuardaJ(h)) for (const a of A) op.push({ c, a, v: cgN(c, a, 1) + R() * (cg.nv === 1 ? 22 : 3) }); op.sort((x, y) => y.v - x.v); const top = op[0], bom = op.filter(o => o.v >= 84 && o.c !== top.c).sort((x, y) => x.v - y.v)[0], e = cg.nv === 2 && bom && cg.round < 4 ? bom : top; card = e.c; att = e.a;
  }
  cg.cc = card; cg.att = att;
}
function cgCpuDefend(att) {
  const h = cg.cpu, R = Math.random, L = cgGuardaJ(h).slice().sort((x, y) => cgN(x, att, 1) - cgN(y, att, 1)), ult = L[L.length - 1];
  if (cg.nv === 0) return R() < .35 ? ult : h[Math.floor(R() * h.length)]; if (cg.nv === 1) return R() < .65 ? ult : h[Math.floor(R() * h.length)];
  const fortes = L.filter(c => cgN(c, att, 1) >= 76); if (fortes.length) return fortes[0]; return cg.round >= 4 ? ult : L[0];   // difícil: gasta a menor carta que ainda é forte; sem nenhuma, sacrifica a pior
}
function cgResolve() {
  const a = cgV(cg.yc, cg.att), b = cgV(cg.cc, cg.att, 1), v = a === b ? 0 : (a > b) !== !!cg.re.inv ? 1 : -1, vale = cg.re.fim2 && cg.round === 5 ? 2 : 1; cg.res = v > 0 ? "you" : v < 0 ? "cpu" : "draw"; cg.va = a; cg.vb = b;
  if (v > 0) { cg.sy += vale; cg.mar += Math.abs(a - b); cg.sq++; AK.add("rod"); AK.max("seq", cg.sq); AK.max("dif", Math.abs(a - b)); if (cg.yc.rar === 1) AK.add("comum") } else { cg.sq = 0; if (v < 0) cg.sc += vale; else cg.emp = 1 } if (v <= 0) cg.perdeu = 1;
  cg.you = cg.you.filter(c => c !== cg.yc); cg.cpu = cg.cpu.filter(c => c !== cg.cc); cg.phase = "reveal"; cg.fx = "flip"; cg.troca = null; AK.snd(v > 0 ? "ouro" : v < 0 ? "bate" : "vira"); AK.vib(v > 0 ? [20, 30, 20] : 20); cgSalva();
}
function cgFinish() {
  const st = cgStats(), win = cg.sy > cg.sc, draw = cg.sy === cg.sc, d = cg.sy - cg.sc; st.plays++; cg.won = win; cg.draw = draw; cg.level = win ? (d >= 3 ? 3 : d) : 0; if (win) { st.wins++; st.best = Math.max(st.best || 0, cg.level) } lgSave(true);
  AK.add("fim"); if (win) { AK.add("vit"); if (!cg.perdeu) AK.add("perf"); if (!cg.fase && cg.nv >= 1) AK.add("vmed"); if (!cg.fase && cg.nv === 2) AK.add("vdif") }
  const g = cg.fase && win ? AK.ganhou("cards", cg.fase, cg.level) : 0, pts = Math.round((cg.sy * 40 + cg.mar + (win ? 100 : 0)) * CG_MU[cg.nv]), moe = win ? (cg.fase ? (g ? [8, 12, 20][cg.nv] : 4) : CG_MO[cg.nv] + (cg.level - 1) * 3) : draw ? 3 : 0;
  cg.fim = AK.end("cards", cg.fase ? 0 : pts, { rank: !cg.fase, src: "cards", coins: moe }); cg.phase = "end"; AK.snd(win ? "vitoria" : "bate"); if (cg.dia) MZ.poeDia("cards", { fim: 1, pts, st: null }); else MZ.limpa("cards");
}

/* ---------- telas ---------- */
function cgHTML() {
  if (cg.view === "coll") return cgCollHTML(); if (cg.view === "deck") return cgDeckHTML(); if (cg.view === "game") return cgGameHTML(); if (cg.view === "pvp") return cgPvHTML(); if (cg.view === "fase") return cgFaseHTML();
  const c = cgCfg(), s = MZ.salvo("cards"), dk = cgDeck(), mao = MZ.opcoes("Suas cartas", "data-cg-mao", [["s", "Sorteadas"], ["b", "Meu baralho"]], c.mao) + (c.mao === "b" ? `<button class="msa-ct cg-mb" data-cg="deck"><span><b>${dk ? "Editar meu baralho" : "Montar meu baralho"}</b><small>${dk ? `12 cartas, custo ${cgCusto(dk)} de ${CG_BC}` : "Escolha 12 cartas"}</small></span></button>` : "");
  return `<div class="ar-game msa">${mgHud("Duelo de Cartas")}<div class="msa-g"><section class="msa-c msa-pr"><div class="msa-capa" style="background-image:url(capas/cards.webp)"></div>
      ${s ? `<button class="msa-ct" data-cg="volta"><span><b>Continuar partida</b><small>${s.fase ? "Campanha, fase " + s.fase : CG_RIV[s.nv][1]}: ${s.sy} a ${s.sc}</small></span></button>` : ""}
      ${MZ.opcoes("Modo", "data-cg-aba", [["r", "Partida rápida"], ["c", "Campanha"]], c.aba)}${mao}
      ${c.aba === "c" ? AK.mapa("cards", CG_MUNDOS, "data-cg", n => CG_CAMP[n - 1][1]) : `${MZ.rivais("data-cg-nv", CG_RIV.map(([i, n, v]) => [`loja/c-${i}.webp`, n, v]), c.nv)}<button class="btn msa-go" data-cg="play"${c.mao === "b" && !dk ? " disabled" : ""}>Jogar</button>`}</section>
    <div class="msa-l"><section class="msa-c"><h3>Com amigos</h3><p>5 rodadas com cartas sorteadas. Cada um joga quando puder.</p>${cgDuelsHTML()}</section><section class="msa-c"><h3>Coleção</h3><p>${CG_CARDS.length} cartas, todas liberadas para o seu baralho.</p><button class="btn ghost" data-cg="coll">Ver todas as cartas</button></section>${AK.strip("cards")}</div></div></div>`;
}
const cgOrdem = () => [...CG_CARDS].sort((a, b) => b.rar - a.rar || a.name.localeCompare(b.name));
function cgCollHTML() {
  return `<div class="ar-game msa"><div class="ar-hud"><button class="btn ghost sm" data-cg="menu">Voltar</button><b class="cg-ttl">Todas as cartas</b></div>
    <p class="msa-nt">Toque numa carta para ampliar. São ${CG_CARDS.filter(c => c.type === "chr").length} personagens, ${CG_CARDS.filter(c => c.type === "pic").length} hipopótamos do álbum, ${CG_CARDS.filter(c => c.type === "skin" || c.type === "av").length} skins e o Coringa.</p>
    <div class="cg-coll">${cgOrdem().map(c => `<button class="cg-cb" data-cg="zoom:${c.id}" aria-label="Ampliar ${esc(c.name)}">${cgCardHTML(c, { size: "sm" })}</button>`).join("")}</div></div>`;
}
function cgDeckHTML() {
  const L = cg.dk, cu = cgCusto(L), ok = L.length === CG_BN && cu <= CG_BC, fl = cg.fl || "t", V = cgOrdem().filter(c => fl === "m" ? L.includes(c) : fl === "t" || String(c.rar) === fl);
  return `<div class="ar-game msa"><div class="ar-hud"><button class="btn ghost sm" data-cg="menu">Voltar</button><b class="cg-ttl">Meu baralho</b></div>
    <section class="msa-c cg-dq"><div class="cg-dn"><p><b>${L.length}</b> de ${CG_BN} cartas</p><p class="${cu > CG_BC ? "ruim" : ""}"><b>${cu}</b> de ${CG_BC} de custo</p></div><p class="msa-nt">Comum custa 1, Rara 2, Épica 3, Lendária 4 e Coringa 5. Na partida, 5 das 12 vão para a sua mão, e você pode trocar até 2.</p>
      <div class="cg-av">${CG_ATT.map(a => { const v = L.length ? Math.round(L.reduce((x, c) => x + cgVal(c, a.k), 0) / L.length) : 0; return `<span>${a.i}<b>${a.n}</b><em>${v}</em><i><u style="transform:scaleX(${v / 100})"></u></i></span>` }).join("")}</div>
      <div class="acts"><button class="btn" data-cg="dsalva"${ok ? "" : " disabled"}>Salvar</button><button class="btn ghost" data-cg="dauto">Montar para mim</button><button class="btn ghost" data-cg="dlimpa">Limpar</button></div></section>
    <div class="cg-fl2" role="group" aria-label="Filtro">${[["t", "Todas"], ["m", "No baralho"], ["1", "Comuns"], ["2", "Raras"], ["3", "Épicas"], ["4", "Lendárias"]].map(([k, n]) => `<button class="chip" data-cg="dfil:${k}" aria-pressed="${fl === k}">${n}</button>`).join("")}</div>
    <div class="cg-coll">${V.map(c => { const d = L.includes(c), nao = !d && (L.length >= CG_BN || cu + c.rar > CG_BC); return `<button class="cg-cb cg-es${d ? " tem" : ""}" data-cg="dpoe:${c.id}" aria-pressed="${d}"${nao ? " disabled" : ""} aria-label="${esc(c.name)}, custo ${c.rar}">${cgCardHTML(c, { size: "sm" })}<em>${c.rar}</em></button>` }).join("") || `<p class="msa-nt">Nenhuma carta aqui ainda.</p>`}</div></div>`;
}
function cgFaseHTML() {
  const n = cg.fase, F = CG_CAMP[n - 1], c = cgCfg(), dk = cgDeck(), b = F[4].b || {};
  return `<div class="ar-game msa"><div class="ar-hud"><button class="btn ghost sm" data-cg="menu">Voltar</button><b class="cg-ttl">Fase ${n}</b></div><section class="msa-c cg-fa"><div class="cg-fc">${cgCardHTML(cgById(F[0]), { size: "md", bon: b })}</div><div><h3>${n === 12 ? "Chefão: " : ""}${F[1]}</h3><p class="cg-rg">${F[3]}</p><p>${["Fácil", "Normal", "Difícil"][F[2]]}. Ganhe por 3 ou mais para levar 3 estrelas.</p>${AK.estSvg(AK.estrela("cards", n), 24)}
    ${MZ.opcoes("Suas cartas", "data-cg-mao", [["s", "Sorteadas"], ["b", "Meu baralho"]], c.mao)}${c.mao === "b" && !dk ? `<button class="btn ghost" data-cg="deck">Montar meu baralho</button>` : ""}<button class="btn msa-go" data-cg="vai"${c.mao === "b" && !dk ? " disabled" : ""}>Começar</button></div></section></div>`;
}
function cgGameHTML() {
  const g = cg, you = g.atk === "you", over = g.phase === "end", nm = esc(cgNome()), o2 = { bon: g.re.b }, tr = g.troca && g.round === 1 && g.phase === "pick";
  const slotY = g.yc || (g.phase === "pick" && g.sel) || null, showC = g.phase === "reveal" || over;
  const ySlot = slotY ? cgCardHTML(slotY, { size: "md", cls: (g.fx === "sel" ? "pop " : "") + (g.phase === "reveal" ? "flip " + (g.res === "you" ? "win" : g.res === "cpu" ? "lose" : "") : ""), hl: g.att, pick: you && g.phase === "pick", nao: g.re.nao }) : `<div class="cg-empty">Sua carta</div>`;
  const cSlot = showC && g.cc ? cgCardHTML(g.cc, { size: "md", cls: "flip " + (g.res === "cpu" ? "win" : g.res === "you" ? "lose" : ""), hl: g.att, ...o2 }) : g.cc && !you ? cgBackHTML("md") : `<div class="cg-empty">${nm}</div>`;
  const a0 = g.att && CG_ATT.find(x => x.k === g.att), pill = a0 ? `<span class="cg-pill">${a0.i} ${a0.n}</span>` : ""; let msg = "", acts = "";
  if (tr) { msg = `Quer trocar alguma carta? Escolha até 2.`; acts = `<button class="btn" data-cg="tok">${g.troca.length ? `Trocar ${g.troca.length}` : "Ficar com estas"}</button>` }
  else if (g.phase === "pick") { if (you) msg = g.sel ? `Agora toque no atributo de <b>${esc(g.sel.name)}</b>.` : `<b>Você ataca.</b> Escolha uma carta da sua mão.`; else msg = g.sel ? `Jogar <b>${esc(g.sel.name)}</b> em ${pill}?` : `<b>${nm} atacou com</b> ${pill} Escolha sua carta.`; if (!you && g.sel) acts = `<button class="btn" data-cg="confirm">Jogar esta carta</button>` }
  else if (g.phase === "reveal") { msg = `<b>${g.res === "you" ? "Você venceu a rodada!" : g.res === "cpu" ? `${nm} venceu a rodada.` : "Empate!"}</b> <span>${g.va} a ${g.vb} em ${pill}</span>`; acts = `<button class="btn" data-cg="next">${g.round >= 5 ? "Ver resultado" : "Próxima rodada"}</button>` }
  const hand = g.you.map(c => `<button class="cg-hc${g.sel === c ? " sel" : ""}${tr && g.troca.includes(c.id) ? " sai" : ""}" data-cg="card:${c.id}" ${g.phase !== "pick" ? "disabled" : ""} aria-label="Carta ${esc(c.name)}">${cgCardHTML(c, { size: "sm", hl: !you && g.phase === "pick" ? g.att : null, nao: g.re.nao })}</button>`).join(""); g.fx = "";
  const fim = !over ? "" : g.fase ? AK.overFase(g.fim, { e: g.level, t: g.won ? (g.fase === 12 ? "Você venceu a campanha!" : `${nm} derrotado!`) : g.draw ? "Empate" : `${nm} venceu`, sub: `Placar: ${g.sy} a ${g.sc}.${g.won && g.level < 3 ? " 3 estrelas: ganhar por 3 ou mais." : ""}`, prox: g.won && g.fase < 12 ? `data-cg="fase:${g.fase + 1}"` : "", again: `data-cg="fase:${g.fase}"`, mapa: `data-cg="menu"` }) : AK.over(g.fim, { t: g.won ? (g.perdeu ? "Você venceu!" : "Vitória perfeita!") : g.draw ? "Empate" : `${nm} venceu`, sub: `placar ${g.sy} a ${g.sc}`, again: g.dia ? `data-ak="sairdia"` : `data-cg="play"` });
  return `<div class="ar-game cgj">${mgHud(g.fase ? `Fase ${g.fase}` : "Duelo de Cartas", [], `<button class="btn ghost sm" data-cg="menu">Sair</button>`)}
    <div class="cg-pl"><div><small>Você</small><b>${g.sy}</b></div><ol aria-label="Rodada ${g.round} de 5">${[1, 2, 3, 4, 5].map(i => `<li class="${i < g.round || i === g.round && g.phase !== "pick" ? "foi" : i === g.round ? "vez" : ""}">${g.re.fim2 && i === 5 ? "×2" : i}</li>`).join("")}</ol><div><small>${nm}</small><b>${g.sc}</b></div></div>
    ${g.fase && CG_CAMP[g.fase - 1][3] && !over ? `<p class="cg-rg">${CG_CAMP[g.fase - 1][3]}</p>` : ""}
    <div class="ar-stage cg-me"><div class="cg-arena"><div class="cg-slot">${ySlot}</div><div class="cg-slot">${cSlot}</div></div>${over ? `<div class="xz-ov">${fim}</div>` : ""}</div>
    ${over ? "" : `<div class="cg-ms${g.phase === "pick" ? " on" : ""}" aria-live="polite"><p>${msg}</p>${acts}</div>`}
    ${g.phase === "pick" ? `<div class="cg-hand">${hand}</div>` : ""}${AK.strip("cards")}</div>`;
}
function cgRender() { const r = $("#cg-root"); if (r) r.innerHTML = cgHTML() }
function cgMount(el) {
  if (el) el.innerHTML = `<div id="cg-root"></div>`; AK.carrega(); if (cg.dia || AK.dia) cg = { view: "menu" };   // a tela pode ser remontada no meio do jogo: só o stop() encerra
  if (AK.dia) { const d = MZ.dia("cards"); if (d.fim) { $("#cg-root").innerHTML = MZ.diaFeito("cards", "Duelo de Cartas", d.pts); return } d.st ? cgVolta(d.st) : cgNew() } cgRender(); cgDuelsLoad();
}
AR_EXT.cards = { mount: cgMount, stop() { cgSalva(); clearInterval(cgD.timer); AK.sair(); cg = { view: "menu" } }, get dbg() { return cg } };

document.addEventListener("click", e => {
  let b = e.target.closest("[data-cg-mao],[data-cg-aba],[data-cg-nv]"); if (b && $("#cg-root")) { const d = b.dataset; cgPoe(d.cgMao ? { mao: d.cgMao } : d.cgAba ? { aba: d.cgAba } : { nv: +d.cgNv }); return cgRender() }
  b = e.target.closest("[data-cg]"); if (!b || !$("#cg-root")) return;
  const [a, v] = b.dataset.cg.split(":");
  if (a === "play") cgNew(cg.fase && cg.view === "game" ? { fase: cg.fase } : {}); else if (a === "vai") cgNew({ fase: cg.fase });
  else if (a === "fase") { AK.sair(); cg = { view: "fase", fase: +v } }
  else if (a === "volta") { const s = MZ.salvo("cards"); if (s) return cgVolta(s) }
  else if (a === "menu") { cgSalva(); AK.sair(); cg = { view: "menu" }; cgDuelsLoad() }
  else if (a === "deck") cg = { view: "deck", dk: (lsGet(cgDeckK()) || []).map(cgById).filter(Boolean), de: cg.fase };
  else if (a === "dpoe") { const c = cgById(v), L = cg.dk; cg.dk = L.includes(c) ? L.filter(x => x !== c) : [...L, c]; AK.snd("vira"); const y = $("#x-root") && $("#x-root").scrollTop; cgRender(); if ($("#x-root")) $("#x-root").scrollTop = y; return }
  else if (a === "dauto") { cg.dk = cgAuto(); AK.snd("junta", 4) } else if (a === "dlimpa") cg.dk = []; else if (a === "dfil") cg.fl = v;
  else if (a === "dsalva") { lsSet(cgDeckK(), cg.dk.map(c => c.id)); cgPoe({ mao: "b" }); AK.start("cards"); AK.add("deck"); AK.sair(); toast("Baralho salvo."); cg = cg.de ? { view: "fase", fase: cg.de } : { view: "menu" } }
  else if (a === "duel") { cgPicker(); return }
  else if (/^d(pick|acc|dec|open|cancel|leave|sel|ok|next|forfeit)$/.test(a)) { cgDuelClick(a, v); return }
  else if (cg.view === "pvp") { cgDuelClick("p" + a, v); return }
  else if (a === "coll") cg = { view: "coll" };
  else if (a === "zoom") { const c = cgById(v); if (c) modal2(`<button class="iconbtn mclose" data-close2 aria-label="Fechar">✕</button><div class="cg-zoom">${cgCardHTML(c, { size: "lg" })}</div>`, "cg-zm"); return }
  else if (cg.view === "game") {
    if (a === "card" && cg.phase === "pick") { const c = cg.you.find(x => x.id === v); if (!c) return; if (cg.troca && cg.round === 1) cg.troca = cg.troca.includes(v) ? cg.troca.filter(x => x !== v) : cg.troca.length < 2 ? [...cg.troca, v] : cg.troca; else { cg.sel = cg.sel === c ? null : c; cg.fx = "sel"; AK.snd("vira") } }
    else if (a === "tok" && cg.troca) { const n = cg.troca.length, sai = cg.troca; cg.you = [...cg.you.filter(c => !sai.includes(c.id)), ...cg.resto.slice(0, n)]; cg.troca = null; AK.snd("vira"); cgSalva() }
    else if (a === "att" && cg.phase === "pick" && cg.atk === "you" && cg.sel && v !== cg.re.nao) { cg.att = v; cg.yc = cg.sel; cg.cc = cgCpuDefend(v); cgResolve() }
    else if (a === "confirm" && cg.phase === "pick" && cg.atk === "cpu" && cg.sel) { cg.yc = cg.sel; cgResolve() }
    else if (a === "next" && cg.phase === "reveal") { if (cg.round >= 5) cgFinish(); else { cg.round++; cgStartRound(); cgSalva() } }
  }
  cgRender();
});
document.addEventListener("click", e => { if (e.target.closest("[data-close2]") || e.target.matches("[data-ovl2]")) closeModal2() });


/* ---------- duelo com amigos (tempo real, tabela card_duels) ---------- */
let cgD = { list: [], loaded: false, rt: false, timer: 0 };
const cgMe = () => user && user.id;
const cgOppName = d => { const o = d.host === cgMe() ? d.guest : d.host; return pName(pOf(o)) };
function cgSeeded(seed, velho) { const r = cgRng(seed), a = (velho ? CG_CARDS.slice(0, CG_ANTIGAS) : CG_CARDS).map(c => c.id); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
function cgPvState(d) {
  const me = cgMe(), isHost = d.host === me, vh = cgVelho(d), ids = cgSeeded(d.seed, vh), H = CG_REWARD.hand;
  const hands = [ids.slice(0, H).map(cgById), ids.slice(H, 2 * H).map(cgById)], mine = hands[isHost ? 0 : 1];
  const rounds = []; let sy = 0, so = 0, done = 0; const usedMine = new Set(); let oppUsed = 0;
  for (let r = 1; r <= H; r++) {
    const m = (d.moves || {})[r] || {}, atkIsMe = (r % 2 === 1) === isHost;
    const A = m.a ? cgById(m.a.c) : null, D = m.d ? cgById(m.d.c) : null, o = { r, atkIsMe, att: m.a ? m.a.att : null, A, D, complete: !!(A && D), mc: atkIsMe ? A : D, oc: atkIsMe ? D : A };
    if (o.mc) usedMine.add(o.mc.id); if (o.oc) oppUsed++;
    if (o.complete) {
      o.va = cgVal(A, o.att, vh); o.vd = cgVal(D, o.att, vh); const aw = o.va > o.vd, dw = o.vd > o.va;
      o.res = aw || dw ? ((aw && atkIsMe) || (dw && !atkIsMe) ? "me" : "opp") : "draw";
      if (o.res === "me") sy++; else if (o.res === "opp") so++; done++;
    }
    rounds.push(o);
  }
  return { rounds, sy, so, done, hand: mine.filter(c => !usedMine.has(c.id)), oppLeft: H - oppUsed };
}
async function cgDuelsLoad() {
  if (!sb || !user || !(typeof caps !== "undefined" && caps.v3)) return;
  if (typeof fr !== "undefined" && !fr.loaded && typeof loadFriends === "function") { await loadFriends() }
  const { data, error } = await sb.from("card_duels").select("*").in("status", ["pending", "active"]).order("updated_at", { ascending: false });
  if (error) return; cgD.list = data || []; cgD.loaded = true;
  if (!cgD.rt) {
    cgD.rt = true;
    sb.channel("duels-" + cgMe()).on("postgres_changes", { event: "*", schema: "public", table: "card_duels" }, p => cgDuelUpd(p.new && p.new.id ? p.new : null)).subscribe();
  }
  cgRender();
}
function cgDuelUpd(row) {
  if (!row) return cgDuelsLoad();
  const old = cgD.list.find(x => x.id === row.id);
  cgD.list = cgD.list.filter(x => x.id !== row.id); if (row.status === "pending" || row.status === "active") cgD.list.unshift(row);
  if (old && old.status === "pending" && row.status === "active" && row.host === cgMe()) toast(`${cgOppName(row)} aceitou seu duelo!`);
  if (old && old.status === "pending" && row.status === "declined" && row.host === cgMe()) toast(`${cgOppName(row)} recusou o duelo.`);
  if (cg.pv && cg.pv.id === row.id) cg.pv.d = row;
  cgRender();
}
function cgDuelsHTML() {
  const me = cgMe(); if (!me) return "";
  const rows = cgD.list.map(d => {
    const nm = esc(cgOppName(d)), mineHost = d.host === me;
    if (d.status === "pending") return mineHost
      ? `<div class="cg-dr"><span>Aguardando <b>${nm}</b> aceitar</span><button class="btn ghost sm" data-cg="dcancel:${d.id}">Cancelar</button></div>`
      : `<div class="cg-dr hot"><span><b>${nm}</b> desafiou você!</span><span class="cg-da"><button class="btn sm" data-cg="dacc:${d.id}">Aceitar</button><button class="btn ghost sm" data-cg="ddec:${d.id}">Recusar</button></span></div>`;
    const S = cgPvState(d), r = Math.min(S.done + 1, CG_REWARD.hand), o = S.rounds[r - 1];
    const turn = o.complete || (o.atkIsMe ? !o.A : !!o.A && !o.D);
    return `<div class="cg-dr${turn ? " hot" : ""}"><span>Duelo com <b>${nm}</b> · ${S.sy}×${S.so} · ${turn ? "<b>sua vez</b>" : "aguardando"}</span><span class="cg-da"><button class="btn sm" data-cg="dopen:${d.id}">Jogar</button><button class="btn ghost sm" data-cg="dleave:${d.id}">Desistir</button></span></div>`;
  }).join("");
  return `<div class="cg-duels"><button class="btn" data-cg="duel">Desafiar um amigo</button>${rows ? `<div class="cg-dl">${rows}</div>` : ""}</div>`;
}
function cgPicker() {
  if (!user || typeof frAccepted !== "function") return toast("Entre na sua conta para desafiar amigos.");
  const go = () => {
    const fl = frAccepted().map(f => pOf(other(f)));
    const busy = new Set(cgD.list.map(d => d.host === cgMe() ? d.guest : d.host));
    modal2(`<button class="iconbtn mclose" data-close2 aria-label="Fechar">✕</button><h2>Desafiar um amigo</h2><p class="sub">O amigo recebe uma notificação. Vocês jogam 5 rodadas com mãos sorteadas, valendo Enzola Coins.</p>
      ${fl.length ? `<div class="flist cg-fl">${fl.map(p => `<div class="fcard"><div class="fhead"><div class="av md">${avatar(p.avatar)}</div><div class="fi"><div class="fn">${esc(pName(p))}</div><div class="fu">@${esc(p.username || "")}</div></div></div><div class="fa">${busy.has(p.user_id) ? `<span class="muted">Em andamento</span>` : `<button class="btn sm" data-cg="dpick:${p.user_id}">Desafiar</button>`}</div></div>`).join("")}</div>` : `<div class="panel empty"><b>Nenhum amigo ainda</b>Adicione amigos na aba Amigos para desafiar.</div>`}`, "cg-pk");
  };
  if (!fr.loaded) loadFriends().then(go); else go();
}
async function cgChallenge(uid) {
  if (!sb || !user) return;
  const { data, error } = await sb.rpc("duel_create", { p_guest: uid });
  if (error) { toast(/andamento/i.test(error.message) ? "Já existe um duelo em andamento com esse amigo." : "Não foi possível enviar o desafio."); return }
  toast(`Desafio enviado para ${pName(pOf(uid))}!`); closeModal2 && closeModal2();
  await cgDuelsLoad(); cgGoMenu();
}
function cgGoMenu() { mgTab = "arcade"; if (typeof arSel !== "undefined") arSel = "cards"; cg.view = "menu"; cg.pv = null; if (location.hash.replace("#", "") === "idiomas") renderLingo(); else location.hash = "#idiomas" }
function cgPvOpen(d) {
  const S = cgPvState(d); cg.view = "pvp"; cg.pv = { id: d.id, d, r: Math.min(S.done + 1, CG_REWARD.hand + (d.status === "done" ? 1 : 0)), sel: null, fin: null };
  clearInterval(cgD.timer); cgD.timer = setInterval(async () => {
    if (cg.view !== "pvp" || !cg.pv || !$("#cg-root")) { clearInterval(cgD.timer); return }
    const { data } = await sb.from("card_duels").select("*").eq("id", cg.pv.id).maybeSingle();
    if (data && (data.updated_at !== cg.pv.d.updated_at || data.status !== cg.pv.d.status)) { cg.pv.d = data; cgRender() }
  }, 7000);
  cgRender();
}
async function cgDuelClick(a, v) {
  const pv = cg.pv;
  const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) { toast("Não deu certo: " + (error.message || "tente de novo")); return null } return data };
  if (a === "dpick") { const id = await rpc("duel_create", { p_guest: v }); if (id) { toast(`Desafio enviado para ${pName(pOf(v))}!`); closeModal2(); await cgDuelsLoad() } return }
  if (a === "dacc") { const d = await rpc("duel_respond", { p_id: v, p_accept: true }); if (d) { await cgDuelsLoad(); cgPvOpen(d) } return }
  if (a === "ddec") { await rpc("duel_respond", { p_id: v, p_accept: false }); return cgDuelsLoad() }
  if (a === "dcancel" || a === "dleave") { await rpc("duel_leave", { p_id: v }); return cgDuelsLoad() }
  if (a === "dopen") { const d = cgD.list.find(x => x.id === v); if (d) cgPvOpen(d); return }
  if (!pv) return;
  const S = cgPvState(pv.d), H = CG_REWARD.hand, o = S.rounds[Math.min(pv.r, H) - 1];
  if (a === "pcard") { const c = S.hand.find(x => x.id === v); if (c && pv.r <= H && !o.complete) { pv.sel = pv.sel === c ? null : c; pv.fx = "sel" } return cgRender() }
  if (a === "patt" && pv.sel && o.atkIsMe && !o.A) {
    const d = await rpc("duel_move", { p_id: pv.id, p_round: pv.r, p_card: pv.sel.id, p_att: v }); if (d) { pv.d = d; pv.sel = null }
    return cgRender();
  }
  if (a === "pconfirm" && pv.sel && !o.atkIsMe && o.A && !o.D) {
    const d = await rpc("duel_move", { p_id: pv.id, p_round: pv.r, p_card: pv.sel.id }); if (d) { pv.d = d; pv.sel = null }
    return cgRender();
  }
  if (a === "pnext" && o.complete) { pv.r++; pv.sel = null; if (pv.r > H) cgPvFinish(); return cgRender() }
  if (a === "pforfeit") { const d = await rpc("duel_leave", { p_id: pv.id }); if (d) { pv.d = d; pv.fin = { left: true, coins: 0 } } return cgRender() }
  if (a === "prematch") return cgChallenge(pv.d.host === cgMe() ? pv.d.guest : pv.d.host).then(() => { cg.view = "menu"; cg.pv = null; cgRender() });
}
function cgPvFinish() {
  const pv = cg.pv, d = pv.d, S = cgPvState(d); if (pv.fin) return;
  const st = cgStats(); st.pv = st.pv || {}; const claimed = !!st.pv[d.id];
  const oppLeft = d.forfeit && d.forfeit !== cgMe(), win = oppLeft || S.sy > S.so, draw = !oppLeft && S.sy === S.so;
  const level = win ? (oppLeft ? 1 : S.sy >= 5 ? 3 : S.sy === 4 ? 2 : 1) : 0;
  const coins = claimed ? 0 : win ? [14, 17, 20][level - 1] : draw ? 3 : 1; pv.fin = { win, draw, level, coins, oppLeft }; if (claimed) return;
  st.plays++; if (win) { st.wins++; st.best = Math.max(st.best || 0, level) } st.pv[d.id] = 1; const k = Object.keys(st.pv); if (k.length > 30) delete st.pv[k[0]]; lgSave(true);
  if (window.sePlay) sePlay("cards", "pvp:" + d.id); AK.start("cards"); AK.add("fim"); AK.add("rod", S.sy); if (win) AK.add("vit"); AK.end("cards", 0, { rank: false }); mgEarn("cards", coins, "pvp:" + d.id).then(n => { pv.fin.coins = n || 0; cgRender() }, () => { });
}
function cgPvHTML() {
  const pv = cg.pv; if (!pv) return "";
  const d = pv.d, H = CG_REWARD.hand, S = cgPvState(d), opp = esc(cgOppName(d).slice(0, 12)), oppFull = esc(cgOppName(d));
  const ended = d.status === "done" && d.forfeit || pv.r > H || d.status === "cancelled";
  if (ended && !pv.fin) cgPvFinish();
  const o = S.rounds[Math.min(pv.r, H) - 1];
  const phase = ended ? "end" : o.complete ? "reveal" : o.atkIsMe ? (o.A ? "wait" : "pick") : (!o.A ? "wait" : "pick");
  const att = o.att ? CG_ATT.find(x => x.k === o.att) : null, pill = att ? `<span class="cg-pill">${att.i} ${att.n}</span>` : "";
  const myTurnAtk = phase === "pick" && o.atkIsMe;
  const sel = pv.sel;
  const mine = o.mc || (phase === "pick" && sel) || null;
  const rv = phase === "reveal";
  const ySlot = mine ? cgCardHTML(mine, { velho: cgVelho(d), size: "md", cls: (pv.fx === "sel" ? "pop " : "") + (rv ? "flip " + (o.res === "me" ? "win" : o.res === "opp" ? "lose" : "") : ""), hl: o.att, pick: myTurnAtk && !o.mc }) : `<div class="cg-empty">Sua carta</div>`;
  const cSlot = rv && o.oc ? cgCardHTML(o.oc, { velho: cgVelho(d), size: "md", cls: "flip " + (o.res === "opp" ? "win" : o.res === "me" ? "lose" : ""), hl: o.att }) : !o.atkIsMe && o.A ? cgBackHTML("md") : `<div class="cg-empty">${opp}</div>`;
  let msg = "", acts = "";
  if (phase === "pick") {
    if (o.atkIsMe) msg = sel ? `Escolha o atributo da <b>${esc(sel.name)}</b> (toque na barra).` : "<b>Sua vez de atacar!</b> Escolha uma carta da sua mão.";
    else { msg = sel ? `Jogar <b>${esc(sel.name)}</b> contra ${pill}?` : `<b>${opp} atacou com ${pill}.</b> Escolha uma carta (a dele está virada).`; if (sel) acts = `<button class="btn" data-cg="confirm">Jogar esta carta</button>` }
  } else if (phase === "wait") msg = o.atkIsMe ? `Carta jogada! Aguardando <b>${opp}</b> responder…` : `Aguardando <b>${opp}</b> escolher o ataque…`;
  else if (rv) {
    const t = o.res === "me" ? "Você venceu a rodada!" : o.res === "opp" ? `${opp} venceu a rodada.` : "Empate!";
    msg = `<b>${t}</b> <span class="muted">${o.atkIsMe ? o.va : o.vd} × ${o.atkIsMe ? o.vd : o.va} em ${pill}</span>`;
    acts = `<button class="btn" data-cg="next">${pv.r >= H ? "Ver resultado" : "Próxima rodada"}</button>`;
  }
  const hand = S.hand.map(c => `<button class="cg-hc${sel === c ? " sel" : ""}" data-cg="card:${c.id}" ${phase !== "pick" ? "disabled" : ""} aria-label="Carta ${esc(c.name)}">${cgCardHTML(c, { velho: cgVelho(d), size: "sm" })}</button>`).join("");
  pv.fx = "";
  let end = "";
  if (ended && pv.fin) {
    const f = pv.fin, t = f.left ? "Você desistiu" : f.oppLeft ? `${oppFull} desistiu` : f.win ? (f.level === 3 ? "Vitória perfeita!" : "Você venceu!") : f.draw ? "Empate" : `${oppFull} venceu`;
    end = `<div class="xz-ov"><div class="ak-over"><h3>${t}</h3><p><b>${S.sy}</b> a <b>${S.so}</b></p><p class="ak-co">${f.coins ? `+${f.coins} Enzola Coins` : ""}</p><div class="cg-menu-a">${d.status === "cancelled" ? "" : `<button class="btn" data-cg="rematch">Desafiar de novo</button>`}<button class="btn ghost" data-cg="menu">Menu</button></div></div></div>`;
  }
  return `<div class="ar-game cgj"><div class="ar-hud"><button class="btn ghost sm" data-cg="menu" aria-label="Voltar ao menu (o duelo continua)">Menu</button><b class="cg-ttl">Duelo com ${opp}</b>${ended ? "" : `<button class="btn ghost sm" data-cg="forfeit">Desistir</button>`}</div>
    <div class="cg-pl"><div><small>Você</small><b>${S.sy}</b></div><ol aria-label="Rodada ${Math.min(pv.r, H)} de ${H}">${S.rounds.map(x => `<li class="${x.r < pv.r || x.r === pv.r && x.complete ? "foi" : x.r === pv.r ? "vez" : ""}">${x.r}</li>`).join("")}</ol><div><small>${oppFull}</small><b>${S.so}</b></div></div>
    <div class="ar-stage cg-me"><div class="cg-arena"><div class="cg-slot">${ySlot}</div><div class="cg-slot">${cSlot}</div></div>${end}</div>
    ${ended ? "" : `<div class="cg-ms${phase === "pick" ? " on" : ""}" aria-live="polite"><p>${msg}</p>${acts}</div>`}
    ${phase === "pick" || phase === "wait" ? `<div class="cg-hand">${hand}</div>` : ""}</div>`;
}
