-- =====================================================================
-- Jogos Enzola — Arcade, parte 2: moedas do Jogo da Memória
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- (Torre, 2048 e as missões já funcionam com o arcade.sql, que vocês rodaram na parte 1.)
-- =====================================================================
insert into public.earn_rules (source, per_call, per_day) values ('memory', 14, 50)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

select 'Pronto: Jogo da Memória dando moedas' as resultado;
