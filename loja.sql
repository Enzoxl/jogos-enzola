-- =====================================================================
-- Jogos Enzola — Loja nova: oferta do dia, preços lidos do banco e presente de ícone, banner e cor
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Precisa do loja-eventos.sql e do moedas.sql.
-- Não mexe no saldo nem no que as pessoas já têm.
-- =====================================================================

-- 1) preço de um item (skin ou avulso) e a oferta do dia: 25% de desconto, igual para todos, sem repetir até passar por todos
create or replace function public.w_oferta(d date) returns text
language sql stable security definer set search_path = public as $$
  with t as (select id from public.shop_skins where buyable and price >= 600 union select id from public.shop_items where buyable and price >= 600),
       n as (select count(*)::int c, d - date '2027-01-01' + 100000 k from t)
  select t.id from t, n order by md5(t.id || (n.k / greatest(n.c, 1))::text) offset (select k % greatest(c, 1) from n) limit 1 $$;
create or replace function public.w_preco(p_id text) returns integer
language sql stable security definer set search_path = public as $$
  select case when p_id = public.w_oferta(public.w_today()) then round(x.price * 0.75)::int else x.price end
  from (select price from public.shop_skins where id = p_id and buyable and price > 0 union all select price from public.shop_items where id = p_id and buyable) x limit 1 $$;
revoke all on function public.w_oferta(date), public.w_preco(text) from public, anon, authenticated;

create or replace function public.loja_hoje() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('dia', public.w_today(), 'oferta', o.id, 'preco', public.w_preco(o.id),
    'precos', (select jsonb_object_agg(id, price) from (select id, price from public.shop_skins where buyable and price > 0 union all select id, price from public.shop_items where buyable) p))
  from (select public.w_oferta(public.w_today()) as id) o $$;
revoke all on function public.loja_hoje() from public, anon; grant execute on function public.loja_hoje() to authenticated;

-- 2) compras com o preço do dia
create or replace function public.wallet_buy_skin(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; pr integer;
begin
  w := public.w_lock(uid);
  if exists (select 1 from public.shop_skins where id = p_id and buyable and price > 0) then pr := public.w_preco(p_id); end if;
  if pr is null then raise exception 'Skin indisponível'; end if;
  if w.skins ? p_id then raise exception 'Você já tem essa skin'; end if;
  if w.coins < pr then raise exception 'Faltam % Enzola Coins', pr - w.coins; end if;
  update public.wallets set coins = coins - pr, skins = skins || jsonb_build_object(p_id, true), updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item) values (uid, 'buy_skin', -pr, p_id);
  return public.w_json(uid);
end $$;
create or replace function public.wallet_buy_item(p_id text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; pr integer;
begin
  w := public.w_lock(uid);
  if exists (select 1 from public.shop_items where id = p_id and buyable) then pr := public.w_preco(p_id); end if;
  if pr is null then raise exception 'Item indisponível'; end if;
  if w.skins ? p_id then raise exception 'Você já tem este item'; end if;
  if w.coins < pr then raise exception 'Faltam % Enzola Coins', pr - w.coins; end if;
  update public.wallets set coins = coins - pr, skins = skins || jsonb_build_object(p_id, true), updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item) values (uid, 'buy_skin', -pr, p_id);
  return public.w_json(uid);
end $$;
revoke all on function public.wallet_buy_skin(text), public.wallet_buy_item(text) from public, anon;
grant execute on function public.wallet_buy_skin(text), public.wallet_buy_item(text) to authenticated;

-- 3) presentes: além das skins, valem ícones, banners e cores
create or replace function public.wallet_xf_reserve(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; t public.item_transfers; pr integer;
begin
  w := public.w_lock(uid);
  select * into t from public.item_transfers where id = p_id and from_user = uid;
  if not found then raise exception 'Proposta não encontrada'; end if;
  if exists (select 1 from public.wallet_log where user_id = uid and kind = 'xf_out' and ref = p_id::text) then return public.w_json(uid); end if;
  if t.status <> 'pending' then raise exception 'Proposta já encerrada'; end if;
  if t.give ->> 't' = 'photo' then
    if public.w_int(w.album -> (t.give ->> 'id')) < 2 then raise exception 'Você só pode enviar fotos repetidas'; end if;
    update public.wallets set album = public.w_inc(album, t.give ->> 'id', -1), updated_at = now() where user_id = uid;
  elsif t.give ->> 't' = 'skin' then
    pr := public.w_preco(t.give ->> 'id');
    if pr is null then raise exception 'Item indisponível para presente'; end if;
    if w.coins < pr then raise exception 'Enzola Coins insuficientes'; end if;
    update public.wallets set coins = coins - pr, updated_at = now() where user_id = uid;
  else raise exception 'Item inválido'; end if;
  insert into public.wallet_log (user_id, kind, ref, item, coins) values (uid, 'xf_out', p_id::text, t.give ->> 'id', -coalesce(pr, 0));
  return public.w_json(uid);
end $$;
create or replace function public.w_xf_settle(uid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t record; pr integer; applied jsonb := '[]'::jsonb;
begin
  for t in select x.* from public.item_transfers x
           where (x.from_user = uid or x.to_user = uid) and x.status in ('accepted', 'declined', 'cancelled')
             and exists (select 1 from public.wallet_log l where l.user_id = x.from_user and l.kind = 'xf_out' and l.ref = x.id::text)
  loop
    if t.from_user = uid then
      if t.status in ('declined', 'cancelled') and not exists (select 1 from public.wallet_log where user_id = uid and kind = 'xf_back' and ref = t.id::text) then
        if t.give ->> 't' = 'photo' then update public.wallets set album = public.w_inc(album, t.give ->> 'id', 1) where user_id = uid;
        else select coalesce(nullif(-(select l.coins from public.wallet_log l where l.user_id = t.from_user and l.kind = 'xf_out' and l.ref = t.id::text limit 1), 0), public.w_preco(t.give ->> 'id')) into pr; update public.wallets set coins = coins + coalesce(pr, 0) where user_id = uid; end if;
        insert into public.wallet_log (user_id, kind, ref, item) values (uid, 'xf_back', t.id::text, t.give ->> 'id');
        applied := applied || jsonb_build_array(t.id);
      elsif t.status = 'accepted' and t.kind = 'trade' and t.want is not null and not exists (select 1 from public.wallet_log where user_id = uid and kind = 'xf_want_in' and ref = t.id::text) then
        update public.wallets set album = public.w_inc(album, t.want ->> 'id', 1) where user_id = uid;
        insert into public.wallet_log (user_id, kind, ref, item) values (uid, 'xf_want_in', t.id::text, t.want ->> 'id');
        applied := applied || jsonb_build_array(t.id);
      end if;
    end if;
    if t.to_user = uid and t.status = 'accepted' and not exists (select 1 from public.wallet_log where user_id = uid and kind = 'xf_in' and ref = t.id::text) then
      if t.give ->> 't' = 'photo' then update public.wallets set album = public.w_inc(album, t.give ->> 'id', 1) where user_id = uid;
      elsif exists (select 1 from public.wallets where user_id = uid and skins ? (t.give ->> 'id')) then
        select coalesce(nullif(-(select l.coins from public.wallet_log l where l.user_id = t.from_user and l.kind = 'xf_out' and l.ref = t.id::text limit 1), 0), public.w_preco(t.give ->> 'id')) into pr; update public.wallets set coins = coins + coalesce(pr, 0) where user_id = uid;
      else update public.wallets set skins = skins || jsonb_build_object(t.give ->> 'id', true) where user_id = uid; end if;
      if t.kind = 'trade' and t.want is not null then update public.wallets set album = public.w_inc(album, t.want ->> 'id', -1) where user_id = uid; end if;
      insert into public.wallet_log (user_id, kind, ref, item) values (uid, 'xf_in', t.id::text, t.give ->> 'id');
      applied := applied || jsonb_build_array(t.id);
    end if;
  end loop;
  return applied;
end $$;
notify pgrst, 'reload schema';
select 'Pronto: loja nova' as resultado, public.w_oferta(public.w_today()) as oferta_de_hoje, public.w_preco(public.w_oferta(public.w_today())) as por;
