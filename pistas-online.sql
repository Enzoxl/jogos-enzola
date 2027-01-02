-- Jogos Enzola — As 3 Pistas do Enzola: sala online (canal mg:pistas:CÓDIGO). Pode rodar mais de uma vez.
drop policy if exists "pistas: entrar" on realtime.messages;
drop policy if exists "pistas: enviar" on realtime.messages;
create policy "pistas: entrar" on realtime.messages for select to authenticated using (realtime.topic() ~ '^mg:pistas:[A-Z0-9]{5}$');
create policy "pistas: enviar" on realtime.messages for insert to authenticated with check (realtime.topic() ~ '^mg:pistas:[A-Z0-9]{5}$');
