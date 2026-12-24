-- Amigo secreto pela internet: cada pessoa se inscreve por um link (sem precisar de conta).
-- As tabelas ficam fechadas; tudo passa pelas funções abaixo. O telefone só aparece para quem organiza, e o resultado só para a própria pessoa.
create table if not exists public.as_rooms (
  id uuid primary key default gen_random_uuid(), code text not null unique, owner uuid not null references auth.users(id) on delete cascade,
  name text not null, day text not null default '', price text not null default '', drawn_at timestamptz, created_at timestamptz not null default now());
create table if not exists public.as_people (
  id uuid primary key default gen_random_uuid(), room uuid not null references public.as_rooms(id) on delete cascade,
  name text not null, phone text not null, wish text not null default '', pin text not null, token text not null unique,
  target uuid references public.as_people(id) on delete set null, seen_at timestamptz, tries int not null default 0, lock_until timestamptz, created_at timestamptz not null default now());
create index if not exists as_rooms_owner_idx on public.as_rooms(owner);
create index if not exists as_people_room_idx on public.as_people(room);
create index if not exists as_people_target_idx on public.as_people(target);
create unique index if not exists as_people_nome on public.as_people(room, lower(name));
create unique index if not exists as_people_fone on public.as_people(room, phone);
alter table public.as_rooms enable row level security;
alter table public.as_people enable row level security;
revoke all on public.as_rooms, public.as_people from anon, authenticated;

create or replace function public.as_h(t text) returns text language sql immutable set search_path = public as $$ select encode(sha256(convert_to(t, 'UTF8')), 'hex') $$;

create or replace function public.as_create(p_name text, p_day text, p_price text) returns text
language plpgsql security definer set search_path = public as $$
declare c text; n text := left(trim(coalesce(p_name, '')), 40);
begin
  if auth.uid() is null then raise exception 'Entre na sua conta'; end if;
  if length(n) < 2 then raise exception 'Dê um nome para o amigo secreto'; end if;
  delete from as_rooms where created_at < now() - interval '60 days';   -- não guarda telefone de ninguém para sempre
  if (select count(*) from as_rooms where owner = auth.uid()) >= 10 then raise exception 'Você já tem 10 amigos secretos. Apague um antigo.'; end if;
  loop c := substr(md5(gen_random_uuid()::text), 1, 10); exit when not exists (select 1 from as_rooms where code = c); end loop;
  insert into as_rooms(code, owner, name, day, price) values (c, auth.uid(), n, left(trim(coalesce(p_day, '')), 20), left(trim(coalesce(p_price, '')), 20));
  return c;
end $$;

create or replace function public.as_info(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', r.name, 'day', r.day, 'price', r.price, 'drawn', r.drawn_at is not null,
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name) order by p.created_at) from as_people p where p.room = r.id), '[]'))
  from as_rooms r where r.code = p_code $$;

create or replace function public.as_join(p_code text, p_name text, p_phone text, p_pin text, p_wish text) returns text
language plpgsql security definer set search_path = public as $$
declare r as_rooms; n text := regexp_replace(left(trim(coalesce(p_name, '')), 30), '\s+', ' ', 'g'); f text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'); t text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''); i uuid := gen_random_uuid();
begin
  select * into r from as_rooms where code = p_code for update;
  if not found then raise exception 'Este amigo secreto não existe mais'; end if;
  if r.drawn_at is not null then raise exception 'O sorteio já foi feito'; end if;
  if length(n) < 2 then raise exception 'Escreva o seu nome'; end if;
  if length(f) in (10, 11) then f := '55' || f; end if;
  if f !~ '^[1-9]\d{10,14}$' then raise exception 'Confira o número: DDD e telefone'; end if;
  if coalesce(p_pin, '') !~ '^\d{4}$' then raise exception 'O código precisa ter 4 números'; end if;
  if (select count(*) from as_people where room = r.id) >= 100 then raise exception 'Já são 100 participantes'; end if;
  if exists (select 1 from as_people where room = r.id and lower(name) = lower(n)) then raise exception 'Já tem alguém com esse nome. Coloque o sobrenome.'; end if;
  if exists (select 1 from as_people where room = r.id and phone = f) then raise exception 'Esse número já está inscrito'; end if;
  insert into as_people(id, room, name, phone, wish, pin, token) values (i, r.id, n, f, left(trim(coalesce(p_wish, '')), 200), as_h(i || ':' || p_pin), as_h(t));
  return t;
end $$;

create or replace function public.as_me(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p as_people; r as_rooms; g as_people;
begin
  select * into p from as_people where token = as_h(coalesce(p_token, '')); if not found then return null; end if;
  select * into r from as_rooms where id = p.room;
  if r.drawn_at is not null and p.target is not null then
    select * into g from as_people where id = p.target; update as_people set seen_at = coalesce(seen_at, now()) where id = p.id;
  end if;
  return jsonb_build_object('code', r.code, 'me', p.name, 'wish', p.wish, 'drawn', r.drawn_at is not null, 'target', g.name, 'target_wish', g.wish);
end $$;

-- em outro aparelho: nome + código de 4 números. Depois de 5 erros, espera 15 minutos.
create or replace function public.as_enter(p_code text, p_id uuid, p_pin text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p as_people; t text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  select x.* into p from as_people x join as_rooms r on r.id = x.room where x.id = p_id and r.code = p_code for update of x;
  if not found then return jsonb_build_object('erro', 'Pessoa não encontrada'); end if;
  if p.lock_until > now() then return jsonb_build_object('erro', 'Muitas tentativas. Espere 15 minutos.'); end if;
  if p.pin <> as_h(p.id || ':' || coalesce(p_pin, '')) then
    update as_people set tries = case when tries >= 4 then 0 else tries + 1 end, lock_until = case when tries >= 4 then now() + interval '15 minutes' end where id = p.id;
    return jsonb_build_object('erro', 'Código errado');
  end if;
  update as_people set token = as_h(t), tries = 0, lock_until = null where id = p.id;
  return jsonb_build_object('token', t);
end $$;

create or replace function public.as_leave(p_token text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  delete from as_people p using as_rooms r where r.id = p.room and r.drawn_at is null and p.token = as_h(coalesce(p_token, '')); return found;
end $$;

-- quem organiza: vê nomes e telefones, nunca quem tirou quem
create or replace function public.as_mine() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('code', r.code, 'name', r.name, 'day', r.day, 'price', r.price, 'drawn', r.drawn_at is not null,
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'phone', p.phone, 'seen', p.seen_at is not null) order by p.created_at) from as_people p where p.room = r.id), '[]')) order by r.created_at desc), '[]')
  from as_rooms r where r.owner = auth.uid() $$;

create or replace function public.as_remove(p_code text, p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  delete from as_people p using as_rooms r where r.id = p.room and r.code = p_code and r.owner = auth.uid() and r.drawn_at is null and p.id = p_id; return found;
end $$;

create or replace function public.as_delete(p_code text) returns boolean
language plpgsql security definer set search_path = public as $$
begin delete from as_rooms where code = p_code and owner = auth.uid(); return found; end $$;

-- p_bans: [["ana","bruno"], …] em minúsculas, vale para os dois lados
create or replace function public.as_draw(p_code text, p_bans jsonb default '[]') returns int
language plpgsql security definer set search_path = public as $$
declare r as_rooms; a uuid[]; b uuid[]; n int; bad boolean;
begin
  select * into r from as_rooms where code = p_code and owner = auth.uid() for update;
  if not found then raise exception 'Só quem criou pode sortear'; end if;
  if r.drawn_at is not null then raise exception 'O sorteio já foi feito'; end if;
  select array_agg(id order by id), count(*) into a, n from as_people where room = r.id;
  if n < 3 then raise exception 'Precisa de pelo menos 3 inscritos'; end if;
  for k in 1..3000 loop
    select array_agg(x order by gen_random_uuid()) into b from unnest(a) x;
    select exists (select 1 from generate_subscripts(a, 1) i where a[i] = b[i]) or exists (
      select 1 from generate_subscripts(a, 1) i join as_people p on p.id = a[i] join as_people q on q.id = b[i]
      join jsonb_array_elements(case when jsonb_typeof(p_bans) = 'array' then p_bans else '[]' end) z on (lower(p.name) = z->>0 and lower(q.name) = z->>1) or (lower(p.name) = z->>1 and lower(q.name) = z->>0)) into bad;
    if not bad then
      update as_people p set target = b[i], seen_at = null from generate_subscripts(a, 1) i where p.id = a[i];
      update as_rooms set drawn_at = now() where id = r.id; return n;
    end if;
  end loop;
  raise exception 'Não dá para sortear com essas restrições. Tire alguma regra.';
end $$;

do $$ declare f text; begin
  foreach f in array array['as_h(text)','as_create(text,text,text)','as_info(text)','as_join(text,text,text,text,text)','as_me(text)','as_enter(text,uuid,text)','as_leave(text)','as_mine()','as_remove(text,uuid)','as_delete(text)','as_draw(text,jsonb)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
  end loop;
  foreach f in array array['as_info(text)','as_join(text,text,text,text,text)','as_me(text)','as_enter(text,uuid,text)','as_leave(text)'] loop execute 'grant execute on function public.' || f || ' to anon, authenticated'; end loop;
  foreach f in array array['as_create(text,text,text)','as_mine()','as_remove(text,uuid)','as_delete(text)','as_draw(text,jsonb)'] loop execute 'grant execute on function public.' || f || ' to authenticated'; end loop;
end $$;
