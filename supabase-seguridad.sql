-- ════════════════════════════════════════════════════════════════════
-- SEGURIDAD Y CORREOS — Academia Chef Rondón
-- Pegar en: Supabase → SQL Editor → New query → Run
-- Es seguro ejecutarlo varias veces (idempotente).
-- ════════════════════════════════════════════════════════════════════


-- ────────────────────────────────────────────────────────────────────
-- 1. ACTIVAR RLS (Row Level Security)
-- ────────────────────────────────────────────────────────────────────
alter table public.purchases        enable row level security;
alter table public.lesson_progress  enable row level security;
alter table public.profiles         enable row level security;


-- ────────────────────────────────────────────────────────────────────
-- 2. POLÍTICAS: COMPRAS
--    Cada estudiante ve SOLO sus compras.
--    El admin (informacion.comeback@gmail.com) ve, crea, edita y borra todo.
-- ────────────────────────────────────────────────────────────────────
drop policy if exists "purchases_select" on public.purchases;
create policy "purchases_select" on public.purchases
  for select to authenticated
  using (
    user_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  );

drop policy if exists "purchases_insert" on public.purchases;
create policy "purchases_insert" on public.purchases
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com');

drop policy if exists "purchases_update" on public.purchases;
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

drop policy if exists "purchases_delete" on public.purchases;
create policy "purchases_delete" on public.purchases
  for delete to authenticated
  using (
    user_id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  );


-- ────────────────────────────────────────────────────────────────────
-- 3. POLÍTICAS: PROGRESO DE LECCIONES
--    Solo el dueño de la fila. El guardado usa upsert,
--    por eso hacen falta las políticas de insert Y update.
-- ────────────────────────────────────────────────────────────────────
drop policy if exists "progress_select" on public.lesson_progress;
create policy "progress_select" on public.lesson_progress
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "progress_insert" on public.lesson_progress;
create policy "progress_insert" on public.lesson_progress
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "progress_update" on public.lesson_progress;
create policy "progress_update" on public.lesson_progress
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "progress_delete" on public.lesson_progress;
create policy "progress_delete" on public.lesson_progress
  for delete to authenticated
  using (user_id = auth.uid());


-- ────────────────────────────────────────────────────────────────────
-- 4. POLÍTICAS: PERFILES
--    Cada usuario lee y edita el suyo. El admin lee todos
--    (lo necesita el panel de administración).
-- ────────────────────────────────────────────────────────────────────
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or (auth.jwt() ->> 'email') = 'informacion.comeback@gmail.com'
  );

drop policy if exists "profiles_insert" on public.profiles;
create policy "profiles_insert" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());


-- ────────────────────────────────────────────────────────────────────
-- 5. RESTRICCIÓN ÚNICA PARA EL PROGRESO (onConflict del upsert)
--    Sin esto, marcar una lección como completada NO se guarda.
-- ────────────────────────────────────────────────────────────────────
create unique index if not exists lesson_progress_user_course_lesson_key
  on public.lesson_progress (user_id, course_id, lesson_id);


-- ────────────────────────────────────────────────────────────────────
-- 6. ÍNDICES DE RENDIMIENTO
-- ────────────────────────────────────────────────────────────────────
create index if not exists purchases_user_id_idx
  on public.purchases (user_id);

create index if not exists purchases_user_course_idx
  on public.purchases (user_id, course_id);

create index if not exists purchases_status_idx
  on public.purchases (status);


-- ────────────────────────────────────────────────────────────────────
-- 7. REALTIME EN COMPRAS (el panel se actualiza solo)
-- ────────────────────────────────────────────────────────────────────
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


-- ────────────────────────────────────────────────────────────────────
-- 8. RESULTADO FINAL: comprobar que quedó todo bien
-- ────────────────────────────────────────────────────────────────────
select
  c.relname as tabla,
  c.relrowsecurity as rls_activo,
  count(p.policyname) as numero_de_politicas
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_policies p
  on p.schemaname = 'public' and p.tablename = c.relname
where n.nspname = 'public'
  and c.relname in ('purchases', 'lesson_progress', 'profiles')
group by c.relname, c.relrowsecurity
order by c.relname;
