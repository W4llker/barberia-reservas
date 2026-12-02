// Datos de ejemplo: los mismos que muestran los mockups (docs/mockups).
import { Profesional, Reserva, Servicio, Usuario } from './types';

export const usuarioMock: Usuario = { id: 1, nombre: 'Marcelo Báez', email: 'cliente@correo.cl', rol: 'cliente' };

export const serviciosMock: Servicio[] = [
  { id: 1, nombre: 'Corte clásico', duracion_min: 30, precio: 12000, activo: true },
  { id: 2, nombre: 'Corte + barba', duracion_min: 45, precio: 18000, activo: true },
  { id: 3, nombre: 'Afeitado', duracion_min: 20, precio: 8000, activo: true },
];

export const profesionalesMock: Profesional[] = [
  { id: 1, nombre: 'Diego Rojas', activo: true },
  { id: 2, nombre: 'Camila Soto', activo: true },
];

export const reservasMock: Reserva[] = [
  { id: 101, servicio: serviciosMock[0], profesional: profesionalesMock[0], inicio: '2026-12-03T16:00:00', fin: '2026-12-03T16:30:00', estado: 'confirmada', notas: 'Degradado bajo' },
  { id: 102, servicio: serviciosMock[1], profesional: profesionalesMock[1], inicio: '2026-12-06T11:00:00', fin: '2026-12-06T11:45:00', estado: 'pendiente' },
  { id: 90, servicio: serviciosMock[2], profesional: profesionalesMock[0], inicio: '2026-11-17T18:00:00', fin: '2026-11-17T18:20:00', estado: 'atendida' },
  { id: 80, servicio: serviciosMock[0], profesional: profesionalesMock[1], inicio: '2026-11-07T10:00:00', fin: '2026-11-07T10:30:00', estado: 'cancelada' },
];

export const horariosOcupadosMock = ['11:00', '15:30'];
