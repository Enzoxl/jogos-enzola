// Jogos Enzola — backup do banco (Supabase Edge Function "enzola-backup").
// Gera um arquivo .sql com TODOS os dados das tabelas do site (para restaurar: rode as migrações e depois este arquivo)
// e um .json com a lista de contas (sem senhas). Os dois vão para o Enzola Drive do administrador, na pasta "Backups".
// Com {"fotos": true} no corpo, gera um .zip com as fotos enviadas no site (buckets media, social e tier-fotos).
// Guarda só os mais recentes (6 de dados/contas e 2 de fotos) para não lotar o Drive; o resto é apagado.
// Quem pode chamar: um administrador logado (tabela admins) ou uma chamada com o cabeçalho x-backup-key igual ao segredo
// "backup_key" guardado na tabela privada app_secrets.
import JSZip from "npm:jszip@3.10.1";
const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-backup-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "content-type": "application/json" } });
const SB = () => env("SUPABASE_URL"), KEY = () => env("SUPABASE_SERVICE_ROLE_KEY");
const H = (x: Record<string, string> = {}) => ({ apikey: KEY(), Authorization: `Bearer ${KEY()}`, ...x });
const TABLES = ["profiles", "games", "custom_tiers", "notifications", "posts", "post_comments", "post_likes", "stories", "story_views", "story_likes", "messages", "friendships", "groups", "group_members", "group_channels", "group_messages", "group_activity", "group_claims", "card_duels", "item_transfers", "game_scores", "activity", "video_cache", "account_recovery", "admins", "bans", "push_subscriptions", "app_secrets", "reports", "missions"];
const q = (s: string) => "'" + s.replace(/'/g, "''") + "'";
async function who(req: Request): Promise<string | null> {
  const key = req.headers.get("x-backup-key") || "";
  if (key) {
    const r = await fetch(`${SB()}/rest/v1/app_secrets?k=eq.backup_key&select=v`, { headers: H() }).then((x) => x.json()).catch(() => []);
    if (Array.isArray(r) && r[0] && r[0].v && r[0].v === key) {
      const a = await fetch(`${SB()}/rest/v1/admins?select=user_id&limit=1`, { headers: H() }).then((x) => x.json()).catch(() => []);
      return Array.isArray(a) && a[0] ? a[0].user_id : null;
    }
    return null;
  }
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const me = await fetch(`${SB()}/auth/v1/user`, { headers: { apikey: KEY(), Authorization: `Bearer ${token}` } });
  if (!me.ok) return null;
  const { id } = await me.json();
  const a = await fetch(`${SB()}/rest/v1/admins?user_id=eq.${id}&select=user_id`, { headers: H() }).then((x) => x.json()).catch(() => []);
  return Array.isArray(a) && a[0] ? id : null;
}
async function rows(t: string) {
  const out: unknown[] = [];
  for (let from = 0; from < 200000; from += 1000) {
    const r = await fetch(`${SB()}/rest/v1/${t}?select=*`, { headers: H({ Range: `${from}-${from + 999}`, "Range-Unit": "items" }) });
    if (!r.ok) { if (r.status === 404) return null; throw new Error(`${t}: HTTP ${r.status}`) }
    const d = await r.json(); if (!Array.isArray(d)) break; out.push(...d); if (d.length < 1000) break;
  }
  return out;
}
async function listAll(bucket: string, prefix = "", depth = 0, acc: string[] = []) {
  const r = await fetch(`${SB()}/storage/v1/object/list/${bucket}`, { method: "POST", headers: H({ "content-type": "application/json" }), body: JSON.stringify({ prefix, limit: 1000, offset: 0 }) });
  const l = r.ok ? await r.json() : [];
  for (const o of Array.isArray(l) ? l : []) { const p = prefix ? `${prefix}/${o.name}` : o.name; if (o.id) acc.push(p); else if (depth < 8) await listAll(bucket, p, depth + 1, acc) }
  return acc;
}
async function fotos(admin: string, stamp: string) {
  const zip = new JSZip(), count: Record<string, number> = {}; let bytes = 0;
  for (const b of ["media", "social", "tier-fotos"]) {
    const files = await listAll(b); count[b] = 0;
    for (const f of files) {
      const r = await fetch(`${SB()}/storage/v1/object/${b}/${f.split("/").map(encodeURIComponent).join("/")}`, { headers: H() });
      if (!r.ok) continue; const buf = new Uint8Array(await r.arrayBuffer()); bytes += buf.length; zip.file(`${b}/${f}`, buf); count[b]++;
    }
  }
  zip.file("LEIA-ME.txt", `Fotos do Jogos Enzola (${new Date().toISOString()}).\nCada pasta é um "bucket" do Supabase Storage: media (avatares e banners), social (feed e stories) e tier-fotos.\nPara restaurar: crie os buckets com os mesmos nomes e envie as pastas mantendo os caminhos.\n`);
  const data = await zip.generateAsync({ type: "uint8array", compression: "STORE" });
  const name = `supabase-fotos-${stamp}.zip`;
  const r = await fetch(`${SB()}/storage/v1/object/drive/${admin}/Backups/${name}`, { method: "POST", headers: H({ "content-type": "application/zip", "x-upsert": "true" }), body: data });
  if (!r.ok) throw new Error("storage: " + (await r.text()).slice(0, 200));
  return { name, count, bytes: data.length };
}
async function prune(admin: string) {
  const r = await fetch(`${SB()}/storage/v1/object/list/drive`, { method: "POST", headers: H({ "content-type": "application/json" }), body: JSON.stringify({ prefix: `${admin}/Backups`, limit: 1000, offset: 0 }) });
  const l = r.ok ? await r.json() : []; const names: string[] = (Array.isArray(l) ? l : []).filter((o: any) => o.id).map((o: any) => o.name);
  const del: string[] = [];
  for (const [pre, keep] of [["supabase-dados-", 6], ["supabase-usuarios-", 6], ["supabase-fotos-", 2]] as [string, number][]) {
    const g = names.filter((n) => n.startsWith(pre)).sort(); del.push(...g.slice(0, Math.max(0, g.length - keep)));
  }
  if (del.length) await fetch(`${SB()}/storage/v1/object/drive`, { method: "DELETE", headers: H({ "content-type": "application/json" }), body: JSON.stringify({ prefixes: del.map((n) => `${admin}/Backups/${n}`) }) });
  return del.length;
}
async function up(path: string, body: string, type: string) {
  const r = await fetch(`${SB()}/storage/v1/object/drive/${path}`, { method: "POST", headers: H({ "content-type": type, "x-upsert": "true" }), body });
  if (!r.ok) throw new Error("storage: " + (await r.text()).slice(0, 200));
}
(globalThis as any).Deno?.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const admin = await who(req); if (!admin) return json({ error: "não autorizado" }, 403);
    const now = new Date(), stamp = now.toISOString().slice(0, 16).replace("T", "_").replace(":", "h");
    const body = await req.json().catch(() => ({}));
    if (body && body.fotos) { const f = await fotos(admin, stamp); return json({ ok: true, folder: "Backups", ...f, removidos: await prune(admin) }) }
    let sql = `-- Backup do banco do Jogos Enzola — ${now.toISOString()}\n-- Como restaurar num projeto Supabase novo:\n--   1) rode migracao.sql e migracao-dez-2026.sql (estrutura das tabelas)\n--   2) recrie as contas (usuarios-*.json) com os MESMOS ids, ou os dados ligados a contas não entram\n--   3) rode este arquivo no SQL Editor.\nbegin;\nset session_replication_role = replica;  -- ignora gatilhos e a ordem das chaves estrangeiras\n\n`;
    const count: Record<string, number> = {};
    for (const t of TABLES) {
      const rs = await rows(t); if (rs === null) continue; count[t] = rs.length;
      sql += `-- ${t}: ${rs.length} linha(s)\n`;
      for (const r of rs) sql += `insert into public.${t} select * from json_populate_record(null::public.${t}, ${q(JSON.stringify(r))}) on conflict do nothing;\n`;
      sql += "\n";
    }
    sql += "set session_replication_role = origin;\ncommit;\n";
    const users: unknown[] = [];
    for (let p = 1; p < 50; p++) {
      const r = await fetch(`${SB()}/auth/v1/admin/users?page=${p}&per_page=500`, { headers: H() }).then((x) => x.json()).catch(() => ({}));
      const l = (r && r.users) || []; users.push(...l.map((u: any) => ({ id: u.id, email: u.email, created_at: u.created_at, last_sign_in_at: u.last_sign_in_at, user_metadata: u.user_metadata, app_metadata: u.app_metadata })));
      if (l.length < 500) break;
    }
    const base = `${admin}/Backups`;
    await up(`${base}/supabase-dados-${stamp}.sql`, sql, "application/sql");
    await up(`${base}/supabase-usuarios-${stamp}.json`, JSON.stringify({ gerado: now.toISOString(), contas: users }, null, 2), "application/json");
    const removidos = await prune(admin);
    return json({ ok: true, folder: "Backups", removidos, files: [`supabase-dados-${stamp}.sql`, `supabase-usuarios-${stamp}.json`], tables: count, users: users.length, bytes: sql.length });
  } catch (e) { return json({ error: String((e as Error).message || e) }, 500) }
});
