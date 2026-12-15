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

// Fechas relativas a hoy, para que el prototipo siempre muestre reservas próximas e historial.
function enDias(dias: number, hora: string, minutos: number): { inicio: string; fin: string } {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const [h, m] = hora.split(':').map(Number);
  d.setHours(h, m, 0, 0);
  const fin = new Date(d.getTime() + minutos * 60000);
  const iso = (x: Date) => {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}:00`;
  };
  return { inicio: iso(d), fin: iso(fin) };
}

export const reservasMock: Reserva[] = [
  { id: 101, servicio: serviciosMock[0], profesional: profesionalesMock[0], ...enDias(3, '16:00', 30), estado: 'confirmada', notas: 'Degradado bajo' },
  { id: 102, servicio: serviciosMock[1], profesional: profesionalesMock[1], ...enDias(6, '11:00', 45), estado: 'pendiente' },
  { id: 90, servicio: serviciosMock[2], profesional: profesionalesMock[0], ...enDias(-14, '18:00', 20), estado: 'atendida' },
  { id: 80, servicio: serviciosMock[0], profesional: profesionalesMock[1], ...enDias(-24, '10:00', 30), estado: 'cancelada' },
];

export const horariosOcupadosMock = ['11:00', '15:30'];
