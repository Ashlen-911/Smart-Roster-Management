export type ProcessType = 'CUSTOMER_SUPPORT' | 'ABANDONED_CART' | 'RETENTION' | 'NDR';

export const PROCESS_LABELS: Record<ProcessType, { label: string; short: string; color: string; badgeBg: string }> = {
  CUSTOMER_SUPPORT: { label: 'Customer Support (CS)', short: 'CS', color: '#2563eb', badgeBg: 'bg-blue-100 text-blue-800 border-blue-200' },
  ABANDONED_CART: { label: 'Abandoned Cart Conversions (ACC)', short: 'ACC', color: '#d97706', badgeBg: 'bg-amber-100 text-amber-800 border-amber-200' },
  RETENTION: { label: 'Customer Retention', short: 'RET', color: '#7c3aed', badgeBg: 'bg-purple-100 text-purple-800 border-purple-200' },
  NDR: { label: 'Non-Delivery Report (NDR)', short: 'NDR', color: '#059669', badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
};

export type DayOfWeek = 'SUNDAY' | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
];

export type OperatingCalendarType =
  | 'ALL_365'                          // 365 days / yr incl. Sundays & Public Holidays
  | 'DAILY_EXCEPT_PUBLIC_HOLIDAYS'     // Mon-Sun operating, but off on Public Holidays
  | 'MON_SAT_EXCEPT_HOLIDAYS'          // Sundays & Public Holidays OFF (Mon-Sat ops)
  | 'MON_FRI_EXCEPT_HOLIDAYS'          // Weekdays only, off Sat/Sun/Holidays
  | 'CUSTOM';                          // Specific days of week & holiday rules

export type EmployeeRole = 'POD_LEAD' | 'SENIOR_SPECIALIST' | 'SPECIALIST' | 'ASSOCIATE';

export interface Pod {
  id: string;
  name: string;
  leadEmployeeId: string;
  description: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  podId: string;
  role: EmployeeRole;
  weeklyOffPreference: DayOfWeek;
  skills: ProcessType[];
  isBackupEligible: boolean;
  maxDailyHours: number;
}

export interface BrandProcessConfig {
  id: string;
  brandId: string;
  processType: ProcessType;
  operatingCalendarType: OperatingCalendarType;
  customOperatingDays?: number[]; // 0=Sun, 1=Mon... 6=Sat
  minDailyStaff: number;
  dailyShiftHours: number;
}

export interface Brand {
  id: string;
  name: string;
  podId: string;
  tier: 'HIGH_VOLUME_MULTI_STAFF' | 'DEDICATED_SINGLE_STAFF';
  description: string;
  processConfigs: BrandProcessConfig[];
}

export interface PublicHoliday {
  date: string; // YYYY-MM-DD
  name: string;
  description?: string;
}

export type AvailabilityType =
  | 'PLANNED_LEAVE'
  | 'COMP_OFF'
  | 'UNAVAILABLE'
  | 'AVAILABLE_OVERRIDE';

export interface EmployeeAvailability {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  type: AvailabilityType;
  reason?: string;
}

export type AssignmentRole = 'PRIMARY' | 'BACKUP' | 'SHARED';

export interface Assignment {
  id: string;
  employeeId: string;
  brandId: string;
  processType: ProcessType;
  role: AssignmentRole;
  allocatedFTE: number; // e.g. 1.0, 0.5
}

export type ScheduleDayStatus =
  | 'WORKING'
  | 'WEEKLY_OFF'
  | 'PUBLIC_HOLIDAY'
  | 'PLANNED_LEAVE'
  | 'COMP_OFF';

export interface EmployeeDaySchedule {
  date: string; // YYYY-MM-DD
  status: ScheduleDayStatus;
  isOverridden?: boolean;
  overrideReason?: string;
  assignedBrandId?: string;
  assignedProcessType?: ProcessType;
  notes?: string;
}

export interface RosterEntry {
  id: string;
  date: string; // YYYY-MM-DD
  employeeId: string;
  brandId: string;
  processType: ProcessType;
  status: ScheduleDayStatus;
  isBackupAssignment?: boolean;
  notes?: string;
}

export type ConflictSeverity = 'HARD' | 'SOFT';

export type ConflictCategory =
  | 'COVERAGE_GAP'
  | 'DOUBLE_BOOKED'
  | 'LEAVE_CONFLICT'
  | 'UNCOVERED_SINGLE_OWNER'
  | 'WEEKLY_OFF_OVERRIDDEN'
  | 'CONSECUTIVE_DAYS_HIGH'
  | 'UNASSIGNED_WORKING_DAY';

export interface ResolutionSuggestion {
  title: string;
  actionType: 'REASSIGN_BACKUP' | 'ADJUST_WEEKLY_OFF' | 'FLAG_OPS_MANAGER' | 'SWAP_STAFF';
  description: string;
  targetEmployeeId?: string;
  targetDate?: string;
  targetBrandId?: string;
  targetProcess?: ProcessType;
}

export interface Conflict {
  id: string;
  severity: ConflictSeverity;
  category: ConflictCategory;
  date: string; // YYYY-MM-DD
  brandId?: string;
  processType?: ProcessType;
  employeeId?: string;
  title: string;
  message: string;
  suggestions: ResolutionSuggestion[];
}

export interface AppliedResolutionAudit {
  id: string;
  timestamp: string;
  date: string; // YYYY-MM-DD
  conflictId: string;
  conflictTitle: string;
  actionTitle: string;
  description: string;
  brandId?: string;
  brandName?: string;
  processType?: ProcessType;
  targetEmployeeId?: string;
  targetEmployeeName?: string;
  replacedEmployeeId?: string;
  replacedEmployeeName?: string;
  beforeState: string;
  afterState: string;
}

export type ActiveView = 'company' | 'pod' | 'brand' | 'process' | 'employee' | 'config';

export interface RosterState {
  month: string; // YYYY-MM
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  publicHolidays: PublicHoliday[];
  availabilities: EmployeeAvailability[];
  assignments: Assignment[];
  // Roster entries and conflicts are derived/cached
  rosterEntries: RosterEntry[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>; // employeeId -> month day schedules
  conflicts: Conflict[];
}
