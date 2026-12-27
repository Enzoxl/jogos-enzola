-- =====================================================================
-- Jogos Enzola — Loja (preços novos, ícones, banners e cores do site) e eventos das datas comemorativas
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- Não mexe no saldo nem no que as pessoas já compraram.
-- =====================================================================

-- 1) preços das skins (o dobro, em média: os jogos agora dão mais moedas) e a skin nova do lobo
insert into public.shop_skins (id, price, buyable) values
  ('festeiro',100,true), ('chef',150,true), ('fone',200,true), ('pirata',200,true), ('cauboi',250,true), ('mago',300,true), ('cavalheiro',350,true), ('heroi',400,true), ('cruzeirense',450,true), ('rei',600,true), ('dourado',1200,true), ('c10',150,true), ('c1',180,true), ('c11',180,true), ('c17',180,true), ('c14',200,true), ('c2',220,true), ('c9',220,true), ('c13',220,true), ('c3',250,true), ('c15',250,true), ('c4',280,true), ('c6',300,true), ('c12',320,true), ('x-pato',180,true), ('x-hamster',220,true), ('x-lagartixa',250,true), ('x-padre',300,true), ('lobo',400,true), ('c16',350,true)
on conflict (id) do update set price = excluded.price, buyable = excluded.buyable;
insert into public.shop_skins (id, price, buyable) values ('boia',0,false), ('flores',0,false), ('paixao',0,false), ('gamer',0,false), ('brasil',0,false)
on conflict (id) do update set price = excluded.price, buyable = excluded.buyable;

-- 2) preços dos baús (as chances continuam iguais)
update public.shop_chests set price = v.p from (values ('comum',120),('raro',300),('epico',800),('lendario',2000)) v(r, p) where rar = v.r;

-- 3) itens avulsos: ícone, banner e cor do site. Ficam fora dos baús. O que a pessoa compra entra em wallets.skins, junto das skins
create table if not exists public.shop_items (id text primary key, kind text not null check (kind in ('ico','ban','cor')), price integer not null check (price > 0), buyable boolean not null default true);
alter table public.shop_items enable row level security;
drop policy if exists "catalogo: leitura" on public.shop_items; create policy "catalogo: leitura" on public.shop_items for select to authenticated using (true);
insert into public.shop_items (id, kind, price) values
  ('i-raio','ico',120), ('i-fogo','ico',120), ('i-coracao','ico',120), ('i-lua','ico',150), ('i-fantasma','ico',150), ('i-dado','ico',150), ('i-goiaba','ico',180), ('i-planeta','ico',200), ('i-foguete','ico',200), ('i-caveira','ico',220), ('i-trofeu','ico',250), ('i-diamante','ico',300), ('f-mar','ban',300), ('f-floresta','ban',300), ('f-cidade','ban',350), ('f-estadio','ban',350), ('f-lava','ban',400), ('f-retro','ban',450), ('f-aurora','ban',500), ('f-galaxia','ban',600), ('t-laranja','cor',2500), ('t-verde','cor',2500), ('t-turquesa','cor',2500), ('t-roxo','cor',2500), ('t-rosa','cor',2500), ('t-vermelho','cor',2500), ('t-grafite','cor',3500), ('t-ouro','cor',5000)
on conflict (id) do update set kind = excluded.kind, price = excluded.price;

create or replace function public.wallet_buy_item(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; pr integer;
begin
  w := public.w_lock(uid);
  select price into pr from public.shop_items where id = p_id and buyable;
  if pr is null then raise exception 'Item indisponível'; end if;
  if w.skins ? p_id then raise exception 'Você já tem este item'; end if;
  if w.coins < pr then raise exception 'Faltam % Enzola Coins', pr - w.coins; end if;
  update public.wallets set coins = coins - pr, skins = skins || jsonb_build_object(p_id, true), updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item) values (uid, 'buy_skin', -pr, p_id);
  return public.w_json(uid);
end $$;
revoke all on function public.wallet_buy_item(text) from public, anon;
grant execute on function public.wallet_buy_item(text) to authenticated;

-- 4) fim de semana em dobro: primeiro sábado do mês e o domingo seguinte
create or replace function public.w_bonus(p_dia date default null) returns integer
language sql stable set search_path = public as $$
  select case when extract(isodow from d) in (6, 7) and extract(day from d - (extract(isodow from d)::int - 6)) <= 7 then 2 else 1 end
  from (select coalesce(p_dia, public.w_today()) as d) x $$;

create or replace function public.wallet_earn(p_source text, p_coins integer, p_ref text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r public.earn_rules; used integer; amt integer; b integer := public.w_bonus(); rf text := case when p_ref is null then null else p_source || ':' || left(p_ref, 80) end;
begin
  perform public.w_lock(uid);
  select * into r from public.earn_rules where source = p_source;
  if not found then raise exception 'Origem de moedas inválida'; end if;
  amt := least(greatest(coalesce(p_coins, 0), 0), r.per_call) * b;   -- no fim de semana em dobro, o limite do dia também dobra
  if rf is not null and exists (select 1 from public.wallet_log where user_id = uid and kind = 'earn' and ref = rf) then amt := 0; end if;
  select coalesce(sum(coins), 0) into used from public.wallet_log where user_id = uid and day = public.w_today() and kind = 'earn' and source = p_source;
  amt := least(amt, greatest(r.per_day * b - used, 0));
  if amt > 0 then
    update public.wallets set coins = coins + amt, updated_at = now() where user_id = uid;
    insert into public.wallet_log (user_id, kind, source, coins, ref) values (uid, 'earn', p_source, amt, rf);
  end if;
  return jsonb_build_object('got', amt, 'wallet', public.w_json(uid));
end $$;

-- 5) eventos novos (terminar 8 partidas = skin do evento). Os que já existem (Natal, Réveillon, Carnaval, Páscoa, Festa Junina, Crianças, Halloween) não mudam
insert into public.season_events (id, ev, name, emoji, skin, need, start_d, end_d) values
  ('hipo-2027', 'hipo', 'Dia do Hipopótamo', '🦛', 'boia', 8, '2027-02-13', '2027-02-17'),
  ('mulher-2027', 'mulher', 'Dia da Mulher', '🌸', 'flores', 8, '2027-03-04', '2027-03-08'),
  ('namorados-2027', 'namorados', 'Dia dos Namorados', '❤️', 'paixao', 8, '2027-06-08', '2027-06-12'),
  ('gamer-2027', 'gamer', 'Dia do Gamer', '🎮', 'gamer', 8, '2027-08-25', '2027-08-29'),
  ('independencia-2027', 'independencia', 'Independência', '🇧🇷', 'brasil', 8, '2027-09-03', '2027-09-07'),
  ('hipo-2028', 'hipo', 'Dia do Hipopótamo', '🦛', 'boia', 8, '2028-02-13', '2028-02-17'),
  ('mulher-2028', 'mulher', 'Dia da Mulher', '🌸', 'flores', 8, '2028-03-04', '2028-03-08'),
  ('namorados-2028', 'namorados', 'Dia dos Namorados', '❤️', 'paixao', 8, '2028-06-08', '2028-06-12'),
  ('gamer-2028', 'gamer', 'Dia do Gamer', '🎮', 'gamer', 8, '2028-08-25', '2028-08-29'),
  ('independencia-2028', 'independencia', 'Independência', '🇧🇷', 'brasil', 8, '2028-09-03', '2028-09-07'),
  ('hipo-2029', 'hipo', 'Dia do Hipopótamo', '🦛', 'boia', 8, '2029-02-13', '2029-02-17'),
  ('mulher-2029', 'mulher', 'Dia da Mulher', '🌸', 'flores', 8, '2029-03-04', '2029-03-08'),
  ('namorados-2029', 'namorados', 'Dia dos Namorados', '❤️', 'paixao', 8, '2029-06-08', '2029-06-12'),
  ('gamer-2029', 'gamer', 'Dia do Gamer', '🎮', 'gamer', 8, '2029-08-25', '2029-08-29'),
  ('independencia-2029', 'independencia', 'Independência', '🇧🇷', 'brasil', 8, '2029-09-03', '2029-09-07')
on conflict (id) do nothing;

select 'Pronto: loja e eventos atualizados' as resultado, (select count(*) from public.shop_items) as itens, (select count(*) from public.season_events where start_d >= public.w_today()) as eventos_futuros;
