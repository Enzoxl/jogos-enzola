// Jogos Enzola — Esportes: busca tabelas e jogos (football-data.org e Jolpica/F1), guarda no banco e confere os palpites.
// Chamada pelo pg_cron (a cada 30 min; a cada 6 h com full=true para pegar o calendário inteiro).
// Protegida pelo segredo "sp_hook" da tabela app_secrets. Futebol precisa do segredo FOOTBALL_DATA_KEY (conta grátis).
const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const SB = () => env("SUPABASE_URL"), KEY = () => env("SUPABASE_SERVICE_ROLE_KEY");
const H = (x: Record<string, string> = {}) => ({ apikey: KEY(), Authorization: `Bearer ${KEY()}`, "content-type": "application/json", ...x });
const rest = (p: string, init: RequestInit = {}) => fetch(`${SB()}/rest/v1/${p}`, { ...init, headers: H(init.headers as any) });
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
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
const short = (t: any) => t?.shortName || t?.name || "?";
function fdStandings(j: any) {
  const groups = (j.standings || []).filter((s: any) => s.type === "TOTAL").map((s: any) => ({
    name: s.group ? String(s.group).replace("GROUP_", "Grupo ") : (s.stage === "LEAGUE_STAGE" ? "Fase de liga" : ""),
    rows: (s.table || []).map((r: any) => ({ id: String(r.team?.id), n: r.team?.name, s: short(r.team), ab: r.team?.tla, logo: r.team?.crest || null, p: r.points, j: r.playedGames, v: r.won, e: r.draw, d: r.lost, gp: r.goalsFor, gc: r.goalsAgainst, sg: r.goalDifference, rk: r.position })),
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
      home_logo: m.homeTeam?.crest || null, away_logo: m.awayTeam?.crest || null,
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
  if (req.method !== "POST") return json({ error: "use POST" }, 405);
  let b: any = {}; try { b = await req.json() } catch { return json({ error: "corpo inválido" }, 400) }
  const hk = await rest(`app_secrets?k=eq.sp_hook&select=v`).then(r => r.json()).catch(() => []);
  if (!hk?.[0]?.v || b.hook !== hk[0].v) return json({ error: "não autorizado" }, 401);
  try { return json(await sync(!!b.full)) } catch (e) { return json({ error: String((e as Error).message || e) }, 502) }
});
