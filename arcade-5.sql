-- =====================================================================
-- Jogos Enzola — Arcade, parte 5: missões do Prefeito, do Presidente, do Lava-Jato e da Casa do Enzola
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Rode depois do arcade.sql e do arcade-4.sql.
-- =====================================================================
do $$
declare d text; j text;
begin
  foreach j in array array['cidade','eleicao','lavajato','casa'] loop
    select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
    if position(quote_literal(j) in d) = 0 then
      if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado. Rode o arcade.sql e tente de novo.'; end if;
      execute replace(d, ',''dia'')', ',' || quote_literal(j) || ',''dia'')');
    end if;
  end loop;
end $$;
notify pgrst, 'reload schema';
