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
  const D = {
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
      P("i3-13100f", "Core i3-13100F", 750, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 58, g: 54, w: 33, box: 1, c: "4 núcleos / 8 threads · até 4,5 GHz" }),
      P("i3-14100f", "Core i3-14100F", 820, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 58, g: 56, w: 35, box: 1, c: "4 núcleos / 8 threads · até 4,7 GHz" }),
      P("i5-12400", "Core i5-12400 (com vídeo)", 1250, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 65, g: 64, w: 45, box: 1, igpu: 8, c: "6 núcleos / 12 threads · vídeo UHD 730" }),
      P("i5-12600kf", "Core i5-12600KF", 1250, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 125, g: 72, w: 58, c: "10 núcleos / 16 threads · até 4,9 GHz" }),
      P("i5-13400", "Core i5-13400 (com vídeo)", 1500, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 65, g: 68, w: 52, box: 1, igpu: 8, c: "10 núcleos / 16 threads · vídeo UHD 730" }),
      P("i5-14400f", "Core i5-14400F", 1450, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 65, g: 70, w: 55, box: 1, c: "10 núcleos / 16 threads · até 4,7 GHz" }),
      P("i5-14400", "Core i5-14400 (com vídeo)", 1650, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 65, g: 70, w: 55, box: 1, igpu: 8, c: "10 núcleos / 16 threads · vídeo UHD 730" }),
      P("i5-13600kf", "Core i5-13600KF", 1550, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 125, g: 80, w: 70, c: "14 núcleos / 20 threads · até 5,1 GHz" }),
      P("i7-12700kf", "Core i7-12700KF", 1800, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 125, g: 78, w: 74, c: "12 núcleos / 20 threads · até 5,0 GHz" }),
      P("i7-13700kf", "Core i7-13700KF", 2300, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 125, g: 86, w: 84, c: "16 núcleos / 24 threads · até 5,4 GHz" }),
      P("i7-14700k", "Core i7-14700K (com vídeo)", 2900, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 125, g: 88, w: 86, igpu: 8, c: "20 núcleos / 28 threads · vídeo UHD 770" }),
      P("i9-13900kf", "Core i9-13900KF", 3200, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 150, g: 90, w: 92, c: "24 núcleos / 32 threads · até 5,8 GHz" }),
      P("i9-14900kf", "Core i9-14900KF", 3500, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 150, g: 92, w: 94, c: "24 núcleos / 32 threads · até 6,0 GHz" }),
      P("i9-14900k", "Core i9-14900K (com vídeo)", 3800, { est: 1, brand: "intel", sock: "LGA1700", ddr: ["DDR4", "DDR5"], tdp: 150, g: 92, w: 94, igpu: 8, c: "24 núcleos · até 6,0 GHz · vídeo UHD 770" }),
      P("u5-225f", "Core Ultra 5 225F", 1500, { est: 1, brand: "intel", sock: "LGA1851", ddr: ["DDR5"], tdp: 65, g: 70, w: 64, box: 1, c: "10 núcleos · até 4,9 GHz · vem com cooler" }),
      P("u5-245kf", "Core Ultra 5 245KF", 2100, { est: 1, brand: "intel", sock: "LGA1851", ddr: ["DDR5"], tdp: 125, g: 78, w: 74, c: "14 núcleos · até 5,2 GHz" }),
      P("u7-265kf", "Core Ultra 7 265KF", 2900, { est: 1, brand: "intel", sock: "LGA1851", ddr: ["DDR5"], tdp: 125, g: 84, w: 90, c: "20 núcleos · até 5,5 GHz" }),
      P("u9-285k", "Core Ultra 9 285K", 4400, { est: 1, brand: "intel", sock: "LGA1851", ddr: ["DDR5"], tdp: 125, g: 86, w: 98, igpu: 14, c: "24 núcleos · até 5,7 GHz · vídeo integrado" }),
      P("r5-5500", "Ryzen 5 5500", 600, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 65, g: 55, w: 40, box: 1, c: "6 núcleos / 12 threads · até 4,2 GHz" }),
      P("r5-5600gt", "Ryzen 5 5600GT", 780, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 65, g: 57, w: 42, box: 1, igpu: 10, c: "6 núcleos · vídeo integrado Radeon Vega 7" }),
      P("r5-5600x", "Ryzen 5 5600X", 950, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 65, g: 64, w: 46, box: 1, c: "6 núcleos / 12 threads · até 4,6 GHz" }),
      P("r7-5700x", "Ryzen 7 5700X", 1100, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 65, g: 66, w: 58, c: "8 núcleos / 16 threads · até 4,6 GHz" }),
      P("r7-5800x", "Ryzen 7 5800X", 1300, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 105, g: 68, w: 60, c: "8 núcleos / 16 threads · até 4,7 GHz" }),
      P("r9-5900x", "Ryzen 9 5900X", 1800, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 105, g: 70, w: 72, c: "12 núcleos / 24 threads · até 4,8 GHz" }),
      P("r9-5950x", "Ryzen 9 5950X", 2500, { est: 1, brand: "amd", sock: "AM4", ddr: ["DDR4"], tdp: 105, g: 70, w: 80, c: "16 núcleos / 32 threads · até 4,9 GHz" }),
      P("r5-7500f", "Ryzen 5 7500F", 1100, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 72, w: 52, box: 1, c: "6 núcleos / 12 threads · sem vídeo integrado" }),
      P("r5-8500g", "Ryzen 5 8500G", 1050, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 54, w: 42, box: 1, igpu: 18, c: "6 núcleos · vídeo integrado Radeon 740M" }),
      P("r7-8700g", "Ryzen 7 8700G", 2000, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 66, w: 62, box: 1, igpu: 30, c: "8 núcleos · o melhor vídeo integrado (780M)" }),
      P("r5-7600x", "Ryzen 5 7600X", 1350, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 105, g: 76, w: 57, igpu: 6, c: "6 núcleos / 12 threads · até 5,3 GHz" }),
      P("r5-9600", "Ryzen 5 9600", 1450, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 78, w: 60, box: 1, igpu: 6, c: "6 núcleos / 12 threads · vem com cooler" }),
      P("r7-7700", "Ryzen 7 7700", 1700, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 80, w: 68, box: 1, igpu: 6, c: "8 núcleos / 16 threads · vem com cooler" }),
      P("r7-7700x", "Ryzen 7 7700X", 1800, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 105, g: 81, w: 69, igpu: 6, c: "8 núcleos / 16 threads · até 5,4 GHz" }),
      P("r7-9700x", "Ryzen 7 9700X", 2100, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 65, g: 84, w: 74, igpu: 6, c: "8 núcleos / 16 threads · até 5,5 GHz" }),
      P("r9-7900x", "Ryzen 9 7900X", 2700, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 170, g: 82, w: 86, igpu: 6, c: "12 núcleos / 24 threads · até 5,6 GHz" }),
      P("r9-9900x", "Ryzen 9 9900X", 3000, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 120, g: 86, w: 90, igpu: 6, c: "12 núcleos / 24 threads · até 5,6 GHz" }),
      P("r9-9900x3d", "Ryzen 9 9900X3D", 4200, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 120, g: 93, w: 90, igpu: 6, c: "12 núcleos · 3D V-Cache · jogos e trabalho" }),
      P("r9-7950x3d", "Ryzen 9 7950X3D", 4300, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 120, g: 95, w: 97, igpu: 6, c: "16 núcleos · 3D V-Cache" }),
      P("r9-9950x3d", "Ryzen 9 9950X3D", 5200, { est: 1, brand: "amd", sock: "AM5", ddr: ["DDR5"], tdp: 170, g: 99, w: 100, igpu: 6, c: "16 núcleos · 3D V-Cache · o mais completo" }),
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
      P("h610m-e", "ASUS Prime H610M-E D4", 650, { est: 1, sock: "LGA1700", ddr: "DDR4", ff: "mATX", c: "Intel 12ª–14ª · DDR4 · M.2" }),
      P("h610m-g5", "MSI PRO H610M-G DDR5", 720, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "mATX", c: "Intel 12ª–14ª · DDR5" }),
      P("b760m-gx", "Gigabyte B760M Gaming X DDR4", 950, { est: 1, sock: "LGA1700", ddr: "DDR4", ff: "mATX", c: "Intel 12ª–14ª · DDR4 · 2× M.2" }),
      P("b760m-a", "MSI PRO B760M-A WiFi DDR5", 1150, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "mATX", c: "Intel 12ª–14ª · DDR5 · Wi-Fi 6E" }),
      P("b760-tuf", "ASUS TUF Gaming B760-Plus WiFi", 1500, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "ATX", c: "Intel 12ª–14ª · DDR5 · Wi-Fi 6" }),
      P("b760i", "Gigabyte B760I Aorus Pro (Mini-ITX)", 1700, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "ITX", c: "Intel 12ª–14ª · placa pequena · Wi-Fi 6E" }),
      P("z790-elite", "Gigabyte Z790 Aorus Elite AX", 2300, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "ATX", c: "Intel 12ª–14ª · overclock · Wi-Fi 6E" }),
      P("z790-strix", "ASUS ROG Strix Z790-E Gaming WiFi", 3800, { est: 1, sock: "LGA1700", ddr: "DDR5", ff: "ATX", c: "Intel 12ª–14ª · topo · 5× M.2" }),
      P("b860m-ds3h", "Gigabyte B860M DS3H", 1100, { est: 1, sock: "LGA1851", ddr: "DDR5", ff: "mATX", c: "Intel Core Ultra · DDR5" }),
      P("b860-tuf", "ASUS TUF Gaming B860-Plus WiFi", 1700, { est: 1, sock: "LGA1851", ddr: "DDR5", ff: "ATX", c: "Intel Core Ultra · Wi-Fi 7" }),
      P("z890-tomahawk", "MSI MAG Z890 Tomahawk WiFi", 2800, { est: 1, sock: "LGA1851", ddr: "DDR5", ff: "ATX", c: "Intel Core Ultra · overclock · Wi-Fi 7" }),
      P("z890-hero", "ASUS ROG Maximus Z890 Hero", 5500, { est: 1, sock: "LGA1851", ddr: "DDR5", ff: "ATX", c: "Intel Core Ultra · topo de linha" }),
      P("a520m-k", "Gigabyte A520M K V2", 520, { est: 1, sock: "AM4", ddr: "DDR4", ff: "mATX", c: "AMD Ryzen 3000–5000 · básica" }),
      P("b550m-tuf", "ASUS TUF Gaming B550M-Plus WiFi", 1100, { est: 1, sock: "AM4", ddr: "DDR4", ff: "mATX", c: "AMD Ryzen 3000–5000 · Wi-Fi · M.2 Gen4" }),
      P("b550-gp", "MSI B550 Gaming Plus", 950, { est: 1, sock: "AM4", ddr: "DDR4", ff: "ATX", c: "AMD Ryzen 3000–5000 · ATX" }),
      P("b550-strix", "ASUS ROG Strix B550-F Gaming WiFi", 1400, { est: 1, sock: "AM4", ddr: "DDR4", ff: "ATX", c: "AMD Ryzen 3000–5000 · Wi-Fi 6" }),
      P("x570s", "MSI MAG X570S Tomahawk WiFi", 1700, { est: 1, sock: "AM4", ddr: "DDR4", ff: "ATX", c: "AMD Ryzen 3000–5000 · PCIe 4.0 total" }),
      P("a620m-gx", "Gigabyte A620M Gaming X", 700, { est: 1, sock: "AM5", ddr: "DDR5", ff: "mATX", c: "AMD Ryzen 7000–9000 · DDR5" }),
      P("b650m-a2", "ASUS Prime B650M-A II", 1000, { est: 1, sock: "AM5", ddr: "DDR5", ff: "mATX", c: "AMD Ryzen 7000–9000 · 2× M.2" }),
      P("b650m-gpw", "MSI B650M Gaming Plus WiFi", 1100, { est: 1, sock: "AM5", ddr: "DDR5", ff: "mATX", c: "AMD Ryzen 7000–9000 · Wi-Fi 6E" }),
      P("b650-eagle", "Gigabyte B650 Eagle AX", 1250, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · Wi-Fi 6E" }),
      P("b650-tuf", "ASUS TUF Gaming B650-Plus WiFi", 1500, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · robusta" }),
      P("b650e-i", "ASUS ROG Strix B650E-I (Mini-ITX)", 2400, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ITX", c: "AMD Ryzen 7000–9000 · placa pequena · PCIe 5.0" }),
      P("b850m-elite", "Gigabyte B850M Aorus Elite WiFi6E", 1500, { est: 1, sock: "AM5", ddr: "DDR5", ff: "mATX", c: "AMD Ryzen 7000–9000 · PCIe 5.0" }),
      P("b850-tomahawk", "MSI MAG B850 Tomahawk MAX WiFi", 1900, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · Wi-Fi 7" }),
      P("x870-tomahawk", "MSI MAG X870 Tomahawk WiFi", 2300, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · USB4 · Wi-Fi 7" }),
      P("x870e-strix", "ASUS ROG Strix X870E-E Gaming WiFi", 3300, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · topo" }),
      P("x870e-hero", "ASUS ROG Crosshair X870E Hero", 5000, { est: 1, sock: "AM5", ddr: "DDR5", ff: "ATX", c: "AMD Ryzen 7000–9000 · entusiasta" }),
    ],
    ram: [
      P("d4-8", "8 GB DDR4 3200 MHz", 390, { ddr: "DDR4", gb: 8, mods: 1, c: "1 × 8 GB · só para o básico" }),
      P("d4-16", "16 GB DDR4 3200 MHz (2×8)", 850, { ddr: "DDR4", gb: 16, mods: 2, c: "Dual channel · bom para jogos leves" }),
      P("d4-32", "32 GB DDR4 3200 MHz (2×16)", 1700, { est: 1, ddr: "DDR4", gb: 32, mods: 2, c: "Dual channel · folga para jogos e Discord" }),
      P("d5-16", "16 GB DDR5 5600 MHz (2×8)", 2600, { ddr: "DDR5", gb: 16, mods: 2, c: "Dual channel · DDR5" }),
      P("d5-32", "32 GB DDR5 6000 MHz (2×16) CL30", 5200, { ddr: "DDR5", gb: 32, mods: 2, c: "O ponto ideal para jogos hoje" }),
      P("d5-64", "64 GB DDR5 6000 MHz (2×32)", 11400, { ddr: "DDR5", gb: 64, mods: 2, c: "Edição de vídeo, render, muitas abas" }),
      P("d4-16-1", "Kingston Fury Beast 16 GB DDR4 3200 (1×16)", 800, { est: 1, ddr: "DDR4", gb: 16, mods: 1, c: "Um pente · dá para pôr outro depois" }),
      P("d4-16-rgb", "XPG Spectrix D35G 16 GB DDR4 3600 RGB (2×8)", 950, { est: 1, ddr: "DDR4", gb: 16, mods: 2, c: "Dual channel · RGB" }),
      P("d4-32-rgb", "Corsair Vengeance RGB 32 GB DDR4 3600 (2×16)", 1900, { est: 1, ddr: "DDR4", gb: 32, mods: 2, c: "Dual channel · RGB · 3600 MHz" }),
      P("d4-64", "Kingston Fury Beast 64 GB DDR4 3200 (2×32)", 3400, { est: 1, ddr: "DDR4", gb: 64, mods: 2, c: "Para edição em PC AM4/Intel DDR4" }),
      P("d5-8", "Kingston Fury Beast 8 GB DDR5 5600 (1×8)", 1350, { est: 1, ddr: "DDR5", gb: 8, mods: 1, c: "Um pente · só para começar" }),
      P("d5-16-1", "Kingston Fury Beast 16 GB DDR5 5600 (1×16)", 2500, { est: 1, ddr: "DDR5", gb: 16, mods: 1, c: "Um pente · single channel" }),
      P("d5-16-rgb", "XPG Lancer RGB 16 GB DDR5 6000 (2×8)", 2800, { est: 1, ddr: "DDR5", gb: 16, mods: 2, c: "Dual channel · RGB" }),
      P("d5-32-5600", "Crucial Pro 32 GB DDR5 5600 (2×16)", 4900, { est: 1, ddr: "DDR5", gb: 32, mods: 2, c: "Dual channel · sem RGB" }),
      P("d5-32-6400", "Corsair Vengeance RGB 32 GB DDR5 6400 CL32 (2×16)", 5600, { est: 1, ddr: "DDR5", gb: 32, mods: 2, c: "Rápida · RGB" }),
      P("d5-48", "G.Skill Trident Z5 48 GB DDR5 6000 (2×24)", 8000, { est: 1, ddr: "DDR5", gb: 48, mods: 2, c: "Folga para jogos + streaming" }),
      P("d5-96", "Kingston Fury Beast 96 GB DDR5 6000 (2×48)", 16500, { est: 1, ddr: "DDR5", gb: 96, mods: 2, c: "Trabalho pesado" }),
      P("d5-128", "Corsair Vengeance 128 GB DDR5 5600 (4×32)", 22000, { est: 1, ddr: "DDR5", gb: 128, mods: 4, c: "4 pentes · estação de trabalho" }),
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
      P("a400-240", "Kingston A400 240 GB SATA", 300, { est: 1, gb: 240, t: "sata", c: "~500 MB/s · só o Windows" }),
      P("a400-960", "Kingston A400 960 GB SATA", 900, { est: 1, gb: 960, t: "sata", c: "~500 MB/s" }),
      P("mx500-1t", "Crucial MX500 1 TB SATA", 1100, { est: 1, gb: 1000, t: "sata", c: "~560 MB/s · confiável" }),
      P("nv3-1t", "Kingston NV3 1 TB NVMe Gen4", 1050, { est: 1, gb: 1000, t: "nvme", c: "~6.000 MB/s · custo-benefício" }),
      P("sn5000-1t", "WD Blue SN5000 1 TB NVMe Gen4", 1200, { est: 1, gb: 1000, t: "nvme", c: "~5.150 MB/s" }),
      P("990evo-1t", "Samsung 990 EVO Plus 1 TB NVMe", 1400, { est: 1, gb: 1000, t: "nvme", c: "~7.150 MB/s" }),
      P("sn850x-1t", "WD Black SN850X 1 TB NVMe Gen4", 1500, { est: 1, gb: 1000, t: "nvme", c: "~7.300 MB/s · para jogos" }),
      P("t705-1t", "Crucial T705 1 TB NVMe Gen5", 2300, { est: 1, gb: 1000, t: "nvme", c: "~13.600 MB/s · precisa de M.2 Gen5" }),
      P("nv3-2t", "Kingston NV3 2 TB NVMe Gen4", 2100, { est: 1, gb: 2000, t: "nvme", c: "~6.000 MB/s" }),
      P("t500-2t", "Crucial T500 2 TB NVMe Gen4", 2700, { est: 1, gb: 2000, t: "nvme", c: "~7.400 MB/s" }),
      P("990pro-2t", "Samsung 990 Pro 2 TB NVMe Gen4", 3200, { est: 1, gb: 2000, t: "nvme", c: "~7.450 MB/s · topo Gen4" }),
      P("9100pro-2t", "Samsung 9100 Pro 2 TB NVMe Gen5", 4200, { est: 1, gb: 2000, t: "nvme", c: "~14.700 MB/s · precisa de M.2 Gen5" }),
      P("sn850x-4t", "WD Black SN850X 4 TB NVMe Gen4", 6000, { est: 1, gb: 4000, t: "nvme", c: "~7.300 MB/s · biblioteca enorme" }),
      P("hd4t", "HD Seagate BarraCuda 4 TB", 1600, { est: 1, gb: 4000, t: "hd", c: "5400 rpm · arquivos e backups" }),
      P("hd8t", "HD Seagate IronWolf 8 TB", 2800, { est: 1, gb: 8000, t: "hd", c: "7200 rpm · para guardar muita coisa" }),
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
      P("rx6500xt", "Radeon RX 6500 XT 4 GB", 1100, { est: 1, brand: "amd", vram: 4, w: 107, len: 190, g: 20 }),
      P("rtx3050-6", "GeForce RTX 3050 6 GB", 1400, { est: 1, brand: "nvidia", vram: 6, w: 70, len: 190, g: 24 }),
      P("rtx3050-8", "GeForce RTX 3050 8 GB", 1700, { est: 1, brand: "nvidia", vram: 8, w: 130, len: 220, g: 28 }),
      P("a750", "Intel Arc A750 8 GB", 1800, { est: 1, brand: "intel", vram: 8, w: 225, len: 270, g: 38 }),
      P("rx7600", "Radeon RX 7600 8 GB", 2000, { est: 1, brand: "amd", vram: 8, w: 165, len: 250, g: 42 }),
      P("rtx3060", "GeForce RTX 3060 12 GB", 2300, { est: 1, brand: "nvidia", vram: 12, w: 170, len: 240, g: 40 }),
      P("rtx5050", "GeForce RTX 5050 8 GB", 2400, { est: 1, brand: "nvidia", vram: 8, w: 130, len: 220, g: 42 }),
      P("b570", "Intel Arc B570 10 GB", 2500, { est: 1, brand: "intel", vram: 10, w: 150, len: 250, g: 42 }),
      P("rx7600xt", "Radeon RX 7600 XT 16 GB", 2700, { est: 1, brand: "amd", vram: 16, w: 190, len: 270, g: 46 }),
      P("rtx4060ti", "GeForce RTX 4060 Ti 8 GB", 3600, { est: 1, brand: "nvidia", vram: 8, w: 160, len: 245, g: 52 }),
      P("rx9060xt8", "Radeon RX 9060 XT 8 GB", 4300, { est: 1, brand: "amd", vram: 8, w: 150, len: 260, g: 57 }),
      P("rx7700xt", "Radeon RX 7700 XT 12 GB", 4300, { est: 1, brand: "amd", vram: 12, w: 245, len: 280, g: 60 }),
      P("rx7800xt", "Radeon RX 7800 XT 16 GB", 4800, { est: 1, brand: "amd", vram: 16, w: 263, len: 300, g: 68 }),
      P("rtx4070s", "GeForce RTX 4070 Super 12 GB", 5500, { est: 1, brand: "nvidia", vram: 12, w: 220, len: 300, g: 74 }),
      P("rx7900gre", "Radeon RX 7900 GRE 16 GB", 5600, { est: 1, brand: "amd", vram: 16, w: 260, len: 300, g: 72 }),
      P("rx7900xt", "Radeon RX 7900 XT 20 GB", 6800, { est: 1, brand: "amd", vram: 20, w: 315, len: 320, g: 82 }),
      P("rx7900xtx", "Radeon RX 7900 XTX 24 GB", 8500, { est: 1, brand: "amd", vram: 24, w: 355, len: 330, g: 90 }),
      P("rtx4080s", "GeForce RTX 4080 Super 16 GB", 9500, { est: 1, brand: "nvidia", vram: 16, w: 320, len: 330, g: 94 }),
      P("rtx4090", "GeForce RTX 4090 24 GB", 18000, { est: 1, brand: "nvidia", vram: 24, w: 450, len: 350, g: 112 }),
    ],
    psu: [
      P("500b", "Fonte 500 W 80 Plus Bronze", 280, { est: 1, w: 500, c: "Para PCs sem placa de vídeo ou bem simples" }),
      P("600b", "Fonte 600 W 80 Plus Bronze", 263, { w: 600, c: "Placas de entrada" }),
      P("650b", "Fonte 650 W 80 Plus Bronze", 289, { w: 650, c: "Até placas intermediárias" }),
      P("750g", "Fonte 750 W 80 Plus Gold", 431, { w: 750, c: "Modular · ótima margem" }),
      P("850g", "Fonte 850 W 80 Plus Gold", 718, { w: 850, c: "Modular · ATX 3.1 (12V-2x6)" }),
      P("1000g", "Fonte 1000 W 80 Plus Gold", 995, { w: 1000, c: "Placas topo de linha" }),
      P("1200p", "Fonte 1200 W 80 Plus Platinum", 1100, { w: 1200, c: "Para a RTX 5090 com folga" }),
      P("gp650", "Gamemax GP650 650 W Bronze", 300, { est: 1, w: 650, c: "Básica · placas de entrada" }),
      P("cv550", "Corsair CV550 550 W Bronze", 350, { est: 1, w: 550, c: "Marca confiável · PCs simples" }),
      P("a650bn", "MSI MAG A650BN 650 W Bronze", 380, { est: 1, w: 650, c: "Até placas intermediárias" }),
      P("rm650e", "Corsair RM650e 650 W Gold", 550, { est: 1, w: 650, c: "Modular · silenciosa · ATX 3.1" }),
      P("cr750", "XPG Core Reactor II 750 W Gold", 600, { est: 1, w: 750, c: "Modular · ótima para RTX 5070" }),
      P("rm750e", "Corsair RM750e 750 W Gold", 700, { est: 1, w: 750, c: "Modular · ATX 3.1 (12V-2x6)" }),
      P("a850gl", "MSI MAG A850GL 850 W Gold PCIe 5", 750, { est: 1, w: 850, c: "Semi-modular · cabo 12V-2x6" }),
      P("rm850x", "Corsair RM850x 850 W Gold", 950, { est: 1, w: 850, c: "Modular · 10 anos de garantia" }),
      P("gx1000", "Seasonic Focus GX-1000 1000 W Gold", 1300, { est: 1, w: 1000, c: "Modular · topo de qualidade" }),
      P("hx1500i", "Corsair HX1500i 1500 W Platinum", 2600, { est: 1, w: 1500, c: "Para montagens extremas" }),
    ],
    case: [
      P("basic", "Gabinete Micro-ATX básico", 180, { est: 1, ff: ["ITX", "mATX"], gpu: 280, fans: 1, rgb: 0, c: "1 ventoinha · placa de vídeo até 280 mm" }),
      P("glass", "Gabinete Gamer vidro ATX (3 fans RGB)", 350, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 330, fans: 3, rgb: 1, c: "Lateral de vidro · placa até 330 mm" }),
      P("aqua", "Gabinete Aquário panorâmico (6 fans ARGB)", 600, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 400, fans: 6, rgb: 1, c: "Vidro frente e lateral · placa até 400 mm" }),
      P("air", "Gabinete Premium Airflow ATX", 900, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 420, fans: 4, rgb: 1, c: "Frente em malha · ótima refrigeração" }),
      P("cylon-mini", "Aerocool Cylon Mini (mATX)", 230, { est: 1, ff: ["ITX", "mATX"], gpu: 300, fans: 1, rgb: 1, c: "Compacto · lateral de vidro · placa até 300 mm" }),
      P("goblin", "Mancer Goblin aquário (mATX, 3 fans)", 280, { est: 1, ff: ["ITX", "mATX"], gpu: 320, fans: 3, rgb: 1, c: "Visual aquário · barato" }),
      P("air903", "Montech AIR 903 Max", 600, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 400, fans: 4, rgb: 0, c: "4 fans de 140 mm · muito fresco" }),
      P("nr200p", "Cooler Master NR200P (Mini-ITX)", 700, { est: 1, ff: ["ITX"], gpu: 330, fans: 2, rgb: 0, c: "Pequenininho · só placa Mini-ITX" }),
      P("h5flow", "NZXT H5 Flow", 700, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 365, fans: 2, rgb: 0, c: "Minimalista · frente em malha" }),
      P("4000d", "Corsair 4000D Airflow", 750, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 360, fans: 2, rgb: 0, c: "Clássico · fácil de montar" }),
      P("216", "Lian Li Lancool 216 RGB", 800, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 392, fans: 3, rgb: 1, c: "Fans de 160 mm · ótimo airflow" }),
      P("north", "Fractal Design North", 1100, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 355, fans: 2, rgb: 0, c: "Frente de madeira · elegante" }),
      P("o11evo", "Lian Li O11 Dynamic EVO + 3 fans", 1300, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 422, fans: 3, rgb: 1, c: "Aquário premium · cabe water 360" }),
      P("6500x", "Corsair 6500X aquário", 1500, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 400, fans: 3, rgb: 1, c: "Dual chamber · vidro em 2 lados" }),
      P("y70", "Hyte Y70 Touch", 2800, { est: 1, ff: ["ITX", "mATX", "ATX"], gpu: 422, fans: 3, rgb: 1, c: "Com tela sensível ao toque na lateral" }),
    ],
    cooler: [
      P("box", "Cooler box (vem com o processador)", 0, { cap: 70, c: "Só para processadores que trazem cooler", incl: 1 }),
      P("air1", "Air Cooler 1 torre", 150, { est: 1, cap: 150, c: "Silencioso · até ~150 W" }),
      P("air2", "Air Cooler 2 torres", 280, { est: 1, cap: 230, c: "Muito eficiente · até ~230 W" }),
      P("wc240", "Water Cooler 240 mm ARGB", 300, { cap: 230, c: "Visual bonito · até ~230 W" }),
      P("wc360", "Water Cooler 360 mm ARGB", 400, { cap: 300, c: "Para os processadores mais quentes" }),
      P("g4", "Rise Mode Gamer G4", 110, { est: 1, cap: 130, kind: "tower", c: "1 torre · básico · até ~130 W" }),
      P("axp90", "Thermalright AXP90 (baixo perfil)", 180, { est: 1, cap: 110, kind: "tower", c: "Para gabinetes Mini-ITX" }),
      P("ag400", "DeepCool AG400 ARGB", 170, { est: 1, cap: 160, kind: "tower", c: "1 torre · ARGB · até ~160 W" }),
      P("pa120se", "Thermalright Peerless Assassin 120 SE", 260, { est: 1, cap: 245, kind: "dual", c: "2 torres · o rei do custo-benefício" }),
      P("ps120evo", "Thermalright Phantom Spirit 120 EVO", 330, { est: 1, cap: 265, kind: "dual", c: "2 torres · aguenta i7/Ryzen 9" }),
      P("ak620", "DeepCool AK620", 380, { est: 1, cap: 260, kind: "dual", c: "2 torres · silencioso" }),
      P("nhd15g2", "Noctua NH-D15 G2", 1300, { est: 1, cap: 280, kind: "dual", c: "O melhor air cooler · bem grande" }),
      P("le500", "DeepCool LE500 240 mm", 330, { est: 1, cap: 230, kind: "aio2", c: "Water 240 mm · ARGB" }),
      P("nautilus240", "Corsair Nautilus 240 RS ARGB", 550, { est: 1, cap: 240, kind: "aio2", c: "Water 240 mm · marca top" }),
      P("lf3-360", "Arctic Liquid Freezer III 360", 700, { est: 1, cap: 320, kind: "aio3", c: "Water 360 mm · um dos mais eficientes" }),
      P("galahad360", "Lian Li Galahad II Trinity 360", 1000, { est: 1, cap: 320, kind: "aio3", c: "Water 360 mm · ARGB bonito" }),
      P("kraken360", "NZXT Kraken Elite 360 (tela LCD)", 1900, { est: 1, cap: 330, kind: "aio3", c: "Water 360 mm · telinha no bloco" }),
    ],
  };
  for (const k in D) D[k].sort((a, b) => a.price - b.price);
  return D;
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
const pcB = { tab: "pecas", cat: "gpu", b: null, budget: "", q: "", game: "", add: false, anim: -1, sort: "rec", fil: "", only: true, passo: false, max: 8, comp: [] };
/* montagens salvas: no aparelho e na conta (game_saves, jogo "pc") */
const pcM = { L: null, uid: "" };
function pcMLoad() { const u = user ? user.id : "x"; if (pcM.L && pcM.uid === u) return; pcM.uid = u; pcM.L = lsGet("pc-monts:" + u) || []; if (user && sb) sb.from("game_saves").select("data").eq("user_id", u).eq("game", "pc").maybeSingle().then(({ data }) => { const N = data && data.data && data.data.L; if (!Array.isArray(N) || pcM.uid !== u) return; const m = new Map(N.map(x => [x.id, x])); pcM.L.forEach(x => { const y = m.get(x.id); if (!y || (x.at || 0) > (y.at || 0)) m.set(x.id, x) }); pcM.L = [...m.values()].sort((a, b) => b.at - a.at); lsSet("pc-monts:" + u, pcM.L); if ($("#pc") && pcB.tab === "monts") pcRender() }, () => { }) }
function pcMSave() { lsSet("pc-monts:" + pcM.uid, pcM.L); if (user && sb) sb.from("game_saves").upsert({ user_id: user.id, game: "pc", data: { L: pcM.L, ts: Date.now() }, updated_at: new Date().toISOString() }).then(() => { }, () => { }) }
const pcMVivas = () => (pcM.L || []).filter(x => !x.del);
/* link com as peças: quem recebe abre a mesma montagem */
const pcLink = b => `${location.origin}${location.pathname}#pacote/pc/m/${PC_SLOTS.map(([k]) => pcOf(k, b[k]) && !pcOf(k, b[k]).custom ? `${k}.${b[k]}` : "").filter(Boolean).join("~")}`;
function pcDoLink(t) { const b = {}; String(t || "").split("~").forEach(x => { const i = x.indexOf("."), k = x.slice(0, i), id = x.slice(i + 1); if (i > 0 && PC_SLOTS.some(q => q[0] === k) && pcOf(k, id)) b[k] = id }); return Object.keys(b).length ? b : null }
/* filtros, ordem e "só o que encaixa" na lista de peças */
const pcKind = p => p.kind || ({ box: "box", air1: "tower", air2: "dual", wc240: "aio2", wc360: "aio3" }[p.id] || (p.cap >= 250 ? "aio3" : p.cap >= 180 ? "dual" : "tower"));
const PC_FIL = {
  cpu: [["Intel", p => p.brand === "intel"], ["AMD", p => p.brand === "amd"], ["Com vídeo integrado", p => p.igpu], ["Vem com cooler", p => p.box], ["AM5", p => p.sock === "AM5"], ["AM4", p => p.sock === "AM4"], ["LGA1700", p => p.sock === "LGA1700"], ["LGA1851", p => p.sock === "LGA1851"]],
  mobo: [["AM5", p => p.sock === "AM5"], ["AM4", p => p.sock === "AM4"], ["LGA1700", p => p.sock === "LGA1700"], ["LGA1851", p => p.sock === "LGA1851"], ["DDR5", p => p.ddr === "DDR5"], ["DDR4", p => p.ddr === "DDR4"], ["ATX", p => p.ff === "ATX"], ["Micro-ATX", p => p.ff === "mATX"], ["Mini-ITX", p => p.ff === "ITX"], ["Wi-Fi", p => /wi-?fi|\bax\b/i.test(p.name + " " + (p.c || ""))]],
  ram: [["DDR5", p => p.ddr === "DDR5"], ["DDR4", p => p.ddr === "DDR4"], ["8–16 GB", p => p.gb <= 16], ["32 GB", p => p.gb === 32], ["48 GB ou mais", p => p.gb >= 48], ["RGB", p => /rgb|spectrix|lancer|trident/i.test(p.name)]],
  ssd: [["NVMe", p => p.t === "nvme"], ["SATA", p => p.t === "sata"], ["HD", p => p.t === "hd"], ["Gen5", p => /gen5/i.test(p.name)], ["Até 1 TB", p => p.gb <= 1000], ["2 TB ou mais", p => p.gb >= 2000]],
  gpu: [["NVIDIA", p => p.brand === "nvidia"], ["AMD", p => p.brand === "amd"], ["Intel", p => p.brand === "intel"], ["8 GB", p => p.vram === 8], ["12 GB ou mais", p => p.vram >= 12], ["16 GB ou mais", p => p.vram >= 16], ["Série RTX 50", p => /rtx 50/i.test(p.name)], ["Radeon 9000", p => /rx 90/i.test(p.name)]],
  psu: [["Até 650 W", p => p.w <= 650], ["750–850 W", p => p.w >= 750 && p.w <= 850], ["1000 W ou mais", p => p.w >= 1000], ["Gold ou melhor", p => /gold|platinum/i.test(p.name)], ["Modular", p => /modular/i.test(p.c || "")]],
  case: [["Aquário / RGB", p => p.rgb], ["Airflow", p => !p.rgb], ["Aceita ATX", p => p.ff.includes("ATX")], ["Compacto", p => !p.ff.includes("ATX")], ["Placa de vídeo grande (380 mm+)", p => p.gpu >= 380]],
  cooler: [["Air 1 torre", p => pcKind(p) === "tower"], ["Air 2 torres", p => pcKind(p) === "dual"], ["Water cooler", p => /aio/.test(pcKind(p))], ["Até R$ 300", p => p.price <= 300]],
};
const pcPow = (k, p) => k === "cpu" || k === "gpu" ? (p.g || 0) : k === "ram" ? p.gb : k === "ssd" ? p.gb * (p.t === "nvme" ? 2 : p.t === "sata" ? 1.2 : 1) : k === "psu" ? p.w : k === "cooler" ? p.cap : k === "case" ? p.gpu : p.price;
/* a peça encaixa no que já foi escolhido? */
function pcFits(k, p, b = pcB.b) {
  const cpu = pcOf("cpu", b.cpu), mb = pcOf("mobo", b.mobo), cs = pcOf("case", b.case), gpu = pcOf("gpu", b.gpu);
  if (k === "cpu") return !mb || (p.sock === mb.sock && p.ddr.includes(mb.ddr));
  if (k === "mobo") return (!cpu || (p.sock === cpu.sock && cpu.ddr.includes(p.ddr))) && (!cs || cs.ff.includes(p.ff));
  if (k === "ram") return mb ? p.ddr === mb.ddr : !cpu || cpu.ddr.includes(p.ddr);
  if (k === "gpu") return (!cs || !p.len || p.len <= cs.gpu) && !(p.id === "igpu" && cpu && !cpu.igpu);
  if (k === "case") return (!mb || p.ff.includes(mb.ff)) && (!gpu || !gpu.len || gpu.len <= p.gpu);
  if (k === "cooler") return !cpu || (p.id === "box" ? !!cpu.box : p.cap >= cpu.tdp * 1.15);
  if (k === "psu") return !(cpu || gpu) || p.w >= pcDraw(b) * 1.2;
  return true;
}
function pcView(k, list) {
  const kk = k === "ssd2" ? "ssd" : k, f = (PC_FIL[kk] || []).find(x => x[0] === pcB.fil);
  let out = f ? list.filter(f[1]) : list.slice(), hid = 0;
  if (pcB.only) { const ok = out.filter(p => pcFits(kk, p)); hid = out.length - ok.length; out = ok }
  if (pcB.sort === "low") out.sort((a, b) => a.price - b.price);
  else if (pcB.sort === "high") out.sort((a, b) => b.price - a.price);
  else if (pcB.sort === "pow") out.sort((a, b) => pcPow(kk, b) - pcPow(kk, a) || a.price - b.price);
  out.hid = hid; return out;
}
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
/* peças de notebook: só para o Gaming test (não entram no montador, que é de PC de mesa). Índices estimados a partir de testes publicados. */
const PC_NB = {
  cpu: [
    ["nb-r5-5500u", "Ryzen 5 5500U", "amd", 40, 10, "6 núcleos · Radeon Vega 7"], ["nb-r7-5825u", "Ryzen 7 5825U", "amd", 46, 10, "8 núcleos · Radeon Vega 8"],
    ["nb-r5-7535hs", "Ryzen 5 7535HS", "amd", 55, 18, "6 núcleos · Radeon 660M"], ["nb-r7-7735hs", "Ryzen 7 7735HS", "amd", 58, 24, "8 núcleos · Radeon 680M"],
    ["nb-r7-8845hs", "Ryzen 7 8845HS", "amd", 64, 30, "8 núcleos · Radeon 780M"], ["nb-i5-1235u", "Core i5-1235U", "intel", 44, 10, "10 núcleos · Iris Xe"],
    ["nb-i5-12450h", "Core i5-12450H", "intel", 54, 8, "8 núcleos · UHD"], ["nb-i5-13420h", "Core i5-13420H", "intel", 56, 8, "8 núcleos · UHD"],
    ["nb-i7-12650h", "Core i7-12650H", "intel", 60, 8, "10 núcleos · UHD"], ["nb-i7-13620h", "Core i7-13620H", "intel", 62, 8, "10 núcleos · UHD"],
  ].map(([id, name, brand, g, igpu, c]) => ({ id, name: name + " (notebook)", brand, g, w: g, igpu, nb: 1, c })),
  gpu: [
    ["nb-gtx1650", "GTX 1650 (notebook) 4 GB", 4, 33], ["nb-rtx2050", "RTX 2050 (notebook) 4 GB", 4, 38], ["nb-rtx3050", "RTX 3050 (notebook) 4 GB", 4, 50],
    ["nb-rtx3050-6", "RTX 3050 (notebook) 6 GB", 6, 55], ["nb-rtx3060", "RTX 3060 (notebook) 6 GB", 6, 82], ["nb-rtx4050", "RTX 4050 (notebook) 6 GB", 6, 85],
    ["nb-rtx4060", "RTX 4060 (notebook) 8 GB", 8, 95], ["nb-rtx5050", "RTX 5050 (notebook) 8 GB", 8, 98], ["nb-rtx4070", "RTX 4070 (notebook) 8 GB", 8, 110], ["nb-rtx5060", "RTX 5060 (notebook) 8 GB", 8, 112],
  ].map(([id, name, vram, gi]) => ({ id, name, brand: "nvidia", vram, gi, nb: 1 })),
};
const pcOf = (k, id) => (PC_DB[k === "ssd2" ? "ssd" : k] || []).find(p => p.id === id) || ((PC_NB[k] || []).find(p => p.id === id));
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
/* ---------- desempenho em jogos ----------
   Modelo baseado em testes publicados (médias de review): o FPS é o MENOR entre o que a placa de vídeo entrega e o que o
   processador consegue alimentar. Referências: RTX 4060 = 100 no índice de vídeo; Ryzen 7 9800X3D = 100 no índice de jogos do processador.
   Valores em qualidade ALTA, sem ray tracing e sem DLSS/FSR/frame generation. */
const PC_GI = { gtx1650: 38, rx6500xt: 40, "rtx3050-6": 45, "rtx3050-8": 58, a750: 82, rx6600: 82, rtx3060: 85, rx7600: 93, rtx5050: 95, b570: 98, rtx4060: 100, rx7600xt: 102, b580: 112, rtx5060: 122, rtx4060ti: 122, rx9060xt8: 135, rx9060xt: 140, rtx5060ti8: 142, rtx5060ti: 145, rx7700xt: 150, rx7800xt: 172, rx7900gre: 185, rtx4070s: 190, rtx5070: 200, rx9070: 212, rx7900xt: 225, rx9070xt: 238, rtx5070ti: 248, rx7900xtx: 262, rtx4080s: 272, rtx5080: 292, rtx4090: 348, rtx5090: 440 };
const PC_IGI = { 6: 6, 8: 5, 10: 12, 12: 9, 14: 10, 18: 22, 24: 30, 30: 36 };
/* nome → [FPS 1080p alto numa RTX 4060, teto do processador (FPS com 9800X3D), VRAM p/ 1080p alto (GB), limite do jogo (0 = sem), fator 1440p, fator 4K] */
const PC_PERF = {
  "Valorant": [420, 750, 2, 0, .85, .6], "League of Legends": [360, 520, 2, 0, .85, .6], "Counter-Strike 2": [240, 620, 3, 0, .72, .42], "Fortnite": [110, 320, 6, 0, .7, .4],
  "Minecraft": [280, 420, 2, 0, .8, .55], "Roblox": [240, 380, 2, 0, .82, .58], "GTA V": [150, 185, 4, 188, .72, .44], "EA Sports FC 26": [170, 270, 6, 0, .75, .45],
  "Call of Duty: Warzone": [105, 240, 7, 0, .72, .42], "Apex Legends": [160, 300, 6, 300, .72, .42], "Rocket League": [330, 520, 2, 0, .8, .55], "Free Fire (emulador)": [140, 120, 2, 120, .85, .7],
  "Red Dead Redemption 2": [72, 160, 6, 0, .72, .42], "Cyberpunk 2077": [66, 170, 7, 0, .66, .32], "Elden Ring": [88, 160, 6, 60, .72, .42], "Baldur's Gate 3": [95, 140, 6, 0, .7, .42],
  "Hogwarts Legacy": [62, 120, 8, 0, .7, .4], "Marvel Rivals": [82, 200, 6, 0, .7, .4], "Black Myth: Wukong": [52, 150, 7, 0, .68, .38], "Alan Wake 2": [44, 140, 8, 0, .66, .36],
  "Starfield": [50, 110, 7, 0, .7, .42], "The Witcher 3": [118, 200, 4, 0, .7, .42], "Forza Horizon 5": [108, 230, 6, 0, .75, .48], "Hollow Knight": [400, 600, 1, 0, .9, .75],
  "Celeste": [400, 600, 1, 0, .9, .75], "Stardew Valley": [380, 500, 1, 0, .9, .75], "Dota 2": [190, 300, 3, 0, .78, .5], "Rainbow Six Siege": [280, 520, 4, 0, .72, .45],
  "The Sims 4": [170, 210, 3, 0, .78, .5], "Monster Hunter Wilds": [46, 100, 8, 0, .68, .38], "Assassin's Creed Shadows": [50, 115, 8, 0, .68, .38], "Indiana Jones e o Grande Círculo": [70, 150, 10, 0, .68, .38],
  "Palworld": [76, 140, 6, 0, .7, .4], "Helldivers 2": [70, 125, 6, 0, .7, .42], "Ghost of Tsushima": [82, 165, 6, 0, .7, .42], "God of War Ragnarök": [80, 170, 7, 0, .7, .42],
};
const PC_AAA = ["Cyberpunk 2077", "Red Dead Redemption 2", "Hogwarts Legacy", "Black Myth: Wukong", "Alan Wake 2", "Call of Duty: Warzone", "Forza Horizon 5", "Assassin's Creed Shadows", "Fortnite", "Counter-Strike 2"];
function pcGi(b = pcB.b) {
  const cpu = pcOf("cpu", b.cpu), gpu = pcOf("gpu", b.gpu); if (!gpu) return 0;
  if (gpu.id === "igpu") return cpu && cpu.igpu ? (PC_IGI[cpu.igpu] || cpu.igpu * 1.2) : 0;
  return PC_GI[gpu.id] || gpu.gi || (gpu.g || 0) * 2.9;
}
/* FPS de um jogo: [[res, fps]...] + avisos */
function pcFpsRaw(name, b = pcB.b) {
  const d = PC_PERF[name]; if (!d) return null;
  const cpu = pcOf("cpu", b.cpu), gpu = pcOf("gpu", b.gpu), ram = pcOf("ram", b.ram), gi = pcGi(b);
  if (!cpu || !gpu || !gi) return { res: [["1080p", 0], ["1440p", 0], ["4K", 0]], cpuLim: 0, vram: 0 };
  const [base, cap, vram, lim, k2, k4] = d, vr = gpu.id === "igpu" ? 4 : gpu.vram || 8;
  let cpuF = cap * Math.pow((cpu.g || 50) / 100, 1.1);
  if (ram && ram.mods === 1) cpuF *= .87;                               // um pente só (single channel)
  const g = ram ? ram.gb : 0, gm = PC_GAMES.find(x => x[0] === name) || [], rrec = gm[4] || 16, rmin = rrec >= 16 ? 8 : 4;
  const ramF = g < rmin ? .55 : g < rrec ? .9 : 1;
  let cpuLim = 0, lowV = 0, capped = 0;
  const res = [["1080p", 1, 0], ["1440p", k2, 1], ["4K", k4, 2]].map(([r, k, add]) => {
    let gf = base * (gi / 100) * k; if (vr < vram + add) { gf *= vr < vram + add - 2 ? .5 : .72; if (!lowV) lowV = r }
    let f = Math.min(gf, cpuF) * ramF; if (cpuF < gf * .9 && r === "1080p") cpuLim = 1; if (lim && f >= lim) { f = lim; if (r === "1080p") { capped = 1; cpuLim = 0 } }
    return [r, Math.max(0, Math.round(f))];
  });
  return { res, cpuLim, vram: lowV, ramF, rmin, rrec, g, capped: capped ? lim : 0 };
}
function pcScores(b = pcB.b) {
  const cpu = pcOf("cpu", b.cpu) || { g: 0, w: 0, igpu: 0 }, ram = pcOf("ram", b.ram) || { gb: 0 }, ssd = pcOf("ssd", b.ssd) || { t: "" };
  const ramF = ram.gb >= 32 ? 1 : ram.gb >= 16 ? .94 : ram.gb >= 8 ? .75 : .4, ssdF = ssd.t === "nvme" ? 1 : ssd.t === "sata" ? .93 : ssd.t === "hd" ? .8 : .7;
  // nota de jogos: FPS médio em 1440p nos jogos pesados comparado ao PC mais forte possível (RTX 5090 + 9800X3D)
  const ref = { cpu: "r7-9800x3d", gpu: "rtx5090", ram: "d5-32" }, avg = bb => PC_AAA.reduce((s, n) => { const r = pcFpsRaw(n, bb); return s + (r ? r.res[1][1] : 0) }, 0);
  const top = pcScores.top || (pcScores.top = avg(ref)), mine = avg(b);
  const game = Math.round(Math.min(100, 100 * Math.pow(mine / top, .62)));
  const work = Math.round(Math.min(100, (cpu.w * .6 + Math.min(100, pcGi(b) / 3) * .2 + Math.min(1, ram.gb / 64) * 20) * ssdF));
  const daily = Math.round(Math.min(100, (Math.min(100, cpu.w * .5 + cpu.g * .3) + 20 * ramF) * ssdF));
  return { game, work, daily, gp: pcGi(b), cpu: cpu.g };
}
function pcFps(g, b = pcB.b) {
  const r = pcFpsRaw(g[0], b) || { res: [["1080p", 0], ["1440p", 0], ["4K", 0]] };
  const v = r.res[0][1], v2 = r.res[1][1], light = (PC_PERF[g[0]] || [0])[0] >= 300;
  const verdict = !v ? ["no", "Não roda"] : v >= 144 && v2 >= 100 ? ["ok", light ? "Roda liso (alto FPS)" : "Roda liso no ultra"] : v >= 90 ? ["ok", "Roda muito bem"] : v >= 60 ? ["ok", "Roda bem (60 FPS+)"] : v >= 40 ? ["mid", "Roda, mas no médio"] : v >= 28 ? ["low", "Roda no mínimo, com quedas"] : ["no", "Não roda bem"];
  const w = [];
  if (r.g != null && r.g < r.rmin) w.push(`Precisa de pelo menos ${r.rmin} GB de RAM`); else if (r.g != null && r.g < r.rrec) w.push(`Recomendado ${r.rrec} GB de RAM`);
  if (r.vram) w.push(`Memória de vídeo curta${r.vram === "1080p" ? "" : " em " + r.vram}: abaixe as texturas`);
  if (r.capped) w.push(`O jogo trava em ${r.capped} FPS`); else if (r.cpuLim && v < 240) w.push("O processador segura o FPS aqui");
  return { res: r.res, verdict, ramWarn: w.join(" · ") };
}

/* ---------- Gaming test: escolhe processador, placa de vídeo, memória e jogo e vê o FPS (sem precisar montar o PC inteiro) ---------- */
const pcGT = (() => { try { return JSON.parse(localStorage.getItem("pc-gt") || "null") || {} } catch (e) { return {} } })();
pcGT.res = pcGT.res || "1080p";
function pcGtSave() { try { localStorage.setItem("pc-gt", JSON.stringify({ cpu: pcGT.cpu, gpu: pcGT.gpu, ram: pcGT.ram, game: pcGT.game, res: pcGT.res })) } catch (e) { } }
function pcGtDefaults() {
  const b = pcB.b || {};
  if (!pcGT.cpu || !pcOf("cpu", pcGT.cpu)) pcGT.cpu = b.cpu || "r5-7600";
  if (!pcGT.gpu || !pcOf("gpu", pcGT.gpu)) pcGT.gpu = b.gpu || "rtx4060";
  if (!pcGT.ram || !pcOf("ram", pcGT.ram)) pcGT.ram = b.ram || "d5-32";
  if (!pcGT.game || !PC_PERF[pcGT.game]) pcGT.game = "Cyberpunk 2077";
}
function pcGtCalc() {
  const b = { cpu: pcGT.cpu, gpu: pcGT.gpu, ram: pcGT.ram }, cpu = pcOf("cpu", b.cpu), gpu = pcOf("gpu", b.gpu), ram = pcOf("ram", b.ram);
  if (gpu && gpu.id === "igpu" && !(cpu && cpu.igpu)) return { err: "Esse processador não tem vídeo integrado. Escolha uma placa de vídeo ou um processador com vídeo." };
  const r = pcFpsRaw(pcGT.game, b), f = pcFps([pcGT.game], b); if (!r) return { err: "Não tenho dados desse jogo ainda." };
  const d = PC_PERF[pcGT.game], gi = pcGi(b), ri = { "1080p": 0, "1440p": 1, "4K": 2 }[pcGT.res], k = [1, d[4], d[5]][ri];
  let cpuF = d[1] * Math.pow((cpu.g || 50) / 100, 1.1); if (ram && ram.mods === 1) cpuF *= .87;
  const gpuF = d[0] * (gi / 100) * k, fps = r.res[ri][1];
  const lim = d[3] && fps >= d[3] ? "jogo" : cpuF < gpuF * .92 ? "cpu" : "gpu";
  return { fps, low: Math.round(fps * (lim === "cpu" ? .68 : .76)), all: r.res, verdict: f.verdict, warn: f.ramWarn, lim, cpuF, gpuF, cpu, gpu, ram };
}
function pcGtHTML() {
  pcGtDefaults();
  const opt = (k, sel, fmt) => PC_DB[k].filter(p => !p.custom || true).map(p => `<option value="${p.id}"${p.id === sel ? " selected" : ""}>${esc(fmt ? fmt(p) : p.name)}</option>`).join("");
  const o = p => `<option value="${p.id}"${p.id === pcGT.cpu || p.id === pcGT.gpu ? " selected" : ""}>${esc(p.name)}</option>`;
  const cpuOpts = ["amd", "intel"].map(br => `<optgroup label="${br === "amd" ? "AMD Ryzen" : "Intel"} · PC de mesa">${PC_DB.cpu.filter(p => p.brand === br).sort((a, b) => a.g - b.g).map(o).join("")}</optgroup>`).join("")
    + `<optgroup label="Notebook">${PC_NB.cpu.slice().sort((a, b) => a.g - b.g).map(o).join("")}</optgroup>`;
  const gpuOpts = `<optgroup label="PC de mesa">${PC_DB.gpu.slice().sort((a, b) => (PC_GI[a.id] || 0) - (PC_GI[b.id] || 0)).map(o).join("")}</optgroup><optgroup label="Notebook">${PC_NB.gpu.map(o).join("")}</optgroup>`;
  const games = Object.keys(PC_PERF).sort((a, b) => a.localeCompare(b, "pt-BR"));
  const r = pcGT.ran ? pcGtCalc() : null;
  const out = !r ? `<div class="gt-idle">🎮 Escolha as peças e o jogo e aperte <b>Rodar teste</b>.</div>`
    : r.err ? `<div class="gt-idle">⚠️ ${esc(r.err)}</div>`
    : `<div class="gt-res ${r.verdict[0]}"><div class="gt-big"><small>${esc(pcGT.game)} · ${pcGT.res} · qualidade alta</small><strong data-gt-count="${r.fps}">${r.fps}</strong><span>FPS médio</span><em>1% low ≈ ${r.low} FPS</em></div>
        <div class="gt-verd">${r.verdict[0] === "no" ? "❌" : r.verdict[0] === "ok" ? "✅" : "⚠️"} ${esc(r.verdict[1])}</div>
        <div class="gt-all">${r.all.map(([res, v]) => `<button class="${res === pcGT.res ? "on" : ""}" data-gt-res="${res}"><small>${res}</small><b>${v}</b></button>`).join("")}</div>
        <div class="gt-bot"><span>Quem segura o FPS:</span><b>${r.lim === "jogo" ? `🔒 o próprio jogo (limite de ${PC_PERF[pcGT.game][3]} FPS)` : r.lim === "cpu" ? "🧠 o processador" : "🖥️ a placa de vídeo"}</b>
          <div class="gt-bars"><div><small>Processador aguenta</small><i style="--w:${Math.min(100, r.cpuF / Math.max(r.cpuF, r.gpuF) * 100)}%"></i><b>${Math.round(r.cpuF)}</b></div><div><small>Placa de vídeo entrega</small><i style="--w:${Math.min(100, r.gpuF / Math.max(r.cpuF, r.gpuF) * 100)}%"></i><b>${Math.round(r.gpuF)}</b></div></div>
          <p class="muted">${r.lim === "cpu" ? "Uma placa de vídeo mais forte quase não aumentaria o FPS aqui; um processador melhor, sim." : r.lim === "gpu" ? "Isso é o normal em jogos pesados: uma placa de vídeo melhor (ou abaixar a resolução) aumenta o FPS." : "Nem um PC mais forte passa disso."}</p></div>
        ${r.warn ? `<p class="gt-warn">⚠️ ${esc(r.warn)}</p>` : ""}</div>`;
  return `<div class="gt">
    <div class="gt-form">
      <label><span>🧠 Processador</span><select data-gt="cpu">${cpuOpts}</select></label>
      <label><span>🖥️ Placa de vídeo</span><select data-gt="gpu">${gpuOpts}</select></label>
      <label><span>🧵 Memória RAM</span><select data-gt="ram">${opt("ram", pcGT.ram)}</select></label>
      <label><span>🎮 Jogo</span><select data-gt="game">${games.map(g => `<option${g === pcGT.game ? " selected" : ""}>${esc(g)}</option>`).join("")}</select></label>
      <div class="gt-resb"><span>Resolução</span>${["1080p", "1440p", "4K"].map(x => `<button class="${x === pcGT.res ? "on" : ""}" data-gt-res="${x}">${x}</button>`).join("")}</div>
      <div class="gt-acts"><button class="btn" data-gt-run>▶ Rodar teste</button>${pcB.b && pcB.b.cpu ? `<button class="btn ghost sm" data-gt-mine>Usar as peças da minha montagem</button>` : ""}</div>
    </div>
    <div class="gt-out" id="gt-out">${out}</div>
    <p class="muted pc-note">Estimativa em qualidade ALTA, sem ray tracing e sem DLSS/FSR (com eles o FPS sobe bastante), baseada em médias de testes publicados. Não confere se as peças encaixam entre si: para isso, use a aba Peças. Peças de notebook: o resultado varia bastante com o modelo do notebook (refrigeração e consumo de energia).</p></div>`;
}
function pcGtRun() {
  pcGtSave(); const out = $("#gt-out"); if (!out) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { pcGT.ran = true; pcRender(); return }
  out.innerHTML = `<div class="gt-load"><div class="gt-spin">🎮</div><b id="gt-st">Abrindo ${esc(pcGT.game)}…</b><div class="gt-prog"><i></i></div></div>`;
  const st = ["Carregando o mapa…", "Medindo os quadros por segundo…", "Calculando o resultado…"];
  st.forEach((t, i) => setTimeout(() => { const e = $("#gt-st"); if (e) e.textContent = t }, 420 * (i + 1)));
  setTimeout(() => {
    pcGT.ran = true; pcRender();
    const c = document.querySelector("[data-gt-count]"); if (!c) return;
    const to = +c.dataset.gtCount, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 700); c.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step) };
    requestAnimationFrame(step);
  }, 1700);
}
document.addEventListener("change", e => {
  const s = e.target.closest && e.target.closest("[data-gt]"); if (!s) return;
  pcGT[s.dataset.gt] = s.value; pcGT.ran = false; pcGtSave(); pcRender();
});
document.addEventListener("click", e => {
  let b;
  if ((b = e.target.closest("[data-gt-run]"))) return pcGtRun();
  if ((b = e.target.closest("[data-gt-res]"))) { pcGT.res = b.dataset.gtRes; pcGtSave(); pcRender(); return }
  if ((b = e.target.closest("[data-gt-mine]"))) { const m = pcB.b || {}; if (m.cpu) pcGT.cpu = m.cpu; if (m.gpu) pcGT.gpu = m.gpu; if (m.ram) pcGT.ram = m.ram; pcGT.ran = false; pcGtSave(); pcRender(); return }
});

/* ---------- montar para um valor ---------- */
function pcAuto(budget) {
  let best = null;
  const L = k => PC_DB[k].filter(p => !p.custom), cheapest = (k, ok) => L(k).filter(ok).sort((a, b) => a.price - b.price)[0];
  for (const cpu of L("cpu")) for (const gpu of L("gpu")) {
    if (gpu.id === "igpu" && !cpu.igpu) continue;
    const mobo = cheapest("mobo", m => m.sock === cpu.sock && cpu.ddr.includes(m.ddr)); if (!mobo) continue;
    for (const gb of budget < 6000 ? [16, 8] : [16]) {
      const ram = cheapest("ram", r => r.ddr === mobo.ddr && r.gb === gb && (r.mods >= 2 || gb === 8)); if (!ram) continue;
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
  const tabs = [["pecas", "Peças"], ["desempenho", "Desempenho"], ["gt", "Gaming test"], ["orcamento", "Orçamento"], ["montagem", "Como montar"], ["monts", "Minhas montagens"]]; pcMLoad();
  let body = "";
  const ix = PC_SLOTS.findIndex(q => q[0] === pcB.cat);
  if (pcB.tab === "pecas" && !pcB.passo) {   // resumo: as 9 peças de uma vez; tocar numa abre a escolha
    body = `<div class="pc-ini"><label class="fld"><span>Começar de um modelo</span><select id="pc-mod"><option value="">Escolher…</option>${PC_PRESETS.map(([n, b], i) => `<option value="${i}">${esc(n)} · ${pcBRL(pcTotal(b))}</option>`).join("")}</select></label>
      <form class="pc-budget" id="pc-budget"><label class="fld"><span>Ou diga quanto você tem</span><input id="pc-bv" inputmode="numeric" placeholder="R$ 8000" value="${esc(pcB.budget)}"></label><button class="btn pc-go">Montar</button></form></div>
      <div class="pc-res">${PC_SLOTS.map(([kk, l, i]) => { const p = pcSel(kk); return `<button data-pc-cat="${kk}" class="${p ? "" : "vz"}"><span class="pc-ci">${i}</span><span><small>${l}</small><b>${p ? esc(p.name) : kk === "ssd2" ? "Opcional" : "Escolher"}</b></span><em>${p ? p.incl ? "Incluso" : pcBRL(p.price) : "+"}</em></button>` }).join("")}</div>
      <div class="acts"><button class="btn" data-pc="salva">Salvar montagem</button><button class="btn ghost" data-pc="link">Compartilhar</button><button class="btn ghost" data-pc="clear">Limpar tudo</button></div>`;
  } else if (pcB.tab === "monts") {
    const L = pcMVivas(), C = pcB.comp.map(id => L.find(x => x.id === id)).filter(Boolean), lin = (t, f, best) => { const V = C.map(f), n = V.map(v => v[1]); return `<tr><th>${t}</th>${V.map((v, i) => `<td class="${best && n[i] === (best > 0 ? Math.max(...n) : Math.min(...n)) && new Set(n).size > 1 ? "bom" : ""}">${v[0]}</td>`).join("")}</tr>` };
    body = `${L.length ? `<p class="muted">${L.length > 1 ? "Marque duas ou três para comparar." : "Salve outra montagem para comparar."}</p><div class="pc-mts">${L.map(x => { const q = pcCheck(x.b).filter(c => c[0] === "bad").length; return `<div class="pc-mt"><label class="ck"><input type="checkbox" data-pc-cmp="${x.id}"${pcB.comp.includes(x.id) ? " checked" : ""} aria-label="Comparar ${esc(x.n)}"></label><div><b>${esc(x.n)}</b><small>${pcBRL(pcTotal(x.b))} · nota ${pcScores(x.b).game} em jogos${q ? " · tem peça incompatível" : ""}</small></div><button class="btn ghost sm" data-pc-abre="${x.id}">Abrir</button><button class="iconbtn" data-pc-apaga="${x.id}" aria-label="Apagar ${esc(x.n)}">🗑️</button></div>` }).join("")}</div>` : `<div class="dv-empty"><b>Nenhuma montagem salva</b><small>Em Peças, toque em Salvar montagem.</small></div>`}
      ${C.length > 1 ? `<div class="pc-cmp"><table><thead><tr><th></th>${C.map(x => `<th>${esc(x.n)}</th>`).join("")}</tr></thead><tbody>${lin("Preço", x => [pcBRL(pcTotal(x.b)), pcTotal(x.b)], -1)}${lin("Jogos", x => [pcScores(x.b).game, pcScores(x.b).game], 1)}${lin("Edição", x => [pcScores(x.b).work, pcScores(x.b).work], 1)}${lin("Dia a dia", x => [pcScores(x.b).daily, pcScores(x.b).daily], 1)}${PC_SLOTS.map(([k, l]) => `<tr><th>${l}</th>${C.map(x => `<td>${pcOf(k, x.b[k]) ? esc(pcOf(k, x.b[k]).name) : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}`;
  } else if (pcB.tab === "pecas") {
    const [k, lbl, ico] = PC_SLOTS.find(s => s[0] === pcB.cat), list = PC_DB[k === "ssd2" ? "ssd" : k], qn = pcNorm(pcB.q), hit = (p, q) => q.split(" ").every(w => pcNorm(p.name + " " + (p.c || "") + " " + (p.sock || "") + " " + (p.ddr || "") + " " + (p.gb ? p.gb + "gb" : "") + " " + (p.vram ? p.vram + "gb" : "")).includes(w)), shown = pcView(k, qn ? list.filter(p => hit(p, qn)) : list),
      others = qn ? PC_SLOTS.filter(([kk]) => kk !== "ssd2" && kk !== k).map(([kk, l2]) => [kk, l2, PC_DB[kk].filter(p => hit(p, qn)).length]).filter(x => x[2]) : [];
    body = `<div class="pc-pst"><button class="btn ghost sm" data-pc="resumo">Todas as peças</button><span>Peça ${ix + 1} de ${PC_SLOTS.length}</span></div>
      <h3 class="pc-h">${ico} ${lbl}${k === "ssd2" ? " <small>(opcional)</small>" : ""}</h3>
      <div class="pc-sr"><label class="inp pc-q"><svg class="ic"><use href="#i-search"/></svg><input id="pc-q" placeholder="Pesquisar" value="${esc(pcB.q)}" autocomplete="off" aria-label="Pesquisar peça"></label><button class="btn ghost sm" data-pc="add">${pcB.add ? "Fechar" : "Peça fora da lista"}</button></div>
      <div class="pc-fl"><div class="pc-fil" role="group" aria-label="Filtros"><button class="pc-f${!pcB.fil ? " on" : ""}" data-pc-fil="">Todos <small>${list.length}</small></button>${(PC_FIL[k === "ssd2" ? "ssd" : k] || []).map(([n, fn]) => { const c = list.filter(fn).length; return c ? `<button class="pc-f${pcB.fil === n ? " on" : ""}" data-pc-fil="${esc(n)}">${esc(n)} <small>${c}</small></button>` : "" }).join("")}</div>
        <div class="pc-ord"><label class="pc-only"><input type="checkbox" id="pc-only"${pcB.only ? " checked" : ""}> Só o que encaixa no meu PC${pcB.only && shown.hid ? ` <small>(${shown.hid} ocultas)</small>` : ""}</label><select id="pc-sort" aria-label="Ordenar"><option value="rec"${pcB.sort === "rec" ? " selected" : ""}>Ordem: preço ↑</option><option value="high"${pcB.sort === "high" ? " selected" : ""}>Mais caras primeiro</option><option value="pow"${pcB.sort === "pow" ? " selected" : ""}>Mais fortes primeiro</option></select></div></div>
      ${!shown.length && !pcB.q.trim() ? `<p class="muted pc-note">Nenhuma peça com esse filtro${pcB.only ? " que encaixe no que você já escolheu" : ""}. Toque em “Todos” ou desmarque “Só o que encaixa”.</p>` : ""}
      ${pcB.add ? pcAddForm(k === "ssd2" ? "ssd" : k) : ""}${pcB.q.trim() ? `<p class="muted pc-note">${shown.length ? shown.length + " resultado(s) para “" + esc(pcB.q.trim()) + "”." : "Nada encontrado para “" + esc(pcB.q.trim()) + "” aqui."}${others.length ? " Também achei em: " + others.map(([kk, l2, n2]) => `<a href="#" data-pc-cat="${kk}">${l2} (${n2})</a>`).join(", ") + "." : ""}${shown.length ? "" : " Não achou? Use “Peça fora da lista” para cadastrar com o seu preço."}</p>` : ""}
      <div class="pc-grid">${k === "ssd2" ? `<article class="pc-item${!pcB.b.ssd2 ? " on" : ""}" data-pc-pick="ssd2:"><div class="pc-th">${`<svg viewBox="0 0 120 70"><rect x="20" y="12" width="80" height="46" rx="6" fill="#0f172a" stroke="#475569" stroke-dasharray="4 3"/></svg>`}</div><div><b>Sem segundo armazenamento</b><small>Só o principal</small><em class="pc-pr incl">—</em></div></article>` : ""}${shown.slice(0, pcB.max).map(p => { const on = pcB.b[k] === p.id, [a, z] = pcRange(p), sub = k === "gpu" && p.id !== "igpu" ? `${p.vram} GB de vídeo · ${p.w} W · ${p.len} mm` : p.c || ""; return `<article class="pc-item${on ? " on" : ""}" data-pc-pick="${k}:${p.id}"><button type="button" class="pc-open" aria-pressed="${on}" aria-label="Escolher ${esc(p.name)}"></button><div class="pc-th">${pcThumb(k, p)}</div><div><b>${esc(p.name)}${on ? ` <span class="pc-ok">✔</span>` : ""}</b><small>${esc(sub)}</small><em class="pc-pr${p.incl ? " incl" : ""}">${p.incl ? "Incluso" : pcBRL(p.price)}</em>${p.est ? `<small class="pc-est" title="A loja não listava este modelo na hora da pesquisa">preço estimado</small>` : ""}${p.custom ? `<small class="pc-est mine">sua peça · <a href="#" data-pc-del="${p.id}">remover</a></small>` : ""}${p.incl ? "" : `<small class="pc-rg">${pcBRL(a)} a ${pcBRL(z)}</small><a class="pc-shop" href="${pcShop(p)}" target="_blank" rel="noopener" data-pc-shop>Ver na loja ↗</a>`}</div></article>` }).join("")}</div>${shown.length > pcB.max ? `<button class="btn ghost" data-pc="mais">Mostrar mais ${Math.min(12, shown.length - pcB.max)} de ${shown.length - pcB.max}</button>` : ""}`;
  } else if (pcB.tab === "gt") {
    body = pcGtHTML();
  } else if (pcB.tab === "desempenho") {
    const gauge = (v, l, d) => `<div class="pc-gauge" style="--v:${v}"><svg viewBox="0 0 120 70"><path d="M10 64 A50 50 0 0 1 110 64" class="bg"/><path d="M10 64 A50 50 0 0 1 110 64" class="fg" pathLength="100" style="stroke-dasharray:${v} 100"/></svg><b>${v}</b><span>${l}</span><small>${d}</small></div>`;
    const lvl = v => v >= 90 ? "Topo de linha" : v >= 75 ? "Muito forte" : v >= 60 ? "Forte" : v >= 45 ? "Intermediário" : v >= 25 ? "Entrada" : "Básico";
    const mine = (typeof games !== "undefined" ? games : []).map(g => PC_GAMES.find(x => x[0].toLowerCase().replace(/[^a-z0-9]/g, "") === String(g.name || "").toLowerCase().replace(/[^a-z0-9]/g, ""))).filter(Boolean);
    const q = pcB.game.trim().toLowerCase(), list = q ? PC_GAMES.filter(g => g[0].toLowerCase().includes(q)) : PC_GAMES;
    const row = g => { const f = pcFps(g); return `<div class="pc-gr ${f.verdict[0]}"><b>${esc(g[0])}</b><span class="pc-v">${f.verdict[1]}</span><span class="pc-fps">${f.res.map(([r, v]) => `<i><small>${r}</small>${v >= 500 ? "500+" : v}</i>`).join("")}</span>${f.ramWarn ? `<small class="pc-rw">⚠ ${esc(f.ramWarn)}</small>` : ""}</div>` };
    body = `<div class="pc-gauges">${gauge(sc.game, "Jogos", lvl(sc.game))}${gauge(sc.work, "Edição e render", lvl(sc.work))}${gauge(sc.daily, "Uso do dia a dia", lvl(sc.daily))}</div>
      <p class="muted pc-note">Nota de 0 a 100: 100 = RTX 5090 + Ryzen 7 9800X3D. FPS estimado em qualidade ALTA, sem ray tracing e sem DLSS/FSR (com eles sobe bastante). É uma média de testes publicados: varia com driver, mapa e versão do jogo.</p>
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
    <div class="pc-tabs pk-seg big pk-rol" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${pcB.tab === k}" class="${pcB.tab === k ? "on" : ""}" data-pc-tab="${k}">${l}</button>`).join("")}</div>
    <div class="pc-main"><div class="pc-left">${body}</div>
      <aside class="pc-side"><div class="pc-box">${pcRig()}<p class="muted">As peças aparecem aqui conforme você escolhe.</p></div>
        <div class="pc-sum"><small>Total estimado</small><div class="pc-sumr"><b>${pcBRL(total)}</b><span><b>${chosen}</b>/9</span></div><small>Faixa provável: ${pcBRL(lo)} a ${pcBRL(hi)}</small>
          <div class="pc-score"><span>Nota em jogos</span><b>${sc.game}</b><i style="--p:${sc.game}%"><span></span></i></div>
          ${bad.length ? bad.map(c => `<div class="pc-chk bad">⛔ ${esc(c[1])}</div>`).join("") : chk.length ? "" : `<div class="pc-chk ok">✅ Tudo compatível!</div>`}${chk.filter(c => c[0] === "warn").map(c => `<div class="pc-chk warn">⚠️ ${esc(c[1])}</div>`).join("")}${!bad.length && chk.length ? `<div class="pc-chk ok">✅ Peças compatíveis</div>` : ""}</div></aside></div>
    ${pcB.tab === "pecas" ? `<div class="pc-fixo"><div><b>${pcBRL(total)}</b><small class="${bad.length ? "ruim" : ""}">${bad.length ? esc(bad[0][1]).slice(0, 70) : `${chosen} de 9 peças · nota ${sc.game}`}</small></div>${pcB.passo ? `<button class="btn ghost sm" data-pc="ant" ${ix ? "" : "disabled"}>Anterior</button><button class="btn sm" data-pc="prox">${ix < PC_SLOTS.length - 1 ? "Próxima" : "Concluir"}</button>` : `<button class="btn sm" data-pc="link">Compartilhar</button>`}</div>` : ""}</div>`;
}
document.addEventListener("click", e => {
  if (!$("#pc") || $("#pc").hidden) return; let b;
  if (e.target.closest("[data-pc-shop]")) return;
  if ((b = e.target.closest("[data-pc-del]"))) { e.preventDefault(); const id = b.dataset.pcDel, p = PC_CUSTOM.find(x => x.id === id); if (p) { PC_CUSTOM = PC_CUSTOM.filter(x => x.id !== id); PC_DB[p.k] = PC_DB[p.k].filter(x => x.id !== id); for (const kk of Object.keys(pcB.b)) if (pcB.b[kk] === id) delete pcB.b[kk]; pcCustomSave(); pcSave(); pcRender(); toast("Peça removida.") } return }
  if ((b = e.target.closest("[data-pc-tab]"))) { pcB.tab = b.dataset.pcTab; pcRender(); window.scrollTo({ top: 0, behavior: "smooth" }); return }
  if ((b = e.target.closest("[data-pc-cat]"))) { e.preventDefault(); pcVai(b.dataset.pcCat); return }
  if ((b = e.target.closest("[data-pc-abre]"))) { const x = pcMVivas().find(q => q.id === b.dataset.pcAbre); if (x) { const a = pcB.b; pcB.b = { ...x.b }; pcB.tab = "pecas"; pcB.passo = false; pcSave(); pcRender(); PKU.undo(`“${x.n}” aberta.`, () => { pcB.b = a; pcSave(); pcRender() }) } return }
  if ((b = e.target.closest("[data-pc-apaga]"))) { const x = pcMVivas().find(q => q.id === b.dataset.pcApaga); if (x) { x.del = 1; x.at = Date.now(); pcB.comp = pcB.comp.filter(i => i !== x.id); pcMSave(); pcRender(); PKU.undo("Montagem apagada.", () => { delete x.del; x.at = Date.now(); pcMSave(); pcRender() }) } return }
  if ((b = e.target.closest("[data-pc-fil]"))) { pcB.max = 8; pcB.fil = b.dataset.pcFil; pcRender(); return }
  if ((b = e.target.closest("[data-pc-pick]"))) { const [k, id] = b.dataset.pcPick.split(":"); if (id) pcB.b[k] = id; else delete pcB.b[k]; pcSave(); pcRender(); return }
  if ((b = e.target.closest("[data-pc]"))) {
    const a = b.dataset.pc;
    if (a === "add") { pcB.add = !pcB.add; pcRender() }
    else if (a === "clear") { const v = pcB.b; pcB.b = {}; pcSave(); pcRender(); PKU.undo("Peças limpas.", () => { pcB.b = v; pcSave(); pcRender() }) }
    else if (a === "resumo") { pcB.passo = false; pcRender(); scrollTo(0, 0) } else if (a === "mais") { pcB.max += 12; pcRender() }
    else if (a === "ant" || a === "prox") { const i = PC_SLOTS.findIndex(q => q[0] === pcB.cat) + (a === "prox" ? 1 : -1); if (i >= PC_SLOTS.length) { pcB.passo = false; pcRender(); scrollTo(0, 0) } else if (i >= 0) pcVai(PC_SLOTS[i][0]) }
    else if (a === "salva") { pcMLoad(); if (pcMVivas().length >= 20) return toast("Você já tem 20 montagens. Apague uma antiga."); pkAsk("Nome da montagem", `PC de ${pcBRL(pcTotal())}`, "Salvar").then(n => { if (!n) return; pcM.L.unshift({ id: Math.random().toString(36).slice(2, 10), n: n.slice(0, 40), b: { ...pcB.b }, at: Date.now() }); pcMSave(); toast("Montagem salva em Minhas montagens.") }) }
    else if (a === "link") { const l = pcLink(pcB.b); if (!pcDoLink(l.split("/m/")[1])) return toast("Escolha as peças primeiro."); PKU.enviar("a montagem", async () => l, `Olha o PC que eu montei: ${pcBRL(pcTotal())}, nota ${pcScores().game} em jogos.`); const m = document.querySelector("#modal .modal"); if (m) { const c = document.createElement("button"); c.className = "btn ghost"; c.textContent = "Copiar link"; c.onclick = () => navigator.clipboard.writeText(l).then(() => toast("Link copiado."), () => toast("Não deu para copiar.")); m.append(c) } }
    else if (a === "copy" || a === "share") {
      const txt = `🖥️ Meu PC no Montador do Jogos Enzola\n${PC_SLOTS.map(([k, l]) => { const p = pcSel(k); return p ? `• ${l}: ${p.name}${p.incl ? "" : " — " + pcBRL(p.price)}` : "" }).filter(Boolean).join("\n")}\nTotal: ${pcBRL(pcTotal())} · Nota em jogos: ${pcScores().game}/100`;
      if (a === "copy") (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Lista copiada!"), () => toast("Não deu para copiar."));
      else if (sb && user) sb.from("posts").insert({ body: txt.slice(0, 1000) }).then(r => toast(r.error ? "Não consegui publicar agora." : "Publicado no feed!"));
    }
  }
});
function pcVai(k) { if (pcB.cat !== k) { pcB.fil = ""; pcB.q = ""; pcB.add = false } pcB.max = 8; pcB.cat = k; pcB.tab = "pecas"; pcB.passo = true; pcRender(); scrollTo(0, 0) }
document.addEventListener("change", e => { if (e.target.id === "pc-mod" && e.target.value) { const x = PC_PRESETS[+e.target.value], v = pcB.b; pcB.b = { ...x[1] }; pcSave(); pcRender(); PKU.undo(`Modelo “${x[0]}” carregado.`, () => { pcB.b = v; pcSave(); pcRender() }) } else if (e.target.dataset && e.target.dataset.pcCmp) { const i = e.target.dataset.pcCmp; pcB.comp = pcB.comp.includes(i) ? pcB.comp.filter(x => x !== i) : [...pcB.comp, i].slice(-3); pcRender() } else if (e.target.id === "pc-sort") { pcB.max = 8; pcB.sort = e.target.value; pcRender() } else if (e.target.id === "pc-only") { pcB.only = e.target.checked; pcRender() } });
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
  const v = parseInt(String(pcB.budget).replace(/\D/g, ""), 10); if (!v || v < 2800) { toast("Digite um valor a partir de R$ 2.800 (um PC completo hoje não sai por menos)."); return }
  const r = pcAuto(v); if (!r) { toast("Com esse valor não fecha um PC completo. Tente a partir de ~R$ 3.000."); return }
  pcB.b = r.b; pcSave(); pcRender(); toast(`Montado: ${pcBRL(r.t)} · nota ${pcScores().game} em jogos. Sobrou ${pcBRL(v - r.t)}.`);
});
