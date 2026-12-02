export type Rol = 'cliente' | 'admin';
export type EstadoReserva = 'pendiente' | 'confirmada' | 'atendida' | 'cancelada';
export interface Usuario { id: number; nombre: string; email: string; rol: Rol }
export interface Servicio { id: number; nombre: string; duracion_min: number; precio: number; activo: boolean }
export interface Profesional { id: number; nombre: string; activo: boolean }
export interface Reserva {
  id: number; cliente_id: number; servicio: Servicio; profesional: Profesional;
  inicio: string; fin: string; estado: EstadoReserva; notas: string | null;
}
export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
