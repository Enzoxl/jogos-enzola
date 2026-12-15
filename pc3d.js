/* Jogos Enzola — Montador de PC: o PC montado em 3D (só CSS 3D, sem biblioteca).
   O gabinete é uma caixa com o vidro lateral; dentro aparecem as peças escolhidas: placa-mãe, cooler (ar ou water cooler),
   memórias com RGB, SSD, placa de vídeo com a cor da marca, fonte e as ventoinhas girando.
   Gira sozinho devagar; dá para arrastar com o dedo/mouse. "Desenho" volta para a versão 2D (que tem a simulação da montagem). */
(function () {
  const pc3 = { ry: -32, rx: -10, drag: null, raf: 0, auto: true, last: 0 };
  const mode = () => { try { return localStorage.getItem("pc-view") || "3d" } catch (e) { return "3d" } };
  const setMode = m => { try { localStorage.setItem("pc-view", m) } catch (e) { } };
  const rig2d = typeof pcRig === "function" ? pcRig : () => "";

  /* caixa 3D: largura (x), altura (y), profundidade (z), posição do centro e estilo de cada face */
  function box(w, h, d, x, y, z, f = {}, cls = "") {
    const face = (n, fw, fh, tr, st) => `<i class="p3f ${n}" style="width:${fw}px;height:${fh}px;margin:${-fh / 2}px 0 0 ${-fw / 2}px;transform:${tr};${st || f.all || ""}">${f[n + "H"] || ""}</i>`;
    return `<b class="p3b ${cls}" style="transform:translate3d(${x}px,${y}px,${z}px)">` +
      face("fr", w, h, `translateZ(${d / 2}px)`, f.fr) + face("bk", w, h, `rotateY(180deg) translateZ(${d / 2}px)`, f.bk) +
      face("rt", d, h, `rotateY(90deg) translateZ(${w / 2}px)`, f.rt) + face("lf", d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, f.lf) +
      face("tp", w, d, `rotateX(90deg) translateZ(${h / 2}px)`, f.tp) + face("bt", w, d, `rotateX(-90deg) translateZ(${h / 2}px)`, f.bt) + `</b>`;
  }
  /* ventoinha: disco num plano (orientação por rotação) */
  const fan = (r, x, y, z, rot, rgb, spin = 1) => `<b class="p3b" style="transform:translate3d(${x}px,${y}px,${z}px) ${rot}"><i class="p3fan${rgb ? " rgb" : ""}" style="width:${r * 2}px;height:${r * 2}px;margin:${-r}px 0 0 ${-r}px"><i class="p3bl" style="animation-duration:${spin}s"></i></i></b>`;

  function scene() {
    const g = k => (typeof pcSel === "function" ? pcSel(k) : null);
    const cs = g("case"), mb = g("mobo"), cpu = g("cpu"), ram = g("ram"), gpu = g("gpu"), psu = g("psu"), cl = g("cooler"), ssd = g("ssd");
    const rgb = !!(cs && cs.rgb), nf = cs ? Math.min(3, Math.max(1, Math.ceil((cs.fans || 2) / 2))) : 0;
    const W = 330, H = 360, D = 170;            // gabinete: x = comprimento (fundo→frente), y = altura, z = largura (lado do vidro = +z)
    let o = "";
    // gabinete: fundo (bandeja), tampas e vidro
    if (cs) {
      const metal = "background:linear-gradient(135deg,#2a303a,#12161d)";
      o += box(W, H, D, 0, 0, 0, {
        all: metal,
        fr: `background:linear-gradient(135deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 40%,rgba(255,255,255,.08) 70%,rgba(255,255,255,.02));border:6px solid #1b2028;box-shadow:inset 0 0 40px ${rgb ? "rgba(168,85,247,.35)" : "rgba(0,0,0,.2)"}`,
        bk: `background:linear-gradient(160deg,#1a1f28,#0b0e13);box-shadow:inset 0 0 60px ${rgb ? "rgba(34,211,238,.25)" : "rgba(0,0,0,.4)"}`,
        rt: "background:repeating-linear-gradient(0deg,#151a22 0 6px,#0c0f14 6px 9px)",
        lf: "background:linear-gradient(180deg,#1b2029,#0e1117)",
        tp: "background:repeating-linear-gradient(90deg,#1b2029 0 6px,#0d1015 6px 9px)",
        bt: "background:#07090c",
      }, "p3case" + (rgb ? " rgb" : ""));
      if (rgb) o += `<b class="p3b" style="transform:translate3d(0,${H / 2 - 4}px,${D / 2 - 2}px)"><i class="p3strip" style="width:${W - 20}px;margin-left:${-(W - 20) / 2}px"></i></b>`;
      // ventoinhas da frente (entrada de ar) e de trás (saída)
      for (let i = 0; i < nf; i++) o += fan(42, W / 2 - 8, -110 + i * 100, 0, "rotateY(90deg)", rgb, .7 + i * .1);
      o += fan(36, -W / 2 + 8, -110, -20, "rotateY(90deg)", rgb, .8);
      // capa da fonte (embaixo)
      o += box(W - 6, 70, D - 10, 0, H / 2 - 38, 0, { all: "background:linear-gradient(180deg,#1f242d,#111419)", fr: `background:linear-gradient(180deg,#232935,#12151b);display:flex;align-items:center;justify-content:center;font:900 22px Inter,sans-serif;color:${rgb ? "#c4b5fd" : "#94a3b8"};letter-spacing:.1em` , frH: psu ? `ENZOLA · ${psu.w} W` : "" }, "p3shroud");
    }
    // placa-mãe (presa no fundo)
    if (mb) {
      const pcb = "background:linear-gradient(135deg,#202733,#10141b)";
      o += box(200, 230, 4, -40, -40, -D / 2 + 10, { all: pcb, frH: `<span class="p3mb"><i class="sock"></i><i class="vrm"></i><i class="pcie"></i><i class="pcie b"></i>${ssd && ssd.t === "nvme" ? `<i class="m2"></i>` : ""}<i class="chip"></i><i class="io"></i></span>` }, "p3mobo");
    }
    // processador + cooler
    if (cpu && mb) {
      const cx = -70, cy = -95, base = -D / 2 + 14;
      if (cl && /^wc/.test(cl.id)) {
        o += box(46, 46, 16, cx, cy, base + 8, { all: "background:#111827", frH: `<span class="p3aio${rgb ? " rgb" : ""}">ENZOLA</span>` });
        // radiador no teto com ventoinhas
        const n = cl.id === "wc360" ? 3 : 2;
        o += box(n * 70 + 20, 26, 120, 30, -H / 2 + 26, 0, { all: "background:repeating-linear-gradient(90deg,#1f2937 0 3px,#0b0f14 3px 5px)" });
        for (let i = 0; i < n; i++) o += fan(32, 30 - (n - 1) * 35 + i * 70, -H / 2 + 44, 0, "rotateX(90deg)", rgb, .7);
        o += `<b class="p3b" style="transform:translate3d(${cx + 20}px,${cy - 40}px,${base + 10}px)"><i class="p3tube" style="height:70px"></i></b><b class="p3b" style="transform:translate3d(${cx + 30}px,${cy - 40}px,${base + 18}px)"><i class="p3tube" style="height:70px"></i></b>`;
      } else if (cl && cl.id !== "box") {
        const fins = "background:repeating-linear-gradient(0deg,#d1d5db 0 2px,#6b7280 2px 5px)";
        o += box(70, 92, 66, cx, cy, base + 36, { all: fins, tp: "background:linear-gradient(135deg,#e5e7eb,#9ca3af)", frH: "" });
        o += fan(34, cx + 38, cy, base + 36, "rotateY(90deg)", rgb, .6);
      } else {
        o += box(56, 20, 56, cx, cy, base + 12, { all: "background:#374151", tp: "background:radial-gradient(circle,#1f2937 0 40%,#4b5563 42%)", fr: "background:linear-gradient(#4b5563,#1f2937)" });
        o += fan(24, cx, cy - 11, base + 12, "rotateX(90deg)", false, .5);
      }
    }
    // memórias RAM (2 ou 4 pentes, em pé)
    if (ram && mb) {
      const n = Math.max(2, ram.mods || 2), top = rgb ? "background:linear-gradient(90deg,#f43f5e,#facc15,#22d3ee,#a855f7);box-shadow:0 0 14px #a855f7" : "background:#475569";
      for (let i = 0; i < n; i++) o += box(6, 82, 26, 8 + i * 11, -88, -D / 2 + 26, { all: "background:linear-gradient(180deg,#1f2937,#0b0f14)", fr: "background:linear-gradient(180deg,#273244,#0f141b)", tp: top });
    }
    // placa de vídeo (deitada, saindo da placa-mãe)
    if (gpu && gpu.id !== "igpu" && mb) {
      const L = gpu.len >= 300 ? 250 : gpu.len >= 250 ? 220 : 180, col = (typeof PC_BRANDC !== "undefined" && PC_BRANDC[gpu.brand]) || "#64748b";
      const name = String(gpu.name || "").replace(/^(GeForce|Radeon|Intel Arc|Intel) /, "").replace(/ \d+ GB$/, "");
      const nfan = gpu.len >= 300 ? 3 : 2;
      o += box(L, 34, 110, -40 + (L - 200) / 2, 18, -D / 2 + 70, {
        all: "background:linear-gradient(180deg,#2b313b,#12161c)",
        fr: `background:linear-gradient(180deg,#323945,#15191f);border-top:5px solid ${col}`,
        frH: `<span class="p3gpu"><b style="color:${col}">${esc(name)}</b>${rgb ? `<i style="background:${col};box-shadow:0 0 12px ${col}"></i>` : ""}</span>`,
        tp: "background:linear-gradient(90deg,#3a414d,#1c2027)",
      }, "p3gpuB");
      for (let i = 0; i < nfan; i++) o += fan(28, -40 + (L - 200) / 2 - L / 2 + L / (nfan * 2) * (2 * i + 1), 36, -D / 2 + 70, "rotateX(90deg)", false, .45);
    }
    // fonte dentro da capa (aparece pela janela de trás)
    if (psu && cs) o += box(130, 60, 120, -W / 2 + 76, H / 2 - 40, -6, { all: "background:linear-gradient(180deg,#1f2937,#0b0f14)", tp: "background:repeating-linear-gradient(90deg,#334155 0 4px,#111827 4px 7px)" });
    if (!o) o = `<b class="p3b"><i class="p3empty">Escolha um gabinete para ver o PC em 3D</i></b>`;
    return o;
  }
  function viz3d() {
    return `<div class="pc3" id="pc3"><div class="pc3-tools"><button class="pc3-t on" data-pc3="3d">🧊 3D</button><button class="pc3-t" data-pc3="2d">✏️ Desenho</button></div>
      <div class="pc3-stage" id="pc3-stage"><div class="pc3-sc"><div class="pc3-rot" id="pc3-rot" style="transform:rotateX(${pc3.rx}deg) rotateY(${pc3.ry}deg)">${scene()}</div></div><i class="pc3-floor"></i></div>
      <small class="pc3-hint">Arraste para girar 👆</small></div>`;
  }
  pcRig = function () {
    if (mode() === "2d" || (typeof pcB !== "undefined" && pcB.anim >= 0)) return `<div class="pc3-tools"><button class="pc3-t" data-pc3="3d">🧊 3D</button><button class="pc3-t on" data-pc3="2d">✏️ Desenho</button></div>` + rig2d();
    return viz3d();
  };
  /* giro automático suave (para quando a pessoa arrasta e volta depois de alguns segundos) */
  function loop(t) {
    const r = $("#pc3-rot");
    if (!r) { pc3.raf = 0; return }
    if (!pc3.drag && pc3.auto && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) { while (pc3.ry > 180) pc3.ry -= 360; while (pc3.ry < -180) pc3.ry += 360; const alvo = -18 + 38 * Math.sin(t / 2600); pc3.ry += (alvo - pc3.ry) * .03; pc3.rx += (-10 - pc3.rx) * .03 }   // balança mostrando o lado do vidro
    pc3.last = t; r.style.transform = `rotateX(${pc3.rx}deg) rotateY(${pc3.ry}deg)`;
    pc3.raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!pc3.raf && $("#pc3-rot")) pc3.raf = requestAnimationFrame(loop) };
  new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("pointerdown", e => {
    const s = e.target.closest && e.target.closest("#pc3-stage"); if (!s) return;
    pc3.drag = { x: e.clientX, y: e.clientY, ry: pc3.ry, rx: pc3.rx }; pc3.auto = false; clearTimeout(pc3.t);
    try { s.setPointerCapture(e.pointerId) } catch (er) { }
  });
  document.addEventListener("pointermove", e => { if (!pc3.drag) return; pc3.ry = pc3.drag.ry + (e.clientX - pc3.drag.x) * .5; pc3.rx = Math.max(-40, Math.min(15, pc3.drag.rx - (e.clientY - pc3.drag.y) * .3)) });
  const up = () => { if (!pc3.drag) return; pc3.drag = null; pc3.t = setTimeout(() => { pc3.auto = true }, 4000) };
  document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-pc3]"); if (!b) return;
    setMode(b.dataset.pc3); if (typeof pcB !== "undefined" && b.dataset.pc3 === "3d" && typeof pcaStop === "function") pcaStop(true);
    if (typeof pcRender === "function") pcRender();
  });
  // a simulação da montagem é no desenho 2D: troca antes de começar
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-pca]") && mode() === "3d" && !$("#pc-viz")) { setMode("2d"); pcRender() } }, true);
})();
