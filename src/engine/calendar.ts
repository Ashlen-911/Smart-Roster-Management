import {
  BrandProcessConfig,
  DayOfWeek,
  OperatingCalendarType,
  PublicHoliday,
  DAYS_OF_WEEK,
} from '../types';

export interface DayInfo {
  date: string; // YYYY-MM-DD
  dayNumber: number; // 1..31
  dayOfWeek: DayOfWeek;
  dayOfWeekIndex: number; // 0=Sunday, 1=Monday... 6=Saturday
  isSunday: boolean;
  isSaturday: boolean;
  isWeekend: boolean;
  isPublicHoliday: boolean;
  holidayName?: string;
}

export function parseDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(year: number, month: number, day: number): string {
  const y = String(year);
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysInMonth(monthStr: string, holidays: PublicHoliday[] = []): DayInfo[] {
  const [yearStr, monthNumStr] = monthStr.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthNumStr, 10); // 1-indexed

  // Total days in month: passing 0 to day gets last day of previous month
  const totalDays = new Date(year, month, 0).getDate();
  const days: DayInfo[] = [];

  const holidayMap = new Map<string, string>();
  for (const h of holidays) {
    holidayMap.set(h.date, h.name);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = formatDate(year, month, d);
    const dateObj = new Date(year, month - 1, d);
    const dayOfWeekIndex = dateObj.getDay(); // 0 is Sunday
    const dayOfWeek = DAYS_OF_WEEK[dayOfWeekIndex];
    const isPublicHoliday = holidayMap.has(dateStr);
    const holidayName = holidayMap.get(dateStr);

    days.push({
      date: dateStr,
      dayNumber: d,
      dayOfWeek,
      dayOfWeekIndex,
      isSunday: dayOfWeekIndex === 0,
      isSaturday: dayOfWeekIndex === 6,
      isWeekend: dayOfWeekIndex === 0 || dayOfWeekIndex === 6,
      isPublicHoliday,
      holidayName,
    });
  }

  return days;
}

/**
 * Evaluates whether a Brand Process operates on a given day.
 * - ALL_365: Operates 365 days / yr (incl. Sundays and Public Holidays)
 * - DAILY_EXCEPT_PUBLIC_HOLIDAYS: Operates every day unless it's a declared Public Holiday
 * - MON_SAT_EXCEPT_HOLIDAYS: Operates Mon-Sat, closed on Sundays and Public Holidays
 * - MON_FRI_EXCEPT_HOLIDAYS: Operates Mon-Fri, closed on Sat, Sun, and Public Holidays
 * - CUSTOM: Custom days of week array (0=Sun..6=Sat) and closed on Public Holidays
 */
export function isProcessOperatingOnDate(
  config: BrandProcessConfig,
  dayInfo: DayInfo
): boolean {
  switch (config.operatingCalendarType) {
    case 'ALL_365':
      return true;

    case 'DAILY_EXCEPT_PUBLIC_HOLIDAYS':
      return !dayInfo.isPublicHoliday;

    case 'MON_SAT_EXCEPT_HOLIDAYS':
      if (dayInfo.isSunday || dayInfo.isPublicHoliday) return false;
      return true;

    case 'MON_FRI_EXCEPT_HOLIDAYS':
      if (dayInfo.isWeekend || dayInfo.isPublicHoliday) return false;
      return true;

    case 'CUSTOM': {
      if (dayInfo.isPublicHoliday) return false;
      if (!config.customOperatingDays || config.customOperatingDays.length === 0) {
        return !dayInfo.isSunday;
      }
      return config.customOperatingDays.includes(dayInfo.dayOfWeekIndex);
    }

    default:
      return true;
  }
}

export function getOperatingRuleLabel(rule: OperatingCalendarType): string {
  switch (rule) {
    case 'ALL_365':
      return '365 Days Operations (Incl. Sundays & Holidays)';
    case 'DAILY_EXCEPT_PUBLIC_HOLIDAYS':
      return 'Daily Operations (Public Holidays Off)';
    case 'MON_SAT_EXCEPT_HOLIDAYS':
      return 'Mon–Sat Operations (Sundays & Holidays Off)';
    case 'MON_FRI_EXCEPT_HOLIDAYS':
      return 'Mon–Fri Operations (Weekends & Holidays Off)';
    case 'CUSTOM':
      return 'Custom Operating Days';
    default:
      return rule;
  }
}
