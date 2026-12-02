import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { ApiError, Profesional, Servicio } from '../api/types';

const local = (iso: string) => iso.slice(0, 16);

export function ReservaForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const reagendando = Boolean(id);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);
  const [f, setF] = useState({ servicio_id: 0, profesional_id: 0, inicio: '', notas: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const [s, p] = await Promise.all([api.servicios(), api.profesionales()]);
      setServicios(s); setProfesionales(p);
      if (id) {
        const r = await api.reserva(Number(id));
        setF({ servicio_id: r.servicio.id, profesional_id: r.profesional.id, inicio: local(r.inicio), notas: r.notas ?? '' });
      } else {
        setF((x) => ({ ...x, servicio_id: s[0]?.id ?? 0, profesional_id: p[0]?.id ?? 0 }));
      }
    })();
  }, [id]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (reagendando) await api.reagendar(Number(id), f.inicio);
      else await api.crearReserva({ servicio_id: f.servicio_id, profesional_id: f.profesional_id, inicio: f.inicio, notas: f.notas || undefined });
      nav('/');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) setError('Ese horario ya está ocupado con este profesional. Elige otro.');
      else setError(err instanceof ApiError ? err.message : 'No se pudo guardar');
    }
  };
  const servicio = servicios.find((s) => s.id === f.servicio_id);

  return (
    <form className="card narrow" onSubmit={enviar}>
      <h1>{reagendando ? 'Reagendar reserva' : 'Nueva reserva'}</h1>
      <label>Servicio
        <select value={f.servicio_id} disabled={reagendando} onChange={(e) => setF({ ...f, servicio_id: Number(e.target.value) })}>
          {servicios.map((s) => <option key={s.id} value={s.id}>{s.nombre} · {s.duracion_min} min · ${s.precio.toLocaleString('es-CL')}</option>)}
        </select>
      </label>
      <label>Profesional
        <select value={f.profesional_id} disabled={reagendando} onChange={(e) => setF({ ...f, profesional_id: Number(e.target.value) })}>
          {profesionales.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </label>
      <label>Inicio<input type="datetime-local" value={f.inicio} onChange={(e) => setF({ ...f, inicio: e.target.value })} required /></label>
      {servicio && <p className="muted">Término estimado: {f.inicio ? new Date(new Date(f.inicio).getTime() + servicio.duracion_min * 60000).toLocaleTimeString('es-CL', { timeStyle: 'short' }) : '…'}</p>}
      {!reagendando && <label>Notas (opcional)<input value={f.notas} onChange={(e) => setF({ ...f, notas: e.target.value })} /></label>}
      {error && <p className="error">{error}</p>}
      <button className="primary" type="submit">{reagendando ? 'Guardar nuevo horario' : 'Confirmar reserva'}</button>
    </form>
  );
}
