-- Acervo de perfil público: a regra antiga olhava a tabela profiles, que cada um só lê a própria, então só amigos conseguiam ver. Pode rodar de novo.
create or replace function public.perfil_publico(p uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where user_id = p and is_public) and not exists (select 1 from bans where user_id = p) $$;
revoke all on function public.perfil_publico(uuid) from public;
grant execute on function public.perfil_publico(uuid) to anon, authenticated;
drop policy if exists "acervo: ver" on public.acervo;
create policy "acervo: ver" on public.acervo for select to authenticated using ((select auth.uid()) = user_id or public.are_friends((select auth.uid()), user_id) or public.perfil_publico(user_id));
drop policy if exists "acervo: ver publico" on public.acervo;
create policy "acervo: ver publico" on public.acervo for select to anon using (public.perfil_publico(user_id));
