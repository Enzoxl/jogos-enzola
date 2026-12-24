-- Jogos Enzola — histórico de alterações dos campeonatos e aviso de comunicado no sininho
-- Rode depois do campeonatos-moderadores.sql. Só aumenta o banco: não altera nem apaga campeonato nenhum. Pode rodar mais de uma vez.

-- 1) histórico: guarda como o campeonato estava antes de cada mudança (sem os prints)
create table if not exists public.camp_hist (
  id bigint generated always as identity primary key,
  camp_id text not null references public.camps(id) on delete cascade,
  quem uuid,
  at timestamptz not null default now(),
  d jsonb not null
);
create index if not exists camp_hist_camp_idx on public.camp_hist (camp_id, id desc);
alter table public.camp_hist enable row level security;
revoke all on public.camp_hist from anon, authenticated;   -- ninguém lê direto: só pela função camp_historico

create or replace function public.camp_hist_guarda() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_quem uuid; v_at timestamptz;
begin
  if (old.data - 'prints' - 'upd') is not distinct from (new.data - 'prints' - 'upd') then return null; end if;
  begin
    select h.quem, h.at into v_quem, v_at from public.camp_hist h where h.camp_id = new.id order by h.id desc limit 1;
    -- mudanças seguidas da mesma pessoa, em até 2 minutos, viram uma linha só
    if found and v_quem is not distinct from new.updated_by and v_at > now() - interval '2 minutes' then return null; end if;
    insert into public.camp_hist (camp_id, quem, d) values (new.id, new.updated_by, old.data - 'prints');
    delete from public.camp_hist where camp_id = new.id and id not in (select h.id from public.camp_hist h where h.camp_id = new.id order by h.id desc limit 40);
  exception when others then null;   -- o histórico nunca impede de salvar o campeonato
  end;
  return null;
end $$;
drop trigger if exists camp_hist_guarda on public.camps;
create trigger camp_hist_guarda after update of data on public.camps for each row execute function public.camp_hist_guarda();

create or replace function public.camp_historico(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', h.id, 'at', h.at, 'by', h.quem, 'd', h.d) order by h.id desc), '[]'::jsonb)
  from (select * from public.camp_hist where camp_id = p_id order by id desc limit 30) h
  where exists (select 1 from public.camps c where c.id = p_id and (c.owner = auth.uid() or auth.uid() = any(c.mods)));
$$;

-- 2) aviso de comunicado: toca o sininho do dono e dos outros moderadores (até 10 por dia em cada campeonato)
create or replace function public.camp_avisa(p_id text, p_titulo text, p_texto text) returns integer
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); c public.camps; n int := 0; u uuid; lk text; claims text; sub text;
begin
  if me is null then raise exception 'login' using errcode = 'P0001'; end if;
  select * into c from public.camps where id = p_id and (owner = me or me = any(mods));
  if not found then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if coalesce(btrim(p_titulo), '') = '' then raise exception 'dados' using errcode = 'P0001'; end if;
  lk := '#pacote/camp/' || p_id || '/avisos';
  if exists (select 1 from public.notifications x where x.kind = 'aviso' and x.payload->>'url' = lk and x.user_id = any(c.mods || c.owner) and x.created_at > now() - interval '1 day' group by x.user_id having count(*) >= 10)
    then raise exception 'limite' using errcode = 'P0001'; end if;
  claims := current_setting('request.jwt.claims', true); sub := current_setting('request.jwt.claim.sub', true);
  begin
    -- o aviso é do servidor (o notifications_guard barra 'aviso' vindo de usuário)
    perform set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);
    for u in select distinct x from unnest(c.mods || c.owner) x where x <> me loop
      insert into public.notifications (user_id, kind, payload) values (u, 'aviso', jsonb_build_object(
        'title', left(coalesce(c.data->>'name', 'Campeonato'), 40) || ': ' || left(btrim(p_titulo), 80), 'body', left(btrim(coalesce(p_texto, '')), 200), 'url', lk));
      n := n + 1;
    end loop;
  exception when others then n := 0;
  end;
  perform set_config('request.jwt.claims', coalesce(claims, ''), true), set_config('request.jwt.claim.sub', coalesce(sub, ''), true);
  return n;
end $$;

revoke all on function public.camp_hist_guarda(), public.camp_historico(text), public.camp_avisa(text, text, text) from public, anon, authenticated;
grant execute on function public.camp_historico(text), public.camp_avisa(text, text, text) to authenticated;
