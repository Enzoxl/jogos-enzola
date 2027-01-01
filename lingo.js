/* =====================================================================
   Enzolingo — inglês e espanhol rapidinho, com o hipopótamo
   Funciona como o Duolingo, em versão simples:
   - trilha de unidades com lições curtas (8 perguntas), que vão destravando;
   - tipos de pergunta: escolher a tradução, montar a frase com blocos, ligar pares e ouvir;
   - 3 vidas por lição; errou, a pergunta volta no fim;
   - XP, meta diária e ofensiva (dias seguidos);
   - Desafio de 60 segundos para jogar rápido.
   O progresso fica no aparelho e também na conta (perfil → settings.lingo).
   ===================================================================== */

const LG_LANGS = {
  en: { name: "Inglês", flag: "🇺🇸", voice: "en-US", hello: "Bora treinar inglês?" },
  es: { name: "Espanhol", flag: "🇪🇸", voice: "es-ES", hello: "¿Vamos a practicar español?" },
  fr: { name: "Francês", flag: "🇫🇷", voice: "fr-FR", hello: "On s'entraîne en français ?" },
  it: { name: "Italiano", flag: "🇮🇹", voice: "it-IT", hello: "Allora, pratichiamo l'italiano?" },
  de: { name: "Alemão", flag: "🇩🇪", voice: "de-DE", hello: "Wollen wir Deutsch üben?" },
};
// LG_UNITS (o banco de frases) fica em lingo-banco.js
const LG_LESSONS = 4;          // lições por unidade
const LG_Q = 10;               // perguntas por lição
const LG_LIVES = 3;
/* qualquer Termo do app (palavra, jogo, dueto, quarteto, treino, contexto, duelo) conta como o dia da ofensiva */
function lgStreakTick() {
  try { lg = lg || lgLoad(); if (lg.last !== lgToday()) { lg.streak = (lg.streak || 0) + 1; lg.last = lgToday(); lgSave(true); if (typeof rewardsCheck === "function") rewardsCheck() } } catch (e) { }
}
const LG_GOAL = 30;            // meta diária de XP
const LG_CHEERS = ["Mandou bem!", "Isso aí!", "Perfeito!", "Boa!", "Show!", "Arrasou!"];
const LG_IDX = { en: 1, es: 2, fr: 3, it: 4, de: 5 };
/* idiomas extras (lingo-fr.js, lingo-it.js, lingo-de.js): encaixa cada tradução na posição do idioma em cada frase e palavra */
function lgMerge() {
  const M = window.LG_MORE || {};
  Object.entries(M).forEach(([k, U]) => {
    const ix = LG_IDX[k]; if (!ix) return;
    const fix = s => k === "fr" ? String(s).replace(/ ([?!:;»])/g, "\u00a0$1") : s;   // francês: espaço fino antes de ? ! : ;
    U.forEach((u, i) => { const o = LG_UNITS[i]; if (!o) return; o.items.forEach((it, j) => { if (u.i[j]) it[ix] = fix(u.i[j]) }); (o.words || []).forEach((w, j) => { if (u.w[j]) w[ix] = u.w[j] }) });
  });
  Object.keys(LG_LANGS).forEach(k => { if (LG_IDX[k] > 2 && !M[k]) delete LG_LANGS[k] });
}
if (typeof LG_UNITS !== "undefined") lgMerge();   // o banco de frases chega depois (index.html chama lgMerge quando estiver pronto)

/* ---------- progresso ---------- */
const lgKey = () => "lingo:" + (user ? user.id : "anon");
const lgToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` };
function lgLoad() {
  const base = { lang: "en", xp: 0, streak: 0, last: "", day: "", dayXp: 0, done: {}, best: {}, sfx: true, goiabas: 0, skins: {}, skin: "classico", rev: 0, chests: 0, album: {}, cx: {}, xf: {}, free: { day: "", n: 0 } };
  const local = lsGet(lgKey()) || {}, remote = (profile && profile.settings && profile.settings.lingo) || {};
  const newer = (remote.rev || 0) !== (local.rev || 0) ? (remote.rev || 0) > (local.rev || 0) : (remote.xp || 0) > (local.xp || 0);
  const s = { ...base, ...(newer ? remote : local) }; s.skins = { ...(s.skins || {}) }; s.album = { ...(s.album || {}) }; s.cx = { ...(s.cx || {}) }; s.xf = { ...(s.xf || {}) };
  if (s.skins.oculos) { s.skins.pirata = s.skins.oculos; delete s.skins.oculos; } if (s.skin === "oculos") s.skin = "pirata";
  if (profile && typeof skinPerfil === "function") s.skin = skinPerfil();   // quem manda na skin é a foto do perfil
  if (s.day !== lgToday()) { s.day = lgToday(); s.dayXp = 0 }
  if (typeof walletMirror === "function") walletMirror(s);   // moedas, skins, fotos e baús vêm do servidor
  // ofensiva quebra se passou mais de um dia sem treinar
  if (s.last && s.last !== lgToday()) { const y = new Date(); y.setDate(y.getDate() - 1); const ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`; if (s.last !== ys) s.streak = 0 }
  return s;
}
let lg = null;
function lgSave(sync) {
  lg.rev = (lg.rev || 0) + 1;
  lsSet(lgKey(), lg);
  if (user && profile) profile.settings = { ...(profile.settings || {}), lingo: { ...lg } };   // o perfil sempre leva o progresso mais novo deste aparelho
  if (sync && user && profile && caps.v3) { clearTimeout(lgSave.t); lgSave.t = setTimeout(() => saveProfile({}), 600) }   // várias mudanças seguidas viram um salvamento só
}
/* frases erradas em cada idioma: voltam na lição de revisão e saem quando você acerta. chave: "en3.12" */
const lgErros = () => Object.keys(lg.err || {}).filter(k => k.startsWith(lg.lang)).sort((a, b) => lg.err[b] - lg.err[a]), lgItem = k => { const m = k.match(/^[a-z]{2}(\d+)\.(\d+)$/), U = m && LG_UNITS[m[1]]; return U && U.items[m[2]] };
const lgChave = it => { lgIds(); const k = lgLesson.id.get(it); return k ? lg.lang + k : "" }, lgIds = () => { if (!lgLesson.id) { lgLesson.id = new Map(); LG_UNITS.forEach((U, uu) => U.items.forEach((it, i) => lgLesson.id.set(it, uu + "." + i))) } };
function lgMarca(q, ok) { const k = q.it && lgChave(q.it); if (!k) return; lg.err = lg.err || {}; if (ok) { if (lg.err[k]) { lg.err[k]--; if (!lg.err[k]) delete lg.err[k] } } else lg.err[k] = Math.min(3, (lg.err[k] || 0) + 1); const L = Object.keys(lg.err); if (L.length > 150) delete lg.err[L[0]] }
const lgFeitas = k => Object.keys(lg.done).filter(x => x.startsWith((k || lg.lang) + "-") && lg.done[x] === true).length;
const lgDoneKey = (u, l) => `${lg.lang}-${u}-${l}`;
function lgUnlocked(u, l) {
  if (u === 0 && l === 0) return true;
  const pu = l === 0 ? u - 1 : u, pl = l === 0 ? LG_LESSONS - 1 : l - 1;
  return !!lg.done[lgDoneKey(pu, pl)];
}

/* ---------- hipopótamo ---------- */
const lgHippo = (cls = "", say = "") => `<div class="lgh ${cls}">${say ? `<div class="lgh-say">${esc(say)}</div>` : ""}${typeof lgSkinImg === "function" ? lgSkinImg() : `<img class="lgh-img" src="hipopotamo.webp" alt="" draggable="false">`}</div>`;
function lgMood(mood, say) {
  const h = document.querySelector(".lg-lesson .lgh"); if (!h) return;
  h.classList.remove("happy", "sad", "cheer"); void h.offsetWidth; if (mood) h.classList.add(mood);
  const b = h.querySelector(".lgh-say"); if (b && say != null) b.textContent = say;
}

/* ---------- sons curtinhos (sem arquivos) ---------- */
function lgBeep(kind) {
  if (!lg.sfx) return;
  const ctx = typeof audioCtx === "function" ? audioCtx() : null; if (!ctx) return;
  try {
    if (ctx.state !== "running") ctx.resume();
    const notes = kind === "ok" ? [[660, 0], [880, .09]] : kind === "end" ? [[523, 0], [659, .1], [784, .2], [1047, .3]] : [[220, 0], [180, .12]];
    for (const [f, t] of notes) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = kind === "bad" ? "triangle" : "sine"; o.frequency.value = f;
      const t0 = ctx.currentTime + t; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.18, t0 + .015); g.gain.exponentialRampToValueAtTime(.001, t0 + .22);
      o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + .25);
    }
  } catch (e) { }
}
/* ---------- voz (leitura em voz alta pelo próprio aparelho) ---------- */
const lgCanSpeak = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
function lgSpeak(text, slow) {
  if (!lgCanSpeak()) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[¡¿]/g, "")), lang = LG_LANGS[lg.lang].voice;
    u.lang = lang; u.rate = slow ? .6 : .92;
    const v = speechSynthesis.getVoices().find(v => v.lang.replace("_", "-").startsWith(lang)) || speechSynthesis.getVoices().find(v => v.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) { }
}

/* ---------- montar perguntas ---------- */
// "a|b": a primeira é a forma principal (blocos, alternativas, voz); todas valem na digitação
const lgMain = s => String(s).split("|")[0];
const lgAlts = s => String(s).split("|");
const lgShuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const lgTokens = s => s.replace(/[.,!?¡¿]/g, " ").split(/\s+/).filter(Boolean);
const lgNorm = s => norm(String(s).replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[¡¿]/g, "").replace(/['’`´]/g, ""));   // "I'm" = "Im" (apóstrofo não conta)
function lgPool(units) { return units.flatMap(u => LG_UNITS[u].items) }
/* ---------- dificuldade ----------
   d = unidade + lição/4 (0 a ~14). Quanto maior: mais digitação e ditado, 4 alternativas parecidas,
   mais blocos-armadilha (inclusive formas quase iguais: was/were, es/está…) e lições um pouco mais longas. */
const lgLevel = (u, l) => u + l / LG_LESSONS;
const LG_TWINS = {
  en: { is: "are", are: "is", was: "were", were: "was", has: "have", have: "has", do: "does", does: "do", did: "does", a: "an", an: "a", the: "a", would: "will", will: "would", had: "has", can: "could", could: "can", "don't": "doesn't", "doesn't": "don't", me: "my", my: "me", to: "for", for: "to", in: "on", on: "in", at: "in", been: "being", than: "then", then: "than", their: "there", there: "their", your: "you're", its: "it's", "it's": "its", should: "would", if: "when", when: "if", since: "for", ago: "before" },
  fr: { est: "es", es: "est", suis: "es", le: "la", la: "le", un: "une", une: "un", du: "de", de: "du", au: "à", à: "au", les: "des", des: "les", a: "as", as: "a", ai: "as", sont: "est", était: "étais", étais: "était", ce: "cette", cette: "ce", mon: "ma", ma: "mon", son: "sa", sa: "son", qui: "que", que: "qui", pour: "par", par: "pour", dans: "en", en: "dans", serait: "aurait", aurait: "serait" },
  it: { è: "sono", sono: "è", ho: "ha", ha: "ho", il: "la", la: "il", lo: "il", un: "una", una: "un", di: "da", da: "di", nel: "nella", nella: "nel", al: "alla", alla: "al", che: "chi", chi: "che", per: "con", con: "per", mio: "mia", mia: "mio", era: "ero", ero: "era", sarebbe: "avrebbe", avrebbe: "sarebbe", gli: "i", i: "gli" },
  de: { ist: "sind", sind: "ist", bin: "ist", der: "die", die: "der", das: "der", den: "dem", dem: "den", ein: "eine", eine: "ein", einen: "einem", einem: "einen", habe: "hat", hat: "habe", war: "waren", waren: "war", mein: "meine", meine: "mein", in: "im", im: "in", zu: "zum", zum: "zu", wenn: "als", als: "wenn", wäre: "hätte", hätte: "wäre", würde: "wird", wird: "würde", dass: "das", mit: "bei", bei: "mit" },
  es: { es: "está", está: "es", estoy: "soy", soy: "estoy", fue: "era", era: "fue", ha: "he", he: "ha", el: "la", la: "el", un: "una", una: "un", que: "qué", habría: "había", había: "habría", por: "para", para: "por", me: "mi", mi: "me", tu: "tú", tú: "tu", si: "sí", sí: "si", hay: "ha", se: "sé", de: "del", del: "de", muy: "mucho", mucho: "muy", pero: "sino", sino: "pero", aunque: "porque", porque: "aunque" },
};
// forma "quase certa" de uma palavra (para blocos e alternativas de completar)
function lgTwin(w) {
  const L = lg.lang, low = w.toLowerCase(), T = LG_TWINS[L] || {};
  if (T[low]) return w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase() ? T[low][0].toUpperCase() + T[low].slice(1) : T[low];
  if (L === "es") { if (/[aeiou]s$/.test(low) && low.length > 4) return w.slice(0, -1); if (/a$/.test(low) && low.length > 4) return w.slice(0, -1) + "e"; if (/e$/.test(low) && low.length > 4) return w.slice(0, -1) + "a"; if (/ó$/.test(low)) return w.slice(0, -1) + "aba" }
  if (L === "en") { if (/ed$/.test(low) && low.length > 4) return w.slice(0, -2); if (/[^su]s$/.test(low) && low.length > 4 && !/(ous|ics|ness|less|this|his|was|has|is)$/.test(low)) return w.slice(0, -1) }
  return null;
}
function lgMakeQ(type, item, pool, wordsPool, d = 0) { const q = lgMakeQ0(type, item, pool, wordsPool, d); if (q) q.it = item; return q }
function lgMakeQ0(type, item, pool, wordsPool, d = 0) {
  const t = LG_IDX[lg.lang], main = it => lgMain(it[t]);
  const nOpt = d >= 5 ? 4 : 3;
  // alternativas: no começo, qualquer frase; depois, as de tamanho parecido (mais difíceis de eliminar)
  let others = item ? lgShuffle(pool.filter(x => x !== item && main(x) !== main(item))) : [];
  if (d >= 4 && item) { const len = lgTokens(main(item)).length; others = others.sort((a, b) => Math.abs(lgTokens(main(a)).length - len) - Math.abs(lgTokens(main(b)).length - len)).slice(0, 8); others = lgShuffle(others) }
  const ans = item ? main(item) : "";
  if (type === "mc") return { type, prompt: "Como se diz isto?", show: item[0], answer: ans, options: lgShuffle([ans, ...others.slice(0, nOpt - 1).map(main)]), speak: ans };
  if (type === "mcr") return { type: "mc", prompt: "O que significa?", show: ans, showLang: true, answer: item[0], options: lgShuffle([item[0], ...others.slice(0, nOpt - 1).map(o => o[0])]), speak: ans, speakFirst: true };
  if (type === "listen") return { type, prompt: "Toque no que você ouvir", answer: ans, options: lgShuffle([ans, ...others.slice(0, nOpt - 1).map(main)]), speak: ans };
  if (type === "build") {
    const words = lgTokens(ans), nx = d < 2 ? 2 : d < 5 ? 3 : d < 9 ? 4 : 5;
    const twins = d >= 6 ? lgShuffle(words.map(lgTwin).filter(w => w && !words.map(lgNorm).includes(lgNorm(w)))).slice(0, d >= 9 ? 3 : 2) : [];
    const extra = lgShuffle(lgTokens(others.slice(0, 4).map(main).join(" ")).filter(w => !words.map(lgNorm).includes(lgNorm(w)) && !twins.map(lgNorm).includes(lgNorm(w)))).slice(0, Math.max(1, nx - twins.length));
    return { type, prompt: "Monte a tradução", show: item[0], answer: ans, target: words, alts: lgAlts(item[t]), bank: lgShuffle([...words, ...twins, ...extra]).map((w, i) => ({ w, i })), speak: ans };
  }
  if (type === "fill") {
    const parts = ans.split(" "), okIdx = parts.map((w, i) => [w.replace(/[.,!?¡¿;]/g, ""), i]).filter(([w, i]) => (i > 0 || d >= 6) && lgNorm(w).length >= (d >= 6 ? 2 : 3));
    // nos níveis altos, prefere lacunas em palavras que têm "gêmea" (verbo/artigo/preposição): aí a gramática decide
    const pickable = d >= 6 ? okIdx.filter(([w]) => lgTwin(w)) : [];
    const src = pickable.length ? pickable : okIdx;
    const [w, wi] = src.length ? src[Math.floor(Math.random() * src.length)] : [parts[parts.length - 1].replace(/[.,!?¡¿;]/g, ""), parts.length - 1];
    const blanked = parts.map((p, i) => i === wi ? p.replace(w, "_____") : p).join(" ");
    const pool2 = [...new Set(pool.filter(x => x !== item).flatMap(x => lgTokens(main(x))).filter(x => lgNorm(x).length >= 3 && lgNorm(x) !== lgNorm(w)).map(x => x.toLowerCase()))];
    const tw = d >= 6 ? lgTwin(w) : null, wrong = [...(tw && lgNorm(tw) !== lgNorm(w) ? [tw] : []), ...lgShuffle(pool2)].filter((x, i, a) => a.findIndex(y => lgNorm(y) === lgNorm(x)) === i).slice(0, nOpt - 1);
    return { type: "mc", prompt: "Complete a frase", show: blanked, sub: d >= 9 ? "" : item[0], answer: w, options: lgShuffle([w, ...wrong]), speak: ans };
  }
  if (type === "type") return { type, prompt: `Escreva em ${LG_LANGS[lg.lang].name.toLowerCase()}`, show: item[0], answer: ans, alts: lgAlts(item[t]), speak: ans };
  if (type === "dict") {
    if (!lgCanSpeak()) return lgMakeQ0("type", item, pool, wordsPool, d);
    return { type: "type", dict: true, prompt: "Escreva o que você ouvir", answer: ans, alts: lgAlts(item[t]), speak: ans, speakFirst: true, hint: d < 10 ? item[0] : "" };
  }
  if (type === "match") {
    const pairs = lgShuffle(wordsPool).slice(0, d >= 4 ? 5 : 4);
    return { type, prompt: "Toque nos pares", pairs, left: lgShuffle(pairs.map((p, i) => ({ i, w: p[t] }))), right: lgShuffle(pairs.map((p, i) => ({ i, w: p[0] }))), answer: pairs.map(p => `${p[t]} = ${p[0]}`).join(" · ") };
  }
}
// quais tipos de pergunta entram em cada faixa de dificuldade (sem contar o "ligar pares")
const LG_MIX = [
  [0, ["mc", "mc", "mc", "mcr", "mcr", "listen", "build", "build", "fill"]],   // primeira metade da unidade 1: só reconhecer e montar
  [.5, ["mc", "mc", "mcr", "fill", "build", "build", "build", "listen", "type"]],
  [2, ["mc", "mcr", "fill", "fill", "build", "build", "build", "listen", "type", "type"]],
  [4, ["mcr", "fill", "fill", "build", "build", "type", "type", "type", "listen", "dict"]],
  [7, ["mcr", "fill", "fill", "build", "build", "type", "type", "type", "type", "dict", "dict"]],
  [10, ["fill", "fill", "build", "build", "type", "type", "type", "type", "type", "dict", "dict"]],
];
function lgLesson(u, l) {
  const d = lgLevel(u, l), items = LG_UNITS[u].items, n = items.length;
  // cada lição foca num trecho diferente da unidade (com sobreposição) e, depois da 1ª unidade, revisa as anteriores
  const size = Math.min(n, Math.max(7, Math.ceil(n / LG_LESSONS) + 4));
  const start = Math.floor(l * (n - size) / Math.max(1, LG_LESSONS - 1));
  lgIds();
  const seen = lg.seen || {}, key = it => lg.lang + lgLesson.id.get(it);   // ex.: "en3.12" = inglês, unidade 4, frase 13
  // dentro do trecho, as frases menos vistas vêm primeiro (para não repetir sempre as mesmas)
  let focus = lgShuffle(items.slice(start, start + size)).sort((a, b) => (seen[key(a)] || 0) - (seen[key(b)] || 0));
  const prev = LG_UNITS.slice(Math.max(0, u - 3), u).flatMap(x => x.items);
  const review = prev.length ? lgShuffle(prev).sort((a, b) => (seen[key(a)] || 0) - (seen[key(b)] || 0)).slice(0, d >= 6 ? 3 : 2) : [];
  const mix = LG_MIX.filter(([min]) => d >= min).pop()[1];
  let types = lgShuffle(mix.map(x => x === "listen" && !lgCanSpeak() ? "build" : x));
  if (d < 2) { const i = types.indexOf("mcr"); if (i > 0) [types[0], types[i]] = [types[i], types[0]] }   // começa reconhecendo, e não escrevendo
  const list = [...focus, ...review], pool = [...items, ...review];
  const qs = types.map((ty, i) => lgMakeQ(ty, i >= types.length - review.length && review.length ? review[i % review.length] : list[i % focus.length], pool, LG_UNITS[u].words, d));
  if (d < 7) qs.splice(2 + Math.floor(Math.random() * 4), 0, lgMakeQ("match", null, pool, LG_UNITS[u].words, d));
  for (const it of [...focus.slice(0, types.length), ...review]) seen[key(it)] = (seen[key(it)] || 0) + 1;
  for (const k of Object.keys(seen)) if (!/^(en|es|fr|it|de)\d+\.\d+$/.test(k)) delete seen[k];
  lg.seen = seen;
  return qs.slice(0, LG_Q + (d >= 4 ? 1 : 0) + (d >= 8 ? 1 : 0));
}

/* ---------- tela inicial (trilha) ---------- */
function renderLingo0() {
  const el = $("#idiomas"); if (!el) return;
  lg = lgLoad();
  const L = LG_LANGS[lg.lang], pct = Math.min(100, Math.round(lg.dayXp / LG_GOAL * 100));
  let cur = null;
  const novo = !Object.keys(lg.done).some(k => k.startsWith(lg.lang + "-")), er = lgErros().length;
  const units = LG_UNITS.map((U, u) => {
    const nodes = Array.from({ length: LG_LESSONS }, (_, l) => {
      const done = lg.done[lgDoneKey(u, l)] === true, pulou = lg.done[lgDoneKey(u, l)] === "p", open = lgUnlocked(u, l);
      const isCur = open && !done && !pulou && !cur; if (isCur) cur = [u, l];
      const off = [0, 56, -56][l % 3];
      return `<div class="lg-node-w" style="--x:${off}px">
        ${isCur ? `<div class="lg-start">Começar</div>` : ""}
        <button class="lg-node ${done ? "done" : pulou ? "open pulou" : open ? "open" : "locked"}${isCur ? " cur" : ""}" style="--c:${U.color}" ${open ? `data-lg-start="${u}-${l}"` : "disabled"} aria-label="Unidade ${u + 1}, lição ${l + 1}${done ? ", concluída" : pulou ? ", pulada no teste" : open ? "" : ", bloqueada"}">
          ${ic(done ? "check" : open ? "star" : "lock")}</button>
        ${isCur ? lgHippo("lg-path-hippo") : ""}</div>`;
    }).join("");
    return `<section class="lg-unit"><div class="lg-uhead" style="--c:${U.color}"><div><span>Unidade ${u + 1}</span><b>${esc(U.title)}</b><small>${esc(U.desc)}</small></div><button class="lg-gui" data-lg-guia="${u}">Gramática</button></div><div class="lg-path">${nodes}</div></section>`;
  }).join("");
  const allDone = !cur;
  const best = lg.best[lg.lang] || 0;
  el.innerHTML = `
    <div class="sec-head"><div><h2 class="h">Enzolingo</h2><p class="muted">Inglês, espanhol, francês, italiano e alemão em lições de 2 minutos, com o hipopótamo.</p></div>
      <div class="lg-tools"><div class="lg-langs" role="radiogroup" aria-label="Idioma">${Object.entries(LG_LANGS).map(([k, v]) => `<button role="radio" aria-checked="${k === lg.lang}" data-lg-lang="${k}"><span class="lg-flag">${v.flag}</span><span class="lg-ln">${v.name}</span></button>`).join("")}</div><button class="btn sh-btn lg-show" data-show-open aria-label="Show do Enzolão">🎤<span>Show do<br>Enzolão</span></button><button class="btn ghost lg-shop" data-lg-shop aria-label="Loja de skins" title="Loja de skins">${ic("store")}<span>Loja</span></button></div></div>
    <div class="lg-top">
      <div class="lg-hero">${lgHippo("idle", allDone ? "Você zerou a trilha! Treine no desafio." : L.hello)}</div>
      <div class="lg-stats">
        <div class="lg-stat"><span class="lg-ico fire">🔥</span><b>${lg.streak}</b><small>${lg.streak === 1 ? "dia seguido" : "dias seguidos"}</small></div>
        <div class="lg-stat"><span class="lg-ico">⚡</span><b>${lg.xp}</b><small>XP no total</small></div>
        <button class="lg-stat gb" data-lg-shop aria-label="Abrir a loja"><img class="gb-i big" src="loja/coin.webp" alt=""><b>${preco(lg.goiabas)}</b><small>Enzola Coins</small></button>
        <div class="lg-stat goal"><div class="lg-ring" style="--p:${pct}"><span>${lg.dayXp}/${LG_GOAL}</span></div><small>Meta de hoje</small></div>
      </div>
      <div class="lg-quick">
        ${cur ? `<button class="btn lg-go" data-lg-start="${cur[0]}-${cur[1]}">${ic("play")}Continuar: ${esc(LG_UNITS[cur[0]].title)} · lição ${cur[1] + 1}</button>` : ""}
        <button class="btn ghost" data-lg-rush>⏱️ Desafio de 60 segundos${best ? ` · recorde ${best}` : ""}</button>
        ${er ? `<button class="btn ghost" data-lg-rev>Revisar meus erros (${er})</button>` : ""}${novo ? `<button class="btn ghost" data-lg-nivel>Já sei um pouco: testar meu nível</button>` : ""}
        <button class="link lg-sfx" data-lg-sfx aria-pressed="${lg.sfx}">${lg.sfx ? "🔊 Sons ligados" : "🔇 Sons desligados"}</button>
      </div>
    </div>
    <section class="lg-his"><h3>Histórias</h3><div id="lg-his">${typeof LG_HIST === "undefined" ? "" : lgHistLista()}</div></section>
    <div class="lg-units">${units}</div>${typeof AK !== "undefined" ? AK.strip("lingo") : ""}`;
  if (typeof AK !== "undefined") { AK.carrega(); if (!lgS) AK.start("lingo") }
  if (typeof LG_HIST === "undefined" && typeof hubNeed === "function") hubNeed("lingo-historias.js").then(() => { const e = $("#lg-his"); if (e) e.innerHTML = lgHistLista() }, () => { });
}

/* ---------- histórias: conversa fala por fala e 3 perguntas no fim ---------- */
function lgHistLista() { const n = lgFeitas() + Object.keys(lg.done).filter(k => k.startsWith(lg.lang + "-") && lg.done[k] === "p").length; return LG_HIST.map((h, i) => { const ok = n >= h.n; return `<button class="lg-hi${ok ? "" : " off"}" data-lg-hist="${i}"${ok ? "" : " disabled"}><img src="loja/a-${h.img}.webp" alt="" loading="lazy"><span><b>${esc(h.t)}</b><small>${!ok ? `Abre com ${h.n} ${h.n === 1 ? "lição feita" : "lições feitas"}` : (lg.hist || {})[lg.lang + (i + 1)] ? "Concluída" : "Ler e ouvir"}</small></span></button>` }).join("") }
function lgHistAbre(i) { const h = LG_HIST[i], t = LG_IDX[lg.lang]; lgOpen(h.p.map(([q, a, w]) => ({ type: "mc", prompt: "Sobre a história", show: q, answer: a, options: lgShuffle([a, ...w]) })), { hist: i + 1, h }); lgS.fala = 0; lgHistPinta(); lgSpeak(h.f[0][t + 1]) }
function lgHistPinta() {
  const s = lgS, h = s.meta.h, t = LG_IDX[lg.lang] + 1, box = $("#lg-lesson"); if (!box) return; const fim = s.fala >= h.f.length - 1, ids = Object.keys(h.q);
  box.innerHTML = `<div class="lg-bar"><button class="iconbtn" data-lg-quit aria-label="Sair da história">${ic("x")}</button><div class="lg-prog"><i style="width:${Math.round((s.fala + 1) / h.f.length * 100)}%"></i></div></div><div class="lg-body lg-hist"><h2 class="lg-prompt">${esc(h.t)}</h2>${h.f.slice(0, s.fala + 1).map((f, i) => { const q = h.q[f[0]]; return `<div class="lg-fa${ids.indexOf(f[0]) ? " d" : ""}${i === s.fala ? " nova" : ""}"><img src="loja/a-${q[1]}.webp" alt="${esc(q[0])}"><div><p>${esc(f[t])}</p><small${s.trad && s.trad.has(i) ? "" : " hidden"}>${esc(f[1])}</small><span><button data-lg-fa="ouve:${i}">Ouvir</button><button data-lg-fa="trad:${i}">${s.trad && s.trad.has(i) ? "Esconder" : "Traduzir"}</button></span></div></div>` }).join("")}</div>
    <div class="lg-foot"><div class="lg-fb"></div><button class="btn lg-check" data-lg-fa="vai">${fim ? "Responder às perguntas" : "Continuar"}</button></div>`;
  const b = box.querySelector(".lg-body"); b.scrollTop = b.scrollHeight; box.querySelector("[data-lg-fa=vai]").focus({ preventScroll: true });
}

/* ---------- teste de nível: 3 perguntas por etapa; acertou 2, sobe; errou 2, para ali ---------- */
const LG_ETAPAS = [1, 3, 5, 7, 9, 11, 13];
function lgNivelQs(u) { const U = LG_UNITS[u], L = lgShuffle(U.items).slice(0, 3), ty = ["mc", "fill", u > 4 ? "type" : "build"]; return L.map((it, i) => lgMakeQ(ty[i], it, U.items, U.words, u)) }
function lgNivelPasso(s) {
  const e = s.meta.etapa, ok = s.right - s.meta.antes >= 2; s.meta.antes = s.right; if (ok && e + 1 < LG_ETAPAS.length) { s.meta.etapa++; s.qs.push(...lgNivelQs(LG_ETAPAS[e + 1])); return false }
  const u = ok ? LG_ETAPAS[e] : e ? LG_ETAPAS[e - 1] : 0, pula = ok || e ? u : 0; for (let i = 0; i < pula; i++) for (let l = 0; l < LG_LESSONS; l++) if (!lg.done[lgDoneKey(i, l)]) lg.done[lgDoneKey(i, l)] = "p"; lgSave(true);
  $("#lg-lesson").innerHTML = `<div class="lg-end">${lgHippo("cheer")}<h2>${pula ? `Você começa na unidade ${pula + 1}` : "Vamos do começo!"}</h2><p>${pula ? `${esc(LG_UNITS[pula].title)}: ${esc(LG_UNITS[pula].desc.toLowerCase())}. As unidades anteriores ficam abertas para você treinar quando quiser.` : "A primeira unidade é rápida e já ajuda bastante."}</p><div class="lg-end-a"><button class="btn" data-lg-quit>Ir para a trilha</button></div></div>`; lgBeep("end"); lgS.acabou = true; return true;
}
function lgGuia(u) { hubNeed("lingo-guia.js").then(() => { const L = LG_GUIA[lg.lang][u]; modalShell(`<h2>${esc(LG_UNITS[u].title)}</h2><p class="sub">Gramática em ${esc(LG_LANGS[lg.lang].name.toLowerCase())}</p><div class="lg-gl">${L.map(([r, e, t]) => `<section><p>${esc(r)}</p><div><b>${esc(e)}</b><small>${esc(t)}</small>${lgCanSpeak() ? `<button data-lg-ouve="${esc(e)}">Ouvir</button>` : ""}</div></section>`).join("")}</div>`, false) }, () => toast("Não consegui abrir agora.")) }

/* ---------- lição ---------- */
let lgS = null;   // estado da lição aberta
function lgOpen(qs, meta) {
  lgS = { qs, i: 0, lives: meta.rush ? Infinity : LG_LIVES, right: 0, wrong: 0, again: new Set(), meta, t0: Date.now(), answered: false, pick: null, built: [], matched: new Set(), sel: null };
  const box = document.createElement("div"); box.className = "lg-lesson"; box.id = "lg-lesson"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", meta.rush ? "Desafio de 60 segundos" : "Lição");
  document.body.append(box); document.documentElement.classList.add("lg-open");
  if (meta.rush) { lgS.end = Date.now() + 60000; lgS.timer = setInterval(lgTick, 200) }
  lgRenderQ();
}
function lgClose() {
  if (lgS && lgS.timer) clearInterval(lgS.timer);
  try { speechSynthesis.cancel() } catch (e) { }
  const b = $("#lg-lesson"); if (b) b.remove(); document.documentElement.classList.remove("lg-open"); lgS = null;
  if (tab === "idiomas") renderLingo();
}
function lgTick() {
  if (!lgS) return; const left = Math.max(0, lgS.end - Date.now());
  const bar = $("#lg-prog i"); if (bar) bar.style.width = (left / 600) + "%";
  const t = $("#lg-clock"); if (t) t.textContent = Math.ceil(left / 1000) + "s";
  if (!left) { clearInterval(lgS.timer); lgS.timer = null; lgFinish() }
}
function lgHead() {
  const s = lgS, prog = s.meta.rush ? 100 : Math.round(s.i / (s.qs.length) * 100);
  return `<div class="lg-bar"><button class="iconbtn" data-lg-quit aria-label="Sair da lição">${ic("x")}</button>
    <div class="lg-prog" id="lg-prog"><i style="width:${prog}%"></i></div>
    ${s.meta.rush ? `<span class="lg-clock" id="lg-clock">60s</span><span class="lg-score">✔ ${s.right}</span>` : s.meta.nivel || s.meta.rev || s.meta.hist ? "" : `<span class="lg-lives" aria-label="${s.lives} vidas">❤️ ${s.lives}</span>`}</div>`;
}
function lgRenderQ() {
  const s = lgS, q = s.qs[s.i], box = $("#lg-lesson"); if (!q || !box) return;
  s.answered = false; s.pick = null; s.built = []; s.matched = new Set(); s.sel = null;
  let body = "";
  const say = q.show ? `<div class="lg-q-say"><span>${esc(q.show)}</span>${q.speakFirst ? `<button class="lg-spk" data-lg-say aria-label="Ouvir">🔊</button>` : ""}</div>${q.sub ? `<div class="lg-sub">${esc(q.sub)}</div>` : ""}` : "";
  if (q.type === "mc" || q.type === "listen") {
    body = `${q.type === "listen" ? `<div class="lg-listen"><button class="lg-spk big" data-lg-say aria-label="Ouvir de novo">🔊</button><button class="lg-spk slow" data-lg-say="slow" aria-label="Ouvir devagar">🐢</button></div>` : ""}
      <div class="lg-opts">${q.options.map((o, i) => `<button class="lg-opt" data-lg-opt="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>`;
  } else if (q.type === "type") {
    body = `${q.dict ? `<div class="lg-listen"><button class="lg-spk big" data-lg-say aria-label="Ouvir de novo">🔊</button><button class="lg-spk slow" data-lg-say="slow" aria-label="Ouvir devagar">🐢</button></div>${q.hint ? `<div class="lg-sub">Dica: ${esc(q.hint)}</div>` : ""}` : ""}<input type="text" id="lg-in" class="lg-input" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="${q.dict ? "Digite o que você ouviu" : "Digite a tradução aqui"}" aria-label="Sua resposta">`;
  } else if (q.type === "build") {
    body = `<div class="lg-line" id="lg-line" aria-label="Sua resposta"></div><div class="lg-bank" id="lg-bank">${q.bank.map(b => `<button class="lg-tile" data-lg-tile="${b.i}">${esc(b.w)}</button>`).join("")}</div>`;
  } else if (q.type === "match") {
    body = `<div class="lg-match"><div>${q.left.map(x => `<button class="lg-tile m" data-lg-m="L${x.i}">${esc(x.w)}</button>`).join("")}</div><div>${q.right.map(x => `<button class="lg-tile m" data-lg-m="R${x.i}">${esc(x.w)}</button>`).join("")}</div></div>`;
  }
  box.innerHTML = `${lgHead()}
    <div class="lg-body"><h2 class="lg-prompt">${esc(q.prompt)}</h2>
      <div class="lg-q">${lgHippo("idle small")}${say}</div>
      ${body}</div>
    <div class="lg-foot${s.meta.rush ? " rush" : ""}" id="lg-foot"><div class="lg-fb" id="lg-fb">${s.meta.rush ? "<span>Toque na resposta certa. Vale tudo em 60 segundos!</span>" : ""}</div><button class="btn lg-check" id="lg-check" disabled${s.meta.rush ? " hidden" : ""}>${q.type === "match" ? "Ligue os pares" : "Verificar"}</button></div>`;
  if (q.type === "listen" || q.speakFirst) setTimeout(() => lgSpeak(q.speak), 250);
  const first = box.querySelector(".lg-opt, .lg-tile, .lg-input"); if (first) first.focus({ preventScroll: true });
}
function lgReady() { const b = $("#lg-check"); if (b) b.disabled = !(lgS.pick != null || (lgS.built.length && lgS.qs[lgS.i].type === "build") || (lgS.qs[lgS.i].type === "type" && $("#lg-in") && $("#lg-in").value.trim())) }
function lgCheck() {
  const s = lgS, q = s.qs[s.i]; if (!q || s.answered) return;
  let ok;
  if (q.type === "build") { const v = lgNorm(s.built.map(i => q.bank.find(b => b.i === i).w).join(" ")); ok = v === lgNorm(q.target.join(" ")) || (q.alts || []).some(a => lgNorm(lgTokens(a).join(" ")) === v) }
  else if (q.type === "type") { const inp = $("#lg-in"), v = lgNorm(inp.value); ok = (q.alts || [q.answer]).some(a => lgNorm(a) === v); inp.disabled = true; inp.classList.add(ok ? "ok" : "bad") }
  else if (q.type === "match") ok = true;
  else ok = lgNorm(q.options[s.pick]) === lgNorm(q.answer);
  lgResult(ok);
}
function lgResult(ok) {
  const s = lgS, q = s.qs[s.i]; s.answered = true;
  const foot = $("#lg-foot"), fb = $("#lg-fb"), btn = $("#lg-check");
  foot.classList.add(ok ? "ok" : "bad");
  if (!s.meta.rush) { const bar = $("#lg-prog i"); if (bar) bar.style.width = Math.round((s.i + 1) / s.qs.length * 100) + "%" }
  lgMarca(q, ok); if (ok) { s.right++; lgBeep("ok"); lgMood("happy", LG_CHEERS[Math.floor(Math.random() * LG_CHEERS.length)]) }
  else {
    s.wrong++; lgBeep("bad"); lgMood("sad", s.meta.nivel ? "Sem problema, seguimos." : "Quase! Vamos de novo depois.");
    if (!s.meta.rush && !s.meta.nivel) { if (!s.meta.rev) s.lives--; if (!s.again.has(q)) { s.again.add(q); s.qs.push(q) } }
  }
  fb.innerHTML = ok ? `<b>${LG_CHEERS[Math.floor(Math.random() * LG_CHEERS.length)]}</b>${q.type !== "match" && q.speak ? `<span>${esc(q.answer)}</span>` : ""}`
    : `<b>Resposta certa:</b><span>${esc(q.answer)}</span>`;
  if (q.speak && ok && !q.speakFirst && q.type !== "listen") lgSpeak(q.speak);
  if (s.meta.rush) { setTimeout(() => { if (lgS === s) lgNext() }, ok ? 450 : 1100); btn.hidden = true; return }
  btn.disabled = false; btn.textContent = "Continuar"; btn.focus({ preventScroll: true });
  const lv = document.querySelector(".lg-lives"); if (lv) lv.textContent = `❤️ ${s.lives}`;
}
function lgNext() {
  const s = lgS; if (!s) return;
  if (!s.meta.rush && s.lives <= 0) return lgFinish(true);
  s.i++; if (s.meta.nivel && s.i % 3 === 0 && lgNivelPasso(s)) return;
  if (s.meta.rush && s.i >= s.qs.length) s.qs.push(...lgRushBatch());
  if (s.i >= s.qs.length) return lgFinish();
  lgRenderQ();
}
function lgFinish(failed) {
  const s = lgS, box = $("#lg-lesson"); if (!s || !box) return;
  if (window.sePlay) sePlay("lingo");
  if (s.timer) { clearInterval(s.timer); s.timer = null }
  const secs = Math.round((Date.now() - s.t0) / 1000), total = s.right + s.wrong, acc = total ? Math.round(s.right / total * 100) : 0;
  let xp = 0, msg = "", title = "";
  if (s.meta.rush) {
    xp = s.right; const best = lg.best[lg.lang] || 0, rec = s.right > best;
    if (rec) lg.best[lg.lang] = s.right;
    title = rec ? "Novo recorde!" : "Tempo esgotado!"; msg = `${s.right} ${s.right === 1 ? "acerto" : "acertos"} em 60 segundos.${rec ? "" : ` Seu recorde é ${best}.`}`;
  } else if (failed) {
    title = "Acabaram as vidas"; msg = "Sem problema: o hipopótamo também afunda às vezes. Tente de novo!"; xp = Math.min(5, s.right);
  } else {
    xp = 10 + (s.wrong ? 0 : 5); if (!s.meta.rev && !s.meta.hist) lg.done[lgDoneKey(s.meta.u, s.meta.l)] = true; if (s.meta.hist) { lg.hist = lg.hist || {}; lg.hist[lg.lang + s.meta.hist] = true }
    title = s.meta.rev ? "Revisão concluída!" : s.meta.hist ? "História concluída!" : s.wrong ? "Lição concluída!" : "Lição perfeita!"; msg = s.wrong ? "Continue assim para manter a ofensiva." : "Nenhum erro. +5 XP de bônus!";
  }
  let gb = 0;
  if (s.meta.rush) gb = s.right; else if (!failed) gb = 5 + (s.wrong ? 0 : 3);
  if (typeof AK !== "undefined") { AK.start("lingo"); if (s.meta.rush) AK.max("rush", s.right); else if (!failed) { AK.add(s.meta.rev ? "rev" : s.meta.hist ? "hist" : "lic"); if (!s.wrong && !s.meta.rev && !s.meta.hist) AK.add("perf"); AK.max("uni", LG_UNITS.filter((_, u) => [0, 1, 2, 3].every(l => lg.done[lgDoneKey(u, l)] === true)).length); AK.max("idi", Object.keys(LG_LANGS).filter(k => lgFeitas(k) > 0).length); AK.max("hists", Object.keys(lg.hist || {}).filter(k => k.startsWith(lg.lang)).length) } AK.end("lingo", lg.xp + xp, { rank: true }) }
  if (xp) {
    const was = lg.dayXp; lg.xp += xp; lg.dayXp += xp;
    if (lg.last !== lgToday()) { lg.streak = (lg.streak || 0) + 1; lg.last = lgToday() }
    if (was < LG_GOAL && lg.dayXp >= LG_GOAL) { msg += " Meta de hoje batida! 🎯 +10 Enzola Coins"; gb += 10; if (typeof chestGive === "function" && chestGive(1, null, "raro", "lingo_goal")) msg += " 🎁 E um baú raro!" }
    else if (!failed && !s.meta.rush && !s.meta.hist && !s.meta.rev && !s.wrong && Math.random() < .3 && typeof chestGive === "function" && chestGive(1, null, "comum", "lingo_perfect")) msg += " 🎁 Lição perfeita rendeu um baú comum!"
  }
  if (gb) lgAward(gb, "lingo", { group: false });   // pontos de grupo já contam pelo XP abaixo
  if (typeof grpLog === "function") grpLog(xp);
  lgSave(true);
  if (typeof rewardsCheck === "function") rewardsCheck();
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, "0");
  box.innerHTML = `<div class="lg-end ${failed ? "fail" : ""}">
    ${failed ? "" : `<div class="lg-confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(Math.random() * 100).toFixed(0)}%;--d:${(Math.random() * .8).toFixed(2)}s;--c:${["#58CC02", "#1CB0F6", "#FF9600", "#CE82FF", "#FF4B4B", "#FFC800"][i % 6]}"></i>`).join("")}</div>`}
    ${lgHippo(failed ? "sad" : "cheer")}
    <h2>${title}</h2><p>${msg}</p>
    <div class="lg-res">
      <div style="--c:#FFC800"><small>XP</small><b>+${xp}</b></div>
      ${gb ? `<div style="--c:#8BC34A"><small>Coins</small><b><img class="gb-i" src="loja/coin.webp" alt="">+${gb}</b></div>` : ""}
      <div style="--c:#58CC02"><small>Acertos</small><b>${acc}%</b></div>
      <div style="--c:#1CB0F6"><small>Tempo</small><b>${mm}:${ss}</b></div>
    </div>
    <div class="lg-end-a">${failed ? `<button class="btn ghost" data-lg-retry>Tentar de novo</button>` : ""}${s.meta.rush ? `<button class="btn ghost" data-lg-rush>Jogar de novo</button>` : ""}<button class="btn" data-lg-quit>Continuar</button></div></div>`;
  lgBeep(failed ? "bad" : "end");
  box.querySelector("[data-lg-quit]").focus({ preventScroll: true });
}
function lgRushBatch() {
  const units = LG_UNITS.map((_, u) => u).filter(u => lgUnlocked(u, 0)), top = units.length ? units[units.length - 1] : 0;
  // o desafio puxa mais frases das unidades recentes e fica mais difícil conforme você avança na trilha
  const pool = lgPool(units.length ? units : [0]), recent = lgPool(units.slice(-3).length ? units.slice(-3) : [0]);
  const pick = lgShuffle([...lgShuffle(recent).slice(0, 7), ...lgShuffle(pool).slice(0, 3)]);
  return pick.map((it, i) => lgMakeQ(i % 4 === 3 ? "fill" : i % 3 === 2 ? "mcr" : "mc", it, recent.length >= 6 ? recent : pool, [], top));
}

/* ---------- toques e teclado ---------- */
document.addEventListener("click", e => {
  const c = s => e.target.closest(s); let b;
  if (b = c("[data-lg-lang]")) { lg.lang = b.dataset.lgLang; lgSave(false); renderLingo(); return }
  if (c("[data-lg-sfx]")) { lg.sfx = !lg.sfx; lgSave(false); renderLingo(); return }
  if (b = c("[data-lg-start]")) { const [u, l] = b.dataset.lgStart.split("-").map(Number); if (!lgUnlocked(u, l)) return; if (lgS) lgClose(); lgOpen(lgLesson(u, l), { u, l }); return }
  if (c("[data-lg-rush]")) { if (lgS) { const b2 = $("#lg-lesson"); if (b2) b2.remove(); lgS = null } lgOpen(lgRushBatch(), { rush: true }); return }
  if (b = c("[data-lg-guia]")) return lgGuia(+b.dataset.lgGuia); if (b = c("[data-lg-ouve]")) return lgSpeak(b.dataset.lgOuve); if (b = c("[data-lg-hist]")) return lgHistAbre(+b.dataset.lgHist);
  if (c("[data-lg-nivel]")) { lgOpen(lgNivelQs(LG_ETAPAS[0]), { nivel: 1, etapa: 0, antes: 0 }); return }
  if (c("[data-lg-rev]")) { const K = lgErros().slice(0, 10), qs = K.map((k, i) => { const it = lgItem(k), u = +k.match(/\d+/)[0]; return it && lgMakeQ(["build", "mc", "type", "fill"][i % 4], it, LG_UNITS[u].items, LG_UNITS[u].words, Math.min(u, 5)) }).filter(Boolean); if (qs.length) lgOpen(qs, { rev: 1 }); return }
  if (!lgS) return;
  if (c("[data-lg-retry]")) { const m = lgS.meta; lgClose(); lgOpen(lgLesson(m.u, m.l), m); return }
  if (b = c("[data-lg-fa]")) { const [a, i] = b.dataset.lgFa.split(":"), t = LG_IDX[lg.lang] + 1, h = lgS.meta.h; if (a === "ouve") lgSpeak(h.f[i][t]); else if (a === "trad") { const T = lgS.trad = lgS.trad || new Set(); T.has(+i) ? T.delete(+i) : T.add(+i); const y = $(".lg-hist").scrollTop; lgHistPinta(); $(".lg-hist").scrollTop = y } else if (lgS.fala >= h.f.length - 1) lgRenderQ(); else { lgS.fala++; lgHistPinta(); lgSpeak(h.f[lgS.fala][t]) } return }
  if (c("[data-lg-fica]")) { const e = $(".lg-sai"); if (e) e.remove(); return } if (c("[data-lg-sai]")) { lgSave(true); lgClose(); return }
  if (b = c("[data-lg-quit]")) { if (b.closest(".lg-bar") && !lgS.meta.rush && (lgS.i > 0 || lgS.fala > 0) && !$(".lg-sai")) { const d = document.createElement("div"); d.className = "lg-sai"; d.setAttribute("role", "alertdialog"); d.innerHTML = `<div><h3>Sair agora?</h3><p>O que você fez nesta ${lgS.meta.hist ? "história" : lgS.meta.nivel ? "prova" : "lição"} não será contado.</p><button class="btn" data-lg-fica>Continuar</button><button class="btn ghost" data-lg-sai>Sair</button></div>`; $("#lg-lesson").append(d); d.querySelector("button").focus(); return } lgClose(); return }
  if (b = c("[data-lg-say]")) { lgSpeak(lgS.qs[lgS.i].speak, b.dataset.lgSay === "slow"); return }
  if (c("#lg-check")) { lgS.answered ? lgNext() : lgCheck(); return }
  if (lgS.answered) return;
  const q = lgS.qs[lgS.i];
  if (b = c("[data-lg-opt]")) {
    lgS.pick = +b.dataset.lgOpt; document.querySelectorAll(".lg-opt").forEach(o => o.classList.toggle("sel", o === b));
    if (q.type === "listen") lgSpeak(q.options[lgS.pick]);
    if (lgS.meta.rush) lgCheck(); else lgReady(); return;
  }
  if (b = c("[data-lg-tile]")) {
    const i = +b.dataset.lgTile, inLine = !!b.closest("#lg-line");
    if (inLine) { lgS.built = lgS.built.filter(x => x !== i); b.remove(); const t = document.querySelector(`#lg-bank [data-lg-tile="${i}"]`); if (t) t.classList.remove("used") }
    else if (!b.classList.contains("used")) { lgS.built.push(i); b.classList.add("used"); const t = b.cloneNode(true); t.classList.remove("used"); $("#lg-line").append(t) }
    lgReady(); return;
  }
  if (b = c("[data-lg-m]")) {
    if (b.classList.contains("ok")) return;
    const id = b.dataset.lgM;
    if (!lgS.sel || lgS.sel[0] === id[0]) { document.querySelectorAll(".lg-tile.m.sel").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); lgS.sel = id; if (id[0] === "L") lgSpeak(b.textContent); return }
    const other = document.querySelector(`[data-lg-m="${lgS.sel}"]`);
    if (lgS.sel.slice(1) === id.slice(1)) {
      [b, other].forEach(x => { x.classList.remove("sel"); x.classList.add("ok"); x.disabled = true }); lgS.matched.add(id.slice(1)); lgBeep("ok");
      if (lgS.matched.size === q.pairs.length) { lgS.pick = 0; lgResult(true) }
    } else {
      [b, other].forEach(x => { x.classList.remove("sel"); x.classList.add("no"); setTimeout(() => x.classList.remove("no"), 450) });
      lgS.wrong++; lgBeep("bad"); lgMood("sad", "Esse não combina!");
    }
    lgS.sel = null; return;
  }
});
document.addEventListener("keydown", e => {
  if (!lgS || !$("#lg-lesson")) return;
  if (e.key === "Escape") { e.preventDefault(); const x = $(".lg-sai"), q = document.querySelector("#lg-lesson [data-lg-quit]"); x ? x.remove() : q ? q.click() : lgClose(); return } if ($(".lg-sai")) return;
  if (e.key === "Enter" && !e.target.closest("button:not(#lg-check)") && $("#lg-check")) { const b = $("#lg-check"); if (b && !b.disabled && !b.hidden) { e.preventDefault(); b.click() } return }
  if (/^[1-4]$/.test(e.key) && !lgS.answered && e.target.id !== "lg-in") { const o = document.querySelector(`[data-lg-opt="${+e.key - 1}"]`); if (o) { e.preventDefault(); o.click() } }
});
if (lgCanSpeak()) { try { speechSynthesis.getVoices(); speechSynthesis.addEventListener("voiceschanged", () => { }) } catch (e) { } }

document.addEventListener("input", e => { if (lgS && e.target.id === "lg-in") lgReady() });

/* aba Minigames: Enzolingo | Álbum */
function renderLingo() {
  const el = $("#idiomas"); if (!el) return;
  if (typeof rewardsCheck === "function") rewardsCheck();
  if (mgTab === "arcade" && (typeof arSel === "undefined" || !arSel)) mgTab = "hub";
  if (mgTab !== "pet" && typeof ptListenStop === "function") ptListenStop();
  // tela de seleção de todos os minigames (hub.js)
  if (mgTab === "hub" && typeof hubRender === "function") {
    if (typeof snStop === "function") snStop();
    hubRender(el); return;
  }
  const bar = t => typeof hubBar === "function" ? hubBar(t) : "";
  if (mgTab === "pet" && typeof ptMount === "function") { if (typeof snStop === "function") snStop(); el.innerHTML = `<div id="pt-root"></div>`; ptMount() }
  else if (mgTab === "arcade" && typeof hubLazy === "function" && hubLazy(arSel)) return;
  else if (mgTab === "arcade" && typeof arcadeHTML === "function") { el.innerHTML = arcadeHTML(); arcadeMount() }
  else if (mgTab === "album" && typeof albumHTML === "function") { lg = lgLoad(); el.innerHTML = bar("Álbum de Figurinhas") + albumHTML() + (typeof certHTML === "function" ? certHTML(["album"]) : ""); if (typeof certPreview === "function") certPreview() }
  else { if (typeof snStop === "function") snStop(); renderLingo0(); el.insertAdjacentHTML("afterbegin", bar("Enzolingo")); if (!lgS && typeof certHTML === "function") { lg = lgLoad(); el.insertAdjacentHTML("beforeend", certHTML(["lingo"])); certPreview() } }
}
