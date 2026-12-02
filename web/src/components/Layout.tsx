import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export function Layout() {
  const { usuario, logout } = useAuth();
  const nav = useNavigate();
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">✂ Barbería Reservas</Link>
        {usuario && (
          <nav>
            <NavLink to="/">Reservas</NavLink>
            {usuario.rol === 'admin' && <NavLink to="/servicios">Servicios</NavLink>}
            {usuario.rol === 'admin' && <NavLink to="/profesionales">Profesionales</NavLink>}
            <span className="muted">{usuario.nombre} ({usuario.rol})</span>
            <button className="link" onClick={async () => { await logout(); nav('/login'); }}>Salir</button>
          </nav>
        )}
      </header>
      <main className="container"><Outlet /></main>
    </>
  );
}
