// Facade: único cliente de API. Encapsula las peticiones, el token y los errores.
import { ApiError, Profesional, Reserva, Servicio, Usuario } from './types';

const TOKEN_KEY = 'barberia.token';
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init.headers ?? {}) },
  });
  if (res.status === 401) tokenStore.clear();
  if (!res.ok) {
    let detail = res.statusText;
    try { detail = (await res.json()).detail ?? detail; } catch { /* sin cuerpo */ }
    throw new ApiError(res.status, detail);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  login: (email: string, password: string) => request<{ token: string; usuario: Usuario }>('/auth/login', { method: 'POST', body: json({ email, password }) }),
  registro: (nombre: string, email: string, password: string) => request<Usuario>('/auth/registro', { method: 'POST', body: json({ nombre, email, password }) }),
  me: () => request<Usuario>('/auth/me'),
  logout: async () => { try { await request('/auth/logout', { method: 'POST' }); } finally { tokenStore.clear(); } },

  servicios: (todos = false) => request<Servicio[]>(`/api/servicios${todos ? '?todos=true' : ''}`),
  profesionales: (todos = false) => request<Profesional[]>(`/api/profesionales${todos ? '?todos=true' : ''}`),
  crearCatalogo: (tipo: 'servicios' | 'profesionales', data: object) => request(`/api/${tipo}`, { method: 'POST', body: json(data) }),
  editarCatalogo: (tipo: 'servicios' | 'profesionales', id: number, data: object) => request(`/api/${tipo}/${id}`, { method: 'PUT', body: json(data) }),
  desactivarCatalogo: (tipo: 'servicios' | 'profesionales', id: number) => request(`/api/${tipo}/${id}`, { method: 'DELETE' }),

  reservas: (estado?: string) => request<Reserva[]>(`/api/reservas${estado ? `?estado=${estado}` : ''}`),
  reserva: (id: number) => request<Reserva>(`/api/reservas/${id}`),
  crearReserva: (data: { servicio_id: number; profesional_id: number; inicio: string; notas?: string }) => request<Reserva>('/api/reservas', { method: 'POST', body: json(data) }),
  reagendar: (id: number, inicio: string) => request<Reserva>(`/api/reservas/${id}`, { method: 'PATCH', body: json({ inicio }) }),
  cambiarEstado: (id: number, estado: string) => request<Reserva>(`/api/reservas/${id}/estado`, { method: 'PATCH', body: json({ estado }) }),
  cancelar: (id: number) => request<void>(`/api/reservas/${id}`, { method: 'DELETE' }),
};
