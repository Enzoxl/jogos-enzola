-- =====================================================================
-- Jogos Enzola — Campeonatos: participante ligado à conta do site e página Meus jogos
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- Rode depois dos outros arquivos campeonato*.sql e do dupla.sql.
-- =====================================================================

-- o que outra pessoa pode ver: sem prints, sem motivo de punição não publicada, sem quem lançou e sem as contas ligadas
create or replace function public.camp_limpo(d jsonb) returns jsonb
language sql immutable set search_path = public as $$
  select (d - 'prints') || jsonb_build_object(
    'teams', coalesce((select jsonb_agg(x - 'u' order by o) from jsonb_array_elements(case when jsonb_typeof(d->'teams') = 'array' then d->'teams' else '[]' end) with ordinality t(x, o)), '[]'::jsonb),
    'pen', coalesce((select jsonb_agg(x - 'by' - 'why' order by o) from jsonb_array_elements(case when jsonb_typeof(d->'pen') = 'array' then d->'pen' else '[]' end) with ordinality t(x, o)), '[]'::jsonb),
    'quedas', coalesce((select jsonb_agg(case when jsonb_typeof(q->'ps') = 'array'
        then q || jsonb_build_object('ps', coalesce((select jsonb_agg(p - 'by' order by i) from jsonb_array_elements(q->'ps') with ordinality u(p, i)), '[]'::jsonb)) else q end order by o)
      from jsonb_array_elements(case when jsonb_typeof(d->'quedas') = 'array' then d->'quedas' else '[]' end) with ordinality t(q, o)), '[]'::jsonb))
$$;
revoke all on function public.camp_limpo(jsonb) from public, anon, authenticated;

-- link público: igual a antes, e agora também esconde as contas ligadas
create or replace function public.camp_publico(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select public.camp_limpo(c.data) from public.camps c where c.id = p_id and c.publico;
$$;

create index if not exists camps_contas_idx on public.camps using gin ((data->'teams') jsonb_path_ops);

-- campeonatos de outras pessoas em que a minha conta foi ligada. Só vale se eu for amigo do dono ou de um moderador
create or replace function public.camp_meus() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x.j order by x.updated_at desc), '[]'::jsonb) from (
    select c.updated_at, jsonb_build_object('id', c.id, 'dono', coalesce(nullif(p.nickname, ''), p.username, 'um amigo'), 'pub', c.publico, 'slug', case when c.publico then c.slug end,
      'data', jsonb_set(public.camp_limpo(c.data), '{teams}', (select jsonb_agg(case when t->>'u' = auth.uid()::text then t else t - 'u' end order by o) from jsonb_array_elements(c.data->'teams') with ordinality z(t, o)))) j
    from public.camps c left join public.profiles p on p.user_id = c.owner
    where auth.uid() is not null and c.data->'teams' @> jsonb_build_array(jsonb_build_object('u', auth.uid()::text))
      and c.owner <> auth.uid() and not (auth.uid() = any(c.mods))
      and exists (select 1 from unnest(c.owner || c.mods) m where public.are_friends(m, auth.uid()))
    order by c.updated_at desc limit 40) x;
$$;

-- "não sou eu": tira a minha conta do participante. Nome e pontos ficam
create or replace function public.camp_desliga(p_id text) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'login' using errcode = 'P0001'; end if;
  update public.camps set rev = rev + 1, updated_at = now(), data = jsonb_set(data, '{teams}', (select jsonb_agg(case when t->>'u' = me::text then t - 'u' else t end order by o) from jsonb_array_elements(data->'teams') with ordinality z(t, o)))
    where id = p_id and data->'teams' @> jsonb_build_array(jsonb_build_object('u', me::text));
end $$;

-- aviso no sininho para quem acabou de ser ligado (só amigos, e no máximo um por dia para cada campeonato)
create or replace function public.camp_conta_avisa() returns trigger
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); u uuid; quem text; claims text; sub text; lk text := '#pacote/camp/meus';
begin
  if me is null or jsonb_typeof(new.data->'teams') is distinct from 'array' then return null; end if;
  if tg_op = 'UPDATE' and new.data->'teams' is not distinct from old.data->'teams' then return null; end if;
  claims := current_setting('request.jwt.claims', true); sub := current_setting('request.jwt.claim.sub', true);
  begin
    select coalesce(nullif(nickname, ''), username, 'Um amigo') into quem from public.profiles where user_id = me;
    for u in select distinct (t->>'u')::uuid from jsonb_array_elements(new.data->'teams') t where t->>'u' ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' loop
      if u = me or u = new.owner or u = any(new.mods) then continue; end if;
      if tg_op = 'UPDATE' and coalesce(old.data->'teams' @> jsonb_build_array(jsonb_build_object('u', u::text)), false) then continue; end if;
      if not public.are_friends(me, u) or exists (select 1 from public.notifications n where n.user_id = u and n.kind = 'aviso' and n.payload->>'camp' = new.id and n.payload->>'url' = lk and n.created_at > now() - interval '1 day') then continue; end if;
      -- o aviso é do servidor (o notifications_guard barra 'aviso' vindo de usuário)
      perform set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);
      insert into public.notifications (user_id, kind, payload) values (u, 'aviso', jsonb_build_object('title', 'Você está em um campeonato', 'body', left(quem, 40) || ' ligou a sua conta em “' || left(coalesce(new.data->>'name', 'um campeonato'), 60) || '”. Veja em Meus jogos.', 'url', lk, 'camp', new.id));
    end loop;
  exception when others then null;   -- aviso que falha não atrapalha o campeonato
  end;
  perform set_config('request.jwt.claims', coalesce(claims, ''), true), set_config('request.jwt.claim.sub', coalesce(sub, ''), true);
  return null;
end $$;
drop trigger if exists camp_conta_avisa on public.camps;
create trigger camp_conta_avisa after insert or update of data on public.camps for each row execute function public.camp_conta_avisa();

revoke all on function public.camp_publico(text), public.camp_meus(), public.camp_desliga(text), public.camp_conta_avisa() from public, anon, authenticated;
grant execute on function public.camp_publico(text) to anon, authenticated;
grant execute on function public.camp_meus(), public.camp_desliga(text) to authenticated;

-- Casamento na Lagoa: a lista de convites passa a dizer de quem é (dois amigos com o mesmo nome não se confundem)
create or replace function public.dupla_lista() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.dupla_vence(uid);
  return coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'meu', d.de = uid, 'modo', d.modo, 'av_de', d.av_de, 'valor_de', d.valor_de, 'valor_para', d.valor_para, 'msg', d.msg, 'em', d.created_at, 'uid', case when d.de = uid then d.para else d.de end,
      'nome', coalesce(nullif(p.nickname, ''), p.username, 'amigo'), 'foto', p.avatar) order by d.created_at desc)
    from public.dupla_convites d left join public.profiles p on p.user_id = case when d.de = uid then d.para else d.de end
    where d.status = 'pending' and (d.de = uid or d.para = uid)), '[]'::jsonb);
end $$;

notify pgrst, 'reload schema';
select 'Pronto: Meus jogos' as resultado;
