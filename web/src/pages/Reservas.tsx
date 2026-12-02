import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { EstadoReserva, Reserva } from '../api/types';
import { useAuth } from '../auth';

const ESTADOS: EstadoReserva[] = ['pendiente', 'confirmada', 'atendida', 'cancelada'];
const fmt = (iso: string) => new Date(iso).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' });

export function Reservas() {
  const { usuario } = useAuth();
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [estado, setEstado] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try { setReservas(await api.reservas(estado || undefined)); } catch (e) { setError(String((e as Error).message)); }
  }, [estado]);
  useEffect(() => { cargar(); }, [cargar]);

  const cancelar = async (id: number) => {
    if (!confirm('¿Cancelar esta reserva? El horario quedará libre.')) return;
    await api.cancelar(id); cargar();
  };
  const cambiarEstado = async (id: number, nuevo: string) => { await api.cambiarEstado(id, nuevo); cargar(); };

  return (
    <>
      <div className="row between">
        <h1>{usuario?.rol === 'admin' ? 'Todas las reservas' : 'Mis reservas'}</h1>
        <div className="row">
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos los estados</option>
            {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <Link className="button primary" to="/reservas/nueva">Nueva reserva</Link>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead><tr><th>Servicio</th><th>Profesional</th><th>Inicio</th><th>Fin</th><th>Estado</th>{usuario?.rol === 'admin' && <th>Cliente</th>}<th></th></tr></thead>
        <tbody>
          {reservas.map((r) => (
            <tr key={r.id}>
              <td>{r.servicio.nombre}</td><td>{r.profesional.nombre}</td><td>{fmt(r.inicio)}</td><td>{fmt(r.fin)}</td>
              <td><span className={`chip ${r.estado}`}>{r.estado}</span></td>
              {usuario?.rol === 'admin' && <td>#{r.cliente_id}</td>}
              <td className="actions">
                <Link to={`/reservas/${r.id}`}>Ver</Link>
                {(r.estado === 'pendiente' || r.estado === 'confirmada') && <>
                  <Link to={`/reservas/${r.id}/reagendar`}>Reagendar</Link>
                  <button className="link danger" onClick={() => cancelar(r.id)}>Cancelar</button>
                  {usuario?.rol === 'admin' && r.estado === 'pendiente' && <button className="link" onClick={() => cambiarEstado(r.id, 'confirmada')}>Confirmar</button>}
                  {usuario?.rol === 'admin' && r.estado === 'confirmada' && <button className="link" onClick={() => cambiarEstado(r.id, 'atendida')}>Atendida</button>}
                </>}
              </td>
            </tr>
          ))}
          {reservas.length === 0 && <tr><td colSpan={7} className="muted">No hay reservas.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
