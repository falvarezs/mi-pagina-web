-- ════════════════════════════════════════════════════════════════════
-- AUDITORÍA DE SUPABASE — Academia Chef Rondón
-- Ejecutar en: Supabase → SQL Editor → New query → Run
-- Es SOLO LECTURA: no crea, no modifica ni borra nada.
-- Copia el resultado de cada bloque y mándalo.
-- ════════════════════════════════════════════════════════════════════


-- ── 1. TABLAS EXISTENTES Y SI TIENEN RLS ACTIVO ─────────────────────
select
  c.relname                              as tabla,
  c.relrowsecurity                       as rls_activo,
  c.relforcerowsecurity                  as rls_forzado,
  pg_size_pretty(pg_total_relation_size(c.oid)) as tamano
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by c.relname;


-- ── 2. COLUMNAS DE CADA TABLA (nombres y tipos) ─────────────────────
select
  table_name   as tabla,
  ordinal_position as pos,
  column_name  as columna,
  data_type    as tipo,
  is_nullable  as nulo,
  column_default as valor_por_defecto
from information_schema.columns
where table_schema = 'public'
  and table_name in ('purchases', 'lesson_progress', 'profiles')
order by table_name, ordinal_position;


-- ── 3. POLÍTICAS RLS (lo más importante) ────────────────────────────
select
  tablename  as tabla,
  policyname as politica,
  cmd        as operacion,
  roles,
  qual       as condicion_lectura,
  with_check as condicion_escritura
from pg_policies
where schemaname = 'public'
  and tablename in ('purchases', 'lesson_progress', 'profiles')
order by tablename, cmd, policyname;


-- ── 4. PERMISOS (grants) PARA anon Y authenticated ──────────────────
select
  table_name as tabla,
  grantee    as rol,
  string_agg(privilege_type, ', ' order by privilege_type) as permisos
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('purchases', 'lesson_progress', 'profiles')
  and grantee in ('anon', 'authenticated')
group by table_name, grantee
order by table_name, rol;


-- ── 5. ÍNDICES Y RESTRICCIONES ÚNICAS ───────────────────────────────
-- El guardado de progreso usa upsert con onConflict 'user_id,course_id,lesson_id'
-- Si falta esa restricción única, el progreso NO se guarda.
select
  t.relname  as tabla,
  i.relname  as indice,
  ix.indisunique as es_unico,
  array_to_string(
    array(select a.attname
          from unnest(ix.indkey) with ordinality as k(attnum, ord)
          join pg_attribute a on a.attrelid = t.oid and a.attnum = k.attnum
          order by k.ord), ', '
  ) as columnas
from pg_index ix
join pg_class i on i.oid = ix.indexrelid
join pg_class t on t.oid = ix.indrelid
join pg_namespace n on n.oid = t.relnamespace
where n.nspname = 'public'
  and t.relname in ('purchases', 'lesson_progress', 'profiles')
order by t.relname, i.relname;


-- ── 6. TRIGGERS Y FUNCIONES ─────────────────────────────────────────
select
  event_object_table as tabla,
  trigger_name       as trigger,
  event_manipulation as evento,
  action_timing      as momento,
  action_statement   as accion
from information_schema.triggers
where trigger_schema = 'public'
order by event_object_table, trigger_name;

select
  n.nspname as esquema,
  p.proname as funcion,
  pg_get_function_identity_arguments(p.oid) as argumentos,
  case p.prosecdef when true then 'SI (security definer)' else 'no' end as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname in ('public')
order by p.proname;


-- ── 7. DATOS: cuántas filas hay en cada tabla ───────────────────────
select 'purchases' as tabla, count(*) as filas from public.purchases
union all
select 'lesson_progress', count(*) from public.lesson_progress
union all
select 'profiles', count(*) from public.profiles
union all
select 'auth.users', count(*) from auth.users;


-- ── 8. COMPRAS REALES (quién compró qué y en qué estado) ────────────
select
  u.email,
  p.course_id,
  p.status,
  p.created_at
from public.purchases p
left join auth.users u on u.id = p.user_id
order by p.created_at desc
limit 100;


-- ── 9. USUARIOS REGISTRADOS Y SU ESTADO ─────────────────────────────
select
  email,
  email_confirmed_at is not null as correo_confirmado,
  created_at,
  last_sign_in_at,
  case when banned_until is not null and banned_until > now() then 'BLOQUEADO' else 'activo' end as estado
from auth.users
order by created_at desc
limit 100;


-- ── 10. REALTIME (el panel usa el canal 'purchases-updates') ────────
select * from pg_publication_tables where pubname = 'supabase_realtime';


-- ── 11. STORAGE: buckets y sus políticas ────────────────────────────
select id, name, public, file_size_limit, created_at from storage.buckets;

select policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'storage'
order by policyname;


-- ── 12. EXTENSIONES Y VERSIÓN ───────────────────────────────────────
select version();
select extname, extversion from pg_extension order by extname;
