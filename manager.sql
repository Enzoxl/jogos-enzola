-- Enzola Manager: moedas (até 20 por vez e 60 por dia) e ligas online com amigos. Pode rodar de novo.
insert into public.earn_rules (source, per_call, per_day) values ('manager', 20, 60)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

-- Cada liga guarda o campeonato inteiro em z. Quem joga a rodada é o aparelho de um dos participantes; "ver" impede que dois gravem por cima um do outro.
create table if not exists public.mg_ligas (
  id uuid primary key default gen_random_uuid(), cod text not null unique, nome text not null, dono uuid not null references auth.users(id) on delete cascade,
  z jsonb not null, ver int not null default 1, rd int not null default 0, prazo int not null default 0, venc timestamptz, criado timestamptz not null default now(), atual timestamptz not null default now());
create table if not exists public.mg_liga_gente (
  liga uuid not null references public.mg_ligas(id) on delete cascade, uid uuid not null references auth.users(id) on delete cascade, em timestamptz not null default now(), primary key (liga, uid));
create index if not exists mg_ligas_dono_idx on public.mg_ligas(dono);
create index if not exists mg_liga_gente_uid_idx on public.mg_liga_gente(uid);
alter table public.mg_ligas enable row level security;
alter table public.mg_liga_gente enable row level security;
revoke all on public.mg_ligas, public.mg_liga_gente from anon, authenticated;   -- só pelas funções abaixo

create or replace function public.mgl_json(l public.mg_ligas, com_z boolean) returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object('id', l.id, 'cod', l.cod, 'nome', l.nome, 'dono', l.dono, 'ver', l.ver, 'rd', l.rd, 'prazo', l.prazo,
    'falta', case when l.venc is null then null else ceil(extract(epoch from l.venc - now())) end,
    'gente', (select coalesce(jsonb_agg(g.uid order by g.em), '[]') from mg_liga_gente g where g.liga = l.id)) || case when com_z then jsonb_build_object('z', l.z) else '{}' end $$;

-- prazo: 0 = espera todos; 12, 24, 48 = horas; 20 = todo dia às 20h de Brasília (se todos ficarem prontos antes, a rodada é adiantada e não há jogo às 20h daquele dia)
create or replace function public.mgl_venc(p int, base timestamptz) returns timestamptz language sql stable set search_path = public as $$
  select case when p in (12, 24, 48) then now() + make_interval(hours => p)
    when p = 20 then (select case when h > base then h else h + interval '1 day' end from (select (date_trunc('day', base at time zone 'America/Sao_Paulo') + interval '20 hours') at time zone 'America/Sao_Paulo' h) x) end $$;

create or replace function public.mgl_ok(p_z jsonb) returns void language plpgsql immutable set search_path = public as $$
begin
  if jsonb_typeof(p_z) <> 'object' or jsonb_typeof(p_z->'H') <> 'object' or jsonb_typeof(p_z->'T') <> 'array' or jsonb_typeof(p_z->'P') <> 'string' or octet_length(p_z::text) > 220000 then raise exception 'Campeonato inválido.'; end if;
end $$;

create or replace function public.mgl_cria(p_nome text, p_z jsonb, p_prazo int) returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); n text := left(trim(coalesce(p_nome, '')), 30); c text; l mg_ligas; a constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if u is null then raise exception 'Entre na sua conta.'; end if;
  if n = '' then raise exception 'Dê um nome para a liga.'; end if;
  perform mgl_ok(p_z); perform pg_advisory_xact_lock(hashtext('mgl' || u::text));
  if (select count(*) from mg_ligas where dono = u) >= 5 then raise exception 'Você já tem 5 ligas. Saia de uma antes.'; end if;
  loop select string_agg(substr(a, 1 + get_byte(b, i) % 32, 1), '') into c from (select uuid_send(gen_random_uuid()) b) x, generate_series(0, 4) i; exit when not exists (select 1 from mg_ligas where cod = c); end loop;
  insert into mg_ligas(cod, nome, dono, z, rd, prazo, venc) values (c, n, u, p_z, coalesce((p_z->>'rd')::int, 0), case when p_prazo in (12, 20, 24, 48) then p_prazo else 0 end, mgl_venc(p_prazo, now())) returning * into l;
  insert into mg_liga_gente(liga, uid) values (l.id, u);
  return mgl_json(l, false);
end $$;

create or replace function public.mgl_minhas() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(mgl_json(l, false) || jsonb_build_object('time', (select l.z->'T'->(h.key::int)->>'s' from jsonb_each(l.z->'H') h where h.value->>'u' = auth.uid()::text limit 1),
    'pronto', (select (h.value->>'pr') = '1' from jsonb_each(l.z->'H') h where h.value->>'u' = auth.uid()::text limit 1), 'lg', l.z->>'lg') order by l.atual desc), '[]')
  from mg_ligas l join mg_liga_gente g on g.liga = l.id and g.uid = auth.uid() $$;

create or replace function public.mgl_ve(p_id uuid, p_ver int) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare l mg_ligas;
begin
  if not exists (select 1 from mg_liga_gente where liga = p_id and uid = auth.uid()) then return null; end if;
  select * into l from mg_ligas where id = p_id; return mgl_json(l, l.ver is distinct from p_ver);
end $$;

create or replace function public.mgl_entra(p_cod text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); l mg_ligas;
begin
  if u is null then raise exception 'Entre na sua conta.'; end if;
  select * into l from mg_ligas where cod = upper(trim(p_cod)) for update; if not found then raise exception 'Não achei liga com esse código.'; end if;
  if not exists (select 1 from mg_liga_gente where liga = l.id and uid = u) then
    if (select count(*) from mg_liga_gente where liga = l.id) >= jsonb_array_length(l.z->'T') then raise exception 'Essa liga está cheia.'; end if;
    if (select count(*) from mg_liga_gente where uid = u) >= 12 then raise exception 'Você já está em 12 ligas. Saia de uma antes.'; end if;
    insert into mg_liga_gente(liga, uid) values (l.id, u);
  end if;
  return mgl_json(l, true);
end $$;

-- grava só se ninguém gravou antes; senão devolve a versão atual para o aparelho refazer a jogada em cima dela
create or replace function public.mgl_salva(p_id uuid, p_ver int, p_z jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); l mg_ligas; r int := coalesce((p_z->>'rd')::int, 0); vira boolean;
begin
  if not exists (select 1 from mg_liga_gente where liga = p_id and uid = u) then raise exception 'Você não está nessa liga.'; end if;
  perform mgl_ok(p_z); select * into l from mg_ligas where id = p_id for update;
  if l.ver <> p_ver then return mgl_json(l, true) || '{"conf":true}'; end if;
  if jsonb_array_length(p_z->'T') <> jsonb_array_length(l.z->'T') then raise exception 'Campeonato inválido.'; end if;
  if l.dono <> u and (p_z->'rg') is distinct from (l.z->'rg') then raise exception 'Só quem criou a liga muda as regras.'; end if;
  -- ninguém tira o time de outra pessoa (só quem criou a liga) nem coloca quem não entrou
  if l.dono <> u and exists (select 1 from jsonb_each(l.z->'H') o where o.value->>'u' <> u::text and exists (select 1 from mg_liga_gente g where g.liga = p_id and g.uid::text = o.value->>'u') and (p_z->'H'->o.key->>'u') is distinct from (o.value->>'u')) then raise exception 'Esse time tem dono.'; end if;
  if exists (select 1 from jsonb_each(p_z->'H') o where not exists (select 1 from mg_liga_gente g where g.liga = p_id and g.uid::text = o.value->>'u')) then raise exception 'Técnico fora da liga.'; end if;
  vira := (p_z->>'tp', r) is distinct from (l.z->>'tp', l.rd);
  update mg_ligas set z = p_z, ver = ver + 1, rd = r, atual = now(), venc = case when prazo = 0 then null when vira then mgl_venc(prazo, case when venc <= now() then greatest(venc, now() - interval '7 days') when prazo = 20 then greatest(now(), mgl_venc(20, date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo')) else now() end) else venc end where id = p_id returning * into l;
  return mgl_json(l, false);
end $$;

create or replace function public.mgl_prazo(p_id uuid, p_prazo int) returns void language sql security definer set search_path = public as $$
  update mg_ligas set prazo = case when p_prazo in (12, 20, 24, 48) then p_prazo else 0 end, venc = mgl_venc(p_prazo, now()) where id = p_id and dono = auth.uid() $$;

-- sair (ou o dono tirar alguém). O time volta para o robô; sem ninguém, a liga some
create or replace function public.mgl_sai(p_id uuid, p_uid uuid default null) returns void language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); a uuid := coalesce(p_uid, auth.uid()); l mg_ligas; k text;
begin
  select * into l from mg_ligas where id = p_id for update; if not found or u is null or (a <> u and l.dono <> u) then return; end if;
  delete from mg_liga_gente where liga = p_id and uid = a; if not found then return; end if;
  if not exists (select 1 from mg_liga_gente where liga = p_id) then delete from mg_ligas where id = p_id; return; end if;
  select h.key into k from jsonb_each(l.z->'H') h where h.value->>'u' = a::text limit 1;
  update mg_ligas set z = case when k is null then z else z #- array['H', k] end, ver = ver + 1, dono = case when dono = a then (select g.uid from mg_liga_gente g where g.liga = p_id order by g.em limit 1) else dono end where id = p_id;
end $$;

-- avisos por gatilho: a proteção notifications_guard só deixa passar 'aviso' que vem do próprio servidor
create or replace function public.mgl_t_entrou() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications(user_id, kind, payload) select l.dono, 'aviso', jsonb_build_object('title', 'Enzola Manager', 'body', left(coalesce((select coalesce(nullif(p.nickname, ''), p.username) from profiles p where p.user_id = new.uid), 'Alguém'), 40) || ' entrou na liga ' || l.nome || '.', 'url', '#minigames/manager')
    from mg_ligas l where l.id = new.liga and l.dono <> new.uid;
  return null;
exception when others then return null; end $$;
drop trigger if exists mgl_entrou on public.mg_liga_gente;
create trigger mgl_entrou after insert on public.mg_liga_gente for each row execute function public.mgl_t_entrou();
create or replace function public.mgl_t_rodada() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into notifications(user_id, kind, payload) select g.uid, 'aviso', jsonb_build_object('title', 'Enzola Manager', 'body', case when new.rd = 0 then 'Começou uma nova temporada na liga ' else 'Rodada ' || new.rd || ' jogada na liga ' end || new.nome || '.', 'url', '#minigames/manager')
    from mg_liga_gente g where g.liga = new.id and g.uid is distinct from auth.uid() and not exists (select 1 from notifications n where n.user_id = g.uid and n.kind = 'aviso' and n.read_at is null and n.payload->>'url' = '#minigames/manager' and n.payload->>'body' not like '% entrou na liga %' and n.created_at > now() - interval '1 day');
  return null;
exception when others then return null; end $$;
drop trigger if exists mgl_rodada on public.mg_ligas;
create trigger mgl_rodada after update on public.mg_ligas for each row when (old.rd is distinct from new.rd) execute function public.mgl_t_rodada();

-- às 20h avisa quem está em liga diária que a rodada saiu (ela é jogada quando o primeiro abre)
create or replace function public.mgl_avisa() returns void language plpgsql security definer set search_path = public as $$
begin
  insert into notifications(user_id, kind, payload) select g.uid, 'aviso', jsonb_build_object('title', 'Enzola Manager', 'body', 'São 20h! A rodada da liga ' || min(l.nome) || ' saiu. Veja como foi seu jogo.', 'url', '#minigames/manager')
    from mg_ligas l join mg_liga_gente g on g.liga = l.id where l.prazo = 20 and l.venc <= now() and l.atual > now() - interval '7 days' and jsonb_path_exists(l.z, '$.H.*.u ? (@ == $u)', jsonb_build_object('u', g.uid::text)) group by g.uid;
end $$;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.schedule('enzola-manager-20h', '0 23 * * *', 'select public.mgl_avisa()'); end if;   -- 23h UTC = 20h em Brasília
end $$;

revoke all on function public.mgl_t_entrou(), public.mgl_t_rodada(), public.mgl_avisa(), public.mgl_venc(int, timestamptz), public.mgl_json(public.mg_ligas, boolean), public.mgl_ok(jsonb) from public, anon, authenticated;
revoke all on function public.mgl_cria(text, jsonb, int), public.mgl_minhas(), public.mgl_ve(uuid, int), public.mgl_entra(text), public.mgl_salva(uuid, int, jsonb), public.mgl_prazo(uuid, int), public.mgl_sai(uuid, uuid) from public, anon;
grant execute on function public.mgl_cria(text, jsonb, int), public.mgl_minhas(), public.mgl_ve(uuid, int), public.mgl_entra(text), public.mgl_salva(uuid, int, jsonb), public.mgl_prazo(uuid, int), public.mgl_sai(uuid, uuid) to authenticated;
