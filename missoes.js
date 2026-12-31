/* ===== Missões do dia: 3 tarefas por dia que dão Enzola Coins ===== */
const MIS = {
  jogar:   { e: "🕹️", n: 3, c: 15, t: n => `Abra ${n} minigames diferentes` },
  ganhar:  { e: "🪙", n: 2, c: 20, t: n => `Ganhe moedas em ${n} partidas` },
  destaque:{ e: "⭐", n: 1, c: 20, t: () => "Jogue o destaque do dia" },
  curtir:  { e: "❤️", n: 3, c: 10, t: n => `Curta ${n} publicações` },
  comentar:{ e: "💬", n: 1, c: 10, t: () => "Comente numa publicação" },
  postar:  { e: "📝", n: 1, c: 15, t: () => "Faça uma publicação no feed" },
  story:   { e: "📸", n: 1, c: 15, t: () => "Poste um story" },
  aura:    { e: "🔮", n: 1, c: 5,  t: () => "Revele sua aura do dia" },
  termo:   { e: "🟩", n: 1, c: 15, t: () => "Termine o Termo do dia" },
  grupo:   { e: "👥", n: 1, c: 10, t: () => "Mande uma mensagem num grupo" },
  call:    { e: "🎧", n: 1, c: 15, t: () => "Entre numa call com a galera" },
};
const MIS_ALL = 25;   // bônus por completar as 3
const misDay = () => typeof spDay === "function" ? spDay(0) : new Date().toLocaleDateString("sv-SE");
function misToday() {
  const d = misDay(), uid = user ? user.id : "x"; let h = 2166136261;
  for (const ch of d + uid) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const social = ["curtir", "comentar", "postar", "story", "grupo", "call", "aura"], games = ["jogar", "ganhar", "destaque", "termo"];
  const pick = (a, k) => a[(h >>> k) % a.length];
  const g = pick(games, 0), s1 = pick(social, 5); let s2 = pick(social, 13); if (s2 === s1) s2 = social[(social.indexOf(s1) + 1) % social.length];
  return [g, s1, s2];
}
function misState() {
  const k = "mis:" + (user ? user.id : "x"); let s = lsGet(k);
  if (!s || s.day !== misDay()) { s = { day: misDay(), p: {}, got: [], all: false, seen: {} }; lsSet(k, s) }
  return s;
}
/* o progresso do dia também fica na conta (game_saves), para continuar em outro aparelho */
let misT = 0;
const misNuvem = () => { clearTimeout(misT); misT = 0; if (user && sb && !W.missing) sb.from("game_saves").upsert({ user_id: user.id, game: "missoes", data: misState(), updated_at: new Date().toISOString() }).then(() => { }, () => { }) };
function misSave(s) { lsSet("mis:" + (user ? user.id : "x"), s); clearTimeout(misT); misT = setTimeout(misNuvem, 1500) }
addEventListener("pagehide", () => { if (misT) misNuvem() });
async function misTraz() {
  if (!user || !sb) return; const dono = user.id;
  try {
    const r = await sb.from("game_saves").select("data").eq("user_id", dono).eq("game", "missoes").maybeSingle(), n = r && !r.error && r.data && r.data.data; if (!user || user.id !== dono || !n || n.day !== misDay()) return;
    const s = misState(), u = (a, b) => [...new Set([...(a || []), ...(b || [])])];
    for (const k in n.seen || {}) s.seen[k] = u(s.seen[k], n.seen[k]);
    for (const k in n.p || {}) s.p[k] = Math.max(s.p[k] || 0, n.p[k] || 0, (s.seen[k] || []).length);
    s.got = u(s.got, n.got); s.all = !!(s.all || n.all); lsSet("mis:" + dono, s); misPaint();
  } catch (e) { }
}
function misTick(kind, key) {
  if (!user || !MIS[kind]) return; const list = misToday(); if (!list.includes(kind)) return;
  const s = misState(); if (s.got.includes(kind)) return;
  if (key != null) { s.seen[kind] = s.seen[kind] || []; if (s.seen[kind].includes(key)) return; s.seen[kind].push(key) }
  s.p[kind] = (s.p[kind] || 0) + 1;
  const m = MIS[kind];
  if (s.p[kind] >= m.n) {
    s.got.push(kind); if (typeof lgAward === "function") lgAward(m.c, "missao", { group: false, ref: s.day + kind });
    toast(`🎯 Missão cumprida: ${m.t(m.n)} · +${m.c} 🪙`);
    if (!s.all && list.every(x => s.got.includes(x))) { s.all = true; setTimeout(() => { if (typeof lgAward === "function") lgAward(MIS_ALL, "missao", { group: false, ref: s.day + "todas" }); toast(`🏆 Todas as missões do dia! Bônus de +${MIS_ALL} 🪙`) }, 1800) }
  }
  misSave(s); misPaint();
}
function misHTML() {
  if (!user) return ""; const list = misToday(), s = misState(), done = list.filter(k => s.got.includes(k)).length;
  return `<div class="mis panel" id="mis-box"><div class="mis-h"><b>Suas missões de hoje</b><span class="mis-n">${done}/3</span><span class="muted mis-rt">Renovam à meia-noite</span></div>
    <div class="mis-l">${list.map(k => { const m = MIS[k], p = Math.min(m.n, s.p[k] || 0), ok = s.got.includes(k); return `<div class="mis-i${ok ? " ok" : ""}"><span class="mis-e">${ok ? "✅" : m.e}</span><div class="mis-t"><span>${esc(m.t(m.n))}</span><i class="mis-bar"><b style="width:${Math.round(p / m.n * 100)}%"></b></i></div><span class="mis-c">${ok ? "Feito" : `${p}/${m.n} · +${m.c}🪙`}</span></div>` }).join("")}</div>
    ${s.all ? `<p class="mis-all">🏆 Tudo feito hoje! Volte amanhã para novas missões.</p>` : `<p class="mis-all muted">Complete as 3 e ganhe mais +${MIS_ALL} 🪙</p>`}</div>`;
}
function misPaint() {
  try { const L = misToday(), S = misState(), d = L.filter(k => S.got.includes(k)).length, tb = document.querySelector('.hm-td[data-k="mis"]'); if (tb) { tb.querySelector("b").textContent = d + "/3" + (d === 3 ? " 🏆" : ""); tb.classList.toggle("done", d === 3) } } catch (e) { } for (const b of document.querySelectorAll("#mis-box")) { const t = document.createElement("div"); t.innerHTML = misHTML(); if (t.firstElementChild) b.replaceWith(t.firstElementChild) } }

/* ganchos: observam as ações que já existem no site, sem mudar o que elas fazem */
function misWrap(name, before, after) {
  const o = window[name]; if (typeof o !== "function" || o.__mis) return;
  const f = function (...a) {
    let ctx; try { ctx = before ? before.apply(this, a) : undefined } catch (e) { }
    const r = o.apply(this, a);
    if (after) Promise.resolve(r).then(v => { try { after(ctx, v, a) } catch (e) { } }, () => { });
    return r;
  };
  f.__mis = true; window[name] = f;
}
function misHook() {
  misWrap("hubGo", null, (c, v, [id]) => { if (!id) return; misTick("jogar", id); try { const d = typeof hubDaily === "function" && hubDaily(); if (d && d.id === id) misTick("destaque") } catch (e) { } });
  misWrap("mgEarn", null, (c, got) => { if (got > 0) misTick("ganhar") });
  misWrap("hmLike", id => !(hm.likes[id] || []).includes(user.id), (fresh, v, [id]) => { if (fresh && (hm.likes[id] || []).includes(user.id)) misTick("curtir", id) });
  misWrap("hmComment", id => (hm.comments[id] || []).length, (n, v, [id]) => { if ((hm.comments[id] || []).length > n) misTick("comentar") });
  misWrap("hmPost", () => hm.posts.length, n => { if (hm.posts.length > n) misTick("postar") });
  misWrap("hmPostStory", () => (hm.stories || []).length, n => { if ((hm.stories || []).length > n) misTick("story") });
  misWrap("auMeasure", null, () => misTick("aura"));
  misWrap("tmFinish", null, () => misTick("termo"));
  misWrap("slSendMsg", () => { const i = $("#sl-in"); return !!(i && i.value.trim() && !/^[\/!]/.test(i.value.trim())) }, ok => { if (ok) misTick("grupo") });
  misWrap("slJoin", null, () => { if (typeof sl !== "undefined" && sl.call) misTick("call") });
}
misHook();
