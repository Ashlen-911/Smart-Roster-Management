import React, { useState, useEffect, useMemo } from 'react';
import {
  Pod,
  Employee,
  Brand,
  Assignment,
  RosterEntry,
  EmployeeDaySchedule,
  Conflict,
  PublicHoliday,
  ScheduleDayStatus,
  AppliedResolutionAudit,
} from '../types';
import { getDaysInMonth } from '../engine/calendar';
import {
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  Sparkles,
  MapPin,
  SlidersHorizontal,
  Maximize2,
  Minimize2,
  AlertTriangle,
  UserCheck,
  ShieldCheck,
  Info,
} from 'lucide-react';

interface CompanyViewProps {
  month: string;
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  rosterEntries: RosterEntry[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  conflicts: Conflict[];
  appliedAudits?: AppliedResolutionAudit[];
  focusedCell?: { employeeId?: string; date?: string; brandId?: string; processType?: string };
  onDayClick: (employee: Employee, date: string, currentStatus: ScheduleDayStatus, notes?: string) => void;
  onInspectConflict: (date: string, employee?: Employee, brand?: Brand, conflict?: Conflict) => void;
}

export const CompanyView: React.FC<CompanyViewProps> = ({
  month,
  pods,
  employees,
  brands,
  assignments,
  publicHolidays,
  rosterEntries,
  employeeSchedules,
  conflicts,
  appliedAudits = [],
  focusedCell,
  onDayClick,
  onInspectConflict,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPodId, setSelectedPodId] = useState<string>('ALL');
  const [onlyConflictedFilter, setOnlyConflictedFilter] = useState<boolean>(false);
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');

  const days = useMemo(() => getDaysInMonth(month, publicHolidays), [month, publicHolidays]);

  const brandMap = useMemo(() => {
    const map = new Map<string, Brand>();
    for (const b of brands) map.set(b.id, b);
    return map;
  }, [brands]);

  const podMap = useMemo(() => {
    const map = new Map<string, Pod>();
    for (const p of pods) map.set(p.id, p);
    return map;
  }, [pods]);

  // Smooth scroll to focused cell if requested from Conflict Drawer
  useEffect(() => {
    if (focusedCell?.employeeId && focusedCell?.date) {
      const cellId = `cell-${focusedCell.employeeId}-${focusedCell.date}`;
      const el = document.getElementById(cellId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      }
    }
  }, [focusedCell]);

  // Set of employee IDs that have active conflicts or whose assigned brand has a gap on an off-day
  const conflictedEmployeeIds = useMemo(() => {
    const set = new Set<string>();
    for (const c of conflicts) {
      if (c.employeeId) set.add(c.employeeId);
      if (c.brandId) {
        const prim = assignments.find(
          (a) => a.brandId === c.brandId && a.processType === c.processType && a.role === 'PRIMARY'
        );
        if (prim) set.add(prim.employeeId);
      }
    }
    return set;
  }, [conflicts, assignments]);

  // Filter employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPod = selectedPodId === 'ALL' || emp.podId === selectedPodId;
      const matchesConflicted = !onlyConflictedFilter || conflictedEmployeeIds.has(emp.id);
      return matchesSearch && matchesPod && matchesConflicted;
    });
  }, [employees, searchTerm, selectedPodId, onlyConflictedFilter, conflictedEmployeeIds]);

  const getStatusBadge = (
    status: ScheduleDayStatus,
    isConflict: boolean,
    resolvedAudit?: AppliedResolutionAudit,
    brandAbbr?: string
  ) => {
    const isCompact = density === 'compact';
    const heightClass = isCompact ? 'h-7' : 'h-8';

    if (isConflict) {
      return (
        <div
          className={`w-full ${heightClass} flex flex-col items-center justify-center rounded text-[10px] font-bold bg-rose-50 text-rose-800 border-2 border-rose-400 shadow-xs ring-2 ring-rose-400/40 animate-pulse select-none cursor-pointer transition hover:bg-rose-100`}
        >
          <div className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
            <span className="font-extrabold">ISSUE</span>
          </div>
          {!isCompact && (
            <span className="text-[8px] font-mono font-black text-rose-600 leading-tight">FIX</span>
          )}
        </div>
      );
    }

    if (resolvedAudit) {
      return (
        <div
          className={`w-full ${heightClass} flex flex-col items-center justify-center rounded text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-300 shadow-2xs select-none cursor-pointer hover:bg-teal-100/80 transition`}
        >
          <div className="flex items-center space-x-0.5 text-teal-700">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600"></span>
            <span>OK</span>
          </div>
          {brandAbbr && !isCompact && (
            <span className="text-[8px] font-mono text-teal-800 font-bold truncate max-w-[32px]">
              {brandAbbr}
            </span>
          )}
        </div>
      );
    }

    switch (status) {
      case 'WORKING':
        return (
          <div
            className={`w-full ${heightClass} flex flex-col items-center justify-center rounded text-[10px] font-bold transition cursor-pointer select-none bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80 border border-emerald-200/80`}
          >
            <div className="flex items-center space-x-1">
              <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
              <span>W</span>
            </div>
            {brandAbbr && !isCompact && (
              <span className="text-[8px] font-mono text-emerald-700 font-semibold truncate max-w-[32px] leading-tight">
                {brandAbbr}
              </span>
            )}
          </div>
        );
      case 'WEEKLY_OFF':
        return (
          <div
            className={`w-full ${heightClass} flex items-center justify-center rounded text-[10px] font-medium bg-slate-50 text-slate-400 hover:bg-slate-100/80 hover:text-slate-600 border border-slate-200/70 cursor-pointer select-none transition`}
          >
            OFF
          </div>
        );
      case 'PUBLIC_HOLIDAY':
        return (
          <div
            className={`w-full ${heightClass} flex items-center justify-center rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100/80 border border-indigo-200 cursor-pointer select-none transition`}
          >
            PH
          </div>
        );
      case 'PLANNED_LEAVE':
        return (
          <div
            className={`w-full ${heightClass} flex items-center justify-center rounded text-[10px] font-bold bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-300 cursor-pointer select-none transition`}
          >
            LEAVE
          </div>
        );
      case 'COMP_OFF':
        return (
          <div
            className={`w-full ${heightClass} flex items-center justify-center rounded text-[10px] font-bold bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200 cursor-pointer select-none transition`}
          >
            COMP
          </div>
        );
      default:
        return <div className={`w-full ${heightClass} bg-slate-50 border border-slate-100 rounded`}></div>;
    }
  };

  return (
    <div className="space-y-4">
      {/* Control Bar: Search, Pod filter, Conflict toggle, Density switch */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Left Side: Search & Pod Filter */}
        <div className="flex items-center flex-wrap gap-2.5 flex-1 min-w-[280px]">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search specialist, role, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Quick Pod Filter Dropdown */}
          <div className="flex items-center space-x-1 text-xs">
            <select
              value={selectedPodId}
              onChange={(e) => setSelectedPodId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="ALL">All Pods ({pods.length})</option>
              {pods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name.split('—')[0].trim()}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Pill Filter: Only Conflicted / Needs Attention */}
          <button
            onClick={() => setOnlyConflictedFilter(!onlyConflictedFilter)}
            className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold transition border ${
              onlyConflictedFilter
                ? 'bg-rose-50 text-rose-800 border-rose-300 ring-2 ring-rose-400/20'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 mr-1 ${onlyConflictedFilter ? 'text-rose-600' : 'text-slate-400'}`} />
            <span>Needs Attention ({conflictedEmployeeIds.size})</span>
          </button>
        </div>

        {/* Right Side: Density Toggle & Legend */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Density Toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setDensity('comfortable')}
              className={`px-2.5 py-1 rounded-md font-semibold transition flex items-center space-x-1 ${
                density === 'comfortable'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Comfortable row density"
            >
              <Maximize2 className="w-3 h-3" />
              <span className="text-[11px]">Comfort</span>
            </button>
            <button
              onClick={() => setDensity('compact')}
              className={`px-2.5 py-1 rounded-md font-semibold transition flex items-center space-x-1 ${
                density === 'compact'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Compact row density for viewing more dates"
            >
              <Minimize2 className="w-3 h-3" />
              <span className="text-[11px]">Compact</span>
            </button>
          </div>

          {/* Legend Strip */}
          <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80">
            <span className="flex items-center space-x-1 text-emerald-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Working</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center space-x-1 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-slate-300"></span>
              <span>Off</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center space-x-1 text-amber-800">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>Leave</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center space-x-1 text-rose-700 font-bold">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
              <span>Issue</span>
            </span>
            <span className="text-slate-300">•</span>
            <span className="flex items-center space-x-1 text-teal-800 font-bold">
              <span className="w-2 h-2 rounded-full bg-teal-500"></span>
              <span>Resolved</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Roster Matrix Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[720px] relative">
          <table className="w-full border-collapse text-left text-xs">
            {/* Header row: Days of the Month */}
            <thead className="bg-slate-900 text-white sticky top-0 z-30 shadow-xs">
              <tr>
                <th className="py-2.5 px-3 font-bold uppercase text-[10px] tracking-wider w-64 min-w-[240px] sticky left-0 bg-slate-900 z-40 border-r border-slate-800 shadow-[3px_0_8px_-2px_rgba(0,0,0,0.3)]">
                  <div className="flex items-center justify-between">
                    <span>Specialist & Pod</span>
                    <span className="text-[10px] font-normal text-slate-400">
                      Showing {filteredEmployees.length} of {employees.length}
                    </span>
                  </div>
                </th>
                {days.map((d) => (
                  <th
                    key={d.date}
                    className={`py-1.5 px-1 text-center font-mono w-10 min-w-[36px] border-r border-slate-800 transition-colors ${
                      d.isSunday
                        ? 'bg-slate-800 text-amber-300'
                        : d.isSaturday
                        ? 'bg-slate-800/80 text-slate-300'
                        : d.isPublicHoliday
                        ? 'bg-indigo-950 text-indigo-300'
                        : ''
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-tight">{d.dayNumber}</div>
                    <div className="text-[8px] uppercase tracking-wider opacity-75 leading-tight">
                      {d.dayOfWeek.slice(0, 2)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Table Body: Grouped or Filtered Employees */}
            <tbody className="divide-y divide-slate-100">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={days.length + 1} className="py-12 text-center text-slate-500 text-sm">
                    No specialists found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => {
                  const pod = podMap.get(emp.podId);
                  const schedList = employeeSchedules[emp.id] || [];
                  const empAssignments = assignments.filter((a) => a.employeeId === emp.id);

                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Left Fixed Column: Employee details */}
                      <td className="py-2 px-3 sticky left-0 bg-white hover:bg-slate-50 z-20 border-r border-slate-200/90 shadow-[4px_0_8px_-3px_rgba(0,0,0,0.06)]">
                        <div className="flex items-center justify-between">
                          <div className="min-w-0 pr-2">
                            <div className="font-bold text-slate-900 text-xs flex items-center space-x-1.5 truncate">
                              <span className="truncate">{emp.name}</span>
                              {emp.role === 'POD_LEAD' && (
                                <span className="text-[9px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.2 rounded font-bold shrink-0">
                                  LEAD
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 truncate flex items-center space-x-1">
                              <span>{pod?.name.split('—')[0].trim() || 'Pod'}</span>
                              <span>•</span>
                              <span>Pref: {emp.weeklyOffPreference.slice(0, 3)}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Day Cells */}
                      {days.map((d) => {
                        const daySched = schedList.find((s) => s.date === d.date);
                        const status: ScheduleDayStatus = daySched?.status || 'WORKING';

                        // Find direct conflict for this employee on this date
                        const cellConflict = conflicts.find(
                          (c) => c.date === d.date && c.employeeId === emp.id
                        );

                        // Also check if employee is primary on a brand that has an uncovered gap on this date
                        const brandConflict = conflicts.find(
                          (c) =>
                            c.date === d.date &&
                            empAssignments.some((a) => a.brandId === c.brandId && a.role === 'PRIMARY')
                        );

                        const activeConflict =
                          cellConflict ||
                          (status === 'PLANNED_LEAVE' || status === 'WEEKLY_OFF' || status === 'COMP_OFF'
                            ? brandConflict
                            : undefined);
                        const hasConflict = Boolean(activeConflict);

                        // Check if resolved via audit
                        const resolvedAudit = appliedAudits.find(
                          (a) =>
                            (a.targetEmployeeId === emp.id || a.replacedEmployeeId === emp.id) &&
                            a.date === d.date
                        );

                        // Check if this cell is currently focused / targeted
                        const isFocused =
                          focusedCell &&
                          focusedCell.employeeId === emp.id &&
                          focusedCell.date === d.date;

                        // Find active working roster entry to show brand abbreviation
                        const activeEntry = rosterEntries.find(
                          (re) => re.employeeId === emp.id && re.date === d.date && re.status === 'WORKING'
                        );
                        const brand = activeEntry
                          ? brandMap.get(activeEntry.brandId)
                          : empAssignments[0]
                          ? brandMap.get(empAssignments[0].brandId)
                          : undefined;

                        const brandAbbr = brand
                          ? brand.name
                              .split(' ')
                              .map((w) => w[0])
                              .join('')
                              .slice(0, 3)
                              .toUpperCase()
                          : undefined;

                        // Weekend column tint
                        const isWeekend = d.isSunday || d.isSaturday;

                        return (
                          <td
                            id={`cell-${emp.id}-${d.date}`}
                            key={d.date}
                            className={`p-1 border-r border-slate-100 text-center transition-all ${
                              isWeekend ? 'bg-slate-50/50' : ''
                            } ${
                              isFocused
                                ? 'ring-4 ring-rose-500 bg-rose-100 rounded z-10 animate-pulse'
                                : ''
                            }`}
                            onClick={() => {
                              if (activeConflict) {
                                onInspectConflict(d.date, emp, brand, activeConflict);
                              } else {
                                onDayClick(emp, d.date, status, daySched?.notes);
                              }
                            }}
                            title={
                              activeConflict
                                ? `⚠️ Issue on ${d.date}: ${activeConflict.title} — Click to inspect & solve`
                                : resolvedAudit
                                ? `✓ Resolved on ${d.date}: ${resolvedAudit.actionTitle}`
                                : `${emp.name} on ${d.date} (${d.dayOfWeek}): ${status}${
                                    daySched?.notes ? ` - ${daySched.notes}` : ''
                                  } (Click to edit)`
                            }
                          >
                            {getStatusBadge(status, hasConflict, resolvedAudit, brandAbbr)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
