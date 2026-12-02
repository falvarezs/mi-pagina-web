-- ════════════════════════════════════════════════════════════════════
-- REVISIÓN RÁPIDA — una sola consulta, un solo resultado
-- Supabase → SQL Editor → pega todo → Run → copia la tabla/CSV
-- Solo lectura.
-- ════════════════════════════════════════════════════════════════════

with rls as (
  select '1. RLS' as seccion,
         c.relname as objeto,
         case when c.relrowsecurity then 'ACTIVO' else 'DESACTIVADO (⚠)' end as detalle
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relname in ('purchases', 'lesson_progress', 'profiles')
),
pol as (
  select '2. POLITICA' as seccion,
         p.tablename || ' · ' || p.cmd as objeto,
         p.policyname || ' | roles: ' || array_to_string(p.roles, ',') ||
         ' | using: ' || coalesce(p.qual, '—') ||
         ' | check: ' || coalesce(p.with_check, '—') as detalle
  from pg_policies p
  where p.schemaname = 'public'
    and p.tablename in ('purchases', 'lesson_progress', 'profiles')
),
gr as (
  select '3. PERMISO' as seccion,
         table_name || ' · ' || grantee as objeto,
         string_agg(privilege_type, ', ' order by privilege_type) as detalle
  from information_schema.role_table_grants
  where table_schema = 'public'
    and table_name in ('purchases', 'lesson_progress', 'profiles')
    and grantee in ('anon', 'authenticated')
  group by table_name, grantee
),
idx as (
  select '4. INDICE UNICO' as seccion,
         t.relname as objeto,
         i.relname as detalle
  from pg_index ix
  join pg_class i on i.oid = ix.indexrelid
  join pg_class t on t.oid = ix.indrelid
  join pg_namespace n on n.oid = t.relnamespace
  where n.nspname = 'public'
    and t.relname in ('purchases', 'lesson_progress', 'profiles')
    and ix.indisunique
),
cnt as (
  select '5. CONTEO' as seccion, 'purchases' as objeto, count(*)::text as detalle from public.purchases
  union all
  select '5. CONTEO', 'lesson_progress', count(*)::text from public.lesson_progress
  union all
  select '5. CONTEO', 'profiles', count(*)::text from public.profiles
  union all
  select '5. CONTEO', 'usuarios (auth)', count(*)::text from auth.users
),
rt as (
  select '6. REALTIME' as seccion,
         'purchases' as objeto,
         case when exists (
           select 1 from pg_publication_tables
           where pubname = 'supabase_realtime'
             and schemaname = 'public'
             and tablename = 'purchases'
         ) then 'ACTIVO' else 'NO activo' end as detalle
)
select * from rls
union all select * from pol
union all select * from gr
union all select * from idx
union all select * from cnt
union all select * from rt
order by seccion, objeto;
