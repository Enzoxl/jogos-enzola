// Jogos Enzola — Esportes: busca tabelas e jogos (football-data.org e Jolpica/F1), guarda no banco e confere os palpites.
// Chamada pelo pg_cron (a cada 30 min; a cada 6 h com full=true para pegar o calendário inteiro).
// Protegida pelo segredo "sp_hook" da tabela app_secrets. Futebol precisa do segredo FOOTBALL_DATA_KEY (conta grátis).
const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const SB = () => env("SUPABASE_URL"), KEY = () => env("SUPABASE_SERVICE_ROLE_KEY");
const H = (x: Record<string, string> = {}) => ({ apikey: KEY(), Authorization: `Bearer ${KEY()}`, "content-type": "application/json", ...x });
const rest = (p: string, init: RequestInit = {}) => fetch(`${SB()}/rest/v1/${p}`, { ...init, headers: H(init.headers as any) });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...CORS } });
async function get(url: string) { const r = await fetch(url, { headers: { "user-agent": "JogosEnzola/1.0 (+https://jogos-enzola.vercel.app)" } }); if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`); return r.json() }
const addD = (n: number) => new Date(Date.now() + n * 864e5);
const num = (v: any) => (v == null || v === "" || isNaN(+v) ? null : +v);
async function upsert(table: string, rows: any[]) {
  for (let i = 0; i < rows.length; i += 400) {
    const r = await rest(table, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows.slice(i, i + 400)) });
    if (!r.ok) throw new Error(`${table}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  }
}
const cache = (k: string, data: unknown) => upsert("sp_cache", [{ k, data, updated_at: new Date().toISOString() }]);

// ---------------- futebol: football-data.org (API oficial e gratuita; segredo FOOTBALL_DATA_KEY) ----------------
// O plano grátis permite 10 chamadas por minuto, então as chamadas são espaçadas.
const FD = "https://api.football-data.org/v4";
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
let lastFd = 0;
async function fd(path: string) {
  const key = env("FOOTBALL_DATA_KEY"); if (!key) throw new Error("falta o segredo FOOTBALL_DATA_KEY");
  const wait = lastFd + 6500 - Date.now(); if (wait > 0) await sleep(wait);
  lastFd = Date.now();
  const r = await fetch(`${FD}${path}`, { headers: { "X-Auth-Token": key } });
  if (!r.ok) throw new Error(`football-data ${r.status} ${path}`);
  return r.json();
}
// Ajustes de nome/escudo que a API traz errado ou desatualizado (id do time no football-data → correção)
const SITE = "https://jogos-enzola.vercel.app/";
const TFIX: Record<string, { s?: string; logo?: string }> = {
  "1766": { s: "Atlético-MG" },
  "1768": { s: "Athletico-PR", logo: "esportes/times/1768.webp" },   // escudo atual (a API ainda tem o antigo)
  "4287": { s: "Remo" },
};
const short = (t: any) => TFIX[String(t?.id)]?.s || t?.shortName || t?.name || "?";
const crest = (t: any) => { const f = TFIX[String(t?.id)]?.logo; return f ? (f.startsWith("http") ? f : SITE + f) : (t?.crest || null) };
function fdStandings(j: any) {
  const groups = (j.standings || []).filter((s: any) => s.type === "TOTAL").map((s: any) => ({
    name: s.group ? String(s.group).replace("GROUP_", "Grupo ") : (s.stage === "LEAGUE_STAGE" ? "Fase de liga" : ""),
    rows: (s.table || []).map((r: any) => ({ id: String(r.team?.id), n: r.team?.name, s: short(r.team), ab: r.team?.tla, logo: crest(r.team), p: r.points, j: r.playedGames, v: r.won, e: r.draw, d: r.lost, gp: r.goalsFor, gc: r.goalsAgainst, sg: r.goalDifference, rk: r.position })),
  }));
  const st = j.season?.startDate ? +String(j.season.startDate).slice(0, 4) : null, en = j.season?.endDate ? +String(j.season.endDate).slice(0, 4) : null;
  return { season: st, label: st && en && st !== en ? `${st}/${String(en).slice(2)}` : String(st || ""), round: j.season?.currentMatchday ?? null, groups };
}
function fdEvents(j: any, comp: string) {
  return (j.matches || []).map((m: any) => {
    const S = m.status || "", state = /POSTPONED|SUSPENDED|CANCELLED|AWARDED/.test(S) ? "canc" : S === "FINISHED" ? "post" : /IN_PLAY|PAUSED|LIVE/.test(S) ? "in" : "pre";
    const ft = m.score?.fullTime || {}, rt = m.score?.regularTime || null;
    return {
      id: `fd:${m.id}`, comp, season: m.season?.startDate ? +String(m.season.startDate).slice(0, 4) : new Date(m.utcDate).getUTCFullYear(), starts_at: m.utcDate, status: state,
      home: short(m.homeTeam), away: short(m.awayTeam), home_id: m.homeTeam?.id != null ? String(m.homeTeam.id) : null, away_id: m.awayTeam?.id != null ? String(m.awayTeam.id) : null,
      home_logo: crest(m.homeTeam), away_logo: crest(m.awayTeam),
      hs: state === "pre" ? null : num((rt || ft).home), as_: state === "pre" ? null : num((rt || ft).away),
      detail: state === "in" ? "Ao vivo" : state === "post" ? "Encerrado" : (m.matchday ? `Rodada ${m.matchday}` : String(m.stage || "").toLowerCase()),
      data: { md: m.matchday ?? null, stage: m.stage || null, group: m.group || null }, updated_at: new Date().toISOString(),
    };
  });
}
async function fdComp(c: any, full: boolean) {
  const code = String(c.src).replace(/^fd:/, "");
  if (full) {
    const sj = await fd(`/competitions/${code}/standings`);
    await cache(`st:${c.id}`, fdStandings(sj));
    const em = sj.competition?.emblem; if (em && em !== c.logo) await rest(`sp_comps?id=eq.${c.id}`, { method: "PATCH", body: JSON.stringify({ logo: em }) });   // emblema oficial que a própria API fornece
  }
  const from = addD(-3), to = addD(full ? 240 : 10);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const j = full ? await fd(`/competitions/${code}/matches`) : await fd(`/competitions/${code}/matches?dateFrom=${iso(from)}&dateTo=${iso(to)}`);
  const rows = fdEvents(j, c.id);
  if (rows.length) await upsert("sp_events", rows);
  if (!full && rows.some((r: any) => r.status === "post" && Date.now() - Date.parse(r.starts_at) < 864e5)) await cache(`st:${c.id}`, fdStandings(await fd(`/competitions/${code}/standings`)));
  return rows.length;
}

// ---------------- F1 (Jolpica, sucessora da Ergast) ----------------
const JO = "https://api.jolpi.ca/ergast/f1";
const drv = (d: any) => ({ id: d.driverId, code: d.code || d.familyName?.slice(0, 3).toUpperCase(), name: `${d.givenName} ${d.familyName}`, nat: d.nationality });
async function f1(full: boolean) {
  const now = new Date(), Y = now.getUTCFullYear();
  const ds = await get(`${JO}/current/driverStandings.json`), cs = await get(`${JO}/current/constructorStandings.json`);
  const dl = ds.MRData?.StandingsTable?.StandingsLists?.[0], cl = cs.MRData?.StandingsTable?.StandingsLists?.[0];
  await cache("st:f1", {
    season: num(ds.MRData?.StandingsTable?.season), round: num(dl?.round),
    drivers: (dl?.DriverStandings || []).map((s: any) => ({ ...drv(s.Driver), pos: num(s.position), pts: num(s.points), wins: num(s.wins), team: s.Constructors?.[0]?.name, team_id: s.Constructors?.[0]?.constructorId })),
    teams: (cl?.ConstructorStandings || []).map((s: any) => ({ id: s.Constructor.constructorId, name: s.Constructor.name, pos: num(s.position), pts: num(s.points), wins: num(s.wins) })),
  });
  const seasons = [Y]; if (now.getUTCMonth() >= 9) seasons.push(Y + 1);
  const existing = await rest(`sp_events?comp=eq.f1&select=id,status`).then(r => r.json()).catch(() => []);
  const st: Record<string, string> = {}; for (const e of existing || []) st[e.id] = e.status;
  let n = 0;
  for (const S of seasons) {
    const sch = await get(`${JO}/${S}.json`).catch(() => null);
    const races = sch?.MRData?.RaceTable?.Races || [];
    if (!races.length) continue;
    // calendário com as coordenadas dos circuitos (para o mapa das corridas)
    await cache(`f1:cal:${S}`, { season: S, races: races.map((r: any) => ({ round: +r.round, name: r.raceName.replace("Grand Prix", "GP"), circuit: r.Circuit?.circuitName, city: r.Circuit?.Location?.locality, country: r.Circuit?.Location?.country, lat: num(r.Circuit?.Location?.lat), lng: num(r.Circuit?.Location?.long), at: new Date(`${r.date}T${r.time || "14:00:00Z"}`).toISOString() })) });
    const rows: any[] = [];
    // pódio de cada corrida: 3 chamadas por temporada (1º, 2º e 3º lugares de todas as corridas)
    const pending = races.some((r: any) => { const id = `f1:${S}-${r.round}`; return st[id] !== "post" && new Date(`${r.date}T${r.time || "14:00:00Z"}`) < now });
    const pod: Record<string, any[]> = {};
    if (pending) for (const p of [1, 2, 3]) {
      const j = await get(`${JO}/${S}/results/${p}.json?limit=100`).catch(() => null);
      for (const race of j?.MRData?.RaceTable?.Races || []) { const x = race.Results?.[0]; if (x) (pod[race.round] = pod[race.round] || [])[p - 1] = { ...drv(x.Driver), team: x.Constructor?.name, team_id: x.Constructor?.constructorId } }
    }
    for (const r of races) {
      const id = `f1:${S}-${r.round}`, at = new Date(`${r.date}T${r.time || "14:00:00Z"}`);
      if (st[id] === "post") continue;   // já guardado com o resultado
      const P = pod[r.round], done = P && P[0] && P[1] && P[2];
      rows.push({ id, comp: "f1", season: S, starts_at: at.toISOString(), status: done ? "post" : at < now ? "in" : "pre", home: r.raceName.replace("Grand Prix", "GP"), away: null,
        detail: `${r.Circuit?.Location?.locality || ""}, ${r.Circuit?.Location?.country || ""}`.slice(0, 40), updated_at: now.toISOString(),
        data: done ? { round: +r.round, circuit: r.Circuit?.circuitName, podium: P.map((x: any) => x.id), top: P } : { round: +r.round, circuit: r.Circuit?.circuitName } });
    }
    if (rows.length) { await upsert("sp_events", rows); n += rows.length }
    // grid de pilotos e equipes da temporada (para os palpites)
    if (full || !existing?.length) {
      const dj = await get(`${JO}/${S}/drivers.json?limit=60`).catch(() => null), cj = await get(`${JO}/${S}/constructors.json?limit=30`).catch(() => null);
      const D = (dj?.MRData?.DriverTable?.Drivers || []).map(drv), C = (cj?.MRData?.ConstructorTable?.Constructors || []).map((c: any) => ({ id: c.constructorId, name: c.name }));
      if (D.length) await cache(`f1:grid:${S}`, { season: S, drivers: D, teams: C });
    }
  }
  return n;
}

// ---------------- classificação completa de um GP (pedida pelo site ao tocar no card; guardada para sempre depois de pronta) ----------------
async function raceRes(key: string) {
  const m = /^(\d{4})-(\d{1,2})$/.exec(key); if (!m) return { error: "corrida inválida" };
  const k = `f1:res:${key}`;
  const old = (await rest(`sp_cache?k=eq.${k}&select=data`).then(r => r.json()).catch(() => []))?.[0];
  if (old) return old.data;
  const j = await get(`${JO}/${m[1]}/${m[2]}/results.json?limit=40`).catch(() => null);
  const race = j?.MRData?.RaceTable?.Races?.[0];
  if (!race || !(race.Results || []).length) return { pending: true };
  const data = {
    season: +m[1], round: +m[2], name: String(race.raceName || "").replace("Grand Prix", "GP"), circuit: race.Circuit?.circuitName || null,
    rows: race.Results.map((x: any) => ({
      pos: num(x.position), txt: x.positionText, ...drv(x.Driver), num: x.number || null, team: x.Constructor?.name, team_id: x.Constructor?.constructorId,
      grid: num(x.grid), laps: num(x.laps), pts: num(x.points), status: x.status, time: x.Time?.time || null,
      fl: x.FastestLap?.rank === "1" ? (x.FastestLap?.Time?.time || true) : null,
    })),
  };
  await cache(k, data);
  return data;
}

// ---------------- detalhes de uma partida de futebol (pedido pelo site ao tocar no card; partida encerrada fica guardada) ----------------
async function matchInfo(id: string) {
  const m = /^fd:(\d{1,9})$/.exec(id); if (!m) return { error: "partida inválida" };
  const k = `fm:${m[1]}`;
  const old = (await rest(`sp_cache?k=eq.${k}&select=data,updated_at`).then(r => r.json()).catch(() => []))?.[0];
  if (old && (old.data?.status === "FINISHED" || Date.now() - Date.parse(old.updated_at) < 120e3)) return old.data;
  let j: any;
  try { j = await fd(`/matches/${m[1]}`) } catch (e) { return old ? old.data : { error: "A fonte está ocupada. Tente de novo em 1 minuto.", detail: String((e as Error).message || e).slice(0, 120) } }
  const side = (t: any) => ({ id: t?.id != null ? String(t.id) : null, s: short(t), crest: crest(t), formation: t?.formation || null, coach: t?.coach?.name || null,
    lineup: (t?.lineup || []).map((p: any) => ({ n: p.name, pos: p.position || null, num: p.shirtNumber ?? null })),
    bench: (t?.bench || []).map((p: any) => ({ n: p.name, pos: p.position || null, num: p.shirtNumber ?? null })) });
  const data = {
    id, status: j.status, at: j.utcDate, md: j.matchday ?? null, stage: j.stage || null, venue: j.venue || null, attendance: j.attendance ?? null,
    home: side(j.homeTeam), away: side(j.awayTeam),
    score: { ft: j.score?.fullTime || null, ht: j.score?.halfTime || null, winner: j.score?.winner || null, dur: j.score?.duration || null, pen: j.score?.penalties || null },
    goals: (j.goals || []).map((g: any) => ({ min: g.minute ?? null, inj: g.injuryTime ?? null, type: g.type || null, team: g.team?.id != null ? String(g.team.id) : null, n: g.scorer?.name || null, a: g.assist?.name || null })),
    cards: (j.bookings || []).map((b: any) => ({ min: b.minute ?? null, team: b.team?.id != null ? String(b.team.id) : null, n: b.player?.name || null, card: b.card || null })),
    subs: (j.substitutions || []).map((x: any) => ({ min: x.minute ?? null, team: x.team?.id != null ? String(x.team.id) : null, out: x.playerOut?.name || null, in: x.playerIn?.name || null })),
    refs: (j.referees || []).map((r: any) => ({ n: r.name, type: r.type || null, nat: r.nationality || null })),
    keys: Object.keys(j || {}),
  };
  await cache(k, data);
  return data;
}

// ---------------- elenco de um time (pedido pelo site ao tocar no time da tabela; guardado 12 h) ----------------
const POS: Record<string, string> = { Goalkeeper: "gol", Defence: "def", Midfield: "mei", Offence: "ata" };
function posOf(p: string) { if (!p) return "out"; if (POS[p]) return POS[p]; if (/keeper/i.test(p)) return "gol"; if (/back|defen/i.test(p)) return "def"; if (/midfield/i.test(p)) return "mei"; if (/wing|forward|striker|offen/i.test(p)) return "ata"; return "out" }
async function squad(id: string) {
  if (!/^\d{1,7}$/.test(id)) return { error: "time inválido" };
  const k = `sq:${id}`;
  const old = (await rest(`sp_cache?k=eq.${k}&select=data,updated_at`).then(r => r.json()).catch(() => []))?.[0];
  if (old && Date.now() - Date.parse(old.updated_at) < 12 * 3600e3) return { ...old.data, cached: true };
  // só times que aparecem nas tabelas do site (evita gastar a cota da API com qualquer id)
  const sts = await rest(`sp_cache?k=like.st:*&select=data`).then(r => r.json()).catch(() => []);
  if (!JSON.stringify(sts).includes(`"id":"${id}"`) && !JSON.stringify(sts).includes(`"id": "${id}"`)) return old ? { ...old.data, cached: true } : { error: "time fora das ligas do site" };
  let t: any;
  try { t = await fd(`/teams/${id}`) } catch (e) { return old ? { ...old.data, cached: true, stale: true } : { error: "A fonte dos elencos está ocupada. Tente de novo em 1 minuto.", detail: String((e as Error).message || e).slice(0, 120) } }
  const data = {
    id, name: t.name, s: short(t), crest: crest(t), founded: t.founded || null, venue: t.venue || null, colors: t.clubColors || null, site: t.website || null,
    coach: t.coach?.name ? { n: t.coach.name, nat: t.coach.nationality || null } : null,
    players: (t.squad || []).map((p: any) => ({ n: p.name, pos: posOf(p.position), pd: p.position || null, nat: p.nationality || null, born: p.dateOfBirth ? String(p.dateOfBirth).slice(0, 10) : null, num: p.shirtNumber ?? null })),
    at: new Date().toISOString(),
  };
  await cache(k, data);
  return data;
}

// ---------------- elencos de todas as ligas (cron 2x por dia; 1 chamada por liga) ----------------
async function squadsAll() {
  const comps = await rest("sp_comps?active=eq.true&sport=neq.f1&select=*").then(r => r.json());
  const out: Record<string, unknown> = {};
  for (const c of comps) {
    const code = String(c.src || "").replace(/^fd:/, ""); if (!code) continue;
    try {
      const tj = await fd(`/competitions/${code}/teams`), at = new Date().toISOString();
      const teams = (tj.teams || []).map((t: any) => ({
        id: String(t.id), name: t.name, s: short(t), crest: crest(t), founded: t.founded || null, venue: t.venue || null,
        coach: t.coach?.name ? { n: t.coach.name, nat: t.coach.nationality || null } : null,
        players: (t.squad || []).map((p: any) => ({ n: p.name, pos: posOf(p.position), pd: p.position || null, nat: p.nationality || null, born: p.dateOfBirth ? String(p.dateOfBirth).slice(0, 10) : null, num: p.shirtNumber ?? null })),
        at,
      })).filter((t: any) => t.players.length);
      if (!teams.length) { out[c.id] = "sem elencos"; continue }
      await upsert("sp_cache", [{ k: `sqc:${c.id}`, data: { at, teams: teams.map((t: any) => ({ id: t.id, s: t.s, crest: t.crest, players: t.players.map((p: any) => ({ n: p.n, pos: p.pos, nat: p.nat, num: p.num })) })) }, updated_at: at },
        ...teams.map((t: any) => ({ k: `sq:${t.id}`, data: t, updated_at: at }))]);
      out[c.id] = teams.length;
    } catch (e) { out[c.id] = String((e as Error).message || e).slice(0, 120) }
  }
  return out;
}

async function sync(full: boolean) {
  const comps = await rest("sp_comps?active=eq.true&select=*").then(r => r.json());
  const out: Record<string, unknown> = {};
  for (const c of comps) {
    try { out[c.id] = c.sport === "f1" ? await f1(full) : await fdComp(c, full) } catch (e) { out[c.id] = String((e as Error).message || e).slice(0, 160) }
  }
  const s = await rest("rpc/sp_settle", { method: "POST", body: "{}" }).then(r => r.json()).catch(e => String(e));
  return { ok: true, full, out, settled: s };
}

(globalThis as any).Deno?.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "use POST" }, 405);
  let b: any = {}; try { b = await req.json() } catch { return json({ error: "corpo inválido" }, 400) }
  if (b.match != null) { try { return json(await matchInfo(String(b.match))) } catch (e) { return json({ error: String((e as Error).message || e) }, 502) } }
  if (b.race != null) { try { return json(await raceRes(String(b.race))) } catch (e) { return json({ error: String((e as Error).message || e) }, 502) } }
  if (b.squad != null) { try { return json(await squad(String(b.squad))) } catch (e) { return json({ error: String((e as Error).message || e) }, 502) } }
  const hk = await rest(`app_secrets?k=eq.sp_hook&select=v`).then(r => r.json()).catch(() => []);
  if (!hk?.[0]?.v || b.hook !== hk[0].v) return json({ error: "não autorizado" }, 401);
  if (b.squads) { try { return json(await squadsAll()) } catch (e) { return json({ error: String((e as Error).message || e) }, 502) } }
  try { return json(await sync(!!b.full)) } catch (e) { return json({ error: String((e as Error).message || e) }, 502) }
});
