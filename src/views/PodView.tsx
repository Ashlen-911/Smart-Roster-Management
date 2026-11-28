import React, { useState } from 'react';
import {
  Pod,
  Employee,
  Brand,
  RosterEntry,
  EmployeeDaySchedule,
  Conflict,
  PublicHoliday,
  ScheduleDayStatus,
} from '../types';
import { getDaysInMonth } from '../engine/calendar';
import { Users2, ShieldCheck, AlertTriangle, Briefcase, Calendar } from 'lucide-react';

interface PodViewProps {
  month: string;
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  publicHolidays: PublicHoliday[];
  rosterEntries: RosterEntry[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
  conflicts: Conflict[];
  onDayClick: (employee: Employee, date: string, currentStatus: ScheduleDayStatus, notes?: string) => void;
}

export const PodView: React.FC<PodViewProps> = ({
  month,
  pods,
  employees,
  brands,
  publicHolidays,
  rosterEntries,
  employeeSchedules,
  conflicts,
  onDayClick,
}) => {
  const [activePodId, setActivePodId] = useState<string>(pods[0]?.id || 'pod-1');
  const days = getDaysInMonth(month, publicHolidays);

  const selectedPod = pods.find((p) => p.id === activePodId) || pods[0];
  const podLead = employees.find((e) => e.id === selectedPod?.leadEmployeeId);
  const podEmployees = employees.filter((e) => e.podId === selectedPod?.id);
  const podBrands = brands.filter((b) => b.podId === selectedPod?.id);

  // Pod specific conflicts
  const podBrandIds = podBrands.map((b) => b.id);
  const podEmployeeIds = podEmployees.map((e) => e.id);
  const podConflicts = conflicts.filter(
    (c) =>
      (c.brandId && podBrandIds.includes(c.brandId)) ||
      (c.employeeId && podEmployeeIds.includes(c.employeeId))
  );

  return (
    <div className="space-y-5">
      {/* Pod Selection Header Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {pods.map((pod) => {
          const lead = employees.find((e) => e.id === pod.leadEmployeeId);
          const members = employees.filter((e) => e.podId === pod.id);
          const bCount = brands.filter((b) => b.podId === pod.id).length;
          const isSelected = pod.id === activePodId;
          const pConflicts = conflicts.filter(
            (c) =>
              (c.brandId && brands.some((b) => b.podId === pod.id && b.id === c.brandId)) ||
              (c.employeeId && members.some((m) => m.id === c.employeeId))
          );

          return (
            <button
              key={pod.id}
              onClick={() => setActivePodId(pod.id)}
              className={`p-4 rounded-xl border text-left transition shadow-xs flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-emerald-500/50'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {pod.name.split('—')[0].trim()}
                  </span>
                  {pConflicts.length > 0 ? (
                    <span className="flex items-center text-[10px] font-bold text-rose-500">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      {pConflicts.length}
                    </span>
                  ) : (
                    <span className="flex items-center text-[10px] font-bold text-emerald-500">
                      <ShieldCheck className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-bold truncate">
                  {pod.name.split('—')[1]?.trim() || pod.name}
                </h4>
                <p
                  className={`text-xs mt-1 truncate ${
                    isSelected ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Lead: {lead?.name || 'Unassigned'}
                </p>
              </div>

              <div
                className={`mt-3 pt-2 text-[11px] flex justify-between border-t ${
                  isSelected ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
                }`}
              >
                <span>{members.length} Specialists</span>
                <span>{bCount} Brands</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Pod Overview Banner */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-base font-bold text-slate-900">{selectedPod.name}</h3>
            <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-semibold border border-indigo-200">
              Pod Lead: {podLead?.name} ({podLead?.email})
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">{selectedPod.description}</p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-center">
            <div className="font-bold text-slate-900 text-sm">{podEmployees.length}</div>
            <div className="text-[10px] text-slate-500">Total Staff</div>
          </div>
          <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-center">
            <div className="font-bold text-slate-900 text-sm">{podBrands.length}</div>
            <div className="text-[10px] text-slate-500">Active Brands</div>
          </div>
          <div
            className={`px-3 py-2 rounded-lg border text-center ${
              podConflicts.length > 0
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            <div className="font-bold text-sm">{podConflicts.length}</div>
            <div className="text-[10px]">Active Gaps</div>
          </div>
        </div>
      </div>

      {/* Pod Roster Matrix */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
            <Users2 className="w-4 h-4 mr-1.5 text-slate-500" />
            Pod Staff Monthly Duty Roster
          </h4>
          <span className="text-[11px] text-slate-500">
            Click any cell to modify shift status & test downstream impact
          </span>
        </div>

        <div className="overflow-x-auto max-h-[580px]">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-900 text-white sticky top-0 z-20">
              <tr>
                <th className="py-2.5 px-3 font-semibold uppercase text-[10px] w-60 sticky left-0 bg-slate-900 z-30 border-r border-slate-800">
                  Pod Specialist
                </th>
                {days.map((d) => (
                  <th
                    key={d.date}
                    className={`py-2 px-1 text-center font-mono w-10 min-w-[36px] border-r border-slate-800 ${
                      d.isSunday
                        ? 'bg-slate-800 text-amber-300'
                        : d.isPublicHoliday
                        ? 'bg-indigo-950 text-indigo-300'
                        : ''
                    }`}
                  >
                    <div className="text-[11px] font-bold">{d.dayNumber}</div>
                    <div className="text-[8px] uppercase opacity-75">
                      {d.dayOfWeek.slice(0, 2)}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {podEmployees.map((emp) => {
                const schedList = employeeSchedules[emp.id] || [];

                return (
                  <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 sticky left-0 bg-white hover:bg-slate-50 z-10 border-r border-slate-200 shadow-xs">
                      <div className="font-bold text-slate-900 text-xs flex items-center space-x-1.5">
                        <span>{emp.name}</span>
                        {emp.id === selectedPod.leadEmployeeId && (
                          <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded font-bold">
                            LEAD
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {emp.role.replace('_', ' ')} • Off: {emp.weeklyOffPreference.slice(0, 3)}
                      </div>
                    </td>

                    {days.map((d) => {
                      const daySched = schedList.find((s) => s.date === d.date);
                      const status = daySched?.status || 'WORKING';
                      const hasConflict = conflicts.some(
                        (c) => c.date === d.date && c.employeeId === emp.id
                      );

                      const isWeekend = d.isSunday || d.isSaturday;

                      return (
                        <td
                          key={d.date}
                          className={`p-1 border-r border-slate-100 text-center ${
                            isWeekend ? 'bg-slate-50/50' : ''
                          }`}
                          onClick={() => onDayClick(emp, d.date, status, daySched?.notes)}
                        >
                          <div
                            className={`w-full h-7 flex items-center justify-center rounded text-[10px] font-bold cursor-pointer transition select-none ${
                              hasConflict
                                ? 'bg-rose-50 text-rose-800 border-2 border-rose-400 ring-2 ring-rose-400/30 animate-pulse'
                                : status === 'WORKING'
                                ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80 border border-emerald-200/80'
                                : status === 'WEEKLY_OFF'
                                ? 'bg-slate-50 text-slate-400 hover:bg-slate-100/80 hover:text-slate-600 border border-slate-200/70'
                                : status === 'PLANNED_LEAVE'
                                ? 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-300'
                                : status === 'COMP_OFF'
                                ? 'bg-sky-50 text-sky-800 hover:bg-sky-100 border border-sky-200'
                                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                            }`}
                          >
                            {status === 'WORKING'
                              ? 'W'
                              : status === 'WEEKLY_OFF'
                              ? 'OFF'
                              : status === 'PLANNED_LEAVE'
                              ? 'LV'
                              : status === 'COMP_OFF'
                              ? 'CO'
                              : 'PH'}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
