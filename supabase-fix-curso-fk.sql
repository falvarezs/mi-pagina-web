-- ════════════════════════════════════════════════════════════════════
-- FIX URGENTE — "violates foreign key constraint purchases_course_id_fkey"
-- Supabase → SQL Editor → New query → pega todo → Run
--
-- POR QUÉ FALLA
--   purchases.course_id tiene una clave foránea contra la tabla `courses`.
--   El curso que intentas activar (id 4, "Panadería Dulce Navideña")
--   no existe en esa tabla, así que el INSERT se rechaza.
--   La web nunca lee `courses`: los cursos viven en el código
--   (src/data/courses.ts), así que la restricción solo bloquea.
--
-- QUÉ HACE
--   1. Elimina las claves foráneas que apuntan a `courses` desde
--      purchases y lesson_progress. NO borra ninguna fila ni columna.
--   2. Muestra los cursos que hay hoy en la base de datos (informativo).
--   3. Comprueba que ya no queda ninguna restricción hacia `courses`.
--
-- Seguro de repetir (idempotente).
-- ════════════════════════════════════════════════════════════════════

-- 1. Quitar las claves foráneas hacia `courses`
do $$
declare
  r record;
begin
  for r in
    select c.conrelid::regclass as tabla, c.conname
    from pg_constraint c
    join pg_class f on f.oid = c.confrelid
    where c.contype = 'f'
      and f.relname = 'courses'
      and c.conrelid in ('public.purchases'::regclass, 'public.lesson_progress'::regclass)
  loop
    execute format('alter table %s drop constraint %I', r.tabla, r.conname);
    raise notice 'Restricción eliminada: %.%', r.tabla, r.conname;
  end loop;
end $$;

-- 2. Comprobación: no debe devolver ninguna fila
select c.conrelid::regclass as tabla, c.conname as restriccion
from pg_constraint c
join pg_class f on f.oid = c.confrelid
where c.contype = 'f'
  and f.relname = 'courses';

-- 3. Cursos que existen hoy en la base de datos (informativo)
select * from public.courses order by id;

-- ════════════════════════════════════════════════════════════════════
-- ALTERNATIVA (opcional) si prefieres CONSERVAR la clave foránea:
-- habría que crear en `courses` una fila por cada curso del código,
-- con los ids 1, 2, 3 y 4. Solo sirve si `courses` tiene las columnas
-- id y title; si tiene más columnas obligatorias, el insert fallará y
-- avisará de cuál falta.
--
--   insert into public.courses (id, title) values
--     (1, 'Pastelería Saludable'),
--     (2, 'Cookies Estilo New York'),
--     (3, 'Arte en Bombones'),
--     (4, 'Panadería Dulce Navideña 2026')
--   on conflict (id) do nothing;
--
-- Con la clave foránea activa, cualquier curso nuevo del código
-- volverá a fallar hasta que se cree su fila aquí.
-- ════════════════════════════════════════════════════════════════════
