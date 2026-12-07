-- ════════════════════════════════════════════════════════════════════
-- PERMISOS DEL ADMINISTRADOR — activar cursos a los compradores
-- Supabase → SQL Editor → New query → pega todo → Run
-- Seguro de repetir (idempotente).
--
-- Qué hace:
--   1. Crea la función public.is_admin(), que reconoce al administrador
--      sin importar mayúsculas ni espacios en el email del token.
--   2. Recrea las políticas de compras (4) y del perfil del admin (1)
--      usando esa función.
--   3. Asegura los permisos de tabla para usuarios autenticados.
--   4. Muestra las políticas resultantes y posibles compras duplicadas.
-- ════════════════════════════════════════════════════════════════════

-- 1. Función de administrador
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select lower(btrim(coalesce(auth.jwt() ->> 'email', ''))) = 'informacion.comeback@gmail.com';
$$;

grant execute on function public.is_admin() to authenticated;


-- 2. Permisos de tabla (RLS no sirve de nada si falta el GRANT)
grant select, insert, update, delete on public.purchases to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.lesson_progress to authenticated;


-- 3. Políticas de compras
drop policy if exists purchases_select on public.purchases;
drop policy if exists purchases_insert on public.purchases;
drop policy if exists purchases_update on public.purchases;
drop policy if exists purchases_delete on public.purchases;

create policy purchases_select on public.purchases
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy purchases_insert on public.purchases
  for insert to authenticated
  with check (public.is_admin());

create policy purchases_update on public.purchases
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy purchases_delete on public.purchases
  for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());


-- 4. Política de lectura de perfiles (el admin ve a todos los estudiantes)
drop policy if exists profiles_select on public.profiles;

create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());


-- 5. RESULTADO: deben aparecer 4 políticas en purchases y 1 en profiles
select
  tablename as tabla,
  policyname as politica,
  cmd as operacion
from pg_policies
where schemaname = 'public'
  and tablename in ('purchases', 'profiles')
order by tablename, cmd;

-- 6. Comprobante: compras duplicadas del mismo estudiante y curso.
--    Si aparece alguna, el panel toma la más reciente, pero conviene limpiarlas.
select user_id, course_id, count(*) as veces
from public.purchases
group by user_id, course_id
having count(*) > 1
order by veces desc;
