-- Jogos Enzola: moedas do Lava-Jato do Enzola e da Casa do Enzola.
-- Rode uma vez no SQL Editor do Supabase. Pode rodar de novo sem problema.
-- Sem isto os dois jogos funcionam igual; só as Enzola Coins ficam esperando na fila.
do $$ begin
  if to_regclass('public.earn_rules') is null then raise notice 'A carteira ainda não existe: nada a fazer.'; return; end if;
  insert into public.earn_rules (source, per_call, per_day) values ('lavajato', 40, 100), ('casa', 40, 100)
  on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;
end $$;
