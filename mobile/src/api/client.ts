// Facade de la API: único punto de acceso al backend (mismo contrato que web/src/api/client.ts).
// Con EXPO_PUBLIC_USE_MOCK=true responde con los datos de los mockups, sin backend.
import * as SecureStore from 'expo-secure-store';
import { ApiError, LoginResponse, Profesional, Reserva, ReservaCreate, Servicio, Usuario } from './types';
import { horariosOcupadosMock, profesionalesMock, reservasMock, serviciosMock, usuarioMock } from './mock';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8002';
const USE_MOCK = (process.env.EXPO_PUBLIC_USE_MOCK ?? 'true') === 'true';
const TOKEN_KEY = 'barberia.token';

export const tokenStore = {
  get: () => SecureStore.getItemAsync(TOKEN_KEY),
  set: (t: string) => SecureStore.setItemAsync(TOKEN_KEY, t),
  clear: () => SecureStore.deleteItemAsync(TOKEN_KEY),
};

let onUnauthorized: (() => void) | undefined;
export const setOnUnauthorized = (fn: () => void) => { onUnauthorized = fn; };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await tokenStore.get();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (res.status === 401) { await tokenStore.clear(); onUnauthorized?.(); }
  if (!res.ok) {
    let detail = res.statusText;
    try { detail = (await res.json()).detail ?? detail; } catch {}
    throw new ApiError(res.status, detail);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const api = {
  // ---- auth_service (/auth/*) ----
  async login(email: string, password: string): Promise<LoginResponse> {
    if (USE_MOCK) { await delay(); return { token: 'mock-token', expira_en: 3600, usuario: usuarioMock }; }
    return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },
  async registro(nombre: string, email: string, password: string): Promise<Usuario> {
    if (USE_MOCK) { await delay(); return { ...usuarioMock, nombre, email }; }
    return request('/auth/registro', { method: 'POST', body: JSON.stringify({ nombre, email, password }) });
  },
  async me(): Promise<Usuario> {
    if (USE_MOCK) return usuarioMock;
    return request('/auth/me');
  },
  async logout(): Promise<void> {
    if (!USE_MOCK) await request('/auth/logout', { method: 'POST' });
    await tokenStore.clear();
  },

  // ---- booking_service (/api/*) ----
  async servicios(): Promise<Servicio[]> { return USE_MOCK ? serviciosMock : request('/api/servicios'); },
  async profesionales(): Promise<Profesional[]> { return USE_MOCK ? profesionalesMock : request('/api/profesionales'); },
  async reservas(): Promise<Reserva[]> { if (USE_MOCK) { await delay(); return reservasMock; } return request('/api/reservas'); },
  async reserva(id: number): Promise<Reserva> {
    if (USE_MOCK) { const r = reservasMock.find((x) => x.id === id); if (!r) throw new ApiError(404, 'No encontrada'); return r; }
    return request(`/api/reservas/${id}`);
  },
  async horariosOcupados(_profesionalId: number, _fecha: string): Promise<string[]> {
    // El backend aún no expone este endpoint; la app lo deduce de GET /api/reservas del profesional.
    return horariosOcupadosMock;
  },
  async crearReserva(data: ReservaCreate): Promise<Reserva> {
    if (USE_MOCK) { await delay(); return { ...reservasMock[0], id: Date.now(), notas: data.notas }; }
    return request('/api/reservas', { method: 'POST', body: JSON.stringify(data) }); // 409 si se superpone
  },
  async reagendar(id: number, inicio: string): Promise<Reserva> {
    if (USE_MOCK) { await delay(); return { ...reservasMock[0], id, inicio }; }
    return request(`/api/reservas/${id}`, { method: 'PATCH', body: JSON.stringify({ inicio }) });
  },
  async cancelar(id: number): Promise<void> {
    if (USE_MOCK) { await delay(); return; }
    return request(`/api/reservas/${id}`, { method: 'DELETE' }); // soft delete: estado = cancelada
  },
};
