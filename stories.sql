-- Jogos Enzola — Stories: prazo de 24 h garantido pelo servidor, repost conferido, texto e figurinhas, enquete,
-- pergunta, reações, melhores amigos e destaques no perfil. Rode no Supabase (SQL Editor) ANTES de publicar os
-- arquivos novos do site. Pode rodar de novo: não apaga nenhum story. Depende de migracao.sql e migracao-dez-2026.sql.

-- ===== 1) Destaques (antes das colunas, porque o story aponta para o destaque) =====
create table if not exists public.story_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 24),
  created_at timestamptz not null default now()
);
create index if not exists story_highlights_dono on public.story_highlights (user_id, created_at);
alter table public.story_highlights enable row level security;
revoke all on public.story_highlights from anon, authenticated;
grant select on public.story_highlights to authenticated;
drop policy if exists sh_ver on public.story_highlights;
create policy sh_ver on public.story_highlights for select to authenticated
  using (user_id = (select auth.uid()) or public.is_friend((select auth.uid()), user_id));

-- ===== 2) Colunas novas =====
alter table public.stories
  add column if not exists layers jsonb,                                  -- textos e figurinhas, com a posição de cada um
  add column if not exists audience text not null default 'all',          -- 'all' amigos, 'close' melhores amigos
  add column if not exists highlight uuid references public.story_highlights(id) on delete set null;
alter table public.stories drop constraint if exists stories_layers_check;
alter table public.stories add constraint stories_layers_check check (layers is null or (jsonb_typeof(layers) = 'array' and jsonb_array_length(layers) <= 20 and pg_column_size(layers) <= 8000));
alter table public.stories drop constraint if exists stories_audience_check;
alter table public.stories add constraint stories_audience_check check (audience in ('all', 'close'));
alter table public.stories drop constraint if exists stories_check;
alter table public.stories add constraint stories_check check (image is not null or video is not null or char_length(caption) > 0 or music is not null or (layers is not null and layers <> '[]'::jsonb));
create index if not exists stories_destaque on public.stories (highlight) where highlight is not null;

-- ===== 3) Melhores amigos: só a própria pessoa vê a lista dela =====
create table if not exists public.close_friends (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  friend uuid not null references auth.users(id) on delete cascade,
  primary key (user_id, friend), check (user_id <> friend)
);
alter table public.close_friends enable row level security;
revoke all on public.close_friends from anon, authenticated;
grant select, insert, delete on public.close_friends to authenticated;
drop policy if exists cf_ver on public.close_friends;
create policy cf_ver on public.close_friends for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists cf_por on public.close_friends;
create policy cf_por on public.close_friends for insert to authenticated with check (user_id = (select auth.uid()) and public.is_friend(user_id, friend));
drop policy if exists cf_tirar on public.close_friends;
create policy cf_tirar on public.close_friends for delete to authenticated using (user_id = (select auth.uid()));

-- ===== 4) Quem pode ver =====
create or replace function public.story_pode(dono uuid, vence timestamptz, publico text, destaque uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (dono = auth.uid()
    or ((vence > now() or destaque is not null) and public.is_friend(auth.uid(), dono)
        and (publico = 'all' or exists (select 1 from public.close_friends c where c.user_id = dono and c.friend = auth.uid()))))
$$;
revoke all on function public.story_pode(uuid, timestamptz, text, uuid) from public, anon;
grant execute on function public.story_pode(uuid, timestamptz, text, uuid) to authenticated;
drop policy if exists stories_select on public.stories;
create policy stories_select on public.stories for select to authenticated using (public.story_pode(user_id, expires_at, audience, highlight));
-- curtir, ver, votar e responder seguem a mesma regra
create or replace function public.story_visible(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.stories x where x.id = s and public.story_pode(x.user_id, x.expires_at, x.audience, x.highlight))
$$;
revoke all on function public.story_visible(uuid) from public, anon;
grant execute on function public.story_visible(uuid) to authenticated;
-- story em destaque não é apagado pela limpeza dos vencidos: primeiro sai do destaque
drop policy if exists stories_delete on public.stories;
create policy stories_delete on public.stories for delete to authenticated using (user_id = (select auth.uid()) and highlight is null);
-- administrador: story de melhores amigos só aparece se alguém denunciar
do $$ begin
  if to_regclass('public.reports') is not null and exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'stories' and policyname = 'stories_admin_sel') then
    drop policy stories_admin_sel on public.stories;
    create policy stories_admin_sel on public.stories for select to authenticated
      using (public.is_site_admin() and (audience = 'all' or exists (select 1 from public.reports r where r.kind = 'story' and r.target::text = stories.id::text)));
  end if;
end $$;

-- ===== 5) O que o servidor confere em cada story novo =====
create or replace function public.stories_clean() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o public.stories; ruim boolean := false;
begin
  new.created_at := now(); new.expires_at := now() + interval '24 hours'; new.highlight := null;   -- o prazo não vem do navegador
  if new.via is not null then
    -- repost: precisa ser cópia de um story ativo, aberto a todos os amigos, em que a pessoa foi marcada
    select x.* into o from public.stories x where x.user_id = new.via and x.expires_at > now() and new.user_id = any(x.tags) and x.audience = 'all'
      and x.image is not distinct from new.image and x.video is not distinct from new.video and x.caption = new.caption
      and (new.layers is null or x.layers is not distinct from new.layers)
      order by x.created_at desc limit 1;
    if not found then raise exception 'repost não permitido'; end if;
    new.bg := o.bg; new.music := o.music; new.tags := '{}'; new.audience := 'all';
    -- enquete e pergunta são do original; textos, menções e publicação vão junto
    new.layers := (select nullif(coalesce(jsonb_agg(l), '[]'::jsonb), '[]'::jsonb) from jsonb_array_elements(coalesce(o.layers, '[]'::jsonb)) l where l->>'t' not in ('poll', 'ask'));
    return new;
  end if;
  -- só amigos podem ser marcados (e nunca você mesmo)
  new.tags := coalesce((select array_agg(distinct t) from unnest(new.tags) t where t <> new.user_id and public.is_friend(new.user_id, t)), '{}');
  -- foto e vídeo só da própria pasta, nada de endereço de fora
  if (new.image is not null and new.image !~ ('^https://[a-z0-9.-]+/storage/v1/object/public/social/' || new.user_id::text || '/[A-Za-z0-9._-]+$'))
  or (new.video is not null and new.video !~ ('^https://[a-z0-9.-]+/storage/v1/object/public/social/' || new.user_id::text || '/[A-Za-z0-9._-]+$')) then raise exception 'arquivo inválido'; end if;
  -- mesmo filtro de ódio do feed, se existir neste banco
  begin execute 'select public.hate_text($1)' into ruim using new.caption || ' ' || coalesce((select string_agg(v, ' ') from jsonb_array_elements(coalesce(new.layers, '[]'::jsonb)) l, lateral (values (l->>'x'), (l->>'q'), (l->>'o')) z(v)), '');
  exception when others then ruim := false; end;
  if ruim then raise exception 'conteudo_proibido'; end if;
  return new;
end $$;
revoke all on function public.stories_clean() from public, anon, authenticated;
drop trigger if exists stories_clean on public.stories;
create trigger stories_clean before insert on public.stories for each row execute function public.stories_clean();

-- ===== 6) Reação guardada junto de quem viu =====
alter table public.story_views add column if not exists rx text;
alter table public.story_views drop constraint if exists story_views_rx_check;
alter table public.story_views add constraint story_views_rx_check check (rx is null or rx in ('😂', '😮', '😍', '🔥', '👏', '😢'));
create or replace function public.story_reagir(p_story uuid, p_rx text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.story_visible(p_story) or public.story_owner(p_story) = auth.uid() then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  insert into public.story_views (story_id, user_id, rx) values (p_story, auth.uid(), p_rx) on conflict (story_id, user_id) do update set rx = excluded.rx;
end $$;
revoke all on function public.story_reagir(uuid, text) from public, anon;
grant execute on function public.story_reagir(uuid, text) to authenticated;

-- ===== 7) Enquete =====
create table if not exists public.story_votes (
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  opt smallint not null check (opt between 0 and 3),
  primary key (story_id, user_id)
);
alter table public.story_votes enable row level security;
revoke all on public.story_votes from anon, authenticated;
grant select on public.story_votes to authenticated;
drop policy if exists sv_ver on public.story_votes;
create policy sv_ver on public.story_votes for select to authenticated using (user_id = (select auth.uid()) or public.story_owner(story_id) = (select auth.uid()));
-- p_opt nulo só consulta. O resultado aparece para quem já votou e para o dono; quem votou em quê, só para o dono
create or replace function public.story_votar(p_story uuid, p_opt int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); dono uuid; n int; meu int; r jsonb;
begin
  if not public.story_visible(p_story) then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  select s.user_id, (select jsonb_array_length(l->'o') from jsonb_array_elements(coalesce(s.layers, '[]'::jsonb)) l where l->>'t' = 'poll' limit 1) into dono, n from public.stories s where s.id = p_story;
  if coalesce(n, 0) < 2 then raise exception 'dados' using errcode = 'P0001'; end if;
  if p_opt is not null then
    if dono = me or p_opt < 0 or p_opt >= n then raise exception 'dados' using errcode = 'P0001'; end if;
    insert into public.story_votes (story_id, user_id, opt) values (p_story, me, p_opt) on conflict (story_id, user_id) do update set opt = excluded.opt;
  end if;
  select v.opt into meu from public.story_votes v where v.story_id = p_story and v.user_id = me;
  if dono <> me and meu is null then return jsonb_build_object('meu', null); end if;
  select jsonb_agg((select count(*) from public.story_votes v where v.story_id = p_story and v.opt = i) order by i) into r from generate_series(0, n - 1) i;
  return jsonb_build_object('meu', meu, 'n', r);
end $$;
revoke all on function public.story_votar(uuid, int) from public, anon;
grant execute on function public.story_votar(uuid, int) to authenticated;

-- ===== 8) Pergunta: a resposta só o dono do story lê =====
create table if not exists public.story_answers (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 200),
  created_at timestamptz not null default now()
);
create index if not exists story_answers_story on public.story_answers (story_id, created_at);
alter table public.story_answers enable row level security;
revoke all on public.story_answers from anon, authenticated;
grant select, delete on public.story_answers to authenticated;
drop policy if exists sa_ver on public.story_answers;
create policy sa_ver on public.story_answers for select to authenticated using (user_id = (select auth.uid()) or public.story_owner(story_id) = (select auth.uid()));
drop policy if exists sa_tirar on public.story_answers;
create policy sa_tirar on public.story_answers for delete to authenticated using (user_id = (select auth.uid()) or public.story_owner(story_id) = (select auth.uid()));
create or replace function public.story_responder(p_story uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare ruim boolean := false;
begin
  if not public.story_visible(p_story) or public.story_owner(p_story) = auth.uid()
     or not exists (select 1 from public.stories s, jsonb_array_elements(coalesce(s.layers, '[]'::jsonb)) l where s.id = p_story and l->>'t' = 'ask') then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if (select count(*) from public.story_answers a where a.story_id = p_story and a.user_id = auth.uid()) >= 3 then raise exception 'limite' using errcode = 'P0001'; end if;
  begin execute 'select public.hate_text($1)' into ruim using p_body; exception when others then ruim := false; end;
  if ruim then raise exception 'conteudo_proibido'; end if;
  insert into public.story_answers (story_id, user_id, body) values (p_story, auth.uid(), btrim(p_body));
end $$;
revoke all on function public.story_responder(uuid, text) from public, anon;
grant execute on function public.story_responder(uuid, text) to authenticated;

-- ===== 9) Montar os destaques =====
-- p_id nulo cria. A lista p_stories passa a ser o conteúdo do destaque: o que não estiver nela sai
create or replace function public.destaque_salvar(p_id uuid, p_title text, p_stories uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k uuid := p_id;
begin
  if me is null then raise exception 'login' using errcode = 'P0001'; end if;
  if coalesce(cardinality(p_stories), 0) not between 1 and 50 or char_length(btrim(coalesce(p_title, ''))) not between 1 and 24 then raise exception 'dados' using errcode = 'P0001'; end if;
  if exists (select 1 from unnest(p_stories) x where not exists (select 1 from public.stories s where s.id = x and s.user_id = me)) then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if k is null then
    if (select count(*) from public.story_highlights h where h.user_id = me) >= 20 then raise exception 'limite' using errcode = 'P0001'; end if;
    insert into public.story_highlights (user_id, title) values (me, btrim(p_title)) returning id into k;
  else
    update public.story_highlights set title = btrim(p_title) where id = k and user_id = me;
    if not found then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  end if;
  update public.stories set highlight = null where user_id = me and highlight = k and not (id = any(p_stories));
  update public.stories set highlight = k where user_id = me and id = any(p_stories);
  -- destaque que ficou vazio porque os stories foram para outro
  delete from public.story_highlights h where h.user_id = me and h.id <> k and not exists (select 1 from public.stories s where s.highlight = h.id);
  return k;
end $$;
revoke all on function public.destaque_salvar(uuid, text, uuid[]) from public, anon;
grant execute on function public.destaque_salvar(uuid, text, uuid[]) to authenticated;
create or replace function public.destaque_apagar(p_id uuid) returns void
language sql security definer set search_path = '' as $$ delete from public.story_highlights where id = p_id and user_id = auth.uid() $$;
revoke all on function public.destaque_apagar(uuid) from public, anon;
grant execute on function public.destaque_apagar(uuid) to authenticated;
-- tirar um story do destaque (para poder apagar, por exemplo)
create or replace function public.destaque_tirar(p_story uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare k uuid;
begin
  select highlight into k from public.stories where id = p_story and user_id = auth.uid(); if k is null then return; end if;
  update public.stories set highlight = null where id = p_story and user_id = auth.uid();
  delete from public.story_highlights h where h.id = k and not exists (select 1 from public.stories s where s.highlight = k);
end $$;
revoke all on function public.destaque_tirar(uuid) from public, anon;
grant execute on function public.destaque_tirar(uuid) to authenticated;

notify pgrst, 'reload schema';
