-- =====================================================================
-- Jogos Enzola — atualização de dezembro de 2026
-- Supabase: SQL Editor > New query > cole tudo > Run. Pode rodar de novo quantas vezes quiser
-- (nada é apagado nem duplicado). Rode DEPOIS do migracao.sql.
--
-- O que ela adiciona:
--   1) Ranking entre amigos nos minigames (game_scores + função score_submit)
--   2) Curtidas e visualizações dos stories (story_likes, story_views)
--   3) Moedas dos jogos novos (earn_rules): Runner, 2048, Torre, variações do Termo, Damas, Xadrez,
--      Truco, Batalha Naval e Stop — com limite por jogada e por dia, como os outros jogos
--   4) Salas online dos minigames: canal privado "mg:<jogo>:<CÓDIGO>" (Stop, Truco, Batalha Naval,
--      Damas, Xadrez e Termo Duelo), liberado para quem está logado
-- Sem esta atualização o site continua funcionando: o ranking mostra só o recorde do aparelho e
-- curtir story avisa que falta atualizar o banco.
-- =====================================================================
begin;

-- 1) Ranking dos minigames ------------------------------------------------
create table if not exists public.game_scores (
  user_id    uuid not null references auth.users(id) on delete cascade,
  game       text not null check (game ~ '^[a-z0-9-]{2,20}$'),
  score      integer not null check (score between 0 and 100000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, game)
);
create index if not exists game_scores_game_idx on public.game_scores (game, score desc);
alter table public.game_scores enable row level security;
-- cada um vê o próprio recorde e o dos amigos; ninguém grava direto (só pela função abaixo)
drop policy if exists game_scores_sel on public.game_scores;
create policy game_scores_sel on public.game_scores for select to authenticated
  using (user_id = auth.uid() or public.is_friend(auth.uid(), user_id));
revoke insert, update, delete on public.game_scores from anon, authenticated;

-- guarda só se for recorde (maior é melhor; p_low = true quando menor é melhor). Limite de plausibilidade por jogo.
create or replace function public.score_submit(p_game text, p_score integer, p_low boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cur integer; cap integer;
begin
  if uid is null then raise exception 'Entre na sua conta'; end if;
  if p_game !~ '^[a-z0-9-]{2,20}$' then raise exception 'Jogo inválido'; end if;
  cap := case p_game when 'flappy' then 2000 when 'snake' then 600 when 'runner' then 200000 when 'g2048' then 2000000
                     when 'torre' then 3000 when 'angry' then 2000000 else 1000000 end;
  if p_score is null or p_score < 0 or p_score > cap then raise exception 'Pontuação inválida'; end if;
  select score into cur from public.game_scores where user_id = uid and game = p_game;
  if cur is null or (not p_low and p_score > cur) or (p_low and p_score < cur) then
    insert into public.game_scores (user_id, game, score, updated_at) values (uid, p_game, p_score, now())
    on conflict (user_id, game) do update set score = excluded.score, updated_at = now();
    return jsonb_build_object('best', true);
  end if;
  return jsonb_build_object('best', false);
end $$;
revoke all on function public.score_submit(text, integer, boolean) from public, anon;
grant execute on function public.score_submit(text, integer, boolean) to authenticated;

-- 2) Stories: curtidas e visualizações ------------------------------------
create table if not exists public.story_likes (
  story_id   uuid not null references public.stories(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (story_id, user_id)
);
create table if not exists public.story_views (
  story_id   uuid not null references public.stories(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (story_id, user_id)
);
alter table public.story_likes enable row level security;
alter table public.story_views enable row level security;
-- quem pode ver o story (o dono ou amigos, enquanto não expirou) pode curtir/marcar que viu
create or replace function public.story_visible(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.stories x where x.id = s and (x.user_id = auth.uid() or (x.expires_at > now() and public.is_friend(auth.uid(), x.user_id))))
$$;
revoke all on function public.story_visible(uuid) from public, anon;
grant execute on function public.story_visible(uuid) to authenticated;
create or replace function public.story_owner(s uuid) returns uuid language sql stable security definer set search_path = public as $$
  select user_id from public.stories where id = s $$;
revoke all on function public.story_owner(uuid) from public, anon;
grant execute on function public.story_owner(uuid) to authenticated;

drop policy if exists story_likes_sel on public.story_likes;
create policy story_likes_sel on public.story_likes for select to authenticated using (user_id = auth.uid() or public.story_owner(story_id) = auth.uid());
drop policy if exists story_likes_ins on public.story_likes;
create policy story_likes_ins on public.story_likes for insert to authenticated with check (user_id = auth.uid() and public.story_visible(story_id) and public.story_owner(story_id) <> auth.uid());
drop policy if exists story_likes_del on public.story_likes;
create policy story_likes_del on public.story_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists story_views_sel on public.story_views;
create policy story_views_sel on public.story_views for select to authenticated using (user_id = auth.uid() or public.story_owner(story_id) = auth.uid());
drop policy if exists story_views_ins on public.story_views;
create policy story_views_ins on public.story_views for insert to authenticated with check (user_id = auth.uid() and public.story_visible(story_id) and public.story_owner(story_id) <> auth.uid());

-- 3) Moedas dos jogos novos (por jogada, por dia) ---------------------------
-- (só se a carteira no servidor já existir; se não existir, os jogos funcionam igual, só sem dar moedas)
do $$ begin
  if to_regclass('public.earn_rules') is not null then
    insert into public.earn_rules (source, per_call, per_day) values
      ('runner', 40, 80), ('g2048', 40, 80), ('torre', 40, 80), ('termo_mais', 25, 80),
      ('damas', 20, 60), ('chess', 25, 60), ('truco', 18, 60), ('naval', 18, 60), ('stop', 15, 45), ('destaque', 40, 40)
    on conflict (source) do update set per_call = excluded.per_call, per_day = excluded.per_day;
  else
    raise notice 'Tabela earn_rules não existe: moedas dos jogos novos puladas.';
  end if;
end $$;

-- 4) Salas online dos minigames ---------------------------------------------
drop policy if exists "minigames: salas leem" on realtime.messages;
create policy "minigames: salas leem" on realtime.messages for select to authenticated using (
  realtime.topic() ~ '^mg:(stop|truco|naval|damas|chess|termo-duelo):[A-Z0-9]{5}$');
drop policy if exists "minigames: salas enviam" on realtime.messages;
create policy "minigames: salas enviam" on realtime.messages for insert to authenticated with check (
  realtime.topic() ~ '^mg:(stop|truco|naval|damas|chess|termo-duelo):[A-Z0-9]{5}$');

commit;

-- 4) Stories: marcar amigos e repostar quando for marcado -------------------
alter table public.stories add column if not exists tags uuid[] not null default '{}' check (cardinality(tags) <= 10);
alter table public.stories add column if not exists via uuid references auth.users(id) on delete set null;
create or replace function public.stories_clean() returns trigger language plpgsql security invoker set search_path = public as $$
begin
  -- só amigos podem ser marcados (e nunca você mesmo)
  new.tags := coalesce((select array_agg(distinct t) from unnest(new.tags) t where t <> new.user_id and public.is_friend(new.user_id, t)), '{}');
  -- repost: só vale se você estiver marcado num story ainda ativo de quem é o "via"
  if new.via is not null then
    if not exists (select 1 from public.stories o where o.user_id = new.via and o.expires_at > now() and new.user_id = any(o.tags)) then
      raise exception 'repost não permitido';
    end if;
    new.tags := '{}';
  end if;
  return new;
end $$;
drop trigger if exists stories_clean on public.stories;
create trigger stories_clean before insert on public.stories for each row execute function public.stories_clean();

-- Pacote Enzola: Enzola Drive (bucket privado; cada pessoa só vê a própria pasta = seu id) ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('drive', 'drive', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;
drop policy if exists "drive ler a propria pasta" on storage.objects;
drop policy if exists "drive enviar na propria pasta" on storage.objects;
drop policy if exists "drive editar na propria pasta" on storage.objects;
drop policy if exists "drive apagar na propria pasta" on storage.objects;
create policy "drive ler a propria pasta" on storage.objects for select to authenticated using (bucket_id = 'drive' and (storage.foldername(name))[1] = (auth.uid())::text);
create policy "drive enviar na propria pasta" on storage.objects for insert to authenticated with check (bucket_id = 'drive' and (storage.foldername(name))[1] = (auth.uid())::text);
create policy "drive editar na propria pasta" on storage.objects for update to authenticated using (bucket_id = 'drive' and (storage.foldername(name))[1] = (auth.uid())::text) with check (bucket_id = 'drive' and (storage.foldername(name))[1] = (auth.uid())::text);
create policy "drive apagar na propria pasta" on storage.objects for delete to authenticated using (bucket_id = 'drive' and (storage.foldername(name))[1] = (auth.uid())::text);

-- Feed: vídeo e áudio nos posts; vídeo e música nos stories (dez/2026)
alter table public.posts add column if not exists video text, add column if not exists audio text;
alter table public.stories add column if not exists video text, add column if not exists music jsonb;
alter table public.posts drop constraint if exists posts_check;
alter table public.posts add constraint posts_check check (char_length(body) > 0 or image is not null or video is not null or audio is not null);
alter table public.posts add constraint posts_media_check check ((video is null or char_length(video) <= 500) and (audio is null or char_length(audio) <= 500));
alter table public.stories drop constraint if exists stories_check;
alter table public.stories add constraint stories_check check (image is not null or video is not null or char_length(caption) > 0 or music is not null);
alter table public.stories add constraint stories_media_check check ((video is null or char_length(video) <= 500) and (music is null or pg_column_size(music) <= 1500));
update storage.buckets set file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime','audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/wav','audio/x-m4a','audio/aac']
  where id = 'social';

-- Cota de 100 MB por pessoa no bucket "social" (feed e stories)
create or replace function public.social_usado() returns bigint
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((o.metadata->>'size')::bigint), 0)::bigint
  from storage.objects o
  where o.bucket_id = 'social' and (storage.foldername(o.name))[1] = (select auth.uid())::text
$$;
revoke all on function public.social_usado() from public, anon;
grant execute on function public.social_usado() to authenticated;
drop policy if exists social_cota on storage.objects;
create policy social_cota on storage.objects as restrictive for insert to authenticated
  with check (bucket_id <> 'social' or public.social_usado() < 100 * 1024 * 1024);

-- Foto do grupo (só o dono muda, pela regra gr_upd que já existe)
alter table public.groups add column if not exists photo text;
alter table public.groups drop constraint if exists groups_photo_check;
alter table public.groups add constraint groups_photo_check check (photo is null or (char_length(photo) <= 500 and photo like 'https://%'));

-- ===== Backup automático (pg_cron) =====
create extension if not exists pg_cron;
create or replace function public.run_backup(fotos boolean default false) returns bigint
language plpgsql security definer set search_path to '' as $$
declare k text; id bigint;
begin
  select v into k from public.app_secrets where app_secrets.k = 'backup_key';
  if k is null then raise exception 'backup_key ausente'; end if;
  select net.http_post(
    url := 'https://atijygnnmcnmrnaxilpi.supabase.co/functions/v1/enzola-backup',
    headers := jsonb_build_object('content-type','application/json','x-backup-key',k),
    body := jsonb_build_object('fotos', fotos),
    timeout_milliseconds := 300000) into id;
  return id;
end $$;
revoke all on function public.run_backup(boolean) from public, anon, authenticated;
select cron.schedule('enzola-backup-dados', '7 6 * * 0', 'select public.run_backup(false)');  -- domingo 03:07 (Brasília)
select cron.schedule('enzola-backup-fotos', '27 6 1 * *', 'select public.run_backup(true)');  -- dia 1 de cada mês

-- ===== Denúncias =====
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('post','story','comment','message')),
  target uuid not null,
  owner uuid,
  reason text not null check (char_length(reason) between 1 and 300),
  preview jsonb check (preview is null or octet_length(preview::text) <= 4000),
  status text not null default 'aberto' check (status in ('aberto','apagado','ignorado')),
  created_at timestamptz not null default now(),
  unique (reporter, kind, target)
);
alter table public.reports enable row level security;
create policy rep_ins on public.reports for insert to authenticated with check (reporter = (select auth.uid()) and status = 'aberto');
create policy rep_sel on public.reports for select to authenticated using (is_site_admin() or reporter = (select auth.uid()));
create policy rep_upd on public.reports for update to authenticated using (is_site_admin()) with check (is_site_admin());
create policy rep_del on public.reports for delete to authenticated using (is_site_admin());
create policy stories_admin_sel on public.stories for select to authenticated using (is_site_admin());
create policy stories_admin_del on public.stories for delete to authenticated using (is_site_admin());

-- ===== Sugestões de amigos (amigos em comum + grupos em comum) =====
create or replace function public.friend_suggestions(lim int default 8)
returns table(user_id uuid, username text, nickname text, avatar text, tag text, mutual int, groups int)
language sql stable security definer set search_path to '' as $$
  with me as (select auth.uid() as id),
  mine as (select case when f.requester = me.id then f.addressee else f.requester end as fid from public.friendships f, me where f.status = 'accepted' and (f.requester = me.id or f.addressee = me.id)),
  known as (select case when f.requester = me.id then f.addressee else f.requester end as kid from public.friendships f, me where f.requester = me.id or f.addressee = me.id),
  fof as (select case when f.requester = m.fid then f.addressee else f.requester end as uid, count(*)::int as n from public.friendships f join mine m on f.status = 'accepted' and (f.requester = m.fid or f.addressee = m.fid) group by 1),
  grp as (select gm2.user_id as uid, count(distinct gm2.group_id)::int as n from public.group_members gm1 join public.group_members gm2 on gm1.group_id = gm2.group_id, me where gm1.user_id = me.id group by 1),
  cand as (select coalesce(a.uid, b.uid) as uid, coalesce(a.n, 0) as mutual, coalesce(b.n, 0) as groups from fof a full join grp b on a.uid = b.uid)
  select p.user_id, p.username, p.nickname, p.avatar, p.tag, c.mutual, c.groups
  from cand c join public.profiles p on p.user_id = c.uid, me
  where c.uid <> me.id and me.id is not null and c.uid not in (select kid from known) and coalesce(p.searchable, true)
  order by c.mutual * 2 + c.groups desc, p.updated_at desc nulls last
  limit greatest(1, least(lim, 20));
$$;
revoke all on function public.friend_suggestions(int) from public, anon;
grant execute on function public.friend_suggestions(int) to authenticated;

-- ===== Aviso "fulano entrou numa call" =====
-- (notifications_guard ganhou o ramo: elsif new.kind = 'call' then payload := {gid, name, who})
create or replace function public.call_notify(gid uuid) returns int
language plpgsql security definer set search_path to '' as $$
declare me uuid := auth.uid(); gname text; who text; n int := 0;
begin
  if me is null or not public.is_group_member(gid, me) then return 0; end if;
  if exists (select 1 from public.notifications where actor = me and kind = 'call' and payload->>'gid' = gid::text and created_at > now() - interval '20 minutes') then return 0; end if;
  select name into gname from public.groups where id = gid;
  select coalesce(nullif(nickname, ''), username, 'Alguém') into who from public.profiles where user_id = me;
  insert into public.notifications (user_id, actor, kind, payload)
  select m.user_id, me, 'call', jsonb_build_object('gid', gid, 'name', gname, 'who', who)
  from public.group_members m
  where m.group_id = gid and m.user_id <> me and public.accepts(m.user_id, 'call')
    and not exists (select 1 from public.notifications x where x.user_id = m.user_id and x.kind = 'call' and x.payload->>'gid' = gid::text and x.created_at > now() - interval '20 minutes');
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.call_notify(uuid) from public, anon;
grant execute on function public.call_notify(uuid) to authenticated;

-- ===== Matérias pra Estudo: pedidos de aula =====
create table if not exists public.lesson_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  level text not null check (char_length(level) <= 20),
  subject text not null check (char_length(subject) <= 40),
  topic text not null check (char_length(topic) between 2 and 120),
  created_at timestamptz not null default now()
);
alter table public.lesson_requests enable row level security;
create policy lr_ins on public.lesson_requests for insert to authenticated with check (user_id = (select auth.uid()));
create policy lr_sel on public.lesson_requests for select to authenticated using (is_site_admin() or user_id = (select auth.uid()));
create policy lr_del on public.lesson_requests for delete to authenticated using (is_site_admin());

-- ===== Enzola Bank (aplicado como migrações enzola_bank, aviso_pix e notif_kinds_call_pix) =====
-- wallet_log.note, wallets.crypto; funções bank_statement, bank_summary, crypto_info/buy/sell (tabela crypto_prices,
-- preço diário sorteado por crypto_today), bank_pix (1–500 por Pix, 1000/dia, gera notificação 'pix' com title/body/url).
-- notifications_kind_check agora aceita também 'call' e 'pix'. A função "enzola" (push) usa payload.title/body/url
-- para qualquer tipo de aviso novo.

-- ===== Ligação entre amigos (migrações ligacao_amigo e aviso_ligacao) =====
-- dm_topic_ok(t) + políticas dm_read/dm_write em realtime.messages para tópicos "dm:<id menor>:<id maior>" (só os dois amigos);
-- ring_friend(p_to, p_video) cria o aviso 'ring' (title/body/url #ligar/<id>), com intervalo mínimo de 15 s.

-- Enzola Presidente (modo completo): progresso salvo na conta + conquistas que pagam moedas
create table if not exists public.game_saves (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  game text not null check (game ~ '^[a-z0-9-]{2,20}$'),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, game),
  constraint game_saves_size check (pg_column_size(data) < 60000)
);
alter table public.game_saves enable row level security;
create policy gs_own_sel on public.game_saves for select to authenticated using (user_id = (select auth.uid()));
create policy gs_own_ins on public.game_saves for insert to authenticated with check (user_id = (select auth.uid()));
create policy gs_own_upd on public.game_saves for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy gs_own_del on public.game_saves for delete to authenticated using (user_id = (select auth.uid()));
insert into public.earn_rules(source, per_call, per_day) values ('eleicao-conq', 30, 150) on conflict (source) do nothing;

-- ===== Eventos sazonais (aplicado em 17/12/2026) =====
-- Tabela season_events (id, ev, name, emoji, skin, need, start_d, end_d), leitura pública; datas de 2026 a 2028 inseridas.
-- shop_skins: noel, reveillon, folia, coelho, caipira, crianca, bruxo (price 0, buyable false).
-- season_count(uid, start, end): conta moedas ganhas jogando no período (fora missao, eleicao-conq, destaque).
-- season_progress(): {id, count, need, has} do evento atual (com 2 dias de tolerância para resgatar).
-- wallet_claim_skin: novo ramo para skins sazonais (só dentro da janela do evento e com count >= need).
-- notifications: novo tipo 'aviso' (só o servidor envia; usuários são barrados no notifications_guard).
-- send_aviso(title, body, url, img): manda um aviso para todos os perfis não banidos.
-- pg_cron: 'feliz-natal' (25/12 12:00 UTC = 9h Brasília) e 'feliz-ano-novo' (1/1 13:00 UTC = 10h Brasília).
-- O SQL completo está no histórico de migrações do Supabase: season_events, wallet_claim_skin_season, aviso_notifications_holidays.

-- ===== Esportes (17/12/2026) =====
-- Tabelas: sp_comps, sp_cache, sp_events, sp_picks, sp_seasons, sp_season_picks, sp_leagues, sp_league_members (RLS: leitura pública
-- dos dados; palpites só do dono; ligas só para membros). Funções: sp_pick, sp_season_pick, sp_settle (servidor), sp_credit (servidor),
-- sp_season_settle (admin), sp_points, sp_rank, sp_me, sp_league_create/info/join/leave, sp_my_leagues, sp_sync (pg_net → função enzola-esportes).
-- Palpites só valem para jogos a partir de 01/01/2027 (sp_start). Skin 'esportista' = 300 pontos no ano (ramo no wallet_claim_skin).
-- pg_cron: 'esportes-sync' (7 e 37 de cada hora) e 'esportes-full' (a cada 6 h). Segredo app_secrets.sp_hook protege a função.
-- Futebol vem do football-data.org (segredo de Edge Function FOOTBALL_DATA_KEY); F1 do Jolpica (sem chave).
-- SQL completo no histórico de migrações do Supabase: esportes (+ ajustes em sp_pick, sp_seasons e wallet_claim_skin).
