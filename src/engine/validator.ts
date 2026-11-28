import {
  Brand,
  Employee,
  Assignment,
  EmployeeAvailability,
  RosterEntry,
  Conflict,
  ResolutionSuggestion,
  EmployeeDaySchedule,
  PublicHoliday,
} from '../types';
import { getDaysInMonth, isProcessOperatingOnDate, DayInfo } from './calendar';

export interface ValidationParams {
  month: string; // YYYY-MM
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  availabilities: EmployeeAvailability[];
  rosterEntries: RosterEntry[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
}

export function validateRoster(params: ValidationParams): Conflict[] {
  const {
    month,
    brands,
    employees,
    assignments,
    publicHolidays,
    availabilities,
    rosterEntries,
    employeeSchedules,
  } = params;

  const conflicts: Conflict[] = [];
  const days = getDaysInMonth(month, publicHolidays);

  const employeeMap = new Map<string, Employee>();
  for (const emp of employees) {
    employeeMap.set(emp.id, emp);
  }

  const brandMap = new Map<string, Brand>();
  for (const b of brands) {
    brandMap.set(b.id, b);
  }

  // Map of date -> BrandId -> ProcessType -> RosterEntry[]
  const dateBrandProcessEntries = new Map<string, Map<string, Map<string, RosterEntry[]>>>();

  for (const entry of rosterEntries) {
    if (!dateBrandProcessEntries.has(entry.date)) {
      dateBrandProcessEntries.set(entry.date, new Map());
    }
    const brandMapForDate = dateBrandProcessEntries.get(entry.date)!;
    if (!brandMapForDate.has(entry.brandId)) {
      brandMapForDate.set(entry.brandId, new Map());
    }
    const processMapForBrand = brandMapForDate.get(entry.brandId)!;
    if (!processMapForBrand.has(entry.processType)) {
      processMapForBrand.set(entry.processType, []);
    }
    processMapForBrand.get(entry.processType)!.push(entry);
  }

  // 1. HARD CONSTRAINTS: Coverage Gaps & Single-Owner Brand Uncovered
  for (const day of days) {
    for (const brand of brands) {
      for (const config of brand.processConfigs) {
        const isOperating = isProcessOperatingOnDate(config, day);
        if (!isOperating) continue;

        const assignedPrimary = assignments.filter(
          (a) => a.brandId === brand.id && a.processType === config.processType && a.role === 'PRIMARY'
        );
        const assignedBackups = assignments.filter(
          (a) => a.brandId === brand.id && a.processType === config.processType && a.role !== 'PRIMARY'
        );

        // Find working entries for this brand & process on this date
        const entries =
          dateBrandProcessEntries.get(day.date)?.get(brand.id)?.get(config.processType) || [];
        const workingEntries = entries.filter((e) => e.status === 'WORKING');
        const activeStaffCount = workingEntries.length;

        if (activeStaffCount < config.minDailyStaff) {
          const shortage = config.minDailyStaff - activeStaffCount;
          const isSingleOwner =
            brand.tier === 'DEDICATED_SINGLE_STAFF' || assignedPrimary.length === 1;

          // Build resolution suggestions
          const suggestions: ResolutionSuggestion[] = [];

          // Suggestion A: Reassign eligible backups already assigned to this brand/process
          const availableBackups = assignedBackups.filter((b) => {
            const schedList = employeeSchedules[b.employeeId] || [];
            const daySched = schedList.find((s) => s.date === day.date);
            const dutiesToday = rosterEntries.filter(
              (re) => re.employeeId === b.employeeId && re.date === day.date && re.status === 'WORKING'
            ).length;
            return (
              daySched &&
              daySched.status === 'WORKING' &&
              !workingEntries.some((we) => we.employeeId === b.employeeId) &&
              dutiesToday <= 1
            );
          });

          for (const b of availableBackups) {
            const emp = employeeMap.get(b.employeeId);
            if (emp) {
              suggestions.push({
                title: `Deploy Assigned Backup: ${emp.name}`,
                actionType: 'REASSIGN_BACKUP',
                description: `Assign backup ${emp.name} (${emp.role}) to cover ${config.processType} for ${brand.name} on ${day.date}.`,
                targetEmployeeId: emp.id,
                targetDate: day.date,
                targetBrandId: brand.id,
                targetProcess: config.processType,
              });
            }
          }

          // Suggestion B: Cross-pod or skilled peer backup who is FREE (not booked on another brand today)
          const otherEligible = employees
            .filter((emp) => {
              if (emp.skills.includes(config.processType) && emp.isBackupEligible) {
                const schedList = employeeSchedules[emp.id] || [];
                const daySched = schedList.find((s) => s.date === day.date);
                const isAlreadyWorkingHere = workingEntries.some((we) => we.employeeId === emp.id);
                const isAssignedBackup = assignedBackups.some((ab) => ab.employeeId === emp.id);

                // Candidate must have zero active operational duties booked today to avoid double booking!
                const dutiesToday = rosterEntries.filter(
                  (re) => re.employeeId === emp.id && re.date === day.date && re.status === 'WORKING'
                ).length;

                return (
                  !isAlreadyWorkingHere &&
                  !isAssignedBackup &&
                  daySched?.status === 'WORKING' &&
                  dutiesToday === 0
                );
              }
              return false;
            })
            // Prefer candidates from the same pod first
            .sort((a, b) => {
              const aSamePod = a.podId === brand.podId ? -1 : 1;
              const bSamePod = b.podId === brand.podId ? -1 : 1;
              return aSamePod - bSamePod;
            });

          for (const cand of otherEligible.slice(0, 2)) {
            suggestions.push({
              title: `Deploy Available Specialist: ${cand.name}`,
              actionType: 'SWAP_STAFF',
              description: `${cand.name} holds verified skill in ${config.processType}, is on duty in the pod, and has free capacity on ${day.date}.`,
              targetEmployeeId: cand.id,
              targetDate: day.date,
              targetBrandId: brand.id,
              targetProcess: config.processType,
            });
          }

          // Suggestion C: Weekly Off Swap for primary staff member if on weekly off
          for (const pri of assignedPrimary) {
            const schedList = employeeSchedules[pri.employeeId] || [];
            const daySched = schedList.find((s) => s.date === day.date);
            if (daySched?.status === 'WEEKLY_OFF') {
              const emp = employeeMap.get(pri.employeeId);
              if (emp) {
                suggestions.push({
                  title: `Weekly Off Shift for ${emp.name}`,
                  actionType: 'ADJUST_WEEKLY_OFF',
                  description: `Adjust ${emp.name}'s weekly off from ${day.dayOfWeek} to an alternate non-operating weekday and schedule them on ${day.date}.`,
                  targetEmployeeId: emp.id,
                  targetDate: day.date,
                  targetBrandId: brand.id,
                  targetProcess: config.processType,
                });
              }
            }
          }

          // Default fallback suggestion: Ops Manager flag
          suggestions.push({
            title: `Escalate to Ops Manager & Pod Lead`,
            actionType: 'FLAG_OPS_MANAGER',
            description: `No direct primary staff available for ${brand.name} [${config.processType}]. Requires temporary cross-pod surge coverage or client SLA renegotiation.`,
            targetDate: day.date,
            targetBrandId: brand.id,
            targetProcess: config.processType,
          });

          const primaryNames = assignedPrimary.map((a) => employeeMap.get(a.employeeId)?.name || a.employeeId).join(', ');

          conflicts.push({
            id: `conf-gap-${brand.id}-${config.processType}-${day.date}`,
            severity: 'HARD',
            category: isSingleOwner ? 'UNCOVERED_SINGLE_OWNER' : 'COVERAGE_GAP',
            date: day.date,
            brandId: brand.id,
            processType: config.processType,
            title: isSingleOwner
              ? `Sole Owner Unavailable: ${brand.name} (${config.processType})`
              : `Staffing Shortfall: ${brand.name} (${config.processType})`,
            message: isSingleOwner
              ? `${brand.name} is a dedicated single-owner brand requiring 1 staff member for ${config.processType}. Primary owner (${primaryNames || 'None'}) is unavailable (leave/off) with 0 active working staff.`
              : `Coverage gap on ${day.date}: ${brand.name} requires ${config.minDailyStaff} active staff for ${config.processType}, but only ${activeStaffCount} scheduled (${shortage} short).`,
            suggestions,
          });
        }
      }
    }
  }

  // 2. HARD CONSTRAINTS: Double Booking & Leave Conflicts
  for (const emp of employees) {
    const schedList = employeeSchedules[emp.id] || [];

    for (const day of days) {
      const daySched = schedList.find((s) => s.date === day.date);
      const leaveRecord = availabilities.find(
        (a) => a.employeeId === emp.id && a.date === day.date && (a.type === 'PLANNED_LEAVE' || a.type === 'COMP_OFF')
      );

      // Check Leave Conflict: Employee has leave approved, but schedule marked as WORKING
      if (leaveRecord && daySched?.status === 'WORKING') {
        conflicts.push({
          id: `conf-leave-${emp.id}-${day.date}`,
          severity: 'HARD',
          category: 'LEAVE_CONFLICT',
          date: day.date,
          employeeId: emp.id,
          title: `Approved Leave Override: ${emp.name}`,
          message: `${emp.name} has approved ${leaveRecord.type.replace('_', ' ')} (${leaveRecord.reason || 'No reason specified'}), but is scheduled as WORKING.`,
          suggestions: [
            {
              title: `Restore Leave Status`,
              actionType: 'REASSIGN_BACKUP',
              description: `Set ${emp.name}'s status to ${leaveRecord.type} and deploy assigned backup to cover client responsibilities.`,
              targetEmployeeId: emp.id,
              targetDate: day.date,
            },
            {
              title: `Formal Leave Rescheduling`,
              actionType: 'FLAG_OPS_MANAGER',
              description: `Confirm with ${emp.name} if leave was postponed or cancelled.`,
              targetEmployeeId: emp.id,
              targetDate: day.date,
            },
          ],
        });
      }

      // Check Double-Booking: Working multiple brands/processes concurrently exceeding limit
      const empEntries = rosterEntries.filter(
        (re) => re.employeeId === emp.id && re.date === day.date && re.status === 'WORKING'
      );

      // In D2C operations, an associate can handle at most 1 high-focus brand, or up to 2 shared processes if FTE <= 1.0
      if (empEntries.length > 2) {
        const brandNames = Array.from(new Set(empEntries.map((e) => brandMap.get(e.brandId)?.name || e.brandId))).join(', ');
        conflicts.push({
          id: `conf-double-${emp.id}-${day.date}`,
          severity: 'HARD',
          category: 'DOUBLE_BOOKED',
          date: day.date,
          employeeId: emp.id,
          title: `Excessive Multi-Booking: ${emp.name}`,
          message: `${emp.name} is assigned to ${empEntries.length} simultaneous active operational duties across [${brandNames}] on ${day.date}.`,
          suggestions: [
            {
              title: `De-conflict Shift Assignments`,
              actionType: 'SWAP_STAFF',
              description: `Keep ${emp.name} on their primary brand duty and reassign secondary processes to pod teammates.`,
              targetEmployeeId: emp.id,
              targetDate: day.date,
            },
          ],
        });
      }
    }
  }

  // 3. SOFT VIOLATIONS: Preferred Weekly-Off Overridden & Consecutive Working Days
  for (const emp of employees) {
    const schedList = employeeSchedules[emp.id] || [];

    // A. Weekly Off Override Check
    for (const day of days) {
      if (day.dayOfWeek === emp.weeklyOffPreference) {
        const daySched = schedList.find((s) => s.date === day.date);
        if (daySched?.status === 'WORKING' && daySched.isOverridden) {
          conflicts.push({
            id: `conf-pref-${emp.id}-${day.date}`,
            severity: 'SOFT',
            category: 'WEEKLY_OFF_OVERRIDDEN',
            date: day.date,
            employeeId: emp.id,
            title: `Weekly Off Preference Trade-off: ${emp.name}`,
            message: `${emp.name}'s preferred weekly off (${emp.weeklyOffPreference}) was overridden to WORKING on ${day.date} to safeguard mandatory 365-day client coverage.`,
            suggestions: [
              {
                title: `Award Compensatory Rest Day`,
                actionType: 'ADJUST_WEEKLY_OFF',
                description: `Ensure an alternate day in the week is scheduled as WEEKLY_OFF to prevent burnout.`,
                targetEmployeeId: emp.id,
                targetDate: day.date,
              },
            ],
          });
        }
      }
    }

    // B. Consecutive Working Days Check (> 6 days without rest)
    let consecutiveDays = 0;
    for (const day of days) {
      const daySched = schedList.find((s) => s.date === day.date);
      if (daySched?.status === 'WORKING') {
        consecutiveDays++;
        if (consecutiveDays > 6) {
          conflicts.push({
            id: `conf-consec-${emp.id}-${day.date}`,
            severity: 'SOFT',
            category: 'CONSECUTIVE_DAYS_HIGH',
            date: day.date,
            employeeId: emp.id,
            title: `Fatigue Warning: ${emp.name} (>6 Consecutive Days)`,
            message: `${emp.name} has been scheduled to work ${consecutiveDays} days consecutively through ${day.date} without a weekly off or rest day.`,
            suggestions: [
              {
                title: `Insert Weekly Off or Comp-Off`,
                actionType: 'ADJUST_WEEKLY_OFF',
                description: `Grant a weekly off on ${day.date} and delegate coverage to a pod peer.`,
                targetEmployeeId: emp.id,
                targetDate: day.date,
              },
            ],
          });
          // Avoid spamming consecutive day warnings for every subsequent day in sequence
          consecutiveDays = 0;
        }
      } else {
        consecutiveDays = 0;
      }
    }
  }

  return conflicts;
}
