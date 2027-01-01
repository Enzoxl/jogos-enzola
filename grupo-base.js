/* Jogos Enzola — base das salas em grupo (Stop, Termo Duelo e os próximos).
   Um aparelho por vez é o LÍDER: ele guarda e publica o estado oficial. Todos mandam um sinal a cada 3 s; se o líder some
   (saiu, caiu ou bloqueou o celular), o próximo da fila assume com o último estado e a partida continua. Quem volta não toma
   o lugar: o líder só muda quando o atual some. "term" conta as trocas; entre dois líderes, vale o de term maior.
   Relógio: st.ate é a hora do fim NESTE aparelho; pela rede vai só quanto falta (ms), então relógios diferentes não atrapalham. */
const GR = (function () {
  const MUDO = 9000;
  function grupo(jogo, code, h = {}) {
    code = String(code || "").trim().toUpperCase(); const eu = user.id, entrou = Date.now();
    const R = { game: jogo, code, me: eu, players: [], host: false, lider: null, term: 0, state: null, alive: true, ok: false, max: h.max || 8, visto: {} };
    const ch = sb.channel(h.topico ? h.topico + ":" + code : `mg:${jogo}:${code}`, { config: { private: true, presence: { key: eu }, broadcast: { self: false } } }); R.ch = ch;
    const manda = (event, payload) => { if (R.alive) try { ch.send({ type: "broadcast", event, payload: { ...payload, _f: eu } }) } catch (e) { } };
    R.send = manda;
    const fora = st => { if (!st) return st; const o = { ...st }; if (st.ate) { o.ms = Math.max(0, st.ate - Date.now()); delete o.ate } return o }, dentro = st => { if (st && st.ms != null) { st.ate = Date.now() + st.ms; delete st.ms } return st };
    R.pub = st => { R.state = st; manda("st", { st: fora(st), t: R.term, l: eu }); h.onState && h.onState(st, true) };
    /* escolhe o líder: fica o atual enquanto der sinal; senão, o primeiro da fila que ainda dá sinal */
    const vivoP = id => id === eu || Date.now() - (R.visto[id] || 0) < MUDO;   // quem sai da sala perde o "visto" na hora
    function confere() {
      if (!R.alive || !R.players.length || R.espera && Date.now() < R.espera) return; R.espera = 0; const era = R.host;
      if (!R.lider || !vivoP(R.lider)) { const p = R.players.find(p => vivoP(p.id)); if (p && p.id === eu) { if (R.lider !== eu) { R.term++; R.lider = eu } } else if (p && !R.lider) R.lider = null }
      R.host = R.lider === eu; if (R.host !== era) { if (R.host) { sinal(); h.onLider && h.onLider() } h.onPlayers && h.onPlayers(R.players) }
    }
    function ouve(id, t, l) { R.visto[id] = Date.now(); if (l && (t > R.term || t === R.term && l !== R.lider && (!R.lider || R.players.findIndex(p => p.id === l) <= R.players.findIndex(p => p.id === R.lider)))) { const era = R.host; R.term = t; R.lider = l; R.visto[l] = R.visto[l] || Date.now(); R.host = l === eu; R.espera = 0; if (era !== R.host) h.onPlayers && h.onPlayers(R.players) } }
    const sinal = () => { R.tick = Date.now(); manda("hb", { t: R.term, l: R.lider }) };
    R.leave = () => { if (!R.alive) return; R.alive = false; clearInterval(R.hb); document.removeEventListener("visibilitychange", R.vis); try { ch.untrack() } catch (e) { } try { sb.removeChannel(ch) } catch (e) { } };
    ch.on("presence", { event: "sync" }, () => {
      if (!R.alive) return; const st = ch.presenceState(), pl = []; for (const [id, arr] of Object.entries(st)) { const m = arr && arr[arr.length - 1]; if (m) pl.push({ id, n: m.n || "Jogador", a: m.a || null, t: m.t || 0 }) }
      pl.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)); const novos = pl.filter(p => !R.players.some(q => q.id === p.id)); for (const p of novos) R.visto[p.id] = Date.now(); for (const q of R.players) if (!pl.some(p => p.id === q.id)) delete R.visto[q.id]; R.players = pl;
      if (pl.findIndex(p => p.id === eu) >= R.max && Date.now() - entrou > 1500) { h.onFull && h.onFull(); return }
      if (!R.lider && pl.length && pl[0].id === eu && !R.espera) R.espera = Date.now() + (pl.length > 1 ? 1200 : 800);   // acabou de entrar: dá tempo de ouvir quem já manda
      if (novos.length) { if (R.host) { if (R.state) manda("st", { st: fora(R.state), t: R.term, l: eu }); else sinal() } h.onEntrou && h.onEntrou(novos) }
      setTimeout(confere, 320); setTimeout(confere, 850); setTimeout(confere, 1300); h.onPlayers && h.onPlayers(pl);
    });
    ch.on("broadcast", { event: "hb" }, ({ payload: p }) => { if (R.alive && p) ouve(p._f, p.t, p.l) });
    ch.on("broadcast", { event: "st" }, ({ payload: p }) => { if (!R.alive || !p) return; ouve(p._f, p.t, p.l); if (R.host || p.l !== R.lider) return; R.state = dentro(p.st); h.onState && h.onState(R.state, false) });
    ch.on("broadcast", { event: "ev" }, ({ payload: p }) => { if (!R.alive || !p) return; R.visto[p._f] = Date.now(); if (p.k === "rx") return reage(p._f, p.i); h.onEv && h.onEv(p, p._f) });
    ch.subscribe(s => { if (!R.alive) return; if (s === "SUBSCRIBED") { R.ok = true; ch.track({ n: nick(), a: (profile && profile.avatar) || null, t: entrou }) } else if ((s === "CHANNEL_ERROR" || s === "TIMED_OUT") && !R.ok) { R.leave(); h.onError && h.onError() } });
    R.hb = setInterval(() => { if (Date.now() - (R.tick || Date.now()) > 7000) acordou(); sinal(); confere() }, 3000);
    /* voltou de uma tela bloqueada: antes de mandar em alguma coisa, ouve se outro assumiu */
    const acordou = () => { R.espera = Date.now() + 3500; if (R.host) { R.host = false; R.players.length > 1 ? h.onPlayers && h.onPlayers(R.players) : R.host = true } };
    R.vis = () => { if (!document.hidden && Date.now() - (R.tick || entrou) > 7000) { acordou(); sinal() } }; document.addEventListener("visibilitychange", R.vis);
    return R;
  }

  /* ---------- reações rápidas: aparecem para todo mundo por 2 segundos ---------- */
  const RX = ["👏", "😂", "😮", "🔥", "😭", "🦛"]; let sala = null, ultRx = 0;
  function reage(id, i) { if (!RX[i]) return; const c = document.querySelector(".gr-ceu"); if (!c) return; const p = sala && sala.players.find(x => x.id === id), d = document.createElement("span"); d.style.left = 8 + Math.random() * 70 + "%"; d.innerHTML = `<i>${RX[i]}</i>${esc(id === user.id ? "Você" : p ? p.n : "")}`; c.appendChild(d); setTimeout(() => d.remove(), 2200); if (typeof AK !== "undefined") AK.snd("pulo") }
  const reacoes = R => { sala = R; return `<div class="gr-rx" role="group" aria-label="Reações">${RX.map((x, i) => `<button data-gr-rx="${i}" aria-label="Reagir com ${x}">${x}</button>`).join("")}</div><div class="gr-ceu" aria-hidden="true"></div>` };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-gr-rx]"); if (!b || !sala || !sala.alive) return; if (Date.now() - ultRx < 600) return; ultRx = Date.now(); sala.send("ev", { k: "rx", i: +b.dataset.grRx }); reage(user.id, +b.dataset.grRx) });

  /* ---------- pedaços de tela ---------- */
  const gente = (R, f, o = {}) => `<ul class="gr-g${o.cls ? " " + o.cls : ""}">${(o.lista || R.players).map(p => `<li class="${p.id === user.id ? "eu" : ""}${o.classe ? " " + (o.classe(p) || "") : ""}"><span class="av xs">${p.img ? `<img src="${p.img}" alt="">` : avatar(p.a)}</span><b>${esc(p.id === user.id ? "Você" : p.n)}</b>${f ? f(p) : ""}</li>`).join("")}</ul>`;
  const sala0 = (R, jogo, corpo, sair) => `<div class="ar-game msa grp">${mgRoomBar(R, jogo, sair)}<section class="msa-c msa-sl"><h3>Sala ${esc(R.code)}</h3>${gente(R)}${corpo}</section></div>`;
  return { grupo, reacoes, gente, sala: sala0 };
})();
