/* Pacote Enzola — Calculadora: normal e científica (com histórico), conversor de unidades e porcentagens.
   As contas usam um interpretador próprio (sem eval). */
(function () {
  const cs = { tab: "calc", sci: !!lsGet("pk-calc-sci"), exp: "", ans: 0, deg: lsGet("pk-calc-deg") !== false, hist: lsGet("pk-calc-hist") || [], done: false, prec: null };
  /* ---- interpretador de expressões ---- */
  function tokenize(s) {
    s = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/,/g, ".").replace(/π/g, "pi").replace(/√/g, "sqrt");
    const t = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue }
      if (/[0-9.]/.test(c)) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; if (s[j] === "e" && /[0-9+-]/.test(s[j + 1] || "") && !/[a-z]/.test(s[j + 1])) { j++; if (/[+-]/.test(s[j])) j++; while (/[0-9]/.test(s[j] || "")) j++ } const w = s.slice(i, j); if ((w.match(/\./g) || []).length > 1 || w === ".") throw new Error("número"); t.push({ k: "n", v: cs.prec && cs.prec.s === w ? cs.prec.v : parseFloat(w) }); i = j; continue }
      if (/[a-z]/i.test(c)) { let j = i; while (j < s.length && /[a-z0-9]/i.test(s[j])) j++; t.push({ k: "id", v: s.slice(i, j).toLowerCase() }); i = j; continue }
      if ("+-*/^()%!".includes(c)) { t.push({ k: "op", v: c }); i++; continue }
      throw new Error("símbolo " + c);
    }
    return t;
  }
  /* sen(180°) e cos(90°) dão 0 de verdade, sem a sobra do arredondamento */
  const exato = v => Math.abs(v) < 1e-14 ? 0 : Math.abs(Math.abs(v) - 1) < 1e-15 ? Math.sign(v) : Math.abs(Math.abs(v) - .5) < 1e-15 ? Math.sign(v) * .5 : v;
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
        if (FN[n]) { const a = unary(); switch (n) { case "sin": return exato(Math.sin(rad(a))); case "cos": return exato(Math.cos(rad(a))); case "tan": { const c = exato(Math.cos(rad(a))); if (c === 0) return NaN; return exato(Math.sin(rad(a))) / c } case "asin": return unrad(Math.asin(a)); case "acos": return unrad(Math.acos(a)); case "atan": return unrad(Math.atan(a)); case "sqrt": return Math.sqrt(a); case "cbrt": return Math.cbrt(a); case "log": return Math.log10(a); case "ln": return Math.log(a); case "abs": return Math.abs(a); case "exp": return Math.exp(a); case "round": return Math.round(a); case "floor": return Math.floor(a); case "ceil": return Math.ceil(a) } }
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
    d.dataset.v = cs.done ? fmt(cs.ans) : ""; d.textContent = cs.done ? fmt(cs.ans) : cs.exp.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ",").replace(/sqrt/g, "√") || "0";
    r.textContent = cs.done ? "" : preview();
    const h = $("#ca-hist"); if (h) h.innerHTML = cs.hist.length ? cs.hist.slice(0, 30).map((x, i) => `<button data-ca-h="${i}"><small>${esc(x.e)}</small><b>${esc(x.r)}</b></button>`).join("") : `<p class="muted">As contas aparecem aqui.</p>`;
  }
  function press(k) {
    if (k === "c") { cs.exp = ""; cs.done = false }
    else if (k === "back") { cs.exp = cs.exp.replace(/(sin\(|cos\(|tan\(|ln\(|log\(|sqrt\(|ans|.)$/, ""); cs.done = false }
    else if (k === "eq") {
      if (!cs.exp) return;
      try { const v = evaluate(cs.exp); if (!isFinite(v) && !isNaN(v)) throw 0; cs.hist.unshift({ e: cs.exp.replace(/\*/g, "×").replace(/\//g, "÷").replace(/\./g, ","), r: fmt(v) }); cs.hist = cs.hist.slice(0, 50); lsSet("pk-calc-hist", cs.hist); if (isNaN(v)) throw 0; cs.ans = v; cs.exp = String(+v.toPrecision(14)); cs.prec = { s: cs.exp.replace(/^-/, ""), v: Math.abs(v) }; cs.done = true }
      catch (e) { const r = $("#ca-res"); if (r) { r.textContent = "Conta inválida"; r.classList.add("err"); setTimeout(() => r.classList.remove("err"), 900) } return }
    }
    else if (k === "neg") {   // troca o sinal só do último número
      const m = cs.exp.match(/^(.*?)(\(-([\d.]+|π|ans)\)|[\d.]+|π|ans)$/); cs.done = false;
      if (!cs.exp) cs.exp = "-"; else if (cs.exp === "-") cs.exp = "";
      else if (m) cs.exp = m[3] ? m[1] + m[3] : m[1] === "-" ? m[2] : m[1] ? m[1] + "(-" + m[2] + ")" : "-" + m[2];
      else cs.exp = cs.exp.startsWith("-(") && cs.exp.endsWith(")") ? cs.exp.slice(2, -1) : `-(${cs.exp})`;
    }
    else if (k === "inv") { cs.exp = cs.exp ? `1/(${cs.exp})` : "1/"; cs.done = false }
    else {
      if (cs.done && /^[0-9.(πe]|^sin|^cos|^tan|^ln|^log|^sqrt|^ans/.test(k)) cs.exp = "";
      cs.done = false;
      if (k === "." && /\.\d*$/.test(cs.exp)) return;                       // só uma vírgula por número
      if (k === "." && !/\d$/.test(cs.exp)) cs.exp += "0";
      if (/^[+*/^]$/.test(k)) { if (!cs.exp || /\($/.test(cs.exp)) return; cs.exp = cs.exp.replace(/[+\-*/^]+$/, ""); if (!cs.exp) return }   // operador novo troca o anterior
      if (k === "-") cs.exp = cs.exp.replace(/([+*/^]?)-$/, "$1").replace(/\+$/, "");
      cs.exp += k;
    }
    paint();
  }
  /* número digitado do jeito brasileiro (1.500 = mil e quinhentos); também aceita uma conta (10+5) */
  const val = t => { t = String(t == null ? "" : t).trim(); if (!t) return NaN; const n = pn(t); if (isFinite(n)) return n; try { return evaluate(t.replace(/\d{1,3}(?:\.\d{3})+(?![\d.])/g, x => x.replace(/\./g, ""))) } catch (e) { return NaN } };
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
    const o = $("#cv-out"); if (!o) return; const v = val(cv.v);
    o.innerHTML = isFinite(v) ? `<b>${fmt(conv(v, cv.a, cv.b, cv.g))}</b> ${esc(cv.b)}` : `<span class="muted">Digite um número</span>`;
    const all = $("#cv-all"); if (all) all.innerHTML = isFinite(v) ? ks.filter(k => k !== cv.a).map(k => `<div><span>${esc(k)}</span><b>${fmt(conv(v, cv.a, k, cv.g))}</b></div>`).join("") : "";
  }
  /* ---- porcentagem ---- */
  const PQ = [
    ["Quanto é uma porcentagem", ["", "% de", ""], "10", "250", (a, b) => a * b / 100, ""],
    ["Que porcentagem um valor é do outro", ["", "é quantos % de", ""], "50", "200", (a, b) => a / b * 100, "%"],
    ["Quanto aumentou ou diminuiu", ["De", "para", ""], "80", "100", (a, b) => (b - a) / a * 100, "%"],
    ["Valor com aumento", ["", "mais", "%"], "100", "15", (a, b) => a * (1 + b / 100), ""],
    ["Valor com desconto", ["", "menos", "%"], "100", "20", (a, b) => a * (1 - b / 100), ""],
  ];
  const pc = Object.assign({}, lsGet("pk-pct") || {});
  function pctPaint() { PQ.forEach((q, i) => { const e = $("#cp-o" + i); if (!e) return; const v = q[4](val(pc["a" + i]), val(pc["b" + i])); e.textContent = isFinite(v) ? (i === 2 && v > 0 ? "+" : "") + fmt(+v.toPrecision(12)) + q[5] : "—"; e.classList.toggle("vz", !isFinite(v)) }) }
  /* ---- dividir a conta, regra de três e datas ---- */
  const ex = Object.assign({ dt: "", dn: "2", ds: "10", rt: "dir", h: "" }, lsGet("pk-calc-ex") || {});
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` };
  const xi = (k, l, ph, t) => `<label class="fi-f"><span>${l}</span><span class="inp"><input data-ex="${k}" ${t === "date" ? 'type="date"' : 'inputmode="decimal"'} value="${esc(ex[k] || "")}" placeholder="${ph || ""}"></span></label>`;
  const dia = s => { const [a, m, d] = String(s || "").split("-").map(Number); return a > 0 && m && d ? new Date(Date.UTC(a, m - 1, d)) : null };
  const plu = (n, a, b) => `${n.toLocaleString("pt-BR")} ${n === 1 ? a : b}`;
  function entre(a, b) { let y = b.getUTCFullYear() - a.getUTCFullYear(), m = b.getUTCMonth() - a.getUTCMonth(), d = b.getUTCDate() - a.getUTCDate(); if (d < 0) { m--; d += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate() } if (m < 0) { y--; m += 12 } return [y, m, d] }
  const txtEntre = ([y, m, d]) => [y && plu(y, "ano", "anos"), m && plu(m, "mês", "meses"), (d || (!y && !m)) && plu(d, "dia", "dias")].filter(Boolean).join(", ").replace(/, ([^,]*)$/, " e $1");
  const ext = d => d.toLocaleDateString("pt-BR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  function exBody() {
    const out = `<div class="fi-out" id="ex-out"></div>`;
    if (cs.tab === "conta") return `<div class="fi-grid"><div class="fi-form">${xi("dt", "Valor da conta (R$)", "120,00")}${xi("dn", "Quantas pessoas", "4")}${xi("ds", "Taxa de serviço (%)", "10")}</div>${out}</div>`;
    if (cs.tab === "regra") return `<div class="fi-grid"><div class="fi-form"><label class="fi-f"><span>Tipo</span><select data-ex="rt"><option value="dir"${ex.rt === "dir" ? " selected" : ""}>Direta: um cresce, o outro cresce</option><option value="inv"${ex.rt === "inv" ? " selected" : ""}>Inversa: um cresce, o outro diminui</option></select></label><div class="fi-two">${xi("ra", "Se", "3")}${xi("rb", "vale", "12")}</div>${xi("rc", "Então quanto vale", "5")}</div>${out}</div>`;
    return `<div class="fi-grid"><div class="fi-form"><h4 class="pk-h4">Entre duas datas</h4><div class="fi-two">${xi("da", "De", "", "date")}${xi("db", "Até", "", "date")}</div><h4 class="pk-h4">Somar dias</h4><div class="fi-two">${xi("dc", "A partir de", "", "date")}${xi("dd", "Quantos dias", "30")}</div><h4 class="pk-h4">Idade</h4>${xi("de", "Data de nascimento", "", "date")}</div>${out}</div>`;
  }
  function exPaint() {
    const o = $("#ex-out"); if (!o) return; let h = "";
    if (cs.tab === "conta") {
      const t = val(ex.dt), n = Math.round(val(ex.dn)), s = val(ex.ds) || 0;
      if (!(t > 0 && n > 0)) h = `<p class="muted">Digite o valor da conta e quantas pessoas vão pagar.</p>`;
      else { const tot = t * (1 + s / 100), cada = Math.ceil(tot / n * 100 - 1e-6) / 100, sobra = Math.round((cada * n - tot) * 100) / 100; h = box("Cada um paga", R$(cada), 1) + box("Total com serviço", R$(tot)) + box("Serviço", R$(tot - t)) + (sobra > 0 ? box("Sobra do arredondamento", R$(sobra)) : "") }
    } else if (cs.tab === "regra") {
      const a = val(ex.ra), b = val(ex.rb), c = val(ex.rc), inv = ex.rt === "inv", x = inv ? a * b / c : c * b / a;
      h = isFinite(x) ? box("Resultado", fmt(+x.toPrecision(12)), 1) + `<p class="muted fi-leg">${inv ? `${fmt(a)} × ${fmt(b)} ÷ ${fmt(c)}` : `${fmt(c)} × ${fmt(b)} ÷ ${fmt(a)}`} = ${fmt(+x.toPrecision(12))}</p>` : `<p class="muted">Exemplo: se 3 pães custam R$ 12, quanto custam 5? Digite 3, 12 e 5.</p>`;
    } else {
      const a = dia(ex.da), b = dia(ex.db), c = dia(ex.dc), n = val(ex.dd), nas = dia(ex.de), hj = dia(hoje());
      if (a && b) { const [i, f] = a <= b ? [a, b] : [b, a], d = Math.round((f - i) / 864e5); let u = 0; if (d < 40000) for (let k = 1; k <= d; k++) { const w = new Date(+i + k * 864e5).getUTCDay(); if (w && w < 6) u++ } h += box("Diferença", plu(d, "dia", "dias"), 1) + box("Ou seja", txtEntre(entre(i, f))) + box("Dias úteis (seg. a sex.)", u.toLocaleString("pt-BR")) }
      if (c && isFinite(n)) h += box("Vai cair em", ext(new Date(+c + Math.round(n) * 864e5)));
      if (nas && nas <= hj) { const p = entre(nas, hj); let pr = new Date(Date.UTC(hj.getUTCFullYear(), nas.getUTCMonth(), nas.getUTCDate())); if (pr < hj) pr = new Date(Date.UTC(hj.getUTCFullYear() + 1, nas.getUTCMonth(), nas.getUTCDate())); const f = Math.round((pr - hj) / 864e5); h += box("Idade", txtEntre(p), !a || !b) + box("Dias vividos", Math.round((hj - nas) / 864e5).toLocaleString("pt-BR")) + box("Próximo aniversário", f ? `em ${plu(f, "dia", "dias")}` : "hoje!") }
      if (!h) h = `<p class="muted">Preencha as datas de uma das contas.</p>`;
    }
    o.innerHTML = h;
  }
  /* ---- financeira: juros compostos, financiamento (Price/SAC), juros simples, taxa equivalente e à vista × parcelado ---- */
  const fi = Object.assign({ t: "inv", a: {} }, lsGet("pk-fin") || {});
  const FT = [["inv", "📈 Investimento"], ["fin", "🏠 Financiamento"], ["vista", "🛒 À vista × parcelado"], ["simples", "➗ Juros simples"], ["taxa", "🔁 Converter taxa"]];
  const FF = {
    inv: [["c", "Valor inicial (R$)", "1.000"], ["m", "Depósito todo mês (R$)", "200"], ["i", "Taxa de juros (%)", "1"], ["ip", "", "am"], ["n", "Prazo", "5"], ["np", "", "anos"]],
    fin: [["v", "Valor financiado (R$)", "30.000"], ["i", "Taxa de juros (% ao mês)", "1,5"], ["n", "Número de parcelas", "48"], ["s", "", "price"], ["q", "Adiantar quantas parcelas", ""], ["em", "Depois de pagar a parcela nº", "1"]],
    vista: [["v", "Preço à vista (R$)", "1.800"], ["p", "Valor de cada parcela (R$)", "200"], ["n", "Número de parcelas", "10"], ["i", "Quanto seu dinheiro rende (% ao mês)", "0,8"]],
    simples: [["c", "Valor (R$)", "1.000"], ["i", "Taxa (%)", "2"], ["ip", "", "am"], ["n", "Prazo", "12"], ["np", "", "meses"]],
    taxa: [["i", "Taxa (%)", "1"], ["ip", "", "am"]],
  };
  const pn = v => { v = String(v == null ? "" : v).replace(/\s|R\$|%/g, ""); if (!v) return NaN; if (/,/.test(v)) v = v.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ""); return +v };
  const R$ = v => isFinite(v) ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "—";
  const P = v => isFinite(v) ? v.toLocaleString("pt-BR", { maximumFractionDigits: 4 }) + "%" : "—";
  const fv = (k) => { const a = fi.a[fi.t] || {}; const d = FF[fi.t].find(x => x[0] === k); return a[k] != null ? a[k] : d[2] };
  const sel = (k, opts) => `<select data-fi="${k}">${opts.map(([v, l]) => `<option value="${v}"${fv(k) === v ? " selected" : ""}>${l}</option>`).join("")}</select>`;
  function finBody() {
    const f = k => { const d = FF[fi.t].find(x => x[0] === k); return `<label class="fi-f"><span>${d[1]}</span><span class="inp"><input data-fi="${k}" inputmode="decimal" value="${esc(fv(k))}"></span></label>` };
    const per = k => sel(k, [["am", "ao mês"], ["aa", "ao ano"]]), prz = k => sel(k, [["meses", "meses"], ["anos", "anos"]]);
    let form = "";
    if (fi.t === "inv") form = `${f("c")}${f("m")}<div class="fi-two">${f("i")}${per("ip")}</div><div class="fi-two">${f("n")}${prz("np")}</div>`;
    else if (fi.t === "fin") form = `${f("v")}${f("i")}${f("n")}<label class="fi-f"><span>Sistema</span>${sel("s", [["price", "Price (parcelas iguais)"], ["sac", "SAC (parcelas que diminuem)"]])}</label><div class="fi-two">${f("q")}${f("em")}</div>`;
    else if (fi.t === "vista") form = `${f("v")}${f("p")}${f("n")}${f("i")}`;
    else if (fi.t === "simples") form = `${f("c")}<div class="fi-two">${f("i")}${per("ip")}</div><div class="fi-two">${f("n")}${prz("np")}</div>`;
    else form = `<div class="fi-two">${f("i")}${per("ip")}</div>`;
    return `<div class="ca-fin"><div class="pk-seg">${FT.map(([k, n]) => `<button class="${fi.t === k ? "on" : ""}" data-fi-t="${k}">${n}</button>`).join("")}</div>
      <div class="fi-grid"><div class="fi-form">${form}</div><div class="fi-out" id="fi-out"></div></div><div id="fi-tab"></div>
      <p class="muted fi-note">Contas de simulação, sem impostos nem taxas do banco. Para decidir algo de verdade, confira com o banco ou com um adulto responsável.</p></div>`;
  }
  const box = (l, v, big) => `<div class="fi-r${big ? " big" : ""}"><span>${l}</span><b>${v}</b></div>`;
  function finPaint() {
    const o = $("#fi-out"), tb = $("#fi-tab"); if (!o) return; const g = k => pn(fv(k)); let h = "", t = "";
    const mrate = (i, p) => p === "aa" ? Math.pow(1 + i / 100, 1 / 12) - 1 : i / 100;
    const months = (n, p) => Math.round(p === "anos" ? n * 12 : n);
    if (fi.t === "inv") {
      const c = g("c") || 0, m = g("m") || 0, r = mrate(g("i"), fv("ip")), n = months(g("n"), fv("np"));
      if (!(n > 0 && n <= 1200 && isFinite(r))) h = `<p class="muted">Preencha a taxa e o prazo.</p>`;
      else {
        let s = c; const rows = []; for (let k = 1; k <= n; k++) { s = s * (1 + r) + m; if (k % 12 === 0 || k === n) rows.push([k, s, c + m * k]) }
        const inv = c + m * n;
        h = box("Você terá", R$(s), 1) + box("Total que você colocou", R$(inv)) + box("Ganhou de juros", R$(s - inv)) + box("Taxa ao mês", P(r * 100));
        const mx = Math.max(...rows.map(x => x[1]), 1);
        t = `<h4 class="pk-h4">Evolução</h4><div class="fi-bars">${rows.map(([k, v, iv]) => `<div class="fi-bar" title="${R$(v)}"><i style="height:${v / mx * 100}%"><em style="height:${iv / v * 100}%"></em></i><small>${k % 12 === 0 ? k / 12 + "a" : k + "m"}</small></div>`).join("")}</div><p class="muted fi-leg"><span class="a"></span> o que você colocou <span class="b"></span> juros</p>`;
      }
    } else if (fi.t === "fin") {
      const v = g("v"), r = g("i") / 100, n = Math.round(g("n")), sac = fv("s") === "sac";
      if (!(v > 0 && n > 0 && n <= 600 && r >= 0)) h = `<p class="muted">Preencha o valor, a taxa e as parcelas.</p>`;
      else {
        const rows = []; let sd = v, tot = 0; const pr = r ? v * r / (1 - Math.pow(1 + r, -n)) : v / n;
        for (let k = 1; k <= n; k++) { const j = sd * r, am = sac ? v / n : pr - j, pa = am + j; sd = Math.max(0, sd - am); tot += pa; rows.push([k, pa, j, am, sd]) }
        h = (sac ? box("1ª parcela", R$(rows[0][1]), 1) + box("Última parcela", R$(rows[n - 1][1])) : box("Parcela fixa", R$(pr), 1)) + box("Total pago", R$(tot)) + box("Total de juros", R$(tot - v)) + box("Você paga a mais", P((tot / v - 1) * 100));
        const q = Math.round(g("q")), em = Math.max(0, Math.round(g("em")) || 0);
        if (q > 0) {   // adianta as últimas parcelas: cada uma é trazida para hoje sem os juros dos meses que faltam
          if (em + q > n) h += `<p class="muted fi-leg">Depois da parcela ${em} só faltam ${Math.max(0, n - em)}.</p>`;
          else { let cheio = 0, hj = 0; for (let k = n - q; k < n; k++) { cheio += rows[k][1]; hj += rows[k][1] / Math.pow(1 + r, k + 1 - em) } h += `<div class="fi-verd parc">Adiantando as ${q} últimas parcelas</div>` + box("Você paga agora", R$(hj), 1) + box("Economia de juros", R$(cheio - hj)) + box("Financiamento termina na parcela", n - q) }
        }
        t = `<h4 class="pk-h4">Tabela de parcelas</h4><div class="fi-tw"><table class="fi-tb"><thead><tr><th>Nº</th><th>Parcela</th><th>Juros</th><th>Amortização</th><th>Saldo devedor</th></tr></thead><tbody>${rows.map(x => `<tr><td>${x[0]}</td><td>${R$(x[1])}</td><td>${R$(x[2])}</td><td>${R$(x[3])}</td><td>${R$(x[4])}</td></tr>`).join("")}</tbody></table></div>`;
      }
    } else if (fi.t === "vista") {
      const v = g("v"), p = g("p"), n = Math.round(g("n")), r = (g("i") || 0) / 100;
      if (!(v > 0 && p > 0 && n > 0 && n <= 600)) h = `<p class="muted">Preencha os valores.</p>`;
      else {
        const tot = p * n, pv = r ? p * (1 - Math.pow(1 + r, -n)) / r : tot;   // parcelas trazidas para hoje
        let ir = NaN; if (tot > v) { let lo = 0, hi = 1; for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2, x = p * (1 - Math.pow(1 + mid, -n)) / mid; if (x > v) lo = mid; else hi = mid } ir = (lo + hi) / 2 * 100 }
        const best = pv < v ? "parc" : "vista";
        h = `<div class="fi-verd ${best}">${best === "vista" ? "💵 Vale mais a pena pagar <b>à vista</b>" : "💳 Vale mais a pena <b>parcelar</b>"}</div>` + box("Total parcelado", R$(tot)) + box("Diferença", R$(tot - v)) + box("Juros escondidos no parcelado", tot > v ? P(ir) + " ao mês" : "nenhum (sem juros)") + box("Parcelas trazidas para hoje", R$(pv));
        t = `<p class="muted fi-leg">Comparamos o preço à vista com o valor das parcelas "trazidas para hoje": se você deixasse o dinheiro rendendo ${P(r * 100)} ao mês e fosse pagando as parcelas, gastaria o equivalente a ${R$(pv)} hoje.</p>`;
      }
    } else if (fi.t === "simples") {
      const c = g("c"), i = g("i") / 100, n = g("n"), ip = fv("ip"), np = fv("np");
      const nn = ip === "am" ? (np === "anos" ? n * 12 : n) : (np === "meses" ? n / 12 : n);
      if (!(c > 0 && isFinite(i) && nn > 0)) h = `<p class="muted">Preencha os valores.</p>`;
      else { const j = c * i * nn; h = box("Montante final", R$(c + j), 1) + box("Juros", R$(j)) + `<p class="muted fi-leg">Juros simples: o juro é sempre calculado sobre o valor inicial (J = C × i × t).</p>` }
    } else {
      const i = g("i") / 100, ip = fv("ip");
      if (!isFinite(i)) h = `<p class="muted">Digite a taxa.</p>`;
      else { const am = ip === "am" ? i : Math.pow(1 + i, 1 / 12) - 1, aa = ip === "aa" ? i : Math.pow(1 + i, 12) - 1, ad = Math.pow(1 + am, 1 / 30) - 1;
        h = box("Ao mês", P(am * 100), ip === "aa") + box("Ao ano", P(aa * 100), ip === "am") + box("Ao dia (30 dias)", P(ad * 100)) + `<p class="muted fi-leg">Taxa equivalente em juros compostos. Repare: 1% ao mês não é 12% ao ano, é ${P((Math.pow(1.01, 12) - 1) * 100)}.</p>` }
    }
    o.innerHTML = h; if (tb) tb.innerHTML = t;
  }
  function fiSet(el) { (fi.a[fi.t] = fi.a[fi.t] || {})[el.dataset.fi] = el.value; lsSet("pk-fin", fi); finPaint() }
  function body() {
    if (cs.tab === "conv") {
      const ks = Object.keys(UN[cv.g]); if (!ks.includes(cv.a)) cv.a = ks[0]; if (!ks.includes(cv.b)) cv.b = ks[1];
      return `<div class="ca-conv"><div class="pk-seg">${Object.keys(UN).map(g => `<button class="${g === cv.g ? "on" : ""}" data-cv-g="${g}">${g}</button>`).join("")}</div>
        <div class="cv-row"><label class="inp"><input id="cv-v" value="${esc(cv.v)}" inputmode="decimal" aria-label="Valor"></label><select id="cv-a">${ks.map(k => `<option${k === cv.a ? " selected" : ""}>${esc(k)}</option>`).join("")}</select>
          <button class="iconbtn" data-cv="swap" title="Inverter" aria-label="Inverter unidades">⇄</button><select id="cv-b">${ks.map(k => `<option${k === cv.b ? " selected" : ""}>${esc(k)}</option>`).join("")}</select></div>
        <div class="cv-out" id="cv-out"></div><h4 class="pk-h4">Em todas as unidades</h4><div class="cv-all" id="cv-all"></div></div>`;
    }
    if (cs.tab === "fin") return finBody();
    if (cs.tab === "pct") return `<div class="ca-pct">${PQ.map((q, i) => { const n = (k, ph) => `<label class="inp"><input data-pct="${k}${i}" inputmode="decimal" value="${esc(pc[k + i] || "")}" placeholder="${ph}" aria-label="${q[0]}: ${k === "a" ? "primeiro" : "segundo"} número"></label>`; return `<div class="cp-card"><b>${q[0]}</b><div class="cp-l"><span>${q[1][0]}</span>${n("a", q[2])}<span>${q[1][1]}</span>${n("b", q[3])}<span>${q[1][2]}</span></div><strong id="cp-o${i}">—</strong></div>` }).join("")}</div>`;
    if (["conta", "regra", "datas"].includes(cs.tab)) return exBody();
    return `<div class="ca${cs.sci ? " sci" : ""}"><div class="ca-main">
        <div class="ca-disp"><div class="ca-top"><button class="ca-mode" data-ca="sci">${cs.sci ? "Normal" : "Científica"}</button>${cs.sci ? `<button class="ca-mode" data-ca="deg">${cs.deg ? "Graus" : "Radianos"}</button>` : ""}</div><button class="ca-exp" id="ca-exp" data-ca="copy" title="Copiar resultado" aria-label="Copiar resultado"></button><div class="ca-res" id="ca-res"></div></div>
        ${cs.sci ? `<div class="ca-sci">${SCI.map(([l, v]) => `<button data-ca-k="${esc(v)}">${l}</button>`).join("")}</div>` : ""}
        <div class="ca-keys">${KB.map(([l, v]) => `<button class="${/^[0-9,]$/.test(l) ? "n" : l === "=" ? "eq" : l === "C" || l === "⌫" ? "fn" : "op"}" data-ca-k="${esc(v || l)}">${l}</button>`).join("")}</div></div>
      <aside class="ca-side"><div class="ca-hh"><b>Histórico</b><button class="btn ghost sm" data-ca="clear">Limpar</button></div><div class="ca-hist" id="ca-hist"></div></aside></div>`;
  }
  function render() {
    const el = $("#ca-root"); if (!el) return;
    el.innerHTML = `<div class="pk-seg big pk-rol">${[["calc", "Contas"], ["conv", "Conversor"], ["pct", "Porcentagem"], ["fin", "Financeira"], ["conta", "Dividir a conta"], ["regra", "Regra de três"], ["datas", "Datas"]].map(([k, n]) => `<button class="${cs.tab === k ? "on" : ""}" data-ca-tab="${k}">${n}</button>`).join("")}</div>${body()}`;
    if (cs.tab === "calc") paint(); else if (cs.tab === "conv") convPaint(); else if (cs.tab === "fin") finPaint(); else if (cs.tab === "pct") pctPaint(); else exPaint();
  }
  function mount(el) { el.innerHTML = `<div id="ca-root"></div>`; render() }
  document.addEventListener("click", e => {
    if (!$("#ca-root")) return; let b;
    if ((b = e.target.closest("[data-ca-k]"))) { press(b.dataset.caK); return }
    if ((b = e.target.closest("[data-ca-tab]"))) { cs.tab = b.dataset.caTab; render(); return }
    if ((b = e.target.closest("[data-ca-h]"))) { const h = cs.hist[+b.dataset.caH]; if (h) { const v = pn(h.r); if (isFinite(v)) { cs.exp = String(v); cs.ans = v; cs.done = true; paint() } } return }
    if ((b = e.target.closest("[data-fi-t]"))) { fi.t = b.dataset.fiT; lsSet("pk-fin", fi); render(); return }
    if ((b = e.target.closest("[data-cv-g]"))) { cv.g = b.dataset.cvG; lsSet("pk-cv-g", cv.g); cv.a = cv.b = ""; render(); return }
    if ((b = e.target.closest("[data-cv]"))) { [cv.a, cv.b] = [cv.b, cv.a]; render(); return }
    if ((b = e.target.closest("[data-ca]"))) { const a = b.dataset.ca; if (a === "copy") { const t = cs.done ? fmt(cs.ans) : preview().replace("= ", ""); if (t) navigator.clipboard && navigator.clipboard.writeText(t).then(() => toast(`Resultado copiado: ${t}`), () => { }); return } if (a === "sci") { cs.sci = !cs.sci; lsSet("pk-calc-sci", cs.sci) } else if (a === "deg") { cs.deg = !cs.deg; lsSet("pk-calc-deg", cs.deg) } else if (a === "clear") { cs.hist = []; lsSet("pk-calc-hist", []) } render() }
  });
  document.addEventListener("input", e => { if (!$("#ca-root")) return; if (e.target.id === "cv-v") { cv.v = e.target.value; convPaint() } else if (e.target.dataset.pct) { pc[e.target.dataset.pct] = e.target.value; lsSet("pk-pct", pc); pctPaint() } else if (e.target.dataset.ex) { ex[e.target.dataset.ex] = e.target.value; lsSet("pk-calc-ex", ex); exPaint() } else if (e.target.dataset && e.target.dataset.fi) fiSet(e.target) });
  document.addEventListener("change", e => { if (!$("#ca-root")) return; if (e.target.tagName === "SELECT" && e.target.dataset.fi) { fiSet(e.target); return } if (e.target.dataset.ex) { ex[e.target.dataset.ex] = e.target.value; lsSet("pk-calc-ex", ex); exPaint(); return } if (e.target.id === "cv-a") { cv.a = e.target.value; convPaint() } else if (e.target.id === "cv-b") { cv.b = e.target.value; convPaint() } });
  document.addEventListener("keydown", e => {
    if (!$("#ca-exp") || cs.tab !== "calc" || /input|textarea|select/i.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, map = { Enter: "eq", "=": "eq", Backspace: "back", Escape: "c", Delete: "c", ",": ".", x: "*", X: "*" };
    if (/^[0-9.+\-*/^()%!]$/.test(k) || map[k]) { e.preventDefault(); press(map[k] || k) }
  });
  PK.calc = { mount, val, stop() { }, evaluate };
})();
