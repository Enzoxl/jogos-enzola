-- =====================================================================
-- Jogos Enzola — jogos em grupo: missões, ranking e moedas de Stop, Termo Duelo, Desenha & Adivinha e Bingo
-- (os dois últimos ganham missões e ranking na próxima atualização; este arquivo já deixa tudo pronto)
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================
do $$
declare d text; r record;
begin
  for r in select * from (values ('stop', 1000), ('termo-duelo', 1000), ('draw', 1000), ('bingo', 1000)) x(jogo, teto) loop
    -- missões valem moedas
    select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
    if position(quote_literal(r.jogo) in d) = 0 then
      if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado. Me avise antes de continuar.'; end if;
      execute replace(d, ',''dia'')', ',' || quote_literal(r.jogo) || ',''dia'')');
    end if;
    -- ranking: o maior número de pontos possível em uma partida
    select pg_get_functiondef('public.score_submit(text,integer,boolean)'::regprocedure) into d;
    if position('when ' || quote_literal(r.jogo) || ' then' in d) = 0 then
      if position('when ''flappy'' then' in d) = 0 then raise exception 'A função score_submit está diferente do esperado. Me avise antes de continuar.'; end if;
      execute replace(d, 'when ''flappy'' then', 'when ' || quote_literal(r.jogo) || ' then ' || r.teto || ' when ''flappy'' then');
    end if;
  end loop;
end $$;
-- moedas por partida e por dia
insert into public.earn_rules (source, per_call, per_day, livre) values ('draw', 20, 60, false), ('bingo', 15, 60, false) on conflict (source) do nothing;
notify pgrst, 'reload schema';
select 'Pronto: jogos em grupo' as resultado;
