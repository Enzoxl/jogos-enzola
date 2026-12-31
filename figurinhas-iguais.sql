-- Jogos Enzola: 3 repetidas da mesma figurinha viram 1 que a pessoa ainda não tem (ela escolhe qual). A original nunca sai do álbum.
create or replace function public.wallet_combina(p_usa text, p_quer text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; x constant integer := 3;
begin
  w := public.w_lock(uid);
  if (select count(*) from public.album_photos where id in (p_usa, p_quer)) <> 2 then raise exception 'Figurinha não encontrada'; end if;
  if public.w_int(w.album -> p_quer) > 0 then raise exception 'Você já tem essa figurinha'; end if;
  if public.w_int(w.album -> p_usa) < x + 1 then raise exception 'Você precisa de % repetidas da mesma figurinha', x; end if;
  update public.wallets set album = public.w_inc(public.w_inc(album, p_usa, -x), p_quer, 1), updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, item, ref) values (uid, 'combina', p_quer, p_usa);
  return public.w_json(uid);
end $$;
revoke all on function public.wallet_combina(text, text) from public, anon;
grant execute on function public.wallet_combina(text, text) to authenticated;
