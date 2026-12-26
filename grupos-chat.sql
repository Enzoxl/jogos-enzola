-- Jogos Enzola — Grupos: chat (responder, editar, apagar, reagir, fotos, menções), moderação da call conferida
-- pelo servidor e convite por link. Rode no Supabase (SQL Editor) ANTES de publicar os arquivos novos do site.
-- Pode rodar de novo: não apaga mensagem, grupo nem membro. Depende de migracao.sql e migracao-dez-2026.sql.

-- ===== 1) Mensagens: resposta, edição e foto =====
alter table public.group_messages
  add column if not exists reply_to uuid references public.group_messages(id) on delete set null,
  add column if not exists edited_at timestamptz,
  add column if not exists image text;
alter table public.group_messages drop constraint if exists group_messages_body_check;
alter table public.group_messages add constraint group_messages_body_check
  check (char_length(body) <= 1000 and (char_length(body) >= 1 or image is not null));
-- a foto só pode ser um arquivo enviado pelo próprio autor (bucket "social", o mesmo do feed): nada de link de fora
alter table public.group_messages drop constraint if exists group_messages_image_check;
alter table public.group_messages add constraint group_messages_image_check
  check (image is null or (char_length(image) <= 500 and image ~ ('^https://[a-z0-9.-]+/storage/v1/object/public/social/' || user_id::text || '/[A-Za-z0-9._-]+$')));
create index if not exists group_messages_canal_idx on public.group_messages (group_id, channel_id, created_at desc);
create index if not exists group_messages_resposta_idx on public.group_messages (reply_to) where reply_to is not null;

-- resposta só vale para mensagem do mesmo grupo; "editada" só quem marca é o servidor
create or replace function public.gm_prepara() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.edited_at := null;
  if new.reply_to is not null and not exists (select 1 from public.group_messages m where m.id = new.reply_to and m.group_id = new.group_id) then new.reply_to := null; end if;
  return new;
end $$;
revoke all on function public.gm_prepara() from public, anon, authenticated;
drop trigger if exists gm_prepara on public.group_messages;
create trigger gm_prepara before insert on public.group_messages for each row execute function public.gm_prepara();

-- editar: só o autor, só o texto
create or replace function public.msg_editar(p_id uuid, p_body text) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare m public.group_messages; t timestamptz := now();
begin
  select * into m from public.group_messages where id = p_id and user_id = auth.uid();
  if not found or not public.is_group_member(m.group_id, auth.uid()) then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  p_body := btrim(coalesce(p_body, ''));
  if char_length(p_body) > 1000 or (p_body = '' and m.image is null) then raise exception 'dados' using errcode = 'P0001'; end if;
  update public.group_messages set body = p_body, edited_at = t where id = p_id;
  return t;
end $$;
revoke all on function public.msg_editar(uuid, text) from public, anon;
grant execute on function public.msg_editar(uuid, text) to authenticated;
-- o filtro de ódio vale também para a edição
do $$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'block_hate') then
    drop trigger if exists gm_hate_edicao on public.group_messages;
    create trigger gm_hate_edicao before update of body on public.group_messages for each row execute function public.block_hate();
  end if;
end $$;

-- apagar: além do autor, quem modera o grupo (só mensagem de quem tem cargo menor)
drop policy if exists "salas: moderador apaga" on public.group_messages;
create policy "salas: moderador apaga" on public.group_messages for delete to authenticated
  using (public.moderation_level(group_id, (select auth.uid())) > public.moderation_level(group_id, user_id));

-- ===== 2) Reações =====
create table if not exists public.group_msg_reactions (
  message_id uuid not null references public.group_messages(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('👍', '😂', '❤️', '🔥', '👏', '😮')),
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);
alter table public.group_msg_reactions enable row level security;
revoke all on public.group_msg_reactions from anon;
grant select, insert, delete on public.group_msg_reactions to authenticated;
drop policy if exists gmr_ver on public.group_msg_reactions;
create policy gmr_ver on public.group_msg_reactions for select to authenticated
  using (exists (select 1 from public.group_messages m where m.id = message_id and public.is_group_member(m.group_id, (select auth.uid()))));
drop policy if exists gmr_por on public.group_msg_reactions;
create policy gmr_por on public.group_msg_reactions for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.group_messages m where m.id = message_id and public.is_group_member(m.group_id, (select auth.uid()))));
drop policy if exists gmr_tirar on public.group_msg_reactions;
create policy gmr_tirar on public.group_msg_reactions for delete to authenticated using (user_id = (select auth.uid()));

-- ===== 3) Menções (@usuario): aviso no sino e no celular =====
-- No máximo 1 aviso por minuto para cada pessoa em cada canal. Se algo falhar aqui, a mensagem é enviada do mesmo jeito.
create or replace function public.gm_mencoes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare claims text; sub text; quem text; grupo text; lk text; u uuid;
begin
  if position('@' in new.body) = 0 then return null; end if;
  claims := current_setting('request.jwt.claims', true); sub := current_setting('request.jwt.claim.sub', true);
  begin
    select coalesce(nullif(p.nickname, ''), p.username, 'Alguém') into quem from public.profiles p where p.user_id = new.user_id;
    select g.name into grupo from public.groups g where g.id = new.group_id;
    lk := '#salas/' || new.group_id || coalesce('/' || new.channel_id, '');
    perform set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);   -- o aviso é do servidor
    for u in
      select m.user_id from public.group_members m join public.profiles p on p.user_id = m.user_id
      where m.group_id = new.group_id and m.user_id <> new.user_id and coalesce(p.username, '') <> ''
        and lower(new.body) ~ ('(^|[^a-z0-9_.@-])@' || regexp_replace(lower(p.username), '([^a-z0-9_])', '\\\1', 'g') || '($|[^a-z0-9_.-]|[.-]+($|[^a-z0-9_]))')
        and public.accepts(m.user_id, 'mention')
        and not exists (select 1 from public.notifications n where n.user_id = m.user_id and n.kind = 'aviso' and n.payload->>'url' = lk and n.created_at > now() - interval '1 minute')
      limit 20
    loop
      insert into public.notifications (user_id, kind, payload) values (u, 'aviso', jsonb_build_object(
        'title', left(coalesce(quem, 'Alguém'), 40) || ' mencionou você em ' || left(coalesce(grupo, 'um grupo'), 40), 'body', left(new.body, 160), 'url', lk));
    end loop;
  exception when others then null;
  end;
  perform set_config('request.jwt.claims', coalesce(claims, ''), true), set_config('request.jwt.claim.sub', coalesce(sub, ''), true);
  return null;
end $$;
revoke all on function public.gm_mencoes() from public, anon, authenticated;
drop trigger if exists gm_mencoes on public.group_messages;
create trigger gm_mencoes after insert on public.group_messages for each row execute function public.gm_mencoes();

-- ===== 4) Moderação da call conferida pelo servidor =====
-- Antes, quem recebia "saia da call" confiava em quem dizia ter mandado. Agora a ordem fica registrada aqui,
-- com o autor verdadeiro, e só o destinatário consegue ler: sem registro, a ordem é ignorada.
create table if not exists public.call_orders (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  act text not null check (act in ('kick', 'here')),
  dev text, target text,
  created_at timestamptz not null default now()
);
alter table public.call_orders enable row level security;
revoke all on public.call_orders from anon, authenticated;
-- silenciado para todos: vale até um moderador liberar, ou por 12 horas
create table if not exists public.call_mutes (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  by_user uuid not null references auth.users(id) on delete cascade,
  until timestamptz not null,
  primary key (group_id, user_id)
);
alter table public.call_mutes enable row level security;
revoke all on public.call_mutes from anon, authenticated;
grant select on public.call_mutes to authenticated;
drop policy if exists cm_ver on public.call_mutes;
create policy cm_ver on public.call_mutes for select to authenticated using (public.is_group_member(group_id, (select auth.uid())));

create or replace function public.call_ordem(p_gid uuid, p_to uuid, p_act text, p_dev text default null, p_target text default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r uuid;
begin
  if me is null or not public.is_group_member(p_gid, me) and public.moderation_level(p_gid, me) < 3 then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if p_act = 'here' then p_to := me;   -- "entrei em outro aparelho": só vale para a própria conta
  elsif p_act not in ('kick', 'mute', 'unmute') or public.moderation_level(p_gid, me) < 1 or public.moderation_level(p_gid, me) <= public.moderation_level(p_gid, p_to)
    then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if p_act = 'mute' then
    insert into public.call_mutes (group_id, user_id, by_user, until) values (p_gid, p_to, me, now() + interval '12 hours')
      on conflict (group_id, user_id) do update set by_user = excluded.by_user, until = excluded.until;
    return null;
  elsif p_act = 'unmute' then
    delete from public.call_mutes where group_id = p_gid and user_id = p_to; return null;
  end if;
  delete from public.call_orders where created_at < now() - interval '10 minutes';
  insert into public.call_orders (group_id, from_user, to_user, act, dev, target) values (p_gid, me, p_to, p_act, left(p_dev, 20), left(p_target, 20)) returning id into r;
  return r;
end $$;
revoke all on function public.call_ordem(uuid, uuid, text, text, text) from public, anon;
grant execute on function public.call_ordem(uuid, uuid, text, text, text) to authenticated;

create or replace function public.call_ordem_ver(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('gid', o.group_id, 'act', o.act, 'dev', o.dev, 'target', o.target)
  from public.call_orders o where o.id = p_id and o.to_user = auth.uid() and o.created_at > now() - interval '1 minute'
$$;
revoke all on function public.call_ordem_ver(uuid) from public, anon;
grant execute on function public.call_ordem_ver(uuid) to authenticated;

-- ===== 5) Convite para o grupo por link =====
create table if not exists public.group_invites (
  group_id uuid primary key references public.groups(id) on delete cascade,
  code text not null unique check (code ~ '^[a-f0-9]{16}$'),
  created_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  uses int not null default 0
);
alter table public.group_invites enable row level security;
revoke all on public.group_invites from anon, authenticated;

-- dono e moderadores: p_modo 'ver' (o atual), 'novo' (cria e invalida o anterior) ou 'desligar'
create or replace function public.convite_grupo(p_gid uuid, p_modo text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare i public.group_invites;
begin
  if auth.uid() is null or public.moderation_level(p_gid, auth.uid()) < 1 then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if p_modo = 'desligar' then delete from public.group_invites where group_id = p_gid; return null; end if;
  if p_modo = 'novo' then
    insert into public.group_invites (group_id, code, created_by, expires_at)
      values (p_gid, left(replace(gen_random_uuid()::text, '-', ''), 12) || right(replace(gen_random_uuid()::text, '-', ''), 4), auth.uid(), now() + interval '7 days')
      on conflict (group_id) do update set code = excluded.code, created_by = excluded.created_by, expires_at = excluded.expires_at, uses = 0;
  end if;
  select * into i from public.group_invites where group_id = p_gid and expires_at > now();
  if not found then return null; end if;
  return jsonb_build_object('code', i.code, 'expires_at', i.expires_at, 'uses', i.uses);
end $$;
revoke all on function public.convite_grupo(uuid, text) from public, anon;
grant execute on function public.convite_grupo(uuid, text) to authenticated;

create or replace function public.convite_info(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('gid', g.id, 'name', g.name, 'photo', g.photo, 'n', (select count(*) from public.group_members m where m.group_id = g.id),
    'dentro', public.is_group_member(g.id, auth.uid()))
  from public.group_invites i join public.groups g on g.id = i.group_id
  where auth.uid() is not null and i.code = p_code and i.expires_at > now()
$$;
revoke all on function public.convite_info(text) from public, anon;
grant execute on function public.convite_info(text) to authenticated;

create or replace function public.convite_entrar(p_code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare i public.group_invites;
begin
  if auth.uid() is null then raise exception 'login' using errcode = 'P0001'; end if;
  select * into i from public.group_invites where code = p_code and expires_at > now();
  if not found then raise exception 'convite_invalido' using errcode = 'P0001'; end if;
  if public.is_group_member(i.group_id, auth.uid()) then return i.group_id; end if;
  insert into public.group_members (group_id, user_id) values (i.group_id, auth.uid());
  update public.group_invites set uses = uses + 1 where group_id = i.group_id;
  return i.group_id;
end $$;
revoke all on function public.convite_entrar(text) from public, anon;
grant execute on function public.convite_entrar(text) to authenticated;

notify pgrst, 'reload schema';
