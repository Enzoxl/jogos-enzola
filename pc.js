/* Jogos Enzola — Montador de PC (aba Jogos › Montador de PC).
   Abas: Peças (escolher cada peça, com preço, faixa de preço e link da loja), Desempenho (nota de 0 a 100,
   FPS estimado e "roda ou não roda" para cada jogo, inclusive os do seu catálogo), Montagem (passo a passo da
   montagem com as peças escolhidas) e Orçamento (lista para copiar/compartilhar).
   Modelos prontos e "Montar para esse valor" (escolhe a melhor combinação compatível dentro do orçamento).
   Compatibilidade conferida: soquete, tipo de memória, tamanho da placa-mãe, comprimento da placa de vídeo,
   potência da fonte e cooler.
   Preços à vista (PIX) na Kabum em dez/2026; os marcados est:1 são ESTIMADOS (a loja não listava o modelo). Ficam em PC_DB: atualize quando quiser. Faixa provável = -10% a +12%. */
const PC_DB = (() => {
  const P = (id, name, price, o) => ({ id, name, price, ...o });
  return {
    cpu: [
      P("i3-12100f", "Core i3-12100F", 650, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 60, g: 52, w: 30, box: 1, c: "4 núcleos / 8 threads · até 4,3 GHz" }),
      P("i5-12400f", "Core i5-12400F", 1100, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 65, g: 64, w: 45, box: 1, c: "6 núcleos / 12 threads · até 4,4 GHz" }),
      P("i5-13400f", "Core i5-13400F", 1350, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 65, g: 68, w: 52, box: 1, c: "10 núcleos / 16 threads · até 4,6 GHz" }),
      P("i5-14600kf", "Core i5-14600KF", 1600, { brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 125, g: 82, w: 72, c: "14 núcleos / 20 threads · até 5,3 GHz" }),
      P("i7-14700kf", "Core i7-14700KF", 2700, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 125, g: 88, w: 86, c: "20 núcleos / 28 threads · até 5,6 GHz" }),
      P("u5-245k", "Core Ultra 5 245K", 2300, { est: 1, brand: "intel", sock: "LGA1851", ddr: ["DDR5"], tdp: 125, g: 78, w: 74, igpu: 12, c: "14 núcleos · até 5,2 GHz · vídeo integrado" }),
      P("u7-265k", "Core Ultra 7 265K", 3100, { est: 1, brand: "intel", sock: "LGA1851", ddr: ["DDR5"], tdp: 125, g: 84, w: 90, igpu: 14, c: "20 núcleos · até 5,5 GHz · vídeo integrado" }),
      P("r5-5600", "Ryzen 5 5600", 850, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 65, g: 62, w: 44, box: 1, c: "6 núcleos / 12 threads · até 4,4 GHz" }),
      P("r7-5700x3d", "Ryzen 7 5700X3D", 1700, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 105, g: 78, w: 55, c: "8 núcleos · 3D V-Cache · até 4,1 GHz" }),
      P("r5-8600g", "Ryzen 5 8600G", 1450, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 60, w: 48, box: 1, igpu: 24, c: "6 núcleos · vídeo integrado Radeon 760M" }),
      P("r5-7600", "Ryzen 5 7600", 1250, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 74, w: 55, box: 1, igpu: 6, c: "6 núcleos / 12 threads · até 5,1 GHz" }),
      P("r5-9600x", "Ryzen 5 9600X", 1550, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 80, w: 62, igpu: 6, c: "6 núcleos / 12 threads · até 5,4 GHz" }),
      P("r7-7800x3d", "Ryzen 7 7800X3D", 2232, { brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 120, g: 94, w: 70, igpu: 6, c: "8 núcleos · 3D V-Cache · o queridinho dos games" }),
      P("r7-9800x3d", "Ryzen 7 9800X3D", 3314, { brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 120, g: 100, w: 80, igpu: 6, c: "8 núcleos · 3D V-Cache · o mais rápido em jogos" }),
      P("r9-9950x", "Ryzen 9 9950X", 4000, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 170, g: 88, w: 100, igpu: 6, c: "16 núcleos / 32 threads · edição e render" }),
    ],
    mobo: [
      P("h610m", "H610M", 600, { est: 1, sock: "LGA1700", ddr: "DDR4", ff: "mATX", c: "Intel 12ª–14ª · DDR4 · Micro-ATX" }),
      P("b760m-d4", "B760M DDR4", 900, { est: 1, sock: "LGA1700", ddr: "DDR4", ff: "mATX", c: "Intel 12ª–14ª · DDR4 · M.2 Gen4" }),
      P("b760m-d5", "B760M DDR5", 1000, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "mATX", c: "Intel 12ª–14ª · DDR5 · M.2 Gen4" }),
      P("z790", "Z790 ATX", 2000, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "ATX", c: "Intel 12ª–14ª · overclock · Wi-Fi" }),
      P("b860m", "B860M", 1250, { est: 1, sock: "LGA1851", ddr: "DDR5", ff: "mATX", c: "Intel Core Ultra · DDR5 · Wi-Fi" }),
      P("z890", "Z890 ATX", 2400, { est: 1, sock: "LGA1851", ddr: "DDR5", ff: "ATX", c: "Intel Core Ultra · overclock · Wi-Fi 7" }),
      P("a520m", "A520M", 550, { est: 1, sock: "AM4", ddr: "DDR4", ff: "mATX", c: "AMD Ryzen 3000–5000 · DDR4" }),
      P("b550m", "B550M", 800, { est: 1, sock: "AM4", ddr: "DDR4", ff: "mATX", c: "AMD Ryzen 3000–5000 · M.2 Gen4" }),
      P("a620m", "A620M", 650, { est: 1, sock: "AM5", ddr: "DDR5", ff: "mATX", c: "AMD Ryzen 7000–9000 · DDR5" }),
      P("b850m", "B850M", 1084, { sock: "AM5", ddr: "DDR5", ff: "mATX", c: "AMD Ryzen 7000–9000 · PCIe 5.0 · DDR5" }),
      P("b650m", "B650M", 721, { sock: "AM5", ddr: "DDR5", ff: "mATX", c: "AMD Ryzen 7000–9000 · M.2 Gen4 · EXPO" }),
      P("b650", "B650 ATX Wi-Fi", 1250, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · Wi-Fi 6E" }),
      P("b850", "B850 ATX Wi-Fi", 1500, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · PCIe 5.0 · Wi-Fi 7" }),
      P("x870e", "X870E ATX", 2221, { sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · PCIe 5.0 · Wi-Fi 7" }),
    ],
    ram: [
      P("d4-8", "8 GB DDR4 3200 MHz", 390, { ddr: "DDR4", gb: 8, mods: 1, c: "1 × 8 GB · só para o básico" }),
      P("d4-16", "16 GB DDR4 3200 MHz (2×8)", 850, { ddr: "DDR4", gb: 16, mods: 2, c: "Dual channel · bom para jogos leves" }),
      P("d4-32", "32 GB DDR4 3200 MHz (2×16)", 1700, { est: 1, ddr: "DDR4", gb: 32, mods: 2, c: "Dual channel · folga para jogos e Discord" }),
      P("d5-16", "16 GB DDR5 5600 MHz (2×8)", 2600, { ddr: "DDR5", gb: 16, mods: 2, c: "Dual channel · DDR5" }),
      P("d5-32", "32 GB DDR5 6000 MHz (2×16) CL30", 5200, { ddr: "DDR5", gb: 32, mods: 2, c: "O ponto ideal para jogos hoje" }),
      P("d5-64", "64 GB DDR5 6000 MHz (2×32)", 11400, { ddr: "DDR5", gb: 64, mods: 2, c: "Edição de vídeo, render, muitas abas" }),
    ],
    ssd: [
      P("sata480", "SSD SATA 480 GB", 620, { est: 1, gb: 480, t: "sata", c: "~500 MB/s · Windows rápido" }),
      P("nv500", "SSD NVMe 500 GB Gen3", 750, { gb: 500, t: "nvme", c: "~3.000 MB/s" }),
      P("nv1t3", "SSD NVMe 1 TB Gen3", 1150, { gb: 1000, t: "nvme", c: "~3.500 MB/s" }),
      P("nv1t4", "SSD NVMe 1 TB Gen4", 1250, { gb: 1000, t: "nvme", c: "~7.000 MB/s · jogos carregam voando" }),
      P("nv2t4", "SSD NVMe 2 TB Gen4", 2500, { gb: 2000, t: "nvme", c: "~7.000 MB/s · biblioteca grande" }),
      P("nv4t4", "SSD NVMe 4 TB Gen4", 5500, { est: 1, gb: 4000, t: "nvme", c: "~7.000 MB/s · cabe tudo" }),
      P("hd1t", "HD 1 TB 7200 rpm", 402, { gb: 1000, t: "hd", c: "Para fotos, vídeos e backups" }),
      P("hd2t", "HD 2 TB 7200 rpm", 1100, { gb: 2000, t: "hd", c: "Para fotos, vídeos e backups" }),
    ],
    gpu: [
      P("igpu", "Sem placa de vídeo (vídeo integrado)", 0, { brand: "none", vram: 0, w: 0, len: 0, g: 0, c: "Usa o vídeo do processador", incl: 1 }),
      P("gtx1650", "GeForce GTX 1650 4 GB", 1400, { est: 1, brand: "nvidia", vram: 4, w: 75, len: 200, g: 22 }),
      P("rx6600", "Radeon RX 6600 8 GB", 1900, { est: 1, brand: "amd", vram: 8, w: 132, len: 240, g: 38 }),
      P("rtx4060", "GeForce RTX 4060 8 GB", 3100, { est: 1, brand: "nvidia", vram: 8, w: 115, len: 240, g: 45 }),
      P("b580", "Intel Arc B580 12 GB", 3100, { est: 1, brand: "intel", vram: 12, w: 190, len: 272, g: 48 }),
      P("rtx5060", "GeForce RTX 5060 8 GB", 3800, { brand: "nvidia", vram: 8, w: 145, len: 242, g: 53 }),
      P("rx9060xt", "Radeon RX 9060 XT 16 GB", 5700, { est: 1, brand: "amd", vram: 16, w: 160, len: 270, g: 60 }),
      P("rtx5060ti8", "GeForce RTX 5060 Ti 8 GB", 4855, { brand: "nvidia", vram: 8, w: 180, len: 272, g: 58 }),
      P("rtx5060ti", "GeForce RTX 5060 Ti 16 GB", 6270, { brand: "nvidia", vram: 16, w: 180, len: 272, g: 62 }),
      P("rx9070", "Radeon RX 9070 16 GB", 7796, { brand: "amd", vram: 16, w: 220, len: 320, g: 78 }),
      P("rtx5070", "GeForce RTX 5070 12 GB", 6999, { brand: "nvidia", vram: 12, w: 250, len: 300, g: 76 }),
      P("rx9070xt", "Radeon RX 9070 XT 16 GB", 8013, { brand: "amd", vram: 16, w: 304, len: 330, g: 85 }),
      P("rtx5070ti", "GeForce RTX 5070 Ti 16 GB", 10620, { brand: "nvidia", vram: 16, w: 300, len: 320, g: 90 }),
      P("rtx5080", "GeForce RTX 5080 16 GB", 15600, { brand: "nvidia", vram: 16, w: 360, len: 330, g: 100 }),
      P("rtx5090", "GeForce RTX 5090 32 GB", 35000, { est: 1, brand: "nvidia", vram: 32, w: 575, len: 357, g: 128 }),
    ],
    psu: [
      P("500b", "Fonte 500 W 80 Plus Bronze", 280, { est: 1, w: 500, c: "Para PCs sem placa de vídeo ou bem simples" }),
      P("600b", "Fonte 600 W 80 Plus Bronze", 263, { w: 600, c: "Placas de entrada" }),
      P("650b", "Fonte 650 W 80 Plus Bronze", 289, { w: 650, c: "Até placas intermediárias" }),
      P("750g", "Fonte 750 W 80 Plus Gold", 431, { w: 750, c: "Modular · ótima margem" }),
      P("850g", "Fonte 850 W 80 Plus Gold", 718, { w: 850, c: "Modular · ATX 3.1 (12V-2x6)" }),
      P("1000g", "Fonte 1000 W 80 Plus Gold", 995, { w: 1000, c: "Placas topo de linha" }),
      P("1200p", "Fonte 1200 W 80 Plus Platinum", 1100, { w: 1200, c: "Para a RTX 5090 com folga" }),
    ],
    case: [
      P("basic", "Gabinete Micro-ATX básico", 180, { est: 1, ff: ["mATX"], gpu: 280, fans: 1, rgb: 0, c: "1 ventoinha · placa de vídeo até 280 mm" }),
      P("glass", "Gabinete Gamer vidro ATX (3 fans RGB)", 350, { est: 1, ff: ["mATX", "ATX"], gpu: 330, fans: 3, rgb: 1, c: "Lateral de vidro · placa até 330 mm" }),
      P("aqua", "Gabinete Aquário panorâmico (6 fans ARGB)", 600, { est: 1, ff: ["mATX", "ATX"], gpu: 400, fans: 6, rgb: 1, c: "Vidro frente e lateral · placa até 400 mm" }),
      P("air", "Gabinete Premium Airflow ATX", 900, { est: 1, ff: ["mATX", "ATX"], gpu: 420, fans: 4, rgb: 1, c: "Frente em malha · ótima refrigeração" }),
    ],
    cooler: [
      P("box", "Cooler box (vem com o processador)", 0, { cap: 70, c: "Só para processadores que trazem cooler", incl: 1 }),
      P("air1", "Air Cooler 1 torre", 150, { est: 1, cap: 150, c: "Silencioso · até ~150 W" }),
      P("air2", "Air Cooler 2 torres", 280, { est: 1, cap: 230, c: "Muito eficiente · até ~230 W" }),
      P("wc240", "Water Cooler 240 mm ARGB", 300, { cap: 230, c: "Visual bonito · até ~230 W" }),
      P("wc360", "Water Cooler 360 mm ARGB", 400, { cap: 300, c: "Para os processadores mais quentes" }),
    ],
  };
})();
const PC_SLOTS = [["cpu", "Processador", "🧠"], ["mobo", "Placa-mãe", "🟩"], ["ram", "Memória RAM", "💾"], ["ssd", "Armazenamento", "⚡"], ["ssd2", "Armazenamento 2", "🗄️"], ["gpu", "Placa de vídeo", "🎮"], ["psu", "Fonte", "🔌"], ["case", "Gabinete", "🖥️"], ["cooler", "Cooler", "❄️"]];
const PC_PRESETS = [
  ["Escritório", { cpu: "r5-8600g", mobo: "a620m", ram: "d5-16", ssd: "nv500", gpu: "igpu", psu: "500b", case: "basic", cooler: "box" }],
  ["Entrada 1080p", { cpu: "r5-5600", mobo: "a520m", ram: "d4-16", ssd: "nv500", gpu: "rx6600", psu: "600b", case: "basic", cooler: "box" }],
  ["Gamer 1080p", { cpu: "r5-7600", mobo: "b650m", ram: "d5-32", ssd: "nv1t4", gpu: "rtx5060", psu: "650b", case: "glass", cooler: "box" }],
  ["Gamer 1440p", { cpu: "r5-9600x", mobo: "b650m", ram: "d5-32", ssd: "nv1t4", gpu: "rx9070", psu: "750g", case: "aqua", cooler: "air2" }],
  ["Edição e render", { cpu: "r9-9950x", mobo: "b650", ram: "d5-64", ssd: "nv2t4", ssd2: "hd2t", gpu: "rtx5070", psu: "850g", case: "air", cooler: "wc360" }],
  ["Entusiasta 4K", { cpu: "r7-9800x3d", mobo: "x870e", ram: "d5-32", ssd: "nv2t4", gpu: "rtx5080", psu: "1000g", case: "aqua", cooler: "wc360" }],
];
/* requisitos aproximados (nota de CPU/GPU na mesma escala do PC_DB) e peso do jogo (quanto maior, mais pesado) */
const PC_GAMES = [
  ["Valorant", 8, 30, 20, 8], ["League of Legends", 6, 25, 10, 8], ["Counter-Strike 2", 18, 45, 25, 8], ["Fortnite", 32, 50, 30, 16], ["Minecraft", 14, 35, 15, 8], ["Roblox", 8, 30, 15, 8],
  ["GTA V", 28, 45, 30, 8], ["EA Sports FC 26", 34, 55, 35, 16], ["Call of Duty: Warzone", 55, 60, 40, 16], ["Apex Legends", 36, 55, 30, 16], ["Rocket League", 12, 35, 15, 8], ["Free Fire (emulador)", 10, 40, 15, 8],
  ["Red Dead Redemption 2", 62, 60, 40, 16], ["Cyberpunk 2077", 72, 65, 45, 16], ["Elden Ring", 48, 58, 40, 16], ["Baldur's Gate 3", 52, 62, 45, 16], ["Hogwarts Legacy", 66, 62, 45, 16], ["Marvel Rivals", 50, 58, 40, 16],
  ["Black Myth: Wukong", 80, 66, 50, 16], ["Alan Wake 2", 90, 66, 55, 16], ["Starfield", 76, 70, 55, 16], ["The Witcher 3", 34, 50, 30, 8], ["Forza Horizon 5", 44, 55, 35, 16], ["Hollow Knight", 4, 20, 5, 4],
  ["Celeste", 3, 20, 5, 4], ["Stardew Valley", 3, 20, 5, 4], ["Dota 2", 14, 35, 20, 8], ["Rainbow Six Siege", 26, 45, 30, 8], ["The Sims 4", 12, 35, 20, 8], ["Monster Hunter Wilds", 82, 68, 55, 16],
  ["Assassin's Creed Shadows", 78, 66, 50, 16], ["Indiana Jones e o Grande Círculo", 84, 66, 50, 16], ["Palworld", 46, 58, 40, 16], ["Helldivers 2", 56, 64, 45, 16], ["Ghost of Tsushima", 58, 60, 40, 16], ["God of War Ragnarök", 64, 62, 45, 16],
];
const pcB = { tab: "pecas", cat: "gpu", b: null, budget: "", q: "", game: "", add: false, anim: -1 };
/* ---------- peças fora da lista (busca + cadastro próprio, salvas no aparelho) ---------- */
const pcNorm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const PC_CF = {
  cpu: [["name", "Nome do processador", "t", "Ryzen 7 9700X"], ["price", "Preço (R$)", "n", ""], ["sock", "Soquete", "s", ["AM4", "AM5", "LGA1200", "LGA1700", "LGA1851"]], ["ddr", "Memória aceita", "s", ["DDR5", "DDR4", "DDR4 e DDR5"]], ["tdp", "Consumo (W)", "n", 65], ["g", "Força em jogos (0–100)", "n", 70], ["w", "Força em edição (0–100)", "n", 60], ["igpu", "Vídeo integrado", "s", ["Não", "Sim"]]],
  mobo: [["name", "Nome da placa-mãe", "t", "B650M Aorus"], ["price", "Preço (R$)", "n", ""], ["sock", "Soquete", "s", ["AM4", "AM5", "LGA1200", "LGA1700", "LGA1851"]], ["ddr", "Memória", "s", ["DDR5", "DDR4"]], ["ff", "Tamanho", "s", ["mATX", "ATX"]]],
  ram: [["name", "Nome da memória", "t", "32 GB DDR5 6400 MHz"], ["price", "Preço (R$)", "n", ""], ["ddr", "Tipo", "s", ["DDR5", "DDR4"]], ["gb", "Total (GB)", "n", 32], ["mods", "Quantidade de pentes", "n", 2]],
  ssd: [["name", "Nome do armazenamento", "t", "SSD NVMe 1 TB WD Black"], ["price", "Preço (R$)", "n", ""], ["gb", "Capacidade (GB)", "n", 1000], ["t", "Tipo", "s", ["NVMe", "SATA", "HD"]]],
  gpu: [["name", "Nome da placa de vídeo", "t", "GeForce RTX 5060 Ti 16 GB"], ["price", "Preço (R$)", "n", ""], ["brand", "Fabricante", "s", ["NVIDIA", "AMD", "Intel"]], ["vram", "Memória de vídeo (GB)", "n", 8], ["w", "Consumo (W)", "n", 180], ["len", "Comprimento (mm)", "n", 270], ["g", "Força (0–100)", "n", 60]],
  psu: [["name", "Nome da fonte", "t", "Fonte 750 W Gold"], ["price", "Preço (R$)", "n", ""], ["w", "Potência (W)", "n", 750]],
  case: [["name", "Nome do gabinete", "t", "Gabinete Gamer"], ["price", "Preço (R$)", "n", ""], ["ff", "Aceita placa-mãe", "s", ["mATX e ATX", "só mATX"]], ["gpu", "Placa de vídeo até (mm)", "n", 330], ["fans", "Ventoinhas", "n", 3], ["rgb", "Lateral de vidro / RGB", "s", ["Sim", "Não"]]],
  cooler: [["name", "Nome do cooler", "t", "Air Cooler 2 torres"], ["price", "Preço (R$)", "n", ""], ["cap", "Aguenta até (W)", "n", 200], ["type", "Tipo", "s", ["Ar (1 torre)", "Ar (2 torres)", "Water 240", "Water 360"]]],
};
function pcCustomMake(k, v) {
  const num = (x, d) => { const n = parseFloat(String(x).replace(",", ".")); return isFinite(n) ? n : d }, name = String(v.name || "").trim().slice(0, 70), price = Math.round(num(v.price, 0));
  if (!name || price <= 0) return null;
  const o = { id: "c" + Date.now().toString(36) + Math.floor(Math.random() * 99), name, price, custom: 1, c: "Peça cadastrada por você" };
  const cl = (x, a, z) => Math.max(a, Math.min(z, num(x, a)));
  if (k === "cpu") Object.assign(o, { brand: /^(ryzen|athlon)/i.test(name) || /^AM/.test(v.sock) ? "amd" : "intel", sock: v.sock, ddr: v.ddr === "DDR4" ? ["DDR4"] : v.ddr === "DDR5" ? ["DDR5"] : ["DDR4", "DDR5"], tdp: cl(v.tdp, 15, 300), g: cl(v.g, 1, 100), w: cl(v.w, 1, 100), igpu: v.igpu === "Sim" ? 12 : 0 });
  else if (k === "mobo") Object.assign(o, { sock: v.sock, ddr: v.ddr, ff: v.ff });
  else if (k === "ram") Object.assign(o, { ddr: v.ddr, gb: cl(v.gb, 1, 512), mods: cl(v.mods, 1, 4) });
  else if (k === "ssd") Object.assign(o, { gb: cl(v.gb, 16, 20000), t: v.t === "HD" ? "hd" : v.t === "SATA" ? "sata" : "nvme" });
  else if (k === "gpu") Object.assign(o, { brand: { NVIDIA: "nvidia", AMD: "amd", Intel: "intel" }[v.brand] || "nvidia", vram: cl(v.vram, 1, 64), w: cl(v.w, 20, 700), len: cl(v.len, 80, 500), g: cl(v.g, 1, 140) });
  else if (k === "psu") Object.assign(o, { w: cl(v.w, 200, 2000) });
  else if (k === "case") Object.assign(o, { ff: v.ff === "só mATX" ? ["mATX"] : ["mATX", "ATX"], gpu: cl(v.gpu, 150, 500), fans: cl(v.fans, 0, 10), rgb: v.rgb === "Sim" ? 1 : 0 });
  else if (k === "cooler") Object.assign(o, { cap: cl(v.cap, 40, 400), kind: { "Ar (1 torre)": "air1", "Ar (2 torres)": "air2", "Water 240": "wc240", "Water 360": "wc360" }[v.type] || "air1" });
  return o;
}
let PC_CUSTOM = []; try { PC_CUSTOM = JSON.parse(localStorage.getItem("pc-custom") || "[]") } catch (e) { }
PC_CUSTOM = PC_CUSTOM.filter(p => p && p.k && PC_DB[p.k]);
PC_CUSTOM.forEach(p => PC_DB[p.k].push(p));
const pcCustomSave = () => { try { localStorage.setItem("pc-custom", JSON.stringify(PC_CUSTOM)) } catch (e) { } };
const pcOf = (k, id) => (PC_DB[k === "ssd2" ? "ssd" : k] || []).find(p => p.id === id);
const pcBRL = v => "R$ " + Math.round(v).toLocaleString("pt-BR");
const pcRange = p => [Math.round(p.price * .9 / 10) * 10, Math.round(p.price * 1.12 / 10) * 10];
const pcShop = p => `https://www.kabum.com.br/busca/${encodeURIComponent(p.name.replace(/\(.*?\)/g, "").replace(/ · .*/, "").trim().toLowerCase().replace(/\s+/g, "-"))}`;
function pcLoad() { if (pcB.b) return; let b = null; try { b = JSON.parse(localStorage.getItem("pc-build") || "null") } catch (e) { } pcB.b = b && typeof b === "object" ? b : { ...PC_PRESETS[3][1] } }
function pcSave() { try { localStorage.setItem("pc-build", JSON.stringify(pcB.b)) } catch (e) { } }
const pcSel = k => pcOf(k, pcB.b[k]);
function pcTotal(b = pcB.b) { return PC_SLOTS.reduce((s, [k]) => s + ((pcOf(k, b[k]) || {}).price || 0), 0) }
function pcDraw(b = pcB.b) { const cpu = pcOf("cpu", b.cpu), gpu = pcOf("gpu", b.gpu); return Math.round(((cpu && cpu.tdp) || 0) * 1.25 + ((gpu && gpu.w) || 0) + 90) }
/* ---------- compatibilidade ---------- */
function pcCheck(b = pcB.b) {
  const cpu = pcOf("cpu", b.cpu), mb = pcOf("mobo", b.mobo), ram = pcOf("ram", b.ram), gpu = pcOf("gpu", b.gpu), psu = pcOf("psu", b.psu), cs = pcOf("case", b.case), cl = pcOf("cooler", b.cooler), out = [];
  if (cpu && mb && cpu.sock !== mb.sock) out.push(["bad", `O ${cpu.name} usa soquete ${cpu.sock}, mas a ${mb.name} é ${mb.sock}.`]);
  if (mb && ram && mb.ddr !== ram.ddr) out.push(["bad", `A ${mb.name} aceita ${mb.ddr}, e a memória escolhida é ${ram.ddr}.`]);
  if (cpu && ram && !cpu.ddr.includes(ram.ddr)) out.push(["bad", `O ${cpu.name} não funciona com ${ram.ddr}.`]);
  if (mb && cs && !cs.ff.includes(mb.ff)) out.push(["bad", `A placa-mãe ${mb.ff} não cabe no ${cs.name}.`]);
  if (gpu && cs && gpu.len > cs.gpu) out.push(["bad", `A ${gpu.name} tem ${gpu.len} mm e o gabinete aceita até ${cs.gpu} mm.`]);
  if (gpu && cpu && gpu.id === "igpu" && !cpu.igpu) out.push(["bad", `O ${cpu.name} não tem vídeo integrado: escolha uma placa de vídeo (ou um processador com vídeo, como o Ryzen 5 8600G).`]);
  if (psu) { const need = pcDraw(b), rec = Math.ceil(need * 1.3 / 50) * 50; if (psu.w < need) out.push(["bad", `Fonte fraca: o PC puxa ~${need} W e a fonte é de ${psu.w} W.`]); else if (psu.w < rec) out.push(["warn", `Funciona, mas o ideal é uma fonte de ${rec} W ou mais (consumo ~${need} W).`]) }
  if (cpu && cl) { if (cl.id === "box" && !cpu.box) out.push(["bad", `O ${cpu.name} não vem com cooler: escolha um cooler.`]); else if (cl.cap < cpu.tdp * 1.15 && cl.id !== "box") out.push(["warn", `Cooler no limite para o ${cpu.name}: um mais forte deixa o PC mais frio e silencioso.`]) }
  if (ram && ram.gb < 16 && gpu && gpu.g >= 40) out.push(["warn", "8 GB de RAM vai segurar a placa de vídeo: use 16 GB ou mais."]);
  const missing = PC_SLOTS.filter(([k]) => k !== "ssd2" && !b[k]).map(s => s[1]);
  if (missing.length) out.push(["warn", `Falta escolher: ${missing.join(", ")}.`]);
  return out;
}
/* ---------- desempenho ---------- */
function pcScores(b = pcB.b) {
  const cpu = pcOf("cpu", b.cpu) || { g: 0, w: 0, igpu: 0 }, gpu = pcOf("gpu", b.gpu) || { g: 0, vram: 0 }, ram = pcOf("ram", b.ram) || { gb: 0 }, ssd = pcOf("ssd", b.ssd) || { t: "" };
  const gp = gpu.id === "igpu" ? (cpu.igpu || 0) : gpu.g, ramF = ram.gb >= 32 ? 1 : ram.gb >= 16 ? .94 : ram.gb >= 8 ? .75 : .4, ssdF = ssd.t === "nvme" ? 1 : ssd.t === "sata" ? .93 : ssd.t === "hd" ? .8 : .7;
  const game = Math.round(Math.min(100, (Math.min(gp, 100) * .68 + cpu.g * .27 + ramF * 5) * ssdF * (gp > 100 ? 1.04 : 1)));
  const work = Math.round(Math.min(100, (cpu.w * .6 + Math.min(gp, 100) * .2 + Math.min(1, ram.gb / 64) * 20) * ssdF));
  const daily = Math.round(Math.min(100, (Math.min(100, cpu.w * .5 + cpu.g * .3) + 20 * ramF) * ssdF));
  return { game, work, daily, gp, cpu: cpu.g };
}
function pcFps(g, b = pcB.b) {
  const s = pcScores(b), [, need, ramMin, ramRec] = [g[0], g[1], g[3], g[4]];
  const ram = (pcOf("ram", b.ram) || { gb: 0 }).gb, power = Math.min(s.gp * 1.06, s.cpu * 1.45 + 20), demand = Math.max(3, g[1]);
  let f1080 = 60 * Math.pow(Math.max(0, power) / demand, 1.05) * (ram < ramMin ? .55 : 1); const cpuCap = s.cpu * 4.2 * Math.min(2.2, 30 / Math.max(10, demand)); f1080 = Math.min(f1080, cpuCap, 500);
  const res = [["1080p", f1080], ["1440p", f1080 * .72], ["4K", f1080 * .43]].map(([r, v]) => [r, Math.round(v)]);
  const v = res[0][1], verdict = need <= 4 && s.gp > 0 ? ["ok", "Roda liso"] : v >= 100 ? ["ok", "Roda liso no ultra"] : v >= 60 ? ["ok", "Roda bem (60 FPS ou mais)"] : v >= 35 ? ["mid", "Roda no médio/baixo"] : v >= 24 ? ["low", "Roda no mínimo, com quedas"] : ["no", "Não roda bem"];
  return { res, verdict, ramWarn: ram < ramMin ? `Precisa de pelo menos ${ramMin} GB de RAM` : ram < ramRec ? `Recomendado ${ramRec} GB de RAM` : "" };
}
/* ---------- montar para um valor ---------- */
function pcAuto(budget) {
  let best = null;
  const L = k => PC_DB[k].filter(p => !p.custom), cheapest = (k, ok) => L(k).filter(ok).sort((a, b) => a.price - b.price)[0];
  for (const cpu of L("cpu")) for (const gpu of L("gpu")) {
    if (gpu.id === "igpu" && !cpu.igpu) continue;
    const mobo = cheapest("mobo", m => m.sock === cpu.sock && cpu.ddr.includes(m.ddr)); if (!mobo) continue;
    for (const gb of budget < 6000 ? [16, 8] : [16]) {
      const ram = cheapest("ram", r => r.ddr === mobo.ddr && r.gb === gb); if (!ram) continue;
      const b0 = { cpu: cpu.id, mobo: mobo.id, ram: ram.id, ssd: "nv500", gpu: gpu.id };
      const need = pcDraw(b0) * 1.3, psu = cheapest("psu", p => p.w >= need); if (!psu) continue;
      const cs = cheapest("case", c => c.ff.includes(mobo.ff) && c.gpu >= gpu.len); if (!cs) continue;
      const cl = cpu.box ? pcOf("cooler", "box") : cheapest("cooler", c => c.id !== "box" && c.cap >= cpu.tdp * 1.15); if (!cl) continue;
      const b = { ...b0, psu: psu.id, case: cs.id, cooler: cl.id }, t = pcTotal(b); if (t > budget) continue;
      const sc = pcScores(b).game * 1000 - t / 1000;
      if (!best || sc > best.sc) best = { b, sc, t };
      break;
    }
  }
  if (!best) return null;
  /* sobrou dinheiro: melhora memória, armazenamento e gabinete sem passar do valor */
  const b = best.b, tryUp = (k, id) => { const old = b[k], p = pcOf(k, id); if (!p || old === id) return; b[k] = id; if (pcTotal(b) > budget || pcCheck(b).some(c => c[0] === "bad")) b[k] = old };
  const mob = pcOf("mobo", b.mobo);
  tryUp("ram", mob.ddr === "DDR5" ? "d5-32" : "d4-32"); tryUp("ssd", "nv1t4"); tryUp("case", "glass"); tryUp("ssd", "nv2t4"); tryUp("psu", "750g"); tryUp("ram", mob.ddr === "DDR5" ? "d5-64" : "d4-32");
  best.t = pcTotal(b); return best;
}
/* ---------- ilustrações ---------- */
const PC_BRANDC = { nvidia: "#76b900", amd: "#ed1c24", intel: "#0071c5", none: "#64748b" };
function pcThumb(k, p) {
  if (!p) return "";
  if (k === "gpu") { if (p.id === "igpu") return `<svg viewBox="0 0 120 70"><rect x="20" y="12" width="80" height="46" rx="6" fill="#0f172a" stroke="#475569" stroke-dasharray="4 3"/><text x="60" y="41" fill="#94a3b8" font-size="12" font-weight="700" text-anchor="middle" font-family="system-ui">iGPU</text></svg>`; const fans = p.len >= 300 ? 3 : 2, col = PC_BRANDC[p.brand]; return `<svg viewBox="0 0 120 70"><rect x="4" y="12" width="112" height="44" rx="6" fill="#111827" stroke="#334155"/><rect x="4" y="12" width="112" height="7" rx="3" fill="${col}" opacity=".85"/><text x="60" y="18" fill="#0b0b0b" font-size="5.6" font-weight="800" text-anchor="middle" font-family="system-ui">${esc(p.name.replace(/^(GeForce|Radeon|Intel) /, "").replace(/ \d+ GB$/, ""))}</text>${Array.from({ length: fans }, (_, i) => { const cx = fans === 3 ? 26 + i * 34 : 38 + i * 44; return `<g transform="translate(${cx} 38)"><circle r="14" fill="#1f2937" stroke="#4b5563"/>${[0, 72, 144, 216, 288].map(a => `<path d="M0 0 L3 -12 L-3 -11 Z" fill="#6b7280" transform="rotate(${a})"/>`).join("")}<circle r="3.5" fill="#374151"/></g>` }).join("")}<rect x="10" y="56" width="70" height="5" rx="1" fill="#ca8a04"/></svg>` }
  if (k === "cpu") return `<svg viewBox="0 0 120 70"><rect x="35" y="8" width="54" height="54" rx="5" fill="#a3a3a3"/><rect x="41" y="14" width="42" height="42" rx="3" fill="${p.brand === "amd" ? "#2b2b2b" : "#1e3a8a"}"/><text x="62" y="38" fill="#fff" font-size="8" font-weight="800" text-anchor="middle" font-family="system-ui">${p.brand === "amd" ? "RYZEN" : "INTEL"}</text></svg>`;
  if (k === "ram") return `<svg viewBox="0 0 120 70"><rect x="8" y="22" width="104" height="26" rx="3" fill="#111827" stroke="#334155"/><rect x="8" y="22" width="104" height="5" fill="url(#pcrgb)"/><defs><linearGradient id="pcrgb"><stop offset="0" stop-color="#f43f5e"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>${Array.from({ length: 8 }, (_, i) => `<rect x="${14 + i * 12}" y="32" width="8" height="10" fill="#374151"/>`).join("")}<rect x="8" y="48" width="104" height="4" fill="#ca8a04"/></svg>`;
  if (k === "ssd" || k === "ssd2") return p.t === "hd" ? `<svg viewBox="0 0 120 70"><rect x="30" y="8" width="60" height="54" rx="4" fill="#9ca3af"/><circle cx="60" cy="32" r="17" fill="#d1d5db" stroke="#6b7280"/><circle cx="60" cy="32" r="3" fill="#6b7280"/></svg>` : `<svg viewBox="0 0 120 70"><rect x="8" y="24" width="104" height="22" rx="3" fill="#0f172a" stroke="#334155"/><rect x="18" y="28" width="30" height="14" rx="2" fill="#1f2937"/><rect x="54" y="28" width="22" height="14" rx="2" fill="#1f2937"/><text x="95" y="38" fill="#a5b4fc" font-size="7" font-weight="800" text-anchor="middle" font-family="system-ui">${p.t === "nvme" ? "NVMe" : "SATA"}</text></svg>`;
  if (k === "mobo") return `<svg viewBox="0 0 120 70"><rect x="20" y="4" width="80" height="62" rx="4" fill="#0f2f1f" stroke="#14532d"/><rect x="44" y="12" width="20" height="20" rx="2" fill="#9ca3af"/><rect x="72" y="10" width="4" height="30" fill="#334155"/><rect x="80" y="10" width="4" height="30" fill="#334155"/><rect x="28" y="44" width="64" height="5" fill="#1f2937"/><rect x="28" y="54" width="40" height="4" fill="#1f2937"/></svg>`;
  if (k === "psu") return `<svg viewBox="0 0 120 70"><rect x="24" y="10" width="72" height="50" rx="4" fill="#111827" stroke="#334155"/><circle cx="60" cy="35" r="18" fill="#1f2937" stroke="#4b5563"/><text x="60" y="38" fill="#facc15" font-size="9" font-weight="800" text-anchor="middle" font-family="system-ui">${p.w} W</text></svg>`;
  if (k === "case") return `<svg viewBox="0 0 120 70"><rect x="38" y="4" width="44" height="62" rx="4" fill="#0b1120" stroke="#475569"/>${p.rgb ? `<rect x="40" y="6" width="40" height="2" fill="#a855f7"/><circle cx="70" cy="20" r="6" fill="none" stroke="#22d3ee" stroke-width="2"/><circle cx="70" cy="36" r="6" fill="none" stroke="#f43f5e" stroke-width="2"/>` : `<circle cx="70" cy="28" r="6" fill="none" stroke="#64748b" stroke-width="2"/>`}</svg>`;
  return `<svg viewBox="0 0 120 70">${/^wc/.test(p.id) ? `<rect x="22" y="14" width="76" height="22" rx="3" fill="#111827" stroke="#334155"/><circle cx="42" cy="25" r="8" fill="none" stroke="#a855f7" stroke-width="2"/><circle cx="78" cy="25" r="8" fill="none" stroke="#22d3ee" stroke-width="2"/><circle cx="60" cy="54" r="9" fill="#1f2937" stroke="#a855f7"/>` : `<rect x="40" y="10" width="40" height="44" rx="3" fill="#cbd5e1"/>${Array.from({ length: 9 }, (_, i) => `<rect x="40" y="${13 + i * 4.6}" width="40" height="1.6" fill="#64748b"/>`).join("")}<rect x="54" y="54" width="12" height="8" fill="#9ca3af"/>`}</svg>`;
}
/* desenho do PC montado: cada peça aparece quando é escolhida */
function pcRig() {
  const g = k => pcSel(k), cpu = g("cpu"), mb = g("mobo"), ram = g("ram"), gpu = g("gpu"), psu = g("psu"), cs = g("case"), cl = g("cooler"), ssd = g("ssd"), rgb = cs && cs.rgb, fans = cs ? Math.min(3, Math.max(1, Math.ceil(cs.fans / 2))) : 0;
  const fan = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#0b1120" stroke="${rgb ? "url(#pcRing)" : "#475569"}" stroke-width="${rgb ? 3 : 2}"/>${[0, 72, 144, 216, 288].map(a => `<path d="M0 0 L${r * .22} ${-r * .85} L${-r * .22} ${-r * .8} Z" fill="#334155" transform="rotate(${a})"/>`).join("")}<circle r="${r * .22}" fill="#1f2937"/></g>`;
  return `<svg viewBox="0 0 300 330" class="pc-rig" aria-label="Desenho do PC com as peças escolhidas"><defs><linearGradient id="pcRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f43f5e"/><stop offset=".35" stop-color="#facc15"/><stop offset=".7" stop-color="#22d3ee"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs>
    <rect x="4" y="4" width="292" height="322" rx="16" fill="${cs ? "#0b0f1d" : "#0b0f1d55"}" stroke="${cs ? "#334155" : "#1e293b"}" stroke-width="3"/>
    ${rgb ? `<rect x="10" y="9" width="280" height="4" rx="2" fill="url(#pcRing)"/><rect x="10" y="317" width="280" height="4" rx="2" fill="url(#pcRing)"/>` : ""}
    ${cs ? Array.from({ length: fans }, (_, i) => fan(258, 60 + i * 78, 30)).join("") : ""}
    <g class="pc-part${mb ? " on" : ""}"><rect x="40" y="30" width="170" height="190" rx="6" fill="#0f172a" stroke="#475569"/><rect x="50" y="200" width="150" height="6" fill="#1e293b"/></g>
    <g class="pc-part${cpu ? " on" : ""}">${cl && cl.id !== "box" && !/^wc/.test(cl.id) ? `<rect x="72" y="46" width="62" height="70" rx="6" fill="#cbd5e1"/>${Array.from({ length: 10 }, (_, i) => `<rect x="72" y="${50 + i * 6.6}" width="62" height="2.4" fill="#64748b"/>`).join("")}<rect x="60" y="58" width="14" height="46" rx="3" fill="#1f2937"/>` : cl && /^wc/.test(cl.id) ? `<rect x="80" y="58" width="46" height="46" rx="10" fill="#111827" stroke="url(#pcRing)" stroke-width="3"/><circle cx="103" cy="81" r="12" fill="#1e1b4b"/><path d="M126 70 C 170 40, 200 30, 230 30" stroke="#1f2937" stroke-width="7" fill="none"/>` : `<rect x="84" y="62" width="38" height="38" rx="6" fill="#9ca3af"/><circle cx="103" cy="81" r="14" fill="#374151"/>`}</g>
    <g class="pc-part${ram ? " on" : ""}">${Array.from({ length: ram ? Math.max(2, ram.mods) : 2 }, (_, i) => `<rect x="${150 + i * 11}" y="42" width="7" height="72" rx="2" fill="#111827" stroke="${rgb ? "#a855f7" : "#475569"}"/><rect x="${150 + i * 11}" y="42" width="7" height="8" fill="${rgb ? "url(#pcRing)" : "#475569"}"/>`).join("")}</g>
    <g class="pc-part${ssd ? " on" : ""}"><rect x="80" y="132" width="58" height="10" rx="2" fill="#1e293b" stroke="#6366f1"/></g>
    <g class="pc-part${gpu && gpu.id !== "igpu" ? " on" : ""}"><rect x="30" y="152" width="${gpu && gpu.len >= 300 ? 200 : 170}" height="44" rx="6" fill="#111827" stroke="#334155"/><rect x="30" y="152" width="${gpu && gpu.len >= 300 ? 200 : 170}" height="6" rx="3" fill="${gpu ? PC_BRANDC[gpu.brand] : "#475569"}"/>${Array.from({ length: gpu && gpu.len >= 300 ? 3 : 2 }, (_, i) => fan(68 + i * 62, 176, 17)).join("")}</g>
    <g class="pc-part${psu ? " on" : ""}"><rect x="30" y="248" width="120" height="58" rx="8" fill="#111827" stroke="#334155"/>${fan(64, 277, 20)}<text x="122" y="282" fill="#facc15" font-size="16" font-weight="800" text-anchor="middle" font-family="system-ui">${psu ? psu.w + " W" : ""}</text></g>
  </svg>`;
}
function pcAddForm(k) {
  const f = PC_CF[k]; if (!f) return "";
  return `<form class="pc-add" id="pc-add" data-k="${k}"><b>Cadastrar peça que não está na lista</b><div class="pc-af">${f.map(([n, l, t, d]) => `<label><span>${l}</span>${t === "s" ? `<select name="${n}">${d.map(o => `<option>${esc(o)}</option>`).join("")}</select>` : `<input name="${n}" ${t === "n" ? `inputmode="decimal" value="${d}" placeholder="${n === "price" ? "ex.: 1500" : ""}"` : `placeholder="${esc(d)}" maxlength="70"`} ${n === "name" || n === "price" ? "required" : ""} autocomplete="off"></label>`}${t === "s" ? "</label>" : ""}`).join("")}</div><button class="btn">Adicionar e usar no meu PC</button></form>`;
}
/* ---------- tela ---------- */
function pcRender() {
  const el = $("#pc"); if (!el) return; pcLoad();
  const total = pcTotal(), chk = pcCheck(), bad = chk.filter(c => c[0] === "bad"), sc = pcScores(), chosen = PC_SLOTS.filter(([k]) => pcB.b[k]).length;
  const lo = PC_SLOTS.reduce((s, [k]) => { const p = pcSel(k); return s + (p ? pcRange(p)[0] : 0) }, 0), hi = PC_SLOTS.reduce((s, [k]) => { const p = pcSel(k); return s + (p ? pcRange(p)[1] : 0) }, 0);
  const tabs = [["pecas", "🧩 Peças"], ["desempenho", "🎮 Desempenho"], ["montagem", "🔧 Montagem"], ["orcamento", "💰 Orçamento"]];
  let body = "";
  if (pcB.tab === "pecas") {
    const [k, lbl, ico] = PC_SLOTS.find(s => s[0] === pcB.cat), list = PC_DB[k === "ssd2" ? "ssd" : k], qn = pcNorm(pcB.q), hit = (p, q) => q.split(" ").every(w => pcNorm(p.name + " " + (p.c || "") + " " + (p.sock || "") + " " + (p.ddr || "") + " " + (p.gb ? p.gb + "gb" : "") + " " + (p.vram ? p.vram + "gb" : "")).includes(w)), shown = qn ? list.filter(p => hit(p, qn)) : list,
      others = qn ? PC_SLOTS.filter(([kk]) => kk !== "ssd2" && kk !== k).map(([kk, l2]) => [kk, l2, PC_DB[kk].filter(p => hit(p, qn)).length]).filter(x => x[2]) : [];
    body = `<div class="pc-models"><span class="pc-lbl">Começar de um modelo:</span>${PC_PRESETS.map(([n, b], i) => `<button class="pc-chip" data-pc-preset="${i}">${esc(n)} · ${pcBRL(pcTotal(b))}</button>`).join("")}<button class="pc-chip" data-pc="clear">Limpar tudo</button></div>
      <form class="pc-budget" id="pc-budget"><label for="pc-bv">Quanto você tem?</label><span class="pc-rs">R$</span><input id="pc-bv" inputmode="numeric" placeholder="ex.: 8000" value="${esc(pcB.budget)}" aria-label="Orçamento em reais"><button class="btn pc-go">Montar para esse valor</button></form>
      <div class="pc-cats" role="tablist">${PC_SLOTS.map(([kk, l, i]) => { const p = pcSel(kk); return `<button role="tab" aria-selected="${kk === pcB.cat}" class="pc-cat${kk === pcB.cat ? " on" : ""}" data-pc-cat="${kk}"><span class="pc-ci">${i}</span><span><b>${l}</b><small>${p ? "✔ " + esc(p.name) : "—"}</small></span></button>` }).join("")}</div>
      <h3 class="pc-h">${ico} ${lbl}${k === "ssd2" ? " <small>(opcional)</small>" : ""}</h3>
      <div class="pc-sr"><label class="inp pc-q"><svg class="ic"><use href="#i-search"/></svg><input id="pc-q" placeholder="Pesquisar ${esc(lbl.toLowerCase())} (nome, marca, GB, soquete…)" value="${esc(pcB.q)}" autocomplete="off" aria-label="Pesquisar peça"></label><button class="btn ghost sm" data-pc="add">${pcB.add ? "Fechar" : "➕ Peça fora da lista"}</button></div>
      ${pcB.add ? pcAddForm(k === "ssd2" ? "ssd" : k) : ""}${pcB.q.trim() ? `<p class="muted pc-note">${shown.length ? shown.length + " resultado(s) para “" + esc(pcB.q.trim()) + "”." : "Nada encontrado para “" + esc(pcB.q.trim()) + "” aqui."}${others.length ? " Também achei em: " + others.map(([kk, l2, n2]) => `<a href="#" data-pc-cat="${kk}">${l2} (${n2})</a>`).join(", ") + "." : ""}${shown.length ? "" : " Não achou? Use “➕ Peça fora da lista” para cadastrar com o seu preço."}</p>` : ""}
      <div class="pc-grid">${k === "ssd2" ? `<article class="pc-item${!pcB.b.ssd2 ? " on" : ""}" data-pc-pick="ssd2:"><div class="pc-th">${`<svg viewBox="0 0 120 70"><rect x="20" y="12" width="80" height="46" rx="6" fill="#0f172a" stroke="#475569" stroke-dasharray="4 3"/></svg>`}</div><div><b>Sem segundo armazenamento</b><small>Só o principal</small><em class="pc-pr incl">—</em></div></article>` : ""}${shown.map(p => { const on = pcB.b[k] === p.id, [a, z] = pcRange(p), sub = k === "gpu" && p.id !== "igpu" ? `${p.vram} GB de vídeo · ${p.w} W · ${p.len} mm` : p.c || ""; return `<article class="pc-item${on ? " on" : ""}" data-pc-pick="${k}:${p.id}" role="button" tabindex="0" aria-pressed="${on}"><div class="pc-th">${pcThumb(k, p)}</div><div><b>${esc(p.name)}${on ? ` <span class="pc-ok">✔</span>` : ""}</b><small>${esc(sub)}</small><em class="pc-pr${p.incl ? " incl" : ""}">${p.incl ? "Incluso" : pcBRL(p.price)}</em>${p.est ? `<small class="pc-est" title="A loja não listava este modelo na hora da pesquisa">preço estimado</small>` : ""}${p.custom ? `<small class="pc-est mine">sua peça · <a href="#" data-pc-del="${p.id}">remover</a></small>` : ""}${p.incl ? "" : `<small class="pc-rg">${pcBRL(a)} a ${pcBRL(z)}</small><a class="pc-shop" href="${pcShop(p)}" target="_blank" rel="noopener" data-pc-shop>Ver na loja ↗</a>`}</div></article>` }).join("")}</div>`;
  } else if (pcB.tab === "desempenho") {
    const gauge = (v, l, d) => `<div class="pc-gauge" style="--v:${v}"><svg viewBox="0 0 120 70"><path d="M10 64 A50 50 0 0 1 110 64" class="bg"/><path d="M10 64 A50 50 0 0 1 110 64" class="fg" pathLength="100" style="stroke-dasharray:${v} 100"/></svg><b>${v}</b><span>${l}</span><small>${d}</small></div>`;
    const lvl = v => v >= 90 ? "Topo de linha" : v >= 75 ? "Muito forte" : v >= 60 ? "Forte" : v >= 45 ? "Intermediário" : v >= 25 ? "Entrada" : "Básico";
    const mine = (typeof games !== "undefined" ? games : []).map(g => PC_GAMES.find(x => x[0].toLowerCase().replace(/[^a-z0-9]/g, "") === String(g.name || "").toLowerCase().replace(/[^a-z0-9]/g, ""))).filter(Boolean);
    const q = pcB.game.trim().toLowerCase(), list = q ? PC_GAMES.filter(g => g[0].toLowerCase().includes(q)) : PC_GAMES;
    const row = g => { const f = pcFps(g); return `<div class="pc-gr ${f.verdict[0]}"><b>${esc(g[0])}</b><span class="pc-v">${f.verdict[1]}</span><span class="pc-fps">${f.res.map(([r, v]) => `<i><small>${r}</small>${v >= 500 ? "500+" : v}</i>`).join("")}</span>${f.ramWarn ? `<small class="pc-rw">⚠ ${esc(f.ramWarn)}</small>` : ""}</div>` };
    body = `<div class="pc-gauges">${gauge(sc.game, "Jogos", lvl(sc.game))}${gauge(sc.work, "Edição e render", lvl(sc.work))}${gauge(sc.daily, "Uso do dia a dia", lvl(sc.daily))}</div>
      <p class="muted pc-note">Nota de 0 a 100 comparando com as peças atuais do mercado. FPS estimado em qualidade alta (média aproximada).</p>
      ${mine.length ? `<h3 class="pc-h">📚 Jogos do seu catálogo</h3><div class="pc-games">${mine.map(row).join("")}</div>` : ""}
      <h3 class="pc-h">🎮 Roda ou não roda?</h3><label class="inp pc-gq"><svg class="ic"><use href="#i-search"/></svg><input id="pc-gq" placeholder="Procurar jogo…" value="${esc(pcB.game)}" autocomplete="off"></label>
      <div class="pc-games">${list.map(row).join("") || `<p class="muted">Não tenho esse jogo na lista ainda.</p>`}</div>`;
  } else if (pcB.tab === "montagem") {
    const done = (() => { try { return JSON.parse(localStorage.getItem("pc-steps") || "{}") } catch (e) { return {} } })();
    const cpu = pcSel("cpu"), cl = pcSel("cooler"), ram = pcSel("ram"), gpu = pcSel("gpu"), ssd = pcSel("ssd"), mb = pcSel("mobo");
    const steps = [
      ["Prepare a bancada", "Mesa limpa, chave Phillips, pulseira antiestática (ou toque no gabinete de metal antes de pegar nas peças). Monte a placa-mãe em cima da caixa dela."],
      [`Encaixe o processador${cpu ? " (" + cpu.name + ")" : ""}`, cpu && cpu.brand === "amd" ? "Levante a alavanca do soquete, alinhe o triângulo dourado do canto e solte o processador sem pressionar. Abaixe a alavanca." : "Abra a trava do soquete, alinhe os entalhes laterais, apoie o processador e feche a trava (a capinha plástica sai sozinha)."],
      [`Memória RAM${ram ? " (" + ram.name + ")" : ""}`, ram && ram.mods === 1 ? "Com 1 pente, use o slot A2 (o 2º a partir do processador)." : "Com 2 pentes, use os slots A2 e B2 (2º e 4º a partir do processador) para ativar o dual channel. Empurre até as travas fecharem com um clique."],
      [`SSD${ssd ? " (" + ssd.name + ")" : ""}`, ssd && ssd.t === "nvme" ? "Encaixe o NVMe no slot M.2 mais perto do processador (o mais rápido), em ângulo de 30°, abaixe e prenda com o parafuso ou trava." : "SSD SATA/HD: prenda na baia do gabinete e ligue o cabo SATA na placa-mãe e o de energia na fonte."],
      [`Cooler${cl ? " (" + cl.name + ")" : ""}`, cl && cl.id === "box" ? "O cooler box já vem com pasta térmica aplicada: só alinhe e prenda." : "Passe uma gota de pasta térmica (tamanho de um grão de arroz) no centro do processador, tire o plástico da base do cooler e aperte os parafusos em X, aos poucos."],
      ["Placa-mãe no gabinete", `Coloque o espelho traseiro (I/O shield) se não vier embutido, confira os espaçadores${mb ? " no formato " + mb.ff : ""} e parafuse a placa-mãe.`],
      ["Fonte", "Instale a fonte com a ventoinha para baixo (se o gabinete tiver filtro embaixo). Passe os cabos por trás antes de ligar nas peças: 24 pinos na placa-mãe e 8 pinos (EPS) no canto de cima."],
      [`Placa de vídeo${gpu && gpu.id !== "igpu" ? " (" + gpu.name + ")" : ""}`, gpu && gpu.id === "igpu" ? "Sem placa de vídeo: ligue o monitor na saída de vídeo da PLACA-MÃE." : "Remova as tampinhas traseiras, encaixe no slot PCIe x16 de cima até a trava estalar, parafuse e ligue os cabos de energia da fonte (sem adaptador apertado). O monitor vai na PLACA DE VÍDEO, não na placa-mãe."],
      ["Cabos do painel e ventoinhas", "Botão liga, LED e USB frontal seguem o desenho do manual (F_PANEL). Ventoinhas: da frente puxam ar para dentro, a de trás e as de cima sopram para fora."],
      ["Primeira ligada e BIOS", `Ligue, entre na BIOS (Del/F2), ative o ${cpu && cpu.brand === "amd" ? "EXPO" : "XMP"} para a memória rodar na velocidade certa e confira se o SSD aparece.`],
      ["Windows e drivers", "Instale o Windows pelo pendrive, depois os drivers do chipset e da placa de vídeo (NVIDIA App, AMD Adrenalin ou Intel Arc). Pronto para jogar! 🦛"],
    ];
    const n = steps.filter((_, i) => done[i]).length;
    body = `${typeof pcaPanel === "function" ? pcaPanel() : ""}<div class="pc-prog"><b>${n} de ${steps.length} passos</b><i style="--p:${n / steps.length * 100}%"><span></span></i></div><ol class="pc-steps">${steps.map(([t, d], i) => `<li class="${done[i] ? "ok" : ""}"><label><input type="checkbox" data-pc-step="${i}"${done[i] ? " checked" : ""}><span><b>${esc(t)}</b><small>${esc(d)}</small></span></label></li>`).join("")}</ol>`;
  } else {
    const rows = PC_SLOTS.map(([k, l, i]) => { const p = pcSel(k); return p ? `<tr><td>${i} ${l}</td><td>${esc(p.name)}</td><td class="pc-num">${p.incl ? "Incluso" : pcBRL(p.price)}</td><td class="pc-num pc-rg">${p.incl ? "" : pcBRL(pcRange(p)[0]) + " – " + pcBRL(pcRange(p)[1])}</td><td>${p.incl ? "" : `<a href="${pcShop(p)}" target="_blank" rel="noopener">loja ↗</a>`}</td></tr>` : "" }).join("");
    body = `<div class="pc-orc"><table><thead><tr><th>Peça</th><th>Modelo</th><th class="pc-num">Preço</th><th class="pc-num">Faixa</th><th></th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="2"><b>Total estimado</b></td><td class="pc-num"><b>${pcBRL(total)}</b></td><td class="pc-num pc-rg">${pcBRL(lo)} – ${pcBRL(hi)}</td><td></td></tr></tfoot></table>
      ${typeof pcaOrc === "function" ? pcaOrc(total) : ""}<div class="acts"><button class="btn" data-pc="copy">Copiar lista</button><button class="btn ghost" data-pc="share">Compartilhar no feed</button></div>
      <p class="muted pc-note">Preços à vista (PIX) na Kabum em dezembro de 2026; as peças marcadas como “preço estimado” não estavam listadas e foram calculadas pelo mercado. Confira o valor do dia antes de comprar; Black Friday e cupons mudam bastante.</p></div>`;
  }
  el.innerHTML = `<div class="pc">
    <div class="pc-top"><button class="btn ghost sm" data-go="catalogo">← Voltar</button><h2>Montador de PC</h2><b class="pc-total">${pcBRL(total)}</b></div>
    <div class="pc-tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${pcB.tab === k}" class="${pcB.tab === k ? "on" : ""}" data-pc-tab="${k}">${l}</button>`).join("")}</div>
    <div class="pc-main"><div class="pc-left">${body}</div>
      <aside class="pc-side"><div class="pc-box">${pcRig()}<p class="muted">As peças aparecem aqui conforme você escolhe.</p></div>
        <div class="pc-sum"><small>Total estimado</small><div class="pc-sumr"><b>${pcBRL(total)}</b><span><b>${chosen}</b>/9</span></div><small>Faixa provável: ${pcBRL(lo)} a ${pcBRL(hi)}</small>
          <div class="pc-score"><span>Nota em jogos</span><b>${sc.game}</b><i style="--p:${sc.game}%"><span></span></i></div>
          ${bad.length ? bad.map(c => `<div class="pc-chk bad">⛔ ${esc(c[1])}</div>`).join("") : chk.length ? "" : `<div class="pc-chk ok">✅ Tudo compatível!</div>`}${chk.filter(c => c[0] === "warn").map(c => `<div class="pc-chk warn">⚠️ ${esc(c[1])}</div>`).join("")}${!bad.length && chk.length ? `<div class="pc-chk ok">✅ Peças compatíveis</div>` : ""}</div></aside></div></div>`;
}
document.addEventListener("click", e => {
  if (!$("#pc") || $("#pc").hidden) return; let b;
  if (e.target.closest("[data-pc-shop]")) return;
  if ((b = e.target.closest("[data-pc-del]"))) { e.preventDefault(); const id = b.dataset.pcDel, p = PC_CUSTOM.find(x => x.id === id); if (p) { PC_CUSTOM = PC_CUSTOM.filter(x => x.id !== id); PC_DB[p.k] = PC_DB[p.k].filter(x => x.id !== id); for (const kk of Object.keys(pcB.b)) if (pcB.b[kk] === id) delete pcB.b[kk]; pcCustomSave(); pcSave(); pcRender(); toast("Peça removida.") } return }
  if ((b = e.target.closest("[data-pc-tab]"))) { pcB.tab = b.dataset.pcTab; pcRender(); window.scrollTo({ top: 0, behavior: "smooth" }); return }
  if ((b = e.target.closest("[data-pc-cat]"))) { e.preventDefault(); pcB.cat = b.dataset.pcCat; pcRender(); return }
  if ((b = e.target.closest("[data-pc-pick]"))) { const [k, id] = b.dataset.pcPick.split(":"); if (id) pcB.b[k] = id; else delete pcB.b[k]; pcSave(); pcRender(); return }
  if ((b = e.target.closest("[data-pc-preset]"))) { pcB.b = { ...PC_PRESETS[+b.dataset.pcPreset][1] }; pcSave(); pcRender(); toast(`Modelo “${PC_PRESETS[+b.dataset.pcPreset][0]}” carregado.`); return }
  if ((b = e.target.closest("[data-pc]"))) {
    const a = b.dataset.pc;
    if (a === "add") { pcB.add = !pcB.add; pcRender() }
    else if (a === "clear") { pcB.b = {}; pcSave(); pcRender() }
    else if (a === "copy" || a === "share") {
      const txt = `🖥️ Meu PC no Montador do Jogos Enzola\n${PC_SLOTS.map(([k, l]) => { const p = pcSel(k); return p ? `• ${l}: ${p.name}${p.incl ? "" : " — " + pcBRL(p.price)}` : "" }).filter(Boolean).join("\n")}\nTotal: ${pcBRL(pcTotal())} · Nota em jogos: ${pcScores().game}/100`;
      if (a === "copy") (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Lista copiada!"), () => toast("Não deu para copiar."));
      else if (sb && user) sb.from("posts").insert({ body: txt.slice(0, 1000) }).then(r => toast(r.error ? "Não consegui publicar agora." : "Publicado no feed!"));
    }
  }
});
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-pc-pick]")) { e.preventDefault(); e.target.click() } });
document.addEventListener("change", e => { const c = e.target.closest && e.target.closest("[data-pc-step]"); if (!c) return; let d = {}; try { d = JSON.parse(localStorage.getItem("pc-steps") || "{}") } catch (er) { } d[c.dataset.pcStep] = c.checked; try { localStorage.setItem("pc-steps", JSON.stringify(d)) } catch (er) { } pcRender() });
document.addEventListener("input", e => { if (e.target.id === "pc-q") { pcB.q = e.target.value; const pos = e.target.selectionStart; pcRender(); const i = $("#pc-q"); if (i) { i.focus(); i.setSelectionRange(pos, pos) } } else if (e.target.id === "pc-gq") { pcB.game = e.target.value; const pos = e.target.selectionStart; pcRender(); const i = $("#pc-gq"); if (i) { i.focus(); i.setSelectionRange(pos, pos) } } else if (e.target.id === "pc-bv") pcB.budget = e.target.value.replace(/\D/g, "") });
document.addEventListener("submit", e => {
  if (e.target.id === "pc-add") {
    e.preventDefault(); const k = e.target.dataset.k, v = Object.fromEntries(new FormData(e.target)), p = pcCustomMake(k, v);
    if (!p) { toast("Preencha o nome e o preço."); return }
    p.k = k; PC_CUSTOM.push(p); PC_DB[k].push(p); pcCustomSave(); pcB.b[pcB.cat === "ssd2" ? "ssd2" : k] = p.id; pcB.add = false; pcB.q = ""; pcSave(); pcRender(); toast("Peça adicionada ao seu PC."); return;
  }
  if (e.target.id !== "pc-budget") return; e.preventDefault();
  const v = parseInt(String(pcB.budget).replace(/\D/g, ""), 10); if (!v || v < 4000) { toast("Digite um valor a partir de R$ 4.000 (um PC completo hoje não sai por menos)."); return }
  const r = pcAuto(v); if (!r) { toast("Com esse valor não fecha um PC completo. Tente a partir de ~R$ 4.500."); return }
  pcB.b = r.b; pcSave(); pcRender(); toast(`Montado: ${pcBRL(r.t)} · nota ${pcScores().game} em jogos. Sobrou ${pcBRL(v - r.t)}.`);
});
