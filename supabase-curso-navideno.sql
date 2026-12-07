-- ════════════════════════════════════════════════════════════════════
-- ALTA DEL CURSO NAVIDEÑO EN EL CATÁLOGO DE LA BASE DE DATOS
-- Supabase → SQL Editor → New query → pega todo → Run
--
-- POR QUÉ HACE FALTA
--   La tabla `courses` solo tiene los cursos 1, 2 y 3. La web usa el
--   curso id 4 ("Panadería Dulce Navideña 2026") y la tabla `purchases`
--   tenía una clave foránea contra `courses`, así que activar ese curso
--   fallaba con "violates foreign key constraint purchases_course_id_fkey".
--
--   Con esta fila, el catálogo de la base de datos queda igual que el de
--   la web, y la activación funciona tanto si ya quitaste la clave
--   foránea (supabase-fix-curso-fk.sql) como si sigue puesta.
--
-- Seguro de repetir (no duplica ni pisa datos: si el id 4 ya existe, no hace nada).
-- ════════════════════════════════════════════════════════════════════

insert into public.courses (
  id,
  title,
  slug,
  short_description,
  description,
  price,
  duration,
  level,
  image_url,
  category,
  is_active
)
values (
  4,
  'Panadería Dulce Navideña 2026',
  'panettone-navideno',
  'Capuchones, panettone artesanal y torta negra express: toda la panadería dulce de Navidad, paso a paso',
  $desc$Aprende a preparar la panadería dulce navideña completa: capuchones, panettone artesanal y torta negra express, desde la masa hasta el último detalle de decoración. Empezamos por los capuchones, seguimos con la masa de panettone amasada hasta el punto de ventana, la glasa de almendras y el armado en molde, y cerramos con el horneado boca abajo para lograr el copete alto y la miga esponjosa. Después preparamos los rellenos y glaseados que lo hacen irresistible: ganache de chocolate, ganache de ponche crema, glaseado de cacao y glaseado real. Terminamos con una torta negra express y el decorado final del panettone y la torta, listos para regalar o vender en temporada. Incluye 13 videos paso a paso, receta completa, tiempos de fermentación y todos los trucos para que tu panettone no se baje al sacarlo del horno.$desc$,
  13.99,
  '1 hora 11 minutos',
  'Intermedio',
  '/yulia/panettone-navideno.jpg',
  'Navidad',
  true
)
on conflict (id) do nothing;


-- Si `courses.id` es autoincremental, avanzamos el contador para que una
-- futura fila creada sin id no choque con el 4.
do $$
declare
  secuencia text;
begin
  secuencia := pg_get_serial_sequence('public.courses', 'id');
  if secuencia is not null then
    perform setval(
      secuencia,
      greatest((select coalesce(max(id), 1) from public.courses), 1)
    );
  end if;
end $$;


-- COMPROBACIÓN: deben aparecer los cursos 1, 2, 3 y 4
select id, title, price, is_active
from public.courses
order by id;
