-- Jogos Enzola — Feed: várias fotos, música e enquete no post, editar, responder e curtir comentários, salvar,
-- ordenar por curtidas/comentários e a etiqueta do usuário (frase curta embaixo do nome).
-- Rode no Supabase (SQL Editor) ANTES de publicar o site. Pode rodar de novo: não apaga nada.
-- Depende de migracao.sql, migracao-dez-2026.sql e contas.sql.

-- ===== 0) Filtro de ódio (usa a função que já existe no projeto; sem ela, não bloqueia) =====
create or replace function public.tem_odio(t text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare r boolean := false;
begin
  if t is not null and to_regprocedure('public.hate_text(text)') is not null then execute 'select public.hate_text($1)' into r using t; end if;
  return coalesce(r, false);
end $$;
revoke all on function public.tem_odio(text) from public, anon, authenticated;

-- ===== 1) Publicações: até 6 fotos, música, enquete e "editado" =====
alter table public.posts add column if not exists images text[], add column if not exists music jsonb, add column if not exists poll jsonb, add column if not exists edited_at timestamptz;
create or replace function public.posts_extras() returns trigger
language plpgsql security definer set search_path = public as $$
declare i text; o jsonb;
begin
  new.edited_at := null;
  if new.images is not null then
    if cardinality(new.images) = 0 then new.images := null;
    elsif cardinality(new.images) > 6 then raise exception 'fotos_demais' using errcode = 'P0001';
    else
      foreach i in array new.images loop
        if i is null or char_length(i) > 500 or i !~ ('^https://[a-z0-9.-]+/storage/v1/object/public/social/' || new.user_id::text || '/[A-Za-z0-9._-]+$') then raise exception 'foto_invalida' using errcode = 'P0001'; end if;
      end loop;
      new.image := new.images[1];   -- telas antigas e cartões continuam mostrando a primeira
    end if;
  end if;
  if new.music is not null then
    o := jsonb_build_object('title', left(coalesce(new.music->>'title', 'Música'), 120), 'start', case when new.music->>'start' ~ '^\d{1,5}(\.\d+)?$' then floor((new.music->>'start')::numeric) else 0 end);
    if new.music->>'yt' ~ '^[A-Za-z0-9_-]{11}$' then new.music := o || jsonb_build_object('yt', new.music->>'yt');
    elsif new.music->>'url' ~ '^https://' and char_length(new.music->>'url') <= 500 then new.music := o || jsonb_build_object('url', new.music->>'url');
    else new.music := null; end if;
  end if;
  if new.poll is not null then
    select jsonb_agg(left(trim(x), 60)) into o from (select x from jsonb_array_elements_text(case when jsonb_typeof(new.poll->'o') = 'array' then new.poll->'o' else '[]'::jsonb end) with ordinality t(x, n) where trim(x) <> '' order by n limit 4) q;
    if o is null or jsonb_array_length(o) < 2 then raise exception 'enquete_invalida' using errcode = 'P0001'; end if;
    if public.tem_odio(o::text) then raise exception 'conteudo_proibido' using errcode = 'P0001'; end if;
    new.poll := jsonb_build_object('o', o);
  end if;
  return new;
end $$;
revoke all on function public.posts_extras() from public, anon, authenticated;
drop trigger if exists posts_extras on public.posts;
create trigger posts_extras before insert on public.posts for each row execute function public.posts_extras();

-- só o autor edita, e só o texto
create or replace function public.post_editar(p_id uuid, p_body text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare p public.posts; t timestamptz := now(); b text := trim(coalesce(p_body, ''));
begin
  select * into p from public.posts where id = p_id;
  if auth.uid() is null or not found or p.user_id <> auth.uid() or public.eh_convidado(auth.uid()) then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if char_length(b) > 2000 or (b = '' and (p.poll is not null or (p.image is null and p.video is null and p.audio is null))) then raise exception 'texto_invalido' using errcode = 'P0001'; end if;
  if public.tem_odio(b) then raise exception 'conteudo_proibido' using errcode = 'P0001'; end if;
  update public.posts set body = b, edited_at = t where id = p_id;
  return t;
end $$;
revoke all on function public.post_editar(uuid, text) from public, anon;
grant execute on function public.post_editar(uuid, text) to authenticated;

-- ===== 2) Votos da enquete =====
create table if not exists public.post_votes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  opt smallint not null check (opt between 0 and 3),
  primary key (post_id, user_id));
alter table public.post_votes enable row level security;
revoke all on public.post_votes from anon;
grant select, insert, update, delete on public.post_votes to authenticated;
drop policy if exists pv_sel on public.post_votes;
create policy pv_sel on public.post_votes for select to authenticated using (exists (select 1 from public.posts p where p.id = post_id));
drop policy if exists pv_ins on public.post_votes;
create policy pv_ins on public.post_votes for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id and opt < jsonb_array_length(p.poll->'o')));
drop policy if exists pv_upd on public.post_votes;
create policy pv_upd on public.post_votes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id and opt < jsonb_array_length(p.poll->'o')));
drop policy if exists pv_del on public.post_votes;
create policy pv_del on public.post_votes for delete to authenticated using (user_id = auth.uid());

-- ===== 3) Comentários: responder e curtir =====
alter table public.post_comments add column if not exists reply_to uuid references public.post_comments(id) on delete cascade;
create index if not exists post_comments_reply on public.post_comments (reply_to) where reply_to is not null;
create table if not exists public.comment_likes (
  comment_id uuid not null references public.post_comments(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (comment_id, user_id));
alter table public.comment_likes enable row level security;
revoke all on public.comment_likes from anon;
grant select, insert, delete on public.comment_likes to authenticated;
drop policy if exists cl_sel on public.comment_likes;
create policy cl_sel on public.comment_likes for select to authenticated using (exists (select 1 from public.post_comments c where c.id = comment_id));
drop policy if exists cl_ins on public.comment_likes;
create policy cl_ins on public.comment_likes for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.post_comments c where c.id = comment_id));
drop policy if exists cl_del on public.comment_likes;
create policy cl_del on public.comment_likes for delete to authenticated using (user_id = auth.uid());
-- a resposta fica sempre presa ao comentário principal, e avisa quem foi respondido (o dono do post já é avisado pelo comentário)
create or replace function public.comentario_resposta() returns trigger
language plpgsql security definer set search_path = public as $$
declare c public.post_comments; dono uuid; quem text;
begin
  if new.reply_to is null then return new; end if;
  select * into c from public.post_comments where id = new.reply_to;
  if not found or c.post_id <> new.post_id then new.reply_to := null; return new; end if;
  new.reply_to := coalesce(c.reply_to, c.id);
  select user_id into dono from public.posts where id = new.post_id;
  if c.user_id <> new.user_id and c.user_id is distinct from dono and not public.tem_odio(new.body) and public.is_friend(c.user_id, dono) then
    select coalesce(nullif(trim(nickname), ''), username, 'Alguém') into quem from public.profiles where user_id = new.user_id;
    insert into public.notifications (user_id, actor, kind, payload) values (c.user_id, new.user_id, 'aviso', jsonb_build_object('title', left(quem, 40) || ' respondeu seu comentário', 'body', left(new.body, 140), 'url', '#post/' || new.post_id));
  end if;
  return new;
end $$;
revoke all on function public.comentario_resposta() from public, anon, authenticated;
drop trigger if exists zz_comentario_resposta on public.post_comments;
create trigger zz_comentario_resposta before insert on public.post_comments for each row execute function public.comentario_resposta();

-- ===== 4) Salvos: só a própria pessoa vê =====
create table if not exists public.post_saves (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id));
alter table public.post_saves enable row level security;
revoke all on public.post_saves from anon;
grant select, insert, delete on public.post_saves to authenticated;
drop policy if exists ps_sel on public.post_saves;
create policy ps_sel on public.post_saves for select to authenticated using (user_id = auth.uid());
drop policy if exists ps_ins on public.post_saves;
create policy ps_ins on public.post_saves for insert to authenticated with check (user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id));
drop policy if exists ps_del on public.post_saves;
create policy ps_del on public.post_saves for delete to authenticated using (user_id = auth.uid());

-- ===== 5) Ordenar por curtidas ou comentários (a visão respeita quem pode ver cada post) =====
drop view if exists public.posts_rank;
create view public.posts_rank with (security_invoker = true) as
  select p.*, (select count(*) from public.post_likes l where l.post_id = p.id)::int as likes_n, (select count(*) from public.post_comments c where c.post_id = p.id)::int as comments_n from public.posts p;
revoke all on public.posts_rank from public, anon, authenticated;
grant select on public.posts_rank to authenticated;
create index if not exists posts_created on public.posts (created_at desc);

-- ===== 6) Etiqueta do usuário: frase de até 60 letras embaixo do nome =====
alter table public.profiles add column if not exists label text;
alter table public.profiles drop constraint if exists profiles_label_check;
alter table public.profiles add constraint profiles_label_check check (label is null or char_length(label) <= 60);
create or replace function public.etiqueta_salvar(t text) returns text
language plpgsql security definer set search_path = public as $$
declare v text := nullif(left(trim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')), 60), '');
begin
  if auth.uid() is null or public.eh_convidado(auth.uid()) then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  if public.tem_odio(v) then raise exception 'conteudo_proibido' using errcode = 'P0001'; end if;
  update public.profiles set label = v where user_id = auth.uid();
  return v;
end $$;
revoke all on function public.etiqueta_salvar(text) from public, anon;
grant execute on function public.etiqueta_salvar(text) to authenticated;
create or replace function public.etiquetas(ids uuid[]) returns table (user_id uuid, label text)
language sql stable security definer set search_path = public as $$
  select p.user_id, p.label from public.profiles p where auth.uid() is not null and p.user_id = any(ids[1:200]) and p.label is not null
$$;
revoke all on function public.etiquetas(uuid[]) from public, anon;
grant execute on function public.etiquetas(uuid[]) to authenticated;

-- ===== 7) Convidado não vota, não salva e não curte comentário =====
do $$ declare t text; begin
  if to_regprocedure('public.barra_convidado()') is not null then
    foreach t in array array['post_votes', 'comment_likes', 'post_saves'] loop
      execute format('drop trigger if exists aa_barra_convidado on public.%I', t);
      execute format('create trigger aa_barra_convidado before insert on public.%I for each row execute function public.barra_convidado()', t);
    end loop;
  end if;
end $$;

notify pgrst, 'reload schema';
