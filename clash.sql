-- =====================================================================
-- Jogos Enzola — Clash Enzola: sala online, troféus, ranking entre amigos, progresso salvo na conta e moedas
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================

-- 1) sala online: canal mg:clash:CÓDIGO, só para quem está logado
drop policy if exists "clash: entrar" on realtime.messages;
drop policy if exists "clash: enviar" on realtime.messages;
create policy "clash: entrar" on realtime.messages for select to authenticated using (realtime.topic() ~ '^mg:clash:[A-Z0-9]{5}$');
create policy "clash: enviar" on realtime.messages for insert to authenticated with check (realtime.topic() ~ '^mg:clash:[A-Z0-9]{5}$');

-- 2) Enzola Coins por partida (limite por partida e por dia, como nos outros jogos)
insert into public.earn_rules (source, per_call, per_day, livre) values ('clash', 25, 80, false) on conflict (source) do nothing;

-- 3) conta de cada um e partidas. Sem política: só as funções abaixo leem e escrevem
create table if not exists public.clash_contas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  trofeus integer not null default 0 check (trofeus >= 0), melhor integer not null default 0,
  v integer not null default 0, d integer not null default 0, e integer not null default 0,
  salvo jsonb, updated_at timestamptz not null default now());
create table if not exists public.clash_partidas (
  id text primary key check (id ~ '^[a-z0-9]{8,20}$'),
  a uuid not null references auth.users(id) on delete cascade, b uuid not null references auth.users(id) on delete cascade,
  ok_a boolean not null default false, ok_b boolean not null default false,      -- cada um confirmou que entrou
  ra smallint, rb smallint, ca smallint not null default 0, cb smallint not null default 0,   -- resultado que cada um mandou (1, 0, -1) e coroas
  ta integer not null default 0, tb integer not null default 0,                  -- troféus que mudaram
  estado text not null default 'aberta' check (estado in ('aberta','fechada','anulada')),
  relato timestamptz, criada timestamptz not null default now(), check (a < b));
create index if not exists clash_partidas_a on public.clash_partidas (a, criada desc);
create index if not exists clash_partidas_b on public.clash_partidas (b, criada desc);
alter table public.clash_contas enable row level security;
alter table public.clash_partidas enable row level security;
revoke all on public.clash_contas, public.clash_partidas from anon, authenticated;

-- fecha uma partida: r é o resultado visto pelo lado "a". Ganha mais quem vence alguém mais forte
create or replace function public.clash_fecha(p_id text, r smallint) returns void
language plpgsql security definer set search_path = public as $$
declare p public.clash_partidas; xa integer; xb integer; da integer := 0; db integer := 0; hoje integer;
begin
  select * into p from public.clash_partidas where id = p_id for update;
  if not found or p.estado <> 'aberta' then return; end if;
  insert into public.clash_contas (user_id) values (p.a), (p.b) on conflict do nothing;
  perform 1 from public.clash_contas where user_id in (p.a, p.b) order by user_id for update;
  select trofeus into xa from public.clash_contas where user_id = p.a; select trofeus into xb from public.clash_contas where user_id = p.b;
  select count(*) into hoje from public.clash_partidas where a = p.a and b = p.b and estado = 'fechada' and ra is distinct from 0 and criada > now() - interval '24 hours';
  if r <> 0 and hoje < 10 then      -- a partir da 11ª partida do dia com a mesma pessoa, joga por diversão
    if r > 0 then da := least(greatest(30 + (xb - xa) / 12, 10), 50); db := -least(greatest(20 + (xb - xa) / 12, 5), 35);
    else db := least(greatest(30 + (xa - xb) / 12, 10), 50); da := -least(greatest(20 + (xa - xb) / 12, 5), 35); end if;
    da := greatest(da, -xa); db := greatest(db, -xb);
  end if;
  update public.clash_contas set trofeus = trofeus + da, melhor = greatest(melhor, trofeus + da), v = v + (r > 0)::int, d = d + (r < 0)::int, e = e + (r = 0)::int, updated_at = now() where user_id = p.a;
  update public.clash_contas set trofeus = trofeus + db, melhor = greatest(melhor, trofeus + db), v = v + (r < 0)::int, d = d + (r > 0)::int, e = e + (r = 0)::int, updated_at = now() where user_id = p.b;
  update public.clash_partidas set estado = 'fechada', ta = da, tb = db, ra = r, rb = -r where id = p_id;
end $$;

-- partidas em que só um mandou o resultado: vale esse, depois de 2 minutos (o outro fechou o jogo)
create or replace function public.clash_vence(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p record;
begin
  delete from public.clash_partidas where (a = p_uid or b = p_uid) and estado = 'aberta' and relato is null and criada < now() - interval '1 hour';
  for p in select * from public.clash_partidas where (a = p_uid or b = p_uid) and estado = 'aberta' and relato < now() - interval '2 minutes' order by id loop
    if p.ok_a and p.ok_b then perform public.clash_fecha(p.id, coalesce(p.ra, -p.rb)::smallint);
    else update public.clash_partidas set estado = 'anulada' where id = p.id and estado = 'aberta'; end if;
  end loop;
end $$;

-- os dois chamam ao começar: só vale troféu a partida que os dois confirmaram
create or replace function public.clash_comeca(p_id text, p_rival uuid) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); x uuid; y uuid;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if p_rival is null or p_rival = uid or not exists (select 1 from public.profiles where user_id = p_rival) then raise exception 'Rival inválido'; end if;
  x := least(uid, p_rival); y := greatest(uid, p_rival);
  if (select count(*) from public.clash_partidas where (a = uid or b = uid) and criada > now() - interval '1 hour') >= 60 then raise exception 'Muitas partidas em pouco tempo'; end if;
  insert into public.clash_partidas (id, a, b) values (p_id, x, y) on conflict (id) do nothing;
  update public.clash_partidas set ok_a = ok_a or uid = a, ok_b = ok_b or uid = b where id = p_id and a = x and b = y and estado = 'aberta';
  if not found then raise exception 'Partida inválida'; end if;
end $$;

-- resultado: 1 venci, 0 empate, -1 perdi. Os dois precisam concordar
create or replace function public.clash_fim(p_id text, p_res integer, p_cor integer default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); p public.clash_partidas; r smallint; c smallint := least(greatest(coalesce(p_cor, 0), 0), 3);
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if p_res is null or p_res not in (-1, 0, 1) then raise exception 'Resultado inválido'; end if; r := p_res;
  select * into p from public.clash_partidas where id = p_id and uid in (a, b) for update;
  if not found then raise exception 'Partida não encontrada'; end if;
  if p.estado = 'aberta' then
    if uid = p.a and p.ra is null then p.ra := r; p.ca := c; elsif uid = p.b and p.rb is null then p.rb := r; p.cb := c; end if;
    update public.clash_partidas set ra = p.ra, rb = p.rb, ca = p.ca, cb = p.cb, relato = coalesce(relato, now()) where id = p_id;
    if p.ra is not null and p.rb is not null then
      if p.ra = -p.rb and p.ok_a and p.ok_b then perform public.clash_fecha(p_id, p.ra); else update public.clash_partidas set estado = 'anulada' where id = p_id; end if;
    end if;
    select * into p from public.clash_partidas where id = p_id;
  end if;
  return jsonb_build_object('estado', p.estado, 'mudou', case when uid = p.a then p.ta else p.tb end, 'trofeus', coalesce((select trofeus from public.clash_contas where user_id = uid), 0));
end $$;

-- minha conta, progresso salvo e últimas partidas
create or replace function public.clash_ver() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c public.clash_contas;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  perform public.clash_vence(uid); select * into c from public.clash_contas where user_id = uid;
  return jsonb_build_object('trofeus', coalesce(c.trofeus, 0), 'melhor', coalesce(c.melhor, 0), 'v', coalesce(c.v, 0), 'd', coalesce(c.d, 0), 'e', coalesce(c.e, 0), 'salvo', c.salvo,
    'ultimas', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'n', x.n, 'r', x.r, 'eu', x.eu, 'ele', x.ele, 't', x.t) order by x.criada desc) from (
      select p.id, p.criada, coalesce(nullif(pr.nickname, ''), pr.username, 'Jogador') n, case when p.a = uid then p.ra else p.rb end r, case when p.a = uid then p.ca else p.cb end eu,
        case when p.a = uid then p.cb else p.ca end ele, case when p.a = uid then p.ta else p.tb end t
      from public.clash_partidas p left join public.profiles pr on pr.user_id = case when p.a = uid then p.b else p.a end
      where (p.a = uid or p.b = uid) and p.estado = 'fechada' order by p.criada desc limit 8) x), '[]'::jsonb));
end $$;

-- ranking: eu e meus amigos
create or replace function public.clash_ranking() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', x.user_id, 'n', x.n, 't', x.trofeus, 'v', x.v, 'd', x.d) order by x.trofeus desc, x.v desc, x.n), '[]'::jsonb) from (
    select c.user_id, c.trofeus, c.v, c.d, coalesce(nullif(p.nickname, ''), p.username, 'Jogador') n from public.clash_contas c join public.profiles p on p.user_id = c.user_id
    where c.v + c.d + c.e > 0 and (c.user_id = auth.uid() or public.are_friends(auth.uid(), c.user_id)) order by c.trofeus desc, c.v desc limit 50) x $$;

-- progresso do modo solo (estrelas, sementes, itens e baralho), para valer em qualquer aparelho
create or replace function public.clash_salva(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if p is null or jsonb_typeof(p) <> 'object' or length(p::text) > 4000 then raise exception 'Progresso inválido'; end if;
  insert into public.clash_contas (user_id, salvo) values (uid, p) on conflict (user_id) do update set salvo = excluded.salvo, updated_at = now();
end $$;

revoke all on function public.clash_fecha(text, smallint), public.clash_vence(uuid), public.clash_comeca(text, uuid), public.clash_fim(text, integer, integer), public.clash_ver(), public.clash_ranking(), public.clash_salva(jsonb) from public, anon, authenticated;
grant execute on function public.clash_comeca(text, uuid), public.clash_fim(text, integer, integer), public.clash_ver(), public.clash_ranking(), public.clash_salva(jsonb) to authenticated;
notify pgrst, 'reload schema';
select 'Pronto: Clash Enzola' as resultado;
