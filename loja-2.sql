-- =====================================================================
-- Jogos Enzola — Loja, parte 2: personagens, ícones, banners, molduras, efeitos, temas de conversa, pacotes e o prêmio Dragão
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Rode depois do moedas.sql e do loja.sql.
-- Não mexe no saldo nem no que as pessoas já têm.
-- =====================================================================

-- 1) itens novos
insert into public.shop_skins (id, price, buyable) values
  ('funkeiro',1500,true),
  ('ninja',1500,true),
  ('astronauta',4000,true),
  ('cangaceiro',4000,true),
  ('saci',4000,true),
  ('farao',10000,true),
  ('caramelo',600,true),
  ('capivara',600,true), ('dragao',0,false)
on conflict (id) do update set price = excluded.price, buyable = excluded.buyable;
alter table public.shop_items drop constraint if exists shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check check (kind in ('ico','ban','cor','mol','efx','tem'));
insert into public.shop_items (id, kind, price) values
  ('i-estrela','ico',300),
  ('i-picole','ico',300),
  ('i-abacaxi','ico',750),
  ('i-controle','ico',750),
  ('i-polvo','ico',2000),
  ('i-coroa','ico',5000),
  ('f-ceu','ban',300),
  ('f-folhas','ban',300),
  ('f-inverno','ban',750),
  ('f-ouro','ban',5000),
  ('m-folhas','mol',500),
  ('m-pixel','mol',500),
  ('m-gelo','mol',1200),
  ('m-estrelas','mol',1200),
  ('m-neon','mol',2500),
  ('m-fogo','mol',2500),
  ('m-ouro','mol',5000),
  ('m-coroa','mol',5000),
  ('e-neve','efx',4000),
  ('e-coracoes','efx',4000),
  ('e-estrelas','efx',4000),
  ('e-folhas','efx',4000),
  ('e-confete','efx',4000),
  ('w-noite','tem',2000),
  ('w-praia','tem',2000),
  ('w-floresta','tem',2000),
  ('w-retro','tem',2000),
  ('w-doce','tem',2000),
  ('w-espaco','tem',2000)
on conflict (id) do update set kind = excluded.kind, price = excluded.price;

-- 2) moldura e efeito viajam junto da foto e do banner ("skin:rei#m=fogo"): só usa quem tem
create or replace function public.profiles_skin_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare s text; b text; e text[];
begin
  foreach s in array array[new.avatar, new.banner] loop
    if s is null or (tg_op = 'UPDATE' and (s is not distinct from old.avatar or s is not distinct from old.banner)) then continue; end if;
    b := regexp_replace(s, '#[me]=[a-z]+$', ''); e := regexp_match(s, '#([me])=([a-z]+)$');
    if b like 'skin:%' and substr(b, 6) <> 'classico' and not (tg_op = 'UPDATE' and b in (regexp_replace(coalesce(old.avatar, ''), '#[me]=[a-z]+$', ''), regexp_replace(coalesce(old.banner, ''), '#[me]=[a-z]+$', '')))
       and not exists (select 1 from public.wallets w where w.user_id = new.user_id and w.skins ? substr(b, 6)) then raise exception 'Você ainda não tem essa skin'; end if;
    if e is not null and not exists (select 1 from public.wallets w where w.user_id = new.user_id and w.skins ? (e[1] || '-' || e[2])) then raise exception 'Você ainda não tem essa skin'; end if;
  end loop;
  return new;
end $$;

-- 3) pacotes: 20% de desconto sobre o que falta
create table if not exists public.shop_packs (id text primary key, itens text[] not null);
alter table public.shop_packs enable row level security;
drop policy if exists "catalogo: leitura" on public.shop_packs; create policy "catalogo: leitura" on public.shop_packs for select to authenticated using (true);
insert into public.shop_packs (id, itens) values
  ('p-espacial', array['astronauta', 'm-estrelas', 'w-espaco']),
  ('p-sertao', array['cangaceiro', 'm-ouro', 't-laranja']),
  ('p-ninja', array['ninja', 'm-neon', 'w-noite']),
  ('p-mata', array['saci', 'm-folhas', 'f-floresta', 'w-floresta']),
  ('p-realeza', array['rei', 'm-coroa', 'f-ouro', 'i-coroa']),
  ('p-lagoa', array['capivara', 'f-ceu', 'e-folhas', 'w-praia'])
on conflict (id) do update set itens = excluded.itens;
create or replace function public.wallet_buy_pack(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; L text[]; falta text[]; pr integer; x text;
begin
  w := public.w_lock(uid); select itens into L from public.shop_packs where id = p_id;
  if L is null then raise exception 'Pacote indisponível'; end if;
  select array_agg(i), round(sum(p.price) * 0.8)::int into falta, pr from unnest(L) i
    join (select id, price from public.shop_skins where buyable and price > 0 union all select id, price from public.shop_items where buyable) p on p.id = i where not (w.skins ? i);
  if falta is null then raise exception 'Você já tem tudo deste pacote'; end if;
  if w.coins < pr then raise exception 'Faltam % Enzola Coins', pr - w.coins; end if;
  foreach x in array falta loop w.skins := w.skins || jsonb_build_object(x, true); end loop;
  update public.wallets set coins = coins - pr, skins = w.skins, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item) values (uid, 'buy_skin', -pr, p_id);
  return public.w_json(uid);
end $$;

-- 4) prêmio: Enzola Dragão para quem completou as 108 missões do Arcade (o banco conta as que já pagaram moedas)
create or replace function public.wallet_claim_dragao() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; n integer;
begin
  w := public.w_lock(uid); if w.skins ? 'dragao' then return public.w_json(uid); end if;
  select count(distinct ref) into n from public.wallet_log where user_id = uid and kind = 'earn' and source = 'arcade' and ref ~ '^arcade:(flappy|runner|snake|torre|g2048|memory|puzzle|find|race):';
  if n < 108 then raise exception 'Faltam % missões (as que ainda não pagaram moedas entram amanhã)', 108 - n; end if;
  update public.wallets set skins = skins || '{"dragao": true}'::jsonb, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, item) values (uid, 'claim', 'dragao');
  return public.w_json(uid);
end $$;
revoke all on function public.wallet_buy_pack(text), public.wallet_claim_dragao() from public, anon;
grant execute on function public.wallet_buy_pack(text), public.wallet_claim_dragao() to authenticated;

notify pgrst, 'reload schema';
select 'Pronto: loja, parte 2' as resultado, (select count(*) from public.shop_skins where buyable) as skins, (select count(*) from public.shop_items) as itens, (select count(*) from public.shop_packs) as pacotes;
