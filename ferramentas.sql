-- Jogos Enzola: partes das Ferramentas que precisam do servidor.
--   1) Tier list com os amigos   2) Cobrar um amigo no Enzola Bank   3) Cofrinho do Enzola Bank
-- Rode uma vez no SQL Editor do Supabase. Pode rodar de novo sem problema: não apaga nada.
-- Sem isto o resto das ferramentas funciona igual; só estas três opções avisam que ainda não estão ativas.

-- ===== 1) Tier list com os amigos =====
create table if not exists public.tier_grupos (
  id uuid primary key default gen_random_uuid(), owner uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60), data jsonb not null check (pg_column_size(data) < 3000000), created_at timestamptz not null default now());
create table if not exists public.tier_grupo_votos (
  tier uuid not null references public.tier_grupos(id) on delete cascade, user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 40000), updated_at timestamptz not null default now(), primary key (tier, user_id));
create index if not exists tier_grupos_owner on public.tier_grupos(owner);
create index if not exists tier_grupo_votos_user on public.tier_grupo_votos(user_id);
alter table public.tier_grupos enable row level security;
alter table public.tier_grupo_votos enable row level security;
revoke all on public.tier_grupos, public.tier_grupo_votos from anon, authenticated;   -- tudo passa pelas funções

create or replace function public.tg_criar(p_title text, p_data jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare i uuid; t text := left(trim(coalesce(p_title, '')), 60);
begin
  if auth.uid() is null then raise exception 'Entre na sua conta' using errcode = 'P0001'; end if;
  if t = '' or jsonb_typeof(p_data->'rows') is distinct from 'array' or jsonb_typeof(p_data->'items') is distinct from 'array'
     or jsonb_array_length(p_data->'rows') > 12 or jsonb_array_length(p_data->'items') not between 2 and 120 then raise exception 'A lista precisa ter pelo menos 2 itens' using errcode = 'P0001'; end if;
  if (select count(*) from tier_grupos where owner = auth.uid()) >= 20 then raise exception 'Você já tem 20 listas com amigos. Apague uma antiga.' using errcode = 'P0001'; end if;
  insert into tier_grupos(owner, title, data) values (auth.uid(), t, jsonb_build_object('theme', p_data->'theme', 'rows', p_data->'rows', 'items', p_data->'items')) returning id into i;
  return i;
end $$;
create or replace function public.tg_ver(p_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', g.id, 'title', g.title, 'data', g.data, 'dono', g.owner = auth.uid(),
    'votos', coalesce((select jsonb_agg(jsonb_build_object('u', v.user_id, 'n', coalesce(nullif(p.nickname, ''), p.username, 'Amigo'), 'a', p.avatar, 'd', v.data) order by v.updated_at)
                       from tier_grupo_votos v left join profiles p on p.user_id = v.user_id where v.tier = g.id), '[]'::jsonb))
  from tier_grupos g where g.id = p_id and auth.uid() is not null $$;
create or replace function public.tg_votar(p_id uuid, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Entre na sua conta' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_data) is distinct from 'object' then raise exception 'dados' using errcode = 'P0001'; end if;
  if not exists (select 1 from tier_grupos where id = p_id) then raise exception 'Esta lista não existe mais' using errcode = 'P0001'; end if;
  if not exists (select 1 from tier_grupo_votos where tier = p_id and user_id = auth.uid()) and (select count(*) from tier_grupo_votos where tier = p_id) >= 100 then raise exception 'Já são 100 participantes' using errcode = 'P0001'; end if;
  insert into tier_grupo_votos(tier, user_id, data) values (p_id, auth.uid(), p_data) on conflict (tier, user_id) do update set data = excluded.data, updated_at = now();
end $$;
create or replace function public.tg_minhas() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'title', g.title, 'dono', g.owner = auth.uid(), 'n', (select count(*) from tier_grupo_votos v where v.tier = g.id)) order by g.created_at desc), '[]'::jsonb)
  from tier_grupos g where g.owner = auth.uid() or exists (select 1 from tier_grupo_votos v where v.tier = g.id and v.user_id = auth.uid()) $$;
create or replace function public.tg_apagar(p_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from tier_grupo_votos where tier = p_id and user_id = auth.uid();   -- quem não é dono só sai da lista
  delete from tier_grupos where id = p_id and owner = auth.uid() $$;
revoke all on function public.tg_criar(text, jsonb), public.tg_ver(uuid), public.tg_votar(uuid, jsonb), public.tg_minhas(), public.tg_apagar(uuid) from public, anon;
grant execute on function public.tg_criar(text, jsonb), public.tg_ver(uuid), public.tg_votar(uuid, jsonb), public.tg_minhas(), public.tg_apagar(uuid) to authenticated;

-- ===== 2) Cobrar um amigo =====
create table if not exists public.bank_cobrancas (
  id uuid primary key default gen_random_uuid(), de uuid not null references auth.users(id) on delete cascade, para uuid not null references auth.users(id) on delete cascade,
  coins integer not null check (coins between 1 and 500), msg text not null default '', st text not null default 'aberta' check (st in ('aberta', 'paga', 'recusada', 'cancelada')),
  created_at timestamptz not null default now(), check (de <> para));
create index if not exists bank_cobrancas_de on public.bank_cobrancas(de, st);
create index if not exists bank_cobrancas_para on public.bank_cobrancas(para, st);
alter table public.bank_cobrancas enable row level security;
revoke all on public.bank_cobrancas from anon, authenticated;

-- aviso que só o servidor manda (mesmo jeito do aviso de moderador)
create or replace function public.bank_aviso(p_para uuid, p_t text, p_b text) returns void
language plpgsql security definer set search_path = public as $$
declare claims text := current_setting('request.jwt.claims', true); sub text := current_setting('request.jwt.claim.sub', true);
begin
  begin
    perform set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);
    insert into notifications (user_id, kind, payload) values (p_para, 'aviso', jsonb_build_object('title', p_t, 'body', p_b, 'url', '#pacote/bank/pix'));
  exception when others then null;
  end;
  perform set_config('request.jwt.claims', coalesce(claims, ''), true), set_config('request.jwt.claim.sub', coalesce(sub, ''), true);
end $$;
revoke all on function public.bank_aviso(uuid, text, text) from public, anon, authenticated;

create or replace function public.cobranca_lista() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x.j order by x.at desc), '[]'::jsonb) from (
    select c.created_at at, jsonb_build_object('id', c.id, 'minha', c.de = auth.uid(), 'coins', c.coins, 'msg', c.msg, 'st', c.st, 'at', c.created_at,
      'u', p.user_id, 'n', coalesce(nullif(p.nickname, ''), p.username, 'Amigo'), 'a', p.avatar) j
    from bank_cobrancas c left join profiles p on p.user_id = case when c.de = auth.uid() then c.para else c.de end
    where (c.de = auth.uid() or c.para = auth.uid()) and (c.st = 'aberta' or c.created_at > now() - interval '7 days') order by c.created_at desc limit 40) x $$;
create or replace function public.cobranca_criar(p_para uuid, p_coins integer, p_msg text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); q text;
begin
  if eu is null then raise exception 'Faça login primeiro' using errcode = 'P0001'; end if;
  if eh_convidado(eu) then raise exception 'Crie uma conta para cobrar' using errcode = 'P0001'; end if;
  if p_coins is null or p_coins not between 1 and 500 then raise exception 'O valor vai de 1 a 500 moedas' using errcode = 'P0001'; end if;
  if not are_friends(eu, p_para) then raise exception 'Só dá para cobrar amigos' using errcode = 'P0001'; end if;
  if (select count(*) from bank_cobrancas where de = eu and para = p_para and st = 'aberta') >= 2 then raise exception 'Você já tem cobranças abertas para esse amigo' using errcode = 'P0001'; end if;
  if (select count(*) from bank_cobrancas where de = eu and created_at > now() - interval '1 day') >= 10 then raise exception 'Limite de 10 cobranças por dia' using errcode = 'P0001'; end if;
  insert into bank_cobrancas(de, para, coins, msg) values (eu, p_para, p_coins, left(trim(coalesce(p_msg, '')), 80));
  select coalesce(nullif(nickname, ''), username, 'Um amigo') into q from profiles where user_id = eu;
  perform bank_aviso(p_para, '💸 Cobrança no Enzola Bank', left(q, 40) || ' pediu ' || p_coins || ' Enzola Coins' || case when trim(coalesce(p_msg, '')) <> '' then ': “' || left(trim(p_msg), 80) || '”' else '.' end);
  return cobranca_lista();
end $$;
create or replace function public.cobranca_resp(p_id uuid, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); c bank_cobrancas;
begin
  select * into c from bank_cobrancas where id = p_id and st = 'aberta' and (de = eu or para = eu) for update;
  if not found then raise exception 'Esta cobrança já foi resolvida' using errcode = 'P0001'; end if;
  if c.de = eu then update bank_cobrancas set st = 'cancelada' where id = p_id;
  elsif p_ok then
    perform bank_pix(p_to => c.de, p_coins => c.coins, p_msg => nullif(c.msg, ''));   -- mesmas regras e limites do Pix; se faltar saldo, nada muda
    update bank_cobrancas set st = 'paga' where id = p_id;
  else update bank_cobrancas set st = 'recusada' where id = p_id; end if;
  return cobranca_lista();
end $$;
revoke all on function public.cobranca_lista(), public.cobranca_criar(uuid, integer, text), public.cobranca_resp(uuid, boolean) from public, anon;
grant execute on function public.cobranca_lista(), public.cobranca_criar(uuid, integer, text), public.cobranca_resp(uuid, boolean) to authenticated;

-- ===== 3) Cofrinho =====
create table if not exists public.bank_cofres (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 40), meta integer not null check (meta between 1 and 1000000), coins integer not null default 0 check (coins >= 0), created_at timestamptz not null default now());
create index if not exists bank_cofres_user on public.bank_cofres(user_id);
alter table public.bank_cofres enable row level security;
revoke all on public.bank_cofres from anon, authenticated;

create or replace function public.cofre_json() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('wallet', w_json(auth.uid()), 'cofres', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nome', nome, 'meta', meta, 'coins', coins) order by created_at) from bank_cofres where user_id = auth.uid()), '[]'::jsonb)) $$;
create or replace function public.cofre_criar(p_nome text, p_meta integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); n text := left(trim(coalesce(p_nome, '')), 40);
begin
  perform w_lock(eu);
  if n = '' or p_meta is null or p_meta not between 1 and 1000000 then raise exception 'Coloque um nome e uma meta' using errcode = 'P0001'; end if;
  if (select count(*) from bank_cofres where user_id = eu) >= 6 then raise exception 'Você pode ter até 6 cofrinhos' using errcode = 'P0001'; end if;
  insert into bank_cofres(user_id, nome, meta) values (eu, n, p_meta); return cofre_json();
end $$;
-- guardar (positivo) ou tirar (negativo). O movimento entra no extrato com 0 moedas e o valor na nota, para não contar como ganho nem gasto.
create or replace function public.cofre_mexer(p_id uuid, p_coins integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); w wallets; c bank_cofres;
begin
  w := w_lock(eu); select * into c from bank_cofres where id = p_id and user_id = eu for update;
  if not found then raise exception 'Cofrinho não encontrado' using errcode = 'P0001'; end if;
  if coalesce(p_coins, 0) = 0 or abs(p_coins) > 1000000 then raise exception 'Digite quantas moedas' using errcode = 'P0001'; end if;
  if p_coins > w.coins then raise exception 'Saldo insuficiente' using errcode = 'P0001'; end if;
  if -p_coins > c.coins then raise exception 'O cofrinho tem só % moedas', c.coins using errcode = 'P0001'; end if;
  update wallets set coins = coins - p_coins, updated_at = now() where user_id = eu;
  update bank_cofres set coins = coins + p_coins where id = p_id;
  insert into wallet_log(user_id, kind, coins, item, note) values (eu, case when p_coins > 0 then 'cofre_in' else 'cofre_out' end, 0, c.nome, abs(p_coins)::text);
  return cofre_json();
end $$;
create or replace function public.cofre_apagar(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); c bank_cofres;
begin
  perform w_lock(eu); delete from bank_cofres where id = p_id and user_id = eu returning * into c;
  if found and c.coins > 0 then   -- o que estava guardado volta para o saldo
    update wallets set coins = coins + c.coins, updated_at = now() where user_id = eu;
    insert into wallet_log(user_id, kind, coins, item, note) values (eu, 'cofre_out', 0, c.nome, c.coins::text);
  end if;
  return cofre_json();
end $$;
revoke all on function public.cofre_json(), public.cofre_criar(text, integer), public.cofre_mexer(uuid, integer), public.cofre_apagar(uuid) from public, anon;
grant execute on function public.cofre_json(), public.cofre_criar(text, integer), public.cofre_mexer(uuid, integer), public.cofre_apagar(uuid) to authenticated;
notify pgrst, 'reload schema';
