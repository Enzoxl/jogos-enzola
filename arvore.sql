-- Árvore do Enzola: moedas da colheita (até 20 por vez e 60 por dia). Pode rodar de novo.
insert into public.earn_rules (source, per_call, per_day) values ('arvore', 20, 60)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;
