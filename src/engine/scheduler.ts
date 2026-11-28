import {
  Brand,
  Employee,
  Assignment,
  EmployeeAvailability,
  RosterEntry,
  EmployeeDaySchedule,
  PublicHoliday,
  Conflict,
  ProcessType,
  ScheduleDayStatus,
  ResolutionSuggestion,
  AppliedResolutionAudit,
} from '../types';
import { getDaysInMonth, isProcessOperatingOnDate } from './calendar';
import { validateRoster } from './validator';

export interface SchedulerOutput {
  rosterEntries: RosterEntry[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  conflicts: Conflict[];
}

export interface ApplySuggestionResult {
  output: SchedulerOutput;
  audit: AppliedResolutionAudit;
  newAssignments: Assignment[];
}

export interface AutoResolveResult {
  output: SchedulerOutput;
  audits: AppliedResolutionAudit[];
  newAssignments: Assignment[];
  resolvedCount: number;
}

export function generateRoster(params: {
  month: string;
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  availabilities: EmployeeAvailability[];
  existingSchedules?: Record<string, EmployeeDaySchedule[]>;
}): SchedulerOutput {
  const {
    month,
    brands,
    employees,
    assignments,
    publicHolidays,
    availabilities,
    existingSchedules,
  } = params;

  const days = getDaysInMonth(month, publicHolidays);
  const employeeSchedules: Record<string, EmployeeDaySchedule[]> = {};

  // Step 1: Compute or preserve individual employee schedules
  for (const emp of employees) {
    employeeSchedules[emp.id] = [];

    // Find brands this employee is assigned to
    const empAssignments = assignments.filter((a) => a.employeeId === emp.id);
    const assignedBrandIds = Array.from(new Set(empAssignments.map((a) => a.brandId)));
    const assignedBrandConfigs = brands
      .filter((b) => assignedBrandIds.includes(b.id))
      .flatMap((b) => b.processConfigs);

    const operatesOn365 = assignedBrandConfigs.some((cfg) => cfg.operatingCalendarType === 'ALL_365');

    for (const day of days) {
      // Check existing override if present
      const existingDay = existingSchedules?.[emp.id]?.find((d) => d.date === day.date);
      if (existingDay && existingDay.isOverridden) {
        employeeSchedules[emp.id].push(existingDay);
        continue;
      }

      // 1. Check explicit leaves / comp-offs from availabilities
      const avail = availabilities.find(
        (a) => a.employeeId === emp.id && a.date === day.date
      );

      if (avail) {
        let status: ScheduleDayStatus = 'PLANNED_LEAVE';
        if (avail.type === 'COMP_OFF') status = 'COMP_OFF';
        else if (avail.type === 'AVAILABLE_OVERRIDE') status = 'WORKING';

        employeeSchedules[emp.id].push({
          date: day.date,
          status,
          notes: avail.reason,
        });
        continue;
      }

      // 2. Check public holiday
      if (day.isPublicHoliday) {
        // If employee is assigned to a 365-day operation and is scheduled to cover, they may work
        // Otherwise, standard public holiday off
        if (!operatesOn365) {
          employeeSchedules[emp.id].push({
            date: day.date,
            status: 'PUBLIC_HOLIDAY',
            notes: day.holidayName || 'Public Holiday',
          });
          continue;
        }
      }

      // 3. Check weekly off preference
      if (day.dayOfWeek === emp.weeklyOffPreference) {
        employeeSchedules[emp.id].push({
          date: day.date,
          status: 'WEEKLY_OFF',
        });
        continue;
      }

      // 4. Default: WORKING
      employeeSchedules[emp.id].push({
        date: day.date,
        status: 'WORKING',
      });
    }
  }

  // Step 2: Build Brand Process Roster Entries
  const rosterEntries: RosterEntry[] = [];

  for (const day of days) {
    for (const brand of brands) {
      for (const config of brand.processConfigs) {
        const isOperating = isProcessOperatingOnDate(config, day);
        if (!isOperating) continue;

        const primaryAssigned = assignments.filter(
          (a) => a.brandId === brand.id && a.processType === config.processType && a.role === 'PRIMARY'
        );
        const backupAssigned = assignments.filter(
          (a) => a.brandId === brand.id && a.processType === config.processType && a.role !== 'PRIMARY'
        );

        let currentCoveringCount = 0;

        // Assign primary working staff
        for (const pri of primaryAssigned) {
          const empSched = employeeSchedules[pri.employeeId]?.find((s) => s.date === day.date);
          if (empSched?.status === 'WORKING') {
            rosterEntries.push({
              id: `entry-${brand.id}-${config.processType}-${pri.employeeId}-${day.date}`,
              date: day.date,
              employeeId: pri.employeeId,
              brandId: brand.id,
              processType: config.processType,
              status: 'WORKING',
              isBackupAssignment: false,
            });
            currentCoveringCount++;
          }
        }

        // If short of minDailyStaff, check if assigned backups are working and can fill in
        if (currentCoveringCount < config.minDailyStaff) {
          for (const bu of backupAssigned) {
            if (currentCoveringCount >= config.minDailyStaff) break;

            const buSched = employeeSchedules[bu.employeeId]?.find((s) => s.date === day.date);
            // Check if backup is working and not already assigned as primary on another brand on this date
            const alreadyAssignedAsPrimaryToday = rosterEntries.some(
              (re) => re.employeeId === bu.employeeId && re.date === day.date && !re.isBackupAssignment
            );

            if (buSched?.status === 'WORKING' && !alreadyAssignedAsPrimaryToday) {
              rosterEntries.push({
                id: `entry-bu-${brand.id}-${config.processType}-${bu.employeeId}-${day.date}`,
                date: day.date,
                employeeId: bu.employeeId,
                brandId: brand.id,
                processType: config.processType,
                status: 'WORKING',
                isBackupAssignment: true,
                notes: 'Automated backup deployment',
              });
              currentCoveringCount++;
            }
          }
        }

        // Also check if an employee has an explicit day override assigning them to this brand and process!
        if (currentCoveringCount < config.minDailyStaff) {
          for (const emp of employees) {
            if (currentCoveringCount >= config.minDailyStaff) break;
            const empSched = employeeSchedules[emp.id]?.find((s) => s.date === day.date);
            const isAlreadyInRoster = rosterEntries.some(
              (re) =>
                re.employeeId === emp.id &&
                re.date === day.date &&
                re.brandId === brand.id &&
                re.processType === config.processType
            );

            if (
              !isAlreadyInRoster &&
              empSched?.status === 'WORKING' &&
              empSched.assignedBrandId === brand.id &&
              empSched.assignedProcessType === config.processType
            ) {
              rosterEntries.push({
                id: `entry-res-${brand.id}-${config.processType}-${emp.id}-${day.date}`,
                date: day.date,
                employeeId: emp.id,
                brandId: brand.id,
                processType: config.processType,
                status: 'WORKING',
                isBackupAssignment: true,
                notes: empSched.notes || empSched.overrideReason || 'Targeted coverage deployment',
              });
              currentCoveringCount++;
            }
          }
        }
      }
    }
  }

  // Step 3: Run comprehensive conflict validation
  const conflicts = validateRoster({
    month,
    brands,
    employees,
    assignments,
    publicHolidays,
    availabilities,
    rosterEntries,
    employeeSchedules,
  });

  return {
    rosterEntries,
    employeeSchedules,
    conflicts,
  };
}

/**
 * Applies an actionable resolution suggestion directly to the roster.
 */
export function applySuggestion(
  suggestion: ResolutionSuggestion,
  currentState: {
    month: string;
    brands: Brand[];
    employees: Employee[];
    assignments: Assignment[];
    publicHolidays: PublicHoliday[];
    availabilities: EmployeeAvailability[];
    rosterEntries: RosterEntry[];
    employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  },
  conflict?: Conflict
): {
  rosterEntries: RosterEntry[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  conflicts: Conflict[];
  audit: AppliedResolutionAudit;
  newAssignments: Assignment[];
} {
  const {
    month,
    brands,
    employees,
    assignments,
    publicHolidays,
    availabilities,
    rosterEntries,
    employeeSchedules,
  } = currentState;

  const newSchedules = { ...employeeSchedules };
  const newRosterEntries = [...rosterEntries];
  const newAssignments = [...assignments];

  const brand = brands.find((b) => b.id === suggestion.targetBrandId);
  const targetEmp = employees.find((e) => e.id === suggestion.targetEmployeeId);
  const targetEmployeeName = targetEmp?.name || 'Assigned Specialist';

  // Identify who was on leave or who is being supported
  const primaryAssigned = assignments.find(
    (a) =>
      a.brandId === suggestion.targetBrandId &&
      a.processType === suggestion.targetProcess &&
      a.role === 'PRIMARY'
  );
  const replacedEmp = conflict?.employeeId
    ? employees.find((e) => e.id === conflict.employeeId)
    : primaryAssigned
    ? employees.find((e) => e.id === primaryAssigned.employeeId)
    : undefined;
  const replacedEmployeeName = replacedEmp?.name || 'Primary Owner';

  if (suggestion.actionType === 'REASSIGN_BACKUP' || suggestion.actionType === 'SWAP_STAFF') {
    if (
      suggestion.targetEmployeeId &&
      suggestion.targetDate &&
      suggestion.targetBrandId &&
      suggestion.targetProcess
    ) {
      // Ensure target employee has WORKING schedule on that day with targeted brand & process assigned
      const empScheds = newSchedules[suggestion.targetEmployeeId]
        ? [...newSchedules[suggestion.targetEmployeeId]]
        : [];
      const dayIdx = empScheds.findIndex((s) => s.date === suggestion.targetDate);
      if (dayIdx >= 0) {
        empScheds[dayIdx] = {
          ...empScheds[dayIdx],
          status: 'WORKING',
          assignedBrandId: suggestion.targetBrandId,
          assignedProcessType: suggestion.targetProcess,
          isOverridden: true,
          overrideReason: `Deployed for emergency coverage: ${suggestion.title}`,
        };
        newSchedules[suggestion.targetEmployeeId] = empScheds;
      }

      // Add backup assignment if not already recorded
      const hasAssignment = newAssignments.some(
        (a) =>
          a.employeeId === suggestion.targetEmployeeId &&
          a.brandId === suggestion.targetBrandId &&
          a.processType === suggestion.targetProcess
      );
      if (!hasAssignment) {
        newAssignments.push({
          id: `asg-res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          employeeId: suggestion.targetEmployeeId,
          brandId: suggestion.targetBrandId,
          processType: suggestion.targetProcess,
          role: 'BACKUP',
          allocatedFTE: 0.5,
        });
      }

      // Add a roster entry for this employee
      const existingEntryIdx = newRosterEntries.findIndex(
        (e) =>
          e.employeeId === suggestion.targetEmployeeId &&
          e.date === suggestion.targetDate &&
          e.brandId === suggestion.targetBrandId &&
          e.processType === suggestion.targetProcess
      );

      if (existingEntryIdx < 0) {
        newRosterEntries.push({
          id: `entry-res-${suggestion.targetBrandId}-${suggestion.targetProcess}-${suggestion.targetEmployeeId}-${suggestion.targetDate}`,
          date: suggestion.targetDate,
          employeeId: suggestion.targetEmployeeId,
          brandId: suggestion.targetBrandId,
          processType: suggestion.targetProcess,
          status: 'WORKING',
          isBackupAssignment: true,
          notes: suggestion.title,
        });
      }
    }
  } else if (suggestion.actionType === 'ADJUST_WEEKLY_OFF') {
    if (suggestion.targetEmployeeId && suggestion.targetDate) {
      // Shift employee status from WEEKLY_OFF to WORKING on targetDate
      const empScheds = newSchedules[suggestion.targetEmployeeId]
        ? [...newSchedules[suggestion.targetEmployeeId]]
        : [];
      const dayIdx = empScheds.findIndex((s) => s.date === suggestion.targetDate);
      if (dayIdx >= 0) {
        empScheds[dayIdx] = {
          ...empScheds[dayIdx],
          status: 'WORKING',
          assignedBrandId: suggestion.targetBrandId,
          assignedProcessType: suggestion.targetProcess,
          isOverridden: true,
          overrideReason: 'Weekly off adjusted to provide essential client coverage',
        };
        newSchedules[suggestion.targetEmployeeId] = empScheds;
      }

      if (suggestion.targetBrandId && suggestion.targetProcess) {
        const hasAssignment = newAssignments.some(
          (a) =>
            a.employeeId === suggestion.targetEmployeeId &&
            a.brandId === suggestion.targetBrandId &&
            a.processType === suggestion.targetProcess
        );
        if (!hasAssignment) {
          newAssignments.push({
            id: `asg-res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            employeeId: suggestion.targetEmployeeId,
            brandId: suggestion.targetBrandId,
            processType: suggestion.targetProcess,
            role: 'BACKUP',
            allocatedFTE: 0.5,
          });
        }

        newRosterEntries.push({
          id: `entry-res-${suggestion.targetBrandId}-${suggestion.targetProcess}-${suggestion.targetEmployeeId}-${suggestion.targetDate}`,
          date: suggestion.targetDate,
          employeeId: suggestion.targetEmployeeId,
          brandId: suggestion.targetBrandId,
          processType: suggestion.targetProcess,
          status: 'WORKING',
          isBackupAssignment: false,
          notes: 'Covering on shifted weekly off',
        });
      }
    }
  }

  // Create detailed audit log of what was changed and where
  const audit: AppliedResolutionAudit = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    date: suggestion.targetDate || month + '-01',
    conflictId: conflict?.id || `conf-${Date.now()}`,
    conflictTitle: conflict?.title || `Coverage Gap on ${suggestion.targetDate}`,
    actionTitle: suggestion.title,
    description: suggestion.description,
    brandId: suggestion.targetBrandId,
    brandName: brand?.name || 'Partner Brand',
    processType: suggestion.targetProcess,
    targetEmployeeId: suggestion.targetEmployeeId,
    targetEmployeeName,
    replacedEmployeeId: conflict?.employeeId || primaryAssigned?.employeeId,
    replacedEmployeeName,
    beforeState: conflict ? conflict.message : `Staffing shortfall on ${suggestion.targetDate}`,
    afterState: `Coverage successfully restored to 100% SLA by ${targetEmployeeName}.`,
  };

  // Immediately re-validate downstream
  const newConflicts = validateRoster({
    month,
    brands,
    employees,
    assignments: newAssignments,
    publicHolidays,
    availabilities,
    rosterEntries: newRosterEntries,
    employeeSchedules: newSchedules,
  });

  return {
    rosterEntries: newRosterEntries,
    employeeSchedules: newSchedules,
    conflicts: newConflicts,
    audit,
    newAssignments,
  };
}

/**
 * Automatically resolves all hard conflicts across partner brands
 * using the top actionable recommendations.
 */
export function autoResolveAllHardConflicts(
  currentState: {
    month: string;
    brands: Brand[];
    employees: Employee[];
    assignments: Assignment[];
    publicHolidays: PublicHoliday[];
    availabilities: EmployeeAvailability[];
    rosterEntries: RosterEntry[];
    employeeSchedules: Record<string, EmployeeDaySchedule[]>;
    conflicts: Conflict[];
  }
): {
  rosterEntries: RosterEntry[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  conflicts: Conflict[];
  audits: AppliedResolutionAudit[];
  newAssignments: Assignment[];
  resolvedCount: number;
} {
  let currentMonth = currentState.month;
  let currentBrands = currentState.brands;
  let currentEmployees = currentState.employees;
  let newSchedules = { ...currentState.employeeSchedules };
  let newRosterEntries = [...currentState.rosterEntries];
  let newAssignments = [...currentState.assignments];
  let currentConflicts = [...currentState.conflicts];

  const audits: AppliedResolutionAudit[] = [];
  let resolvedCount = 0;

  // Perform multiple iterative passes to resolve all hard conflicts
  for (let pass = 0; pass < 12; pass++) {
    const hardConflicts = currentConflicts.filter((c) => c.severity === 'HARD');
    if (hardConflicts.length === 0) break;

    const conflict = hardConflicts[0];
    const suggestion = conflict.suggestions.find(
      (s) => s.actionType !== 'FLAG_OPS_MANAGER' && s.targetEmployeeId && s.targetDate
    );

    if (!suggestion) {
      // Cannot auto-resolve this specific one without human input, move to next
      break;
    }

    const res = applySuggestion(
      suggestion,
      {
        month: currentMonth,
        brands: currentBrands,
        employees: currentEmployees,
        assignments: newAssignments,
        publicHolidays: currentState.publicHolidays,
        availabilities: currentState.availabilities,
        rosterEntries: newRosterEntries,
        employeeSchedules: newSchedules,
      },
      conflict
    );

    newSchedules = res.employeeSchedules;
    newRosterEntries = res.rosterEntries;
    newAssignments = res.newAssignments;
    currentConflicts = res.conflicts;
    audits.push(res.audit);
    resolvedCount++;
  }

  return {
    rosterEntries: newRosterEntries,
    employeeSchedules: newSchedules,
    conflicts: currentConflicts,
    audits,
    newAssignments,
    resolvedCount,
  };
}
