/* Jogos Enzola — Bichinho: cômodos Quintal (pênalti contra o goleiro Enzola) e Garagem (personalizar o carro do Enzola).
   O carro (pt.car) é salvo junto com o bichinho e usado no minigame Enzola Car (car.js).
   Carregado depois de pet.js: acrescenta os cômodos e "embrulha" ptScene/ptTray/ptGoRoom/ptRender. */
(function () {
  /* ---------- cômodos ---------- */
  const shopAt = PT_ROOMS.findIndex(r => r[0] === "shop");
  PT_ROOMS.splice(shopAt < 0 ? PT_ROOMS.length : shopAt, 0, ["yard", "🌳", "Quintal"], ["garage", "🚗", "Garagem"]);

  PT_SVG.yard = `<defs><linearGradient id="qy-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb4f5"/><stop offset=".7" stop-color="#bfe6ff"/><stop offset="1" stop-color="#e9f7ff"/></linearGradient>
 <linearGradient id="qy-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fae4f"/><stop offset="1" stop-color="#2f8f3a"/></linearGradient>
 <linearGradient id="qy-fn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7c48d"/><stop offset="1" stop-color="#c79a5c"/></linearGradient></defs>
 <rect width="400" height="300" fill="url(#qy-sky)"/>
 <circle cx="344" cy="40" r="34" fill="#fff6c0" opacity=".35"/><circle cx="344" cy="40" r="20" fill="#fff3a6"/>
 <g fill="#fff"><g opacity=".95"><ellipse cx="66" cy="42" rx="30" ry="10"/><ellipse cx="86" cy="35" rx="20" ry="11"/><ellipse cx="52" cy="38" rx="14" ry="8"/></g><g opacity=".8"><ellipse cx="236" cy="26" rx="26" ry="8"/><ellipse cx="252" cy="21" rx="15" ry="8"/></g></g>
 <path d="M0 118 Q50 92 110 108 T230 100 T400 110 V170 H0Z" fill="#a7d99a"/><path d="M0 132 Q70 110 150 126 T300 118 T400 128 V170 H0Z" fill="#8ccb7d"/>
 <g><rect x="10" y="78" width="12" height="80" rx="3" fill="#7a4b22"/><circle cx="16" cy="70" r="30" fill="#2f8a3c"/><circle cx="-2" cy="86" r="20" fill="#38994a"/><circle cx="34" cy="84" r="20" fill="#38994a"/><circle cx="20" cy="60" r="14" fill="#3fa453" opacity=".8"/></g>
 <g><rect x="372" y="86" width="11" height="74" rx="3" fill="#7a4b22"/><circle cx="378" cy="76" r="27" fill="#2f8a3c"/><circle cx="360" cy="92" r="17" fill="#38994a"/><circle cx="396" cy="90" r="17" fill="#38994a"/></g>
 <g>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 20 - 4} 172 V128 l8 -7 l8 7 V172Z" fill="url(#qy-fn)" stroke="#a87a3f" stroke-width="1.2"/>`).join("")}<rect y="138" width="400" height="5" fill="#b58449"/><rect y="160" width="400" height="5" fill="#b58449"/></g>
 <path d="M0 168 Q30 158 60 168 T120 166 T180 168 T240 165 T300 168 T360 165 T400 168 V178 H0Z" fill="#3c9a45"/>
 <rect y="172" width="400" height="128" fill="url(#qy-gr)"/>
 ${[[172, 8], [180, 10], [190, 13], [203, 16], [219, 20], [239, 25], [264, 36]].map(([y, h], i) => i % 2 ? `<rect y="${y}" width="400" height="${h}" fill="#fff" opacity=".07"/>` : "").join("")}
 <g fill="#ffd93d"><circle cx="40" cy="250" r="2.4"/><circle cx="364" cy="236" r="2.4"/></g><g fill="#fff"><circle cx="54" cy="258" r="2"/><circle cx="350" cy="246" r="2"/></g>`;

  PT_SVG.garage = `<defs><linearGradient id="qg-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2433"/><stop offset="1" stop-color="#323b50"/></linearGradient>
 <linearGradient id="qg-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4256"/><stop offset="1" stop-color="#1b2030"/></linearGradient>
 <linearGradient id="qg-spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d6" stop-opacity=".32"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></linearGradient>
 <filter id="qg-glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <pattern id="qg-peg" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#8a6a45"/><circle cx="4" cy="4" r="1.1" fill="#5e472d"/></pattern></defs>
 <rect width="400" height="300" fill="url(#qg-w)"/>
 <g stroke="#ffffff" stroke-opacity=".05">${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${14 + i * 20}" x2="400" y2="${14 + i * 20}"/>`).join("")}</g>
 <g filter="url(#qg-glow)"><rect x="128" y="64" width="144" height="40" rx="9" fill="#0b0f1a" stroke="#f472b6" stroke-width="2.4"/>
  <text x="200" y="84" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="15" fill="#fbcfe8" letter-spacing="2">GARAGEM</text>
  <text x="200" y="98" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="9" fill="#67e8f9" letter-spacing="4">ENZOLA</text></g>
 <g><rect x="20" y="40" width="78" height="92" rx="4" fill="url(#qg-peg)" stroke="#5e472d" stroke-width="2"/>
  <g fill="#cbd5e1" stroke="#64748b" stroke-width="1"><path d="M32 52 h6 v30 h-6Z"/><circle cx="35" cy="50" r="6"/><path d="M50 50 h18 v6 h-6 v28 h-6 v-28 h-6Z"/><path d="M76 52 l8 0 l2 34 l-12 0Z"/></g>
  <g fill="#ef4444"><rect x="30" y="98" width="24" height="7" rx="2"/><rect x="60" y="96" width="5" height="26" rx="2"/></g><rect x="70" y="100" width="20" height="20" rx="3" fill="#facc15"/></g>
 <g><ellipse cx="350" cy="176" rx="26" ry="9" fill="#0b0f14"/><rect x="324" y="152" width="52" height="24" fill="#111827"/><ellipse cx="350" cy="152" rx="26" ry="9" fill="#1f2937"/><ellipse cx="350" cy="152" rx="11" ry="4" fill="#0b0f14"/>
  <rect x="324" y="128" width="52" height="24" fill="#111827"/><ellipse cx="350" cy="128" rx="26" ry="9" fill="#1f2937"/><ellipse cx="350" cy="128" rx="11" ry="4" fill="#0b0f14"/></g>
 <g><rect x="306" y="62" width="74" height="46" rx="5" fill="#dc2626"/><rect x="306" y="76" width="74" height="3" fill="#991b1b"/><rect x="306" y="91" width="74" height="3" fill="#991b1b"/><rect x="336" y="68" width="14" height="4" rx="2" fill="#fca5a5"/></g>
 <rect y="184" width="400" height="116" fill="url(#qg-fl)"/><rect y="184" width="400" height="4" fill="#0b0f14" opacity=".6"/>
 <g stroke="#ffffff" stroke-opacity=".06">${Array.from({ length: 11 }, (_, i) => `<line x1="${200 + (i - 5) * 30}" y1="188" x2="${200 + (i - 5) * 120}" y2="300"/>`).join("")}${[200, 220, 250, 290].map(y => `<line x1="0" y1="${y}" x2="400" y2="${y}"/>`).join("")}</g>
 <g stroke="#facc15" stroke-width="5" opacity=".7"><line x1="18" y1="290" x2="80" y2="214"/><line x1="382" y1="290" x2="320" y2="214"/></g>
 <path d="M168 0 L120 300 H280 L232 0Z" fill="url(#qg-spot)"/><rect x="170" y="0" width="60" height="7" rx="3" fill="#fff7d6"/>`;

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
  /* carro em 3D na garagem: o desenho de lado vira um "bloco" com profundidade (camadas em CSS 3D) e gira na plataforma */
  function car3D(c) {   // modelo 3D desenhado em canvas pelo car3d.js (o código antigo, em camadas CSS, fica como reserva)
    if (window.Car3D) return `<canvas class="qc3d" role="img" aria-label="Seu carro em 3D (arraste para girar)" data-car="${esc(JSON.stringify(c))}"></canvas>`;
    return car3Dcss(c);
  }
  function car3Dcss(c) {
    const m = QC_MODELS[c.model] || QC_MODELS.hatch, N = 34, dark = `<svg viewBox="0 0 200 100" class="qc-svg"><path d="${m.body}" fill="${c.body}"/>${m.bed ? `<path d="${m.bed}" fill="#111827"/>` : ""}${m.cage ? `<path d="${m.cage}" fill="none" stroke="${c.accent}" stroke-width="5"/>` : ""}</svg>`;
    const side = carSVG(c), lay = [];
    for (let i = 0; i < N; i++) { const f = i / (N - 1) - .5, edge = i === 0 || i === N - 1; lay.push(`<i class="qc3-l${edge ? " e" : ""}" style="transform:translateZ(calc(${f.toFixed(3)} * var(--dp)))${i === 0 ? " rotateY(180deg) scaleX(-1)" : ""};${edge ? "" : `filter:brightness(.6)`}">${edge ? side : dark}</i>`) }
    // pneus: discos empilhados perto de cada lado (a banda de rodagem)
    for (const wx of m.wx) for (const sd of [-1, 1]) for (let k = 1; k <= 4; k++) { const f = sd * (.5 - k * .035); lay.push(`<i class="qc3-w" style="left:${(wx - m.r) / 2}%;top:${(92 - 2 * m.r)}%;width:${m.r}%;transform:translateZ(calc(${f.toFixed(3)} * var(--dp)));background:${c.tire}"></i>`) }
    // frente e traseira (tampas nas pontas: farol, grade, para-choque, lanternas e placa)
    const E = { hatch: [[186, 52, 78], [16, 50, 78]], sport: [[196, 57, 78], [8, 58, 78]], pickup: [[192, 47, 80], [12, 47, 80]], buggy: [[182, 56, 72], [30, 52, 72]], kombi: [[190, 50, 78], [14, 28, 78]], monster: [[184, 38, 62], [20, 34, 62]] }[c.model] || [[186, 52, 78], [16, 50, 78]];
    const plate = `<span class="qc3-pl"><i>BRASIL</i>${esc((c.plate || "ENZOLA").slice(0, 7))}</span>`;
    const cap = ([x, t, b], front) => `<i class="qc3-cap ${front ? "f" : "b"}" style="left:${x / 2}%;top:${t}%;height:${b - t}%;--bd:${c.body};--ac:${c.accent};--nn:${c.neon || "transparent"};transform:rotateY(${front ? 90 : -90}deg) translateZ(2px)">${front
      ? `<span class="qc3-hl l"></span><span class="qc3-gr"></span><span class="qc3-hl r"></span>`
      : `<span class="qc3-tl l"></span><span class="qc3-rw"></span><span class="qc3-tl r"></span>`}<span class="qc3-bp"></span>${plate}</i>`;
    lay.push(cap(E[0], 1), cap(E[1], 0));
    // para-brisa e vidro traseiro (para a cabine não parecer "fatiada" de frente/de trás)
    const W = { hatch: [[144, 23, 52], [62, 23, 50]], sport: [[154, 31, 57], [86, 31, 56]], pickup: [[107, 22, 46], [62, 22, 46]], kombi: [[176, 24, 56], [16, 24, 30]], monster: [[138, 12, 38], [74, 12, 34]] }[c.model];
    // teto, para-brisa e vidro traseiro inclinados (seguindo o desenho) e capô/porta-malas: fecham o bloco
    const G = { hatch: [[124, 23, 150, 46], [90, 23, 56, 46]], sport: [[138, 31, 160, 46], [112, 31, 72, 52]], pickup: [[100, 22, 112, 46], [70, 22, 40, 46]], kombi: [[150, 24, 184, 56], [26, 24, 14, 32]], monster: [[122, 12, 146, 33], [82, 12, 58, 32]] }[c.model];
    const plane = (x1, y1, x2, y2, bg, cls = "qc3-top", up = 2) => { const dx = (x2 - x1) * .5, dy = (y2 - y1) * .5, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 180 / Math.PI, cx = (x1 + x2) * .25, cy = (y1 + y2) * .25;
      return `<i class="${cls}" style="left:calc(${(cx - L / 2).toFixed(2)}cqw);width:${L.toFixed(2)}cqw;top:calc(${cy.toFixed(2)}cqw - var(--dp) / 2);background:${bg};transform:rotateZ(${a.toFixed(1)}deg) rotateX(90deg) translateZ(${up}px)"></i>` };
    const glassBg = `linear-gradient(90deg,${c.body} 0 6%,color-mix(in srgb,${c.tint} 75%,#fff) 6% 94%,${c.body} 94%)`;
    if (G) {
      const [F, B] = G;
      lay.push(plane(B[0], B[1], F[0], F[1], c.roof || c.body), plane(F[0], F[1], F[2], F[3], glassBg, "qc3-top qc3-gl", 3), plane(B[2], B[3], B[0], B[1], glassBg, "qc3-top qc3-gl", 3),
        plane(F[2], F[3], E[0][0], E[0][1], c.body), plane(E[1][0], E[1][1], B[2], B[3], c.body));
    } else lay.push(plane(E[1][0], E[1][1], E[0][0], E[0][1], c.body));
    return `<div class="qc3"><div class="qc3-r">${lay.join("")}</div></div>`;
  }
  function carImages(c) {
    const m = QC_MODELS[c.model] || QC_MODELS.hatch;
    return { body: `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" width="400" height="200">${carBody(c, { neon: false })}</svg>`, wheel: `<svg viewBox="${-m.r} ${-m.r} ${m.r * 2} ${m.r * 2}" xmlns="http://www.w3.org/2000/svg" width="${m.r * 8}" height="${m.r * 8}">${wheelSVG(c, m.r)}</svg>`, m };
  }

  /* ---------- Garagem ---------- */
  let qcTab = "model", qcInk = "r", qcPaint = false, qcPart = "body";
  const QC_TABS = [["model", "🚗", "Modelo"], ["color", "🎨", "Pintura"], ["wheel", "🛞", "Rodas"], ["art", "✏️", "Arte"], ["extra", "✨", "Extras"], ["up", "🔧", "Upgrades"]];
  const QC_PARTS = [["body", "Carroceria"], ["roof", "Teto"], ["accent", "Detalhes"], ["tint", "Vidros"]];
  const QC_TINTS = ["#7dd3fc", "#0f172a", "#334155", "#fca5a5", "#bef264", "#c4b5fd", "#fde68a", "#f0abfc"];
  const QC_TIRES = ["#1f2937", "#0b0f14", "#7c2d12", "#f1f5f9", "#1e3a8a", "#14532d", "#7f1d1d", "#4c1d95"];
  const qcUpSum = c => Object.values(c.up).reduce((a, b) => a + (b || 0), 0);
  function qcScene() {
    const c = qcCar(), m = QC_MODELS[c.model];
    return `${ptBg("garage")}<div class="qc-stage" id="qc-stage">
      <div class="qc-carw"><div class="qc-plat" id="qc-plat" style="--glow:${c.neon || c.accent}"><i></i></div><div class="qc-car" id="qc-car">${car3D(c)}</div></div>
      <div class="qc-plate" id="qc-plate"><small>BRASIL</small><b>${esc(c.plate || "ENZOLA")}</b></div></div>
      <div class="qc-name" id="qc-name"><b>${m.e} ${m.n}</b><small>🔧 ${qcUpSum(c)}/20 upgrades</small></div>
      <div class="pt-say" id="pt-say" style="display:none"></div><div class="qc-coins" id="qc-coins" title="Moedas do carro">🪙 <b>${c.coins}</b></div><div class="pt-fx" id="pt-fx"></div>`;
  }
  function qcRefresh() {
    const c = qcCar(), m = QC_MODELS[c.model], el = $("#qc-car"); if (el) el.innerHTML = car3D(c);
    const p = $("#qc-plate"); if (p) p.querySelector("b").textContent = c.plate || "ENZOLA";
    const k = $("#qc-coins"); if (k) k.innerHTML = `🪙 <b>${c.coins}</b>`;
    const n = $("#qc-name"); if (n) n.innerHTML = `<b>${m.e} ${m.n}</b><small>🔧 ${qcUpSum(c)}/20 upgrades</small>`;
    const pl = $("#qc-plat"); if (pl) pl.style.setProperty("--glow", c.neon || c.accent);
  }
  function qcPop() { const el = $("#qc-car"); if (!el) return; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop") }
  /* peças da interface */
  const mini = (c, extra) => carSVG({ ...c, ...extra, neon: "" }, { cls: "qc-svg" });
  const tile = (act, prev, label, on, price, cls = "") => `<button class="qc-tile${on ? " on" : ""}${price ? " lock" : ""} ${cls}" data-qc="${act}"><span class="qc-tp">${prev}</span><small>${label}</small>${price ? `<em>🪙 ${price}</em>` : on ? `<em class="ok">✓</em>` : ""}</button>`;
  const swatches = (list, act, cur) => list.map(x => `<button class="qc-sw${cur === x ? " on" : ""}" style="--c:${x}" data-qc="${act}:${x}" aria-label="Cor ${x}"></button>`).join("");
  const custom = (key, cur) => `<label class="qc-sw custom" title="Escolher outra cor"><input type="color" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : "#ff0000"}" data-qcc="${key}"><span>+</span></label>`;
  const wheelPrev = (c, w) => `<svg viewBox="-20 -20 40 40" class="qc-wp">${wheelSVG({ ...c, wheel: w }, 18)}</svg>`;
  const sec = (title, body, note) => `<section class="qc-card"><header><h4>${title}</h4>${note ? `<small>${note}</small>` : ""}</header>${body}</section>`;
  function qcTrayHTML() {
    const c = qcCar(), t = qcTab;
    const tabs = `<div class="qc-tabs" role="tablist">${QC_TABS.map(([id, e, n]) => `<button class="${t === id ? "on" : ""}" data-qc="tab:${id}" role="tab" aria-selected="${t === id}"><span>${e}</span><small>${n}</small></button>`).join("")}</div>`;
    let b = "";
    if (t === "model") b = sec("Escolha o modelo", `<div class="qc-tiles big">${Object.entries(QC_MODELS).map(([id, m]) => tile(`model:${id}`, mini(c, { model: id }), m.n, c.model === id, c.own[id] ? 0 : m.price)).join("")}</div>`, "Compre com as 🪙 do carro");
    else if (t === "color") {
      const cur = c[qcPart], list = qcPart === "tint" ? QC_TINTS : QC_COLORS;
      b = sec("Cores", `<div class="qc-seg">${QC_PARTS.map(([id, n]) => `<button class="${qcPart === id ? "on" : ""}" data-qc="part:${id}"><i style="background:${c[id]}"></i>${n}</button>`).join("")}</div>
          <div class="qc-sws">${qcPart === "roof" ? `<button class="qc-sw same${c.roof === c.body ? " on" : ""}" data-qc="col:same" title="Igual à carroceria">=</button>` : ""}${swatches(list, "col", cur)}${qcPart === "tint" ? "" : custom(qcPart, cur)}</div>`)
        + sec("Estilo da pintura", `<div class="qc-tiles">${QC_PAINTS.map(([id, n]) => tile(`paint:${id}`, mini(c, { paint: id, art: "" }), n, c.paint === id)).join("")}</div>`, "Usa a cor dos detalhes");
    }
    else if (t === "wheel") b = sec("Rodas", `<div class="qc-tiles wheels">${QC_WHEELS.map(([id, n]) => tile(`wheel:${id}`, wheelPrev(c, id), n, c.wheel === id)).join("")}</div>`)
      + sec("Cor da roda", `<div class="qc-sws">${swatches(QC_COLORS, "rim", c.rim)}${custom("rim", c.rim)}</div>`)
      + sec("Pneu", `<div class="qc-sws">${swatches(QC_TIRES, "tire", c.tire)}</div>`);
    else if (t === "art") {
      const cur = qcArtCells(c.art), pal = QC_PALK.map(k => `<button class="qc-sw${qcInk === k ? " on" : ""}" style="--c:${QC_PAL[k]}" data-qc="ink:${k}" aria-label="Tinta"></button>`).join("") + `<button class="qc-sw eraser${qcInk === "." ? " on" : ""}" data-qc="ink:." title="Borracha">⌫</button>`;
      const pv = rows => `<span class="qc-px">${qcArtFromRows(rows).split("").map(ch => `<i${QC_PAL[ch] ? ` style="background:${QC_PAL[ch]}"` : ""}></i>`).join("")}</span>`;
      b = sec("Desenhe sua arte", `<div class="qc-art"><div><div class="qc-grid" id="qc-grid">${Array.from({ length: 128 }, (_, i) => { const col = QC_PAL[cur[i]]; return `<i data-cell="${i}"${col ? ` style="background:${col}"` : ""}></i>` }).join("")}</div>
          <div class="qc-tools"><button class="${c.artOn ? "on" : ""}" data-qc="artOn">${c.artOn ? "👁 Visível" : "🚫 Oculta"}</button><button data-qc="artFlip">↔ Espelhar</button><button data-qc="artClear">🗑 Limpar</button></div></div>
          <div><p class="qc-note">Tinta</p><div class="qc-sws sm">${pal}</div></div></div>`, "Arraste o dedo na grade · vai para a lateral do carro")
        + sec("Prontas", `<div class="qc-tiles arts">${Object.keys(QC_ARTS).map(k => tile(`art:${k}`, pv(QC_ARTS[k]), ({ estrela: "Estrela", raio: "Raio", chama: "Chama", caveira: "Caveira", xadrez: "Xadrez", coracao: "Coração", hipopo: "Hipopótamo", numero: "Número 7" })[k], c.art === qcArtFromRows(QC_ARTS[k]))).join("")}</div>`);
    }
    else if (t === "extra") {
      const neonPrev = col => `<span class="qc-neon" style="--n:${col || "transparent"}">${col ? "" : "🚫"}</span>`;
      const TR = { none: "🚫", smoke: "💨", fire: "🔥", bubbles: "🫧", rainbow: "🌈", stars: "⭐" };
      b = sec("Aerofólio", `<div class="qc-tiles">${["Nenhum", "Pequeno", "Esportivo", "Gigante"].map((n, i) => tile(`spoiler:${i}`, mini(c, { spoiler: i }), n, c.spoiler === i)).join("")}</div>`)
        + sec("No teto", `<div class="qc-tiles">${QC_ROOF.map(([id, n]) => tile(`roofItem:${id}`, mini(c, { roofItem: id }), n, c.roofItem === id)).join("")}</div>`)
        + sec("Neon embaixo", `<div class="qc-tiles sm">${QC_NEON.map(([id, n, p]) => tile(`neon:${id}`, neonPrev(id), n, c.neon === id, p && !c.own["neon" + id] ? p : 0)).join("")}</div>`, "Aparece no jogo também")
        + sec("Rastro no Enzola Car", `<div class="qc-tiles sm">${QC_TRAIL.map(([id, n, p]) => tile(`trail:${id}`, `<span class="qc-emo">${TR[id]}</span>`, n, c.trail === id, p && !c.own["trail" + id] ? p : 0)).join("")}</div>`)
        + sec("Placa", `<label class="qc-plt"><small>BRASIL</small><input id="qc-plate-i" maxlength="8" value="${esc(c.plate || "")}" placeholder="ENZOLA" autocomplete="off" aria-label="Texto da placa"></label>`, "Até 8 letras ou números");
    }
    else {
      const P = (k, base, per) => Math.round((base + per * (c.up[k] || 0)) * 100);
      b = sec("Upgrades", `<div class="qc-ups">${QC_UP.map(([k, n, e, d]) => { const lv = c.up[k] || 0, cost = QC_UPCOST[lv + 1]; return `<div class="qc-up"><span class="qc-ue">${e}</span><div><b>${n} <small class="qc-lv">nível ${lv}/4</small></b><small>${d}</small><div class="qc-lvl">${[1, 2, 3, 4].map(i => `<i class="${i <= lv ? "on" : ""}"></i>`).join("")}</div></div>${lv >= 4 ? `<span class="qc-max">MÁX</span>` : `<button class="qc-buy${c.coins >= cost ? "" : " no"}" data-qc="up:${k}">🪙 ${cost}</button>`}</div>` }).join("")}</div>`, "Ganhe 🪙 no Enzola Car e no pênalti do Quintal");
    }
    return `${tabs}<div class="qc-body">${b}</div><div class="qc-cta"><button class="qc-go" data-qc="play">🏁 Acelerar no Enzola Car</button><button class="qc-rnd" data-qc="random" title="Visual aleatório" aria-label="Visual aleatório">🎲</button></div>`;
  }
  function qcBuy(cost, key) {
    const c = qcCar(); if (c.coins < cost) { toast(`Faltam ${cost - c.coins} 🪙. Jogue Enzola Car ou o pênalti para ganhar.`); return false }
    c.coins -= cost; if (key) c.own[key] = 1; ptSave(); return true;
  }
  function qcTrayRender() { const t = $("#pt-tray"); if (!t || ptRoom !== "garage") return; const y = t.querySelector(".qc-body") ? t.querySelector(".qc-body").scrollTop : 0; t.innerHTML = ptTray(); const b = t.querySelector(".qc-body"); if (b) b.scrollTop = y }
  function qcAct(a, v) {
    const c = qcCar(), done = (sync, pop) => { ptSave(sync); qcRefresh(); qcTrayRender(); if (pop) qcPop() };
    if (a === "tab") { qcTab = v; qcTrayRender(); return }
    if (a === "part") { qcPart = v; qcTrayRender(); return }
    if (a === "model") { const m = QC_MODELS[v]; if (!c.own[v]) { if (!qcBuy(m.price, v)) return; toast(`🚗 ${m.n} é seu!`) } c.model = v; return done(true, 1) }
    if (a === "col") { if (v === "same") c.roof = c.body; else { const same = c.roof === c.body; c[qcPart] = v; if (qcPart === "body" && same) c.roof = v } return done(false) }
    if (a === "rim" || a === "tire") { c[a] = v; return done(false) }
    if (a === "paint" || a === "wheel" || a === "roofItem") { c[a] = v; return done(false, 1) }
    if (a === "spoiler") { c.spoiler = +v; return done(false, 1) }
    if (a === "neon") { const p = (QC_NEON.find(x => x[0] === v) || [0, 0, 0])[2]; if (p && !c.own["neon" + v] && !qcBuy(p, "neon" + v)) return; c.neon = v; return done(true, 1) }
    if (a === "trail") { const p = (QC_TRAIL.find(x => x[0] === v) || [0, 0, 0])[2]; if (p && !c.own["trail" + v] && !qcBuy(p, "trail" + v)) return; c.trail = v; return done(true) }
    if (a === "ink") { qcInk = v; qcTrayRender(); return }
    if (a === "artOn") { c.artOn = !c.artOn; return done(false) }
    if (a === "artClear") { c.art = ""; return done(false) }
    if (a === "artFlip") { const s = qcArtCells(c.art); let o = ""; for (let r = 0; r < 8; r++) o += s.slice(r * 16, r * 16 + 16).split("").reverse().join(""); c.art = o; c.artOn = true; return done(false) }
    if (a === "art") { c.art = qcArtFromRows(QC_ARTS[v]); c.artOn = true; return done(false, 1) }
    if (a === "up") { const lv = c.up[v] || 0; if (lv >= 4) return; if (!qcBuy(QC_UPCOST[lv + 1])) return; c.up[v] = lv + 1; toast("🔧 Upgrade instalado!"); return done(true, 1) }
    if (a === "random") { const own = Object.keys(c.own).filter(k => QC_MODELS[k]), rc = () => QC_COLORS[Math.floor(Math.random() * QC_COLORS.length)]; c.model = own[Math.floor(Math.random() * own.length)]; c.body = rc(); c.roof = Math.random() < .5 ? c.body : rc(); c.accent = rc(); c.paint = QC_PAINTS[Math.floor(Math.random() * QC_PAINTS.length)][0]; c.wheel = QC_WHEELS[Math.floor(Math.random() * QC_WHEELS.length)][0]; c.rim = rc(); c.spoiler = Math.floor(Math.random() * 4); return done(true, 1) }
    if (a === "play") { if (typeof hubGo === "function") hubGo("car") }
  }
  function qcPaintCell(i) {
    const c = qcCar(), s = qcArtCells(c.art).split(""); if (s[i] === qcInk) return; s[i] = qcInk; c.art = s.join(""); c.artOn = true;
    const el = document.querySelector(`#qc-grid [data-cell="${i}"]`); if (el) el.style.background = QC_PAL[qcInk] || "";
    qcRefresh();
  }

  /* ---------- sons do pênalti (gerados no navegador, sem arquivos) ---------- */
  let qyAc = null; const qySndOn = () => lsGet("qy-snd") !== 0;
  function qyCtx() { if (!qySndOn()) return null; try { if (!qyAc) { const AC = window.AudioContext || window.webkitAudioContext; qyAc = AC ? new AC() : null } if (qyAc && qyAc.state === "suspended") qyAc.resume() } catch (e) { qyAc = null } return qyAc }
  function qyNoise(ac, dur) { const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s }
  function qyTone(ac, t, f0, f1, dur, type, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .05) }
  function qyCrowd(ac, t, dur, peak, fc, down) {   // torcida: ruído filtrado que cresce e some
    const n = qyNoise(ac, dur), bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = "bandpass"; bp.frequency.setValueAtTime(fc, t); bp.Q.value = .7; if (down) bp.frequency.exponentialRampToValueAtTime(fc * .45, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + dur * .18); g.gain.setValueAtTime(peak, t + dur * .45); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    n.connect(bp).connect(g).connect(ac.destination); n.start(t); n.stop(t + dur);
  }
  function qySnd(kind) {
    const ac = qyCtx(); if (!ac) return; const t = ac.currentTime + .01;
    if (kind === "kick") { qyTone(ac, t, 150, 45, .16, "sine", .55); const n = qyNoise(ac, .05), hp = ac.createBiquadFilter(), g = ac.createGain(); hp.type = "highpass"; hp.frequency.value = 1500; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); n.connect(hp).connect(g).connect(ac.destination); n.start(t); n.stop(t + .06) }
    else if (kind === "goal") {
      const n = qyNoise(ac, .12), bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = "bandpass"; bp.frequency.value = 600; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); n.connect(bp).connect(g).connect(ac.destination); n.start(t); n.stop(t + .13);   // bola na rede
      qyCrowd(ac, t + .05, 2.4, .5, 1100); qyCrowd(ac, t + .1, 2.2, .3, 2300);
      [[523, 0], [659, .12], [784, .24], [1047, .38]].forEach(([f, d]) => { qyTone(ac, t + .15 + d, f, f, d === .38 ? .55 : .16, "square", .09); qyTone(ac, t + .15 + d, f / 2, f / 2, d === .38 ? .55 : .16, "triangle", .12) });   // fanfarra
      qyTone(ac, t + .9, 2400, 2600, .18, "sine", .05); qyTone(ac, t + 1.1, 2500, 2400, .22, "sine", .05);   // assovio
    }
    else if (kind === "save") {
      qyTone(ac, t, 220, 90, .14, "triangle", .5); const n = qyNoise(ac, .08), lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = "lowpass"; lp.frequency.value = 900; g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.001, t + .08); n.connect(lp).connect(g).connect(ac.destination); n.start(t); n.stop(t + .09);   // luva na bola
      qyCrowd(ac, t + .08, 1.4, .32, 700, 1);   // "ôôôh" da torcida
      qyTone(ac, t + .2, 392, 392, .18, "square", .07); qyTone(ac, t + .38, 311, 311, .3, "square", .07);   // "que pena"
    }
    else if (kind === "end") { [[523, 0], [659, .14], [784, .28], [1047, .42], [1319, .56]].forEach(([f, d]) => qyTone(ac, t + d, f, f, .2, "triangle", .14)); qyCrowd(ac, t, 1.6, .25, 1400) }
    else if (kind === "whistle") { qyTone(ac, t, 2600, 2750, .3, "sine", .07); qyTone(ac, t + .34, 2600, 2700, .5, "sine", .07) }
  }

  /* ---------- Quintal: pênalti (câmera atrás da bola, o Enzola no gol) ---------- */
  const qy = { n: 0, g: 0, streak: 0, busy: false, done: false, res: [] };
  const QY_ROUND = 5;
  const qyBest = () => (pt && pt.qyBest) || 0;
  function qyGoal() {
    return `<svg class="qy-pitch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2" vector-effect="non-scaling-stroke">
        <line x1="-200" y1="0" x2="300" y2="0" vector-effect="non-scaling-stroke"/><path d="M-12 0 L-24 30 L124 30 L112 0" vector-effect="non-scaling-stroke"/><path d="M-60 0 L-110 100 M160 0 L210 100" vector-effect="non-scaling-stroke"/><path d="M28 100 Q50 86 72 100" vector-effect="non-scaling-stroke"/></g></svg>
      <div class="qy-goal" id="qy-goal" aria-hidden="true"><div class="qy-net" id="qy-net"></div><i class="qy-post l"></i><i class="qy-post r"></i><i class="qy-bar"></i></div>
      <div class="qy-zones" id="qy-zones">${Array.from({ length: 6 }, (_, i) => `<button class="qy-z" data-qy="shoot:${i}" aria-label="Chutar no canto ${["superior esquerdo", "superior do meio", "superior direito", "inferior esquerdo", "inferior do meio", "inferior direito"][i]}"><i></i></button>`).join("")}</div>
      <div class="qy-spot"></div><div class="qy-bsh" id="qy-bsh"></div><div class="qy-ball" id="qy-ball">⚽</div>
      <div class="qy-sb" id="qy-sb"></div><div class="qy-msg" id="qy-msg"></div>`;
  }
  function qyHud() {
    const h = $("#qy-sb"); if (!h) return;
    h.innerHTML = `<span class="qy-lbl">PÊNALTIS</span><span class="qy-dots">${Array.from({ length: QY_ROUND }, (_, i) => { const r = qy.res[i]; return `<i class="${r === 1 ? "g" : r === 0 ? "s" : i === qy.n && !qy.done ? "cur" : ""}">${r === 1 ? "✓" : r === 0 ? "✕" : ""}</i>` }).join("")}</span><b class="qy-sc">${qy.g}</b>${qy.streak > 1 ? `<span class="qy-fire">🔥${qy.streak}</span>` : ""}`;
  }
  function qyReset() {
    qy.n = 0; qy.g = 0; qy.streak = 0; qy.busy = false; qy.done = false; qy.res = [];
    const b = $("#qy-ball"); if (b) { b.getAnimations().forEach(a => a.cancel()); b.style.cssText = "" }
    const s = $("#qy-bsh"); if (s) s.style.cssText = "";
    const hw = document.querySelector(".pt-hipw"); if (hw) { hw.style.transform = ""; hw.classList.remove("qy-dive") }
    const m = $("#qy-msg"); if (m) { m.className = "qy-msg"; m.innerHTML = "" }
    const z = $("#qy-zones"); if (z) z.classList.remove("off");
    qyHud();
  }
  function qyShoot(z) {
    if (qy.busy || qy.done || !pt) return; if (!ptAwake()) return;
    if (pt.en < 8) { ptSay("Tô cansado! 😮‍💨", 1800); toast("O Enzola está cansado. Coloque-o para dormir."); return }
    const st = $("#pt-stage"), b = $("#qy-ball"), sh = $("#qy-bsh"), hw = document.querySelector(".pt-hipw"), gl = $("#qy-goal"); if (!st || !b || !hw || !gl) return;
    qy.busy = true; const zs = $("#qy-zones"); if (zs) zs.classList.add("off");
    const sr = st.getBoundingClientRect(), gr = gl.getBoundingClientRect(), col = z % 3, row = Math.floor(z / 3);
    let kz = Math.floor(Math.random() * 6); if (Math.random() < Math.min(.42, qy.streak * .08)) kz = z;   // em sequência, o goleiro fica mais esperto
    const kc = kz % 3, kr = Math.floor(kz / 3);
    const saved = kz === z || (kr === row && Math.abs(kc - col) === 1 && Math.random() < .3);
    const gx = gr.left - sr.left, gy = gr.top - sr.top;
    const tx = gx + gr.width * (col * .34 + .16), ty = gy + gr.height * (row ? .72 : .28);
    const kx = gx + gr.width * (kc * .34 + .16), ky = gy + gr.height * (kr ? .7 : .34);
    const fx = saved ? (tx + kx) / 2 : tx, fy = saved ? Math.min(ty, ky) : ty;
    const bx = sr.width * .5, by = sr.height * .87, peak = Math.min(by, fy) - sr.height * (row ? .08 : .16);
    const path = [{ left: bx + "px", top: by + "px", transform: "translate(-50%,-50%) scale(1) rotate(0)" }, { left: (bx + fx) / 2 + "px", top: peak + "px", transform: "translate(-50%,-50%) scale(.72) rotate(300deg)", offset: .5 }, { left: fx + "px", top: fy + "px", transform: "translate(-50%,-50%) scale(.48) rotate(620deg)" }];
    qySnd("kick"); b.getAnimations().forEach(a => a.cancel());
    b.animate(path, { duration: 520, easing: "cubic-bezier(.25,.6,.35,1)", fill: "forwards" });
    if (sh) sh.animate([{ opacity: .45, transform: "translate(-50%,-50%) scale(1)" }, { opacity: 0, transform: "translate(-50%,-50%) scale(.4)" }], { duration: 300, fill: "forwards" });
    // o goleiro mergulha
    const dx = (kc - 1) * gr.width * .3, dy = kr ? 0 : -gr.height * .32, rot = (kc - 1) * (kr ? 70 : 42);
    setTimeout(() => { hw.classList.add("qy-dive"); hw.style.transform = `translateX(calc(-50% + ${dx}px)) translateY(${dy}px) rotate(${rot}deg)${kc === 1 && kr ? " scaleY(.86)" : ""}` }, 90);
    setTimeout(() => {
      if (!$("#qy-ball")) { qy.busy = false; return }
      const msg = $("#qy-msg"); qy.res[qy.n] = saved ? 0 : 1; qy.n++;
      if (saved) {
        qy.streak = 0; qySnd("save"); ptSay("Defendi! 🧤", 1400); ptFx("🧤");
        if (msg) { msg.className = "qy-msg on bad"; msg.innerHTML = "<b>DEFENDEU!</b>" }
        b.animate([{ left: fx + "px", top: fy + "px", transform: "translate(-50%,-50%) scale(.48)" }, { left: fx + (col - 1 || 1) * sr.width * .22 + "px", top: sr.height * .8 + "px", transform: "translate(-50%,-50%) scale(.8) rotate(-200deg)" }], { duration: 420, easing: "ease-out", fill: "forwards" });
      } else {
        qy.g++; qy.streak++; qySnd("goal"); ptFx("🎉"); ptSay(["Ah, não! 😩", "Que golaço!", "Nem vi a bola!"][Math.floor(Math.random() * 3)], 1500);
        const net = $("#qy-net"); if (net) { net.style.setProperty("--hx", (col * 34 + 16) + "%"); net.style.setProperty("--hy", (row ? 72 : 28) + "%"); net.classList.remove("hit"); void net.offsetWidth; net.classList.add("hit") }
        if (msg) { msg.className = "qy-msg on goal"; msg.innerHTML = `<b>GOOOL!</b>${qy.streak > 1 ? `<small>${qy.streak} seguidos 🔥</small>` : ""}` }
        qcCar().coins += 5; ptGain(2);
      }
      pt.fun = Math.min(100, pt.fun + 2); qyHud();
      setTimeout(() => {
        const mm = $("#qy-msg"); if (mm && !qy.done) mm.className = "qy-msg";
        hw.style.transform = ""; setTimeout(() => hw.classList.remove("qy-dive"), 400);
        const bb = $("#qy-ball"); if (bb) bb.getAnimations().forEach(a => a.cancel());
        const s2 = $("#qy-bsh"); if (s2) s2.getAnimations().forEach(a => a.cancel());
        if (qy.n >= QY_ROUND) qyEnd(); else { qy.busy = false; const z2 = $("#qy-zones"); if (z2) z2.classList.remove("off") }
      }, 900);
    }, 540);
  }
  function qyEnd() {
    qy.done = true; qy.busy = false; const rec = qy.g > qyBest(); if (rec) pt.qyBest = qy.g;
    AK.add("gol", qy.g); ptCuida("bola"); pt.qyGoals = (pt.qyGoals || 0) + qy.g; pt.qyRounds = (pt.qyRounds || 0) + 1;
    pt.en = Math.max(0, pt.en - 8); pt.fun = Math.min(100, pt.fun + 8); const bonus = qy.g === QY_ROUND ? 25 : 0; if (bonus) qcCar().coins += bonus; ptGain(qy.g === QY_ROUND ? 10 : 3); ptSave(); ptBars();
    setTimeout(() => qySnd(qy.g >= 3 ? "end" : "whistle"), 250);
    const coins = qy.g * 5 + bonus, stars = qy.g >= 5 ? 3 : qy.g >= 3 ? 2 : qy.g >= 1 ? 1 : 0;
    const m = $("#qy-msg"); if (m) { m.className = "qy-msg on end"; m.innerHTML = `<div class="qy-card"><div class="qy-stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? "on" : ""}">★</span>`).join("")}</div><b>${qy.g === QY_ROUND ? "Perfeito!" : qy.g >= 3 ? "Boa, artilheiro!" : qy.g ? "Quase lá!" : "O Enzola fechou o gol!"}</b><p>${qy.g} de ${QY_ROUND} gols${rec && qy.g ? " · <em>novo recorde</em>" : ""}</p><p class="qy-coins">+${coins} 🪙 para o carro</p><button class="btn" data-qy="again">⚽ Bater de novo</button></div>` }
    qyHud(); ptRoomTray();
  }
  const qyTrayHTML = () => `<div class="qy-tray"><p class="pt-hint">Toque num canto do gol para chutar. O ${esc((pt && pt.name) || "Enzola")} é o goleiro e fica mais esperto quando você acerta seguido. Cada gol vale <b>+5 🪙</b> para o carro.</p>
      <div class="qy-stats"><div><span>Recorde</span><b>${qyBest()}/${QY_ROUND}</b></div><div><span>Gols no total</span><b>${(pt && pt.qyGoals) || 0}</b></div><div><span>Moedas do carro</span><b>🪙 ${qcCar().coins}</b></div></div>
      <div class="pt-tools"><button data-qy="again">🔁 Nova rodada</button><button data-qy="snd" aria-pressed="${qySndOn()}">${qySndOn() ? "🔊 Som" : "🔇 Sem som"}</button><button data-qc="play">🏁 Enzola Car</button><button data-pt="room:garage">🚗 Garagem</button></div></div>`;

  /* ---------- liga tudo ao pet.js ---------- */
  const _scene = ptScene, _tray = ptTray, _go = ptGoRoom, _render = ptRender;
  ptScene = function () { if (ptRoom === "garage") return qcScene(); const s = _scene(); return ptRoom === "yard" ? s + qyGoal() : s };
  ptTray = function () { if (ptRoom === "garage") return qcTrayHTML(); if (ptRoom === "yard") return qyTrayHTML(); return _tray() };
  ptGoRoom = function (r) { _go(r); if (r === "yard") qyReset(); if (r === "garage") qcRefresh() };
  ptRender = function () { _render(); if (ptRoom === "yard") qyReset() };
  document.addEventListener("click", e => {
    const root = $("#pt-root"); if (!root || !pt) return;
    const q = e.target.closest("[data-qc]"); if (q && root.contains(q)) { const [a, ...v] = q.dataset.qc.split(":"); qcAct(a, v.join(":")); return }
    const y = e.target.closest("[data-qy]"); if (y && root.contains(y)) { const [a, v] = y.dataset.qy.split(":"); if (a === "shoot") qyShoot(+v); else if (a === "snd") { lsSet("qy-snd", qySndOn() ? 0 : 1); ptRoomTray(); if (qySndOn()) qySnd("kick") } else if (a === "again") { qyReset(); ptRoomTray() } }
  });
  document.addEventListener("input", e => {
    const t = e.target; if (!pt || !t) return;
    if (t.dataset && t.dataset.qcc) { const c = qcCar(); c[t.dataset.qcc] = t.value; ptSave(); qcRefresh() }
    else if (t.id === "qc-plate-i") { const c = qcCar(); c.plate = t.value.toUpperCase().replace(/[^A-Z0-9 -]/g, "").slice(0, 8); ptSave(); const p = $("#qc-plate"); if (p) p.textContent = c.plate || "ENZOLA" }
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

  window.QC = { car: qcCar, svg: carSVG, car3D, images: carImages, models: QC_MODELS, up: QC_UP, trails: QC_TRAIL };
})();
