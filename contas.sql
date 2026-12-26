-- Jogos Enzola — Contas (convidado, recuperar a senha), duração e arquivo dos stories, mensagens fixadas, silenciar grupo,
-- foto e áudio na conversa privada. Rode no Supabase (SQL Editor) ANTES de ligar "Anonymous sign-ins" e de publicar o site.
-- Pode rodar de novo: não apaga conta, mensagem nem story. Depende de migracao.sql, migracao-dez-2026.sql, stories.sql e grupos-chat.sql.

-- ===== 1) Stories: duração escolhida por quem posta (3 a 60 segundos) =====
alter table public.stories add column if not exists dur smallint;
alter table public.stories drop constraint if exists stories_dur_check;
alter table public.stories add constraint stories_dur_check check (dur is null or dur between 3 and 60);

-- ===== 2) Recuperação: código temporário gerado pelo administrador (vale 30 minutos) =====
alter table public.account_recovery add column if not exists temp_hash text, add column if not exists temp_until timestamptz;

-- ===== 3) Convidado =====
-- É a conta anônima do Supabase que ainda não ganhou usuário. Quem decide é o banco, não o navegador:
-- assim que a pessoa cria a conta (passa a ter e-mail interno), deixa de ser convidada na mesma hora.
create or replace function public.eh_convidado(u uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select a.is_anonymous and coalesce(a.email, '') = '' from auth.users a where a.id = u), false)
$$;
revoke all on function public.eh_convidado(uuid) from public, anon;
grant execute on function public.eh_convidado(uuid) to authenticated;
-- o site só mostra o botão "Entrar como convidado" se este arquivo já tiver sido rodado
create or replace function public.convidado_ativo() returns boolean language sql immutable as $$ select true $$;
revoke all on function public.convidado_ativo() from public;
grant execute on function public.convidado_ativo() to anon, authenticated;

-- 3a) o que o convidado não pode criar. É um gatilho (e não uma política) para valer também dentro das funções do banco
create or replace function public.barra_convidado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and public.eh_convidado(auth.uid()) then raise exception 'convidado_bloqueado' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke all on function public.barra_convidado() from public, anon, authenticated;
do $$ declare t text; begin
  foreach t in array array['posts', 'post_comments', 'post_likes', 'stories', 'story_likes', 'story_votes', 'story_answers', 'story_highlights', 'close_friends',
    'friendships', 'messages', 'groups', 'group_channels', 'group_messages', 'group_msg_reactions', 'group_invites',
    'card_duels', 'item_transfers', 'camps', 'sp_picks', 'sp_season_picks', 'sp_leagues', 'sp_league_members', 'lesson_requests'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists aa_barra_convidado on public.%I', t);
      execute format('create trigger aa_barra_convidado before insert on public.%I for each row execute function public.barra_convidado()', t);
    end if;
  end loop;
end $$;
-- ninguém vira amigo de um convidado (a conta pode sumir); primeiro a pessoa cria a conta
create or replace function public.amizade_convidado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.eh_convidado(new.addressee) or public.eh_convidado(new.requester) then raise exception 'convidado_bloqueado' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke all on function public.amizade_convidado() from public, anon, authenticated;
drop trigger if exists ab_amizade_convidado on public.friendships;
create trigger ab_amizade_convidado before insert on public.friendships for each row execute function public.amizade_convidado();
-- a liderança do grupo não passa para convidado (se a conta sumir, o grupo iria junto)
create or replace function public.dono_convidado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.owner is distinct from old.owner and public.eh_convidado(new.owner) then raise exception 'convidado_bloqueado' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke all on function public.dono_convidado() from public, anon, authenticated;
drop trigger if exists aa_dono_convidado on public.groups;
create trigger aa_dono_convidado before update of owner on public.groups for each row execute function public.dono_convidado();
-- avisos que saem em nome do convidado: só o de "entrou na call"
create or replace function public.aviso_convidado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and new.kind <> 'call' and new.user_id <> auth.uid() and public.eh_convidado(auth.uid()) then raise exception 'convidado_bloqueado' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke all on function public.aviso_convidado() from public, anon, authenticated;
drop trigger if exists aa_aviso_convidado on public.notifications;
create trigger aa_aviso_convidado before insert on public.notifications for each row execute function public.aviso_convidado();
-- 3b) nada de arquivos no servidor
drop policy if exists convidado_sem_arquivo on storage.objects;
create policy convidado_sem_arquivo on storage.objects as restrictive for insert to authenticated with check (not public.eh_convidado((select auth.uid())));
alter table public.profiles add column if not exists searchable boolean default true;
-- 3c) perfil do convidado: usuário sempre "convidado-…" (não ocupa o nome de ninguém), fora da busca e sem página pública
create or replace function public.perfil_convidado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.eh_convidado(new.user_id) then
    if coalesce(new.username, '') !~ '^convidado-[a-z0-9]{6}$' then new.username := 'convidado-' || left(replace(new.user_id::text, '-', ''), 6); end if;
    new.is_public := false; new.searchable := false; new.bio := null; new.banner := null; new.nickname := left(new.nickname, 24);
    if new.avatar like 'http%' then new.avatar := null; end if;
  elsif new.username like 'convidado-%' then raise exception 'Esse usuário é reservado para convidados' using errcode = 'P0001';
  end if;
  if tg_op = 'UPDATE' and old.username like 'convidado-%' and new.username not like 'convidado-%' then new.searchable := true; end if;   -- virou conta: volta a aparecer na busca
  return new;
end $$;
revoke all on function public.perfil_convidado() from public, anon, authenticated;
drop trigger if exists aa_perfil_convidado on public.profiles;
create trigger aa_perfil_convidado before insert or update of username, is_public, searchable, bio, banner, nickname, avatar on public.profiles for each row execute function public.perfil_convidado();

-- 3d) limpeza: convidado criado há mais de 30 dias e sem usar o site nesse tempo é apagado com tudo o que é dele
create or replace function public.limpa_convidados() returns int
language plpgsql security definer set search_path = '' as $$
declare u uuid; n int := 0;
begin
  for u in select a.id from auth.users a
    where a.is_anonymous and coalesce(a.email, '') = '' and a.created_at < now() - interval '30 days' and coalesce(a.last_sign_in_at, a.created_at) < now() - interval '30 days'
      and not exists (select 1 from auth.sessions s where s.user_id = a.id and greatest(s.created_at, coalesce(s.updated_at, s.created_at)) > now() - interval '30 days')
      and not exists (select 1 from public.profiles p where p.user_id = a.id and p.updated_at > now() - interval '30 days')
    limit 500
  loop
    begin delete from auth.users where id = u; n := n + 1;
    exception when others then raise notice 'convidado % não foi apagado: %', u, sqlerrm; end;   -- um problema com um não para os outros
  end loop;
  return n;
end $$;
revoke all on function public.limpa_convidados() from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then perform cron.schedule('enzola-convidados', '17 7 * * *', 'select public.limpa_convidados()'); end if;   -- todo dia às 04:17 (Brasília)
end $$;

-- ===== 4) Grupo aceita convidados? (o dono escolhe; vale para quem entrar daqui em diante) =====
alter table public.groups add column if not exists guests boolean not null default true;
create or replace function public.grupo_convidado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.eh_convidado(new.user_id) and not coalesce((select g.guests from public.groups g where g.id = new.group_id), true) then raise exception 'grupo_sem_convidados' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke all on function public.grupo_convidado() from public, anon, authenticated;
drop trigger if exists aa_grupo_convidado on public.group_members;
create trigger aa_grupo_convidado before insert on public.group_members for each row execute function public.grupo_convidado();

-- ===== 5) Mensagens fixadas no canal: dono e moderadores, até 10 por canal =====
alter table public.group_messages add column if not exists pinned_at timestamptz;
create index if not exists group_messages_fixadas on public.group_messages (group_id, pinned_at desc) where pinned_at is not null;
create or replace function public.gm_sem_fixar() returns trigger
language plpgsql security definer set search_path = '' as $$ begin new.pinned_at := null; return new; end $$;   -- ninguém envia uma mensagem já fixada
revoke all on function public.gm_sem_fixar() from public, anon, authenticated;
drop trigger if exists gm_sem_fixar on public.group_messages;
create trigger gm_sem_fixar before insert on public.group_messages for each row execute function public.gm_sem_fixar();
create or replace function public.msg_fixar(p_id uuid, p_on boolean) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare m public.group_messages; t timestamptz := case when p_on then now() end;
begin
  select * into m from public.group_messages where id = p_id;
  if auth.uid() is null or not found or public.moderation_level(m.group_id, auth.uid()) < 1 then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if p_on and m.pinned_at is null and (select count(*) from public.group_messages x where x.group_id = m.group_id and x.channel_id is not distinct from m.channel_id and x.pinned_at is not null) >= 10 then raise exception 'limite' using errcode = 'P0001'; end if;
  update public.group_messages set pinned_at = t where id = p_id;
  return t;
end $$;
revoke all on function public.msg_fixar(uuid, boolean) from public, anon;
grant execute on function public.msg_fixar(uuid, boolean) to authenticated;

-- ===== 6) Silenciar um grupo: enquanto durar, nada de aviso de call nem de menção daquele grupo =====
-- a escolha fica nas configurações da pessoa: settings.gmute = { "<grupo>": "<até quando>" }
create or replace function public.aviso_silenciado() returns trigger
language plpgsql security definer set search_path = '' as $$
declare g text; ate text;
begin
  g := case when new.kind = 'call' then new.payload->>'gid' when new.kind = 'aviso' then substring(new.payload->>'url' from '^#salas/([0-9a-f-]{36})') end;
  if g is null then return new; end if;
  select p.settings->'gmute'->>g into ate from public.profiles p where p.user_id = new.user_id;
  begin if ate is not null and ate::timestamptz > now() then return null; end if;
  exception when others then null; end;   -- data mal escrita não impede o aviso
  return new;
end $$;
revoke all on function public.aviso_silenciado() from public, anon, authenticated;
drop trigger if exists ab_aviso_silenciado on public.notifications;
create trigger ab_aviso_silenciado before insert on public.notifications for each row execute function public.aviso_silenciado();

-- ===== 7) Foto e áudio na conversa privada =====
alter table public.messages add column if not exists image text, add column if not exists audio text;
alter table public.messages drop constraint if exists messages_body_check;
alter table public.messages add constraint messages_body_check check (char_length(body) <= 1000 and (char_length(body) >= 1 or image is not null or audio is not null));
-- só arquivo enviado por quem manda: nada de endereço de fora
alter table public.messages drop constraint if exists messages_midia_check;
alter table public.messages add constraint messages_midia_check check (
  (image is null or (char_length(image) <= 500 and image ~ ('^https://[a-z0-9.-]+/storage/v1/object/public/social/' || sender::text || '/[A-Za-z0-9._-]+$')))
  and (audio is null or (char_length(audio) <= 500 and audio ~ ('^https://[a-z0-9.-]+/storage/v1/object/public/social/' || sender::text || '/[A-Za-z0-9._-]+$'))));
-- quem recebe só pode marcar como lida
create or replace function public.messages_guard() returns trigger language plpgsql set search_path = public as $$
begin
  new.id := old.id; new.sender := old.sender; new.recipient := old.recipient;
  new.body := old.body; new.created_at := old.created_at; new.image := old.image; new.audio := old.audio;
  return new;
end $$;

-- ===== 8) Arquivo de stories: depois de 24 h, só o dono vê (nem o administrador, a não ser que haja denúncia) =====
do $$ begin
  if to_regclass('public.reports') is not null and exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'stories' and policyname = 'stories_admin_sel') then
    drop policy stories_admin_sel on public.stories;
    create policy stories_admin_sel on public.stories for select to authenticated
      using (public.is_site_admin() and (audience = 'all' and expires_at > now() or exists (select 1 from public.reports r where r.kind = 'story' and r.target::text = stories.id::text)));
  end if;
end $$;

notify pgrst, 'reload schema';
