-- Jogos Enzola: IA do Enzola (limite por dia, conversas na nuvem, @Enzola nos grupos, painel) + correção da tier list.
-- Rode uma vez no SQL Editor do Supabase. Pode rodar de novo sem problema: não apaga nada.

-- ===== 0) Tier list: "limite de 20 atingido" mesmo sem ter nenhuma =====
-- a regra contava as listas dentro da própria tabela, e o banco recusava toda criação ("infinite recursion"). A conta agora fica numa função.
create or replace function public.ct_cabe() returns boolean
language sql stable security definer set search_path = public as $$ select count(*) < 50 from public.custom_tiers where user_id = auth.uid() $$;
revoke all on function public.ct_cabe() from public, anon;
grant execute on function public.ct_cabe() to authenticated;
drop policy if exists ct_ins on public.custom_tiers;
create policy ct_ins on public.custom_tiers for insert to authenticated with check (user_id = (select auth.uid()) and (select public.ct_cabe()));

-- ===== 1) Contagem de uso e saúde da IA (só a função do servidor escreve) =====
create table if not exists public.ia_uso (user_id uuid not null references auth.users(id) on delete cascade, dia date not null, tipo text not null, n integer not null default 0, primary key (user_id, dia, tipo));
create table if not exists public.ia_dia (dia date not null, prov text not null, ok integer not null default 0, falha integer not null default 0, ms bigint not null default 0, primary key (dia, prov));
create index if not exists ia_uso_dia on public.ia_uso (dia);
alter table public.ia_uso enable row level security;
alter table public.ia_dia enable row level security;
revoke all on public.ia_uso, public.ia_dia from anon, authenticated;

create or replace function public.ia_hoje() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;
-- soma um uso e devolve quantos restam. -1: a pessoa chegou ao limite. -2: o site todo chegou.
create or replace function public.ia_conta(p_user uuid, p_tipo text, p_lim integer, p_site integer) returns integer
language plpgsql security definer set search_path = public as $$
declare d date := public.ia_hoje(); v integer;
begin
  if (select coalesce(sum(n), 0) from ia_uso where dia = d and tipo = p_tipo) >= p_site then return -2; end if;
  insert into ia_uso as u (user_id, dia, tipo, n) values (p_user, d, left(p_tipo, 20), 1)
    on conflict (user_id, dia, tipo) do update set n = u.n + 1 where u.n < p_lim returning n into v;
  if v is null or v > p_lim then return -1; end if;
  if random() < 0.01 then delete from ia_uso where dia < d - 60; delete from ia_dia where dia < d - 120; end if;
  return p_lim - v;
end $$;
create or replace function public.ia_anota(p_prov text, p_ok boolean, p_ms integer) returns void
language sql security definer set search_path = public as $$
  insert into ia_dia as t (dia, prov, ok, falha, ms) values (public.ia_hoje(), left(p_prov, 30), (p_ok)::int, (not p_ok)::int, case when p_ok then greatest(p_ms, 0) else 0 end)
  on conflict (dia, prov) do update set ok = t.ok + excluded.ok, falha = t.falha + excluded.falha, ms = t.ms + excluded.ms $$;
revoke all on function public.ia_conta(uuid, text, integer, integer), public.ia_anota(text, boolean, integer) from public, anon, authenticated;
grant execute on function public.ia_conta(uuid, text, integer, integer), public.ia_anota(text, boolean, integer) to service_role;

-- gostei / não gostei: só o número do dia, sem guardar a conversa. Até 40 por pessoa por dia.
create or replace function public.ia_voto(p_bom boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v integer;
begin
  if auth.uid() is null then return; end if;
  insert into ia_uso as u (user_id, dia, tipo, n) values (auth.uid(), public.ia_hoje(), 'voto', 1) on conflict (user_id, dia, tipo) do update set n = u.n + 1 where u.n < 40 returning n into v;
  if v is null then return; end if;
  insert into ia_dia as t (dia, prov, ok, falha) values (public.ia_hoje(), 'voto', (p_bom)::int, (not p_bom)::int) on conflict (dia, prov) do update set ok = t.ok + excluded.ok, falha = t.falha + excluded.falha;
end $$;
-- painel: só para o administrador do site
create or replace function public.ia_painel() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'Só o administrador' using errcode = 'P0001'; end if;
  return jsonb_build_object(
    'dias', coalesce((select jsonb_agg(x order by x.dia desc) from (select dia, sum(n) filter (where tipo = 'chat') as n, count(distinct user_id) filter (where tipo = 'chat') as pessoas, coalesce(sum(n) filter (where tipo = 'foto'), 0) as fotos from ia_uso where dia > public.ia_hoje() - 14 group by dia) x), '[]'::jsonb),
    'provs', coalesce((select jsonb_agg(x order by x.ok desc) from (select prov, sum(ok) as ok, sum(falha) as falha, round(sum(ms)::numeric / nullif(sum(ok), 0)) as ms, max(dia) filter (where ok > 0) as ult from ia_dia where dia > public.ia_hoje() - 7 group by prov) x), '[]'::jsonb),
    'hoje', coalesce((select jsonb_agg(x) from (select coalesce(nullif(p.nickname, ''), p.username, 'Convidado') as nome, u.n from ia_uso u left join profiles p on p.user_id = u.user_id where u.dia = public.ia_hoje() and u.tipo = 'chat' order by u.n desc limit 8) x), '[]'::jsonb));
end $$;
revoke all on function public.ia_voto(boolean), public.ia_painel() from public, anon;
grant execute on function public.ia_voto(boolean), public.ia_painel() to authenticated;

-- ===== 2) Conversas com a IA na nuvem (cada um só vê as suas; ficam as 40 mais novas) =====
create table if not exists public.ia_conversas (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null default '' check (char_length(titulo) <= 80), msgs jsonb not null default '[]'::jsonb check (pg_column_size(msgs) < 200000), updated_at timestamptz not null default now());
create index if not exists ia_conversas_dono on public.ia_conversas (user_id, updated_at desc);
alter table public.ia_conversas enable row level security;
drop policy if exists iac_tudo on public.ia_conversas;
create policy iac_tudo on public.ia_conversas for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.ia_conversas from anon;
grant select, insert, update, delete on public.ia_conversas to authenticated;
create or replace function public.ia_conversas_poda() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from ia_conversas where user_id = new.user_id and id in (select id from ia_conversas where user_id = new.user_id order by updated_at desc offset 40); return null; end $$;
revoke all on function public.ia_conversas_poda() from public, anon, authenticated;
drop trigger if exists ia_conversas_poda on public.ia_conversas;
create trigger ia_conversas_poda after insert on public.ia_conversas for each row execute function public.ia_conversas_poda();

-- ===== 3) @Enzola nos grupos: começa desligado, e só o dono do grupo liga =====
alter table public.groups add column if not exists ia boolean not null default false;
alter table public.group_messages add column if not exists ia boolean not null default false;
-- mensagem marcada como "da IA" só o servidor pode criar
create or replace function public.gm_so_ia() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then new.ia := old.ia; if old.ia then new.body := old.body; end if; return new; end if;   -- ninguém muda o que a IA disse
  if new.ia and current_user not in ('service_role', 'postgres', 'supabase_admin') then new.ia := false; end if;
  return new;
end $$;
revoke all on function public.gm_so_ia() from public, anon, authenticated;
drop trigger if exists gm_so_ia on public.group_messages;
create trigger gm_so_ia before insert or update on public.group_messages for each row execute function public.gm_so_ia();
