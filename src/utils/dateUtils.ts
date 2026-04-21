import {
  startOfWeek,
  endOfWeek,
  isWithinInterval,
  subWeeks,
  parseISO,
} from 'date-fns';
import { tr } from 'date-fns/locale';

export function getWeekBoundaries(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, { locale: tr }),
    end: endOfWeek(date, { locale: tr }),
  };
}

export function isThisWeek(dateStr: string): boolean {
  try {
    const date = parseISO(dateStr);
    const { start, end } = getWeekBoundaries(new Date());
    return isWithinInterval(date, { start, end });
  } catch {
    return false;
  }
}

export function isLastWeek(dateStr: string): boolean {
  try {
    const date = parseISO(dateStr);
    const lastWeek = subWeeks(new Date(), 1);
    const { start, end } = getWeekBoundaries(lastWeek);
    return isWithinInterval(date, { start, end });
  } catch {
    return false;
  }
}

export function formatDate(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    return date.toLocaleDateString('tr-TR');
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    return date.toLocaleString('tr-TR');
  } catch {
    return dateStr;
  }
}
