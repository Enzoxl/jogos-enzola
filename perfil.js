/* Jogos Enzola — perfil: título escolhido, vitrine de até 6 itens, estatísticas dos minigames, comparativo com o amigo e primeiros passos.
   O título e a vitrine ficam em profiles.settings.vit = { t: jogo, v: ["f:figurinha", "s:skin", "m:jogo", "c:certificado"] }.
   perfil_extra (perfil-1.sql) devolve só o que a pessoa tem de verdade, e só para ela e para os amigos. */
window.PFX = (function () {
  const C = {}, VAZIO = { t: null, v: [] }, e = s => esc(s == null ? "" : s), nomeJ = id => (AK.G[id] && AK.G[id].name) || ((typeof HUB !== "undefined" && HUB.find(x => x.id === id)) || {}).name || "";
  const FONTE = { corrida: "race", termo_mais: "termo", race: "race", silvio: "show", estudo: "" };
  const meu = () => { const s = profile && profile.settings && profile.settings.vit; return { t: (s && typeof s.t === "string" && s.t) || null, v: Array.isArray(s && s.v) ? s.v.filter(x => /^[fsmc]:[\w-]+$/.test(x)).slice(0, 6) : [] } };
  async function le(uid) {
    const c = C[uid] = C[uid] || {}; if (c.indo) return c.indo; if (c.at && Date.now() - c.at < 6e4) return c;
    return c.indo = (async () => { try { const [x, s] = await Promise.all([sb.rpc("perfil_extra", { p_uid: uid }), sb.from("game_scores").select("game,score").eq("user_id", uid).limit(1000)]); c.x = x.error ? null : x.data; c.s = s.error ? {} : Object.fromEntries((s.data || []).map(r => [r.game, r.score])); c.at = Date.now() } catch (er) { c.s = c.s || {} } c.indo = null; return c })();
  }
  const preenche = (uid, sel, f) => setTimeout(async () => { if (!sb || !user) return; const c = await le(uid); document.querySelectorAll(`[data-pfx-${sel}="${uid}"]`).forEach(b => { b.innerHTML = f(c) || ""; b.hidden = !b.innerHTML }) }, 0);

  /* ---------- título ---------- */
  function titulo(uid) { preenche(uid, "t", c => { const t = uid === user.id ? meu().t : c.x && c.x.t; return t && AK.G[t] ? `<em class="pfx-tit">${e(AK.G[t].tit)}</em>` : "" }); return `<div data-pfx-t="${uid}" hidden></div>${window.MVD ? MVD.selos(uid) : ""}` }

  /* ---------- vitrine ---------- */
  function item(k, sc) {
    const [t, id] = [k[0], k.slice(2)];
    if (t === "f") { const p = typeof ALBUM !== "undefined" && ALBUM.find(x => x.id === id); return p && [`<img src="${e(p.img)}" alt="" loading="lazy">`, p.name, (typeof albRarN === "function" && albRarN(p)) || "Figurinha", "f " + (typeof albRar === "function" ? albRar(p) : "")] }
    if (t === "s") { const s = typeof LG_SKINS !== "undefined" && LG_SKINS.find(x => x.id === id); return s && [`<img src="${e(s.img)}" alt="" loading="lazy">`, s.name, "Skin", "s"] }
    if (t === "m") { const g = AK.G[id], v = (sc || {})[id] || 0, m = g ? AK.medalha(id, v) : 0; return g && m ? [AK.medSvg(m, 62), g.name, `Medalha de ${AK.MED[m]}`, "m"] : null }
    if (t === "c") return (id === "lingo" || id === "album") && [`<img src="loja/h-${id === "lingo" ? "ave" : "colecionador"}.webp" alt="" loading="lazy">`, id === "lingo" ? "Enzolingo completo" : "Álbum completo", "Certificado", "c"];
  }
  const carta = (x, at = "", tag = "div") => `<${tag} class="pfx-c ${x[3]}" ${at}><span>${x[0]}</span><b>${e(x[1])}</b><small>${e(x[2])}</small></${tag}>`;
  const notas = c => { const o = { ...(c && c.s || {}) }; for (const g of Object.keys(AK.G)) o[g] = Math.max(o[g] || 0, hubBest(g) || 0); return o };
  function vitrine(uid) {
    const eu = uid === user.id; preenche(uid, "v", c => { const L = (eu ? meu().v : (c.x && c.x.v) || []).map(k => item(k, eu ? notas(c) : c.s)).filter(Boolean); return L.length ? `<div class="pfx-v">${L.map(x => carta(x)).join("")}</div>` : eu && !lsGet("pfx-nv") && temAlgo(c) ? `<button class="pfx-vz" data-act="edit-profile" data-pe-ir="vit"><span>${"<i></i>".repeat(6)}</span><b>Montar a vitrine</b><small>Mostre até 6 medalhas, figurinhas ou skins.</small></button>` : "" });
    return `<div data-pfx-v="${uid}" hidden></div>`;
  }
  const temAlgo = c => opcoes(c).some(g => g[1].length);
  function opcoes(c) {
    const sc = notas(c), M = Object.keys(AK.G).map(id => ["m:" + id, AK.medalha(id, sc[id])]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]); let l = null; try { l = lg || lgLoad() } catch (er) { }
    const F = typeof ALBUM !== "undefined" && l ? ALBUM.filter(p => (l.album || {})[p.id] > 0).sort((a, b) => a.rar - b.rar).map(p => "f:" + p.id) : [], S = typeof LG_SKINS !== "undefined" ? LG_SKINS.filter(s => s.id !== "classico" && ["hip", "chr"].includes(s.kind) && s.img && skinHas(s.id)).map(s => "s:" + s.id) : [], T = [skinHas("ave") && "c:lingo", skinHas("colecionador") && "c:album"].filter(Boolean);
    return [["Medalhas", M], ["Figurinhas", F], ["Skins", S], ["Certificados", T]];
  }

  /* ---------- editor (aba Destaques) ---------- */
  let aba = 0;
  const titulos = () => Object.keys(AK.G).filter(id => AK.gs(id).d.length >= AK.G[id].mis.length);
  function editor() {
    const V = pe && pe.vit || meu(), T = titulos(), c = C[user.id] || {}, O = opcoes(c).filter(g => g[1].length), sc = notas(c); aba = Math.min(aba, Math.max(0, O.length - 1)); if (!c.at) le(user.id).then(() => pinta());
    return `<label>Título embaixo do nome<select id="pfx-t"${T.length ? "" : " disabled"}><option value="">${T.length ? "Nenhum" : "Você ainda não ganhou nenhum"}</option>${T.map(id => `<option value="${id}"${V.t === id ? " selected" : ""}>${e(AK.G[id].tit)} (${e(AK.G[id].s)})</option>`).join("")}</select><span class="hint">Cada jogo dá um título quando você cumpre as 12 missões dele.</span></label>
      <div><div class="fld" style="margin-bottom:8px">Vitrine <span class="hint">${V.v.length} de 6 escolhidos. Toque para colocar ou tirar</span></div>${O.length ? `<div class="chips pfx-ab">${O.map(([n, L], i) => `<button type="button" class="chip" data-pfx-aba="${i}" aria-pressed="${i === aba}">${n} ${L.length}</button>`).join("")}</div><div class="pfx-v ed">${O[aba][1].map(k => { const x = item(k, sc), n = V.v.indexOf(k); return x ? carta(x, `type="button" data-pfx-k="${k}" aria-pressed="${n >= 0}"${n >= 0 ? ` data-n="${n + 1}"` : ""}`, "button") : "" }).join("")}</div>` : `<p class="muted">Ganhe medalhas, figurinhas ou skins nos minigames para montar a sua vitrine.</p>`}</div>`;
  }
  const pinta = () => { const b = $("#pe-vit"); if (!b || !pe) return; const y = (b.querySelector(".pfx-v.ed") || {}).scrollTop || 0; b.innerHTML = editor(); const g = b.querySelector(".pfx-v.ed"); if (g) g.scrollTop = y };
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest("[data-pfx-k],[data-pfx-aba],[data-pfx-x]"); if (!b) return;
    if (b.dataset.pfxX) { lsSet("pfx-passos:" + user.id, 1); const s = b.closest(".pfx-ps"); if (s) s.remove(); return } if (!pe || !pe.vit) return;
    if (b.dataset.pfxAba) { aba = +b.dataset.pfxAba; return pinta() } const k = b.dataset.pfxK, i = pe.vit.v.indexOf(k); if (i >= 0) pe.vit.v.splice(i, 1); else if (pe.vit.v.length >= 6) return toast("Cabem 6 itens. Tire um antes."); else pe.vit.v.push(k); pinta();
  });
  document.addEventListener("change", ev => { if (ev.target.id === "pfx-t" && pe && pe.vit) pe.vit.t = ev.target.value || null });

  /* ---------- números ---------- */
  const fav = x => { const f = x && x.fav; return f ? nomeJ(f in FONTE ? FONTE[f] : f) || "" : "" }, mis = c => Object.entries(c.s || {}).reduce((a, [k, v]) => a + (/^mis-/.test(k) ? Math.min(12, v) : 0), 0), num = n => Number(n || 0).toLocaleString("pt-BR");
  function numeros(uid) {
    preenche(uid, "n", c => { const x = c.x; if (!x || !x.n) return ""; return `<h3 class="pfx-h">Nos minigames</h3><dl class="pfx-n">${[[num(x.n), x.n === 1 ? "partida premiada" : "partidas premiadas"], [num(x.dias), x.dias === 1 ? "dia jogando" : "dias jogando"], [num(x.seq), x.seq === 1 ? "dia seguido, no máximo" : "dias seguidos, no máximo"], [num(mis(c)), "missões do Arcade"], [num(x.fotos), "figurinhas"], ...(fav(x) ? [[fav(x), "mais jogado", 1]] : [])].map(([v, t, l]) => `<div class="${l ? "l" : ""}"><dd>${e(v)}</dd><dt>${t}</dt></div>`).join("")}</dl>` });
    return `<section data-pfx-n="${uid}" hidden></section>`;
  }
  function compara(uid) {
    setTimeout(async () => {
      if (!sb) return; const [a, b] = await Promise.all([le(user.id), le(uid)]), B = document.querySelector(`[data-pfx-c="${uid}"]`); if (!B || !a.x || !b.x) return; const nm = e(pName(pOf(uid))), sa = notas(a), sb0 = b.s || {};
      const L = [["Partidas premiadas", a.x.n, b.x.n], ["Dias jogando", a.x.dias, b.x.dias], ["Maior sequência de dias", a.x.seq, b.x.seq], ["Missões do Arcade", mis(a), mis(b)], ["Figurinhas", a.x.fotos, b.x.fotos]], J = Object.keys(AK.G).filter(g => sa[g] > 0 && sb0[g] > 0).map(g => [nomeJ(g), sa[g], sb0[g]]), v = J.filter(x => x[1] > x[2]).length, d = J.filter(x => x[1] < x[2]).length;
      const li = ([n, x, y]) => `<li><b class="${x > y ? "g" : ""}">${num(x)}</b><span>${e(n)}</span><b class="${y > x ? "g" : ""}">${num(y)}</b></li>`;
      B.innerHTML = `<div class="pfx-cmp"><header><b>Você</b><h3>Minigames</h3><b>${nm}</b></header><ul>${L.map(li).join("")}</ul>${J.length ? `<details><summary>Recordes: você ${v}, ${nm} ${d}</summary><ul>${J.map(li).join("")}</ul></details>` : ""}</div>`; B.hidden = false;
    }, 0); return `<section data-pfx-c="${uid}" hidden></section>`;
  }

  /* ---------- primeiros passos ---------- */
  let ac = {};
  function passos() {
    if (lsGet("pfx-passos:" + user.id)) return ""; const p = profile || {}, n = ac[user.id];
    if (n === undefined && sb) { ac[user.id] = null; sb.from("acervo").select("id", { count: "exact", head: true }).eq("user_id", user.id).then(r => { ac[user.id] = r.error ? 1 : r.count || 0; if (tab === "perfil" && !ac[user.id] && !document.querySelector(".pfx-ps")) renderProfile() }, () => { ac[user.id] = 1 }) }
    const P = [["Foto", p.avatar && !/^preset:/.test(semEnf(p.avatar) || ""), 'data-act="quick-avatar"'], ["Bio", !!p.bio, 'data-act="edit-profile" data-pe-ir="sobre"'], ["Jogos favoritos", (p.favorites || []).length > 0, 'data-act="edit-profile" data-pe-ir="jogos"'], ["Primeiro item do acervo", n !== 0, 'data-pf-tab="acervo"']], f = P.filter(x => x[1]).length; if (f === 4) return "";
const falta = P.filter(x => !x[1]);
    return `<section class="pfx-ps"><span class="pfx-pb" role="img" aria-label="${f} de 4 feitos"><i style="transform:scaleX(${f / 4})"></i></span><b>Complete o seu perfil</b>${falta.map(([t, , at]) => `<button ${at}>${ic("plus")}${t}</button>`).join("")}<button class="iconbtn" data-pfx-x="1" aria-label="Fechar">${ic("x")}</button></section>`;
  }
  return { meu, titulo, vitrine, editor, numeros, compara, passos, limpa: id => { delete C[id] } };
})();
{ const a = document.getElementById("ano-at"); if (a) a.textContent = new Date().getFullYear() }
