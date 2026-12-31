/* Jogos Enzola — Conquiste o Enzola (Minigames): simulador de namoro cômico, em cinco dias, com escolhas, minijogos e 19 finais.
   As falas ficam em namoro-falas.js. Missões, medalhas e desafio do dia: arcade-base.js. Moedas: fonte "namoro" (namoro.sql).
   Salvo no aparelho e na conta (game_saves, jogo "namoro"): finais descobertos e a história em andamento (volta no começo do dia). */
(function () {
  const U = 3, DIAS = 5, UNI = "abcdefghijklmnopqrstuvwxyz";
  let R = null, S = null, dono = "", sT = 0, rnd = Math.random, espera = null, teclas = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pega = (L, f = rnd) => L[Math.floor(f() * L.length)], num = n => Math.round(n).toLocaleString("pt-BR"), dorme = ms => new Promise(ok => setTimeout(ok, ms));
  const mistura = L => { const o = L.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[o[i], o[j]] = [o[j], o[i]] } return o };
  const calmo = () => typeof mgReduce === "function" && mgReduce(), semTempo = () => lsGet("nm-calma") === true, q$ = s => document.querySelector(".nm " + s);

  /* ---------- salvo ---------- */
  const K = () => "namoro:" + (user ? user.id : "anon"), zero = () => ({ fin: {}, n: 0, run: null, em: 0 });
  const junta = (a, b) => { const o = { ...zero(), ...a }; if (!b || typeof b !== "object") return o; o.fin = { ...(a.fin || {}) }; for (const k in b.fin || {}) if (NM.FINAIS[k]) o.fin[k] = Math.max(o.fin[k] || 0, +b.fin[k] || 0); o.n = Math.max(+a.n || 0, +b.n || 0); if ((+b.em || 0) > (+a.em || 0)) { o.run = b.run || null; o.em = b.em } return o };
  function le() { if (dono === K() && S) return; dono = K(); S = junta(zero(), lsGet(dono)); nuvem() }
  async function nuvem() { if (!user || !sb) return; const k = dono; try { const { data } = await sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "namoro").maybeSingle(); if (k === dono && data && data.data) { S = junta(S, data.data); lsSet(dono, S); if (!R && q$(".nm-ini")) inicio() } } catch (e) { } }
  function salva() { if (!S) return; S.em = Date.now(); lsSet(dono, S); clearTimeout(sT); const k = dono; sT = setTimeout(() => { if (user && sb && k === K()) sb.from("game_saves").upsert({ user_id: user.id, game: "namoro", data: S, updated_at: new Date().toISOString() }).then(() => { }, () => { }) }, 900) }
  const achados = () => Object.keys(NM.FINAIS).filter(k => S.fin[k]).length, TOT = () => Object.keys(NM.FINAIS).length;

  /* ---------- desenhos ---------- */
  const sv = (d, c = "currentColor", v = 24) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true" fill="${c}">${d}</svg>`;
  const IC = {
    a: sv('<path d="M12 21C5 15.500 2 12 2 8.200 2 5.300 4.200 3.200 7 3.200c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 2.800 0 5 2.100 5 5C22 12 19 15.500 12 21Z"/>'),
    r: sv('<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM7.200 9.600c.3-1.500 2.700-1.500 3 0a.8.800 0 0 1-1.500.3c-.1-.2-.2-.2-.3 0a.8.800 0 0 1-1.200-.3Zm6.600 0c.3-1.500 2.700-1.500 3 0a.8.800 0 0 1-1.500.3c-.1-.2-.2-.2-.3 0a.8.800 0 0 1-1.200-.3ZM6.500 13h11a5.500 5.500 0 0 1-11 0Z"/>'),
    c: sv('<path fill-rule="evenodd" d="M12 2l8 3v6c0 5-3.300 8.900-8 11-4.700-2.100-8-6-8-11V5l8-3Zm-1.200 13.600 5.700-5.700-1.600-1.600-4.100 4.100-1.900-1.900-1.600 1.600 3.500 3.500Z"/>'),
    f: sv('<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 .01 0ZM8 8.500a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3Zm8 0a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3ZM7 14h10v2H7Z"/>'),
  };
  const NOMES = { a: "Amor", r: "Risada", c: "Confiança" }, EMO = {
    a: `<g fill="#ff4f7b"><path d="M32 50C14 37 8 29 8 20 8 13 13 8 20 8c5 0 9 3 12 7 3-4 7-7 12-7 7 0 12 5 12 12 0 9-6 17-24 30Z"/><path d="M17 17q2-4 6-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
    r: `<circle cx="32" cy="30" r="23" fill="#ffd43b"/><path d="M18 25q4-7 9 0M37 25q4-7 9 0" stroke="#5c3b00" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 33h28a14 14 0 0 1-28 0Z" fill="#7d1022"/><path d="M8 32q-6 8 0 11 6-3 0-11ZM56 32q-6 8 0 11 6-3 0-11Z" fill="#5cc2ff"/>`,
    c: `<path d="M32 5l21 8v15c0 13-8 22-21 28C19 50 11 41 11 28V13Z" fill="#3ecf8e"/><path d="M21 30l8 8 15-16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    ruim: `<path d="M20 14q14-10 26 2 12 4 6 16-2 10-14 8-12 8-20-2-12-2-8-14 0-9 10-10Z" fill="#7b879f"/><path d="M34 26l-9 14h8l-4 14 14-18h-8l5-10Z" fill="#ffd43b"/>`,
    pensa: `<path d="M12 6h40a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H26L12 60l2-8h-2A10 10 0 0 1 2 42V16A10 10 0 0 1 12 6Z" fill="#fff"/><circle cx="16" cy="32" r="6" fill="#33415f"/><circle cx="32" cy="32" r="6" fill="#33415f"/><circle cx="48" cy="32" r="6" fill="#33415f"/>`,
  };
  const QUEM = { e: ["Enzola"], n: [""], sogra: ["Dona Enzolina", "loja/h-flores.webp"], lobo: ["Lobo José", "loja/p-lobo.webp"], tigre: ["Tigre Pensativo", "loja/p-tigre.webp"], "x-pato": ["Pato Josefo", "loja/p-x-pato.webp"], "x-hamster": ["Hamster", "loja/p-x-hamster.webp"], c13: ["Vaca Esperta", "loja/p-c13.webp"], c2: ["Galo de Casaco", "loja/p-c2.webp"], c17: ["Gatinho", "loja/p-c17.webp"], c1: ["Cão do Zap", "loja/p-c1.webp"] };
  const skImg = k => k === "classico" ? "hipopotamo.webp" : `loja/h-${k}.webp`, fundo = k => `namoro/${k}.webp`;

  /* ---------- espera de toque: cada passo da história é uma promessa; sair do jogo troca o R e tudo para ---------- */
  const vivo = r => r === R && !!q$(".nm-cx");
  const toque = r => new Promise(ok => { espera = v => { if (!vivo(r)) return; espera = null; ok(v) } });
  const passo = r => { if (!vivo(r)) throw "saiu" };

  /* ---------- tela ---------- */
  function cena(bg, sk) { const b = q$(".nm-bg"); if (!b) return; if (bg && b.dataset.k !== bg) { b.dataset.k = bg; b.style.backgroundImage = `url(${fundo(bg)})`; b.classList.remove("entra"); void b.offsetWidth; b.classList.add("entra") } const e = q$(".nm-enz"); e.hidden = !sk; if (sk && e.dataset.k !== sk) { e.dataset.k = sk; e.src = skImg(sk) } }
  function visita(w) { const o = q$(".nm-out"), d = QUEM[w]; if (!o) return; o.hidden = !(d && d[1]); if (d && d[1] && !o.src.endsWith(d[1])) o.src = d[1]; o.classList.toggle("vira", w === "sogra"); q$(".nm-st").classList.toggle("dois", !o.hidden) }
  function anima(k) { const e = q$(".nm-enz"), m = q$(".nm-emo"); if (!e) return; e.classList.remove("a", "r", "c", "ruim"); void e.offsetWidth; if (EMO[k] && k !== "pensa") e.classList.add(k); if (m) { m.innerHTML = EMO[k] ? `<svg viewBox="0 0 64 60" aria-hidden="true">${EMO[k]}</svg>` : ""; m.classList.remove("on"); void m.offsetWidth; if (EMO[k]) m.classList.add("on") } }
  function medidas() { if (!R) return; for (const k of ["a", "r", "c"]) { const b = q$(`[data-nm-m="${k}"]`); if (b) { b.querySelector("i b").style.transform = `scaleX(${R.v[k] / 100})`; b.setAttribute("aria-label", `${NOMES[k]}: ${Math.round(R.v[k])} de 100`) } } const d = q$("#nm-d"), g = q$("#nm-g"); if (d) d.textContent = R.modo === "rapido" ? "Rápido" : `${Math.min(R.dia, DIAS)} de ${DIAS}`; if (g) g.textContent = "R$ " + R.din }
  function caixa(h, cls = "") { const c = q$(".nm-cx"); if (c) { c.className = "nm-cx " + cls; c.innerHTML = h; const t = q$(".nm-stage").getBoundingClientRect().top; if (t < 60) window.scrollBy({ top: t - 84, behavior: "auto" }) } return c }
  /* fala: o texto aparece aos poucos; o primeiro toque completa, o segundo continua */
  async function diz(r, w, txt, o = {}) {
    passo(r); if (w !== "e" && w !== "n") visita(w); else if (!o.fica) visita("n"); AK.snd("vira");
    const nm = QUEM[w][0]; caixa(`<div class="nm-fala${w === "n" ? " narra" : ""}" data-nm="vai">${nm ? `<b class="nm-nome">${esc(nm)}</b>` : ""}<p><span class="nm-t"></span><span class="nm-r"></span></p><button class="nm-seg" data-nm="vai" aria-label="Continuar">Continuar ${sv('<path d="M8 5l8 7-8 7z"/>')}</button></div>`);
    const a = q$(".nm-t"), b = q$(".nm-r"), al = q$(".nm-viva"); if (al) al.textContent = (nm ? nm + ": " : "") + txt; if (calmo()) a.textContent = txt; else { let i = 0, fim = false; const t = toque(r).then(() => { fim = true }); while (i < txt.length && !fim) { i = Math.min(txt.length, i + 2); if (!a.isConnected) break; a.textContent = txt.slice(0, i); b.textContent = txt.slice(i); await dorme(28) } passo(r); a.textContent = txt; b.textContent = ""; if (!fim) espera = null; void t }
    const s = q$(".nm-fala"); if (s) s.classList.add("ok"); if (o.direto) return; await toque(r); passo(r);
  }
  const conta = s => { const o = { a: 0, r: 0, c: 0 }; for (const m of (s || "").matchAll(/([arc])(-?\d+)/g)) o[m[1]] += +m[2]; return o };
  const HUM = r => NM.HUM[r.hum], forte = e => ["a", "r", "c"].reduce((m, k) => e[k] > e[m] ? k : m, "a");
  function efeito(r, op) { const e = conta(op[2]), h = HUM(r); if (h && op[0] === h.mais) e[forte(e)]++; if (h && op[0] === h.menos) e[forte(e)]--; return e }
  function aplica(r, e, marca) {
    const ch = []; for (const k of ["a", "r", "c"]) if (e[k]) { r.v[k] = clamp(r.v[k] + e[k] * U, 0, 100); ch.push(`<span class="${e[k] > 0 ? "" : "neg"} ${k}">${IC[k]}${e[k] > 0 ? "+" : "−"}${Math.abs(e[k] * U)}</span>`) }
    if (marca) r.fl[marca] = (r.fl[marca] || 0) + 1; const tot = e.a + e.r + e.c; anima(tot <= 0 ? "ruim" : forte(e)); AK.snd(tot <= 0 ? "quebra" : tot >= 4 ? "ouro" : "ponto"); if (tot > 0) AK.vib(12); medidas(); AK.max("amor", Math.round(r.v.a)); AK.max("riso", Math.round(r.v.r)); AK.max("conf", Math.round(r.v.c));
    const p = q$(".nm-pop"); if (p) { p.innerHTML = ch.join(""); p.classList.remove("on"); void p.offsetWidth; p.classList.add("on") } return tot;
  }
  /* pergunta com quatro jeitos de responder. rapida: tem relógio. Devolve a opção (ou null se o tempo acabou) */
  async function pergunta(r, w, txt, ops, o = {}) {
    await diz(r, w, txt, { fica: true, direto: true }); anima("pensa"); const L = o.fixa ? ops.map((x, i) => i) : mistura(ops.map((x, i) => i)), tempo = o.tempo && !semTempo() ? o.tempo : 0; let ajuda = false, t0 = 0, raf = 0;
    const f = q$(".nm-fala"); if (!f) throw "saiu"; f.removeAttribute("data-nm"); f.classList.add("perg"); const bt = f.querySelector(".nm-seg"); if (bt) bt.remove();
    const div = document.createElement("div"); div.className = "nm-ops"; div.innerHTML = `${tempo ? `<div class="nm-tempo" role="timer" aria-label="Resposta rápida"><i></i></div>` : ""}<div class="nm-l">${L.map((i, n) => `<button data-nm="op:${i}"><kbd>${n + 1}</kbd><span>${esc(ops[i][1])}</span></button>`).join("")}</div>${o.semAjuda ? "" : `<div class="nm-aj"><small>Pedir ajuda</small>${[["vaca", "c13", "Vaca: mostra a melhor resposta"], ["gato", "c17", "Gatinho: tira a pior resposta"], ["tigre", "tigre", "Tigre: mostra o que cada resposta mexe"]].map(([k, img, d]) => `<button data-nm="aj:${k}" aria-label="${d}. Restam ${r.aj[k]}" title="${d}" ${r.aj[k] ? "" : "disabled"}><img src="loja/p-${img}.webp" alt=""><b>${r.aj[k]}</b></button>`).join("")}</div>`}`; q$(".nm-cx").appendChild(div); if (innerWidth < 861) div.scrollIntoView({ block: "nearest", behavior: calmo() ? "auto" : "smooth" });
    teclas = n => { const b = div.querySelectorAll(".nm-l button")[n - 1]; if (b && !b.disabled) b.click() };
    let gasto = 0, ult = performance.now(); t0 = 1; const anda = n => { if (!vivo(r) || !t0) return; if (!document.hidden && !$("#modal").innerHTML) gasto += Math.min(200, n - ult); ult = n; const b = div.querySelector(".nm-tempo i"); if (b) b.style.transform = `scaleX(${Math.max(0, 1 - gasto / tempo)})`; if (gasto >= tempo) { if (espera) espera("fim") } else raf = requestAnimationFrame(anda) }; if (tempo) raf = requestAnimationFrame(anda);
    let v; for (; ;) {
      v = await toque(r); passo(r); if (v === "fim" || /^op:/.test(v)) break;
      if (/^aj:/.test(v) && !ajuda) {
        const k = v.slice(3); if (!r.aj[k]) continue; r.aj[k]--; ajuda = true; AK.add("ajuda"); AK.snd("poder"); const nota = L.map(i => { const e = efeito(r, ops[i]); return [e.a + e.r + e.c, i] }).sort((a, b) => b[0] - a[0]); div.querySelectorAll(".nm-aj button").forEach(b => { b.disabled = true });
        if (k === "vaca") div.querySelector(`[data-nm="op:${nota[0][1]}"]`).classList.add("boa"); if (k === "gato") { const b = div.querySelector(`[data-nm="op:${nota[nota.length - 1][1]}"]`); b.disabled = true; b.classList.add("fora") }
        if (k === "tigre") { r.fl.tigre = (r.fl.tigre || 0) + 1; toast("Tigre: " + pega(NM.TIGRE, Math.random)); for (const i of L) { const e = efeito(r, ops[i]), b = div.querySelector(`[data-nm="op:${i}"]`); b.insertAdjacentHTML("beforeend", `<em>${["a", "r", "c"].filter(x => e[x]).map(x => `<u class="${x}${e[x] < 0 ? " neg" : ""}" title="${NOMES[x]} ${e[x] > 0 ? "sobe" : "desce"}">${IC[x]}</u>`).join("")}</em>`) } }
      }
    }
    t0 = 0; cancelAnimationFrame(raf); teclas = null; if (v === "fim") { r.sil++; AK.max("vacuo", r.sil); return null } return ops[+v.slice(3)];
  }
  /* uma rodada: pergunta, resposta, efeito e a reação dele */
  async function rodada(r, w, txt, ops, o = {}) {
    const op = await pergunta(r, w, txt, ops, o); if (!op) { aplica(r, { a: -2, r: 0, c: -1 }); return diz(r, "e", pega(NM.VACUO), { fica: o.fica }) }
    r.resp++; AK.add("resp"); AK.add("j_" + op[0]); const tot = aplica(r, efeito(r, op), op[4]); r.seq = tot >= 3 ? r.seq + 1 : 0; AK.max("seq", r.seq); await diz(r, "e", op[3], { fica: o.fica });
  }

  /* ---------- minijogos: devolvem de 0 a 3 ---------- */
  const MG = { olhar: ["Troca de olhares", "Pare o marcador na parte verde. São três tentativas."], danca: ["Dança do casco", "Decore os passos e repita. A cada rodada entra mais um."], pega: ["Chuva de melancia", "Arraste o Enzola para pegar as melancias. Fuja dos chinelos."] };
  async function mini(r, k) {
    passo(r); visita("n"); const [n, d] = MG[k]; caixa(`<div class="nm-mg"><h3>${n}</h3><p>${d}</p><button class="btn" data-nm="vai">Começar</button></div>`); await toque(r); passo(r); const p = await ({ olhar, danca, pega: chuva })[k](r); passo(r); teclas = null; r.mg += p; r.nmg++; AK.add("mini"); if (p === 3) AK.add("perf");
    const e = [{ a: -1, r: 1, c: 0 }, { a: 0, r: 1, c: 0 }, { a: 1, r: 1, c: 1 }, { a: 2, r: 2, c: 1 }][p]; aplica(r, e);
    caixa(`<div class="nm-mg"><div class="nm-est">${AK.estSvg(p, 34)}</div><p>${["Foi um desastre. Pelo menos ele riu.", "Deu para o gasto.", "Muito bom! Ele percebeu.", "Perfeito! Ele contou para a mãe."][p]}</p><button class="btn" data-nm="vai">Continuar</button></div>`); await toque(r); passo(r);
  }
  async function olhar(r) {
    let ok = 0; for (let i = 0; i < 3; i++) {
      const w = [26, 20, 15][i], x0 = 8 + rnd() * (84 - w), vel = [.9, 1.25, 1.65][i]; caixa(`<div class="nm-mg"><h3>Troca de olhares <small>${i + 1} de 3</small></h3><div class="nm-barra"><i style="left:${x0}%;width:${w}%"></i><b></b></div><button class="btn nm-ja" data-nm="ja">Agora!</button></div>`);
      const b = q$(".nm-barra b"), cx = q$(".nm-barra"); let p = 0, on = true, t0 = performance.now(); const an = n => { if (!on || !vivo(r)) return; const t = (n - t0) / 1000 * vel; p = 50 - 50 * Math.cos(t * 2.2); b.style.left = p + "%"; requestAnimationFrame(an) }; requestAnimationFrame(an); teclas = () => espera && espera("ja");
      await toque(r); on = false; passo(r); const bom = p >= x0 - 1.5 && p <= x0 + w + 1.5; if (bom) ok++; cx.classList.add(bom ? "bom" : "mal"); AK.snd(bom ? "ouro" : "quebra"); await dorme(650);
    } return ok;
  }
  async function danca(r) {
    const S4 = [["↑", "Cima", "M12 4l8 9h-5v7H9v-7H4z"], ["→", "Direita", "M20 12l-9 8v-5H4V9h7V4z"], ["↓", "Baixo", "M12 20l-8-9h5V4h6v7h5z"], ["←", "Esquerda", "M4 12l9-8v5h7v6h-7v5z"]]; let ok = 0;
    for (let i = 0; i < 3; i++) {
      const L = Array.from({ length: 3 + i }, () => Math.floor(rnd() * 4)); caixa(`<div class="nm-mg"><h3>Dança do casco <small>${i + 1} de 3</small></h3><p class="nm-vez" role="status">Decore…</p><div class="nm-dan">${S4.map((s, n) => `<button data-nm="d:${n}" aria-label="${s[1]}" disabled>${sv(`<path d="${s[2]}"/>`)}</button>`).join("")}</div></div>`); const B = [...document.querySelectorAll(".nm .nm-dan button")]; await dorme(600);
      for (const n of L) { passo(r); B[n].classList.add("on"); AK.snd("fruta", n * 2); anima(""); await dorme(430 - i * 50); B[n].classList.remove("on"); await dorme(140) } passo(r);
      q$(".nm-vez").textContent = "Sua vez!"; B.forEach(b => { b.disabled = false }); teclas = n => B[n - 1] && B[n - 1].click(); let bom = true; for (const n of L) { let v; do { v = await toque(r) } while (!/^d:/.test(v)); passo(r); const m = +v.slice(2); B[m].classList.add(m === n ? "on" : "x"); AK.snd(m === n ? "fruta" : "quebra", m * 2); setTimeout(() => B[m].classList.remove("on"), 160); if (m !== n) { bom = false; break } }
      B.forEach(b => { b.disabled = true }); if (bom) { ok++; anima("r") } q$(".nm-vez").textContent = bom ? "Isso!" : "Pisou no casco dele."; await dorme(750); passo(r);
    } return ok;
  }
  function chuva(r) {
    return new Promise((ok, no) => {
      caixa(`<div class="nm-mg"><h3>Chuva de melancia <small id="nm-pg">0</small></h3><canvas class="nm-cv" width="720" height="440" aria-label="Pegue as melancias"></canvas><p class="nm-dicam">Arraste ou use as setas</p></div>`); const cv = q$(".nm-cv"), c = cv.getContext("2d"), en = new Image(); en.src = skImg(q$(".nm-enz").dataset.k || "classico"); let x = 360, alvo = 360, L = [], t = 0, prox = 0, n = 0, ult = 0, dir = 0, pisca = 0;
      const pt = e => { const b = cv.getBoundingClientRect(); alvo = clamp((e.clientX - b.left) / b.width * 720, 50, 670) }; cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId) } catch (er) { } pt(e) }; cv.onpointermove = pt; const kd = e => { if (e.key === "ArrowLeft") dir = -1; else if (e.key === "ArrowRight") dir = 1; else return; e.preventDefault() }, ku = e => { if (/^Arrow/.test(e.key)) dir = 0 }; addEventListener("keydown", kd); addEventListener("keyup", ku);
      const fim = f => { removeEventListener("keydown", kd); removeEventListener("keyup", ku); f() };
      const an = now => {
        if (!vivo(r) || !cv.isConnected) return fim(() => no("saiu")); const dt = Math.min(.04, (now - (ult || now)) / 1000); ult = now; if (document.hidden || $("#modal").innerHTML) return requestAnimationFrame(an); t += dt; if (dir) alvo = clamp(alvo + dir * 620 * dt, 50, 670); x += (alvo - x) * Math.min(1, dt * 14); prox -= dt; pisca -= dt;
        if (prox <= 0 && t < 14) { prox = .62 - t * .018; const ruim = rnd() < .26; L.push({ x: 50 + rnd() * 620, y: -40, v: 190 + t * 15 + rnd() * 60, ruim, a: rnd() * 6 }) }
        for (const o of L) { o.y += o.v * dt; o.a += dt * 3; if (!o.ok && o.y > 300 && o.y < 400 && Math.abs(o.x - x) < 66) { o.ok = true; if (o.ruim) { n = Math.max(0, n - 2); pisca = .4; AK.snd("quebra") } else { n++; AK.snd("fruta", Math.min(10, n)) } const e = q$("#nm-pg"); if (e) e.textContent = n } } L = L.filter(o => !o.ok && o.y < 480);
        const g = c.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, "#3b1f63"); g.addColorStop(1, "#7a2f6b"); c.fillStyle = g; c.fillRect(0, 0, 720, 440); c.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc((i * 131) % 720, (i * 83) % 330, 3 + i % 4, 0, 7); c.fill() } c.fillStyle = "#4b8a3f"; c.fillRect(0, 404, 720, 36); c.fillStyle = "#ffd43b"; c.fillRect(0, 0, 720 * Math.max(0, 1 - t / 15), 8);
        for (const o of L) { c.save(); c.translate(o.x, o.y); c.rotate(o.ruim ? o.a : Math.sin(o.a) * .4); if (o.ruim) { c.fillStyle = "#2f7de0"; c.beginPath(); c.ellipse(0, 0, 17, 36, 0, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, 6); c.lineTo(0, -16); c.lineTo(14, 6); c.stroke() } else { for (const [R1, k] of [[34, "#1f8a3d"], [29, "#e8fbd0"], [25, "#ff4d6d"]]) { c.fillStyle = k; c.beginPath(); c.arc(0, -10, R1, 0, Math.PI); c.fill() } c.fillStyle = "#3a0a14"; for (const a of [-12, 0, 12]) { c.beginPath(); c.ellipse(a, -1 + (a ? 0 : 6), 2, 3.5, 0, 0, 7); c.fill() } } c.restore() }
        if (en.complete && en.naturalWidth) { const h = 150, w = h * en.naturalWidth / en.naturalHeight; c.save(); if (pisca > 0) c.globalAlpha = .55; c.drawImage(mgSprite(en, w), x - w / 2, 412 - h, w, h); c.restore() } if (t >= 15) return fim(() => ok(n >= 13 ? 3 : n >= 8 ? 2 : n >= 4 ? 1 : 0)); requestAnimationFrame(an);
      }; requestAnimationFrame(an);
    });
  }

  /* ---------- história ---------- */
  const novo = modo => ({ modo, dia: 1, v: { a: 15, r: 10, c: 10 }, din: 100, fl: {}, sil: 0, vis: [], ev: [], zap: [], mg: 0, nmg: 0, seq: 0, resp: 0, aj: modo === "rapido" ? { vaca: 1, gato: 1, tigre: 1 } : { vaca: 2, gato: 2, tigre: 2 }, hum: "", ini: null });
  const guarda = r => { if (r.modo !== "historia" || AK.dia) return; S.run = JSON.parse(JSON.stringify(r)); salva() };
  async function titulo(r, a, b) { passo(r); visita("n"); q$(".nm-enz").hidden = true; caixa(`<div class="nm-mg nm-tit"><h3>${esc(a)}</h3><p>${esc(b)}</p><button class="btn" data-nm="vai">Vamos</button></div>`); AK.snd("mundo"); await toque(r); passo(r) }
  async function joga(r) {
    try {
      medidas(); if (r.modo === "rapido") { r.hum = pega(Object.keys(NM.HUM)); await encontro(r, pega(Object.keys(NM.LUG))); return acaba(r, null) }
      for (; r.dia <= DIAS; r.dia++) {
        guarda(r); medidas(); r.hum = pega(Object.keys(NM.HUM)); const antes = r.v.a + r.v.r + r.v.c;
        if (r.dia === 1) { const i = r.ini == null ? Math.floor(rnd() * NM.INICIO.length) : r.ini, I = NM.INICIO[i]; r.ini = i; cena(I.bg, null); await titulo(r, "Dia 1: " + I.t, "Toda história de amor começa com um erro. Vamos ao seu."); cena(I.bg, null); for (const [w, t] of I.seq) { if (w === "e") cena(I.bg, I.sk); await diz(r, w, t) } for (const [t, ops] of mistura(NM.P1).slice(0, 3)) await rodada(r, "e", t, ops) }
        else if (r.dia < DIAS) { cena("rua", null); await titulo(r, "Dia " + r.dia, `Humor dele hoje: ${HUM(r).n}. ${HUM(r).d}`); await zap(r); const L = await mapa(r); await encontro(r, L) }
        else return await final(r);
        if (r.v.a <= 0) return acaba(r, "bloqueado"); await resumo(r, r.v.a + r.v.r + r.v.c - antes);
      }
    } catch (e) { if (e !== "saiu") throw e }
  }
  async function zap(r) {
    const L = NM.ZAP.map((z, i) => i).filter(i => !r.zap.includes(i)), i = pega(L.length ? L : [0]), z = NM.ZAP[i]; r.zap.push(i); visita("n"); cena("rua", null); const ops = mistura(z[2].map((x, n) => n));
    caixa(`<div class="nm-zap"><header><img src="hipopotamo.webp" alt=""><div><b>Enzola</b><small>online</small></div></header><div class="nm-cv2"><p>${esc(z[0])}</p><p>${esc(z[1])}</p></div><div class="nm-l">${ops.map(n => `<button data-nm="op:${n}"><span>${esc(z[2][n][1])}</span></button>`).join("")}</div></div>`); AK.snd("ponto"); teclas = n => { const b = document.querySelectorAll(".nm .nm-l button")[n - 1]; if (b) b.click() };
    let v; do { v = await toque(r) } while (!/^op:/.test(v)); passo(r); teclas = null; const op = z[2][+v.slice(3)], c = q$(".nm-cv2"); q$(".nm-l").remove(); c.insertAdjacentHTML("beforeend", `<p class="eu">${esc(op[1])}</p>`); await dorme(700); passo(r); aplica(r, efeito(r, op)); r.resp++; AK.add("resp"); c.insertAdjacentHTML("beforeend", `<p>${esc(op[3])}</p>`); q$(".nm-zap").insertAdjacentHTML("beforeend", `<button class="btn" data-nm="vai">Marcar um encontro</button>`); await toque(r); passo(r);
  }
  async function mapa(r) {
    cena("rua", null); visita("n"); caixa(`<div class="nm-mapa"><h3>Onde vai ser o encontro?</h3><div>${Object.entries(NM.LUG).map(([k, l]) => { const f = r.vis.includes(k); return `<button data-nm="l:${k}"${f ? " disabled" : ""}><img src="${fundo(k)}" alt="" loading="lazy"><b>${esc(l.n)}</b><small>${f ? "Vocês já foram" : esc(l.dic)}</small></button>` }).join("")}</div></div>`); let v; do { v = await toque(r) } while (!/^l:/.test(v)); passo(r); const k = v.slice(2); r.vis.push(k); AK.snd("pulo"); AK.max("lug", new Set([...(S.lug || []), k]).size); S.lug = [...new Set([...(S.lug || []), k])]; salva(); return k;
  }
  async function presente(r) {
    caixa(`<div class="nm-mapa nm-pres"><h3>Vai levar um presente?</h3><p>Você tem <b>R$ ${r.din}</b> para a história inteira.</p><div>${NM.PRES.map((p, i) => `<button data-nm="p:${i}"${p[2] > r.din ? " disabled" : ""}><b>${esc(p[1])}</b><small>${p[2] ? "R$ " + p[2] : "Grátis"}</small></button>`).join("")}</div></div>`); let v; do { v = await toque(r) } while (!/^p:/.test(v)); passo(r); const p = NM.PRES[+v.slice(2)]; r.din -= p[2]; medidas(); if (p[2]) AK.add("presente"); return p;
  }
  async function encontro(r, k) {
    const L = NM.LUG[k]; cena(k, null); let p = NM.PRES[0]; if (r.modo !== "rapido") p = await presente(r); await titulo(r, L.n, r.modo === "rapido" ? `${L.sub} Humor dele hoje: ${HUM(r).n.toLowerCase()}.` : L.sub);
    for (const [w, t] of L.abre) { if (w === "e") cena(k, L.sk); await diz(r, w, t, { fica: w !== "n" }) } cena(k, L.sk); if (p[0] !== "nada") { await diz(r, "n", `Você entrega: ${p[1].toLowerCase()}.`); aplica(r, conta(p[3]), p[5]) } if (r.modo !== "rapido") await diz(r, "e", pega(p[4]));
    const Q = mistura(L.q).slice(0, 3), ev = rnd() < .75 ? pega(NM.EV.filter(e => !r.ev.includes(e.id) && !(k === "sogra" && e.id === "mae"))) : null, lento = Math.floor(rnd() * 3);
    for (let i = 0; i < 3; i++) {
      const [t, ops] = Q[i], m = /^\$([\w-]+)\|(.*)$/.exec(t), o = { fica: !!m, tempo: i === lento ? 14000 : 0 }; if (m) visita(m[1]); else visita("n"); await rodada(r, m ? m[1] : "e", m ? m[2] : t, ops, o);
      if (i === 0) await mini(r, L.mg); cena(k, L.sk); if (i === 1 && ev) { r.ev.push(ev.id); await diz(r, ev.w, ev.f); if (ev.w !== "n") visita(ev.w); await rodada(r, "e", ev.q[0], ev.q[1], { fica: true }) }
    } visita("n");
  }
  async function resumo(r, d) {
    const n = d >= 45 ? "alto" : d >= 18 ? "medio" : "baixo"; visita("n"); cena("rua", "classico"); anima(n === "alto" ? "a" : n === "medio" ? "c" : "ruim"); AK.add("enc"); if (n === "alto") AK.add("otimo");
    caixa(`<div class="nm-mg"><h3>Fim do dia ${r.dia}</h3><p>${esc(pega(NM.RESUMO[n]))}</p><div class="nm-med gr">${medHtml(r)}</div><button class="btn" data-nm="vai">${r.dia + 1 >= DIAS ? "Ir para a virada" : "Dormir"}</button></div>`); await toque(r); passo(r);
  }
  const medHtml = r => ["a", "r", "c"].map(k => `<span class="${k}">${IC[k]}<b>${NOMES[k]}</b><i><u style="transform:scaleX(${r.v[k] / 100})"></u></i><em>${Math.round(r.v[k])}</em></span>`).join("");
  async function final(r) {
    cena("virada", null); await titulo(r, "Último dia: a virada", "É hoje. Você fala agora ou só no ano que vem."); for (const [w, t] of NM.FIM) { if (w === "e") cena("virada", "reveillon"); await diz(r, w, t) } cena("virada", "reveillon"); for (const [t, ops] of mistura(NM.PF.slice(0, 2)).slice(0, 1).concat(NM.PF.slice(2))) await rodada(r, "e", t, ops, { tempo: 14000 }); if (r.v.a <= 0) return acaba(r, "bloqueado");
    const D = NM.DEC.filter(d => d[0] === "hipo" ? achados() >= 10 : !d[2] || (r.fl[d[2]] || 0) >= d[3]).map(d => ["x", d[1], "", "", "", d[0]]), op = await pergunta(r, "e", "Feliz ano novo. Agora fala: o que você quer comigo?", D, { semAjuda: true, fixa: true, tempo: 20000 }); acaba(r, decide(r, op && op[5]));
  }
  function decide(r, d) {
    const { a, r: ri, c } = r.v; if (!d || r.sil >= 4) return "vacuo"; if (d === "amizade") return ri >= 45 ? "amigos" : "conhecidos"; if (d === "beijo") return c >= 50 ? "beijo" : "lagoa"; if (d !== "namorar") return d;
    if (a >= 80 && c >= 60 && (r.fl.sogra || 0) >= 2) return "casamento"; if (a >= 60 && c >= 45) return "namoro"; if (r.fl.lobo && a < 50) return "lobo"; return ri >= 60 ? "friend" : "fora";
  }
  /* fim: cartão do final, pontos e quadro do Arcade */
  function acaba(r, k) {
    if (!vivo(r)) return; const rap = r.modo === "rapido", F = k && NM.FINAIS[k], pts = Math.round((r.v.a + r.v.r + r.v.c) * 8 + r.mg * 60 + (F ? F[3] * 150 : 0)), nv = F && !S.fin[k]; espera = teclas = null; if (F) { S.fin[k] = (S.fin[k] || 0) + 1; S.n++; if (!AK.dia) S.run = null; salva(); AK.max("fins", achados()); AK.add("hist"); if (k === "namoro" || k === "casamento") AK.add("namorou"); if (k === "casamento") AK.add("casou") }
    r.pts = pts; r.fim = k; const res = AK.end("namoro", pts, { rank: !rap, src: "namoro", coins: Math.min(40, Math.round(pts / (rap ? 90 : 75))) }); visita("n"); cena(F ? F[1] : null, F ? F[2] : q$(".nm-enz").dataset.k); anima(F && F[3] >= 3 ? "a" : F ? "r" : "a"); AK.snd("vitoria");
    caixa(`<div class="nm-fim">${F ? `<span class="nm-rar r${F[3]}">${["", "Comum", "Raro", "Especial", "Lendário"][F[3]]}${nv ? " · novo final!" : ""}</span><h2>${esc(F[0])}</h2><p>${esc(F[4])}</p><small>Você descobriu ${achados()} de ${TOT()} finais.</small>` : `<h2>Fim do encontro</h2><p>${esc(pega(NM.RESUMO[r.v.a + r.v.r + r.v.c >= 80 ? "alto" : r.v.a + r.v.r + r.v.c >= 55 ? "medio" : "baixo"], Math.random))}</p>`}<div class="nm-med gr">${medHtml(r)}</div><div class="nm-bts"><button class="btn ghost sm" data-nm="share">Compartilhar</button><button class="btn ghost sm" data-nm="album">Ver finais</button><button class="btn ghost sm" data-nm="menu">Menu</button></div>${AK.over(res, { t: F ? "Pontuação" : "Encontro rápido", again: `data-nm="de-novo"` })}</div>`, "solta");
  }

  /* ---------- cartão para compartilhar (1080 x 1350) ---------- */
  const carr = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u });
  async function cartao(k, r) {
    const F = NM.FINAIS[k] || ["Encontro com o Enzola", q$(".nm-bg").dataset.k || "lagoa", q$(".nm-enz").dataset.k || "classico", 1, ""], c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d"); if (document.fonts && document.fonts.load) await Promise.all(['800 70px "Chakra Petch"', '600 34px "Figtree"'].map(f => document.fonts.load(f).catch(() => { })));
    const [b, h] = await Promise.all([carr(fundo(F[1])), carr(skImg(F[2]))]); const H = 830; x.drawImage(b, (1080 - H * 1.5) / 2, 0, H * 1.5, H); const hh = Math.min(640, 720 * h.naturalHeight / h.naturalWidth), hw = hh * h.naturalWidth / h.naturalHeight; x.fillStyle = "rgba(0,0,0,.3)"; x.beginPath(); x.ellipse(540, H - 28, hw * .46, 26, 0, 0, 7); x.fill(); x.drawImage(h, 540 - hw / 2, H - 20 - hh, hw, hh);
    const g = x.createLinearGradient(0, H, 0, 1350); g.addColorStop(0, "#4a1a5c"); g.addColorStop(1, "#1a0f33"); x.fillStyle = g; x.fillRect(0, H, 1080, 520); x.fillStyle = "#ff6f9f"; x.fillRect(0, H, 1080, 8); x.textAlign = "center"; x.fillStyle = "#ffc4d8"; x.font = '600 32px "Figtree",system-ui,sans-serif'; x.fillText(`${nick()} + Enzola`, 540, H + 66, 960); x.fillStyle = "#fff"; x.font = '800 70px "Chakra Petch",system-ui,sans-serif'; x.fillText(F[0], 540, H + 146, 980);
    x.font = '500 32px "Figtree",system-ui,sans-serif'; x.fillStyle = "rgba(255,255,255,.88)"; let l = "", y = H + 204, n = 0; for (const w of F[4].split(" ")) { if (x.measureText(l + w).width > 900) { x.fillText(l.trim(), 540, y); y += 42; l = ""; if (++n >= 4) break } l += w + " " } if (n < 4) x.fillText(l.trim(), 540, y);
    if (r) ["a", "r", "c"].forEach((m, i) => { const X = 90 + i * 310, Y = 1240; x.textAlign = "left"; x.font = '700 26px "Figtree",system-ui,sans-serif'; x.fillStyle = "#fff"; x.fillText(NOMES[m], X, Y - 14); x.textAlign = "right"; x.fillText(Math.round(r.v[m]), X + 280, Y - 14); x.fillStyle = "rgba(255,255,255,.2)"; x.beginPath(); x.roundRect ? x.roundRect(X, Y, 280, 16, 8) : x.rect(X, Y, 280, 16); x.fill(); x.fillStyle = ["#ff4f7b", "#ffd43b", "#3ecf8e"][i]; x.beginPath(); const w = Math.max(16, 280 * r.v[m] / 100); x.roundRect ? x.roundRect(X, Y, w, 16, 8) : x.rect(X, Y, w, 16); x.fill() });
    x.textAlign = "center"; x.font = '600 25px "Figtree",system-ui,sans-serif'; x.fillStyle = "rgba(255,255,255,.7)"; x.fillText("Conquiste o Enzola · Jogos Enzola", 540, 1314); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(), "image/jpeg", .9));
  }
  async function compartilha(k, r) {
    modalShell(`<h2>Compartilhar</h2><div class="nm-sh"><p class="muted">Montando a imagem…</p></div>`); let b; try { b = await cartao(k, r) } catch (e) { const s = $(".nm-sh"); if (s) s.innerHTML = `<p class="muted">Não consegui montar a imagem agora. Confira a internet e tente de novo.</p>`; return } const s = $(".nm-sh"); if (!s) return; const url = URL.createObjectURL(b), f = new File([b], "conquiste-o-enzola.jpg", { type: "image/jpeg" }), env = navigator.canShare && navigator.canShare({ files: [f] }), conv = typeof ehConv === "function" && ehConv();
    s.innerHTML = `<img src="${url}" alt="Cartão do final"><div class="cg-menu-a">${user && !conv ? `<button class="btn" data-s="feed">Publicar no feed</button><button class="btn ghost" data-s="st">Pôr nos stories</button>` : ""}${env ? `<button class="btn ghost" data-s="env">Enviar</button>` : ""}<button class="btn ghost" data-s="dl">Baixar</button></div>`;
    s.onclick = async e => { const a = e.target.closest("[data-s]"); if (!a) return; const v = a.dataset.s; if (v === "dl") { const l = document.createElement("a"); l.href = url; l.download = f.name; l.click() } else if (v === "env") { try { await navigator.share({ files: [f] }) } catch (er) { } } else { closeModal(); if (v === "feed") hmComFoto(b); else stNovo([b]) } };
  }

  /* ---------- menu e álbum ---------- */
  function inicio() {
    R = null; espera = teclas = null; le(); cena("lagoa", "paixao"); visita("n"); anima("a"); const p = q$(".nm-pop"); if (p) p.innerHTML = ""; q$(".nm-top").hidden = true; const g = q$("#nm-g"), d = q$("#nm-d"); if (g) g.textContent = "R$ 100"; if (d) d.textContent = "–";
    const run = !AK.dia && S.run; caixa(`<div class="nm-ini"><h2>Conquiste o Enzola</h2><p>${AK.dia ? "Desafio do dia: a mesma história para todo mundo. Faça a maior pontuação." : "Cinco dias, muitas escolhas e um hipopótamo exigente. Cada história termina de um jeito."}</p><div class="nm-bts">${AK.dia ? `<button class="btn" data-nm="go:historia">Começar</button>` : `${run ? `<button class="btn" data-nm="go:volta">Continuar do dia ${run.dia}</button>` : ""}<button class="btn${run ? " ghost" : ""}" data-nm="go:historia">${run ? "Nova história" : "Começar a história"}</button><button class="btn ghost" data-nm="go:rapido">Encontro rápido</button>`}</div><button class="nm-alb" data-nm="album">${sv('<path d="M4 4h7v16H6a2 2 0 0 1-2-2V4Zm9 0h7v14a2 2 0 0 1-2 2h-5V4Z"/>')}<span><b>Álbum de finais</b><small>${achados()} de ${TOT()} descobertos</small></span></button><label class="nm-ck"><input type="checkbox" data-nm-calma ${semTempo() ? "checked" : ""}> Jogar sem relógio nas respostas</label></div>`);
  }
  function album() {
    modalShell(`<h2>Álbum de finais</h2><p class="sub">${achados()} de ${TOT()} descobertos</p><div class="nm-fins">${Object.entries(NM.FINAIS).map(([k, F]) => { const t = S.fin[k]; return `<button class="r${F[3]}${t ? "" : " no"}" ${t ? `data-nm-f="${k}"` : "disabled"}><span style="background-image:url(${fundo(F[1])})"><img src="${skImg(F[2])}" alt="" loading="lazy"></span><b>${t ? esc(F[0]) : "?"}</b><small>${t ? `${t}x · ver` : esc(F[5])}</small></button>` }).join("")}</div>`, true);
  }
  function verFinal(k) { const F = NM.FINAIS[k]; modalShell(`<h2>${esc(F[0])}</h2><div class="nm-ver" style="background-image:url(${fundo(F[1])})"><img src="${skImg(F[2])}" alt=""></div><p>${esc(F[4])}</p><p class="muted">Como chegar: ${esc(F[5])}</p><div class="cg-menu-a"><button class="btn" data-nm-sh="${k}">Compartilhar</button><button class="btn ghost" data-nm-al>Todos os finais</button></div>`) }
  function comeca(modo) {
    AK.start("namoro"); rnd = AK.rnd(); const r = R = modo === "volta" && S.run ? { ...novo("historia"), ...JSON.parse(JSON.stringify(S.run)) } : novo(modo === "volta" ? "historia" : modo); if (r.modo === "historia" && !AK.dia && modo !== "volta") S.run = null; q$(".nm-top").hidden = false; anima(""); joga(r);
  }
  function mount(el) {
    R = null; le(); el.innerHTML = `<div class="ar-game nm">${mgHud("Conquiste o Enzola", [["Dia", "nm-d", "–"], ["Dinheiro", "nm-g", "R$ 100"]], `<button class="iconbtn" data-nm="sair" aria-label="Voltar ao menu do jogo" title="Menu">☰</button>`)}
      <div class="ar-stage nm-stage"><div class="nm-st"><div class="nm-bg"></div><div class="nm-top nm-med" hidden>${["a", "r", "c"].map(k => `<span class="${k}" data-nm-m="${k}" role="img">${IC[k]}<i><b></b></i></span>`).join("")}</div><img class="nm-out" alt="" hidden><img class="nm-enz" alt="Enzola"><div class="nm-emo"></div><div class="nm-pop" aria-hidden="true"></div></div><div class="nm-cx"></div><p class="nm-viva sr-only" aria-live="polite"></p></div>${AK.strip("namoro")}</div>`; inicio(); AK.carrega();
  }
  document.addEventListener("change", e => { if (e.target.matches && e.target.matches("[data-nm-calma]")) lsSet("nm-calma", e.target.checked) });
  document.addEventListener("keydown", e => { if (!q$(".nm-cx") || e.repeat || e.ctrlKey || e.metaKey || $("#modal").innerHTML || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return; if (+e.key >= 1 && +e.key <= 9 && teclas) { e.preventDefault(); teclas(+e.key) } else if ((e.key === " " || e.key === "Enter") && !(e.target && e.target.closest && e.target.closest("button,a"))) { const b = q$(".nm-ja") || q$(".nm-cx .btn[data-nm=vai]") || q$(".nm-seg"); if (b) { e.preventDefault(); b.click() } } });
  document.addEventListener("click", e => {
    const f = e.target.closest("[data-nm-f],[data-nm-sh],[data-nm-al]"); if (f) return f.dataset.nmF ? verFinal(f.dataset.nmF) : f.dataset.nmSh ? compartilha(f.dataset.nmSh, null) : album();
    const b = e.target.closest("[data-nm]"); if (!b || !q$(".nm-cx") || b.disabled) return; const v = b.dataset.nm; if (v === "album") return album(); if (v === "menu") return inicio(); if (v === "de-novo") return R && R.modo === "rapido" ? comeca("rapido") : comeca("historia"); if (v === "share") return compartilha(R && R.fim, R);
    if (v === "sair") { if (!R || R.fim !== undefined) return inicio(); if (R.modo === "historia" && !AK.dia) toast("História guardada. Você volta no começo do dia."); return inicio() }
    if (/^go:/.test(v)) { const m = v.slice(3); if (m === "historia" && !AK.dia && S.run) { modalShell(`<h2>Começar outra história?</h2><p>A história do dia ${S.run.dia} vai ser apagada. Os finais que você já descobriu continuam no álbum.</p><div class="cg-menu-a"><button class="btn" id="nm-sim">Começar outra</button><button class="btn ghost" id="nm-nao">Voltar</button></div>`); $("#nm-sim").onclick = () => { closeModal(); comeca("historia") }; $("#nm-nao").onclick = () => closeModal(); return } return comeca(m) }
    if (espera) espera(v);
  });
  AR_EXT.namoro = { mount, stop() { R = null; espera = teclas = null; AK.sair() }, get dbg() { return { R, S, decide, novo, acaba, cartao, set: r => { R = r } } } };
})();
