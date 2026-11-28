import {
  Employee,
  Pod,
  Brand,
  Assignment,
  EmployeeDaySchedule,
  PublicHoliday,
  RosterEntry,
} from '../types';
import { getDaysInMonth } from './calendar';

export interface ExportDataParams {
  month: string;
  employees: Employee[];
  pods: Pod[];
  brands: Brand[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  rosterEntries: RosterEntry[];
}

/**
 * Builds standard RFC 4180 CSV string
 */
export function generateRosterCSV(params: ExportDataParams): string {
  const { month, employees, pods, brands, assignments, publicHolidays, employeeSchedules, rosterEntries } = params;
  const days = getDaysInMonth(month, publicHolidays);

  const podMap = new Map<string, string>();
  for (const p of pods) podMap.set(p.id, p.name.split('—')[0].trim());

  const brandMap = new Map<string, string>();
  for (const b of brands) brandMap.set(b.id, b.name);

  // Headers
  const headerCols = [
    'Employee Name',
    'Email',
    'Pod',
    'Role',
    'Primary Brand',
    'Weekly Off Preference',
    ...days.map((d) => `Day ${d.dayNumber} (${d.dayOfWeek.slice(0, 3)})`),
    'Total Working Days',
    'Total Off Days',
    'Total Leaves',
  ];

  const rows: string[] = [headerCols.map(escapeCSV).join(',')];

  for (const emp of employees) {
    const podName = podMap.get(emp.podId) || 'Pod';
    const empAssignments = assignments.filter((a) => a.employeeId === emp.id);
    const primaryBrand = empAssignments[0]
      ? brandMap.get(empAssignments[0].brandId) || 'Unassigned'
      : 'Unassigned';

    const schedList = employeeSchedules[emp.id] || [];
    let workingDays = 0;
    let offDays = 0;
    let leaveDays = 0;

    const dayCells: string[] = [];

    for (const d of days) {
      const daySched = schedList.find((s) => s.date === d.date);
      const status = daySched?.status || 'WORKING';

      // Find if working on a brand
      const activeEntry = rosterEntries.find(
        (re) => re.employeeId === emp.id && re.date === d.date && re.status === 'WORKING'
      );
      const brandCode = activeEntry ? brandMap.get(activeEntry.brandId)?.slice(0, 3).toUpperCase() : '';

      if (status === 'WORKING') {
        workingDays++;
        dayCells.push(brandCode ? `W [${brandCode}]` : 'W');
      } else if (status === 'WEEKLY_OFF') {
        offDays++;
        dayCells.push('OFF');
      } else if (status === 'PLANNED_LEAVE') {
        leaveDays++;
        dayCells.push('LEAVE');
      } else if (status === 'COMP_OFF') {
        offDays++;
        dayCells.push('COMP');
      } else if (status === 'PUBLIC_HOLIDAY') {
        offDays++;
        dayCells.push('PH');
      } else {
        dayCells.push(status);
      }
    }

    const row = [
      emp.name,
      emp.email,
      podName,
      emp.role.replace(/_/g, ' '),
      primaryBrand,
      emp.weeklyOffPreference,
      ...dayCells,
      String(workingDays),
      String(offDays),
      String(leaveDays),
    ];

    rows.push(row.map(escapeCSV).join(','));
  }

  return rows.join('\r\n');
}

/**
 * Builds Tab-Separated Values (TSV) for native Excel or Google Sheets pasting
 */
export function generateRosterTSV(params: ExportDataParams): string {
  const csv = generateRosterCSV(params);
  // Convert CSV commas to tabs while respecting quoted fields
  return csv
    .split('\r\n')
    .map((line) => {
      // Split by comma outside quotes
      const cells = line.match(/(?:[^\",]+|\"[^\"]*\")+/g) || [];
      return cells.map((c) => c.replace(/^\"|\"$/g, '')).join('\t');
    })
    .join('\n');
}

/**
 * Initiates browser download of a file
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCSV(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}
