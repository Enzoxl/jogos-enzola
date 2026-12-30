-- Junte-se a nós: inscrições do Movimento Enzola (junte-se.html). Qualquer pessoa envia, só o administrador lê. Pode rodar de novo.
create table if not exists public.mov_inscricoes (
  id uuid primary key default gen_random_uuid(), n int not null unique, tipo text not null check (tipo in ('membro', 'novo')), nome text not null, insta text not null default '',
  respostas jsonb not null default '[]', uid uuid references auth.users(id) on delete set null, origem text, em timestamptz not null default now());
alter table public.mov_inscricoes add column if not exists oculta boolean not null default false;
alter table public.mov_inscricoes add column if not exists cargo text;
alter table public.mov_inscricoes add column if not exists manual boolean not null default false;   -- registrado pelo administrador, sem formulário
alter table public.mov_inscricoes add column if not exists disse text;   -- usuário que a pessoa disse ter, quando fez o formulário sem estar logada
create index if not exists mov_inscricoes_em_idx on public.mov_inscricoes(em desc);
create index if not exists mov_inscricoes_origem_idx on public.mov_inscricoes(origem, em desc);
create index if not exists mov_inscricoes_uid_idx on public.mov_inscricoes(uid);
alter table public.mov_inscricoes enable row level security;
revoke all on public.mov_inscricoes from anon, authenticated;

drop function if exists public.mov_inscreve(text, text, text, jsonb);
create or replace function public.mov_inscreve(p_tipo text, p_nome text, p_insta text, p_resp jsonb, p_user text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare nm text := regexp_replace(left(trim(coalesce(p_nome, '')), 40), '\s+', ' ', 'g'); ig text := lower(left(regexp_replace(coalesce(p_insta, ''), '[^A-Za-z0-9._]', '', 'g'), 30)); ip text; o text; r jsonb; k int; i public.mov_inscricoes; u uuid := auth.uid(); us text := nullif(lower(left(regexp_replace(coalesce(p_user, ''), '[^A-Za-z0-9._-]', '', 'g'), 30)), '');
begin
  if p_tipo not in ('membro', 'novo') then raise exception 'Escolha uma das duas opções.' using errcode = 'P0001'; end if;
  if length(nm) < 2 then raise exception 'Escreva o seu nome.' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_resp) is distinct from 'array' or jsonb_array_length(p_resp) > 15 then raise exception 'Respostas inválidas.' using errcode = 'P0001'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('p', left(x->>'p', 160), 'r', left(x->>'r', 400))), '[]') into r from jsonb_array_elements(p_resp) x where coalesce(x->>'r', '') <> '';
  if hate_text(nm) or hate_text(r::text) then raise exception 'Tem alguma coisa aí que não combina com o Movimento. Revise as respostas.' using errcode = 'P0001'; end if;
  begin ip := split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1); exception when others then ip := null; end;
  o := encode(sha256(convert_to(coalesce(ip, '?') || to_char(now(), 'YYYY-MM-DD') || 'mov', 'UTF8')), 'hex');   -- não guarda o endereço, só uma marca que muda todo dia
  perform pg_advisory_xact_lock(hashtext('mov_inscreve'));
  if (select count(*) from mov_inscricoes where origem = o and em > now() - interval '1 day') >= 6 then raise exception 'Muitas inscrições deste aparelho hoje. Tente amanhã.' using errcode = 'P0001'; end if;
  if (select count(*) from mov_inscricoes where em > now() - interval '1 day') >= 300 then raise exception 'A lagoa lotou por hoje. Tente amanhã.' using errcode = 'P0001'; end if;
  -- logado: já sai ligado à conta (uma inscrição por conta; convidado não conta)
  if u is not null and (eh_convidado(u) or exists (select 1 from mov_inscricoes where uid = u)) then u := null; end if;
  select coalesce(max(n), 0) + 1 into k from mov_inscricoes;
  insert into mov_inscricoes(n, tipo, nome, insta, respostas, uid, origem, disse) values (k, p_tipo, nm, ig, r, u, o, case when u is null then us end) returning * into i;
  return jsonb_build_object('id', i.id, 'n', i.n, 'nome', i.nome, 'em', i.em, 'ligada', i.uid is not null);
end $$;

create or replace function public.mov_lista() returns jsonb language sql stable security definer set search_path = public as $$
  select case when public.is_site_admin() then (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'n', x.n, 'tipo', x.tipo, 'nome', x.nome, 'insta', x.insta, 'user', (select p.username from profiles p where p.user_id = x.uid), 'uid', x.uid, 'cargo', x.cargo, 'disse', x.disse, 'manual', x.manual, 'oculta', x.oculta, 'r', x.respostas, 'em', x.em) order by x.n desc), '[]') from (select * from mov_inscricoes order by n desc limit 500) x) end $$;
create or replace function public.mov_apaga(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin if not public.is_site_admin() then raise exception 'Só o administrador' using errcode = 'P0001'; end if; delete from mov_inscricoes where id = p_id; end $$;

-- etiqueta de membro oficial: o aparelho que recebeu o certificado liga a inscrição à conta (uma por conta). Apagar a inscrição tira a etiqueta
create or replace function public.mov_vincula(p_id uuid) returns int language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); k int;
begin
  if u is null or eh_convidado(u) then return null; end if;
  if exists (select 1 from mov_inscricoes where uid = u and oculta) then return null; end if;
  select min(n) into k from mov_inscricoes where uid = u; if k is not null then return k; end if;
  update mov_inscricoes set uid = u where id = p_id and uid is null returning n into k; return k;
end $$;
-- o administrador registra quem já é do Movimento e não vai fazer o formulário. Conta e nome: pelo menos um dos dois
create or replace function public.mov_registra(p_user text, p_nome text default '', p_cargo text default '', p_tempo text default '') returns int language plpgsql security definer set search_path = public as $$
declare u uuid; us text := lower(trim(leading '@' from trim(coalesce(p_user, '')))); nm text := left(trim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g')), 40); k int;
begin
  if not public.is_site_admin() then raise exception 'Só o administrador' using errcode = 'P0001'; end if;
  if us <> '' then
    select user_id, case when nm = '' then left(coalesce(nullif(nickname, ''), username), 40) else nm end into u, nm from profiles where username = us;
    if u is null or eh_convidado(u) then raise exception 'Não achei essa conta no site.' using errcode = 'P0001'; end if;
    if exists (select 1 from mov_inscricoes where uid = u) then raise exception 'Essa conta já está registrada no Movimento.' using errcode = 'P0001'; end if;
  end if;
  if length(coalesce(nm, '')) < 2 then raise exception 'Coloque o usuário ou o nome da pessoa.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('mov_inscreve'));
  select coalesce(max(n), 0) + 1 into k from mov_inscricoes;
  insert into mov_inscricoes(n, tipo, nome, uid, cargo, manual, respostas) values (k, 'membro', nm, u, nullif(left(trim(regexp_replace(coalesce(p_cargo, ''), '\s+', ' ', 'g')), 30), ''), true,
    case when trim(coalesce(p_tempo, '')) = '' then '[]'::jsonb else jsonb_build_array(jsonb_build_object('p', 'Há quanto tempo você faz parte do Movimento?', 'r', left(trim(p_tempo), 60))) end);
  return k;
end $$;
revoke all on function public.mov_registra(text, text, text, text) from public, anon;
grant execute on function public.mov_registra(text, text, text, text) to authenticated;
-- os dados do meu certificado, para baixar em qualquer aparelho
create or replace function public.mov_meucert() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('n', i.n, 'nome', i.nome, 'em', i.em, 'tipo', i.tipo, 'r', i.respostas) from mov_inscricoes i where i.uid = auth.uid() order by i.n limit 1 $$;
revoke all on function public.mov_meucert() from public, anon;
grant execute on function public.mov_meucert() to authenticated;

-- inscrição feita sem login dizendo o meu usuário: a própria conta confirma (ou recusa) quando entra no site
create or replace function public.mov_convite() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', i.id, 'n', i.n, 'nome', i.nome) from mov_inscricoes i join profiles p on p.user_id = auth.uid() and p.username = i.disse
  where i.uid is null and not eh_convidado(p.user_id) and not exists (select 1 from mov_inscricoes z where z.uid = p.user_id) order by i.n desc limit 1 $$;
create or replace function public.mov_recusa(p_id uuid) returns void language sql security definer set search_path = public as $$
  update mov_inscricoes set disse = null where id = p_id and uid is null and disse = (select username from profiles where user_id = auth.uid()) $$;
revoke all on function public.mov_convite(), public.mov_recusa(uuid) from public, anon;
grant execute on function public.mov_convite(), public.mov_recusa(uuid) to authenticated;
drop function if exists public.mov_membros(uuid[]);
create function public.mov_membros(ids uuid[]) returns table (user_id uuid, n int, cargo text) language sql stable security definer set search_path = public as $$
  select distinct on (i.uid) i.uid, i.n, i.cargo from mov_inscricoes i where i.uid = any(ids[1:200]) and not i.oculta order by i.uid, i.n $$;

-- página do Movimento: quantos são, os membros (só contas ligadas, com o nome do site; primeiro quem tem cargo) e a situação de quem está olhando
create or replace function public.mov_pagina() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('total', (select count(*) from mov_inscricoes),
    'eu', (select jsonb_build_object('n', i.n, 'cargo', i.cargo) from mov_inscricoes i where i.uid = auth.uid() and not i.oculta order by i.n limit 1),
    'cargos', case when auth.uid() is null then '[]'::jsonb else (select coalesce(jsonb_agg(jsonb_build_object('nome', coalesce(nullif(p.nickname, ''), p.username), 'user', p.username, 'avatar', p.avatar, 'cargo', i.cargo, 'n', i.n) order by i.n), '[]') from mov_inscricoes i join profiles p on p.user_id = i.uid where i.cargo is not null and not i.oculta) end,
    'membros', case when auth.uid() is null then '[]'::jsonb else (select coalesce(jsonb_agg(jsonb_build_object('nome', coalesce(nullif(x.nickname, ''), x.username), 'user', x.username, 'avatar', x.avatar, 'cargo', x.cargo, 'n', x.n) order by x.cargo is null, x.n), '[]')
      from (select p.nickname, p.username, p.avatar, i.cargo, i.n from mov_inscricoes i join profiles p on p.user_id = i.uid where not i.oculta order by i.cargo is null, i.n limit 500) x) end) $$;

-- Moderação do Movimento: cargo ('' tira), etiqueta (liga e desliga) e conta do site (@usuario). O que vier nulo não muda
create or replace function public.mov_muda(p_id uuid, p_cargo text default null, p_etq boolean default null, p_user text default null) returns void language plpgsql security definer set search_path = public as $$
declare u uuid; c text := nullif(left(trim(regexp_replace(coalesce(p_cargo, ''), '\s+', ' ', 'g')), 30), '');
begin
  if not public.is_site_admin() then raise exception 'Só o administrador' using errcode = 'P0001'; end if;
  if not exists (select 1 from mov_inscricoes where id = p_id) then raise exception 'Esse membro não existe mais.' using errcode = 'P0001'; end if;
  if p_cargo is not null then update mov_inscricoes set cargo = c where id = p_id; end if;
  if p_etq is not null then update mov_inscricoes set oculta = not p_etq where id = p_id; end if;
  if p_user is not null then
    select user_id into u from profiles where username = lower(trim(leading '@' from trim(p_user)));
    if u is null or eh_convidado(u) then raise exception 'Não achei essa conta no site.' using errcode = 'P0001'; end if;
    if exists (select 1 from mov_inscricoes where uid = u and id <> p_id) then raise exception 'Essa conta já está ligada a outro membro.' using errcode = 'P0001'; end if;
    update mov_inscricoes set uid = u where id = p_id;
  end if;
end $$;
revoke all on function public.mov_muda(uuid, text, boolean, text) from public, anon;
grant execute on function public.mov_muda(uuid, text, boolean, text) to authenticated;
revoke all on function public.mov_pagina() from public;
grant execute on function public.mov_pagina() to anon, authenticated;

-- painel de Administração: ver, tirar e devolver etiquetas. 'frase' = a que a pessoa escreve; 'membro' = Membro oficial (esconde sem apagar a inscrição)
create or replace function public.adm_etiquetas() returns table (user_id uuid, frase text, membro int, oculta boolean) language sql stable security definer set search_path = public as $$
  select p.user_id, p.label, m.n, coalesce(m.o, false) from profiles p left join (select i.uid, min(i.n) n, bool_or(i.oculta) o from mov_inscricoes i where i.uid is not null group by i.uid) m on m.uid = p.user_id
  where public.is_site_admin() and (p.label is not null or m.n is not null) $$;
create or replace function public.adm_etiqueta(p_uid uuid, p_qual text, p_on boolean default false) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_site_admin() then raise exception 'Só o administrador' using errcode = 'P0001'; end if;
  if p_qual = 'frase' and not p_on then update profiles set label = null where user_id = p_uid;
  elsif p_qual = 'membro' then update mov_inscricoes set oculta = not p_on where uid = p_uid;
  else raise exception 'Opção inválida' using errcode = 'P0001'; end if;
end $$;
revoke all on function public.adm_etiquetas(), public.adm_etiqueta(uuid, text, boolean) from public, anon;
grant execute on function public.adm_etiquetas(), public.adm_etiqueta(uuid, text, boolean) to authenticated;

create or replace function public.mov_t_avisa() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.manual then
    if new.uid is not null then insert into notifications(user_id, kind, payload) values (new.uid, 'aviso', jsonb_build_object('title', 'Movimento Enzola', 'body', 'Você foi registrado como membro oficial. A etiqueta já está no seu perfil, e o certificado está na página do Movimento.', 'url', '#movimento/membro')); end if;
    return null;
  end if;
  insert into notifications(user_id, kind, payload) select a.user_id, 'aviso', jsonb_build_object('title', 'Movimento Enzola', 'body', new.nome || case when new.tipo = 'novo' then ' quer entrar no Movimento.' else ' já é do Movimento e respondeu o formulário.' end, 'url', '#movimento') from admins a;
  return null;
exception when others then return null; end $$;
drop trigger if exists mov_avisa on public.mov_inscricoes;
create trigger mov_avisa after insert on public.mov_inscricoes for each row execute function public.mov_t_avisa();

revoke all on function public.mov_t_avisa() from public, anon, authenticated;
revoke all on function public.mov_lista(), public.mov_apaga(uuid) from public, anon;
grant execute on function public.mov_lista(), public.mov_apaga(uuid) to authenticated;
revoke all on function public.mov_vincula(uuid) from public, anon;
grant execute on function public.mov_vincula(uuid) to authenticated;
revoke all on function public.mov_membros(uuid[]) from public;
grant execute on function public.mov_membros(uuid[]) to anon, authenticated;
revoke all on function public.mov_inscreve(text, text, text, jsonb, text) from public;
grant execute on function public.mov_inscreve(text, text, text, jsonb, text) to anon, authenticated;
