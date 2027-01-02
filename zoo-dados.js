/* Jogos Enzola — dados do Zoológico do Enzola (zoo.js): áreas, animais, prédios, enfeites, níveis e objetivos. */
window.ZOO = (function () {
  /* áreas: lv nível, $ preço por casa, ch cores do chão, cerca [poste, travessa], deco [peça, tamanho] */
  const BIO = {
    savana: { n: "Savana", lv: 1, p: 14, ch: ["#dcb35a", "#cfa248", "#e8c677"], ce: ["#7a4a24", "#b5793f"], deco: [["acacia", .5], ["pedral", .36], ["acacia", .42], ["pedral", .26]], d: "Capim seco, acácias e sol forte." },
    fazenda: { n: "Fazendinha", lv: 2, p: 16, ch: ["#8ccf55", "#7cc047", "#a4de6e"], ce: ["#ffffff", "#f1f1f1"], deco: [["feno", .5], ["fruta", .42], ["feno", .36], ["flores", .4]], d: "Cerca branca, feno e pomar." },
    lago: { n: "Lagoa", lv: 4, p: 24, ch: ["#7fc768", "#6fb85a", "#93d67c"], ce: ["#8a5a30", "#c08a50"], agua: 1, deco: [["canico", .5], ["vitoria", .42], ["palma", .4], ["canico", .4]], d: "Água fresca para nadar." },
    floresta: { n: "Floresta", lv: 5, p: 28, ch: ["#4f9a48", "#448a3f", "#61ad58"], ce: ["#5a3a1e", "#7d5429"], deco: [["arvore", .46], ["bambu", .46], ["pinho", .42], ["arvore", .38]], d: "Sombra, bambu e árvores altas." },
    deserto: { n: "Deserto", lv: 9, p: 42, ch: ["#f0cf86", "#e5bf70", "#f8dea4"], ce: ["#a3602c", "#cf8a4a"], deco: [["cacto", .44], ["pedral", .4], ["cacto", .34], ["pedral", .28]], d: "Areia quente e cactos." },
    gelo: { n: "Polo Gelado", lv: 12, p: 60, ch: ["#e6f4fc", "#d5eaf7", "#ffffff"], ce: ["#6fb7e2", "#bfe4f8"], agua: 1, deco: [["iglu", .5], ["gelo", .46], ["neve", .42], ["gelo", .34]], d: "Neve, iglu e água gelada." },
    magico: { n: "Reino Mágico", lv: 17, p: 120, ch: ["#c9a6ff", "#b98ff5", "#dcc3ff"], ce: ["#d9a21e", "#ffe07a"], deco: [["arco", .42], ["cristal", .46], ["flores", .44], ["cristal", .34]], d: "Cristais e criaturas que ninguém nunca viu." },
  };
  const TAM = { p: ["Pequena", 4, 4, 4], m: ["Média", 5, 5, 7], g: ["Grande", 7, 6, 12] };   // nome, largura, fundo, vagas
  /* animais: b área, lv nível, p preço, a atração, v vagas, t tamanho */
  const AN = {
    hipo: { n: "Hipopótamo", b: "savana", lv: 1, p: 150, a: 12, v: 1, t: 1, c: "O dono da casa. Passa o dia tomando sol." },
    zebra: { n: "Hipozebra", b: "savana", lv: 1, p: 260, a: 15, v: 1, t: 1, c: "Ninguém sabe se é branca com listras ou o contrário." },
    galinha: { n: "Hipogalinha", b: "fazenda", lv: 2, p: 180, a: 11, v: 1, t: .78, c: "Bota ovo do tamanho de uma bola." },
    porco: { n: "Hipoporco", b: "fazenda", lv: 2, p: 320, a: 16, v: 1, t: .92, c: "Ama lama quase tanto quanto o Enzola." },
    vaca: { n: "Hipovaca", b: "fazenda", lv: 3, p: 520, a: 21, v: 1, t: 1.04, c: "O sino avisa que ela está chegando." },
    ovelha: { n: "Hipovelha", b: "fazenda", lv: 3, p: 640, a: 23, v: 1, t: .96, c: "A lã mais fofa do zoológico." },
    capivara: { n: "Capivara", b: "lago", lv: 4, p: 800, a: 28, v: 1, t: .94, c: "Amiga de todo mundo." },
    sapo: { n: "Hiposapo", b: "lago", lv: 4, p: 950, a: 30, v: 1, t: .84, c: "O coaxar dele acorda a lagoa." },
    macaco: { n: "Hipomacaco", b: "floresta", lv: 5, p: 1300, a: 36, v: 1, t: .94, c: "Cuidado com a sua banana." },
    leao: { n: "Hipoleão", b: "savana", lv: 6, p: 1900, a: 46, v: 2, t: 1.1, c: "Rugido grosso, coração mole." },
    tartaruga: { n: "Hipotartaruga", b: "lago", lv: 6, p: 1700, a: 40, v: 1, t: .9, c: "Nunca chegou atrasada, só demorada." },
    flamingo: { n: "Hipoflamingo", b: "lago", lv: 7, p: 2400, a: 50, v: 1, t: .94, c: "Rosa de tanto comer camarão." },
    girafa: { n: "Hipogirafa", b: "savana", lv: 7, p: 3000, a: 60, v: 2, t: 1.16, c: "Pescoço curto, ambição alta." },
    coala: { n: "Hipocoala", b: "floresta", lv: 8, p: 3600, a: 66, v: 1, t: .9, c: "Dorme 20 horas por dia." },
    tigre: { n: "Hipotigre", b: "floresta", lv: 9, p: 4800, a: 82, v: 2, t: 1.08, c: "As listras emagrecem." },
    feneco: { n: "Hipofeneco", b: "deserto", lv: 9, p: 4400, a: 74, v: 1, t: .9, c: "Escuta a pipoca estourar de longe." },
    camelo: { n: "Hipocamelo", b: "deserto", lv: 10, p: 6000, a: 92, v: 2, t: 1.1, c: "Guarda água, lanche e rancor." },
    arara: { n: "Hipoarara", b: "floresta", lv: 10, p: 6800, a: 98, v: 1, t: .92, c: "Repete tudo o que você fala." },
    elefante: { n: "Hipofante", b: "savana", lv: 11, p: 9000, a: 126, v: 3, t: 1.24, c: "Lembra de todos os visitantes." },
    lhama: { n: "Hipolhama", b: "deserto", lv: 11, p: 8200, a: 112, v: 1, t: 1.02, c: "Cospe só em quem merece." },
    pinguim: { n: "Hipopinguim", b: "gelo", lv: 12, p: 11000, a: 136, v: 1, t: .86, c: "Já nasceu de terno." },
    jacare: { n: "Hipojacaré", b: "lago", lv: 12, p: 12500, a: 150, v: 2, t: 1.06, c: "O sorriso é sincero, ele jura." },
    foca: { n: "Hipofoca", b: "gelo", lv: 13, p: 15000, a: 170, v: 1, t: .96, c: "Artista: equilibra a bola o dia inteiro." },
    rino: { n: "Hiporinoceronte", b: "savana", lv: 14, p: 18500, a: 196, v: 3, t: 1.18, c: "Primo distante do Enzola." },
    onca: { n: "Hiponça", b: "floresta", lv: 14, p: 20000, a: 206, v: 2, t: 1.06, c: "Hora de beber água." },
    urso: { n: "Hipourso-polar", b: "gelo", lv: 15, p: 25000, a: 240, v: 2, t: 1.16, c: "O cachecol foi presente da avó." },
    panda: { n: "Hipopanda", b: "floresta", lv: 16, p: 32000, a: 290, v: 2, t: 1.08, c: "Trabalha só comendo bambu." },
    dino: { n: "Hipossauro", b: "magico", lv: 17, p: 45000, a: 380, v: 2, t: 1.18, c: "Extinto? Ninguém avisou a ele." },
    unicornio: { n: "Hipocórnio", b: "magico", lv: 18, p: 62000, a: 480, v: 2, t: 1.1, c: "Deixa um rastro de brilho." },
    dragao: { n: "Dragão Enzola", b: "magico", lv: 19, p: 90000, a: 640, v: 3, t: 1.22, c: "Assa o próprio churrasco." },
    dourado: { n: "Enzola de Ouro", b: "magico", lv: 20, p: 150000, a: 1000, v: 2, t: 1.1, c: "O mais raro de todos." },
  };
  /* prédios: w×d casas, img, k tamanho, pre preço do produto, tipo de vontade que atende */
  const PR = {
    lanche: { n: "Lanchonete", lv: 1, p: 450, w: 2, d: 2, q: "fome", v: 9, d1: "Visitante com fome compra um lanche.", sal: 0 },
    banho: { n: "Banheiro", lv: 2, p: 350, w: 2, d: 2, q: "xixi", v: 0, d1: "De graça, mas sem ele a nota cai." },
    sorvete: { n: "Sorveteria", lv: 3, p: 900, w: 2, d: 2, q: "sede", v: 14, d1: "Refresca os visitantes." },
    cozinha: { n: "Cozinha dos bichos", lv: 4, p: 1500, w: 2, d: 2, um: 1, d1: "Contrata tratadores, que alimentam e limpam as áreas sozinhos." },
    lembra: { n: "Loja de lembranças", lv: 6, p: 2600, w: 2, d: 2, q: "lembranca", v: 32, d1: "Vende pelúcias e bonés do zoológico." },
    clinica: { n: "Clínica e berçário", lv: 7, p: 4000, w: 2, d: 2, um: 1, d1: "Com ela, casais felizes têm filhotes." },
    mirante: { n: "Mirante", lv: 8, p: 5200, w: 2, d: 2, k: .6, atr: 45, d1: "Dá para ver o zoológico inteiro lá de cima." },
    roda: { n: "Roda-gigante", lv: 13, p: 24000, w: 3, d: 3, k: .8, q: "passeio", v: 48, atr: 150, d1: "Passeio que todo visitante quer fazer." },
  };
  /* enfeites de 1 casa (b: beleza) */
  const EN = {
    flores: { n: "Canteiro", lv: 1, p: 30, k: .46, b: 1 }, arvore: { n: "Árvore", lv: 1, p: 45, k: .46, b: 1.4 }, banco: { n: "Banco", lv: 1, p: 60, k: .15, b: 1.6, src: "arvore/e-banco.webp" }, pinho: { n: "Pinheiro", lv: 2, p: 50, k: .42, b: 1.4 }, poste: { n: "Poste", lv: 2, p: 80, k: .2, b: 2, src: "arvore/e-poste.webp" }, palma: { n: "Palmeira", lv: 4, p: 90, k: .42, b: 2.2 },
    fruta: { n: "Macieira", lv: 5, p: 110, k: .46, b: 2.6 }, catavento: { n: "Cata-vento", lv: 6, p: 200, k: .2, b: 4, src: "arvore/e-catavento.webp" }, fonte: { n: "Fonte", lv: 8, p: 900, k: .22, b: 12, src: "arvore/e-fonte.webp" }, cristal: { n: "Cristais", lv: 15, p: 3000, k: .42, b: 26 }, estatua: { n: "Estátua do Enzola", lv: 10, p: 6000, k: .26, b: 50, src: "arvore/e-estatua.webp" },
  };
  const XP = n => Math.round(55 * Math.pow(n - 1, 1.85));   // XP total para chegar ao nível n
  /* objetivos, um de cada vez: [texto, função(z) → [feito, meta], prêmio em Z$, Enzola Coins] */
  const OB = [
    ["Construa uma área da Savana", z => [z.area("savana"), 1], 250, 0], ["Compre um hipopótamo", z => [z.tem("hipo"), 1], 200, 0], ["Compre uma hipozebra", z => [z.tem("zebra"), 1], 250, 0], ["Construa uma lanchonete", z => [z.pred("lanche"), 1], 250, 0], ["Receba 15 visitantes", z => [z.s.vt, 15], 300, 5],
    ["Alimente ou limpe uma área 3 vezes", z => [z.s.cui, 3], 200, 0], ["Ponha 5 enfeites", z => [z.enf(), 5], 250, 0], ["Chegue ao nível 2 e abra a Fazendinha", z => [z.area("fazenda"), 1], 400, 5], ["Construa um banheiro", z => [z.pred("banho"), 1], 300, 0], ["Tenha 6 animais", z => [z.bichos(), 6], 500, 5],
    ["Tenha 4 espécies diferentes", z => [z.esp(), 4], 600, 5], ["Construa uma sorveteria", z => [z.pred("sorvete"), 1], 500, 0], ["Abra uma Lagoa", z => [z.area("lago"), 1], 800, 10], ["Contrate um tratador", z => [z.S.trat, 1], 700, 5], ["Compre um terreno novo", z => [z.S.lo.length - 4, 1], 1000, 5],
    ["Abra uma Floresta", z => [z.area("floresta"), 1], 1500, 10], ["Tenha 8 espécies", z => [z.esp(), 8], 2000, 10], ["Receba 300 visitantes", z => [z.s.vt, 300], 2500, 10], ["Melhore uma área até 3 estrelas", z => [z.est(), 3], 2500, 5], ["Construa a clínica e veja nascer um filhote", z => [z.s.fil, 1], 3500, 15],
    ["Chegue à nota 4,5", z => [Math.min(4.5, Math.floor(z.S.rep * 10) / 10), 4.5], 4000, 10], ["Abra o Deserto", z => [z.area("deserto"), 1], 5000, 10], ["Tenha 15 espécies", z => [z.esp(), 15], 8000, 20], ["Abra o Polo Gelado", z => [z.area("gelo"), 1], 12000, 15], ["Monte a roda-gigante", z => [z.pred("roda"), 1], 15000, 15],
    ["Receba 3.000 visitantes", z => [z.s.vt, 3000], 20000, 20], ["Tenha 22 espécies", z => [z.esp(), 22], 30000, 25], ["Abra o Reino Mágico", z => [z.area("magico"), 1], 40000, 25], ["Traga o Dragão Enzola", z => [z.tem("dragao"), 1], 60000, 30], ["Tenha todas as 31 espécies", z => [z.esp(), 31], 200000, 60],
  ];
  const DIM = { acacia: [256, 197], arco: [288, 158], arvore: [178, 236], bambu: [150, 220], banho: [144, 140], cacto: [156, 211], canico: [96, 148], clinica: [144, 150], cocho: [110, 61], cozinha: [144, 153], cristal: [139, 162], feno: [140, 84], flores: [112, 61], fruta: [178, 236], gelo: [148, 109], iglu: [224, 142], lanche: [144, 142], lembra: [144, 162], mirante: [124, 275], neve: [152, 271], palma: [212, 274], pedra: [148, 88], pedral: [148, 88], pinho: [152, 271], placa: [104, 96], portal: [356, 282], roda: [234, 269], sorvete: [144, 160], vitoria: [168, 75], banco: [400, 300], poste: [180, 420], catavento: [260, 400], fonte: [400, 420], estatua: [320, 440] };
  const VIS = ["aniversario", "astronauta", "bruxo", "caipira", "cangaceiro", "cauboi", "cavalheiro", "chef", "coelho", "crianca", "esportista", "festeiro", "flores", "fone", "formado", "gamer", "heroi", "ninja", "pirata", "rei"];
  return { BIO, TAM, AN, PR, EN, XP, OB, DIM, VIS, N: 40, LT: 8 };
})();
