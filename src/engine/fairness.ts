import {
  Employee,
  EmployeeDaySchedule,
  FairnessMetrics,
  PublicHoliday,
  Conflict,
} from '../types';
import { getDaysInMonth } from './calendar';

export function calculateFairnessMetrics(params: {
  month: string;
  employees: Employee[];
  publicHolidays: PublicHoliday[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
}): FairnessMetrics {
  const { month, employees, publicHolidays, employeeSchedules } = params;
  const days = getDaysInMonth(month, publicHolidays);

  if (employees.length === 0) {
    return {
      averageRestDaysPerEmployee: 4,
      minRestDays: 4,
      maxRestDays: 4,
      weekendOffEquityScore: 100,
      consecutiveDayViolations: 0,
      preferenceSatisfactionRate: 100,
    };
  }

  let totalRestDays = 0;
  let minRestDays = 999;
  let maxRestDays = 0;
  let weekendOffCounts: number[] = [];
  let consecutiveViolations = 0;
  let totalPreferenceDays = 0;
  let grantedPreferences = 0;

  for (const emp of employees) {
    const sched = employeeSchedules[emp.id] || [];
    let restCount = 0;
    let weekendOffCount = 0;
    let currentConsecutiveWorking = 0;

    for (const d of days) {
      const daySched = sched.find((s) => s.date === d.date);
      const isWorking = daySched ? daySched.status === 'WORKING' : true;

      // Track preferred weekly off day
      if (d.dayOfWeek === emp.weeklyOffPreference) {
        totalPreferenceDays++;
        if (!isWorking && daySched?.status === 'WEEKLY_OFF') {
          grantedPreferences++;
        }
      }

      if (isWorking) {
        currentConsecutiveWorking++;
        if (currentConsecutiveWorking > 6) {
          consecutiveViolations++;
        }
      } else {
        restCount++;
        currentConsecutiveWorking = 0;
        if (d.isSunday || d.isSaturday) {
          weekendOffCount++;
        }
      }
    }

    totalRestDays += restCount;
    if (restCount < minRestDays) minRestDays = restCount;
    if (restCount > maxRestDays) maxRestDays = restCount;
    weekendOffCounts.push(weekendOffCount);
  }

  const avgRestDays = Math.round((totalRestDays / employees.length) * 10) / 10;
  if (minRestDays === 999) minRestDays = 0;

  // Weekend off equity: Variance calculation
  const avgWeekendOff =
    weekendOffCounts.reduce((a, b) => a + b, 0) / (weekendOffCounts.length || 1);
  const variance =
    weekendOffCounts.reduce((sum, val) => sum + Math.pow(val - avgWeekendOff, 2), 0) /
    (weekendOffCounts.length || 1);
  const weekendEquity = Math.max(70, Math.min(100, Math.round(100 - variance * 8)));

  const prefSatisfaction =
    totalPreferenceDays > 0
      ? Math.round((grantedPreferences / totalPreferenceDays) * 100)
      : 100;

  return {
    averageRestDaysPerEmployee: avgRestDays,
    minRestDays,
    maxRestDays,
    weekendOffEquityScore: weekendEquity,
    consecutiveDayViolations: consecutiveViolations,
    preferenceSatisfactionRate: prefSatisfaction,
  };
}
