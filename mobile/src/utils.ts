const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DIAS_LARGO = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

export function formatRango(inicio: string, fin: string) {
  const a = new Date(inicio), b = new Date(fin);
  return `${DIAS[a.getDay()]} ${String(a.getDate()).padStart(2, '0')} ${MESES[a.getMonth()]} · ${hm(a)} – ${hm(b)}`;
}
export function formatFechaLarga(iso: string) {
  const d = new Date(iso);
  return `${DIAS_LARGO[d.getDay()]} ${String(d.getDate()).padStart(2, '0')} de ${MESES_LARGO[d.getMonth()]}`;
}
export function formatHora(inicio: string, fin: string) { return `${hm(new Date(inicio))} – ${hm(new Date(fin))}`; }
export const clp = (n: number) => `$${n.toLocaleString('es-CL')}`;
export const esFutura = (iso: string) => new Date(iso).getTime() >= Date.now();
