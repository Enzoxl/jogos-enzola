-- =====================================================================
-- Jogos Enzola — Bloco I, parte 1: metas do grupo (temporada do mês, desafio da semana, ofensiva, ranking) e perfil (título, vitrine, estatísticas)
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================

-- o dono decide se o grupo aparece no ranking entre grupos (começa desligado)
alter table public.groups add column if not exists ranking boolean not null default false;
create index if not exists group_activity_dia on public.group_activity (group_id, day);

-- segunda-feira da semana de hoje (horário de Brasília)
create or replace function public.g_semana() returns date language sql stable set search_path to 'public' as $$ select date_trunc('week', public.w_today()::timestamp)::date $$;

-- desafio da semana: muda toda segunda. Devolve o tipo, a meta e quanto o grupo já fez
create or replace function public.g_desafio(gid uuid) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare s date := public.g_semana(); k int; n int; v int := 0; m int;
begin
  k := ((s - date '2027-01-04') / 7) % 5; if k < 0 then k := k + 5; end if;
  select count(*) into n from group_members where group_id = gid;
  if k = 0 then m := 40; select count(*) into v from wallet_log l join group_members g on g.user_id = l.user_id and g.group_id = gid where l.kind = 'earn' and l.day >= s;
  elsif k = 1 then m := greatest(2, least(5, n)); select coalesce(max(c), 0) into v from (select count(*) c from group_activity where group_id = gid and day >= s and points > 0 group by day) x;
  elsif k = 2 then m := 800; select coalesce(sum(points), 0) into v from group_activity where group_id = gid and day >= s;
  elsif k = 3 then m := 12; select count(distinct l.source) into v from wallet_log l join group_members g on g.user_id = l.user_id and g.group_id = gid where l.kind = 'earn' and l.day >= s;
  else m := 5; select count(*) into v from (select day from group_activity where group_id = gid and day >= s and points > 0 group by day having count(*) >= 2) x; end if;
  return jsonb_build_object('k', k, 'v', least(v, m), 'm', m);
end $$;

-- maior ofensiva e ofensiva de agora (dias seguidos com 2 pessoas ou mais)
create or replace function public.g_ofensiva(gid uuid) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  with d as (select day from group_activity where group_id = gid and points > 0 group by day having count(*) >= 2), i as (select day, day - (row_number() over (order by day))::int as g from d), s as (select count(*)::int as n, max(day) as fim from i group by g)
  select jsonb_build_object('maior', coalesce(max(n), 0), 'agora', coalesce(max(n) filter (where fim >= public.w_today() - 1), 0), 'hoje', coalesce(bool_or(fim = public.w_today()), false)) from s
$$;

-- tudo o que a tela de metas mostra, somado no banco, para cada grupo meu
create or replace function public.grupo_metas() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); s date := public.g_semana(); m date := date_trunc('month', public.w_today()::timestamp)::date;
begin
  if uid is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'total', a.t, 'mes', a.m, 'hoje_n', a.h, 'of', public.g_ofensiva(g.id), 'sem', public.g_desafio(g.id), 'gente', a.p)) from
    (select distinct group_id as id from group_members where user_id = uid) g cross join lateral
    (select coalesce(sum(t), 0)::int as t, coalesce(sum(mm), 0)::int as m, coalesce(count(*) filter (where hh > 0), 0)::int as h, coalesce(jsonb_agg(jsonb_build_object('u', user_id, 's', ss, 'm', mm) order by mm desc) filter (where mm > 0 or ss > 0), '[]'::jsonb) as p from
      (select user_id, sum(points) as t, coalesce(sum(points) filter (where day >= m), 0)::int as mm, coalesce(sum(points) filter (where day >= s), 0)::int as ss, coalesce(sum(points) filter (where day = public.w_today()), 0) as hh from group_activity where group_id = g.id group by user_id) x) a), '[]'::jsonb);
end $$;
-- o que eu já resgatei (vale uma vez por pessoa, mesmo em mais de um grupo)
create or replace function public.grupo_resgates() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(ref), '[]'::jsonb) from wallet_log where user_id = auth.uid() and kind = 'group' and (ref like 'of-%' or ref like 'mes-' || to_char(public.w_today(), 'YYYY-MM') || '-%' or ref = 'sem-' || public.g_semana())
$$;

-- resgatar: p_tipo = mes (0 a 3), sem (0) ou of (0 a 2)
create or replace function public.grupo_premio(gid uuid, p_tipo text, p_i integer default 0) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); m date := date_trunc('month', public.w_today()::timestamp)::date; s date := public.g_semana(); d jsonb; eu int; tot int; moedas int; bau text; chave text;
  tm int[] := array[500, 1500, 3000, 6000]; rm int[] := array[40, 80, 150, 300]; tf int[] := array[7, 30, 100]; rf int[] := array[50, 150, 500];
begin
  if uid is null or not public.is_group_member(gid, uid) then raise exception 'Você não está neste grupo' using errcode = 'P0001'; end if;
  if p_tipo = 'mes' and p_i between 0 and 3 then
    select coalesce(sum(points), 0), coalesce(sum(points) filter (where user_id = uid), 0) into tot, eu from group_activity where group_id = gid and day >= m;
    if tot < tm[p_i + 1] then raise exception 'O grupo ainda não chegou nessa meta' using errcode = 'P0001'; end if;
    if eu < 30 then raise exception 'Faça pelo menos 30 pontos no mês para resgatar' using errcode = 'P0001'; end if;
    moedas := rm[p_i + 1]; bau := case p_i when 2 then 'comum' when 3 then 'raro' end; chave := 'mes-' || to_char(m, 'YYYY-MM') || '-' || p_i;
  elsif p_tipo = 'sem' then
    d := public.g_desafio(gid); if (d ->> 'v')::int < (d ->> 'm')::int then raise exception 'O desafio ainda não terminou' using errcode = 'P0001'; end if;
    if not exists (select 1 from group_activity where group_id = gid and user_id = uid and day >= s and points > 0) then raise exception 'Jogue pelo menos uma vez na semana para resgatar' using errcode = 'P0001'; end if;
    moedas := 60; bau := 'comum'; chave := 'sem-' || s;
  elsif p_tipo = 'of' and p_i between 0 and 2 then
    if (public.g_ofensiva(gid) ->> 'maior')::int < tf[p_i + 1] then raise exception 'O grupo ainda não chegou nessa ofensiva' using errcode = 'P0001'; end if;
    if (select count(*) from group_activity where group_id = gid and user_id = uid and points > 0) < 3 then raise exception 'Jogue em pelo menos 3 dias para resgatar' using errcode = 'P0001'; end if;
    moedas := rf[p_i + 1]; bau := (array['comum', 'raro', 'epico'])[p_i + 1]; chave := 'of-' || tf[p_i + 1];
  else raise exception 'Prêmio inválido' using errcode = 'P0001'; end if;
  perform public.w_lock(uid);
  if exists (select 1 from wallet_log where user_id = uid and kind = 'group' and ref = chave) then raise exception 'Você já pegou esse prêmio' using errcode = 'P0001'; end if;
  insert into wallet_log (user_id, kind, source, coins, item, ref) values (uid, 'group', 'group', moedas, bau, chave);
  update wallets set coins = coins + moedas, chests = case when bau is null then chests else public.w_inc(chests, bau, 1) end, updated_at = now() where user_id = uid;
  return public.w_json(uid);
end $$;

-- ranking entre grupos: pontos do mês, só dos grupos em que o dono ligou a opção
create or replace function public.grupo_ranking() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); m date := date_trunc('month', public.w_today()::timestamp)::date;
begin
  if uid is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(x) from (select row_number() over (order by p.t desc, g.id) as pos, g.name as nome, g.photo as foto, p.t as pts, (select count(*) from group_members where group_id = g.id) as n, public.is_group_member(g.id, uid) as meu
    from groups g cross join lateral (select coalesce(sum(points), 0)::int as t from group_activity where group_id = g.id and day >= m) p where g.ranking and p.t > 0 order by p.t desc, g.id limit 20) x), '[]'::jsonb);
end $$;

-- perfil: título escolhido, vitrine e estatísticas. Só a própria pessoa e os amigos veem; o banco tira o que ela não tem de verdade
create or replace function public.perfil_extra(p_uid uuid) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); s jsonb; w record; t text; v jsonb := '[]'::jsonb; i text; c text; n int; fav text; dias int; seq int;
begin
  if uid is null or (p_uid <> uid and not public.is_friend(uid, p_uid)) then return null; end if;
  select settings -> 'vit' into s from profiles where user_id = p_uid; select album, skins into w from wallets where user_id = p_uid;
  t := s ->> 't'; if t is not null and not exists (select 1 from game_scores where user_id = p_uid and game = 'mis-' || t and score >= 12) then t := null; end if;
  if jsonb_typeof(s -> 'v') = 'array' then
    for i in select x from jsonb_array_elements_text(s -> 'v') x limit 6 loop
      c := substr(i, 3);
      if (i like 'f:%' and public.w_int(w.album -> c) > 0) or (i like 's:%' and w.skins ? c) or (i like 'm:%' and exists (select 1 from game_scores where user_id = p_uid and game = c))
        or (i = 'c:lingo' and w.skins ? 'ave') or (i = 'c:album' and w.skins ? 'colecionador') then v := v || to_jsonb(i); end if;
    end loop;
  end if;
  select count(*), count(distinct day) into n, dias from wallet_log where user_id = p_uid and kind = 'earn' and coalesce(source, '') not in ('missao', 'destaque', 'lingo_goal', 'palpite', 'ideia');
  select source into fav from wallet_log where user_id = p_uid and kind = 'earn' and coalesce(source, '') not in ('missao', 'destaque', 'lingo_goal', 'palpite', 'ideia', 'arcade') group by source order by count(*) desc, source limit 1;
  with d as (select distinct day from wallet_log where user_id = p_uid and kind = 'earn'), g as (select day - (row_number() over (order by day))::int as k from d) select coalesce(max(q), 0) into seq from (select count(*) q from g group by k) z;
  return jsonb_build_object('t', t, 'v', v, 'n', n, 'dias', dias, 'fav', fav, 'seq', seq, 'fotos', (select count(*) from jsonb_each(coalesce(w.album, '{}'::jsonb)) a join album_photos p on p.id = a.key where public.w_int(a.value) > 0));
end $$;

revoke all on function public.g_semana(), public.g_desafio(uuid), public.g_ofensiva(uuid) from public, anon, authenticated;
revoke all on function public.grupo_metas(), public.grupo_resgates(), public.grupo_premio(uuid, text, integer), public.grupo_ranking(), public.perfil_extra(uuid) from public, anon;
grant execute on function public.grupo_metas(), public.grupo_resgates(), public.grupo_premio(uuid, text, integer), public.grupo_ranking(), public.perfil_extra(uuid) to authenticated;
notify pgrst, 'reload schema';
select 'Pronto: metas do grupo e perfil' as resultado;
