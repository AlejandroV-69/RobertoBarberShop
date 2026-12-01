import { format, isToday, isBefore, isAfter, parseISO, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, "EEEE d 'de' MMMM, yyyy", { locale: es });
}

export function formatDateShort(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd/MM/yyyy', { locale: es });
}

export function getTurnoStatus(fecha: string): 'vencido' | 'hoy' | 'proximo' {
  const turnoDate = startOfDay(parseISO(fecha));
  const today = startOfDay(new Date());
  
  if (isBefore(turnoDate, today)) return 'vencido';
  if (isToday(turnoDate)) return 'hoy';
  return 'proximo';
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'vencido': return 'bg-red-100 text-red-700 border-red-200';
    case 'hoy': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'proximo': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'completado': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'eliminado': return 'bg-gray-100 text-gray-500 border-gray-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case 'vencido': return 'Vencido';
    case 'hoy': return 'De Hoy';
    case 'proximo': return 'Próximo';
    case 'completado': return 'Completado';
    case 'eliminado': return 'Cancelado';
    default: return status;
  }
}

export function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 9; h <= 19; h++) {
    slots.push(`${h.toString().padStart(2, '0')}:00`);
    if (h < 19) slots.push(`${h.toString().padStart(2, '0')}:30`);
  }
  return slots;
}

export function isDateSelectable(date: Date): boolean {
  const today = startOfDay(new Date());
  const checkDate = startOfDay(date);
  // No permite días pasados ni el día actual
  return isAfter(checkDate, today);
}
