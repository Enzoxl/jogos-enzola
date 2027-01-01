-- =====================================================================
-- Jogos Enzola — Enzola Manager: missões e ranking pela melhor temporada
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================
do $$
declare d text;
begin
  -- missões valem moedas
  select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
  if position('''manager''' in d) = 0 then
    if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado. Rode o arcade.sql e tente de novo.'; end if;
    execute replace(d, ',''dia'')', ',''manager'',''dia'')');
  end if;
  -- ranking: antes somava pontos para sempre; agora vale a melhor temporada (no máximo 400). O ranking antigo é zerado uma vez só
  select pg_get_functiondef('public.score_submit(text,integer,boolean)'::regprocedure) into d;
  if position('when ''manager'' then' in d) = 0 then
    if position('when ''flappy'' then' in d) = 0 then raise exception 'A função score_submit está diferente do esperado. Me avise antes de continuar.'; end if;
    execute replace(d, 'when ''flappy'' then', 'when ''manager'' then 400 when ''flappy'' then');
    delete from public.game_scores where game = 'manager';
  end if;
end $$;
notify pgrst, 'reload schema';
select 'Pronto: Enzola Manager atualizado' as resultado;
