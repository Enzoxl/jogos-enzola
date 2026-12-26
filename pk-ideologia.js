/* Testes — Teste político completo (carro-chefe da aba Testes).
   54 afirmações em 7 eixos: Economia (Estado × mercado), Costumes (progressista × conservador), Poder (liberdade × autoridade),
   Mundo (globalista × nacionalista), Meio ambiente (ambientalista × desenvolvimentista) e Estilo de pensamento
   (reformista × radical, pragmático × de princípios). Resultado: bússola, barras, ideologia mais próxima (com o que defensores e
   críticos dizem), governo ideal, posição por tema e estilo de pensamento.
   Neutro de propósito: cada eixo tem afirmações dos dois lados; não cita partidos nem políticos vivos; não é recomendação de voto.
   As respostas NÃO vão para o servidor: ficam só no aparelho. */
(function () {
  const AX = {
    eco: { n: "Economia", neg: "Estado", pos: "Mercado", e: "💰" },
    soc: { n: "Costumes", neg: "Progressista", pos: "Conservador", e: "🏛️" },
    aut: { n: "Poder", neg: "Liberdade", pos: "Autoridade", e: "⚖️" },
    nac: { n: "Mundo", neg: "Globalista", pos: "Nacionalista", e: "🌎" },
    amb: { n: "Meio ambiente", neg: "Ambientalista", pos: "Desenvolvimentista", e: "🌳" },
    mud: { n: "Mudança", neg: "Reformista", pos: "Radical", e: "🔧" },
    prg: { n: "Decisões", neg: "Pragmático", pos: "De princípios", e: "🧭" },
  };
  // [texto, eixo, direção (+1: concordar puxa para o polo "pos"), tema]
  const Q = [
    ["O governo deveria vender (privatizar) mais empresas estatais.", "eco", 1, "eco"],
    ["Programas de transferência de renda, como o Bolsa Família, deveriam ser ampliados.", "eco", -1, "des"],
    ["Impostos sobre grandes fortunas e heranças deveriam ser maiores.", "eco", -1, "des"],
    ["Diminuir impostos das empresas gera mais empregos para todo mundo.", "eco", 1, "eco"],
    ["Saúde e educação deveriam ser oferecidas principalmente pelo Estado, de graça.", "eco", -1, "sau"],
    ["Leis trabalhistas muito rígidas atrapalham a criação de empregos.", "eco", 1, "tra"],
    ["Com concorrência livre, o mercado costuma resolver os problemas melhor do que o governo.", "eco", 1, "eco"],
    ["O governo deveria controlar o preço de coisas essenciais, como combustível e alimentos.", "eco", -1, "eco"],
    ["A desigualdade de renda é um dos maiores problemas do Brasil e o governo deve agir para reduzi-la.", "eco", -1, "des"],
    ["O salário mínimo deveria ser definido pelo mercado, e não pelo governo.", "eco", 1, "tra"],
    ["Vale a pena o governo gastar mais do que arrecada para investir em obras e programas sociais.", "eco", -1, "eco"],
    ["Sindicatos fortes são importantes para proteger os trabalhadores.", "eco", -1, "tra"],
    ["Quem é rico chegou lá, na maioria das vezes, por mérito próprio.", "eco", 1, "des"],
    ["A família tradicional (pai, mãe e filhos) deveria ser a base da sociedade.", "soc", 1, "fam"],
    ["Casais do mesmo sexo devem ter exatamente os mesmos direitos que qualquer casal.", "soc", -1, "dir"],
    ["A religião deveria ter um papel importante nas decisões do país.", "soc", 1, "fam"],
    ["O aborto deveria ser permitido em mais situações do que hoje.", "soc", -1, "fam"],
    ["O uso de maconha por adultos deveria ser legalizado.", "soc", -1, "dro"],
    ["As escolas deveriam falar sobre diversidade de gênero e orientação sexual.", "soc", -1, "dir"],
    ["As mudanças nos costumes estão acontecendo rápido demais.", "soc", 1, "fam"],
    ["Cotas raciais em universidades são uma forma justa de reduzir desigualdades.", "soc", -1, "dir"],
    ["Valores tradicionais são mais importantes do que acompanhar as tendências da sociedade.", "soc", 1, "fam"],
    ["Pessoas trans devem poder usar o nome e o banheiro do gênero com que se identificam.", "soc", -1, "dir"],
    ["O cidadão comum deveria ter mais facilidade para comprar e andar com armas.", "soc", 1, "seg"],
    ["A polícia deveria ter mais poder para combater o crime, mesmo que isso limite alguns direitos.", "aut", 1, "seg"],
    ["A pena de morte deveria existir para crimes muito graves.", "aut", 1, "seg"],
    ["O governo deveria poder tirar do ar conteúdos da internet que considere perigosos.", "aut", 1, "dem"],
    ["Protestos e greves fazem parte da democracia, mesmo quando atrapalham a rotina das pessoas.", "aut", -1, "dem"],
    ["Em momentos de crise, um líder forte que não dependa tanto do Congresso faria bem ao país.", "aut", 1, "dem"],
    ["A maioridade penal deveria ser reduzida.", "aut", 1, "seg"],
    ["A privacidade das pessoas é mais importante do que vigiar todo mundo para combater o crime.", "aut", -1, "dem"],
    ["O que um adulto faz da própria vida, sem prejudicar ninguém, não é problema do governo.", "aut", -1, "dro"],
    ["Ordem e disciplina são mais importantes do que a liberdade individual.", "aut", 1, "dem"],
    ["O consumo de drogas deveria ser tratado como caso de saúde, e não de polícia.", "aut", -1, "dro"],
    ["O Brasil deveria proteger sua indústria com impostos sobre produtos importados.", "nac", 1, "mun"],
    ["Acordos e organizações internacionais, como a ONU, são bons para o Brasil.", "nac", -1, "mun"],
    ["O Brasil deveria receber mais imigrantes e refugiados.", "nac", -1, "mun"],
    ["Os interesses do Brasil devem vir antes de qualquer compromisso internacional.", "nac", 1, "mun"],
    ["Empresas estrangeiras deveriam poder comprar empresas e terras brasileiras livremente.", "nac", -1, "mun"],
    ["Riquezas estratégicas, como petróleo e minérios, devem ficar sob controle nacional.", "nac", 1, "mun"],
    ["Proteger a Amazônia deve vir antes do crescimento do agronegócio.", "amb", -1, "amb"],
    ["As leis ambientais atrapalham o desenvolvimento do país.", "amb", 1, "amb"],
    ["O Brasil deveria investir pesado em energia limpa, mesmo que custe mais caro no começo.", "amb", -1, "amb"],
    ["Explorar petróleo em áreas sensíveis vale a pena pelos empregos e pela renda.", "amb", 1, "amb"],
    ["As mudanças climáticas causadas pelo ser humano são um problema urgente.", "amb", -1, "amb"],
    ["O agronegócio é o motor da economia e deveria ter menos restrições.", "amb", 1, "amb"],
    ["Para o país mudar de verdade, é preciso mudar muita coisa de uma vez, e não aos poucos.", "mud", 1, null],
    ["Instituições antigas existem por um motivo e só devem ser mudadas com muito cuidado.", "mud", -1, null],
    ["Às vezes é preciso quebrar regras para fazer o que é certo.", "mud", 1, null],
    ["Prefiro mudanças pequenas e seguras a grandes apostas.", "mud", -1, null],
    ["Um bom político deve negociar com quem pensa diferente, mesmo cedendo em alguns pontos.", "prg", -1, null],
    ["Princípios não se negociam, mesmo que isso custe uma eleição.", "prg", 1, null],
    ["O que importa é se uma ideia funciona na prática, não de qual lado político ela veio.", "prg", -1, null],
    ["Na política existe um lado certo, e o outro está errado.", "prg", 1, null],
  ];
  const TEMA = {
    eco: ["💰", "Economia", "eco", "Mais Estado na economia", "Mais mercado e menos Estado"],
    des: ["⚖️", "Impostos e desigualdade", "eco", "Redistribuir renda", "Menos impostos, mais mérito"],
    tra: ["👷", "Trabalho", "eco", "Proteção ao trabalhador", "Mais flexibilidade"],
    sau: ["🏥", "Saúde e educação", "eco", "Públicas e gratuitas", "Mais espaço para o privado"],
    fam: ["👨‍👩‍👧", "Família, religião e costumes", "soc", "Costumes mais abertos", "Valores tradicionais"],
    dir: ["🏳️‍🌈", "Direitos e minorias", "soc", "Ampliar direitos e ações afirmativas", "Cautela com mudanças"],
    dro: ["🌿", "Drogas", "aut", "Liberar e tratar como saúde", "Proibir e punir"],
    seg: ["🚓", "Segurança", "aut", "Garantias e direitos", "Linha dura contra o crime"],
    dem: ["🗳️", "Democracia e liberdades", "aut", "Liberdade e contrapesos", "Ordem e governo forte"],
    mun: ["🌎", "Brasil e o mundo", "nac", "Abertura e cooperação", "Soberania e proteção"],
    amb: ["🌳", "Meio ambiente", "amb", "Preservar primeiro", "Desenvolver primeiro"],
  };
  // ideologias: centro em [eco, soc, aut, nac, amb] (de -100 a 100)
  const ID = [
    { id: "soc", n: "Socialismo", e: "🚩", c: [-80, -35, 10, 20, -30], d: "Defende que os meios de produção e as grandes riquezas sejam controlados pela sociedade ou pelo Estado, para acabar com a desigualdade entre classes.", pro: "O mercado sozinho concentra riqueza; com planejamento e propriedade coletiva todos têm acesso ao básico.", con: "Experiências com muito controle estatal tiveram baixa eficiência, escassez e, em vários casos, pouca liberdade política.", ref: "Karl Marx, Rosa Luxemburgo, Caio Prado Júnior" },
    { id: "sd", n: "Social-democracia", e: "🌹", c: [-40, -35, -15, -10, -35], d: "Economia de mercado com um Estado forte em serviços públicos (saúde, educação, previdência) e impostos progressivos para reduzir desigualdades.", pro: "Combina crescimento com bem-estar, como nos países nórdicos.", con: "Impostos altos e Estado grande podem desestimular investimento e pesar nas contas públicas.", ref: "John Maynard Keynes, Eduard Bernstein, Olof Palme" },
    { id: "verde", n: "Ecologismo (política verde)", e: "🌱", c: [-35, -45, -25, -25, -85], d: "Coloca a preservação ambiental e o combate às mudanças climáticas no centro das decisões, com justiça social e participação local.", pro: "Sem um planeta saudável não há economia nem sociedade no longo prazo.", con: "Regras ambientais rígidas podem frear o crescimento, encarecer energia e afetar empregos.", ref: "Chico Mendes, Rachel Carson" },
    { id: "lib-esq", n: "Esquerda libertária", e: "✊", c: [-60, -60, -75, -20, -40], d: "Igualdade econômica com o máximo de liberdade individual: desconfia tanto do grande capital quanto de governos fortes, e valoriza a auto-organização das pessoas.", pro: "Liberdade de verdade exige também igualdade de condições.", con: "Modelos sem autoridade central são difíceis de manter em sociedades grandes e complexas.", ref: "Piotr Kropotkin, Pierre-Joseph Proudhon" },
    { id: "lib-soc", n: "Liberalismo social", e: "🗽", c: [10, -45, -40, -30, -20], d: "Liberdades individuais e direitos civis acima de tudo, com mercado funcionando e um Estado que garanta oportunidades iguais.", pro: "Liberdade e igualdade de oportunidades se reforçam.", con: "Para uns, é Estado demais na economia; para outros, mercado demais.", ref: "John Stuart Mill, John Rawls" },
    { id: "centro", n: "Centro", e: "⚖️", c: [0, 0, 0, 0, 0], d: "Busca equilíbrio e soluções caso a caso, sem se prender a um lado. Valoriza estabilidade, negociação e instituições.", pro: "Evita extremos e facilita acordos que duram.", con: "Pode ser visto como indeciso ou como quem evita enfrentar problemas profundos.", ref: "Ulysses Guimarães, a ideia de “justo meio” de Aristóteles" },
    { id: "libert", n: "Libertarianismo", e: "🦅", c: [80, -20, -75, -40, 30], d: "Estado mínimo: o governo só deveria garantir segurança, justiça e contratos. Mercado livre e máxima liberdade individual, também nos costumes.", pro: "As pessoas sabem decidir melhor sobre a própria vida e o próprio dinheiro do que o governo.", con: "Sem proteção do Estado, os mais pobres podem ficar sem acesso a serviços básicos.", ref: "Friedrich Hayek, Milton Friedman, Ludwig von Mises, Roberto Campos" },
    { id: "lib-cons", n: "Centro-direita liberal-conservadora", e: "🏦", c: [50, 40, 15, 10, 30], d: "Economia de mercado e responsabilidade fiscal, junto com valores tradicionais e respeito às instituições.", pro: "Mercado gera prosperidade e tradição dá estabilidade à sociedade.", con: "Críticos dizem que pode ser pouco sensível à desigualdade e lenta para ampliar direitos.", ref: "Edmund Burke, Adam Smith" },
    { id: "cons", n: "Conservadorismo tradicional", e: "⛪", c: [20, 75, 45, 45, 25], d: "Família, religião, ordem e tradição como pilares. Mudanças devem ser lentas e respeitar o que já funciona.", pro: "Instituições testadas pelo tempo dão segurança e sentido à vida em comunidade.", con: "Pode limitar direitos de minorias e resistir a mudanças que a sociedade já pede.", ref: "Russell Kirk, G. K. Chesterton" },
    { id: "dc", n: "Democracia cristã", e: "✝️", c: [-10, 45, 5, 0, -10], d: "Valores cristãos na política com preocupação social: economia de mercado com proteção aos mais pobres e à família.", pro: "Une solidariedade social com valores morais e responsabilidade.", con: "Para uns, mistura religião e Estado; para outros, é intervencionista demais.", ref: "Konrad Adenauer, Jacques Maritain" },
    { id: "nd", n: "Nacional-desenvolvimentismo", e: "🏭", c: [-30, 20, 30, 70, 50], d: "Estado como motor do crescimento: indústria nacional, grandes obras, estatais estratégicas e proteção contra a concorrência de fora.", pro: "Foi assim que o Brasil se industrializou no século 20.", con: "Pode gerar inflação, ineficiência e dependência do governo.", ref: "Getúlio Vargas, Juscelino Kubitschek, Celso Furtado" },
    { id: "est", n: "Estatismo de ordem", e: "🛡️", c: [-10, 45, 80, 50, 30], d: "Prioriza ordem, segurança e um governo forte, com mais poder para o Executivo e controle sobre o que ameaça a estabilidade.", pro: "Sem ordem e segurança, nenhum outro direito funciona.", con: "Poder concentrado tende a reduzir liberdades e pode ser usado contra opositores.", ref: "Thomas Hobbes (O Leviatã)" },
  ];
  const OPT = [["Concordo totalmente", 2], ["Concordo", 1], ["Não sei / neutro", 0], ["Discordo", -1], ["Discordo totalmente", -2]];
  const KEY = "ts-ideo";
  let st = { step: -1, ans: [] };

  function scores(ans) {
    const s = {}, n = {}; for (const k in AX) { s[k] = 0; n[k] = 0 }
    Q.forEach(([, ax, dir], i) => { const a = ans[i]; if (a == null) return; s[ax] += OPT[a][1] * dir; n[ax] += 2 });
    const out = {}; for (const k in AX) out[k] = n[k] ? Math.round(s[k] / n[k] * 100) : 0; return out;
  }
  function temas(ans) {
    const t = {}; Q.forEach(([, , dir, tm], i) => { if (!tm || ans[i] == null) return; (t[tm] = t[tm] || []).push(OPT[ans[i]][1] * dir) });
    return Object.entries(TEMA).filter(([k]) => t[k] && t[k].length).map(([k, [e, n, ax, lo, hi]]) => { const v = t[k].reduce((a, b) => a + b, 0) / t[k].length; return { e, n, v, lab: v <= -.5 ? lo : v >= .5 ? hi : "Equilibrado", lo, hi } });
  }
  function nearest(sc) {
    const W = [1, 1, 1, .6, .6], v = [sc.eco, sc.soc, sc.aut, sc.nac, sc.amb];
    return ID.map(i => ({ ...i, dist: Math.sqrt(i.c.reduce((s, c, k) => s + W[k] * (c - v[k]) ** 2, 0)) })).sort((a, b) => a.dist - b.dist).map(i => ({ ...i, af: Math.max(0, Math.round(100 - i.dist / 2.6)) }));
  }
  function governo(sc) {
    const L = [];
    L.push(sc.eco <= -35 ? "🏛️ <b>Estado grande</b>: saúde, educação e previdência públicas e fortes, com impostos maiores para quem ganha mais." : sc.eco >= 35 ? "🏛️ <b>Estado enxuto</b>: menos impostos, menos estatais e mais espaço para empresas e iniciativa privada." : "🏛️ <b>Estado na medida</b>: serviços públicos essenciais, mas com contas equilibradas e espaço para o mercado.");
    L.push(sc.aut <= -35 ? "🗽 <b>Liberdade em primeiro lugar</b>: o governo interfere pouco na vida e nas escolhas das pessoas." : sc.aut >= 35 ? "🛡️ <b>Ordem em primeiro lugar</b>: governo firme na segurança, mesmo que isso limite algumas liberdades." : "⚖️ <b>Equilíbrio</b> entre segurança e liberdades individuais.");
    L.push(sc.soc <= -35 ? "🌈 <b>Costumes abertos</b>: ampliar direitos civis e acompanhar as mudanças da sociedade." : sc.soc >= 35 ? "⛪ <b>Valores tradicionais</b>: família e religião como referência nas leis e na educação." : "🤝 <b>Costumes</b>: mudanças com diálogo e respeito a quem pensa diferente.");
    L.push(sc.nac >= 35 ? "🇧🇷 <b>Soberania</b>: proteger a indústria e as riquezas nacionais." : sc.nac <= -35 ? "🌍 <b>Abertura</b>: comércio livre e cooperação com outros países." : "🌎 Relações com o mundo <b>caso a caso</b>.");
    L.push(sc.amb <= -35 ? "🌳 <b>Meio ambiente acima do lucro</b>: preservação e energia limpa como prioridade." : sc.amb >= 35 ? "🚜 <b>Desenvolvimento primeiro</b>: menos travas para agro, mineração e energia." : "♻️ <b>Crescer preservando</b>: equilíbrio entre economia e natureza.");
    return L;
  }
  function estilo(sc) {
    const m = sc.mud, p = sc.prg;
    const a = m >= 25 ? ["🔥 Transformador", "Você acha que o país precisa de mudanças grandes e rápidas, e topa arriscar para conseguir."] : m <= -25 ? ["🧱 Reformista", "Você prefere mudanças graduais, que mantenham o que já funciona e diminuam os riscos."] : ["🔧 Ajustador", "Você aceita mudar bastante coisa, mas com cuidado e passo a passo."];
    const b = p >= 25 ? ["🧭 De princípios", "Valores vêm antes de resultados: você prefere perder defendendo o que acredita a ceder."] : p <= -25 ? ["🛠️ Pragmático", "Você olha para o que funciona na prática e topa negociar com quem pensa diferente."] : ["🤝 Flexível", "Você tem convicções, mas sabe quando vale a pena negociar."];
    return [a, b];
  }
  function compass(sc, ax2, lab) {
    const cl = v => Math.max(5, Math.min(95, v)), x = cl(50 + sc.eco / 2), y = cl(50 - sc[ax2] / 2);
    const [tl, tr, bl, br] = ax2 === "aut" ? ["Esquerda autoritária", "Direita autoritária", "Esquerda libertária", "Direita libertária"] : ["Esquerda conservadora", "Direita conservadora", "Esquerda progressista", "Direita progressista"];
    return `<div class="io-cmp"><svg viewBox="0 0 100 100" role="img" aria-label="${lab}">
      <rect x="0" y="0" width="50" height="50" fill="#ef4444" opacity=".22"/><rect x="50" y="0" width="50" height="50" fill="#3b82f6" opacity=".22"/><rect x="0" y="50" width="50" height="50" fill="#22c55e" opacity=".22"/><rect x="50" y="50" width="50" height="50" fill="#eab308" opacity=".22"/>
      <path d="M50 0V100M0 50H100" stroke="rgba(255,255,255,.35)" stroke-width=".6"/>${[10, 20, 30, 40, 60, 70, 80, 90].map(g => `<path d="M${g} 0V100M0 ${g}H100" stroke="rgba(255,255,255,.07)" stroke-width=".3"/>`).join("")}
      <text x="2" y="6">${tl}</text><text x="98" y="6" text-anchor="end">${tr}</text><text x="2" y="97">${bl}</text><text x="98" y="97" text-anchor="end">${br}</text>
      <circle cx="${x}" cy="${y}" r="4.2" class="io-dot"/><circle cx="${x}" cy="${y}" r="1.6" fill="#fff"/></svg>
      <div class="io-cl"><span>⬅ Estado</span><b>${lab}</b><span>Mercado ➡</span></div></div>`;
  }
  function bar(k, v) {
    const a = AX[k], p = 50 + v / 2;
    return `<div class="io-bar"><div class="io-bh"><span>${a.e} ${a.n}</span><b>${v === 0 ? "Centro" : Math.abs(v) < 20 ? "Levemente " + (v < 0 ? a.neg : a.pos).toLowerCase() : (v < 0 ? a.neg : a.pos)} <small>${Math.abs(v)}%</small></b></div>
      <div class="io-bt"><i style="left:${p}%"></i></div><div class="io-bl"><small>${a.neg}</small><small>${a.pos}</small></div></div>`;
  }
  /* comparação: diferença média nos cinco eixos */
  function cmpHTML(sc) {
    const o = st.cmp, K = ["eco", "soc", "aut", "nac", "amb"], v = k => Math.max(-100, Math.min(100, +o.sc[k] || 0)), pr = Math.round(100 - K.reduce((a, k) => a + Math.abs(sc[k] - v(k)), 0) / K.length / 2);
    return `<div class="io-card"><h3>Você e ${esc(o.n)}</h3><p>Vocês pensam parecido em <b>${pr}%</b>.</p>${K.map(k => `<div class="io-bar"><div class="io-bh"><span>${AX[k].n}</span></div><div class="io-bt"><i style="left:${50 + sc[k] / 2}%"></i><i class="o" style="left:${50 + v(k) / 2}%"></i></div><div class="io-bl"><small>${AX[k].neg}</small><small>${AX[k].pos}</small></div></div>`).join("")}<p class="muted pl-leg"><b class="eu"></b> você <b class="o"></b> ${esc(o.n)}</p></div>`;
  }
  function result(root, back) {
    const sc = st.sc || scores(st.ans), near = nearest(sc), top = near[0], tm = temas(st.ans), gov = governo(sc), est = estilo(sc), answered = st.sc ? 99 : st.ans.filter(a => a != null && OPT[a][1] !== 0).length;
    if (!st.sc) try { localStorage.setItem(KEY, JSON.stringify({ sc, id: top.id, at: Date.now(), ans: st.ans })); const L = JSON.parse(localStorage.getItem("ts-last") || "{}"); L.ideologia = top.n; localStorage.setItem("ts-last", JSON.stringify(L)) } catch (e) { }
    root.innerHTML = `${back}<div class="io">
      <div class="io-top"><small>Seu resultado</small><div class="io-ic">${top.e}</div><h2>${esc(top.n)}</h2><p>${esc(top.d)}</p><span class="io-af">Afinidade de ${top.af}%</span>
        <div class="io-also">Também próximo de: ${near.slice(1, 3).map(i => `<span>${i.e} ${esc(i.n)} <i>${i.af}%</i></span>`).join("")}</div></div>
      <div class="io-two">${compass(sc, "aut", "Economia × Poder")}${compass(sc, "soc", "Economia × Costumes")}</div>
      <div class="io-card"><h3>📊 Seus eixos</h3>${["eco", "soc", "aut", "nac", "amb"].map(k => bar(k, sc[k])).join("")}</div>
      <div class="io-card"><h3>🏛️ Como seria o seu governo</h3><ul class="io-gov">${gov.map(g => `<li>${g}</li>`).join("")}</ul></div>
      <div class="io-card"><h3>🗂️ Sua posição em cada tema</h3>${st.sc ? `<p class="muted">Este resultado é antigo e não guardou as respostas. Refaça o teste para ver os temas.</p>` : ""}<div class="io-tms">${tm.map(t => `<div class="io-tm"><span>${t.e}</span><div><b>${esc(t.n)}</b><small>${esc(t.lab)}</small></div><i class="io-mini"><b style="left:${50 + t.v * 25}%"></b></i></div>`).join("")}</div></div>
      <div class="io-card"><h3>🧠 Seu estilo de pensamento</h3><div class="io-st">${est.map(([n, d]) => `<div><b>${n}</b><p>${d}</p></div>`).join("")}</div>${bar("mud", sc.mud)}${bar("prg", sc.prg)}</div>
      <div class="io-card"><h3>${top.e} Sobre ${esc(top.n)}</h3><div class="io-pc"><div class="pro"><b>👍 O que seus defensores dizem</b><p>${esc(top.pro)}</p></div><div class="con"><b>👎 O que seus críticos dizem</b><p>${esc(top.con)}</p></div></div><p class="muted">📚 Referências: ${esc(top.ref)}</p></div>
      <details class="io-card"><summary><h3 style="display:inline">🔎 Ver todas as ideologias</h3></summary><div class="io-all">${near.map(i => `<div><span>${i.e}</span><b>${esc(i.n)}</b><i class="io-afb"><b style="width:${i.af}%"></b></i><small>${i.af}%</small></div>`).join("")}</div></details>
      <p class="muted io-note">Este teste simplifica muito: ideias reais têm várias nuances e ninguém cabe numa caixinha só. Não é recomendação de voto e não fala de partidos. ${answered < 30 ? "⚠️ Você respondeu “neutro” em muitas perguntas, então o resultado ficou menos preciso. " : ""}🔒 Suas respostas ficam só no seu aparelho.</p>
      ${st.cmp && st.cmp.sc ? cmpHTML(sc) : ""}<p class="muted io-note">Ao comparar ou postar, quem receber vê o seu resultado.</p><div class="ts-acts"><button class="btn" data-io="img">Postar ou enviar</button><button class="btn ghost" data-io="cmp">Comparar com amigos</button><button class="btn ghost" data-io="share">Copiar</button><button class="btn ghost" data-io="again">Refazer o teste</button></div></div>`;
  }
  function render(root, back) {
    if (st.step < 0) {
      let last = null; try { last = JSON.parse(localStorage.getItem(KEY) || "null") } catch (e) { }
      const lid = last && ID.find(i => i.id === last.id);
      root.innerHTML = `${back}<div class="io"><div class="io-intro"><div class="io-ic">🧭</div><h2>Teste político completo</h2>
        <p>${Q.length} afirmações sobre economia, costumes, segurança, democracia, meio ambiente, Brasil e o mundo. No final você descobre:</p>
        <ul><li>🧭 Sua posição na <b>bússola política</b> (duas bússolas!)</li><li>📊 Seus <b>5 eixos</b> ideológicos</li><li>🏷️ A <b>ideologia</b> mais próxima, com o que defensores e críticos dizem</li><li>🏛️ Como seria o <b>seu governo</b></li><li>🗂️ Sua posição em <b>11 temas</b> importantes</li><li>🧠 Seu <b>estilo de pensamento</b></li></ul>
        <p class="muted">Não tem resposta certa. Responda o que você pensa de verdade, não o que acha que deveria pensar. Leva uns 8 minutos.</p>
        <p class="muted">Neutro de propósito: cada tema tem afirmações dos dois lados. Não fala de partidos nem de políticos atuais e não é recomendação de voto. 🔒 Nada vai para o servidor.</p>
        <button class="btn io-go" data-io="start">Começar o teste</button>${lid ? `<button class="btn ghost" data-io="last">Ver meu último resultado (${esc(lid.n)})</button>` : ""}</div></div>`;
      return;
    }
    if (st.step >= Q.length) return result(root, back);
    const i = st.step, [t, ax] = Q[i], a = st.ans[i];
    root.innerHTML = `${back}<div class="aq"><div class="ts-qh"><span>🧭</span><b>Teste político completo</b></div><div class="aq-bar"><i style="width:${i / Q.length * 100}%"></i></div>
      <small class="aq-n">Pergunta ${i + 1} de ${Q.length} · ${AX[ax].e} ${AX[ax].n}</small>
      <div class="aq-card"><p class="aq-q">${esc(t)}</p><div class="aq-opts io-opts">${OPT.map(([o], k) => `<button class="aq-o io-o${k}${a === k ? " on" : ""}" data-io-a="${k}">${o}</button>`).join("")}</div></div>
      <div class="aq-nav">${i ? `<button class="btn ghost sm" data-io="prev">← Voltar</button>` : `<span></span>`}<button class="btn ghost sm" data-io="skip">Pular →</button></div></div>`;
  }
  window.IDEO = {
    Q, AX,
    meta: { id: "ideologia", e: "🧭", n: "Teste político completo", d: `${Q.length} perguntas: bússola política, 5 eixos, ideologia mais próxima, seu governo ideal, 11 temas e estilo de pensamento.` },
    reset(c) { st = { step: -1, ans: [], cmp: c && c.sc ? c : null } },
    render,
    click(e, root, back) {
      let b;
      if ((b = e.target.closest("[data-io-a]"))) { st.ans[st.step] = +b.dataset.ioA; st.step++; render(root, back); window.scrollTo({ top: 0 }); return true }
      if ((b = e.target.closest("[data-io]"))) {
        const a = b.dataset.io;
        if (a === "start") st = { step: 0, ans: [], cmp: st.cmp };
        else if (a === "img") { const sc = st.sc || scores(st.ans), t = nearest(sc)[0]; b.disabled = true; TST.imagem({ top: "Teste político completo", tit: t.n, emo: t.e, bars: ["eco", "soc", "aut", "nac", "amb"].map(k => [AX[k].neg, sc[k], AX[k].pos]), cor: "#334155" }).then(x => PKU.saida(x, "teste-politico.png", "Seu resultado"), () => toast("Não deu para gerar a imagem.")).then(() => { b.disabled = false }); return true }
        else if (a === "cmp") { TST.convida("ideologia", "Teste político completo", { n: String(TST.eu()).slice(0, 24), sc: st.sc || scores(st.ans) }); return true }
        else if (a === "prev") st.step = Math.max(0, st.step - 1);
        else if (a === "skip") { st.ans[st.step] = 2; st.step++ }
        else if (a === "again") st = { step: -1, ans: [], cmp: st.cmp };
        else if (a === "last") { try { const L = JSON.parse(localStorage.getItem(KEY)); st = Array.isArray(L.ans) && L.ans.length ? { step: Q.length, ans: L.ans, cmp: st.cmp } : { step: Q.length, ans: [], sc: L.sc, cmp: st.cmp } } catch (x) { return true } }
        else if (a === "share") {
          const sc = st.sc || scores(st.ans), top = nearest(sc)[0], f = (k) => { const v = sc[k]; return `${AX[k].e} ${AX[k].n}: ${v === 0 ? "centro" : (v < 0 ? AX[k].neg : AX[k].pos) + " " + Math.abs(v) + "%"}` };
          const txt = `🧭 Teste político completo · Jogos Enzola\nMinha ideologia mais próxima: ${top.e} ${top.n} (${top.af}%)\n${["eco", "soc", "aut", "nac", "amb"].map(f).join("\n")}\nFaça o seu: https://jogos-enzola.vercel.app/#pacote/testes/ideologia`;
          (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Resultado copiado!"), () => toast("Não consegui copiar."));
          return true;
        }
        render(root, back); window.scrollTo({ top: 0 }); return true;
      }
      return false;
    },
  };
})();
