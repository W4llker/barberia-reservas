// Facade de la API: único punto de acceso al backend (mismo contrato que web/src/api/client.ts).
// Con EXPO_PUBLIC_USE_MOCK=true responde con los datos de los mockups, sin backend.
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { ApiError, LoginResponse, Profesional, Reserva, ReservaCreate, Servicio, Usuario } from './types';
import { horariosOcupadosMock, profesionalesMock, reservasMock, serviciosMock, usuarioMock } from './mock';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8002';
const USE_MOCK = (process.env.EXPO_PUBLIC_USE_MOCK ?? 'true') === 'true';
const TOKEN_KEY = 'barberia.token';

// En Android/iOS el token va cifrado en SecureStore (llavero del sistema).
// La versión web del prototipo (desplegada en GitHub Pages) no tiene SecureStore:
// ahí se usa sessionStorage, que se borra al cerrar la pestaña.
const esWeb = Platform.OS === 'web';
export const tokenStore = {
  get: async () => (esWeb ? globalThis.sessionStorage?.getItem(TOKEN_KEY) ?? null : SecureStore.getItemAsync(TOKEN_KEY)),
  set: async (t: string) => { if (esWeb) globalThis.sessionStorage?.setItem(TOKEN_KEY, t); else await SecureStore.setItemAsync(TOKEN_KEY, t); },
  clear: async () => { if (esWeb) globalThis.sessionStorage?.removeItem(TOKEN_KEY); else await SecureStore.deleteItemAsync(TOKEN_KEY); },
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
    if (USE_MOCK) {
      // Mismas reglas que el booking_service: término = inicio + duración, 409 si el bloque choca.
      await delay();
      const servicio = serviciosMock.find((x) => x.id === data.servicio_id) ?? serviciosMock[0];
      const profesional = profesionalesMock.find((x) => x.id === data.profesional_id) ?? profesionalesMock[0];
      const ini = new Date(data.inicio);
      const fin = new Date(ini.getTime() + servicio.duracion_min * 60000);
      const choca = reservasMock.some((r) => r.estado !== 'cancelada' && r.profesional.id === profesional.id
        && new Date(r.inicio) < fin && ini < new Date(r.fin));
      if (choca) throw new ApiError(409, 'Horario ocupado');
      const p2 = (n: number) => String(n).padStart(2, '0');
      const finIso = `${data.inicio.slice(0, 11)}${p2(fin.getHours())}:${p2(fin.getMinutes())}:00`;
      const nueva: Reserva = { id: Date.now(), servicio, profesional, inicio: data.inicio, fin: finIso, estado: 'confirmada', notas: data.notas };
      reservasMock.unshift(nueva);
      return nueva;
    }
    return request('/api/reservas', { method: 'POST', body: JSON.stringify(data) }); // 409 si se superpone
  },
  async reagendar(id: number, inicio: string): Promise<Reserva> {
    if (USE_MOCK) {
      await delay();
      const r = reservasMock.find((x) => x.id === id);
      if (!r) throw new ApiError(404, 'No encontrada');
      r.inicio = inicio;
      return r;
    }
    return request(`/api/reservas/${id}`, { method: 'PATCH', body: JSON.stringify({ inicio }) });
  },
  async cancelar(id: number): Promise<void> {
    if (USE_MOCK) {
      await delay();
      const r = reservasMock.find((x) => x.id === id);
      if (r) r.estado = 'cancelada'; // soft delete: la reserva sigue en el historial
      return;
    }
    return request(`/api/reservas/${id}`, { method: 'DELETE' }); // soft delete: estado = cancelada
  },
};
