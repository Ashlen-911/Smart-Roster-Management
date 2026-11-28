import {
  Pod,
  Employee,
  Brand,
  PublicHoliday,
  EmployeeAvailability,
  Assignment,
  EmployeeDaySchedule,
  RosterWorkflowState,
  RosterChangeNotification,
} from '../types';
import {
  SEED_PODS,
  SEED_EMPLOYEES,
  SEED_BRANDS,
  SEED_PUBLIC_HOLIDAYS,
  SEED_AVAILABILITIES,
  SEED_ASSIGNMENTS,
} from '../data/seedData';

const STORAGE_KEY = 'datastraw_smart_roster_state_v3';

export interface PersistentState {
  month: string;
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  publicHolidays: PublicHoliday[];
  availabilities: EmployeeAvailability[];
  assignments: Assignment[];
  employeeSchedules?: Record<string, EmployeeDaySchedule[]>;
  workflowState?: RosterWorkflowState;
  notifications?: RosterChangeNotification[];
}

export function getDefaultSeedState(month: string = '2026-11'): PersistentState {
  return {
    month,
    pods: JSON.parse(JSON.stringify(SEED_PODS)),
    employees: JSON.parse(JSON.stringify(SEED_EMPLOYEES)),
    brands: JSON.parse(JSON.stringify(SEED_BRANDS)),
    publicHolidays: JSON.parse(JSON.stringify(SEED_PUBLIC_HOLIDAYS)),
    availabilities: JSON.parse(JSON.stringify(SEED_AVAILABILITIES)),
    assignments: JSON.parse(JSON.stringify(SEED_ASSIGNMENTS)),
    workflowState: {
      status: 'DRAFT',
      version: 1,
      signOffs: [],
    },
    notifications: [],
  };
}

export function loadPersistentState(defaultMonth: string = '2026-11'): PersistentState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultSeedState(defaultMonth);
    const parsed = JSON.parse(raw);
    if (!parsed.employees || parsed.employees.length < 10) {
      return getDefaultSeedState(defaultMonth);
    }
    return {
      ...getDefaultSeedState(defaultMonth),
      ...parsed,
    };
  } catch (e) {
    console.warn('Failed to parse saved roster state, falling back to seed data:', e);
    return getDefaultSeedState(defaultMonth);
  }
}

export function savePersistentState(state: PersistentState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save roster state to localStorage:', e);
  }
}

export function resetPersistentState(defaultMonth: string = '2026-11'): PersistentState {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('datastraw_roster_audits');
  const state = getDefaultSeedState(defaultMonth);
  savePersistentState(state);
  return state;
}
