-- =====================================================================
-- Jogos Enzola — Arcade, parte 4: Enzola Furioso (refeito) e Enzola Car (pistas, tempo e fantasmas)
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Rode depois do moedas.sql.
-- =====================================================================
-- 1) moedas: até 20 por partida e 60 por dia em cada jogo
insert into public.earn_rules (source, per_call, per_day) values ('angry', 20, 60), ('car', 20, 60)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

-- 2) missões dos dois jogos, recorde maior no Furioso (40 fases) e tempos do Car
do $$
declare d text;
begin
  select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
  if position('''angry''' in d) = 0 then
    if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado. Rode o arcade.sql e tente de novo.'; end if;
    execute replace(d, ',''dia'')', ',''angry'',''car'',''dia'')');
  end if;
  select pg_get_functiondef('public.score_submit(text,integer,boolean)'::regprocedure) into d;
  if position('when ''angry'' then 1000000' in d) > 0 then execute replace(d, 'when ''angry'' then 1000000', 'when ''angry'' then 6000000'); end if;
end $$;

-- 3) fantasmas do Enzola Car: o melhor tempo de cada pessoa em cada pista, visível para os amigos
create table if not exists public.car_fantasmas (
  user_id uuid not null references auth.users(id) on delete cascade, pista text not null, tempo integer not null check (tempo between 1500 and 60000),
  d jsonb not null, updated_at timestamptz not null default now(), primary key (user_id, pista)
);
alter table public.car_fantasmas enable row level security;
drop policy if exists "fantasmas: ver" on public.car_fantasmas;
create policy "fantasmas: ver" on public.car_fantasmas for select to authenticated using (user_id = (select auth.uid()) or public.is_friend((select auth.uid()), user_id));
revoke all on public.car_fantasmas from anon, authenticated;
grant select on public.car_fantasmas to authenticated;

create or replace function public.car_fantasma(p_pista text, p_tempo integer, p_d jsonb) returns void
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Entre na sua conta'; end if;
  if p_pista not in ('savana','neve','deserto','cidade','vulcao','lua') then raise exception 'Pista inválida'; end if;
  if p_tempo is null or p_tempo < 1500 or p_tempo > 60000 then raise exception 'Tempo inválido'; end if;
  if jsonb_typeof(p_d) <> 'array' or jsonb_array_length(p_d) > 3600 or pg_column_size(p_d) > 60000 then raise exception 'Percurso inválido'; end if;
  insert into public.car_fantasmas (user_id, pista, tempo, d) values (uid, p_pista, p_tempo, p_d)
  on conflict (user_id, pista) do update set tempo = excluded.tempo, d = excluded.d, updated_at = now() where excluded.tempo < car_fantasmas.tempo;
end $$;
revoke all on function public.car_fantasma(text, integer, jsonb) from public, anon;
grant execute on function public.car_fantasma(text, integer, jsonb) to authenticated;
notify pgrst, 'reload schema';
