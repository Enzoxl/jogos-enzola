-- =====================================================================
-- Jogos Enzola — Enzola Coins: teto por dia, limites, preços, baús, sequência, baú da semana e pontos de grupo
-- Supabase › SQL Editor › New query › cole tudo › Run. Pode rodar mais de uma vez.
-- Ninguém perde moedas, skins, itens nem baús. Rode por último: arquivos antigos (migracao, loja-eventos, arcade…) trazem os valores velhos.
-- Para mudar o teto depois: update public.econ_config set v = 1200 where id = 'teto';
-- =====================================================================

-- 1) teto do dia (dobra em fins de semana e feriados) e limites por tamanho do jogo
create table if not exists public.econ_config (id text primary key, v integer not null);
alter table public.econ_config enable row level security;
drop policy if exists "catalogo: leitura" on public.econ_config; create policy "catalogo: leitura" on public.econ_config for select to authenticated using (true);
insert into public.econ_config (id, v) values ('teto', 1000) on conflict (id) do nothing;

alter table public.earn_rules add column if not exists livre boolean not null default false;   -- livre: não conta no teto (missões e conquistas)
insert into public.earn_rules (source, per_call, per_day, livre) values
  -- rápidos: 60 por dia
  ('snake',50,60,false), ('flappy',30,60,false), ('torre',40,60,false), ('memory',14,60,false), ('puzzle',10,60,false), ('find',20,60,false),
  ('corrida',20,60,false), ('runner',40,60,false), ('stop',15,60,false), ('arvore',20,60,false),
  -- médios: 80 por dia
  ('cards',40,80,false), ('g2048',40,80,false), ('naval',18,80,false), ('damas',20,80,false), ('truco',18,80,false), ('chess',25,80,false),
  ('termo_mais',25,80,false), ('lavajato',40,80,false), ('casa',40,80,false),
  -- longos: 120 por dia
  ('lingo',60,120,false), ('show',90,120,false), ('estudo',15,120,false), ('eleicao',40,120,false), ('cidade',40,120,false), ('manager',20,120,false),
  -- bônus e missões
  ('destaque',40,40,false), ('missao',25,80,true), ('arcade',20,80,true), ('eleicao-conq',30,150,true)
on conflict (source) do update set per_day = excluded.per_day, livre = excluded.livre;

-- 2) feriados nacionais (mais Carnaval e Corpus Christi)
create or replace function public.w_feriado(d date) returns text
language plpgsql immutable set search_path = '' as $$
declare y int := extract(year from d); a int := y % 19; b int := y / 100; c int := y % 100; h int; l int; m int; x int; p date;
begin
  h := (19 * a + b - b / 4 - ((b - (b + 8) / 25 + 1) / 3) + 15) % 30; l := (32 + 2 * (b % 4) + 2 * (c / 4) - h - c % 4) % 7; m := (a + 11 * h + 22 * l) / 451; x := h + l - 7 * m + 114;
  p := make_date(y, x / 31, x % 31 + 1);   -- Páscoa
  return case when d in (p - 48, p - 47) then 'Carnaval' when d = p - 2 then 'Sexta-feira Santa' when d = p + 60 then 'Corpus Christi'
    else case to_char(d, 'MMDD') when '0101' then 'Ano Novo' when '0421' then 'Tiradentes' when '0501' then 'Dia do Trabalho' when '0907' then 'Independência' when '1012' then 'Nossa Senhora Aparecida'
      when '1102' then 'Finados' when '1115' then 'Proclamação da República' when '1120' then 'Consciência Negra' when '1225' then 'Natal' end end;
end $$;
create or replace function public.w_lim(d date) returns integer language sql stable set search_path = '' as $$
  select case when extract(isodow from d) in (6, 7) or public.w_feriado(d) is not null then 2 else 1 end $$;
revoke all on function public.w_feriado(date), public.w_lim(date) from public, anon, authenticated;

-- 3) pontos de grupo: só o que a pessoa ganhou de verdade, até 300 por dia em cada grupo
create or replace function public.w_grp(uid uuid, p integer) returns void
language sql security definer set search_path = public as $$
  insert into public.group_activity (group_id, user_id, day, points)
  select g.id, uid, public.w_today(), least(greatest(p, 0), 100) from public.groups g where p > 0 and public.is_group_member(g.id, uid)
  on conflict (group_id, user_id, day) do update set points = greatest(group_activity.points, least(300, group_activity.points + excluded.points)) $$;
revoke all on function public.w_grp(uuid, integer) from public, anon, authenticated;
create or replace function public.group_log(p_points int) returns void
language plpgsql security definer set search_path = public as $$
begin if auth.uid() is not null and coalesce(p_points, 0) > 0 then perform public.w_grp(auth.uid(), p_points); end if; end $$;
revoke all on function public.group_log(int) from public, anon; grant execute on function public.group_log(int) to authenticated;

-- 4) ganhar moedas: limite por partida, por jogo no dia e o teto do dia
create or replace function public.w_usado(uid uuid) returns integer language sql stable security definer set search_path = public as $$
  select coalesce(sum(l.coins), 0)::int from public.wallet_log l join public.earn_rules r on r.source = l.source and not r.livre
  where l.user_id = uid and l.day = public.w_today() and l.kind = 'earn' $$;
revoke all on function public.w_usado(uuid) from public, anon, authenticated;
create or replace function public.wallet_earn(p_source text, p_coins integer, p_ref text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); r public.earn_rules; quer integer; amt integer; b integer := public.w_bonus(); k integer := public.w_lim(public.w_today()); jogo integer; sobra integer; lim text;
  rf text := case when p_ref is null then null else p_source || ':' || left(p_ref, 80) end;
begin
  perform public.w_lock(uid);
  select * into r from public.earn_rules where source = p_source;
  if not found then raise exception 'Origem de moedas inválida'; end if;
  quer := least(greatest(coalesce(p_coins, 0), 0), r.per_call) * b;   -- b: primeiro fim de semana do mês, moedas em dobro
  if rf is not null and exists (select 1 from public.wallet_log where user_id = uid and kind = 'earn' and ref = rf) then
    return jsonb_build_object('got', 0, 'lim', 'ja', 'grp', true, 'wallet', public.w_json(uid));
  end if;
  select greatest(r.per_day * k - coalesce(sum(coins), 0), 0) into jogo from public.wallet_log where user_id = uid and day = public.w_today() and kind = 'earn' and source = p_source;
  sobra := case when r.livre then 1000000 else greatest((select v from public.econ_config where id = 'teto') * k - public.w_usado(uid), 0) end;
  amt := least(quer, jogo, sobra); lim := case when amt = quer then null when sobra <= jogo then 'teto' else 'jogo' end;
  if amt > 0 then
    update public.wallets set coins = coins + amt, updated_at = now() where user_id = uid;
    insert into public.wallet_log (user_id, kind, source, coins, ref) values (uid, 'earn', p_source, amt, rf);
    if not r.livre and p_source not in ('lingo', 'destaque') then perform public.w_grp(uid, amt); end if;   -- o Enzolingo pontua pelo XP
  end if;
  return jsonb_build_object('got', amt, 'lim', lim, 'grp', true, 'wallet', public.w_json(uid));
end $$;
revoke all on function public.wallet_earn(text, integer, text) from public, anon; grant execute on function public.wallet_earn(text, integer, text) to authenticated;

-- 5) bônus de sequência: entrou no dia, ganhou. 10, 15, 20, 25, 30, 40 e 50 no sétimo; depois recomeça
alter table public.wallets add column if not exists seq_day date, add column if not exists seq_n integer not null default 0;
create or replace function public.wallet_dia() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; n integer; q integer;
begin
  w := public.w_lock(uid);
  if w.seq_day = public.w_today() then return jsonb_build_object('got', 0, 'n', w.seq_n, 'wallet', public.w_json(uid)); end if;
  n := case when w.seq_day = public.w_today() - 1 then w.seq_n % 7 + 1 else 1 end; q := (array[10,15,20,25,30,40,50])[n];
  update public.wallets set coins = coins + q, seq_day = public.w_today(), seq_n = n, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, source, coins, item) values (uid, 'bonus', 'sequencia', q, n::text);
  return jsonb_build_object('got', q, 'n', n, 'wallet', public.w_json(uid));
end $$;

-- 6) baú da semana (de segunda a domingo): 20 partidas com moedas, em 6 jogos diferentes, valem um baú raro
create or replace function public.w_semana(uid uuid) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('p', count(*), 'j', count(distinct l.source), 'mp', 20, 'mj', 6,
    'ok', exists (select 1 from public.wallet_log x where x.user_id = uid and x.kind = 'chest_earn' and x.ref = 'sem:' || date_trunc('week', public.w_today())::date))
  from public.wallet_log l join public.earn_rules r on r.source = l.source and not r.livre
  where l.user_id = uid and l.kind = 'earn' and l.coins > 0 and l.source <> 'destaque' and l.day >= date_trunc('week', public.w_today())::date $$;
revoke all on function public.w_semana(uuid) from public, anon, authenticated;
create or replace function public.wallet_semana() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s jsonb;
begin
  perform public.w_lock(uid); s := public.w_semana(uid);
  if (s ->> 'ok')::boolean then raise exception 'O baú desta semana já foi pego'; end if;
  if (s ->> 'p')::int < 20 or (s ->> 'j')::int < 6 then raise exception 'A missão da semana ainda não terminou'; end if;
  insert into public.wallet_log (user_id, kind, source, item, ref) values (uid, 'chest_earn', 'semana', 'raro', 'sem:' || date_trunc('week', public.w_today())::date);
  update public.wallets set chests = public.w_inc(chests, 'raro', 1), updated_at = now() where user_id = uid;
  return public.w_json(uid);
end $$;

-- 7) painel "Moedas de hoje"
create or replace function public.moedas_hoje() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d date := public.w_today(); k integer := public.w_lim(public.w_today()); w public.wallets;
begin
  w := public.w_lock(uid);
  return jsonb_build_object('teto', (select v from public.econ_config where id = 'teto') * k, 'usado', public.w_usado(uid), 'lim', k, 'x2', public.w_bonus() = 2, 'feriado', public.w_feriado(d),
    'jogos', (select jsonb_object_agg(r.source, jsonb_build_object('u', coalesce(u.n, 0), 'm', r.per_day * case when r.source = 'arcade' then 1 else k end, 'livre', r.livre))
      from public.earn_rules r left join (select source, sum(coins)::int n from public.wallet_log where user_id = uid and day = d and kind = 'earn' group by source) u on u.source = r.source),
    'seq', jsonb_build_object('n', case when w.seq_day >= d - 1 then w.seq_n else 0 end, 'hoje', w.seq_day = d), 'semana', public.w_semana(uid), 'wallet', public.w_json(uid));
end $$;
revoke all on function public.wallet_dia(), public.wallet_semana(), public.moedas_hoje() from public, anon;
grant execute on function public.wallet_dia(), public.wallet_semana(), public.moedas_hoje() to authenticated;

-- 8) preços: comum 600, rara 1.500, épica 4.000, lendária 10.000. Ícones e banners custam menos; cores do site são os itens mais caros
insert into public.shop_skins (id, price, buyable) values
  ('c2',600,true), ('pirata',600,true), ('c9',600,true), ('c14',600,true), ('c17',600,true), ('chef',600,true), ('x-hamster',600,true), ('c1',600,true), ('c11',600,true), ('fone',600,true), ('c10',600,true), ('festeiro',600,true), ('c13',600,true), ('x-pato',600,true), ('x-padre',1500,true), ('c12',1500,true), ('x-lagartixa',1500,true), ('c3',1500,true), ('c15',1500,true), ('c4',1500,true), ('c6',1500,true), ('mago',1500,true), ('cauboi',1500,true), ('c16',4000,true), ('lobo',4000,true), ('heroi',4000,true), ('cavalheiro',4000,true), ('cruzeirense',4000,true), ('rei',10000,true), ('dourado',10000,true)
on conflict (id) do update set price = excluded.price, buyable = excluded.buyable;
do $$ begin
  if to_regclass('public.shop_items') is null then raise notice 'Rode antes o loja-eventos.sql para ter ícones, banners e cores.'; return; end if;
  insert into public.shop_items (id, kind, price) values
    ('i-raio','ico',300), ('i-fogo','ico',300), ('i-coracao','ico',300), ('i-lua','ico',300), ('i-fantasma','ico',300), ('i-dado','ico',300), ('i-goiaba','ico',750), ('i-planeta','ico',750), ('i-foguete','ico',750), ('i-caveira','ico',750), ('i-trofeu','ico',2000), ('i-diamante','ico',2000), ('f-mar','ban',750), ('f-floresta','ban',750), ('f-cidade','ban',750), ('f-estadio','ban',750), ('f-lava','ban',2000), ('f-retro','ban',2000), ('f-aurora','ban',2000), ('f-galaxia','ban',5000), ('t-laranja','cor',8000), ('t-verde','cor',8000), ('t-turquesa','cor',8000), ('t-roxo','cor',8000), ('t-rosa','cor',8000), ('t-vermelho','cor',8000), ('t-grafite','cor',10000), ('t-ouro','cor',15000)
  on conflict (id) do update set kind = excluded.kind, price = excluded.price;
end $$;

-- 9) baús: menos skins, mais fotos e moedas; skin lendária só sai no baú lendário (max_price = preço máximo da skin que o baú pode dar)
alter table public.shop_chests add column if not exists max_price integer;
insert into public.shop_chests (rar, price, draws, p_photo, p_coins, p_skin, coins, skin_exp, guarantee_skin, ord, max_price) values
  ('comum',300,3,57,40,3,'[[5,40],[10,30],[20,18],[35,8],[60,3],[100,1]]',0.3,false,0,600),
  ('raro',800,3,52,42,6,'[[10,28],[20,30],[35,22],[60,12],[100,6],[200,2]]',0.2,false,1,1500),
  ('epico',2000,4,46,42,12,'[[35,26],[60,30],[100,26],[200,14],[300,4]]',0,false,2,4000),
  ('lendario',6000,5,38,46,16,'[[200,30],[350,34],[600,24],[1000,12]]',0,true,3,null)
on conflict (rar) do update set price = excluded.price, draws = excluded.draws, p_photo = excluded.p_photo, p_coins = excluded.p_coins, p_skin = excluded.p_skin, coins = excluded.coins,
  skin_exp = excluded.skin_exp, guarantee_skin = excluded.guarantee_skin, ord = excluded.ord, max_price = excluded.max_price;
insert into public.chest_rules (source, rar, per_day) values ('lingo_goal','raro',1), ('lingo_perfect','comum',2), ('show','comum',2), ('show','raro',1), ('show','epico',1)
on conflict (source, rar) do update set per_day = excluded.per_day;
create or replace function public.w_free_rar(r double precision) returns text   -- baú grátis: comum 80%, raro 17%, épico 2,8%, lendário 0,2%
language sql immutable set search_path = public as $$ select case when r < 0.80 then 'comum' when r < 0.97 then 'raro' when r < 0.998 then 'epico' else 'lendario' end $$;
revoke all on function public.w_free_rar(double precision) from public, anon, authenticated;

create or replace function public.wallet_open_chest(p_rar text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); w public.wallets; c public.shop_chests; got jsonb := '[]'::jsonb; i integer; k text; r numeric; sid text; amt integer; pid text; had integer; tot integer := 0;
begin
  w := public.w_lock(uid);
  if p_rar is null or public.w_int(w.chests -> p_rar) < 1 then
    select s.rar into p_rar from public.shop_chests s where public.w_int(w.chests -> s.rar) > 0 order by s.ord desc limit 1;
    if p_rar is null then raise exception 'Você não tem baús para abrir'; end if;
  end if;
  select * into c from public.shop_chests where rar = p_rar;
  w.chests := public.w_inc(w.chests, p_rar, -1);
  for i in 1..c.draws loop
    if c.guarantee_skin and i = 1 then k := 'skin';
    else r := random() * 100; k := case when r < c.p_photo then 'photo' when r < c.p_photo + c.p_coins then 'coins' else 'skin' end; end if;
    if k = 'photo' and not exists (select 1 from public.album_photos) then k := 'coins'; end if;
    if k = 'skin' then
      sid := null;
      select s.id into sid from public.shop_skins s where s.buyable and s.price > 0 and s.price <= coalesce(c.max_price, 1000000) and not (w.skins ? s.id)
        order by -ln(1 - random()) / power(s.price::numeric, -c.skin_exp) limit 1;
      if sid is not null then w.skins := w.skins || jsonb_build_object(sid, true); got := got || jsonb_build_array(jsonb_build_object('t', 'skin', 'id', sid, 'fresh', true));
      else k := 'coins'; end if;
    end if;
    if k = 'coins' then
      select (e ->> 0)::int into amt from jsonb_array_elements(c.coins) e order by -ln(1 - random()) / (e ->> 1)::numeric limit 1;
      w.coins := w.coins + amt; tot := tot + amt; got := got || jsonb_build_array(jsonb_build_object('t', 'coins', 'n', amt));
    elsif k = 'photo' then
      select a.id into pid from public.album_photos a order by -ln(1 - random()) / a.rar limit 1;
      had := public.w_int(w.album -> pid);
      w.album := public.w_inc(w.album, pid, 1); got := got || jsonb_build_array(jsonb_build_object('t', 'photo', 'id', pid, 'fresh', had = 0));
    end if;
  end loop;
  update public.wallets set coins = w.coins, skins = w.skins, album = w.album, chests = w.chests, updated_at = now() where user_id = uid;
  insert into public.wallet_log (user_id, kind, source, item, coins) values (uid, 'open', 'open', p_rar, tot);   -- as moedas que vieram aparecem no extrato
  return jsonb_build_object('rar', p_rar, 'got', got, 'wallet', public.w_json(uid));
end $$;

-- 10) presente de skin recusado (ou repetido): devolve o que foi pago na época, e não o preço novo
create or replace function public.w_xf_settle(uid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t record; pr integer; applied jsonb := '[]'::jsonb;
begin
  for t in select x.* from public.item_transfers x
           where (x.from_user = uid or x.to_user = uid) and x.status in ('accepted', 'declined', 'cancelled')
             and exists (select 1 from public.wallet_log l where l.user_id = x.from_user and l.kind = 'xf_out' and l.ref = x.id::text)
  loop
    if t.from_user = uid then
      if t.status in ('declined', 'cancelled') and not exists (select 1 from public.wallet_log where user_id = uid and kind = 'xf_back' and ref = t.id::text) then
        if t.give ->> 't' = 'photo' then update public.wallets set album = public.w_inc(album, t.give ->> 'id', 1) where user_id = uid;
        else select coalesce(nullif(-(select l.coins from public.wallet_log l where l.user_id = t.from_user and l.kind = 'xf_out' and l.ref = t.id::text limit 1), 0), (select price from public.shop_skins where id = t.give ->> 'id')) into pr; update public.wallets set coins = coins + coalesce(pr, 0) where user_id = uid; end if;
        insert into public.wallet_log (user_id, kind, ref, item) values (uid, 'xf_back', t.id::text, t.give ->> 'id');
        applied := applied || jsonb_build_array(t.id);
      elsif t.status = 'accepted' and t.kind = 'trade' and t.want is not null and not exists (select 1 from public.wallet_log where user_id = uid and kind = 'xf_want_in' and ref = t.id::text) then
        update public.wallets set album = public.w_inc(album, t.want ->> 'id', 1) where user_id = uid;
        insert into public.wallet_log (user_id, kind, ref, item) values (uid, 'xf_want_in', t.id::text, t.want ->> 'id');
        applied := applied || jsonb_build_array(t.id);
      end if;
    end if;
    if t.to_user = uid and t.status = 'accepted' and not exists (select 1 from public.wallet_log where user_id = uid and kind = 'xf_in' and ref = t.id::text) then
      if t.give ->> 't' = 'photo' then update public.wallets set album = public.w_inc(album, t.give ->> 'id', 1) where user_id = uid;
      elsif exists (select 1 from public.wallets where user_id = uid and skins ? (t.give ->> 'id')) then
        select coalesce(nullif(-(select l.coins from public.wallet_log l where l.user_id = t.from_user and l.kind = 'xf_out' and l.ref = t.id::text limit 1), 0), (select price from public.shop_skins where id = t.give ->> 'id')) into pr; update public.wallets set coins = coins + coalesce(pr, 0) where user_id = uid;
      else update public.wallets set skins = skins || jsonb_build_object(t.give ->> 'id', true) where user_id = uid; end if;
      if t.kind = 'trade' and t.want is not null then update public.wallets set album = public.w_inc(album, t.want ->> 'id', -1) where user_id = uid; end if;
      insert into public.wallet_log (user_id, kind, ref, item) values (uid, 'xf_in', t.id::text, t.give ->> 'id');
      applied := applied || jsonb_build_array(t.id);
    end if;
  end loop;
  return applied;
end $$;
revoke all on function public.w_xf_settle(uuid) from public, anon, authenticated;

-- 11) entrada: diz se a conta é das antigas, para o site não tentar a senha errada duas vezes
create or replace function public.conta_antiga(uname text) returns boolean
language sql stable security definer set search_path = '' as $$ select exists (select 1 from auth.users where email = lower(uname) || '@gmail.com') $$;
revoke all on function public.conta_antiga(text) from public; grant execute on function public.conta_antiga(text) to anon, authenticated;

notify pgrst, 'reload schema';
select 'Pronto: moedas, preços e baús atualizados' as resultado, (select v from public.econ_config where id = 'teto') as teto_do_dia, (select count(*) from public.earn_rules) as jogos;
