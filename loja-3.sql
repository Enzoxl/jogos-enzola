-- =====================================================================
-- Jogos Enzola — Loja, parte 3: visual do site, nome especial, tema do perfil, balões, figurinhas, mascotes, personagens e pacotes novos
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez. Rode depois do loja-2.sql e do dupla.sql.
-- Não mexe no saldo nem no que as pessoas já têm.
-- =====================================================================

-- 1) itens novos
insert into public.shop_skins (id, price, buyable) values
  ('jardineiro',600,true),
  ('bombeiro',1500,true),
  ('medico',1500,true),
  ('detetive',1500,true),
  ('surfista',1500,true),
  ('motoqueiro',1500,true),
  ('cientista',4000,true),
  ('vampiro',4000,true),
  ('viking',4000,true),
  ('gladiador',4000,true),
  ('sereia',4000,true),
  ('robo',10000,true),
  ('amigao',0,false),
  ('parceiro',0,false),
  ('abobora',0,false),
  ('fantasma',0,false),
  ('jacare',600,true),
  ('coruja',600,true),
  ('preguica',600,true),
  ('tucano',1500,true),
  ('tamandua',1500,true),
  ('onca',4000,true)
on conflict (id) do update set price = excluded.price, buyable = excluded.buyable;
alter table public.shop_items drop constraint if exists shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check check (kind in ('ico','ban','cor','mol','efx','tem','fun','toq','pon','mas','com','abe','som','nom','tpf','bal','fig'));
insert into public.shop_items (id, kind, price, buyable) values
  ('t-menta','cor',8000,true),
  ('t-vinho','cor',8000,true),
  ('t-cafe','cor',8000,true),
  ('t-preto','cor',10000,true),
  ('t-pordosol','cor',12000,true),
  ('t-oceano','cor',12000,true),
  ('t-chiclete','cor',12000,true),
  ('t-aurora','cor',12000,true),
  ('a-chuva','fun',3000,true),
  ('a-neve','fun',3000,true),
  ('a-folhas','fun',3000,true),
  ('a-bolhas','fun',3000,true),
  ('a-vagalumes','fun',4000,true),
  ('a-cadentes','fun',4000,true),
  ('a-mar','fun',5000,true),
  ('a-cidade','fun',5000,true),
  ('q-estrelas','toq',1500,true),
  ('q-gotas','toq',1500,true),
  ('q-coracoes','toq',1500,true),
  ('q-melancia','toq',2000,true),
  ('q-faiscas','toq',2000,true),
  ('q-moedas','toq',2500,true),
  ('c-pata','pon',1200,true),
  ('c-melancia','pon',1200,true),
  ('c-controle','pon',1200,true),
  ('c-varinha','pon',2000,true),
  ('c-espada','pon',2000,true),
  ('z-passeio','mas',8000,true),
  ('j-confete','com',2000,true),
  ('j-fogos','com',3000,true),
  ('j-melancia','com',3000,true),
  ('j-trovao','com',5000,true),
  ('o-lagoa','abe',2000,true),
  ('o-melancia','abe',2000,true),
  ('o-espaco','abe',2000,true),
  ('o-neon','abe',3000,true),
  ('s-bolha','som',1000,true),
  ('s-madeira','som',1000,true),
  ('s-tambor','som',1000,true),
  ('s-arcade','som',1500,true),
  ('n-gelo','nom',3000,true),
  ('n-esmeralda','nom',3000,true),
  ('n-doce','nom',3000,true),
  ('n-fogo','nom',4000,true),
  ('n-neon','nom',4000,true),
  ('n-arco','nom',5000,true),
  ('n-galaxia','nom',5000,true),
  ('n-ouro','nom',8000,true),
  ('h-floresta','tpf',3000,true),
  ('h-doce','tpf',3000,true),
  ('h-gelo','tpf',3000,true),
  ('h-lagoa','tpf',4000,true),
  ('h-retro','tpf',4000,true),
  ('h-lava','tpf',5000,true),
  ('h-galaxia','tpf',5000,true),
  ('h-ouro','tpf',8000,true),
  ('m-ondas','mol',3000,true),
  ('m-pulsar','mol',3000,true),
  ('m-radar','mol',3500,true),
  ('m-orbita','mol',3500,true),
  ('m-cromo','mol',4000,true),
  ('m-chamas','mol',5000,true),
  ('m-eletrica','mol',5000,true),
  ('m-arco','mol',6000,true),
  ('e-bolhas','efx',4000,true),
  ('e-notas','efx',4000,true),
  ('e-vagalumes','efx',4000,true),
  ('e-fogos','efx',5000,true),
  ('e-raios','efx',5000,true),
  ('e-moedas','efx',6000,true),
  ('b-nuvem','bal',1500,true),
  ('b-bilhete','bal',1500,true),
  ('b-melancia','bal',2000,true),
  ('b-gelo','bal',2000,true),
  ('b-pixel','bal',2000,true),
  ('b-neon','bal',3000,true),
  ('b-galaxia','bal',3000,true),
  ('b-ouro','bal',5000,true),
  ('w-neve','tem',2000,true),
  ('w-melancia','tem',2000,true),
  ('w-sertao','tem',2000,true),
  ('w-arcade','tem',2000,true),
  ('w-mar','tem',2000,true),
  ('w-lava','tem',2000,true),
  ('k-enzola','fig',3000,true),
  ('i-pizza','ico',300,true),
  ('i-cafe','ico',300,true),
  ('i-sol','ico',300,true),
  ('i-flor','ico',300,true),
  ('i-abelha','ico',750,true),
  ('i-cacto','ico',750,true),
  ('i-cogumelo','ico',750,true),
  ('i-pinguim','ico',750,true),
  ('i-bomba','ico',750,true),
  ('i-baleia','ico',2000,true),
  ('i-ovni','ico',2000,true),
  ('i-violao','ico',2000,true),
  ('f-praia','ban',300,true),
  ('f-fazenda','ban',300,true),
  ('f-deserto','ban',750,true),
  ('f-outono','ban',750,true),
  ('f-tempestade','ban',2000,true),
  ('f-castelo','ban',2000,true),
  ('f-pirata','ban',2000,true),
  ('f-neon','ban',5000,true),
  ('i-amizade','ico',1000,false),
  ('f-amigos','ban',1000,false),
  ('m-amizade','mol',1000,false),
  ('e-baloes','efx',1000,false),
  ('w-amigos','tem',1000,false),
  ('t-coral','cor',1000,false),
  ('i-doces','ico',1000,false),
  ('f-assombrada','ban',1000,false),
  ('m-assombrada','mol',1000,false),
  ('e-morcegos','efx',1000,false),
  ('w-assombrada','tem',1000,false),
  ('t-abobora','cor',1000,false)
on conflict (id) do update set kind = excluded.kind, price = excluded.price, buyable = excluded.buyable;

-- 2) pacotes temáticos (20% de desconto sobre o que falta)
insert into public.shop_packs (id, itens) values
  ('p-fogo', array['bombeiro', 'm-chamas', 'n-fogo', 'j-fogos']),
  ('p-verao', array['surfista', 'f-praia', 'e-bolhas', 't-oceano']),
  ('p-conde', array['vampiro', 'm-pulsar', 'a-cadentes', 't-vinho']),
  ('p-lab', array['cientista', 'm-radar', 'b-gelo', 'a-bolhas']),
  ('p-mar', array['sereia', 'h-lagoa', 'w-mar', 'a-mar']),
  ('p-jardim', array['jardineiro', 'f-fazenda', 'e-vagalumes', 'a-folhas'])
on conflict (id) do update set itens = excluded.itens;

-- 3) enfeites: a foto pode levar moldura (m), nome (n) e balão (b); o banner, efeito (e) e tema do perfil (h). Ex.: "skin:rei#b=ouro#m=fogo#n=neon". Só usa quem tem
create or replace function public.profiles_skin_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare s text; b text; k text[]; sk jsonb; i integer := 0; ok text;
begin
  select skins into sk from public.wallets where user_id = new.user_id; sk := coalesce(sk, '{}'::jsonb);
  foreach s in array array[new.avatar, new.banner] loop
    i := i + 1; ok := case i when 1 then 'mnb' else 'eh' end;
    if s is null or (tg_op = 'UPDATE' and (s is not distinct from old.avatar or s is not distinct from old.banner)) then continue; end if;
    b := regexp_replace(s, '(#[a-z]=[a-z]+)+$', '');
    if b like 'skin:%' and substr(b, 6) <> 'classico' and not (tg_op = 'UPDATE' and b in (regexp_replace(coalesce(old.avatar, ''), '(#[a-z]=[a-z]+)+$', ''), regexp_replace(coalesce(old.banner, ''), '(#[a-z]=[a-z]+)+$', '')))
       and not (sk ? substr(b, 6)) then raise exception 'Você ainda não tem essa skin'; end if;
    for k in select regexp_matches(substr(s, length(b) + 1), '#([a-z])=([a-z]+)', 'g') loop
      if position(k[1] in ok) = 0 or not (sk ? (k[1] || '-' || k[2])) then raise exception 'Você ainda não tem essa skin'; end if;
    end loop;
  end loop;
  return new;
end $$;

-- 4) pacotes de dupla: agora são três, com a mesma regra (4.000 moedas por avatar; o resto do pacote vem junto)
create table if not exists public.shop_duplas (id text primary key, nome text not null, av1 text not null, av2 text not null, extras text[] not null, img text not null);
alter table public.shop_duplas enable row level security;
drop policy if exists "catalogo: leitura" on public.shop_duplas; create policy "catalogo: leitura" on public.shop_duplas for select to authenticated using (true);
insert into public.shop_duplas (id, nome, av1, av2, extras, img) values
  ('p-casorio', 'Casamento na Lagoa', 'noiva', 'noivo', array['i-aliancas', 'f-casorio', 'm-alianca', 'e-petalas', 'w-casorio', 't-rose'], 'loja/a-i-aliancas.webp'),
  ('p-amigos', 'Melhores Amigos', 'amigao', 'parceiro', array['i-amizade', 'f-amigos', 'm-amizade', 'e-baloes', 'w-amigos', 't-coral'], 'loja/a-i-amizade.webp'),
  ('p-halloween', 'Noite das Bruxas', 'abobora', 'fantasma', array['i-doces', 'f-assombrada', 'm-assombrada', 'e-morcegos', 'w-assombrada', 't-abobora'], 'loja/a-i-doces.webp')
on conflict (id) do update set nome = excluded.nome, av1 = excluded.av1, av2 = excluded.av2, extras = excluded.extras, img = excluded.img;
alter table public.dupla_convites add column if not exists pack text not null default 'p-casorio';
alter table public.dupla_convites drop constraint if exists dupla_convites_av_de_check;

drop function if exists public.dupla_compra(); drop function if exists public.dupla_convida(uuid, text, text, text); drop function if exists public.dupla_entrega(uuid, text[]); drop function if exists public.dupla_avisa(uuid, text, text);
-- entrega os avatares escolhidos e as outras personalizações
create or replace function public.dupla_entrega(p_uid uuid, p_avs text[], p_pack text) returns void
language sql security definer set search_path = public as $$
  update public.wallets set updated_at = now(), skins = skins || (select jsonb_object_agg(i, true) from unnest(p_avs || (select extras from public.shop_duplas where id = p_pack)) i) where user_id = p_uid $$;

-- aviso do site (sininho e celular), mandado pelo servidor
create or replace function public.dupla_avisa(p_para uuid, p_t text, p_b text, p_pack text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := current_setting('request.jwt.claims', true); s text := current_setting('request.jwt.claim.sub', true);
begin
  if p_para is null then return; end if;
  perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
  begin insert into public.notifications (user_id, kind, payload) values (p_para, 'aviso', jsonb_build_object('title', p_t, 'body', p_b, 'url', '#loja/' || p_pack, 'img', (select img from public.shop_duplas where id = p_pack)));
  exception when others then null; end;   -- aviso que falha não desfaz a compra
  perform set_config('request.jwt.claims', coalesce(c, ''), true); perform set_config('request.jwt.claim.sub', coalesce(s, ''), true);
end $$;

-- convite sem resposta em 14 dias (ou de conta apagada): devolve as moedas
create or replace function public.dupla_vence(p_uid uuid) returns void
language plpgsql security definer set search_path = public as $$
declare r public.dupla_convites;
begin
  for r in select * from public.dupla_convites where status = 'pending' and (de = p_uid or para = p_uid) and (para is null or created_at < now() - interval '14 days') order by de for update skip locked loop
    update public.dupla_convites set status = 'expired', updated_at = now() where id = r.id;
    update public.wallets set coins = coins + r.valor_de, updated_at = now() where user_id = r.de;
    insert into public.wallet_log (user_id, kind, coins, item, ref) values (r.de, 'xf_back', r.valor_de, r.pack, 'dupla:' || r.id);
  end loop;
end $$;

-- só para mim: 4000 por avatar que falta
create or replace function public.dupla_compra(p_pack text default 'p-casorio') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; f text[]; pr integer; p public.shop_duplas;
begin
  select * into p from public.shop_duplas where id = p_pack; if not found then raise exception 'Pacote indisponível'; end if;
  w := public.w_lock(uid);
  select array_agg(a) into f from unnest(array[p.av1, p.av2]) a where not (w.skins ? a);
  if f is null then raise exception 'Você já tem tudo deste pacote'; end if;
  pr := 4000 * cardinality(f); if w.coins < pr then raise exception 'Faltam % Enzola Coins', pr - w.coins; end if;
  update public.wallets set coins = coins - pr where user_id = uid; perform public.dupla_entrega(uid, f, p.id);
  insert into public.wallet_log (user_id, kind, coins, item) values (uid, 'buy_skin', -pr, p.id);
  return public.w_json(uid);
end $$;

-- dividir (cada um paga 4000 e fica com um avatar), par (eu pago 8000, cada um fica com um) ou presente (pacote inteiro para o amigo)
create or replace function public.dupla_convida(p_para uuid, p_modo text, p_av text default null, p_msg text default '', p_pack text default 'p-casorio') returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; sk jsonb; outro text; meu integer; dele integer := 0; nome text; cid uuid; p public.shop_duplas;
begin
  select * into p from public.shop_duplas where id = p_pack; if not found then raise exception 'Pacote indisponível'; end if;
  if uid is null then raise exception 'Faça login primeiro'; end if;
  if p_para is null or p_para = uid or not public.are_friends(uid, p_para) then raise exception 'Só dá para convidar amigos'; end if;
  if p_modo is null or p_modo not in ('dividir','par','presente') then raise exception 'Escolha como quer comprar'; end if;
  perform public.dupla_vence(uid); w := public.w_lock(uid);
  select skins into sk from public.wallets where user_id = p_para; sk := coalesce(sk, '{}'::jsonb);
  if p_modo = 'presente' then
    p_av := null; meu := 4000 * ((not (sk ? p.av1))::int + (not (sk ? p.av2))::int);
    if meu = 0 then raise exception 'Esse amigo já tem o pacote inteiro'; end if;
  else
    if p_av is null or p_av not in (p.av1, p.av2) then raise exception 'Escolha o seu avatar'; end if;
    outro := case p_av when p.av1 then p.av2 else p.av1 end;
    if w.skins ? p_av then raise exception 'Você já tem esse avatar. Escolha o outro ou dê o pacote inteiro de presente'; end if;
    if sk ? outro then raise exception 'Esse amigo já tem o outro avatar'; end if;
    if p_modo = 'dividir' then meu := 4000; dele := 4000; else meu := 8000; end if;
  end if;
  if exists (select 1 from public.dupla_convites where status = 'pending' and ((de = uid and para = p_para) or (de = p_para and para = uid))) then raise exception 'Vocês já têm um convite em aberto'; end if;
  if (select count(*) from public.dupla_convites where de = uid and status = 'pending') >= 3 then raise exception 'Você já tem 3 convites em aberto'; end if;
  if w.coins < meu then raise exception 'Faltam % Enzola Coins', meu - w.coins; end if;
  insert into public.dupla_convites (de, para, modo, av_de, valor_de, valor_para, msg, pack) values (uid, p_para, p_modo, p_av, meu, dele, left(btrim(coalesce(p_msg, '')), 80), p.id) returning id into cid;
  update public.wallets set coins = coins - meu, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item, ref) values (uid, 'xf_out', -meu, p.id, 'dupla:' || cid);
  select left(coalesce(nullif(nickname, ''), username, 'Um amigo'), 40) into nome from public.profiles where user_id = uid;
  perform public.dupla_avisa(p_para, case p_modo when 'dividir' then nome || ' quer dividir um pacote com você' when 'par' then nome || ' te convidou para formar dupla' else nome || ' te mandou um presente' end,
    case p_modo when 'dividir' then p.nome || ': cada um paga 4.000 moedas e fica com um avatar.' when 'par' then p.nome || ': já está pago, é só aceitar.' else 'O pacote ' || p.nome || ' inteiro, já pago. É só aceitar.' end, p.id);
  return jsonb_build_object('id', cid, 'wallet', public.w_json(uid));
end $$;

create or replace function public.dupla_responde(p_id uuid, p_aceita boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r public.dupla_convites; a jsonb; b jsonb; c integer; outro text; nome text; p public.shop_duplas;
begin
  if uid is null then raise exception 'Faça login primeiro'; end if;
  perform public.dupla_vence(uid);
  select * into r from public.dupla_convites where id = p_id and para = uid for update;
  if not found or r.status <> 'pending' then raise exception 'Esse convite não está mais aberto'; end if;
  select * into p from public.shop_duplas where id = r.pack;
  if r.de < uid then perform public.w_lock(r.de); perform public.w_lock(uid); else perform public.w_lock(uid); perform public.w_lock(r.de); end if;   -- sempre na mesma ordem
  select skins into a from public.wallets where user_id = r.de; select skins, coins into b, c from public.wallets where user_id = uid;
  select left(coalesce(nullif(nickname, ''), username, 'Seu amigo'), 40) into nome from public.profiles where user_id = uid;
  if not coalesce(p_aceita, false) then
    update public.dupla_convites set status = 'declined', updated_at = now() where id = p_id;
    update public.wallets set coins = coins + r.valor_de, updated_at = now() where user_id = r.de;
    insert into public.wallet_log (user_id, kind, coins, item, ref) values (r.de, 'xf_back', r.valor_de, r.pack, 'dupla:' || r.id);
    perform public.dupla_avisa(r.de, nome || ' recusou o convite', 'As suas ' || replace(to_char(r.valor_de, 'FM999,999'), ',', '.') || ' moedas voltaram.', r.pack);
    return jsonb_build_object('ok', false, 'wallet', public.w_json(uid));
  end if;
  if r.modo = 'presente' then
    if (b ? p.av1) and (b ? p.av2) then raise exception 'Você já tem o pacote inteiro. Recuse para as moedas voltarem para o seu amigo'; end if;
    perform public.dupla_entrega(uid, array[p.av1, p.av2], p.id);
  else
    outro := case r.av_de when p.av1 then p.av2 else p.av1 end;
    if b ? outro then raise exception 'Você já tem esse avatar. Recuse para as moedas voltarem para o seu amigo'; end if;
    if a ? r.av_de then raise exception 'O seu amigo já conseguiu esse avatar. Recuse para as moedas dele voltarem'; end if;
    if c < r.valor_para then raise exception 'Faltam % Enzola Coins', r.valor_para - c; end if;
    if r.valor_para > 0 then
      update public.wallets set coins = coins - r.valor_para where user_id = uid;
      insert into public.wallet_log (user_id, kind, coins, item, ref) values (uid, 'buy_skin', -r.valor_para, r.pack, 'dupla:' || r.id);
    end if;
    perform public.dupla_entrega(r.de, array[r.av_de], p.id); perform public.dupla_entrega(uid, array[outro], p.id);
  end if;
  update public.dupla_convites set status = 'accepted', updated_at = now() where id = p_id;
  perform public.dupla_avisa(r.de, nome || ' aceitou!', case when r.modo = 'presente' then 'O seu presente foi entregue.' else 'Agora vocês são uma dupla. O seu avatar já está na coleção.' end, p.id);
  return jsonb_build_object('ok', true, 'av', coalesce(outro, p.av1), 'pack', p.id, 'wallet', public.w_json(uid));
end $$;

create or replace function public.dupla_cancela(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r public.dupla_convites;
begin
  select * into r from public.dupla_convites where id = p_id and de = uid for update;
  if not found or r.status <> 'pending' then raise exception 'Esse convite não está mais aberto'; end if;
  update public.dupla_convites set status = 'cancelled', updated_at = now() where id = p_id;
  update public.wallets set coins = coins + r.valor_de, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, coins, item, ref) values (uid, 'xf_back', r.valor_de, r.pack, 'dupla:' || r.id);
  return public.w_json(uid);
end $$;

-- convites em aberto, meus e para mim
create or replace function public.dupla_lista() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return '[]'::jsonb; end if;
  perform public.dupla_vence(uid);
  return coalesce((select jsonb_agg(jsonb_build_object('id', d.id, 'pack', d.pack, 'meu', d.de = uid, 'modo', d.modo, 'av_de', d.av_de, 'valor_de', d.valor_de, 'valor_para', d.valor_para, 'msg', d.msg, 'em', d.created_at, 'uid', case when d.de = uid then d.para else d.de end,
      'nome', coalesce(nullif(p.nickname, ''), p.username, 'amigo'), 'foto', p.avatar) order by d.created_at desc)
    from public.dupla_convites d left join public.profiles p on p.user_id = case when d.de = uid then d.para else d.de end
    where d.status = 'pending' and (d.de = uid or d.para = uid)), '[]'::jsonb);
end $$;

revoke all on function public.dupla_entrega(uuid, text[], text), public.dupla_avisa(uuid, text, text, text), public.dupla_vence(uuid), public.dupla_compra(text), public.dupla_convida(uuid, text, text, text, text), public.dupla_responde(uuid, boolean), public.dupla_cancela(uuid), public.dupla_lista() from public, anon, authenticated;
grant execute on function public.dupla_compra(text), public.dupla_convida(uuid, text, text, text, text), public.dupla_responde(uuid, boolean), public.dupla_cancela(uuid), public.dupla_lista() to authenticated;
notify pgrst, 'reload schema';

select 'Pronto: loja, parte 3' as resultado, (select count(*) from public.shop_skins where buyable) as skins, (select count(*) from public.shop_items) as itens, (select count(*) from public.shop_packs) as pacotes, (select count(*) from public.shop_duplas) as duplas;
