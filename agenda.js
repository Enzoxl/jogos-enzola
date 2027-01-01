/* Relógio, previsão do tempo, calendário (feriados, agenda) e aniversário.
   - clima: Open-Meteo (grátis, sem chave). Cidade guardada em settings.wx.
   - agenda: settings.agenda = { "AAAA-MM-DD": ["texto", ...] } (só a própria pessoa vê)
   - aniversário: coluna profiles.birthday ("MM-DD"), visível para os amigos. */

const AG = { cal: { y: 0, m: 0, sel: "" }, wx: null, wxAt: 0, wxBusy: false, shown: false, bdayDone: "" };
const AG_MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const AG_DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const AG_LOC0 = { name: "São Paulo, SP", lat: -23.55, lon: -46.63 };
const p2 = n => String(n).padStart(2, "0");
const agKey = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const agMD = d => `${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const agLS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch { } return null };

/* ---------- feriados do Brasil (nacionais + datas comemorativas) ---------- */
function agEaster(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}
const agAdd = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x };
const AG_HOL = {};
function agHolidays(y) {
  if (AG_HOL[y]) return AG_HOL[y];
  const h = {}, add = (d, n, off = true) => { (h[agKey(d)] = h[agKey(d)] || []).push({ n, off }) }, fx = (m, d, n, off = true) => add(new Date(y, m - 1, d), n, off);
  fx(1, 1, "Confraternização Universal"); fx(4, 21, "Tiradentes"); fx(5, 1, "Dia do Trabalho"); fx(9, 7, "Independência do Brasil");
  fx(10, 12, "Nossa Senhora Aparecida"); fx(11, 2, "Finados"); fx(11, 15, "Proclamação da República"); fx(12, 25, "Natal");
  if (y >= 2024) fx(11, 20, "Consciência Negra");
  const e = agEaster(y);
  add(agAdd(e, -48), "Carnaval (segunda)", false); add(agAdd(e, -47), "Carnaval (terça)", false); add(agAdd(e, -46), "Quarta de Cinzas", false);
  add(agAdd(e, -2), "Sexta-feira Santa"); add(e, "Páscoa"); add(agAdd(e, 60), "Corpus Christi", false);
  fx(6, 12, "Dia dos Namorados", false); fx(8, 11, "Dia do Estudante", false); fx(9, 21, "Dia da Árvore", false); fx(10, 12, "Dia das Crianças", false);
  fx(10, 31, "Halloween", false); fx(12, 24, "Véspera de Natal", false); fx(12, 31, "Véspera de Ano Novo", false);
  const nth = (m, wd, n) => { const d = new Date(y, m - 1, 1); d.setDate(1 + ((wd - d.getDay() + 7) % 7) + 7 * (n - 1)); return d };
  add(nth(5, 0, 2), "Dia das Mães", false); add(nth(8, 0, 2), "Dia dos Pais", false);
  return AG_HOL[y] = h;
}
const agHolOf = d => agHolidays(d.getFullYear())[agKey(d)] || [];

/* ---------- dados da pessoa ---------- */
const agAgenda = () => { const a = profile && profile.settings && profile.settings.agenda; return a && typeof a === "object" ? a : {} };
async function agSaveAgenda(a) {
  const clean = {}; for (const k of Object.keys(a)) if (a[k] && a[k].length) clean[k] = a[k];
  return saveProfile({ settings: { ...((profile && profile.settings) || {}), agenda: clean } });
}
function agFriendBdays() {
  if (typeof fr === "undefined" || !fr.loaded || typeof frAccepted !== "function") return [];
  return frAccepted().map(f => pOf(other(f))).filter(p => p && p.birthday).map(p => ({ id: p.user_id, name: pName(p), md: p.birthday, p }));
}
const agBdaysOn = md => {
  const l = [];
  if (profile && profile.birthday === md) l.push({ me: true, name: "Você" });
  agFriendBdays().forEach(b => { if (b.md === md) l.push(b) });
  return l;
};
const agSorted = ev => ev.map((s, i) => { const m = /^(\d\d:\d\d) (.*)$/.exec(s); return { t: m ? m[2] : s, h: m ? m[1] : "", i } }).sort((a, b) => (a.h || "99") < (b.h || "99") ? -1 : (a.h || "99") > (b.h || "99") ? 1 : a.i - b.i);
const agBdayTxt = md => { const [m, d] = String(md).split("-").map(Number); return m && d ? `${d} de ${AG_MESES[m - 1]}` : "" };

/* ---------- relógio no topo ---------- */
function agTick() {
  const box = $("#clk"); if (!box) return;
  const on = !!(user && loaded);
  box.hidden = !on; if (!on) return;
  const n = new Date();
  $("#clk-h").textContent = `${p2(n.getHours())}:${p2(n.getMinutes())}`;
  const hh = $("#hm-clk-h"); if (hh) hh.textContent = `${p2(n.getHours())}:${p2(n.getMinutes())}`;
  const d = $("#clk-d"); const t = `${AG_DIAS[n.getDay()].split("-")[0].slice(0, 3)}, ${n.getDate()} ${AG_MESES[n.getMonth()].slice(0, 3)}`;
  if (d.textContent !== t) d.textContent = t;
  const b = agBdaysOn(agMD(n)).length > 0; $("#clk-b").hidden = !b;
  if (!AG.shown) { AG.shown = true; agWeather(); agBirthdayCheck() }
  if (AG.bdayDone !== agKey(n) && profile) agBirthdayCheck();
  if (Date.now() - AG.wxAt > 30 * 60e3) agWeather();
}
setInterval(agTick, 1000);

/* ---------- clima (Open-Meteo) ---------- */
const WMO = c => c === 0 ? ["☀️", "Céu limpo"] : c === 1 ? ["🌤️", "Quase limpo"] : c === 2 ? ["⛅", "Parcialmente nublado"] : c === 3 ? ["☁️", "Nublado"] : c === 45 || c === 48 ? ["🌫️", "Neblina"]
  : c >= 51 && c <= 57 ? ["🌦️", "Garoa"] : c >= 61 && c <= 65 ? ["🌧️", c === 65 ? "Chuva forte" : "Chuva"] : c === 66 || c === 67 ? ["🌧️", "Chuva congelante"] : c >= 71 && c <= 77 ? ["❄️", "Neve"]
    : c >= 80 && c <= 82 ? ["🌦️", c === 82 ? "Pancadas fortes" : "Pancadas de chuva"] : c === 85 || c === 86 ? ["❄️", "Pancadas de neve"] : c === 95 ? ["⛈️", "Trovoada"] : c >= 96 ? ["⛈️", "Trovoada com granizo"] : ["🌡️", "—"];
/* cidade fixa da previsão: vale a escolha MAIS RECENTE entre a do perfil (outros aparelhos) e a deste aparelho.
   Assim, se o salvamento no perfil falhar ou uma versão antiga voltar do servidor, a cidade escolhida aqui não some. */
function agLoc() {
  const ok = x => x && typeof x.lat === "number" && typeof x.lon === "number";
  const s = profile && profile.settings && profile.settings.wx;
  let j = null; try { j = JSON.parse(agLS("wx-loc") || "null") } catch { }
  if (ok(s) && ok(j)) return (j.at || 0) > (s.at || 0) ? j : s;
  return ok(s) ? s : ok(j) ? j : AG_LOC0;
}
async function agWeather(force) {
  if (AG.wxBusy) return; const loc = agLoc(), key = `wx:${loc.lat.toFixed(2)},${loc.lon.toFixed(2)}`;
  if (!force) { try { const c = JSON.parse(agLS(key) || "null"); if (c && Date.now() - c.t < 30 * 60e3) { AG.wx = c.d; AG.wxAt = c.t; agWxPaint(); return } } catch { } }
  AG.wxBusy = true; AG.wxAt = Date.now();   // evita tentar de novo a cada segundo se falhar
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`;
    const r = await fetch(u); if (!r.ok) throw 0; const d = await r.json(); if (!d || !d.current || !d.daily) throw 0;
    AG.wx = d; agLS(key, JSON.stringify({ t: Date.now(), d }));
  } catch { if (!AG.wx) AG.wx = null; AG.wxAt = Date.now() - 25 * 60e3 }   // tenta de novo em ~5 min
  AG.wxBusy = false; agWxPaint();
}
function agWxPaint() {
  const w = AG.wx, ic0 = $("#clk-ic"), tp = $("#clk-tp"); if (!ic0) return;
  if (!w) { ic0.textContent = "🌡️"; tp.textContent = "--°"; return }
  const c = w.current, [e] = WMO(c.weather_code);
  ic0.textContent = (c.is_day === 0 && c.weather_code <= 1) ? "🌙" : e; tp.textContent = `${Math.round(c.temperature_2m)}°`;
  if ($("#ag-wx")) agWxHTML();
  const hw = $("#hm-wx"); if (hw && typeof hmWxHTML === "function") hw.outerHTML = hmWxHTML();
}
function agWxHTML() {
  const el = $("#ag-wx"); if (!el) return; const w = AG.wx, loc = agLoc();
  if (!w) { el.innerHTML = `<div class="panel empty"><b>Sem previsão agora</b>Não consegui buscar o tempo. Confira a internet e tente de novo.<br><button class="btn sm" data-ag="wx-reload">Tentar de novo</button></div>`; return }
  const c = w.current, [e, t] = WMO(c.weather_code), d = w.daily, nowH = new Date().toISOString().slice(0, 13);
  // próximas 12 horas: o horário vem no fuso da cidade (timezone=auto), então comparo com a hora atual dela
  const cur = c.time ? c.time.slice(0, 13) : nowH;
  const di = Math.min(AG.wxDay || 0, d.time.length - 1), i0 = di * 24, nowI = w.hourly.time.findIndex(x => x.slice(0, 13) >= cur);
  const hrs = w.hourly.time.slice(i0, i0 + 24).map((x, k) => { const j = i0 + k; return `<div class="wx-h${j === nowI ? " now" : ""}"><span>${j === nowI ? "agora" : x.slice(11, 13) + "h"}</span><i>${WMO(w.hourly.weather_code[j])[0]}</i><b>${Math.round(w.hourly.temperature_2m[j])}°</b><small>${w.hourly.precipitation_probability[j] != null ? w.hourly.precipitation_probability[j] + "%" : ""}</small></div>` }).join("");
  const days = d.time.map((x, k) => { const dt = new Date(x + "T12:00:00"); const nm = k === 0 ? "Hoje" : k === 1 ? "Amanhã" : AG_DIAS[dt.getDay()].split("-")[0].replace(/^./, s => s.toUpperCase()); return `<button class="wx-d${k === di ? " on" : ""}" data-ag="wx-day" data-i="${k}"><span class="wd">${nm}<small>${dt.getDate()}/${p2(dt.getMonth() + 1)}</small></span><i title="${WMO(d.weather_code[k])[1]}">${WMO(d.weather_code[k])[0]}</i><span class="wr">${d.precipitation_probability_max[k] != null ? "💧" + d.precipitation_probability_max[k] + "%" : ""}</span><span class="wt"><b>${Math.round(d.temperature_2m_max[k])}°</b> <em>${Math.round(d.temperature_2m_min[k])}°</em></span></button>` }).join("");
  el.innerHTML = `<div class="wx-now"><div class="wx-big">${(c.is_day === 0 && c.weather_code <= 1) ? "🌙" : e}</div><div><div class="wx-t">${Math.round(c.temperature_2m)}°C</div><div class="wx-s">${t} · sensação ${Math.round(c.apparent_temperature)}°</div><div class="wx-s">💧 ${c.relative_humidity_2m}% · 💨 ${Math.round(c.wind_speed_10m)} km/h${d.sunrise ? ` · 🌅 ${d.sunrise[0].slice(11, 16)} · 🌇 ${d.sunset[0].slice(11, 16)}` : ""}</div></div></div>
  <div class="wx-sh"><button class="btn sm" data-ag="wx-story">${ic("plus")}Postar nos stories</button><button class="btn ghost sm" data-ag="wx-feed">${ic("share")}Publicar no feed</button></div>
  <div class="wx-hl">Hora a hora · ${di === 0 ? "hoje" : di === 1 ? "amanhã" : AG_DIAS[new Date(d.time[di] + "T12:00:00").getDay()]}</div><div class="wx-hrs" id="wx-hrs">${hrs}</div><div class="wx-days">${days}</div>
  <div class="wx-foot"><span class="wx-pin" title="Cidade fixa: continua escolhida mesmo depois de atualizar o site">📌 ${esc(loc.name || "")}</span><span class="muted">Dados: Open-Meteo</span></div>`;
  const hb = $("#wx-hrs"), cur0 = hb && hb.querySelector(".now"); if (hb) hb.scrollLeft = cur0 ? Math.max(0, cur0.offsetLeft - 60) : 0;
}
function agOpenWeather() {
  modalShell(`<h2 class="ag-h">${ic("globe")}Previsão do tempo</h2>
  <form class="wx-find" id="wx-form"><input class="inp" id="wx-q" type="search" placeholder="Fixar outra cidade…" maxlength="60" autocomplete="off"><button class="btn sm" type="submit">Buscar</button><button class="btn ghost sm" type="button" data-ag="wx-geo" title="Usar minha localização">📍</button></form>
  <div id="wx-res" class="wx-res"></div><div id="ag-wx"><div class="muted" style="padding:20px">Carregando…</div></div>`, true);
  agWxHTML(); if (!AG.wx) agWeather(true).then(agWxHTML); else if (Date.now() - AG.wxAt > 10 * 60e3) agWeather(true);
  $("#wx-form").addEventListener("submit", async e => {
    e.preventDefault(); const q = $("#wx-q").value.trim(); if (q.length < 2) return; const res = $("#wx-res"); res.innerHTML = `<div class="muted">Buscando…</div>`;
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=pt&format=json`); const j = await r.json();
      const l = (j.results || []); window.__wxres = l;
      res.innerHTML = l.length ? l.map((x, i) => `<button class="wx-pick" data-ag="wx-pick" data-i="${i}">${esc(x.name)}${x.admin1 ? ", " + esc(x.admin1) : ""} <span class="muted">${esc(x.country || "")}</span></button>`).join("") : `<div class="muted">Nenhuma cidade encontrada.</div>`;
    } catch { res.innerHTML = `<div class="muted">Não consegui buscar agora.</div>` }
  });
}
/* imagem da previsão (cidade e dia escolhidos), para o feed (quadrada) ou para os stories (em pé) */
function wxCartao(alto) {
  const w = AG.wx, d = w.daily, c = w.current, k = Math.min(AG.wxDay || 0, d.time.length - 1), hoje = k === 0, noite = hoje && c.is_day === 0, cod = hoje ? c.weather_code : d.weather_code[k];
  const cv = document.createElement("canvas"), x = cv.getContext("2d"), W = cv.width = 1080, H = cv.height = alto ? 1920 : 1080, y0 = alto ? 330 : 0, est = getComputedStyle(document.documentElement), ft = (p, t, h) => `${p} ${t}px ${est.getPropertyValue(h ? "--f-head" : "--f-body").trim() || "sans-serif"}`;
  const cor = cod >= 95 ? ["#1b1836", "#463f73"] : cod >= 71 && cod <= 77 || cod === 85 || cod === 86 ? ["#2f5673", "#5f8fb0"] : cod >= 51 ? ["#17324f", "#3f6788"] : noite ? ["#0b1030", "#3a2f7d"] : cod >= 3 ? ["#374357", "#66758c"] : ["#1458c8", "#3b93e6"];
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cor[0]); g.addColorStop(1, cor[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const tx = (s, px, py, f, a = 1, al = "left", max = 920) => { x.font = f; x.fillStyle = `rgba(255,255,255,${a})`; x.textAlign = al; x.fillText(s, px, py, max) }, r = n => Math.round(n) + "°", emo = (e, px, py, t) => { x.font = `${t}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.fillStyle = "#fff"; x.fillText(e, px, py) };
  const n = agLoc().name || "", nome = n === "Minha localização" ? "Previsão do tempo" : n.split(",")[0], uf = n === "Minha localização" ? "" : n.split(",").slice(1).join(",").trim(), dt = new Date(d.time[k] + "T12:00:00"), [e, t] = WMO(cod);
  let tam = 84; do { x.font = ft(700, tam, 1); tam -= 4 } while (x.measureText(nome).width > 920 && tam > 44); tx(nome, 80, y0 + 150, ft(700, tam + 4, 1));
  tx(`${uf ? uf + ", " : ""}${hoje ? "hoje" : k === 1 ? "amanhã" : AG_DIAS[dt.getDay()]}, ${dt.getDate()} de ${AG_MESES[dt.getMonth()]}`, 80, y0 + 212, ft(500, 38), .85);
  emo(noite && cod <= 1 ? "🌙" : e, 840, y0 + 500, 240); tx(hoje ? r(c.temperature_2m) : r(d.temperature_2m_max[k]), 72, y0 + 480, ft(700, 230, 1), 1, "left", 600); tx(t, 80, y0 + 566, ft(600, 50), 1, "left", 600);
  const ch = d.precipitation_probability_max[k]; tx([hoje ? `Máxima ${r(d.temperature_2m_max[k])}` : "", `Mínima ${r(d.temperature_2m_min[k])}`, ch != null ? `Chuva ${ch}%` : ""].filter(Boolean).join("     "), 80, y0 + 650, ft(500, 38), .9);
  const pr = d.time.map((_, i) => i).filter(i => i > k).slice(0, 5), ini = pr.length === 5 ? pr : d.time.map((_, i) => i).filter(i => i !== k).slice(-5); x.fillStyle = "rgba(255,255,255,.14)"; x.beginPath(); x.roundRect ? x.roundRect(60, y0 + 710, 960, 260, 32) : x.rect(60, y0 + 710, 960, 260); x.fill();
  ini.forEach((i, j) => { const px = 156 + j * 192, q = new Date(d.time[i] + "T12:00:00"); tx(i === 0 ? "Hoje" : AG_DIAS[q.getDay()].slice(0, 3).replace(/^./, s => s.toUpperCase()), px, y0 + 768, ft(600, 34), .9, "center", 170); emo(WMO(d.weather_code[i])[0], px, y0 + 856, 66); tx(`${r(d.temperature_2m_max[i])} / ${r(d.temperature_2m_min[i])}`, px, y0 + 930, ft(600, 34), 1, "center", 176) });
  tx("Jogos Enzola", 80, y0 + 1034, ft(700, 30, 1), .85); tx("Dados: Open-Meteo", 1000, y0 + 1034, ft(500, 26), .75, "right"); return cv;
}
async function wxPosta(story, b) {
  if (!AG.wx || b.disabled) return; if (Date.now() - AG.wxAt > 3 * 36e5) { toast("Atualize a previsão antes de publicar."); return } b.disabled = true;
  try {
    if (document.fonts && document.fonts.load) await Promise.all(["--f-head", "--f-body"].map(v => document.fonts.load(`700 40px ${getComputedStyle(document.documentElement).getPropertyValue(v)}`))).catch(() => { });
    const f = await new Promise(ok => wxCartao(story).toBlob(ok, "image/jpeg", .92)); if (!f) throw 0; closeModal();
    if (story) stNovo([f]); else hmComFoto(f);
  } catch (e) { toast("Não consegui montar a imagem agora.") } finally { b.disabled = false }
}
async function agSetLoc(loc) {
  loc = { ...loc, at: Date.now() };
  agLS("wx-loc", JSON.stringify(loc)); AG.wx = null; AG.wxDay = 0;
  saveProfile({ settings: { ...((profile && profile.settings) || {}), wx: loc } }).then(ok => { if (ok === false) toast("A cidade ficou salva neste aparelho. Não consegui guardar na sua conta agora.") });
  toast(`📌 Previsão fixada em ${loc.name}.`);
  await agWeather(true); agWxHTML(); const r = $("#wx-res"); if (r) r.innerHTML = "";
}

/* ---------- calendário ---------- */
function agOpenCal(key) {
  const n = key ? new Date(key + "T12:00:00") : new Date();
  AG.cal = { y: n.getFullYear(), m: n.getMonth(), sel: key || agKey(new Date()) };
  modalShell(`<div id="ag-cal"></div>`, true);
  agCalHTML();
  if (typeof loadFriends === "function" && typeof fr !== "undefined") {
    const go = async () => { try { if (!fr.loaded) await loadFriends(); await loadProfiles(frAccepted().map(other)) } catch { } if ($("#ag-cal")) agCalHTML() };
    go();
  }
}
function agCalHTML() {
  const el = $("#ag-cal"); if (!el) return; const { y, m, sel } = AG.cal, today = agKey(new Date()), ag = agAgenda();
  const first = new Date(y, m, 1), start = first.getDay(), dim = new Date(y, m + 1, 0).getDate(), hol = agHolidays(y);
  let cells = ""; for (let i = 0; i < start; i++) cells += `<i class="cd off"></i>`;
  for (let d = 1; d <= dim; d++) {
    const k = `${y}-${p2(m + 1)}-${p2(d)}`, hs = hol[k] || [], ev = ag[k] || [], bd = agBdaysOn(`${p2(m + 1)}-${p2(d)}`), off = hs.some(h => h.off), wk = (start + d - 1) % 7;
    cells += `<button class="cd${k === today ? " today" : ""}${k === sel ? " sel" : ""}${off ? " hol" : ""}${wk === 0 || wk === 6 ? " we" : ""}" data-ag="day" data-k="${k}" aria-label="${d} de ${AG_MESES[m]}${hs.length ? ", " + hs.map(h => h.n).join(", ") : ""}"><b>${d}</b><span class="dots">${hs.length ? `<u class="h"></u>` : ""}${ev.length ? `<u class="e"></u>` : ""}${bd.length ? `<u class="b"></u>` : ""}</span></button>`;
  }
  const hs = hol[sel] || [], ev = ag[sel] || [], sd = new Date(sel + "T12:00:00"), bd = agBdaysOn(sel.slice(5));
  const myb = profile && profile.birthday ? profile.birthday.split("-").map(Number) : [0, 0];
  const mm = Object.entries(hol).filter(([k]) => +k.slice(5, 7) === m + 1).sort();
  el.innerHTML = `<div class="cal-top"><button class="iconbtn" data-ag="prev" aria-label="Mês anterior">${ic("back")}</button><h2>${AG_MESES[m].replace(/^./, s => s.toUpperCase())} <span>${y}</span></h2><button class="iconbtn flip" data-ag="next" aria-label="Próximo mês">${ic("back")}</button><button class="btn ghost sm" data-ag="today">Hoje</button></div>
  <div class="cal-wd">${["D", "S", "T", "Q", "Q", "S", "S"].map(x => `<span>${x}</span>`).join("")}</div><div class="cal-g">${cells}</div>
  <div class="cal-leg"><span><u class="h"></u>Feriado/data</span><span><u class="e"></u>Seu compromisso</span><span><u class="b"></u>Aniversário</span></div>
  <div class="cal-day"><h3>${AG_DIAS[sd.getDay()].replace(/^./, s => s.toUpperCase())}, ${sd.getDate()} de ${AG_MESES[sd.getMonth()]}</h3>
    ${hs.map(h => `<div class="ci h">🏖️ <b>${esc(h.n)}</b>${h.off ? " <small>feriado nacional</small>" : " <small>data comemorativa</small>"}</div>`).join("")}
    ${bd.map(b => `<div class="ci b">🎂 <b>${b.me ? "Seu aniversário!" : "Aniversário de " + esc(b.name)}</b></div>`).join("")}
    ${agSorted(ev).map(({ t, h, i }) => `<div class="ci e"><span>${h ? `<b class="hh">${h}</b>` : `<b class="hh all">dia todo</b>`} ${esc(t)}</span><button class="iconbtn" data-ag="del" data-i="${i}" aria-label="Apagar compromisso" title="Apagar">${ic("x")}</button></div>`).join("")}
    ${!hs.length && !bd.length && !ev.length ? `<div class="muted ci">Nada marcado neste dia.</div>` : ""}
    <form class="cal-add" id="ag-add"><input class="inp tm" id="ag-tm" type="time" aria-label="Horário (opcional)" title="Horário (deixe vazio para o dia todo)"><input class="inp" id="ag-txt" maxlength="80" placeholder="Marcar um compromisso neste dia…" autocomplete="off"><button class="btn sm" type="submit">Adicionar</button></form></div>
  ${mm.length ? `<details class="cal-hols"><summary>Feriados e datas de ${AG_MESES[m]}</summary>${mm.map(([k, l]) => `<div class="ci h"><b>${+k.slice(8)}</b> ${l.map(h => esc(h.n)).join(", ")}</div>`).join("")}</details>` : ""}
  <div class="cal-bd"><h3>🎂 Meu aniversário</h3><div class="cal-bdf"><select class="inp" id="bd-d" aria-label="Dia"><option value="">Dia</option>${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}"${myb[1] === i + 1 ? " selected" : ""}>${i + 1}</option>`).join("")}</select><select class="inp" id="bd-m" aria-label="Mês"><option value="">Mês</option>${AG_MESES.map((x, i) => `<option value="${i + 1}"${myb[0] === i + 1 ? " selected" : ""}>${x}</option>`).join("")}</select><button class="btn sm" data-ag="bd-save">Salvar</button>${profile && profile.birthday ? `<button class="btn ghost sm" data-ag="bd-del">Remover</button>` : ""}</div>
    <p class="muted">${profile && profile.birthday ? `Seus amigos veem que você faz aniversário em ${agBdayTxt(profile.birthday)}. No dia, tem balões e um presente para você abrir: 200 moedas e um baú épico.` : "Escolha o dia e ganhe um presente no seu aniversário: 200 moedas e um baú épico. Depois de abrir, a data não muda mais. Seus amigos também veem a data."}</p></div>`;
  const add = $("#ag-add"); if (add) add.addEventListener("submit", async e => {
    e.preventDefault(); const t = $("#ag-txt").value.trim().slice(0, 80); if (!t) return;
    const a = { ...agAgenda() }, l = [...(a[AG.cal.sel] || [])]; if (l.length >= 8) { toast("Máximo de 8 compromissos por dia."); return }
    if (Object.keys(a).length >= 400 && !a[AG.cal.sel]) { toast("Agenda cheia: apague compromissos antigos."); return }
    const tm = /^\d\d:\d\d$/.test($("#ag-tm").value) ? $("#ag-tm").value : ""; l.push(tm ? `${tm} ${t}` : t); a[AG.cal.sel] = l; await agSaveAgenda(a); agCalHTML(); const i = $("#ag-txt"); if (i) i.focus();
  });
}
async function agBdaySave(md) {
  const ok = await saveProfile({ birthday: md });
  if (ok && (profile.birthday || null) !== (md || null)) { toast("A data fica fixa depois que você abre o presente de aniversário."); return agCalHTML() }
  if (ok) { toast(md ? "Aniversário salvo 🎂" : "Aniversário removido."); agBdayDone(true); agCalHTML() }
}

/* ---------- aniversário: balões + mensagem ---------- */
function agBdayDone(reset) { if (reset) agLS("bday-" + agKey(new Date()), null); AG.bdayDone = reset ? "" : agKey(new Date()) }
function agBirthdayCheck() {
  if (!profile) return; const k = agKey(new Date()); AG.bdayDone = k;
  if (profile.birthday !== agMD(new Date())) return;
  if (agLS("bday-" + k)) return; agLS("bday-" + k, "1"); agBdayShow();
}
function agBalloons(n = 26) {
  if (document.documentElement.classList.contains("calm") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  const box = document.createElement("div"); box.className = "bln-box"; box.setAttribute("aria-hidden", "true");
  const cols = ["#ff5d73", "#ffb84d", "#4ade9b", "#6c93ff", "#a88bfa", "#ff8fd1", "#5ce1e6"];
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i"), c = cols[i % cols.length];
    b.style.cssText = `left:${Math.random() * 96}%;background:radial-gradient(circle at 30% 30%,#fff9,${c} 55%);animation-duration:${6 + Math.random() * 5}s;animation-delay:${Math.random() * 3.5}s;--dx:${(Math.random() - .5) * 90}px;--s:${.8 + Math.random() * .7}`;
    box.appendChild(b);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 15000);
}
function agBdayShow() {
  const nm = esc(nick()), msgs = [`Hoje o dia é todo seu! Que venham muitos jogos, vitórias e zeradas épicas.`, `Que seu ano seja cheio de conquistas, platinas e amigos pra jogar junto.`, `Nenhum chefe é difícil demais pra quem faz aniversário hoje!`];
  agBalloons(30);
  modalShell(`<div class="bday-m"><div class="bday-e">🎂🎉</div><h2>Parabéns, ${nm}!</h2><p>${msgs[new Date().getFullYear() % msgs.length]}</p><p class="muted">Com carinho, da equipe do Jogos Enzola 💙</p>${(window.MVD && MVD.botaoPresente()) || `<button class="btn" data-close>Valeu! 🎈</button>`}</div>`);
}

/* ---------- eventos ---------- */
document.addEventListener("click", e => {
  const clk = e.target.closest("#clk-time"); if (clk) { agOpenCal(); return }
  if (e.target.closest("[data-ag-open]")) { agOpenCal(); return }
  if (e.target.closest("#clk-wx")) { agOpenWeather(); return }
  const a = e.target.closest("[data-ag]"); if (!a) return; const v = a.dataset.ag;
  if (v === "prev" || v === "next") { const d = new Date(AG.cal.y, AG.cal.m + (v === "next" ? 1 : -1), 1); AG.cal.y = d.getFullYear(); AG.cal.m = d.getMonth(); agCalHTML() }
  else if (v === "today") { const n = new Date(); AG.cal = { y: n.getFullYear(), m: n.getMonth(), sel: agKey(n) }; agCalHTML() }
  else if (v === "day") { AG.cal.sel = a.dataset.k; agCalHTML() }
  else if (v === "del") { const l = [...(agAgenda()[AG.cal.sel] || [])]; l.splice(+a.dataset.i, 1); agSaveAgenda({ ...agAgenda(), [AG.cal.sel]: l }).then(agCalHTML) }
  else if (v === "bd-save") { const d = +$("#bd-d").value, m = +$("#bd-m").value; if (!d || !m) { toast("Escolha o dia e o mês."); return } if (d > new Date(2024, m, 0).getDate()) { toast("Esse dia não existe nesse mês."); return } agBdaySave(`${p2(m)}-${p2(d)}`) }
  else if (v === "bd-del") agBdaySave(null);
  else if (v === "wx-story" || v === "wx-feed") wxPosta(v === "wx-story", a);
  else if (v === "wx-day") { AG.wxDay = +a.dataset.i; agWxHTML() }
  else if (v === "wx-reload") { agWeather(true).then(agWxHTML) }
  else if (v === "wx-pick") { const x = (window.__wxres || [])[+a.dataset.i]; if (x) agSetLoc({ name: `${x.name}${x.admin1 ? ", " + x.admin1 : ""}`, lat: +x.latitude, lon: +x.longitude }) }
  else if (v === "wx-geo") {
    if (!navigator.geolocation) { toast("Seu aparelho não tem localização."); return }
    navigator.geolocation.getCurrentPosition(p => agSetLoc({ name: "Minha localização", lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }), () => toast("Não deu pra pegar sua localização. Busque a cidade pelo nome."), { timeout: 10000, maximumAge: 600000 });
  }
});
