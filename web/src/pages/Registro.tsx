import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { ApiError } from '../api/types';

export function Registro() {
  const nav = useNavigate();
  const [f, setF] = useState({ nombre: '', email: '', password: '' });
  const [error, setError] = useState('');
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    try { await api.registro(f.nombre, f.email, f.password); nav('/login'); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'No se pudo registrar'); }
  };
  return (
    <form className="card narrow" onSubmit={enviar}>
      <h1>Crear cuenta</h1>
      <label>Nombre<input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} required minLength={2} /></label>
      <label>Correo electrónico<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label>
      <label>Contraseña<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required minLength={6} /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary" type="submit">Registrarme</button>
    </form>
  );
}
