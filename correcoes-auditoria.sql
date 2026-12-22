-- Correções da auditoria de 22/12/2026. Pode rodar de novo quantas vezes quiser.
-- 1) Amizade: quem recebe o pedido só pode mudar o status (antes dava para trocar quem pediu e forjar amizade)
revoke all on public.friendships from anon;
revoke update on public.friendships from authenticated;
grant update (status) on public.friendships to authenticated;

-- 2) Ranking: limite por jogo mais perto do que dá para fazer de verdade
create or replace function public.score_submit(p_game text, p_score integer, p_low boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur integer; cap integer;
begin
  if uid is null then raise exception 'Entre na sua conta'; end if;
  if p_game is null or p_game !~ '^[a-z0-9-]{2,20}$' then raise exception 'Jogo inválido'; end if;
  cap := case p_game when 'flappy' then 1000 when 'snake' then 600 when 'runner' then 50000 when 'g2048' then 500000
                     when 'torre' then 500 when 'angry' then 1000000 when 'car' then 20000 when 'cidade' then 100000
                     when 'eleicao' then 250 when 'eleicao-c' then 900 when 'elei-voto' then 1000 when 'elei-aprov' then 100
                     else 10000 end;   -- jogo novo: acrescente aqui se passar de 10000
  if p_score is null or p_score < 0 or p_score > cap then raise exception 'Pontuação inválida'; end if;
  select score into cur from public.game_scores where user_id = uid and game = p_game;
  if cur is null or (not p_low and p_score > cur) or (p_low and p_score < cur) then
    insert into public.game_scores (user_id, game, score, updated_at) values (uid, p_game, p_score, now())
    on conflict (user_id, game) do update set score = excluded.score, updated_at = now();
    return jsonb_build_object('best', true);
  end if;
  return jsonb_build_object('best', false);
end $$;
revoke all on function public.score_submit(text, integer, boolean) from public, anon;
grant execute on function public.score_submit(text, integer, boolean) to authenticated;

-- 3) Pontos do grupo: no máximo 300 por pessoa por dia em cada grupo
create or replace function public.group_log(p_points integer) returns void
language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'America/Sao_Paulo')::date; p int := least(greatest(coalesce(p_points,0),0),100);
begin
  if auth.uid() is null or p = 0 then return; end if;
  insert into group_activity(group_id,user_id,day,points)
  select g.id, auth.uid(), d, p from groups g where public.is_group_member(g.id, auth.uid())
  on conflict (group_id,user_id,day) do update
    set points = greatest(group_activity.points, least(300, group_activity.points + excluded.points));
end $$;

-- 4) Perfis de outras pessoas: só as colunas que o site mostra. Aniversário, bio e favoritos só entre amigos.
create or replace function public.profiles_of(ids uuid[]) returns table
  (user_id uuid, username text, nickname text, avatar text, tag text, banner text, bio text, favorites jsonb, now_playing uuid, birthday text)
language sql stable security definer set search_path = public as $$
  select p.user_id, p.username, p.nickname, p.avatar, p.tag, p.banner,
         case when f.ok then p.bio end, case when f.ok then p.favorites else '[]'::jsonb end,
         case when f.ok then p.now_playing end, case when f.ok then p.birthday end
  from public.profiles p cross join lateral (select public.is_friend(auth.uid(), p.user_id) ok) f
  where auth.uid() is not null and p.user_id = any(ids[1:500]) and (f.ok or public.is_related(auth.uid(), p.user_id));
$$;
revoke all on function public.profiles_of(uuid[]) from public, anon;
grant execute on function public.profiles_of(uuid[]) to authenticated;

-- 5) Velocidade: auth.uid() calculado uma vez por consulta, e índices nas chaves estrangeiras
do $$
declare r record; q text; c text;
begin
  for r in select * from pg_policies where schemaname = 'public'
    and (coalesce(qual,'')||coalesce(with_check,'')) like '%auth.uid()%'
    and (coalesce(qual,'')||coalesce(with_check,'')) !~* 'select auth\.uid' loop
    q := replace(r.qual, 'auth.uid()', '(select auth.uid())'); c := replace(r.with_check, 'auth.uid()', '(select auth.uid())');
    execute format('alter policy %I on %I.%I', r.policyname, r.schemaname, r.tablename)
      || coalesce(' using (' || q || ')', '') || coalesce(' with check (' || c || ')', '');
  end loop;
  for r in select c2.conrelid::regclass::text t, a.attname n from pg_constraint c2
    join pg_attribute a on a.attrelid = c2.conrelid and a.attnum = c2.conkey[1]
    where c2.contype = 'f' and c2.connamespace = 'public'::regnamespace and not exists
      (select 1 from pg_index i where i.indrelid = c2.conrelid and i.indkey[0] = c2.conkey[1] and i.indpred is null) loop
    execute format('create index if not exists %I on %s (%I)', left(replace(r.t,'public.','')||'_'||r.n||'_fkidx', 63), r.t, r.n);
  end loop;
end $$;

-- 6) Mensagens e notificações: quem recebe só pode marcar como lida (antes dava para mudar o texto e o remetente)
revoke update on public.messages, public.notifications from anon, authenticated;
grant update (read_at) on public.messages to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- 7) Perfil dos outros só sai pela função profiles_of (o pedido pendente mostrava aniversário e configurações)
drop policy if exists prof_rel on public.profiles;

-- 8) E-mail interno das contas: de usuario@gmail.com para usuario@jogos-enzola.vercel.app.
--    A senha não muda. Rode só com o app.js novo no ar (ele entra com o domínio do site).
update auth.identities i set identity_data = i.identity_data || jsonb_build_object('email', split_part(u.email,'@',1)||'@jogos-enzola.vercel.app')
  from auth.users u where i.user_id = u.id and i.provider = 'email' and u.email like '%@gmail.com' and u.raw_user_meta_data->>'real_email' is null;
update auth.users set email = split_part(email,'@',1)||'@jogos-enzola.vercel.app',
  raw_user_meta_data = raw_user_meta_data || jsonb_build_object('email', split_part(email,'@',1)||'@jogos-enzola.vercel.app')
  where email like '%@gmail.com' and raw_user_meta_data->>'real_email' is null;

-- 9) Limpeza de arquivos do feed: sem permissão de leitura o Storage não apagava nada (e não avisava)
drop policy if exists social_ler_propria on storage.objects;
create policy social_ler_propria on storage.objects for select to authenticated
  using (bucket_id = 'social' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- diz se um arquivo da própria pasta ainda aparece em alguma tabela (post, story repostado, acervo, campeonato…)
create or replace function public.social_em_uso(p text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare t text; ok boolean;
begin
  if auth.uid() is null or p is null or split_part(p, '/', 1) <> auth.uid()::text or length(split_part(p, '/', 2)) < 10 then return true; end if;
  for t in select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
           and c.relname not like 'sp\_%' and c.relname not in ('notifications', 'reports', 'app_secrets') loop
    execute format('select exists (select 1 from public.%I x where position($1 in x::text) > 0)', t) into ok using p;
    if ok then return true; end if;
  end loop;
  return false;
end $$;
revoke all on function public.social_em_uso(text) from public, anon;
grant execute on function public.social_em_uso(text) to authenticated;

-- 10) Nome, foto e tag de qualquer pessoa do site para quem está logado (ranking geral, bolões e comentários mostravam "usuário").
--     Capa só para quem tem relação; bio, favoritos e aniversário continuam só entre amigos.
create or replace function public.profiles_of(ids uuid[]) returns table
  (user_id uuid, username text, nickname text, avatar text, tag text, banner text, bio text, favorites jsonb, now_playing uuid, birthday text)
language sql stable security definer set search_path = public as $$
  select p.user_id, p.username, p.nickname, p.avatar, p.tag,
         case when f.ok or public.is_related(auth.uid(), p.user_id) then p.banner end,
         case when f.ok then p.bio end, case when f.ok then p.favorites else '[]'::jsonb end,
         case when f.ok then p.now_playing end, case when f.ok then p.birthday end
  from public.profiles p cross join lateral (select public.is_friend(auth.uid(), p.user_id) ok) f
  where auth.uid() is not null and p.user_id = any(ids[1:500]);
$$;
revoke all on function public.profiles_of(uuid[]) from public, anon;
grant execute on function public.profiles_of(uuid[]) to authenticated;

-- 11) Funções de esportes e do evento: só para quem está logado
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in
    ('season_progress','sp_is_member','sp_league_create','sp_league_info','sp_league_join','sp_league_leave','sp_me','sp_my_leagues','sp_pick','sp_rank','sp_season_pick','sp_season_settle') loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;
