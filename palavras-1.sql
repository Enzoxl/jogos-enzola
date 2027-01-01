-- =====================================================================
-- Jogos Enzola — Palavras e aprender: missões e ranking dos Termos, Contexto, Enzolingo, Show, Árvore, Bichinho e Álbum
-- (os quatro últimos ganham as novidades na próxima atualização; este arquivo já deixa as missões prontas)
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================
do $$
declare d text; r record;
begin
  for r in select * from (values ('termo', 100000), ('contexto', 1000), ('lingo', 1000000), ('show', 1000), ('arvore', 100000), ('pet', 1000), ('album', 1000)) x(jogo, teto) loop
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
notify pgrst, 'reload schema';
select 'Pronto: palavras e aprender' as resultado;
