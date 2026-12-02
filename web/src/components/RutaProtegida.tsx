import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';

export function RutaProtegida({ rol }: { rol?: 'admin' }) {
  const { usuario, cargando } = useAuth();
  if (cargando) return <p className="muted">Cargando…</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (rol && usuario.rol !== rol) return <Navigate to="/" replace />;
  return <Outlet />;
}
