// Un mismo componente para Servicios y Profesionales (misma estructura CRUD, igual que en el backend).
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

type Tipo = 'servicios' | 'profesionales';
interface Item { id: number; nombre: string; activo: boolean; duracion_min?: number; precio?: number }

export function Catalogo({ tipo }: { tipo: Tipo }) {
  const [items, setItems] = useState<Item[]>([]);
  const [f, setF] = useState({ id: 0, nombre: '', duracion_min: 30, precio: 10000 });
  const [error, setError] = useState('');
  const esServicio = tipo === 'servicios';

  const cargar = useCallback(async () => {
    setItems(esServicio ? await api.servicios(true) : await api.profesionales(true));
  }, [esServicio]);
  useEffect(() => { cargar(); }, [cargar]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const data = esServicio ? { nombre: f.nombre, duracion_min: f.duracion_min, precio: f.precio } : { nombre: f.nombre };
    try {
      if (f.id) await api.editarCatalogo(tipo, f.id, data); else await api.crearCatalogo(tipo, data);
      setF({ id: 0, nombre: '', duracion_min: 30, precio: 10000 }); cargar();
    } catch (err) { setError((err as Error).message); }
  };

  return (
    <>
      <h1>{esServicio ? 'Servicios' : 'Profesionales'}</h1>
      <form className="card row" onSubmit={enviar}>
        <label>Nombre<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required minLength={2} /></label>
        {esServicio && <label>Duración (min)<input type="number" min={5} value={f.duracion_min} onChange={(e) => setF({ ...f, duracion_min: Number(e.target.value) })} /></label>}
        {esServicio && <label>Precio (CLP)<input type="number" min={0} value={f.precio} onChange={(e) => setF({ ...f, precio: Number(e.target.value) })} /></label>}
        <button className="primary" type="submit">{f.id ? 'Guardar' : 'Agregar'}</button>
        {f.id ? <button type="button" className="link" onClick={() => setF({ id: 0, nombre: '', duracion_min: 30, precio: 10000 })}>Cancelar edición</button> : null}
      </form>
      {error && <p className="error">{error}</p>}
      <table className="table">
        <thead><tr><th>Nombre</th>{esServicio && <th>Duración</th>}{esServicio && <th>Precio</th>}<th>Estado</th><th></th></tr></thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id} className={it.activo ? '' : 'inactivo'}>
              <td>{it.nombre}</td>
              {esServicio && <td>{it.duracion_min} min</td>}
              {esServicio && <td>${it.precio?.toLocaleString('es-CL')}</td>}
              <td>{it.activo ? 'activo' : 'inactivo'}</td>
              <td className="actions">
                {it.activo && <button className="link" onClick={() => setF({ id: it.id, nombre: it.nombre, duracion_min: it.duracion_min ?? 30, precio: it.precio ?? 0 })}>Editar</button>}
                {it.activo && <button className="link danger" onClick={async () => { await api.desactivarCatalogo(tipo, it.id); cargar(); }}>Desactivar</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
