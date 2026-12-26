// Jogos Enzola — Enzolapédia (aba Pacote Enzola): busca na web, vídeos do YouTube e notícias.
// Função separada ("enzola-pedia"). Só responde para quem está logado.
// Segredo opcional: YOUTUBE_KEY (sem ela, os vídeos vêm da página de resultados do YouTube).
const env = (k: string) => (globalThis as any).Deno?.env.get(k) ?? "";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "content-type": "application/json" } });
const norm = (s: string) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const strip = (h: string) => String(h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
async function getJSON(url: string, init?: RequestInit) { const r = await fetch(url, init); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() }
const SB = () => env("SUPABASE_URL");
const KEY = () => env("SUPABASE_ANON_KEY") || env("SUPABASE_SERVICE_ROLE_KEY");

// ---------------- Enzolapédia (aba Pacote Enzola): busca na web, vídeos e notícias ----------------
// Só para quem está logado. Web: DuckDuckGo (HTML) e, se falhar, Bing. Vídeos: API do YouTube (YOUTUBE_KEY) ou a página de
// resultados do YouTube. Notícias: Google Notícias (RSS). Tudo guardado num cache curto para não repetir pedidos.
const webCache = new Map<string, { t: number; d: unknown }>();
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", "accept-language": "pt-BR,pt;q=0.9" };
const dec = (s: string) => strip(String(s || "").replace(/&#x27;/g, "'").replace(/&#x2F;/g, "/").replace(/&nbsp;/g, " ")).replace(/\s+/g, " ").trim();
async function webDdg(q: string) {
  const r = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=br-pt&kp=1`, { headers: UA });
  if (!r.ok) return [];
  const h = await r.text(), out: any[] = [];
  for (const blk of h.split(/<div class="result(?:s_links| )/).slice(1)) {
    const a = blk.match(/<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/); if (!a) continue;
    const sn = blk.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|div)>/);
    let u = a[1].replace(/&amp;/g, "&"); const g = u.match(/[?&]uddg=([^&]+)/); if (g) u = decodeURIComponent(g[1]); if (u.startsWith("//")) u = "https:" + u;
    if (!/^https?:\/\//.test(u) || /duckduckgo\.com\/y\.js|bing\.com\/aclick/.test(u)) continue;
    if (out.some((x) => x.url === u)) continue;
    out.push({ url: u, title: dec(a[2]), snippet: dec(sn ? sn[1] : "") });
    if (out.length >= 12) break;
  }
  return out;
}
async function webBing(q: string) {
  const r = await fetch(`https://www.bing.com/search?q=${encodeURIComponent(q)}&setlang=pt-br&cc=BR&mkt=pt-BR&adlt=strict`, { headers: UA });
  if (!r.ok) return [];
  const h = await r.text(), out: any[] = [];
  for (const blk of h.split('<li class="b_algo"').slice(1)) {
    const a = blk.match(/<h2[^>]*>\s*<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/); if (!a) continue;
    const p = blk.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    if (/^https?:\/\//.test(a[1])) out.push({ url: a[1].replace(/&amp;/g, "&"), title: dec(a[2]), snippet: dec(p ? p[1] : "") });
    if (out.length >= 12) break;
  }
  return out;
}
function ytWalk(o: any, out: any[]) {
  if (!o || typeof o !== "object" || out.length >= 16) return;
  if (o.videoRenderer && o.videoRenderer.videoId) {
    const v = o.videoRenderer;
    out.push({ id: v.videoId, title: (v.title?.runs || []).map((x: any) => x.text).join("") || v.title?.simpleText || "", channel: (v.ownerText?.runs || [])[0]?.text || "", len: v.lengthText?.simpleText || "", views: v.shortViewCountText?.simpleText || "" });
    return;
  }
  for (const k in o) ytWalk(o[k], out);
}
async function ytAny(q: string) {
  const key = env("YOUTUBE_KEY");
  if (key) {
    try {
      const r = await getJSON(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=12&safeSearch=strict&regionCode=BR&relevanceLanguage=pt&q=${encodeURIComponent(q)}&key=${key}`);
      const items = (r.items || []).filter((it: any) => /^[\w-]{11}$/.test(it?.id?.videoId || "")).map((it: any) => ({ id: it.id.videoId, title: strip(it.snippet.title), channel: it.snippet.channelTitle }));
      if (items.length) return items;
    } catch { /* tenta a página */ }
  }
  const r = await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=pt-BR&gl=BR`, { headers: UA });
  if (!r.ok) return [];
  const h = await r.text(), m = h.match(/var ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
  if (!m) return [];
  const out: any[] = []; try { ytWalk(JSON.parse(m[1]), out) } catch { return [] }
  return out.filter((v) => /^[\w-]{11}$/.test(v.id));
}
async function news(q: string) {
  const r = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`, { headers: UA });
  if (!r.ok) return [];
  const x = await r.text(), out: any[] = [];
  for (const it of x.split("<item>").slice(1, 15)) {
    const g = (t: string) => ((it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [])[1] || "").replace(/<!\[CDATA\[|\]\]>/g, "");
    out.push({ title: dec(g("title")), url: g("link").trim(), source: dec(g("source")), date: g("pubDate") });
  }
  return out;
}
async function pedia(req: Request, b: any) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const me = await fetch(`${SB()}/auth/v1/user`, { headers: { apikey: KEY(), Authorization: `Bearer ${token}` } });
  if (!me.ok) return json({ error: "Faça login de novo." }, 401);
  const q = String(b.q || "").replace(/\s+/g, " ").trim().slice(0, 140), type = ["web", "videos", "noticias"].includes(b.type) ? b.type : "web";
  if (q.length < 2) return json({ items: [] });
  const ck = type + ":" + norm(q), hit = webCache.get(ck);
  if (hit && Date.now() - hit.t < 30 * 60e3) return json({ ...(hit.d as any), cached: true });
  let items: any[] = [], src = "";
  if (type === "videos") { items = await ytAny(q).catch(() => []); src = "youtube" }
  else if (type === "noticias") { items = await news(q).catch(() => []); src = "google-news" }
  else { items = await webDdg(q).catch(() => []); src = "duckduckgo"; if (!items.length) { items = await webBing(q).catch(() => []); src = "bing" } }
  const d = { items, src };
  if (webCache.size > 400) webCache.clear();
  if (items.length) webCache.set(ck, { t: Date.now(), d });
  return json(d);
}


(globalThis as any).Deno?.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "use POST" }, 405);
  let b: any = {}; try { b = await req.json() } catch { return json({ error: "corpo inválido" }, 400) }
  try { return await pedia(req, b) } catch (e) { return json({ error: String((e as Error).message || e) }, 502) }
});
