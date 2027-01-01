-- Jogos Enzola: Piano do Enzola. Até 40 moedas por partida e 60 por dia, como os outros jogos de arcade.
insert into public.earn_rules (source, per_call, per_day, livre) values ('piano', 40, 60, false) on conflict (source) do nothing;
