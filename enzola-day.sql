-- Jogos Enzola: evento do Enzola Day (9/11, aniversário do Enzola). Terminar 8 partidas = skin Enzola Aniversariante.
-- 13/09 é o aniversário do Movimento Enzola: 8 partidas = skin Enzola de Gala.
insert into public.shop_skins (id, price, buyable) values ('aniversario', 0, false), ('gala', 0, false) on conflict (id) do nothing;
insert into public.season_events (id, ev, name, emoji, skin, need, start_d, end_d) values
  ('enzoladay-2027', 'enzoladay', 'Enzola Day', '🎂', 'aniversario', 8, '2027-11-06', '2027-11-10'),
  ('enzoladay-2028', 'enzoladay', 'Enzola Day', '🎂', 'aniversario', 8, '2028-11-06', '2028-11-10'),
  ('enzoladay-2029', 'enzoladay', 'Enzola Day', '🎂', 'aniversario', 8, '2029-11-06', '2029-11-10'),
  ('movimento-2027', 'movimento', 'Aniversário do Movimento', '🎉', 'gala', 8, '2027-09-10', '2027-09-14'),
  ('movimento-2028', 'movimento', 'Aniversário do Movimento', '🎉', 'gala', 8, '2028-09-10', '2028-09-14'),
  ('movimento-2029', 'movimento', 'Aniversário do Movimento', '🎉', 'gala', 8, '2029-09-10', '2029-09-14')
on conflict (id) do update set start_d = excluded.start_d, end_d = excluded.end_d;
