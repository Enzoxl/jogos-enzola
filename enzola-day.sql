-- Jogos Enzola: evento do Enzola Day (13/09, aniversário do Movimento Enzola). Terminar 8 partidas = skin Enzola Aniversariante.
insert into public.shop_skins (id, price, buyable) values ('aniversario', 0, false) on conflict (id) do nothing;
insert into public.season_events (id, ev, name, emoji, skin, need, start_d, end_d) values
  ('enzoladay-2027', 'enzoladay', 'Enzola Day', '🎂', 'aniversario', 8, '2027-09-10', '2027-09-14'),
  ('enzoladay-2028', 'enzoladay', 'Enzola Day', '🎂', 'aniversario', 8, '2028-09-10', '2028-09-14'),
  ('enzoladay-2029', 'enzoladay', 'Enzola Day', '🎂', 'aniversario', 8, '2029-09-10', '2029-09-14')
on conflict (id) do nothing;
