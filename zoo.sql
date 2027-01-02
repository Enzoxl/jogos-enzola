-- Jogos Enzola — Zoológico do Enzola: moedas dos objetivos e prêmios de missão. Pode rodar mais de uma vez. Depende do arcade.sql.
insert into public.earn_rules (source, per_call, per_day, livre) values ('zoo', 30, 60, false) on conflict (source) do nothing;
do $$
declare d text;
begin
  select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
  if position('''zoo''' in d) = 0 then
    if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado.'; end if;
    execute replace(d, ',''dia'')', ',''zoo'',''dia'')');
  end if;
end $$;
notify pgrst, 'reload schema';
