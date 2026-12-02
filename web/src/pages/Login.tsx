import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { ApiError } from '../api/types';

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try { await login(email, password); nav('/'); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'No se pudo iniciar sesión'); }
  };

  return (
    <form className="card narrow" onSubmit={enviar}>
      <h1>Iniciar sesión</h1>
      <label>Correo electrónico<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label>Contraseña<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary" type="submit">Entrar</button>
      <p className="muted">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
    </form>
  );
}
