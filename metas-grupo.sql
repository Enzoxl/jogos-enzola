-- Jogos Enzola: metas do grupo menores. A última (skin Enzola Free Fire) passou de 2000 para 1000 pontos, e a quarta de 1000 para 750. Prêmios iguais.
do $$ declare d text; begin
  select pg_get_functiondef('public.group_claim(uuid,integer)'::regprocedure) into d;
  if position('array[100,250,500,1000,2000]' in d) = 0 then raise exception 'group_claim diferente do esperado'; end if;
  execute replace(d, 'array[100,250,500,1000,2000]', 'array[100,250,500,750,1000]');
end $$;
