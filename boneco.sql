-- =====================================================================
-- Jogos Enzola — Boneco de Pancada: moedas, missões e recorde
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Rode depois do moedas.sql.
-- =====================================================================
insert into public.earn_rules (source, per_call, per_day) values ('boneco', 40, 60)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

-- aceita as missões e o recorde do jogo novo (o resto das funções continua igual)
do $$
declare d text;
begin
  select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
  if position('''boneco''' in d) = 0 then
    if position('''race'',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado. Rode o arcade.sql e tente de novo.'; end if;
    execute replace(d, '''race'',''dia'')', '''race'',''boneco'',''dia'')');
  end if;
  select pg_get_functiondef('public.score_submit(text,integer,boolean)'::regprocedure) into d;
  if position('when ''boneco''' in d) = 0 then execute replace(d, 'when ''torre'' then', 'when ''boneco'' then 60000 when ''torre'' then'); end if;
end $$;
notify pgrst, 'reload schema';
