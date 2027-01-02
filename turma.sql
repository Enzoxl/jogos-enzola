-- =====================================================================
-- Jogos Enzola — seis minigames da turma: moedas e prêmios de missão
-- Dança das Cadeiras, Dominó, Mesa do Mentiroso, 3 Pistas, Soletrando e Vôlei.
-- Pode rodar mais de uma vez. Depende do arcade.sql.
-- =====================================================================
insert into public.earn_rules (source, per_call, per_day, livre)
values ('cadeiras', 30, 60, false), ('domino', 30, 60, false), ('blefe', 30, 60, false), ('pistas', 30, 60, false), ('soletra', 30, 60, false), ('volei', 30, 60, false)
on conflict (source) do nothing;
do $$
declare d text; j text;
begin
  foreach j in array array['cadeiras','domino','blefe','pistas','soletra','volei'] loop
    select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
    if position(quote_literal(j) in d) = 0 then
      if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado.'; end if;
      execute replace(d, ',''dia'')', ',' || quote_literal(j) || ',''dia'')');
    end if;
  end loop;
end $$;
notify pgrst, 'reload schema';
