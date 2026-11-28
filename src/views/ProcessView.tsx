import React, { useState } from 'react';
import {
  Brand,
  Employee,
  Assignment,
  RosterEntry,
  Conflict,
  PublicHoliday,
  ProcessType,
  PROCESS_LABELS,
} from '../types';
import { getDaysInMonth, isProcessOperatingOnDate } from '../engine/calendar';
import { Layers, AlertCircle, CheckCircle, Users } from 'lucide-react';

interface ProcessViewProps {
  month: string;
  brands: Brand[];
  employees: Employee[];
  assignments: Assignment[];
  publicHolidays: PublicHoliday[];
  rosterEntries: RosterEntry[];
  conflicts: Conflict[];
}

export const ProcessView: React.FC<ProcessViewProps> = ({
  month,
  brands,
  employees,
  assignments,
  publicHolidays,
  rosterEntries,
  conflicts,
}) => {
  const [selectedProcess, setSelectedProcess] = useState<ProcessType>('CUSTOMER_SUPPORT');
  const days = getDaysInMonth(month, publicHolidays);

  const processTypes: ProcessType[] = [
    'CUSTOMER_SUPPORT',
    'ABANDONED_CART',
    'RETENTION',
    'NDR',
  ];

  // Brands that run this process
  const brandsWithProcess = brands.filter((b) =>
    b.processConfigs.some((cfg) => cfg.processType === selectedProcess)
  );

  // Employees skilled in this process
  const skilledEmployees = employees.filter((e) =>
    e.skills.includes(selectedProcess)
  );

  // Conflicts related to this process
  const processConflicts = conflicts.filter((c) => c.processType === selectedProcess);

  return (
    <div className="space-y-4">
      {/* Process Selection Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {processTypes.map((pType) => {
          const meta = PROCESS_LABELS[pType];
          const isSelected = selectedProcess === pType;
          const pConf = conflicts.filter((c) => c.processType === pType);
          const bCount = brands.filter((b) =>
            b.processConfigs.some((cfg) => cfg.processType === pType)
          ).length;

          return (
            <button
              key={pType}
              onClick={() => setSelectedProcess(pType)}
              className={`p-4 rounded-xl border text-left transition shadow-xs flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-emerald-500/50'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : meta.badgeBg
                    }`}
                  >
                    {meta.short}
                  </span>
                  {pConf.length > 0 && (
                    <span className="text-[10px] font-bold text-rose-500 flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      {pConf.length} gaps
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-bold truncate mt-1">{meta.label}</h4>
              </div>

              <div
                className={`mt-3 pt-2 text-[11px] flex justify-between border-t ${
                  isSelected ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
                }`}
              >
                <span>{bCount} Active Brands</span>
                <span>
                  {employees.filter((e) => e.skills.includes(pType)).length} Skilled
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Aggregate Process Staffing Volume Chart / Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center">
              <Users className="w-4 h-4 mr-1.5 text-emerald-600" />
              Daily Company-Wide Staffing Capacity: {PROCESS_LABELS[selectedProcess].label}
            </h4>
            <p className="text-[11px] text-slate-500">
              Total active working specialists deployed per day across all partner brands
            </p>
          </div>
          <span className="text-xs font-bold text-slate-700 bg-slate-50 px-3 py-1 rounded-md border border-slate-200">
            {brandsWithProcess.length} Client Brands Operating
          </span>
        </div>

        {/* Daily aggregate volume timeline */}
        <div className="overflow-x-auto pb-2">
          <div className="flex items-end space-x-1.5 min-w-[700px] pt-4">
            {days.map((d) => {
              // Count total working roster entries for this process on this day
              const activeCount = rosterEntries.filter(
                (re) =>
                  re.processType === selectedProcess &&
                  re.date === d.date &&
                  re.status === 'WORKING'
              ).length;

              const isShort = conflicts.some(
                (c) => c.processType === selectedProcess && c.date === d.date && c.severity === 'HARD'
              );

              return (
                <div
                  key={d.date}
                  className="flex-1 flex flex-col items-center group cursor-pointer"
                  title={`${d.date} (${d.dayOfWeek}): ${activeCount} staff working on ${selectedProcess}`}
                >
                  <span
                    className={`text-[10px] font-bold mb-1 ${
                      isShort ? 'text-rose-600' : 'text-slate-700'
                    }`}
                  >
                    {activeCount}
                  </span>
                  <div
                    style={{ height: `${Math.max(activeCount * 12, 14)}px` }}
                    className={`w-full rounded-t transition-all ${
                      isShort
                        ? 'bg-rose-500 group-hover:bg-rose-600'
                        : d.isSunday
                        ? 'bg-amber-400 group-hover:bg-amber-500'
                        : 'bg-emerald-500 group-hover:bg-emerald-600'
                    }`}
                  ></div>
                  <div className="w-full text-center border-t border-slate-200 pt-1 text-[9px] font-mono text-slate-500">
                    {d.dayNumber}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Brand Breakdown for this Process */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Brand Coverage Breakdown for {PROCESS_LABELS[selectedProcess].short}
          </h4>
          <span className="text-[11px] text-slate-500">
            {brandsWithProcess.length} Brands
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {brandsWithProcess.map((brand) => {
            const config = brand.processConfigs.find(
              (c) => c.processType === selectedProcess
            )!;

            return (
              <div key={brand.id} className="p-4 hover:bg-slate-50/60 transition">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <span className="text-xs font-bold text-slate-900">{brand.name}</span>
                    <span className="text-[10px] text-slate-500 ml-2">
                      ({brand.tier === 'HIGH_VOLUME_MULTI_STAFF' ? 'Multi-Staff' : 'Single-Staff'}) • Min Staff: {config.minDailyStaff}
                    </span>
                  </div>
                </div>

                {/* 30-day mini strip */}
                <div className="overflow-x-auto">
                  <div className="flex items-center space-x-1 min-w-[700px]">
                    {days.map((d) => {
                      const isOperating = isProcessOperatingOnDate(config, d);
                      const entries = rosterEntries.filter(
                        (re) =>
                          re.brandId === brand.id &&
                          re.processType === selectedProcess &&
                          re.date === d.date &&
                          re.status === 'WORKING'
                      );
                      const activeCount = entries.length;
                      const isCovered = activeCount >= config.minDailyStaff;

                      if (!isOperating) {
                        return (
                          <div
                            key={d.date}
                            className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[8px] text-slate-400 shrink-0"
                          >
                            -
                          </div>
                        );
                      }

                      return (
                        <div
                          key={d.date}
                          className={`w-6 h-6 rounded flex items-center justify-center text-[8px] font-bold shrink-0 ${
                            isCovered
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                              : 'bg-rose-100 text-rose-800 border-2 border-rose-500 animate-pulse'
                          }`}
                          title={`${brand.name} on ${d.date}: ${activeCount}/${config.minDailyStaff} staff`}
                        >
                          {activeCount}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
