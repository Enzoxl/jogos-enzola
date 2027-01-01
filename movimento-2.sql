-- =====================================================================
-- Jogos Enzola — Bloco I, parte 2: missão do Movimento, vantagens de membro, mural, Enzola Day, 13/09 e presente de aniversário
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. (Precisa do movimento.sql, que já está no ar.)
-- =====================================================================

-- é membro oficial? (inscrição ligada à conta, com a etiqueta ligada)
create or replace function public.mov_ok(u uuid) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists (select 1 from mov_inscricoes where uid = u and not oculta) $$;
-- partidas que deram moedas de uma pessoa a partir de um dia
create or replace function public.mov_part(u uuid, d date, o text default 'n') returns integer language sql stable security definer set search_path to 'public' as $$
  select case o when 'j' then count(distinct source) when 'd' then count(distinct day) else count(*) end::int from wallet_log where user_id = u and kind = 'earn' and day >= d and coalesce(source, '') not in ('missao', 'destaque', 'palpite', 'ideia') $$;

-- 1) missão do mês (todos os membros juntos) e missão da semana (cada membro)
create or replace function public.mov_missao() returns jsonb language sql stable security definer set search_path to 'public' as $$
  with m as (select date_trunc('month', public.w_today()::timestamp)::date as d), g as (select distinct uid from mov_inscricoes where uid is not null and not oculta),
    p as (select count(*)::int as v from wallet_log l join g on g.uid = l.user_id cross join m where l.kind = 'earn' and l.day >= m.d and coalesce(l.source, '') not in ('missao', 'destaque', 'palpite', 'ideia')), t as (select greatest(100, least(3000, count(*)::int * 30)) as m, count(*)::int as n from g)
  select jsonb_build_object('v', p.v, 'm', t.m, 'n', t.n) from p, t $$;
create or replace function public.mov_semana(u uuid) returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare s date := date_trunc('week', public.w_today()::timestamp)::date; k int := ((date_trunc('week', public.w_today()::timestamp)::date - date '2027-01-04') / 7) % 3; m int;
begin
  if k < 0 then k := k + 3; end if; m := (array[15, 6, 4])[k + 1];
  return jsonb_build_object('k', k, 'm', m, 'v', least(m, public.mov_part(u, s, (array['n', 'j', 'd'])[k + 1])));
end $$;
-- o que a área do membro mostra
create or replace function public.mov_area() returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare v_uid uuid := auth.uid(); m date := date_trunc('month', public.w_today()::timestamp)::date; s date := date_trunc('week', public.w_today()::timestamp)::date; y text := to_char(public.w_today(), 'YYYY');
begin
  if v_uid is null then return jsonb_build_object('missao', public.mov_missao()); end if;
  return jsonb_build_object('missao', public.mov_missao() || jsonb_build_object('eu', public.mov_part(v_uid, m)), 'semana', case when public.mov_ok(v_uid) then public.mov_semana(v_uid) end, 'hoje', public.mov_part(v_uid, public.w_today()),
    'eu', (select jsonb_build_object('n', i.n, 'nome', i.nome, 'cargo', i.cargo, 'em', i.em) from mov_inscricoes i where i.uid = v_uid and not i.oculta order by i.n limit 1),
    'moldura', coalesce((select w.skins ? 'm-movimento' from wallets w where w.user_id = v_uid), false),
    'pego', (select coalesce(jsonb_agg(ref), '[]'::jsonb) from wallet_log l where l.user_id = v_uid and l.kind = 'mov' and ref in ('missao-' || to_char(m, 'YYYY-MM'), 'semana-' || s, 'velas-' || y, 'selo-' || y)));
end $$;

-- resgatar: missao, semana, moldura, velas (Enzola Day) ou selo (quiz de 13/09; p_n = acertos)
create or replace function public.mov_premio(p_tipo text, p_n integer default 0) returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid := auth.uid(); h date := public.w_today(); m date := date_trunc('month', h::timestamp)::date; s date := date_trunc('week', h::timestamp)::date; d jsonb; moedas int := 0; bau text; chave text; y int := extract(year from h);
begin
  if v_uid is null or eh_convidado(v_uid) then raise exception 'Entre com a sua conta' using errcode = 'P0001'; end if;
  if p_tipo in ('missao', 'semana', 'moldura') and not public.mov_ok(v_uid) then raise exception 'Só para membros oficiais do Movimento' using errcode = 'P0001'; end if;
  if p_tipo = 'missao' then d := public.mov_missao(); if (d ->> 'v')::int < (d ->> 'm')::int then raise exception 'O Movimento ainda não chegou na meta' using errcode = 'P0001'; end if;
    if public.mov_part(v_uid, m) < 10 then raise exception 'Jogue pelo menos 10 partidas no mês para resgatar' using errcode = 'P0001'; end if; moedas := 100; bau := 'raro'; chave := 'missao-' || to_char(m, 'YYYY-MM');
  elsif p_tipo = 'semana' then d := public.mov_semana(v_uid); if (d ->> 'v')::int < (d ->> 'm')::int then raise exception 'A missão da semana ainda não terminou' using errcode = 'P0001'; end if; moedas := 50; bau := 'comum'; chave := 'semana-' || s;
  elsif p_tipo = 'moldura' then chave := 'moldura';
  elsif p_tipo = 'velas' then if h not in (make_date(y, 11, 9), make_date(y, 11, 10)) then raise exception 'Esse desafio só vale no Enzola Day' using errcode = 'P0001'; end if;
    if (select count(*) from wallet_log l where l.user_id = v_uid and l.kind = 'earn' and l.day = make_date(y, 11, 9) and coalesce(l.source, '') not in ('missao', 'destaque', 'palpite', 'ideia')) < 9 then raise exception 'Ainda faltam velas para acender' using errcode = 'P0001'; end if; moedas := 99; bau := 'epico'; chave := 'velas-' || y;
  elsif p_tipo = 'selo' then if h not between make_date(y, 9, 13) and make_date(y, 9, 15) then raise exception 'O quiz do aniversário já acabou' using errcode = 'P0001'; end if;
    if coalesce(p_n, 0) < 7 then raise exception 'Acerte pelo menos 7 de 10' using errcode = 'P0001'; end if; moedas := 80; bau := 'raro'; chave := 'selo-' || y;
  else raise exception 'Prêmio inválido' using errcode = 'P0001'; end if;
  perform public.w_lock(v_uid);
  if exists (select 1 from wallet_log l where l.user_id = v_uid and l.kind = 'mov' and l.ref = chave) then raise exception 'Você já pegou esse prêmio' using errcode = 'P0001'; end if;
  insert into wallet_log (user_id, kind, source, coins, item, ref) values (v_uid, 'mov', 'movimento', moedas, bau, chave);
  update wallets w set coins = coins + moedas, chests = case when bau is null then chests else public.w_inc(chests, bau, 1) end, skins = case when p_tipo = 'moldura' then skins || '{"m-movimento": true}'::jsonb else skins end, updated_at = now() where w.user_id = v_uid;
  return public.w_json(v_uid);
end $$;
-- selos de aniversário do Movimento que cada pessoa tem (aparecem no perfil)
create or replace function public.mov_selos(ids uuid[]) returns table (user_id uuid, anos int[]) language sql stable security definer set search_path to 'public' as $$
  select l.user_id, array_agg(substr(l.ref, 6)::int order by l.ref) from wallet_log l where auth.uid() is not null and l.user_id = any(ids[1:200]) and l.kind = 'mov' and l.ref like 'selo-%' group by l.user_id $$;

-- 2) mural: recados dos membros (ev nulo) e parabéns do Enzola Day (ev = enzoladay-ANO)
create table if not exists public.mov_mural (id bigint generated always as identity primary key, uid uuid not null references auth.users(id) on delete cascade, texto text not null check (char_length(texto) between 2 and 160), ev text, em timestamptz not null default now(), dia date not null default public.w_today(), oculto boolean not null default false);
create unique index if not exists mov_mural_um on public.mov_mural (uid, ev) where ev is not null;
create index if not exists mov_mural_em on public.mov_mural (em desc);
create table if not exists public.mov_mural_den (id bigint not null references public.mov_mural(id) on delete cascade, uid uuid not null references auth.users(id) on delete cascade, primary key (id, uid));
alter table public.mov_mural enable row level security; alter table public.mov_mural_den enable row level security;
revoke all on public.mov_mural, public.mov_mural_den from anon, authenticated;
create or replace function public.mov_mural_lista(p_ev text default null) returns jsonb language sql stable security definer set search_path to 'public' as $$
  select case when auth.uid() is null then '[]'::jsonb else coalesce((select jsonb_agg(x) from (select r.id, r.texto, r.em, r.oculto, coalesce(nullif(p.nickname, ''), p.username) as nome, p.avatar, r.uid = auth.uid() as meu, (r.uid = auth.uid() or public.is_site_admin()) as apaga, (select i.cargo from mov_inscricoes i where i.uid = r.uid and not i.oculta order by i.n limit 1) as cargo
    from mov_mural r join profiles p on p.user_id = r.uid where r.ev is not distinct from p_ev and (not r.oculto or r.uid = auth.uid() or public.is_site_admin()) order by r.em desc limit 60) x), '[]'::jsonb) end $$;
create or replace function public.mov_recado(p_texto text, p_ev text default null) returns void language plpgsql security definer set search_path to 'public' as $$
declare v_uid uuid := auth.uid(); t text := trim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g')); h date := public.w_today();
begin
  if v_uid is null or eh_convidado(v_uid) then raise exception 'Entre com a sua conta' using errcode = 'P0001'; end if;
  if char_length(t) < 2 or char_length(t) > 160 then raise exception 'O recado precisa ter de 2 a 160 letras' using errcode = 'P0001'; end if;
  if t ~* '(https?://|www\.)' then raise exception 'O mural não aceita links' using errcode = 'P0001'; end if;
  if hate_text(t) then raise exception 'Esse recado não combina com o Movimento' using errcode = 'P0001'; end if;
  if p_ev is null then
    if not public.mov_ok(v_uid) then raise exception 'O mural é dos membros oficiais' using errcode = 'P0001'; end if;
    if exists (select 1 from mov_mural r where r.uid = v_uid and r.ev is null and r.dia = h) then raise exception 'Um recado por dia. Volte amanhã' using errcode = 'P0001'; end if;
  elsif p_ev <> 'enzoladay-' || to_char(h, 'YYYY') or to_char(h, 'MMDD') not between '1108' and '1111' then raise exception 'O mural de parabéns abre no Enzola Day' using errcode = 'P0001';
  elsif exists (select 1 from mov_mural r where r.uid = v_uid and r.ev = p_ev) then raise exception 'Você já deu os parabéns' using errcode = 'P0001'; end if;
  insert into mov_mural (uid, texto, ev) values (v_uid, t, p_ev);
end $$;
create or replace function public.mov_recado_apaga(p_id bigint) returns void language sql security definer set search_path to 'public' as $$ delete from mov_mural where id = p_id and (uid = auth.uid() or public.is_site_admin()) $$;
-- denúncia: avisa o administrador; com 3, o recado some até ele decidir
create or replace function public.mov_recado_denuncia(p_id bigint) returns void language plpgsql security definer set search_path to 'public' as $$
declare n int; t text;
begin
  if auth.uid() is null or not exists (select 1 from mov_mural where id = p_id) then return; end if;
  insert into mov_mural_den values (p_id, auth.uid()) on conflict do nothing; if not found then return; end if;
  select count(*) into n from mov_mural_den where id = p_id; if n >= 3 then update mov_mural set oculto = true where id = p_id; end if;
  select texto into t from mov_mural where id = p_id;
  if n in (1, 3) then begin insert into notifications (user_id, kind, payload) select a.user_id, 'aviso', jsonb_build_object('title', 'Mural do Movimento', 'body', 'Recado denunciado: ' || t, 'url', '#movimento/mural') from admins a; exception when others then null; end; end if;
end $$;

-- 3) Enzola Day: moedas e limites em dobro em 9/11
create or replace function public.w_bonus(p_dia date default null) returns integer language sql stable set search_path to 'public' as $$
  select case when extract(isodow from d) in (6, 7) and extract(day from d - (extract(isodow from d)::int - 6)) <= 7 or to_char(d, 'MMDD') = '1109' then 2 else 1 end from (select coalesce(p_dia, public.w_today()) as d) x $$;
do $$ declare d text := pg_get_functiondef('public.w_feriado(date)'::regprocedure); begin
  if position('1109' in d) = 0 then if position('when ''1115''' in d) = 0 then raise exception 'w_feriado diferente do esperado. Me avise antes de continuar.'; end if; execute replace(d, 'when ''1115''', 'when ''1109'' then ''Enzola Day'' when ''1115'''); end if; end $$;

-- 4) retrospectiva do Movimento: os últimos 12 meses em números
create or replace function public.mov_retro() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select case when auth.uid() is null then null else jsonb_build_object('partidas', (select count(*) from wallet_log where kind = 'earn' and day > public.w_today() - 365), 'baus', (select count(*) from wallet_log where kind = 'open' and day > public.w_today() - 365),
    'jogo', (select source from wallet_log where kind = 'earn' and day > public.w_today() - 365 and coalesce(source, '') not in ('missao', 'destaque', 'palpite', 'ideia', 'arcade', 'estudo') group by source order by count(*) desc, source limit 1),
    'membros', (select count(*) from mov_inscricoes where em > now() - interval '365 days'), 'posts', (select count(*) from posts where created_at > now() - interval '365 days'), 'eu', (select count(*) from wallet_log where user_id = auth.uid() and kind = 'earn' and day > public.w_today() - 365)) end $$;

-- 5) aniversário de cada pessoa: presente uma vez por ano (a data trava depois dele) e parabéns dos amigos
create table if not exists public.niver_premio (user_id uuid primary key references auth.users(id) on delete cascade, ultimo date not null);
create table if not exists public.niver_parabens (dono uuid not null references auth.users(id) on delete cascade, quem uuid not null references auth.users(id) on delete cascade, ano int not null, primary key (dono, quem, ano));
alter table public.niver_premio enable row level security; alter table public.niver_parabens enable row level security;
revoke all on public.niver_premio, public.niver_parabens from anon, authenticated;
-- 29/02 comemora em 28/02 nos anos que não têm o dia
create or replace function public.niver_hoje(b text) returns boolean language sql stable set search_path to 'public' as $$
  select b is not null and (b = to_char(public.w_today(), 'MM-DD') or (b = '02-29' and to_char(public.w_today(), 'MM-DD') = '02-28' and to_char(public.w_today() + 1, 'MM-DD') = '03-01')) $$;
create or replace function public.niver_resgata() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); b text; u date;
begin
  if uid is null or eh_convidado(uid) then raise exception 'Entre com a sua conta' using errcode = 'P0001'; end if;
  select birthday into b from profiles where user_id = uid; if not public.niver_hoje(b) then raise exception 'O presente só aparece no dia do seu aniversário' using errcode = 'P0001'; end if;
  perform public.w_lock(uid); select ultimo into u from niver_premio where user_id = uid; if u > public.w_today() - 300 then raise exception 'Você já abriu o presente deste ano' using errcode = 'P0001'; end if;
  insert into niver_premio values (uid, public.w_today()) on conflict (user_id) do update set ultimo = excluded.ultimo;
  insert into wallet_log (user_id, kind, source, coins, item, ref) values (uid, 'mov', 'niver', 200, 'epico', 'niver-' || to_char(public.w_today(), 'YYYY'));
  update wallets set coins = coins + 200, chests = public.w_inc(chests, 'epico', 1), updated_at = now() where user_id = uid; return public.w_json(uid);
end $$;
create or replace function public.niver_trava() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin if new.birthday is distinct from old.birthday and exists (select 1 from niver_premio where user_id = new.user_id) then new.birthday := old.birthday; end if; return new; end $$;
drop trigger if exists niver_trava on public.profiles;
create trigger niver_trava before update on public.profiles for each row execute function public.niver_trava();
create or replace function public.niver_parabeniza(p_uid uuid) returns boolean language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); nm text;
begin
  if uid is null or uid = p_uid or not public.is_friend(uid, p_uid) then raise exception 'Só dá para parabenizar amigos' using errcode = 'P0001'; end if;
  if not public.niver_hoje((select birthday from profiles where user_id = p_uid)) then raise exception 'O aniversário não é hoje' using errcode = 'P0001'; end if;
  insert into niver_parabens values (p_uid, uid, extract(year from public.w_today())::int) on conflict do nothing; if not found then return false; end if;
  select coalesce(nullif(nickname, ''), username) into nm from profiles where user_id = uid;
  insert into notifications (user_id, actor, kind, payload) values (p_uid, uid, 'aviso', jsonb_build_object('title', 'Feliz aniversário!', 'body', nm || ' te deu os parabéns.', 'url', '#amigo/' || uid)); return true;
end $$;
-- todo dia às 8h: avisa os amigos de quem faz aniversário
create or replace function public.niver_avisa() returns integer language plpgsql security definer set search_path to 'public' as $$
declare n int;
begin
  insert into notifications (user_id, actor, kind, payload) select case when f.requester = p.user_id then f.addressee else f.requester end, p.user_id, 'aviso', jsonb_build_object('title', 'Aniversário', 'body', coalesce(nullif(p.nickname, ''), p.username) || ' faz aniversário hoje. Dê os parabéns!', 'url', '#amigo/' || p.user_id)
    from profiles p join friendships f on f.status = 'accepted' and p.user_id in (f.requester, f.addressee) where public.niver_hoje(p.birthday) and not eh_convidado(p.user_id);
  get diagnostics n = row_count; return n;
end $$;
do $$ begin if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.schedule('enzola-aniversarios', '0 11 * * *', 'select public.niver_avisa()'); end if; end $$;   -- 11h UTC = 8h em Brasília

revoke all on function public.mov_ok(uuid), public.mov_part(uuid, date, text), public.mov_missao(), public.mov_semana(uuid), public.niver_hoje(text), public.niver_trava(), public.niver_avisa() from public, anon, authenticated;
revoke all on function public.mov_area() from public; grant execute on function public.mov_area() to anon, authenticated;
revoke all on function public.mov_premio(text, integer), public.mov_selos(uuid[]), public.mov_mural_lista(text), public.mov_recado(text, text), public.mov_recado_apaga(bigint), public.mov_recado_denuncia(bigint), public.mov_retro(), public.niver_resgata(), public.niver_parabeniza(uuid) from public, anon;
grant execute on function public.mov_premio(text, integer), public.mov_selos(uuid[]), public.mov_mural_lista(text), public.mov_recado(text, text), public.mov_recado_apaga(bigint), public.mov_recado_denuncia(bigint), public.mov_retro(), public.niver_resgata(), public.niver_parabeniza(uuid) to authenticated;
notify pgrst, 'reload schema';
select 'Pronto: Movimento e aniversários' as resultado;
