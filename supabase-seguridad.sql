-- ════════════════════════════════════════════════════════════════════
-- SEGURIDAD DEFINITIVA — Academia Chef Rondón
-- Supabase → SQL Editor → New query → pega todo → Run
-- Seguro de repetir (idempotente).
--
-- Qué hace:
--   1. Activa RLS en las 3 tablas.
--   2. BORRA todas las políticas antiguas de esas tablas.
--   3. Crea solo las políticas correctas (4 compras / 4 progreso / 3 perfiles).
--   4. Crea el índice único que hace falta para guardar el progreso.
--   5. Activa Realtime en compras.
--   6. Muestra el resultado final.
-- ════════════════════════════════════════════════════════════════════

-- 1. RLS activo
alter table public.purchases        enable row level security;
alter table public.lesson_progress  enable row level security;
alter table public.profiles         enable row level security;


-- 2. BORRAR TODAS las políticas antiguas de estas 3 tablas
do $$
declare
  r record;
begin
  for r in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('purchases', 'lesson_progress', 'profiles')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;


-- 3. POLÍTICAS NUEVAS

-- 3.1 COMPRAS: cada estudiante ve solo las suyas; el admin todo
create policy "purchases_select" on public.purchases
  for select to authenticated
  using (
    user_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  );

create policy "purchases_insert" on public.purchases
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com');

create policy "purchases_update" on public.purchases
  for update to authenticated
  using (
    user_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  )
  with check (
    user_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  );

create policy "purchases_delete" on public.purchases
  for delete to authenticated
  using (
    user_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  );

-- 3.2 PROGRESO: solo el dueño de la fila (upsert = insert + update)
create policy "progress_select" on public.lesson_progress
  for select to authenticated
  using (user_id = auth.uid());

create policy "progress_insert" on public.lesson_progress
  for insert to authenticated
  with check (user_id = auth.uid());

create policy "progress_update" on public.lesson_progress
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "progress_delete" on public.lesson_progress
  for delete to authenticated
  using (user_id = auth.uid());

-- 3.3 PERFILES: cada uno el suyo; el admin lee todos
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  );

create policy "profiles_insert" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

create policy "profiles_update" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());


-- 4. RESTRICCIÓN ÚNICA para guardar el progreso (onConflict del upsert)
create unique index if not exists lesson_progress_user_course_lesson_key
  on public.lesson_progress (user_id, course_id, lesson_id);


-- 5. Índices de rendimiento
create index if not exists purchases_user_id_idx
  on public.purchases (user_id);

create index if not exists purchases_user_course_idx
  on public.purchases (user_id, course_id);

create index if not exists purchases_status_idx
  on public.purchases (status);


-- 6. Realtime en compras (el panel se actualiza solo)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'purchases'
  ) then
    alter publication supabase_realtime add table public.purchases;
  end if;
end $$;


-- 7. RESULTADO: debe dar 4 / 4 / 3
select
  p.tablename as tabla,
  count(*) as numero_de_politicas,
  string_agg(p.cmd, ', ' order by p.cmd) as operaciones
from pg_policies p
where p.schemaname = 'public'
  and p.tablename in ('purchases', 'lesson_progress', 'profiles')
group by p.tablename
order by p.tablename;
