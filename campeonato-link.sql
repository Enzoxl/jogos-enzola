-- Jogos Enzola — endereço personalizado do link público (ex.: jogos-enzola.vercel.app/c/x4-da-labum)
-- Rode depois do campeonato-publico.sql. Só aumenta o banco: não apaga nem altera campeonato nenhum. Pode rodar mais de uma vez.
-- O link antigo (campeonato.html?c=...) continua funcionando.
alter table public.camps add column if not exists slug text;
create unique index if not exists camps_slug_uk on public.camps (slug) where slug is not null;

-- o dono e os moderadores escolhem o final do endereço; vazio volta para o link comum
create or replace function public.camp_slug(p_id text, p_slug text) returns text
language plpgsql security definer set search_path = public as $$
declare s text := nullif(lower(btrim(coalesce(p_slug, ''))), '');
begin
  if auth.uid() is null then raise exception 'login' using errcode = 'P0001'; end if;
  if s is not null and (length(s) not between 3 and 40 or s !~ '^[a-z0-9]+(-[a-z0-9]+)*$') then raise exception 'slug_invalido' using errcode = 'P0001'; end if;
  begin
    update public.camps set slug = s where id = p_id and (owner = auth.uid() or auth.uid() = any(mods));
    if not found then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  exception when unique_violation then raise exception 'slug_em_uso' using errcode = 'P0001';
  end;
  return s;
end $$;

-- abre pelo endereço personalizado. Usa a mesma função do link comum, então mostra e esconde exatamente as mesmas coisas
create or replace function public.camp_publico_link(p_slug text) returns jsonb
language sql stable security definer set search_path = public as $$
  select public.camp_publico(c.id) from public.camps c where c.slug = lower(p_slug) and c.publico;
$$;

revoke all on function public.camp_slug(text, text), public.camp_publico_link(text) from public, anon;
grant execute on function public.camp_slug(text, text) to authenticated;
grant execute on function public.camp_publico_link(text) to anon, authenticated;
notify pgrst, 'reload schema';
