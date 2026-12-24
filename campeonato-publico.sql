-- Jogos Enzola — link público do campeonato (só leitura)
-- Rode depois do campeonatos-moderadores.sql. Só aumenta o banco: não apaga nem altera campeonato nenhum. Pode rodar mais de uma vez.
alter table public.camps add column if not exists publico boolean not null default false;

-- o dono e os moderadores ligam ou desligam o link
create or replace function public.camp_publicar(p_id text, p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login' using errcode = 'P0001'; end if;
  update public.camps set publico = coalesce(p_on, false) where id = p_id and (owner = auth.uid() or auth.uid() = any(mods));
  if not found then raise exception 'sem_permissao' using errcode = 'P0001'; end if;
  return coalesce(p_on, false);
end $$;

-- o que o link mostra: tabela, partidas e punições (só o número de pontos).
-- Ficam de fora: prints, motivos de punição, dono, moderadores e quem lançou cada coisa.
create or replace function public.camp_publico(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select (c.data - 'prints') || jsonb_build_object(
    'pen', coalesce((select jsonb_agg(x - 'by' - 'why' order by o) from jsonb_array_elements(case when jsonb_typeof(c.data->'pen') = 'array' then c.data->'pen' else '[]' end) with ordinality t(x, o)), '[]'::jsonb),
    'quedas', coalesce((select jsonb_agg(case when jsonb_typeof(q->'ps') = 'array'
        then q || jsonb_build_object('ps', coalesce((select jsonb_agg(p - 'by' order by i) from jsonb_array_elements(q->'ps') with ordinality u(p, i)), '[]'::jsonb)) else q end order by o)
      from jsonb_array_elements(case when jsonb_typeof(c.data->'quedas') = 'array' then c.data->'quedas' else '[]' end) with ordinality t(q, o)), '[]'::jsonb))
  from public.camps c where c.id = p_id and c.publico;
$$;

revoke all on function public.camp_publicar(text, boolean), public.camp_publico(text) from public, anon;
grant execute on function public.camp_publicar(text, boolean) to authenticated;
grant execute on function public.camp_publico(text) to anon, authenticated;
