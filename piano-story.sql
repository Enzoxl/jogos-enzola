-- =====================================================================
-- Jogos Enzola — Piano do Enzola e Enzola Story: missões, moedas e registro das histórias terminadas
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- Rode depois do arcade.sql, do piano.sql e do historias-skin.sql.
-- =====================================================================

-- 1) missões dos dois jogos valem moedas
do $$
declare d text; j text;
begin
  foreach j in array array['piano','story'] loop
    select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
    if position(quote_literal(j) in d) = 0 then
      if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado. Rode o arcade.sql e tente de novo.'; end if;
      execute replace(d, ',''dia'')', ',' || quote_literal(j) || ',''dia'')');
    end if;
  end loop;
end $$;

-- 2) moedas: 20 por história terminada pela primeira vez e até 40 por Maratona, no máximo 60 por dia
insert into public.earn_rules (source, per_call, per_day, livre) values ('piano', 40, 60, false), ('story', 40, 60, false) on conflict (source) do nothing;

-- 3) o servidor anota cada história terminada
create table if not exists public.story_done (
  user_id uuid not null references auth.users(id) on delete cascade,
  story text not null,
  stars smallint not null default 1,
  at timestamptz not null default now(),
  primary key (user_id, story)
);
alter table public.story_done enable row level security;
revoke all on public.story_done from anon, authenticated;   -- só as funções abaixo mexem aqui

create or replace function public.story_ids() returns text[] language sql immutable as $$
  select array['fim','fogo','dormir','festa','ferias','pesadelo','talk','dj','movimento','vivo','cinema','natal','balada','bola','emissora','cruzeiro','premio','pais','coma','casorio','natal2','ano'] $$;

-- quem já tinha terminado histórias continua com elas (só na primeira vez que este arquivo roda)
do $$
begin
  if not exists (select 1 from public.story_done) then
    insert into public.story_done (user_id, story, stars, at)
    select g.user_id, h.id, (g.data ->> h.id)::smallint, now() - interval '1 day'
      from public.game_saves g cross join unnest(public.story_ids()) h(id)
      where g.game = 'story' and g.data ->> h.id in ('1','2','3') and exists (select 1 from auth.users u where u.id = g.user_id)
    on conflict do nothing;
  end if;
end $$;

create or replace function public.story_feitas() returns text[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(story), '{}') from public.story_done where user_id = auth.uid() $$;

-- termina uma história: uma a cada 20 segundos, e só as que já estão liberadas (3 abertas, mais uma por história feita)
create or replace function public.story_fim(p_id text, p_est integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); pos integer := array_position(public.story_ids(), p_id); n integer; ult timestamptz;
begin
  if uid is null then raise exception 'Entre na sua conta'; end if;
  if pos is null or p_est is null or p_est not between 1 and 3 then raise exception 'História inválida'; end if;
  perform pg_advisory_xact_lock(hashtext('story:' || uid));
  if exists (select 1 from public.story_done where user_id = uid and story = p_id) then
    update public.story_done set stars = greatest(stars, p_est) where user_id = uid and story = p_id;
  else
    select count(*), max(at) into n, ult from public.story_done where user_id = uid;
    if ult > now() - interval '20 seconds' then raise exception 'Espere um pouco para registrar a próxima história'; end if;
    if pos > n + 3 then raise exception 'Esta história ainda não foi liberada'; end if;
    insert into public.story_done (user_id, story, stars) values (uid, p_id, p_est);
  end if;
  return jsonb_build_object('n', (select count(*) from public.story_done where user_id = uid));
end $$;
revoke all on function public.story_ids() from public, anon;
revoke all on function public.story_feitas() from public, anon;
revoke all on function public.story_fim(text, integer) from public, anon;
grant execute on function public.story_feitas() to authenticated;
grant execute on function public.story_fim(text, integer) to authenticated;

-- 4) a skin Enzola Cineasta passa a olhar o registro do servidor
do $mig$
declare d text := pg_get_functiondef('public.wallet_claim_skin(text)'::regprocedure); alvo text := '  elsif p_id = ''esportista'' then'; novo text; i integer; f integer; fecho text := 'g.data ->> h.id in (''1'',''2'',''3'');';
begin
  if position('story_done' in d) > 0 then return; end if;
  novo := $r$  elsif p_id = 'cineasta' then
    select count(*) = 22 into ok from public.story_done s where s.user_id = uid and s.story = any (public.story_ids());
$r$;
  i := position('  elsif p_id = ''cineasta'' then' in d);
  if i > 0 then
    f := position(fecho in substr(d, i));
    if f = 0 then return; end if;   -- função diferente do esperado: não mexe, e o resultado lá embaixo avisa
    d := substr(d, 1, i - 1) || novo || ltrim(substr(d, i + f - 1 + length(fecho)), E'\n');
  else
    if position(alvo in d) = 0 then return; end if;
    d := replace(d, alvo, novo || alvo);
  end if;
  execute d;
end $mig$;
insert into public.shop_skins (id, price, buyable) values ('cineasta', 0, false) on conflict (id) do nothing;

notify pgrst, 'reload schema';
select 'Pronto: Piano e Enzola Story atualizados' as resultado, (select count(distinct user_id) from public.story_done) as pessoas_com_historias,
  case when position('story_done' in pg_get_functiondef('public.wallet_claim_skin(text)'::regprocedure)) > 0 then 'sim' else 'não: me avise' end as skin_cineasta_protegida;
