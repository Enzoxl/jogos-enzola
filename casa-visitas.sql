-- =====================================================================
-- Jogos Enzola — Casa do Enzola: visitar a casa dos amigos, curtir e deixar recado
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- =====================================================================
create table if not exists public.casa_publica (
  user_id uuid primary key references auth.users(id) on delete cascade, d jsonb not null, updated_at timestamptz not null default now()
);
create table if not exists public.casa_curtidas (
  dono uuid not null references auth.users(id) on delete cascade, quem uuid not null references auth.users(id) on delete cascade, criado timestamptz not null default now(), primary key (dono, quem)
);
create table if not exists public.casa_recados (
  id bigint generated always as identity primary key, dono uuid not null references auth.users(id) on delete cascade, quem uuid not null references auth.users(id) on delete cascade,
  texto text not null check (char_length(texto) between 1 and 140), criado timestamptz not null default now()
);
create index if not exists casa_recados_dono on public.casa_recados (dono, criado desc);
create index if not exists casa_recados_quem on public.casa_recados (quem);
create index if not exists casa_curtidas_quem on public.casa_curtidas (quem);
-- ninguém lê nem escreve direto nas tabelas: tudo passa pelas funções abaixo, que conferem a amizade
alter table public.casa_publica enable row level security;
alter table public.casa_curtidas enable row level security;
alter table public.casa_recados enable row level security;
revoke all on public.casa_publica, public.casa_curtidas, public.casa_recados from anon, authenticated;

create or replace function public.casa_publicar(p_d jsonb) returns void
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Entre na sua conta' using errcode = 'P0001'; end if;
  if p_d is null or jsonb_typeof(p_d) <> 'object' or pg_column_size(p_d) > 40000 or (select count(*) from jsonb_object_keys(p_d)) > 12 then raise exception 'Casa inválida' using errcode = 'P0001'; end if;
  if exists (select 1 from jsonb_each(p_d) e where jsonb_typeof(e.value) <> 'object' or jsonb_typeof(e.value->'i') is distinct from 'array') then raise exception 'Casa inválida' using errcode = 'P0001'; end if;
  insert into casa_publica (user_id, d) values (uid, p_d) on conflict (user_id) do update set d = excluded.d, updated_at = now();
end $$;

-- casas dos amigos, com o cômodo mais cheio de capa
create or replace function public.casa_lista() returns table (user_id uuid, comodos integer, curtidas integer, capa_k text, capa jsonb)
language sql stable security definer set search_path to 'public' as $$
  select p.user_id, (select count(*)::int from jsonb_object_keys(p.d)), (select count(*)::int from casa_curtidas c where c.dono = p.user_id), m.key, m.value
  from casa_publica p left join lateral (select e.key, e.value from jsonb_each(p.d) e order by jsonb_array_length(e.value->'i') desc, e.key limit 1) m on true
  where auth.uid() is not null and p.user_id <> auth.uid() and public.is_friend(auth.uid(), p.user_id)
  order by p.updated_at desc limit 40;
$$;

create or replace function public.casa_ver(p_dono uuid) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null or (p_dono <> uid and not public.is_friend(uid, p_dono)) then return null; end if;
  select jsonb_build_object('d', p.d, 'curtidas', (select count(*) from casa_curtidas c where c.dono = p_dono), 'eu', exists (select 1 from casa_curtidas c where c.dono = p_dono and c.quem = uid),
    'recados', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'quem', x.quem, 'texto', x.texto, 'quando', x.criado) order by x.criado desc)
      from (select * from casa_recados where dono = p_dono order by criado desc limit 40) x), '[]'::jsonb)) into r from casa_publica p where p.user_id = p_dono;
  return r;
end $$;

create or replace function public.casa_curtir(p_dono uuid, p_on boolean) returns integer
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null or p_dono = uid or not public.is_friend(uid, p_dono) then raise exception 'Só dá para curtir a casa de amigos' using errcode = 'P0001'; end if;
  if p_on then insert into casa_curtidas (dono, quem) values (p_dono, uid) on conflict do nothing; else delete from casa_curtidas where dono = p_dono and quem = uid; end if;
  return (select count(*)::int from casa_curtidas where dono = p_dono);
end $$;

create or replace function public.casa_recado(p_dono uuid, p_texto text) returns bigint
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); t text := btrim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g')); n bigint; ruim boolean := false;
begin
  if uid is null or p_dono = uid or not public.is_friend(uid, p_dono) then raise exception 'Só dá para deixar recado na casa de amigos' using errcode = 'P0001'; end if;
  if char_length(t) < 1 or char_length(t) > 140 then raise exception 'O recado precisa ter até 140 letras' using errcode = 'P0001'; end if;
  if to_regprocedure('public.tem_odio(text)') is not null then execute 'select public.tem_odio($1)' into ruim using t; if ruim then raise exception 'Esse recado não pode ser enviado' using errcode = 'P0001'; end if; end if;
  if (select count(*) from casa_recados where quem = uid and criado > now() - interval '1 day') >= 30 then raise exception 'Você já deixou muitos recados hoje' using errcode = 'P0001'; end if;
  insert into casa_recados (dono, quem, texto) values (p_dono, uid, t) returning id into n; return n;
end $$;

create or replace function public.casa_recado_apagar(p_id bigint) returns boolean
language plpgsql security definer set search_path to 'public' as $$
begin
  delete from casa_recados where id = p_id and auth.uid() in (dono, quem); return found;
end $$;

revoke all on function public.casa_publicar(jsonb), public.casa_lista(), public.casa_ver(uuid), public.casa_curtir(uuid, boolean), public.casa_recado(uuid, text), public.casa_recado_apagar(bigint) from public, anon;
grant execute on function public.casa_publicar(jsonb), public.casa_lista(), public.casa_ver(uuid), public.casa_curtir(uuid, boolean), public.casa_recado(uuid, text), public.casa_recado_apagar(bigint) to authenticated;
notify pgrst, 'reload schema';
