-- Jogos Enzola: skin Enzola Cineasta para quem termina as 22 histórias do Enzola Story.
-- O jogo salva as estrelas em game_saves (jogo "story"); wallet_claim_skin só entrega com as 22 marcadas.
insert into public.shop_skins (id, price, buyable) values ('cineasta', 0, false) on conflict (id) do nothing;

do $mig$
declare d text := pg_get_functiondef('public.wallet_claim_skin(text)'::regprocedure); alvo text := '  elsif p_id = ''esportista'' then'; novo text;
begin
  if position('''cineasta''' in d) > 0 then return; end if;
  if position(alvo in d) = 0 then raise exception 'wallet_claim_skin mudou: revise historias-skin.sql'; end if;
  novo := $r$  elsif p_id = 'cineasta' then
    select count(*) = 22 into ok
      from unnest(array['fim','fogo','dormir','festa','ferias','pesadelo','talk','dj','movimento','vivo','cinema','natal','balada','bola','emissora','cruzeiro','premio','pais','coma','casorio','natal2','ano']) h(id)
      join public.game_saves g on g.user_id = uid and g.game = 'story'
      where g.data ->> h.id in ('1','2','3');
$r$;
  execute replace(d, alvo, novo || alvo);
end $mig$;
