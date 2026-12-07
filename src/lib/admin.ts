/**
 * Cuenta que administra la plataforma.
 * Debe coincidir con el email usado en las políticas RLS de Supabase
 * (ver supabase-admin-acceso.sql).
 */
export const ADMIN_EMAIL = 'informacion.comeback@gmail.com';

/** Compara sin distinguir mayúsculas ni espacios accidentales. */
export const isAdminEmail = (email?: string | null): boolean =>
  (email ?? '').trim().toLowerCase() === ADMIN_EMAIL;
