-- =====================================================================
-- Jogos Enzola — Pacote Casamento na Lagoa (Enzola Noiva + Canguru Noivo)
-- Comprar sozinho, dividir com um amigo, formar dupla pagando tudo ou dar o pacote inteiro de presente.
-- Rode depois do loja-2.sql. Pode rodar mais de uma vez. Cada avatar custa 4000; o resto do pacote vem junto.
-- =====================================================================
insert into public.shop_skins (id, price, buyable) values ('noiva', 0, false), ('noivo', 0, false) on conflict (id) do nothing;
-- só no pacote: buyable = false impede a compra avulsa (o preço aqui não é usado, a tabela só não aceita zero)
insert into public.shop_items (id, kind, price, buyable) values
  ('i-aliancas','ico',1000,false), ('f-casorio','ban',1000,false), ('m-alianca','mol',1000,false), ('e-petalas','efx',1000,false), ('w-casorio','tem',1000,false), ('t-rose','cor',1000,false)
on conflict (id) do nothing;

create table if not exists public.dupla_convites (
  id uuid primary key default gen_random_uuid(),
  de uuid not null references auth.users(id) on delete cascade,
  para uuid references auth.users(id) on delete set null,          -- conta apagada: o convite vence e as moedas voltam
  modo text not null check (modo in ('dividir','par','presente')),
  av_de text check (av_de in ('noiva','noivo')),
  valor_de integer not null check (valor_de >= 0),
  valor_para integer not null check (valor_para >= 0),
  msg text not null default '',
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled','expired')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (para is null or de <> para), check ((modo = 'presente') = (av_de is null)));
create index if not exists dupla_convites_de on public.dupla_convites (de, status);
create index if not exists dupla_convites_para on public.dupla_convites (para, status);
alter table public.dupla_convites enable row level security;       -- sem política: só as funções abaixo leem e escrevem
revoke all on public.dupla_convites from anon, authenticated;

-- entrega os avatares escolhidos e as outras personalizações
create or replace function public.dupla_entrega(p_uid uuid, p_avs text[]) returns void
language sql security definer set search_path = public as $$
  update public.wallets set updated_at = now(), skins = skins || (select jsonb_object_agg(i, true) from unnest(p_avs || array['i-aliancas','f-casorio','m-alianca','e-petalas','w-casorio','t-rose']) i) where user_id = p_uid $$;

-- aviso do site (sininho e celular), mandado pelo servidor
create or replace function public.dupla_avisa(p_para uuid, p_t text, p_b text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := current_setting('request.jwt.claims', true); s text := current_setting('request.jwt.claim.sub', true);
begin
  if p_para is null then return; end if;
  perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
  begin insert into public.notifications (user_id, kind, payload) values (p_para, 'aviso', jsonb_build_object('title', p_t, 'body', p_b, 'url', '#loja/p-casorio', 'img', 'loja/a-i-aliancas.webp'));
  exception when others then null; end;   -- aviso que falha não desfaz a compra
  perform set_config('request.jwt.claims', coalesce(c, ''), true); perform set_config('request.jwt.claim.sub', coalesce(s, ''), true);
end $$;

-- convite sem resposta em 14 dias (ou de conta apagada): devolve as moedas
create or replace function public.dupla_vence(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r public.dupla_convites;
begin
  for r in select * from public.dupla_convites where status = 'pending' and (de = p_uid or para = p_uid) and (para is null or created_at < now() - interval '14 days') order by de for update skip locked loop
    update public.dupla_convites set status = 'expired', updated_at = now() where id = r.id;
    update public.wallets set coins = coins + r.valor_de, updated_at = now() where user_id = r.de;
    insert into public.wallet_log (user_id, kind, coins, item, ref) values (r.de, 'xf_back', r.valor_de, 'p-casorio', 'dupla:' || r.id);
  end loop;
end $$;

-- só para mim: 4000 por avatar que falta
create or replace function public.dupla_compra() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; f text[]; pr integer;
begin
  w := public.w_lock(uid);
  select array_agg(a) into f from unnest(array['noiva','noivo']) a where not (w.skins ? a);
  if f is null then raise exception 'Você já tem tudo deste pacote'; end if;
  pr := 4000 * cardinality(f); if w.coins < pr then raise exception 'Faltam % Enzola Coins', pr - w.coins; end if;
  update public.wallets set coins = coins - pr where user_id = uid; perform public.dupla_entrega(uid, f);
  insert into public.wallet_log (user_id, kind, coins, item) values (uid, 'buy_skin', -pr, 'p-casorio');
  return public.w_json(uid);
end $$;

-- dividir (cada um paga 4000 e fica com um avatar), par (eu pago 8000, cada um fica com um) ou presente (pacote inteiro para o amigo)
create or replace function public.dupla_convida(p_para uuid, p_modo text, p_av text default null, p_msg text default '') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; sk jsonb; outro text; meu integer; dele integer := 0; nome text; cid uuid;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if p_para is null or p_para = uid or not public.are_friends(uid, p_para) then raise exception 'Só dá para convidar amigos'; end if;
  if p_modo is null or p_modo not in ('dividir','par','presente') then raise exception 'Escolha como quer comprar'; end if;
  perform public.dupla_vence(uid); w := public.w_lock(uid);
  select skins into sk from public.wallets where user_id = p_para; sk := coalesce(sk, '{}'::jsonb);
  if p_modo = 'presente' then
    p_av := null; meu := 4000 * ((not (sk ? 'noiva'))::int + (not (sk ? 'noivo'))::int);
    if meu = 0 then raise exception 'Esse amigo já tem o pacote inteiro'; end if;
  else
    if p_av is null or p_av not in ('noiva','noivo') then raise exception 'Escolha o seu avatar'; end if;
    outro := case p_av when 'noiva' then 'noivo' else 'noiva' end;
    if w.skins ? p_av then raise exception 'Você já tem esse avatar. Escolha o outro ou dê o pacote inteiro de presente'; end if;
    if sk ? outro then raise exception 'Esse amigo já tem o outro avatar'; end if;
    if p_modo = 'dividir' then meu := 4000; dele := 4000; else meu := 8000; end if;
  end if;
  if exists (select 1 from public.dupla_convites where status = 'pending' and ((de = uid and para = p_para) or (de = p_para and para = uid))) then raise exception 'Vocês já têm um convite em aberto'; end if;
  if (select count(*) from public.dupla_convites where de = uid and status = 'pending') >= 3 then raise exception 'Você já tem 3 convites em aberto'; end if;
  if w.coins < meu then raise exception 'Faltam % Enzola Coins', meu - w.coins; end if;
  insert into public.dupla_convites (de, para, modo, av_de, valor_de, valor_para, msg) values (uid, p_para, p_modo, p_av, meu, dele, left(btrim(coalesce(p_msg, '')), 80)) returning id into cid;
  update public.wallets set coins = coins - meu, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item, ref) values (uid, 'xf_out', -meu, 'p-casorio', 'dupla:' || cid);
  select left(coalesce(nullif(nickname, ''), username, 'Um amigo'), 40) into nome from public.profiles where user_id = uid;
  perform public.dupla_avisa(p_para, case p_modo when 'dividir' then nome || ' quer dividir um pacote com você' when 'par' then nome || ' te convidou para formar dupla' else nome || ' te mandou um presente' end,
    case p_modo when 'dividir' then 'Casamento na Lagoa: cada um paga 4.000 moedas e fica com um avatar.' when 'par' then 'Casamento na Lagoa: já está pago, é só aceitar.' else 'O pacote Casamento na Lagoa inteiro, já pago. É só aceitar.' end);
  return jsonb_build_object('id', cid, 'wallet', public.w_json(uid));
end $$;

create or replace function public.dupla_responde(p_id uuid, p_aceita boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r public.dupla_convites; a jsonb; b jsonb; c integer; outro text; nome text;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  perform public.dupla_vence(uid);
  select * into r from public.dupla_convites where id = p_id and para = uid for update;
  if not found or r.status <> 'pending' then raise exception 'Esse convite não está mais aberto'; end if;
  if r.de < uid then perform public.w_lock(r.de); perform public.w_lock(uid); else perform public.w_lock(uid); perform public.w_lock(r.de); end if;   -- sempre na mesma ordem
  select skins into a from public.wallets where user_id = r.de; select skins, coins into b, c from public.wallets where user_id = uid;
  select left(coalesce(nullif(nickname, ''), username, 'Seu amigo'), 40) into nome from public.profiles where user_id = uid;
  if not coalesce(p_aceita, false) then
    update public.dupla_convites set status = 'declined', updated_at = now() where id = p_id;
    update public.wallets set coins = coins + r.valor_de, updated_at = now() where user_id = r.de;
    insert into public.wallet_log (user_id, kind, coins, item, ref) values (r.de, 'xf_back', r.valor_de, 'p-casorio', 'dupla:' || r.id);
    perform public.dupla_avisa(r.de, nome || ' recusou o convite', 'As suas ' || replace(to_char(r.valor_de, 'FM999,999'), ',', '.') || ' moedas voltaram.');
    return jsonb_build_object('ok', false, 'wallet', public.w_json(uid));
  end if;
  if r.modo = 'presente' then
    if (b ? 'noiva') and (b ? 'noivo') then raise exception 'Você já tem o pacote inteiro. Recuse para as moedas voltarem para o seu amigo'; end if;
    perform public.dupla_entrega(uid, array['noiva','noivo']);
  else
    outro := case r.av_de when 'noiva' then 'noivo' else 'noiva' end;
    if b ? outro then raise exception 'Você já tem esse avatar. Recuse para as moedas voltarem para o seu amigo'; end if;
    if a ? r.av_de then raise exception 'O seu amigo já conseguiu esse avatar. Recuse para as moedas dele voltarem'; end if;
    if c < r.valor_para then raise exception 'Faltam % Enzola Coins', r.valor_para - c; end if;
    if r.valor_para > 0 then
      update public.wallets set coins = coins - r.valor_para where user_id = uid;
      insert into public.wallet_log (user_id, kind, coins, item, ref) values (uid, 'buy_skin', -r.valor_para, 'p-casorio', 'dupla:' || r.id);
    end if;
    perform public.dupla_entrega(r.de, array[r.av_de]); perform public.dupla_entrega(uid, array[outro]);
  end if;
  update public.dupla_convites set status = 'accepted', updated_at = now() where id = p_id;
  perform public.dupla_avisa(r.de, nome || ' aceitou!', case when r.modo = 'presente' then 'O seu presente foi entregue.' else 'Agora vocês são uma dupla. O seu avatar já está na coleção.' end);
  return jsonb_build_object('ok', true, 'av', coalesce(outro, 'noiva'), 'wallet', public.w_json(uid));
end $$;

create or replace function public.dupla_cancela(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r public.dupla_convites;
begin
  select * into r from public.dupla_convites where id = p_id and de = uid for update;
  if not found or r.status <> 'pending' then raise exception 'Esse convite não está mais aberto'; end if;
  update public.dupla_convites set status = 'cancelled', updated_at = now() where id = p_id;
  update public.wallets set coins = coins + r.valor_de, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item, ref) values (uid, 'xf_back', r.valor_de, 'p-casorio', 'dupla:' || r.id);
  return public.w_json(uid);
end $$;

-- convites em aberto, meus e para mim
create or replace function public.dupla_lista() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.dupla_vence(uid);
  return coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'meu', d.de = uid, 'modo', d.modo, 'av_de', d.av_de, 'valor_de', d.valor_de, 'valor_para', d.valor_para, 'msg', d.msg, 'em', d.created_at, 'uid', case when d.de = uid then d.para else d.de end,
      'nome', coalesce(nullif(p.nickname, ''), p.username, 'amigo'), 'foto', p.avatar) order by d.created_at desc)
    from public.dupla_convites d left join public.profiles p on p.user_id = case when d.de = uid then d.para else d.de end
    where d.status = 'pending' and (d.de = uid or d.para = uid)), '[]'::jsonb);
end $$;

revoke all on function public.dupla_entrega(uuid, text[]), public.dupla_avisa(uuid, text, text), public.dupla_vence(uuid), public.dupla_compra(), public.dupla_convida(uuid, text, text, text), public.dupla_responde(uuid, boolean), public.dupla_cancela(uuid), public.dupla_lista() from public, anon, authenticated;
grant execute on function public.dupla_compra(), public.dupla_convida(uuid, text, text, text), public.dupla_responde(uuid, boolean), public.dupla_cancela(uuid), public.dupla_lista() to authenticated;
notify pgrst, 'reload schema';
