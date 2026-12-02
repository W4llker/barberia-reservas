// DTO alineados con los esquemas Pydantic del booking_service y auth_service.
export type Rol = 'cliente' | 'admin';
export type EstadoReserva = 'pendiente' | 'confirmada' | 'atendida' | 'cancelada';

export interface Usuario { id: number; nombre: string; email: string; rol: Rol }
export interface Servicio { id: number; nombre: string; duracion_min: number; precio: number; activo: boolean }
export interface Profesional { id: number; nombre: string; activo: boolean }
export interface Reserva {
  id: number;
  servicio: Servicio;
  profesional: Profesional;
  inicio: string; // ISO 8601
  fin: string;
  estado: EstadoReserva;
  notas?: string;
}
export interface ReservaCreate { servicio_id: number; profesional_id: number; inicio: string; notas?: string }
export interface LoginResponse { token: string; expira_en: number; usuario: Usuario }

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
