import React, { useState } from 'react';
import {
  Employee,
  Pod,
  Brand,
  Assignment,
  EmployeeDaySchedule,
  Conflict,
  PublicHoliday,
  ScheduleDayStatus,
  PROCESS_LABELS,
} from '../types';
import { getDaysInMonth, DayInfo } from '../engine/calendar';
import {
  User,
  Calendar,
  CheckCircle,
  Briefcase,
  Shield,
  Clock,
  AlertTriangle,
  Award,
  Layers,
} from 'lucide-react';

interface EmployeeViewProps {
  month: string;
  employees: Employee[];
  pods: Pod[];
  brands: Brand[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  conflicts: Conflict[];
  onDayClick: (employee: Employee, date: string, currentStatus: ScheduleDayStatus, notes?: string) => void;
}

export const EmployeeView: React.FC<EmployeeViewProps> = ({
  month,
  employees,
  pods,
  brands,
  assignments,
  publicHolidays,
  employeeSchedules,
  conflicts,
  onDayClick,
}) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    employees[0]?.id || 'emp-01'
  );

  const selectedEmployee =
    employees.find((e) => e.id === selectedEmployeeId) || employees[0];
  const pod = pods.find((p) => p.id === selectedEmployee.podId);
  const empAssignments = assignments.filter((a) => a.employeeId === selectedEmployee.id);
  const schedList = employeeSchedules[selectedEmployee.id] || [];

  const days = getDaysInMonth(month, publicHolidays);

  const brandMap = new Map<string, Brand>();
  for (const b of brands) {
    brandMap.set(b.id, b);
  }

  // Calculate monthly metrics
  let workingDays = 0;
  let weeklyOffs = 0;
  let plannedLeaves = 0;
  let compOffs = 0;
  let publicHolidaysCount = 0;

  for (const s of schedList) {
    if (s.status === 'WORKING') workingDays++;
    else if (s.status === 'WEEKLY_OFF') weeklyOffs++;
    else if (s.status === 'PLANNED_LEAVE') plannedLeaves++;
    else if (s.status === 'COMP_OFF') compOffs++;
    else if (s.status === 'PUBLIC_HOLIDAY') publicHolidaysCount++;
  }

  const empConflicts = conflicts.filter((c) => c.employeeId === selectedEmployee.id);

  return (
    <div className="space-y-4">
      {/* Employee Selector Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3 flex-1 min-w-[280px]">
          <User className="w-5 h-5 text-emerald-600" />
          <div className="flex-1">
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
              Select Team Specialist:
            </label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} — {emp.role.replace('_', ' ')} ({emp.email})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Employee Switcher Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto max-w-md no-scrollbar py-1">
          {employees.slice(0, 6).map((emp) => (
            <button
              key={emp.id}
              onClick={() => setSelectedEmployeeId(emp.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition shrink-0 ${
                emp.id === selectedEmployee.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {emp.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Employee Profile & Workload Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          {/* Identity & Pod */}
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900">{selectedEmployee.name}</h2>
              <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200">
                {selectedEmployee.role.replace('_', ' ')}
              </span>
              {selectedEmployee.isBackupEligible && (
                <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-semibold border border-blue-200">
                  Backup Eligible
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedEmployee.email} • {pod?.name} • Preferred Rest Day: <strong>{selectedEmployee.weeklyOffPreference}</strong>
            </p>

            {/* Skills & Brand Assignments */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">Verified Skills:</span>
              {selectedEmployee.skills.map((s) => (
                <span
                  key={s}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${PROCESS_LABELS[s].badgeBg}`}
                >
                  {PROCESS_LABELS[s].short}
                </span>
              ))}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">Assigned Brands:</span>
              {empAssignments.length === 0 ? (
                <span className="text-[11px] text-slate-400 italic">No direct brand assignments</span>
              ) : (
                empAssignments.map((a) => {
                  const b = brandMap.get(a.brandId);
                  return (
                    <span
                      key={a.id}
                      className="text-[11px] font-medium bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md border border-slate-200"
                    >
                      {b?.name} [{PROCESS_LABELS[a.processType].short}] — {a.role} ({a.allocatedFTE * 100}%)
                    </span>
                  );
                })
              )}
            </div>
          </div>

          {/* Monthly Shift Summary Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
            <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
              <div className="text-lg font-black text-emerald-700">{workingDays}</div>
              <div className="text-[10px] font-semibold text-emerald-800 uppercase">Working Days</div>
            </div>
            <div className="bg-slate-100 border border-slate-200 p-2.5 rounded-xl">
              <div className="text-lg font-black text-slate-700">{weeklyOffs}</div>
              <div className="text-[10px] font-semibold text-slate-600 uppercase">Weekly Offs</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
              <div className="text-lg font-black text-amber-700">{plannedLeaves}</div>
              <div className="text-[10px] font-semibold text-amber-800 uppercase">Planned Leaves</div>
            </div>
            <div className="bg-cyan-50 border border-cyan-200 p-2.5 rounded-xl">
              <div className="text-lg font-black text-cyan-700">{compOffs}</div>
              <div className="text-[10px] font-semibold text-cyan-800 uppercase">Comp-Offs</div>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 p-2.5 rounded-xl">
              <div className="text-lg font-black text-indigo-700">{publicHolidaysCount}</div>
              <div className="text-[10px] font-semibold text-indigo-800 uppercase">Holidays</div>
            </div>
          </div>
        </div>

        {empConflicts.length > 0 && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <div>
              <strong>Active conflict associated with this specialist:</strong> {empConflicts[0].message}
            </div>
          </div>
        )}
      </div>

      {/* Calendar Grid View (Day by Day) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
            <Calendar className="w-4 h-4 mr-1.5 text-slate-500" />
            Monthly Shift Calendar ({month})
          </h3>
          <span className="text-[11px] text-slate-500">
            Click on any day card to edit shift or grant leave/comp-off
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          {days.map((d) => {
            const daySched = schedList.find((s) => s.date === d.date);
            const status: ScheduleDayStatus = daySched?.status || 'WORKING';
            const isConflict = conflicts.some(
              (c) => c.date === d.date && c.employeeId === selectedEmployee.id
            );

            let bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/80';
            let label = 'Working';

            if (status === 'WEEKLY_OFF') {
              bgClass = 'bg-slate-50 text-slate-500 border-slate-200/80 hover:bg-slate-100';
              label = 'Weekly Off';
            } else if (status === 'PLANNED_LEAVE') {
              bgClass = 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100';
              label = 'Planned Leave';
            } else if (status === 'COMP_OFF') {
              bgClass = 'bg-sky-50 text-sky-800 border-sky-200 hover:bg-sky-100';
              label = 'Comp-Off';
            } else if (status === 'PUBLIC_HOLIDAY') {
              bgClass = 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100';
              label = 'Public Holiday';
            }

            if (isConflict) {
              bgClass = 'bg-rose-50 text-rose-800 border-rose-400 ring-2 ring-rose-400/40 animate-pulse';
            }

            return (
              <div
                key={d.date}
                onClick={() => onDayClick(selectedEmployee, d.date, status, daySched?.notes)}
                className={`p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between min-h-[90px] shadow-2xs ${bgClass}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{d.dayNumber}</span>
                  <span className="text-[10px] font-semibold uppercase opacity-75">
                    {d.dayOfWeek.slice(0, 3)}
                  </span>
                </div>

                <div className="mt-2">
                  <span className="text-[11px] font-bold block">{label}</span>
                  {daySched?.notes && (
                    <span className="text-[9px] block text-slate-600 truncate mt-0.5">
                      {daySched.notes}
                    </span>
                  )}
                  {d.holidayName && (
                    <span className="text-[9px] block text-indigo-700 font-medium truncate mt-0.5">
                      {d.holidayName}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
