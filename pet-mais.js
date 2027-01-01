/* Jogos Enzola — Meu Bichinho: cuidados do dia (moedas), dois minijogos (pegar comida e esconde-esconde) e visitas aos amigos.
   Carregado depois de pet.js e quintal.js. Visitas: tabela mimos, pelas funções de aprender-1.sql.
   Moedas: fonte "pet" (10 pelos cuidados do dia e até 10 nos minijogos). */
(function () {
  const hoje = () => typeof spDay === "function" ? spDay(0) : new Date().toISOString().slice(0, 10), sg = k => typeof AK !== "undefined" && AK.snd(k), reduz = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ---------- cuidados do dia: 4 dos 5 valem 10 moedas ---------- */
  const CUI = [["comer", "Comer"], ["banho", "Banho"], ["bola", "Brincar"], ["carinho", "Carinho"], ["dormir", "Dormir"]], MIN = 4;
  const dia = () => { if (!pt.dia || pt.dia.d !== hoje()) pt.dia = { d: hoje() }; return pt.dia }, quantos = () => CUI.filter(([k]) => dia()[k]).length;
  const pinta = () => { const e = $("#pt-dia"); if (e) e.innerHTML = ptDiaHTML() };
  window.ptDiaHTML = () => { const d = dia(), n = quantos(); return `<section class="pt-dia"><header><b>Cuidados de hoje</b><small>${d.ok ? "Concluído. Volte amanhã" : n >= MIN ? "Prêmio liberado" : `${n} de ${MIN}, valem 10 moedas`}</small></header><ul>${CUI.map(([k, t]) => `<li class="${d[k] ? "ok" : ""}">${d[k] ? ic("check") : "<i></i>"}${t}</li>`).join("")}</ul>${n >= MIN && !d.ok ? `<button class="btn sm" data-pm="premio">Pegar 10 moedas</button>` : ""}</section>` };
  let pegando = false;
  async function premio() { const d = dia(); if (pegando || d.ok || quantos() < MIN) return; pegando = true; try { const n = await mgEarn("pet", 10, "dia:" + d.d); if (n > 0) { d.ok = 1; AK.add("dia"); ptSave(); toast("Cuidados do dia completos: +10 Enzola Coins!"); sg("vitoria") } } catch (e) { } pegando = false; pinta() }
  window.ptCuida = k => { if (!pt || !$("#pt-root")) return; const d = dia(); AK.add("cui"); if (d[k]) return; d[k] = 1; ptSave(); pinta(); if (!d.ok && quantos() === MIN) premio() };

  /* ---------- minijogos: cobrem o cômodo enquanto duram ---------- */
  let G = null;
  function abre(cls) { fecha(); const st = $("#pt-stage"); if (!st) return null; const o = document.createElement("div"); o.className = "pt-jogo " + cls; st.append(o); st.scrollIntoView({ block: "center" }); G = { o, vivo: true }; return G }
  function fecha() { if (!G) return; G.vivo = false; cancelAnimationFrame(G.raf); (G.fim || []).forEach(f => f()); G.o.remove(); G = null }
  const quadro = (t, p, moedas, k) => `<div class="pt-fimj"><h3>${t}</h3><p>${p}</p><p class="pt-mo" data-pm-mo>${moedas ? "&nbsp;" : ""}</p><div><button class="btn" data-pm="${k}">Jogar de novo</button><button class="btn ghost" data-pm="fecha">Fechar</button></div></div>`;
  function paga(n) { if (!(n > 0)) return; mgEarn("pet", n, "j" + Date.now()).then(r => { const e = document.querySelector("[data-pm-mo]"); if (e) e.textContent = r > 0 ? `+${r} Enzola Coins` : "Moedas de hoje já recebidas" }, () => { }) }
  const cansa = () => { if (pt.en < 10) { ptSay("Tô cansado… preciso dormir", 1800); return true } return false };

  /* pegar comida: 40 segundos, arraste o bichinho e fuja dos sapatos */
  const IM = {}, im = s => IM[s] || (IM[s] = Object.assign(new Image(), { src: s })), BONS = ["arvore/f-maca.webp", "pet/c-melancia.webp", "pet/c-cenoura.webp", "arvore/f-pizza.webp", "pet/c-bolo.webp", "pet/c-sorvete.webp", "arvore/f-peixe.webp", "pet/c-burger.webp"], RUIM = "arvore/f-sapato.webp";
  window.ptPegar = () => {
    if (cansa()) return; const g = abre("comida"); if (!g) return; [...BONS, RUIM].forEach(im); const hp = im(ptImg(pt.wear)), bg = im("pet/kitchen.webp"); g.o.innerHTML = `<canvas aria-label="Pegar comida"></canvas><div class="pt-jh"><span data-p>0</span><span data-t>40</span><span data-v>3 vidas</span><button class="iconbtn" data-pm="fecha" aria-label="Sair do minijogo">${ic("x")}</button></div>`;
    const c = g.o.querySelector("canvas"), x = c.getContext("2d"), E = k => g.o.querySelector(`[data-${k}]`); let W = 0, H = 0, px = .5, alvo = .5, pts = 0, vid = 3, t = 40, nx = .3, L = [], fx = [], ult = 0, tecla = 0, comeu = 0, dor = 0;
    const mede = () => { const r = g.o.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0) }; mede(); const ro = new ResizeObserver(mede); ro.observe(g.o);
    const mv = e => { const r = c.getBoundingClientRect(); alvo = Math.max(.08, Math.min(.92, (e.clientX - r.left) / r.width)) }, kd = e => { const k = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[e.key]; if (k) { tecla = k; e.preventDefault() } }, ku = e => { if ({ ArrowLeft: 1, a: 1, ArrowRight: 1, d: 1 }[e.key]) tecla = 0 };
    c.addEventListener("pointerdown", mv); c.addEventListener("pointermove", mv); document.addEventListener("keydown", kd); document.addEventListener("keyup", ku); g.fim = [() => ro.disconnect(), () => document.removeEventListener("keydown", kd), () => document.removeEventListener("keyup", ku)];
    const cobre = i => { if (!i.naturalWidth) return; const k = Math.max(W / i.naturalWidth, H / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k; x.drawImage(i, (W - w) / 2, H - h, w, h) };
    function fim() { g.vivo = false; const rec = pts > (pt.pcBest || 0); if (rec) pt.pcBest = pts; AK.max("pcx", pts); ptCuida("bola"); pt.fun = ptClamp(pt.fun + 14); pt.en = ptClamp(pt.en - 8); pt.fome = ptClamp(pt.fome + Math.min(20, pts / 2)); ptGain(Math.min(10, 2 + Math.floor(pts / 6))); ptSave(); ptBars(); ptRoomTray(); const m = Math.min(10, Math.floor(pts / 5)); g.o.insertAdjacentHTML("beforeend", quadro(vid ? "Acabou o tempo!" : "Que sapatada!", `${pts} ${pts === 1 ? "ponto" : "pontos"}${rec && pts ? ", novo recorde" : ""}`, m, "comida")); paga(m); sg(vid ? "vitoria" : "quebra") }
    (function passo(ag) {
      if (!g.vivo) return; g.raf = requestAnimationFrame(passo); if (!c.isConnected) return fecha(); const dt = Math.min(.05, (ag - (ult || ag)) / 1000); ult = ag; if (document.hidden || !W) return; t -= dt; nx -= dt; const vel = 1 + (40 - t) / 40;
      if (tecla) alvo = Math.max(.08, Math.min(.92, alvo + tecla * dt * 1.5)); px += (alvo - px) * Math.min(1, dt * 14); const tam = Math.min(W, H) * .15, hh = H * .42, hy = H * .96 - hh;
      if (nx <= 0) { nx = .78 / vel; const r = Math.random(); L.push({ x: .07 + Math.random() * .86, y: -.1, v: (.3 + Math.random() * .14) * vel, i: r < .2 ? RUIM : BONS[Math.floor(Math.random() * BONS.length)], o: r > .94, r: Math.random() * 6 }) }
      for (const p of L) { p.y += p.v * dt; p.r += dt * 1.6; const X = p.x * W, Y = p.y * H; if (!p.f && Y > hy && Y < hy + hh * .55 && Math.abs(X - px * W) < hh * .42) { p.f = 1; if (p.i === RUIM) { vid--; dor = .5; sg("bate"); E("v").textContent = vid === 1 ? "1 vida" : vid + " vidas"; fx.push({ x: X, y: Y, t: 0, m: "Ai!", c: "#FF6B6B" }) } else { const n = p.o ? 3 : 1; pts += n; comeu = .22; sg(p.o ? "ouro" : "ponto"); E("p").textContent = pts; fx.push({ x: X, y: Y, t: 0, m: "+" + n, c: p.o ? "#FFE27A" : "#FFFFFF" }) } } }
      L = L.filter(p => !p.f && p.y < 1.1); E("t").textContent = Math.max(0, Math.ceil(t)); comeu = Math.max(0, comeu - dt); dor = Math.max(0, dor - dt);
      cobre(bg); x.fillStyle = "rgba(20,12,40,.12)"; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(0,0,0,.22)"; x.beginPath(); x.ellipse(px * W, H * .955, hh * .42, hh * .07, 0, 0, 7); x.fill();
      if (hp.naturalWidth) { const w = hh * hp.naturalWidth / hp.naturalHeight, s = 1 + Math.sin(comeu * 14) * .08; x.save(); x.translate(px * W + (dor ? Math.sin(dor * 60) * 5 : 0), hy + hh); x.rotate((alvo - px) * .5); x.scale(1 / s, s); x.drawImage(hp, -w / 2, -hh, w, hh); x.restore() }
      for (const p of L) { const i = im(p.i); if (!i.naturalWidth) continue; x.save(); x.translate(p.x * W, p.y * H); if (p.o) { x.fillStyle = "rgba(255,226,122,.45)"; x.beginPath(); x.arc(0, 0, tam * .68, 0, 7); x.fill() } x.rotate(Math.sin(p.r) * .3); x.drawImage(i, -tam / 2, -tam / 2, tam, tam); x.restore() }
      x.textAlign = "center"; x.lineJoin = "round"; fx = fx.filter(f => (f.t += dt) < .8); for (const f of fx) { x.globalAlpha = 1 - f.t / .8; x.font = "800 26px system-ui"; x.lineWidth = 5; x.strokeStyle = "#1B2340"; x.strokeText(f.m, f.x, f.y - f.t * 50); x.fillStyle = f.c; x.fillText(f.m, f.x, f.y - f.t * 50); x.globalAlpha = 1 }
      if (t <= 0 || vid <= 0) fim();
    })(performance.now());
  };

  /* esconde-esconde: veja em que caixa ele entrou, siga as trocas e toque na certa */
  window.ptEsconde = () => {
    if (cansa()) return; const g = abre("esconde"); if (!g) return; let n = 1, pode = false, pos = [], onde = 0, T = []; const dorme = ms => new Promise(ok => T.push(setTimeout(ok, ms))); g.fim = [() => T.forEach(clearTimeout)];
    g.o.innerHTML = `<div class="pt-jh"><span data-p>Rodada 1</span><span data-a aria-live="polite">Olhe bem…</span><button class="iconbtn" data-pm="fecha" aria-label="Sair do minijogo">${ic("x")}</button></div><div class="pt-cxs"></div>`; const B = g.o.querySelector(".pt-cxs"), E = k => g.o.querySelector(`[data-${k}]`), N = () => n < 4 ? 3 : n < 8 ? 4 : 5;
    const poe = () => [...B.children].forEach((b, i) => { b.style.transform = `translateX(${pos[i] * 100}%)` });
    async function rodada() {
      pode = false; const q = N(); pos = [...Array(q).keys()]; onde = Math.floor(Math.random() * q); E("p").textContent = `Rodada ${n}`; E("a").textContent = "Olhe bem…"; B.style.setProperty("--n", q);
      B.innerHTML = pos.map(i => `<button data-pm-cx="${i}" aria-label="Caixa ${i + 1}" disabled>${i === onde ? `<img class="hp" src="${ptImg(pt.wear)}" alt="">` : ""}<img class="cx" src="pet/c-caixa.webp" alt=""></button>`).join(""); poe(); await dorme(250); const b = B.children[onde]; b.classList.add("olha"); sg("pulo"); await dorme(1100); b.classList.remove("olha"); await dorme(450); if (!g.vivo) return;
      const ms = Math.max(reduz() ? 380 : 190, 520 - n * 34); B.style.setProperty("--ms", ms + "ms"); E("a").textContent = "Siga a caixa"; for (let k = 0; k < 2 + n; k++) { let a = Math.floor(Math.random() * q), c; if (k === 0) a = onde; do c = Math.floor(Math.random() * q); while (c === a);[pos[a], pos[c]] = [pos[c], pos[a]]; poe(); sg("asa"); await dorme(ms + 50); if (!g.vivo) return }
      E("a").textContent = "Onde ele está?";[...B.children].forEach(x => { x.disabled = false }); pode = true;
    }
    g.escolhe = async i => {
      if (!pode) return; pode = false; const ok = i === onde, h = B.children[onde]; h.classList.add("olha");[...B.children].forEach(x => { x.disabled = true }); if (!ok) B.children[i].classList.add("erro"); sg(ok ? "ouro" : "bate"); E("a").textContent = ok ? "Achou!" : "Não era essa"; await dorme(1100); if (!g.vivo) return;
      if (ok && n < 12) { n++; return rodada() } const ach = ok ? n : n - 1, rec = ach > (pt.esBest || 0); if (rec) pt.esBest = ach; AK.max("esx", ach); ptCuida("bola"); pt.fun = ptClamp(pt.fun + 14); pt.en = ptClamp(pt.en - 6); ptGain(Math.min(10, 2 + ach)); ptSave(); ptBars(); ptRoomTray(); g.o.insertAdjacentHTML("beforeend", quadro(ok ? "Você achou todas!" : "Ele escapou!", `${ach} ${ach === 1 ? "rodada certa" : "rodadas certas"}${rec && ach ? ", novo recorde" : ""}`, Math.min(10, ach), "esconde")); paga(Math.min(10, ach));
    };
    rodada();
  };

  /* ---------- visitas ---------- */
  let lista = null; const nm = id => esc(pName(pOf(id))), LV = z => ptLevel(z.xp || 0).lv;
  window.ptAmigos = async () => {
    modalShell(`<h2>Bichinhos dos amigos</h2><div id="pm-l"><p class="muted">Procurando…</p></div>`, false); const B = () => $("#pm-l");
    try { if (typeof fr !== "undefined" && !fr.loaded) await loadFriends(); const z = await sb.rpc("mimo_lista", { p_tipo: "pet" }); if (z.error) throw 0; lista = (z.data || []).map(a => { const p = { fome: 50, hig: 50, fun: 50, en: 50, t: Date.now(), xp: 0, wear: "classico", ...a.pet }; ptTick(p, Date.now()); return { ...a, p } }) } catch (e) { if (B()) B().innerHTML = `<p class="muted">As visitas ainda não estão ligadas. Tente mais tarde.</p>`; return } tudo();
  };
  function tudo() { const B = $("#pm-l"); if (!B) return; B.innerHTML = lista.length ? `<div class="pm-g">${lista.map(a => `<button data-pm-ve="${a.id}"><img src="${ptImg(a.p.wear)}" alt="" loading="lazy"><b>${esc(a.p.name)}</b><small>de ${nm(a.id)}, nível ${LV(a.p)}</small>${a.feito ? `<em>Visitado hoje</em>` : ""}</button>`).join("")}</div>` : `<div class="panel empty"><b>Ninguém por aqui ainda</b>Quando um amigo adotar um bichinho, ele aparece nesta lista.</div>` }
  function visita(id) {
    const a = lista.find(x => x.id === id), B = $("#pm-l"); if (!a || !B) return; const z = a.p; B.innerHTML = `<div class="pm-v"><div class="pm-c"><img class="bg" src="pet/${z.sleep ? "bed" : "living"}.webp" alt=""><img class="hp${z.sleep ? " dorme" : ""}" src="${ptImg(z.wear)}" alt="${esc(z.name)}"><div id="pm-fx"></div></div><h3>${esc(z.name)}</h3><p class="muted">De ${nm(id)}, nível ${LV(z)}${z.sleep ? ", dormindo agora" : ""}</p><div class="pt-bars">${PT_BAR.map(([k, , n]) => `<div class="pt-bar${z[k] < 30 ? " low" : ""}">${ptIco(k)}<div><small>${n}</small><span><i style="width:${Math.round(z[k])}%"></i></span></div></div>`).join("")}</div><div class="acts"><button class="btn ghost" data-pm="lista">Voltar</button><button class="btn" data-pm="carinho" data-id="${id}"${a.feito ? " disabled" : ""}>${a.feito ? "Carinho já feito hoje" : "Fazer carinho"}</button></div></div>`;
  }
  async function carinho(b) {
    const a = lista.find(x => x.id === b.dataset.id); if (!a || a.feito) return; b.disabled = true; try { const z = await sb.rpc("mimo_dar", { p_tipo: "pet", p_dono: a.id, p_q: 0 }); if (z.error) throw 0 } catch (e) { b.disabled = false; return toast("Não consegui agora. Tente de novo.") }
    a.feito = true; a.p.fun = Math.min(100, a.p.fun + 15); AK.add("vis"); ptGain(4); ptSave(); sg("ouro"); visita(a.id); const f = $("#pm-fx"); if (f) f.innerHTML = [0, 1, 2, 3, 4].map(i => `<span style="left:${24 + i * 12}%;animation-delay:${i * .1}s">${ptIco("amor")}</span>`).join("");
  }
  /* carinhos que os amigos fizeram desde a última vez */
  window.ptRecebe = async () => {
    if (!user || !sb) return; try { const z = await sb.rpc("mimo_pegar", { p_tipo: "pet" }); if (z.error || !z.data || !z.data.length || !pt) return; if (typeof fr !== "undefined" && !fr.loaded) await loadFriends(); const Q = [...new Set(z.data.map(m => m.quem))]; pt.fun = ptClamp(pt.fun + 15 * z.data.length); ptGain(5 * z.data.length); ptSave(); ptBars(); toast(`${Q.slice(0, 2).map(q => pName(pOf(q))).join(" e ")}${Q.length > 2 ? ` e mais ${Q.length - 2}` : ""} ${Q.length === 1 ? "visitou" : "visitaram"} ${pt.name || "o seu bichinho"}!`); ptFx(ptIco("amor"), "up") } catch (e) { }
  };

  /* trocar de cômodo ou sair fecha o minijogo */
  const _go = ptGoRoom; ptGoRoom = function (r) { fecha(); _go(r) };
  document.addEventListener("click", e => {
    let b; if ((b = e.target.closest("[data-pm-ve]"))) return visita(b.dataset.pmVe); if ((b = e.target.closest("[data-pm-cx]"))) return G && G.escolhe && G.escolhe(+b.dataset.pmCx); if (!(b = e.target.closest("[data-pm]"))) return;
    const a = b.dataset.pm; if (a === "fecha") fecha(); else if (a === "comida") ptPegar(); else if (a === "esconde") ptEsconde(); else if (a === "premio") premio(); else if (a === "lista") tudo(); else if (a === "carinho") carinho(b);
  });
})();
