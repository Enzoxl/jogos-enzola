-- =====================================================================
-- Jogos Enzola — Enzola Manager, parte 2: mais espaço para guardar a carreira
-- (segunda divisão, copas e história do clube ocupam mais que o limite antigo)
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================
alter table public.game_saves drop constraint if exists game_saves_size;
alter table public.game_saves add constraint game_saves_size check (pg_column_size(data) < 150000);
notify pgrst, 'reload schema';
select 'Pronto: Enzola Manager parte 2' as resultado;
