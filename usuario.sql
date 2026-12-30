-- Trocar o nome de usuário, no máximo uma vez a cada 14 dias. Pode rodar de novo.
-- O usuário também é o login (usuario@jogos-enzola.vercel.app), então a troca muda o perfil e o e-mail interno juntos. A senha continua a mesma.
create table if not exists public.usuario_trocas (
  id bigint generated always as identity primary key, user_id uuid not null references auth.users(id) on delete cascade, de text not null, para text not null, em timestamptz not null default now());
create index if not exists usuario_trocas_user_idx on public.usuario_trocas(user_id, em desc);
create index if not exists usuario_trocas_de_idx on public.usuario_trocas(de, em desc);
alter table public.usuario_trocas enable row level security;
revoke all on public.usuario_trocas from anon, authenticated;

-- em uso, ou deixado por alguém há menos de 14 dias (para ninguém se passar pelo dono antigo)
create or replace function public.username_taken(uname text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where username = lower(uname))
      or exists (select 1 from auth.users where lower(split_part(email, '@', 1)) = lower(uname) or lower(split_part(split_part(email, '@', 1), '+', 2)) = lower(uname))
      or exists (select 1 from public.usuario_trocas t where t.de = lower(uname) and t.em > now() - interval '14 days' and t.user_id is distinct from auth.uid());
$$;

-- o usuário só muda pela função abaixo: aparelho com dado antigo, ou alguém mexendo por fora, não altera
create or replace function public.usuario_fixo() returns trigger language plpgsql security definer set search_path = public as $$
declare e text;
begin
  if auth.uid() is null or coalesce(current_setting('app.troca_usuario', true), '') = 'on' or eh_convidado(new.user_id) then return new; end if;
  if tg_op = 'UPDATE' and old.username not like 'convidado-%' then new.username := old.username; return new; end if;
  select lower(split_part(email, '@', 1)) into e from auth.users where id = new.user_id;
  if coalesce(e, '') <> '' then new.username := case when position('+' in e) > 0 then split_part(e, '+', 2) else e end; end if;
  return new;
end $$;
drop trigger if exists ab_usuario_fixo on public.profiles;
create trigger ab_usuario_fixo before insert or update on public.profiles for each row execute function public.usuario_fixo();

create or replace function public.usuario_info() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('proxima', (select max(em) + interval '14 days' from usuario_trocas where user_id = auth.uid() having max(em) > now() - interval '14 days')) $$;

create or replace function public.trocar_usuario(p_novo text) returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); n text := lower(trim(leading '@' from trim(coalesce(p_novo, '')))); velho text; ult timestamptz; mail text; novo_mail text;
begin
  if u is null then raise exception 'Entre na sua conta.' using errcode = 'P0001'; end if;
  if eh_convidado(u) then raise exception 'Crie uma conta para escolher um usuário.' using errcode = 'P0001'; end if;
  if n !~ '^[a-z0-9_-]+([.][a-z0-9_-]+)*$' or length(n) not between 3 and 30 then raise exception 'Use de 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado.' using errcode = 'P0001'; end if;
  if n like 'convidado-%' or n in ('admin', 'administrador', 'suporte', 'moderador', 'jogosenzola', 'jogos-enzola', 'jogos_enzola', 'jogos.enzola') or hate_text(translate(n, '._-', '   ')) then raise exception 'Esse usuário não pode ser usado. Escolha outro.' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('usuario:' || u::text)); perform pg_advisory_xact_lock(hashtext('usuario:' || n));
  select username into velho from profiles where user_id = u for update; if not found then raise exception 'Perfil não encontrado.' using errcode = 'P0001'; end if;
  if velho = n then raise exception 'Esse já é o seu usuário.' using errcode = 'P0001'; end if;
  select max(em) into ult from usuario_trocas where user_id = u;
  if ult > now() - interval '14 days' then raise exception 'Você poderá trocar de novo em %.', to_char((ult + interval '14 days') at time zone 'America/Sao_Paulo', 'DD/MM/YYYY "às" HH24:MI') using errcode = 'P0001'; end if;
  if username_taken(n) then raise exception 'Esse usuário já existe. Escolha outro.' using errcode = 'P0001'; end if;
  select email into mail from auth.users where id = u; if coalesce(mail, '') = '' then raise exception 'Conta sem login. Fale com o administrador.' using errcode = 'P0001'; end if;
  novo_mail := case when position('+' in split_part(mail, '@', 1)) > 0 then split_part(mail, '+', 1) || '+' else '' end || n || '@' || split_part(mail, '@', 2);
  update auth.users set email = novo_mail, updated_at = now(), raw_user_meta_data = case when raw_user_meta_data ? 'username' then jsonb_set(raw_user_meta_data, '{username}', to_jsonb(n)) else raw_user_meta_data end where id = u;
  update auth.identities set identity_data = jsonb_set(coalesce(identity_data, '{}'), '{email}', to_jsonb(novo_mail)), updated_at = now() where user_id = u and provider = 'email';
  perform set_config('app.troca_usuario', 'on', true); update profiles set username = n, updated_at = now() where user_id = u; perform set_config('app.troca_usuario', '', true);
  insert into usuario_trocas(user_id, de, para) values (u, velho, n);
  return jsonb_build_object('username', n, 'proxima', now() + interval '14 days');
exception when unique_violation then raise exception 'Esse usuário já existe. Escolha outro.' using errcode = 'P0001';
end $$;
revoke all on function public.usuario_fixo() from public, anon, authenticated;
revoke all on function public.trocar_usuario(text), public.usuario_info() from public, anon;
grant execute on function public.trocar_usuario(text), public.usuario_info() to authenticated;
