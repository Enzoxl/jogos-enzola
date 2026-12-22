-- Jogos Enzola — campeonatos compartilhados (dono + moderadores)
-- Só aumenta o banco: não altera nem apaga nada que já existe. Pode rodar mais de uma vez.
create table if not exists public.camps (
  id text primary key check (id ~ '^[a-z0-9]{6,40}$'),
  owner uuid not null references auth.users(id) on delete cascade,
  mods uuid[] not null default '{}',
  data jsonb not null,
  rev bigint not null default 1,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint camps_tamanho check (pg_column_size(data) < 600000)
);
create index if not exists camps_owner_idx on public.camps (owner);
create index if not exists camps_mods_idx on public.camps using gin (mods);
alter table public.camps enable row level security;

-- ler: dono e moderadores. Apagar: só o dono. Gravar: só pelas funções abaixo.
drop policy if exists camps_ler on public.camps;
create policy camps_ler on public.camps for select to authenticated using (owner = (select auth.uid()) or (select auth.uid()) = any(mods));
drop policy if exists camps_apagar on public.camps;
create policy camps_apagar on public.camps for delete to authenticated using (owner = (select auth.uid()));
revoke all on public.camps from anon, authenticated;
grant select, delete on public.camps to authenticated;

create or replace function public.camp_share(p_id text, p_data jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r bigint;
begin
  if me is null then raise exception 'login' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_data) is distinct from 'object' then raise exception 'dados' using errcode = 'P0001'; end if;
  select rev into r from public.camps where id = p_id and owner = me;
  if found then return r; end if;
  if (select count(*) from public.camps where owner = me) >= 60 then raise exception 'limite' using errcode = 'P0001'; end if;
  insert into public.camps (id, owner, data, updated_by) values (p_id, me, p_data, me) returning rev into r;
  return r;
end $$;

-- grava só se ninguém mexeu antes (rev igual); senão devolve a versão atual para o site juntar as duas
create or replace function public.camp_save(p_id text, p_data jsonb, p_rev bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); c public.camps;
begin
  if me is null then raise exception 'login' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_data) is distinct from 'object' then raise exception 'dados' using errcode = 'P0001'; end if;
  select * into c from public.camps where id = p_id and (owner = me or me = any(mods)) for update;
  if not found then return jsonb_build_object('ok', false, 'gone', true); end if;
  if c.rev <> p_rev then return jsonb_build_object('ok', false, 'rev', c.rev, 'data', c.data, 'mods', to_jsonb(c.mods), 'by', c.updated_by); end if;
  update public.camps set data = p_data, rev = rev + 1, updated_by = me, updated_at = now() where id = p_id returning * into c;
  return jsonb_build_object('ok', true, 'rev', c.rev);
end $$;

-- o dono escolhe os moderadores (só amigos, até 10); quem entra recebe um aviso no sininho
create or replace function public.camp_mods(p_id text, p_mods uuid[]) returns uuid[]
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); c public.camps; novo uuid[]; u uuid; quem text; claims text; sub text;
begin
  if me is null then raise exception 'login' using errcode = 'P0001'; end if;
  select * into c from public.camps where id = p_id and owner = me for update;
  if not found then raise exception 'so_dono' using errcode = 'P0001'; end if;
  select coalesce(array_agg(distinct x), '{}') into novo from unnest(coalesce(p_mods, '{}')) x
    where x <> me and (x = any(c.mods) or public.are_friends(me, x));
  if cardinality(novo) > 10 then raise exception 'limite' using errcode = 'P0001'; end if;
  update public.camps set mods = novo, updated_at = now() where id = p_id;
  select coalesce(nullif(nickname, ''), username, 'Um amigo') into quem from public.profiles where user_id = me;
  claims := current_setting('request.jwt.claims', true); sub := current_setting('request.jwt.claim.sub', true);
  begin
    -- o aviso é do servidor (o notifications_guard barra 'aviso' vindo de usuário)
    perform set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);
    foreach u in array novo loop
      if not (u = any(c.mods)) and not exists (select 1 from public.notifications n where n.user_id = u and n.kind = 'aviso'
           and n.payload->>'url' = '#pacote/camp/' || p_id and n.created_at > now() - interval '1 day') then
        insert into public.notifications (user_id, kind, payload) values (u, 'aviso', jsonb_build_object(
          'title', '🏆 Você virou moderador', 'body', left(coalesce(quem, 'Um amigo'), 40) || ' colocou você como moderador de “' || left(coalesce(c.data->>'name', 'um campeonato'), 60) || '”.',
          'url', '#pacote/camp/' || p_id));
      end if;
    end loop;
  exception when others then null;
  end;
  perform set_config('request.jwt.claims', coalesce(claims, ''), true), set_config('request.jwt.claim.sub', coalesce(sub, ''), true);
  return novo;
end $$;

create or replace function public.camp_leave(p_id text) returns void
language sql security definer set search_path = public as $$
  update public.camps set mods = array_remove(mods, auth.uid()) where id = p_id and auth.uid() = any(mods);
$$;

revoke all on function public.camp_share(text, jsonb), public.camp_save(text, jsonb, bigint), public.camp_mods(text, uuid[]), public.camp_leave(text) from public, anon;
grant execute on function public.camp_share(text, jsonb), public.camp_save(text, jsonb, bigint), public.camp_mods(text, uuid[]), public.camp_leave(text) to authenticated;
