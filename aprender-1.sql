-- =====================================================================
-- Jogos Enzola — Bloco H, parte 2: Show com amigos, Árvore, Meu Bichinho e Álbum
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================

-- 1) moedas do Meu Bichinho: 10 pelo cuidado do dia e até 10 nos minijogos
insert into public.earn_rules (source, per_call, per_day, livre) values ('pet', 10, 20, false)
on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;

-- 2) sala do Show com amigos (canal mg:show:CODIGO)
drop policy if exists "show: entrar" on realtime.messages;
create policy "show: entrar" on realtime.messages for select to authenticated using (realtime.topic() ~ '^mg:show:[A-Z0-9]{5}$');
drop policy if exists "show: enviar" on realtime.messages;
create policy "show: enviar" on realtime.messages for insert to authenticated with check (realtime.topic() ~ '^mg:show:[A-Z0-9]{5}$');

-- 3) visitas: regar a árvore e fazer carinho no bichinho dos amigos (uma vez por dia em cada um)
create table if not exists public.mimos (
  tipo text not null check (tipo in ('arvore', 'pet')), dono uuid not null references auth.users(id) on delete cascade, quem uuid not null references auth.users(id) on delete cascade,
  dia date not null, q smallint not null default 0, visto boolean not null default false, criado timestamptz not null default now(), primary key (tipo, dono, quem, dia)
);
create index if not exists mimos_quem on public.mimos (quem, dia);
alter table public.mimos enable row level security;   -- ninguém lê nem escreve direto: só pelas funções, que conferem a amizade
revoke all on public.mimos from anon, authenticated;

create or replace function public.mimo_lista(p_tipo text) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return '[]'::jsonb; end if;
  if p_tipo = 'arvore' then
    return coalesce((select jsonb_agg(x) from (select g.user_id as id, g.data -> 'q' as q, g.data -> 'xp' as xp, g.data -> 'enf' as enf,
        exists (select 1 from mimos m where m.tipo = 'arvore' and m.dono = g.user_id and m.quem = uid and m.dia = public.w_today()) as feito
      from game_saves g where g.game = 'arvore' and g.user_id <> uid and public.is_friend(uid, g.user_id) and g.updated_at > now() - interval '30 days' order by g.updated_at desc limit 30) x), '[]'::jsonb);
  end if;
  return coalesce((select jsonb_agg(x) from (select p.user_id as id, (p.settings -> 'pet') - 'car' as pet,
      exists (select 1 from mimos m where m.tipo = 'pet' and m.dono = p.user_id and m.quem = uid and m.dia = public.w_today()) as feito
    from profiles p where jsonb_typeof(p.settings -> 'pet') = 'object' and coalesce(p.settings -> 'pet' ->> 'name', '') <> '' and p.user_id <> uid and public.is_friend(uid, p.user_id) order by p.updated_at desc limit 30) x), '[]'::jsonb);
end $$;

create or replace function public.mimo_dar(p_tipo text, p_dono uuid, p_q integer default 0) returns boolean
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null or p_dono = uid or not public.is_friend(uid, p_dono) then raise exception 'Só dá para visitar amigos' using errcode = 'P0001'; end if;
  if p_tipo not in ('arvore', 'pet') or p_q is null or p_q < 0 or p_q > 20 then raise exception 'Visita inválida' using errcode = 'P0001'; end if;
  insert into mimos (tipo, dono, quem, dia, q) values (p_tipo, p_dono, uid, public.w_today(), p_q) on conflict do nothing;
  return found;   -- falso = já foi hoje
end $$;

-- o dono recebe os mimos que ainda não viu, uma vez só
create or replace function public.mimo_pegar(p_tipo text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null then return '[]'::jsonb; end if;
  with n as (update mimos set visto = true where tipo = p_tipo and dono = uid and not visto returning quem, q, dia)
  select coalesce(jsonb_agg(jsonb_build_object('quem', quem, 'q', q)), '[]'::jsonb) into r from n where dia >= public.w_today() - 7;
  delete from mimos where dono = uid and dia < public.w_today() - 30; return r;
end $$;

-- 4) Álbum: figurinhas raras e lendárias saem menos nos baús (quem já tem continua com elas)
update public.album_photos set rar = case
  when id in ('h02', 'h37', 'h46', 'h60') then 0.15
  when id in ('h05', 'h07', 'h11', 'h19', 'h20', 'h25', 'h31', 'h38', 'h42', 'h47', 'h48', 'h52', 'h57', 'h61') then 0.4
  else 1 end;

-- 3 repetidas quaisquer (iguais ou diferentes) por 1 que falta. A original de cada uma nunca sai do álbum.
create or replace function public.wallet_combina3(p_usa text[], p_quer text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); w public.wallets; r record;
begin
  w := public.w_lock(uid);
  if p_usa is null or cardinality(p_usa) <> 3 then raise exception 'Escolha 3 figurinhas repetidas'; end if;
  if not exists (select 1 from public.album_photos where id = p_quer) then raise exception 'Figurinha não encontrada'; end if;
  if public.w_int(w.album -> p_quer) > 0 then raise exception 'Você já tem essa figurinha'; end if;
  for r in select u.id, count(*)::int as n from unnest(p_usa) u(id) group by u.id loop
    if r.id is null or not exists (select 1 from public.album_photos where id = r.id) then raise exception 'Figurinha não encontrada'; end if;
    if public.w_int(w.album -> r.id) < r.n + 1 then raise exception 'Uma dessas figurinhas não está mais repetida'; end if;
    w.album := public.w_inc(w.album, r.id, -r.n);
  end loop;
  update public.wallets set album = public.w_inc(w.album, p_quer, 1), updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, item, ref) values (uid, 'combina', p_quer, array_to_string(p_usa, ','));
  return public.w_json(uid);
end $$;

-- prêmio por página completa (6 figurinhas, na ordem do álbum): 60 moedas e 1 baú raro, uma vez por página
create or replace function public.wallet_album_pagina(p_pagina integer) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); w public.wallets; n integer; t integer;
begin
  w := public.w_lock(uid);
  select count(*), count(*) filter (where public.w_int(w.album -> x.id) > 0) into n, t from (select id, (row_number() over (order by id) - 1) / 6 + 1 as pg from public.album_photos) x where x.pg = p_pagina;
  if n = 0 then raise exception 'Página não encontrada'; end if;
  if t < n then raise exception 'Essa página ainda não está completa'; end if;
  if exists (select 1 from public.wallet_log where user_id = uid and kind = 'pagina' and ref = p_pagina::text) then raise exception 'Você já pegou esse prêmio'; end if;
  update public.wallets set coins = coins + 60, chests = public.w_inc(chests, 'raro', 1), updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, source, item, ref, coins) values (uid, 'pagina', 'album', 'raro', p_pagina::text, 60);
  return public.w_json(uid);
end $$;

-- páginas já premiadas e amigos com repetidas das que faltam para você (só mostra quem é seu amigo)
create or replace function public.album_extras() returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); meu jsonb;
begin
  if uid is null then return null; end if; select album into meu from wallets where user_id = uid;
  return jsonb_build_object('paginas', coalesce((select jsonb_agg(ref::int) from wallet_log where user_id = uid and kind = 'pagina'), '[]'::jsonb),
    'amigos', coalesce((select jsonb_agg(jsonb_build_object('id', x.user_id, 'f', x.f) order by jsonb_array_length(x.f) desc) from (
      select w.user_id, jsonb_agg(a.id order by a.rar, a.id) as f from wallets w join album_photos a on public.w_int(w.album -> a.id) > 1 and public.w_int(coalesce(meu, '{}'::jsonb) -> a.id) = 0
      where w.user_id <> uid and public.is_friend(uid, w.user_id) group by w.user_id limit 40) x), '[]'::jsonb));
end $$;

revoke all on function public.mimo_lista(text), public.mimo_dar(text, uuid, integer), public.mimo_pegar(text), public.wallet_combina3(text[], text), public.wallet_album_pagina(integer), public.album_extras() from public, anon;
grant execute on function public.mimo_lista(text), public.mimo_dar(text, uuid, integer), public.mimo_pegar(text), public.wallet_combina3(text[], text), public.wallet_album_pagina(integer), public.album_extras() to authenticated;
notify pgrst, 'reload schema';
select 'Pronto: parte 2 do Bloco H' as resultado;
