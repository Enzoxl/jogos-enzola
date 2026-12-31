-- =====================================================================
-- Jogos Enzola — Pix do Enzola: envio sem repetição, cobranças com prazo, dividir a conta, lembrete, histórico por pessoa
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Rode depois do ferramentas.sql.
-- Não mexe no saldo nem no extrato de ninguém. Os limites continuam: 500 por Pix e 1.000 por dia.
-- =====================================================================

alter table public.wallet_log add column if not exists thx boolean not null default false;      -- já agradeceu este Pix
alter table public.wallets add column if not exists pix_fav uuid[] not null default '{}';        -- favoritos do Pix
alter table public.bank_cobrancas add column if not exists grupo uuid;                           -- contas divididas
alter table public.bank_cobrancas add column if not exists lembrete timestamptz;
alter table public.bank_cobrancas drop constraint if exists bank_cobrancas_st_check;
alter table public.bank_cobrancas add constraint bank_cobrancas_st_check check (st in ('aberta', 'paga', 'recusada', 'cancelada', 'vencida'));

create or replace function public.bank_nome(p_u uuid) returns text
language sql stable security definer set search_path = public as $$ select left(coalesce((select coalesce(nullif(nickname, ''), username) from profiles where user_id = p_u), 'Alguém'), 40) $$;
revoke all on function public.bank_nome(uuid) from public, anon, authenticated;

-- ===== 1) Pix =====
-- p_key é o código que o aparelho cria para cada envio: repetir o mesmo código devolve o recibo e não cobra de novo.
drop function if exists public.bank_pix(uuid, integer, text);
create or replace function public.bank_pix(p_to uuid, p_coins integer, p_msg text default null, p_key uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w wallets; l wallet_log; sent int; ref_ text := coalesce(p_key, gen_random_uuid())::text; msg text := nullif(left(trim(coalesce(p_msg, '')), 80), ''); quem text; tudo jsonb;
begin
  if uid is null then raise exception 'Faça login primeiro' using errcode = 'P0001'; end if;
  if eh_convidado(uid) then raise exception 'Crie uma conta para mandar Pix' using errcode = 'P0001'; end if;
  if p_to is null or p_to = uid then raise exception 'Escolha outra pessoa para receber' using errcode = 'P0001'; end if;
  if not exists (select 1 from profiles where user_id = p_to) then raise exception 'Não achei essa pessoa' using errcode = 'P0001'; end if;
  -- as duas carteiras são sempre travadas na mesma ordem: dois amigos mandando ao mesmo tempo não se atrapalham
  if uid < p_to then perform w_lock(uid); perform w_lock(p_to); else perform w_lock(p_to); perform w_lock(uid); end if;
  select * into l from wallet_log where user_id = uid and kind = 'pix_out' and wallet_log.ref = ref_;
  if found and (l.item <> p_to::text or l.coins <> -p_coins) then raise exception 'Este envio já foi usado. Comece de novo' using errcode = 'P0001'; end if;
  if l.id is null then
    if exists (select 1 from bans where user_id = p_to) then raise exception 'Essa conta não pode receber' using errcode = 'P0001'; end if;
    if p_coins is null or p_coins < 1 or p_coins > 500 then raise exception 'Envie de 1 a 500 moedas por Pix' using errcode = 'P0001'; end if;
    if msg is not null and hate_text(msg) then raise exception 'Mensagem não permitida' using errcode = 'P0001'; end if;
    select coalesce(-sum(coins), 0) into sent from wallet_log where user_id = uid and day = w_today() and kind = 'pix_out';
    if sent + p_coins > 1000 then raise exception 'Limite de 1.000 moedas por dia. Hoje você ainda pode mandar %', greatest(0, 1000 - sent) using errcode = 'P0001'; end if;
    select * into w from wallets where user_id = uid;
    if w.coins < p_coins then raise exception 'Saldo insuficiente' using errcode = 'P0001'; end if;
    update wallets set coins = coins - p_coins, updated_at = now() where user_id = uid;
    update wallets set coins = coins + p_coins, updated_at = now() where user_id = p_to;
    insert into wallet_log (user_id, kind, source, coins, item, note, ref) values (p_to, 'pix_in', 'pix', p_coins, uid::text, msg, ref_);
    insert into wallet_log (user_id, kind, source, coins, item, note, ref) values (uid, 'pix_out', 'pix', -p_coins, p_to::text, msg, ref_) returning * into l;
    quem := bank_nome(uid);
    insert into notifications (user_id, actor, kind, payload) values (p_to, uid, 'pix', jsonb_build_object('coins', p_coins, 'msg', msg, 'who', quem, 'ref', ref_, 'title', 'Pix recebido',
      'body', quem || ' mandou ' || p_coins || case when p_coins = 1 then ' Enzola Coin' else ' Enzola Coins' end || case when msg is null then '.' else ': “' || msg || '”' end, 'url', '#pacote/bank/extrato'));
  end if;
  return jsonb_build_object('ok', true, 'wallet', w_json(uid), 'recibo', (select to_jsonb(x) from (select l.id, l.kind, l.coins, l.item, l.note, l.created_at, bank_nome(l.item::uuid) as other, (select username from profiles where user_id = l.item::uuid) as other_u) x));
end $$;
revoke all on function public.bank_pix(uuid, integer, text, uuid) from public, anon;
grant execute on function public.bank_pix(uuid, integer, text, uuid) to authenticated;

-- extrato: agora traz também o @ e o código da outra pessoa
create or replace function public.bank_statement(p_limit integer default 60, p_before bigint default null) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x.id desc), '[]'::jsonb) from (
    select l.id, l.kind, l.source, l.coins, l.item, l.note, l.created_at, l.thx, case when l.kind = 'pix_in' then l.ref end as ref,
      coalesce(nullif(p.nickname, ''), p.username) as other, p.username as other_u
    from wallet_log l left join profiles p on l.kind in ('pix_in', 'pix_out') and l.item ~ '^[0-9a-f-]{36}$' and p.user_id::text = l.item
    where l.user_id = auth.uid() and (p_before is null or l.id < p_before)
    order by l.id desc limit least(greatest(coalesce(p_limit, 60), 1), 200)) x $$;
revoke all on function public.bank_statement(integer, bigint) from public, anon;
grant execute on function public.bank_statement(integer, bigint) to authenticated;

-- com quem você já trocou Pix (mais recentes primeiro) e os favoritos
create or replace function public.pix_pessoas() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('fav', coalesce((select to_jsonb(pix_fav) from wallets where user_id = auth.uid()), '[]'::jsonb), 'gente', coalesce((
    select jsonb_agg(jsonb_build_object('user_id', p.user_id, 'username', p.username, 'nickname', p.nickname, 'avatar', p.avatar, 'mandou', coalesce(t.mandou, 0), 'recebeu', coalesce(t.recebeu, 0), 'n', coalesce(t.n, 0), 'em', t.em) order by t.em desc nulls last)
    from (select l.item u, -sum(l.coins) filter (where l.kind = 'pix_out') mandou, sum(l.coins) filter (where l.kind = 'pix_in') recebeu, count(*) n, max(l.created_at) em
      from wallet_log l where l.user_id = auth.uid() and l.kind in ('pix_in', 'pix_out') group by l.item order by max(l.created_at) desc limit 60) t
    full join (select unnest(pix_fav)::text f from wallets where user_id = auth.uid()) fv on fv.f = t.u
    join profiles p on p.user_id::text = coalesce(t.u, fv.f)), '[]'::jsonb)) $$;
create or replace function public.pix_com(p_user uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x.id desc), '[]'::jsonb) from (
    select l.id, l.kind, l.coins, l.item, l.note, l.created_at, l.thx, case when l.kind = 'pix_in' then l.ref end as ref, bank_nome(p_user) as other, (select username from profiles where user_id = p_user) as other_u
    from wallet_log l where l.user_id = auth.uid() and l.kind in ('pix_in', 'pix_out') and l.item = p_user::text order by l.id desc limit 100) x $$;
create or replace function public.pix_favorito(p_user uuid, p_on boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare w wallets;
begin
  w := w_lock(auth.uid());
  if p_on and coalesce(array_length(w.pix_fav, 1), 0) >= 12 and not p_user = any(w.pix_fav) then raise exception 'Você pode ter até 12 favoritos' using errcode = 'P0001'; end if;
  if p_on and not exists (select 1 from profiles where user_id = p_user) then raise exception 'Não achei essa pessoa' using errcode = 'P0001'; end if;
  update wallets set pix_fav = case when p_on then array_append(array_remove(pix_fav, p_user), p_user) else array_remove(pix_fav, p_user) end where user_id = auth.uid() returning * into w;
  return to_jsonb(w.pix_fav);
end $$;
-- agradecer: um aviso por Pix recebido
create or replace function public.pix_agradecer(p_ref text) returns void
language plpgsql security definer set search_path = public as $$
declare l wallet_log;
begin
  update wallet_log set thx = true where user_id = auth.uid() and kind = 'pix_in' and ref = p_ref and not thx returning * into l;
  if not found then raise exception 'Você já agradeceu este Pix' using errcode = 'P0001'; end if;
  perform bank_aviso(l.item::uuid, 'Obrigado pelo Pix', bank_nome(auth.uid()) || ' agradeceu o seu Pix de ' || l.coins || case when l.coins = 1 then ' moeda.' else ' moedas.' end);
end $$;
revoke all on function public.pix_pessoas(), public.pix_com(uuid), public.pix_favorito(uuid, boolean), public.pix_agradecer(text) from public, anon;
grant execute on function public.pix_pessoas(), public.pix_com(uuid), public.pix_favorito(uuid, boolean), public.pix_agradecer(text) to authenticated;

-- ===== 2) Cobranças: vencem em 7 dias =====
create or replace function public.cobranca_vence(p_u uuid) returns void
language sql security definer set search_path = public as $$ update bank_cobrancas set st = 'vencida' where st = 'aberta' and created_at < now() - interval '7 days' and (de = p_u or para = p_u) $$;
revoke all on function public.cobranca_vence(uuid) from public, anon, authenticated;

create or replace function public.cobranca_lista() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform cobranca_vence(auth.uid());
  return (select coalesce(jsonb_agg(x.j order by x.at desc), '[]'::jsonb) from (
    select c.created_at at, jsonb_build_object('id', c.id, 'minha', c.de = auth.uid(), 'coins', c.coins, 'msg', c.msg, 'st', c.st, 'at', c.created_at, 'grupo', c.grupo,
      'lembrar', c.st = 'aberta' and c.de = auth.uid() and (coalesce(c.lembrete, c.created_at) at time zone 'America/Sao_Paulo')::date < w_today(),
      'u', p.user_id, 'n', coalesce(nullif(p.nickname, ''), p.username, 'Amigo'), 'user', p.username, 'a', p.avatar) j
    from bank_cobrancas c left join profiles p on p.user_id = case when c.de = auth.uid() then c.para else c.de end
    where (c.de = auth.uid() or c.para = auth.uid()) and (c.st = 'aberta' or c.created_at > now() - interval '14 days') order by c.created_at desc limit 80) x);
end $$;

-- regras comuns de quem cobra (uma pessoa ou várias)
create or replace function public.cobranca_nova(p_para uuid, p_coins integer, p_msg text, p_grupo uuid) returns void
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); m text := left(trim(coalesce(p_msg, '')), 80);
begin
  if p_coins is null or p_coins not between 1 and 500 then raise exception 'Cada cobrança vai de 1 a 500 moedas' using errcode = 'P0001'; end if;
  if not are_friends(eu, p_para) then raise exception 'Só dá para cobrar amigos' using errcode = 'P0001'; end if;
  if (select count(*) from bank_cobrancas where de = eu and para = p_para and st = 'aberta') >= 2 then raise exception 'Você já tem 2 cobranças abertas para %', bank_nome(p_para) using errcode = 'P0001'; end if;
  insert into bank_cobrancas(de, para, coins, msg, grupo) values (eu, p_para, p_coins, m, p_grupo);
  perform bank_aviso(p_para, 'Cobrança no Enzola Bank', bank_nome(eu) || ' pediu ' || p_coins || ' Enzola Coins' || case when m <> '' then ': “' || m || '”' else '.' end);
end $$;
create or replace function public.cobranca_pode(p_msg text) returns void
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'Faça login primeiro' using errcode = 'P0001'; end if;
  if eh_convidado(eu) then raise exception 'Crie uma conta para cobrar' using errcode = 'P0001'; end if;
  if hate_text(coalesce(p_msg, '')) then raise exception 'Mensagem não permitida' using errcode = 'P0001'; end if;
  perform w_lock(eu); perform cobranca_vence(eu);
  if (select count(distinct coalesce(grupo, id)) from bank_cobrancas where de = eu and created_at > now() - interval '1 day') >= 10 then raise exception 'Limite de 10 cobranças por dia' using errcode = 'P0001'; end if;
end $$;
revoke all on function public.cobranca_nova(uuid, integer, text, uuid), public.cobranca_pode(text) from public, anon, authenticated;

create or replace function public.cobranca_criar(p_para uuid, p_coins integer, p_msg text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin perform cobranca_pode(p_msg); perform cobranca_nova(p_para, p_coins, p_msg, null); return cobranca_lista(); end $$;

-- dividir a conta: o total é repartido entre os amigos (e você, se quiser). O que sobra da divisão vai de 1 em 1 para os primeiros.
create or replace function public.cobranca_dividir(p_para uuid[], p_total integer, p_eu boolean, p_msg text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g uuid := gen_random_uuid(); l uuid[]; n int; partes int; i int := 0; u uuid;
begin
  perform cobranca_pode(p_msg);
  select array_agg(x order by o) into l from (select x, min(o) o from unnest(p_para) with ordinality t(x, o) where x is not null and x <> auth.uid() group by x) q;
  n := coalesce(array_length(l, 1), 0); partes := n + case when p_eu then 1 else 0 end;
  if n < 1 or n > 10 then raise exception 'Escolha de 1 a 10 amigos' using errcode = 'P0001'; end if;
  if p_total is null or p_total < partes or p_total > 5000 then raise exception 'O valor precisa dar pelo menos 1 moeda para cada um, até 5.000 no total' using errcode = 'P0001'; end if;
  foreach u in array l loop i := i + 1; perform cobranca_nova(u, p_total / partes + case when i <= p_total % partes then 1 else 0 end, p_msg, g); end loop;
  return cobranca_lista();
end $$;

create or replace function public.cobranca_lembrar(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c bank_cobrancas;
begin
  perform cobranca_vence(auth.uid());
  update bank_cobrancas set lembrete = now() where id = p_id and de = auth.uid() and st = 'aberta' and (coalesce(lembrete, created_at) at time zone 'America/Sao_Paulo')::date < w_today() returning * into c;
  if not found then raise exception 'Dá para lembrar uma vez por dia, a partir de amanhã' using errcode = 'P0001'; end if;
  perform bank_aviso(c.para, 'Lembrete de cobrança', bank_nome(c.de) || ' está esperando ' || c.coins || ' Enzola Coins' || case when c.msg <> '' then ': “' || c.msg || '”' else '.' end);
  return cobranca_lista();
end $$;

drop function if exists public.cobranca_resp(uuid, boolean);
create or replace function public.cobranca_resp(p_id uuid, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); c bank_cobrancas; r jsonb;
begin
  perform cobranca_vence(eu);
  select * into c from bank_cobrancas where id = p_id and (de = eu or para = eu) for update;
  if not found then raise exception 'Não achei esta cobrança' using errcode = 'P0001'; end if;
  if c.st = 'paga' and c.para = eu and p_ok then r := bank_pix(p_to => c.de, p_coins => c.coins, p_msg => nullif(c.msg, ''), p_key => c.id);   -- já paga: só devolve o recibo
  elsif c.st = 'vencida' then raise exception 'Esta cobrança venceu' using errcode = 'P0001';
  elsif c.st <> 'aberta' then raise exception 'Esta cobrança já foi resolvida' using errcode = 'P0001';
  elsif c.de = eu then update bank_cobrancas set st = 'cancelada' where id = p_id;
  elsif p_ok then
    r := bank_pix(p_to => c.de, p_coins => c.coins, p_msg => nullif(c.msg, ''), p_key => c.id);   -- mesmas regras e limites do Pix; se faltar saldo, nada muda
    update bank_cobrancas set st = 'paga' where id = p_id;
  else
    update bank_cobrancas set st = 'recusada' where id = p_id;
    perform bank_aviso(c.de, 'Cobrança recusada', bank_nome(eu) || ' recusou a sua cobrança de ' || c.coins || ' moedas.');
  end if;
  return jsonb_build_object('lista', cobranca_lista(), 'wallet', w_json(eu), 'recibo', r -> 'recibo');
end $$;
revoke all on function public.cobranca_lista(), public.cobranca_criar(uuid, integer, text), public.cobranca_dividir(uuid[], integer, boolean, text), public.cobranca_lembrar(uuid), public.cobranca_resp(uuid, boolean) from public, anon;
grant execute on function public.cobranca_lista(), public.cobranca_criar(uuid, integer, text), public.cobranca_dividir(uuid[], integer, boolean, text), public.cobranca_lembrar(uuid), public.cobranca_resp(uuid, boolean) to authenticated;
notify pgrst, 'reload schema';
