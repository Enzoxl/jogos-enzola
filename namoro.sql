-- =====================================================================
-- Jogos Enzola — Conquiste o Enzola (moedas, missões e recorde) + skin Tigre Pensativo
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Rode depois do moedas.sql.
-- =====================================================================
-- 1) skin nova na loja
insert into public.shop_skins (id, price, buyable) values ('tigre', 1500, true)
on conflict (id) do update set price = excluded.price, buyable = excluded.buyable;

-- 2) moedas do jogo: até 40 por partida e 60 por dia
insert into public.earn_rules (source, per_call, per_day) values ('namoro', 40, 60)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

-- 3) aceita as missões e o recorde do jogo novo (o resto das funções continua igual)
do $$
declare d text;
begin
  select pg_get_functiondef('public.arcade_reward(text,text,integer)'::regprocedure) into d;
  if position('''namoro''' in d) = 0 then
    if position(',''dia'')' in d) = 0 then raise exception 'A função arcade_reward está diferente do esperado. Rode o arcade.sql e tente de novo.'; end if;
    execute replace(d, ',''dia'')', ',''namoro'',''dia'')');
  end if;
  select pg_get_functiondef('public.score_submit(text,integer,boolean)'::regprocedure) into d;
  if position('when ''namoro''' in d) = 0 then
    if position('when ''torre'' then' in d) = 0 then raise exception 'A função score_submit está diferente do esperado. Rode o arcade.sql e tente de novo.'; end if;
    execute replace(d, 'when ''torre'' then', 'when ''namoro'' then 4000 when ''torre'' then');
  end if;
end $$;
notify pgrst, 'reload schema';
