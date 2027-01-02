/* Jogos Enzola — base dos minigames da turma (Dança das Cadeiras, Dominó, Mesa do Mentiroso, 3 Pistas, Soletrando e Vôlei):
   personagens, sons, música, voz e peças de tela. Missões, medalhas e quadro final vêm do arcade-base.js. */
const TJ = (function () {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, FH = '"Baloo 2","Chakra Petch","Figtree",system-ui,sans-serif', ENZ = "jogos/enzola.webp";
  /* p: figura recortada, c: retrato com fundo. Com 1 no fim: versão feita em cima do Enzola (h e a) */
  const P = {
    gato: ["Gatinho", "c17"], pato: ["Pato", "x-pato"], coruja: ["Coruja", "coruja", 1], onca: ["Onça", "onca", 1], galo: ["Galo de casaco", "c2"], lobo: ["Lobo", "lobo"], leao: ["Leão", "c3"], canguru: ["Canguru Roger", "c4"],
    vaca: ["Vaca esperta", "c13"], tigre: ["Tigre", "tigre"], cavalo: ["Cavalo chique", "c9"], hamster: ["Hamster", "x-hamster"], lagartixa: ["Lagartixa", "x-lagartixa"], goiaba: ["Goiaba", "c10"],
  };
  const nome = k => P[k][0], fig = k => `loja/${P[k][2] ? "h" : "p"}-${P[k][1]}.webp`, foto = k => `loja/${P[k][2] ? "a" : "c"}-${P[k][1]}.webp`, TODOS = Object.keys(P);
  const eu = () => AK.skin(ENZ), euFoto = () => { const s = eu(); return s.id === "classico" ? "loja/a-classico.webp" : `loja/a-${s.id}.webp` };
  const mistura = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
  const limpa = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

  /* ---------- som ---------- */
  const som = () => lsGet("ark-som") !== false; let ac = null, gm = null, gf = null, fil = null, mus = null, quer = "", aberto = 0; const BUF = {};
  function audio() { if (!som()) return null; try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); const c = ac.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 4; c.connect(ac.destination); fil = ac.createBiquadFilter(); fil.type = "lowpass"; fil.frequency.value = 18000; gm = ac.createGain(); gm.gain.value = .45; gm.connect(fil).connect(c); gf = ac.createGain(); gf.gain.value = .85; gf.connect(c) } if (ac.state !== "running") ac.resume().catch(() => { }); return ac } catch (e) { return null } }
  const busca = u => BUF[u] || (BUF[u] = fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(b => new Promise((ok, no) => { const p = ac.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no) })).then(b => (BUF[u].b = b)).catch(() => { delete BUF[u] }));
  const arq = k => `story/som/${/^j-/.test(k) ? k : "f-" + k}.mp3`, prepara = L => { if (audio()) L.forEach(k => busca(arq(k))) };
  function fx(k, v = 1, r = 1) { if (document.hidden || !audio()) return; const t0 = performance.now(), go = b => { if (!b || performance.now() - t0 > 400) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(gf); s.start() }, p = busca(arq(k)); p.b ? go(p.b) : p.then(go) }
  function musica(k, r = 1) { quer = k; if (!audio() || !aberto) return; if (mus && mus.k === k) { mus.s.playbackRate.value = r; return } cala(1); quer = k; const p = busca(`${window.MEDIA_HOST || ""}musica/story-${k}.mp3`), go = b => { if (!b || quer !== k || mus || !aberto) return; const s = ac.createBufferSource(), g = ac.createGain(), d = b.getChannelData(0); s.buffer = b; s.loop = true; let i = 0, j = d.length - 1; while (i < 4000 && Math.abs(d[i]) < 2e-4) i++; while (j > d.length - 4000 && Math.abs(d[j]) < 2e-4) j--; s.loopStart = i / b.sampleRate; s.loopEnd = j / b.sampleRate; s.playbackRate.value = r; s.connect(g).connect(gm); const ps = POS_[k] || 0; s.start(0, Math.max(s.loopStart, ps)); mus = { k, s, g, t: ac.currentTime - ps, r } }; p.b ? go(p.b) : p.then(go) }
  const POS_ = {};   // de onde a música continua depois de parar
  function cala(seco) { quer = ""; if (!mus) return; const m = mus; mus = null; POS_[m.k] = ((ac.currentTime - m.t) * m.r) % (m.s.buffer.duration - 1); try { m.g.gain.setTargetAtTime(0, ac.currentTime, seco ? .012 : .2); m.s.stop(ac.currentTime + (seco ? .09 : 1.2)) } catch (e) { } }
  const abafa = on => { if (fil) fil.frequency.setTargetAtTime(on ? 420 : 18000, ac.currentTime, .05) };
  document.addEventListener("visibilitychange", () => { if (ac && aberto) document.hidden ? ac.suspend() : ac.resume() });

  /* ---------- voz do aparelho ---------- */
  const vozPt = () => { try { const L = speechSynthesis.getVoices(); return L.find(v => /^pt[-_]BR/i.test(v.lang)) || L.find(v => /^pt/i.test(v.lang)) } catch (e) { return null } };
  /* devolve true se a fala começou mesmo; em alguns aparelhos não há voz em português */
  function fala(t, r = .92) { return new Promise(ok => { if (!("speechSynthesis" in window) || !som()) return ok(false); let fim = 0; const f = v => { if (!fim) { fim = 1; ok(v) } }; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), v = vozPt(); if (!v && speechSynthesis.getVoices().length) return f(false); u.lang = "pt-BR"; if (v) u.voice = v; u.rate = r; u.onstart = () => f(true); u.onerror = () => f(false); speechSynthesis.speak(u); setTimeout(() => f(speechSynthesis.speaking), 1600) } catch (e) { f(false) } }) }
  const calado = () => { try { speechSynthesis.cancel() } catch (e) { } };

  function abre() { aberto = 1; if (typeof musicMic === "function") musicMic("turma", true); audio() }
  function fecha() { cala(); aberto = 0; calado(); abafa(false); if (typeof musicMic === "function") musicMic("turma", false); AK.sair() }

  /* ---------- telas ---------- */
  const moldura = (id, tit, dentro, extra = "", st = []) => `<div class="ar-game tj tj-${id}">${mgHud(tit, st, extra)}${dentro}</div>`;
  /* tela de entrada: o = { id, tit, txt, modos, botao, mais } */
  const entrada = o => moldura(o.id, o.tit, `<div class="tj-in"><section class="tj-cx"><div class="tj-capa" style="background-image:url(capas/${o.id}.webp)"></div>${o.txt ? `<p>${o.txt}</p>` : ""}${o.corpo || ""}${o.botao ? `<button class="btn tj-go" ${o.botao}>${o.rot || "Jogar"}</button>` : ""}</section>${AK.strip(o.id)}</div>`);
  const escolha = (rot, at, L, v) => `<div class="tj-es"><span>${rot}</span><div role="group" aria-label="${rot}">${L.map(([k, n, d]) => `<button ${at}="${k}" aria-pressed="${String(v) === String(k)}"><b>${n}</b>${d ? `<small>${d}</small>` : ""}</button>`).join("")}</div></div>`;
  const fim = (r, o) => `<div class="ar-ov mg-ov tj-fim">${AK.over(r, o)}<button class="btn ghost tj-volta" data-tj-volta>Voltar ao menu</button></div>`;
  document.addEventListener("click", e => { if (!e.target.closest("[data-tj-volta]")) return; const b = document.querySelector('.tj [aria-label="Sair da partida"], .tj [data-pst="sair"]'); if (b) b.click() });
  /* balão de fala em cima de um elemento */
  function balao(el, t, ms = 2200) { if (!el) return; const v = el.querySelector(".tj-bl"); if (v) v.remove(); const b = document.createElement("span"); b.className = "tj-bl"; b.textContent = t; el.appendChild(b); setTimeout(() => b.remove(), ms) }
  /* canvas que cabe na tela inteira sem rolar */
  function cabe(cv, W, H) { const w = cv.closest(".tj").clientWidth || 360, mob = innerWidth < 861, av = innerHeight - (mob ? 170 : 130), px = Math.max(220, Math.min(w, av * W / H)); cv.style.width = px + "px"; cv.style.height = px * H / W + "px"; const d = Math.min(2.5, devicePixelRatio || 1); cv.width = Math.round(px * d); cv.height = Math.round(px * H / W * d); return cv.width / W }
  function texto(c, s, x, y, z, cor = "#fff", b = z * .2, al = "center") { c.font = `800 ${z}px ${FH}`; c.textAlign = al; c.textBaseline = "middle"; c.lineJoin = "round"; if (b) { c.lineWidth = b; c.strokeStyle = "rgba(20,11,60,.85)"; c.strokeText(s, x, y) } c.fillStyle = cor; c.fillText(s, x, y) }
  const fundo = (c, src, W, H, ay = .5) => { const i = mgImg(src); if (!(i.complete && i.naturalWidth)) { c.fillStyle = "#2b1463"; c.fillRect(0, 0, W, H); return } const s = Math.max(W / i.naturalWidth, H / i.naturalHeight), w = i.naturalWidth * s, h = i.naturalHeight * s; c.drawImage(i, (W - w) / 2, (H - h) * ay, w, h) };
  /* personagem em pé: pés em (x, y), altura h */
  function pessoa(c, q, x, y, h, esc, o = {}) { const sk = q.eu ? eu() : null, im = sk ? sk.img : mgImg(fig(q.id)); c.save(); c.translate(x, y); if (o.r) { c.translate(0, -h * .45); c.rotate(o.r); c.translate(0, h * .45) } c.scale((o.vira ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.a != null) c.globalAlpha = o.a; if (sk && sk.id !== "classico" && AK.por(c, sk, 0, 0, h * .82, esc)) { } else if (im.complete && im.naturalWidth) { let H_ = h, W_ = h * im.naturalWidth / im.naturalHeight; const mx = h * .98; if (W_ > mx) { W_ = mx; H_ = mx * im.naturalHeight / im.naturalWidth } c.drawImage(mgSprite(im, W_ * esc), -W_ / 2, -H_, W_, H_) } c.restore() }
  return { clamp, FH, P, TODOS, nome, fig, foto, eu, euFoto, mistura, limpa, som, prepara, fx, musica, cala, abafa, fala, calado, abre, fecha, moldura, entrada, escolha, fim, balao, cabe, texto, fundo, pessoa };
})();
