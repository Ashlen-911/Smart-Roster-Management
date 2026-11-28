import React from 'react';
import {
  X,
  HeartHandshake,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  Scale,
  Users,
  Award,
  Sparkles,
} from 'lucide-react';
import {
  Employee,
  Pod,
  PublicHoliday,
  EmployeeDaySchedule,
  FairnessMetrics,
} from '../types';
import { calculateFairnessMetrics } from '../engine/fairness';
import { getDaysInMonth } from '../engine/calendar';

interface FairnessModalProps {
  isOpen: boolean;
  onClose: () => void;
  month: string;
  employees: Employee[];
  pods: Pod[];
  publicHolidays: PublicHoliday[];
  employeeSchedules: Record<string, EmployeeDaySchedule[]>;
}

export const FairnessModal: React.FC<FairnessModalProps> = ({
  isOpen,
  onClose,
  month,
  employees,
  pods,
  publicHolidays,
  employeeSchedules,
}) => {
  if (!isOpen) return null;

  const metrics: FairnessMetrics = calculateFairnessMetrics({
    month,
    employees,
    publicHolidays,
    employeeSchedules,
  });

  const days = getDaysInMonth(month, publicHolidays);
  const podMap = new Map<string, string>();
  for (const p of pods) podMap.set(p.id, p.name.split('—')[0].trim());

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold">Labor Fairness & Preference Satisfaction</h3>
                <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full font-semibold border border-purple-500/30">
                  {metrics.preferenceSatisfactionRate}% Preferences Honored
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Deterministic distribution of rest days, weekend off rotations, and burnout prevention
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Top 4 KPI Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Avg Rest Days / Staff
              </span>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {metrics.averageRestDaysPerEmployee} <span className="text-xs text-slate-500 font-normal">days</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Target: 4-5 rest days / 30 days
              </p>
            </div>

            <div className="bg-purple-50 p-3.5 rounded-xl border border-purple-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
                Weekend Off Equity
              </span>
              <div className="text-2xl font-black text-purple-900 mt-1">
                {metrics.weekendOffEquityScore}%
              </div>
              <p className="text-[11px] text-purple-700 mt-0.5">
                Balanced Sat/Sun distribution
              </p>
            </div>

            <div className="bg-indigo-50 p-3.5 rounded-xl border border-indigo-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                Preference Match Rate
              </span>
              <div className="text-2xl font-black text-indigo-900 mt-1">
                {metrics.preferenceSatisfactionRate}%
              </div>
              <p className="text-[11px] text-indigo-700 mt-0.5">
                Honored requested day-offs
              </p>
            </div>

            <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                Consecutive Work Violations
              </span>
              <div className="text-2xl font-black text-emerald-900 mt-1">
                {metrics.consecutiveDayViolations}
              </div>
              <p className="text-[11px] text-emerald-700 mt-0.5">
                Max 6 consecutive working days rule
              </p>
            </div>
          </div>

          {/* Specialist Workload Distribution Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
                <Users className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                Specialist Rest Day & Preference Audit
              </h4>
              <span className="text-[11px] text-slate-500">
                Auditing all {employees.length} team members
              </span>
            </div>

            <div className="overflow-x-auto max-h-[360px]">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 sticky top-0 z-10 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Specialist</th>
                    <th className="py-2.5 px-3 font-semibold">Pod</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Working Shifts</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Weekly Offs</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Weekend Offs</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Preferred Off</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Fairness Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((emp) => {
                    const sched = employeeSchedules[emp.id] || [];
                    let workingCount = 0;
                    let offCount = 0;
                    let weekendOffCount = 0;

                    for (const d of days) {
                      const s = sched.find((sc) => sc.date === d.date);
                      if (s?.status === 'WORKING') workingCount++;
                      else if (s?.status === 'WEEKLY_OFF') {
                        offCount++;
                        if (d.isSunday || d.isSaturday) weekendOffCount++;
                      }
                    }

                    const isFair = offCount >= 4 && offCount <= 6;

                    return (
                      <tr key={emp.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-bold text-slate-900">
                          {emp.name}
                        </td>
                        <td className="py-2 px-3 text-slate-500">
                          {podMap.get(emp.podId) || 'Pod'}
                        </td>
                        <td className="py-2 px-3 text-center font-mono font-semibold">
                          {workingCount}
                        </td>
                        <td className="py-2 px-3 text-center font-mono font-bold text-slate-800">
                          {offCount}
                        </td>
                        <td className="py-2 px-3 text-center font-mono text-purple-700 font-semibold">
                          {weekendOffCount}
                        </td>
                        <td className="py-2 px-3 text-center font-mono text-indigo-700">
                          {emp.weeklyOffPreference.slice(0, 3)}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {isFair ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Equitable
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              Review
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
