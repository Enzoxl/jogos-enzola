/* Jogos Enzola — base comum do Lava-Jato do Enzola (lavajato.js) e da Casa do Enzola (casa.js).
   Os dois dividem o mesmo dinheirinho (R$, só vale dentro deles) e o mesmo progresso: o que você acha limpando vira enfeite na casa.
   Salvo no aparelho e na conta (tabela game_saves, jogo "turma-casa"). Enzola Coins saem pelo mgEarn (limite por dia no servidor: jogos-novos.sql). */
window.JB = window.JB || (() => {
  const zero = () => ({ ts: 0, rs: 0, tot: 0, lava: { f: {}, up: {}, ach: [], dia: "", nd: 0, g: {} }, casa: { m: {}, r: {}, dia: "", nd: 0, g: {}, comp: 0 }, due: [] });
  let S = zero(), dono = null, sT = 0, lido = false;
  const K = () => "turma-casa:" + (user ? user.id : "x"), hoje = () => typeof spDay === "function" ? spDay(0) : new Date().toLocaleDateString("sv-SE");
  const arruma = d => { const z = zero(); if (!d || typeof d !== "object") return z; return { ...z, ...d, lava: { ...z.lava, ...(d.lava || {}) }, casa: { ...z.casa, ...(d.casa || {}) }, due: Array.isArray(d.due) ? d.due : [] } };
  async function abre() {
    if (dono !== K()) { dono = K(); lido = false; let d = null; try { d = JSON.parse(localStorage.getItem(dono) || "null") } catch (e) { } S = arruma(d) }
    if (lido || !user || !sb) return S; lido = true; const k = dono;
    try { const r = await Promise.race([sb.from("game_saves").select("data").eq("user_id", user.id).eq("game", "turma-casa").maybeSingle(), new Promise(z => setTimeout(() => z({ error: 1 }), 3000))]); if (r.error) { lido = false; return S } if (k === K() && r.data && r.data.data && (r.data.data.ts || 0) > (S.ts || 0)) S = arruma(r.data.data) } catch (e) { lido = false }
    paga(); return S;
  }
  const nuvem = () => { clearTimeout(sT); sT = 0; if (user && sb && dono === K()) sb.from("game_saves").upsert({ user_id: user.id, game: "turma-casa", data: S, updated_at: new Date().toISOString() }).then(() => { }, () => { }) };
  function salva(ja) { S.ts = Date.now(); try { localStorage.setItem(dono, JSON.stringify(S)) } catch (e) { } clearTimeout(sT); if (ja) nuvem(); else sT = setTimeout(nuvem, 1500) }
  addEventListener("pagehide", () => { if (sT) nuvem() });
  const din = n => { S.rs = Math.max(0, S.rs + n); if (n > 0) S.tot += n; salva(); document.querySelectorAll(".jb-rs b").forEach(e => { e.textContent = fmt(S.rs) }) }, fmt = n => Math.round(n).toLocaleString("pt-BR");
  /* moedas do site: ficam na fila até o servidor confirmar (sem internet ou limite do dia, tenta de novo na próxima vez) */
  let pagando = false;
  async function paga() { if (pagando || !user) return; pagando = true; try { const z = {}; for (const d of [...S.due]) { if (z[d.s] > 1) continue; const got = await mgEarn(d.s, d.n, d.r); if (got > 0) { S.due = S.due.filter(x => x !== d); continue } z[d.s] = (z[d.s] || 0) + 1; if (d.d !== hoje()) { d.d = hoje(); d.t = (d.t || 0) + 1; if (d.t > 30) S.due = S.due.filter(x => x !== d) } } } catch (e) { } pagando = false; salva() }
  function moedas(s, n, r) { if (S.due.some(d => d.r === r)) return; S.due.push({ s, n, r }); salva(); paga() }
  /* metas: [id, texto, alvo, valor atual, moedas]. Cumpriu, recebe sozinho */
  function metas(src, g, L) { let novo = 0; L.forEach(([id, t, n, v, c]) => { if (v >= n && !g[id]) { g[id] = 1; novo++; moedas(src, c, "meta-" + id); setTimeout(() => toast(`Meta cumprida: ${t}`), 600 * novo) } }); if (novo) salva(); return novo }
  const metasHTML = (g, L) => `<ul class="jb-metas">${[...L].sort((a, b) => (g[a[0]] ? 1 : 0) - (g[b[0]] ? 1 : 0)).map(([id, t, n, v, c]) => `<li class="${g[id] ? "ok" : ""}"><span>${esc(t)}</span><i><b style="transform:scaleX(${Math.min(1, v / n)})"></b></i><small>${g[id] ? "Feito" : `${Math.min(n, v)} de ${n}`}</small><em><img src="loja/coin.webp" alt="" width="16" height="16">${c}</em></li>`).join("")}</ul>`;

  /* ---------- sons (feitos na hora, sem arquivo) ---------- */
  if (lsGet("jb-mudo") === true) { lsSet("ark-som", false); lsSet("jb-mudo", null) }
  const mudo = () => lsGet("ark-som") === false, ac = () => { try { const c = audioCtx(); if (c && c.state !== "running") c.resume().catch(() => { }); return c } catch (e) { return null } };
  const nota = (f, t, d, v, tp = "sine") => { const c = ac(); if (!c || mudo()) return; const o = c.createOscillator(), g = c.createGain(), a = c.currentTime + t; o.type = tp; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + d); o.connect(g).connect(c.destination); o.start(a); o.stop(a + d + .05) };
  const SOM = { parte: () => { nota(880, 0, .35, .1); nota(1318, .08, .45, .1) }, fim: () => [523, 659, 784, 1046].forEach((f, i) => nota(f, i * .11, .6, .1, "triangle")), acha: () => [988, 1318, 1760].forEach((f, i) => nota(f, i * .07, .4, .09)), poe: () => { nota(190, 0, .14, .16, "triangle"); nota(420, .03, .1, .06) }, gira: () => nota(520, 0, .08, .07, "triangle"), nao: () => { nota(170, 0, .16, .1, "square") }, compra: () => { nota(740, 0, .12, .08, "triangle"); nota(1108, .07, .22, .08, "triangle") } };
  const som = k => { try { SOM[k]() } catch (e) { } };
  let J = null; function jato(v) {   // chiado da água: v = 0 desliga
    try { const c = v && !mudo() ? ac() : J && J.c; if (!c) return; if (!J) { if (!v) return; const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = "bandpass"; f.Q.value = .5; g.gain.value = 0; s.connect(f).connect(g).connect(c.destination); s.start(); J = { c, f, g } }
      const t = c.currentTime; J.g.gain.cancelScheduledValues(t); J.g.gain.setTargetAtTime(v && !mudo() ? .075 : 0, t, .05); if (v) J.f.frequency.setTargetAtTime(v, t, .05) } catch (e) { }
  }
  const somBt = () => `<button class="iconbtn jb-som" data-jb-som aria-pressed="${!mudo()}" aria-label="${mudo() ? "Ligar" : "Desligar"} os sons do jogo">${ic(mudo() ? "mute" : "music")}</button>`;
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-jb-som]"); if (!b) return; lsSet("ark-som", mudo()); jato(0); b.outerHTML = somBt(); if (window.AK || typeof AK !== "undefined") AK.pinta() });

  const rsHTML = () => `<span class="jb-rs" title="Dinheiro do Lava-Jato e da Casa do Enzola">R$ <b>${fmt(S.rs)}</b></span>`;
  const topo = (volta, tit, dir = "") => `<header class="jb-top"><button class="btn ghost sm" ${volta === "hub" ? 'data-ar="back"' : `data-jb="${volta}"`}>${ic("back")}<span>${volta === "hub" ? "Minigames" : "Voltar"}</span></button><h2>${tit}</h2><div>${dir}${somBt()}</div></header>`;
  const estrelas = n => `<span class="jb-est" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
  /* pergunta no visual do jogo */
  const pergunta = (raiz, t, d, sim) => new Promise(z => { const o = document.createElement("div"); o.className = "jb-perg"; o.innerHTML = `<div role="alertdialog" aria-modal="true" aria-label="${esc(t)}"><h3>${esc(t)}</h3><p>${esc(d)}</p><div><button class="btn ghost" data-r="0">Cancelar</button><button class="btn" data-r="1">${esc(sim)}</button></div></div>`; raiz.append(o); const fim = v => { o.remove(); z(v) }; o.addEventListener("click", e => { e.stopPropagation(); const b = e.target.closest("[data-r]"); if (b) fim(b.dataset.r === "1"); else if (e.target === o) fim(false) }); o.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); fim(false) } }); o.querySelector("[data-r='1']").focus() });
  const RUIDO = s => { const h = (x, y) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s | 0, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296 }, l = t => t * t * (3 - 2 * t); return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = l(x - X), b = l(y - Y); return (h(X, Y) * (1 - a) + h(X + 1, Y) * a) * (1 - b) + (h(X, Y + 1) * (1 - a) + h(X + 1, Y + 1) * a) * b } };
  const carrega = L => Promise.all([...new Set(L)].map(u => { const i = mgImg(u); return i.complete ? 0 : new Promise(z => { i.addEventListener("load", z, { once: true }); i.addEventListener("error", z, { once: true }); setTimeout(z, 4000) }) }));
  const posta = (cv, nome) => cv.toBlob(b => { if (!b) return; if (typeof ehConv === "function" && ehConv()) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nome + ".jpg"; a.click(); return } hmComFoto(b) }, "image/jpeg", .9);
  return { abre, get S() { return S }, salva, din, fmt, moedas, metas, metasHTML, som, jato, somBt, rsHTML, topo, estrelas, RUIDO, pergunta, carrega, posta, hoje, mudo };
})();
