-- =====================================================================
-- Jogos Enzola — Arcade: missões, desafio do dia e moedas do Flappy
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================

-- 1) limites de moedas (por partida, por dia)
insert into public.earn_rules (source, per_call, per_day) values ('flappy', 30, 80), ('arcade', 20, 80)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

-- 2) recompensa de missão: cada missão paga uma vez só; passou do limite do dia, fica para o dia seguinte
create or replace function public.arcade_reward(p_game text, p_id text, p_coins integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); r public.earn_rules; used integer; amt integer; rf text; estado text := 'ok';
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if p_game is null or p_game not in ('flappy','runner','snake','torre','g2048','memory','puzzle','find','race','dia') then raise exception 'Jogo inválido'; end if;
  if p_id is null or p_id !~ '^[a-z0-9]{1,12}$' then raise exception 'Missão inválida'; end if;
  if p_game = 'dia' and p_id not in (to_char(public.w_today(), 'YYMMDD'), to_char(public.w_today() - 1, 'YYMMDD')) then
    return jsonb_build_object('got', 0, 'state', 'velho', 'wallet', public.w_json(uid));
  end if;
  perform public.w_lock(uid);
  select * into r from public.earn_rules where source = 'arcade';
  rf := 'arcade:' || p_game || ':' || p_id;
  amt := case when p_game = 'dia' then 15 when p_coins >= 20 then 20 when p_coins >= 10 then 10 else 5 end;
  if exists (select 1 from public.wallet_log where user_id = uid and kind = 'earn' and ref = rf) then amt := 0; estado := 'ja';
  elsif p_game <> 'dia' and (select count(*) from public.wallet_log where user_id = uid and kind = 'earn' and ref like 'arcade:' || p_game || ':%') >= 12 then amt := 0; estado := 'ja';
  else
    select coalesce(sum(coins), 0) into used from public.wallet_log where user_id = uid and day = public.w_today() and kind = 'earn' and source = 'arcade';
    if used + amt > r.per_day then amt := 0; estado := 'limite'; end if;
  end if;
  if amt > 0 then
    update public.wallets set coins = coins + amt, updated_at = now() where user_id = uid;
    insert into public.wallet_log (user_id, kind, source, coins, ref) values (uid, 'earn', 'arcade', amt, rf);
  end if;
  return jsonb_build_object('got', amt, 'state', estado, 'wallet', public.w_json(uid));
end $function$;
revoke all on function public.arcade_reward(text, text, integer) from public, anon;
grant execute on function public.arcade_reward(text, text, integer) to authenticated;

-- 3) recordes: igual ao que já existia, mais o desafio do dia ("d261226-flappy") e as missões feitas ("mis-flappy")
create or replace function public.score_submit(p_game text, p_score integer, p_low boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); cur integer; cap integer; g text := p_game;
begin
  if uid is null then raise exception 'Entre na sua conta'; end if;
  if p_game is null or p_game !~ '^[a-z0-9-]{2,20}$' then raise exception 'Jogo inválido'; end if;
  if p_game ~ '^d[0-9]{6}-' then
    if substr(p_game, 2, 6) not in (to_char(public.w_today(), 'YYMMDD'), to_char(public.w_today() - 1, 'YYMMDD')) then raise exception 'Esse desafio já acabou'; end if;
    g := substr(p_game, 9);
    delete from public.game_scores where user_id = uid and game ~ '^d[0-9]{6}-' and updated_at < now() - interval '8 days';
  end if;
  cap := case when p_game like 'mis-%' then 12 else case g when 'flappy' then 1000 when 'snake' then 600 when 'runner' then 50000 when 'g2048' then 500000
                     when 'torre' then 500 when 'angry' then 1000000 when 'car' then 20000 when 'cidade' then 100000
                     when 'eleicao' then 250 when 'eleicao-c' then 900 when 'elei-voto' then 1000 when 'elei-aprov' then 100
                     else 10000 end end;
  if p_score is null or p_score < 0 or p_score > cap then raise exception 'Pontuação inválida'; end if;
  select score into cur from public.game_scores where user_id = uid and game = p_game;
  if cur is null or (not p_low and p_score > cur) or (p_low and p_score < cur) then
    insert into public.game_scores (user_id, game, score, updated_at) values (uid, p_game, p_score, now())
    on conflict (user_id, game) do update set score = excluded.score, updated_at = now();
    return jsonb_build_object('best', true);
  end if;
  return jsonb_build_object('best', false);
end $function$;

-- 4) as moedas das missões não contam como "partida" nos eventos de temporada
create or replace function public.season_count(p_uid uuid, p_start date, p_end date)
returns integer language sql stable security definer set search_path to 'public' as $function$
  select greatest(
    (select count(*) from public.season_play_log where user_id = p_uid and day between p_start and p_end),
    (select count(*) from public.wallet_log where user_id = p_uid and kind = 'earn' and coins > 0 and day between p_start and p_end
       and source not in ('missao','eleicao-conq','destaque','palpite','arcade'))
  )::integer
$function$;

select 'Pronto: Arcade atualizado' as resultado;
