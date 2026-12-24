-- Jogos Enzola: exportar a estrutura do banco para guardar no GitHub.
-- SÓ LÊ. Não cria, não muda e não apaga nada, e não mostra dados de ninguém: apenas tabelas, regras (RLS), permissões, funções e gatilhos.
-- Como usar: Supabase > SQL Editor > cole tudo > Run > no resultado, botão "Export"/"Copy" e salve como banco-completo.sql (ou .csv) no repositório.
with t as (
  select c.oid, c.relname, c.relrowsecurity from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p')
    and not exists (select 1 from pg_depend d where d.objid = c.oid and d.deptype = 'e')
), parte as (
  select 1 as ordem, t.relname as nome, format(E'create table if not exists public.%I (\n%s\n);%s', t.relname,
    (select string_agg(format('  %I %s%s%s', a.attname, format_type(a.atttypid, a.atttypmod),
        case when a.attidentity <> '' then ' generated ' || case a.attidentity when 'a' then 'always' else 'by default' end || ' as identity'
             when a.attgenerated = 's' then ' generated always as (' || pg_get_expr(d.adbin, d.adrelid) || ') stored'
             when d.adbin is not null then ' default ' || pg_get_expr(d.adbin, d.adrelid) else '' end,
        case when a.attnotnull then ' not null' else '' end), E',\n' order by a.attnum)
     from pg_attribute a left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
     where a.attrelid = t.oid and a.attnum > 0 and not a.attisdropped),
    case when t.relrowsecurity then format(E'\nalter table public.%I enable row level security;', t.relname) else E'\n-- ATENÇÃO: esta tabela está SEM segurança por linha (RLS)' end) as sql from t
  union all
  select 2, case c.contype when 'p' then '1' when 'u' then '2' when 'c' then '3' else '4' end || t.relname || ' ' || c.conname,
    format('alter table public.%I add constraint %I %s;', t.relname, c.conname, pg_get_constraintdef(c.oid)) from pg_constraint c join t on t.oid = c.conrelid where c.contype in ('p','u','c','f')
  union all
  select 3, i.tablename || ' ' || i.indexname, i.indexdef || ';' from pg_indexes i where i.schemaname = 'public'
    and not exists (select 1 from pg_constraint c where c.conname = i.indexname and c.connamespace = 'public'::regnamespace)
  union all
  select 4, p.proname, pg_get_functiondef(p.oid) || ';' from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind in ('f','p')
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  union all
  select 5, p.schemaname || p.tablename || p.policyname, format('create policy %I on %I.%I as %s for %s to %s%s%s;', p.policyname, p.schemaname, p.tablename, p.permissive, p.cmd, array_to_string(p.roles, ', '),
    coalesce(' using (' || p.qual || ')', ''), coalesce(' with check (' || p.with_check || ')', '')) from pg_policies p where p.schemaname in ('public', 'storage')
  union all
  select 6, g.tgrelid::regclass::text || g.tgname, pg_get_triggerdef(g.oid) || ';' from pg_trigger g join pg_class c on c.oid = g.tgrelid join pg_proc f on f.oid = g.tgfoid
    where not g.tgisinternal and (c.relnamespace = 'public'::regnamespace or f.pronamespace = 'public'::regnamespace)
  union all
  select 7, g.table_name || g.grantee, format('grant %s on public.%I to %I;', string_agg(lower(g.privilege_type), ', ' order by g.privilege_type), g.table_name, g.grantee)
    from information_schema.role_table_grants g where g.table_schema = 'public' and g.grantee in ('anon', 'authenticated') group by g.table_name, g.grantee
  union all
  select 8, p.proname, format('revoke all on function %s from public, anon, authenticated;%s', p.oid::regprocedure,
    coalesce((select string_agg(format(E'\ngrant execute on function %s to %s;', p.oid::regprocedure, r), '' order by r) from unnest(array['anon', 'authenticated']) r where has_function_privilege(r, p.oid, 'execute')), ''))
    from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
)
select string_agg(sql, E'\n\n' order by ordem, nome) as banco_completo from parte;
