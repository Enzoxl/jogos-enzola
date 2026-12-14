/* Jogos Enzola — Montador de PC: desenhos realistas das peças, simulação animada da montagem e tempo estimado.
   Complementa pc.js (sobrescreve pcThumb e pcRig e oferece pcaPanel/pcaOrc). */
const PCA_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="pg-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".45" stop-color="#b9c0cc"/><stop offset="1" stop-color="#7d8594"/></linearGradient>
<linearGradient id="pg-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".5" stop-color="#d9a52e"/><stop offset="1" stop-color="#8e6416"/></linearGradient>
<linearGradient id="pg-pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26303c"/><stop offset="1" stop-color="#12171e"/></linearGradient>
<linearGradient id="pg-pcbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f6b4b"/><stop offset="1" stop-color="#0d3626"/></linearGradient>
<linearGradient id="pg-shroud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a414d"/><stop offset=".5" stop-color="#1c2027"/><stop offset="1" stop-color="#0d0f13"/></linearGradient>
<linearGradient id="pg-sink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7482"/><stop offset="1" stop-color="#2b3039"/></linearGradient>
<linearGradient id="pg-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".02"/><stop offset=".7" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="pg-case" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a303a"/><stop offset=".5" stop-color="#14181e"/><stop offset="1" stop-color="#232832"/></linearGradient>
<radialGradient id="pg-room" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1b2433"/><stop offset="1" stop-color="#090c12"/></radialGradient>
<linearGradient id="pg-rgb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff3b6b"/><stop offset=".33" stop-color="#ffb02e"/><stop offset=".66" stop-color="#2bd4ff"/><stop offset="1" stop-color="#b44bff"/></linearGradient>
<symbol id="pg-fan" viewBox="-20 -20 40 40"><circle r="19" fill="#0c0e12" stroke="#2b313b" stroke-width="1.2"/>
<g fill="#4a5262"><path d="M0 -3 C 6 -7 12 -14 9 -17 C 4 -18 -1 -10 0 -3Z"/><path id="pg-bl" d="M0 -3 C 6 -7 12 -14 9 -17 C 4 -18 -1 -10 0 -3Z" transform="rotate(60)"/><path d="M0 -3 C 6 -7 12 -14 9 -17 C 4 -18 -1 -10 0 -3Z" transform="rotate(120)"/><path d="M0 -3 C 6 -7 12 -14 9 -17 C 4 -18 -1 -10 0 -3Z" transform="rotate(180)"/><path d="M0 -3 C 6 -7 12 -14 9 -17 C 4 -18 -1 -10 0 -3Z" transform="rotate(240)"/><path d="M0 -3 C 6 -7 12 -14 9 -17 C 4 -18 -1 -10 0 -3Z" transform="rotate(300)"/></g>
<circle r="4.2" fill="#1a1e26" stroke="#6b7482" stroke-width=".8"/></symbol>
</defs></svg>`;
const PCA_BR = { a: "#e5252b", n: "#76b900", i: "#1a8cff", "-": "#8892a6" };
function pcaPart(cat, p) {
  const T = (x, y, s, sz = 9, c = "#fff", w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" font-weight="${w}" fill="${c}" font-family="Inter,Arial,sans-serif">${s}</text>`;
  let g = "";
  if (cat === "cpu") {
    const c = p.br === "a" ? "#f26b21" : "#1a8cff", fam = p.n.replace(/^(Ryzen|Core Ultra|Core)\s*/, "").split(" ").slice(0, 2).join(" ");
    g = `<rect x="30" y="8" width="60" height="60" rx="5" fill="url(#pg-gold)"/><rect x="33" y="11" width="54" height="54" rx="3" fill="#2a2f38"/>
      <rect x="37" y="15" width="46" height="46" rx="3" fill="url(#pg-metal)"/><rect x="37" y="15" width="46" height="6" rx="3" fill="${c}"/>
      <path d="M33 11 l9 0 l-9 9z" fill="#ffd36b"/>${T(60, 41, p.br === "a" ? "RYZEN" : p.soc === "1851" ? "ULTRA" : "CORE", 8.5, "#20252d", 800)}${T(60, 53, esc(fam), 8, "#3a4150", 700)}`;
  } else if (cat === "mobo") {
    const hi = p.p > 1500, ac = hi ? "#d9a52e" : "#6C93FF", at = p.ff === "ATX";
    g = `<rect x="14" y="${at ? 3 : 8}" width="92" height="${at ? 78 : 68}" rx="3" fill="url(#pg-pcb)" stroke="#39414e"/>
      <rect x="22" y="${at ? 12 : 16}" width="26" height="26" rx="2" fill="#0b0e13" stroke="#59606d"/><rect x="28" y="${at ? 18 : 22}" width="14" height="14" fill="#c7a244" opacity=".8"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${60 + i * 6}" y="${at ? 10 : 14}" width="3.4" height="30" rx="1" fill="#10141a" stroke="#4a5262" stroke-width=".6"/>`).join("")}
      <rect x="20" y="${at ? 45 : 48}" width="64" height="5" rx="2" fill="#0b0e13" stroke="#59606d"/><rect x="20" y="${at ? 56 : 56}" width="50" height="5" rx="2" fill="#0b0e13" stroke="#59606d"/>
      <rect x="22" y="${at ? 5 : 10}" width="30" height="4" rx="1" fill="url(#pg-sink)"/><rect x="82" y="${at ? 46 : 50}" width="20" height="20" rx="3" fill="url(#pg-sink)"/><rect x="84" y="${at ? 48 : 52}" width="16" height="3" fill="${ac}"/>
      <rect x="22" y="${at ? 66 : 60}" width="30" height="6" rx="2" fill="${ac}" opacity=".85"/>${at ? `<rect x="62" y="64" width="38" height="10" rx="2" fill="url(#pg-sink)"/>` : ""}`;
  } else if (cat === "ram") {
    const two = p.gb >= 32, c = p.mem === "DDR5" ? "#7c5cff" : "#2bd47a", one = y => `<rect x="10" y="${y}" width="100" height="19" rx="2" fill="url(#pg-sink)" stroke="#59606d" stroke-width=".6"/><rect x="10" y="${y}" width="100" height="4" rx="2" fill="${c}"/>
      <rect x="10" y="${y + 15}" width="100" height="4" fill="#1a1e26"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${44 + i * 6}" y="${y + 15}" width="2" height="4" fill="#c7a244"/>`).join("")}${T(30, y + 13, p.mem, 7, "#fff", 800)}`;
    g = two ? one(10) + one(42) + T(60, 78, p.gb + " GB", 9, "#c9d3ee") : one(26) + T(60, 64, p.gb + " GB", 9, "#c9d3ee");
  } else if (cat === "ssd" || cat === "ssd2") {
    if (p.kind === "NVMe") g = `<rect x="8" y="26" width="104" height="26" rx="3" fill="#0f1a14" stroke="#2c6f50"/><rect x="8" y="26" width="104" height="26" rx="3" fill="url(#pg-pcbg)" opacity=".7"/>
      ${[0, 1, 2].map(i => `<rect x="${34 + i * 26}" y="31" width="20" height="16" rx="1.5" fill="#12151a" stroke="#454d5a"/>`).join("")}<rect x="8" y="30" width="6" height="18" fill="url(#pg-gold)"/><circle cx="106" cy="39" r="3.4" fill="#0a0c10"/>${T(60, 66, p.gb >= 1000 ? p.gb / 1000 + " TB" : p.gb + " GB", 9, "#c9d3ee")}`;
    else if (p.kind === "SATA") g = `<rect x="16" y="14" width="88" height="52" rx="5" fill="url(#pg-metal)" stroke="#7d8594"/><rect x="28" y="26" width="64" height="26" rx="2" fill="#20252d"/>${T(60, 43, "SSD", 12, "#7ce0a8", 800)}<rect x="88" y="62" width="14" height="4" fill="url(#pg-gold)"/>`;
    else g = `<rect x="14" y="8" width="92" height="66" rx="5" fill="url(#pg-metal)" stroke="#7d8594"/><circle cx="46" cy="40" r="22" fill="#2b3039" stroke="#59606d"/><circle cx="46" cy="40" r="6" fill="url(#pg-metal)"/><path d="M46 40 L 78 24" stroke="#d6dbe6" stroke-width="3" stroke-linecap="round"/><circle cx="82" cy="62" r="3" fill="#59606d"/>${T(94, 32, "HD", 10, "#20252d", 800)}`;
  } else if (cat === "gpu") {
    if (p.id === "nogpu") { g = `<rect x="22" y="14" width="76" height="50" rx="6" fill="none" stroke="#6b7482" stroke-width="2" stroke-dasharray="5 4"/>${T(60, 44, "iGPU", 14, "#8892a6", 800)}`; }
    else { const c = PCA_BR[p.br], n = p.len > 290 ? 3 : 2, w = p.len > 290 ? 108 : 96;
      g = `<rect x="${60 - w / 2}" y="16" width="${w}" height="46" rx="5" fill="url(#pg-shroud)" stroke="#454d5a"/><rect x="${60 - w / 2}" y="16" width="${w}" height="4" rx="2" fill="${c}"/>
      <rect x="${60 - w / 2 + 3}" y="62" width="${w - 6}" height="5" fill="url(#pg-gold)"/>${Array.from({ length: n }, (_, i) => { const cx = 60 - w / 2 + 6 + (w - 12) / n * (i + .5), r = (w - 12) / n / 2 - 1; return `<use href="#pg-fan" x="${cx - r}" y="${41 - r}" width="${r * 2}" height="${r * 2}"/>` }).join("")}
      ${T(60, 11, esc(p.n.replace(/^(GeForce|Radeon|Intel)\s*/, "").split(" ").slice(0, 3).join(" ")), 8, c, 800)}`; }
  } else if (cat === "psu") {
    g = `<rect x="16" y="12" width="88" height="58" rx="5" fill="url(#pg-shroud)" stroke="#454d5a"/><circle cx="46" cy="41" r="22" fill="#0c0e12" stroke="#59606d"/><circle cx="46" cy="41" r="16" fill="none" stroke="#39414e" stroke-width="1.5"/><circle cx="46" cy="41" r="9" fill="none" stroke="#39414e" stroke-width="1.5"/><circle cx="46" cy="41" r="3" fill="#59606d"/>
      <rect x="76" y="20" width="22" height="42" rx="3" fill="#1c2027" stroke="#39414e"/>${T(87, 38, p.w, 10, "#ffd36b", 800)}${T(87, 49, "W", 7, "#c9d3ee")}<rect x="80" y="54" width="14" height="4" fill="#2bd47a"/>`;
  } else if (cat === "case") {
    g = `<rect x="34" y="4" width="52" height="76" rx="5" fill="url(#pg-case)" stroke="#454d5a"/>
      ${p.glass ? `<rect x="38" y="9" width="36" height="66" rx="3" fill="url(#pg-room)"/><rect x="38" y="9" width="36" height="66" rx="3" fill="url(#pg-glass)"/><rect x="42" y="50" width="26" height="6" fill="#4a5262"/><rect x="42" y="62" width="14" height="8" fill="#39414e"/>` : `<rect x="38" y="9" width="36" height="66" rx="3" fill="#10141a"/>${Array.from({ length: 12 }, (_, i) => `<rect x="40" y="${12 + i * 5.2}" width="32" height="2" fill="#2a303a"/>`).join("")}`}
      ${Array.from({ length: Math.min(3, p.fans) }, (_, i) => `<circle cx="80" cy="${20 + i * 22}" r="${p.glass ? 8 : 7}" fill="#0c0e12" stroke="${p.glass ? "url(#pg-rgb)" : "#59606d"}" stroke-width="2"/>`).join("")}`;
  } else if (cat === "cool") {
    if (p.kind === "box") g = `<rect x="32" y="12" width="56" height="56" rx="6" fill="url(#pg-sink)" stroke="#59606d"/><use href="#pg-fan" x="38" y="18" width="44" height="44"/>`;
    else if (/aio/.test(p.kind)) { const n = p.kind === "aio3" ? 3 : 2; g = `<rect x="${60 - n * 17}" y="10" width="${n * 34}" height="26" rx="4" fill="url(#pg-sink)" stroke="#59606d"/>${Array.from({ length: n }, (_, i) => `<use href="#pg-fan" x="${60 - n * 17 + 4 + i * 34}" y="14" width="26" height="26"/>`).join("")}
        <path d="M44 40 C 40 52 52 52 54 58 M76 40 C 80 52 68 52 66 58" fill="none" stroke="#1a1e26" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="64" r="11" fill="url(#pg-shroud)" stroke="url(#pg-rgb)" stroke-width="2.4"/><circle cx="60" cy="64" r="4" fill="#59606d"/>`; }
    else { const two = p.kind === "dual"; g = `<rect x="${two ? 18 : 28}" y="8" width="${two ? 84 : 64}" height="64" rx="4" fill="url(#pg-metal)" stroke="#7d8594"/>${Array.from({ length: two ? 18 : 13 }, (_, i) => `<line x1="${(two ? 22 : 32) + i * 4.4}" y1="10" x2="${(two ? 22 : 32) + i * 4.4}" y2="70" stroke="#6b7482" stroke-width=".9"/>`).join("")}<rect x="${two ? 56 : 46}" y="22" width="${two ? 8 : 28}" height="36" rx="3" fill="url(#pg-shroud)" opacity="${two ? 1 : 0}"/><use href="#pg-fan" x="${two ? 42 : 38}" y="22" width="36" height="36"/>`; }
  }
  return `<svg viewBox="0 0 120 84" role="img" aria-hidden="true" class="pc-ps">${g}</svg>`;
}
/* ---------- o PC desenhado (montagem) ---------- */
function pcaCase(P, step) {
  const keys = pcaSteps(P).map(s => s.k), anim = step >= 0, cur = anim ? keys[Math.min(step, keys.length - 1)] : "";
  const vis = k => !anim || keys.indexOf(k) <= step && keys.indexOf(k) >= 0, isNew = k => anim && cur === k;
  const at = !P.mobo || P.mobo.ff === "ATX", mh = at ? 232 : 188, mw = at ? 168 : 150;
  const ghost = (sel, svg) => sel ? svg : anim ? "" : `<g opacity=".18" stroke-dasharray="4 3">${svg}</g>`;
  const grp = (k, on, inner, extra = "") => on ? `<g class="pcp${isNew(k) ? " new" : ""} ${extra}">${inner}</g>` : "";
  const mob = `<rect x="56" y="28" width="${mw}" height="${mh}" rx="4" fill="url(#pg-pcb)" stroke="#39414e"/>
    ${Array.from({ length: 7 }, (_, i) => `<path d="M${64 + i * 6} ${40 + i * 3} H ${120 + i * 7} V ${70 + i * 5}" fill="none" stroke="#2a3340" stroke-width="1"/>`).join("")}
    <rect x="62" y="34" width="40" height="8" rx="2" fill="url(#pg-sink)"/><rect x="62" y="44" width="8" height="40" rx="2" fill="url(#pg-sink)"/>
    <rect x="${56 + mw - 56}" y="${28 + mh - 50}" width="40" height="36" rx="4" fill="url(#pg-sink)" stroke="#59606d"/><rect x="${56 + mw - 50}" y="${28 + mh - 44}" width="28" height="4" fill="${P.mobo && P.mobo.p > 1500 ? "#d9a52e" : "#6C93FF"}"/>
    ${Array.from({ length: at ? 3 : 2 }, (_, i) => `<rect x="62" y="${at ? 150 + i * 36 : 130 + i * 30}" width="${mw - 30}" height="5" rx="2" fill="#0b0e13" stroke="#454d5a" stroke-width=".7"/>`).join("")}`;
  const sock = `<rect x="86" y="64" width="46" height="46" rx="3" fill="#0b0e13" stroke="#59606d"/><rect x="92" y="70" width="34" height="34" fill="url(#pg-gold)" stroke="#8e6416"/><rect x="95" y="73" width="28" height="28" fill="url(#pg-metal)"/>${P.cpu ? `<text x="109" y="91" text-anchor="middle" font-size="7" font-weight="800" fill="#20252d" font-family="Inter,Arial,sans-serif">${P.cpu.br === "a" ? "RYZEN" : "CORE"}</text>` : ""}`;
  const ramEl = (() => { const n = P.ram && P.ram.gb >= 32 ? 2 : 1, c = P.ram && P.ram.mem === "DDR5" ? "#7c5cff" : "#2bd47a"; const slots = [0, 1, 2, 3].map(i => `<rect x="${150 + i * 9}" y="50" width="6" height="68" rx="1.5" fill="#0b0e13" stroke="#454d5a" stroke-width=".7"/>`).join(""); const st = (P.ram ? [1, 3].slice(0, n) : []).map(i => `<rect x="${150 + i * 9}" y="50" width="6" height="68" rx="1.5" fill="url(#pg-sink)" stroke="${c}"/><rect x="${150 + i * 9}" y="50" width="6" height="8" fill="${c}"/>`).join(""); return { slots, st } })();
  const gw = P.gpu && P.gpu.id !== "nogpu" ? Math.round(110 + Math.max(0, Math.min(1, (P.gpu.len - 200) / 160)) * 70) : 120, gy = at ? 170 : 134, gn = gw > 150 ? 3 : 2, gc = P.gpu ? PCA_BR[P.gpu.br] || "#8892a6" : "#8892a6";
  const gpu = `<rect x="${58}" y="${gy}" width="${gw}" height="38" rx="5" fill="url(#pg-shroud)" stroke="#454d5a"/><rect x="58" y="${gy}" width="${gw}" height="3.5" rx="2" fill="${gc}"/><rect x="58" y="${gy + 36}" width="${gw}" height="4" fill="#0d0f13"/>${Array.from({ length: gn }, (_, i) => { const r = (gw - 10) / gn / 2 - 1, cx = 63 + (gw - 10) / gn * (i + .5); return `<use href="#pg-fan" x="${cx - r}" y="${gy + 19 - r}" width="${r * 2}" height="${r * 2}"/>` }).join("")}<rect x="48" y="${gy + 2}" width="10" height="34" fill="url(#pg-metal)"/>`;
  const cool = (() => { if (!P.cool) return ""; const k = P.cool.kind; if (k === "box") return `<rect x="84" y="62" width="50" height="50" rx="6" fill="url(#pg-sink)" stroke="#59606d"/><use href="#pg-fan" x="88" y="66" width="42" height="42"/>`; if (/aio/.test(k)) { const n = k === "aio3" ? 3 : 2, L = n * 40; return `<rect x="${Math.max(30, 250 - L - 8)}" y="14" width="${L + 4}" height="16" rx="3" fill="url(#pg-sink)" stroke="#59606d" opacity=".95"/>${Array.from({ length: n }, (_, i) => `<use href="#pg-fan" x="${Math.max(30, 250 - L - 8) + 2 + i * 40}" y="12" width="20" height="20"/>`).join("")}<path d="M108 66 C 100 52 86 40 ${Math.max(30, 250 - L - 8) + 8} 30 M122 66 C 126 50 140 40 ${Math.max(30, 250 - L - 8) + 30} 30" fill="none" stroke="#1a1e26" stroke-width="5" stroke-linecap="round"/><circle cx="109" cy="87" r="17" fill="url(#pg-shroud)" stroke="url(#pg-rgb)" stroke-width="3"/><circle cx="109" cy="87" r="6" fill="#59606d"/>` } const w = k === "dual" ? 64 : 50; return `<rect x="${109 - w / 2}" y="60" width="${w}" height="54" rx="4" fill="url(#pg-metal)" stroke="#7d8594"/>${Array.from({ length: Math.floor(w / 4.5) }, (_, i) => `<line x1="${109 - w / 2 + 3 + i * 4.5}" y1="62" x2="${109 - w / 2 + 3 + i * 4.5}" y2="112" stroke="#6b7482" stroke-width=".9"/>`).join("")}<use href="#pg-fan" x="${109 - 17}" y="70" width="34" height="34"/>` })();
  const psu = `<rect x="24" y="${at ? 270 : 236}" width="${at ? 152 : 140}" height="52" rx="4" fill="url(#pg-sink)" stroke="#8a93a3" stroke-width="1.4"/><rect x="24" y="${at ? 270 : 236}" width="${at ? 152 : 140}" height="6" rx="3" fill="#ffd36b" opacity=".85"/><circle cx="62" cy="${at ? 296 : 262}" r="19" fill="#0c0e12" stroke="#59606d"/><circle cx="62" cy="${at ? 296 : 262}" r="12" fill="none" stroke="#39414e"/><circle cx="62" cy="${at ? 296 : 262}" r="3" fill="#59606d"/>${P.psu ? `<text x="132" y="${at ? 291 : 257}" text-anchor="middle" font-size="13" font-weight="800" fill="#ffd36b" font-family="Inter,Arial,sans-serif">${P.psu.w} W</text>` : ""}`;
  const cables = `<path d="M150 ${at ? 270 : 236} C 190 240 200 190 ${56 + mw - 8} 150 M130 ${at ? 270 : 236} C 70 250 54 200 70 ${gy + 14}" fill="none" stroke="#1d2129" stroke-width="5" stroke-linecap="round"/><path d="M150 ${at ? 270 : 236} C 190 240 200 190 ${56 + mw - 8} 150" fill="none" stroke="#c7a244" stroke-width="1" opacity=".5"/>`;
  const nf = P.case ? Math.min(3, Math.max(1, P.case.fans - 1)) : 2, glass = P.case ? P.case.glass : 1;
  const fans = Array.from({ length: nf }, (_, i) => `<circle cx="258" cy="${52 + i * 78}" r="28" fill="#0c0e12" stroke="${glass ? "url(#pg-rgb)" : "#39414e"}" stroke-width="3"/><use href="#pg-fan" x="233" y="${27 + i * 78}" width="50" height="50"/>`).join("");
  const rgb = glass && (!anim || keys.indexOf("boot") <= step);
  return `<svg viewBox="0 0 300 350" class="pc-case${anim ? " anim" : ""}" role="img" aria-label="PC montado com as peças escolhidas">
    <rect x="3" y="3" width="294" height="344" rx="16" fill="url(#pg-case)" stroke="#454d5a" stroke-width="2"/>
    <rect x="12" y="12" width="276" height="326" rx="10" fill="url(#pg-room)"/>
    ${rgb ? `<rect x="14" y="14" width="272" height="3" fill="url(#pg-rgb)"/><rect x="14" y="333" width="272" height="3" fill="url(#pg-rgb)"/>` : ""}
    ${anim ? grp("fans", vis("front") && P.case, fans) : grp("fans", true, ghost(P.case, fans))}
    ${grp("mobo", vis("cpu"), P.mobo ? mob : ghost(0, mob))}
    ${grp("cpu", vis("cpu") && (P.cpu || !anim), ghost(P.cpu, sock))}
    ${grp("ram", vis("ram"), ghost(P.ram, ramEl.slots) + ramEl.st)}
    ${grp("ssd", vis("ssd") && (P.ssd || P.ssd2), `<rect x="88" y="${at ? 128 : 118}" width="46" height="9" rx="2" fill="#0f1a14" stroke="#2c6f50"/><rect x="92" y="${at ? 129.5 : 119.5}" width="9" height="6" fill="#12151a"/><rect x="104" y="${at ? 129.5 : 119.5}" width="9" height="6" fill="#12151a"/><rect x="116" y="${at ? 129.5 : 119.5}" width="9" height="6" fill="#12151a"/>`)}
    ${grp("cool", vis("cool") && (P.cool || !anim), ghost(P.cool, cool || ""))}
    ${grp("psu", vis("psu"), ghost(P.psu, psu))}
    ${grp("cables", vis("psu") && P.psu && vis("front") ? 1 : 0, cables)}
    ${grp("gpu", vis("gpu") && (!P.gpu || P.gpu.id !== "nogpu"), ghost(P.gpu, gpu))}
    <rect x="12" y="12" width="276" height="326" rx="10" fill="url(#pg-glass)" pointer-events="none"/>
  </svg>`;
}

/* ---------- tela ---------- */
/* ---- adaptação das peças do pc.js para os desenhos ---- */
function pcaAd(k, p) {
  if (!p) return null; const o = { id: p.id, n: p.name, p: p.price };
  if (k === "cpu") Object.assign(o, { br: p.brand === "amd" ? "a" : "i", soc: String(p.sock).replace("LGA", "") });
  else if (k === "mobo") o.ff = p.ff;
  else if (k === "ram") Object.assign(o, { mem: p.ddr, gb: p.gb });
  else if (k === "ssd" || k === "ssd2") Object.assign(o, { gb: p.gb, kind: p.t === "nvme" ? "NVMe" : p.t === "sata" ? "SATA" : "HD" });
  else if (k === "gpu") Object.assign(o, { id: p.id === "igpu" ? "nogpu" : p.id, br: { nvidia: "n", amd: "a", intel: "i" }[p.brand] || "-", len: p.len });
  else if (k === "psu") o.w = p.w;
  else if (k === "case") Object.assign(o, { glass: p.rgb ? 1 : 0, fans: p.fans, ff: p.ff });
  else if (k === "cooler") o.kind = p.kind || ({ box: "box", air1: "tower", air2: "dual", wc240: "aio2", wc360: "aio3" }[p.id] || (p.cap >= 250 ? "aio3" : p.cap >= 180 ? "dual" : "tower"));
  return o;
}
function pcaParts(b = pcB.b) {
  const P = {}; for (const [k] of PC_SLOTS) { const a = pcaAd(k, pcOf(k, b[k])); if (a) P[k === "cooler" ? "cool" : k] = a } return P;
}
function pcaSteps(P) {
  const aio = P.cool && /aio/.test(P.cool.kind), s = [];
  s.push({ k: "prep", t: "Separar as peças e a bancada", m: 5 });
  s.push({ k: "cpu", t: "Encaixar o processador na placa-mãe", m: 5 });
  if (P.ram) s.push({ k: "ram", t: "Instalar a memória RAM", m: 3 });
  if (P.ssd || P.ssd2) s.push({ k: "ssd", t: "Colocar o SSD M.2", m: 5 });
  if (P.cool) s.push({ k: "cool", t: aio ? "Instalar o water cooler" : P.cool.kind === "box" ? "Instalar o cooler original" : "Instalar o cooler do processador", m: aio ? 25 : P.cool.kind === "box" ? 5 : 12 });
  s.push({ k: "mobo", t: "Fixar a placa-mãe no gabinete", m: P.mobo && P.mobo.ff === "ATX" ? 15 : 10 });
  if (P.psu) s.push({ k: "psu", t: "Instalar a fonte e passar os cabos", m: P.case && P.case.glass ? 25 : 18 });
  if (P.gpu && P.gpu.id !== "nogpu") s.push({ k: "gpu", t: "Colocar a placa de vídeo", m: 6 });
  s.push({ k: "front", t: "Ligar os fios do painel frontal", m: 10 });
  s.push({ k: "boot", t: "Primeiro boot e BIOS", m: 15 });
  s.push({ k: "win", t: "Instalar o Windows e os drivers", m: 45 });
  return s;
}
const pcaFmt = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h ? `${h} h${r ? " " + String(r).padStart(2, "0") + " min" : ""}` : `${r} min` };
function pcThumb(k, p) { return p ? pcaPart(k === "cooler" ? "cool" : k, pcaAd(k, p)) : "" }
function pcRig() { return `<div id="pc-viz" class="pca-viz">${pcaCase(pcaParts(), pcB.anim)}</div>` }
function pcaPanel() {
  const st = pcaSteps(pcaParts()), t = st.reduce((s, x) => s + x.m, 0), play = pcB.anim >= 0 && pca.timer;
  return `<div class="pca-box"><div class="pca-t"><div><small>Montador experiente</small><b>${pcaFmt(t)}</b></div><div><small>Primeira vez</small><b>${pcaFmt(t * 2.2)}</b></div><div><small>Montagem em loja</small><b>R$ 150 a 250</b></div></div>
    <p class="muted" id="pca-cap">${pcB.anim >= 0 ? `<b>Passo ${pcB.anim + 1} de ${st.length}</b> · ${esc(st[Math.min(pcB.anim, st.length - 1)].t)}` : "Veja o PC sendo montado peça por peça no desenho ao lado."}</p>
    <button class="btn" id="pca-play" data-pca="play">${play ? "⏹ Parar" : pcB.anim >= 0 ? "↺ Ver de novo" : "▶ Simular montagem"}</button></div>`;
}
function pcaOrc(total) { return `<p class="pca-orc">Montagem em loja: <b>R$ 150 a 250</b> · PC pronto: <b>${pcBRL(total + 150)} a ${pcBRL(total + 250)}</b></p>` }
const pca = { timer: 0 };
function pcaStop(reset) { clearInterval(pca.timer); pca.timer = 0; if (reset) { pcB.anim = -1; const v = $("#pc-viz"); if (v) v.innerHTML = pcaCase(pcaParts(), -1) } const b = $("#pca-play"); if (b) b.textContent = reset ? "▶ Simular montagem" : "↺ Ver de novo" }
function pcaTick() {
  const v = $("#pc-viz"), st = pcaSteps(pcaParts()); if (!v || !$("#pca-play")) { pcaStop(true); return }
  v.innerHTML = pcaCase(pcaParts(), pcB.anim); const c = $("#pca-cap"); if (c) c.innerHTML = `<b>Passo ${pcB.anim + 1} de ${st.length}</b> · ${esc(st[pcB.anim].t)}`;
}
function pcaPlay() {
  if (pca.timer) { pcaStop(true); return }
  const b = pcB.b; if (!b.cpu || !b.mobo || !b.case) { toast("Escolha ao menos processador, placa-mãe e gabinete."); return }
  const n = pcaSteps(pcaParts()).length; pcB.anim = 0; pcaTick(); $("#pca-play").textContent = "⏹ Parar";
  const vz = $("#pc-viz"); if (vz && innerWidth < 900 && vz.scrollIntoView) vz.scrollIntoView({ block: "center", behavior: "smooth" });
  pca.timer = setInterval(() => { pcB.anim++; if (pcB.anim >= n) { pcB.anim = n - 1; pcaTick(); pcaStop(false); toast("PC montado! 🎉"); return } pcaTick() }, 1500);
}
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-pca]"); if (b && $("#pc") && !$("#pc").hidden) pcaPlay() });
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-pc-tab]") && pca.timer) pcaStop(true) }, true);
if (document.body) document.body.insertAdjacentHTML("beforeend", PCA_DEFS); else document.addEventListener("DOMContentLoaded", () => document.body.insertAdjacentHTML("beforeend", PCA_DEFS));
