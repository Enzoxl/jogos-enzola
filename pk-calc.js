/* Pacote Enzola — Calculadora: normal e científica (com histórico), conversor de unidades e porcentagens.
   As contas usam um interpretador próprio (sem eval). */
(function () {
  const cs = { tab: "calc", sci: !!lsGet("pk-calc-sci"), exp: "", ans: 0, deg: lsGet("pk-calc-deg") !== false, hist: lsGet("pk-calc-hist") || [], done: false };
  /* ---- interpretador de expressões ---- */
  function tokenize(s) {
    s = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, ".").replace(/π/g, "pi").replace(/√/g, "sqrt");
    const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue }
      if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; if (s[j] === "e" && /[0-9+-]/.test(s[j + 1] || "") && !/[a-z]/.test(s[j + 1])) { j++; if (/[+-]/.test(s[j])) j++; while (/[0-9]/.test(s[j] || "")) j++ } t.push({ k: "n", v: parseFloat(s.slice(i, j)) }); i = j; continue }
      if (/[a-z]/i.test(c)) { let j = i; while (j < s.length && /[a-z0-9]/i.test(s[j])) j++; t.push({ k: "id", v: s.slice(i, j).toLowerCase() }); i = j; continue }
      if ("+-*/^()%!".includes(c)) { t.push({ k: "op", v: c }); i++; continue }
      throw new Error("símbolo " + c);
    }
    return t;
  }
  const FN = { sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sqrt: 1, cbrt: 1, log: 1, ln: 1, abs: 1, exp: 1, round: 1, floor: 1, ceil: 1 };
  function evaluate(src) {
    const t = tokenize(src); let p = 0;
    const peek = () => t[p], eat = v => { if (t[p] && t[p].v === v) { p++; return true } return false };
    const rad = x => cs.deg ? x * Math.PI / 180 : x, unrad = x => cs.deg ? x * 180 / Math.PI : x;
    function fact(n) { if (n < 0 || n !== Math.floor(n) || n > 170) throw new Error("fatorial"); let r = 1; for (let i = 2; i <= n; i++) r *= i; return r }
    function primary() {
      const k = peek(); if (!k) throw new Error("fim");
      if (k.k === "n") { p++; return k.v }
      if (eat("(")) { const v = expr(); eat(")"); return v }
      if (k.k === "op" && (k.v === "-" || k.v === "+")) { p++; const v = power(); return k.v === "-" ? -v : v }
      if (k.k === "id") {
        p++; const n = k.v;
        if (n === "pi") return Math.PI; if (n === "e") return Math.E; if (n === "ans") return cs.ans;
        if (FN[n]) { const a = unary(); switch (n) { case "sin": return Math.sin(rad(a)); case "cos": return Math.cos(rad(a)); case "tan": return Math.tan(rad(a)); case "asin": return unrad(Math.asin(a)); case "acos": return unrad(Math.acos(a)); case "atan": return unrad(Math.atan(a)); case "sqrt": return Math.sqrt(a); case "cbrt": return Math.cbrt(a); case "log": return Math.log10(a); case "ln": return Math.log(a); case "abs": return Math.abs(a); case "exp": return Math.exp(a); case "round": return Math.round(a); case "floor": return Math.floor(a); case "ceil": return Math.ceil(a) } }
        throw new Error("nome " + n);
      }
      throw new Error("inesperado");
    }
    function postfix() { let v = primary(); for (; ;) { if (eat("!")) v = fact(v); else if (peek() && peek().v === "%" ) { p++; v = v / 100 } else break } return v }
    function power() { if (eat("-")) return -power(); if (eat("+")) return power(); const b = postfix(); if (eat("^")) return Math.pow(b, power()); return b }
    const unary = power;
    function term() {
      let v = power();
      for (; ;) {
        const k = peek(); if (!k) break;
        if (k.v === "*") { p++; v *= power() } else if (k.v === "/") { p++; const d = power(); v /= d }
        else if (k.k === "n" || k.k === "id" || k.v === "(") v *= power();   // multiplicação implícita: 2π, 3(4)
        else break;
      }
      return v;
    }
    function expr() {
      let v = term();
      for (; ;) {
        if (eat("+")) { const r = term(); v = pctNext ? v + v * r / 100 : v + r; pctNext = false }
        else if (eat("-")) { const r = term(); v = pctNext ? v - v * r / 100 : v - r; pctNext = false }
        else break;
      }
      return v;
    }
    let pctNext = false;
    // "200 + 10%" = 220 (como nas calculadoras de mesa)
    const m = src.replace(/\s/g, "").match(/^(.*[0-9)])([+\-−])([0-9.,]+)%$/);
    if (m) { const a = evaluate(m[1]), b = parseFloat(m[3].replace(",", ".")); return m[2] === "+" ? a + a * b / 100 : a - a * b / 100 }
    const v = expr(); if (p < t.length) throw new Error("sobrou"); return v;
  }
  const fmt = v => { if (!isFinite(v)) return isNaN(v) ? "Erro" : (v > 0 ? "∞" : "-∞"); if (Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-9 && v !== 0)) return v.toExponential(8).replace(/\.?0+e/, "e").replace(".", ","); return (+v.toPrecision(14)).toLocaleString("pt-BR", { maximumFractionDigits: 10 }) };
  /* ---- teclado ---- */
  const KB = [["C", "c"], ["⌫", "back"], ["%", "%"], ["÷", "/"], ["7"], ["8"], ["9"], ["×", "*"], ["4"], ["5"], ["6"], ["−", "-"], ["1"], ["2"], ["3"], ["+"], ["±", "neg"], ["0"], [",", "."], ["=", "eq"]];
  const SCI = [["sin", "sin("], ["cos", "cos("], ["tan", "tan("], ["(", "("], [")", ")"], ["ln", "ln("], ["log", "log("], ["√", "sqrt("], ["x²", "^2"], ["xʸ", "^"], ["π", "π"], ["e", "e"], ["n!", "!"], ["1/x", "inv"], ["Ans", "ans"]];
  function preview() { if (!cs.exp) return ""; try { const v = evaluate(cs.exp); return isFinite(v) ? "= " + fmt(v) : "" } catch (e) { return "" } }
  function paint() {
    const d = $("#ca-exp"), r = $("#ca-res"); if (!d) return;
    d.textContent = cs.exp.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ",").replace(/sqrt/g, "√") || "0";
    r.textContent = cs.done ? "" : preview();
    const h = $("#ca-hist"); if (h) h.innerHTML = cs.hist.length ? cs.hist.slice(0, 30).map((x, i) => `<button data-ca-h="${i}"><small>${esc(x.e)}</small><b>${esc(x.r)}</b></button>`).join("") : `<p class="muted">As contas aparecem aqui.</p>`;
  }
  function press(k) {
    if (k === "c") { cs.exp = ""; cs.done = false }
    else if (k === "back") { cs.exp = cs.exp.replace(/(sin\(|cos\(|tan\(|ln\(|log\(|sqrt\(|ans|.)$/, ""); cs.done = false }
    else if (k === "eq") {
      if (!cs.exp) return;
      try { const v = evaluate(cs.exp); if (!isFinite(v) && !isNaN(v)) throw 0; cs.hist.unshift({ e: cs.exp.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ","), r: fmt(v) }); cs.hist = cs.hist.slice(0, 50); lsSet("pk-calc-hist", cs.hist); cs.ans = v; cs.exp = String(+v.toPrecision(14)); cs.done = true }
      catch (e) { const r = $("#ca-res"); if (r) { r.textContent = "Conta inválida"; r.classList.add("err"); setTimeout(() => r.classList.remove("err"), 900) } return }
    }
    else if (k === "neg") { cs.exp = cs.exp ? (cs.exp.startsWith("-(") && cs.exp.endsWith(")") ? cs.exp.slice(2, -1) : `-(${cs.exp})`) : "-" ; cs.done = false }
    else if (k === "inv") { cs.exp = cs.exp ? `1/(${cs.exp})` : "1/"; cs.done = false }
    else {
      if (cs.done && /^[0-9.(πe]|^sin|^cos|^tan|^ln|^log|^sqrt|^ans/.test(k)) cs.exp = "";
      cs.done = false; cs.exp += k;
    }
    paint();
  }
  /* ---- conversor de unidades ---- */
  const UN = {
    "Comprimento": { m: 1, km: 1000, cm: .01, mm: .001, "milha": 1609.344, "pé": .3048, polegada: .0254, jarda: .9144, "légua": 6000 },
    "Peso": { kg: 1, g: .001, mg: 1e-6, tonelada: 1000, libra: .45359237, "onça": .028349523, arroba: 15 },
    "Área": { "m²": 1, "km²": 1e6, "cm²": 1e-4, hectare: 1e4, alqueire: 24200, "pé²": .09290304 },
    "Volume": { litro: 1, ml: .001, "m³": 1000, "xícara": .24, "colher (sopa)": .015, "galão (EUA)": 3.785411784 },
    "Velocidade": { "km/h": 1, "m/s": 3.6, mph: 1.609344, "nó": 1.852 },
    "Tempo": { segundo: 1, minuto: 60, hora: 3600, dia: 86400, semana: 604800, "mês (30 d)": 2592000, ano: 31536000 },
    "Dados": { byte: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776, bit: .125 },
    "Temperatura": { "°C": 0, "°F": 0, K: 0 },
  };
  const cv = { g: lsGet("pk-cv-g") || "Comprimento", a: "", b: "", v: "1" };
  function conv(v, a, b, g) {
    if (g === "Temperatura") { const c = a === "°C" ? v : a === "°F" ? (v - 32) * 5 / 9 : v - 273.15; return b === "°C" ? c : b === "°F" ? c * 9 / 5 + 32 : c + 273.15 }
    return v * UN[g][a] / UN[g][b];
  }
  function convPaint() {
    const g = UN[cv.g], ks = Object.keys(g); if (!ks.includes(cv.a)) cv.a = ks[0]; if (!ks.includes(cv.b)) cv.b = ks[1];
    const o = $("#cv-out"); if (!o) return; let v = NaN; try { v = evaluate(cv.v || "0") } catch (e) { }
    o.innerHTML = isFinite(v) ? `<b>${fmt(conv(v, cv.a, cv.b, cv.g))}</b> ${esc(cv.b)}` : `<span class="muted">Digite um número</span>`;
    const all = $("#cv-all"); if (all) all.innerHTML = isFinite(v) ? ks.filter(k => k !== cv.a).map(k => `<div><span>${esc(k)}</span><b>${fmt(conv(v, cv.a, k, cv.g))}</b></div>`).join("") : "";
  }
  /* ---- porcentagem ---- */
  function pctPaint() {
    const n = id => { try { return evaluate(($(id) || {}).value || "") } catch (e) { return NaN } }, put = (id, v, suf = "") => { const e = $(id); if (e) e.textContent = isFinite(v) ? fmt(v) + suf : "—" };
    put("#cp-o1", n("#cp-a1") * n("#cp-b1") / 100); put("#cp-o2", n("#cp-a2") / n("#cp-b2") * 100, "%"); put("#cp-o3", (n("#cp-b3") - n("#cp-a3")) / n("#cp-a3") * 100, "%");
    put("#cp-o4", n("#cp-a4") * (1 + n("#cp-b4") / 100)); put("#cp-o5", n("#cp-a5") * (1 - n("#cp-b5") / 100));
  }
  function body() {
    if (cs.tab === "conv") {
      const ks = Object.keys(UN[cv.g]); if (!ks.includes(cv.a)) cv.a = ks[0]; if (!ks.includes(cv.b)) cv.b = ks[1];
      return `<div class="ca-conv"><div class="pk-seg">${Object.keys(UN).map(g => `<button class="${g === cv.g ? "on" : ""}" data-cv-g="${g}">${g}</button>`).join("")}</div>
        <div class="cv-row"><label class="inp"><input id="cv-v" value="${esc(cv.v)}" inputmode="decimal" aria-label="Valor"></label><select id="cv-a">${ks.map(k => `<option${k === cv.a ? " selected" : ""}>${esc(k)}</option>`).join("")}</select>
          <button class="iconbtn" data-cv="swap" title="Inverter" aria-label="Inverter unidades">⇄</button><select id="cv-b">${ks.map(k => `<option${k === cv.b ? " selected" : ""}>${esc(k)}</option>`).join("")}</select></div>
        <div class="cv-out" id="cv-out"></div><h4 class="pk-h4">Em todas as unidades</h4><div class="cv-all" id="cv-all"></div></div>`;
    }
    if (cs.tab === "pct") {
      const r = (i, a, b, c, d) => `<div class="cp-row"><span>${a}</span><label class="inp"><input id="cp-a${i}" inputmode="decimal" placeholder="${b}"></label><span>${c}</span><label class="inp"><input id="cp-b${i}" inputmode="decimal" placeholder="${d}"></label><b id="cp-o${i}">—</b></div>`;
      return `<div class="ca-pct">${r(1, "Quanto é", "10", "% de", "250")}${r(2, "", "50", "é quantos % de", "200")}${r(3, "De", "80", "para", "100", "")}<p class="muted cp-hint">↑ variação em %</p>${r(4, "", "100", "com aumento de", "15")}<p class="muted cp-hint">↑ valor com aumento (%)</p>${r(5, "", "100", "com desconto de", "20")}<p class="muted cp-hint">↑ valor com desconto (%)</p></div>`;
    }
    return `<div class="ca${cs.sci ? " sci" : ""}"><div class="ca-main">
        <div class="ca-disp"><div class="ca-top"><button class="ca-mode" data-ca="sci">${cs.sci ? "Normal" : "Científica"}</button>${cs.sci ? `<button class="ca-mode" data-ca="deg">${cs.deg ? "Graus" : "Radianos"}</button>` : ""}</div><div class="ca-exp" id="ca-exp"></div><div class="ca-res" id="ca-res"></div></div>
        ${cs.sci ? `<div class="ca-sci">${SCI.map(([l, v]) => `<button data-ca-k="${esc(v)}">${l}</button>`).join("")}</div>` : ""}
        <div class="ca-keys">${KB.map(([l, v]) => `<button class="${/^[0-9,]$/.test(l) ? "n" : l === "=" ? "eq" : l === "C" || l === "⌫" ? "fn" : "op"}" data-ca-k="${esc(v || l)}">${l}</button>`).join("")}</div></div>
      <aside class="ca-side"><div class="ca-hh"><b>Histórico</b><button class="btn ghost sm" data-ca="clear">Limpar</button></div><div class="ca-hist" id="ca-hist"></div></aside></div>`;
  }
  function render() {
    const el = $("#ca-root"); if (!el) return;
    el.innerHTML = `<div class="pk-seg big">${[["calc", "🧮 Calculadora"], ["conv", "📏 Conversor"], ["pct", "％ Porcentagem"]].map(([k, n]) => `<button class="${cs.tab === k ? "on" : ""}" data-ca-tab="${k}">${n}</button>`).join("")}</div>${body()}`;
    if (cs.tab === "calc") paint(); else if (cs.tab === "conv") convPaint(); else pctPaint();
  }
  function mount(el) { el.innerHTML = `<div id="ca-root"></div>`; render() }
  document.addEventListener("click", e => {
    if (!$("#ca-root")) return; let b;
    if ((b = e.target.closest("[data-ca-k]"))) { press(b.dataset.caK); return }
    if ((b = e.target.closest("[data-ca-tab]"))) { cs.tab = b.dataset.caTab; render(); return }
    if ((b = e.target.closest("[data-ca-h]"))) { const h = cs.hist[+b.dataset.caH]; if (h) { cs.exp = h.r.replace(/\./g, "").replace(",", "."); cs.done = true; paint() } return }
    if ((b = e.target.closest("[data-cv-g]"))) { cv.g = b.dataset.cvG; lsSet("pk-cv-g", cv.g); cv.a = cv.b = ""; render(); return }
    if ((b = e.target.closest("[data-cv]"))) { [cv.a, cv.b] = [cv.b, cv.a]; render(); return }
    if ((b = e.target.closest("[data-ca]"))) { const a = b.dataset.ca; if (a === "sci") { cs.sci = !cs.sci; lsSet("pk-calc-sci", cs.sci) } else if (a === "deg") { cs.deg = !cs.deg; lsSet("pk-calc-deg", cs.deg) } else if (a === "clear") { cs.hist = []; lsSet("pk-calc-hist", []) } render() }
  });
  document.addEventListener("input", e => { if (!$("#ca-root")) return; if (e.target.id === "cv-v") { cv.v = e.target.value; convPaint() } else if (/^cp-/.test(e.target.id)) pctPaint() });
  document.addEventListener("change", e => { if (e.target.id === "cv-a") { cv.a = e.target.value; convPaint() } else if (e.target.id === "cv-b") { cv.b = e.target.value; convPaint() } });
  document.addEventListener("keydown", e => {
    if (!$("#ca-exp") || cs.tab !== "calc" || /input|textarea|select/i.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, map = { Enter: "eq", "=": "eq", Backspace: "back", Escape: "c", Delete: "c", ",": ".", x: "*", X: "*" };
    if (/^[0-9.+\-*/^()%!]$/.test(k) || map[k]) { e.preventDefault(); press(map[k] || k) }
  });
  PK.calc = { mount, stop() { }, evaluate };
})();
