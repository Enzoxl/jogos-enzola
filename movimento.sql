-- Junte-se a nós: inscrições do Movimento Enzola (junte-se.html). Qualquer pessoa envia, só o administrador lê. Pode rodar de novo.
create table if not exists public.mov_inscricoes (
  id uuid primary key default gen_random_uuid(), n int not null unique, tipo text not null check (tipo in ('membro', 'novo')), nome text not null, insta text not null default '',
  respostas jsonb not null default '[]', uid uuid references auth.users(id) on delete set null, origem text, em timestamptz not null default now());
alter table public.mov_inscricoes add column if not exists oculta boolean not null default false;
create index if not exists mov_inscricoes_em_idx on public.mov_inscricoes(em desc);
create index if not exists mov_inscricoes_origem_idx on public.mov_inscricoes(origem, em desc);
create index if not exists mov_inscricoes_uid_idx on public.mov_inscricoes(uid);
alter table public.mov_inscricoes enable row level security;
revoke all on public.mov_inscricoes from anon, authenticated;

create or replace function public.mov_inscreve(p_tipo text, p_nome text, p_insta text, p_resp jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare nm text := regexp_replace(left(trim(coalesce(p_nome, '')), 40), '\s+', ' ', 'g'); ig text := lower(left(regexp_replace(coalesce(p_insta, ''), '[^A-Za-z0-9._]', '', 'g'), 30)); ip text; o text; r jsonb; k int; i public.mov_inscricoes;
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
  select coalesce(max(n), 0) + 1 into k from mov_inscricoes;
  insert into mov_inscricoes(n, tipo, nome, insta, respostas, uid, origem) values (k, p_tipo, nm, ig, r, auth.uid(), o) returning * into i;
  return jsonb_build_object('id', i.id, 'n', i.n, 'nome', i.nome, 'em', i.em);
end $$;

create or replace function public.mov_lista() returns jsonb language sql stable security definer set search_path = public as $$
  select case when public.is_site_admin() then (select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'n', x.n, 'tipo', x.tipo, 'nome', x.nome, 'insta', x.insta, 'user', (select p.username from profiles p where p.user_id = x.uid), 'r', x.respostas, 'em', x.em) order by x.n desc), '[]') from (select * from mov_inscricoes order by n desc limit 500) x) end $$;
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
create or replace function public.mov_membros(ids uuid[]) returns table (user_id uuid, n int) language sql stable security definer set search_path = public as $$
  select i.uid, min(i.n) from mov_inscricoes i where i.uid = any(ids[1:200]) and not i.oculta group by i.uid $$;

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
revoke all on function public.mov_inscreve(text, text, text, jsonb) from public;
grant execute on function public.mov_inscreve(text, text, text, jsonb) to anon, authenticated;
