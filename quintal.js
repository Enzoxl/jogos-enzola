/* Jogos Enzola — Bichinho: cômodos Quintal (pênalti contra o goleiro Enzola) e Garagem (personalizar o carro do Enzola).
   O carro (pt.car) é salvo junto com o bichinho e usado no minigame Enzola Car (car.js).
   Carregado depois de pet.js: acrescenta os cômodos e "embrulha" ptScene/ptTray/ptGoRoom/ptRender. */
(function () {
  /* ---------- cômodos ---------- */
  const shopAt = PT_ROOMS.findIndex(r => r[0] === "shop");
  PT_ROOMS.splice(shopAt < 0 ? PT_ROOMS.length : shopAt, 0, ["yard", "🌳", "Quintal"], ["garage", "🚗", "Garagem"]);

  PT_SVG.yard = `<defs><linearGradient id="qy-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ec6ff"/><stop offset="1" stop-color="#d4f1ff"/></linearGradient>
 <pattern id="qy-gr" width="36" height="20" patternUnits="userSpaceOnUse"><rect width="36" height="20" fill="#5cb85c"/><rect width="18" height="20" fill="#54ad54"/></pattern></defs>
 <rect width="400" height="300" fill="url(#qy-sky)"/>
 <circle cx="338" cy="44" r="22" fill="#fff6a8"/><circle cx="338" cy="44" r="30" fill="#fff6a8" opacity=".35"/>
 <g fill="#fff" opacity=".92"><ellipse cx="70" cy="48" rx="34" ry="12"/><ellipse cx="92" cy="40" rx="22" ry="12"/><ellipse cx="250" cy="30" rx="30" ry="10"/><ellipse cx="270" cy="24" rx="18" ry="9"/></g>
 <path d="M0 150 Q60 112 120 140 T250 128 T400 142 V196 H0Z" fill="#8ed081"/>
 <g><rect x="18" y="104" width="14" height="86" fill="#8a5a2b"/><circle cx="25" cy="92" r="34" fill="#3e9a47"/><circle cx="8" cy="108" r="22" fill="#47a84f"/><circle cx="44" cy="106" r="22" fill="#47a84f"/></g>
 <g><rect x="364" y="110" width="12" height="80" fill="#8a5a2b"/><circle cx="370" cy="100" r="30" fill="#3e9a47"/><circle cx="352" cy="114" r="18" fill="#47a84f"/></g>
 <g fill="#f5e3b8" stroke="#d4b87a" stroke-width="2">${Array.from({ length: 14 }, (_, i) => `<rect x="${i * 30 - 6}" y="146" width="22" height="48" rx="3"/>`).join("")}</g>
 <rect y="186" width="400" height="114" fill="url(#qy-gr)"/>
 <g stroke="#fff" stroke-width="3" opacity=".7" fill="none"><rect x="20" y="206" width="360" height="84" rx="2"/><circle cx="200" cy="248" r="26"/></g>
 <g><circle cx="48" cy="226" r="3" fill="#ffd93d"/><circle cx="64" cy="232" r="3" fill="#ff6b9d"/><circle cx="350" cy="222" r="3" fill="#fff"/><circle cx="334" cy="230" r="3" fill="#ffd93d"/></g>`;

  PT_SVG.garage = `<defs><linearGradient id="qg-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#6b7280"/></linearGradient>
 <pattern id="qg-f" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#9ca3af"/><rect width="20" height="20" fill="#8b929e"/><rect x="20" y="20" width="20" height="20" fill="#8b929e"/></pattern></defs>
 <rect width="400" height="300" fill="url(#qg-w)"/>
 <g fill="#3f4752">${Array.from({ length: 7 }, (_, i) => `<rect x="30" y="${20 + i * 24}" width="340" height="18" rx="2"/>`).join("")}</g>
 <g stroke="#2d333b" stroke-width="2" fill="none"><line x1="30" y1="20" x2="30" y2="188"/><line x1="370" y1="20" x2="370" y2="188"/></g>
 <rect x="150" y="6" width="100" height="10" rx="5" fill="#fff6c8"/><path d="M150 16 L100 190 H300 L250 16Z" fill="#fff6c8" opacity=".10"/>
 <g><rect x="40" y="30" width="62" height="56" rx="4" fill="#2d333b"/><rect x="46" y="36" width="50" height="44" rx="3" fill="#1f242b"/><rect x="54" y="44" width="34" height="6" fill="#f97316"/><rect x="54" y="58" width="24" height="6" fill="#38bdf8"/>
 <g transform="translate(300 34)"><rect width="60" height="40" rx="4" fill="#dc2626"/><rect y="12" width="60" height="4" fill="#991b1b"/><circle cx="18" cy="28" r="5" fill="#fbbf24"/><circle cx="40" cy="28" r="5" fill="#fbbf24"/></g></g>
 <rect y="186" width="400" height="114" fill="url(#qg-f)"/><rect y="184" width="400" height="6" fill="#3f4752"/>
 <g stroke="#facc15" stroke-width="4" opacity=".75"><line x1="30" y1="270" x2="100" y2="270"/><line x1="300" y1="270" x2="370" y2="270"/></g>`;

  /* ---------- estado do carro ---------- */
  const QC_DEF = { model: "hatch", body: "#ef4444", roof: "#ef4444", accent: "#ffffff", paint: "solid", wheel: "std", rim: "#d1d5db", tire: "#1f2937", tint: "#7dd3fc", spoiler: 0, neon: "", roofItem: "none", trail: "none", plate: "ENZOLA", art: "", artOn: true, coins: 60, own: { hatch: 1 }, up: { motor: 0, susp: 0, tank: 0, nitro: 0, grip: 0 } };
  const QC_MODELS = {
    hatch: { n: "Compacto", e: "🚗", price: 0, r: 17, wx: [48, 152], head: [104, 38], rt: [106, 23], dec: [34, 50, 112, 24], sx: 16, top: 23,
      body: "M16 70 L16 56 Q16 49 24 48 L56 46 Q66 30 76 26 Q82 23 90 23 L124 23 Q132 23 138 30 L150 46 L176 50 Q186 52 186 60 L186 70 Q186 78 178 78 L24 78 Q16 78 16 70 Z",
      win: "M66 45 Q76 31 84 29 L128 29 Q133 29 137 35 L144 45 Z", pil: "M104 29 L104 45" },
    sport: { n: "Esportivo", e: "🏎️", price: 150, r: 16, wx: [46, 154], head: [122, 41], rt: [124, 31], dec: [30, 56, 130, 20], sx: 8, top: 31,
      body: "M8 72 L8 64 Q8 58 22 56 L72 52 Q92 32 112 31 L138 31 Q150 33 160 46 L186 54 Q196 57 196 66 L196 72 Q196 78 188 78 L16 78 Q8 78 8 72 Z",
      win: "M92 50 Q104 36 116 35 L136 35 Q143 36 149 46 L152 50 Z", pil: "M120 36 L120 50" },
    pickup: { n: "Pickup", e: "🛻", price: 200, r: 19, wx: [48, 154], head: [86, 36], rt: [84, 22], dec: [112, 50, 76, 26], sx: 12, top: 22,
      body: "M12 72 L12 52 Q12 46 20 46 L40 46 L60 26 Q64 22 70 22 L100 22 Q106 22 108 28 L112 46 L186 46 Q192 46 192 52 L192 72 Q192 80 186 80 L18 80 Q12 80 12 72 Z",
      win: "M64 44 L72 28 L102 28 L106 44 Z", pil: "M88 28 L88 44", bed: "M114 40 L190 40 L190 48 L114 48 Z" },
    buggy: { n: "Buggy", e: "🏜️", price: 300, r: 22, wx: [46, 156], head: [104, 38], rt: [105, 22], dec: [40, 52, 110, 18], sx: 30, top: 22, open: 1,
      body: "M30 62 L30 54 Q30 50 36 50 L164 50 Q172 50 174 56 L182 64 Q182 72 174 72 L36 72 Q30 72 30 62 Z",
      win: "", cage: "M62 50 L82 22 L130 22 L150 50" },
    kombi: { n: "Kombi", e: "🚐", price: 250, r: 17, wx: [48, 150], head: [128, 42], rt: [90, 24], dec: [24, 54, 130, 22], sx: 14, top: 24,
      body: "M14 74 L14 34 Q14 24 26 24 L150 24 Q160 24 164 32 L184 56 Q190 62 190 68 L190 74 Q190 78 184 78 L20 78 Q14 78 14 74 Z",
      win: "M24 32 L60 32 L60 52 L24 52 Z M66 32 L102 32 L102 52 L66 52 Z M108 32 L146 32 L172 52 L108 52 Z", pil: "" },
    monster: { n: "Monstro", e: "🚙", price: 500, r: 27, wx: [50, 152], head: [112, 26], rt: [100, 12], dec: [30, 36, 140, 20], sx: 20, top: 12,
      body: "M20 54 L20 40 Q20 34 28 33 L58 32 L72 16 Q76 12 82 12 L120 12 Q126 12 130 18 L146 33 L176 36 Q184 38 184 46 L184 54 Q184 62 178 62 L26 62 Q20 62 20 54 Z",
      win: "M78 31 L86 19 L104 19 L104 31 Z M110 19 L122 19 L134 31 L110 31 Z", pil: "" }
  };
  const QC_COLORS = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#14b8a6", "#38bdf8", "#3b82f6", "#8b5cf6", "#ec4899", "#f1f5f9", "#9ca3af", "#111827", "#7c2d12", "#a3e635", "#fb7185", "#fde68a"];
  const QC_PAINTS = [["solid", "Lisa"], ["stripe", "Faixa"], ["twin", "Listras"], ["flame", "Chamas"], ["checker", "Xadrez"], ["dots", "Bolinhas"], ["zebra", "Zebra"], ["split", "Duas cores"]];
  const QC_WHEELS = [["std", "Clássica"], ["spoke", "Raios"], ["star", "Estrela"], ["disc", "Disco"], ["turbo", "Turbina"]];
  const QC_ROOF = [["none", "Nada"], ["rack", "Bagageiro"], ["siren", "Sirene"], ["surf", "Prancha"], ["cone", "Cone"], ["flag", "Bandeira"]];
  const QC_TRAIL = [["none", "Nenhum", 0], ["smoke", "Fumaça", 0], ["fire", "Fogo", 100], ["bubbles", "Bolhas", 80], ["rainbow", "Arco-íris", 160], ["stars", "Estrelas", 120]];
  const QC_NEON = [["", "Sem neon", 0], ["#22d3ee", "Ciano", 120], ["#f472b6", "Rosa", 120], ["#a3e635", "Verde", 120], ["#facc15", "Dourado", 120], ["#a78bfa", "Roxo", 120]];
  const QC_UP = [["motor", "Motor", "🔧", "Mais força para subir ladeiras."], ["grip", "Pneus", "🛞", "Mais aderência nas subidas."], ["susp", "Suspensão", "🧰", "Menos pulos e mais estabilidade."], ["tank", "Tanque", "⛽", "Mais combustível por corrida."], ["nitro", "Nitro", "🔥", "Mais turbo e cargas maiores."]];
  const QC_UPCOST = [0, 80, 200, 450, 900];
  const QC_ARTS = {
    estrela: ["................", "................", ".......yy.......", "......yyyy......", "....yyyyyyyy....", "......yyyy......", ".....yy..yy.....", "................"],
    raio: ["................", "......yy........", ".....yy.........", "....yyyyyy......", "......yy........", ".....yy.........", "....y...........", "................"],
    chama: ["................", "......r.........", ".....rr..r......", "....rrrrrrr.....", "...rrooorrr.....", "...rooyyorr.....", "....rooyor......", ".....rrrr......."],
    caveira: ["................", "....wwwwwwww....", "...wwwwwwwwww...", "...wkkwwwwkkw...", "...wkkwwwwkkw...", "....wwwkkwww....", ".....wwwwww.....", ".....w.ww.w....."],
    xadrez: ["kwkwkwkwkwkwkwkw", "wkwkwkwkwkwkwkwk", "kwkwkwkwkwkwkwkw", "wkwkwkwkwkwkwkwk", "kwkwkwkwkwkwkwkw", "wkwkwkwkwkwkwkwk", "kwkwkwkwkwkwkwkw", "wkwkwkwkwkwkwkwk"],
    coracao: ["................", "...rr....rr.....", "..rrrr..rrrr....", "..rrrrrrrrrr....", "...rrrrrrrr.....", "....rrrrrr......", ".....rrrr.......", "......rr........"],
    hipopo: ["................", "..pp......pp....", "..pppppppppp....", ".pwkpppppwkp....", ".pppppppppp.....", ".pppkkppkkp.....", "..pppppppp......", "................"],
    numero: ["................", ".....yyyy.......", "....yy..yy......", "........yy......", ".......yy.......", "......yy........", ".....yyyyyy.....", "................"]
  };
  const QC_PAL = { ".": "", r: "#ef4444", o: "#f97316", y: "#facc15", g: "#22c55e", c: "#22d3ee", b: "#3b82f6", v: "#8b5cf6", m: "#ec4899", w: "#ffffff", k: "#111827", p: "#9aa8d8", n: "#7c2d12" };
  const QC_PALK = Object.keys(QC_PAL).filter(k => k !== ".");

  function qcCar() {
    if (!pt) return JSON.parse(JSON.stringify(QC_DEF));
    const c = pt.car && typeof pt.car === "object" ? pt.car : (pt.car = {});   // sempre o mesmo objeto (quem guardou a referência continua certo)
    for (const k in QC_DEF) if (c[k] === undefined) c[k] = typeof QC_DEF[k] === "object" ? JSON.parse(JSON.stringify(QC_DEF[k])) : QC_DEF[k];
    c.own.hatch = 1; for (const k in QC_DEF.up) if (typeof c.up[k] !== "number") c.up[k] = 0;
    if (!QC_MODELS[c.model] || !c.own[c.model]) c.model = "hatch";
    if (typeof c.art !== "string") c.art = ""; return c;
  }
  const qcArtCells = art => (art || "").padEnd(128, ".").slice(0, 128);
  const qcArtFromRows = rows => rows.map(r => r.padEnd(16, ".").slice(0, 16)).join("");

  /* ---------- desenho do carro (SVG) ---------- */
  function wheelSVG(c, r) {
    const w = c.wheel, rim = c.rim, tire = c.tire, R = r;
    let s = `<circle r="${R}" fill="${tire}"/><circle r="${R * .78}" fill="#0b0f14" opacity=".35"/>`;
    if (w === "disc") s += `<circle r="${R * .66}" fill="${rim}"/><circle r="${R * .2}" fill="#111827"/><circle cx="${R * .4}" r="${R * .07}" fill="#111827"/>`;
    else if (w === "spoke") { s += `<circle r="${R * .62}" fill="none" stroke="${rim}" stroke-width="${R * .09}"/>`; for (let i = 0; i < 8; i++) s += `<line x1="0" y1="0" x2="${(R * .6 * Math.cos(i * Math.PI / 4)).toFixed(2)}" y2="${(R * .6 * Math.sin(i * Math.PI / 4)).toFixed(2)}" stroke="${rim}" stroke-width="${R * .08}"/>`; s += `<circle r="${R * .14}" fill="${rim}"/>` }
    else if (w === "star") { let p = ""; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? R * .25 : R * .66; p += `${(rr * Math.cos(a)).toFixed(2)},${(rr * Math.sin(a)).toFixed(2)} ` } s += `<polygon points="${p}" fill="${rim}"/><circle r="${R * .12}" fill="#111827"/>` }
    else if (w === "turbo") { s += `<circle r="${R * .66}" fill="${rim}"/>`; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += `<path d="M0 0 Q${(R * .5 * Math.cos(a + .6)).toFixed(2)} ${(R * .5 * Math.sin(a + .6)).toFixed(2)} ${(R * .62 * Math.cos(a + 1.1)).toFixed(2)} ${(R * .62 * Math.sin(a + 1.1)).toFixed(2)}" stroke="#111827" stroke-width="${R * .1}" fill="none"/>` } s += `<circle r="${R * .13}" fill="#111827"/>` }
    else { s += `<circle r="${R * .62}" fill="${rim}"/><circle r="${R * .42}" fill="#111827" opacity=".18"/>`; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; s += `<circle cx="${(R * .3 * Math.cos(a)).toFixed(2)}" cy="${(R * .3 * Math.sin(a)).toFixed(2)}" r="${R * .07}" fill="#111827"/>` } s += `<circle r="${R * .1}" fill="#111827"/>` }
    return s;
  }
  function paintSVG(c, m) {
    const a = c.accent, [dx, dy, dw, dh] = m.dec, p = c.paint; let s = "";
    const top = m.top, bot = 78;
    if (p === "stripe") s = `<rect x="0" y="${dy + dh * .3}" width="200" height="${dh * .4}" fill="${a}"/>`;
    else if (p === "twin") s = `<rect x="0" y="${dy + 3}" width="200" height="3" fill="${a}"/><rect x="0" y="${dy + 9}" width="200" height="3" fill="${a}"/>`;
    else if (p === "flame") s = `<path d="M${dx + dw} ${dy + dh} L${dx + dw} ${dy + 2} Q${dx + dw - 14} ${dy + 8} ${dx + dw - 26} ${dy + 2} Q${dx + dw - 30} ${dy + 14} ${dx + dw - 46} ${dy + 10} Q${dx + dw - 50} ${dy + dh - 4} ${dx + dw - 70} ${dy + dh} Z" fill="${a}"/>`;
    else if (p === "checker") { const n = 14, cw = 200 / n; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) s += `<rect x="${(i * cw).toFixed(1)}" y="${dy + 4 + j * 6}" width="${cw.toFixed(1)}" height="6" fill="${a}"/>` }
    else if (p === "dots") { for (let i = 0; i < 12; i++) s += `<circle cx="${22 + i * 14}" cy="${dy + 6 + (i % 3) * 7}" r="3.2" fill="${a}"/>` }
    else if (p === "zebra") { for (let i = 0; i < 14; i++) s += `<path d="M${14 + i * 13} ${top} l9 0 l-6 ${bot - top} l-9 0 Z" fill="${a}" opacity=".9"/>` }
    else if (p === "split") s = `<rect x="0" y="${top - 2}" width="200" height="${(bot - top) * .42}" fill="${a}"/>`;
    return s;
  }
  function artSVG(c, m) {
    if (!c.artOn || !c.art || !/[^.]/.test(c.art)) return "";
    const s = qcArtCells(c.art), [dx, dy, dw, dh] = m.dec, cs = Math.min(dw / 16, dh / 8), ox = dx + (dw - cs * 16) / 2, oy = dy + (dh - cs * 8) / 2; let o = "";
    for (let i = 0; i < 128; i++) { const col = QC_PAL[s[i]]; if (col) o += `<rect x="${(ox + (i % 16) * cs).toFixed(2)}" y="${(oy + Math.floor(i / 16) * cs).toFixed(2)}" width="${(cs + .25).toFixed(2)}" height="${(cs + .25).toFixed(2)}" fill="${col}"/>` }
    return o;
  }
  function roofSVG(c, m) {
    const [x, y] = m.rt, k = c.roofItem; if (k === "none") return "";
    if (k === "rack") return `<g stroke="#374151" stroke-width="2.4" stroke-linecap="round"><line x1="${x - 24}" y1="${y - 2}" x2="${x + 24}" y2="${y - 2}"/><line x1="${x - 20}" y1="${y - 2}" x2="${x - 20}" y2="${y + 2}"/><line x1="${x + 20}" y1="${y - 2}" x2="${x + 20}" y2="${y + 2}"/></g><rect x="${x - 14}" y="${y - 10}" width="28" height="8" rx="2" fill="#a16207"/>`;
    if (k === "siren") return `<rect x="${x - 10}" y="${y - 6}" width="20" height="7" rx="2" fill="#1f2937"/><path d="M${x - 9} ${y - 6} a9 8 0 0 1 9 -8 v8Z" fill="#ef4444"/><path d="M${x} ${y - 6} v-8 a9 8 0 0 1 9 8Z" fill="#3b82f6"/>`;
    if (k === "surf") return `<ellipse cx="${x}" cy="${y - 5}" rx="34" ry="4.5" fill="#22d3ee" stroke="#fff" stroke-width="1.5"/><path d="M${x - 22} ${y - 5} h44" stroke="#fff" stroke-width="1.2"/>`;
    if (k === "cone") return `<path d="M${x - 7} ${y} L${x} ${y - 20} L${x + 7} ${y} Z" fill="#f97316"/><rect x="${x - 3.5}" y="${y - 12}" width="7" height="3.5" fill="#fff"/><rect x="${x - 9}" y="${y - 1}" width="18" height="3" fill="#ea580c"/>`;
    if (k === "flag") return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 26}" stroke="#374151" stroke-width="2"/><path d="M${x} ${y - 26} L${x - 20} ${y - 21} L${x} ${y - 16}Z" fill="#facc15"/><path d="M${x} ${y - 24} L${x - 12} ${y - 21} L${x} ${y - 18}Z" fill="#22c55e"/>`;
    return "";
  }
  /* o carro sem as rodas e as rodas à parte. viewBox 0 0 200 100 */
  function carBody(c, o = {}) {
    const m = QC_MODELS[c.model] || QC_MODELS.hatch, uid = o.uid || "q" + Math.random().toString(36).slice(2, 7);
    const roofCol = c.roof || c.body; let s = "";
    if (c.neon && o.neon !== false) s += `<defs><linearGradient id="${uid}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.neon}" stop-opacity=".9"/><stop offset="1" stop-color="${c.neon}" stop-opacity="0"/></linearGradient></defs><rect x="${m.sx - 2}" y="78" width="${196 - m.sx}" height="16" fill="url(#${uid}n)" rx="6"/><rect x="${m.sx + 6}" y="76" width="${184 - m.sx}" height="3" fill="${c.neon}" rx="1.5"/>`;
    if (c.up.nitro > 0) s += `<g><rect x="${m.sx - 7}" y="64" width="10" height="5" rx="2" fill="#4b5563"/><rect x="${m.sx - 7}" y="70" width="10" height="5" rx="2" fill="#4b5563"/><rect x="${m.sx - 2}" y="64" width="4" height="5" fill="#9ca3af"/><rect x="${m.sx - 2}" y="70" width="4" height="5" fill="#9ca3af"/></g>`;
    if (c.spoiler) { const h = [0, 8, 14, 20][c.spoiler], sx = m.sx + 2, ty = m.top + (c.model === "sport" ? 22 : c.model === "pickup" ? 26 : c.model === "kombi" ? 18 : c.model === "monster" ? 24 : c.model === "buggy" ? 18 : 20) - h; s += `<rect x="${sx + 2}" y="${ty}" width="3" height="${h + 6}" fill="#374151"/><rect x="${sx + 12}" y="${ty}" width="3" height="${h + 6}" fill="#374151"/><path d="M${sx - 6} ${ty} L${sx + 26} ${ty} L${sx + 22} ${ty - 5} L${sx - 4} ${ty - 5} Z" fill="${c.accent}"/>` }
    s += `<clipPath id="${uid}c"><path d="${m.body}"/></clipPath><path d="${m.body}" fill="${c.body}"/>`;
    if (m.bed) s += `<path d="${m.bed}" fill="#000" opacity=".28"/>`;
    s += `<g clip-path="url(#${uid}c)">`;
    if (!m.open && (c.roof && c.roof !== c.body)) s += `<rect x="0" y="${m.top - 2}" width="200" height="${c.model === "kombi" ? 10 : 9}" fill="${roofCol}"/>`;
    s += paintSVG(c, m) + artSVG(c, m);
    s += `<rect x="0" y="${m.top}" width="200" height="${78 - m.top}" fill="#fff" opacity=".07"/><rect x="0" y="66" width="200" height="14" fill="#000" opacity=".16"/></g>`;
    s += `<path d="${m.body}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.6"/>`;
    if (m.cage) s += `<path d="${m.cage}" fill="none" stroke="${c.accent}" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const [hx, hy] = m.head, hip = `<g><circle cx="${hx - 5}" cy="${hy - 8}" r="2.6" fill="#8793c9"/><circle cx="${hx + 5}" cy="${hy - 8}" r="2.6" fill="#8793c9"/><circle cx="${hx}" cy="${hy}" r="8.5" fill="#9aa8d8"/><ellipse cx="${hx + 2}" cy="${hy + 3.2}" rx="6" ry="3.8" fill="#b9c4ee"/><circle cx="${hx - 2.5}" cy="${hy - 1.5}" r="1.4" fill="#111"/><circle cx="${hx + 3.5}" cy="${hy - 1.5}" r="1.4" fill="#111"/></g>`;
    if (m.win) { s += `<path d="${m.win}" fill="#1e293b"/>${hip}<path d="${m.win}" fill="${c.tint}" opacity=".5"/>`; if (m.pil) s += `<path d="${m.pil}" stroke="${c.body}" stroke-width="3"/>`; s += `<path d="${m.win}" fill="none" stroke="#0f172a" stroke-opacity=".5" stroke-width="1.3"/>` }
    else s += hip;
    s += roofSVG(c, m);
    if (c.model !== "buggy") s += `<rect x="186" y="${m.top + (c.model === "monster" ? 24 : 32)}" width="7" height="5" rx="2" fill="#fde68a" opacity=".95"/>`;
    return s;
  }
  function carSVG(c, o = {}) {
    const m = QC_MODELS[c.model] || QC_MODELS.hatch, uid = "q" + Math.random().toString(36).slice(2, 7);
    let s = carBody(c, { ...o, uid });
    if (o.wheels !== false) for (const wx of m.wx) { const cy = 92 - m.r; s += `<path d="M${wx - m.r - 4} ${cy} A${m.r + 4} ${m.r + 4} 0 0 1 ${wx + m.r + 4} ${cy}Z" fill="#0b0f14" opacity=".9"/><g transform="translate(${wx} ${cy})">${wheelSVG(c, m.r)}</g>` }
    return `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" class="${o.cls || "qc-svg"}" aria-hidden="true">${s}</svg>`;
  }
  function carImages(c) {
    const m = QC_MODELS[c.model] || QC_MODELS.hatch;
    return { body: `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" width="400" height="200">${carBody(c, { neon: false })}</svg>`, wheel: `<svg viewBox="${-m.r} ${-m.r} ${m.r * 2} ${m.r * 2}" xmlns="http://www.w3.org/2000/svg" width="${m.r * 8}" height="${m.r * 8}">${wheelSVG(c, m.r)}</svg>`, m };
  }

  /* ---------- Garagem ---------- */
  let qcTab = "model", qcInk = "r", qcPaint = false;
  const QC_TABS = [["model", "🚗", "Modelo"], ["color", "🎨", "Cores"], ["wheel", "🛞", "Rodas"], ["art", "✏️", "Arte"], ["extra", "✨", "Extras"], ["up", "🔧", "Upgrades"]];
  function qcScene() {
    const c = qcCar();
    return `${ptBg("garage")}<div class="qc-stage" id="qc-stage"><div class="qc-car" id="qc-car">${carSVG(c)}</div><div class="qc-plate" id="qc-plate">${esc(c.plate || "ENZOLA")}</div></div><div class="pt-say" id="pt-say" style="display:none"></div><div class="qc-coins" id="qc-coins" title="Moedas do carro">🪙 <b>${c.coins}</b></div><div class="pt-fx" id="pt-fx"></div>`;
  }
  function qcRefresh() {
    const c = qcCar(), el = $("#qc-car"); if (el) el.innerHTML = carSVG(c);
    const p = $("#qc-plate"); if (p) p.textContent = c.plate || "ENZOLA";
    const k = $("#qc-coins"); if (k) k.innerHTML = `🪙 <b>${c.coins}</b>`;
  }
  const qcSw = (key, cur) => QC_COLORS.map(x => `<button class="qc-sw${cur === x ? " on" : ""}" style="background:${x}" data-qc="${key}:${x}" aria-label="${x}"></button>`).join("") + `<label class="qc-sw custom" title="Outra cor"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : "#ff0000"}" data-qcc="${key}"><span>+</span></label>`;
  function qcTrayHTML() {
    const c = qcCar(), t = qcTab;
    const tabs = `<div class="qc-tabs" role="tablist">${QC_TABS.map(([id, e, n]) => `<button class="${t === id ? "on" : ""}" data-qc="tab:${id}" role="tab"><span>${e}</span><small>${n}</small></button>`).join("")}</div>`;
    let b = "";
    if (t === "model") b = `<div class="qc-models">${Object.entries(QC_MODELS).map(([id, m]) => { const own = !!c.own[id]; return `<button class="qc-md${c.model === id ? " on" : ""}${own ? "" : " lock"}" data-qc="model:${id}"><div class="qc-mini">${carSVG({ ...c, model: id, neon: "" }, { cls: "qc-svg" })}</div><b>${m.n}</b><small>${own ? (c.model === id ? "Usando" : "Usar") : "🪙 " + m.price}</small></button>` }).join("")}</div>`;
    else if (t === "color") b = `<div class="qc-sec"><h4>Corpo</h4><div class="qc-sws">${qcSw("body", c.body)}</div><h4>Teto</h4><div class="qc-sws"><button class="qc-sw match${c.roof === c.body ? " on" : ""}" data-qc="roof:same" title="Igual ao corpo">=</button>${qcSw("roof", c.roof)}</div><h4>Pintura</h4><div class="qc-chips">${QC_PAINTS.map(([id, n]) => `<button class="${c.paint === id ? "on" : ""}" data-qc="paint:${id}">${n}</button>`).join("")}</div><h4>Cor da pintura / detalhes</h4><div class="qc-sws">${qcSw("accent", c.accent)}</div><h4>Vidros</h4><div class="qc-sws">${["#7dd3fc", "#0f172a", "#fca5a5", "#bef264", "#c4b5fd", "#fde68a"].map(x => `<button class="qc-sw${c.tint === x ? " on" : ""}" style="background:${x}" data-qc="tint:${x}"></button>`).join("")}</div></div>`;
    else if (t === "wheel") b = `<div class="qc-sec"><h4>Estilo da roda</h4><div class="qc-chips">${QC_WHEELS.map(([id, n]) => `<button class="${c.wheel === id ? "on" : ""}" data-qc="wheel:${id}">${n}</button>`).join("")}</div><h4>Cor da roda</h4><div class="qc-sws">${qcSw("rim", c.rim)}</div><h4>Pneu</h4><div class="qc-sws">${["#1f2937", "#111827", "#7c2d12", "#f1f5f9", "#1e3a8a", "#14532d"].map(x => `<button class="qc-sw${c.tire === x ? " on" : ""}" style="background:${x}" data-qc="tire:${x}"></button>`).join("")}</div></div>`;
    else if (t === "art") {
      const cur = qcArtCells(c.art), pal = QC_PALK.map(k => `<button class="qc-sw${qcInk === k ? " on" : ""}" style="background:${QC_PAL[k]}" data-qc="ink:${k}" aria-label="cor"></button>`).join("") + `<button class="qc-sw eraser${qcInk === "." ? " on" : ""}" data-qc="ink:." title="Borracha">⌫</button>`;
      b = `<div class="qc-sec"><p class="pt-hint">Desenhe na grade 16×8: ela é estampada na lateral do carro. Arraste para pintar.</p>
        <div class="qc-grid" id="qc-grid">${Array.from({ length: 128 }, (_, i) => { const col = QC_PAL[cur[i]]; return `<i data-cell="${i}"${col ? ` style="background:${col}"` : ""}></i>` }).join("")}</div>
        <div class="qc-sws">${pal}</div>
        <div class="qc-chips"><button class="${c.artOn ? "on" : ""}" data-qc="artOn">${c.artOn ? "👁 Mostrando" : "🚫 Escondida"}</button><button data-qc="artClear">🗑 Limpar</button><button data-qc="artFlip">↔ Espelhar</button></div>
        <h4>Modelos prontos</h4><div class="qc-chips">${Object.keys(QC_ARTS).map(k => `<button data-qc="art:${k}">${({ estrela: "⭐ Estrela", raio: "⚡ Raio", chama: "🔥 Chama", caveira: "💀 Caveira", xadrez: "🏁 Xadrez", coracao: "❤️ Coração", hipopo: "🦛 Hipopótamo", numero: "7️⃣ Número" })[k]}</button>`).join("")}</div></div>`;
    }
    else if (t === "extra") b = `<div class="qc-sec"><h4>Aerofólio</h4><div class="qc-chips">${["Nenhum", "Pequeno", "Esportivo", "Gigante"].map((n, i) => `<button class="${c.spoiler === i ? "on" : ""}" data-qc="spoiler:${i}">${n}</button>`).join("")}</div>
        <h4>Acessório no teto</h4><div class="qc-chips">${QC_ROOF.map(([id, n]) => `<button class="${c.roofItem === id ? "on" : ""}" data-qc="roofItem:${id}">${n}</button>`).join("")}</div>
        <h4>Neon embaixo do carro</h4><div class="qc-chips">${QC_NEON.map(([id, n, p]) => { const own = !p || c.own["neon" + id]; return `<button class="${c.neon === id ? "on" : ""}" data-qc="neon:${id}">${id ? `<i class="qc-dot" style="background:${id}"></i>` : ""}${n}${own ? "" : " · 🪙" + p}</button>` }).join("")}</div>
        <h4>Rastro</h4><div class="qc-chips">${QC_TRAIL.map(([id, n, p]) => { const own = !p || c.own["trail" + id]; return `<button class="${c.trail === id ? "on" : ""}" data-qc="trail:${id}">${n}${own ? "" : " · 🪙" + p}</button>` }).join("")}</div>
        <h4>Placa</h4><div class="qc-plt"><input class="inp" id="qc-plate-i" maxlength="8" value="${esc(c.plate || "")}" placeholder="ENZOLA" autocomplete="off"></div></div>`;
    else b = `<div class="qc-sec"><p class="pt-hint">Ganhe 🪙 jogando <b>Enzola Car</b> e marcando gols no <b>Quintal</b>. Os upgrades valem no Enzola Car.</p><div class="qc-ups">${QC_UP.map(([k, n, e, d]) => { const lv = c.up[k] || 0, cost = QC_UPCOST[lv + 1]; return `<div class="qc-up"><span class="qc-ue">${e}</span><div><b>${n}</b><small>${d}</small><div class="qc-lvl">${[1, 2, 3, 4].map(i => `<i class="${i <= lv ? "on" : ""}"></i>`).join("")}</div></div>${lv >= 4 ? `<span class="qc-max">MÁX</span>` : `<button class="btn sm${c.coins >= cost ? "" : " ghost"}" data-qc="up:${k}">🪙 ${cost}</button>`}</div>` }).join("")}</div></div>`;
    return `${tabs}<div class="qc-body">${b}</div><div class="pt-tools"><button data-qc="play">🏁 Jogar Enzola Car</button><button data-qc="random">🎲 Aleatório</button></div>`;
  }
  function qcBuy(cost, key) {
    const c = qcCar(); if (c.coins < cost) { toast(`Faltam ${cost - c.coins} 🪙. Jogue Enzola Car ou o pênalti para ganhar.`); return false }
    c.coins -= cost; if (key) c.own[key] = 1; ptSave(); return true;
  }
  function qcTrayRender() { const t = $("#pt-tray"); if (t && ptRoom === "garage") t.innerHTML = ptTray() }
  function qcAct(a, v) {
    const c = qcCar(), done = (sync) => { ptSave(sync); qcRefresh(); qcTrayRender() };
    if (a === "tab") { qcTab = v; qcTrayRender(); return }
    if (a === "model") { const m = QC_MODELS[v]; if (!c.own[v]) { if (!qcBuy(m.price, v)) return; toast(`🚗 ${m.n} é seu!`) } c.model = v; return done() }
    if (["body", "roof", "accent", "tint", "rim", "tire"].includes(a)) { if (a === "roof" && v === "same") c.roof = c.body; else c[a] = v; return done(false) }
    if (a === "paint" || a === "wheel" || a === "roofItem") { c[a] = v; return done(false) }
    if (a === "spoiler") { c.spoiler = +v; return done(false) }
    if (a === "neon") { const p = (QC_NEON.find(x => x[0] === v) || [0, 0, 0])[2]; if (p && !c.own["neon" + v] && !qcBuy(p, "neon" + v)) return; c.neon = v; return done() }
    if (a === "trail") { const p = (QC_TRAIL.find(x => x[0] === v) || [0, 0, 0])[2]; if (p && !c.own["trail" + v] && !qcBuy(p, "trail" + v)) return; c.trail = v; return done() }
    if (a === "ink") { qcInk = v; qcTrayRender(); return }
    if (a === "artOn") { c.artOn = !c.artOn; return done(false) }
    if (a === "artClear") { c.art = ""; return done(false) }
    if (a === "artFlip") { const s = qcArtCells(c.art); let o = ""; for (let r = 0; r < 8; r++) o += s.slice(r * 16, r * 16 + 16).split("").reverse().join(""); c.art = o; c.artOn = true; return done(false) }
    if (a === "art") { c.art = qcArtFromRows(QC_ARTS[v]); c.artOn = true; return done(false) }
    if (a === "up") { const lv = c.up[v] || 0; if (lv >= 4) return; if (!qcBuy(QC_UPCOST[lv + 1])) return; c.up[v] = lv + 1; toast("🔧 Upgrade instalado!"); return done() }
    if (a === "random") { const own = Object.keys(c.own).filter(k => QC_MODELS[k]), rc = () => QC_COLORS[Math.floor(Math.random() * QC_COLORS.length)]; c.model = own[Math.floor(Math.random() * own.length)]; c.body = rc(); c.roof = Math.random() < .5 ? c.body : rc(); c.accent = rc(); c.paint = QC_PAINTS[Math.floor(Math.random() * QC_PAINTS.length)][0]; c.wheel = QC_WHEELS[Math.floor(Math.random() * QC_WHEELS.length)][0]; c.rim = rc(); c.spoiler = Math.floor(Math.random() * 4); return done() }
    if (a === "play") { if (typeof hubGo === "function") hubGo("car") }
  }
  function qcPaintCell(i) {
    const c = qcCar(), s = qcArtCells(c.art).split(""); if (s[i] === qcInk) return; s[i] = qcInk; c.art = s.join(""); c.artOn = true;
    const el = document.querySelector(`#qc-grid [data-cell="${i}"]`); if (el) el.style.background = QC_PAL[qcInk] || "";
    qcRefresh();
  }

  /* ---------- Quintal: pênalti ---------- */
  const qy = { n: 0, g: 0, streak: 0, busy: false, done: false };
  const QY_ROUND = 5;
  const qyBest = () => (pt && pt.qyBest) || 0;
  function qyGoal() {
    return `<div class="qy-goal" id="qy-goal">${Array.from({ length: 6 }, (_, i) => `<button class="qy-z" data-qy="shoot:${i}" aria-label="Chutar no canto ${i + 1}"></button>`).join("")}</div>
      <div class="qy-ball" id="qy-ball">⚽</div><div class="qy-hud" id="qy-hud"></div><div class="qy-msg" id="qy-msg"></div>`;
  }
  function qyHud() {
    const h = $("#qy-hud"); if (!h) return;
    h.innerHTML = `<span>Pênalti <b>${Math.min(qy.n + (qy.done ? 0 : 1), QY_ROUND)}/${QY_ROUND}</b></span><span>⚽ <b>${qy.g}</b></span><span>🔥 <b>${qy.streak}</b></span>`;
  }
  function qyReset() {
    qy.n = 0; qy.g = 0; qy.streak = 0; qy.busy = false; qy.done = false;
    const b = $("#qy-ball"); if (b) { b.style.cssText = ""; b.className = "qy-ball" }
    const hw = document.querySelector(".pt-hipw"); if (hw) { hw.style.transform = ""; hw.classList.remove("qy-dive") }
    const m = $("#qy-msg"); if (m) { m.className = "qy-msg"; m.innerHTML = "" }
    qyHud();
  }
  function qyShoot(z) {
    if (qy.busy || qy.done || !pt) return; if (!ptAwake()) return;
    if (pt.en < 8) { ptSay("Tô cansado! 😮‍💨", 1800); toast("O Enzola está cansado. Coloque-o para dormir."); return }
    const st = $("#pt-stage"), b = $("#qy-ball"), hw = document.querySelector(".pt-hipw"), gl = $("#qy-goal"); if (!st || !b || !hw || !gl) return;
    qy.busy = true;
    const sr = st.getBoundingClientRect(), gr = gl.getBoundingClientRect(), col = z % 3, row = Math.floor(z / 3);
    let kz = Math.floor(Math.random() * 6); if (Math.random() < Math.min(.42, qy.streak * .08)) kz = z;   // quanto maior a sequência, mais esperto o goleiro
    const kc = kz % 3, kr = Math.floor(kz / 3);
    const saved = kz === z || (kr === row && Math.abs(kc - col) === 1 && Math.random() < .3);
    const tx = gr.left - sr.left + gr.width * (col + .5) / 3, ty = gr.top - sr.top + gr.height * (row ? .78 : .26);
    const fx = saved ? gr.left - sr.left + gr.width * (kc + .5) / 3 : tx, fy = saved ? gr.top - sr.top + gr.height * (kr ? .74 : .3) : ty;
    const bx = st.offsetWidth * .5, by = st.offsetHeight * .92;
    b.style.transition = "none"; b.style.left = bx + "px"; b.style.top = by + "px"; b.style.transform = "translate(-50%,-50%) scale(1)"; b.classList.add("on"); void b.offsetWidth;
    b.style.transition = "left .5s cubic-bezier(.2,.7,.3,1), top .5s cubic-bezier(.3,.7,.3,1), transform .5s ease-in";
    b.style.left = fx + "px"; b.style.top = fy + "px"; b.style.transform = "translate(-50%,-50%) scale(.62) rotate(540deg)";
    const dx = (kc - 1) * gr.width * .27, dy = kr ? 0 : -gr.height * .16, rot = (kc - 1) * 34;
    hw.classList.add("qy-dive"); hw.style.transform = `translateX(calc(-50% + ${dx}px)) translateY(${dy}px) rotate(${rot}deg)`;
    setTimeout(() => {
      if (!$("#qy-ball")) { qy.busy = false; return }
      qy.n++;
      const msg = $("#qy-msg");
      if (saved) { qy.streak = 0; ptSay("Defendi! 🧤", 1400); ptFx("🧤"); if (msg) { msg.className = "qy-msg on bad"; msg.textContent = "DEFENDEU! 🧤" } b.style.transition = "top .3s,left .3s"; b.style.top = (by - sr.height * .06) + "px"; b.style.left = (fx + (col - 1) * 30) + "px" }
      else { qy.g++; qy.streak++; ptFx("⚽", "ball"); ptSay(["Gooool! 🙌", "Que golaço!", "Nem vi a bola!"][Math.floor(Math.random() * 3)], 1500); ptAnim("shake", 700); if (msg) { msg.className = "qy-msg on goal"; msg.textContent = "GOOOL! ⚽" } qcCar().coins += 5; ptGain(2) }
      pt.fun = Math.min(100, pt.fun + 2); qyHud();
      setTimeout(() => {
        const mm = $("#qy-msg"); if (mm) mm.className = "qy-msg";
        hw.style.transform = ""; hw.classList.remove("qy-dive");
        const bb = $("#qy-ball"); if (bb) { bb.classList.remove("on"); bb.style.cssText = "" }
        if (qy.n >= QY_ROUND) qyEnd(); else qy.busy = false;
      }, 750);
    }, 560);
  }
  function qyEnd() {
    qy.done = true; qy.busy = false; const rec = qy.g > qyBest(); if (rec) pt.qyBest = qy.g;
    pt.en = Math.max(0, pt.en - 8); pt.fun = Math.min(100, pt.fun + 8); const bonus = qy.g === QY_ROUND ? 25 : 0; if (bonus) qcCar().coins += bonus; ptGain(qy.g === QY_ROUND ? 10 : 3); ptSave(); ptBars();
    const m = $("#qy-msg"); if (m) { m.className = "qy-msg on end"; m.innerHTML = `<b>${qy.g === QY_ROUND ? "🏆 Perfeito!" : qy.g >= 3 ? "👏 Bom jogo!" : "💪 Quase!"}</b><span>${qy.g} de ${QY_ROUND} gols${rec && qy.g ? " · novo recorde!" : ""}${bonus ? " · +25 🪙" : ""}</span><button class="btn sm" data-qy="again">Bater de novo</button>` }
    qyHud(); ptRoomTray();
  }
  const qyTrayHTML = () => `<p class="pt-hint">Toque num canto do gol para chutar! O Enzola é o goleiro. Cada gol rende +5 🪙 para o carro.</p>
      <div class="pt-tools"><button data-qy="again">🔁 Recomeçar</button><button data-qc="play">🏁 Enzola Car</button><span class="qy-rec">🏆 Recorde: <b>${qyBest()}</b>/${QY_ROUND}</span></div>`;

  /* ---------- liga tudo ao pet.js ---------- */
  const _scene = ptScene, _tray = ptTray, _go = ptGoRoom, _render = ptRender;
  ptScene = function () { if (ptRoom === "garage") return qcScene(); const s = _scene(); return ptRoom === "yard" ? s + qyGoal() : s };
  ptTray = function () { if (ptRoom === "garage") return qcTrayHTML(); if (ptRoom === "yard") return qyTrayHTML(); return _tray() };
  ptGoRoom = function (r) { _go(r); if (r === "yard") qyReset(); if (r === "garage") qcRefresh() };
  ptRender = function () { _render(); if (ptRoom === "yard") qyReset() };
  document.addEventListener("click", e => {
    const root = $("#pt-root"); if (!root || !pt) return;
    const q = e.target.closest("[data-qc]"); if (q && root.contains(q)) { const [a, ...v] = q.dataset.qc.split(":"); qcAct(a, v.join(":")); return }
    const y = e.target.closest("[data-qy]"); if (y && root.contains(y)) { const [a, v] = y.dataset.qy.split(":"); if (a === "shoot") qyShoot(+v); else if (a === "again") { qyReset(); ptRoomTray() } }
  });
  document.addEventListener("input", e => {
    const t = e.target; if (!pt || !t) return;
    if (t.dataset && t.dataset.qcc) { const c = qcCar(); c[t.dataset.qcc] = t.value; ptSave(false); qcRefresh() }
    else if (t.id === "qc-plate-i") { const c = qcCar(); c.plate = t.value.toUpperCase().replace(/[^A-Z0-9 -]/g, "").slice(0, 8); ptSave(false); const p = $("#qc-plate"); if (p) p.textContent = c.plate || "ENZOLA" }
  });
  document.addEventListener("pointerdown", e => {
    const cell = e.target.closest && e.target.closest("#qc-grid [data-cell]"); if (!cell || !pt) return;
    e.preventDefault(); qcPaint = true; qcPaintCell(+cell.dataset.cell);
  });
  document.addEventListener("pointermove", e => {
    if (!qcPaint) return; const el = document.elementFromPoint(e.clientX, e.clientY), cell = el && el.closest && el.closest("#qc-grid [data-cell]"); if (cell) qcPaintCell(+cell.dataset.cell);
  });
  const stopPaint = () => { if (qcPaint) { qcPaint = false; if (pt) ptSave() } };
  document.addEventListener("pointerup", stopPaint); document.addEventListener("pointercancel", stopPaint);

  window.QC = { car: qcCar, svg: carSVG, images: carImages, models: QC_MODELS, up: QC_UP, trails: QC_TRAIL };
})();
