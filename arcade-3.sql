-- =====================================================================
-- Jogos Enzola — Arcade, parte 3: moedas da Corrida e do modo Extremo do Quebra-cabeça
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- (Já inclui o arcade-2.sql, da Memória. Quem não rodou aquele não precisa mais dele.)
-- As missões das partes 1, 2 e 3 usam o arcade.sql, que vocês já rodaram.
-- =====================================================================
insert into public.earn_rules (source, per_call, per_day) values
  ('memory', 14, 50),   -- Jogo da Memória
  ('corrida', 20, 60),  -- Corrida: Copas e Maratona (a aposta continua como estava)
  ('puzzle', 10, 60)    -- Quebra-cabeça: antes era 6 por vez; o limite do dia não muda
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

select 'Pronto: moedas da Corrida, do Quebra-cabeça e da Memória' as resultado;
