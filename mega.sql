-- =====================================================================
-- Jogos Enzola — Mega do Enzola: loteria semanal, só com Enzola Coins
-- 6 números de 1 a 30. Sorteio no servidor, todo sábado às 20h (Brasília).
-- pote: prêmio da sena (6 acertos), acumula até sair. semana: garantido para quem acertar mais, dividido se empatar.
-- Pode rodar mais de uma vez. Depende da carteira (w_lock, w_json) e do pg_cron.
-- =====================================================================
create table if not exists public.mega_concursos (
  n integer primary key, fecha timestamptz not null, especial boolean not null default false,   -- reservado para concursos com nome próprio
  pote integer not null check (pote >= 0), semana integer not null default 3000 check (semana >= 0), vendidas integer not null default 0,
  nums smallint[], sorteado_at timestamptz, pago boolean not null default false, resumo jsonb not null default '{}'
);
create table if not exists public.mega_cartelas (
  id bigint generated always as identity primary key, n integer not null references public.mega_concursos(n),
  user_id uuid not null references auth.users(id) on delete cascade, nums smallint[] not null,
  acertos smallint, premio integer not null default 0, created_at timestamptz not null default now(),
  unique (n, user_id, nums)
);
create index if not exists mega_cartelas_user on public.mega_cartelas (user_id, n desc);
-- ninguém lê nem grava direto: tudo passa pelas funções abaixo
alter table public.mega_concursos enable row level security;
alter table public.mega_cartelas enable row level security;
revoke all on public.mega_concursos, public.mega_cartelas from public, anon, authenticated;

-- primeiro sábado às 20h depois de um momento
create or replace function public.mega_sabado(t timestamptz) returns timestamptz language sql stable set search_path = '' as $$
  select min(x) from (select ((d::date + time '20:00') at time zone 'America/Sao_Paulo') x
    from generate_series((t at time zone 'America/Sao_Paulo')::date::timestamp, (t at time zone 'America/Sao_Paulo')::date::timestamp + interval '8 days', interval '1 day') d
    where extract(isodow from d) = 6) s where x > t
$$;

-- faz os sorteios que já venceram e abre o próximo concurso
create or replace function public.mega_sorteia() returns void language plpgsql security definer set search_path = 'public' as $$
declare c public.mega_concursos; r smallint[]; mx integer; g integer; parte integer; g6 integer; u record; prox timestamptz;
begin
  loop
    select * into c from public.mega_concursos where nums is null and fecha <= now() order by n limit 1 for update;
    exit when c.n is null;
    -- 6 bolas sem repetir, na ordem em que saem; gen_random_bytes é aleatório de verdade (pgcrypto)
    select array_agg(x.b order by x.s) into r from (select b::smallint as b, extensions.gen_random_bytes(16) as s from generate_series(1, 30) b order by s limit 6) x;
    update public.mega_cartelas k set acertos = (select count(*) from unnest(k.nums) z where z = any(r)) where k.n = c.n;
    update public.mega_cartelas set premio = case acertos when 3 then 30 when 4 then 300 when 5 then 1500 else 0 end where n = c.n;
    select max(acertos) into mx from public.mega_cartelas where n = c.n;
    g := 0; parte := 0;
    if mx >= 1 then
      select count(*) into g from public.mega_cartelas where n = c.n and acertos = mx;
      parte := greatest(1, c.semana / g);
      update public.mega_cartelas set premio = premio + parte where n = c.n and acertos = mx;
    end if;
    select count(*) into g6 from public.mega_cartelas where n = c.n and acertos = 6;
    if g6 > 0 then update public.mega_cartelas set premio = premio + c.pote / g6 where n = c.n and acertos = 6; end if;
    for u in select user_id, sum(premio)::integer as t from public.mega_cartelas where n = c.n and premio > 0 group by user_id order by user_id loop
      perform public.w_lock(u.user_id);
      update public.wallets set coins = coins + u.t, updated_at = now() where user_id = u.user_id;
      insert into public.wallet_log (user_id, kind, source, coins, ref, note) values (u.user_id, 'mega_win', 'mega', u.t, 'mega:' || c.n, 'Concurso ' || c.n);
    end loop;
    update public.mega_concursos set nums = r, sorteado_at = now(), pago = g > 0,
      resumo = jsonb_build_object('max', coalesce(mx, 0), 'g', g, 'parte', parte, 'sena', g6,
        'f', (select jsonb_build_object('3', count(*) filter (where acertos = 3), '4', count(*) filter (where acertos = 4), '5', count(*) filter (where acertos = 5), '6', count(*) filter (where acertos = 6)) from public.mega_cartelas where n = c.n))
      where n = c.n;
    prox := public.mega_sabado(greatest(now(), c.fecha));
    insert into public.mega_concursos (n, fecha, especial, pote) values (c.n + 1, prox, false, case when g6 > 0 then 10000 else c.pote + 1000 end) on conflict do nothing;
    -- aviso igual para todo mundo que jogou, sem contar o resultado antes da hora
    insert into public.notifications (user_id, kind, payload)
      select distinct k.user_id, 'aviso', jsonb_build_object('title', 'Saiu o sorteio da Mega do Enzola', 'body', 'Concurso ' || c.n || ': veja as bolas saindo e confira suas cartelas.', 'url', '#minigames/mega', 'img', 'capas/mega.webp')
      from public.mega_cartelas k where k.n = c.n;
  end loop;
end $$;

create or replace function public.mega_json(uid uuid) returns jsonb language sql stable security definer set search_path = 'public' as $$
  select jsonb_build_object('agora', now(), 'preco', 10, 'max', 10,
    'atual', (select jsonb_build_object('n', c.n, 'fecha', c.fecha, 'pote', c.pote, 'semana', c.semana, 'especial', c.especial, 'vendidas', c.vendidas, 'pessoas', (select count(distinct k.user_id) from public.mega_cartelas k where k.n = c.n)) from public.mega_concursos c where c.nums is null order by c.n limit 1),
    'minhas', coalesce((select jsonb_agg(k.nums order by k.id) from public.mega_cartelas k where k.user_id = uid and k.n = (select min(c.n) from public.mega_concursos c where c.nums is null)), '[]'),
    'ult', coalesce((select jsonb_agg(jsonb_build_object('n', c.n, 'nums', c.nums, 'em', c.sorteado_at, 'fecha', c.fecha, 'pote', c.pote, 'semana', c.semana, 'especial', c.especial, 'pago', c.pago, 'vendidas', c.vendidas, 'resumo', c.resumo,
        'minhas', coalesce((select jsonb_agg(jsonb_build_object('nums', k.nums, 'a', k.acertos, 'p', k.premio) order by k.premio desc, k.acertos desc, k.id) from public.mega_cartelas k where k.n = c.n and k.user_id = uid), '[]'),
        'quem', coalesce((select jsonb_agg(jsonb_build_object('nome', q.nome, 'a', q.a, 'p', q.p) order by q.p desc, q.nome) from (
           select coalesce(nullif(f.nickname, ''), f.username, 'Jogador') as nome, max(k.acertos) as a, sum(k.premio) as p from public.mega_cartelas k left join public.profiles f on f.user_id = k.user_id where k.n = c.n and k.premio > 0 group by k.user_id, 1 order by 3 desc limit 20) q), '[]')) order by c.n desc)
      from (select * from public.mega_concursos where nums is not null order by n desc limit 12) c), '[]'))
$$;

create or replace function public.mega_get() returns jsonb language plpgsql security definer set search_path = 'public' as $$
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  perform public.mega_sorteia(); return public.mega_json(auth.uid());
end $$;

-- p_nums: lista de cartelas, cada uma com 6 números. Ou entram todas, ou nenhuma.
create or replace function public.mega_joga(p_nums jsonb) returns jsonb language plpgsql security definer set search_path = 'public' as $$
declare uid uuid := auth.uid(); c public.mega_concursos; w public.wallets; j jsonb; a smallint[]; q integer; ja integer;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if public.eh_convidado(uid) then raise exception 'Crie uma conta para jogar na Mega'; end if;
  if jsonb_typeof(p_nums) <> 'array' then raise exception 'Cartela inválida'; end if;
  q := jsonb_array_length(p_nums); if q < 1 or q > 10 then raise exception 'Jogue de 1 a 10 cartelas'; end if;
  perform public.mega_sorteia();
  select * into c from public.mega_concursos where nums is null order by n limit 1 for update;
  if c.n is null or c.fecha <= now() then raise exception 'As apostas deste concurso fecharam'; end if;
  w := public.w_lock(uid);
  select count(*) into ja from public.mega_cartelas where n = c.n and user_id = uid;
  if ja + q > 10 then raise exception 'São até 10 cartelas por concurso. Você já tem %', ja; end if;
  if w.coins < q * 10 then raise exception 'Faltam % Enzola Coins', q * 10 - w.coins; end if;
  for j in select * from jsonb_array_elements(p_nums) loop
    if jsonb_typeof(j) <> 'array' or exists (select 1 from jsonb_array_elements(j) e where e::text !~ '^[0-9]{1,2}$') then raise exception 'Cartela inválida'; end if;
    select array_agg(distinct e::smallint order by e::smallint) into a from jsonb_array_elements_text(j) e;
    if jsonb_array_length(j) <> 6 or cardinality(a) <> 6 or a[1] < 1 or a[6] > 30 then raise exception 'Escolha 6 números diferentes, de 1 a 30'; end if;
    begin insert into public.mega_cartelas (n, user_id, nums) values (c.n, uid, a);
    exception when unique_violation then raise exception 'Você já tem uma cartela com esses 6 números'; end;
  end loop;
  update public.wallets set coins = coins - q * 10, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, source, coins, note) values (uid, 'mega_bet', 'mega', -q * 10, 'Concurso ' || c.n || ': ' || q || case when q = 1 then ' cartela' else ' cartelas' end);
  update public.mega_concursos set pote = pote + q * 10, vendidas = vendidas + q where n = c.n;   -- tudo o que é apostado engorda o prêmio
  return public.mega_json(uid) || jsonb_build_object('wallet', public.w_json(uid));
end $$;

revoke all on function public.mega_sorteia(), public.mega_json(uuid), public.mega_get(), public.mega_joga(jsonb), public.mega_sabado(timestamptz) from public, anon, authenticated;
grant execute on function public.mega_get(), public.mega_joga(jsonb) to authenticated;

-- concurso 1: o primeiro sábado com pelo menos 2 dias para apostar
insert into public.mega_concursos (n, fecha, especial, pote)
  select 1, f, false, 10000 from (select public.mega_sabado(now() + interval '2 days') f) x where not exists (select 1 from public.mega_concursos);

-- 23h UTC = 20h de Brasília. O segundo horário é reserva, e abrir a tela também sorteia se algo atrasar.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('enzola-mega', '0 23 * * 6', 'select public.mega_sorteia()');
    perform cron.schedule('enzola-mega-reserva', '3 23 * * 6', 'select public.mega_sorteia()');
  end if;
end $$;
notify pgrst, 'reload schema';
