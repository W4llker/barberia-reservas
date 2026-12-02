import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { Reserva } from '../api/types';

export function ReservaDetalle() {
  const { id } = useParams();
  const [r, setR] = useState<Reserva>();
  useEffect(() => { api.reserva(Number(id)).then(setR); }, [id]);
  if (!r) return <p className="muted">Cargando…</p>;
  const f = (iso: string) => new Date(iso).toLocaleString('es-CL', { dateStyle: 'full', timeStyle: 'short' });
  return (
    <div className="card narrow">
      <h1>Reserva #{r.id}</h1>
      <dl>
        <dt>Servicio</dt><dd>{r.servicio.nombre} ({r.servicio.duracion_min} min, ${r.servicio.precio.toLocaleString('es-CL')})</dd>
        <dt>Profesional</dt><dd>{r.profesional.nombre}</dd>
        <dt>Inicio</dt><dd>{f(r.inicio)}</dd>
        <dt>Fin</dt><dd>{f(r.fin)}</dd>
        <dt>Estado</dt><dd><span className={`chip ${r.estado}`}>{r.estado}</span></dd>
        {r.notas && <><dt>Notas</dt><dd>{r.notas}</dd></>}
      </dl>
      <Link to="/">Volver</Link>
    </div>
  );
}
